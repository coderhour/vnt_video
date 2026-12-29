import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-jin-die-then-coins';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const NOW = -100; // already there when the scene starts
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
/** One colour per roll, shared by its fraction and its piece of the bar. */
const P6 = ['#7b61ff', '#2f74e6', '#0f9298', '#0a9f6a', '#c97a00', '#d1458c'];
const fr = (a: number | string, b: number | string) => T`\dfrac{${a}}{${b}}`;
const HALVES = range(6).map((i) => fr(1, 2 ** (i + 1)));

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken occurrence of `word` in line i (words.json). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  let seen = 0;
  for (const [w, t] of WS(s, i)) if (w === word && seen++ === nth) return s.lines[i].from + t + off;
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const cue = (scene: Scene) => (l: number, word: string, nth = 0, off = 0) => wd(scene, l, word, nth, off);

// ---------- generic blocks ----------
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** One part of a scene; neighbours share the frame `to` = next `from`, so they cross-fade. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = NOW, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to + 10) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to, 10)) }}>{children}</div>;
};

/** KaTeX drops the space around an operator at the edge of a part: give it empty neighbours. */
const opSpace = (t: string) => t.replace(/^(\+|-|=|>|\\times)(?=\s)/, '{}$1');
type Part = [React.ReactNode, number, string?]; // content (string = KaTeX), frame, colour
/** Parts on one row, centred on `cy`, each fading in at its own frame. */
const Eq: React.FC<{ x: number; cy: number; parts: Part[]; size?: number; center?: boolean }> = ({ x, cy, parts, size = 60, center = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: cy, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'center', transform: `translate(${center ? '-50%' : '0'}, -50%)` }}>
      {parts.map(([t, s, col], i) => (
        <span key={i} style={{ opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(50, size * 0.8), fontWeight: 800, color: col ?? C.ink }}>
          {typeof t === 'string' ? <Tex tex={opSpace(t)} size={size} color={col ?? C.ink} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, color, size = 54, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, size = 54, color = C.ink, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 900, color, opacity: ease(f, start, 10) }}>{children}</div>;
};

// ---------- die and coins ----------
const PIPS: Record<number, [number, number][]> = {
  1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};
/** Die centred on (x, y); n = 0 shows a "?". */
const Die: React.FC<{ x: number; y: number; s: number; n: number; rot?: number; o?: number; ring?: string }> = ({ x, y, s, n, rot = 0, o = 1, ring }) => (
  <svg width={s} height={s} viewBox="-50 -50 100 100" style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, overflow: 'visible', opacity: o, transform: `rotate(${rot}deg)` }}>
    <rect x={-47} y={-47} width={94} height={94} rx={20} fill="#fff" stroke={ring ?? '#c3c8dc'} strokeWidth={ring ? 8 : 5} />
    {n === 0 ? <text y={24} textAnchor="middle" fontSize={68} fontWeight={900} fill={VIO}>?</text>
      : PIPS[n].map(([a, b], i) => <circle key={i} cx={a * 25} cy={b * 25} r={9.5} fill={VIO} />)}
  </svg>
);
const TUMBLE = [2, 5, 1, 6, 4, 3, 5, 2, 6, 1, 4];
/** Rolls from face `a` to face `b`: a new face every 5 frames while it turns. */
const RollDie: React.FC<{ x: number; y: number; s: number; a: number; b: number; t0: number; dur?: number }> = ({ x, y, s, a, b, t0, dur = 45 }) => {
  const f = useCurrentFrame();
  const k = f - t0;
  const n = k < 0 ? a : k >= dur ? b : TUMBLE[Math.floor(k / 5) % TUMBLE.length];
  return <Die x={x} y={y - 40 * Math.abs(Math.sin((Math.PI * 2 * Math.min(dur, Math.max(0, k))) / dur))} s={s} n={n} rot={k < 0 ? 0 : 360 * ease(f, t0, dur) - 360} />;
};

