import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Axes, Card, Chip, G, GREY, INK, L, Lbl, Ln, Mk, OK, PU, Pt, RED, TexRow, T, Tri, tc, win, AMB } from './parts';
import { BarChart } from './scenes2';

// ============================================================ sol2-setup
export const Sol2Setup: SceneComponent = ({ scene }) => (
  <>
    <Chip x={110} y={120} start={L(scene, 0, 0.3)} color={PU} solid size={56}>uphill line, m &gt; 0</Chip>
    <TexRow x={960} w={1500} y={190} size={72} start={L(scene, 1, 0.05)} tex={`\\dfrac{(2m-5)^2}{2m}\\le 20`} />
    <TexRow x={960} w={1500} y={390} size={72} start={L(scene, 1, 0.55)} tex={`(2m-5)^2\\le 40m`} />
    <TexRow x={960} w={1500} y={560} size={72} start={L(scene, 2, 0.0)} end={L(scene, 2, 0.5)} tex={`4m^2-20m+25\\le 40m`} />
    <TexRow x={960} w={1500} y={560} size={80} start={L(scene, 2, 0.55)} tex={`4m^2-60m+25\\le 0`} box={OK} />
  </>
);

// ---------------------------------------------------------------- parabola panel
type PB = { f: (m: number) => number; m0: number; m1: number; px: number; x0: number; y0: number; k: number };
const sxp = (p: PB, m: number) => p.x0 + (m - p.m0) * p.px;
const syp = (p: PB, v: number) => p.y0 - v * p.k;

export const Parabola: React.FC<{ p: PB; start: number; axisM: number; axisStart: number; axisLabel: string; axisLabelY?: number }> = ({ p, start, axisM, axisStart, axisLabel, axisLabelY = 110 }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (o <= 0) return null;
  const draw = ease(f, start, 40);
  const pts: string[] = [];
  const n = 120;
  for (let i = 0; i <= n * draw; i++) {
    const m = p.m0 + ((p.m1 - p.m0) * i) / n;
    pts.push(`${i ? 'L' : 'M'}${sxp(p, m)} ${syp(p, p.f(m))}`);
  }
  const ao = win(f, axisStart);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
        <path d={`M${sxp(p, p.m0) - 30} ${p.y0} L${sxp(p, p.m1) + 30} ${p.y0}`} stroke={INK} strokeWidth={4} />
        <path d={pts.join(' ')} stroke={PU} strokeWidth={8} fill="none" strokeLinecap="round" />
        <g opacity={ao}>
          <path d={`M${sxp(p, axisM)} ${axisLabelY + 70} L${sxp(p, axisM)} ${p.y0 + 420}`} stroke={AMB} strokeWidth={5} strokeDasharray="14 10" />
        </g>
      </svg>
      {ao > 0 && <div style={{ position: 'absolute', left: sxp(p, axisM) - 120, width: 240, top: axisLabelY, textAlign: 'center', opacity: ao }}>{T(axisLabel, 52, AMB)}</div>}
    </>
  );
};

/** Green/grey dots on the m-axis for integers lo..hi, turning green at `green`. */
export const IntDots: React.FC<{ p: PB; lo: number; hi: number; start: number; green: number }> = ({ p, lo, hi, start, green }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (o <= 0) return null;
  const g = ease(f, green, 20);
  const r = [];
  for (let m = lo; m <= hi; m++) r.push(<circle key={m} cx={sxp(p, m)} cy={p.y0} r={11} fill={g > 0.5 ? OK : GREY} opacity={0.35 + 0.65 * (g > 0.5 ? 1 : 0.55)} />);
  return <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>{r}</svg>;
};

export const PDot: React.FC<{ p: PB; m: number; color: string; start: number; label: string; side: 'left' | 'right'; dy?: number }> = ({ p, m, color, start, label, side, dy = -26 }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (o <= 0) return null;
  const x = sxp(p, m), y = syp(p, p.f(m));
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
        <circle cx={x} cy={y} r={13} fill={color} />
      </svg>
      <div style={{ position: 'absolute', left: side === 'left' ? x - 20 - 150 : x + 20, width: 150, top: y + dy, textAlign: side === 'left' ? 'right' : 'left', opacity: o }}>{T(label, 52, color)}</div>
    </>
  );
};

export type { PB };
export const P2: PB = { f: (m) => 4 * m * m - 60 * m + 25, m0: -1, m1: 16, px: 48, x0: 1000, y0: 344, k: 2.07 };

// ============================================================ sol2-mirror
export const Sol2Mirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const arc = ease(f, L(scene, 1, 0.55), 16);
  const e5 = L(scene, 5, 0);
  return (
    <>
      <TexRow x={110} y={150} size={60} start={L(scene, 0, 0.25)} tex={`f(m)=4m^2-60m+25`} />
      <Parabola p={P2} start={L(scene, 0, 0.1)} axisM={7.5} axisStart={L(scene, 0, 0.5)} axisLabel={'7\\tfrac12'} />
      <PDot p={P2} m={1} color={PU} start={L(scene, 1, 0.3)} label="-31" side="left" dy={-30} />
      <PDot p={P2} m={14} color={PU} start={L(scene, 1, 0.65)} label="-31" side="right" dy={-30} />
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: win(f, L(scene, 1, 0.55)) }} width={1920} height={1080}>
        <path d={`M1096 408 L${1096 + 624 * arc} 408`} stroke={AMB} strokeWidth={5} strokeDasharray="12 10" />
      </svg>
      <PDot p={P2} m={0} color={RED} start={L(scene, 2, 0.15)} label="+25" side="right" dy={-55} />
      <PDot p={P2} m={15} color={RED} start={L(scene, 2, 0.3)} label="+25" side="left" dy={-55} />
      <IntDots p={P2} lo={1} hi={14} start={L(scene, 2, 0.5)} green={L(scene, 2, 0.62)} />
      <TexRow x={110} y={330} size={64} start={L(scene, 3, 0.4)} tex={`(2k-5)^2\\le 0`} box={PU} />
      <TexRow x={110} y={480} size={56} start={L(scene, 4, 0.1)} end={e5} tex={`\\text{a square is}\\ \\ge 0`} />
      <TexRow x={110} y={610} size={60} start={L(scene, 4, 0.55)} end={e5} tex={`=0\\ \\text{only at}\\ k=\\dfrac52`} />
      <Mk x={720} y={622} ok={false} start={L(scene, 4, 0.8)} end={e5} />
      <Chip x={110} y={700} start={L(scene, 5, 0.3)} color={OK} solid size={60}>14 ✓</Chip>
    </>
  );
};

