import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, mulberry32 } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-four-pairs-cant-touch';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = '#0cc281';
const RED = '#ef4343';
const VIO = '#7b61ff';
const NEU = '#c9ced6';
const SLATE = '#4b5878';
const INK = '#333333';

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- generic rows / pills ----------
type Part = { tex?: string; node?: React.ReactNode; start: number; out?: number };
const Rw: React.FC<{ y: number; parts: Part[]; x?: number; w?: number; size?: number; gap?: number; out?: number }> = ({ y, parts, x = 0, w = 1920, size = 60, gap = 28, out }) => {
  const f = useCurrentFrame();
  const ro = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (ro <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', justifyContent: 'center', alignItems: 'center', gap, whiteSpace: 'nowrap', opacity: ro }}>
      {parts.map((p, i) => {
        const s = fadeUp(f, p.start);
        const o = (s.opacity as number) * (p.out === undefined ? 1 : 1 - ease(f, p.out, 10));
        return (
          <div key={i} style={{ ...s, opacity: o, display: 'flex', alignItems: 'center' }}>
            {p.tex !== undefined && <Tex tex={p.tex} size={size} />}
            {p.node}
          </div>
        );
      })}
    </div>
  );
};
const Eq: React.FC<{ y: number; tex: string; start: number; size?: number; x?: number; w?: number; out?: number }> = ({ y, tex, start, size = 60, x, w, out }) => (
  <Rw y={y} x={x} w={w} size={size} parts={[{ tex, start }]} out={out} />
);
const Tag: React.FC<{ color?: string; size?: number; children: React.ReactNode }> = ({ color = SLATE, size = 46, children }) => (
  <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
);
const PillAt: React.FC<{ y: number; start: number; color?: string; out?: number; size?: number; x?: number; w?: number; children: React.ReactNode }> = ({ y, start, color = SLATE, out, size, x, w, children }) => (
  <Rw y={y} x={x} w={w} out={out} parts={[{ start, node: <Tag color={color} size={size}>{children}</Tag> }]} />
);
const Cross: React.FC<{ s?: number }> = ({ s = 56 }) => (
  <svg width={s} height={s} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={RED} />
    <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
  </svg>
);
const Tick: React.FC<{ s?: number }> = ({ s = 56 }) => (
  <svg width={s} height={s} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={C.green} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Badge: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '4px 40px', fontSize: 72, fontWeight: 900, boxShadow: '0 12px 30px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>{text}</div>
);
const Abs: React.FC<{ x: number; y: number; op?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, op = 1, children, style }) =>
  op <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: op, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', ...style }}>{children}</div>
  );

// ---------- tiles and slots ----------
const colOf = (n: number) => (n % 2 === 1 ? GRN : VIO);
const Tile: React.FC<{ n: number; x: number; y: number; col?: string; ring?: boolean; s?: number; op?: number; scale?: number; glow?: string; red?: boolean }> = ({
  n, x, y, col, ring, s = 1, op = 1, scale = 1, glow, red,
}) => {
  if (op <= 0) return null;
  const sz = 120 * s;
  return (
    <div style={{ position: 'absolute', left: x - sz / 2, top: y - sz / 2, width: sz, height: sz, boxSizing: 'border-box', borderRadius: 26 * s, background: col ?? colOf(n), color: col === NEU ? INK : '#fff', fontFamily: NUNITO, fontWeight: 900, fontSize: 72 * s, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: op, transform: `scale(${scale})`, border: ring ? `${9 * s}px solid ${INK}` : red ? `${9 * s}px solid ${RED}` : undefined, boxShadow: glow ? `0 0 0 ${10 * s}px ${glow}` : '0 6px 16px rgba(30,40,80,0.16)' }}>
      {n}
    </div>
  );
};
const ROWY = 400;
const WY = 640;
const WX: Record<number, number> = { 2: 800, 4: 960, 6: 1120 };
const SX = [320, 640, 960, 1280, 1600];
const ODDX = [480, 800, 1120, 1440];

type SlotMode = 'idle' | 'red' | 'glow';
const Slot: React.FC<{ x: number; y?: number; mode?: SlotMode; op?: number; s?: number }> = ({ x, y = ROWY, mode = 'idle', op = 1, s = 1 }) => {
  if (op <= 0) return null;
  const col = mode === 'red' ? RED : mode === 'glow' ? GRN : '#9aa3b5';
  const bg = mode === 'red' ? 'rgba(239,67,67,0.14)' : mode === 'glow' ? 'rgba(12,194,129,0.18)' : 'transparent';
  return (
    <>
      <div style={{ position: 'absolute', left: x - 50 * s, top: y - 60 * s, width: 100 * s, height: 120 * s, boxSizing: 'border-box', borderRadius: 22 * s, border: `${6 * s}px dashed ${col}`, background: bg, opacity: op }} />
      {mode === 'red' && <Abs x={x} y={y - 60 * s - 36 * s} op={op}><Cross s={52 * s} /></Abs>}
    </>
  );
};

