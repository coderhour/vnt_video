import { Fragment as Frag } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, mulberry32, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-no-pair-sums-to-five';

const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const GREY = '#8d9ab3';
type P = [number, number];

// ---------- generic building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** Pill centred on (x, y). */
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color: string; soft?: boolean; size?: number; pulse?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, soft = true, size = 50, pulse, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pl = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 28)));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start) * (1 + 0.14 * pl)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `5px solid ${color}`, borderRadius: 999, padding: '2px 22px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

/** Self-drawing quadratic arc a→b; `h` > 0 bows downward, < 0 upward (apex = base + h). */
const Arc: React.FC<{ a: P; b: P; h: number; start: number; end?: number; color?: string; w?: number }> = ({ a, b, h, start, end = INF, color = RED, w = 9 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const mx = (a[0] + b[0]) / 2;
  const cy = a[1] + 2 * h;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <path d={`M ${a[0]} ${a[1]} Q ${mx} ${cy} ${b[0]} ${b[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, start, 18)} />
    </svg>
  );
};
/** Point on that arc at t. */
const arcPt = (a: P, b: P, h: number, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + 4 * h * t * (1 - t) + (b[1] - a[1]) * t];

/** Small self-loop on a box edge at (x, y); dir -1 = above, +1 = below. */
const Loop: React.FC<{ x: number; y: number; dir: 1 | -1; start: number; end?: number; color?: string; w?: number; k?: number }> = ({ x, y, dir, start, end = INF, color = RED, w = 9, k: kk = 90 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = dir * kk;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <path d={`M ${x - 42} ${y} C ${x - 80} ${y + k}, ${x + 80} ${y + k}, ${x + 42} ${y}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, start, 16)} />
    </svg>
  );
};

// ---------- the five remainder boxes ----------
const CARD_W = 220, CARD_H = 420, TOP = 220;
const BCOL: Record<number, string> = { 0: GREY, 1: GRN, 4: '#5fd8b0', 2: VIO, 3: '#a592ff' };
const BNUMS: Record<number, number[]> = { 0: [5, 10, 15, 20], 1: [1, 6, 11, 16], 2: [2, 7, 12, 17], 3: [3, 8, 13, 18], 4: [4, 9, 14, 19] };
const ROWX: Record<number, number> = { 0: 360, 1: 660, 2: 960, 3: 1260, 4: 1560 };
const GRPX: Record<number, number> = { 1: 330, 4: 570, 0: 960, 2: 1350, 3: 1590 };
const remOf = (n: number) => n % 5;
const slotOf = (n: number) => (n % 5 === 0 ? n / 5 - 1 : Math.floor(n / 5));
const CH_W = 140, CH_H = 76;
const slotXY = (n: number, x: number): P => [x, TOP + 88 + slotOf(n) * 82 + CH_H / 2];

const NumChip: React.FC<{ x: number; y: number; n: number; col?: string; ring?: string; o?: number; s?: number; struck?: boolean }> = ({ x, y, n, col = GREY, ring, o = 1, s = 1, struck = false }) => (
  <div style={{ position: 'absolute', left: x - CH_W / 2, top: y - CH_H / 2, width: CH_W, height: CH_H, boxSizing: 'border-box', borderRadius: 18, background: ring ? `${ring}22` : '#fff', border: `5px solid ${ring ?? col}`, color: ring ?? C.ink,
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: o, transform: `scale(${s})`, boxShadow: ring ? `0 0 0 8px ${ring}44` : '0 3px 10px rgba(30,40,80,0.08)', textDecoration: struck ? 'line-through' : 'none' }}>
    {n}
  </div>
);

type ChipSt = { ring?: string; o?: number; s?: number } | undefined;
/** The five remainder boxes. g: 0 = in a row, 1 = grouped [1|4] [0] [2|3]. */
const Boxes: React.FC<{ g?: number; op?: (r: number) => number; chips?: boolean; start?: number; chip?: (n: number) => ChipSt; glow?: (r: number) => string | undefined }> = ({
  g = 1, op = () => 1, chips = true, start = -20, chip = () => undefined, glow = () => undefined,
}) => {
  const f = useCurrentFrame();
  if (f < start - 1) return null;
  return (
    <>
      {[0, 1, 2, 3, 4].map((r) => {
        const x = ROWX[r] + (GRPX[r] - ROWX[r]) * g;
        const o = op(r) * ease(f, start, 10);
        if (o <= 0.001) return null;
        const gl = glow(r);
        return (
          <Frag key={r}>
            <div style={{ position: 'absolute', left: x - CARD_W / 2, top: TOP, width: CARD_W, height: CARD_H, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: `6px solid ${BCOL[r]}`, opacity: o,
              boxShadow: gl ? `0 0 0 10px ${gl}55` : '0 6px 24px rgba(30,40,80,0.08)' }}>
              <div style={{ textAlign: 'center', fontSize: 48, fontWeight: 900, color: r === 0 ? '#6b7690' : BCOL[r], marginTop: 12 }}>r = {r}</div>
            </div>
            {chips && BNUMS[r].map((n) => {
              const [cx, cy] = slotXY(n, x);
              const st = chip(n);
              return <NumChip key={n} x={cx} y={cy} n={n} col={BCOL[r]} ring={st?.ring} o={(st?.o ?? 1) * o} s={st?.s ?? 1} />;
            })}
          </Frag>
        );
      })}
    </>
  );
};

