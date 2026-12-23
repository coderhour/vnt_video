import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-21-two-picks-square';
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
const G5 = '#3aa0ff';
const GCOL: Record<number, string> = { 1: G1, 2: G2, 3: G3, 5: G5 };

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

const lo = (n: number) => {
  let best = 1;
  for (let k = 1; k * k <= n; k++) if (n % (k * k) === 0) best = k * k;
  return n / best;
};

// ---------- building blocks ----------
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

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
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

type BoardPos = { x0: number; y0: number; t: number; g: number };
const BOARD_BIG: BoardPos = { x0: 100, y0: 200, t: 120, g: 20 };
const BOARD_SM: BoardPos = { x0: 60, y0: 150, t: 76, g: 10 };
const tilePos = (b: BoardPos, n: number): [number, number] => [b.x0 + ((n - 1) % 5) * (b.t + b.g), b.y0 + Math.floor((n - 1) / 5) * (b.t + b.g)];
const mixB = (k: number): BoardPos => ({ x0: BOARD_BIG.x0 + (BOARD_SM.x0 - BOARD_BIG.x0) * k, y0: BOARD_BIG.y0 + (BOARD_SM.y0 - BOARD_BIG.y0) * k, t: BOARD_BIG.t + (BOARD_SM.t - BOARD_BIG.t) * k, g: BOARD_BIG.g + (BOARD_SM.g - BOARD_BIG.g) * k });

