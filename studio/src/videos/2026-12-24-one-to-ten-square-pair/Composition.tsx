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

export const SLUG = '2026-12-24-one-to-ten-square-pair';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const RED = C.red;
const NEU = '#e8eaf1';
const G1 = '#0cc281';
const G2 = '#7b61ff';
const G3 = '#f5a524';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken occurrence of word `w` in line i (words.json). */
const wd = (s: Scene, i: number, w: string, nth = 0, off = 0) => {
  let c = 0;
  for (const [t, fr] of WS(s, i)) {
    if (t === w && c++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${w}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** KaTeX drops the space before a leading operator; an empty atom brings it back. */
const lead = (t: string) => (/^(\\times|\\div|\+|=)/.test(t) ? `{}${t}` : t);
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
          {typeof t === 'string' ? <Tex tex={lead(t)} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 64, color = C.ink, center = false,
}) => <EqSplit x={x} y={y} parts={[[tex, start]]} size={size} color={color} center={center} end={end} />;

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; pad?: string; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, pad = '6px 28px', children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: pad, fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

/** A red X mark (drawn, not a glyph). */
const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 76 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>
      <circle cx="20" cy="20" r="19" fill={RED} />
      <path d="M12 12 L28 28 M28 12 L12 28" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
    </svg>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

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

// ---------- tiles and board ----------
const Tile: React.FC<{ x: number; y: number; t: number; n: number | string; fill?: string; ink?: string; border?: string; opacity?: number; scale?: number; fs?: number }> = ({
  x, y, t, n, fill = NEU, ink = C.ink, border = '#cfd4e2', opacity = 1, scale = 1, fs,
}) => (
  <div style={{ position: 'absolute', left: x, top: y, width: t, height: t, boxSizing: 'border-box', borderRadius: t * 0.18, background: fill, color: ink, border: `5px solid ${border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs ?? (t >= 100 ? 72 : 48), fontWeight: 900, opacity, transform: `scale(${scale})`, whiteSpace: 'nowrap' }}>
    {n}
  </div>
);

type BoardPos = { x0: number; y0: number; t: number; g: number; c?: number };
const BOARD_BIG: BoardPos = { x0: 100, y0: 200, t: 120, g: 20 };
const BOARD_SM: BoardPos = { x0: 60, y0: 150, t: 76, g: 10 };
const tilePos = (b: BoardPos, n: number): [number, number] => [b.x0 + ((n - 1) % (b.c ?? 5)) * (b.t + b.g), b.y0 + Math.floor((n - 1) / (b.c ?? 5)) * (b.t + b.g)];
const mixB = (k: number): BoardPos => ({ x0: BOARD_BIG.x0 + (BOARD_SM.x0 - BOARD_BIG.x0) * k, y0: BOARD_BIG.y0 + (BOARD_SM.y0 - BOARD_BIG.y0) * k, t: BOARD_BIG.t + (BOARD_SM.t - BOARD_BIG.t) * k, g: BOARD_BIG.g + (BOARD_SM.g - BOARD_BIG.g) * k });

/** The 1..N board (plain grey tiles). `lit`: tile -> frame it glows amber. */
const Board: React.FC<{ b: BoardPos; N?: number; lit?: Record<number, number>; start?: number; skip?: number[] }> = ({ b, N = 10, lit = {}, start = 0, skip = [] }) => {
  const f = useCurrentFrame();
  const k = (b.t - 76) / 44;
  return (
    <>
      {Array.from({ length: N }, (_, i) => i + 1).filter((n) => !skip.includes(n)).map((n) => {
        const [x, y] = tilePos(b, n);
        const on = lit[n] !== undefined && f >= lit[n];
        const p = on ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - lit[n]) / 16)) : 1;
        return <Tile key={n} x={x} y={y} t={b.t} n={n} fs={48 + 24 * k} fill={on ? '#fff1cf' : NEU} border={on ? G3 : '#cfd4e2'} scale={p} opacity={ease(f, start, 8)} />;
      })}
    </>
  );
};

// ---------- question card and the five choice chips ----------
const QTEXT = (sz: number, m1 = INF, m1b = INF, m3 = INF, N = 10) => {
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <>
      Two {mk(m1, 'different whole numbers')} are picked at random from {mk(m1b, <span>1 to {N}</span>)}. What is the probability that their {mk(m3, 'product is a perfect square')}?
    </>
  );
};
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m1b?: number; m3?: number; N?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m1b = INF, m3 = INF, N = 10, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, start, 8) }}>
      {QTEXT(sz, m1, m1b, m3, N)}
    </div>
  );
};
const CHOICES = [T`\dfrac{2}{45}`, T`\dfrac{1}{15}`, T`\dfrac{4}{45}`, T`\dfrac{1}{9}`, T`\dfrac{2}{15}`];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? G2 : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ fontSize: Math.max(48, size * 0.8), color: green ? '#fff' : G2 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={green ? '#fff' : C.ink} />
            {green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a6 = wd(scene, 0, 'little');
  const a7 = wd(scene, 0, 'numbers');
  const mul = wd(scene, 0, 'multiplication');
  const q = wd(scene, 0, 'how');
  const tag = wd(scene, 0, 'square');
  const big = (n: number, s: number) => (
    <div style={{ position: 'absolute', left: n === 6 ? 980 : 1250, top: 250, opacity: ease(f, s, 8), transform: `scale(${pop(f, s)})` }}>
      <Tile x={0} y={0} t={140} n={n} fs={84} fill="#fff1cf" border={G3} />
    </div>
  );
  return (
    <>
      <Board b={BOARD_BIG} lit={{ 6: a6, 7: a7 }} />
      {big(6, a6)}
      <Eq x={1140} y={242} start={mul} tex={T`\times`} size={96} />
      {big(7, a7)}
      <div style={{ position: 'absolute', left: 1430, top: 250, width: 270, height: 140, boxSizing: 'border-box', borderRadius: 24, border: `5px dashed ${G2}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, color: G2, opacity: ease(f, q, 8) }}>= ?</div>
      <Label x={1565} y={425} start={tag} size={56} color={G2}>perfect square?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const p = [wd(scene, 3, 'two'), wd(scene, 3, 'one'), wd(scene, 3, 'four'), wd(scene, 4, 'one'), wd(scene, 4, 'two')];
  return (
    <>
      <Board b={mixB(k)} />
      <QCard x={540} y={150} w={1320} sz={52} m1={wd(scene, 1, 'different')} m1b={wd(scene, 1, 'one')} m3={wd(scene, 2, 'product')} />
      <ChoiceRow x={80} y={600} size={64} start={4} pulses={p} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = wd(scene, 1, "doesn't"); // 5 × 5 stays 2 s into line 2
  return (
    <>
      <Board b={BOARD_SM} lit={{ 3: wd(scene, 1, 'three'), 5: wd(scene, 1, 'five') }} />
      <QCard x={540} y={150} w={1320} sz={48} />
      <ChoiceRow x={60} y={415} size={56} />
      <Win from={0} to={L2}>
        <Label x={60} y={610} center={false} start={wd(scene, 0, 'perfect')} size={52}>perfect square = a whole number times itself</Label>
        <EqSplit x={60} y={690} size={84} parts={[[T`25 =`, wd(scene, 0, 'twenty-five')], [T`5`, wd(scene, 0, 'five')], [T`\times`, wd(scene, 0, 'times', 1)], [T`5`, wd(scene, 0, 'five', 1)]]} />
      </Win>
      <Label x={60} y={610} center={false} start={L2 + 2} size={52}>different numbers: no number twice</Label>
      <EqSplit x={60} y={690} size={84} parts={[[T`\{3, 5\}`, wd(scene, 1, 'five')], [T`= \{5, 3\}`, wd(scene, 1, 'five', 1)]]} />
      <Chip x={900} y={698} start={wd(scene, 1, 'pair')} color={OK} size={52}>one pair</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={52} y={160} />
    <ChoiceRow x={60} y={440} size={56} />
    <Board b={{ x0: 60, y0: 640, t: 76, g: 10 }} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- sol1-total ----------
const Total: SceneComponent = ({ scene }) => {
  const W = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  return (
    <>
      <Board b={BOARD_SM} />
      <Label x={735} y={200} start={W(0, 'ten')} size={48} color={G2}>first pick</Label>
      <Label x={1025} y={200} start={W(0, 'nine')} size={48} color={G2}>second pick</Label>
      <EqSplit x={680} y={260} size={110} parts={[[T`10`, W(0, 'ten')], [T`\times 9`, W(0, 'nine')], [T`= 90`, W(0, 'ninety')]]} />
      <EqSplit x={680} y={470} size={110} parts={[[T`90 \div 2`, W(1, 'twice')], [T`= 45`, W(1, 'forty-five')], [W2('pairs'), W(1, 'pairs')]]} lastColor={G1} />
      <Eq x={680} y={650} start={W(1, 'once')} tex={T`\{3, 5\} = \{5, 3\}`} size={64} color="#555" />
    </>
  );
};
function W2(t: string) { return <span style={{ color: C.ink }}>{t}</span>; }

// ---------- sol1-leftover ----------
const NumBox: React.FC<{ x: number; y: number; w: number; n: number; start: number; greenAt?: number }> = ({ x, y, w, n, start, greenAt = start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const g = f >= greenAt;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 100, boxSizing: 'border-box', borderRadius: 20, border: `6px solid ${g ? G1 : '#cfd4e2'}`, background: g ? 'rgba(12,194,129,0.12)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, opacity: ease(f, start, 8), transform: `scale(${pop(f, start)})` }}>{n}</div>
  );
};
const Leftover: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const W = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const pull = W(0, 'pull');
  return (
    <>
      <Board b={BOARD_SM} lit={{ 8: W(1, 'eight'), 9: W(2, 'nine'), 6: W(2, 'six') }} />
      <Label x={1220} y={135} start={pull} size={60} weight={900}>pull out the biggest square → leftover</Label>
      <Win from={0} to={L2}>
        <Chip x={620} y={400} start={pull} color={C.muted} soft size={52}>a number</Chip>
        <Eq x={945} y={375} start={W(0, 'biggest')} tex={T`\rightarrow`} size={100} />
        <Chip x={1090} y={340} start={W(0, 'biggest')} color={G1} size={52}>biggest square</Chip>
        <Chip x={1090} y={460} start={W(0, 'keep')} color={G2} size={52}>leftover</Chip>
      </Win>
      {/* 8 */}
      <EqSplit x={620} y={230} size={84} parts={[[T`8 =`, W(1, 'eight')]]} />
      <NumBox x={880} y={235} w={110} n={4} start={W(1, 'four')} greenAt={W(1, 'square')} />
      <EqSplit x={1010} y={230} size={84} parts={[[T`\times 2`, W(1, 'two')]]} />
      <Label x={935} y={345} start={W(1, 'square')} size={48} color={G1}>square</Label>
      <Chip x={1250} y={235} start={W(1, 'two', 1)} color={G2} size={56}>leftover 2</Chip>
      {/* 9 */}
      <EqSplit x={620} y={430} size={84} parts={[[T`9 =`, W(2, 'nine')]]} />
      <NumBox x={880} y={435} w={110} n={9} start={W(2, 'nine')} />
      <EqSplit x={1010} y={430} size={84} parts={[[T`\times 1`, W(2, 'one')]]} />
      <Label x={935} y={545} start={W(2, 'nine')} size={48} color={G1}>square</Label>
      <Chip x={1250} y={435} start={W(2, 'one')} color={G1} size={56}>leftover 1</Chip>
      {/* 6 */}
      <EqSplit x={620} y={650} size={84} parts={[[T`6 =`, W(2, 'six')]]} />
      <NumBox x={880} y={655} w={110} n={1} start={W(2, 'one', 1)} />
      <EqSplit x={1010} y={650} size={84} parts={[[T`\times 6`, W(2, 'six', 1)]]} />
      <Chip x={1250} y={655} start={W(2, 'six', 1)} color={C.muted} size={56}>leftover 6</Chip>
    </>
  );
};

// ---------- sol1-rule ----------
const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  const L2 = W(1, 'repeated'); // line 1's result stays 2 s into line 2
  const blk = (x: number, w: number, color: string, text: string, s: number, y: number) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 110, boxSizing: 'border-box', borderRadius: 22, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, s, 8), transform: `scale(${pop(f, s)})` }}>{text}</div>
  );
  const sqS = W(0, 'square');
  const lS = W(0, 'leftovers');
  return (
    <>
      <Win from={0} to={L2}>
        <div style={{ position: 'absolute', left: 120, top: 230, width: 578, height: 110, boxSizing: 'border-box', borderRadius: 26, border: '5px dashed #cfd4e2', opacity: ease(f, W(0, 'two'), 8) }} />
        <div style={{ position: 'absolute', left: 860, top: 230, width: 578, height: 110, boxSizing: 'border-box', borderRadius: 26, border: '5px dashed #cfd4e2', opacity: ease(f, W(0, 'numbers'), 8) }} />
        {blk(120, 330, G1, 'square part', sqS, 230)}
        {blk(458, 240, G2, 'leftover', W(0, 'only'), 230)}
        <Eq x={745} y={235} start={W(0, 'numbers')} tex={T`\times`} size={96} />
        {blk(860, 330, G1, 'square part', sqS + 4, 230)}
        {blk(1198, 240, G2, 'leftover', W(0, 'only') + 4, 230)}
        <Eq x={80} y={430} start={W(0, 'make')} tex={T`=`} size={96} />
        {blk(220, 440, G1, 'square × square', W(0, 'make'), 430)}
        <Eq x={690} y={435} start={lS} tex={T`\times`} size={96} />
        {blk(790, 540, G2, 'leftover × leftover', lS, 430)}
        <Label x={440} y={570} start={W(0, 'a')} size={56} color={G1}>always a square</Label>
        <Label x={1060} y={570} start={lS + 8} size={56} color={G2}>only these matter</Label>
      </Win>
      <Label x={960} y={240} start={L2} size={68} weight={900}>leftovers have no repeated prime</Label>
      <Eq x={960} y={550} start={W(1, 'they\'re')} center tex={T`\text{square product} \iff \text{equal leftovers}`} size={72} color={G2} />
      <Label x={960} y={400} start={W(1, 'two')} size={52} color={C.muted}>each prime needs a partner → it must be in both leftovers</Label>
    </>
  );
};