const chipPos = (n: number, g: number, r = remOf(n)): P => slotXY(n, ROWX[r] + (GRPX[r] - ROWX[r]) * g);

// ---------- question text ----------
const QText: React.FC<{ size?: number; marks?: [number, number] }> = ({ size = 60, marks }) => (
  <>
    How many subsets of <Tex tex={T`\{1,2,3,\dots,20\}`} size={size} />, including the empty set, have no two different numbers whose sum is divisible by 5?
    {marks ? null : null}
  </>
);

const CH = ['4804', '4805', '4960', '5120', '15376'];
const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; size?: number }> = ({ y, start, size = 56 }) => {
  const f = useCurrentFrame();
  const xs = [260, 610, 960, 1310, 1660];
  return (
    <>
      {CH.map((c, i) => {
        const s = start(i);
        if (f < s) return null;
        const p = pop(f, s);
        const flash = 1 - ease(f, s + 8, 36);
        return (
          <div key={i} style={{ position: 'absolute', left: xs[i] - 150, top: y, width: 300, boxSizing: 'border-box', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, background: '#fff', color: C.ink,
            border: `6px solid ${flash > 0.05 ? VIO : C.line}`, borderRadius: 26, padding: '12px 0', fontSize: size, fontWeight: 900, transform: `scale(${p * (1 + 0.12 * flash)})`, boxShadow: flash > 0.05 ? `0 0 0 ${8 * flash}px ${VIO}44` : '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ color: VIO }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </>
  );
};

const NumRows: React.FC<{ y: number; size?: number; o?: number }> = ({ y, size = 84, o = 1 }) => (
  <>
    {range(20).map((i) => {
      const row = Math.floor(i / 10), col = i % 10;
      const x = 960 - 4.5 * (size + 26) + col * (size + 26);
      return (
        <div key={i} style={{ position: 'absolute', left: x - size / 2, top: y + row * (size + 14) - size / 2, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, background: '#fff', border: `5px solid ${GREY}`, color: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, opacity: o }}>{i + 1}</div>
      );
    })}
  </>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const rnd = mulberry32(5);
  const flash = range(20).map(() => rnd());
  const knock = a(0, 0.6);
  return (
    <>
      {range(20).map((i) => {
        const row = Math.floor(i / 4), col = i % 4;
        const x = 215 + col * 140, y = 175 + row * 130;
        const hit = flash[i] < 0.75 && f >= knock + Math.floor(flash[i] * 40);
        return (
          <div key={i} style={{ position: 'absolute', left: x - 50, top: y - 50, width: 100, height: 100, boxSizing: 'border-box', borderRadius: 20, background: hit ? `${RED}22` : '#fff', border: `5px solid ${hit ? RED : GREY}`, color: hit ? RED : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: hit ? 0.6 : 1 }}>{i + 1}</div>
        );
      })}
      <Eq x={1250} y={200} start={a(0, 0.3)} tex={T`2^{20}=1{,}048{,}576`} size={78} center />
      <Label x={1250} y={310} start={a(0, 0.4)} size={64} weight={900} color={GREY}>subsets</Label>
      <Tag x={1250} y={470} start={a(0, 2.4)} color={C.ink} size={84}>{'> 5000 or < 5000 ?'}</Tag>
      <Tag x={1030} y={640} start={a(0, 3.4)} color={VIO} soft={false} size={64}>more</Tag>
      <Tag x={1470} y={640} start={a(0, 4.0)} color={GRN} soft={false} size={64}>fewer</Tag>
    </>
  );
};

const Question: React.FC<{ scene: Scene; all?: boolean }> = ({ scene, all = false }) => {
  const a = (i: number, t = 0) => (all ? -30 : at(scene, i, t));
  const f = useCurrentFrame();
  return (
    <>
      <NumRows y={170} size={84} />
      <div style={{ position: 'absolute', left: 150, top: 370, width: 1620, fontSize: 60, fontWeight: 800, lineHeight: 1.3, textAlign: 'center', opacity: all ? 1 : ease(f, a(0, 0.3), 12) }}>
        How many subsets of <Tex tex={T`\{1,2,3,\dots,20\}`} size={60} />, including the <Mark on={a(1, 0.5)}>empty set</Mark>, have <Mark on={a(2, 0.4)}>no two different numbers</Mark> whose sum is divisible by 5?
      </div>
      <ChoiceRow y={650} start={(i) => (all ? -30 : i < 2 ? a(3, 0.05 + i * 0.4) : i < 4 ? a(4, 0.05 + (i - 2) * 0.45) : a(5, 0.1))} />
    </>
  );
};
const QuestionS: SceneComponent = ({ scene }) => <Question scene={scene} />;
const NameS: SceneComponent = ({ scene }) => <Question scene={scene} all />;

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: 150, width: 1620, fontSize: 58, fontWeight: 800, lineHeight: 1.3, textAlign: 'center' }}>
        <Mark on={a(0, 0.25)}>no two different numbers</Mark> whose sum is a <Mark on={a(0, 0.6)}>multiple of 5</Mark>
      </div>
      <Tag x={560} y={420} start={a(1, 0.2)} color={RED} size={72}>{'1 + 4 = 5 ✗'}</Tag>
      <Tag x={1360} y={420} start={a(1, 0.6)} color={OK} size={72}>{'1 + 6 = 7 ✓'}</Tag>
      <Label x={560} y={500} start={a(1, 0.35)} size={52} color={RED} weight={900}>can't both be in</Label>
      <Label x={1360} y={500} start={a(1, 0.72)} size={52} color={OK} weight={900}>can both be in</Label>
      <Tag x={960} y={680} start={a(2, 0.25)} color={VIO} size={72}>{'{ }  =  1 subset ✓'}</Tag>
      <div style={{ opacity: ease(f, a(2, 0.4), 10) * 0 }} />
    </>
  );
};

const PauseQ: React.FC<{ scene: Scene; q: React.ReactNode; choices: boolean }> = ({ scene, q, choices }) => (
  <>
    <Label x={960} y={choices ? 90 : 120} start={-14} w={1700} size={52} weight={800}>{q}</Label>
    {choices && <ChoiceRow y={225} start={() => -10} size={52} />}
    <Countdown scene={scene} seconds={5} x={960} y={choices ? 622 : 560} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <PauseQ scene={scene} choices q={<>Subsets of <Tex tex={T`\{1,\dots,20\}`} size={52} />, no two numbers with a sum divisible by 5?</>} />;
const Pause2: SceneComponent = ({ scene }) => <PauseQ scene={scene} choices={false} q={<>Subsets of <Tex tex={T`\{1,\dots,12\}`} size={52} />, no two numbers with a sum divisible by 6?</>} />;

// -- Solution 1: sort
const SolSort: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const fly0 = a(3, 0.04);
  const order = (n: number) => {
    const r = remOf(n);
    return r * 4 + slotOf(n);
  };
  const ringOf = (n: number): string | undefined => {
    if (f < a(1, 0.1) || f >= a(2, 0)) return undefined;
    if (n === 6 || n === 1) return GRN;
    if (n === 4) return VIO;
    return undefined;
  };
  return (
    <>
      <Boxes chips={false} start={fly0 - 10} g={0} />
      {range(20).map((i) => {
        const n = i + 1;
        const row = Math.floor(i / 10), col = i % 10;
        const gx = 960 - 4.5 * 150 + col * 150, gy = 300 + row * 100;
        const t0 = fly0 + order(n) * 5;
        const p = ease(f, t0, 24);
        const [tx, ty] = chipPos(n, 0);
        const x = gx + (tx - gx) * p, y = gy + (ty - gy) * p;
        const landed = p > 0.5;
        return <NumChip key={n} x={x} y={y} n={n} col={landed ? BCOL[remOf(n)] : GREY} ring={ringOf(n)} s={1 + 0.12 * Math.sin(Math.PI * p)} />;
      })}
      <Win from={a(1, 0.0)} to={a(2, 0.0)}>
        <Eq x={960} y={520} start={a(1, 0.25)} tex={T`6=1+5`} size={84} center />
        <Eq x={960} y={640} start={a(1, 0.6)} tex={T`1+4=5\qquad 6+4=10`} size={64} center color={GREY} />
      </Win>
      <Win from={a(2, 0.0)} to={a(3, 0.0)}>
        <Tag x={960} y={560} start={a(2, 0.2)} color={VIO} size={64}>{'only the remainder ÷ 5 matters'}</Tag>
      </Win>
      <Label x={960} y={680} start={a(3, 0.78)} size={64} color={GRN} weight={900}>4 numbers in each box</Label>
    </>
  );
};

// -- Solution 1: clash
const Clash: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = ease(f, a(5, 0.02), 30);
  const arcs = f < a(5, 0.02) + 6;
  const base = TOP + CARD_H + 5;
  const A14: P = [660, base], B14: P = [1560, base];
  const A23: P = [960, base], B23: P = [1260, base];
  const lab14 = arcPt(A14, B14, 150, 0.12);
  const lab23 = arcPt(A23, B23, 60, 0.5);
  const end0 = a(5, 0.02);
  // which pair of numbers is lit in the 1+4 clash
  const t14 = f < a(1, 0.34) ? 0 : f < a(1, 0.68) ? 1 : 2;
  const lit = f >= a(0, 0.3) && f < a(2, 0) ? (t14 === 0 ? [1, 4] : t14 === 1 ? [6, 9] : [11, 19]) : f >= a(2, 0.2) && f < a(3, 0) ? [2, 3] : f >= a(3, 0.2) && f < a(4, 0) ? [5, 10] : [];
  const chip = (n: number): ChipSt => (lit.includes(n) ? { ring: RED } : undefined);
  const txt14 = ['1 + 4 = 5', '6 + 9 = 15', '11 + 19 = 30'][t14];
  return (
    <>
      <Boxes g={g} chip={chip} />
      <Arc a={A14} b={B14} h={150} start={a(0, 0.15)} end={end0} />
      <Tag x={lab14[0]} y={lab14[1]} start={a(0, 0.35)} end={end0} color={RED}>{txt14}</Tag>
      <Arc a={A23} b={B23} h={60} start={a(2, 0.1)} end={end0} />
      <Tag x={lab23[0]} y={lab23[1]} start={a(2, 0.35)} end={end0} color={RED}>{'2 + 3 = 5'}</Tag>
      <Loop x={360} y={base} dir={1} start={a(3, 0.12)} end={end0} />
      <Tag x={360} y={790} start={a(3, 0.3)} end={end0} color={RED}>{'5 + 10 = 15'}</Tag>
      {[1, 2, 3, 4].map((r, k) => (
        <Frag key={r}>
          <Loop x={ROWX[r]} y={TOP} dir={-1} k={55} start={a(4, 0.1 + k * 0.1)} end={end0} color={OK} />
          <Tag x={ROWX[r]} y={146} start={a(4, 0.18 + k * 0.1)} end={end0} color={OK} size={48}>{`${r} + ${r} = ${2 * r}`}</Tag>
        </Frag>
      ))}
      {/* three rules, after the regroup */}
      <Win from={a(5, 0.3)}>
        {[[450, 'never 1‑box and\n4‑box together', 0.34, 500], [960, 'at most one\nmultiple of 5', 0.1, 420], [1470, 'never 2‑box and\n3‑box together', 0.62, 500]].map(([x, t, st, w], i) => (
          <Frag key={i}>
            <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
              <path d={`M ${(x as number) - (i === 1 ? 110 : 235)} 655 L ${(x as number) - (i === 1 ? 110 : 235)} 672 L ${(x as number) + (i === 1 ? 110 : 235)} 672 L ${(x as number) + (i === 1 ? 110 : 235)} 655`} fill="none" stroke={i === 1 ? GREY : i === 0 ? GRN : VIO} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, a(5, (st as number) + 0.15), 12)} />
            </svg>
            <Label x={x as number} y={690} start={a(5, (st as number) + 0.18)} w={w as number} size={52} weight={900} color={i === 1 ? '#6b7690' : i === 0 ? GRN : VIO}><span style={{ whiteSpace: 'pre-line' }}>{t as string}</span></Label>
          </Frag>
        ))}
      </Win>
    </>
  );
};

