import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Bar, caught, Choices5, Chip, cnt, CHIME, col, type DotFn, FULL, GRN, Lbl, LINE, kf, Plot, QCard, RED, RightAngle, Seg, TexAt, TICK, Txt, VIO, win, X, Y, yl, ZOOM } from './parts';

const L = at;
const ringed = (x: number, y: number) => Math.abs(3 * x + 4 * y) === 5;
export const allGreen: DotFn = (x, y) => (caught(x, y) ? { c: GRN, ring: ringed(x, y) } : undefined);

/** Bands (groups of four columns) + the count under each column of the full plot. */
export const Counts: React.FC<{ from: number; to: number; hi?: number; o?: number; front?: boolean }> = ({ from, to, hi = 0, o = 1, front }) => {
  const f = useCurrentFrame();
  const c = FULL;
  const mid = (from + to) / 2;
  if (front) {
    return (
      <>
        {range(21).map((i) => {
          const x = i - 10;
          const two = cnt(x) === 2;
          // columns 0..10 first, then -1..-10
          const st = x >= 0 ? from + ((mid - from) * x) / 11 : mid + ((to - mid) * (-x - 1)) / 10;
          const o2 = ease(f, st, 8) * o;
          const cy = Y(c, yl(x) - 1.95) + 10;
          return (
            <g key={x}>
              {o2 > 0.01 && <circle cx={X(c, x)} cy={cy - 14} r={19} fill="#f6f7fb" opacity={o2} />}
              <Txt x={X(c, x)} y={cy} o={o2} size={40} color={two ? RED : C.ink}>{cnt(x)}</Txt>
            </g>
          );
        })}
      </>
    );
  }
  return (
    <>
      {range(6).map((i) => {
        const g = i - 3;
        const a = Math.max(-10.5, 4 * g - 0.5), b = Math.min(10.5, 4 * g + 3.5);
        return <rect key={g} x={X(c, a)} y={100} width={c.s * (b - a)} height={740} fill={g % 2 === 0 ? VIO : GRN} opacity={0.1 * o * ease(f, from, 12)} />;
      })}
      {range(21).map((i) => {
        const x = i - 10;
        return hi > 0 && [2, 6, 10, -2, -6, -10].includes(x) && <rect key={x} x={X(c, x) - 19} y={100} width={38} height={740} fill={RED} opacity={0.16 * hi} />;
      })}
    </>
  );
};

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const xb = kf(f, [[0, -6], [L(scene, 0, 0.12), -6], [L(scene, 0, 0.5), 0], [L(scene, 0, 0.6), 0], [L(scene, 0, 0.95), 5], [scene.frames, 5]]);
  const c = FULL;
  return (
    <>
      <Plot c={c} xl strip={0.6}>
        <Bar c={c} x={xb} lo={yl(xb) - 1.25} hi={yl(xb) + 1.25} w={22} />
        <Txt x={X(c, xb) + 34} y={Y(c, yl(xb) + 1.25) - 4} anchor="start" size={40} color={VIO} o={ease(f, 10, 12)}>same height</Txt>
      </Plot>
      <Chip x={980} y={300} color={VIO} size={64} start={L(scene, 1, 0.1)}>same number?</Chip>
      <Chip x={980} y={440} color={VIO} size={64} start={L(scene, 1, 0.45)}>not the same?</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = FULL;
  const pulse = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - L(scene, 1, 0.3)) / 40)));
  const glow = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - L(scene, 2, 0.5)) / 40)));
  return (
    <>
      <Plot c={c} xl strip={0.6 + 0.4 * glow} glow={glow} lineW={6 + 4 * glow}>
        {pulse > 0 && range(21).flatMap((i) => range(19).map((j) => <circle key={`${i},${j}`} cx={X(c, i - 10)} cy={Y(c, j - 9)} r={c.r + 7 * pulse} fill="none" stroke={VIO} strokeWidth={3} opacity={0.9 * pulse} />))}
      </Plot>
      <QCard x={930} y={100} w={950} sweeps={[L(scene, 1, 0.3), L(scene, 1, 0.65), L(scene, 2, 0.25), L(scene, 2, 0.7)]} />
      <Choices5 x={930} y={470} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = FULL;
  const fill = ease(f, L(scene, 0, 0.05), 24);
  const glow = fill * (1 - ease(f, L(scene, 1, 0), 10));
  const g = ease(f, L(scene, 1, 0.05), Math.round(scene.lines[1].frames * 0.7));
  return (
    <>
      <Plot c={c} xl strip={0.6 + 0.4 * fill} glow={glow}>
        {range(21).map((i) => i / 20 <= g && <line key={i} x1={X(c, i - 10)} y1={100} x2={X(c, i - 10)} y2={840} stroke={VIO} strokeWidth={2.5} opacity={0.45} />)}
        <g opacity={ease(f, L(scene, 0, 0.45), 12)}>
          <line x1={X(c, 0)} y1={Y(c, 0)} x2={X(c, 0.6)} y2={Y(c, 0.8)} stroke={C.ink} strokeWidth={5} />
          <RightAngle at={[X(c, 0.6), Y(c, 0.8)]} d1={[-3, 4]} d2={[-4, -3]} size={14} o={1} w={3} />
          <Txt x={X(c, 0.6) + 26} y={Y(c, 0.8) - 8} size={46} color={C.ink}>1</Txt>
        </g>
      </Plot>
      <TexAt x={960} y={300} w={900} size={72} start={L(scene, 1, 0.5)} tex={'10+1+10=21'} />
      <Lbl x={960} y={430} size={56} color={VIO} start={L(scene, 1, 0.6)}>21 columns</Lbl>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Plot c={FULL} xl />
    <QCard x={930} y={90} w={950} size={42} />
    <Choices5 x={930} y={400} w={480} size={46} />
    <Countdown scene={scene} seconds={5} x={1620} y={600} tick={TICK} />
  </>
);

// ============================================================ sol1-reach
const R = (x: number, y: number): [number, number] => [760 + 150 * x, 690 - 150 * y];
export const Sol1Reach: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = FULL;
  const sw = L(scene, 0, 0.55), back = L(scene, 6, 0);
  const pOn = 1 - ease(f, sw, 12);
  const tOn = win(f, sw, back);
  const qOn = ease(f, back, 12);
  const V = R(0, 0), A = R(0, 3), B = R(-4, 3), P = R(0, 1.25), F = R(-0.6, 0.45);
  const d = (t: number, dur = 22) => ease(f, t, dur);
  const flash = (a: number, b: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / (b - a))));
  const f1 = flash(L(scene, 5, 0.05), L(scene, 5, 0.4)), f2 = flash(L(scene, 5, 0.45), L(scene, 5, 0.85));
  const five = f > L(scene, 5, 0.8);
  const poly = [R(-3.2, 3.65), R(0.8, 0.65), R(0.8, -0.6), R(-3.2, 2.4)].map((p) => p.join(',')).join(' ');
  const edgeA = R(-3.2, 3.65), edgeB = R(0.8, 0.65), lineA = R(-3.2, 2.4), lineB = R(0.8, -0.6);
  const arc = ease(f, L(scene, 4, 0.1), 16);
  const pulse = 1 + 0.5 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - L(scene, 4, 0.5)) / 24)));
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: pOn * (1 - qOn) }}>
        <Plot c={c} xl>
          <Bar c={c} x={-4} lo={yl(-4) - 1.25} hi={yl(-4) + 1.25} w={22} o={ease(f, 20, 14)} />
          <Txt x={X(c, -4) + 28} y={Y(c, 3.6)} anchor="start" size={44} color={VIO} o={ease(f, L(scene, 0, 0.2), 12)}>? up</Txt>
          <Txt x={X(c, -4) + 28} y={Y(c, 2.1)} anchor="start" size={44} color={VIO} o={ease(f, L(scene, 0, 0.3), 12)}>? down</Txt>
        </Plot>
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: tOn }}>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <defs><clipPath id="trc"><rect x={0} y={0} width={1000} height={860} /></clipPath></defs>
          <g clipPath="url(#trc)">
            <polygon points={poly} fill={C.primarySoft} />
            <Seg a={edgeA} b={edgeB} color={LINE} w={4} />
            <Seg a={lineA} b={lineB} color={LINE} w={7} />
            <Seg a={R(0, 0)} b={R(0, 1.25)} t={d(L(scene, 0, 0.7))} color={VIO} w={5} dash="10 8" />
            {/* small triangle */}
            <Seg a={P} b={F} t={d(L(scene, 1, 0.1))} color={VIO} w={8} />
            <Seg a={V} b={P} t={d(L(scene, 2, 0.1))} color={VIO} w={8} />
            {/* big triangle */}
            <Seg a={P} b={A} t={d(L(scene, 3, 0.05))} color={C.ink} w={7} />
            <Seg a={A} b={B} t={d(L(scene, 3, 0.2))} color={C.ink} w={7} />
            <Seg a={B} b={V} t={d(L(scene, 3, 0.35))} color={C.ink} w={7} />
            <Seg a={A} b={B} t={f1} color={C.amber} w={16} o={f1} />
            <Seg a={F} b={P} t={f1} color={C.amber} w={16} o={f1} />
            <Seg a={B} b={V} t={f2} color={C.amber} w={16} o={f2} />
            <Seg a={V} b={P} t={f2} color={C.amber} w={16} o={f2} />
            <RightAngle at={F} d1={[P[0] - F[0], P[1] - F[1]]} d2={[V[0] - F[0], V[1] - F[1]]} size={26 * pulse} o={d(L(scene, 1, 0.5), 8)} color={RED} />
            <RightAngle at={A} d1={[0, 1]} d2={[-1, 0]} size={30 * pulse} o={d(L(scene, 3, 0.6), 8)} color={RED} />
            <path d={`M ${V[0]} ${V[1] - 90} A 90 90 0 0 0 ${V[0] - 72} ${V[1] - 54}`} fill="none" stroke={C.amber} strokeWidth={8} opacity={arc} />
            <circle cx={V[0]} cy={V[1]} r={10} fill={LINE} />
            <circle cx={P[0]} cy={P[1]} r={10} fill={VIO} />
            <circle cx={F[0]} cy={F[1]} r={9} fill={LINE} />
            <Txt x={V[0] + 28} y={V[1] + 16} anchor="start" size={44} o={d(L(scene, 0, 0.7), 8)}>V</Txt>
            <Txt x={P[0] + 24} y={P[1] - 24} anchor="start" size={44} o={d(L(scene, 2, 0.1), 8)}>P</Txt>
            <Txt x={F[0] - 26} y={F[1] + 44} anchor="end" size={44} o={d(L(scene, 1, 0.1), 8)}>F</Txt>
            <Txt x={A[0] + 24} y={A[1] - 16} anchor="start" size={44} o={d(L(scene, 3, 0.3), 8)}>A</Txt>
            <Txt x={B[0] - 20} y={B[1] - 16} anchor="end" size={44} o={d(L(scene, 3, 0.5), 8)}>B</Txt>
            <Txt x={683} y={540} size={52} color={VIO} o={d(L(scene, 1, 0.5), 8)}>1</Txt>
            <Txt x={790} y={612} anchor="start" size={52} color={VIO} o={d(L(scene, 2, 0.3), 8) * (five ? 0 : 1)}>?</Txt>
            <Txt x={790} y={612} anchor="start" size={52} color={VIO} o={five ? d(L(scene, 5, 0.8), 8) : 0}>5/4</Txt>
            <Txt x={790} y={340} anchor="start" size={52} o={d(L(scene, 3, 0.55), 8)}>3</Txt>
            <Txt x={460} y={205} size={52} o={d(L(scene, 3, 0.7), 8)}>4</Txt>
            <Txt x={433} y={510} size={52} o={d(L(scene, 3, 0.85), 8)}>5</Txt>
          </g>
        </svg>
        <Chip x={1010} y={150} color={C.ink} size={52} start={L(scene, 3, 0.55)}>3 – 4 – 5 triangle</Chip>
        <Chip x={1010} y={290} color={C.amber} size={56} start={L(scene, 4, 0.2)} solid>same shape</Chip>
        <TexAt x={1010} y={420} size={64} start={L(scene, 5, 0.15)} tex={'4\\to 1\\ (\\div 4)'} />
        <TexAt x={1010} y={540} size={64} start={L(scene, 5, 0.5)} tex={'5\\to \\dfrac54\\ (\\div 4)'} />
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: qOn }}>
        <Plot c={c} xl>
          <Bar c={c} x={-4} lo={yl(-4) - 1.25} hi={yl(-4) + 1.25} w={22} />
          <Txt x={X(c, -4) + 30} y={Y(c, 3.9)} anchor="start" size={48} color={VIO} o={ease(f, L(scene, 6, 0.3), 12)}>5/4 up</Txt>
          <Txt x={X(c, -4) + 30} y={Y(c, 2.3)} anchor="start" size={48} color={VIO} o={ease(f, L(scene, 6, 0.55), 12)}>5/4 down</Txt>
        </Plot>
      </div>
    </>
  );
};

