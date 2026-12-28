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

export const SLUG = '2026-12-28-square-products-ordered-to-30';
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
const G6 = '#e0569b';
const G7 = '#14b8a6';
const G10 = '#ff7a45';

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
/** A coloured group tile. */
const GTile: React.FC<{ x: number; y: number; n: number; col: string; t?: number; opacity?: number; scale?: number }> = ({ x, y, n, col, t = 76, opacity = 1, scale = 1 }) => (
  <Tile x={x} y={y} t={t} n={n} fill={col} ink="#fff" border={col} opacity={opacity} scale={scale} />
);

type BoardPos = { x0: number; y0: number; t: number; g: number };
const BOARD_BIG: BoardPos = { x0: 120, y0: 150, t: 110, g: 16 };
const BOARD_SM: BoardPos = { x0: 60, y0: 150, t: 76, g: 10 };
const tilePos = (b: BoardPos, n: number): [number, number] => [b.x0 + ((n - 1) % 6) * (b.t + b.g), b.y0 + Math.floor((n - 1) / 6) * (b.t + b.g)];
const mixB = (k: number): BoardPos => ({ x0: BOARD_BIG.x0 + (BOARD_SM.x0 - BOARD_BIG.x0) * k, y0: BOARD_BIG.y0 + (BOARD_SM.y0 - BOARD_BIG.y0) * k, t: BOARD_BIG.t + (BOARD_SM.t - BOARD_BIG.t) * k, g: BOARD_BIG.g + (BOARD_SM.g - BOARD_BIG.g) * k });

/** The 1..30 board (plain grey tiles). `lit`: tile -> frame it glows amber. */
const Board: React.FC<{ b: BoardPos; N?: number; lit?: Record<number, number>; start?: number }> = ({ b, N = 30, lit = {}, start = 0 }) => {
  const f = useCurrentFrame();
  const k = (b.t - 76) / 34;
  return (
    <>
      {Array.from({ length: N }, (_, i) => i + 1).map((n) => {
        const [x, y] = tilePos(b, n);
        const on = lit[n] !== undefined && f >= lit[n];
        const p = on ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - lit[n]) / 16)) : 1;
        return <Tile key={n} x={x} y={y} t={b.t} n={n} fs={48 + 24 * k} fill={on ? '#fff1cf' : NEU} border={on ? G3 : '#cfd4e2'} scale={p} opacity={ease(f, start, 8)} />;
      })}
    </>
  );
};

