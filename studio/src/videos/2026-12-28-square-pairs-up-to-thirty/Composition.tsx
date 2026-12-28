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

export const SLUG = '2026-12-28-square-pairs-up-to-thirty';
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
const G6 = '#e85d9e';
const G7 = '#0f9aa8';
const G10 = '#9a5b2e';
const COL: Record<number, string> = { 1: G1, 2: G2, 3: G3, 5: G5, 6: G6, 7: G7 };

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


const Tick: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 76 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})` }}>
      <circle cx="20" cy="20" r="19" fill={OK} />
      <path d="M11 21 L18 28 L30 13" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
};

/** `= ?` that becomes the answer at frame `at`. */
const Ans: React.FC<{ at: number; a: string; size?: number }> = ({ at, a, size = 96 }) => {
  const f = useCurrentFrame();
  return f >= at ? <Tex tex={a} size={size} color={OK} /> : <Tex tex={T`= ?`} size={size} color={C.ink} />;
};

// ---------- tiles and board ----------
const Tile: React.FC<{ x: number; y: number; t: number; n: number | string; fill?: string; ink?: string; border?: string; opacity?: number; scale?: number; fs?: number }> = ({
  x, y, t, n, fill = NEU, ink = C.ink, border = '#cfd4e2', opacity = 1, scale = 1, fs,
}) => (
  <div style={{ position: 'absolute', left: x, top: y, width: t, height: t, boxSizing: 'border-box', borderRadius: t * 0.18, background: fill, color: ink, border: `5px solid ${border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs ?? (t >= 100 ? 72 : 48), fontWeight: 900, opacity, transform: `scale(${scale})`, whiteSpace: 'nowrap' }}>
    {n}
  </div>
);

type BoardPos = { x0: number; y0: number; t: number; g: number };
const BOARD_BIG: BoardPos = { x0: 270, y0: 140, t: 120, g: 20 };
const sm = (y0: number): BoardPos => ({ x0: 60, y0, t: 76, g: 10 });
const tilePos = (b: BoardPos, n: number): [number, number] => [b.x0 + ((n - 1) % 10) * (b.t + b.g), b.y0 + Math.floor((n - 1) / 10) * (b.t + b.g)];
const mixB = (k: number, to: BoardPos): BoardPos => ({ x0: BOARD_BIG.x0 + (to.x0 - BOARD_BIG.x0) * k, y0: BOARD_BIG.y0 + (to.y0 - BOARD_BIG.y0) * k, t: BOARD_BIG.t + (to.t - BOARD_BIG.t) * k, g: BOARD_BIG.g + (to.g - BOARD_BIG.g) * k });
const bfs = (t: number) => 48 + 24 * Math.max(0, (t - 76) / 44);

/** The 1..N board (plain grey tiles). `lit`: tile -> frame it lifts and glows amber (stays lifted). */
const Board: React.FC<{ b: BoardPos; N?: number; lit?: Record<number, number>; start?: number }> = ({ b, N = 30, lit = {}, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: N }, (_, i) => i + 1).map((n) => {
        const [x, y] = tilePos(b, n);
        const on = lit[n] !== undefined && f >= lit[n];
        const p = on ? 1.12 + 0.1 * Math.sin(Math.PI * Math.min(1, (f - lit[n]) / 16)) : 1;
        return <Tile key={n} x={x} y={y - (on ? 8 : 0)} t={b.t} n={n} fs={bfs(b.t)} fill={on ? '#fff1cf' : NEU} border={on ? G3 : '#cfd4e2'} scale={p} opacity={ease(f, start, 8)} />;
      })}
    </>
  );
};

