import { interpolateColors, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-one-corner-per-row';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PUR = C.violet; // bottom and top vertices
const ORG = '#f59e0b'; // middle vertex
const GRN = '#0cc281'; // the cut
const OK = C.green;
const BAD = C.red;
const L = at;
const BIG = 1e6;
const win = (f: number, a: number, b = BIG) => ease(f, a, 8) * (1 - ease(f, b, 8));

// ---------- board (screen px, y down): dot (x, y) -> (200 + 170x, 640 - 170y) ----------
const X = (x: number) => 200 + 170 * x;
const Y = (y: number) => 640 - 170 * y;
const P = (x: number, y: number): Pt => [X(x), Y(y)];
const triPts = (t: number[]): Pt[] => [P(t[0], 0), P(t[1], 1), P(t[2], 2)];
const tdots = (t: number[]): Record<string, string> => ({ [`${t[0]},0`]: PUR, [`${t[1]},1`]: ORG, [`${t[2]},2`]: PUR });

const Board: React.FC<{ n?: number; dots?: Record<string, string>; rows?: number[]; cols?: Record<number, string>; pulse?: number; dim?: number }> = ({ n = 6, dots = {}, rows, cols, pulse, dim = 1 }) => {
  const f = useCurrentFrame();
  const pl = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 24)));
  return (
    <>
      {rows && rows.map((o, y) => o > 0 && <rect key={y} x={150} y={Y(y) - 60} width={170 * (n - 1) + 100} height={120} rx={26} fill={PUR} opacity={0.13 * o} />)}
      {cols && Object.entries(cols).map(([x, c]) => <rect key={x} x={X(+x) - 56} y={Y(2) - 56} width={112} height={340 + 112} rx={30} fill={c} opacity={0.2} />)}
      {range(n).map((x) => range(3).map((y) => {
        const c = dots[`${x},${y}`];
        return <circle key={`${x},${y}`} cx={X(x)} cy={Y(y)} r={(c ? 17 : 11) + pl * 7} fill={c ?? C.ink} opacity={dim} />;
      }))}
      {range(n).map((x) => <text key={x} x={X(x)} y={730} fill={C.muted} fontFamily={NUNITO} fontWeight={800} fontSize={48} textAnchor="middle" dominantBaseline="central">{x}</text>)}
      {range(3).map((y) => <text key={y} x={160} y={Y(y)} fill={C.muted} fontFamily={NUNITO} fontWeight={800} fontSize={48} textAnchor="end" dominantBaseline="central">y = {y}</text>)}
    </>
  );
};

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 8, o = 1, dash, p = 1 }) =>
  o <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Tri: React.FC<{ pts: Pt[]; p?: number; fill?: number; color?: string; w?: number; o?: number }> = ({ pts, p = 1, fill = 0.14, color = PUR, w = 9, o = 1 }) => {
  if (p <= 0 || o <= 0) return null;
  const d = `M ${pts[0][0]} ${pts[0][1]} L ${pts[1][0]} ${pts[1][1]} L ${pts[2][0]} ${pts[2][1]} Z`;
  return (
    <g opacity={o}>
      <path d={d} fill={color} opacity={fill * p} />
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 1.01`} />
    </g>
  );
};

const Piece: React.FC<{ pts: Pt[]; color: string; o: number }> = ({ pts, color, o }) =>
  o <= 0 ? null : <path d={`M ${pts.map((q) => q.join(' ')).join(' L ')} Z`} fill={color} opacity={0.3 * o} />;

const Ring: React.FC<{ c: Pt; color: string; r?: number; o?: number; w?: number }> = ({ c, color, r = 24, o = 1, w = 8 }) =>
  o <= 0 ? null : <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={color} strokeWidth={w} opacity={o} />;

const Pulse: React.FC<{ c: Pt; color: string; t: number }> = ({ c, color, t }) => (t <= 0 || t >= 1 ? null : <circle cx={c[0]} cy={c[1]} r={24 + 40 * t} fill="none" stroke={color} strokeWidth={8} opacity={1 - t} />);

const Lbl: React.FC<{ c: Pt; text: string; color?: string; size?: number; o?: number }> = ({ c, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={c[0]} y={c[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Cross: React.FC<{ c: Pt; o?: number }> = ({ c, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={BAD} strokeWidth={9} strokeLinecap="round">
      <line x1={c[0] - 22} y1={c[1] - 22} x2={c[0] + 22} y2={c[1] + 22} />
      <line x1={c[0] - 22} y1={c[1] + 22} x2={c[0] + 22} y2={c[1] - 22} />
    </g>
  );

const Tick: React.FC<{ c: Pt; o?: number }> = ({ c, o = 1 }) =>
  o <= 0 ? null : <path d={`M ${c[0] - 18} ${c[1]} L ${c[0] - 4} ${c[1] + 16} L ${c[0] + 20} ${c[1] - 18}`} fill="none" stroke={OK} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;

// ---------- html helpers (panel from x = 1110) ----------
const Pn: React.FC<{ x: number; y: number; a: number; b?: number; w?: number; children: React.ReactNode }> = ({ x, y, a, b = BIG, w, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 12);
  return <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', opacity: p * (1 - ease(f, b, 8)), transform: `translateY(${(1 - p) * 16}px)` }}>{children}</div>;
};
const M: React.FC<{ x?: number; y: number; a: number; b?: number; tex: string; size?: number; color?: string }> = ({ x = 1110, y, a, b, tex, size = 52, color = C.ink }) => (
  <Pn x={x} y={y} a={a} b={b}><Tex tex={tex} size={size} color={color} /></Pn>
);
const T: React.FC<{ x?: number; y: number; a: number; b?: number; w?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x = 1110, y, a, b, w = 760, size = 44, color = C.ink, children }) => (
  <Pn x={x} y={y} a={a} b={b} w={w}><div style={{ fontSize: size, fontWeight: 800, color, lineHeight: 1.25 }}>{children}</div></Pn>
);

const CHOICES = ['72', '90', '99', '108', '198'];
const ChoiceRow: React.FC<{ x: number; y: number; start: number; hi?: number; hiAt?: number }> = ({ x, y, start, hi, hiAt = BIG }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14 }}>
      {CHOICES.map((c, i) => {
        const on = hi === i && f >= hiAt;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 6, 10), background: on ? OK : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 16px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 30, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; a: number; b?: number; border?: string; pad?: number; children: React.ReactNode }> = ({ x, y, w, a, b, border, pad = 16, children }) => (
  <Pn x={x} y={y} a={a} b={b} w={w}>
    <div style={{ background: C.card, borderRadius: 24, padding: `${pad}px 28px`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', borderLeft: border ? `10px solid ${border}` : undefined }}>{children}</div>
  </Pn>
);

const QCard: React.FC<{ x: number; y: number; w: number; size: number; a: number; marks?: number[]; n?: number }> = ({ x, y, w, size, a, marks = [BIG, BIG, BIG], n = 18 }) => (
  <Card x={x} y={y} w={w} a={a}>
    <div style={{ fontSize: size, fontWeight: 600, lineHeight: 1.4 }}>
      {n === 18 ? (
        <>The 18 points (x, y) with <Mark on={marks[0]}>x = 0, 1, 2, 3, 4 or 5</Mark> and <Mark on={marks[1]}>y = 0, 1 or 2</Mark> are marked. How many triangles with one vertex on each of the rows y = 0, y = 1 and y = 2 have an area that is a <Mark on={marks[2]}>positive whole number</Mark>?</>
      ) : (
        <>The 15 points (x, y) with <Mark on={marks[0]}>x = 0, 1, 2, 3 or 4</Mark> and y = 0, 1 or 2 are marked. How many triangles with one vertex on each row have an area that is a positive whole number?</>
      )}
    </div>
  </Card>
);

const Num: React.FC<{ c: Pt; text: string; color: string; o: number }> = ({ c, text, color, o }) => <Lbl c={c} text={text} color={color} size={52} o={o} />;

const CUT_Y = Y(1);

// ============================================================ intro
const BANDS = [[0, 4, 2], [1, 0, 4], [1, 4, 0]];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1);
  const k = f < l1 ? 0 : f < L(scene, 1, 0.5) ? 1 : 2;
  const t = BANDS[k];
  const p = k === 0 ? ease(f, L(scene, 0, 0.2), 40) : 1;
  const landed = k > 0 || f > L(scene, 0, 0.6);
  return (
    <>
      <Stage>
        <Board dots={landed ? tdots(t) : {}} />
        <Tri pts={triPts(t)} p={p} />
        <Pulse c={triPts(t)[0]} color={PUR} t={(f - (k === 1 ? l1 : k === 2 ? L(scene, 1, 0.5) : BIG)) / 20} />
      </Stage>
      <T x={1200} y={330} a={l1 + 8} size={84} color={PUR}>area = ?</T>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 2);
  const t3 = L(scene, 3);
  const rowT = (y: number) => win(f, t1 + y * 55, t1 + y * 55 + 60) * 1;
  return (
    <>
      <Stage>
        <Board rows={[rowT(0), rowT(1), rowT(2)]} pulse={L(scene, 1, 0.3)} />
      </Stage>
      <QCard x={1110} y={100} w={760} size={38} a={0} marks={[L(scene, 1, 0.4), L(scene, 1, 0.7), L(scene, 3, 0.1)]} />
      <ChoiceRow x={1110} y={600} start={t3 + Math.round(scene.lines[3].frames * 0.55)} />
    </>
  );
};

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1), l2 = L(scene, 2);
  const H = [0, 4, 3], FLAT = [0, 1, 2];
  const dots: Record<string, string> = {};
  if (f >= L(scene, 0, 0.25)) dots['0,0'] = PUR;
  if (f >= L(scene, 0, 0.5)) dots['4,1'] = ORG;
  if (f >= L(scene, 0, 0.75)) dots['2,2'] = PUR;
  const d = f >= l2 ? tdots(FLAT) : f >= l1 ? tdots(H) : dots;
  return (
    <>
      <Stage>
        <Board dots={d} />
        <Tri pts={triPts(H)} p={ease(f, l1, 20)} o={1 - ease(f, l2 - 6, 6)} />
        <Seg a={P(0, 0)} b={P(2, 2)} color={BAD} w={10} p={ease(f, l2, 20)} />
        <Ring c={P(1, 1)} color={BAD} o={ease(f, l2 + 14, 8)} r={20} />
      </Stage>
      <Card x={1110} y={200} w={420} a={l1 + 10} b={l2} border={BAD}><span style={{ fontSize: 56, fontWeight: 900 }}>area 2.5 <span style={{ color: BAD }}>✗</span></span></Card>
      <Card x={1110} y={200} w={420} a={l2 + 10} border={BAD}><span style={{ fontSize: 56, fontWeight: 900 }}>area 0 <span style={{ color: BAD }}>✗</span></span></Card>
    </>
  );
};

// ============================================================ try1 / try2
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={120} w={1000} size={46} a={0} marks={[0, 0, 0]} />
    <ChoiceRow x={100} y={600} start={0} />
    <Countdown scene={scene} seconds={5} x={1530} y={500} tick={TICK} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={150} w={1000} size={46} a={0} n={15} />
    <Countdown scene={scene} seconds={5} x={1530} y={500} tick={TICK} />
  </>
);

// ============================================================ sol1-area
const TT = [0, 4, 2];
const Sol1Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const dots = f >= l(0, 0.5) ? tdots(TT) : {};
  const shrink = ease(f, l(2), 22);
  const rowA = X(0) + (X(1) - X(0)) * shrink, rowB = X(5) + (X(4) - X(5)) * shrink;
  const cutCol = interpolateColors(shrink, [0, 1], ['#b9bfcc', GRN]);
  const pul = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - l(4, 0.6)) / 30)));
  const mid1: Pt = [(P(0, 0)[0] + P(2, 2)[0]) / 2, (P(0, 0)[1] + P(2, 2)[1]) / 2];
  const nrm = (p: Pt, o: number) => <line x1={p[0] - 16} y1={p[1] - 16} x2={p[0] + 16} y2={p[1] + 16} stroke={C.ink} strokeWidth={8} strokeLinecap="round" opacity={o} />;
  const lo: Pt = [(X(0) + X(1)) / 2, (Y(0) + Y(1)) / 2], hi: Pt = [(X(1) + X(2)) / 2, (Y(1) + Y(2)) / 2];
  void mid1;
  return (
    <>
      <Stage>
        <Board dots={dots} />
        <Tri pts={triPts(TT)} p={ease(f, l(0, 0.15), 50)} />
        <Pulse c={P(0, 0)} color={PUR} t={(f - l(0, 0.5)) / 20} />
        <Pulse c={P(2, 2)} color={PUR} t={(f - l(0, 0.68)) / 20} />
        <Pulse c={P(4, 1)} color={ORG} t={(f - l(0, 0.85)) / 20} />
        <Piece pts={[P(2, 2), P(1, 1), P(4, 1)]} color={PUR} o={ease(f, l(4, 0.2), 14)} />
        <Piece pts={[P(0, 0), P(1, 1), P(4, 1)]} color={ORG} o={ease(f, l(4, 0.35), 14)} />
        <Seg a={P(0, 1)} b={P(5, 1)} color="#b9bfcc" w={5} dash="14 12" p={ease(f, l(1, 0.15), 40)} o={f < l(2) ? 1 : 0} />
        <Seg a={[rowA, CUT_Y]} b={[rowB, CUT_Y]} color={cutCol} w={9 + pul * 6} dash={shrink < 1 ? '14 12' : undefined} o={f >= l(2) ? 1 : 0} />
        {/* heights 1 and 1 */}
        <Seg a={P(0, 1)} b={P(1, 1)} color="#b9bfcc" w={5} dash="10 10" o={ease(f, l(5), 10) * 0.8} />
        <Seg a={P(2, 2)} b={P(2, 1)} color={C.ink} w={5} dash="10 10" o={ease(f, l(5), 10)} />
        <Seg a={P(0, 0)} b={P(0, 1)} color={C.ink} w={5} dash="10 10" o={ease(f, l(5, 0.15), 10)} />
        <Lbl c={[P(2, 2)[0] + 30, 385]} text="1" size={48} o={ease(f, l(5), 10)} />
        <Lbl c={[P(0, 0)[0] - 30, 555]} text="1" size={48} o={ease(f, l(5, 0.15), 10)} />
        {/* ring at the halfway point + equal ticks on the left side */}
        <Ring c={P(1, 1)} color={GRN} o={ease(f, l(2, 0.5), 10)} />
        {nrm(lo, ease(f, l(2, 0.7), 8))}
        {nrm(hi, ease(f, l(2, 0.8), 8))}
        <Lbl c={[P(1, 1)[0], 520]} text="1" color={GRN} size={44} o={ease(f, l(3, 0.15), 10)} />
        <Lbl c={[(P(1, 1)[0] + P(4, 1)[0]) / 2, 436]} text="3" color={GRN} size={56} o={ease(f, l(3, 0.6), 10)} />
        <Lbl c={[P(3, 1)[0] + 20, 515]} text="base" color={GRN} size={40} o={win(f, l(4, 0.55), l(5))} />
      </Stage>
      <T y={110} a={l(2, 0.55)} b={l(3, 0.05)} size={46}>1 up, 1 more up</T>
      <M y={110} a={l(3, 0.15)} tex={'(0 + 2) \\div 2 = 1'} />
      <M y={200} a={l(3, 0.55)} tex={'4 - 1 = 3'} />
      <M y={300} a={l(5, 0.3)} tex={'\\dfrac{1}{2} \\times 3 \\times 1 + \\dfrac{1}{2} \\times 3 \\times 1'} size={48} />
      <M y={430} a={l(5, 0.7)} tex={'= 3'} color={GRN} />
      <Card x={1110} y={560} w={770} a={l(6, 0.3)} border={GRN}>
        <div style={{ fontSize: 52, fontWeight: 900 }}>area = length of the cut</div>
        <div style={{ fontSize: 40, fontWeight: 700, color: C.muted, marginTop: 6 }}>both heights are 1</div>
      </Card>
    </>
  );
};

// ============================================================ sol1-whole
const Sol1Whole: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const hop = l(1, 0.25);
  const top = f >= hop ? 3 : 2;
  const t = [0, 4, top];
  const ringX = (0 + top) / 2;
  const phase3 = f >= l(3);
  const phase4 = f >= l(4);
  const jump = (to: number, a: number, col: string) => {
    const y = Y(2) - 70, x0 = X(0), x1 = X(to);
    return (
      <g opacity={ease(f, a, 10)}>
        <path d={`M ${x0} ${Y(2) - 20} Q ${(x0 + x1) / 2} ${y - 60} ${x1} ${Y(2) - 20}`} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" />
        <path d={`M ${x1 - 16} ${Y(2) - 50} L ${x1} ${Y(2) - 18} L ${x1 + 14} ${Y(2) - 52}`} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  };
  const pairs: [number, number, string][] = [[0, 2, PUR], [1, 5, ORG], [2, 2, GRN]];
  const evenOdd: Record<number, string> = {};
  [0, 2, 4].forEach((x) => (evenOdd[x] = PUR));
  [1, 3, 5].forEach((x) => (evenOdd[x] = ORG));
  return (
    <>
      <Stage>
        {phase4 && <Board dots={{}} cols={f >= l(4, 0.05) ? Object.fromEntries(Object.entries(evenOdd)) : undefined} />}
        {!phase4 && <Board dots={phase3 ? { '0,0': PUR } : tdots(t)} />}
        {!phase3 && (
          <>
            <Tri pts={triPts(t)} p={1} />
            <Seg a={P(ringX, 1)} b={P(4, 1)} color={GRN} w={12} o={ease(f, l(0, 0.2), 10) * (f >= hop && f < l(1, 0.5) ? 0 : 1)} />
            <Seg a={P(ringX, 1)} b={P(4, 1)} color={top === 3 ? BAD : GRN} w={12} o={f >= l(1, 0.5) ? 1 : 0} />
            <Ring c={P(4, 1)} color={ORG} o={ease(f, l(0, 0.45), 10)} />
            <Ring c={P(ringX, 1)} color={top === 3 ? BAD : GRN} o={f < hop ? ease(f, l(0, 0.3), 10) : ease(f, l(1, 0.5), 10)} />
            <Pulse c={P(3, 2)} color={PUR} t={(f - hop) / 20} />
            <Num c={[(P(ringX, 1)[0] + P(4, 1)[0]) / 2, 436]} text={top === 3 ? '2.5' : '3'} color={top === 3 ? BAD : GRN} o={f >= l(2, 0.3) || f < hop ? ease(f, l(0, 0.6), 10) : 0} />
          </>
        )}
        {phase3 && !phase4 && (
          <>
            {range(6).map((x) => <circle key={x} cx={X(x)} cy={Y(2)} r={11} fill={PUR} />)}
            <g opacity={1 - ease(f, l(3, 0.48), 6)}>{jump(2, l(3, 0.05), OK)}</g>
            <Ring c={P(1, 1)} color={OK} o={ease(f, l(3, 0.1), 10) * (1 - ease(f, l(3, 0.5), 6))} />
            <Tick c={[P(1, 1)[0], 520]} o={ease(f, l(3, 0.2), 8) * (1 - ease(f, l(3, 0.5), 6))} />
            <Lbl c={[P(1, 2)[0], 215]} text="jump 2" color={OK} size={44} o={ease(f, l(3, 0.1), 8) * (1 - ease(f, l(3, 0.5), 6))} />
            {jump(3, l(3, 0.5), BAD)}
            <Ring c={P(1.5, 1)} color={BAD} o={ease(f, l(3, 0.58), 10)} />
            <Cross c={[P(1.5, 1)[0], 520]} o={ease(f, l(3, 0.7), 8)} />
            <Lbl c={[P(1.5, 2)[0], 205]} text="jump 3" color={BAD} size={44} o={ease(f, l(3, 0.55), 8)} />
          </>
        )}
        {phase4 && pairs.map(([a, d, col], i) => <Seg key={i} a={P(a, 0)} b={P(d, 2)} color={col} w={9} p={ease(f, l(4, 0.3 + i * 0.22), 18)} />)}
      </Stage>
      <T y={110} a={l(0, 0.25)} b={l(3)} size={46} w={780}>cut = distance from halfway point to middle dot</T>
      <M y={300} a={l(1, 0.6)} b={l(3)} tex={'(0 + 3) \\div 2 = 1.5'} />
      <M y={390} a={l(2, 0.1)} b={l(3)} tex={'4 - 1.5 = 2.5'} color={BAD} />
      <Card x={1110} y={520} w={420} a={l(2, 0.35)} b={l(3)} border={BAD}><span style={{ fontSize: 56, fontWeight: 900 }}>area 2.5 <span style={{ color: BAD }}>✗</span></span></Card>
      <T y={110} a={l(3, 0.1)} b={l(4)} size={46}>even jump: halfway lands on a dot</T>
      <T y={110} a={l(4, 0.1)} size={46} color={PUR}>even columns 0, 2, 4</T>
      <T y={180} a={l(4, 0.1)} size={46} color={ORG}>odd columns 1, 3, 5</T>
      <T y={290} a={l(4, 0.3)} size={48} color={PUR}>0 → 2: even to even</T>
      <T y={360} a={l(4, 0.55)} size={48} color={ORG}>1 → 5: odd to odd</T>
      <T y={430} a={l(4, 0.78)} size={48} color={OK}>2 → 2: jump 0 ✓</T>
    </>
  );
};

// ============================================================ sol1-count
const EV = [0, 2, 4], OD = [1, 3, 5];
const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const grid = (xs: number[], start: number, len: number, end: number) =>
    xs.flatMap((a, i) => xs.map((d, j) => {
      const k = i * 3 + j;
      return <Seg key={`${a}-${d}-${start}`} a={P(a, 0)} b={P(d, 2)} color={PUR} w={4} o={0.7 * (1 - ease(f, end, 6))} p={ease(f, start + Math.round((k * len) / 9), 8)} />;
    }));
  const lit: Record<string, string> = {};
  if (f >= l(2, 0.2)) range(6).forEach((x) => (lit[`${x},1`] = ORG));
  if (f >= l(3)) lit['1,1'] = BAD;
  if (f >= l(4)) range(6).forEach((x) => { if (x !== 1) lit[`${x},1`] = OK; });
  if (f < l(2)) { (f < l(1) ? EV : OD).forEach((x) => { lit[`${x},0`] = PUR; lit[`${x},2`] = PUR; }); }
  else { lit['0,0'] = PUR; lit['2,2'] = PUR; }
  const cuts = [1, 0, 1, 2, 3, 4].map((v, b) => (b === 1 ? null : v));
  return (
    <>
      <Stage>
        <Board dots={lit} />
        {grid(EV, l(0, 0.05), Math.round(scene.lines[0].frames * 0.55), l(1))}
        {grid(OD, l(1, 0.05), Math.round(scene.lines[1].frames * 0.4), l(2))}
        <Seg a={P(0, 0)} b={P(2, 2)} color={PUR} w={9} o={ease(f, l(2), 10)} />
        {range(6).map((b) => <Ring key={b} c={P(b, 1)} color={f >= l(4) && b !== 1 ? OK : ORG} r={24} o={ease(f, l(2, 0.2) + b * 4, 8) * (f >= l(3) && b === 1 ? 0 : 1)} />)}
        <Cross c={P(1, 1)} o={ease(f, l(3, 0.1), 8)} />
        <Lbl c={[470, 540]} text="area 0" color={BAD} size={48} o={ease(f, l(3, 0.2), 10)} />
        {cuts.map((v, b) => v === null ? null : <Num key={b} c={[X(b), CUT_Y - 46]} text={String(v)} color={GRN} o={ease(f, l(4, 0.15) + b * 6, 8)} />)}
      </Stage>
      <Pn x={1110} y={110} a={l(0, 0.75)}><div style={{ display: 'flex', gap: 24, alignItems: 'center' }}><div style={{ width: 260, fontSize: 40, fontWeight: 800, color: PUR }}>even pairs</div><Tex tex="3 \times 3 = 9" size={56} /></div></Pn>
      <Pn x={1110} y={200} a={l(1, 0.3)}><div style={{ display: 'flex', gap: 24, alignItems: 'center' }}><div style={{ width: 260, fontSize: 40, fontWeight: 800, color: PUR }}>odd pairs</div><Tex tex="3 \times 3 = 9" size={56} /></div></Pn>
      <Pn x={1110} y={300} a={l(1, 0.7)}><div style={{ display: 'flex', gap: 24, alignItems: 'center' }}><div style={{ width: 260, fontSize: 40, fontWeight: 800, color: PUR }}>pairs</div><Tex tex="9 + 9 = 18" size={56} /></div></Pn>
      <T y={410} a={l(2, 0.4)} size={46}>6 middle dots to choose</T>
      <T y={480} a={l(4, 0.5)} size={46} color={OK}>5 middle dots work</T>
      <M y={560} a={l(5, 0.4)} tex={'18 \\times 5 = ?'} size={62} />
      <Answer x={1680} y={590} value="90" start={l(6, 0.4)} chime={CHIME} />
      <ChoiceRow x={1110} y={730} start={l(0, 0.5)} hi={1} hiAt={l(6, 0.4)} />
    </>
  );
};

// ============================================================ sol2
const flats = {
  up: range(6).map((a) => [a, a, a]),
  r1: range(4).map((a) => [a, a + 1, a + 2]),
  l1: range(4).map((a) => [a + 2, a + 1, a]),
  r2: [[0, 2, 4], [1, 3, 5]],
  l2: [[4, 2, 0], [5, 3, 1]],
};
const FlatGroup: React.FC<{ g: number[][]; a: number; b: number }> = ({ g, a, b }) => {
  const f = useCurrentFrame();
  return <>{g.map((t, i) => <Seg key={i} a={P(t[0], 0)} b={P(t[2], 2)} color={BAD} w={7} p={ease(f, a + i * 8, 8)} o={1 - ease(f, b, 8)} />)}</>;
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const t0 = l(2, 0.3), t5 = l(3, 0.5);
  const stepLen = (t5 - t0) / 5;
  const k = f < t0 ? -1 : Math.min(5, Math.floor((f - t0) / stepLen));
  const cutVal = (t: number) => Math.abs((1 + t) / 2 - 3);
  const inTri = k >= 0 && f < l(4);
  const tri = [1, 3, Math.max(k, 0)];
  const dots: Record<string, string> = f >= l(0, 0.2) ? { '1,0': PUR, '3,1': ORG } : {};
  if (inTri) dots[`${k},2`] = PUR;
  const half = (v: number) => v % 1 !== 0;
  const fmt = (v: number) => String(v);
  const tally: [string, number][] = [['6', l(5, 0.7)], ['+4', l(6, 0.35)], ['+4', l(6, 0.85)], ['+2', l(7, 0.3)], ['+2', l(7, 0.6)], ['= 18', l(7, 0.85)]];
  return (
    <>
      <Stage>
        <Board dots={dots} />
        {inTri && (
          <>
            <Tri pts={triPts(tri)} p={1} fill={0.1} />
            <Seg a={P((1 + k) / 2, 1)} b={P(3, 1)} color={half(cutVal(k)) ? '#9aa1b2' : GRN} w={12} />
            <Ring c={P((1 + k) / 2, 1)} color={half(cutVal(k)) ? '#9aa1b2' : GRN} r={22} />
          </>
        )}
        <Seg a={P(1, 0)} b={P(5, 2)} color={BAD} w={11} p={ease(f, l(4, 0.5), 14)} o={win(f, l(4, 0.5), l(5))} />
        <Lbl c={[P(3, 1)[0] + 40, CUT_Y - 60]} text="cut = 0" color={BAD} size={44} o={win(f, l(4, 0.65), l(5))} />
        <FlatGroup g={flats.up} a={l(5, 0.05)} b={l(6)} />
        <FlatGroup g={flats.r1} a={l(6, 0.02)} b={l(6, 0.5)} />
        <FlatGroup g={flats.l1} a={l(6, 0.52)} b={l(7)} />
        <FlatGroup g={flats.r2} a={l(7, 0.05)} b={l(7, 0.5)} />
        <FlatGroup g={flats.l2} a={l(7, 0.52)} b={l(7, 0.95)} />
      </Stage>
      <M y={100} a={l(1, 0.5)} tex={'6 \\times 6 = 36'} />
      <Pn x={1110} y={190} a={t0}><div style={{ width: 120, fontSize: 40, fontWeight: 800, color: C.muted }}>top</div></Pn>
      <Pn x={1110} y={256} a={t0}><div style={{ width: 120, fontSize: 40, fontWeight: 800, color: C.muted }}>cut</div></Pn>
      {range(6).map((i) => {
        const a = t0 + i * stepLen;
        const v = cutVal(i);
        return (
          <div key={i}>
            <Pn x={1240 + i * 105} y={186} a={a}><div style={{ width: 90, textAlign: 'center', fontSize: 48, fontWeight: 800, color: PUR }}>{i}</div></Pn>
            <Pn x={1240 + i * 105} y={252} a={a + 4}><div style={{ width: 90, textAlign: 'center', fontSize: 48, fontWeight: 900, color: half(v) ? '#9aa1b2' : OK }}>{fmt(v)}</div></Pn>
          </div>
        );
      })}
      <Pn x={1765} y={318} a={t5 + 10}><div style={{ width: 90, textAlign: 'center', fontSize: 30, fontWeight: 800, color: BAD }}>flat</div></Pn>
      <T y={330} a={l(3, 0.75)} size={48} color={OK}>3 of 6 whole</T>
      <M y={405} a={l(4, 0.2)} tex={'36 \\times 3 = 108'} />
      <T y={510} a={l(5, 0.7)} w={120} size={36} color={BAD}>flat</T>
      <div style={{ position: 'absolute', left: 1235, top: 500, display: 'flex', gap: 22, whiteSpace: 'nowrap' }}>
        {tally.map(([s, a], i) => <div key={i} style={fadeUp(f, a)}><Tex tex={s} size={56} color={BAD} /></div>)}
      </div>
      <M y={600} a={l(8, 0.3)} tex={'108 - 18 = 90'} size={56} color={OK} />
      <Pn x={1700} y={606} a={l(8, 0.7)}><Tex tex="\checkmark" size={56} color={OK} /></Pn>
      <Card x={1110} y={690} w={740} a={l(9, 0.4)} border={GRN}><div style={{ fontSize: 40, fontWeight: 800 }}>Pick this when the straight lines are quick to count.</div></Card>
    </>
  );
};

// ============================================================ traps
const TrapCard: React.FC<{ y: number; a: number; head: string; sub: string; rows?: number; children?: React.ReactNode }> = ({ y, a, head, sub, rows = 1, children }) => (
  <Card x={1110} y={y} w={700} a={a} border={BAD} pad={12}>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, fontSize: 36, fontWeight: 800, height: 42 }}>
      <span style={{ color: BAD, fontSize: 46, fontWeight: 900 }}>{head}</span>
      <span style={{ color: C.muted }}>{sub}</span>
    </div>
    <div style={{ height: 58 * rows, display: 'flex', alignItems: 'center', gap: 36 }}>{children}</div>
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const pr = ease(f, l(5, 0.1), 14);
  return (
    <>
      <Stage>
        <Board dots={f >= l(5) ? { '0,0': PUR, '2,2': PUR } : {}} dim={f >= l(5) ? 1 : 0.5} />
        <Seg a={P(0, 0)} b={P(2, 2)} color={PUR} w={9} p={pr} />
        <Cross c={P(1, 1)} o={ease(f, l(5, 0.45), 8)} />
        <Cross c={P(3, 1)} o={ease(f, l(5, 0.7), 8)} />
        <Lbl c={[P(3, 1)[0], CUT_Y - 62]} text="?" color={BAD} size={56} o={ease(f, l(5, 0.8), 8)} />
      </Stage>
      <TrapCard y={104} a={l(0, 0.2)} head="E 198" sub="every triangle" rows={2} />
      <M x={1160} y={166} a={l(1, 0.2)} tex={'6 \\times 6 \\times 6 = 216'} size={48} />
      <M x={1160} y={224} a={l(1, 0.65)} tex={'216 - 18 = 198'} size={48} />
      <TrapCard y={296} a={l(2, 0.2)} head="C 99" sub="half of 198" />
      <M x={1160} y={358} a={l(2, 0.5)} tex={'198 \\div 2 = 99'} size={48} />
      <Pn x={1110} y={428} a={l(3, 0.15)}>
        <div style={{ display: 'flex', width: 700, height: 70, borderRadius: 18, overflow: 'hidden', fontSize: 48, fontWeight: 900, color: '#fff' }}>
          <div style={{ width: `${(108 / 198) * 100}%`, background: '#9aa1b2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>108</div>
          <div style={{ flex: 1, background: OK, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>90</div>
        </div>
        <div style={{ display: 'flex', width: 700, fontSize: 30, fontWeight: 800, color: C.muted, marginTop: 4 }}>
          <div style={{ width: `${(108 / 198) * 100}%`, textAlign: 'center' }}>area with a half</div>
          <div style={{ flex: 1, textAlign: 'center', color: OK }}>whole area</div>
        </div>
      </Pn>
      <TrapCard y={540} a={l(4, 0.2)} head="D 108" sub="keeps the flat ones" />
      <M x={1160} y={602} a={l(4, 0.5)} tex={'90 + 18 = 108'} size={48} />
      <TrapCard y={674} a={l(5, 0.1)} head="A 72" sub="crosses out 2 middle dots" />
      <M x={1160} y={736} a={l(5, 0.4)} tex={'18 \\times 4 = 72'} size={48} />
    </>
  );
};

// ============================================================ variant
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Stage><Board n={5} /></Stage>
    <QCard x={1000} y={110} w={820} size={40} a={0} n={15} marks={[L(scene, 0, 0.45), BIG, BIG]} />
  </>
);

// ============================================================ variant-answer
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const cols: Record<number, string> = {};
  if (f >= l(1, 0.2)) [0, 2, 4].forEach((x) => (cols[x] = PUR));
  if (f >= l(1, 0.6)) [1, 3].forEach((x) => (cols[x] = ORG));
  const dots: Record<string, string> = {};
  if (f < l(4)) Object.assign(dots, tdots(TT));
  else { dots['0,0'] = PUR; dots['2,2'] = PUR; range(5).forEach((b) => (dots[`${b},1`] = b === 1 ? BAD : OK)); }
  return (
    <>
      <Stage>
        <Board n={5} dots={dots} cols={cols} />
        {f < l(4) && <Tri pts={triPts(TT)} />}
        {f < l(4) && <Seg a={P(1, 1)} b={P(4, 1)} color={GRN} w={12} />}
        {f < l(4) && <Ring c={P(1, 1)} color={GRN} />}
        {f >= l(4) && <Seg a={P(0, 0)} b={P(2, 2)} color={PUR} w={9} />}
        <Cross c={P(1, 1)} o={ease(f, l(4, 0.2), 8)} />
      </Stage>
      <T y={110} a={l(0, 0.4)} size={46}>both even or both odd</T>
      <T y={190} a={l(1, 0.3)} size={48} color={PUR}>3 even</T>
      <T x={1350} y={190} a={l(1, 0.7)} size={48} color={ORG}>2 odd</T>
      <M y={290} a={l(2, 0.25)} tex={'3 \\times 3 = 9'} />
      <M y={380} a={l(2, 0.65)} tex={'2 \\times 2 = 4'} />
      <M y={480} a={l(3, 0.5)} tex={'9 + 4 = 13'} />
      <T x={1480} y={494} a={l(3, 0.6)} size={44}>pairs</T>
      <T y={580} a={l(4, 0.3)} size={44} color={OK}>4 middle dots left</T>
      <M y={650} a={l(4, 0.6)} tex={'13 \\times 4 = ?'} size={60} />
      <Answer x={1680} y={700} value="52" start={l(5, 0.8)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Stage>
        <Board dots={tdots(TT)} />
        <Tri pts={triPts(TT)} />
        <Seg a={P(1, 1)} b={P(4, 1)} color={GRN} w={12} />
        <Ring c={P(1, 1)} color={GRN} />
        <Seg a={P(2, 2)} b={P(2, 1)} color={C.ink} w={5} dash="10 10" o={ease(f, l(0, 0.5), 10)} />
        <Seg a={P(0, 1)} b={P(1, 1)} color="#b9bfcc" w={5} dash="10 10" o={ease(f, l(0, 0.5), 10)} />
        <Seg a={P(0, 0)} b={P(0, 1)} color={C.ink} w={5} dash="10 10" o={ease(f, l(0, 0.5), 10)} />
        <Lbl c={[P(2, 2)[0] + 30, 385]} text="1" size={48} o={ease(f, l(0, 0.5), 10)} />
        <Lbl c={[P(0, 0)[0] - 30, 555]} text="1" size={48} o={ease(f, l(0, 0.55), 10)} />
      </Stage>
      <Card x={1110} y={150} w={700} a={l(0, 0.7)} border={GRN}><div style={{ fontSize: 60, fontWeight: 900 }}>area = cut</div><div style={{ fontSize: 38, fontWeight: 700, color: C.muted }}>with both heights 1</div></Card>
      <Check x={1110} y={400} start={l(1, 0.15)}>even–even or odd–odd</Check>
      <Check x={1110} y={500} start={l(1, 0.6)}>remove the flat ones</Check>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-area': Sol1Area,
  'sol1-whole': Sol1Whole,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: 6 x 3 peg board, purple rubber band on (0, 4, 2) with a big "?". No cut, no numbers. */
export const Thumb: React.FC = () => {
  const U = 112, ox = 28, oy = 150;
  const tp = (x: number, y: number): Pt => [ox + U * x, oy + U * (3 - y) - 0];
  const pts = [tp(0, 0), tp(4, 1), tp(2, 2)].map((q) => [q[0], q[1] + 20] as Pt);
  const d = `M ${pts.map((q) => q.join(' ')).join(' L ')} Z`;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ color: PUR }}>Whole</span>, 'Area?']}>
      <svg width={620} height={620} viewBox="0 0 620 620">
        <path d={d} fill={PUR} opacity={0.16} />
        <path d={d} fill="none" stroke={PUR} strokeWidth={16} strokeLinejoin="round" />
        {range(6).map((x) => range(3).map((y) => <circle key={`${x}${y}`} cx={tp(x, y)[0]} cy={tp(x, y)[1] + 20} r={14} fill={C.ink} />))}
        {[pts[0], pts[2]].map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={22} fill={PUR} />)}
        <circle cx={pts[1][0]} cy={pts[1][1]} r={22} fill={ORG} />
        <text x={tp(2.05, 1)[0]} y={tp(2.05, 1)[1] + 24} fontSize={130} fontWeight={900} fill={PUR} fontFamily={NUNITO} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke="#fff" strokeWidth={12}>?</text>
      </svg>
    </ThumbFrame>
  );
};