// ---------- question card and the five choice chips ----------
const QTEXT = (sz: number, mOrd = INF, mBound = INF, mPerf = INF, N = 30) => {
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <>
      How many {mk(mOrd, 'ordered pairs')} <Tex tex={T`(a, b)`} size={sz} /> of integers with {mk(mBound, <span style={{ whiteSpace: 'nowrap' }}><Tex tex={T`1 \le a, b \le ${N}`} size={sz} /></span>)} have <Tex tex={T`ab`} size={sz} /> {mk(mPerf, 'a perfect square')}?
    </>
  );
};
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; mOrd?: number; mBound?: number; mPerf?: number; N?: number }> = ({ x = 60, y = 150, w, sz, mOrd = INF, mBound = INF, mPerf = INF, N = 30 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      {QTEXT(sz, mOrd, mBound, mPerf, N)}
    </div>
  );
};
const CHOICES = ['55', '60', '68', '72', '90'];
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
            <span style={{ color: green ? '#fff' : G2 }}>{'ABCDE'[i]}</span>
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
  const f = useCurrentFrame();
  const a6 = wd(scene, 0, 'six');
  const a24 = wd(scene, 0, 'twenty-four');
  const lit: Record<number, number> = {};
  for (let n = 1; n <= 30; n++) lit[n] = at(scene, 1) + n;
  lit[6] = a6;
  lit[24] = a24;
  const big = (n: number, x: number, s: number) => (
    <div style={{ position: 'absolute', left: x, top: 250, opacity: ease(f, s, 8), transform: `scale(${pop(f, s)})` }}>
      <Tile x={0} y={0} t={140} n={n} fs={84} fill="#fff1cf" border={G3} />
    </div>
  );
  return (
    <>
      <Board b={BOARD_BIG} lit={lit} />
      {big(6, 940, a6)}
      <Eq x={1140} y={262} start={wd(scene, 0, 'times')} tex={T`\times`} size={96} />
      {big(24, 1260, a24)}
      <EqSplit x={940} y={470} size={96} parts={[[T`6`, a6], [T`\times 24`, a24], [T`= 12`, wd(scene, 0, 'twelve')], [T`\times 12`, wd(scene, 0, 'twelve', 1)]]} />
      <Chip x={1400} y={660} center start={wd(scene, 1, 'how')} color={G2} size={72}>How many pairs?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const k = ease(useCurrentFrame(), 0, 26);
  const p = [wd(scene, 3, 'fifty-five'), wd(scene, 3, 'sixty'), wd(scene, 3, 'sixty-eight'), wd(scene, 3, 'seventy-two'), wd(scene, 3, 'ninety')];
  return (
    <>
      <Board b={mixB(k)} />
      <QCard x={620} y={150} w={1260} sz={52} mBound={wd(scene, 1, 'one')} mOrd={wd(scene, 2, 'ordered')} mPerf={wd(scene, 2, 'perfect')} />
      <ChoiceRow x={80} y={640} size={64} start={4} pulses={p} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const W = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  return (
    <>
      <Board b={BOARD_SM} lit={{ 2: W(1, 'two'), 8: W(1, 'eight') }} />
      <Label x={620} y={160} center={false} start={2} size={56} color={G2}>What we know</Label>
      <Label x={620} y={240} center={false} start={W(0, 'perfect')} size={52}>perfect square = a whole number times itself</Label>
      <EqSplit x={620} y={320} size={84} parts={[[T`36 =`, W(0, 'thirty-six')], [T`6`, W(0, 'six')], [T`\times`, W(0, 'times', 1)], [T`6`, W(0, 'six', 1)]]} />
      <Chip x={620} y={480} start={W(1, 'two')} color={G2} soft size={52}><Tex tex={T`(2, 8)`} size={60} color={G2} /></Chip>
      <Chip x={960} y={480} start={W(1, 'eight', 1)} color={G2} soft size={52}><Tex tex={T`(8, 2)`} size={60} color={G2} /></Chip>
      <Chip x={1300} y={480} start={W(1, 'pairs')} color={OK} size={52}>2 pairs</Chip>
      <Chip x={620} y={680} start={W(2, 'nothing')} color={G1} size={56}>a = b is allowed</Chip>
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
const NumBox: React.FC<{ x: number; y: number; w: number; n: number; start: number; greenAt?: number }> = ({ x, y, w, n, start, greenAt = start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const g = f >= greenAt;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 100, boxSizing: 'border-box', borderRadius: 20, border: `6px solid ${g ? G1 : '#cfd4e2'}`, background: g ? 'rgba(12,194,129,0.12)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, opacity: ease(f, start, 8), transform: `scale(${pop(f, start)})` }}>{n}</div>
  );
};
const Leftover: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const W = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const pull = W(1, 'pull');
  return (
    <>
      <Board b={BOARD_SM} lit={{ 18: W(2, 'eighteen'), 12: W(3, 'twelve'), 16: W(3, 'sixteen') }} />
      <Eq x={1100} y={300} center start={W(0, 'product')} end={L1} tex={T`a \times b = \text{square?}`} size={96} />
      <Win from={L1} to={L2}>
        <Label x={1220} y={175} start={pull} size={60} weight={900}>pull out the biggest square → leftover</Label>
        <Chip x={620} y={400} start={pull} color={C.muted} soft size={52}>a number</Chip>
        <Eq x={930} y={375} start={W(1, 'biggest')} tex={T`\rightarrow`} size={100} />
        <Chip x={1060} y={340} start={W(1, 'biggest')} color={G1} size={52}>biggest square</Chip>
        <Chip x={1060} y={460} start={W(1, 'keep')} color={G2} size={52}>leftover</Chip>
      </Win>
      {/* 18 */}
      <EqSplit x={620} y={250} size={84} parts={[[T`18 =`, W(2, 'eighteen')]]} />
      <NumBox x={880} y={255} w={110} n={9} start={W(2, 'nine')} greenAt={W(2, 'square')} />
      <EqSplit x={1010} y={250} size={84} parts={[[T`\times 2`, W(2, 'times')]]} />
      <Label x={935} y={365} start={W(2, 'square')} size={48} color={G1}>square</Label>
      <Chip x={1250} y={255} start={W(2, 'two', 1)} color={G2} size={56}>leftover 2</Chip>
      {/* 12 */}
      <EqSplit x={620} y={470} size={84} parts={[[T`12 =`, W(3, 'twelve')]]} />
      <NumBox x={880} y={475} w={110} n={4} start={W(3, 'four')} />
      <EqSplit x={1010} y={470} size={84} parts={[[T`\times 3`, W(3, 'times')]]} />
      <Chip x={1250} y={475} start={W(3, 'leftover', 0, 7)} color={G3} size={56}>leftover 3</Chip>
      {/* 16 */}
      <EqSplit x={620} y={640} size={84} parts={[[T`16 =`, W(3, 'sixteen')]]} />
      <NumBox x={880} y={645} w={130} n={16} start={W(3, 'sixteen')} />
      <EqSplit x={1040} y={640} size={84} parts={[[T`\times 1`, W(3, 'leftover', 1)]]} />
      <Label x={945} y={755} start={W(3, 'sixteen')} size={48} color={G1}>square</Label>
      <Chip x={1250} y={645} start={W(3, 'leftover', 1)} color={G1} size={56}>leftover 1</Chip>
    </>
  );
};

// ---------- sol1-rule ----------
const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const W = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  const blk = (x: number, w: number, color: string, text: string, s: number, y: number) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 110, boxSizing: 'border-box', borderRadius: 22, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, s, 8), transform: `scale(${pop(f, s)})` }}>{text}</div>
  );
  const sqS = W(0, 'square');
  const lS = W(0, 'leftovers');
  return (
    <>
      <Win from={0} to={L1}>
        <div style={{ position: 'absolute', inset: 0, left: 181 }}>
        <div style={{ position: 'absolute', left: 120, top: 230, width: 578, height: 110, boxSizing: 'border-box', borderRadius: 26, border: '5px dashed #cfd4e2', opacity: ease(f, W(0, 'two'), 8) }} />
        <div style={{ position: 'absolute', left: 860, top: 230, width: 578, height: 110, boxSizing: 'border-box', borderRadius: 26, border: '5px dashed #cfd4e2', opacity: ease(f, W(0, 'numbers'), 8) }} />
        {blk(120, 330, G1, 'square part', sqS, 230)}
        {blk(458, 240, G2, 'leftover', W(0, 'only'), 230)}
        <Eq x={745} y={235} start={W(0, 'numbers')} tex={T`\times`} size={96} />
        {blk(860, 330, G1, 'square part', sqS + 4, 230)}
        {blk(1198, 240, G2, 'leftover', W(0, 'only') + 4, 230)}
        <Eq x={92} y={430} start={W(0, 'make')} tex={T`=`} size={96} />
        {blk(220, 440, G1, 'square × square', W(0, 'make'), 430)}
        <Eq x={690} y={435} start={lS} tex={T`\times`} size={96} />
        {blk(790, 540, G2, 'leftover × leftover', lS, 430)}
        <Label x={440} y={570} start={W(0, 'a')} size={56} color={G1}>always a square</Label>
        <Label x={1060} y={570} start={lS + 8} size={56} color={G2}>only these matter</Label>
        </div>
      </Win>
      <Label x={960} y={260} start={W(1, 'leftover')} size={68} weight={900}>leftovers have no repeated prime</Label>
      <Eq x={960} y={470} start={W(1, 'two')} center tex={T`\text{square product} \iff \text{equal leftovers}`} size={72} color={G2} />
      <Label x={960} y={600} start={W(1, 'only')} size={52} color={C.muted}>each prime needs a partner → it must be in both leftovers</Label>
    </>
  );
};