/** A tile that drops straight down into a slot at frame `at` (row y), optionally fading away at `out`. */
const Drop: React.FC<{ n: number; x: number; at: number; out?: number; ring?: boolean; y?: number; dx?: number; s?: number }> = ({ n, x, at: a, out, ring, y = ROWY, dx = 0, s = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 12);
  const o = p * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return <Tile n={n} x={x + dx} y={y - 80 * (1 - p)} op={o} ring={ring} s={s} />;
};
/** Waiting even tile; dims once its copy is placed. */
const Wait: React.FC<{ n: 2 | 4 | 6; placed?: number; ring?: boolean; hide?: number; show?: number; y?: number; x?: number; s?: number }> = ({ n, placed, ring, hide, show = 0, y = WY, x, s = 1 }) => {
  const f = useCurrentFrame();
  const dim = placed === undefined ? 0 : ease(f, placed, 10) * 0.8;
  const h = hide === undefined ? 1 : 1 - ease(f, hide, 8);
  const sh = ease(f, show, 10);
  return <Tile n={n} x={x ?? WX[n]} y={y} s={s} ring={ring} op={(1 - dim) * h * sh} />;
};
const OddTiles: React.FC<{ xs?: number[]; ns?: number[]; y?: number; op?: number; s?: number }> = ({ xs = ODDX, ns = [1, 3, 5, 7], y = ROWY, op = 1, s = 1 }) => (
  <>{ns.map((n, i) => <Tile key={n} n={n} x={xs[i]} y={y} op={op} s={s} />)}</>
);

const Q_TEXT_HL = (p: number): React.CSSProperties => ({ background: `linear-gradient(rgba(12,194,129,0.4), rgba(12,194,129,0.4)) no-repeat left bottom / ${p * 100}% 14px`, borderRadius: 6, padding: '0 4px' });
const QCard: React.FC<{ y: number; start: number; hi?: number; six?: boolean; size?: number }> = ({ y, start, hi = 0, six = false, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: y, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      In how many orders can the numbers 1 through {six ? '6' : '7'} be written in a row so that no two neighbors have a{' '}
      <span style={Q_TEXT_HL(hi)}>common factor greater than 1</span>?
    </div>
  );
};
const CHV = ['864', '1008', '1152', '1440', '5040'];
const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; size?: number }> = ({ y, start, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', gap: 22 }}>
      {CHV.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 20, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
          <span style={{ opacity: 0.6, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const rnd = mulberry32(24);
  const rows = Array.from({ length: 16 }, (_, k) => ({ y: 575 + rnd() * 230, t0: c(1, 0) + k * 5, sp: 28 + rnd() * 10 }));
  return (
    <>
      <PillAt y={60} start={c(0, 0.05)} color={SLATE} size={56}>4 pairs can&apos;t be neighbors</PillAt>
      <Rw y={190} gap={36} parts={[0, 1, 2, 3].map((i) => ({ start: c(0, 0.3 + i * 0.12), node: (
        <div style={{ background: C.card, borderRadius: 24, padding: '8px 28px', fontSize: 60, fontWeight: 900, color: RED, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14 }}>
          ? <Cross s={52} /> ?
        </div>) }))} />
      {Array.from({ length: 7 }, (_, i) => <Tile key={i} n={i + 1} x={480 + 160 * i} y={430} col={NEU} op={ease(f, 4 + i * 3, 10)} />)}
      {rows.map((r, k) => {
        const t = f - r.t0;
        if (t < 0 || t > 90) return null;
        const x = 2000 - r.sp * t;
        const redP = ease(f, r.t0 + 22, 6);
        const dropP = ease(f, r.t0 + 30, 22);
        return (
          <div key={k} style={{ position: 'absolute', left: x, top: r.y + dropP * 130, display: 'flex', gap: 6, opacity: 1 - dropP }}>
            {Array.from({ length: 7 }, (_, j) => <div key={j} style={{ width: 34, height: 34, borderRadius: 8, boxSizing: 'border-box', border: `4px solid ${redP > 0.5 ? RED : '#9aa3b5'}`, background: redP > 0.5 ? 'rgba(239,67,67,0.25)' : 'transparent' }} />)}
          </div>
        );
      })}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard y={125} start={4} hi={ease(f, c(1, 0.5), 30)} />
      {Array.from({ length: 7 }, (_, i) => <Tile key={i} n={i + 1} x={480 + 160 * i} y={530} col={NEU} />)}
      <ChoiceRow y={730} start={(i) => (i < 2 ? c(2, 0.12 + 0.45 * i) : i < 4 ? c(3, 0.1 + 0.45 * (i - 2)) : c(4, 0.1))} />
    </>
  );
};

const PairBox: React.FC<{ y: number; a: number; b: number; texA: string; texB: string; start: number; out?: number; good?: boolean }> = ({ y, a, b, texA, texB, start, out, good }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <>
      <Tile n={a} x={640} y={y} col={NEU} op={o} />
      <Tile n={b} x={1280} y={y} col={NEU} op={o} />
      <Abs x={960} y={y} op={ease(f, start + 14, 10) * o}>{good ? <Tick s={84} /> : <Cross s={84} />}</Abs>
      <Abs x={640} y={y + 130} op={ease(f, start + 8, 12) * o}><Tex tex={texA} size={60} /></Abs>
      <Abs x={1280} y={y + 130} op={ease(f, start + 12, 12) * o}><Tex tex={texB} size={60} /></Abs>
    </>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <div style={{ opacity: 1 - ease(f, c(1, 0.05), 8) }}>
        <QCard y={125} start={0} hi={1} />
        {Array.from({ length: 7 }, (_, i) => <Tile key={i} n={i + 1} x={480 + 160 * i} y={530} col={NEU} />)}
      </div>
      <PairBox y={290} a={4} b={6} texA={'4=\\boxed{2}\\times2'} texB={'6=\\boxed{2}\\times3'} start={c(1, 0.15)} out={c(2, 0)} />
      <PillAt y={560} start={c(1, 0.6)} color={RED} out={c(2, 0)} size={52}>they share a 2</PillAt>
      <PairBox y={290} a={4} b={5} texA={'4=2\\times2'} texB={'5=5\\times1'} start={c(2, 0.12)} good />
      <PillAt y={560} start={c(2, 0.5)} color={GRN} size={52}>only 1 in common</PillAt>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard y={120} start={2} />
    <ChoiceRow y={310} start={() => 4} />
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'scale(0.8)', transformOrigin: '960px 400px' }}>
      <Countdown scene={scene} seconds={5} x={960} y={660} tick={TICK} />
    </div>
  </>
);

const Chip: React.FC<{ x: number; y: number; txt: string; start: number; col?: string; pop?: number }> = ({ x, y, txt, start, col = VIO, pop }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const big = pop === undefined ? 1 : 1 + 0.25 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pop) / 14)));
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y, width: 240, textAlign: 'center', background: C.card, border: `6px solid ${col}`, borderRadius: 24, padding: '6px 0', fontSize: 60, fontWeight: 900, boxShadow: '0 6px 20px rgba(30,40,80,0.1)', ...s, transform: `${s.transform} scale(${big})` }}>
      {txt}
    </div>
  );
};

const SolPairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const xs = Array.from({ length: 7 }, (_, i) => 480 + 160 * i);
  const green = (n: number) => (n === 1 || n === 5 || n === 7 ? ease(f, c(3, 0.15), 10) : 0);
  const purple = (n: number) => ease(f, c(1, 0.1), 10);
  return (
    <>
      {xs.map((x, i) => {
        const n = i + 1;
        const isEven = n % 2 === 0;
        const col = isEven && purple(n) > 0.5 ? VIO : green(n) > 0.5 ? GRN : NEU;
        const clash36 = (n === 3 || n === 6) && f >= c(2, 0.25);
        return <Tile key={n} n={n} x={x} y={250} col={col} red={clash36} op={ease(f, 2 + i * 2, 10)} />;
      })}
      {[1, 5, 7].map((n) => <Abs key={n} x={480 + 160 * (n - 1) + 62} y={188} op={green(n)}><Tick s={52} /></Abs>)}
      <Chip x={420} y={420} txt="2, 4" start={c(1, 0.3)} />
      <Chip x={700} y={420} txt="2, 6" start={c(1, 0.45)} />
      <Chip x={980} y={420} txt="4, 6" start={c(1, 0.6)} />
      <Chip x={1380} y={420} txt="3, 6" start={c(2, 0.3)} col={RED} pop={c(2, 0.3)} />
      <Rw y={560} x={420} w={560} parts={[{ start: c(1, 0.75), node: <Tag color={VIO}>share a 2</Tag> }]} />
      <Rw y={560} x={1100} w={560} parts={[{ start: c(2, 0.45), node: <Tag color={RED}>share a 3</Tag> }]} />
      <Rw y={690} out={c(2, 0.65)} parts={[{ start: c(1, 0.8), node: <Tag color={SLATE} size={56}>3 bad pairs</Tag> }]} />
      <Rw y={690} out={c(3, 0)} parts={[{ start: c(2, 0.7), node: <Tag color={RED} size={56}>4 bad pairs</Tag> }]} />
      <Abs x={960} y={715} op={ease(f, c(3, 0.2), 10)}><Tag color={GRN} size={52}>1, 5, 7 get along with everybody</Tag></Abs>
    </>
  );
};

const Path: (p: number, a: [number, number], b: [number, number]) => [number, number] = (p, a, b) =>
  p < 0.5 ? [a[0], a[1] + (b[1] - a[1]) * 2 * p] : [a[0] + (b[0] - a[0]) * (2 * p - 1), b[1]];

const SolOdds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const p = ease(f, c(0, 0.3), 34);
  const odd = [1, 3, 5, 7];
  const ch = ['4 choices', '3 choices', '2 choices', '1 choice'];
  return (
    <>
      {odd.map((n, i) => {
        const [x, y] = Path(p, [480 + 160 * (n - 1), 250], [ODDX[i], ROWY]);
        return <Tile key={n} n={n} x={x} y={y} col={p > 0.2 ? GRN : n === 3 ? NEU : GRN} />;
      })}
      {[2, 4, 6].map((n) => {
        const [x, y] = Path(p, [480 + 160 * (n - 1), 250], [WX[n], WY]);
        return <Tile key={n} n={n} x={x} y={y} />;
      })}
      {ch.map((t, i) => (
        <Abs key={t} x={ODDX[i]} y={500} op={ease(f, c(1, 0.12 + i * 0.1), 10)}><span style={{ fontSize: 48, fontWeight: 900, color: GRN }}>{t}</span></Abs>
      ))}
      <Rw y={740} parts={[
        { tex: '4\\times3\\times2\\times1=24', start: c(1, 0.55) },
        { node: <Tag color={GRN}>odd orders</Tag>, start: c(1, 0.7) },
      ]} />
    </>
  );
};

