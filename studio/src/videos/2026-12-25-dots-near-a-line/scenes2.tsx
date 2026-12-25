import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Bar, caught, Chip, CHIME, col, type DotFn, FULL, GRN, Lbl, LINE, Plot, QCard, RED, Seg, TexAt, TICK, Txt, VFULL, VIO, VZOOM, X, Y, yl, ZOOM, win, type Cfg } from './parts';
import { allGreen } from './scenes1';

const L = at;
const ringed = (x: number, y: number) => Math.abs(3 * x + 4 * y) === 5;
const flash = (f: number, a: number, b: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / (b - a))));

const Arr: React.FC<{ a: [number, number]; b: [number, number]; color: string; o?: number; t?: number }> = ({ a, b, color, o = 1, t = 1 }) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
  const e: [number, number] = [a[0] + dx * t, a[1] + dy * t];
  return (
    <g opacity={o} stroke={color} strokeWidth={7} strokeLinecap="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} />
      {t > 0.05 && <path d={`M ${e[0] - ux * 22 - uy * 13} ${e[1] - uy * 22 + ux * 13} L ${e[0]} ${e[1]} L ${e[0] - ux * 22 + uy * 13} ${e[1] - uy * 22 - ux * 13}`} />}
    </g>
  );
};

// ============================================================ sol2-totals
export const Sol2Totals: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = FULL;
  const t = (i: number, x: number) => L(scene, i, x);
  const ex = ease(f, t(0, 0.4), 12);
  const dot: DotFn = (x, y) => (x === 1 && y === 0 && ex > 0 ? { c: VIO, ring: true } : undefined);
  return (
    <>
      <Plot c={c} xl dot={dot}>
        {ex > 0 && <Txt x={X(c, 1) + 20} y={Y(c, 0) - 18} anchor="start" size={48} color={VIO} o={ex}>(1, 0)</Txt>}
        <Txt x={X(c, 4)} y={Y(c, -5.2)} size={40} color={LINE} o={ease(f, t(1, 0.1), 12)}>total 0</Txt>
        <Arr a={[X(c, -2), Y(c, 1.5)]} b={[X(c, -2), Y(c, 2.75)]} color={VIO} o={ease(f, t(1, 0.4), 8)} t={ease(f, t(1, 0.4), 20)} />
        <Txt x={X(c, -2) + 18} y={Y(c, 2.1) + 12} anchor="start" size={48} color={VIO} o={ease(f, t(1, 0.6), 10)}>5/4</Txt>
        <Txt x={X(c, -8)} y={Y(c, 7.2) - 28} size={40} color={LINE} o={ease(f, t(2, 0.15), 12)}>total 5</Txt>
        <Txt x={X(c, 8)} y={Y(c, -8.2)} size={40} color={LINE} o={ease(f, t(2, 0.4), 12)}>total −5</Txt>
      </Plot>
      <TexAt x={960} y={130} w={900} size={64} start={t(0, 0.1)} tex={`\\text{total}=3x+4y`} />
      <TexAt x={960} y={250} w={900} size={60} start={t(0, 0.45)} tex={'(1,0):\\ 3\\cdot1+4\\cdot0=3'} />
      <TexAt x={960} y={380} w={900} size={60} start={t(1, 0.3)} tex={'4\\times\\dfrac54=5'} />
      {range(11).map((i) => {
        const o = ease(f, t(3, 0.1 + 0.07 * i), 8);
        return (
          <div key={i} style={{ position: 'absolute', left: 950 + i * 84, top: 580, width: 76, textAlign: 'center', opacity: o, fontSize: 42, fontWeight: 900, background: Math.abs(i - 5) === 5 ? C.primarySoft : '#fff', border: `4px solid ${Math.abs(i - 5) === 5 ? LINE : C.line}`, borderRadius: 18, padding: '4px 0', boxSizing: 'border-box' }}>{i - 5 < 0 ? `−${5 - i}` : i - 5}</div>
        );
      })}
      <Lbl x={960} y={680} size={44} color={C.muted} start={t(3, 0.3)}>only eleven totals</Lbl>
    </>
  );
};