// ---------- sol1-groups ----------
type Grp = { label: string; col: string; nums: number[]; row: number; labelAt: number; at: number[] };
const ROW_Y = [150, 238, 326, 414, 502, 590];
const SHELF_Y = 704;
const Groups: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  const grps: Grp[] = [
    { label: 'leftover 1', col: G1, nums: [1, 4, 9, 16, 25], row: 0, labelAt: W(0, 'leftover'), at: [W(0, 'one', 2), W(0, 'four'), W(0, 'nine'), W(0, 'sixteen'), W(0, 'twenty-five')] },
    { label: 'leftover 2', col: G2, nums: [2, 8, 18], row: 1, labelAt: W(1, 'leftover'), at: [W(1, 'two', 1), W(1, 'eight'), W(1, 'eighteen')] },
    { label: 'leftover 3', col: G3, nums: [3, 12, 27], row: 2, labelAt: W(2, 'leftover'), at: [W(2, 'three', 1), W(2, 'twelve'), W(2, 'twenty-seven')] },
    { label: 'leftover 5', col: G5, nums: [5, 20], row: 3, labelAt: W(3, 'five'), at: [W(3, 'five'), W(3, 'twenty')] },
    { label: 'leftover 6', col: G6, nums: [6, 24], row: 4, labelAt: W(3, 'six'), at: [W(3, 'six'), W(3, 'twenty-four')] },
    { label: 'leftover 7', col: G7, nums: [7, 28], row: 5, labelAt: W(3, 'seven'), at: [W(3, 'seven'), W(3, 'twenty-eight')] },
  ];
  const loners = [10, 11, 13, 14, 15, 17, 19, 21, 22, 23, 26, 29, 30];
  const drift = W(4, 'other');
  const ten = W(4, 'ten');
  const target: Record<number, { to: [number, number]; at: number; col?: string }> = {};
  grps.forEach((g) => g.nums.forEach((n, i) => { target[n] = { to: [960 + i * 86, ROW_Y[g.row]], at: g.at[i], col: g.col }; }));
  loners.forEach((n, i) => { target[n] = { to: [960 + i * 70, SHELF_Y], at: drift + i * 2 }; });
  return (
    <>
      {grps.map((g) => (
        <Chip key={g.label} x={600} y={ROW_Y[g.row]} start={g.labelAt} color={g.col} size={48} pad="1px 28px">{g.label}</Chip>
      ))}
      <Chip x={600} y={SHELF_Y} start={W(4, 'alone')} color={C.muted} size={50}>alone</Chip>
      <Chip x={1450} y={150} start={W(4, 'seventeen')} color={OK} size={56}>17 numbers</Chip>
      <Chip x={1300} y={575} start={W(4, 'thirteen')} color={C.muted} soft size={56}>13 alone</Chip>
      {Array.from({ length: 30 }, (_, i) => i + 1).map((n) => {
        const [bx, by] = tilePos(BOARD_SM, n);
        const m = target[n];
        const p = m ? ease(f, m.at, 22) : 0;
        const x = m ? bx + (m.to[0] - bx) * p : bx;
        const y = m ? by + (m.to[1] - by) * p : by;
        const colored = !!m?.col && p > 0.15;
        const loner = !m?.col && !!m && p > 0.15;
        const pulse = n === 10 ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - ten) / 24))) : 0;
        const t = loner ? 76 - 8 * p : 76;
        return <Tile key={n} x={x} y={y} t={t} n={n} fill={colored ? m!.col! : NEU} ink={colored ? '#fff' : C.ink} border={colored ? m!.col! : '#cfd4e2'} opacity={loner ? 0.6 + 0.4 * pulse : 1} scale={1 + 0.2 * pulse} />;
      })}
    </>
  );
};