// Gap row (finished): 2 1 3 4 5 6 7
const SolGaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const odd = [1, 3, 5, 7];
  // demo placements (idx 1)
  const d2 = c(1, 0.2), d4 = c(1, 0.32), dOut = c(1, 0.82);
  const six = c(5, 0.15), two = c(5, 0.97), four = c(6, 0.97);
  const close = c(6, 1.0) + 14;
  const cl = ease(f, close, 20);
  const slotAppear = (k: number) => ease(f, c(0, 0.1) + k * 8, 10);
  const redOn = f >= c(3, 0.3) && f < c(5, 0.3);
  const glow6 = f >= c(3, 0.55) && f < c(5, 0.3);
  const occupied = (x: number) => (x === 1280 && f >= six + 6) || (x === 320 && f >= two + 6) || (x === 960 && f >= four + 6);
  const mode = (x: number): SlotMode => {
    if (redOn && (x === 640 || x === 960)) return 'red';
    if (glow6 && (x === 320 || x === 1280 || x === 1600)) return 'glow';
    if (f >= c(5, 0.35) && f < two && (x === 320 || x === 640 || x === 960 || x === 1600)) return 'glow';
    if (f >= c(6, 0.05) && f < four && (x === 640 || x === 960 || x === 1600)) return 'glow';
    return 'idle';
  };
  const fadeSlots = 1 - ease(f, close - 6, 10);
  const demoOn = f >= d2 && f < dOut;
  const demoOp = (a: number) => ease(f, a, 12) * (1 - ease(f, dOut, 8));
  const hop = (a: number, b: number) => -26 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / (b - a))));
  const ringOn = f >= c(2, 0.2);
  const smallOn = ease(f, c(4, 0.1), 10) * (1 - ease(f, c(4, 0.88), 10));
  const hideEvens = ease(f, c(4, 0.0), 8) * (1 - ease(f, c(4, 0.9), 8));
  const sm = [3, 1, 5, 7];
  const smX = (i: number) => 960 + 96 * (i - 4);
  return (
    <>
      {/* base odd tiles; 1 flashes during the demo */}
      {odd.map((n, i) => {
        let dx = 0;
        if (n === 1) dx = 160 * cl;
        const flash = n === 1 && f >= c(1, 0.55) && f < c(1, 0.8);
        return <Tile key={n} n={n} x={ODDX[i] + (n === 1 ? 0 : 0) + dx} y={ROWY} glow={flash ? 'rgba(12,194,129,0.45)' : undefined} scale={flash ? 1.08 : 1} />;
      })}
      {/* slots */}
      {SX.map((x, k) => {
        const closeFade = x === 1600 || x === 640 ? fadeSlots : fadeSlots;
        const demo = demoOn && (x === 320 || x === 640);
        const op = slotAppear(k) * closeFade * (occupied(x) || demo ? 0 : 1);
        return <Slot key={x} x={x} mode={mode(x)} op={op} />;
      })}
      {SX.map((x, k) => (
        <Abs key={`n${x}`} x={x} y={290} op={slotAppear(k) * fadeSlots * (1 - ease(f, c(3, 0.2), 10))}>
          <span style={{ fontSize: 48, fontWeight: 900, color: C.muted }}>{k + 1}</span>
        </Abs>
      ))}
      {/* beside-3 bracket */}
      {redOn && (
        <Abs x={800} y={520} op={ease(f, c(3, 0.3), 10)}>
          <div style={{ width: 460, borderTop: `7px solid ${RED}`, borderRadius: 4, paddingTop: 4, textAlign: 'center', fontSize: 48, fontWeight: 900, color: RED, marginTop: 0 }}>beside 3</div>
        </Abs>
      )}
      {/* demo copies */}
      <Drop n={2} x={320} at={d2} out={dOut} y={ROWY} />
      <Drop n={4} x={640} at={d4} out={dOut} y={ROWY} />
      {/* waiting evens */}
      <Wait n={2} placed={f < dOut ? d2 : two} hide={undefined} />
      <Wait n={4} placed={f < dOut ? d4 : four} />
      <Tile n={6} x={WX[6]} y={WY + hop(c(2, 0.25), c(2, 0.55))} ring={ringOn} op={(f >= six ? 1 - 0.8 * ease(f, six, 10) : 1)} scale={1} />
      {/* hide waiting evens during small row: overlay by mask */}
      {hideEvens > 0 && <div style={{ position: 'absolute', left: 700, top: 560, width: 520, height: 160, background: '#f6f7fb', opacity: hideEvens }} />}
      {/* real placements */}
      <Drop n={6} x={1280} at={six} ring />
      <Drop n={2} x={320} at={two} dx={160 * cl} />
      <Drop n={4} x={960} at={four} />
      {/* demo: row 2 tile 1 slide closes up; placed 2 and 1 shift */}
      {/* small order 3,1,5,7 */}
      {smallOn > 0 && (
        <>
          {Array.from({ length: 9 }, (_, i) => {
            if (i % 2 === 1) return null;
            const redS = i === 0 || i === 2;
            return <Slot key={i} x={smX(i)} y={640} s={0.6} mode={redS ? 'red' : 'glow'} op={smallOn * ease(f, c(4, 0.3 + (redS ? 0 : 0.1)), 10)} />;
          })}
          {sm.map((n, k) => <Tile key={n} n={n} x={smX(2 * k + 1)} y={640} s={0.6} op={smallOn} />)}
        </>
      )}
      {/* equations */}
      <Rw y={760} out={c(5, 0.2)} parts={[
        { tex: '5-2=3', start: c(3, 0.6) },
        { node: <Tag color={VIO}>gaps for 6</Tag>, start: c(3, 0.75) },
      ]} />
      <Rw y={760} out={c(6, 0)} parts={[
        { tex: '4', start: c(5, 0.4) },
        { node: <Tag color={VIO}>gaps for 2</Tag>, start: c(5, 0.5) },
      ]} />
      <Rw y={760} parts={[
        { tex: '3', start: c(6, 0.1) },
        { node: <Tag color={VIO}>gaps for 4</Tag>, start: c(6, 0.2) },
      ]} />
      <Abs x={960} y={290} op={ease(f, close + 14, 10)}><Tick s={72} /></Abs>
    </>
  );
};