// ---------- sol1-groups ----------
type Grp = { label: string; col: string; nums: number[]; row: number; labelAt: number; at: number[] };
const ROW_Y = [170, 290];
const GX = 900;
const Groups: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  const grps: Grp[] = [
    { label: 'leftover 1', col: G1, nums: [1, 4, 9], row: 0, labelAt: W(0, 'leftover', 1), at: [W(0, 'one', 2), W(0, 'four'), W(0, 'nine')] },
    { label: 'leftover 2', col: G2, nums: [2, 8], row: 1, labelAt: W(0, 'leftover', 2), at: [W(0, 'two', 1), W(0, 'eight')] },
  ];
  const loners: [number, number][] = [[3, W(1, 'three')], [5, W(1, 'five')], [6, W(1, 'six')], [7, W(1, 'seven')], [10, W(1, 'ten')]];
  const target: Record<number, { to: [number, number]; at: number; col?: string }> = {};
  grps.forEach((g) => g.nums.forEach((n, i) => { target[n] = { to: [GX + i * 86, ROW_Y[g.row]], at: g.at[i], col: g.col }; }));
  loners.forEach(([n, a], i) => { target[n] = { to: [GX + i * 86, 440], at: a }; });
  return (
    <>
      {grps.map((g) => (
        <Chip key={g.label} x={540} y={ROW_Y[g.row] + 2} start={g.labelAt} color={g.col} size={50}>{g.label}</Chip>
      ))}
      <Chip x={540} y={442} start={W(1, 'alone')} color={C.muted} size={50}>alone</Chip>
      {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => {
        const [bx, by] = tilePos(BOARD_SM, n);
        const m = target[n];
        const p = m ? ease(f, m.at, 22) : 0;
        const x = m ? bx + (m.to[0] - bx) * p : bx;
        const y = m ? by + (m.to[1] - by) * p : by;
        const colored = !!m?.col && p > 0.15;
        const loner = !m?.col && !!m && p > 0.15;
        return <Tile key={n} x={x} y={y} t={76} n={n} fill={colored ? m!.col! : NEU} ink={colored ? '#fff' : C.ink} border={colored ? m!.col! : '#cfd4e2'} opacity={loner ? 0.7 : 1} />;
      })}
    </>
  );
};