// ---------- question card and the five choice chips ----------
const QTEXT = (sz: number, m1 = INF, m1b = INF, m2 = INF, m3 = INF, N = 30) => {
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <>
      How many pairs {mk(m1, <Tex tex={T`(a, b)`} size={sz} />)} of {mk(m1b, 'positive integers')} with {mk(m2, <Tex tex={T`a < b \le ${N}`} size={sz} />)} have {mk(m3, <><Tex tex={T`ab`} size={sz} /> <span style={{ whiteSpace: 'nowrap' }}>a perfect square</span></>)}?
    </>
  );
};
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; m1?: number; m1b?: number; m2?: number; m3?: number; N?: number }> = ({ x = 60, y = 150, w, sz, start = 0, m1 = INF, m1b = INF, m2 = INF, m3 = INF, N = 30 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, start, 8) }}>
      {QTEXT(sz, m1, m1b, m2, m3, N)}
    </div>
  );
};
const CHOICES = ['15', '16', '19', '24', '30'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? 0.8 + 0.2 * pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? G2 : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ fontSize: Math.max(48, size * 0.8), color: green ? '#fff' : G2 }}>{'ABCDE'[i]}</span>
            <span>{c}</span>
            {green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const W = (w: string) => wd(scene, 0, w);
  const a6 = W('six');
  const a24 = W('twenty-four');
  return (
    <>
      <Board b={BOARD_BIG} lit={{ 6: a6, 24: a24 }} />
      <EqSplit x={960} y={550} center size={96} parts={[[T`6`, a6], [T`\times\,24`, a24], [T`=`, W('is')], [<span key="p" style={{ color: G2 }}>perfect square</span>, W('perfect')]]} />
      <Chip x={960} y={700} center start={W('how')} color={G2} size={60}>how many pairs?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const k = ease(useCurrentFrame(), 0, 16);
  const W = (i: number, w: string) => wd(scene, i, w);
  const p = [W(4, 'fifteen'), W(4, 'sixteen'), W(4, 'nineteen'), W(4, 'twenty-four'), W(4, 'thirty')];
  return (
    <>
      <Board b={mixB(k, sm(380))} />
      <QCard x={60} y={150} w={1800} sz={52} start={16} m1={W(1, 'pairs')} m1b={W(1, 'positive')} m2={W(2, 'less')} m3={W(3, 'times')} />
      <ChoiceRow x={80} y={690} size={64} start={18} pulses={p} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const W = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  const L2 = at(scene, 1);
  return (
    <>
      <Board b={sm(150)} lit={{ 2: W(1, 'two'), 8: W(1, 'eight') }} />
      <Label x={960} y={170} center={false} start={W(0, 'perfect')} size={52} color={G2}>a whole number times itself</Label>
      <EqSplit x={960} y={250} size={84} parts={[[T`36 =`, W(0, 'thirty-six')], [T`6`, W(0, 'six')], [T`\times`, W(0, 'times', 1)], [T`6`, W(0, 'six', 1)]]} />
      <Label x={60} y={450} center={false} start={L2 + 2} size={56} color={G2}>the smaller number goes first</Label>
      <EqSplit x={60} y={560} size={96} parts={[[T`(2, 8)`, W(1, 'two')]]} />
      <Tick x={360} y={568} start={W(1, 'pair')} />
      <EqSplit x={620} y={560} size={96} parts={[[T`(8, 2)`, W(1, 'eight', 1)]]} />
      <Cross x={920} y={568} start={W(1, "isn't")} />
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

// ---------- sol1-leftover ----------
const FLICK: [number, number][] = [[7, 19], [10, 22], [13, 5], [14, 27], [11, 26], [17, 28], [21, 9]];
const NumBox: React.FC<{ x: number; y: number; w: number; n: number; start: number; greenAt?: number }> = ({ x, y, w, n, start, greenAt = start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const g = f >= greenAt;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 100, boxSizing: 'border-box', borderRadius: 20, border: `6px solid ${g ? G1 : '#cfd4e2'}`, background: g ? 'rgba(12,194,129,0.12)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, opacity: ease(f, start, 8), transform: `scale(${pop(f, start)})` }}>{n}</div>
  );
};
const Leftover: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const W = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const pull = W(1, 'pull');
  const fl = FLICK[Math.floor(f / 9) % FLICK.length];
  return (
    <>
      <Board b={sm(150)} lit={{ 18: W(2, 'eighteen'), 12: W(3, 'twelve'), 16: W(3, 'sixteen') }} />
      <Win from={0} to={L1}>
        <Label x={1420} y={190} start={4} size={52} color={C.muted}>test every pair?</Label>
        <div style={{ position: 'absolute', left: 1050, top: 270, width: 740, height: 110, boxSizing: 'border-box', borderRadius: 24, border: `5px dashed ${G2}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Tex tex={T`${fl[0]} \times ${fl[1]}`} size={72} color={C.ink} />
        </div>
      </Win>
      <Win from={L1} to={L2}>
        <Label x={60} y={440} center={false} start={pull} size={60} weight={900}>pull out the biggest square, keep the leftover</Label>
        <Chip x={60} y={580} start={pull} color={C.muted} soft size={56}>a number</Chip>
        <Eq x={420} y={570} start={W(1, 'biggest')} tex={T`\rightarrow`} size={100} />
        <Chip x={600} y={540} start={W(1, 'biggest')} color={G1} size={56}>biggest square</Chip>
        <Chip x={600} y={660} start={W(1, 'keep')} color={G2} size={56}>leftover</Chip>
      </Win>
      <EqSplit x={60} y={405} size={84} parts={[[T`18 =`, W(2, 'eighteen')]]} />
      <NumBox x={330} y={410} w={110} n={9} start={W(2, 'nine')} greenAt={W(2, 'square')} />
      <EqSplit x={480} y={405} size={84} parts={[[T`\times\,2`, W(2, 'times')]]} />
      <Label x={385} y={508} start={W(2, 'square')} size={48} color={G1}>square</Label>
      <Chip x={780} y={410} start={W(2, 'leftover')} color={G2} size={56}>leftover 2</Chip>
      <EqSplit x={60} y={570} size={84} parts={[[T`12 =`, W(3, 'twelve')]]} />
      <NumBox x={330} y={575} w={110} n={4} start={W(3, 'four')} />
      <EqSplit x={480} y={570} size={84} parts={[[T`\times\,3`, W(3, 'times')]]} />
      <Chip x={780} y={575} start={W(3, 'leftover')} color={G3} size={56}>leftover 3</Chip>
      <EqSplit x={60} y={700} size={84} parts={[[T`16 =`, W(3, 'sixteen')]]} />
      <NumBox x={330} y={705} w={130} n={16} start={W(3, 'sixteen')} />
      <EqSplit x={500} y={700} size={84} parts={[[T`\times\,1`, W(3, 'leftover', 1)]]} />
      <Chip x={780} y={705} start={W(3, 'one')} color={G1} size={56}>leftover 1</Chip>
    </>
  );
};

// ---------- sol1-rule ----------
const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const W = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  const blk = (x: number, w: number, color: string, text: string, s: number, y: number) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 110, boxSizing: 'border-box', borderRadius: 22, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, s, 8), transform: `scale(${pop(f, s)})` }}>{text}</div>
  );
  const sqS = W(0, 'square');
  const lS = W(0, 'leftovers');
  const px = (i: number) => 745 + i * 210;
  const pr = [2, 2, 3, 3];
  const prT = [W(1, 'two'), W(1, 'two', 1), W(1, 'three'), W(1, 'three', 1)];
  const arc = (a: number, b: number, col: string, s: number) => (
    <path d={`M${px(a) + 55} 290 Q${(px(a) + px(b)) / 2 + 55} 190 ${px(b) + 55} 290`} stroke={col} strokeWidth={9} fill="none" strokeLinecap="round" strokeDasharray={400} strokeDashoffset={400 * (1 - ease(f, s, 14))} />
  );
  return (
    <>
      <Win from={0} to={L1}>
        <div style={{ position: 'absolute', left: 120, top: 230, width: 578, height: 110, boxSizing: 'border-box', borderRadius: 26, border: '5px dashed #cfd4e2', opacity: ease(f, W(0, 'two'), 8) }} />
        <div style={{ position: 'absolute', left: 860, top: 230, width: 578, height: 110, boxSizing: 'border-box', borderRadius: 26, border: '5px dashed #cfd4e2', opacity: ease(f, W(0, 'numbers'), 8) }} />
        {blk(120, 330, G1, 'square part', sqS, 230)}
        {blk(458, 240, G2, 'leftover', W(0, 'only'), 230)}
        <Eq x={745} y={215} start={W(0, 'numbers')} tex={T`\times`} size={96} />
        {blk(860, 330, G1, 'square part', sqS + 4, 230)}
        {blk(1198, 240, G2, 'leftover', W(0, 'only') + 4, 230)}
        <Eq x={105} y={410} start={W(0, 'make')} tex={T`=`} size={96} />
        {blk(220, 440, G1, 'square × square', W(0, 'make'), 430)}
        <Eq x={690} y={415} start={lS} tex={T`\times`} size={96} />
        {blk(790, 540, G2, 'leftover × leftover', lS, 430)}
        <Label x={440} y={570} start={W(0, 'a')} size={56} color={G1}>always a square</Label>
        <Label x={1060} y={570} start={lS + 8} size={56} color={G2}>only these matter</Label>
      </Win>
      <Win from={L1} to={L3}>
        <EqSplit x={435} y={290} size={96} parts={[[T`36 =`, W(1, 'thirty-six')]]} />
        {pr.map((p, i) => (
          <div key={i}>
            <Tile x={px(i)} y={290} t={110} n={p} fs={72} fill={p === 2 ? '#ece8ff' : '#fff1cf'} border={p === 2 ? G2 : G3} opacity={ease(f, prT[i], 8)} scale={pop(f, prT[i])} />
            {i < 3 ? <Eq x={px(i) + 128} y={300} start={prT[i + 1]} tex={T`\times`} size={72} /> : null}
          </div>
        ))}
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          {arc(0, 1, G2, prT[1])}
          {arc(2, 3, G3, prT[3] + 4)}
        </svg>
        <Label x={960} y={440} start={W(1, 'paired')} size={60} color={C.ink}>every prime has a partner</Label>
      </Win>
      <Win from={L2} to={L3}>
        <Label x={960} y={565} start={W(2, 'leftover')} size={68} weight={900}>a leftover has no repeated prime</Label>
        <Eq x={960} y={690} center start={W(2, 'two')} tex={T`\text{square product} \iff \text{equal leftovers}`} size={72} color={G2} />
      </Win>
      <Tile x={640} y={220} t={140} n={6} fs={84} fill="#fff1cf" border={G3} opacity={ease(f, W(3, 'six'), 8) * (f >= L3 ? 1 : 0)} scale={pop(f, W(3, 'six'))} />
      <Tile x={1140} y={220} t={140} n={24} fs={84} fill="#fff1cf" border={G3} opacity={ease(f, W(3, 'twenty-four'), 8) * (f >= L3 ? 1 : 0)} scale={pop(f, W(3, 'twenty-four'))} />
      <Eq x={925} y={215} start={W(3, 'match')} tex={T`\times`} size={96} />
      <Chip x={710} y={540} center start={W(3, 'both')} color={G6} size={56}>leftover 6</Chip>
      <Chip x={1210} y={540} center start={W(3, 'both')} color={G6} size={56}>leftover 6</Chip>
      <Eq x={925} y={520} start={W(3, 'leftover')} tex={T`=`} size={96} />
      <Eq x={710} y={395} center start={W(3, 'both')} tex={T`6 = 1 \times 6`} size={72} />
      <Eq x={1210} y={395} center start={W(3, 'both')} tex={T`24 = 4 \times 6`} size={72} />
    </>
  );
};

// ---------- sol1-groups ----------
const ALONE = [10, 11, 13, 14, 15, 17, 19, 21, 22, 23, 26, 29, 30];
const ROW_Y = [160, 290, 420];
const SORT_B: BoardPos = sm(560);
const Groups: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  type Mv = { to: [number, number]; at: number; col?: string };
  const target: Record<number, Mv> = {};
  const put = (nums: number[], right: boolean, row: number, ats: number[]) =>
    nums.forEach((n, i) => { target[n] = { to: [(right ? 1420 : 400) + i * 116, ROW_Y[row]], at: ats[i], col: COL[lo(n)] }; });
  put([1, 4, 9, 16, 25], false, 0, [W(0, 'one', 2), W(0, 'four'), W(0, 'nine'), W(0, 'sixteen'), W(0, 'twenty-five')]);
  put([2, 8, 18], false, 1, [W(1, 'two', 1), W(1, 'eight'), W(1, 'eighteen')]);
  put([3, 12, 27], false, 2, [W(2, 'three', 1), W(2, 'twelve'), W(2, 'twenty-seven')]);
  put([5, 20], true, 0, [W(3, 'five', 1), W(3, 'twenty')]);
  put([6, 24], true, 1, [W(3, 'six', 1), W(3, 'twenty-four')]);
  put([7, 28], true, 2, [W(4, 'seven', 1), W(4, 'twenty-eight')]);
  const drift = W(5, 'other');
  const ten = W(5, 'ten');
  ALONE.forEach((n, i) => { target[n] = { to: [344 + i * 96, 660], at: drift + i * 2 }; });
  const lab = (x: number, row: number, k: number, s: number) => <Label key={`${x}${k}`} x={x} y={ROW_Y[row] + 14} center={false} start={s} size={48} weight={900} color={COL[k]}>leftover {k}</Label>;
  return (
    <>
      {lab(110, 0, 1, W(0, 'leftover', 1))}
      {lab(110, 1, 2, W(1, 'leftover'))}
      {lab(110, 2, 3, W(2, 'leftover'))}
      {lab(1130, 0, 5, W(3, 'leftover'))}
      {lab(1130, 1, 6, W(3, 'leftover', 1))}
      {lab(1130, 2, 7, W(4, 'leftover'))}
      <Label x={344} y={594} center={false} start={W(5, 'alone')} size={48} weight={900} color={C.muted}>alone</Label>
      {Array.from({ length: 30 }, (_, i) => i + 1).map((n) => {
        const [bx, by] = tilePos(SORT_B, n);
        const m = target[n];
        const p = m ? ease(f, m.at, 22) : 0;
        const alone = ALONE.includes(n);
        const x = m ? bx + (m.to[0] - bx) * p : bx;
        const y = m ? by + (m.to[1] - by) * p : by;
        const t = alone ? 76 + 4 * p : 76 + 24 * p;
        const col = m?.col;
        const colored = !!col && p > 0.15;
        const pulse = n === 10 ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - ten) / 24))) : 0;
        return <Tile key={n} x={x} y={y} t={t} n={n} fs={48} fill={colored && col ? col : NEU} ink={colored ? '#fff' : C.ink} border={colored && col ? col : '#cfd4e2'} opacity={alone && p > 0.15 ? 0.6 + 0.4 * pulse : 1} scale={1 + 0.3 * pulse} />;
      })}
    </>
  );
};

// ---------- sol1-count ----------
type Cl = { k: number; col: string; nums: number[]; pos: [number, number][]; cx: number; labY: number; badge: [number, number] };
const pent: [number, number][] = [0, 1, 2, 3, 4].map((i) => [330 + 170 * Math.cos(((-90 + 72 * i) * Math.PI) / 180), 430 + 170 * Math.sin(((-90 + 72 * i) * Math.PI) / 180)]);
const CLUSTERS: Cl[] = [
  { k: 1, col: G1, nums: [1, 4, 9, 16, 25], pos: pent, cx: 330, labY: 150, badge: [615, 380] },
  { k: 2, col: G2, nums: [2, 8, 18], pos: [[780, 300], [700, 440], [860, 440]], cx: 818, labY: 200, badge: [818, 540] },
  { k: 3, col: G3, nums: [3, 12, 27], pos: [[1130, 300], [1050, 440], [1210, 440]], cx: 1168, labY: 200, badge: [1168, 540] },
  { k: 5, col: G5, nums: [5, 20], pos: [[1618, 268], [1758, 268]], cx: 1726, labY: 204, badge: [1500, 266] },
  { k: 6, col: G6, nums: [6, 24], pos: [[1618, 438], [1758, 438]], cx: 1726, labY: 374, badge: [1500, 436] },
  { k: 7, col: G7, nums: [7, 28], pos: [[1618, 608], [1758, 608]], cx: 1726, labY: 544, badge: [1500, 606] },
];
const pairsOf = (n: number): [number, number][] => { const r: [number, number][] = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) r.push([i, j]); return r; };
const CountScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  const appear = 2;
  const merge = ease(f, W(1, 'side'), 20);
  const c1 = CLUSTERS[0];
  const ctr = (c: Cl, i: number): [number, number] => [c.pos[i][0] + (c.k === 1 ? 0 : 38), c.pos[i][1] + (c.k === 1 ? 0 : 38)];
  const srcAt = (i: number) => W(0, 'numbers') + i * 14;
  const lk: Record<number, number[]> = {
    2: [0, 1, 2].map((k) => W(2, 'make') + k * 8),
    3: [0, 1, 2].map((k) => W(2, 'groups') + k * 8),
    5: [W(3, 'one')], 6: [W(3, 'one') + 12], 7: [W(3, 'one') + 24],
  };
  const badgeAt: Record<number, number> = { 1: W(1, 'ten'), 2: W(2, 'pairs'), 3: W(2, 'three', 2), 5: W(3, 'one') + 14, 6: W(3, 'one') + 26, 7: W(3, 'one') + 38 };
  const badgeN: Record<number, number> = { 1: 10, 2: 3, 3: 3, 5: 1, 6: 1, 7: 1 };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {/* directed arrows, then merged into single links */}
        {c1.nums.map((_, i) => c1.nums.map((__, j) => {
          if (i === j) return null;
          const [x1, y1] = ctr(c1, i);
          const [x2, y2] = ctr(c1, j);
          const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
          const nx = -dy / len, ny = dx / len;
          const o = 7 * (1 - merge);
          const p = ease(f, srcAt(i) + (j > i ? j - 1 : j) * 3, 14);
          if (p <= 0) return null;
          const fwd = i < j;
          const op = fwd ? 1 : 1 - merge;
          const ex = x1 + dx * p + nx * o, ey = y1 + dy * p + ny * o;
          const ux = dx / len, uy = dy / len;
          const tx = x2 - ux * 50 + nx * o, ty = y2 - uy * 50 + ny * o;
          return (
            <g key={`${i}-${j}`} opacity={op}>
              <line x1={x1 + nx * o} y1={y1 + ny * o} x2={ex} y2={ey} stroke={c1.col} strokeWidth={fwd ? 5 + 4 * merge : 5} strokeLinecap="round" />
              {p >= 1 && merge < 0.5 ? <polygon points={`${tx + ux * 16},${ty + uy * 16} ${tx - uy * 9},${ty + ux * 9} ${tx + uy * 9},${ty - ux * 9}`} fill={c1.col} /> : null}
            </g>
          );
        }))}
        {CLUSTERS.slice(1).map((c) =>
          pairsOf(c.nums.length).map(([a, b], k) => {
            const [x1, y1] = ctr(c, a);
            const [x2, y2] = ctr(c, b);
            const p = ease(f, lk[c.k][k], 12);
            if (p <= 0) return null;
            return <line key={`${c.k}-${k}`} x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={c.col} strokeWidth={9} strokeLinecap="round" />;
          }),
        )}
      </svg>
      {CLUSTERS.map((c) => (
        <div key={c.k}>
          <Label x={c.cx} y={c.labY} start={appear} size={48} weight={900} color={c.col}>leftover {c.k}</Label>
          {c.nums.map((n, i) => (
            <Tile key={n} x={c.pos[i][0] - (c.k === 1 ? 38 : 0)} y={c.pos[i][1] - (c.k === 1 ? 38 : 0)} t={76} n={n} fill={c.col} ink="#fff" border={c.col} opacity={ease(f, appear, 8)} />
          ))}
          <Chip x={c.badge[0]} y={c.badge[1]} center start={badgeAt[c.k]} color={c.col} size={56}>{badgeN[c.k]}</Chip>
        </div>
      ))}
      <EqSplit x={100} y={610} size={76} parts={[[T`5\,\times`, W(0, 'five')], [T`4`, W(0, 'four')], [T`= 20`, W(0, 'twenty')]]} />
      <EqSplit x={100} y={705} size={76} parts={[[T`20 \div 2`, W(1, 'twice')], [T`= 10`, W(1, 'ten')]]} lastColor={G1} />
    </>
  );
};

// ---------- sol1-answer ----------
const AnswerScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const end = lineEnd(scene, 1);
  const W = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  const s = pop(f, L2);
  return (
    <>
      <EqSplit x={330} y={200} size={96} parts={[[T`10`, W(0, 'ten')], [T`+\,3`, W(0, 'three')], [T`+\,3`, W(0, 'three', 1)], [T`+\,1`, W(0, 'one')], [T`+\,1`, W(0, 'one', 1)], [T`+\,1`, W(0, 'one', 2)], [<Ans key="a" at={L2} a={T`= 19`} />, W(0, 'makes')]]} />
      {f >= L2 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 380, display: 'flex', justifyContent: 'center', transform: `scale(${0.6 + 0.4 * Math.min(1.08, s)})`, opacity: ease(f, L2, 6) }}>
          <Tex tex={T`19`} size={220} color={OK} />
        </div>
      )}
      <Confetti x={960} y={500} start={end} seed={21} />
      <Chime start={end} />
      <ChoiceRow x={480} y={700} size={60} greenAt={Math.max(L3, W(2, 'c'))} />
    </>
  );
};

// ---------- sol2 ----------
const S2_Y = [260, 350, 440, 530, 620, 710];
const S2_K = [1, 2, 3, 5, 6, 7];
/** Centre of the column of multiplier m*m (x1, x4, x9, x16, x25). */
const colX = (m: number) => 280 + m * 190;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  const L6 = at(scene, 6);
  const rowY = (k: number) => S2_Y[S2_K.indexOf(k)];
  const tile = (k: number, v: number, s: number, ring?: boolean) => (f >= s ? (
    <Tile key={`${k}-${v}`} x={colX(Math.sqrt(v / k)) - 38} y={rowY(k)} t={76} n={v} fill={COL[k]} ink="#fff" border={ring ? C.ink : COL[k]} opacity={ease(f, s, 6)} scale={pop(f, s) * (ring ? 1.12 : 1)} />
  ) : null);
  const mult: [string, number][] = [['×1', W(1, 'one')], ['×4', W(1, 'four')], ['×9', W(1, 'nine')], ['×16', W(1, 'sixteen')], ['×25', W(1, 'on')]];
  const second = W(3, 'second');
  const rows1 = [1, 4, 9, 16, 25].map((v, i) => W(6, 'leftover') + i * 6);
  const rows2 = [2, 8, 18].map((v, i) => W(6, 'two') + i * 6);
  const badges: [number, number, number][] = [[1, 10, W(6, 'ten')], [2, 3, W(6, 'three', 1)], [3, 3, W(6, 'three', 1) + 6], [5, 1, W(6, 'one', 1)], [6, 1, W(6, 'one', 1) + 6], [7, 1, W(6, 'one', 1) + 12]];
  return (
    <>
      {S2_K.map((k, r) => <Label key={k} x={60} y={S2_Y[r] + 8} center={false} start={2 + r * 3} size={48} weight={900} color={COL[k]}>leftover {k}</Label>)}
      <Label x={60} y={158} center={false} start={W(1, 'multiply')} size={48} color={C.muted}>multiply by</Label>
      {mult.map(([t, s], i) => <Chip key={t} x={colX(i + 1)} y={145} center start={s} color={G2} soft size={52}>{t}</Chip>)}
      <Label x={1400} y={158} center={false} start={W(1, 'pass')} size={52} weight={900} color={RED}>past 30: stop</Label>
      {/* leftover 3: 3, 12, 27, then 48 is past 30 */}
      {tile(3, 3, W(2, 'three', 1))}
      {tile(3, 12, W(2, 'twelve'), f >= second && f < at(scene, 4))}
      {tile(3, 27, W(2, 'twenty-seven'))}
      {f >= W(2, 'forty-eight') && (
        <>
          <Tile x={colX(4) - 38} y={rowY(3)} t={76} n={48} fill="#fff" ink={C.muted} border={RED} opacity={ease(f, W(2, 'forty-eight'), 6)} />
          <Cross x={colX(4) + 52} y={rowY(3) + 10} start={W(2, 'too')} size={56} />
        </>
      )}
      {/* the panel: 4 x leftover */}
      <Win from={W(3, 'four')} to={at(scene, 5)}>
        <Eq x={1400} y={300} start={W(3, 'four')} tex={T`4 \times \text{leftover}`} size={56} color={G2} />
        <EqSplit x={1400} y={430} size={64} parts={[[T`4 \times 7`, W(4, 'four')], [T`= 28`, W(4, 'twenty-eight')]]} />
        <Tick x={1780} y={445} start={W(4, 'fits')} size={64} />
        <EqSplit x={1400} y={540} size={64} parts={[[T`4 \times 8`, W(4, 'four', 1)], [T`= 32`, W(4, 'thirty-two')]]} />
        <Cross x={1780} y={555} start={W(4, 'too')} size={64} />
      </Win>
      {tile(7, 7, W(4, 'seven'))}
      {tile(7, 28, W(4, 'twenty-eight'))}
      {/* 1 to 7 */}
      <Win from={W(5, 'check')} to={L6}>
        {[1, 2, 3, 4, 5, 6, 7].map((n, i) => (
          <Tile key={n} x={1400 + (i % 4) * 100} y={i < 4 ? 300 : 400} t={76} n={n} fill={n === 4 ? '#fff' : COL[n] ?? NEU} ink={n === 4 ? C.muted : '#fff'} border={n === 4 ? RED : COL[n]} opacity={ease(f, W(5, 'check') + i * 4, 6)} />
        ))}
        <Cross x={1752} y={278} start={W(5, 'skip')} size={48} />
        <Label x={1400} y={510} center={false} start={W(5, 'square')} size={48} color={G1}>4 → leftover 1</Label>
      </Win>
      {/* rows fill */}
      {[1, 4, 9, 16, 25].map((v, i) => tile(1, v, rows1[i]))}
      {[2, 8, 18].map((v, i) => tile(2, v, rows2[i]))}
      {tile(5, 5, W(6, 'five'))}{tile(5, 20, W(6, 'five') + 6)}
      {tile(6, 6, W(6, 'six'))}{tile(6, 24, W(6, 'six') + 6)}
      {badges.map(([k, n, s]) => <Chip key={k} x={1390} y={rowY(k) - 1} center start={s} color={COL[k]} size={48} pad="2px 24px">{n}</Chip>)}
      <EqSplit x={1500} y={445} size={104} parts={[[T`= 19`, W(7, 'nineteen')]]} lastColor={OK} />
      <Chip x={1500} y={640} start={W(8, 'long')} color={G2} soft size={56}>1 to 100?</Chip>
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
const Ring: React.FC<{ x: number; y: number; r: number; start: number; end?: number; col?: string }> = ({ x, y, r, start, end = INF, col = G2 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={2 * r + 12} height={2 * r + 12} style={{ position: 'absolute', left: x - r - 6, top: y - r - 6, opacity: ease(f, start, 6), transform: `scale(${pop(f, start)})` }}>
      <circle cx={r + 6} cy={r + 6} r={r} fill="none" stroke={col} strokeWidth={5} strokeDasharray={`${r * 5} ${r * 2}`} strokeLinecap="round" />
      <polygon points={`${r + 6},${6 - 2} ${r + 6 + 12},${6 + 8} ${r + 6},${6 + 18}`} fill={col} />
    </svg>
  );
};
const TriLinks: React.FC<{ cx: number; y: number; nums: number[]; col: string; starts: number[]; linkAt: number; end: number }> = ({ cx, y, nums, col, starts, linkAt, end }) => {
  const f = useCurrentFrame();
  const pts: [number, number][] = [[cx, y], [cx - 90, y + 140], [cx + 90, y + 140]];
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
        {pairsOf(3).map(([a, b], k) => {
          const p = ease(f, linkAt + k * 8, 12);
          if (p <= 0) return null;
          return <line key={k} x1={pts[a][0]} y1={pts[a][1] + 38} x2={pts[a][0] + (pts[b][0] - pts[a][0]) * p} y2={pts[a][1] + 38 + (pts[b][1] - pts[a][1]) * p} stroke={col} strokeWidth={9} strokeLinecap="round" />;
        })}
      </svg>
      <div style={{ opacity: 1 - ease(f, end - 7, 7) }}>
        {nums.map((n, i) => f >= starts[i] ? <Tile key={n} x={pts[i][0] - 38} y={pts[i][1]} t={76} n={n} fill={col} ink="#fff" border={col} opacity={ease(f, starts[i], 6)} scale={pop(f, starts[i])} /> : null)}
      </div>
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L5 = at(scene, 5);
  const W = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const LX = 60, RX = 980, CW = 880;
  const head = (x: number, y: number, ch: string, tex: string, s: number, e: number, sT: number) => (
    <>
      <Chip x={x} y={y} start={s} end={e} color={RED} size={56}>{ch}</Chip>
      <Eq x={x + 150} y={y - 8} start={sT} end={e} tex={tex} size={64} />
    </>
  );
  const xB = LX + 40, xA = RX + 40;
  return (
    <>
      {/* B: the leftover-3 group missed */}
      <Card x={LX} y={160} w={CW} h={665} start={0} end={L3} />
      {head(xB, 190, 'B', T`16`, W(0, 'b'), L3, W(0, 'sixteen'))}
      <Cross x={LX + CW - 120} y={190} start={W(0, 'twenty-seven', 0, 10)} end={L3} />
      <Label x={xB} y={300} center={false} start={W(0, 'missed')} end={L3} size={48} color={C.muted}>the leftover 3 group</Label>
      <Win from={W(0, 'three')} to={L3}>
        <div style={{ opacity: 1 - 0.6 * ease(f, W(0, 'twenty-seven', 0, 14), 12) }}>
        <GroupRow x={xB} y={370} nums={[3, 12, 27]} starts={[W(0, 'three'), W(0, 'twelve'), W(0, 'twenty-seven')]} col={G3} />
        </div>
      </Win>
      <Label x={xB} y={470} center={false} start={W(0, 'twenty-seven', 0, 8)} end={L3} size={52} color={RED}>left out</Label>
      <EqSplit x={xB} y={580} size={72} end={L3} parts={[[T`19`, W(0, 'get')], [T`-\,3`, W(0, 'three')], [T`= 16`, W(0, 'twenty-seven', 0, 4)]]} />
      {/* A: one pair per group */}
      <Card x={RX} y={160} w={CW} h={665} start={L1} end={L5} />
      {head(xA, 190, 'A', T`15`, W(1, 'a'), L5, W(1, 'fifteen'))}
      <Cross x={RX + CW - 120} y={190} start={lineEnd(scene, 1)} end={L5} />
      <Label x={xA} y={300} center={false} start={W(1, 'only')} end={L5} size={48} color={C.muted}>one pair in each later group</Label>
      <EqSplit x={xA} y={370} size={56} end={L5} parts={[[T`10`, W(1, 'counting')], [T`+\,1`, W(1, 'only')], [T`+\,1`, W(1, 'one')], [T`+\,1`, W(1, 'pair')], [T`+\,1`, W(1, 'every')], [T`+\,1`, W(1, 'group')], [T`= 15`, W(1, 'first')]]} />
      <Win from={L2} to={L5}>
        <TriLinks cx={RX + 240} y={500} nums={[2, 8, 18]} col={G2} starts={[W(2, 'two'), W(2, 'eight'), W(2, 'eighteen')]} linkAt={W(2, 'make')} end={L5} />
        <TriLinks cx={RX + 640} y={500} nums={[3, 12, 27]} col={G3} starts={[W(2, 'three', 1), W(2, 'twelve'), W(2, 'twenty-seven')]} linkAt={W(2, 'twenty-seven', 0, 4)} end={L5} />
        <Chip x={RX + 300} y={500} start={W(2, 'pairs')} color={G2} size={56}>3</Chip>
        <Chip x={RX + 700} y={500} start={W(2, 'twenty-seven', 0, 20)} color={G3} size={56}>3</Chip>
      </Win>
      {/* D: squares paired with themselves */}
      <Card x={LX} y={160} w={CW} h={665} start={L3} />
      {head(xB, 190, 'D', T`24`, W(3, 'd'), INF, W(3, 'twenty-four'))}
      <Cross x={LX + CW - 120} y={190} start={W(4, 'less')} />
      <GroupRow x={xB} y={365} nums={[1, 4, 9, 16, 25]} starts={[0, 1, 2, 3, 4].map((i) => W(3, 'square') + i * 5)} col={G1} />
      {[0, 1, 2, 3, 4].map((i) => <Ring key={i} x={xB + i * 86 + 38} y={338} r={19} start={W(3, 'itself') + i * 4} />)}
      <EqSplit x={xB} y={470} size={72} parts={[[T`19`, W(4, 'adds')], [T`+\,5`, W(4, 'five')], [T`= 24`, W(4, 'pairs')]]} />
      <Eq x={xB} y={580} start={W(4, 'four', 1)} tex={T`(4, 4)`} size={72} />
      <Cross x={xB + 260} y={600} start={W(4, 'but')} size={64} />
      <Eq x={xB} y={690} start={W(4, 'less')} tex={T`a < b`} size={72} color={G2} />
      {/* E: every number with itself */}
      <Card x={RX} y={160} w={CW} h={665} start={L5} />
      {head(xA, 190, 'E', T`30`, W(5, 'e'), INF, W(5, 'thirty'))}
      <Cross x={RX + CW - 120} y={190} start={W(5, 'nothing')} />
      {Array.from({ length: 30 }, (_, i) => i + 1).map((n) => {
        const x = xA + ((n - 1) % 10) * 80, y = 310 + Math.floor((n - 1) / 10) * 82;
        return (
          <div key={n}>
            <Tile x={x} y={y} t={76} n={n} opacity={ease(f, W(5, 'each') + n, 6)} />
          </div>
        );
      })}
      <Eq x={xA} y={580} start={W(5, 'itself')} tex={T`(1,1),\ \ldots,\ (30,30)`} size={64} />
      <Cross x={xA + 740} y={590} start={W(5, 'nothing')} size={64} />
      <Eq x={xA} y={690} start={W(5, 'nothing')} tex={T`a < b`} size={72} color={G2} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wd(scene, 0, 'one');
  return (
    <>
      <QCard x={60} y={140} w={1800} sz={52} N={40} />
      {Array.from({ length: 40 }, (_, i) => i + 1).map((n) => {
        const [x, y] = tilePos({ x0: 380, y0: 350, t: 100, g: 16 }, n);
        return <Tile key={n} x={x} y={y} t={100} n={n} fs={60} opacity={ease(f, t0 + n, 6)} />;
      })}
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={145} w={1240} sz={52} N={40} />
    <Board b={sm(520)} N={40} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VA_Y = [170, 262, 354, 446, 538, 630];
const VA_ROWS: [number, number[]][] = [[1, [1, 4, 9, 16, 25]], [2, [2, 8, 18]], [3, [3, 12, 27]], [5, [5, 20]], [6, [6, 24]], [7, [7, 28]]];
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const end = lineEnd(scene, 5);
  const L5 = at(scene, 5);
  const tile = (n: number, x: number, y: number, col: string, s: number) =>
    f >= s ? <Tile key={n} x={x} y={y} t={76} n={n} fill={col} ink="#fff" border={col} opacity={ease(f, s, 6)} scale={pop(f, s)} /> : null;
  const rowX = (i: number) => 356 + i * 86;
  const badge = (y: number, n: number, col: string, s: number) => <Chip x={940} y={y - 1} center start={s} color={col} size={48} pad="2px 24px">{n}</Chip>;
  const lab = (y: number, k: number, s: number) => <Label x={60} y={y + 8} center={false} start={s} size={48} weight={900} color={COL[k]}>leftover {k}</Label>;
  const mv = ease(f, W(3, 'ten'), 24);
  return (
    <>
      {VA_ROWS.map(([k, nums], r) => (
        <div key={k}>
          {lab(VA_Y[r], k, 2 + r * 3)}
          {nums.map((n, i) => tile(n, rowX(i), VA_Y[r], COL[k], 2 + r * 3 + i * 2))}
        </div>
      ))}
      {tile(36, rowX(5), VA_Y[0], G1, W(0, 'thirty-six'))}
      {tile(32, rowX(3), VA_Y[1], G2, W(1, 'thirty-two'))}
      <EqSplit x={1040} y={VA_Y[0] - 8} size={72} parts={[[T`6`, W(0, 'six')], [T`\times\,5`, W(0, 'five')], [T`\div\,2`, W(0, 'two')], [T`= 15`, W(0, 'fifteen')]]} />
      <EqSplit x={1040} y={VA_Y[1] - 8} size={72} parts={[[T`4`, W(1, 'four')], [T`\times\,3`, W(1, 'three')], [T`\div\,2`, W(1, 'two', 1)], [T`= 6`, W(1, 'six')]]} />
      {badge(VA_Y[0], 15, G1, W(0, 'fifteen'))}
      {badge(VA_Y[1], 6, G2, W(1, 'six'))}
      {badge(VA_Y[2], 3, G3, W(2, 'three', 1))}
      {badge(VA_Y[3], 1, G5, W(2, 'one'))}
      {badge(VA_Y[4], 1, G6, W(2, 'one') + 8)}
      {badge(VA_Y[5], 1, G7, W(2, 'one') + 16)}
      {/* ten leaves the shelf and joins forty */}
      <Label x={1138} y={668} start={2} end={W(3, 'ten')} size={48} color={C.muted}>alone</Label>
      <Tile x={1100 + (356 - 1100) * mv} y={722} t={76} n={10} fill={mv > 0.15 ? G10 : NEU} ink={mv > 0.15 ? '#fff' : C.ink} border={mv > 0.15 ? G10 : '#cfd4e2'} opacity={0.6 + 0.4 * mv} />
      <Label x={60} y={730} center={false} start={W(3, 'ten')} size={48} weight={900} color={G10}>leftover 10</Label>
      {tile(40, 442, 722, G10, W(3, 'forty'))}
      {badge(722, 1, G10, W(3, 'one'))}
      {/* the sum */}
      <Win from={W(4, 'three', 1) - 2} to={INF}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d="M1000 456 L1016 456 L1016 702 L1000 702" fill="none" stroke={C.muted} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Win>
      <Chip x={1040} y={540} start={W(4, 'three', 1)} color={C.muted} size={56}>3</Chip>
      <EqSplit x={1040} y={380} size={64} parts={[[T`15`, W(4, 'fifteen')], [T`+\,6`, W(4, 'six')], [T`+\,3`, W(4, 'three')], [T`+\,3`, W(4, 'three', 1)], [T`+\,1`, W(4, 'one')], [<Ans key="a" at={L5} a={T`= 28`} size={64} />, W(4, 'makes')]]} />
      <Confetti x={1450} y={560} start={end} seed={13} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Label x={960} y={260} start={wd(scene, 0, 'pull')} end={L1 + 400} size={76} weight={900} color={G1}>Pull out the biggest square</Label>
      <Eq x={960} y={420} center start={wd(scene, 0, 'two')} end={L1 + 400} tex={T`\text{square product} \iff \text{equal leftovers}`} size={72} color={G2} />
      <Label x={960} y={570} start={wd(scene, 1, 'count')} end={L1 + 400} size={60} weight={800}>then count the pairs in each group</Label>
      <SignOff start={wd(scene, 1, 'keep')} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 1-30 board with 6 and 24 lifted, joined by "x". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Find', 'Every', <span key="u" style={{ color: RED }}>Pair</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      {Array.from({ length: 30 }, (_, i) => i + 1).map((n) => {
        const [x, y] = tilePos({ x0: 0, y0: 60, t: 60, g: 4 }, n);
        const on = n === 6 || n === 24;
        return <Tile key={n} x={x} y={y - (on ? 10 : 0)} t={60} n={n} fs={40} fill={on ? '#fff1cf' : NEU} border={on ? G3 : '#cfd4e2'} scale={on ? 1.15 : 1} />;
      })}
      <div style={{ position: 'absolute', left: 60, top: 380, display: 'flex', alignItems: 'center', gap: 30 }}>
        <div style={{ position: 'relative', width: 150, height: 150 }}><Tile x={0} y={0} t={150} n={6} fs={96} fill="#fff1cf" border={G3} /></div>
        <div style={{ fontSize: 110, fontWeight: 900 }}>×</div>
        <div style={{ position: 'relative', width: 150, height: 150 }}><Tile x={0} y={0} t={150} n={24} fs={96} fill="#fff1cf" border={G3} /></div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