const FCol: React.FC<{ x: number; top: string; label: string; start: number }> = ({ x, top, label, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x - 170, top: 150, width: 340, textAlign: 'center', ...fadeUp(f, start) }}>
      <div style={{ fontSize: 96, fontWeight: 900, lineHeight: 1 }}>{top}</div>
      <div style={{ fontSize: 44, fontWeight: 800, color: C.muted, marginTop: 10 }}>{label}</div>
    </div>
  );
};
const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const cols = [['24', 'odd orders'], ['3', 'gaps for 6'], ['4', 'gaps for 2'], ['3', 'gaps for 4']];
  const px = [330, 770, 1190, 1610];
  const br = ease(f, c(0, 0.45), 12);
  return (
    <>
      {cols.map(([a, l], i) => <FCol key={l} x={px[i]} top={a} label={l} start={4 + i * 6} />)}
      {[550, 980, 1400].map((x, i) => <Abs key={x} x={x} y={200} op={ease(f, 8 + i * 6, 8)}><span style={{ fontSize: 80, fontWeight: 900, color: C.muted }}>×</span></Abs>)}
      <Abs x={550} y={370} op={br}><div style={{ width: 600, borderBottom: `8px solid ${SLATE}`, height: 20, borderRadius: '0 0 12px 12px', borderLeft: `8px solid ${SLATE}`, borderRight: `8px solid ${SLATE}`, boxSizing: 'border-box' }} /></Abs>
      <Abs x={1400} y={370} op={br}><div style={{ width: 600, borderBottom: `8px solid ${SLATE}`, height: 20, borderRadius: '0 0 12px 12px', borderLeft: `8px solid ${SLATE}`, borderRight: `8px solid ${SLATE}`, boxSizing: 'border-box' }} /></Abs>
      <Eq y={420} x={250} w={600} size={72} start={c(0, 0.55)} tex="24\times3=72" />
      <Eq y={420} x={1100} w={600} size={72} start={c(0, 0.75)} tex="4\times3=12" />
      <Rw y={530} size={96} gap={8} parts={[{ tex: '72\\times12', start: c(1, 0.15) }, { tex: '=864', start: c(1, 0.54) }]} />
      <Abs x={960} y={770} op={ease(f, c(1, 0.6), 10)}><Badge text="864 (A)" /></Abs>
      <Chime start={c(1, 0.92)} />
    </>
  );
};

const Lock: React.FC<{ x: number; y: number; op: number }> = ({ x, y, op }) => (
  <Abs x={x} y={y} op={op}>
    <svg width={96} height={110} viewBox="0 0 96 110">
      <path d="M24 48 V32 a24 24 0 0 1 48 0 V48" stroke={SLATE} strokeWidth={10} fill="none" />
      <rect x={10} y={46} width={76} height={58} rx={12} fill={SLATE} />
      <circle cx={48} cy={72} r={8} fill="#fff" />
    </svg>
  </Abs>
);
const SolFreeze: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const hov = ease(f, c(1, 0.2), 14);
  const hv: [number, number][] = [[6, 640], [2, 960], [4, 1600]];
  return (
    <>
      <OddTiles />
      {SX.map((x, k) => <Slot key={x} x={x} op={ease(f, c(0, 0.5) + k * 5, 10)} />)}
      <Lock x={150} y={ROWY} op={ease(f, c(0, 0.3), 10)} />
      <Abs x={150} y={ROWY + 100} op={ease(f, c(0, 0.35), 10)}><span style={{ fontSize: 40, fontWeight: 900, color: SLATE }}>frozen</span></Abs>
      {([2, 4, 6] as const).map((n) => <Wait key={n} n={n} placed={c(1, 0.2)} ring={n === 6} />)}
      {hv.map(([n, x]) => <Tile key={n} n={n} x={x} y={200 + 20 * (1 - hov)} ring={n === 6} op={hov} />)}
      {hv.map(([n, x]) => <Abs key={`a${n}`} x={x} y={290} op={hov}><svg width={40} height={40} viewBox="0 0 40 40"><path d="M20 4 V30 M8 20 L20 33 L32 20" stroke={SLATE} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg></Abs>)}
      <Rw y={730} out={c(2, 0)} parts={[{ start: c(1, 0.5), node: <Tag color={C.muted} size={48}>3 next to 6 allowed for now</Tag> }]} />
      <Rw y={730} parts={[
        { tex: '5\\times4\\times3=60', start: c(2, 0.5) },
        { node: <Tag color={SLATE}>rows</Tag>, start: c(2, 0.62) },
      ]} />
    </>
  );
};