// ---------- sol1-count ----------
type Cl = { col: string; nums: number[]; pos: [number, number][]; cx: number };
const CLUSTERS: Cl[] = [
  { col: G1, nums: [1, 4, 9], pos: [[290, 250], [190, 400], [390, 400]], cx: 328 },
  { col: G2, nums: [2, 8], pos: [[900, 325], [1100, 325]], cx: 1038 },
];
const CountScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  const appear = W(0, 'inside');
  const linkStart: number[][] = [
    [W(1, 'one'), W(1, 'one', 1), W(1, 'four', 1)],
    [W(2, 'make')],
  ];
  const chipAt = [W(0, 'three'), W(2, 'one')];
  const counts = [3, 1];
  const links: [number, number][][] = [[[0, 1], [0, 2], [1, 2]], [[0, 1]]];
  const labels = ['leftover 1', 'leftover 2'];
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {CLUSTERS.map((c, ci) =>
          links[ci].map(([a, b], k) => {
            const [x1, y1] = [c.pos[a][0] + 38, c.pos[a][1] + 38];
            const [x2, y2] = [c.pos[b][0] + 38, c.pos[b][1] + 38];
            const p = ease(f, linkStart[ci][k], 12);
            if (p <= 0) return null;
            return <line key={`${ci}-${k}`} x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={c.col} strokeWidth={9} strokeLinecap="round" />;
          }),
        )}
      </svg>
      {CLUSTERS.map((c, ci) => (
        <div key={ci}>
          <Label x={c.cx} y={170} start={appear + ci * 4} size={50} color={c.col}>{labels[ci]}</Label>
          {c.nums.map((n, i) => (
            <Tile key={n} x={c.pos[i][0]} y={c.pos[i][1]} t={76} n={n} fill={c.col} ink="#fff" border={c.col} opacity={ease(f, appear + ci * 4, 8)} />
          ))}
          <Chip x={c.cx} y={ci === 0 ? 510 : 450} center start={chipAt[ci]} color={c.col} size={56}>{counts[ci]}</Chip>
        </div>
      ))}
      <EqSplit x={160} y={680} size={76} parts={[[T`3`, W(2, 'three')], [T`+ 1`, W(2, 'one', 1)], [T`= 4`, W(2, 'four')], [<span key="g" style={{ fontSize: 56, color: G1 }}>good pairs</span>, W(2, 'good')]]} lastColor={G1} />
    </>
  );
};