// ---------- sol1-count ----------
/** A rows x cols block of cells, filled one by one from `start`. */
const Cells: React.FC<{ x: number; y: number; rows: number; cols: number; cell: number; col: string; show: number; start: number; step?: number }> = ({ x, y, rows, cols, cell, col, show, start, step = 2 }) => {
  const f = useCurrentFrame();
  if (f < show) return null;
  return (
    <>
      {Array.from({ length: rows * cols }, (_, k) => {
        const on = ease(f, start + k * step, 4);
        return <div key={k} style={{ position: 'absolute', left: x + (k % cols) * cell, top: y + Math.floor(k / cols) * cell, width: cell - 4, height: cell - 4, boxSizing: 'border-box', borderRadius: cell * 0.14, border: `3px solid ${col}`, background: col, backgroundClip: 'padding-box', opacity: ease(f, show, 8) * (0.18 + 0.82 * on) }} />;
      })}
    </>
  );
};
const CountScene: SceneComponent = ({ scene }) => {
  const W = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  const GX = 240, GY = 245, CELL = 90;
  const nums = [1, 4, 9, 16, 25];
  const show0 = W(0, 'same');
  return (
    <>
      {/* L0, L1: the 5 x 5 grid of the leftover-1 group */}
      <Label x={GX - 60} y={GY - 75} start={W(0, 'a')} size={52} color={G1}>a</Label>
      <Label x={GX + 5 * CELL + 40} y={GY - 75} start={W(0, 'b')} size={52} color={G1}>b</Label>
      {nums.map((n, i) => (
        <div key={n}>
          <Label x={GX + i * CELL + CELL / 2} y={GY - 75} start={show0 + i * 3} size={48} color={G1}>{n}</Label>
          <Label x={GX - 60} y={GY + i * CELL + 16} start={show0 + i * 3} size={48} color={G1}>{n}</Label>
        </div>
      ))}
      <Cells x={GX} y={GY} rows={5} cols={5} cell={CELL} col={G1} show={show0} start={W(1, 'five')} />
      <EqSplit x={120} y={735} size={76} parts={[[T`5`, W(1, 'five')], [T`\times 5`, W(1, 'five', 1)], [T`= 25`, W(1, 'twenty-five')]]} lastColor={G1} />
      {/* L2: two 3 x 3 blocks */}
      <Cells x={880} y={190} rows={3} cols={3} cell={56} col={G2} show={W(2, 'three')} start={W(2, 'three', 1)} />
      <Cells x={1070} y={190} rows={3} cols={3} cell={56} col={G3} show={W(2, 'two')} start={W(2, 'two')} />
      <EqSplit x={1290} y={225} size={72} parts={[[T`9`, W(2, 'nine')], [T`+ 9`, W(2, 'two')], [T`= 18`, W(2, 'eighteen')]]} lastColor={OK} />
      {/* L3: three 2 x 2 blocks */}
      <Cells x={880} y={430} rows={2} cols={2} cell={56} col={G5} show={W(3, 'two')} start={W(3, 'four')} step={4} />
      <Cells x={1000} y={430} rows={2} cols={2} cell={56} col={G6} show={W(3, 'three')} start={W(3, 'three')} step={4} />
      <Cells x={1120} y={430} rows={2} cols={2} cell={56} col={G7} show={W(3, 'groups')} start={W(3, 'groups')} step={4} />
      <EqSplit x={1280} y={440} size={64} parts={[[T`4`, W(3, 'four')], [T`+ 4`, W(3, 'three')], [T`+ 4`, W(3, 'groups')], [T`= 12`, W(3, 'twelve')]]} lastColor={OK} />
      {/* L4: loners */}
      <Eq x={880} y={640} start={W(4, 'ten')} tex={T`10 \times 10`} size={72} />
      <Cells x={880} y={760} rows={1} cols={13} cell={60} col={C.muted} show={W(4, 'thirteen')} start={W(4, 'thirteen')} step={3} />
      <Chip x={1280} y={645} start={W(4, 'thirteen')} color={OK} size={56}>13</Chip>
    </>
  );
};