// ============================================================ sol1-count
export const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = ZOOM;
  const t = (i: number, x: number) => L(scene, i, x);
  const on = [t(1, 0.4), t(3, 0.3), t(5, 0.1), t(6, 0.5)];
  const dot: DotFn = (x, y) => (x <= 3 && f >= on[x] && caught(x, y) ? { c: GRN, ring: ringed(x, y) } : undefined);
  const b = (i: number, a: number) => ease(f, a, 12);
  const tick2 = ease(f, t(4, 0.3), 12), far = ease(f, t(5, 0.1), 12);
  const rows = [t(1, 0.7), t(3, 0.5), t(5, 0.6), t(6, 0.7)];
  const cn = ['3', '3', '2', '3'];
  const last = ease(f, t(7, 0.2), 12);
  const tb = ease(f, t(1, 0.5), 14);
  return (
    <>
      <Plot c={c} dot={dot}>
        {range(4).map((x) => <Txt key={x} x={X(c, x)} y={140} size={40} color={C.muted} o={1}>{`x=${x}`}</Txt>)}
        {range(6).map((j) => <Txt key={j} x={150} y={Y(c, j - 4) + 16} anchor="end" size={48} color={C.muted}>{j - 4}</Txt>)}
        <Bar c={c} x={0} lo={-1.25} hi={1.25} o={b(0, t(1, 0.1))} />
        <Bar c={c} x={1} lo={-2} hi={0.5} o={b(1, t(2, 0.5))} />
        <Bar c={c} x={2} lo={-2.75} hi={-0.25} o={b(2, t(5, 0.4))} />
        <Bar c={c} x={3} lo={-3.5} hi={-1} o={b(3, t(6, 0.35))} />
        <Seg a={[X(c, 2), Y(c, -1.5)]} b={[X(c, 2), Y(c, -1)]} color={VIO} w={8} o={tick2 * (1 - far)} />
        <Seg a={[X(c, 2), Y(c, -1.5)]} b={[X(c, 2), Y(c, -2)]} color={VIO} w={8} o={tick2 * (1 - far)} />
        <Txt x={X(c, 2) - 24} y={Y(c, -1.25) + 14} anchor="end" size={48} color={VIO} o={tick2 * (1 - far)}>1/2</Txt>
        <Txt x={X(c, 2) - 24} y={Y(c, -1.75) + 14} anchor="end" size={48} color={VIO} o={tick2 * (1 - far)}>1/2</Txt>
        <Seg a={[X(c, 2), Y(c, -1.5)]} b={[X(c, 2), Y(c, 0)]} color={C.muted} w={7} dash="10 8" o={far} />
        <Seg a={[X(c, 2), Y(c, -1.5)]} b={[X(c, 2), Y(c, -3)]} color={C.muted} w={7} dash="10 8" o={far} />
        <Txt x={X(c, 2) + 30} y={Y(c, -0.55) + 14} anchor="start" size={48} color={C.muted} o={far}>3/2</Txt>
        <Txt x={X(c, 2) + 30} y={Y(c, -2.6) + 14} anchor="start" size={48} color={C.muted} o={far}>3/2</Txt>
        {range(4).map((x) => <Txt key={x} x={X(c, x)} y={800} size={52} color={x === 2 ? RED : GRN} o={last * ease(f, t(7, 0.25 + 0.15 * x), 8)}>{cn[x]}</Txt>)}
      </Plot>
      <div style={{ position: 'absolute', left: 1540, top: 100, width: 340, height: 460, background: '#fff', borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: tb }} />
      <Lbl x={1580} y={118} size={46} color={C.muted} start={t(1, 0.5)}>x</Lbl>
      <Lbl x={1710} y={118} size={46} color={C.muted} start={t(1, 0.5)}>dots</Lbl>
      {range(4).map((i) => (
        <div key={i}>
          <Lbl x={1580} y={200 + 85 * i} size={56} start={rows[i]}>{i}</Lbl>
          <Lbl x={1730} y={200 + 85 * i} size={56} color={i === 2 ? RED : GRN} start={rows[i]}>{cn[i]}</Lbl>
        </div>
      ))}
      <TexAt x={800} y={130} w={700} size={52} start={t(0, 0.3)} end={t(2, 0)} tex={'x=0:\\ \\text{line at } 0'} />
      <TexAt x={800} y={110} w={700} size={52} start={t(2, 0.1)} end={t(4, 0)} tex={'x=1:\\ \\text{line at } -\\dfrac34'} />
      <TexAt x={800} y={290} w={700} size={56} start={t(2, 0.45)} end={t(4, 0)} tex={'-\\dfrac34-\\dfrac54=-2'} />
      <TexAt x={800} y={460} w={700} size={56} start={t(2, 0.75)} end={t(4, 0)} tex={'-\\dfrac34+\\dfrac54=\\dfrac12'} />
      <Chip x={800} y={650} color={GRN} size={46} start={t(3, 0.45)} end={t(4, 0)}>at most 1: the edge counts</Chip>
      <TexAt x={800} y={110} w={700} size={52} start={t(4, 0.1)} end={t(6, 0)} tex={'x=2:\\ \\text{line at } -\\dfrac32'} />
      <TexAt x={800} y={290} w={700} size={60} start={t(5, 0.5)} end={t(6, 0)} tex={`${col(RED, '\\dfrac32')}>\\dfrac54`} />
      <Chip x={800} y={450} color={RED} size={46} start={t(5, 0.6)} end={t(6, 0)}>too far</Chip>
      <TexAt x={800} y={110} w={700} size={52} start={t(6, 0.1)} end={t(7, 0)} tex={'x=3:\\ \\text{line at } -\\dfrac94'} />
      <TexAt x={800} y={290} w={700} size={56} start={t(6, 0.3)} end={t(7, 0)} tex={'-\\dfrac94+\\dfrac54=-1'} />
      <Chip x={800} y={450} color={GRN} size={46} start={t(6, 0.5)} end={t(7, 0)}>edge dot counts</Chip>
      <Lbl x={800} y={200} size={52} color={C.muted} start={t(7, 0.05)}>four bars, the same height</Lbl>
      <Chip x={800} y={380} color={RED} size={60} start={t(7, 0.6)} solid>not the same!</Chip>
    </>
  );
};