// ---------- sol1-answer ----------
const AnswerScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const end = lineEnd(scene, 1);
  const s = pop(f, L2);
  return (
    <>
      <Win from={0} to={L2}>
        <Eq x={960} y={240} center start={wd(scene, 0, 'good')} tex={T`\dfrac{\text{good pairs}}{\text{all pairs}}`} size={84} />
        <Eq x={1380} y={240} center start={wd(scene, 0, 'probability')} tex={T`= \dfrac{?}{?}`} size={84} />
      </Win>
      {f >= L2 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 170, display: 'flex', justifyContent: 'center', transform: `scale(${0.6 + 0.4 * Math.min(1.08, s)})`, opacity: ease(f, L2, 6) }}>
          <Tex tex={T`\dfrac{4}{45}`} size={150} color={OK} />
        </div>
      )}
      <Confetti x={960} y={400} start={end} seed={21} />
      <Chime start={end} />
      <Label x={960} y={590} start={wd(scene, 2, "can't")} size={60}>can't be simplified</Label>
      <ChoiceRow x={150} y={690} size={60} greenAt={end} />
    </>
  );
};

// ---------- sol2 ----------
const SQ: { label: number; lw: [number, string, number]; chip: { t: string; w: [number, string, number] } }[] = [
  { label: 4, lw: [1, 'four', 0], chip: { t: '1 \\times 4', w: [1, 'one', 0] } },
  { label: 9, lw: [1, 'nine', 0], chip: { t: '1 \\times 9', w: [1, 'one', 1] } },
  { label: 16, lw: [2, 'sixteen', 0], chip: { t: '2 \\times 8', w: [2, 'two', 0] } },
  { label: 36, lw: [2, 'thirty-six', 0], chip: { t: '4 \\times 9', w: [2, 'four', 0] } },
];
const OTHERS = [1, 25, 49, 64, 81];
const Sol2: SceneComponent = ({ scene }) => {
  const W = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  const ry = (k: number) => 240 + k * 86;
  const f = useCurrentFrame();
  const oth = W(3, 'other');
  return (
    <>
      <EqSplit x={100} y={140} size={68} parts={[[T`9`, W(0, 'nine')], [T`\times 10`, W(0, 'ten')], [T`= 90`, W(0, 'ninety')]]} />
      {SQ.map((r, k) => (
        <div key={r.label}>
          <EqSplit x={100} y={ry(k)} size={60} parts={[[`${r.label} =`, W(r.lw[0], r.lw[1], r.lw[2])]]} />
          <Chip x={290} y={ry(k) - 2} start={W(r.chip.w[0], r.chip.w[1], r.chip.w[2])} color={G2} soft size={48} pad="0px 20px"><Tex tex={r.chip.t} size={48} color={G2} /></Chip>
        </div>
      ))}
      <Label x={100} y={590} center={false} start={oth} size={48} color={C.muted}>the other squares</Label>
      {OTHERS.map((n, i) => (
        <Tile key={n} x={100 + i * 96} y={660} t={84} n={n} fs={48} opacity={0.45 * ease(f, oth + i * 3, 8)} />
      ))}
      <Win from={W(3, 'over')}>
        <Label x={1000} y={200} center={false} w={600} start={W(3, 'over')} size={48} color={RED}>needs a number over 10</Label>
        <Label x={1000} y={275} center={false} w={600} start={W(3, 'same')} size={48} color={RED}>or the same number twice</Label>
        <EqSplit x={1000} y={365} size={72} parts={[[T`8`, W(3, 'eight')], [T`\times 8`, W(3, 'eight', 1)], [T`= 64`, W(3, 'eight', 1) + 6]]} />
        <Cross x={1500} y={370} start={W(3, 'eight', 1) + 10} />
      </Win>
      <Chip x={1000} y={480} start={W(4, 'four')} color={OK} size={64}>4 pairs ✓</Chip>
      <Chip x={1000} y={620} start={W(5, 'short')} color={G1} soft size={48}>short list? use this</Chip>
      <Chip x={1000} y={715} start={W(5, 'double-check')} color={G2} soft size={48}>double-check groups</Chip>
    </>
  );
};