// ---------- sol1-answer ----------
const AnswerScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const end = lineEnd(scene, 1);
  const s = pop(f, L1);
  const W = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  return (
    <>
      <Win from={0} to={L1}>
        <EqSplit x={960} y={300} center size={104} parts={[[T`25`, W(0, 'twenty-five')], [T`+ 18`, W(0, 'eighteen')], [T`+ 12`, W(0, 'twelve')], [T`+ 13`, W(0, 'thirteen')], [T`= ?`, W(0, 'makes')]]} />
      </Win>
      {f >= L1 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 190, display: 'flex', justifyContent: 'center', transform: `scale(${0.6 + 0.4 * Math.min(1.08, s)})`, opacity: ease(f, L1, 6) }}>
          <Tex tex={T`68`} size={170} color={OK} />
        </div>
      )}
      <Label x={960} y={420} start={W(1, 'ordered')} size={64}>ordered pairs</Label>
      <Confetti x={960} y={400} start={end} seed={21} />
      <Chime start={end} />
      <ChoiceRow x={430} y={600} size={64} greenAt={end} />
    </>
  );
};

// ---------- sol2 ----------
const MX = 790, MDX = 245, CIRC = 1795;
const Match: React.FC<{ x: number; y: number; tex: string; start: number }> = ({ x, y, tex, start }) => (
  <Chip x={x} y={y} start={start} color={G2} soft size={48} pad="0px 20px"><Tex tex={tex} size={48} color={G2} /></Chip>
);
const Count: React.FC<{ y: number; n: number; start: number }> = ({ y, n, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: CIRC, top: y - 2, width: 70, height: 70, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, opacity: ease(f, start, 6), transform: `scale(${pop(f, start)})` }}>{n}</div>;
};
const Sol2: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3);
  const W = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const mid = [[3, 12], [4, 16], [5, 20], [6, 24]];
  const title = (y: number, tex: string, s: number) => <Chip x={560} y={y} start={s} color={G1} soft size={48} pad="0px 24px"><Tex tex={tex} size={48} color={G1} /></Chip>;
  return (
    <>
      {/* left column: the running tally */}
      <EqSplit x={60} y={160} size={72} parts={[[T`a = b`, W(0, 'equal')]]} />
      <Chip x={330} y={168} start={W(0, 'thirty')} color={OK} size={56}>30</Chip>
      <EqSplit x={60} y={330} size={64} parts={[[T`7`, W(7, 'seven')], [T`+ 3`, W(7, 'three')], [T`+ 3`, W(7, 'three', 1)], [T`+ 6`, W(7, 'six')]]} />
      <EqSplit x={60} y={410} size={64} parts={[[T`= 19`, W(7, 'nineteen')]]} lastColor={OK} />
      <EqSplit x={60} y={510} size={64} parts={[[T`19 \times 2`, W(7, 'two')], [T`= 38`, W(7, 'thirty-eight')]]} lastColor={OK} />
      <EqSplit x={60} y={620} size={64} parts={[[T`38`, W(8, 'thirty-eight')], [T`+ 30`, W(8, 'thirty')], [T`= 68`, W(8, 'sixty-eight')]]} lastColor={OK} />
      <Chip x={60} y={740} start={W(9, 'double-check')} color={G2} soft size={48}>double-check your groups</Chip>
      <Eq x={640} y={165} start={W(0, 'always')} end={W(1, 'twelve')} tex={T`1 \times 1,\ \ 2 \times 2,\ \ \ldots,\ \ 30 \times 30`} size={72} />
      {/* L1, L2: how the matches come from two squares */}
      <Win from={W(1, 'twelve')} to={L3}>
        <EqSplit x={640} y={170} size={72} parts={[[T`12 =`, W(1, 'twelve')], [T`3 \times`, W(1, 'three')], [T`4`, W(1, 'four')]]} />
        <EqSplit x={640} y={270} size={72} parts={[[T`27 =`, W(1, 'twenty-seven')], [T`3 \times`, W(1, 'three')], [T`9`, W(1, 'nine')]]} />
        <Label x={640} y={390} center={false} start={W(2, 'dividing')} size={52}>divide by the greatest common factor</Label>
        <Chip x={640} y={490} start={W(2, 'two')} color={G1} size={56}>two squares: 4 and 9</Chip>
      </Win>
      {/* L3: family 1 : 4 */}
      {title(165, T`1 : 4`, W(3, 'one'))}
      <Match x={MX} y={165} tex={T`(1, 4)`} start={W(3, 'four')} />
      <Match x={MX + MDX} y={165} tex={T`(2, 8)`} start={W(3, 'eight')} />
      {mid.map(([a, b], k) => {
        const i = k + 2;
        return <Match key={a} x={MX + (i % 4) * MDX} y={i < 4 ? 165 : 250} tex={`(${a}, ${b})`} start={W(3, 'all', 0, k * 6)} />;
      })}
      <Match x={MX + 2 * MDX} y={250} tex={T`(7, 28)`} start={W(3, 'twenty-eight')} />
      <Count y={165} n={7} start={W(4, 'seven')} />
      {/* L4: families 1 : 9 and 4 : 9 */}
      {title(350, T`1 : 9`, W(4, 'one'))}
      {[[1, 9], [2, 18], [3, 27]].map(([a, b], k) => <Match key={a} x={MX + k * MDX} y={350} tex={`(${a}, ${b})`} start={W(4, 'scales') + k * 8} />)}
      <Count y={350} n={3} start={W(4, 'three')} />
      {title(435, T`4 : 9`, W(4, 'four'))}
      {[[4, 9], [8, 18], [12, 27]].map(([a, b], k) => <Match key={a} x={MX + k * MDX} y={435} tex={`(${a}, ${b})`} start={W(4, 'nine', 1) + k * 8} />)}
      <Count y={435} n={3} start={W(4, 'nine', 1, 10)} />
      {/* L5, L6: the rest fit only once */}
      {title(577, T`\text{once}`, W(5, 'once'))}
      <Match x={MX} y={535} tex={T`(1, 16)`} start={W(5, 'sixteen')} />
      <Match x={MX + MDX} y={535} tex={T`(1, 25)`} start={W(5, 'twenty-five')} />
      <Match x={MX + 2 * MDX} y={535} tex={T`(4, 25)`} start={W(5, 'twenty-five', 1)} />
      <Match x={MX} y={620} tex={T`(9, 16)`} start={W(6, 'sixteen')} />
      <Match x={MX + MDX} y={620} tex={T`(9, 25)`} start={W(6, 'twenty-five')} />
      <Match x={MX + 2 * MDX} y={620} tex={T`(16, 25)`} start={W(6, 'twenty-five', 1)} />
      <Count y={577} n={6} start={W(6, 'six')} />
    </>
  );
};

