import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-nine-flips-three-apart';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary; // H coin
const OK = C.green;
const VIO = C.violet; // gap slot
const RED = C.red; // touching heads
const INK = C.ink;
const MUT = C.muted;
const AMB = C.amber;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `off` = frames later, `nth` = which match). Throws when absent. */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const CS = 90; // coin size
const ST = 112; // coin step in a row of flips
/** Left edge of coin i in a centred row of n flips. */
const rx = (i: number, n = 9) => 960 - (n * ST - (ST - CS)) / 2 + i * ST;

const Coin: React.FC<{ ch: string; x: number; y: number; size?: number; start?: number; end?: number; ring?: string; o?: number }> = ({
  ch, x, y, size = CS, start = -99, end = INF, ring, o = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1, pop(f, start));
  const h = ch === 'H', t = ch === 'T';
  const op = ease(f, start, 6) * (1 - ease(f, end - 6, 6)) * o;
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - p) * 18, width: size, height: size, boxSizing: 'border-box', borderRadius: '50%',
      background: h ? GRN : t ? '#cfd4e2' : 'radial-gradient(circle, #f1f3f8 52%, #e0e4ee 54%)',
      border: `${ring ? 8 : 5}px solid ${ring ?? (h ? '#09a56c' : '#aab2c5')}`, color: h ? '#fff' : '#4b5563', display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.56, fontWeight: 900, lineHeight: 1, opacity: op, boxShadow: '0 3px 10px rgba(30,40,80,0.12)' }}>
      {ch}
    </div>
  );
};

/** Row of n coins; '.' = face down. */
const CoinRow: React.FC<{ str: string; y: number; x0?: number; startAt?: (i: number) => number; end?: number; size?: number; step?: number }> = ({ str, y, x0, startAt = () => -99, end = INF, size = CS, step = ST }) => (
  <>
    {[...str].map((c, i) => <Coin key={i} ch={c === '.' ? '' : c} x={(x0 ?? 960 - (str.length * step - (step - size)) / 2) + i * step} y={y} size={size} start={startAt(i)} end={end} />)}
  </>
);

/** Red bar under coins i..j of a row starting at x0 (the touching heads). */
const Bar: React.FC<{ x0: number; y: number; i: number; j: number; start: number; end?: number; size?: number; step?: number }> = ({ x0, y, i, j, start, end = INF, size = CS, step = ST }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x0 + i * step - 8, top: y + size + 8, width: (j - i) * step + size + 16, height: 16, borderRadius: 8, background: RED, opacity: ease(f, start, 8) * (1 - ease(f, end - 6, 6)), transformOrigin: 'left center', transform: `scaleX(${ease(f, start, 10)})` }} />;
};

const TSTEP = 200;
/** Centre of tail i in a row of n tails, and of gap slot j (0..n). */
const tcx = (n: number, i: number) => 960 - ((n - 1) * TSTEP) / 2 + i * TSTEP;
const scx = (n: number, j: number) => tcx(n, 0) - TSTEP / 2 + j * TSTEP;

/** A gap slot between tails (violet dashed). `fillAt` tints it. */
const Slot: React.FC<{ cx: number; y: number; start?: number; end?: number; color?: string; fillAt?: number; fill?: string }> = ({ cx, y, start = -99, end = INF, color = VIO, fillAt = INF, fill = 'rgba(123,97,255,0.16)' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: cx - 48, top: y - 8, width: 96, height: CS + 16, boxSizing: 'border-box', borderRadius: 48, border: `6px dashed ${color}`, background: f >= fillAt ? fill : 'transparent', opacity: ease(f, start, 8) * (1 - ease(f, end - 6, 6)) }} />;
};