// ============================================================ sol1-pattern
export const Sol1Pattern: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => L(scene, i, x);
  const sw = t(2, 0);
  const z = 1 - ease(f, sw, 10);
  const c = ZOOM;
  const g = ease(f, t(1, 0.15), 55);
  const c4 = f >= t(1, 0.85);
  const dot: DotFn = (x, y) => ((x <= 3 || (x === 4 && c4)) && caught(x, y) ? { c: GRN, ring: ringed(x, y) } : undefined);
  const hi = ease(f, t(3, 0.1), 12);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: z }}>
        <Plot c={c} dot={dot}>
          {range(5).map((x) => <Txt key={x} x={X(c, x)} y={140} size={40} color={C.muted}>{`x=${x}`}</Txt>)}
          {range(6).map((j) => <Txt key={j} x={150} y={Y(c, j - 4) + 16} anchor="end" size={48} color={C.muted}>{j - 4}</Txt>)}
          <Bar c={c} x={0} lo={-1.25} hi={1.25} />
          {g > 0 && g < 1 && <Bar c={c} x={4 * g} lo={-3 * g - 1.25} hi={-3 * g + 1.25} />}
          <Bar c={c} x={4} lo={-4.25} hi={-1.75} o={c4 ? 1 : 0} />
        </Plot>
        <TexAt x={800} y={130} w={800} size={52} start={t(0, 0.3)} tex={'x=4:\\ \\text{line at } -3'} />
        <Chip x={800} y={300} color={VIO} size={52} start={t(1, 0.25)}>4 right, 3 down</Chip>
        <Chip x={800} y={430} color={GRN} size={52} start={t(1, 0.9)} solid>same count: 3</Chip>
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - z }}>
        <Plot c={FULL} xl dot={allGreen} back={<Counts from={t(2, 0.05)} to={t(2, 0.95)} hi={hi} />}>
          <Counts front from={t(2, 0.05)} to={t(2, 0.95)} />
        </Plot>
        <TexAt x={960} y={200} w={900} size={64} start={t(3, 0.3)} tex={'2,\\ 6,\\ 10'} />
        <TexAt x={960} y={320} w={900} size={64} start={t(3, 0.6)} tex={'-2,\\ -6,\\ -10'} />
        <Chip x={960} y={450} color={RED} size={56} start={t(3, 0.85)} solid>6 columns</Chip>
      </div>
    </>
  );
};

// ============================================================ sol1-answer
export const Sol1Answer: SceneComponent = ({ scene }) => (
  <>
    <Plot c={FULL} xl dot={allGreen} back={<Counts from={0} to={1} hi={ease(useCurrentFrame(), at(scene, 1, 0.1), 12)} />}>
      <Counts front from={0} to={1} />
    </Plot>
    <TexAt x={960} y={140} w={800} size={72} start={at(scene, 0, 0.45)} tex={'21\\times 3=63'} />
    <Lbl x={960} y={250} size={44} color={C.muted} start={at(scene, 0, 0.6)}>if every column had 3</Lbl>
    <TexAt x={960} y={400} w={800} size={72} start={at(scene, 1, 0.4)} tex={'63-6=\\phantom{57}'} />
    <TexAt x={960} y={400} w={800} size={72} start={at(scene, 1, 0.7)} tex={`\\phantom{63-6=}${col(GRN, '57')}`} />
    <Answer x={1600} y={560} value="C" start={at(scene, 1, 1)} chime={CHIME} />
  </>
);