/** The 1..N board (plain grey tiles). `lit`: tile -> frame it glows amber. */
const Board: React.FC<{ b: BoardPos; N?: number; lit?: Record<number, number>; start?: number; skip?: number[] }> = ({ b, N = 20, lit = {}, start = 0, skip = [] }) => {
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
const QTEXT = (sz: number, m1 = INF, m1b = INF, m3 = INF, N = 20) => {
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <>
      Two {mk(m1, 'different numbers')} are chosen at random from {mk(m1b, <Tex tex={T`1, 2, 3, \ldots, ${N}`} size={sz} />)}. What is the probability that their {mk(m3, 'product is a perfect square')}?
    </>
  );
};
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m1b?: number; m3?: number; N?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m1b = INF, m3 = INF, N = 20 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      {QTEXT(sz, m1, m1b, m3, N)}
    </div>
  );
};
const CHOICES = [T`\dfrac{7}{190}`, T`\dfrac{9}{190}`, T`\dfrac{11}{190}`, T`\dfrac{13}{190}`, T`\dfrac{3}{38}`];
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
  const a6 = wd(scene, 0, 'multiplies');
  const a13 = wd(scene, 0, 'numbers');
  const q = wd(scene, 0, 'twenty');
  const pill = wd(scene, 0, 'your');
  const tag = wd(scene, 0, 'perfect');
  const big = (n: number, s: number) => (
    <div style={{ position: 'absolute', left: n === 6 ? 980 : 1250, top: 250, opacity: ease(f, s, 8), transform: `scale(${pop(f, s)})` }}>
      <Tile x={0} y={0} t={140} n={n} fs={84} fill="#fff1cf" border={G3} />
    </div>
  );
  return (
    <>
      <Board b={BOARD_BIG} lit={{ 6: a6, 13: a13 }} />
      {big(6, a6)}
      <Eq x={1155} y={262} start={a13} tex={T`\times`} size={96} />
      {big(13, a13)}
      <div style={{ position: 'absolute', left: 1430, top: 250, width: 270, height: 140, boxSizing: 'border-box', borderRadius: 24, border: `5px dashed ${G2}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, color: G2, opacity: ease(f, q, 8) }}>= ?</div>
      <Label x={1565} y={425} start={tag} size={56} color={G2}>perfect square?</Label>
      <Chip x={1340} y={580} center start={pill} color={G2} size={64}>Your number?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const p = [wd(scene, 3, 'seven'), wd(scene, 3, 'nine'), wd(scene, 4, 'eleven'), wd(scene, 4, 'thirteen'), wd(scene, 4, 'three')];
  return (
    <>
      <Board b={mixB(k)} />
      <QCard x={540} y={150} w={1320} sz={52} m1={wd(scene, 1, 'two')} m1b={wd(scene, 1, 'one')} m3={wd(scene, 2, 'product')} />
      <ChoiceRow x={80} y={600} size={64} start={4} pulses={p} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Board b={BOARD_SM} lit={{ 2: wd(scene, 1, 'two'), 8: wd(scene, 1, 'eight') }} />
      <Label x={560} y={165} center={false} start={2} size={56} color={G2}>What we know</Label>
      <Label x={560} y={250} center={false} start={wd(scene, 0, 'perfect')} size={52}>perfect square = a whole number times itself</Label>
      <EqSplit x={560} y={340} size={84} parts={[[T`36 =`, wd(scene, 0, 'thirty-six')], [T`6`, wd(scene, 0, 'six')], [T`\times`, wd(scene, 0, 'times', 1)], [T`6`, wd(scene, 0, 'six', 1)]]} />
      <Label x={560} y={500} center={false} start={L2 + 2} size={52}>different numbers: no number twice</Label>
      <EqSplit x={560} y={590} size={80} parts={[[T`\{2, 8\}`, wd(scene, 1, 'two')], [T`= \{8, 2\}`, wd(scene, 1, 'as')]]} />
      <Chip x={560} y={730} start={wd(scene, 1, 'pair')} color={OK} size={52}>one pair</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={52} y={160} />
    <ChoiceRow x={60} y={520} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- sol1-total ----------
const Total: SceneComponent = ({ scene }) => {
  const W = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  return (
    <>
      <Board b={BOARD_SM} />
      <Label x={780} y={200} start={W(0, 'twenty')} size={52} color={G2}>first pick</Label>
      <Label x={1100} y={200} start={W(0, 'nineteen')} size={52} color={G2}>second pick</Label>
      <EqSplit x={680} y={260} size={110} parts={[[T`20`, W(0, 'twenty')], [T`\times 19`, W(0, 'nineteen')], [T`= 380`, W(0, 'three')]]} />
      <EqSplit x={680} y={470} size={110} parts={[[T`380 \div 2`, W(1, 'twice')], [T`= 190`, W(1, 'one')], [W2('pairs'), W(1, 'pairs')]]} lastColor={G1} />
      <Eq x={680} y={650} start={W(1, 'once')} tex={T`\{2, 8\} = \{8, 2\}`} size={64} color="#555" />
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
      <Board b={BOARD_SM} lit={{ 18: W(1, 'eighteen'), 12: W(2, 'twelve'), 16: W(2, 'sixteen') }} />
      <Win from={0} to={L2}>
        <Label x={1220} y={175} start={pull} size={60} weight={900}>pull out the biggest square → leftover</Label>
        <Chip x={620} y={400} start={pull} color={C.muted} soft size={52}>a number</Chip>
        <Eq x={900} y={395} start={W(0, 'biggest')} tex={T`\rightarrow`} size={100} />
        <Chip x={1060} y={340} start={W(0, 'biggest')} color={G1} size={52}>biggest square</Chip>
        <Chip x={1060} y={460} start={W(0, 'keep')} color={G2} size={52}>leftover</Chip>
      </Win>
      {/* 18 */}
      <EqSplit x={620} y={250} size={84} parts={[[T`18 =`, W(1, 'eighteen')]]} />
      <NumBox x={880} y={255} w={110} n={9} start={W(1, 'nine')} greenAt={W(1, 'square')} />
      <EqSplit x={1010} y={250} size={84} parts={[[T`\times 2`, W(1, 'times')]]} />
      <Label x={935} y={365} start={W(1, 'square')} size={48} color={G1}>square</Label>
      <Chip x={1250} y={255} start={W(1, 'leftover', 0, 7)} color={G2} size={56}>leftover 2</Chip>
      {/* 12 */}
      <EqSplit x={620} y={470} size={84} parts={[[T`12 =`, W(2, 'twelve')]]} />
      <NumBox x={880} y={475} w={110} n={4} start={W(2, 'four')} />
      <EqSplit x={1010} y={470} size={84} parts={[[T`\times 3`, W(2, 'times')]]} />
      <Chip x={1250} y={475} start={W(2, 'leftover', 0, 7)} color={G3} size={56}>leftover 3</Chip>
      {/* 16 */}
      <EqSplit x={620} y={640} size={84} parts={[[T`16 =`, W(2, 'sixteen')]]} />
      <NumBox x={880} y={645} w={130} n={16} start={W(2, 'sixteen')} />
      <EqSplit x={1040} y={640} size={84} parts={[[T`\times 1`, W(2, 'leftover', 1)]]} />
      <Label x={945} y={755} start={W(2, 'sixteen')} size={48} color={G1}>square</Label>
      <Chip x={1250} y={645} start={W(2, 'leftover', 1)} color={G1} size={56}>leftover 1</Chip>
    </>
  );
};

// ---------- sol1-rule ----------
const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const W = (i: number, w: string, n = 0) => wd(scene, i, w, n);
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
        <Eq x={120} y={430} start={W(0, 'make')} tex={T`=`} size={96} />
        {blk(220, 440, G1, 'square × square', W(0, 'make'), 430)}
        <Eq x={690} y={435} start={lS} tex={T`\times`} size={96} />
        {blk(790, 540, G2, 'leftover × leftover', lS, 430)}
        <Label x={440} y={570} start={W(0, 'a')} size={56} color={G1}>always a square</Label>
        <Label x={1060} y={570} start={lS + 8} size={56} color={G2}>only these matter</Label>
      </Win>
      <Label x={960} y={260} start={W(1, 'leftover')} size={68} weight={900}>leftovers have no repeated prime</Label>
      <Eq x={960} y={470} start={W(1, 'two')} center tex={T`\text{square product} \iff \text{equal leftovers}`} size={72} color={G2} />
      <Label x={960} y={600} start={W(1, 'only')} size={52} color={C.muted}>each prime needs a partner → it must be in both leftovers</Label>
    </>
  );
};

// ---------- sol1-groups ----------
type Grp = { label: string; col: string; nums: number[]; row: number; labelAt: number; at: number[] };
const ROW_Y = [170, 280, 390, 500];
const Groups: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  const grps: Grp[] = [
    { label: 'leftover 1', col: G1, nums: [1, 4, 9, 16], row: 0, labelAt: W(0, 'leftover', 1), at: [W(0, 'one', 2), W(0, 'four'), W(0, 'nine'), W(0, 'sixteen')] },
    { label: 'leftover 2', col: G2, nums: [2, 8, 18], row: 1, labelAt: W(1, 'leftover'), at: [W(1, 'two', 1), W(1, 'eight'), W(1, 'eighteen')] },
    { label: 'leftover 3', col: G3, nums: [3, 12], row: 2, labelAt: W(2, 'leftover'), at: [W(2, 'three', 1), W(2, 'twelve')] },
    { label: 'leftover 5', col: G5, nums: [5, 20], row: 3, labelAt: W(2, 'leftover', 1), at: [W(2, 'five', 1), W(2, 'twenty')] },
  ];
  const loners = [6, 7, 10, 11, 13, 14, 15, 17, 19];
  const drift = W(3, 'other');
  const seven = W(3, 'seven');
  const target: Record<number, { to: [number, number]; at: number; col?: string }> = {};
  grps.forEach((g) => g.nums.forEach((n, i) => { target[n] = { to: [850 + i * 86, ROW_Y[g.row]], at: g.at[i], col: g.col }; }));
  loners.forEach((n, i) => { target[n] = { to: [850 + i * 86, 660], at: drift + i * 2 }; });
  return (
    <>
      {grps.map((g) => (
        <Chip key={g.label} x={540} y={ROW_Y[g.row] + 2} start={g.labelAt} color={g.col} size={50}>{g.label}</Chip>
      ))}
      <Chip x={540} y={662} start={W(3, 'alone')} color={C.muted} size={50}>alone</Chip>
      {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => {
        const [bx, by] = tilePos(BOARD_SM, n);
        const m = target[n];
        const p = m ? ease(f, m.at, 22) : 0;
        const x = m ? bx + (m.to[0] - bx) * p : bx;
        const y = m ? by + (m.to[1] - by) * p : by;
        const colored = !!m?.col && p > 0.15;
        const loner = !m?.col && !!m && p > 0.15;
        const pulse = n === 7 ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - seven) / 24))) : 0;
        return <Tile key={n} x={x} y={y} t={76} n={n} fill={colored ? m!.col! : NEU} ink={colored ? '#fff' : C.ink} border={colored ? m!.col! : '#cfd4e2'} opacity={loner ? 0.6 + 0.4 * pulse : 1} scale={1 + 0.3 * pulse} />;
      })}
    </>
  );
};

// ---------- sol1-count ----------
type Cl = { col: string; nums: number[]; pos: [number, number][]; count: number; cx: number };
const CLUSTERS: Cl[] = [
  { col: G1, nums: [1, 4, 9, 16], pos: [[170, 240], [320, 240], [170, 380], [320, 380]], count: 6, cx: 283 },
  { col: G2, nums: [2, 8, 18], pos: [[700, 240], [600, 380], [800, 380]], count: 3, cx: 738 },
  { col: G3, nums: [3, 12], pos: [[1050, 310], [1200, 310]], count: 1, cx: 1163 },
  { col: G5, nums: [5, 20], pos: [[1450, 310], [1600, 310]], count: 1, cx: 1563 },
];
const pairsOf = (n: number): [number, number][] => { const r: [number, number][] = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) r.push([i, j]); return r; };
const CountScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  const appear = W(0, 'inside');
  const linkStart: number[][] = [
    [0, 1, 2, 3, 4, 5].map((k) => W(0, 'four', 1) + 6 + k * 14),
    [0, 1, 2].map((k) => W(1, 'three', 1) + k * 8),
    [W(1, 'one')],
    [W(1, 'one') + 6],
  ];
  const chipAt = [W(0, 'six'), W(1, 'pairs'), W(1, 'one'), W(1, 'one', 0, 6)];
  const labels = ['leftover 1', 'leftover 2', 'leftover 3', 'leftover 5'];
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {CLUSTERS.map((c, ci) =>
          pairsOf(c.nums.length).map(([a, b], k) => {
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
          <Chip x={c.cx} y={490} center start={chipAt[ci]} color={c.col} size={56}>{c.count}</Chip>
        </div>
      ))}
      <EqSplit x={160} y={600} size={76} parts={[[T`4 \times`, W(0, 'four', 1)], [T`3`, W(0, 'three')], [T`\div 2`, W(0, 'two')], [T`= 6`, W(0, 'six')]]} />
      <EqSplit x={160} y={730} size={76} parts={[[T`6`, W(2, 'six')], [T`+ 3`, W(2, 'three')], [T`+ 1`, W(2, 'one')], [T`+ 1`, W(2, 'one', 1)], [T`= 11`, W(2, 'eleven')], [<span key="g" style={{ fontSize: 56, color: G1 }}>good pairs</span>, W(2, 'good')]]} lastColor={G1} />
    </>
  );
};

// ---------- sol1-answer ----------
const AnswerScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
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
          <Tex tex={T`\dfrac{11}{190}`} size={150} color={OK} />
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
const SQ: { sq: number; label: number; chips: { t: string; w: [number, string, number] }[]; lw: [number, string, number] }[] = [
  { sq: 4, label: 4, lw: [1, 'four', 0], chips: [{ t: '1 \\times 4', w: [1, 'one', 0] }] },
  { sq: 9, label: 9, lw: [1, 'nine', 0], chips: [{ t: '1 \\times 9', w: [1, 'one', 1] }] },
  { sq: 16, label: 16, lw: [2, 'sixteen', 0], chips: [{ t: '1 \\times 16', w: [2, 'one', 0] }, { t: '2 \\times 8', w: [2, 'two', 0] }] },
  { sq: 36, label: 36, lw: [2, 'thirty-six', 0], chips: [{ t: '2 \\times 18', w: [2, 'two', 1] }, { t: '3 \\times 12', w: [2, 'three', 0] }, { t: '4 \\times 9', w: [2, 'four', 0] }] },
  { sq: 64, label: 64, lw: [3, 'sixty-four', 0], chips: [{ t: '4 \\times 16', w: [3, 'four', 0] }] },
  { sq: 100, label: 100, lw: [3, 'one', 0], chips: [{ t: '5 \\times 20', w: [3, 'five', 0] }] },
  { sq: 144, label: 144, lw: [4, 'forty-four', 0], chips: [{ t: '8 \\times 18', w: [4, 'eight', 0] }, { t: '9 \\times 16', w: [4, 'nine', 0] }] },
];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L7 = at(scene, 6);
  const W = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  const cnt = [1, 1, 2, 3, 1, 1, 2];
  const cntAt = [W(6, 'one', 0), W(6, 'one', 1), W(6, 'two', 0), W(6, 'three'), W(6, 'one', 2), W(6, 'one', 3), W(6, 'two', 1)];
  const ry = (k: number) => 240 + k * 86;
  return (
    <>
      <EqSplit x={100} y={140} size={68} parts={[[T`19 \times 20`, W(0, 'nineteen')], [T`= 380`, W(0, 'three')]]} />
      {SQ.map((r, k) => (
        <div key={r.sq}>
          <EqSplit x={100} y={ry(k)} size={60} parts={[[`${r.label} =`, W(r.lw[0], r.lw[1], r.lw[2])]]} />
          {r.chips.map((c, j) => (
            <Chip key={j} x={340 + j * 240} y={ry(k) - 2} start={W(c.w[0], c.w[1], c.w[2])} color={G2} soft size={48} pad="0px 20px"><Tex tex={c.t} size={48} color={G2} /></Chip>
          ))}
          <div style={{ position: 'absolute', left: 1085, top: ry(k) - 4, width: 70, height: 70, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, opacity: ease(f, cntAt[k], 6), transform: `scale(${pop(f, cntAt[k])})` }}>{cnt[k]}</div>
        </div>
      ))}
      <Win from={W(5, 'every')} to={L7}>
        <Label x={1250} y={250} center={false} w={640} start={W(5, 'over')} size={48} color={RED}>needs a number over 20</Label>
        <Label x={1250} y={330} center={false} w={640} start={W(5, 'same')} size={48} color={RED}>or the same number twice</Label>
        <Eq x={1250} y={420} start={W(5, 'fourteen')} tex={T`14 \times 14`} size={72} />
        <Cross x={1560} y={425} start={W(5, 'fourteen', 1)} />
      </Win>
      <EqSplit x={1250} y={470} size={120} parts={[[T`= 11`, W(6, 'eleven')]]} lastColor={OK} />
      <Chip x={1215} y={640} start={W(7, 'short')} color={G1} soft size={48}>short list? use this</Chip>
      <Chip x={1215} y={730} start={W(7, 'double-check')} color={G2} soft size={48}>double-check groups</Chip>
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
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const W = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const dAt = W(4, 'd');
  const LX = 60, RX = 980, CW = 880;
  const head = (x: number, y: number, ch: string, tex: string, s: number, e: number, sT: number) => (
    <>
      <Chip x={x} y={y} start={s} end={e} color={RED} size={60}>{ch}</Chip>
      {tex ? <Eq x={x + 150} y={y - 8} start={sT} end={e} tex={tex} size={64} /> : null}
    </>
  );
  return (
    <>
      {/* B */}
      <Card x={LX} y={160} w={CW} h={680} start={0} end={L4} />
      {head(LX + 40, 190, 'B', T`\dfrac{9}{190}`, W(0, 'b'), L4, W(0, 'nine'))}
      <Cross x={LX + CW - 120} y={190} start={W(1, 'twenty', 0, 14)} end={L4} />
      <Label x={LX + 40} y={350} center={false} start={W(0, 'counts')} end={L4} size={48} color={C.muted}>counts only these two groups</Label>
      <Win from={W(0, 'leftover', 0, -6)} to={L4}>
        <GroupRow x={LX + 40} y={415} nums={[1, 4, 9, 16]} starts={[W(0, 'one', 1), W(0, 'one', 1) + 4, W(0, 'one', 1) + 8, W(0, 'one', 1) + 12]} col={G1} />
        <GroupRow x={LX + 450} y={415} nums={[2, 8, 18]} starts={[W(0, 'two'), W(0, 'two') + 4, W(0, 'two') + 8]} col={G2} />
      </Win>
      <EqSplit x={LX + 40} y={510} size={64} parts={[[T`6 + 3`, W(0, 'groups', 0, -6)], [T`= 9`, W(0, 'groups', 0, 6)]]} />
      <Win from={W(1, 'three')} to={L4}>
        <GroupRow x={LX + 40} y={640} nums={[3, 12]} starts={[W(1, 'three'), W(1, 'twelve')]} col={G3} />
        <GroupRow x={LX + 450} y={640} nums={[5, 20]} starts={[W(1, 'five'), W(1, 'twenty')]} col={G5} />
      </Win>
      <Strike x={LX + 30} y={700} w={190} start={W(1, 'twelve', 0, 10)} end={L4} />
      <Strike x={LX + 440} y={700} w={190} start={W(1, 'twenty', 0, 10)} end={L4} />
      <Label x={LX + 40} y={740} center={false} start={W(1, 'out')} end={L4} size={52} color={RED}>left out</Label>
      <Label x={LX + 450} y={740} center={false} start={W(1, 'out')} end={L4} size={52} color={RED}>left out</Label>
      {/* A */}
      <Card x={RX} y={160} w={CW} h={680} start={L3} end={dAt} />
      {head(RX + 40, 190, 'A', T`\dfrac{7}{190}`, W(2, 'a'), dAt, W(2, 'seven'))}
      <Cross x={RX + CW - 120} y={190} start={W(2, 'eight', 0, 16)} end={dAt} />
      <Label x={RX + 40} y={350} center={false} start={W(2, 'what')} end={dAt} size={48} color={C.muted}>a way to get 7: only squares</Label>
      <Win from={W(2, 'squares')} to={dAt}>
        <GroupRow x={RX + 40} y={415} nums={[1, 4, 9, 16]} starts={[0, 4, 8, 12].map((d) => W(2, 'squares') + d)} col={G1} />
        <Label x={RX + 410} y={423} center={false} start={W(2, 'squares', 0, 14)} size={56} color={G1}>6 pairs</Label>
      </Win>
      <Chip x={RX + 40} y={535} start={W(2, 'two')} end={dAt} color={G2} soft size={52}><Tex tex={T`2 \times 8`} size={52} color={G2} /> <span>1 pair</span></Chip>
      <EqSplit x={RX + 40} y={660} size={72} parts={[[T`6 + 1 = 7`, W(2, 'eight')]]} />
      {/* E */}
      <Card x={LX} y={160} w={CW} h={680} start={L4} />
      {head(LX + 40, 190, 'E', '', W(3, 'e'), INF, 0)}
      <Cross x={LX + CW - 120} y={190} start={W(4, 'many')} />
      <Chip x={LX + 250} y={340} start={W(3, 'five')} color={G1} size={52}>× 5</Chip>
      <Chip x={LX + 250} y={510} start={W(3, 'bottom')} color={G1} size={52}>× 5</Chip>
      <Eq x={LX + 40} y={380} start={W(3, 'three')} tex={T`\dfrac{3}{38}`} size={84} />
      <Eq x={LX + 440} y={380} start={W(3, 'fifteen')} tex={T`= \dfrac{15}{190}`} size={84} />
      <EqSplit x={LX + 40} y={680} size={72} parts={[[T`15 - 11 =`, L5], [T`4`, W(4, 'four')], [<span key="m" style={{ color: RED }}>too many</span>, W(4, 'too')]]} />
      {/* D */}
      <Card x={RX} y={160} w={CW} h={680} start={dAt} />
      {head(RX + 40, 190, 'D', T`\dfrac{13}{190}`, dAt, INF, W(4, 'thirteen'))}
      <Cross x={RX + CW - 120} y={190} start={W(4, 'many', 1)} />
      <EqSplit x={RX + 40} y={400} size={72} parts={[[T`13 - 11 =`, W(4, 'is')], [T`2`, W(4, 'two')], [<span key="m" style={{ color: RED }}>too many</span>, W(4, 'many', 1)]]} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wd(scene, 0, 'one', 0, 2);
  return (
    <>
      <Chip x={540} y={160} start={0} color={C.primary} size={56}>Your turn!</Chip>
      {Array.from({ length: 15 }, (_, i) => i + 1).map((n) => {
        const [x, y] = tilePos({ x0: 100, y0: 290, t: 120, g: 20 }, n);
        return <Tile key={n} x={x} y={y} t={120} n={n} opacity={ease(f, t0 + n, 6)} />;
      })}
      <Label x={440} y={730} start={wd(scene, 0, 'fifteen')} size={56} color={G2}>the numbers 1 to 15</Label>
      <QCard x={860} y={290} w={1000} sz={52} N={15} m1={wd(scene, 1, 'two')} m1b={wd(scene, 1, 'two')} m3={wd(scene, 1, 'product')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={160} w={1200} sz={52} N={15} />
    <Board b={{ x0: 60, y0: 520, t: 76, g: 10 }} N={15} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const end = lineEnd(scene, 3);
  const L4 = at(scene, 3);
  const tile = (n: number, x: number, y: number, col: string, s: number, extra?: { op?: number }) =>
    f >= s ? <Tile key={n} x={x} y={y} t={76} n={n} fill={col} ink="#fff" border={col} opacity={ease(f, s, 6) * (extra?.op ?? 1)} scale={pop(f, s)} /> : null;
  const link = (x1: number, y1: number, x2: number, y2: number, col: string, s: number) => {
    const p = ease(f, s, 12);
    if (p <= 0) return null;
    return <line x1={x1 + 38} y1={y1 + 38} x2={x1 + 38 + (x2 - x1) * p} y2={y1 + 38 + (y2 - y1) * p} stroke={col} strokeWidth={9} strokeLinecap="round" />;
  };
  const pr = W(0, 'pairs', 1);
  const t3 = W(0, 'three', 0);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {link(330, 320, 230, 460, G1, t3)}
        {link(330, 320, 430, 460, G1, t3 + 8)}
        {link(230, 460, 430, 460, G1, t3 + 16)}
        {link(680, 390, 830, 390, G2, W(1, 'one'))}
        {link(1030, 390, 1180, 390, G3, W(1, 'one', 1))}
      </svg>
      <EqSplit x={100} y={150} size={76} parts={[[T`15 \times 14`, W(0, 'fourteen')], [T`\div 2`, W(0, 'two')], [T`= 105`, W(0, 'one')]]} />
      <Label x={330} y={258} start={W(0, 'leftover')} size={50} color={G1}>leftover 1</Label>
      {tile(1, 330, 320, G1, W(0, 'one', 2))}
      {tile(4, 230, 460, G1, W(0, 'four'))}
      {tile(9, 430, 460, G1, W(0, 'nine'))}
      <Chip x={330} y={575} center start={pr} color={G1} size={56}>3</Chip>
      {tile(2, 680, 390, G2, W(1, 'two'))}
      {tile(8, 830, 390, G2, W(1, 'eight'))}
      <Chip x={793} y={500} center start={W(1, 'one')} color={G2} size={56}>1</Chip>
      {tile(3, 1030, 390, G3, W(1, 'three'))}
      {tile(12, 1180, 390, G3, W(1, 'twelve'))}
      <Chip x={1143} y={500} center start={W(1, 'one', 1)} color={G3} size={56}>1</Chip>
      {tile(5, 1430, 390, G5, W(1, 'five'))}
      {f >= W(1, 'twenty') && <Tile x={1560} y={390} t={76} n={20} fill="#fff" ink={C.muted} border="#cfd4e2" opacity={ease(f, W(1, 'twenty'), 6)} />}
      <Strike x={1550} y={422} w={96} start={W(1, 'gone')} />
      <EqSplit x={100} y={710} size={76} parts={[[T`3`, W(2, 'three')], [T`+ 1`, W(2, 'one')], [T`+ 1`, W(2, 'one', 1)], [T`= 5`, W(2, 'five')]]} />
      <Eq x={780} y={640} start={W(2, 'five', 1)} tex={T`\dfrac{5}{105}`} size={72} />
      {f >= L4 && <EqSplit x={1130} y={640} size={92} parts={[[T`= \dfrac{1}{21}`, L4]]} lastColor={OK} />}
      <Confetti x={1650} y={500} start={end} seed={13} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Label x={960} y={260} start={wd(scene, 0, 'pull')} end={L2 + 400} size={76} weight={900} color={G1}>Pull out the biggest square</Label>
      <Eq x={960} y={420} center start={wd(scene, 0, 'two')} end={L2 + 400} tex={T`\text{square product} \iff \text{equal leftovers}`} size={72} color={G2} />
      <SignOff start={at(scene, 1, 0.1)} text="Sort 1 to 30 by leftovers. Happy counting!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 1-20 board with 6 and 13 glowing, "x" and "= ?". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', 'Pairs', <span key="u" style={{ color: RED }}>Work?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => {
        const [x, y] = tilePos({ x0: 50, y0: 10, t: 100, g: 10 }, n);
        const on = n === 6 || n === 13;
        return <Tile key={n} x={x} y={y} t={100} n={n} fs={60} fill={on ? '#fff1cf' : NEU} border={on ? G3 : '#cfd4e2'} scale={on ? 1.1 : 1} />;
      })}
      <div style={{ position: 'absolute', left: 20, top: 470, display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ position: 'relative', width: 110, height: 110 }}><Tile x={0} y={0} t={110} n={6} fs={72} fill="#fff1cf" border={G3} /></div>
        <div style={{ fontSize: 80, fontWeight: 900, width: 110, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', top: 0 }}>×</div>
        <div style={{ position: 'relative', width: 110, height: 110 }}><Tile x={0} y={0} t={110} n={13} fs={72} fill="#fff1cf" border={G3} /></div>
        <div style={{ marginLeft: 70, width: 150, height: 110, boxSizing: 'border-box', borderRadius: 22, border: `6px dashed ${G2}`, color: G2, fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>= ?</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void lo;
