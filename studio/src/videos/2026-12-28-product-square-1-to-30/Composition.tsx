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

export const SLUG = '2026-12-28-product-square-1-to-30';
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
const G6 = '#e86db0';
const G7 = '#14a3a8';
const LONER = '#6b7490';
const GCOL: Record<number, string> = { 1: G1, 2: G2, 3: G3, 5: G5, 6: G6, 7: G7 };

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken occurrence of word `w` in line i (words.json). Throws when it is not there. */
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

/** n divided by the biggest square that divides it. */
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

// ---------- tiles and board (1..30, 6 columns x 5 rows) ----------
const Tile: React.FC<{ x: number; y: number; t: number; n: number | string; fill?: string; ink?: string; border?: string; opacity?: number; scale?: number; fs?: number }> = ({
  x, y, t, n, fill = NEU, ink = C.ink, border = '#cfd4e2', opacity = 1, scale = 1, fs,
}) => (
  <div style={{ position: 'absolute', left: x, top: y, width: t, height: t, boxSizing: 'border-box', borderRadius: t * 0.18, background: fill, color: ink, border: `5px solid ${border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs ?? (t >= 100 ? 72 : 48), fontWeight: 900, opacity, transform: `scale(${scale})`, whiteSpace: 'nowrap' }}>
    {n}
  </div>
);

type BoardPos = { x0: number; y0: number; t: number; g: number };
const BOARD_BIG: BoardPos = { x0: 120, y0: 170, t: 110, g: 16 };
const BOARD_SM: BoardPos = { x0: 50, y0: 150, t: 76, g: 8 };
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
        return <Tile key={n} x={x} y={y} t={b.t} n={n} fs={48 + 20 * k} fill={on ? '#fff1cf' : NEU} border={on ? G3 : '#cfd4e2'} scale={p} opacity={ease(f, start, 8)} />;
      })}
    </>
  );
};

// ---------- question card and the five choice chips ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; ma?: number; mb?: number; m2?: number; m2b?: number; m3?: number; start?: number }> = ({ x = 60, y = 150, w, sz, start = 0, ma = INF, mb = INF, m2 = INF, m2b = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, start, 8) }}>
      Two integers {mk(ma, <Tex tex="a" size={sz} />)} and {mk(mb, <Tex tex="b" size={sz} />)} are each chosen at random from {mk(m2, '1 to 30')}, {mk(m2b, 'independently')}. What is the probability that {mk(m3, <>
        <Tex tex="ab" size={sz} /> is a perfect square</>)}?
    </div>
  );
};
const CHOICES = [T`\dfrac{1}{30}`, T`\dfrac{2}{45}`, T`\dfrac{7}{150}`, T`\dfrac{17}{225}`, T`\dfrac{1}{12}`];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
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
  const go = lineEnd(scene, 0) + 4; // the board shrinks and the question card is up by frame 240
  const a6 = wd(scene, 0, 'six');
  const a24 = wd(scene, 0, 'twenty-four');
  const tag = wd(scene, 0, 'perfect');
  const [x6, y6] = tilePos(BOARD_BIG, 6);
  const [x24, y24] = tilePos(BOARD_BIG, 24);
  return (
    <>
      <Board b={mixB(ease(f, go, 20))} lit={f < go ? { 6: a6, 24: a24 } : {}} />
      <Win to={go + 4}>
      <Label x={x6 + 130} y={y6 + 28} center={false} start={tag} size={52} color={RED}>not a square</Label>
      <Label x={x24 + 130} y={y24 + 28} center={false} start={tag + 6} size={52} color={RED}>not a square</Label>
      </Win>
      {f >= go && <QCard x={600} y={150} w={1260} sz={52} start={go} ma={INF - 1} mb={INF - 1} m2={INF - 1} m2b={INF - 1} m3={INF - 1} />}
      {f >= go && <ChoiceRow x={80} y={620} size={64} start={go} />}
      <EqSplit x={1220} y={415} size={76} parts={[[T`6 \times 24`, wd(scene, 0, 'multiply')], [T`= 144`, wd(scene, 0, 'forty-four')]]} />
      <EqSplit x={1220} y={505} size={76} parts={[[T`12 \times 12`, wd(scene, 0, 'twelve')], [T`= 144`, wd(scene, 0, 'twelve')]]} lastColor={G1} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const p = [wd(scene, 4, 'one'), wd(scene, 4, 'two'), wd(scene, 4, 'seven'), wd(scene, 5, 'seventeen'), wd(scene, 5, 'one', 0)];
  return (
    <>
      <Board b={BOARD_SM} start={-20} />
      <QCard x={600} y={150} w={1260} sz={52} start={-20} ma={wd(scene, 1, 'a')} mb={wd(scene, 1, 'b')} m2={wd(scene, 2, 'one', 1)} m2b={wd(scene, 2, 'independently')} m3={wd(scene, 3, 'a')} />
      <ChoiceRow x={80} y={620} size={64} start={-20} pulses={p} />
    </>
  );
};

// ---------- asked ----------
const MiniBoard: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const b: BoardPos = { x0: x, y0: y, t: 76, g: 8 };
  return (
    <>
      {Array.from({ length: 30 }, (_, i) => i + 1).map((n) => {
        const [tx, ty] = tilePos(b, n);
        return <Tile key={n} x={tx} y={ty} t={76} n={n} opacity={ease(f, start, 8)} />;
      })}
    </>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const W = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  return (
    <>
      <Win from={0} to={L1}>
        <Label x={960} y={200} start={W(0, 'perfect')} size={52} color={G2}>perfect square = a whole number times itself</Label>
        <EqSplit x={960} y={330} center size={110} parts={[[T`36 =`, W(0, 'thirty-six')], [T`6`, W(0, 'six')], [T`\times`, W(0, 'times', 1)], [T`6`, W(0, 'six', 1)]]} />
      </Win>
      <Win from={L1} to={L2}>
        <Label x={360} y={190} start={L1 + 4} size={60} color={G2}>pick a</Label>
        <Label x={1240} y={190} start={W(1, 'a', 0)} size={60} color={G2}>pick b</Label>
        <MiniBoard x={120} y={270} start={L1 + 4} />
        <MiniBoard x={1000} y={270} start={W(1, 'a', 0)} />
        <Chip x={808} y={730} center start={W(1, 'same')} color={G1} size={52}>same number allowed</Chip>
      </Win>
      <Win from={L2}>
        <Card x={400} y={270} w={400} h={150} start={W(2, 'six')} color={G2} />
        <Eq x={600} y={284} center start={W(2, 'six')} tex={T`(6,\ 24)`} size={84} />
        <Eq x={960} y={288} center start={W(2, 'different')} tex={T`\neq`} size={110} color={RED} />
        <Card x={1120} y={270} w={400} h={150} start={W(2, 'twenty-four', 1)} color={G2} />
        <Eq x={1320} y={284} center start={W(2, 'twenty-four', 1)} tex={T`(24,\ 6)`} size={84} />
        <Label x={960} y={500} start={W(2, 'order')} size={56} color={C.muted}>order counts</Label>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={52} y={150} />
    <ChoiceRow x={60} y={560} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- sol1-total ----------
const Total: SceneComponent = ({ scene }) => {
  const W = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  return (
    <>
      <Board b={BOARD_SM} />
      <Chip x={660} y={170} soft start={W(0, 'thirty', 0)} color={G2} size={52}>a: 30 choices</Chip>
      <Chip x={1200} y={170} soft start={W(0, 'thirty', 1)} color={G2} size={52}>b: 30 choices</Chip>
      <EqSplit x={760} y={330} size={120} parts={[[T`30`, W(1, 'thirty', 0)], [T`\times 30`, W(1, 'thirty', 1)], [T`= 900`, W(1, 'nine')]]} lastColor={G1} />
      <Label x={1160} y={540} start={W(1, 'equally')} size={56} color={C.muted}>all equally likely</Label>
    </>
  );
};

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
        <Eq x={938} y={374} start={W(0, 'biggest')} tex={T`\rightarrow`} size={84} />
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
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const W = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const blk = (x: number, w: number, color: string, text: string, s: number, y: number) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 110, boxSizing: 'border-box', borderRadius: 22, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, s, 8), transform: `scale(${pop(f, s)})` }}>{text}</div>
  );
  const sqS = W(0, 'square');
  const lS = W(0, 'leftovers');
  return (
    <>
      <Win from={0} to={L1}>
        <div style={{ position: 'absolute', left: 120, top: 230, width: 578, height: 110, boxSizing: 'border-box', borderRadius: 26, border: '5px dashed #cfd4e2', opacity: ease(f, W(0, 'two'), 8) }} />
        <div style={{ position: 'absolute', left: 860, top: 230, width: 578, height: 110, boxSizing: 'border-box', borderRadius: 26, border: '5px dashed #cfd4e2', opacity: ease(f, W(0, 'numbers'), 8) }} />
        {blk(120, 330, G1, 'square part', sqS, 230)}
        {blk(458, 240, G2, 'leftover', W(0, 'only'), 230)}
        <Eq x={745} y={212} start={W(0, 'numbers')} tex={T`\times`} size={96} />
        {blk(860, 330, G1, 'square part', sqS + 4, 230)}
        {blk(1198, 240, G2, 'leftover', W(0, 'only') + 4, 230)}
        <Eq x={120} y={410} start={W(0, 'make')} tex={T`=`} size={96} />
        {blk(220, 440, G1, 'square × square', W(0, 'make'), 430)}
        <Eq x={690} y={412} start={lS} tex={T`\times`} size={96} />
        {blk(790, 540, G2, 'leftover × leftover', lS, 430)}
        <Label x={440} y={570} start={W(0, 'a')} size={56} color={G1}>always a square</Label>
        <Label x={1060} y={570} start={lS + 8} size={56} color={G2}>only these matter</Label>
      </Win>
      <Win from={L1} to={L2}>
        <Label x={960} y={260} start={W(1, 'leftover')} size={68} weight={900}>leftovers have no repeated prime</Label>
        <Eq x={960} y={470} start={W(1, 'two')} center tex={T`\text{square product} \iff \text{equal leftovers}`} size={72} color={G2} />
        <Label x={960} y={600} start={W(1, 'only')} size={52} color={C.muted}>each prime needs a partner → it must be in both leftovers</Label>
      </Win>
      <Win from={L2}>
        <EqSplit x={330} y={230} size={84} parts={[[T`24 =`, W(2, 'twenty-four')]]} />
        <NumBox x={610} y={235} w={110} n={4} start={W(2, 'four')} greenAt={W(2, 'four')} />
        <EqSplit x={740} y={230} size={84} parts={[[T`\times 6`, W(2, 'times')]]} />
        <Chip x={1010} y={235} start={W(2, 'leftover')} color={G6} size={56}>leftover 6</Chip>
        <div style={{ position: 'absolute', left: 610, top: 450, opacity: ease(f, W(2, 'six'), 8), transform: `scale(${pop(f, W(2, 'six'))})` }}>
          <Tile x={0} y={0} t={120} n={6} fs={72} fill="#fff" border={G6} />
        </div>
        <Chip x={780} y={470} start={W(2, 'both')} color={G6} size={56}>leftover 6</Chip>
        <Label x={960} y={650} start={W(2, 'both', 0, 12)} size={60} color={G6}>same leftover, so 6 × 24 is a square</Label>
      </Win>
    </>
  );
};

// ---------- sol1-groups ----------
type Grp = { label: string; col: string; nums: number[]; row: number };
const ROW_Y = [150, 236, 322, 408, 494, 580];
const GRPS: Grp[] = [
  { label: 'leftover 1', col: G1, nums: [1, 4, 9, 16, 25], row: 0 },
  { label: 'leftover 2', col: G2, nums: [2, 8, 18], row: 1 },
  { label: 'leftover 3', col: G3, nums: [3, 12, 27], row: 2 },
  { label: 'leftover 5', col: G5, nums: [5, 20], row: 3 },
  { label: 'leftover 6', col: G6, nums: [6, 24], row: 4 },
  { label: 'leftover 7', col: G7, nums: [7, 28], row: 5 },
];
const LONERS = [10, 11, 13, 14, 15, 17, 19, 21, 22, 23, 26, 29, 30];
const Groups: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  const times: number[][] = [
    [W(0, 'one', 2), W(0, 'four'), W(0, 'nine'), W(0, 'sixteen'), W(0, 'twenty-five')],
    [W(1, 'two', 1), W(1, 'eight'), W(1, 'eighteen')],
    [W(2, 'three', 1), W(2, 'twelve'), W(2, 'twenty-seven')],
    [W(3, 'five'), W(3, 'twenty')],
    [W(3, 'six'), W(3, 'twenty-four')],
    [W(3, 'seven'), W(3, 'twenty-eight')],
  ];
  const labelAt = [W(0, 'leftover', 1), W(1, 'leftover'), W(2, 'leftover'), W(3, 'five'), W(3, 'six'), W(3, 'seven')];
  const drift = W(4, 'other');
  const ten = W(4, 'ten');
  const target: Record<number, { to: [number, number]; at: number; col?: string }> = {};
  GRPS.forEach((g, gi) => g.nums.forEach((n, i) => { target[n] = { to: [880 + i * 86, ROW_Y[g.row]], at: times[gi][i], col: g.col }; }));
  LONERS.forEach((n, i) => { target[n] = { to: [560 + i * 84, 756], at: drift + i * 2 }; });
  return (
    <>
      {GRPS.map((g, gi) => (
        <Chip key={g.label} x={560} y={ROW_Y[g.row] + 2} start={labelAt[gi]} color={g.col} size={48} pad="0px 24px">{g.label}</Chip>
      ))}
      <Chip x={560} y={670} start={W(4, 'alone')} color={C.muted} size={48} pad="0px 24px">alone</Chip>
      <Chip x={1400} y={300} start={W(4, 'seventeen')} soft color={G1} size={56}>17 numbers</Chip>
      <Label x={780} y={672} center={false} start={W(4, 'thirteen')} size={52} color={C.muted}>13 numbers</Label>
      {Array.from({ length: 30 }, (_, i) => i + 1).map((n) => {
        const [bx, by] = tilePos(BOARD_SM, n);
        const m = target[n];
        const p = m ? ease(f, m.at, 22) : 0;
        const x = m ? bx + (m.to[0] - bx) * p : bx;
        const y = m ? by + (m.to[1] - by) * p : by;
        const colored = !!m?.col && p > 0.15;
        const loner = !m?.col && !!m && p > 0.15;
        const pulse = n === 10 ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - ten) / 24))) : 0;
        return <Tile key={n} x={x} y={y} t={76} n={n} fill={colored ? m.col ?? NEU : NEU} ink={colored ? '#fff' : C.ink} border={colored ? m.col ?? NEU : '#cfd4e2'} opacity={loner ? 0.6 + 0.4 * pulse : 1} scale={1 + 0.3 * pulse} />;
      })}
    </>
  );
};

// ---------- result square (a across, b down; numbers sorted by group) ----------
const ORDER = [1, 4, 9, 16, 25, 2, 8, 18, 3, 12, 27, 5, 20, 6, 24, 7, 28, ...LONERS];
const GX = 120, GY = 160, CELL = 20;
type Cell = { i: number; j: number; col: string; at: number };
const GridBase: React.FC = () => {
  const d: string[] = [];
  for (let k = 0; k <= 30; k++) d.push(`M${k * CELL} 0V600M0 ${k * CELL}H600`);
  return (
    <svg width={600} height={600} style={{ position: 'absolute', left: GX, top: GY }}>
      <rect width={600} height={600} fill="#f4f5fa" />
      <path d={d.join('')} stroke="#d5d9e6" strokeWidth={1} fill="none" />
      <rect width={600} height={600} fill="none" stroke="#9aa1b8" strokeWidth={3} />
    </svg>
  );
};
const Cells: React.FC<{ cells: Cell[] }> = ({ cells }) => {
  const f = useCurrentFrame();
  return (
    <svg width={600} height={600} style={{ position: 'absolute', left: GX, top: GY }}>
      {cells.map((c) => (f < c.at ? null : <rect key={`${c.i}-${c.j}`} x={c.i * CELL + 1} y={c.j * CELL + 1} width={CELL - 2} height={CELL - 2} rx={3} fill={c.col} opacity={ease(f, c.at, 8)} />))}
    </svg>
  );
};
/** Block of cells for the numbers at ORDER[start .. start+len) against themselves, filled via the leftover test. */
const block = (start: number, len: number, col: string, at: number, stagger = 0): Cell[] => {
  const r: Cell[] = [];
  for (let i = start; i < start + len; i++) for (let j = start; j < start + len; j++) if (lo(ORDER[i]) === lo(ORDER[j])) r.push({ i, j, col, at: at + stagger * (i - start) });
  return r;
};
const GRID_CAPTION = 'a across, b down · numbers sorted by group';

// ---------- sol1-count ----------
const CountScene: SceneComponent = ({ scene }) => {
  const W = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const cells: Cell[] = [
    ...block(0, 5, G1, W(0, 'five'), 3),
    ...block(5, 3, G2, W(1, 'three', 1), 3),
    ...block(8, 3, G3, W(1, 'two')),
    ...block(11, 2, G5, W(2, 'two', 1)),
    ...block(13, 2, G6, W(2, 'three')),
    ...block(15, 2, G7, W(2, 'three', 0, 10)),
    ...Array.from({ length: 13 }, (_, k) => ({ i: 17 + k, j: 17 + k, col: LONER, at: k === 0 ? W(3, 'ten') : W(3, 'thirteen') + k * 4 })),
  ];
  return (
    <>
      <GridBase />
      <Cells cells={cells} />
      <Label x={120} y={766} center={false} start={4} size={48} color={C.muted}>{GRID_CAPTION}</Label>
      <EqSplit x={800} y={190} size={76} parts={[[T`5 \times 5`, W(0, 'five')], [T`= 25`, W(0, 'twenty-five')]]} lastColor={G1} />
      <EqSplit x={800} y={280} size={76} parts={[[T`3 \times 3`, W(1, 'three', 2)], [T`= 9`, W(1, 'nine')]]} lastColor={G2} />
      <EqSplit x={800} y={370} size={76} parts={[[T`2 \times 9`, W(1, 'two')], [T`= 18`, W(1, 'eighteen')]]} lastColor={G2} />
      <EqSplit x={800} y={460} size={76} parts={[[T`2 \times 2`, W(2, 'two', 2)], [T`= 4`, W(2, 'four')]]} lastColor={G5} />
      <EqSplit x={800} y={550} size={76} parts={[[T`3 \times 4`, W(2, 'three')], [T`= 12`, W(2, 'twelve')]]} lastColor={G5} />
      <EqSplit x={1350} y={190} size={76} parts={[[T`10 \times 10`, W(3, 'ten', 1)]]} />
      <Chip x={1350} y={292} start={W(3, 'square')} color={G1} size={52}>a square!</Chip>
      <EqSplit x={1350} y={390} size={76} parts={[[T`13`, W(3, 'thirteen', 1)], [<span key="r" style={{ fontSize: 56, color: LONER }}>results</span>, W(3, 'results')]]} />
      <EqSplit x={800} y={665} size={76} parts={[[T`25`, W(4, 'twenty-five')], [T`+ 18`, W(4, 'eighteen')], [T`+ 12`, W(4, 'twelve')], [T`+ 13`, W(4, 'thirteen')], [T`= 68`, W(4, 'sixty-eight')]]} lastColor={G1} />
    </>
  );
};

// ---------- sol1-answer ----------
const AnswerScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const W = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const end = lineEnd(scene, 1);
  const dAt = W(2, 'd');
  const s = pop(f, L2);
  return (
    <>
      <Win from={0} to={L2}>
        <Eq x={480} y={200} center start={W(0, 'sixty-eight')} tex={T`\dfrac{68}{900}`} size={150} />
        <Label x={760} y={222} center={false} start={W(0, 'divide')} size={60} color={G2}>÷ 4 →</Label>
        <Label x={760} y={446} center={false} start={W(0, 'divide', 0, 6)} size={60} color={G2}>÷ 4 →</Label>
        <Eq x={1090} y={200} center start={W(0, 'four')} tex={T`\dfrac{?}{?}`} size={150} />
      </Win>
      {f >= L2 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 170, display: 'flex', justifyContent: 'center', transform: `scale(${0.6 + 0.4 * Math.min(1.08, s)})`, opacity: ease(f, L2, 6) }}>
          <Tex tex={T`\dfrac{17}{225}`} size={170} color={OK} />
        </div>
      )}
      <Confetti x={960} y={420} start={end} seed={21} />
      <Chime start={end} />
      <ChoiceRow x={150} y={650} size={60} greenAt={dAt} />
    </>
  );
};

// ---------- sol2 ----------
type PRow = { y: number; chips: { t: string; at: number; faded?: boolean }[]; count: number; countAt: number };
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const W = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const mid = W(4, 'on');
  const rows: PRow[] = [
    { y: 150, count: 7, countAt: W(4, 'seven', 1), chips: [
      { t: '(1, 4)', at: W(4, 'four') }, { t: '(2, 8)', at: W(4, 'eight') },
      { t: '(3, 12)', at: mid, faded: true }, { t: '(4, 16)', at: mid + 6, faded: true }, { t: '(5, 20)', at: mid + 12, faded: true }, { t: '(6, 24)', at: mid + 18, faded: true },
      { t: '(7, 28)', at: W(4, 'twenty-eight') }] },
    { y: 240, count: 3, countAt: W(5, 'three'), chips: [{ t: '(1, 9)', at: W(5, 'nine') }, { t: '(2, 18)', at: W(5, 'up') }, { t: '(3, 27)', at: W(5, 'twenty-seven') }] },
    { y: 330, count: 3, countAt: W(5, 'three', 2), chips: [{ t: '(4, 9)', at: W(5, 'nine', 1) }, { t: '(8, 18)', at: W(5, 'up', 1) }, { t: '(12, 27)', at: W(5, 'twelve') }] },
    { y: 420, count: 2, countAt: W(6, 'two'), chips: [{ t: '(1, 16)', at: W(6, 'one') }, { t: '(9, 16)', at: W(6, 'nine') }] },
    { y: 510, count: 4, countAt: W(7, 'four', 1), chips: [{ t: '(1, 25)', at: W(7, 'one') }, { t: '(4, 25)', at: W(7, 'four') }, { t: '(9, 25)', at: W(7, 'nine') }, { t: '(16, 25)', at: W(7, 'sixteen') }] },
  ];
  const tile = (n: number, x: number, y: number, s: number, border = '#cfd4e2') => (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, s, 8), transform: `scale(${pop(f, s)})` }}>
      <Tile x={0} y={0} t={120} n={n} fs={72} fill="#fff" border={border} />
    </div>
  );
  return (
    <>
      {/* phase A: the idea */}
      <Win from={0} to={L1}>
        {tile(10, 640, 230, W(0, 'ten'), G3)}
        {tile(10, 810, 230, W(0, 'ten', 1), G3)}
        <Label x={960} y={400} start={W(0, 'same')} size={56} color={C.muted}>the same number twice</Label>
        <Chip x={1000} y={250} start={W(0, 'thirty')} color={G1} size={56}>30 results</Chip>
      </Win>
      <Win from={L1} to={L2}>
        <Label x={960} y={150} start={W(1, 'two')} size={56} weight={900}>two different numbers</Label>
        <Label x={960} y={228} start={W(1, 'divide')} size={52} color={G2}>divide out everything they share</Label>
        {tile(6, 520, 330, W(1, 'six'), G6)}
        {tile(24, 720, 330, W(1, 'twenty-four'), G6)}
        <Label x={580} y={472} start={W(1, 'become')} size={52} color={G2}>↓ ÷ 6</Label>
        <Label x={780} y={472} start={W(1, 'become')} size={52} color={G2}>↓ ÷ 6</Label>
        {tile(1, 520, 580, W(1, 'one'), G1)}
        {tile(4, 720, 580, W(1, 'four'), G1)}
        <Chip x={980} y={355} start={W(1, 'six')} color={G6} size={52}>6 = what they share</Chip>
      </Win>
      <Win from={L2} to={L3}>
        <Eq x={960} y={180} center start={W(2, 'product')} tex={T`6 \times 24 = 6^2 \times (1 \times 4)`} size={72} />
        <Label x={960} y={310} start={W(2, 'still')} size={52} color={G1}>6² is already a square</Label>
        <Label x={960} y={400} start={W(2, 'no')} size={52} color={G2}>1 and 4 share no prime</Label>
        <Chip x={640} y={520} center start={W(2, 'each')} color={G1} size={56}><Tex tex={T`1 = 1^2`} size={56} color="#fff" /></Chip>
        <Chip x={1100} y={520} center start={W(2, 'each', 0, 20)} color={G1} size={56}><Tex tex={T`4 = 2^2`} size={56} color="#fff" /></Chip>
        <Label x={870} y={660} start={W(2, 'square', 1)} size={56} color={G1}>each one is a square</Label>
      </Win>
      <Win from={L3} to={L4}>
        <Eq x={620} y={230} center start={W(3, 'squares')} tex={T`(1,\ 4)`} size={96} />
        <Label x={620} y={380} start={W(3, 'no')} size={52} color={G2}>no shared factor</Label>
        <Eq x={1020} y={225} center start={W(3, 'scaled')} tex={T`\xrightarrow{\times 6}`} size={96} />
        <Label x={1020} y={380} start={W(3, 'scaled')} size={52} color={G6}>scaled up</Label>
        <Eq x={1420} y={230} center start={W(3, 'up')} tex={T`(6,\ 24)`} size={96} />
      </Win>
      {/* phase B: the scaled-up rows */}
      {rows.map((r, k) => (
        <div key={k}>
          {r.chips.map((c, j) => (
            <div key={j} style={{ opacity: c.faded ? 0.65 : 1 }}>
              <Chip x={120 + j * 232} y={r.y} start={c.at} color={G2} soft size={48} pad="0px 14px">{c.t}</Chip>
            </div>
          ))}
          <div style={{ position: 'absolute', left: 1790, top: r.y - 2, width: 70, height: 70, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, opacity: ease(f, r.countAt, 6), transform: `scale(${pop(f, r.countAt)})` }}>{r.count}</div>
        </div>
      ))}
      <Label x={640} y={428} center={false} start={W(6, 'four')} size={48} color={C.muted}>(4, 16) is row 1 again ↑</Label>
      <EqSplit x={100} y={600} size={72} parts={[[T`7`, W(8, 'seven')], [T`+ 3`, W(8, 'three')], [T`+ 3`, W(8, 'three', 1)], [T`+ 2`, W(8, 'two')], [T`+ 4`, W(8, 'four')], [T`= 19`, W(8, 'nineteen')]]} lastColor={G1} />
      <EqSplit x={960} y={600} size={72} parts={[[T`19 \times 2`, W(8, 'two', 1)], [T`= 38`, W(8, 'thirty-eight')]]} lastColor={G1} />
      <EqSplit x={100} y={700} size={84} parts={[[T`30`, W(9, 'thirty')], [T`+ 38`, W(9, 'thirty-eight')], [T`= 68`, W(9, 'sixty-eight')]]} lastColor={G1} />
      <Chip x={960} y={715} start={W(10, 'double-check')} color={G2} soft size={52}>double-check your groups</Chip>
    </>
  );
};

// ---------- traps ----------
const TCX = 800, TCW = 1060;
const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const W = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const head = (letter: string, tex: string, s: number, e: number, sT: number, cross: number) => (
    <>
      <Card x={TCX} y={170} w={TCW} h={540} start={s} end={e} />
      <Chip x={TCX + 40} y={200} start={s} end={e} color={RED} size={60}>{letter}</Chip>
      <Eq x={TCX + 170} y={200} start={sT} end={e} tex={tex} size={68} />
      <Cross x={TCX + TCW - 120} y={198} start={cross} end={e} />
    </>
  );
  const diag: Cell[] = ORDER.map((_, i) => ({ i, j: i, col: LONER, at: 0 }));
  const withAt = (cs: Cell[], at0: number, st = 0): Cell[] => cs.map((c, k) => ({ ...c, at: at0 + st * k }));
  const upper5: Cell[] = [];
  for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) upper5.push({ i, j, col: RED, at: 0 });
  const off3: Cell[] = [];
  [5, 8].forEach((s0) => { for (let i = s0; i < s0 + 3; i++) for (let j = s0; j < s0 + 3; j++) if (i !== j) off3.push({ i, j, col: RED, at: 0 }); });
  const all68: Cell[] = [];
  ORDER.forEach((a, i) => ORDER.forEach((b, j) => { if (lo(a) === lo(b)) all68.push({ i, j, col: G1, at: 0 }); }));
  return (
    <>
      <GridBase />
      <Win from={0} to={L1}><Cells cells={withAt(diag, W(0, 'counts'), 2)} /></Win>
      <Win from={L1} to={L2}><Cells cells={[...withAt(diag, 0), ...withAt(upper5, W(1, 'ten'), 3)]} /></Win>
      <Win from={L2} to={L3}><Cells cells={[...withAt(diag, 0), ...withAt(off3, W(2, 'twelve'), 3)]} /></Win>
      <Win from={L3}><Cells cells={withAt(all68, 0)} /></Win>
      <Label x={120} y={766} center={false} start={4} size={48} color={C.muted}>{GRID_CAPTION}</Label>
      {/* A */}
      {head('A', T`\dfrac{1}{30} = \dfrac{30}{900}`, 0, L1, W(0, 'one'), W(0, 'counts'))}
      <Label x={TCX + 40} y={420} center={false} w={TCW - 80} start={W(0, 'counts')} end={L1} size={52} color={C.muted}>only the same number twice:<br />the 30 cells on the diagonal</Label>
      {/* B */}
      {head('B', T`\dfrac{2}{45} = \dfrac{40}{900}`, L1, L2, W(1, 'forty'), W(1, 'pairing'))}
      <Label x={TCX + 40} y={420} center={false} w={TCW - 80} start={W(1, 'pairing')} end={L2} size={52} color={C.muted}>different squares, one order only:<br />10 cells on one side</Label>
      <EqSplit x={TCX + 40} y={560} size={84} end={L2} parts={[[T`30`, W(1, 'thirty')], [T`+ 10`, W(1, 'ten')], [T`= 40`, W(1, 'ten', 0, 14)]]} />
      {/* C */}
      {head('C', T`\dfrac{7}{150} = \dfrac{42}{900}`, L2, L3, W(2, 'forty-two'), W(2, 'only'))}
      <Label x={TCX + 40} y={420} center={false} w={TCW - 80} start={W(2, 'only')} end={L3} size={52} color={C.muted}>if only the groups of three could mix:<br />6 more cells in each</Label>
      <EqSplit x={TCX + 40} y={560} size={84} end={L3} parts={[[T`30`, W(2, 'thirty')], [T`+ 12`, W(2, 'twelve')], [T`= 42`, W(2, 'twelve', 0, 14)]]} />
      {/* E */}
      {head('E', T`\dfrac{1}{12} = \dfrac{75}{900}`, L3, INF, W(3, 'seventy-five'), W(3, 'seven'))}
      <EqSplit x={TCX + 40} y={450} size={84} parts={[[T`75 - 68`, W(3, "that's")], [T`= 7`, W(3, 'seven')], [<span key="m" style={{ color: RED, fontSize: 60 }}>too many</span>, W(3, 'too')]]} />
    </>
  );
};

// ---------- variant ----------
const Die: React.FC<{ cx: number; cy: number; r: number; start: number; textAt: number }> = ({ cx, cy, r, start, textAt }) => {
  const f = useCurrentFrame();
  const pts = Array.from({ length: 12 }, (_, k) => `${r + r * Math.cos((k * Math.PI) / 6 + Math.PI / 12)},${r + r * Math.sin((k * Math.PI) / 6 + Math.PI / 12)}`).join(' ');
  return (
    <div style={{ position: 'absolute', left: cx - r, top: cy - r, width: 2 * r, height: 2 * r, opacity: ease(f, start, 8), transform: `scale(${pop(f, start)})` }}>
      <svg width={2 * r} height={2 * r}><polygon points={pts} fill="#fff" stroke={G2} strokeWidth={8} strokeLinejoin="round" /></svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: G2, opacity: ease(f, textAt, 8) }}>1–12</div>
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; start?: number; m?: number }> = ({ x, y, w, start = 0, m = INF }) => {
  const f = useCurrentFrame();
  const body = 'the product of the two rolls is a perfect square';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, start, 8) }}>
      Two fair twelve-sided dice, each numbered 1 to 12, are rolled. What is the probability that {m >= INF ? <span>{body}</span> : <Mark on={m}>{body}</Mark>}?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const W = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  return (
    <>
      <Chip x={60} y={150} start={0} color={C.primary} size={56}>Your turn!</Chip>
      <Die cx={290} cy={520} r={130} start={W(0, 'twelve-sided')} textAt={W(0, 'twelve')} />
      <Die cx={590} cy={520} r={130} start={W(0, 'twelve-sided') + 8} textAt={W(0, 'twelve') + 6} />
      <VCard x={860} y={290} w={1000} start={4} m={W(1, 'product')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={150} w={1280} />
    <Die cx={260} cy={690} r={115} start={0} textAt={0} />
    <Die cx={520} cy={690} r={115} start={0} textAt={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, w: string, n = 0, o = 0) => wd(scene, i, w, n, o);
  const end = lineEnd(scene, 5);
  const L5 = at(scene, 5);
  const tile = (n: number, x: number, y: number, col: string, s: number) =>
    f >= s ? <Tile key={n} x={x} y={y} t={76} n={n} fill={col} ink="#fff" border={col} opacity={ease(f, s, 6)} scale={pop(f, s)} /> : null;
  return (
    <>
      <EqSplit x={100} y={122} size={76} parts={[[T`12`, W(0, 'twelve')], [T`\times 12`, W(0, 'twelve', 1)], [T`= 144`, W(0, 'forty-four')]]} />
      {/* leftover 1 */}
      <Label x={100} y={240} center={false} start={W(1, 'leftover')} size={50} color={G1}>leftover 1</Label>
      {tile(1, 100, 300, G1, W(1, 'one', 1))}
      {tile(4, 186, 300, G1, W(1, 'four'))}
      {tile(9, 272, 300, G1, W(1, 'nine'))}
      <EqSplit x={100} y={395} size={60} parts={[[T`3 \times 3`, W(1, 'three')], [T`= 9`, W(1, 'nine', 1)]]} lastColor={G1} />
      {/* leftover 2 */}
      <Label x={560} y={240} center={false} start={W(2, 'two')} size={50} color={G2}>leftover 2</Label>
      {tile(2, 560, 300, G2, W(2, 'two'))}
      {tile(8, 646, 300, G2, W(2, 'eight'))}
      <EqSplit x={560} y={395} size={60} parts={[[T`2 \times 2`, W(2, 'give')], [T`= 4`, W(2, 'four')]]} lastColor={G2} />
      {/* leftover 3 */}
      <Label x={960} y={240} center={false} start={W(2, 'three')} size={50} color={G3}>leftover 3</Label>
      {tile(3, 960, 300, G3, W(2, 'three'))}
      {tile(12, 1046, 300, G3, W(2, 'twelve'))}
      <EqSplit x={960} y={395} size={60} parts={[[T`2 \times 2`, W(2, 'give', 1)], [T`= 4`, W(2, 'four', 1)]]} lastColor={G3} />
      {/* loners */}
      <Label x={1330} y={240} center={false} start={W(3, 'five')} size={50} color={C.muted}>alone</Label>
      {tile(5, 1330, 300, LONER, W(3, 'five'))}
      {tile(6, 1416, 300, LONER, W(3, 'six'))}
      {tile(7, 1502, 300, LONER, W(3, 'seven'))}
      {tile(10, 1588, 300, LONER, W(3, 'ten'))}
      {tile(11, 1674, 300, LONER, W(3, 'eleven'))}
      <Chip x={1330} y={395} start={W(3, 'five', 1)} color={LONER} size={48}>5 results</Chip>
      {/* total */}
      <EqSplit x={100} y={575} size={76} parts={[[T`9`, W(4, 'nine')], [T`+ 4`, W(4, 'four')], [T`+ 4`, W(4, 'four', 1)], [T`+ 5`, W(4, 'five')], [T`= 22`, W(4, 'twenty-two')]]} lastColor={G1} />
      <Eq x={900} y={530} start={W(4, 'over')} end={INF} tex={T`\dfrac{22}{144} =`} size={100} />
      <Eq x={1300} y={550} start={W(4, 'simplifies')} end={L5} tex={T`?`} size={110} color={G2} />
      {f >= L5 && (
        <div style={{ position: 'absolute', left: 1280, top: 520, transform: `scale(${0.6 + 0.4 * Math.min(1.08, pop(f, L5))})`, opacity: ease(f, L5, 6), transformOrigin: '0 50%' }}>
          <Tex tex={T`\dfrac{11}{72}`} size={115} color={OK} />
        </div>
      )}
      <Confetti x={1450} y={560} start={end} seed={13} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, w: string, n = 0) => wd(scene, i, w, n);
  const t = W(1, 'picked');
  return (
    <>
      <Label x={960} y={190} start={W(0, 'pull')} size={76} weight={900} color={G1}>Pull out the biggest square</Label>
      <Eq x={960} y={330} center start={W(0, 'two')} tex={T`\text{square product} \iff \text{equal leftovers}`} size={72} color={G2} />
      <div style={{ position: 'absolute', left: 780, top: 540, opacity: ease(f, t, 8), transform: `scale(${pop(f, t)})` }}><Tile x={0} y={0} t={120} n={6} fs={72} fill="#fff1cf" border={G3} /></div>
      <Eq x={960} y={530} center start={t + 6} tex={T`\times`} size={84} />
      <div style={{ position: 'absolute', left: 1020, top: 540, opacity: ease(f, t + 10, 8), transform: `scale(${pop(f, t + 10)})` }}><Tile x={0} y={0} t={120} n={6} fs={72} fill="#fff1cf" border={G3} /></div>
      <Label x={960} y={700} start={W(1, 'always')} size={56} color={G3}>a number always matches itself</Label>
      <SignOff start={W(1, 'happy')} text="Happy solving!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 1-30 board with 6 and 24 glowing, "6 × 24 = ?". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['What', 'Are the', <span key="u" style={{ color: RED }}>Odds?</span>]}>
    <div style={{ position: 'relative', width: 700, height: 640 }}>
      {Array.from({ length: 30 }, (_, i) => i + 1).map((n) => {
        const [x, y] = tilePos({ x0: 40, y0: 0, t: 90, g: 8 }, n);
        const on = n === 6 || n === 24;
        return <Tile key={n} x={x} y={y} t={90} n={n} fs={56} fill={on ? '#fff1cf' : NEU} border={on ? G3 : '#cfd4e2'} scale={on ? 1.1 : 1} />;
      })}
      <div style={{ position: 'absolute', left: 20, top: 520, display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ position: 'relative', width: 110, height: 110 }}><Tile x={0} y={0} t={110} n={6} fs={72} fill="#fff1cf" border={G3} /></div>
        <div style={{ fontSize: 84, fontWeight: 900, width: 90, textAlign: 'center' }}>×</div>
        <div style={{ position: 'relative', width: 110, height: 110 }}><Tile x={0} y={0} t={110} n={24} fs={72} fill="#fff1cf" border={G3} /></div>
        <div style={{ marginLeft: 40, width: 180, height: 110, boxSizing: 'border-box', borderRadius: 22, border: `6px dashed ${G2}`, color: G2, fontSize: 76, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>= ?</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