type Face = 'H' | 'T' | '?' | 'slot' | 'free';
/** Coin centred on (x, y). 'free' = half gold, half grey: heads or tails, both are fine. */
const Coin: React.FC<{ x: number; y: number; s: number; v: Face; o?: number; sx?: number; sc?: number }> = ({ x, y, s, v, o = 1, sx = 1, sc = 1 }) => (
  <div style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, boxSizing: 'border-box', borderRadius: '50%', opacity: o, transform: `scale(${sc * sx}, ${sc})`,
    background: v === 'slot' ? 'transparent' : v === 'T' ? '#cbd2d9' : v === 'free' ? 'linear-gradient(90deg, #ffd257 50%, #cbd2d9 50%)' : '#ffd257',
    border: v === 'slot' ? '5px dashed #b4bacb' : `${Math.max(5, s * 0.07)}px solid ${v === 'H' ? OK : v === '?' ? '#d9a514' : '#8f99a5'}`,
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, s * 0.55), fontWeight: 900, lineHeight: 1, color: v === 'T' ? '#4b5563' : '#6b4a00' }}>
    {v === 'slot' || v === 'free' ? '' : v}
  </div>
);
/** Lands at `t0` (flipping while it drops) as `v`; at `t1` it flips over to `w`. */
const FlipCoin: React.FC<{ x: number; y: number; s: number; v: Face; t0: number; w?: Face; t1?: number }> = ({ x, y, s, v, t0, w, t1 = INF }) => {
  const f = useCurrentFrame();
  if (f < t0) return null;
  const p = ease(f, t0, 16);
  const q = t1 < INF ? ease(f, t1, 14) : 0;
  const sx = q > 0 ? Math.max(0.05, Math.abs(Math.cos(Math.PI * q))) : Math.max(0.05, Math.abs(Math.cos(Math.PI * 2 * p)));
  return <Coin x={x} y={y - 110 * (1 - p) - 26 * Math.sin(Math.PI * q)} s={s} v={w && q >= 0.5 ? w : v} o={ease(f, t0, 6)} sx={sx} />;
};
const Slots: React.FC<{ x: number; y: number; s: number; gap: number; n?: number }> = ({ x, y, s, gap, n = 6 }) => (
  <>{range(n).map((i) => <Coin key={i} x={x + i * (s + gap)} y={y} s={s} v="slot" />)}</>
);

/** Cases side by side: die face (or spinner number), its chance, its coins in pairs, the chance of all heads. */
const Cols: React.FC<{
  n: number; x0: number; pitch: number; y: number; spin?: boolean; tags?: string; tagAt?: number;
  coinAt?: (i: number) => number; fracAt?: (i: number) => number; lit?: (i: number) => number; ring?: (i: number) => string | undefined;
}> = ({ n, x0, pitch, y, spin = false, tags, tagAt = INF, coinAt = () => INF, fracAt = () => INF, lit = () => 1, ring = () => undefined }) => {
  const f = useCurrentFrame();
  const rows = Math.ceil(n / 2);
  return (
    <>
      {range(n).map((i) => {
        const x = x0 + i * pitch;
        const dx = tags ? -50 : 0;
        return (
          <div key={i} style={{ position: 'absolute', inset: 0, opacity: 0.25 + 0.75 * lit(i) }}>
            {spin
              ? <div style={{ position: 'absolute', left: x + dx - 50, top: y, width: 100, height: 100, borderRadius: '50%', background: P6[i], color: '#fff', fontSize: 64, fontWeight: 900, lineHeight: '100px', textAlign: 'center' }}>{i + 1}</div>
              : <Die x={x + dx} y={y + 52} s={104} n={i + 1} ring={ring(i)} />}
            {tags && <Eq x={x + 55} cy={y + 52} center size={56} parts={[[tags, tagAt]]} />}
            {range(i + 1).map((k) => {
              const cx = x + (i === 0 ? 0 : k === i && i % 2 === 0 ? 0 : k % 2 ? 42 : -42), cy = y + 167 + Math.floor(k / 2) * 80;
              const t = coinAt(i) + k * 3;
              return f < t ? <Coin key={k} x={cx} y={cy} s={76} v="slot" /> : <Coin key={k} x={cx} y={cy} s={76} v="H" sc={0.6 + 0.4 * pop(f, t)} />;
            })}
            <Eq x={x} cy={y + 167 + rows * 80 + 40} center size={58} parts={[[HALVES[i], fracAt(i), P6[i]]]} />
          </div>
        );
      })}
    </>
  );
};

/** The bar: half shaded, then half of what's left, … Piece i is drawn at `starts[i]`. */
const Bar: React.FC<{ x: number; y: number; w: number; h: number; starts: number[]; labels?: number }> = ({ x, y, w, h, starts, labels = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: '#fff' }} />
      {starts.map((s, i) => <div key={i} style={{ position: 'absolute', left: x + w * (1 - 0.5 ** i), top: y, width: w * 0.5 ** (i + 1) * ease(f, s, 12), height: h, background: P6[i] }} />)}
      <div style={{ position: 'absolute', left: x - 5, top: y - 5, width: w + 10, height: h + 10, boxSizing: 'border-box', border: `5px solid ${C.ink}`, borderRadius: 6 }} />
      {range(labels).map((i) => <Eq key={i} x={x + w * (1 - 0.75 * 0.5 ** i)} cy={y + h / 2} center size={56} parts={[[HALVES[i], starts[i] + 4, '#fff']]} />)}
    </>
  );
};