// ---------- traps ----------
const GroupRow: React.FC<{ x: number; y: number; nums: number[]; starts: number[]; col: string }> = ({ x, y, nums, starts, col }) => {
  const f = useCurrentFrame();
  return (
    <>
      {nums.map((n, i) => f >= starts[i] ? <Tile key={n} x={x + i * 86} y={y} t={76} n={n} fill={col} ink="#fff" border={col} opacity={ease(f, starts[i], 6)} scale={pop(f, starts[i])} /> : null)}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const W = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const L2 = at(scene, 2), L4 = at(scene, 4), L5 = at(scene, 5), L6 = W(6, 'itself'); // D and E stay into line 6
  const LX = 60, RX = 980, CW = 880;
  const head = (x: number, y: number, ch: string, parts: Part[], s: number) => (
    <>
      <Chip x={x} y={y} start={s} color={RED} size={60}>{ch}</Chip>
      <EqSplit x={x + 150} y={y - 8} parts={parts} size={64} />
    </>
  );
  return (
    <>
      {/* A */}
      <Win from={0} to={L4}>
        <Card x={LX} y={135} w={CW} h={685} start={0} />
        {head(LX + 40, 178, 'A', [[T`\dfrac{2}{45}`, W(0, 'two')]], W(0, 'a'))}
        <Cross x={LX + CW - 120} y={175} start={W(1, 'too', 0, 14)} />
        <Label x={LX + 40} y={345} center={false} start={W(0, 'counts')} size={48} color={C.muted}>only pairs with a 1</Label>
        <GroupRow x={LX + 40} y={415} nums={[1, 4]} starts={[W(0, 'one'), W(0, 'one', 0, 4)]} col={G1} />
        <GroupRow x={LX + 40} y={501} nums={[1, 9]} starts={[W(0, 'one', 0, 10), W(0, 'one', 0, 14)]} col={G1} />
        <Label x={LX + 330} y={462} center={false} start={W(0, 'one', 0, 16)} size={56} color={G1}>2 pairs</Label>
        <EqSplit x={LX + 40} y={592} size={72} parts={[[T`4`, W(1, 'four')], [T`\times 9`, W(1, 'nine')], [T`= 36`, W(1, 'thirty-six')]]} />
        <Chip x={LX + 40} y={702} start={W(1, 'good')} color={OK} size={52}>good pair too</Chip>
      </Win>
      {/* B */}
      <Win from={L2} to={L5}>
        <Card x={RX} y={135} w={CW} h={685} start={L2} />
        {head(RX + 40, 178, 'B', [[T`\dfrac{1}{15}`, W(2, 'one')], [T`= \dfrac{3}{45}`, W(2, 'three')]], W(2, 'b'))}
        <Cross x={RX + CW - 120} y={175} start={W(2, 'eight', 0, 16)} />
        <GroupRow x={RX + 40} y={360} nums={[1, 4, 9]} starts={[W(2, 'three'), W(2, 'three', 0, 4), W(2, 'three', 0, 8)]} col={G1} />
        <Label x={RX + 330} y={365} center={false} start={W(2, 'three', 0, 12)} size={56} color={G1}>3 pairs</Label>
        <GroupRow x={RX + 40} y={480} nums={[2, 8]} starts={[W(2, 'two'), W(2, 'eight')]} col={G2} />
        <Label x={RX + 250} y={487} center={false} start={W(2, 'two')} size={52} color={RED}>left out</Label>
        <EqSplit x={RX + 40} y={592} size={72} parts={[[T`2 \times 8`, W(3, 'together')], [T`= 16`, W(3, 'sixteen')]]} lastColor={OK} />
        <Label x={RX + 40} y={705} center={false} start={W(3, 'sixteen', 0, 6)} size={52} color={OK}>a square!</Label>
      </Win>
      {/* D */}
      <Win from={L4} to={L6}>
        <Card x={LX} y={135} w={CW} h={390} start={L4} />
        {head(LX + 40, 178, 'D', [[T`\dfrac{1}{9}`, W(4, 'one')], [T`= \dfrac{5}{45}`, W(4, 'five')]], W(4, 'd'))}
        <Cross x={LX + CW - 120} y={175} start={W(4, 'many', 0, 6)} />
        <EqSplit x={LX + 40} y={390} size={72} parts={[[T`5 - 4 = 1`, W(4, 'one', 1)], [<span key="m" style={{ color: RED }}>too many</span>, W(4, 'too')]]} />
      </Win>
      {/* E */}
      <Win from={L5} to={L6}>
        <Card x={RX} y={135} w={CW} h={390} start={L5} />
        {head(RX + 40, 178, 'E', [[T`\dfrac{2}{15}`, W(5, 'two')], [T`= \dfrac{6}{45}`, W(5, 'six')]], W(5, 'e'))}
        <Cross x={RX + CW - 120} y={175} start={W(5, 'many', 0, 6)} />
        <EqSplit x={RX + 40} y={390} size={72} parts={[[T`6 - 4 = 2`, W(5, 'two', 1)], [<span key="m" style={{ color: RED }}>too many</span>, W(5, 'too')]]} />
      </Win>
      {/* 3 x 3 */}
      <Win from={L6}>
        <Card x={280} y={230} w={1360} h={480} start={L6} />
        <EqSplit x={960} y={300} center size={130} parts={[[T`3`, W(6, 'three')], [T`\times 3`, W(6, 'three', 1)]]} />
        <Label x={960} y={520} start={W(6, 'that\'s')} size={60} color={RED}>same number twice: not allowed</Label>
        <Cross x={1530} y={525} start={W(6, 'not')} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const VBOARD: BoardPos = { x0: 100, y0: 290, t: 100, g: 16, c: 6 };
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t12 = wd(scene, 0, 'twelve');
  return (
    <>
      <Chip x={100} y={160} start={0} color={C.primary} size={56}>Your turn!</Chip>
      {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => {
        const [x, y] = tilePos(VBOARD, n);
        return <Tile key={n} x={x} y={y} t={100} n={n} opacity={ease(f, n > 10 ? t12 : 0, 8)} />;
      })}
      <Label x={440} y={560} start={t12} size={56} color={G2}>the numbers 1 to 12</Label>
      <QCard x={860} y={290} w={1000} sz={52} N={12} m1={wd(scene, 1, 'different')} start={t12} m1b={t12 + 12} m3={wd(scene, 1, 'product')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={160} w={1200} sz={52} N={12} />
    <Board b={{ x0: 60, y0: 520, t: 76, g: 10, c: 6 }} N={12} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const end = lineEnd(scene, 3);
  const L4 = at(scene, 3);
  const tile = (n: number, x: number, y: number, col: string, s: number, grey = false) =>
    f >= s ? <Tile key={n} x={x} y={y} t={76} n={n} fill={grey ? NEU : col} ink={grey ? C.ink : '#fff'} border={grey ? '#cfd4e2' : col} opacity={ease(f, s, 6) * (grey ? 0.7 : 1)} scale={pop(f, s)} /> : null;
  const link = (x1: number, y1: number, x2: number, y2: number, col: string, s: number) => {
    const p = ease(f, s, 12);
    if (p <= 0) return null;
    return <line x1={x1 + 38} y1={y1 + 38} x2={x1 + 38 + (x2 - x1) * p} y2={y1 + 38 + (y2 - y1) * p} stroke={col} strokeWidth={9} strokeLinecap="round" />;
  };
  const t3 = W(0, 'three');
  const lone = W(2, 'matches');
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {link(330, 320, 230, 460, G1, t3)}
        {link(330, 320, 430, 460, G1, t3 + 8)}
        {link(230, 460, 430, 460, G1, t3 + 16)}
        {link(680, 390, 830, 390, G2, W(1, 'make'))}
        {link(1030, 390, 1180, 390, G3, W(1, 'one', 1))}
      </svg>
      <EqSplit x={100} y={150} size={76} parts={[[T`12`, W(0, 'twelve')], [T`\times 11`, W(0, 'eleven')], [T`\div 2`, W(0, 'two')], [T`= 66`, W(0, 'sixty-six')]]} />
      <Label x={368} y={258} start={W(0, 'leftover')} size={50} color={G1}>leftover 1</Label>
      {tile(1, 330, 320, G1, W(0, 'one', 1))}
      {tile(4, 230, 460, G1, W(0, 'four'))}
      {tile(9, 430, 460, G1, W(0, 'nine'))}
      <Chip x={368} y={575} center start={W(0, 'pairs', 1)} color={G1} size={56}>3</Chip>
      {tile(2, 680, 390, G2, W(1, 'two'))}
      {tile(8, 830, 390, G2, W(1, 'eight'))}
      <Chip x={793} y={500} center start={W(1, 'one')} color={G2} size={56}>1</Chip>
      {tile(3, 1030, 390, G3, W(1, 'three'))}
      {tile(12, 1180, 390, G3, W(1, 'twelve'))}
      <EqSplit x={1000} y={270} size={64} parts={[[T`12 =`, W(1, 'twelve')], [T`4 \times 3`, W(1, 'four')]]} />
      <Chip x={1143} y={500} center start={W(1, 'one', 1)} color={G3} size={56}>1</Chip>
      <Label x={1640} y={300} start={lone} size={48} color={C.muted}>no partner</Label>
      {[5, 6, 7, 10, 11].map((n, i) => tile(n, 1430 + i * 86, 390, G1, lone + i * 3, true))}
      <EqSplit x={100} y={710} size={76} parts={[[T`3`, W(2, 'three')], [T`+ 1`, W(2, 'one')], [T`+ 1`, W(2, 'one', 1)], [T`= 5`, W(2, 'five')]]} />
      {f >= L4 && <EqSplit x={1590} y={560} size={96} parts={[[T`\dfrac{5}{66}`, L4]]} lastColor={OK} />}
      <Confetti x={1400} y={680} start={end} seed={13} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Calendar: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const box = (label: string, s: number) => (
    <div style={{ opacity: ease(f, s, 8), transform: `scale(${pop(f, s)})`, textAlign: 'center' }}>
      <div style={{ width: 200, height: 130, boxSizing: 'border-box', borderRadius: 22, border: `5px dashed ${G2}` }} />
      <div style={{ fontSize: 48, fontWeight: 800, color: G2, marginTop: 6 }}>{label}</div>
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: 660, top: 470, width: 600, height: 330, boxSizing: 'border-box', borderRadius: 30, background: '#fff', border: `6px solid ${C.muted}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', overflow: 'hidden', opacity: ease(f, start, 8) }}>
      <div style={{ height: 70, background: RED }} />
      <div style={{ display: 'flex', justifyContent: 'center', gap: 60, marginTop: 36 }}>
        {box('month', start + 2)}
        {box('day', start + 10)}
      </div>
    </div>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Label x={960} y={190} start={wd(scene, 0, 'pull')} end={L2 + 400} size={76} weight={900} color={G1}>Pull out the biggest square</Label>
      <Eq x={960} y={330} center start={wd(scene, 0, 'exactly')} end={L2 + 400} tex={T`\text{square product} \iff \text{equal leftovers}`} size={72} color={G2} />
      <Calendar start={wd(scene, 1, 'month')} />
      <SignOff start={wd(scene, 1, 'see', 0, -4)} text="See you at the next puzzle!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-total': Total,
  'sol1-leftover': Leftover,
  'sol1-rule': Rule,
  'sol1-groups': Groups,
  'sol1-count': CountScene,
  'sol1-answer': AnswerScene,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 1-10 board with 6 and 7 glowing, "x" and "= ?". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Lucky', <span key="u" style={{ color: RED }}>Multiply?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => {
        const [x, y] = tilePos({ x0: 15, y0: 20, t: 112, g: 10 }, n);
        const on = n === 6 || n === 7;
        return <Tile key={n} x={x} y={y} t={112} n={n} fs={64} fill={on ? '#fff1cf' : NEU} border={on ? G3 : '#cfd4e2'} scale={on ? 1.08 : 1} />;
      })}
      <div style={{ position: 'absolute', left: 10, top: 330, display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ position: 'relative', width: 120, height: 120 }}><Tile x={0} y={0} t={120} n={6} fs={76} fill="#fff1cf" border={G3} /></div>
        <div style={{ fontSize: 72, fontWeight: 900, width: 70, textAlign: 'center' }}>×</div>
        <div style={{ position: 'relative', width: 120, height: 120 }}><Tile x={0} y={0} t={120} n={7} fs={76} fill="#fff1cf" border={G3} /></div>
        <div style={{ fontSize: 72, fontWeight: 900, width: 70, textAlign: 'center' }}>=</div>
        <div style={{ width: 120, height: 120, boxSizing: 'border-box', borderRadius: 18, border: `6px dashed ${G2}`, color: G2, fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
