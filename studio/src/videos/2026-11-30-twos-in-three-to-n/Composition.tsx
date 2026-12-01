import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-twos-in-three-to-n';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const MET = '#aab1c0';

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = true,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Pillx: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; pulse?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = true, soft = false, pulse = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pu = 1 + 0.14 * Math.sin(Math.PI * interpolate(f, [pulse, pulse + 22], [0, 1], clamp));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start) * pu})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** A factor of 2: a green "2" chip, or an empty dashed slot. */
const TwoDot: React.FC<{ d: number; filled: boolean; color?: string; s?: number }> = ({ d, filled, color = GRN, s = 1 }) => (
  <div style={{ width: d, height: d, borderRadius: '50%', boxSizing: 'border-box', background: filled ? color : 'transparent', border: filled ? 'none' : `4px dashed ${MET}`, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d * 0.62, fontWeight: 900, transform: `scale(${s})`, boxShadow: filled ? '0 4px 10px rgba(30,40,80,0.18)' : 'none', flexShrink: 0 }}>{filled ? '2' : ''}</div>
);

/** n green chips, popping in one after another (x = left edge, or the centre). */
const Twos: React.FC<{ x: number; y: number; n: number; start: number; end?: number; step?: number; d?: number; gap?: number; color?: string; center?: boolean }> = ({
  x, y, n, start, end = INF, step = 7, d = 56, gap = 10, color = GRN, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const w = n * d + (n - 1) * gap;
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, display: 'flex', gap, opacity: 1 - ease(f, end - 7, 7) }}>
      {Array.from({ length: n }, (_, i) => <TwoDot key={i} d={d} filled color={color} s={pop(f, start + i * step)} />)}
    </div>
  );
};