const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** Dark strike line across a wrong idea or chip. */
const StrikeLine: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0.01) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * p, height: 9, borderRadius: 5, background: INK, transform: 'rotate(-1.5deg)', transformOrigin: 'left center' }} />;
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number; lastColor?: string }> = ({
  x, y, parts, size = 60, center = false, color = INK, end = INF, lastColor,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** "= ?" that turns into "= <a>" (green) at frame `t`. */
const Rev: React.FC<{ t: number; q: string; a: string; size: number }> = ({ t, q, a, size }) => {
  const f = useCurrentFrame();
  return <Tex tex={f < t ? q : a} size={size} color={f < t ? INK : OK} />;
};

/** A stacked fraction whose numerator and denominator show when spoken. */
const Frac: React.FC<{ x: number; y: number; num: string; den: string; numAt: number; denAt: number; size?: number; color?: string; q?: string; center?: boolean; end?: number }> = ({
  x, y, num, den, numAt, denAt, size = 110, color = INK, q, center = true, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const nOn = ease(f, numAt, 8);
  const qOn = q === undefined ? 0 : ease(f, denAt, 8) * (1 - nOn);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, display: 'inline-flex', flexDirection: 'column', alignItems: 'center', fontSize: size, fontWeight: 900, lineHeight: 1.15, color, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'relative', padding: '0 14px' }}>
        <span style={{ opacity: nOn }}>{num}</span>
        <span style={{ position: 'absolute', left: 0, right: 0, textAlign: 'center', opacity: qOn }}>{q}</span>
      </div>
      <div style={{ alignSelf: 'stretch', height: Math.max(6, size * 0.06), background: color, borderRadius: 4, opacity: ease(f, denAt, 8), margin: '2px 0' }} />
      <div style={{ opacity: ease(f, denAt, 8), padding: '0 14px' }}>{den}</div>
    </div>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; bad?: boolean; size?: number; end?: number }> = ({ x, y, start, bad, size = 64, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1.1, pop(f, start));
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})` }}>
      <circle cx={27} cy={27} r={27} fill={bad ? RED : OK} />
      {bad ? <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" /> : <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question card and choices ----------
const FR = ['\\dfrac{5}{128}', '\\dfrac{35}{512}', '\\dfrac{7}{64}', '\\dfrac{1}{8}', '\\dfrac{21}{128}'];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 120, y = 150, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: string) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      A fair coin is flipped 9 times. What is the probability of getting {mk(m1, 'exactly 3 heads')}, with {mk(m2, 'no two heads next to each other')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: number; pulses?: number[]; greenAt?: number }> = ({ x, y, size = 56, start = 0, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', alignItems: 'center', ...fadeUp(f, start, 8) }}>
      {FR.map((t, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '14px 24px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? 0.9 + 0.1 * pop(f, greenAt) : 1)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontSize: Math.max(48, size * 0.9) }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={size} color={green ? '#fff' : INK} />
          </div>
        );
      })}
    </div>
  );
};

const ANY3 = ['HTTTHTTTH', 'TTHTHTHTT', 'THHTTTTHT']; // choice E: touching heads allowed
const GOOD3 = ['HTTTHTTTH', 'TTHTHTHTT', 'THTTHTTHT'];
/** Nine coins that show a different arrangement of three heads from `t0` on (every `dt` frames). */
const Hopping: React.FC<{ lists: string[]; y: number; t0: number; dt: number; end?: number }> = ({ lists, y, t0, dt, end = INF }) => {
  const f = useCurrentFrame();
  const k = Math.max(0, Math.min(lists.length - 1, Math.floor((f - t0) / dt)));
  return <CoinRow str={lists[k]} y={y} end={end} />;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const tn = wf(scene, 0, 'nine');
  const th = wf(scene, 0, 'three heads');
  const tq = wf(scene, 0, 'none touching');
  return (
    <>
      <CoinRow str="........." y={600} startAt={(i) => tn + i * 3} />
      {[660, 960, 1260].map((x, i) => <Coin key={x} ch="H" x={x - 55} y={320} size={110} start={th + i * 10} />)}
      {[810, 1110].map((x) => <Lbl key={x} x={x} y={325} start={tq} size={96} color={VIO} weight={900}>?</Lbl>)}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const t9 = wf(scene, 1, 'nine times');
  const pulses = range(5).map((i) => wf(scene, 3, 'choices') + 8 * i);
  return (
    <>
      <QCard w={1680} sz={52} m1={wf(scene, 2, 'exactly three heads')} m2={wf(scene, 2, 'no two heads')} />
      <ChoiceRow x={150} y={420} size={56} start={8} pulses={pulses} />
      <CoinRow str="........." y={660} startAt={(i) => t9 + i * 3} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const tx = wf(scene, 0, 'two results');
  const row1 = 'HTTHTHTTT', row2 = 'HHTTTHTTT';
  const x0 = rx(0);
  return (
    <>
      <QCard w={1680} sz={48} />
      <ChoiceRow x={120} y={326} size={56} start={-5} />
      <Win to={L1}>
        {range(9).map((i) => <Slot key={i} cx={rx(i) + CS / 2} y={525} start={-5} color={MUT} fillAt={INF} />)}
        {range(9).map((i) => <Lbl key={i} x={rx(i) + CS / 2} y={635} start={tx + i * 4} size={52} color={VIO}>×2</Lbl>)}
        <EqSplit x={960} y={715} center size={80} end={L1} parts={[['2^9', wf(scene, 0, 'two to the ninth')], ['= 512', wf(scene, 0, 'five hundred twelve')], ['\\text{lists}', wf(scene, 0, 'twelve lists', 1)]]} />
      </Win>
      <Win from={L1}>
        <CoinRow str={row1} y={520} startAt={() => wf(scene, 1, 'count the lists')} />
        <Tick x={x0 + 9 * ST + 10} y={533} start={wf(scene, 1, 'three heads', 1, 6)} />
        <CoinRow str={row2} y={630} startAt={() => wf(scene, 1, 'where no two')} />
        <Bar x0={x0} y={630} i={0} j={1} start={wf(scene, 1, 'heads touch')} />
        <Tick x={x0 + 9 * ST + 10} y={643} start={wf(scene, 1, 'heads touch')} bad />
      </Win>
    </>
  );
};

// ---------- pause 1 ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={160} w={1240} sz={48} />
    <ChoiceRow x={60} y={450} size={56} start={-5} />
    <CoinRow str="........." y={660} x0={60} step={106} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: gaps ----------
const GY = 520;
const Gaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const a = wf(scene, 0, 'lay'), b = wf(scene, 0, 'down');
  const tAt = (i: number) => a + Math.round((i * Math.max(12, b - a)) / 6);
  const tb = wf(scene, 1, 'between two tails'), te = wf(scene, 1, 'either end');
  const slotAt = (j: number) => (j === 0 || j === 6 ? te + (j ? 6 : 0) : tb + (j - 1) * 5);
  const fIn = wf(scene, 2, 'five gaps'), fEnd = wf(scene, 2, 'two ends'), n7 = wf(scene, 2, 'seven gaps');
  const h1 = wf(scene, 3, 'holds one head'), h2 = wf(scene, 3, 'two heads'), bye = wf(scene, 3, 'touch', 0, 14);
  const cx2 = scx(6, 2);
  const lift = ease(f, bye, 16);
  return (
    <>
      {range(6).map((i) => <Coin key={i} ch="T" x={tcx(6, i) - CS / 2} y={GY} start={tAt(i)} />)}
      <Lbl x={960} y={330} start={wf(scene, 0, 'six tails')} end={L[2]} size={56} color={MUT}>6 tails</Lbl>
      {range(7).map((j) => (
        <Slot key={j} cx={scx(6, j)} y={GY} start={slotAt(j)} fillAt={j === 0 || j === 6 ? fEnd : fIn} fill={j === 0 || j === 6 ? 'rgba(12,194,129,0.18)' : 'rgba(123,97,255,0.16)'} />
      ))}
      <EqSplit x={960} y={280} center size={96} parts={[['5', fIn], ['+ 2', fEnd], ['= 7', n7]]} />
      {range(7).map((j) => <Lbl key={j} x={scx(6, j)} y={GY + CS + 24} start={n7 + j * 4} size={48} color={MUT}>{j + 1}</Lbl>)}
      {/* one head per gap: a second head in the same gap touches the first */}
      <Coin ch="H" x={cx2 - CS / 2} y={GY - (1 - ease(f, h1, 14)) * 220} start={h1} />
      <Coin ch="H" x={cx2 - CS / 2 + 260 * lift} y={GY - 98 - 16 * lift} start={h2} end={bye + 16} />
      <Bar x0={cx2 - CS / 2 - 20} y={GY - 150} i={0} j={0} start={wf(scene, 3, 'same gap')} end={bye} size={CS + 40} />
    </>
  );
};

// ---------- solution 1: count ----------
const SY = 240;
const Count: SceneComponent = ({ scene }) => {
  const L = scene.lines.map((_, i) => at(scene, i));
  const heads = [1, 4, 6];
  const tH = [wf(scene, 0, 'seven choices'), wf(scene, 0, 'then six', 1), wf(scene, 0, 'then five', 1)];
  const ring = [GRN, VIO, AMB];
  const tRing = wf(scene, 1, 'same three gaps');
  const pa = wf(scene, 1, 'picked in'), pb = wf(scene, 1, 'six orders');
  const perms = ['012', '021', '102', '120', '201', '210'];
  const t35a = wf(scene, 3, 'thirty five');
  const t35b = wf(scene, 4, 'thirty five');
  const tFrac = wf(scene, 4, 'five hundred twelve');
  const tB = wf(scene, 4, 'choice b');
  const tB2 = wf(scene, 4, 'choice b', 1);
  const f = useCurrentFrame();
  return (
    <>
      <Win to={L[4]}>
        {range(6).map((i) => <Coin key={i} ch="T" x={tcx(6, i) - CS / 2} y={SY} />)}
        {range(7).map((j) => <Slot key={j} cx={scx(6, j)} y={SY} />)}
        {range(7).map((j) => <Lbl key={j} x={scx(6, j)} y={SY + CS + 24} start={-5} size={48} color={MUT}>{j + 1}</Lbl>)}
        {heads.map((j, k) => <Coin key={j} ch="H" x={scx(6, j) - CS / 2} y={SY - (1 - ease(f, tH[k], 14)) * 160} start={tH[k]} />)}
        {heads.map((j, k) => (
          <div key={j} style={{ position: 'absolute', left: scx(6, j) - 56, top: SY - 12, width: 112, height: CS + 24, boxSizing: 'border-box', borderRadius: 56, border: `8px solid ${ring[k]}`, opacity: ease(f, tRing, 10) * (1 - ease(f, L[3], 10)) }} />
        ))}
      </Win>
      <Win to={L[3]}>
        <EqSplit x={130} y={410} size={80} end={L[3]} parts={[['7', tH[0]], ['\\times 6', tH[1]], ['\\times 5', tH[2]], ['= 210', wf(scene, 0, 'two hundred ten')]]} />
        <EqSplit x={130} y={520} size={80} end={L[3]} parts={[['3', wf(scene, 1, 'three times')], ['\\times 2', wf(scene, 1, 'times two', 1)], ['\\times 1', wf(scene, 1, 'times one', 1)], ['= 6', pb]]} />
        {perms.map((p, k) => (
          <div key={p} style={{ position: 'absolute', left: 900 + (k % 3) * 300, top: 440 + Math.floor(k / 3) * 100, display: 'flex', gap: 12, opacity: ease(f, pa + Math.round((k * (pb - pa)) / 6), 8) }}>
            {[...p].map((d, i) => <div key={i} style={{ width: 56, height: 56, borderRadius: '50%', background: ring[+d] }} />)}
          </div>
        ))}
      </Win>
      <Win from={L[2]} to={t35b + 10}>
        <EqSplit x={960} y={670} center size={110} end={t35b + 10} parts={[['210', wf(scene, 2, 'two hundred ten')], ['\\div 6', wf(scene, 2, 'by six', 1)], [<Rev key="r" t={t35a} q="= ?" a="= 35" size={110} />, wf(scene, 2, 'we get')]]} />
        {range(35).map((k) => (
          <div key={k} style={{ position: 'absolute', left: 1380 + (k % 7) * 64, top: 430 + Math.floor(k / 7) * 64, width: 44, height: 44, borderRadius: '50%', background: GRN, opacity: ease(f, t35a + k, 6) }} />
        ))}
      </Win>
      <Frac x={470} y={190} num="35" den="512" numAt={t35b} denAt={tFrac} size={120} />
      <ChoiceRow x={120} y={620} size={56} start={tB} greenAt={tB2} />
      <Answer2 x={1610} y={400} value="B" start={lineEnd(scene, 4)} />
      <Confetti x={1610} y={400} start={lineEnd(scene, 4)} seed={5} />
      <EqSplit x={860} y={230} size={72} parts={[['35 = 5 \\times 7', wf(scene, 5, 'thirty five')]]} />
      <EqSplit x={860} y={340} size={72} parts={[['512 = 2^9', wf(scene, 5, 'five hundred twelve')]]} />
    </>
  );
};
/** Round answer badge with the chime (no import of ui's Answer: same look). */
const Answer2: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Chime start={start} />
      {s > 0 && <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>}
    </>
  );
};

// ---------- solution 2: the middle head ----------
type Mk = { i: number; k: 'head' | 'mid' | 'cand' | 'bad'; at: number; until?: number };
const FX = (i: number) => 120 + i * 112;
const Flips: React.FC<{ y: number; start: number; marks: Mk[] }> = ({ y, start, marks }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(9).map((i) => {
        const m = marks.filter((k) => k.i === i && f >= k.at && (k.until === undefined || f < k.until)).sort((a, b) => a.at - b.at).pop();
        const o = ease(f, start + i * 4, 8);
        const head = m && (m.k === 'head' || m.k === 'mid');
        return (
          <div key={i} style={{ position: 'absolute', left: FX(i), top: y, width: 96, height: 96, boxSizing: 'border-box', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: o,
            background: head ? GRN : m?.k === 'bad' ? 'rgba(239,67,67,0.14)' : '#fff', color: head ? '#fff' : m?.k === 'bad' ? RED : INK,
            border: `${m?.k === 'mid' ? 10 : 6}px ${m?.k === 'cand' ? 'dashed' : 'solid'} ${m?.k === 'mid' ? VIO : m?.k === 'cand' ? GRN : m?.k === 'bad' ? RED : head ? '#09a56c' : C.line}`,
            transform: m ? `scale(${1 + 0.06 * Math.sin(Math.PI * Math.min(1, (f - m.at) / 14))})` : undefined }}>
            {i + 1}
          </div>
        );
      })}
    </>
  );
};
type TC = [string, number];
type TRow = { cells: [TC?, TC?, TC?, TC?]; tone?: 'bad' };
const COLX = [130, 320, 510, 700];
const TY = 360, RH = 62;
const Table: React.FC<{ rows: TRow[]; head: number; hi?: number }> = ({ rows, head, hi = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {['middle', 'before', 'after', 'lists'].map((h, c) => (
        <div key={h} style={{ position: 'absolute', left: COLX[c] - 10, top: TY - 70, width: 190, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MUT, opacity: ease(f, head + c * 4, 10) }}>{h}</div>
      ))}
      {rows.map((r, k) => {
        const first = Math.min(...r.cells.filter((c): c is TC => !!c).map((c) => c[1]));
        const o = ease(f, first, 8);
        const h = ease(f, hi, 10);
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: 110, top: TY + k * RH, width: 790, height: RH - 4, borderRadius: 14, background: r.tone === 'bad' ? 'rgba(239,67,67,0.08)' : C.card, opacity: o, boxShadow: '0 2px 8px rgba(30,40,80,0.06)' }} />
            {r.cells.map((c, ci) => c && (
              <div key={ci} style={{ position: 'absolute', left: COLX[ci] - 10, top: TY + k * RH, width: 190, height: RH - 4, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap',
                color: r.tone === 'bad' ? (ci === 0 ? MUT : RED) : ci === 3 && h > 0.5 ? OK : INK, opacity: ease(f, c[1], 8), transform: `translateY(${(1 - ease(f, c[1], 10)) * 10}px)` }}>{c[0]}</div>
            ))}
          </div>
        );
      })}
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const mid3 = wf(scene, 1, 'flip three', 1), first1 = wf(scene, 1, 'flip one', 1), c5 = wf(scene, 1, 'flips five to nine', 1);
  const mid4 = wf(scene, 3, 'flip four', 1), bef = wf(scene, 3, 'two choices'), aft = wf(scene, 3, 'four choices');
  const r5 = sq(scene, 4, 'five three times three nine'), r6 = sq(scene, 4, 'six four times two eight'), r7 = sq(scene, 4, 'seven five times one five');
  const b2 = wf(scene, 5, 'flip two', 1), b8 = wf(scene, 5, 'flip eight', 1);
  const s6 = sq(scene, 6, 'five eight nine eight five thirty five');
  const marks: Mk[] = [
    { i: 2, k: 'mid', at: mid3, until: L[3] },
    { i: 0, k: 'head', at: first1, until: L[3] },
    ...range(5).map((k): Mk => ({ i: 4 + k, k: 'cand', at: c5 + k * 5, until: L[3] })),
    { i: 3, k: 'mid', at: mid4, until: r5[0] },
    ...[0, 1].map((k): Mk => ({ i: k, k: 'cand', at: bef + k * 6, until: L[4] })),
    ...range(4).map((k): Mk => ({ i: 5 + k, k: 'cand', at: aft + k * 5, until: L[4] })),
    // middle head on flip m: dashed rings on flips 1..m-2, then on m+2..9
    ...([[5, r5, r6[0]], [6, r6, r7[0]], [7, r7, L[5]]] as [number, number[], number][]).flatMap(([m, r, until]) => [
      ...range(m - 2).map((k): Mk => ({ i: k, k: 'cand', at: r[1] + k * 3, until })),
      ...range(8 - m).map((k): Mk => ({ i: m + 1 + k, k: 'cand', at: r[3] + k * 3, until })),
    ]),
    { i: 4, k: 'mid', at: r5[0], until: r6[0] },
    { i: 5, k: 'mid', at: r6[0], until: r7[0] },
    { i: 6, k: 'mid', at: r7[0], until: L[5] },
    { i: 1, k: 'bad', at: b2 },
    { i: 7, k: 'bad', at: b8 },
  ];
  const rows: TRow[] = [
    { tone: 'bad', cells: [['2', b2], ['0', b2 + 14], ['–', b2 + 14], ['0', b2 + 14]] },
    { cells: [['3', mid3], ['1', wf(scene, 2, 'one choice')], ['5', wf(scene, 2, 'five choices')], ['5', wf(scene, 2, 'five lists')]] },
    { cells: [['4', mid4], ['2', bef], ['4', aft], ['8', wf(scene, 3, 'eight lists')]] },
    { cells: [['5', r5[0]], ['3', r5[1]], ['3', r5[3]], ['9', r5[4]]] },
    { cells: [['6', r6[0]], ['4', r6[1]], ['2', r6[3]], ['8', r6[4]]] },
    { cells: [['7', r7[0]], ['5', r7[1]], ['1', r7[3]], ['5', r7[4]]] },
    { tone: 'bad', cells: [['8', b8], ['–', b8 + 14], ['0', b8 + 14], ['0', b8 + 14]] },
  ];
  return (
    <>
      <Flips y={150} start={at(scene, 0, 0.3)} marks={marks} />
      <Table rows={rows} head={at(scene, 0, 0.45)} hi={s6[0]} />
      <EqSplit x={1000} y={330} size={96} end={L[3]} parts={[['1', wf(scene, 2, 'one choice')], ['\\times 5', wf(scene, 2, 'times five', 1)], ['= 5', wf(scene, 2, 'five lists')]]} />
      <EqSplit x={1000} y={330} size={96} end={L[4]} parts={[['2', bef], ['\\times 4', aft], ['= 8', wf(scene, 3, 'eight lists')]]} />
      <EqSplit x={1000} y={330} size={72} parts={[['5', s6[0]], ['+ 8', s6[1]], ['+ 9', s6[2]], ['+ 8', s6[3]], ['+ 5', s6[4]], ['= 35', s6[5]]]} />
      <Tick x={1760} y={345} start={wf(scene, 6, 'matches')} />
      <Win from={L[7]}>
        <div style={{ position: 'absolute', left: 1000, top: 500, width: 840, boxSizing: 'border-box', background: C.card, border: `6px solid ${VIO}`, borderRadius: 28, padding: '18px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <div style={{ fontSize: 50, fontWeight: 800, opacity: ease(f, wf(scene, 7, 'exactly three heads'), 10) }}>Exactly 3 heads: middle head</div>
          <div style={{ fontSize: 50, fontWeight: 800, marginTop: 14, color: GRN, opacity: ease(f, wf(scene, 7, 'for more heads'), 10) }}>More heads: the gaps</div>
        </div>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TCH = 380;
const TrapChip: React.FC<{ letter: string; tex: string; start: number; end?: number; strikeAt?: number }> = ({ letter, tex, start, end = INF, strikeAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 8, 8));
  const p = ease(f, strikeAt, 12);
  return (
    <div style={{ position: 'absolute', left: 120, top: 150, display: 'flex', alignItems: 'center', gap: 16, background: RED, color: '#fff', borderRadius: 24, padding: '18px 30px', fontWeight: 900, whiteSpace: 'nowrap', opacity: o }}>
      <span style={{ fontSize: 56, opacity: 0.85 }}>{letter}</span>
      <Tex tex={tex} size={64} color="#fff" />
      {p > 0.01 && <div style={{ position: 'absolute', left: -10, top: '50%', width: `calc(${p * 100}% + 20px)`, height: 9, borderRadius: 5, background: INK, transform: 'rotate(-1.5deg)', transformOrigin: 'left center' }} />}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const x0 = rx(0);
  const t7 = wf(scene, 2, 'not seven');
  const tC = wf(scene, 3, 'seven over'), tOk = wf(scene, 4, 'five gaps'); // A's picture stays until C's fraction is said, C's until the right count
  return (
    <>
      <TrapChip letter="E" tex="\dfrac{21}{128}" start={L[0]} end={L[2]} strikeAt={wf(scene, 1, 'two heads')} />
      <TrapChip letter="A" tex="\dfrac{5}{128}" start={L[2]} end={tC} strikeAt={wf(scene, 2, 'not seven')} />
      <TrapChip letter="C" tex="\dfrac{7}{64}" start={tC} end={tOk} strikeAt={wf(scene, 3, 'eight gaps')} />
      <TrapChip letter="D" tex="\dfrac{1}{8}" start={L[5]} strikeAt={wf(scene, 6, 'but here')} />
      {/* E: any three of nine flips */}
      <Win from={L[0] - 5} to={L[1]}>
        <Hopping lists={ANY3} y={TCH} t0={at(scene, 0, 0.4)} dt={Math.round(scene.lines[0].frames * 0.22)} />
      </Win>
      <Win from={L[1]} to={L[2]}>
        <CoinRow str="HHTTTHTTT" y={TCH} />
        <Bar x0={x0} y={TCH} i={0} j={1} start={wf(scene, 1, 'touch')} />
        <EqSplit x={960} y={540} center size={90} parts={[['\\dfrac{84}{512}', wf(scene, 1, 'eighty four')], ['= \\dfrac{21}{128}', wf(scene, 1, 'but in many')]]} />
      </Win>
      {/* A and C: wrong gap counts; the right row is six tails and seven gaps */}
      <Win from={L[2]} to={L[5]}>
        {range(6).map((i) => <Coin key={i} ch="T" x={tcx(6, i) - CS / 2} y={TCH} />)}
        {range(7).map((j) => (
          <Slot key={j} cx={scx(6, j)} y={TCH} color={j === 6 && f < t7 ? RED : VIO} fillAt={j === 0 || j === 6 ? wf(scene, 4, 'two ends') : wf(scene, 4, 'five gaps')} fill={j === 0 || j === 6 ? 'rgba(12,194,129,0.18)' : 'rgba(123,97,255,0.16)'} />
        ))}
        <Win from={L[2]} to={tOk}>
          {range(7).map((j) => (j < 6 ? <Lbl key={j} x={scx(6, j)} y={TCH + CS + 24} start={wf(scene, 2, 'six gaps') + j * 4} size={48} color={MUT}>{j + 1}</Lbl> : <Lbl key={j} x={scx(6, j)} y={TCH + CS + 24} start={t7} size={48} color={OK}>7</Lbl>))}
        </Win>
        <Win from={L[2]} to={tC}>
          <Chip x={140} y={600} start={wf(scene, 2, 'six gaps')} color={RED} soft size={52}>6 gaps</Chip>
          <StrikeLine x={130} y={632} w={250} start={t7} />
          <Chip x={470} y={600} start={t7} color={OK} soft size={52}>7 gaps</Chip>
        </Win>
        <Win from={wf(scene, 2, 'twenty lists')} to={tC}>
          <EqSplit x={900} y={575} size={80} parts={[['\\dfrac{20}{512} = \\dfrac{5}{128}', -5]]} />
        </Win>
        <Win from={tC} to={tOk}>
          <Chip x={140} y={600} start={wf(scene, 3, 'eight gaps')} color={RED} soft size={52}>8 gaps</Chip>
          <StrikeLine x={130} y={632} w={250} start={wf(scene, 3, 'fifty six')} />
          <Slot cx={scx(6, 6) + 200} y={TCH} start={wf(scene, 3, 'eight gaps')} color={RED} />
          <Lbl x={scx(6, 6) + 200} y={TCH + CS + 24} start={wf(scene, 3, 'eight gaps')} size={48} color={RED}>8</Lbl>
        </Win>
        <Win from={wf(scene, 3, 'fifty six')} to={tOk}>
          <EqSplit x={900} y={575} size={80} parts={[['\\dfrac{56}{512} = \\dfrac{7}{64}', -5]]} />
        </Win>
        <Win from={L[4]} to={L[5]}>
          <EqSplit x={130} y={600} size={96} parts={[['5', wf(scene, 4, 'five gaps')], ['+ 2', wf(scene, 4, 'plus two')], ['= 7', wf(scene, 4, 'two ends')]]} />
        </Win>
      </Win>
      {/* D: three flips, all heads */}
      <Win from={L[5]} to={L[6]}>
        <CoinRow str="HHH" y={TCH} startAt={(i) => wf(scene, 5, "what you'd get") + i * 6} />
        <EqSplit x={960} y={540} center size={90} parts={[['\\dfrac{1}{2} \\times \\dfrac{1}{2} \\times \\dfrac{1}{2}', wf(scene, 5, 'looked at')], ['= \\dfrac{1}{8}', wf(scene, 5, 'three flips', 1)]]} />
      </Win>
      <Win from={L[6]}>
        <Hopping lists={GOOD3} y={TCH} t0={at(scene, 6, 0.35)} dt={Math.round(scene.lines[6].frames * 0.2)} />
        <Lbl x={700} y={560} start={wf(scene, 6, 'nine flips')} size={56} color={INK}>9 flips</Lbl>
        <Lbl x={1220} y={560} start={wf(scene, 6, 'three heads')} size={56} color={GRN}>3 heads</Lbl>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VQ = 'What is the probability of exactly 4 heads in 8 flips, with no two heads next to each other?';
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const tc = wf(scene, 0, 'coin');
  const th = wf(scene, 1, 'four heads');
  return (
    <>
      <Win to={L1}>
        <div style={{ position: 'absolute', left: 560, top: 170, width: 800, textAlign: 'center', fontSize: 76, fontWeight: 900, color: GRN, ...fadeUp(f, at(scene, 0, 0.05)) }}>Your turn!</div>
      </Win>
      <CoinRow str="........" y={560} startAt={(i) => tc + i * 4} />
      <Win from={L1}>
        <div style={{ position: 'absolute', left: 160, top: 150, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', fontSize: 54, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{VQ}</div>
        {range(4).map((i) => <Coin key={i} ch="H" x={660 + i * 150} y={370} start={th + i * 8} />)}
        <Lbl x={1350} y={375} start={th + 30} size={96} color={VIO} weight={900}>?</Lbl>
      </Win>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 160, top: 150, width: 1150, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', fontSize: 50, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{VQ}</div>
    {range(4).map((i) => <Coin key={i} ch="H" x={170 + i * 150} y={400} />)}
    <Lbl x={850} y={405} start={-5} size={96} color={VIO} weight={900} center={false}>?</Lbl>
    <CoinRow str="........" y={590} x0={160} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
/** The five good lists: four tails, one gap left empty. */
const goodList = (e: number) => range(5).map((s) => (s === e ? '' : 'H') + (s < 4 ? 'T' : '')).join('');
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const VY = 470;
  const tt = wf(scene, 1, 'four tails'), tg = wf(scene, 1, 'five gaps');
  const tIn = wf(scene, 1, 'three between'), tEnd = wf(scene, 1, 'two ends');
  const hf = wf(scene, 2, 'four heads fill');
  const h0 = wf(scene, 2, 'stays empty');
  const dl = Math.max(7, Math.floor((L[3] - 8 - h0) / 5));
  const empty = f < h0 ? 4 : Math.min(4, Math.floor((f - h0) / dl));
  const tF = wf(scene, 4, 'five over');
  const tfr = wf(scene, 3, 'probability');
  return (
    <>
      <EqSplit x={130} y={150} size={96} parts={[['2^8', wf(scene, 0, 'two to the eighth')], ['= 256', wf(scene, 0, 'two hundred fifty six')]]} />
      <Win to={L[1]}>
        <CoinRow str="........" y={520} />
      </Win>
      <Win from={L[1]} to={L[3]}>
        {range(4).map((i) => <Coin key={i} ch="T" x={tcx(4, i) - CS / 2} y={VY} start={tt + i * 6} />)}
        {range(5).map((j) => (
          <Slot key={j} cx={scx(4, j)} y={VY} start={tg + j * 4} fillAt={j === 0 || j === 4 ? tEnd : tIn} fill={j === 0 || j === 4 ? 'rgba(12,194,129,0.18)' : 'rgba(123,97,255,0.16)'} />
        ))}
        <EqSplit x={960} y={250} center size={100} parts={[['3', tIn], ['+ 2', tEnd], ['= 5', wf(scene, 1, 'two ends', 1, 14)]]} />
        {range(5).map((s) => (s === empty ? null : <Coin key={s} ch="H" x={scx(4, s) - CS / 2} y={VY - (1 - ease(f, hf + s * 5, 12)) * 150} start={hf + s * 5} />))}
        <Lbl x={scx(4, empty)} y={VY - 85} start={wf(scene, 2, 'one gap')} size={48} color={RED} center>empty</Lbl>
      </Win>
      <Win from={L[3]}>
        {range(5).map((e) => (
          <CoinRow key={e} str={goodList(e)} y={310 + e * 100} x0={150} size={86} step={96} startAt={() => wf(scene, 3, 'one good list') + e * 8} />
        ))}
      </Win>
      <Frac x={1380} y={410} num="5" den="256" numAt={tF} denAt={tfr} q="?" size={130} color={f >= tF ? OK : INK} />
      <Confetti x={1380} y={470} start={lineEnd(scene, 4)} seed={7} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'lay'), d = wf(scene, 0, 'drop each head');
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 170, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: 54, fontWeight: 800, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 0, 0.1)) }}>
        Tails first, then each head into its own gap
      </div>
      {range(6).map((i) => <Coin key={i} ch="T" x={tcx(6, i) - CS / 2} y={470} start={a + i * 4} />)}
      {range(7).map((j) => <Slot key={j} cx={scx(6, j)} y={470} start={a + 12} />)}
      {[1, 3, 5].map((j, k) => <Coin key={j} ch="H" x={scx(6, j) - CS / 2} y={470 - (1 - ease(f, d + k * 12, 14)) * 160} start={d + k * 12} />)}
      <SignOff start={at(scene, 1, 0.1)} text="Grab a coin and flip it nine times!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-gaps': Gaps,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three heads with "?" between them over ONE row of nine face-down coins (a grid would make heads above one another look like neighbours).
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Can They', 'Keep', <span key="k" style={{ color: RED }}>Apart?</span>]}>
    <svg viewBox="0 0 660 640" style={{ width: '100%', height: '100%' }}>
      {[85, 330, 575].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={220} r={78} fill={GRN} stroke="#09a56c" strokeWidth={10} />
          <text x={cx} y={252} textAnchor="middle" fontSize={92} fontWeight={900} fill="#fff">H</text>
        </g>
      ))}
      {[207.5, 452.5].map((x) => <text key={x} x={x} y={262} textAnchor="middle" fontSize={120} fontWeight={900} fill={VIO}>?</text>)}
      {range(9).map((i) => <circle key={i} cx={38 + i * 73} cy={440} r={29} fill="#f1f3f8" stroke="#b8bfd0" strokeWidth={8} />)}
    </svg>
  </ThumbFrame>
);

export type { Scene };