// ============================================================ traps
const Head: React.FC<{ start: number; end?: number; letter: string; v: string }> = ({ start, end, letter, v }) => (
  <Card x={110} y={120} w={760} size={56} color={RED} start={start} end={end}>
    <span style={{ color: RED }}>Choice {letter}</span>  {v}
  </Card>
);

export const Traps: SceneComponent = ({ scene }) => {
  const eA = L(scene, 1, 0), eC = L(scene, 2, 0), eD = L(scene, 4, 0);
  const f = useCurrentFrame();
  return (
    <>
      {/* A */}
      <Head start={L(scene, 0, 0.05)} end={eA} letter="A" v="13" />
      <TexRow x={500} w={800} y={290} size={84} color={RED} start={L(scene, 0, 0.45)} end={eA} tex="14-1=13" />
      <Mk x={850} y={310} ok={false} start={L(scene, 0, 0.55)} end={eA} />
      <Lbl x={500} y={440} w={800} align="center" size={54} start={L(scene, 0, 0.7)} end={eA}>count 1, 2, 3, …, 14</Lbl>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: win(f, L(scene, 0, 0.7), eA) }} width={1920} height={1080}>
        {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={170 + i * 54} cy={560} r={20} fill={G} />)}
      </svg>
      {/* C */}
      <Head start={L(scene, 1, 0.05)} end={eC} letter="C" v="15" />
      <BarChartC start={L(scene, 1, 0.1)} end={eC} />
      <TexRow x={500} w={800} y={300} size={84} color={RED} start={L(scene, 1, 0.55)} end={eC} tex={`\\dfrac{125}{6}>20`} />
      <Mk x={760} y={330} ok={false} start={L(scene, 1, 0.65)} end={eC} />
      <Lbl x={500} y={500} w={800} align="center" size={50} color={RED} start={L(scene, 1, 0.75)} end={eC}>slope 15 is over the line</Lbl>
      {/* D */}
      <Head start={L(scene, 2, 0.05)} end={eD} letter="D" v="16" />
      <Shift dx={1000} start={L(scene, 2, 0.3)} end={eD}>
        <Axes />
        <Tri m={-2} start={-999} />
        <Ln m={-2} color={PU} start={-999} id="x2" />
        <Pt start={-999} />
      </Shift>
      <Shift dx={1000} start={L(scene, 3, 0.2)} end={eD}>
        <Ln m={-3} color={PU} start={-999} id="x3" />
        <Tri m={-3} start={-999} />
      </Shift>
      <TexRow x={500} w={800} y={250} size={64} color={RED} start={L(scene, 2, 0.5)} end={eD} tex={`\\text{slope }-2:\\ \\ 20\\tfrac14`} />
      <TexRow x={500} w={800} y={370} size={64} color={RED} start={L(scene, 3, 0.2)} end={eD} tex={`\\text{slope }-3:\\ \\ 20\\tfrac16`} />
      <TexRow x={500} w={800} y={500} size={60} start={L(scene, 3, 0.55)} end={eD} tex={`20\\tfrac14,\\ 20\\tfrac16\\to 20\\ ?`} />
      <Mk x={850} y={512} ok={false} start={L(scene, 3, 0.7)} end={eD} />
      <TexRow x={500} w={800} y={650} size={72} color={RED} start={L(scene, 3, 0.75)} end={eD} tex={`14+2=16`} />
      {/* E */}
      <Head start={L(scene, 4, 0.05)} letter="E" v="28" />
      <TexRow x={500} w={800} y={290} size={84} color={RED} start={L(scene, 4, 0.3)} tex="14+14=28" />
      <Mk x={850} y={310} ok={false} start={L(scene, 4, 0.4)} />
      <TexRow x={500} w={800} y={470} size={64} start={L(scene, 4, 0.65)} tex={`\\text{down}=\\text{up}+20`} box={RED} />
      <TexRow x={500} w={800} y={640} size={60} start={L(scene, 4, 0.8)} tex={`\\text{down}>20`} color={RED} />
    </>
  );
};

export const Shift: React.FC<{ dx: number; start: number; end?: number; children: React.ReactNode }> = ({ dx, start, end, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translateX(${dx}px)`, opacity: o }}>{children}</div>;
};

/** A compact full bar chart for trap C, bar 15 outlined. */
const BarChartC: React.FC<{ start: number; end?: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ opacity: o }}>
      <BarChart appear={(m) => (m <= 15 ? -999 : 99999)} focus={15} focusAt={start + 20} dashStart={-999} />
    </div>
  );
};

void [Card, Chip, tc, T];