// -- Solution 1: the multiples of five
const SolZero: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const opts = ['{ }', '{5}', '{10}', '{15}', '{20}'];
  return (
    <>
      <Boxes op={(r) => (r === 0 ? 1 : 0.2)} glow={(r) => (r === 0 ? GREY : undefined)} chip={(n) => (n % 5 === 0 ? { ring: undefined } : undefined)} />
      {opts.map((o, i) => (
        <Tag key={i} x={620 + i * 180} y={690} start={a(1, 0.05 + i * 0.1)} color={i === 0 ? VIO : GREY} size={52}>{o}</Tag>
      ))}
      <Eq x={960} y={750} start={a(1, 0.6)} tex={T`1+4=5\text{ ways}`} size={68} center color={GRN} />
    </>
  );
};

// -- Solution 1: pick a side
const SolPair: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const panelOn = f >= a(0, 0.0) && f < a(6, 0);
  const op = (r: number) => (r === 1 || r === 4 ? 1 : f < a(1, 0) ? 0.2 : f < a(6, 0) ? 0 : r === 0 ? 0.35 : 1);
  const ringChip = (n: number): ChipSt => {
    if (f >= a(2, 0.15) && f < a(3, 0) && remOf(n) === 1) return { ring: GRN };
    if (f >= a(4, 0.1) && f < a(5, 0) && remOf(n) === 4) return { ring: '#2fb98d' };
    return undefined;
  };
  const PX = 800;
  return (
    <>
      <Boxes op={op} chip={ringChip} />
      <Tag x={450} y={700} start={a(0, 0.3)} end={a(5, 0)} color={VIO} size={52}>{'⇄  pick a side'}</Tag>
      {panelOn && f >= a(1, 0) && <Card x={780} y={190} w={1090} h={470} start={a(1, 0)} end={a(6, 0)} color={VIO} />}
      <Win from={a(1, 0)} to={a(6, 0)}>
        <Label x={PX} y={205} start={a(1, 0.2)} size={60} center={false} weight={900}>{'nothing: '}<span style={{ color: GRN }}>1</span></Label>
        {[1, 6, 11, 16].map((n, i) => (
          <div key={n} style={{ position: 'absolute', left: PX + i * 150, top: 290, width: 130, height: 76, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${GRN}`, background: '#fff', color: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, opacity: ease(f, a(2, 0.05 + i * 0.07), 8) }}>{n}</div>
        ))}
        <Eq x={PX + 650} y={285} start={a(2, 0.5)} tex={T`2^4=16`} size={72} color={GRN} />
        <Eq x={PX} y={405} start={a(3, 0.15)} tex={T`16-1=15`} size={72} />
        <Label x={PX + 490} y={398} start={a(3, 0.45)} w={560} size={48} color={RED} weight={800} center={false}>the empty pick is already counted</Label>
        {[4, 9, 14, 19].map((n, i) => (
          <div key={n} style={{ position: 'absolute', left: PX + i * 150, top: 540, width: 130, height: 76, boxSizing: 'border-box', borderRadius: 18, border: `5px solid #5fd8b0`, background: '#fff', color: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, opacity: ease(f, a(4, 0.05 + i * 0.07), 8) }}>{n}</div>
        ))}
        <Eq x={PX + 650} y={535} start={a(4, 0.5)} tex={T`=15`} size={72} color={GRN} />
      </Win>
      <Win to={a(1, 0)}><Eq x={960} y={690} start={-10} tex={T`5\text{ ways}`} size={64} center color={GREY} /></Win>
      <Win from={a(6, 0)}><Eq x={960} y={690} start={a(6, 0)} tex={T`5\text{ ways}`} size={64} center color={GREY} /></Win>
      <Eq x={450} y={760} start={a(5, 0.3)} tex={T`1+15+15=31`} size={64} center color={GRN} />
      <Win from={a(6, 0.0)}>
        <Eq x={1470} y={760} start={a(6, 0.25)} tex={T`31`} size={72} center color={VIO} />
        <Label x={1470} y={690} start={a(6, 0.1)} size={48} color={GREY}>same steps</Label>
      </Win>
    </>
  );
};

// -- Solution 1: multiply
const SolMultiply: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const hit = lineEnd(scene, 3);
  return (
    <>
      <Win to={a(3, 0)}>
        <Boxes />
        <Eq x={450} y={655} start={-10} tex={T`31`} size={64} center color={GRN} />
        <Eq x={960} y={655} start={-10} tex={T`5`} size={64} center color={GREY} />
        <Eq x={1470} y={655} start={-10} tex={T`31`} size={64} center color={VIO} />
        <Eq x={705} y={655} start={a(1, 0.4)} tex={T`\times`} size={64} center />
        <Eq x={1215} y={655} start={a(1, 0.55)} tex={T`\times`} size={64} center />
        <Eq x={960} y={750} start={a(1, 0.65)} end={a(2, 0)} tex={T`5\times31\times31`} size={64} center />
        <Eq x={960} y={750} start={a(2, 0.05)} tex={T`31\times31=961\qquad 961\times5=4805`} size={60} center />
      </Win>
      <Win from={a(3, 0)}>
        <Boxes op={() => 0.15} />
        <div style={{ position: 'absolute', left: 960 - 330, top: 290, width: 660, height: 220, borderRadius: 40, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36, fontSize: 130, fontWeight: 900, transform: `scale(${pop(useCurrentFrame(), a(3, 0.15))})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          <span style={{ opacity: 0.85 }}>B</span>4805
        </div>
        <Confetti x={960} y={380} start={hit} seed={3} />
      </Win>
      <Chime start={hit} />
    </>
  );
};

// -- Solution 2
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const second = f >= a(4, 0);
  const op = (r: number) => (second ? (r === 0 ? 1 : r === 1 || r === 4 ? 0.2 : 0) : r === 1 || r === 4 ? 1 : 0);
  const cell = (x: number, y: number, w: number, txt: React.ReactNode, color: string, start: number, bg = '#fff') => (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 110, boxSizing: 'border-box', border: `5px solid ${color}`, borderRadius: 20, background: bg, color: color === RED ? RED : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, start, 10), transform: `scale(${0.9 + 0.1 * ease(f, start, 10)})` }}>{txt}</div>
  );
  return (
    <>
      <Boxes op={op} glow={(r) => (second && r === 0 ? GREY : undefined)} />
      <Win from={a(1, 0)} to={a(4, 0)}>
        <Card x={780} y={190} w={1090} h={520} start={a(1, 0)} color={VIO} />
        <Eq x={820} y={212} start={a(1, 0.35)} tex={T`8\text{ numbers}\to 2^8=256`} size={64} />
        {[['1-box: none', 1100, 0.1], ['1-box: some', 1440, 0.2]].map(([t, x, st]) => (
          <Label key={t as string} x={(x as number) + (x === 1100 ? 165 : 200)} y={290} start={a(2, st as number)} size={48} color={GRN} weight={900}>{t as string}</Label>
        ))}
        {[['4-box: none', 354], ['4-box: some', 479]].map(([t, y], i) => (
          <Label key={t as string} x={800} y={(y as number) + 18} start={a(2, 0.1 + i * 0.1)} size={48} color={'#2fb98d'} weight={900} center={false}>{t as string}</Label>
        ))}
        {cell(1100, 350, 330, '1', GRN, a(2, 0.4))}
        {cell(1440, 350, 400, '15', GRN, a(2, 0.5))}
        {cell(1100, 475, 330, '15', GRN, a(2, 0.5))}
        {cell(1440, 475, 400, '15 × 15 = 225', RED, a(2, 0.65), `${RED}18`)}
        <Eq x={820} y={610} start={a(3, 0.15)} tex={T`256-225=31`} size={64} />
        <Label x={1330} y={612} start={a(3, 0.6)} size={60} color={OK} weight={900} center={false}>{'✓ it matches'}</Label>
      </Win>
      <Win from={a(4, 0)} to={a(6, 0)}>
        <Eq x={1190} y={200} start={a(4, 0.15)} tex={T`2^4=16\text{ subsets}`} size={64} />
        <Label x={1190} y={300} start={a(4, 0.6)} size={52} color={RED} weight={900} center={false}>forbidden: 2 or more</Label>
        <Eq x={1190} y={395} start={a(5, 0.3)} tex={T`6+4+1=11`} size={72} color={RED} />
        <Label x={1190} y={490} start={a(5, 0.15)} size={48} color={GREY} weight={800} center={false} w={680}>6 pairs, 4 triples,<br />1 with all four</Label>
        <Eq x={1190} y={620} start={a(5, 0.62)} tex={T`16-11=5\ \checkmark`} size={72} color={OK} />
      </Win>
      <Win from={a(6, 0)}>
        <Boxes op={(r) => (r === 0 ? 1 : 0)} start={-10} />
        <Eq x={1190} y={620} start={-10} tex={T`16-11=5\ \checkmark`} size={72} color={OK} />
        <Label x={1190} y={250} start={a(6, 0.3)} w={680} size={52} color={VIO} weight={900} center={false}>use it when the forbidden picks are easy to count</Label>
      </Win>
    </>
  );
};

// -- Traps
const TrapCard: React.FC<{ x: number; w?: number; start: number; head: string; big: string; eq: string; children?: React.ReactNode }> = ({ x, w = 410, start, head, big, eq, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: 200, width: w, height: 540, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', transform: `scale(${p})`, opacity: ease(f, start, 6), textAlign: 'center', padding: '16px 8px' }}>
      <div style={{ fontSize: 48, fontWeight: 900, color: GREY }}>{head}</div>
      <div style={{ fontSize: 96, fontWeight: 900, color: RED, lineHeight: 1.2 }}>{big}</div>
      <div style={{ fontSize: 52, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>{eq}</div>
      <div style={{ marginTop: 14 }}>{children}</div>
    </div>
  );
};
const Note: React.FC<{ start: number; color?: string; children: React.ReactNode }> = ({ start, color = RED, children }) => {
  const f = useCurrentFrame();
  return <div style={{ fontSize: 48, fontWeight: 800, color, lineHeight: 1.2, opacity: ease(f, start, 10), marginTop: 6 }}>{children}</div>;
};
const Traps: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const xs = [245, 715, 1185, 1655];
  return (
    <>
      <Eq x={960} y={110} start={-10} tex={T`5\times31\times31=4805\ \checkmark`} size={56} center color={OK} />
      <TrapCard x={xs[0]} start={a(0, 0.05)} head="Choice A" big="4804" eq="4805 − 1">
        <Note start={a(0, 0.5)}>dropped { }</Note>
        <Note start={a(0, 0.7)} color={GREY}>(the empty set counts!)</Note>
      </TrapCard>
      <TrapCard x={xs[1]} start={a(1, 0.05)} head="Choice D" big="5120" eq="5 × 32 × 32">
        <Note start={a(1, 0.45)}>16 + 16 = 32</Note>
        <Note start={a(2, 0.2)} color={GREY}>empty pick counted twice</Note>
      </TrapCard>
      <TrapCard x={xs[2]} start={a(3, 0.05)} head="Choice C" big="4960" eq="5 × 31 × 32">
        <Note start={a(3, 0.5)}>the same slip in one pair</Note>
      </TrapCard>
      <TrapCard x={xs[3]} start={a(4, 0.05)} head="Choice E" big="15376" eq="16 × 31 × 31">
        <Note start={a(4, 0.5)} color={GREY}><Tex tex={T`2^4=16`} size={48} /> picks of multiples of 5</Note>
        <Note start={a(5, 0.5)}>{'5 + 10 = 15 ✗'}</Note>
      </TrapCard>
    </>
  );
};

// -- Variant
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={210} y={190} w={1500} h={300} start={a(0, 0.05)} color={VIO} />
      <div style={{ position: 'absolute', left: 250, top: 225, width: 1420, fontSize: 64, fontWeight: 800, lineHeight: 1.3, textAlign: 'center', opacity: ease(f, a(0, 0.15), 12) }}>
        Subsets of <Tex tex={T`\{1,2,\dots,12\}`} size={64} />: no two numbers add to a <Mark on={a(0, 0.7)}>multiple of 6</Mark>. How many?
      </div>
      <Tag x={960} y={620} start={a(1, 0.4)} color={VIO} soft={false} size={64}>check every box</Tag>
    </>
  );
};

// -- Variant solution (boxes grouped [1|5] [2|4] [0] [3])
const VBOX: Record<number, { x: number; nums: number[]; col: string }> = {
  1: { x: 250, nums: [1, 7], col: GRN },
  5: { x: 470, nums: [5, 11], col: '#5fd8b0' },
  2: { x: 730, nums: [2, 8], col: VIO },
  4: { x: 950, nums: [4, 10], col: '#a592ff' },
  0: { x: 1330, nums: [6, 12], col: GREY },
  3: { x: 1700, nums: [3, 9], col: '#f59f0a' },
};
const VTOP = 260, VH = 290;
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const hit = lineEnd(scene, 4);
  return (
    <>
      {[1, 5, 2, 4, 0, 3].map((r, k) => {
        const b = VBOX[r];
        return (
          <Frag key={r}>
            <div style={{ position: 'absolute', left: b.x - 100, top: VTOP, width: 200, height: VH, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: `6px solid ${b.col}`, opacity: ease(f, a(0, 0.05 + k * 0.05), 10), transform: `scale(${0.9 + 0.1 * pop(f, a(0, 0.05 + k * 0.05))})`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
              <div style={{ textAlign: 'center', fontSize: 48, fontWeight: 900, color: r === 0 ? '#6b7690' : b.col, marginTop: 12 }}>r = {r}</div>
            </div>
            {b.nums.map((n, i) => (
              <div key={n} style={{ opacity: ease(f, a(0, 0.12 + k * 0.05), 10) }}>
                <NumChip x={b.x} y={VTOP + 120 + i * 84} n={n} col={b.col} />
              </div>
            ))}
          </Frag>
        );
      })}
      <Arc a={[250, VTOP - 3]} b={[470, VTOP - 3]} h={-70} start={a(0, 0.55)} />
      <Tag x={360} y={150} start={a(0, 0.75)} color={RED}>{'1 + 5 = 6'}</Tag>
      <Arc a={[730, VTOP - 3]} b={[950, VTOP - 3]} h={-70} start={a(0, 0.7)} />
      <Tag x={840} y={150} start={a(0, 0.88)} color={RED}>{'2 + 4 = 6'}</Tag>
      <Loop x={1330} y={VTOP - 3} dir={-1} start={a(1, 0.55)} />
      <Tag x={1330} y={140} start={a(1, 0.7)} color={RED}>{'6 + 12 = 18'}</Tag>
      <Loop x={1700} y={VTOP - 3} dir={-1} start={a(1, 0.15)} />
      <Tag x={1700} y={140} start={a(1, 0.3)} color={RED} pulse={a(1, 0.3)}>{'3 + 3 = 6'}</Tag>
      <Eq x={1330} y={VTOP + VH + 30} start={a(2, 0.15)} tex={T`1+2=3`} size={60} center color={GREY} />
      <Label x={1330} y={VTOP + VH + 100} start={a(2, 0.2)} size={48} color={GREY}>3 ways</Label>
      <Eq x={1700} y={VTOP + VH + 30} start={a(2, 0.3)} tex={T`1+2=3`} size={60} center color={GREY} />
      <Label x={1700} y={VTOP + VH + 100} start={a(2, 0.35)} size={48} color={GREY}>3 ways</Label>
      <Label x={360} y={VTOP + VH + 100} start={a(3, 0.05)} size={44} color={GREY}>{'2² − 1 = 3'}</Label>
      <Label x={840} y={VTOP + VH + 100} start={a(3, 0.1)} size={44} color={GREY}>{'2² − 1 = 3'}</Label>
      <Eq x={360} y={VTOP + VH + 30} start={a(3, 0.2)} tex={T`1+3+3=7`} size={60} center color={GRN} />
      <Eq x={840} y={VTOP + VH + 30} start={a(3, 0.4)} tex={T`1+3+3=7`} size={60} center color={VIO} />
      <Eq x={960} y={700} start={a(4, 0.2)} tex={T`3\times3\times7\times7=441`} size={96} center color={OK} />
      <Chime start={hit} />
      <Confetti x={960} y={720} start={hit} seed={9} />
    </>
  );
};

// -- Recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const steps = ['sort by remainder', 'find the clashing boxes', 'count each group', 'multiply'];
  return (
    <>
      <Win to={a(1, 0)}>
        <Tag x={960} y={330} start={a(0, 0.15)} color={OK} soft={false} size={110}>{'< 5000  ✓  4805'}</Tag>
        <Label x={960} y={480} start={a(0, 0.5)} size={64} color={GREY} weight={900}>fewer than five thousand</Label>
      </Win>
      <Win from={a(1, 0)} to={a(2, 0)}>
        {steps.map((s, i) => (
          <Frag key={i}>
            <Tag x={960} y={210 + i * 135} start={a(1, 0.12 + i * 0.17)} color={i === 3 ? OK : VIO} size={56}>{`${i + 1}.  ${s}`}</Tag>
          </Frag>
        ))}
      </Win>
      <SignOff start={a(2, 0.1)} text="Keep exploring!" />
      <div style={{ ...fadeUp(f, 0), display: 'none' }} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: QuestionS,
  name: NameS,
  asked: Asked,
  try1: Pause1,
  'sol1-sort': SolSort,
  'sol1-clash': Clash,
  'sol1-zero': SolZero,
  'sol1-pair': SolPair,
  'sol1-multiply': SolMultiply,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the five grouped remainder boxes with the clashes in red. No counts, no answer.
export const Thumb: React.FC = () => {
  const W = 108, H = 430, TY = 70;
  const bx: Record<number, number> = { 1: 62, 4: 178, 0: 320, 2: 462, 3: 578 };
  const base = TY + H + 4;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['More Than', <span key="a"><span style={{ color: RED }}>5,000</span>?</span>]}>
      <svg width={640} height={640} viewBox="0 0 640 640">
        {[1, 4, 0, 2, 3].map((r) => (
          <g key={r}>
            <rect x={bx[r] - W / 2} y={TY} width={W} height={H} rx={20} fill="#fff" stroke={BCOL[r]} strokeWidth={6} />
            {BNUMS[r].map((n, k) => (
              <text key={n} x={bx[r]} y={TY + 124 + k * 88} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={54} fill="#333">{n}</text>
            ))}
            <text x={bx[r]} y={TY + 46} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={46} fill={r === 0 ? '#6b7690' : BCOL[r]}>{r}</text>
          </g>
        ))}
        <path d={`M ${bx[1]} ${base} Q ${(bx[1] + bx[4]) / 2} ${base + 150} ${bx[4]} ${base}`} fill="none" stroke={RED} strokeWidth={14} strokeLinecap="round" />
        <path d={`M ${bx[2]} ${base} Q ${(bx[2] + bx[3]) / 2} ${base + 150} ${bx[3]} ${base}`} fill="none" stroke={RED} strokeWidth={14} strokeLinecap="round" />
        <path d={`M ${bx[0] - 34} ${base} C ${bx[0] - 70} ${base + 130}, ${bx[0] + 70} ${base + 130}, ${bx[0] + 34} ${base}`} fill="none" stroke={RED} strokeWidth={14} strokeLinecap="round" />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