const PILE_X = [320, 640, 960, 1280, 1600];
const PILE_STRIPS = [[6, 1, 3, 5, 7], [1, 6, 3, 5, 7], [1, 3, 6, 5, 7], [1, 3, 5, 6, 7], [1, 3, 5, 7, 6]];
const SolPiles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const out = ease(f, c(2, 0.75), 22);
  return (
    <>
      {PILE_X.map((x, k) => {
        const bad = k === 1 || k === 2;
        const o = ease(f, 4 + k * 5, 10);
        const slide = bad ? out : 0;
        const redP = bad ? ease(f, c(2, 0.15), 10) : 0;
        return (
          <div key={x} style={{ opacity: o * (1 - slide), transform: `translateY(${slide * 220}px)` }}>
            <div style={{ position: 'absolute', left: x - 156, top: 190, width: 312, height: 500, boxSizing: 'border-box', borderRadius: 24, border: `${redP > 0 ? 7 : 0}px solid ${RED}`, background: `rgba(239,67,67,${0.1 * redP})` }} />
            {PILE_STRIPS[k].map((n, j) => (
              <div key={j} style={{ position: 'absolute', left: x - 149 + j * 60, top: 198, width: 58, height: 58, borderRadius: 10, boxSizing: 'border-box', background: n === 6 ? VIO : GRN, border: n === 6 ? `5px solid ${INK}` : undefined, color: '#fff', fontWeight: 900, fontSize: 48, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
            ))}
            {Array.from({ length: 12 }, (_, j) => (
              <div key={j} style={{ position: 'absolute', left: x - 100, top: 300 + j * 31, width: 200, height: 25, borderRadius: 8, background: 'rgba(123,97,255,0.35)', opacity: ease(f, 10 + k * 5 + j * 1.5, 8) }} />
            ))}
            <Abs x={x} y={738} op={ease(f, c(1, 0.4) + k * 4, 10)}><Tex tex="4\times3=12" size={48} /></Abs>
            {redP > 0 && <Abs x={x} y={130} op={redP}><Cross s={64} /></Abs>}
          </div>
        );
      })}
      <Abs x={960} y={120} op={ease(f, c(0, 0.5), 10) * (1 - ease(f, c(2, 0.1), 8))}><Tag color={SLATE} size={48}>where 6 stands</Tag></Abs>
      <Rw y={785} parts={[
        { tex: '3\\times12=36', start: c(3, 0.45) },
        { node: <Tag color={SLATE}>rows</Tag>, start: c(3, 0.6) },
      ]} />
    </>
  );
};

const SolTotal2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Abs x={250} y={160} op={ease(f, 4, 10)}><Tag color={GRN} size={44}>1 3 5 7</Tag></Abs>
      {Array.from({ length: 24 }, (_, k) => {
        const col = k % 6, row = Math.floor(k / 6);
        return (
          <div key={k} style={{ position: 'absolute', left: 150 + col * 270, top: 205 + row * 88, width: 240, height: 76, borderRadius: 20, background: C.card, border: `4px solid ${k === 0 ? GRN : C.line}`, boxShadow: '0 4px 12px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, 6 + k * 2.5, 10) }}>
            <Tex tex="36" size={56} />
          </div>
        );
      })}
      <Rw y={565} gap={32} parts={[
        { tex: '24\\times36=864', start: c(1, 0.2), },
        { node: <Tick s={72} />, start: c(1, 0.55) },
        { node: <Tag color={GRN} size={52}>It matches!</Tag>, start: c(1, 0.7) },
      ]} />
      <Rw y={730} gap={40} parts={[
        { start: c(2, 0.2), node: <Tag color={SLATE} size={44}>Gaps: choose 6 carefully first</Tag> },
        { start: c(2, 0.5), node: <Tag color={VIO} size={44}>Piles: fix the last clash at the end</Tag> },
      ]} />
    </>
  );
};

const TCard: React.FC<{ y: number; start: number; h?: number; children: React.ReactNode }> = ({ y, start, h = 100, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 80, top: y, width: 1760, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '0 36px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, boxShadow: '0 8px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};
const MiniRow: React.FC<{ x: number; y: number; leftAt: number; rightAt: number }> = ({ x, y, leftAt, rightAt }) => {
  const f = useCurrentFrame();
  const px = (i: number) => x + 76 * (i - 4);
  return (
    <>
      {[0, 2, 4, 6, 8].map((i) => {
        const left = i === 2, right = i === 4;
        const redOn = (left && f >= leftAt) || (right && f >= rightAt);
        return <Slot key={i} x={px(i)} y={y} s={0.67} mode={redOn ? 'red' : 'idle'} />;
      })}
      {[1, 3, 5, 7].map((n, k) => <Tile key={n} n={n} x={px(2 * k + 1)} y={y} s={0.67} />)}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TCard y={130} start={c(0, 0.3)}>
        <Tex tex="7\times6\times5\times4\times3\times2\times1=5040" size={60} />
        <Tag color={SLATE}>no rule</Tag>
      </TCard>
      <TCard y={240} start={c(1, 0.3)}>
        <Tex tex="24\times5\times4\times3=1440" size={60} />
        <Tag color={RED} size={42}>3 next to 6 slipped in</Tag>
      </TCard>
      <TCard y={350} h={130} start={c(2, 0.2)}>
        <Tex tex="24\times4\times4\times3=1152" size={60} />
        <div style={{ width: 560, height: 100, position: 'relative' }} />
      </TCard>
      {f >= c(2, 0.2) && <MiniRow x={1400} y={428} leftAt={c(2, 0.45)} rightAt={c(2, 0.78)} />}
      <TCard y={490} start={c(3, 0.3)}>
        <Tex tex="1008=24\times42" size={60} />
        <Tag color={SLATE} size={42}>42 rows for each odd order</Tag>
      </TCard>
      {[0, 1, 2, 3].map((k) => {
        const n = k < 3 ? 12 : 6;
        const x = 230 + 170 * k;
        const o = ease(f, c(4, 0.1) + k * 8, 10);
        return (
          <div key={k} style={{ opacity: o }}>
            {k === 3 && <div style={{ position: 'absolute', left: x - 60, top: 630, width: 120, height: 160, boxSizing: 'border-box', border: `4px dashed ${C.muted}`, borderRadius: 10 }} />}
            {Array.from({ length: n }, (_, j) => (
              <div key={j} style={{ position: 'absolute', left: x - 55, top: 635 + (k === 3 ? 78 : 0) + j * 13, width: 110, height: 10, borderRadius: 4, background: k === 3 ? 'rgba(239,67,67,0.55)' : 'rgba(123,97,255,0.4)' }} />
            ))}
          </div>
        );
      })}
      <Abs x={740} y={710} op={ease(f, c(4, 0.65), 10)}><Cross s={72} /></Abs>
      <Rw y={660} x={920} w={940} size={64} parts={[{ tex: '42=12+12+12+6', start: c(4, 0.5) }]} />
      <Abs x={1390} y={775} op={ease(f, c(4, 0.75), 10)}><Tag color={RED} size={44}>only half a pile</Tag></Abs>
    </>
  );
};

const VX = (i: number) => 560 + 160 * i;
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const mv = ease(f, c(0, 0.45), 20);
  const leave = ease(f, c(0, 0.2), 14);
  return (
    <>
      {Array.from({ length: 6 }, (_, i) => <Tile key={i} n={i + 1} x={480 + 160 * i + (VX(i) - (480 + 160 * i)) * mv} y={560} col={NEU} />)}
      <Tile n={7} x={1440} y={560 + 120 * leave} col={NEU} op={1 - leave} />
      <div style={{ position: 'absolute', left: 100, top: 140, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: 52, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, c(1, 0.05)) }}>
        How many orders for the numbers 1 through 6, with the same rule?
      </div>
      <PillAt y={330} start={c(1, 0.5)} color={SLATE} size={52}>no common factor greater than 1</PillAt>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 110, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: 52, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 2) }}>
        How many orders for the numbers 1 through 6, with the same rule?
      </div>
      <PillAt y={260} start={4} color={SLATE} size={52}>no common factor greater than 1</PillAt>
      <Countdown scene={scene} seconds={5} x={960} y={600} tick={TICK} />
    </>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const VOX = [640, 960, 1280];
  const VS = [480, 800, 1120, 1440];
  const six = c(1, 0.85), two = c(2, 0.55), four = c(2, 0.95);
  const redOn = f >= c(1, 0.4) && f < six + 4;
  const mode = (x: number): SlotMode => {
    if (redOn && (x === 800 || x === 1120)) return 'red';
    if (f >= c(2, 0.1) && f < two && (x === 800 || x === 1120 || x === 1440)) return 'glow';
    if (f >= c(2, 0.65) && f < four && (x === 1120 || x === 1440)) return 'glow';
    return 'idle';
  };
  const occ = (x: number) => (x === 480 && f >= six + 6) || (x === 800 && f >= two + 6) || (x === 1120 && f >= four + 6);
  const emptyFade = 1 - ease(f, four + 20, 10);
  const slotOp = (x: number) => ease(f, c(1, 0.05), 10) * (occ(x) ? 0 : 1) * (x === 1440 ? emptyFade : 1);
  const fin = f >= four + 20;
  return (
    <>
      <OddTiles xs={VOX} ns={[1, 3, 5]} />
      {VS.map((x) => <Slot key={x} x={x} mode={mode(x)} op={slotOp(x)} />)}
      {([2, 4, 6] as const).map((n) => <Wait key={n} n={n} ring={n === 6} hide={c(3, 0)} placed={n === 6 ? six : n === 2 ? two : four} />)}
      <Drop n={6} x={480} at={six} ring />
      <Drop n={2} x={800} at={two} />
      <Drop n={4} x={1120} at={four} />
      {fin && f < c(4, 0) && <Abs x={960} y={290} op={ease(f, four + 20, 10)}><Tick s={72} /></Abs>}
      <Rw y={740} out={c(1, 0)} parts={[
        { tex: '3\\times2\\times1=6', start: c(0, 0.55) },
        { node: <Tag color={GRN}>odd orders</Tag>, start: c(0, 0.7) },
      ]} />
      <Rw y={740} out={c(2, 0)} parts={[
        { tex: '4-2=2', start: c(1, 0.5) },
        { node: <Tag color={VIO}>gaps for 6</Tag>, start: c(1, 0.62) },
      ]} />
      <Rw y={740} out={c(2, 0.6)} parts={[
        { tex: '3', start: c(2, 0.12) },
        { node: <Tag color={VIO}>gaps for 2</Tag>, start: c(2, 0.2) },
      ]} />
      <Rw y={740} out={c(3, 0)} parts={[
        { tex: '2', start: c(2, 0.66) },
        { node: <Tag color={VIO}>gaps for 4</Tag>, start: c(2, 0.72) },
      ]} />
      <Rw y={620} x={0} w={960} out={c(4, 0)} size={64} parts={[{ tex: '6\\times2=12', start: c(3, 0.2) }]} />
      <Rw y={620} x={960} w={960} out={c(4, 0)} size={64} parts={[{ tex: '3\\times2=6', start: c(3, 0.55) }]} />
      <Rw y={720} x={0} w={960} out={c(4, 0)} parts={[{ start: c(3, 0.3), node: <Tag size={40}>odd orders × gaps for 6</Tag> }]} />
      <Rw y={720} x={960} w={960} out={c(4, 0)} parts={[{ start: c(3, 0.65), node: <Tag size={40}>gaps for 2 × gaps for 4</Tag> }]} />
      <Rw y={520} size={96} gap={8} parts={[{ tex: '12\\times6', start: c(4, 0.15) }, { tex: '=72', start: c(4, 0.67) }]} />
      <Abs x={960} y={720} op={ease(f, c(4, 0.75), 10)}><Badge text="72" /></Abs>
      <Chime start={c(4, 0.92)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const six = c(1, 0.2), two = c(1, 0.5), four = c(1, 0.75);
  return (
    <>
      <OddTiles />
      {SX.map((x, k) => <Slot key={x} x={x} op={ease(f, c(0, 0.3) + k * 4, 10) * ((x === 1280 && f >= six + 6) || (x === 320 && f >= two + 6) || (x === 960 && f >= four + 6) ? 0 : 1)} />)}
      {([2, 4, 6] as const).map((n) => <Wait key={n} n={n} ring={n === 6} placed={n === 6 ? six : n === 2 ? two : four} show={c(1, 0)} />)}
      <Drop n={6} x={1280} at={six} ring />
      <Drop n={2} x={320} at={two} />
      <Drop n={4} x={960} at={four} />
      <Rw y={150} out={c(1, 0)} parts={[{ start: c(0, 0.3), node: <Tag color={GRN} size={54}>1. Place the numbers that never clash</Tag> }]} />
      <Rw y={150} parts={[{ start: c(1, 0.05), node: <Tag color={VIO} size={54}>2. The pickiest number drops first</Tag> }]} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-pairs': SolPairs,
  'sol1-odds': SolOdds,
  'sol1-gaps': SolGaps,
  'sol1-total': SolTotal,
  'sol2-freeze': SolFreeze,
  'sol2-piles': SolPiles,
  'sol2-total': SolTotal2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Think it's 1440?" + seven tiles in two staggered rows, 2 and 4 pushed apart by a red zigzag. No 3/6 marks, no gaps, no 864.
export const Thumb: React.FC = () => {
  const T = ({ n, x, y }: { n: number; x: number; y: number }) => (
    <g>
      <rect x={x - 70} y={y - 70} width={140} height={140} rx={30} fill={NEU} />
      <text x={x} y={y + 36} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={104} fill={INK}>{n}</text>
    </g>
  );
  const r2 = [80, 230, 380, 530, 680];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Line Them</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Up</span>]}>
      <svg width={660} height={560} viewBox="0 0 660 560">
        <rect x={80} y={120} width={140} height={140} rx={30} fill={NEU} stroke={RED} strokeWidth={10} />
        <rect x={440} y={120} width={140} height={140} rx={30} fill={NEU} stroke={RED} strokeWidth={10} />
        <text x={150} y={226} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={104} fill={INK}>2</text>
        <text x={510} y={226} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={104} fill={INK}>4</text>
        <circle cx={330} cy={190} r={42} fill={RED} />
        <path d="M312 172 L348 208 M348 172 L312 208" stroke="#fff" strokeWidth={12} strokeLinecap="round" />
        <g transform="scale(0.85)">{r2.map((x, i) => <T key={i} n={[1, 3, 5, 6, 7][i]} x={x} y={494} />)}</g>
      </svg>
    </ThumbFrame>
  );
};