// ============================================================ sol2-lines
const Cells: React.FC<{ y: number; s: number; label: string; start: number; end?: number }> = ({ y, s, label, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 950, top: y, opacity: o }}>
      <div style={{ fontSize: 44, fontWeight: 900, color: VIO, marginBottom: 6 }}>{label}</div>
      <div style={{ display: 'flex' }}>
        {range(21).map((i) => {
          const x = i - 10, on = (((x - s) % 4) + 4) % 4 === 0 && x >= s;
          return (
            <div key={i} style={{ width: 44, height: 44, boxSizing: 'border-box', border: `2px solid ${C.line}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {on && <div style={{ width: 26, height: 26, borderRadius: 13, background: VIO }} />}
            </div>
          );
        })}
      </div>
      <div style={{ position: 'relative', height: 36, fontSize: 30, fontWeight: 800, color: C.muted }}>
        <span style={{ position: 'absolute', left: 0 }}>−10</span>
        <span style={{ position: 'absolute', left: 10 * 44 + 8 }}>0</span>
        <span style={{ position: 'absolute', left: 20 * 44 - 10 }}>10</span>
      </div>
    </div>
  );
};

export const Sol2Lines: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = FULL;
  const t = (i: number, x: number) => L(scene, i, x);
  const [a, b] = c.lx;
  const kLine = (k: number, color: string, w: number, o: number) => (
    <line key={k} x1={X(c, a)} y1={Y(c, yl(a) + k / 4)} x2={X(c, b)} y2={Y(c, yl(b) + k / 4)} stroke={color} strokeWidth={w} opacity={o} strokeLinecap="round" />
  );
  const p0 = ease(f, t(0, 0.08), Math.round(scene.lines[0].frames * 0.85));
  const lit0 = f < t(1, 0) ? Math.min(10, Math.floor(p0 * 11)) - 5 : f < t(2, 0) ? null : f < t(3, 0) ? 0 : f < t(5, 0) ? -2 : null;
  const lit = f < t(0, 0.08) ? null : lit0;
  const dot: DotFn = (x, y) => {
    const k = 3 * x + 4 * y;
    if (f >= t(1, 0.15) && f < t(2, 0) && x >= 0 && x <= 3 && caught(x, y)) return { c: VIO };
    if (f >= t(2, 0.2) && f < t(3, 0) && k === 0 && (x === 0 || x === 4)) return { c: VIO, ring: true };
    if (f >= t(3, 0) && f < t(5, 0) && k === -2) return { c: VIO, ring: true };
    if (f >= t(5, 0.2) && x === -10 && (y === 7 || y === 8)) return { c: VIO, ring: true };
    return undefined;
  };
  const sp = ease(f, t(2, 0.5), 14);
  return (
    <>
      <Plot c={c} xl dot={dot} edge={1} back={<>{range(11).map((i) => kLine(i - 5, VIO, 2, 0.35))}{lit !== null && kLine(lit, VIO, 6, 1)}</>}>
        {f >= t(2, 0.2) && f < t(3, 0) && (
          <>
            <Arr a={[X(c, 0), Y(c, 0.7)]} b={[X(c, 4), Y(c, 0.7)]} color={C.amber} o={sp} t={sp} />
            <Arr a={[X(c, 4.5), Y(c, 0)]} b={[X(c, 4.5), Y(c, -3)]} color={C.amber} o={ease(f, t(2, 0.7), 8)} t={ease(f, t(2, 0.7), 18)} />
            <Txt x={X(c, 2)} y={Y(c, 0.7) - 18} size={40} color={C.amber} o={sp}>4 right</Txt>
            <Txt x={X(c, 4.5) + 18} y={Y(c, -1.5) + 12} anchor="start" size={40} color={C.amber} o={ease(f, t(2, 0.75), 10)}>3 down</Txt>
          </>
        )}
        {f >= t(5, 0.1) && <rect x={X(c, -10) - 20} y={100} width={40} height={740} fill={VIO} opacity={0.14} />}
      </Plot>
      <TexAt x={960} y={130} w={900} size={60} start={t(0, 0.1)} end={t(1, 0)} tex={`3x+4y=${(lit ?? -5) < 0 ? '-' + Math.abs(lit ?? 5) : (lit ?? 0)}`} />
      <TexAt x={960} y={130} w={900} size={56} start={t(1, 0.45)} end={t(2, 0)} tex={'0,\\ 4,\\ -4\\qquad 3,\\ -1,\\ -5'} />
      <TexAt x={960} y={230} w={900} size={56} start={t(1, 0.6)} end={t(2, 0)} tex={'2,\\ -2\\qquad 5,\\ 1,\\ -3'} />
      <Lbl x={960} y={340} size={48} color={C.muted} start={t(1, 0.7)} end={t(2, 0)}>eleven different totals</Lbl>
      <TexAt x={960} y={140} w={900} size={60} start={t(2, 0.45)} end={t(3, 0)} tex={'3\\times 4=12'} />
      <TexAt x={960} y={250} w={900} size={60} start={t(2, 0.75)} end={t(3, 0)} tex={'4\\times(-3)=-12'} />
      <Cells y={130} s={-10} label="6 dots" start={t(3, 0.3)} end={t(5, 0)} />
      <Cells y={290} s={-9} label="5 dots" start={t(4, 0.1)} end={t(5, 0)} />
      <Cells y={450} s={-8} label="5 dots" start={t(4, 0.4)} end={t(5, 0)} />
      <Cells y={610} s={-7} label="5 dots" start={t(4, 0.7)} end={t(5, 0)} />
      <TexAt x={960} y={130} w={900} size={56} start={t(5, 0.3)} tex={'3(-10)+4\\cdot7=-2'} />
      <TexAt x={960} y={230} w={900} size={56} start={t(5, 0.55)} tex={'3(-10)+4\\cdot8=2'} />
      {range(11).map((i) => {
        const tot = i - 5, two = Math.abs(tot) === 2;
        const o = ease(f, t(5, 0.65 + 0.025 * i), 8);
        return (
          <div key={i} style={{ position: 'absolute', left: 950 + i * 84, top: 400, width: 76, textAlign: 'center', opacity: o }}>
            <div style={{ fontSize: 42, fontWeight: 900, background: two ? 'rgba(123,97,255,0.16)' : '#fff', border: `4px solid ${two ? VIO : C.line}`, borderRadius: 18, padding: '4px 0', boxSizing: 'border-box' }}>{tot < 0 ? `−${-tot}` : tot}</div>
            <div style={{ fontSize: 48, fontWeight: 900, color: two ? VIO : C.muted, marginTop: 6 }}>{two ? 6 : 5}</div>
          </div>
        );
      })}
      <Lbl x={960} y={540} size={44} color={C.muted} start={t(5, 0.85)}>dots on each line</Lbl>
    </>
  );
};

// ============================================================ sol2-answer
export const Sol2Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => L(scene, i, x);
  const c = FULL;
  const [a, b] = c.lx;
  return (
    <>
      <Plot c={c} xl dot={allGreen} back={<>{range(11).map((i) => <line key={i} x1={X(c, a)} y1={Y(c, yl(a) + (i - 5) / 4)} x2={X(c, b)} y2={Y(c, yl(b) + (i - 5) / 4)} stroke={VIO} strokeWidth={2} opacity={0.35} />)}</>} />
      <TexAt x={960} y={130} w={900} size={68} start={t(0, 0.1)} tex={'9\\times5=45'} />
      <TexAt x={960} y={250} w={900} size={68} start={t(0, 0.3)} tex={'2\\times6=12'} />
      <TexAt x={960} y={370} w={900} size={68} start={t(0, 0.7)} tex={`45+12=${col(GRN, '57')}`} />
      <Answer x={1620} y={420} value="C" start={t(0, 1)} chime={CHIME} />
      <Chip x={960} y={600} color={VIO} size={46} start={t(1, 0.1)}>good picture → columns</Chip>
      <Chip x={960} y={710} color={LINE} size={46} start={t(1, 0.55)}>skip the drawing → totals</Chip>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = FULL;
  const t = (i: number, x: number) => L(scene, i, x);
  const twoCols = [2, 6, 10, -2, -6, -10];
  const cardWin = (i: number) => win(f, t(i, 0), i < 4 ? t(i + 1, 0) : undefined);
  const dot: DotFn = (x, y) => {
    if (f >= t(3, 0) && f < t(4, 0) && x === 10 && (y === -7 || y === -8)) return { c: VIO, ring: true };
    return caught(x, y) ? { c: GRN, ring: ringed(x, y) } : undefined;
  };
  const colHi = (x: number, color: string, o: number) => <rect key={`${x}-${color}`} x={X(c, x) - 20} y={100} width={40} height={740} fill={color} opacity={0.18 * o} />;
  const in0 = win(f, t(0, 0.1), t(1, 0)), in1 = win(f, t(1, 0.1), t(2, 0)), in4 = win(f, t(4, 0.1));
  const in3 = win(f, t(3, 0.05), t(4, 0));
  const cardTitle = (i: number, ch: string, v: string) => <Chip x={960} y={130} color={RED} size={56} start={t(i, 0.05)} end={i < 4 ? t(i + 1, 0) : undefined} solid>{`Choice ${ch} · ${v}`}</Chip>;
  void cardWin;
  return (
    <>
      <Plot c={c} xl dot={dot} back={<>
        {twoCols.map((x) => colHi(x, RED, in0))}
        {range(21).map((i) => (((i - 10) % 4) + 4) % 4 !== 2 && colHi(i - 10, VIO, in1))}
        {in3 > 0 && colHi(10, VIO, in3)}
        {twoCols.map((x) => (x > 0 ? colHi(x, VIO, in4) : colHi(x, C.amber, in4)))}
      </>}>
        {twoCols.map((x) => {
          const cx = X(c, x), cy = Y(c, yl(x));
          return <g key={x} opacity={in0} stroke={RED} strokeWidth={6} strokeLinecap="round"><path d={`M ${cx - 11} ${cy - 11} L ${cx + 11} ${cy + 11} M ${cx + 11} ${cy - 11} L ${cx - 11} ${cy + 11}`} /></g>;
        })}
        {range(5).map((i) => {
          const x0 = -10 + 4 * i, o = ease(f, t(2, 0.25 + 0.08 * i), 10) * (1 - ease(f, t(4, 0), 8));
          return <path key={i} d={`M ${X(c, x0 - 0.4)} ${134} L ${X(c, x0 - 0.4)} ${120} L ${X(c, x0 + 3.4)} ${120} L ${X(c, x0 + 3.4)} ${134}`} fill="none" stroke={VIO} strokeWidth={6} opacity={o} />;
        })}
        {twoCols.filter((x) => x < 0).map((x) => <Txt key={x} x={X(c, x)} y={Y(c, yl(x) + 1.25 + 0.75) + 10} size={46} color={C.amber} o={in4}>?</Txt>)}
      </Plot>
      {cardTitle(0, 'E', '63')}
      {cardTitle(1, 'A', '42')}
      {cardTitle(2, 'B', '55')}
      <Chip x={960} y={130} color={GRN} size={56} start={t(3, 0.05)} end={t(4, 0)} solid>Fix B: add column 10</Chip>
      {cardTitle(4, 'D', '60')}
      <TexAt x={960} y={270} w={900} size={92} start={t(0, 0.2)} end={t(1, 0)} tex={'21\\times 3=63'} />
      <TexAt x={960} y={270} w={900} size={92} start={t(1, 0.2)} end={t(2, 0)} tex={'21\\times 2=42'} />
      <TexAt x={960} y={270} w={900} size={92} start={t(2, 0.2)} end={t(3, 0)} tex={'5\\times 11=55'} />
      <TexAt x={960} y={270} w={900} size={92} start={t(3, 0.4)} end={t(4, 0)} tex={`55+2=${col(GRN, '57')}`} />
      <TexAt x={960} y={270} w={900} size={92} start={t(4, 0.2)} tex={'63-3=60'} />
      <Lbl x={960} y={430} size={46} color={C.muted} start={t(0, 0.5)} end={t(1, 0)}>six columns have only 2 dots</Lbl>
      <Lbl x={960} y={430} size={46} color={C.muted} start={t(1, 0.5)} end={t(2, 0)}>most columns catch 3</Lbl>
      <Chip x={960} y={430} color={RED} size={46} start={t(2, 0.6)} end={t(3, 0)}>that is only 20 columns</Chip>
      <Lbl x={960} y={430} size={46} color={C.muted} start={t(3, 0.55)} end={t(4, 0)}>column 10 adds 2 more</Lbl>
      <Lbl x={960} y={430} size={46} color={C.muted} start={t(4, 0.55)}>forget the left-side 2-dot columns</Lbl>
    </>
  );
};

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Plot c={VFULL} xl xv={[0, 10]} dot={() => undefined} />
    <QCard x={800} y={100} w={1080} size={46} variant />
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Plot c={VFULL} xl xv={[0, 10]} />
    <QCard x={800} y={90} w={1080} size={42} variant />
    <Countdown scene={scene} seconds={5} x={1400} y={680} tick={TICK} />
  </>
);

// ============================================================ variant-sol
const VZ = VZOOM;
export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => L(scene, i, x);
  const zoom = 1 - ease(f, t(3, 0), 10);
  const on = [t(1, 0.45), t(1, 0.7), t(2, 0.5), t(1, 0.85)];
  const dot: DotFn = (x, y) => (f >= on[x] && caught(x, y, 2) ? { c: GRN, ring: Math.abs(3 * x + 4 * y) === 10 } : undefined);
  const dotW: DotFn = (x, y) => (caught(x, y, 2) ? { c: f >= t(3, 0.2) && [2, 6, 10].includes(x) && f >= t(3, 0.2) ? GRN : GRN, ring: Math.abs(3 * x + 4 * y) === 10 } : undefined);
  const c = VFULL;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: zoom }}>
        <Plot c={VZ} dot={dot}>
          {range(4).map((x) => <Txt key={x} x={X(VZ, x)} y={140} size={38} color={C.muted}>{`x=${x}`}</Txt>)}
          {range(8).map((j) => <Txt key={j} x={150} y={Y(VZ, j - 5) + 16} anchor="end" size={48} color={C.muted}>{j - 5}</Txt>)}
          <Arr a={[X(VZ, 0) - 34, Y(VZ, 0)]} b={[X(VZ, 0) - 34, Y(VZ, 2.5)]} color={VIO} o={ease(f, t(0, 0.4), 8)} t={ease(f, t(0, 0.4), 18)} />
          <Arr a={[X(VZ, 0) - 34, Y(VZ, 0)]} b={[X(VZ, 0) - 34, Y(VZ, -2.5)]} color={VIO} o={ease(f, t(0, 0.55), 8)} t={ease(f, t(0, 0.55), 18)} />
          <Bar c={VZ} x={0} lo={-2.5} hi={2.5} o={ease(f, t(1, 0.1), 12)} />
          <Bar c={VZ} x={1} lo={-3.25} hi={1.75} o={ease(f, t(1, 0.6), 12)} />
          <Bar c={VZ} x={3} lo={-4.75} hi={0.25} o={ease(f, t(1, 0.8), 12)} />
          <Bar c={VZ} x={2} lo={-4} hi={1} o={ease(f, t(2, 0.4), 12)} />
        </Plot>
        <TexAt x={800} y={130} w={900} size={60} start={t(0, 0.2)} end={t(1, 0)} tex={'2\\times\\dfrac54=\\dfrac52'} />
        <TexAt x={800} y={130} w={900} size={56} start={t(1, 0.3)} end={t(2, 0)} tex={`x=0:\\ ${col(GRN, '5')}\\text{ dots}`} />
        <TexAt x={800} y={230} w={900} size={56} start={t(1, 0.65)} end={t(2, 0)} tex={`x=1:\\ ${col(GRN, '5')}\\text{ dots}`} />
        <TexAt x={800} y={330} w={900} size={56} start={t(1, 0.85)} end={t(2, 0)} tex={`x=3:\\ ${col(GRN, '5')}\\text{ dots}`} />
        <TexAt x={800} y={280} w={900} size={52} start={t(2, 0.15)} tex={'-\\dfrac32-\\dfrac52=-4'} />
        <TexAt x={800} y={450} w={900} size={52} start={t(2, 0.35)} tex={'-\\dfrac32+\\dfrac52=1'} />
        <TexAt x={800} y={630} w={900} size={56} start={t(2, 0.6)} tex={`x=2:\\ ${col(RED, '6')}\\text{ dots}`} />
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - zoom }}>
        <Plot c={c} xl xv={[0, 2, 6, 10]} dot={dotW} back={<>{[2, 6, 10].map((x, i) => <rect key={x} x={X(c, x) - 14} y={100} width={28} height={740} fill={VIO} opacity={0.2 * ease(f, t(3, 0.2 + 0.15 * i), 10)} />)}</>}>
          {[2, 6, 10].map((x, i) => <Txt key={x} x={X(c, x)} y={Y(c, yl(x) + 2.5) - 12} size={42} color={VIO} o={ease(f, t(3, 0.25 + 0.15 * i), 10)}>+1</Txt>)}
        </Plot>
        <TexAt x={800} y={160} w={900} size={60} start={t(3, 0.2)} tex={'x=2,\\ 6,\\ 10:\\ +1\\text{ each}'} />
        <TexAt x={800} y={290} w={900} size={72} start={t(4, 0.15)} tex={'11\\times5=55'} />
        <TexAt x={800} y={410} w={900} size={72} start={t(4, 0.55)} tex={'55+3=\\phantom{58}'} />
    <TexAt x={800} y={410} w={900} size={72} start={t(4, 0.85)} tex={`\\phantom{55+3=}${col(GRN, '58')}`} />
        <Answer x={1600} y={650} value="58" start={t(4, 1)} chime={CHIME} />
      </div>
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c: Cfg = ZOOM;
  const t = (i: number, x: number) => L(scene, i, x);
  const c4 = ease(f, t(0, 0.45), 12);
  const g = ease(f, t(0, 0.2), 28);
  const dot: DotFn = (x, y) => {
    const show = x === 0 || (x === 4 && c4 > 0.5) || ((x === 1 || x === 3) && f >= t(1, 0.05));
    return show && caught(x, y) ? { c: GRN, ring: ringed(x, y) && f >= t(1, 0.1) } : undefined;
  };
  return (
    <>
      <Plot c={c} dot={dot}>
        {range(5).map((x) => <Txt key={x} x={X(c, x)} y={140} size={40} color={C.muted}>{`x=${x}`}</Txt>)}
        <Bar c={c} x={0} lo={-1.25} hi={1.25} />
        <Bar c={c} x={4} lo={-4.25} hi={-1.75} o={c4} />
        {g > 0 && g < 1 && <Bar c={c} x={4 * g} lo={-3 * g - 1.25} hi={-3 * g + 1.25} o={0.6} />}
        {[[1, -2], [3, -1]].map(([x, y]) => <circle key={x} cx={X(c, x)} cy={Y(c, y)} r={32} fill="none" stroke={GRN} strokeWidth={6} opacity={ease(f, t(1, 0.1), 10) * (0.6 + 0.4 * flash(f, t(1, 0.1), t(1, 0.6)))} />)}
      </Plot>
      <Chip x={800} y={200} color={VIO} size={54} start={t(0, 0.4)} end={t(2, 0)}>4 right, 3 down</Chip>
      <Chip x={800} y={380} color={GRN} size={54} start={t(1, 0.3)} end={t(2, 0)}>at most → the edge counts</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};