// ---------- question card and choices ----------
/** Like lib/ui `Mark`, but not bold, so the card never re-wraps. */
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = on < INF ? ease(f, on, 18) : 0;
  return <span style={{ backgroundImage: 'linear-gradient(#bdeedb, #bdeedb)', backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{children}</span>;
};
const mk = (on: number, children: React.ReactNode) => <Hl on={on}>{children}</Hl>;
const QCard: React.FC<{ x: number; y: number; w: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, m1 = INF, m2 = INF, m3 = INF }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.34 }}>
    Jin rolls a fair six-sided die and then {mk(m1, 'flips that many fair coins')}. For example, if he {mk(m2, <>rolls a 3, he flips 3&nbsp;coins</>)}. What is the probability that {mk(m3, 'all the coins he flips land heads')}?
  </div>
);
const CHOICES = [[1, 64], [7, 64], [1, 8], [21, 128], [1, 6]];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; hot?: number; strikes?: (number | undefined)[]; gap?: number }> = ({ x, y, pulses = [], greenAt = INF, hot = -1, strikes = [], gap = 16 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map(([a, b], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 28)));
        const green = i === 3 && f >= greenAt;
        const st = strikes[i];
        return (
          <div key={i} style={{ position: 'relative', height: 140, boxSizing: 'border-box', display: 'flex', alignItems: 'center', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `5px solid ${green ? OK : hot === i ? RED : p > 0.01 ? VIO : 'transparent'}`, borderRadius: 22, padding: '0 20px', whiteSpace: 'nowrap', fontSize: 50, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', transform: `scale(${1 + 0.08 * p})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 14, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={fr(a, b)} size={48} />
            {green && <span style={{ position: 'absolute', right: -20, top: -24, width: 56, height: 56, borderRadius: '50%', background: '#fff', border: `5px solid ${OK}`, boxSizing: 'border-box', color: OK, fontSize: 48, fontWeight: 900, lineHeight: '46px', textAlign: 'center' }}>✓</span>}
            {st !== undefined && <span style={{ position: 'absolute', left: 6, top: 62, height: 10, width: `calc(${100 * ease(f, st, 12)}% - ${12 * ease(f, st, 12)}px)`, borderRadius: 5, background: RED, transform: 'rotate(-28deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro and question ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = cue(scene);
  const c = w(0, 'coins');
  return (
    <>
      <Slots x={485} y={650} s={160} gap={30} />
      <RollDie x={960} y={330} s={280} a={4} b={3} t0={-14} dur={42} />
      {range(3).map((i) => <FlipCoin key={i} x={485 + i * 190} y={650} s={160} v="?" t0={c + i * 7} />)}
      <Chip x={1420} y={290} center start={w(0, 'all', 0, -4)} color={GRN} size={72}>All heads?</Chip>
    </>
  );
};

const FX = { x: 95, y: 640, s: 100, gap: 18 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = cue(scene);
  const r2 = w(2, 'rolls');
  const c1 = w(1, 'coins') - 10, c2 = w(2, 'flips'), heads = w(3, 'heads');
  return (
    <>
      {f < r2 ? <RollDie x={390} y={350} s={260} a={6} b={5} t0={w(1, 'rolls')} dur={50} /> : <RollDie x={390} y={350} s={260} a={5} b={3} t0={r2} dur={30} />}
      <Slots {...FX} />
      {f < r2 && range(5).map((i) => <FlipCoin key={i} {...FX} x={FX.x + i * 118} v="?" t0={c1 + i * 4} />)}
      {range(3).map((i) => <FlipCoin key={`b${i}`} {...FX} x={FX.x + i * 118} v="?" t0={c2 + i * 6} w="H" t1={heads + i * 5} />)}
      <QCard x={800} y={130} w={1080} m1={w(1, 'flips')} m2={r2} m3={w(3, 'all')} />
      <ChoiceRow x={800} y={560} pulses={[w(4, 'one'), w(4, 'seven'), w(4, 'one', 1), w(4, 'twenty-one'), w(4, 'one', 3)]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = cue(scene);
  const L2 = at(scene, 1);
  const heads = w(0, 'heads');
  const ev = w(1, 'every');
  const row = (y: number, n: number, t: number) => (
    <>
      <Die x={110} y={y} s={130} n={n} />
      {range(n).map((i) => <FlipCoin key={i} x={240 + i * 94} y={y} s={88} v="?" t0={t + i * 4} w="H" t1={heads - 24 + i * 3} />)}
    </>
  );
  return (
    <>
      <Win to={L2}>
        {row(270, 1, w(0, 'one', 1))}
        {row(500, 6, w(0, 'six', 1))}
      </Win>
      <Win from={L2}>
        {range(6).map((i) => <Die key={i} x={160 + (i % 3) * 230} y={260 + Math.floor(i / 3) * 230} s={180} n={i + 1} ring={f >= ev + i * 5 ? GRN : undefined} />)}
        <Chip x={390} y={640} center start={ev} color={GRN} size={60}>every roll counts</Chip>
      </Win>
      <QCard x={800} y={130} w={1080} />
      <ChoiceRow x={800} y={560} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Die x={225} y={290} s={230} n={0} />
    {range(6).map((i) => <Coin key={i} x={115 + (i % 3) * 110} y={500 + Math.floor(i / 3) * 110} s={96} v="slot" />)}
    <QCard x={450} y={130} w={920} />
    <ChoiceRow x={450} y={680} gap={10} />
    <Countdown scene={scene} seconds={5} x={1640} y={500} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const BX = 80, BW = 1760;
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = cue(scene);
  const A = at(scene, 4), B = at(scene, 6);
  const coins = [w(1, 'one', 1), w(2, 'two'), ...range(4).map((i) => w(3, 'next') + i * 9)];
  const fracs = [w(1, 'one', 2), w(2, 'one'), w(3, 'one'), w(3, 'one', 1), w(3, 'one', 2), w(3, 'one', 3)];
  const keep = w(4, 'keep');
  const bar = [w(4, 'half'), w(4, 'half', 1), ...range(4).map((i) => keep + i * 11)];
  const empty = w(5, 'empty');
  const zx = 1330, zw = 500, zy = 595, zh = 162; // magnified last 1/32 of the bar
  const z = ease(f, empty - 14, 12);
  const d3 = w(7, 'divide');
  return (
    <>
      <Win to={A}>
        <Cols n={6} x0={200} pitch={304} y={148} tags={fr(1, 6)} tagAt={w(0, 'one')} coinAt={(i) => coins[i]} fracAt={(i) => fracs[i]} />
        <Eq x={290} cy={755} size={56} parts={[[fr(1, 2), w(2, 'half')], [T`\times ${fr(1, 2)}`, w(2, 'half', 1)], [T`= ${fr(1, 4)}`, w(2, 'one'), P6[1]]]} />
        <Eq x={780} cy={755} size={56} parts={[[<span key="t">each extra coin:</span>, w(2, 'each'), VIO], [T`\times ${fr(1, 2)}`, w(2, 'half', 2), VIO]]} />
      </Win>
      <Win from={A} to={B}>
        <Eq x={960} cy={215} center size={64} parts={HALVES.map((h, i) => [i ? T`+ \textcolor{${P6[i]}}{${h}}` : T`\textcolor{${P6[0]}}{${h}}`, A] as Part)} />
        <Bar x={BX} y={340} w={BW} h={170} starts={bar} labels={4} />
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, opacity: z }}>
          <path d={`M ${BX + (BW * 31) / 32} 516 L ${zx} ${zy} M ${BX + BW} 516 L ${zx + zw} ${zy}`} stroke={C.muted} strokeWidth={5} strokeDasharray="12 10" />
          <rect x={zx} y={zy} width={zw} height={zh} fill="#fff" />
          <rect x={zx} y={zy} width={zw / 2} height={zh} fill={P6[5]} />
          <rect x={zx} y={zy} width={zw} height={zh} fill="none" stroke={C.ink} strokeWidth={6} />
        </svg>
        <Eq x={zx + (zw * 3) / 4} cy={zy + zh / 2} center size={56} parts={[[fr(1, 64), w(5, 'one')]]} />
        <Label x={zx + (zw * 3) / 4} y={zy + zh + 8} center start={empty}>empty</Label>
        <Eq x={BX} cy={690} size={68} parts={[[<span key="s">shaded:</span>, w(5, 'shaded')], [T`1 - ${fr(1, 64)}`, w(5, 'part', 1)], [T`= ${fr(63, 64)}`, w(5, 'sixty-three'), VIO]]} />
      </Win>
      <Win from={B}>
        <Confetti x={960} y={470} start={w(8, 'twenty-one')} seed={7} />
        {range(6).map((i) => <Die key={i} x={110 + i * 120} y={215} s={104} n={i + 1} ring={f >= w(6, 'one') + i * 5 ? VIO : undefined} />)}
        <Eq x={800} cy={215} size={60} parts={[[<span key="e">each roll:</span>, w(6, 'each')], [fr(1, 6), w(6, 'one'), VIO]]} />
        <Bar x={1240} y={175} w={400} h={80} starts={range(6).map(() => NOW)} />
        <Eq x={1670} cy={215} size={60} parts={[[T`= ${fr(63, 64)}`, NOW]]} />
        <Eq x={960} cy={470} center size={80} parts={[
          [fr(1, 6), w(6, 'one', 1), VIO], [T`\times ${fr(63, 64)}`, w(6, 'sum')], [T`= ${fr(63, 384)}`, w(7, 'sixty-three')],
          [T`= ${fr(T`63 \div 3`, T`384 \div 3`)}`, d3], [T`= ${fr(21, 128)}`, w(8, 'twenty-one'), OK]]} />
        <Win from={at(scene, 8)}><ChoiceRow x={490} y={690} greenAt={w(8, 'd')} gap={24} /></Win>
        <Chime start={lineEnd(scene, 8)} />
      </Win>
    </>
  );
};

// ---------- solution 2 ----------
const COIN6: Face[] = ['H', 'H', 'T', 'H', 'T', 'T'];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = cue(scene);
  const A = at(scene, 2), B = at(scene, 4), D = at(scene, 7) + 28; // 28: '= 21/128' stays up 2 s
  const flip = w(0, 'flip'), look = w(0, 'look');
  const cloth = ease(f, look - 12, 18);
  const chain = ['two', 'four', 'eight', 'sixteen', 'thirty-two', 'sixty-four'].map((s, i) => w(2, s, 0, i === 5 ? 7 : 0)); // 7: words.json puts it on "then" (waveform)
  const rows = [w(4, 'heads'), w(5, 'two'), w(5, 'eight', 0, 6), w(5, 'four'), w(5, 'two', 1), w(5, 'one', 1)];
  const free = [w(4, 'five'), w(5, 'one'), ...rows.slice(2)];
  const count = [w(4, 'thirty-two'), w(5, 'sixteen'), ...rows.slice(2)];
  const ry = (i: number) => 187 + i * 116;
  return (
    <>
      <Win to={A}>
        <RollDie x={210} y={410} s={240} a={6} b={2} t0={0} dur={40} />
        <Slots x={490} y={410} s={180} gap={45} />
        {COIN6.map((v, i) => <FlipCoin key={i} x={490 + i * 225} y={410} s={180} v={v} t0={flip + i * 5} />)}
        <div style={{ position: 'absolute', left: 828, top: 290 - 90 * (1 - cloth), width: 900, height: 240, borderRadius: '26px 26px 60px 60px', opacity: Math.min(1, cloth * 1.6), background: 'repeating-linear-gradient(90deg, #8d78f5 0 46px, #7b66ea 46px 92px)', boxShadow: '0 12px 28px rgba(30,40,80,0.22)' }} />
        <Chip x={602} y={570} center start={w(0, 'many')} color={GRN}>look at 2</Chip>
        <Chip x={1278} y={570} center start={w(1, 'nobody')} color={VIO}>nobody looks</Chip>
        <Chip x={960} y={710} center start={w(1, "don't")} color={GRN} soft>the chance stays the same</Chip>
      </Win>
      <Win from={A} to={B}>
        <Label x={960} y={140} center start={A} size={60}>ways the coins can land</Label>
        {range(6).map((i) => <Coin key={i} x={210 + i * 300} y={330} s={150} v={f >= chain[i] ? 'free' : 'slot'} />)}
        {range(6).map((i) => <Label key={`n${i}`} x={210 + i * 300} y={425} center start={chain[i]} size={90} color={i === 5 ? VIO : C.ink}>{2 ** (i + 1)}</Label>)}
        {range(5).map((i) => <Label key={`x${i}`} x={360 + i * 300} y={300} center start={chain[i + 1] - 6} size={54} color={GRN}>× 2</Label>)}
        <Eq x={960} cy={650} center size={84} parts={[['6', w(3, 'six')], [<span key="r">rolls</span>, w(3, 'rolls')], [T`\times 64`, w(3, 'sixty-four')], [<span key="w">ways</span>, w(3, 'ways')], [T`= 384`, w(3, 'three'), VIO]]} />
        <Chip x={960} y={715} center start={w(3, 'equally')} color={GRN}>all equally likely</Chip>
      </Win>
      <Win from={B} to={D}>
        {range(6).map((i) => (
          <div key={i}>
            <Die x={110} y={ry(i)} s={96} n={i + 1} ring={f >= rows[i] ? VIO : undefined} />
            {range(6).map((k) => {
              const t = k <= i ? rows[i] : free[i];
              return <Coin key={k} x={240 + k * 104} y={ry(i)} s={90} v={f < t ? 'slot' : k <= i ? 'H' : 'free'} sc={f < t ? 1 : 0.6 + 0.4 * pop(f, t)} />;
            })}
            <Label x={850} y={ry(i) - 34} start={free[i]} size={54} color={C.muted}>{5 - i} free</Label>
            <Label x={1160} y={ry(i) - 44} center start={count[i]} size={74} color={P6[i]}>{2 ** (5 - i)}</Label>
          </div>
        ))}
        <Coin x={1410} y={187} s={90} v="free" o={ease(f, w(4, 'free'), 8)} />
        <Label x={1475} y={155} start={w(4, 'free')} size={54}>= H or T</Label>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, opacity: ease(f, w(6, 'add'), 10) }}>
          <path d="M 1245 145 q 34 0 34 34 V 406 q 0 34 34 34 q -34 0 -34 34 V 775 q 0 34 -34 34" fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
        </svg>
        <Eq x={1350} cy={440} size={90} parts={[['63', w(6, 'sixty-three'), VIO], [<span key="g">good</span>, w(6, 'good')]]} />
        <Eq x={1350} cy={610} size={66} parts={[[fr(63, 384), w(6, 'sixty-three', 1)], [T`= ${fr(21, 128)}`, w(6, 'same'), OK]]} />
        <Chip x={1350} y={718} start={w(6, 'same')} color={OK}>same ✓</Chip>
        <Chime start={lineEnd(scene, 6)} />
      </Win>
      <Win from={D}>
        <Die x={330} y={260} s={170} n={3} />
        {range(6).map((i) => <Coin key={i} x={520 + i * 150} y={260} s={130} v={i < 3 ? 'H' : 'free'} />)}
        <Chip x={960} y={375} center start={D} color={VIO} size={60}>When to use it</Chip>
        <Label x={480} y={520} center start={w(7, 'count')} size={62} color={OK}>count outcomes ✓</Label>
        <Eq x={480} cy={680} center size={60} parts={[['32 + 16 + 8 + 4 + 2 + 1', w(7, 'outcomes')]]} />
        <Label x={1420} y={520} center start={w(7, 'add') - 6} size={62} color={C.muted}>add fractions</Label>
        <Eq x={1420} cy={680} center size={56} parts={[[`${HALVES.slice(0, 3).join('+')}+ \\cdots`, w(7, 'add'), C.muted]]} />
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = cue(scene);
  const [L2, L3, L4] = [1, 2, 3].map((i) => at(scene, i) + 12); // + 12: the last note of each trap stays up 2 s
  const L7 = w(5, 'bigger', 0, 60); // "answer > 1/8" stays up 2 s; choice B lights up with the number line
  const hot = f < L2 ? 4 : f < L3 ? 0 : f < L4 ? 2 : f < w(5, 'together') ? -1 : f < L7 ? 2 : 1;
  const each = w(0, 'chance');
  const other = w(1, 'other'), just = w(2, 'just', 0);
  const fig = { n: 6, x0: 200, pitch: 304, y: 300 };
  const lit = (k: number, from: number, back: number) => (i: number) => (i === k ? 1 : 1 - 0.8 * ease(f, from, 8) + 0.8 * ease(f, back, 10));
  const note = (s: number, t: string, color = RED) => <Label x={960} y={735} center start={s} size={60} color={color}>{t}</Label>;
  const NX = (k: number) => 120 + k * 140; // number line: 140 px = 1/64
  return (
    <>
      <ChoiceRow x={490} y={120} gap={24} hot={hot} greenAt={0} strikes={[w(1, 'win'), w(6, 'less'), w(5, 'bigger'), undefined, w(0, 'forgets')]} />
      <Win to={L2}>
        <Cols {...fig} ring={(i) => (f >= each && Math.min(5, Math.floor((f - each) / 18)) === i ? RED : undefined)} />
        <Eq x={960} cy={755} center size={58} parts={[[<span key="a">any single roll:</span>, w(0, 'any')], [fr(1, 6), w(0, 'single')], [<span key="b" style={{ marginLeft: 30 }}>no coins flipped!</span>, w(0, 'forgets'), RED]]} />
      </Win>
      <Win from={L2} to={L3}>
        <Cols {...fig} coinAt={() => NOW} lit={lit(5, w(1, 'uses'), other)} ring={(i) => (i === 5 ? RED : f >= other ? OK : undefined)} />
        {f < other ? note(w(1, 'only'), 'only the roll of 6') : note(other, 'these can be all heads too', OK)}
      </Win>
      <Win from={L3} to={L4}>
        <Cols {...fig} coinAt={() => NOW} lit={lit(2, w(2, 'uses'), just)} ring={(i) => (i === 2 ? RED : f >= just ? OK : undefined)} />
        {f < just ? note(w(2, 'only'), 'only the roll of 3') : note(just, 'just 1 of the 6 rolls')}
      </Win>
      <Win from={L4} to={L7}>
        <Die x={130} y={355} s={120} n={1} />
        <Coin x={260} y={355} s={100} v="H" />
        <Eq x={460} cy={355} size={62} parts={[[fr(1, 6), w(3, 'sixth')], [T`\times ${fr(1, 2)}`, w(3, 'half')], [T`= ${fr(1, 12)}`, w(3, 'one', 2), P6[0]]]} />
        <Die x={130} y={550} s={120} n={2} />
        <Coin x={260} y={550} s={100} v="H" /><Coin x={368} y={550} s={100} v="H" />
        <Eq x={460} cy={550} size={62} parts={[[fr(1, 6), w(4, 'sixth')], [T`\times ${fr(1, 4)}`, w(4, 'fourth')], [T`= ${fr(1, 24)}`, w(4, 'one', 1), P6[1]]]} />
        <Eq x={80} cy={750} size={62} parts={[[T`${fr(1, 12)} + ${fr(1, 24)}`, w(5, 'together')], [T`= ${fr(3, 24)}`, w(5, "that's")], [T`= ${fr(1, 8)}`, w(5, 'one'), VIO], [<span key="m" style={{ marginLeft: 40 }}>+ 4 more rolls</span>, w(5, 'four'), GRN]]} />
        <Eq x={1240} cy={750} size={62} parts={[[<span key="a">so the answer</span>, w(5, 'answer')], [T`> ${fr(1, 8)}`, w(5, 'bigger'), OK]]} />
        <Label x={1130} y={330} start={L4} size={64} color={VIO}>Quick test</Label>
        <Label x={1130} y={420} start={L4 + 6} size={54}>add just the first 2 rolls</Label>
      </Win>
      <Win from={L7}>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
          <rect x={NX(8)} y={455} width={NX(12) - NX(8) + 40} height={70} fill="rgba(33,196,93,0.25)" />
          <path d={`M ${NX(0)} 490 H ${NX(12) + 50} m -26 -20 l 26 20 l -26 20`} stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round" />
          {range(13).map((k) => <line key={k} x1={NX(k)} x2={NX(k)} y1={k === 8 ? 440 : 468} y2={k === 8 ? 540 : 512} stroke={k === 8 ? VIO : C.ink} strokeWidth={k === 8 ? 12 : 6} />)}
          {f >= w(6, 'seven') && <circle cx={NX(7)} cy={490} r={20 * pop(f, w(6, 'seven'))} fill={RED} />}
        </svg>
        <Label x={NX(0)} y={545} center start={L7} size={56}>0</Label>
        <Eq x={NX(7)} cy={630} center size={60} parts={[[fr(7, 64), w(6, 'seven'), RED]]} />
        <Eq x={NX(8) - 42} cy={630} size={60} parts={[[T`${fr(8, 64)} = ${fr(1, 8)}`, L7, VIO]]} />
        <Label x={(NX(8) + NX(12)) / 2 + 20} y={370} center start={L7} size={54} color={OK}>the answer is here</Label>
        <Chip x={NX(7) - 60} y={735} center start={w(6, 'even')} color={RED}>too small</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
/** Spinner with four equal quarters; number i + 1 appears at `numAt(i)`. */
const Spinner: React.FC<{ x: number; y: number; r: number; arrow: number; numAt?: (i: number) => number }> = ({ x, y, r, arrow, numAt = () => NOW }) => {
  const f = useCurrentFrame();
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
      {range(4).map((i) => {
        const a = (i * Math.PI) / 2, m = a + Math.PI / 4;
        return (
          <g key={i}>
            <path d={`M ${x} ${y} L ${x + r * Math.sin(a)} ${y - r * Math.cos(a)} A ${r} ${r} 0 0 1 ${x + r * Math.cos(a)} ${y + r * Math.sin(a)} Z`} fill={P6[i]} stroke="#fff" strokeWidth={7} />
            <text x={x + 0.7 * r * Math.sin(m)} y={y - 0.7 * r * Math.cos(m) + r * 0.12} textAnchor="middle" fontSize={Math.max(56, r * 0.34)} fontWeight={900} fill="#fff" opacity={ease(f, numAt(i), 8)}>{i + 1}</text>
          </g>
        );
      })}
      <g transform={`translate(${x} ${y}) rotate(${arrow})`}>
        <polygon points={`${-r * 0.04},${r * 0.14} ${r * 0.04},${r * 0.14} ${r * 0.04},${-r * 0.3} ${r * 0.1},${-r * 0.3} 0,${-r * 0.46} ${-r * 0.1},${-r * 0.3} ${-r * 0.04},${-r * 0.3}`} fill={C.ink} stroke="#fff" strokeWidth={4} />
        <circle r={r * 0.08} fill={C.ink} stroke="#fff" strokeWidth={4} />
      </g>
    </svg>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = cue(scene);
  const nums = [152, 169, 182, 200].map((t) => at(scene, 0) + t); // from the waveform: words.json bunches "three and four"
  return (
    <>
      <Spinner x={440} y={470} r={300} arrow={135 - 1080 * (1 - ease(f, w(0, 'spins'), 70))} numAt={(i) => nums[i]} />
      <Chip x={900} y={150} start={NOW} color={GRN} size={64}>Your turn!</Chip>
      <Label x={900} y={290} start={w(0, 'four')} size={60}>4 equal parts</Label>
      <Slots x={975} y={470} s={150} gap={30} n={4} />
      {range(2).map((i) => <FlipCoin key={i} x={975 + i * 180} y={470} s={150} v="?" t0={w(1, 'flips') + i * 8} />)}
      <Label x={900} y={580} start={w(1, 'flips')} size={60}>like: spin a 2, flip 2 coins</Label>
      <Chip x={900} y={700} start={w(1, 'chance')} color={VIO} size={60}>chance of all heads?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Spinner x={330} y={470} r={250} arrow={135} />
    <Label x={650} y={190} start={NOW} size={56}>Spin: 1, 2, 3 or 4</Label>
    <Label x={650} y={290} start={NOW} size={56}>Flip that many fair coins</Label>
    <Slots x={715} y={460} s={130} gap={26} n={4} />
    <Chip x={650} y={580} start={NOW} color={VIO} size={56}>chance of all heads?</Chip>
    <Countdown scene={scene} seconds={5} x={1640} y={500} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = cue(scene);
  const fracs = range(4).map((i) => w(1, 'one', i));
  const b = w(2, 'bar');
  const empty = w(2, 'one');
  const eq = at(scene, 3);
  return (
    <>
      <Confetti x={1000} y={760} start={w(4, 'fifteen')} seed={5} />
      <Spinner x={245} y={330} r={190} arrow={135} />
      <Cols n={4} x0={650} pitch={345} y={138} spin tags={fr(1, 4)} tagAt={w(0, 'one')} coinAt={(i) => w(1, 'heads') + i * 4} fracAt={(i) => fracs[i]} />
      {f >= at(scene, 2) && <div style={{ opacity: ease(f, at(scene, 2), 10) }}><Bar x={BX} y={610} w={BW} h={54} starts={range(4).map((i) => b + i * 12)} /></div>}
      <Eq x={1785} cy={758} center size={56} parts={[[fr(1, 16), empty]]} />
      <Label x={1540} y={726} start={w(2, 'empty')}>empty:</Label>
      <Eq x={BX} cy={758} size={60} parts={[[<span key="s">sum:</span>, w(2, 'add')], [fr(15, 16), w(2, 'fifteen'), VIO]]} />
      <Eq x={620} cy={758} size={60} parts={[[fr(1, 4), eq + 11], [T`\times ${fr(15, 16)}`, w(3, 'sum')], [T`= ${fr(15, 64)}`, w(4, 'fifteen'), OK]]} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = cue(scene);
  const L2 = at(scene, 1) + 10; // 'Split into cases' stays up 2 s
  const split = w(0, 'split');
  return (
    <>
        <Die x={960} y={210} s={140} n={0} ring={f >= w(0, 'first') ? VIO : undefined} />
        <Label x={1060} y={175} start={w(0, 'first')} size={60}>first step decides?</Label>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
          {range(6).map((i) => <path key={i} d={`M 960 290 L ${260 + i * 280} 390`} stroke={VIO} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, split + i * 2, 14)} opacity={f >= split + i * 2 ? 1 : 0} />)}
        </svg>
        {range(6).map((i) => <Die key={i} x={260 + i * 280} y={450} s={110} n={i + 1} o={0.35 + 0.65 * ease(f, split + i * 3, 10)} />)}
        <Win to={L2}><Chip x={960} y={600} center start={split} color={VIO} size={64}>Split into cases</Chip></Win>
        <Win from={L2}>
          <Eq x={960} cy={625} center size={62} parts={[[<span key="a">chance in the case</span>, w(1, 'chance'), VIO], [T`\times`, w(1, 'multiply')], [<span key="b">chance of the case</span>, w(1, 'chance', 1), GRN]]} />
          <Chip x={960} y={715} center start={w(1, 'add')} color={OK} size={60}>then add</Chip>
        </Win>
      <SignOff start={w(2, 'often')} text="Good luck!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause, sol1: Sol1, sol2: Sol2, traps: Traps,
  variant: Variant, try2: Pause2, 'variant-answer': VarAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the die shows 3, two heads and one coin still open. No answer, no fractions.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Can Jin', <span key="d" style={{ color: RED }}>Do It?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      <Die x={320} y={150} s={270} n={3} rot={-8} />
      {(['H', 'H', '?'] as Face[]).map((v, i) => <Coin key={i} x={110 + i * 210} y={440} s={190} v={v} />)}
    </div>
  </ThumbFrame>
);