// ---------- traps ----------
const Tag: React.FC<{ x: number; y: number; ch: string; val: string; sCh: number; sVal: number; color?: string }> = ({ x, y, ch, val, sCh, sVal, color = RED }) => (
  <>
    <Chip x={x} y={y} start={sCh} color={color} size={60}>{ch}</Chip>
    <Eq x={x + 150} y={y - 8} start={sVal} tex={val} size={72} />
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const L2 = at(scene, 2), L4 = at(scene, 4), L6 = at(scene, 6), L7 = at(scene, 7);
  const LX = 60, RX = 980, CW = 880, CH = 680, CY = 160;
  const cross = (x: number, s: number) => <Cross x={x + CW - 120} y={190} start={s} />;
  // trap B: tile 25 slides from the leftover-1 row to the loner shelf
  const slide = ease(f, W(2, 'loners'), 22);
  const toShelf = f >= W(2, 'loners');
  // trap D: tile 24 slides from the leftover-6 row into the leftover-3 row
  const up = ease(f, W(4, 'three'), 22);
  return (
    <>
      {/* A */}
      <Win from={0} to={L4}>
        <Card x={LX} y={CY} w={CW} h={CH} start={0} />
        <Tag x={LX + 40} y={190} ch="A" val={T`55`} sCh={W(0, 'a')} sVal={W(0, 'fifty-five')} />
        <EqSplit x={LX + 40} y={330} size={72} parts={[[T`68`, W(0, 'forgot')], [T`{} - 13`, W(0, 'thirteen')], [T`= 55`, W(0, 'loners')]]} />
        <EqSplit x={LX + 40} y={470} size={72} parts={[[T`10 \times 10`, W(1, 'ten')], [T`= 100`, W(1, 'hundred')]]} />
        <Label x={LX + 40} y={600} center={false} start={W(1, 'perfect')} size={52} color={G1}>100 is a perfect square</Label>
        {cross(LX, W(1, 'count'))}
      </Win>
      {/* B */}
      <Win from={L2} to={L6}>
        <Card x={RX} y={CY} w={CW} h={CH} start={L2} />
        <Tag x={RX + 40} y={190} ch="B" val={T`60`} sCh={W(2, 'b')} sVal={W(2, 'sixty')} />
        {[1, 4, 9, 16].map((n, i) => <GTile key={n} x={RX + 40 + i * 86} y={300} n={n} col={G1} opacity={ease(f, W(2, 'put'), 6)} />)}
        <GTile x={RX + 40 + 4 * 86 + (RX + 300 + 3 * 86 - (RX + 40 + 4 * 86)) * slide} y={300 + 110 * slide} n={25} col={toShelf && slide > 0.5 ? '#9aa3b2' : G1} opacity={ease(f, W(2, 'twenty-five'), 6)} />
        <Chip x={RX + 40} y={415} start={W(2, 'with')} color={C.muted} soft size={48}>alone</Chip>
        {[10, 11, 13].map((n, i) => <Tile key={n} x={RX + 300 + i * 86} y={410} t={76} n={n} opacity={0.6 * ease(f, W(2, 'with'), 6)} />)}
        <EqSplit x={RX + 40} y={520} size={64} parts={[[T`4 \times 4`, W(3, 'then')], [T`= 16`, W(3, 'sixteen')]]} />
        <EqSplit x={RX + 40} y={610} size={64} parts={[[T`16 + 1`, W(3, 'plus')], [T`= 17`, W(3, 'seventeen')]]} />
        <EqSplit x={RX + 40} y={700} size={64} parts={[[<span key="n" style={{ color: RED }}>not 25,</span>, W(3, 'not')], [<span key="e" style={{ color: RED }}>8 too few</span>, W(3, 'eight')]]} />
        {cross(RX, W(3, 'few'))}
      </Win>
      {/* D */}
      <Win from={L4} to={L7}>
        <Card x={LX} y={CY} w={CW} h={CH} start={L4} />
        <Tag x={LX + 40} y={190} ch="D" val={T`72`} sCh={W(4, 'd')} sVal={W(4, 'seventy-two')} />
        <Chip x={LX + 40} y={300} start={W(4, 'leftover')} color={G3} soft size={48}>leftover 3</Chip>
        {[3, 12, 27].map((n, i) => <GTile key={n} x={LX + 340 + i * 86} y={300} n={n} col={G3} opacity={ease(f, W(4, 'leftover'), 6)} />)}
        <Chip x={LX + 40} y={400} start={W(4, 'twenty-four')} color={G6} soft size={48}>leftover 6</Chip>
        <GTile x={LX + 340} y={400} n={6} col={G6} opacity={ease(f, W(4, 'twenty-four'), 6)} />
        <GTile x={LX + 426 + 172 * up} y={400 - 100 * up} n={24} col={up > 0.5 ? G3 : G6} opacity={ease(f, W(4, 'twenty-four'), 6)} />
        <EqSplit x={LX + 40} y={510} size={64} parts={[[T`24 =`, W(5, 'twenty-four')], [T`8`, W(5, 'eight')], [T`\times 3`, W(5, 'times')]]} />
        <Label x={LX + 40} y={595} center={false} start={W(5, 'isn\'t')} size={48} color={RED}>8 is not a square</Label>
        <EqSplit x={LX + 40} y={660} size={64} parts={[[T`24 =`, W(5, 'pull')], [T`4`, W(5, 'four')], [T`\times 6`, W(5, 'six')]]} />
        <Chip x={LX + 520} y={662} start={W(5, 'six')} color={G6} size={48}>leftover 6</Chip>
        <Label x={LX + 40} y={756} center={false} start={W(5, 'keep')} size={48} color={RED}>16 + 1, not 9 + 4: 4 too many</Label>
        {cross(LX, W(5, 'keep'))}
      </Win>
      {/* E */}
      <Win from={L6}>
        <Card x={RX} y={CY} w={CW} h={CH} start={L6} />
        <Tag x={RX + 40} y={190} ch="E" val={T`90`} sCh={W(6, 'e')} sVal={W(6, 'ninety')} />
        <EqSplit x={RX + 40} y={330} size={72} parts={[[T`30`, W(6, 'thirty')], [T`\times 3`, W(6, 'three')], [T`= 90`, W(6, 'partners')]]} />
        <Label x={RX + 40} y={450} center={false} start={W(6, 'thirteen')} size={52} color={C.muted}>13 loners</Label>
        <Cells x={RX + 40} y={520} rows={1} cols={13} cell={60} col={C.muted} show={W(6, 'thirteen')} start={W(6, 'thirteen')} step={3} />
        <Label x={RX + 40} y={610} center={false} start={W(6, 'just')} size={52} color={RED}>1 partner each: itself</Label>
        {cross(RX, W(6, 'just'))}
      </Win>
      {/* 49: not a choice */}
      <Win from={L7}>
        <Card x={LX} y={CY} w={CW} h={CH} start={L7} color="#9aa3b2" />
        <Chip x={LX + 40} y={190} start={W(7, 'forty-nine')} color="#9aa3b2" size={60}>49</Chip>
        <Label x={LX + 230} y={196} center={false} start={W(7, 'forty-nine')} size={48} color={C.muted}>not a choice</Label>
        <Chip x={LX + 40} y={340} start={W(7, 'two')} color={G2} soft size={52}><Tex tex={T`(2, 8)`} size={60} color={G2} /></Chip>
        <Chip x={LX + 340} y={340} start={W(7, 'eight', 1)} color={G2} soft size={52}><Tex tex={T`(8, 2)`} size={60} color={G2} /></Chip>
        <Strike x={LX + 330} y={395} w={240} start={W(7, 'once')} />
        <Label x={LX + 40} y={500} center={false} start={W(7, 'once')} size={52} color={RED}>(8, 2) was skipped</Label>
        {cross(LX, W(7, 'once'))}
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={C.primary} size={56}>Your turn!</Chip>
    <QCard x={60} y={290} w={1760} sz={60} N={40} mBound={wd(scene, 0, 'one')} mOrd={wd(scene, 1, 'ordered')} mPerf={wd(scene, 1, 'perfect')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={200} w={1240} sz={52} N={40} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const Sw: React.FC<{ at: number }> = ({ at: s }) => {
  const f = useCurrentFrame();
  return f >= s ? <Tex tex={T`= 96`} size={72} color={OK} /> : <Tex tex={T`= ?`} size={72} />;
};
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const end = lineEnd(scene, 5);
  const row = (y: number, nums: number[], col: string, starts: number[], x0 = 60) =>
    nums.map((n, i) => (f >= starts[i] ? <GTile key={n} x={x0 + i * 86} y={y} n={n} col={col} opacity={ease(f, starts[i], 6)} scale={pop(f, starts[i])} /> : null));
  const s0 = at(scene, 0), s1 = at(scene, 1), s2 = at(scene, 2);
  const x4 = (k: number) => 60 + k * 86 * 2 + k * 14;
  return (
    <>
      {row(150, [1, 4, 9, 16, 25], G1, [0, 1, 2, 3, 4].map((i) => s0 + i * 3))}
      {row(150, [36], G1, [W(0, 'thirty-six')], 60 + 5 * 86)}
      <EqSplit x={720} y={145} size={68} parts={[[T`6`, W(0, 'six')], [T`\times 6`, W(0, 'numbers')], [T`= 36`, W(0, 'thirty-six', 1)]]} />
      {row(250, [2, 8, 18], G2, [0, 1, 2].map((i) => s1 + i * 3))}
      {row(250, [32], G2, [W(1, 'thirty-two')], 60 + 3 * 86)}
      <EqSplit x={720} y={245} size={68} parts={[[T`4`, W(1, 'four')], [T`\times 4`, W(1, 'numbers')], [T`= 16`, W(1, 'sixteen')]]} />
      {row(350, [3, 12, 27], G3, [0, 1, 2].map((i) => W(1, 'leftover', 1) + i * 4))}
      <EqSplit x={720} y={345} size={68} parts={[[T`3 \times 3`, W(1, 'three')], [T`= 9`, W(1, 'nine')]]} />
      {[[5, 20, G5], [6, 24, G6], [7, 28, G7]].map(([a, b, c], k) => (
        <div key={a as number}>{row(450, [a as number, b as number], c as string, [s2 + k * 6, s2 + k * 6 + 3], x4(k))}</div>
      ))}
      {row(450, [40], G10, [W(2, 'forty')], x4(3) + 86)}
      {row(450, [10], G10, [W(2, 'ten')], x4(3))}
      <EqSplit x={x4(3) + 86 * 2 + 40} y={445} size={68} parts={[[T`4`, W(2, 'four')], [T`\times 4`, W(2, 'groups')], [T`= 16`, W(2, 'sixteen')]]} />
      <EqSplit x={60} y={560} size={64} parts={[[T`6 + 4 + 3 + 8`, W(3, 'groups')], [T`= 21`, W(3, 'twenty-one')]]} />
      <EqSplit x={800} y={560} size={64} parts={[[T`40 - 21`, W(3, 'so')], [T`= 19`, W(3, 'nineteen')]]} />
      <EqSplit x={60} y={690} size={72} parts={[[T`36`, W(4, 'thirty-six')], [T`+ 16`, W(4, 'sixteen')], [T`+ 9`, W(4, 'nine')], [T`+ 16`, W(4, 'sixteen', 1)], [T`+ 19`, W(4, 'nineteen')], [<Sw key="s" at={at(scene, 5)} />, W(4, 'makes')]]} />
      <Confetti x={1500} y={620} start={end} seed={13} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const W = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  return (
    <>
      <Label x={960} y={200} start={W(0, 'pull')} size={76} weight={900} color={G1}>Pull out the biggest square</Label>
      <Eq x={960} y={340} center start={W(0, 'two')} tex={T`\text{equal leftovers} \iff \text{square product}`} size={72} color={G2} />
      <Eq x={960} y={520} center start={W(1, 'multiply')} tex={T`\text{group size} \times \text{group size}`} size={72} />
      <Label x={960} y={660} start={W(1, 'forget')} size={64} color={G2}>plus the loners</Label>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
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

// YouTube thumbnail (`<slug>-thumb`): the 1-30 board with 6 and 24 glowing, "x" and "= ?". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Match', 'Them', <span key="u" style={{ color: RED }}>Up</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      {Array.from({ length: 30 }, (_, i) => i + 1).map((n) => {
        const [x, y] = tilePos({ x0: 48, y0: 10, t: 84, g: 8 }, n);
        const on = n === 6 || n === 24;
        return <Tile key={n} x={x} y={y} t={84} n={n} fs={54} fill={on ? '#fff1cf' : NEU} border={on ? G3 : '#cfd4e2'} scale={on ? 1.1 : 1} />;
      })}
      <div style={{ position: 'absolute', left: 20, top: 480, display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ position: 'relative', width: 110, height: 110 }}><Tile x={0} y={0} t={110} n={6} fs={72} fill="#fff1cf" border={G3} /></div>
        <div style={{ fontSize: 80, fontWeight: 900, width: 110, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', top: 0 }}>×</div>
        <div style={{ position: 'relative', width: 110, height: 110 }}><Tile x={0} y={0} t={110} n={24} fs={72} fill="#fff1cf" border={G3} /></div>
        <div style={{ marginLeft: 70, width: 150, height: 110, boxSizing: 'border-box', borderRadius: 22, border: `6px dashed ${G2}`, color: G2, fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>= ?</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