/** `total` slots; the first `filled` turn into chips from `fillAt`. */
const Slots: React.FC<{ x: number; y: number; total: number; filled: number; fillAt: number; start?: number; end?: number; step?: number; d?: number; gap?: number; color?: string }> = ({
  x, y, total, filled, fillAt, start = -50, end = INF, step = 8, d = 64, gap = 20, color = GRN,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: total }, (_, i) => {
        const on = i < filled && f >= fillAt + i * step;
        return <TwoDot key={i} d={d} filled={on} color={color} s={on ? pop(f, fillAt + i * step) : 1} />;
      })}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; bg?: string; r?: number; bw?: number }> = ({ x, y, w, h, start, end = INF, color = VIO, bg = 'transparent', r = 22, bw = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `${bw}px solid ${color}`, background: bg, borderRadius: r, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A boxed factor ("link") of the chain, centred on cx. */
const Link: React.FC<{ cx: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ cx, y, tex, start, end = INF, size = 64, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: `translateX(-50%) scale(${0.7 + 0.3 * pop(f, start)})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), border: `6px solid ${color}`, background: '#fff', borderRadius: 22, padding: '4px 24px', whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 9, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** Curved arrow between two y positions, bulging left or right, with a label. */
const Arc: React.FC<{ x0: number; y1: number; y2: number; dir: 1 | -1; label: string; color: string; start: number }> = ({ x0, y1, y2, dir, label, color, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 14);
  const bx = x0 + dir * 70;
  const ym = (y1 + y2) / 2;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: p, pointerEvents: 'none' }} viewBox="0 0 1920 1080">
        <path d={`M ${x0} ${y1} C ${bx} ${y1}, ${bx} ${y2}, ${x0} ${y2 - 10}`} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" />
        <path d={`M ${x0 + dir * 4} ${y2 - 34} L ${x0} ${y2 - 8} L ${x0 + dir * 30} ${y2 - 20}`} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ position: 'absolute', left: bx - 12 * dir, top: ym - 30, transform: `translateX(-50%) scale(${pop(f, start + 4)})`, background: C.bg, border: `4px solid ${color}`, color, borderRadius: 999, padding: '0 16px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>{label}</div>
    </>
  );
};

/** A bracket under a stretch of the chain with a label. */
const Under: React.FC<{ x1: number; x2: number; y: number; label: string; color: string; start: number; end?: number; size?: number }> = ({ x1, x2, y, label, color, start, end = INF, size = 46 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const mid = (x1 + x2) / 2;
  return (
    <div style={{ opacity: p * (1 - ease(f, end - 7, 7)) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none' }} viewBox="0 0 1920 1080">
        <path d={`M ${x1} ${y - 20} L ${x1} ${y} L ${mid - 14} ${y} L ${mid} ${y + 16} L ${mid + 14} ${y} L ${x2} ${y} L ${x2} ${y - 20}`} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ position: 'absolute', left: mid, top: y + 22, transform: 'translateX(-50%)', fontSize: size, fontWeight: 800, color, whiteSpace: 'nowrap' }}>{label}</div>
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; m1?: number }> = ({ x = 60, y = 150, w, sz, start = -50, m1 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, start, 8) }}>
      What is the {mk(m1, 'smallest')} positive whole number n so that <Tex tex="3^n-1" size={sz + 6} /> is divisible by <Tex tex="2^{20}" size={sz + 6} />?
    </div>
  );
};
const CH = [T`2^{16}`, T`2^{17}`, T`2^{18}`, T`2^{19}`, T`2^{20}`];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; starts?: number[]; start?: number; greenAt?: number; end?: number }> = ({ x, y, size = 52, starts, start = -50, greenAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7) }}>
      {CH.map((c, i) => {
        const s = starts ? starts[i] : start;
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ ...fadeUp(f, s, 10), background: green ? OK : C.card, color: green ? '#fff' : C.ink, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={green ? '#fff' : C.ink} />
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 0, 0.5);
  const f = useCurrentFrame();
  return (
    <>
      <Eq x={960} y={50} start={-50} size={120} tex={T`3^n-1`} />
      <Eq x={960} y={210} start={-50} size={84} tex={T`\text{divisible by }2^{20}\,?`} />
      <Slots x={120} y={430} total={20} filled={0} fillAt={INF} />
      <Label x={960} y={535} start={-50} size={64} color={GRN} weight={900}>need 20 twos</Label>
      <Pillx x={620} y={650} start={L1} color={VIO} size={64} pulse={L1 + 60}>n ≈ 20</Pillx>
      <Pillx x={1180} y={650} start={L1 + 20} color={AMB} size={64} pulse={L1 + 100}>way bigger?</Pillx>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <QCard w={1800} sz={56} y={170} start={L1} />
      <ChoiceRow x={330} y={520} size={60} starts={[0, 1, 2, 3, 4].map((i) => at(scene, 3, 0.15 + 0.14 * i))} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <QCard w={1800} sz={48} y={130} m1={L1 + 40} />
      <ChoiceRow x={330} y={345} size={48} />
      <Eq x={960} y={500} start={at(scene, 0, 0.05)} size={72} tex={T`2^{20}=\underbrace{2\times2\times2\times\cdots\times2}_{20\text{ twos}}`} />
      <Pillx x={620} y={725} start={at(scene, 1, 0.25)} color={GRN} soft size={52}>at least 20 factors of 2</Pillx>
      <Pillx x={1330} y={725} start={at(scene, 1, 0.55)} color={VIO} soft size={52}>smallest n</Pillx>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={50} y={150} />
    <ChoiceRow x={60} y={430} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: the twos table ----------
const RY: Record<number, number> = { 1: 250, 2: 360, 3: 470, 4: 580, 8: 690 };
const ROWS: Record<number, { val: string; fac: string; k: number }> = {
  1: { val: '2', fac: '2', k: 1 },
  2: { val: '8', fac: T`2\times2\times2`, k: 3 },
  3: { val: '26', fac: T`2\times13`, k: 1 },
  4: { val: '80', fac: T`16\times5`, k: 4 },
  8: { val: '6560', fac: T`32\times205`, k: 5 },
};
const TX = { n: 190, val: 340, fac: 600, chips: 960 };

const Head: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const st: React.CSSProperties = { position: 'absolute', top: 160, fontSize: 48, fontWeight: 900, color: C.muted, ...fadeUp(f, start, 10) };
  return (
    <>
      <div style={{ ...st, left: TX.n - 10 }}>n</div>
      <div style={{ ...st, left: TX.val - 40, display: 'flex' }}><Tex tex="3^n-1" size={52} color={C.muted} /></div>
      <div style={{ ...st, left: TX.fac - 10 }}>factored</div>
      <div style={{ ...st, left: TX.chips, display: 'flex', alignItems: 'center', gap: 12 }}>twos <TwoDot d={44} filled /></div>
    </>
  );
};

const TRow: React.FC<{ n: number; a: number; b: number; c: number; grey?: number; hi?: number; end?: number }> = ({ n, a, b, c, grey = INF, hi = INF, end = INF }) => {
  const f = useCurrentFrame();
  const r = ROWS[n];
  const y = RY[n];
  if (f < a || f >= end) return null;
  const g = ease(f, grey, 12);
  const col = g > 0.5 ? MET : C.ink;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: (1 - ease(f, end - 7, 7)) * (1 - 0.55 * g) }}>
      <div style={{ position: 'absolute', left: 140, top: y, width: 1160, height: 96, borderRadius: 24, background: '#fff', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: ease(f, a, 8) }} />
      <Box x={140} y={y} w={1160} h={96} start={hi} color={VIO} />
      <div style={{ position: 'absolute', left: TX.n, top: y + 12, fontSize: 56, fontWeight: 900, color: col, ...fadeUp(f, a, 10) }}>{n}</div>
      <div style={{ position: 'absolute', left: TX.val, top: y + 14, ...fadeUp(f, a, 10) }}><Tex tex={r.val} size={56} color={col} /></div>
      {f >= b && <div style={{ position: 'absolute', left: TX.fac, top: y + 14, ...fadeUp(f, b, 10) }}><Tex tex={r.fac} size={56} color={col} /></div>}
      <Twos x={TX.chips} y={y + 20} n={r.k} start={c} d={56} gap={10} color={g > 0.5 ? MET : GRN} />
    </div>
  );
};

const Table1: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const oddAt = L(5, 0.05);
  const end = INF;
  return (
    <>
      <Head start={L(0, 0.3)} />
      <TRow n={1} a={L(1, 0.05)} b={L(1, 0.55)} c={L(1, 0.7)} grey={oddAt} end={end} />
      <TRow n={2} a={L(2, 0.05)} b={L(2, 0.3)} c={L(2, 0.6)} end={end} />
      <TRow n={3} a={L(3, 0.05)} b={L(3, 0.4)} c={L(3, 0.7)} grey={oddAt} end={end} />
      <TRow n={4} a={L(4, 0.05)} b={L(4, 0.4)} c={L(4, 0.65)} end={end} />
      <Pillx x={1590} y={290} start={oddAt + 10} color={MET} soft size={44}>odd → one 2</Pillx>
      <Pillx x={1590} y={500} start={oddAt + 10} color={MET} soft size={44}>odd → one 2</Pillx>
      <Pillx x={1590} y={700} start={L(5, 0.55)} color={GRN} size={58}>n must be even</Pillx>
    </>
  );
};

const Double: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const gone = INF;
  const hi = L(2, 0.35);
  const mid = (n: number) => RY[n] + 48;
  return (
    <>
      <Win to={gone}>
        <Head start={-50} />
        <TRow n={1} a={-50} b={-50} c={-50} grey={-50} />
        <TRow n={2} a={-50} b={-50} c={-50} hi={hi} />
        <TRow n={3} a={-50} b={-50} c={-50} grey={-50} />
        <TRow n={4} a={-50} b={-50} c={-50} hi={hi + 6} />
        <TRow n={8} a={L(0, 0.55)} b={L(1, 0.05)} c={L(1, 0.5)} hi={hi + 12} />
        <Arc x0={130} y1={mid(2)} y2={mid(4)} dir={-1} label="×2" color={VIO} start={L(2, 0.4)} />
        <Arc x0={130} y1={mid(4)} y2={mid(8)} dir={-1} label="×2" color={VIO} start={L(2, 0.55)} />
        <Arc x0={1310} y1={mid(2)} y2={mid(4)} dir={1} label="+1" color={GRN} start={L(2, 0.7)} />
        <Arc x0={1310} y1={mid(4)} y2={mid(8)} dir={1} label="+1" color={GRN} start={L(2, 0.82)} />
        <Pillx x={1650} y={330} start={L(3, 0.15)} color={GRN} size={44}>+1 two per doubling</Pillx>
      </Win>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const Odd: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const gone = L(3);
  return (
    <>
      <Win to={gone}>
        <Head start={-50} />
        {/* row n = 2 */}
        <TRow n={2} a={-50} b={-50} c={-50} />
        <MiniRow6 start={L(0, 0.55)} val={L(1, 0.05)} fac={L(1, 0.5)} chips={L(2, 0.05)} grey={L(2, 0.55)} />
        <Eq x={1030} y={450} start={L(2, 0.3)} size={80} color={GRN} tex={T`=`} />
        <Pillx x={1500} y={690} start={L(2, 0.6)} color={MET} soft size={46}>the odd 3 adds nothing</Pillx>
      </Win>
      <Win from={gone} to={INF}>
        <Card x={230} y={160} w={1460} h={190} start={gone + 6} color={GRN} />
        <Eq x={960} y={200} start={gone + 12} size={76} tex={T`n=2^k\;\Rightarrow\;k+2\text{ twos}\quad(k\ge1)`} />
        <Win from={L(4)} to={L(5)}>
          <Eq x={960} y={400} start={L(4, 0.1)} size={76} tex={T`n=20=4\times5\;\Rightarrow\;\text{only 4 twos}`} />
          <Slots x={120} y={540} total={20} filled={4} fillAt={L(4, 0.4)} start={L(4, 0.05)} />
          <Pillx x={960} y={700} start={L(4, 0.75)} color={RED} size={64} pulse={L(4, 0.77)}>not even close</Pillx>
        </Win>
        <Eq x={960} y={450} start={L(5, 0.15)} size={92} tex={T`k+2=20\;\Rightarrow\;k=18`} />
        <Pillx x={960} y={680} start={L(5, 0.5)} color={GRN} size={56}>n needs eighteen 2s of its own</Pillx>
      </Win>
    </>
  );
};

/** The n = 6 row, drawn under the n = 2 row. */
const MiniRow6: React.FC<{ start: number; val: number; fac: number; chips: number; grey: number }> = ({ start, val, fac, chips, grey }) => {
  const f = useCurrentFrame();
  const y = 560;
  if (f < start) return null;
  const g = ease(f, grey, 12);
  return (
    <>
      <div style={{ position: 'absolute', left: 140, top: y, width: 1160, height: 96, borderRadius: 24, background: '#fff', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: ease(f, start, 8) }} />
      <div style={{ position: 'absolute', left: TX.n, top: y + 14, ...fadeUp(f, start, 10) }}><Tex tex={T`6=2\times\textcolor{${g > 0.5 ? '#aab1c0' : '#333333'}}{3}`} size={52} /></div>
      {f >= val && <div style={{ position: 'absolute', left: 500, top: y + 14, ...fadeUp(f, val, 10) }}><Tex tex="728" size={56} /></div>}
      {f >= fac && <div style={{ position: 'absolute', left: 700, top: y + 14, ...fadeUp(f, fac, 10) }}><Tex tex={T`8\times\textcolor{${g > 0.5 ? '#aab1c0' : '#333333'}}{91}`} size={56} /></div>}
      <Twos x={TX.chips} y={y + 20} n={3} start={chips} d={56} gap={10} />
    </>
  );
};

// ---------- reveal ----------
const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = at(scene, 0, 0.42);
  const chime = at(scene, 0, 0.9);
  const p = pop(f, a);
  return (
    <>
      <QCard w={1800} sz={48} y={140} start={-50} />
      <ChoiceRow x={330} y={350} size={52} greenAt={a} />
      {f >= a && (
        <div style={{ position: 'absolute', left: 960, top: 590, transform: `translate(-50%, -50%) scale(${p})`, background: OK, color: '#fff', borderRadius: 60, padding: '10px 70px', fontSize: 120, fontWeight: 900, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)', display: 'flex', alignItems: 'center', gap: 26, whiteSpace: 'nowrap' }}>
          C: <Tex tex="2^{18}" size={130} color="#fff" />
        </div>
      )}
      <Confetti x={960} y={560} start={a} seed={7} />
      <Chime start={chime} />
    </>
  );
};

// ---------- solution 2: the chain ----------
const Split: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const gone = L(3);
  const f = useCurrentFrame();
  const g = (s: string) => T`\textcolor{#0cc281}{${s}}`;
  const v = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
  return (
    <>
      <Win to={L(1)}>
        <Label x={960} y={260} start={L(0, 0.1)} size={84} weight={900} color={C.muted}>a pattern is a guess</Label>
        <Label x={960} y={420} start={L(0, 0.5)} size={104} weight={900} color={VIO}>but WHY does it work?</Label>
      </Win>
      <Win from={L(1)} to={gone}>
        <Eq x={960} y={200} start={L(1, 0.2)} size={96} tex={T`a^2-1=(a-1)(a+1)`} />
        <Eq x={960} y={450} start={L(2, 0.2)} size={90} tex={T`3^{2n}-1=${g(T`(3^n-1)`)}${v(T`(3^n+1)`)}`} />
      </Win>
      <Win from={gone}>
        <Eq x={960} y={170} start={gone + 6} size={80} tex={T`3^8-1=(3^4-1)(3^4+1)`} />
        <Eq x={960} y={330} start={L(3, 0.35)} size={80} tex={T`=(3^2-1)(3^2+1)(3^4+1)`} />
        <Label x={250} y={550} start={L(3, 0.68)} size={72} weight={900} center={false}>=</Label>
        <Link cx={510} y={540} tex={T`(3-1)`} start={L(3, 0.7)} size={60} />
        <Link cx={820} y={540} tex={T`(3+1)`} start={L(3, 0.75)} size={60} />
        <Link cx={1160} y={540} tex={T`(3^2+1)`} start={L(3, 0.8)} size={60} />
        <Link cx={1520} y={540} tex={T`(3^4+1)`} start={L(3, 0.85)} size={60} />
      </Win>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const LX = [300, 720, 1140, 1560];
const Links: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Link cx={LX[0]} y={150} tex={T`(3-1)`} start={-50} size={66} />
      <Link cx={LX[1]} y={150} tex={T`(3+1)`} start={-50} size={66} />
      <Link cx={LX[2]} y={150} tex={T`(3^2+1)`} start={-50} size={66} />
      <Link cx={LX[3]} y={150} tex={T`(3^4+1)`} start={-50} size={66} />
      <Eq x={LX[0]} y={265} start={L(0, 0.15)} size={56} tex={T`=2`} />
      <Twos x={LX[0]} y={340} n={1} start={L(0, 0.3)} center d={52} />
      <Eq x={LX[1]} y={265} start={L(0, 0.55)} size={56} tex={T`=4`} />
      <Twos x={LX[1]} y={340} n={2} start={L(0, 0.7)} center d={52} />
      <Eq x={LX[2]} y={265} start={L(1, 0.1)} size={50} tex={T`10=2\times5`} />
      <Twos x={LX[2]} y={340} n={1} start={L(1, 0.25)} center d={52} />
      <Eq x={LX[3]} y={265} start={L(1, 0.4)} size={50} tex={T`82=2\times41`} />
      <Twos x={LX[3]} y={340} n={1} start={L(1, 0.55)} center d={52} />
      <Eq x={960} y={425} start={L(1, 0.75)} size={50} tex={T`2\times4\times10\times82=6560,\quad 1+2+1+1=5\text{ twos}`} />
      <Eq x={960} y={535} start={L(2, 0.3)} size={56} tex={T`(\text{odd})^2=(2m+1)^2=4m^2+4m+1`} end={L(5, 0.5)} />
      <Pillx x={500} y={650} start={L(3, 0.35)} color={VIO} soft size={46}>a multiple of 4, plus 1</Pillx>
      <Pillx x={1330} y={650} start={L(4, 0.3)} color={VIO} soft size={46}>a multiple of 4, plus 2</Pillx>
      <Label x={915} y={650} start={L(4, 0.1)} size={52} color={VIO} weight={900}>+1 →</Label>
      <Pillx x={960} y={770} start={L(5, 0.4)} color={OK} size={54}>✓ exactly one 2</Pillx>
    </>
  );
};

// generic chain columns for sol2-count
const GX = [220, 490, 790, 1090, 1350, 1640];
const Count: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const gone = L(4);
  const links: [number, string, number][] = [
    [GX[0], T`(3-1)`, -50],
    [GX[1], T`(3+1)`, L(1, 0.1)],
    [GX[2], T`(3^2+1)`, L(1, 0.2)],
    [GX[3], T`(3^4+1)`, L(1, 0.3)],
    [GX[4], T`\cdots`, L(1, 0.4)],
    [GX[5], T`(3^{2^{k-1}}+1)`, L(1, 0.5)],
  ];
  return (
    <>
      <Win to={gone}>
        {links.map(([cx, tex, s], i) => (
          <Link key={i} cx={cx} y={150} tex={tex} start={s} size={58} color={i === 4 ? 'transparent' : VIO} />
        ))}
        <Under x1={GX[1] - 110} x2={GX[5] + 190} y={270} label="k links ending in +1" color={VIO} start={L(1, 0.65)} />
        <Twos x={GX[0]} y={400} n={1} start={L(2, 0.1)} center d={50} />
        <Twos x={GX[1]} y={400} n={2} start={L(2, 0.2)} center d={50} />
        <Twos x={GX[2]} y={400} n={1} start={L(2, 0.35)} center d={50} />
        <Twos x={GX[3]} y={400} n={1} start={L(2, 0.45)} center d={50} />
        <Twos x={GX[5]} y={400} n={1} start={L(2, 0.55)} center d={50} />
        <Under x1={GX[2] - 110} x2={GX[5] + 100} y={500} label="k − 1 links, one 2 each" color={GRN} start={L(2, 0.7)} end={L(3)} />
        <Eq x={960} y={590} start={L(3, 0.05)} size={72} tex={T`1+2+(k-1)=k+2`} />
        <Eq x={760} y={720} start={L(3, 0.4)} size={72} tex={T`k+2=20\;\Rightarrow\;k=18`} />
        <Pillx x={1560} y={725} start={L(3, 0.8)} color={OK} size={56} pulse={L(3, 0.82)}>2¹⁸ again!</Pillx>
      </Win>
      <Win from={gone}>
        <Eq x={960} y={170} start={gone + 6} size={78} tex={T`3^n-1=x^3-1,\qquad x=3^{n/3}`} />
        <Eq x={700} y={320} start={L(6, 0.05)} size={78} tex={T`x^3-1=(x-1)`} />
        <Link cx={1300} y={316} tex={T`(x^2+x+1)`} start={L(6, 0.15)} size={72} />
        <Eq x={960} y={450} start={L(7, 0.1)} size={60} tex={T`x=3^{n/3}\text{ is a power of 3, so odd}`} />
        <Eq x={1300} y={545} start={L(7, 0.5)} size={50} tex={T`\text{odd}+\text{odd}+\text{odd}=\text{odd}`} />
        <Pillx x={1300} y={625} start={L(7, 0.75)} color={MET} soft size={50}>0 twos</Pillx>
        <Pillx x={960} y={745} start={L(8, 0.45)} color={GRN} size={52}>power-of-2 exponent → split into a chain</Pillx>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const LX0 = 60, RX0 = 990, W = 870;
  const f = useCurrentFrame();
  return (
    <>
      {/* A */}
      <Card x={LX0} y={140} w={W} h={320} start={L(0, 0.05)} />
      <Eq x={LX0 + 40} y={160} start={L(0, 0.08)} size={64} center={false} tex={T`\text{A}\quad 2^{16}`} />
      <Eq x={LX0 + 40} y={265} start={L(0, 0.4)} size={64} center={false} tex={T`16+2=18\text{ twos}`} />
      <Pillx x={LX0 + 40} y={365} start={L(0, 0.75)} color={RED} size={50} center={false}>2 short</Pillx>
      {/* B */}
      <Card x={LX0} y={480} w={W} h={320} start={L(1, 0.05)} />
      <Eq x={LX0 + 40} y={500} start={L(1, 0.08)} size={64} center={false} tex={T`\text{B}\quad 2^{17}`} />
      <Eq x={LX0 + 40} y={605} start={L(1, 0.4)} size={64} center={false} tex={T`17+2=19\text{ twos}`} />
      <Pillx x={LX0 + 40} y={705} start={L(1, 0.75)} color={RED} size={50} center={false}>1 short</Pillx>
      {/* D */}
      <Card x={RX0} y={140} w={W} h={320} start={L(2, 0.05)} />
      <Eq x={RX0 + 40} y={138} start={L(2, 0.08)} size={60} center={false} tex={T`\text{D}\quad 2^{19}`} />
      <Eq x={RX0 + 40} y={222} start={L(2, 0.35)} size={48} center={false} tex={T`1+1+(k-1)=k+1=20`} end={L(3, 0.35)} />
      <Eq x={RX0 + 40} y={280} start={L(2, 0.45)} size={48} center={false} tex={T`\Rightarrow k=19`} end={L(3, 0.35)} />
      <Eq x={RX0 + 40} y={338} start={L(2, 0.58)} size={48} center={false} tex={T`3+1=4\;\rightarrow\;\text{1 two}`} end={L(3, 0.35)} />
      <Strike x={RX0 + 36} y={373} w={490} start={L(2, 0.72)} end={L(3, 0.35)} />
      <Pillx x={RX0 + 555} y={342} start={L(2, 0.84)} color={RED} soft size={38} center={false} end={L(3, 0.35)}>really 2 twos</Pillx>
      <Eq x={RX0 + 40} y={250} start={L(3, 0.4)} size={64} center={false} tex={T`19+2=21\ge20`} />
      <Pillx x={RX0 + 40} y={365} start={L(3, 0.6)} color={AMB} size={48} center={false}>works, not smallest</Pillx>
      {/* E */}
      <Card x={RX0} y={480} w={W} h={320} start={L(4, 0.05)} />
      <Eq x={RX0 + 40} y={490} start={L(4, 0.08)} size={64} center={false} tex={T`\text{E}\quad 2^{20}`} />
      <Eq x={RX0 + 40} y={595} start={L(4, 0.45)} size={50} center={false} tex={T`\text{twos in } n=20\;?`} end={L(5, 0.3)} />
      <Pillx x={RX0 + 40} y={705} start={L(4, 0.7)} color={RED} soft size={46} center={false} end={L(5, 0.3)}>wrong idea</Pillx>
      <Eq x={RX0 + 40} y={595} start={L(5, 0.35)} size={64} center={false} tex={T`2^{20}=4\times2^{18}`} />
      <Pillx x={RX0 + 40} y={705} start={L(5, 0.6)} color={AMB} size={48} center={false}>works, 4× too big</Pillx>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; start: number; size: number }> = ({ x, y, w, start, size }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size * 0.8, fontWeight: 700, lineHeight: 1.5, textAlign: 'center', ...fadeUp(f, start, 10) }}>
      Smallest n with <Tex tex="7^n-1" size={size} /> divisible by <Tex tex="2^{10}" size={size} />?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Label x={960} y={190} start={at(scene, 0, 0.1)} size={80} weight={900} color={VIO}>Your turn: new base!</Label>
    <VCard x={160} y={380} w={1600} start={at(scene, 1, 0.1)} size={84} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={300} w={1180} start={-50} size={72} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VX = [380, 880, 1380];
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Link cx={VX[0]} y={150} tex={T`(7-1)`} start={L(0, 0.05)} size={66} />
      <Link cx={VX[1]} y={150} tex={T`(7+1)`} start={L(0, 0.4)} size={66} />
      <Link cx={VX[2]} y={150} tex={T`(7^2+1)`} start={L(1, 0.15)} size={66} />
      <Label x={1760} y={165} start={L(1, 0.5)} size={64} weight={900} color={C.muted}>⋯</Label>
      <Eq x={VX[0]} y={265} start={L(0, 0.15)} size={50} tex={T`6=2\times3`} />
      <Twos x={VX[0]} y={340} n={1} start={L(0, 0.3)} center d={52} />
      <Eq x={VX[1]} y={265} start={L(0, 0.55)} size={52} tex={T`=8`} />
      <Twos x={VX[1]} y={340} n={3} start={L(0, 0.7)} center d={52} />
      <Eq x={VX[2]} y={265} start={L(1, 0.3)} size={50} tex={T`50=2\times25`} />
      <Twos x={VX[2]} y={340} n={1} start={L(1, 0.45)} center d={52} />
      <Eq x={960} y={470} start={L(2, 0.25)} size={76} tex={T`1+3+(k-1)=k+3`} />
      <Eq x={760} y={600} start={L(3, 0.15)} size={76} tex={T`k+3=10\;\Rightarrow\;k=7`} />
      <Eq x={960} y={720} start={L(3, 0.55)} size={92} color={OK} tex={T`n=2^7=128`} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end1 = L(1);
  const RX = [300, 720, 1140, 1560];
  return (
    <>
      <Win to={end1}>
        <Link cx={RX[0]} y={150} tex={T`(3-1)`} start={-50} size={60} />
        <Link cx={RX[1]} y={150} tex={T`(3+1)`} start={-50} size={60} />
        <Link cx={RX[2]} y={150} tex={T`(3^2+1)`} start={-50} size={60} />
        <Link cx={RX[3]} y={150} tex={T`(3^4+1)`} start={-50} size={60} />
        <Twos x={RX[0]} y={270} n={1} start={L(0, 0.3)} center d={48} />
        <Twos x={RX[1]} y={270} n={2} start={L(0, 0.4)} center d={48} />
        <Twos x={RX[2]} y={270} n={1} start={L(0, 0.5)} center d={48} />
        <Twos x={RX[3]} y={270} n={1} start={L(0, 0.6)} center d={48} />
        <Pillx x={960} y={450} start={L(0, 0.35)} color={GRN} size={64}>split, then count the 2s link by link</Pillx>
      </Win>
      <Win from={end1} to={L(2)}>
        <Label x={960} y={240} start={end1 + 6} size={84} weight={900}>n even:</Label>
        <Eq x={960} y={390} start={L(1, 0.25)} size={96} tex={T`n\;\to\;2n\;:\;+1\text{ two}`} color={GRN} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-table': Table1,
  'sol1-double': Double,
  'sol1-odd': Odd,
  'sol1-reveal': Reveal,
  'sol2-split': Split,
  'sol2-links': Links,
  'sol2-count': Count,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): 3^n - 1 over 2^20 and a chip row, a few filled, many empty. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="a">It's <span style={{ color: RED }}>20</span>?</span>]}>
    <div style={{ width: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
      <div style={{ whiteSpace: 'nowrap' }}><Tex tex={T`3^n-1`} size={170} /></div>
      <div style={{ whiteSpace: 'nowrap' }}><Tex tex={T`\text{divisible by}`} size={64} color={C.muted} /></div>
      <div style={{ whiteSpace: 'nowrap', marginTop: -12 }}><Tex tex={T`2^{20}\,?`} size={130} color={VIO} /></div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
        {[0, 1].map((r) => (
          <div key={r} style={{ display: 'flex', gap: 10 }}>
            {Array.from({ length: 10 }, (_, i) => <TwoDot key={i} d={52} filled={r === 0 && i < 4} />)}
          </div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
