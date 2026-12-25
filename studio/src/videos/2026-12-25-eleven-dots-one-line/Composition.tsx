import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { SignOff } from '../../lib/Brand';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Choices, Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-eleven-dots-one-line';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const NEVER = 1e9;
const L = at;

// ---------------------------------------------------------------- figure geometry (see brief.md)
const X = (u: number) => 260 + 70 * u; // u in 1/20 of the segment
const LY = 640;
const PITCH = 52;
const NEUT = '#8fa3c4';
const PUR = C.violet;
const GRN = '#0cc281';
const INK = '#333333';
const GAP_U = [0, 1, 3, 5, 8, 10, 12, 13, 16, 18, 20];
const EVEN_U = range(11).map((i) => 2 * i);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const cl = (t: number) => Math.max(0, Math.min(1, t));
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const kf = (f: number, pts: [number, number][]) => {
  if (f <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (f <= pts[i][0]) {
      const [a, va] = pts[i - 1], [b, vb] = pts[i];
      const t = (f - a) / Math.max(1, b - a);
      return va + (vb - va) * (t * t * (3 - 2 * t));
    }
  }
  return pts[pts.length - 1][1];
};
const hop = (p: number, h = 70) => -h * Math.sin(Math.PI * cl(p));
const col = (c: string, t: string) => `\\textcolor{${c}}{${t}}`;

type DotP = { u: number; k?: number; c?: string; ring?: boolean; o?: number; dy?: number; halo?: boolean; dash?: boolean };
const Dot: React.FC<DotP> = ({ u, k = 0, c = NEUT, ring, o = 1, dy = 0, halo, dash }) => {
  const x = X(u), y = LY - PITCH * k + dy;
  return (
    <g opacity={o}>
      {halo && <circle cx={x} cy={y} r={44} fill={GRN} opacity={0.28} />}
      {ring && <circle cx={x} cy={y} r={36} fill="none" stroke={INK} strokeWidth={5} />}
      <circle cx={x} cy={y} r={24} fill={dash ? '#fff' : c} stroke={dash ? C.red : '#fff'} strokeWidth={dash ? 5 : 3} strokeDasharray={dash ? '8 6' : undefined} />
    </g>
  );
};

const Axis: React.FC<{ outer?: boolean; labels?: [string, string]; mids?: [number, string][]; o?: number }> = ({ outer, labels = ['0', '1'], mids = [], o = 1 }) => (
  <g opacity={o}>
    <line x1={X(0)} y1={LY} x2={X(20)} y2={LY} stroke={INK} strokeWidth={8} strokeLinecap="round" opacity={0.85} />
    {[0, 20].map((u) => <line key={u} x1={X(u)} y1={LY - 22} x2={X(u)} y2={LY + 22} stroke={INK} strokeWidth={8} strokeLinecap="round" />)}
    {mids.map(([u]) => <line key={u} x1={X(u)} y1={LY - 14} x2={X(u)} y2={LY + 14} stroke={INK} strokeWidth={6} />)}
    {outer ? (
      <>
        <text x={X(0) - 54} y={LY + 18} fontSize={52} fontWeight={900} textAnchor="middle" fill={INK}>{labels[0]}</text>
        <text x={X(20) + 54} y={LY + 18} fontSize={52} fontWeight={900} textAnchor="middle" fill={INK}>{labels[1]}</text>
      </>
    ) : (
      <>
        <text x={X(0)} y={LY + 80} fontSize={52} fontWeight={900} textAnchor="middle" fill={INK}>{labels[0]}</text>
        <text x={X(20)} y={LY + 80} fontSize={52} fontWeight={900} textAnchor="middle" fill={INK}>{labels[1]}</text>
      </>
    )}
    {mids.map(([u, t]) => <text key={u} x={X(u)} y={LY + 80} fontSize={52} fontWeight={900} textAnchor="middle" fill={INK}>{t}</text>)}
  </g>
);

/** Arc over the line between two points (dots), height grows with distance. */
const Arc: React.FC<{ a: number; b: number; ya?: number; yb?: number; c?: string; w?: number; o?: number; h?: number }> = ({ a, b, ya = LY - 30, yb = LY - 30, c = INK, w = 5, o = 1, h }) => {
  const x1 = X(a), x2 = X(b), hh = h ?? 40 + Math.abs(x2 - x1) * 0.18;
  return <path d={`M ${x1} ${ya} Q ${(x1 + x2) / 2} ${Math.min(ya, yb) - hh * 2} ${x2} ${yb}`} fill="none" stroke={c} strokeWidth={w} opacity={o} strokeLinecap="round" />;
};

const Bracket: React.FC<{ x1: number; x2: number; y: number; c?: string; o?: number; down?: boolean }> = ({ x1, x2, y, c = INK, o = 1, down }) => {
  const d = down ? -16 : 16;
  return <path d={`M ${x1} ${y + d} L ${x1} ${y} L ${x2} ${y} L ${x2} ${y + d}`} fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
};

/** Outline around the two bottom dots of a stack: they share a spot. */
const PairRing: React.FC<{ c: string }> = ({ c }) => (
  <rect x={X(0) - 30} y={LY - PITCH - 30} width={60} height={PITCH + 60} rx={30} fill="none" stroke={c} strokeWidth={6} />
);

// ---------------------------------------------------------------- text helpers
const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 1400, align = 'center' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid = true, center, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 64 }) => {
  const s = ease(useCurrentFrame(), start, 10);
  if (s <= 0.01) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={ok ? C.green : C.red} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start?: number; size?: number; children: React.ReactNode }> = ({ x, y, w, start = 0, size = 54, children }) => {
  const o = ease(useCurrentFrame(), start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

// ---------------------------------------------------------------- dot layouts
/** n dots going to the two ends: aF = how many are at the left end (fractional = one in flight). */
const endDots = (n: number, aF: number, c: (i: number, p: number) => string = () => NEUT): DotP[] =>
  range(n).map((i) => {
    const p = cl(aF - i);
    return { u: 20 * (1 - p), k: lerp(n - 1 - i, i, p), dy: hop(p > 0 && p < 1 ? p : 0, 80), c: c(i, p) };
  });
/** Dots moving between two rows of u-positions (stack index 0). */
const moveDots = (from: number[], to: number[], p: number, stagger = 0.5): DotP[] =>
  from.map((u, i) => {
    const q = cl((p - (i / from.length) * stagger) / (1 - stagger));
    return { u: lerp(u, to[i], q), dy: hop(q, 60) };
  });
const Dots: React.FC<{ dots: DotP[] }> = ({ dots }) => <>{dots.map((d, i) => <Dot key={i} {...d} />)}</>;

// ================================================================= intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 0, 0.05), b = L(scene, 0, 0.9), l1 = L(scene, 1, 0.08);
  return (
    <>
      <Stage>
        <Axis />
        {range(10).map((i) => {
          const o = ease(f, a + ((b - a) * i) / 10, 8);
          return o > 0 ? <Arc key={i} a={2 * i} b={2 * i + 2} h={30} c={C.blue} w={6} o={o} ya={LY - 34} yb={LY - 34} /> : null;
        })}
        <Dots dots={EVEN_U.map((u) => ({ u }))} />
      </Stage>
      <Chip x={960} y={250} color={PUR} size={64} start={l1} center>biggest total?</Chip>
      <Mk x={1290} y={246} ok={false} start={l1 + 20} size={84} />
    </>
  );
};

// ================================================================= question
const Question: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} y={130} w={1720} size={56}>
      <div>
        Eleven real numbers <Tex tex="x_1,\dots,x_{11}" size={60} /> each lie <Mark on={L(scene, 0, 0.5)}>between 0 and 1</Mark>{' '}
        <Mark on={L(scene, 0, 0.8)}>(they may be equal)</Mark>. What is the <Mark on={L(scene, 2, 0.3)}>largest possible value</Mark> of the sum of{' '}
        <Mark on={L(scene, 1, 0.2)}><Tex tex="|x_i - x_j|" size={60} /></Mark> over all <Mark on={L(scene, 1, 0.6)}>55 pairs</Mark> <Tex tex="i<j" size={60} />?
      </div>
    </Card>
    <Choices x={160} y={560} start={() => L(scene, 1, 0.8)} items={['25', '30', '33', '36', '55']} />
  </>
);

// ================================================================= asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const drop = (i: number) => ease(f, L(scene, 0, 0.05) + i * 5, 12);
  const l1 = L(scene, 1, 0.1), l2 = L(scene, 2, 0.05);
  const hi = (i: number) => (i === 3 || i === 7) && ease(f, l1, 8) > 0 && f < l2;
  const out2 = 1 - ease(f, l2 - 6, 8);
  const pick = 5;
  return (
    <>
      <Stage>
        <Axis />
        {ease(f, L(scene, 0, 0.5), 10) > 0 && GAP_U.filter((_, i) => i === 0 || i === 10).map((u) => <circle key={u} cx={X(u)} cy={LY} r={46} fill={GRN} opacity={0.3 * ease(f, L(scene, 0, 0.5), 10) * out2} />)}
        {ease(f, l1, 10) > 0 && <Bracket x1={X(GAP_U[3])} x2={X(GAP_U[7])} y={LY - 80} c={PUR} o={ease(f, l1, 10) * out2} />}
        {GAP_U.map((u, i) => i !== pick && ease(f, l2, 12) > 0 && <Arc key={i} a={GAP_U[pick]} b={u} c={C.blue} w={4} o={0.55 * ease(f, l2 + i * 3, 10)} ya={LY - 26} yb={LY - 26} />)}
        {GAP_U.map((u, i) => <Dot key={i} u={u} c={hi(i) ? PUR : NEUT} o={drop(i)} dy={(1 - drop(i)) * -160} ring={i === pick && ease(f, l2, 8) > 0} />)}
      </Stage>
      <Chip x={960} y={470} color={GRN} size={48} start={L(scene, 0, 0.55)} end={l1 - 4} center solid={false}>0 and 1 are allowed</Chip>
      <TexAt x={960} y={170} start={l1 + 8} end={l2 - 6} tex={'|x_i-x_j| = \\text{distance}'} size={64} />
      <TexAt x={960} y={90} start={l2 + 20} tex={'\\dfrac{11 \\times 10}{2} = 55'} size={64} />
      <Chip x={960} y={270} color={PUR} size={48} start={L(scene, 2, 0.6)} center>biggest total distance</Chip>
    </>
  );
};

// ================================================================= try1
const QSmall: React.FC<{ ch?: boolean }> = ({ ch = true }) => (
  <>
    <Card x={100} y={130} w={1200} size={46}>
      Eleven real numbers <Tex tex="x_1,\dots,x_{11}" size={50} /> each lie between 0 and 1 (they may be equal). Largest possible value of the sum of <Tex tex="|x_i-x_j|" size={50} /> over all 55 pairs?
    </Card>
    {ch && <Choices x={100} y={560} start={() => 0} items={['25', '30', '33', '36', '55']} />}
  </>
);
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QSmall />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

// ================================================================= sol1-slide / sol1-ends: one mover
type Mover = { u: number; k: number; dy: number };
const SlideFig: React.FC<{ others: number[]; mover: Mover; show: number; frozen?: number; extra?: { u: number; k: number }[] }> = ({ others, mover, show, frozen = 0 }) => {
  const f = useCurrentFrame();
  void f;
  return (
    <>
      {others.map((u, i) => {
        const c = show > 0 ? (u < mover.u ? PUR : GRN) : NEUT;
        const base = show > 0 ? c : NEUT;
        const mix = show > 0 ? c : NEUT;
        void base;
        return <Dot key={i} u={u} c={mix} o={1} ring={false} halo={false} dash={false} dy={0} k={0} />;
      })}
      <Dot u={mover.u} k={mover.k} dy={mover.dy} c={INK} ring />
      {frozen > 0 && others.map((u, i) => <circle key={i} cx={X(u)} cy={LY} r={32} fill="none" stroke={C.blue} strokeWidth={4} strokeDasharray="4 7" opacity={frozen} />)}
    </>
  );
};
const bump = (u: number, others: number[]) => Math.max(0, ...others.map((o) => Math.max(0, 1 - Math.abs(u - o) / 1.3))) * -60;

const Sol1Slide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const behind = [0, 2, 4, 5, 7, 8], ahead = [12, 14, 17, 20], others = [...behind, ...ahead];
  const l = (i: number, t = 0) => L(scene, i, t);
  const u = kf(f, [[l(2, 0.15), 10], [l(2, 0.55), 11], [l(4, 0.05), 11], [l(4, 0.6), 13], [l(5, 0.05), 13], [l(5, 0.85), 20]]);
  const land = ease(f, l(5, 0.8), 12);
  const mover: Mover = { u, k: land, dy: bump(u, others.filter((o) => o > 11 && o < 20)) };
  const nb = others.filter((o) => o < u).length, na = 10 - nb;
  const show = ease(f, l(1, 0.12), 10);
  const sBehind = kf(f, [[0, 0]]);
  void sBehind;
  const t3 = l(3, 0.1);
  return (
    <>
      <Stage>
        <Axis />
        <SlideFig others={others} mover={mover} show={show} frozen={ease(f, l(0, 0.3), 12) * (1 - ease(f, l(1, 0.1), 12)) * 0.9} />
        {ease(f, l(2, 0.05), 8) > 0 && f < l(3, 0.9) && <path d={`M ${X(10) + 36} ${LY - 74} L ${X(10) + 120} ${LY - 74}`} stroke={INK} strokeWidth={8} strokeLinecap="round" markerEnd="url(#ah)" opacity={win(f, l(2, 0.05), l(3, 0))} />}
        <defs><marker id="ah" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 z" fill={INK} /></marker></defs>
      </Stage>
      <Chip x={260} y={190} color={PUR} start={l(1, 0.12)}>{nb} behind</Chip>
      <Chip x={1290} y={190} color={GRN} start={l(1, 0.12)}>{na} ahead</Chip>
      <Chip x={960} y={140} color={C.blue} size={48} start={l(0, 0.3)} end={l(1, 0.05)} center solid={false}>ten dots frozen, one slides</Chip>
      {range(6).map((i) => <Chip key={i} x={260 + i * 118} y={290} color={PUR} size={48} start={t3 + i * 4} end={l(4, 0)} solid={false}>+1</Chip>)}
      {range(4).map((i) => <Chip key={i} x={1220 + i * 118} y={290} color={GRN} size={48} start={t3 + 24 + i * 4} end={l(4, 0)} solid={false}>−1</Chip>)}
      <TexAt x={960} y={378} start={t3 + 40} end={l(4, 0)} tex={`${col(PUR, '6')} - ${col(GRN, '4')} = +2`} size={72} />
      <Chip x={960} y={490} color={C.green} size={48} start={l(3, 0.75)} end={l(4, 0)} center>total goes up</Chip>
    </>
  );
};

const Sol1Ends: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  // L0: 3 behind, 7 ahead, mover goes left to 0
  const o0 = [2, 5, 8, 12, 13, 15, 16, 17, 18, 20];
  const u0 = kf(f, [[l(0, 0.3), 10], [l(0, 0.95), 0]]);
  const nb0 = o0.filter((u) => u < u0).length;
  const sc0 = f < l(1, 0);
  // L1: 5 | 5 both ways
  const o1 = [1, 3, 5, 7, 8, 12, 13, 15, 17, 19];
  const sc1 = f >= l(1, 0) && f < l(2, 0);
  const u1 = kf(f, [[l(1, 0.25), 10], [l(1, 0.4), 11], [l(1, 0.55), 10], [l(1, 0.7), 9], [l(1, 0.85), 10]]);
  // L2: a dot sharing the mover's spot
  const sc2 = f >= l(2, 0) && f < l(3, 0);
  const u2 = kf(f, [[l(2, 0.35), 10], [l(2, 0.9), 15]]);
  const leave = ease(f, l(2, 0.35), 14);
  // L3: send dots to the ends one by one: 4 at 0, 7 at 1
  const sc3 = f >= l(3, 0);
  const dots3: DotP[] = range(11).map((i) => {
    const toLeft = i < 4;
    const t0 = l(3, 0.08 + 0.055 * i);
    const q2 = ease(f, t0, 22);
    const tk = toLeft ? i : 10 - i;
    const to = { u: toLeft ? 0 : 20, k: tk };
    return { u: lerp(GAP_U[i], to.u, q2), k: lerp(0, to.k, q2), dy: hop(q2, 70), c: q2 > 0.5 ? (toLeft ? PUR : GRN) : NEUT };
  });
  const arrow = (x1: number, x2: number, y: number, c: string, o: number) => <path d={`M ${x1} ${y} L ${x2} ${y}`} stroke={c} strokeWidth={10} strokeLinecap="round" markerEnd="url(#ah2)" opacity={o} />;
  return (
    <>
      <Stage>
        <defs><marker id="ah2" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 z" fill={INK} /></marker></defs>
        <Axis />
        {sc0 && (
          <g opacity={1 - ease(f, l(1, 0) - 10, 10)}>
            {o0.map((u, i) => <Dot key={i} u={u} c={u < u0 ? PUR : GRN} />)}
            <Dot u={u0} c={INK} ring />
            {arrow(X(10) - 50, X(10) - 190, LY - 90, INK, ease(f, l(0, 0.2), 8))}
          </g>
        )}
        {sc1 && (
          <g opacity={ease(f, l(1, 0), 8) * (1 - ease(f, l(2, 0) - 10, 10))}>
            {o1.map((u, i) => <Dot key={i} u={u} c={u < u1 ? PUR : GRN} />)}
            <Dot u={u1} c={INK} ring />
            {arrow(X(10) - 50, X(10) - 190, LY - 100, PUR, ease(f, l(1, 0.2), 8))}
            {arrow(X(10) + 50, X(10) + 190, LY - 100, GRN, ease(f, l(1, 0.2), 8))}
          </g>
        )}
        {sc2 && (
          <g opacity={ease(f, l(2, 0), 8) * (1 - ease(f, l(3, 0) - 10, 10))}>
            {[2, 5, 15, 18].map((u) => <Dot key={u} u={u} />)}
            <Dot u={10} c={C.blue} />
            <Dot u={u2} k={1 - leave} c={INK} ring />
            {leave > 0 && <rect x={X(10)} y={LY - 110} width={Math.max(0, X(u2) - X(10))} height={16} rx={8} fill={C.amber} />}
          </g>
        )}
        {sc3 && (
          <g opacity={ease(f, l(3, 0), 8)}>
            <Dots dots={dots3} />
          </g>
        )}
      </Stage>
      {sc0 && <Chip x={260} y={190} color={PUR} start={l(0, 0.05)} end={l(1, 0)}>{nb0} behind</Chip>}
      {sc0 && <Chip x={1290} y={190} color={GRN} start={l(0, 0.05)} end={l(1, 0)}>{10 - nb0} ahead</Chip>}
      {sc1 && <Chip x={260} y={190} color={PUR} start={l(1, 0.05)} end={l(2, 0)}>5 behind</Chip>}
      {sc1 && <Chip x={1290} y={190} color={GRN} start={l(1, 0.05)} end={l(2, 0)}>5 ahead</Chip>}
      <Chip x={960} y={300} color={C.green} start={l(1, 0.55)} end={l(2, 0)} center solid={false}>the total never drops</Chip>
      <Chip x={960} y={250} color={C.amber} size={48} start={l(2, 0.5)} end={l(3, 0)} center solid={false}>0 apart, then it grows</Chip>
      <Chip x={960} y={200} color={C.primary} size={60} start={l(4, 0.3)} center>every number is 0 or 1</Chip>
    </>
  );
};

// ================================================================= sol1-count
const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const rowT = [l(2, 0.05), l(2, 0.36), l(2, 0.68), l(3, 0.05), l(3, 0.55)];
  const aF = kf(f, [[0, 4], [rowT[0] - 4, 4], [rowT[0] + 14, 1], [rowT[1] - 4, 1], [rowT[1] + 14, 2], [rowT[2] - 4, 2], [rowT[2] + 14, 3], [rowT[3] - 4, 3], [rowT[3] + 14, 4], [rowT[4] - 4, 4], [rowT[4] + 14, 5]]);
  const rows = ['1 \\times 10 = 10', '2 \\times 9 = 18', '3 \\times 8 = 24', '4 \\times 7 = 28', '5 \\times 6 = 30'];
  const last = ease(f, l(5, 0.05), 12);
  return (
    <>
      <Stage>
        <Axis />
        <Dots dots={endDots(11, aF, (i, p) => (p > 0.5 ? PUR : GRN))} />
        {ease(f, l(0, 0.15), 8) > 0 && (
          <g opacity={win(f, l(0, 0.15), l(0, 0.5))}>
            <PairRing c={PUR} />
          </g>
        )}
        {ease(f, l(0, 0.5), 8) > 0 && (
          <g opacity={win(f, l(0, 0.5), l(1, 0))}>
            <Bracket x1={X(0)} x2={X(20)} y={LY - 350} c={C.amber} />
          </g>
        )}
      </Stage>
      <Chip x={X(0) + 40} y={LY - 170} color={PUR} size={48} start={l(0, 0.12)} end={l(0, 0.5)} solid={false}>0 apart</Chip>
      <Chip x={960} y={LY - 440} color={C.amber} size={48} start={l(0, 0.55)} end={l(1, 0)} center solid={false}>1 apart</Chip>
      <TexAt x={960} y={76} start={l(1, 0.4)} tex={'\\text{total} = \\text{left} \\times \\text{right}'} size={60} />
      {rows.map((r, i) => (
        <TexAt key={i} x={960} y={164 + i * 68} start={rowT[i]} tex={r} size={56} color={i === 4 && last > 0 ? C.green : C.ink} />
      ))}
      <TexAt x={960} y={526} start={l(4, 0.3)} end={l(5, 0)} tex={'6 \\times 5 = 30,\\ 7 \\times 4 = 28,\\ \\dots'} size={52} color={C.muted} />
      {last > 0 && (
        <div style={{ position: 'absolute', left: 1300, top: 280, transform: `translateX(-50%) scale(${last})`, background: C.green, color: '#fff', borderRadius: 999, padding: '4px 44px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>
          B &nbsp;30
        </div>
      )}
      <Chime at={l(5, 0.95)} />
    </>
  );
};

// ================================================================= sol2-gaps
const GAP_LEN = GAP_U.slice(1).map((u, i) => u - GAP_U[i]);
const gapMid = (g: number) => (GAP_U[g] + GAP_U[g + 1]) / 2; // g = 0..9
const GapNums: React.FC<{ show: (g: number) => number; glow?: number; glowO?: number; hi?: number[]; hiO?: number }> = ({ show, glow = -1, glowO = 0, hi = [], hiO = 0 }) => (
  <>
    {range(10).map((g) => {
      const o = show(g);
      const isG = g === glow ? glowO : 0, isH = hi.includes(g) ? hiO : 0;
      const c = isG > 0 ? C.amber : isH > 0 ? C.blue : INK;
      return (
        <g key={g} opacity={o}>
          <Bracket x1={X(GAP_U[g]) + 4} x2={X(GAP_U[g + 1]) - 4} y={LY + 56} c={c} down />
          {isG > 0 && <rect x={X(GAP_U[g])} y={LY - 10} width={X(GAP_U[g + 1]) - X(GAP_U[g])} height={20} fill={C.amber} opacity={0.7 * isG} rx={10} />}
          {isH > 0 && <rect x={X(GAP_U[g])} y={LY - 10} width={X(GAP_U[g + 1]) - X(GAP_U[g])} height={20} fill={C.blue} opacity={0.6 * isH} rx={10} />}
          <text x={X(gapMid(g))} y={LY + 118} fontSize={48} fontWeight={900} textAnchor="middle" fill={c}>{g + 1}</text>
        </g>
      );
    })}
  </>
);

const Sol2Gaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const g3 = 2;
  const dots: DotP[] = GAP_U.map((u, i) => {
    const c = ease(f, l(4, 0.1), 10) > 0 ? (i <= g3 ? PUR : GRN) : NEUT;
    return { u, c };
  });
  const l4 = l(4, 0.12);
  return (
    <>
      <Stage>
        <Axis outer />
        <GapNums show={(g) => ease(f, l(1, 0.2) + g * 6, 8)} glow={g3} glowO={ease(f, l(3, 0.4), 8) > 0 ? win(f, l(3, 0.4)) : 0} hi={[4, 5, 6]} hiO={win(f, l(2, 0.3), l(3, 0))} />
        {ease(f, l(2, 0.3), 10) > 0 && <Bracket x1={X(GAP_U[4])} x2={X(GAP_U[7])} y={LY - 70} c={C.blue} o={win(f, l(2, 0.3), l(3, 0))} />}
        {[[0, 3], [1, 4], [2, 6], [0, 8], [1, 10]].map(([a, b], i) => <Arc key={i} a={GAP_U[a]} b={GAP_U[b]} c={C.blue} w={4} o={0.6 * ease(f, l4 + i * 6, 10)} />)}
        <Dots dots={dots} />
      </Stage>
      <TexAt x={960} y={330} start={l(2, 0.4)} end={l(3, 0)} tex={`${col(C.blue, '\\text{gap}_5+\\text{gap}_6+\\text{gap}_7')}`} size={56} />
      <Chip x={960} y={250} color={C.amber} size={52} start={l(3, 0.5)} end={l(4, 0)} center>how many pairs cross it?</Chip>
      <Chip x={X(3.5) - 40} y={LY - 250} color={C.amber} size={72} start={l(3, 0.6)} end={l(4, 0)} solid={false}>? ?</Chip>
      <TexAt x={960} y={230} start={l(4, 0.55)} tex={`${col(PUR, '3')} \\times ${col(GRN, '8')} = 24`} size={72} />
    </>
  );
};

// ================================================================= sol2-bound
const COUNTS = [10, 18, 24, 28, 30, 30, 28, 24, 18, 10];
const SEG = [C.blue, PUR];
const Sol2Bound: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const chipT = (g: number) => (g < 5 ? l(0, 0.08 + 0.2 * g) : l(1, 0.04 + 0.19 * (g - 5)));
  const chipsOut = ease(f, l(5, 0.02), 10);
  const p3 = ease(f, l(3, 0.15), 40); // gaps slide end to end
  const p5 = ease(f, l(5, 0.2), 30); // five at 0, six at 1
  const p6 = ease(f, l(6, 0.1), 30); // even spread
  const stackP = p5 * (1 - p6);
  const tgt = kf(f, [[0, 0], [l(5, 0.2), 0], [l(5, 0.2) + 30, 1], [l(6, 0.1), 1], [l(6, 0.1) + 30, 2]]);
  const dots: DotP[] = range(11).map((i) => {
    if (tgt <= 1) {
      const p = tgt, toLeft = i < 5;
      return { u: lerp(GAP_U[i], toLeft ? 0 : 20, p), k: lerp(0, toLeft ? i : 10 - i, p), dy: hop(p, 70) };
    }
    const p = tgt - 1, toLeft = i < 5;
    return { u: lerp(toLeft ? 0 : 20, EVEN_U[i], p), k: lerp(toLeft ? i : 10 - i, 0, p), dy: hop(p, 70) };
  });
  // gap bar under the line (y 780)
  const lens = GAP_LEN.map((len, g) => {
    const toWhole = lerp(len, g === 4 ? 20 : 0, p5);
    return lerp(toWhole, 2, p6);
  });
  const tot = lens.reduce((a, b) => a + b, 0);
  const spread = 26 * (1 - p3) * (1 - 0);
  let acc = 0;
  const segs = lens.map((len, g) => {
    const x0 = X(0) + 70 * acc + (g - 4.5) * spread * 0 + g * spread - 4.5 * spread;
    acc += len;
    return { x0, w: 70 * len };
  });
  void tot;
  const chipX = (g: number) => 340 + g * 138;
  return (
    <>
      <Stage>
        <Axis />
        {COUNTS.map((_, g) => {
          const o = ease(f, chipT(g), 10) * (1 - chipsOut);
          return o > 0 ? <path key={g} d={`M ${chipX(g)} 372 L ${X(gapMid(g))} ${LY - 40}`} stroke={C.line} strokeWidth={4} opacity={o} /> : null;
        })}
        <Dots dots={dots} />
        {ease(f, l(3, 0.05), 10) > 0 && segs.map((s, g) => s.w > 0.5 && <rect key={g} x={s.x0} y={768} width={s.w} height={32} rx={4} fill={SEG[g % 2]} opacity={ease(f, l(3, 0.05), 10)} stroke="#fff" strokeWidth={p3 > 0.99 ? 0 : 3} />)}
        {stackP > 0 && null}
      </Stage>
      {COUNTS.map((n, g) => {
        const o = ease(f, chipT(g), 10) * (1 - chipsOut);
        if (o <= 0) return null;
        const ring = (g === 4 || g === 5) && ease(f, l(2, 0.1), 10) * (1 - ease(f, l(3, 0), 8));
        return (
          <div key={g} style={{ position: 'absolute', left: chipX(g) - 56, top: 300, width: 112, textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, background: '#fff', border: `5px solid ${ring ? C.amber : C.line}`, borderRadius: 24, fontSize: 56, fontWeight: 900, color: ring ? C.amber : INK, boxShadow: ring ? '0 0 0 8px rgba(245,159,10,0.25)' : undefined }}>
            {n}
          </div>
        );
      })}
      <Chip x={960} y={190} color={C.amber} size={52} start={l(2, 0.1)} end={l(3, 0)} center solid={false}>each gap: at most 30 times</Chip>
      <TexAt x={960} y={170} start={l(3, 0.4)} end={l(4, 0)} tex={'\\text{gaps add up to} \\le 1'} size={64} />
      <TexAt x={960} y={170} start={l(4, 0.3)} end={l(5, 0)} tex={'\\text{total} \\le 30 \\times 1 = 30'} size={64} />
      <TexAt x={960} y={170} start={l(5, 0.3)} end={l(6, 0)} tex={'\\text{the 5th gap is the whole line}'} size={56} />
      <TexAt x={960} y={200} start={l(6, 0.3)} end={l(7, 0)} tex={'\\dfrac{10+18+24+28+30+30+28+24+18+10}{10}'} size={52} />
      <TexAt x={960} y={375} start={l(6, 0.55)} end={l(7, 0)} tex={'= \\dfrac{220}{10} = 22'} size={64} />
      <TexAt x={960} y={98} start={l(6, 0.15)} end={l(7, 0)} tex={'\\text{each gap} = 1/10'} size={52} color={C.blue} />
      <Card x={300} y={190} w={1320} start={l(7, 0.1)} size={52}>
        <div style={{ textAlign: 'center' }}>Distances between ALL pairs?<br />Count the pairs crossing each gap.</div>
      </Card>
      {ease(f, l(7, 0.05), 8) > 0 && null}
    </>
  );
};

// ================================================================= traps
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const S = (a: number, b: number, o = 1): DotP[] => [
    ...range(a).map((i) => ({ u: 0, k: i, c: PUR, o })),
    ...range(b).map((i) => ({ u: 20, k: i, c: GRN, o })),
  ];
  const sec = (i: number) => f >= l(i, 0);
  let dots: DotP[] = [];
  let extra: React.ReactNode = null;
  if (!sec(1)) dots = GAP_U.map((u) => ({ u, o: ease(f, l(0, 0.1), 10) }));
  else if (!sec(2)) {
    dots = [{ u: 0, k: 0, c: PUR }, { u: 0, k: 1, c: PUR }, { u: 20, k: 0, c: GRN }];
    extra = <PairRing c={C.red} />;
  } else if (!sec(3)) dots = [...S(6, 5), { u: 20, k: 5, dash: true }];
  else if (!sec(4)) dots = S(5, 5);
  else if (!sec(5)) {
    const q = ease(f, l(4, 0.1), 18);
    dots = [...S(5, 5), { u: 20, k: 5, c: GRN, o: q }];
    extra = <>{range(5).map((i) => <path key={i} d={`M ${X(20)} ${LY - 5 * PITCH} L ${X(0)} ${LY - i * PITCH}`} stroke={C.green} strokeWidth={4} opacity={0.65 * ease(f, l(4, 0.35) + i * 5, 8)} />)}</>;
  } else {
    const q = ease(f, l(5, 0.55), 22);
    dots = [...range(3).map((i) => ({ u: 0, k: i, c: PUR })), ...range(11).map((i) => ({ u: 20, k: i, c: GRN, o: i < 8 ? 1 : 1 - q }))];
  }
  return (
    <>
      <Stage>
        <Axis />
        {extra}
        <Dots dots={dots} />
      </Stage>
      <TexAt x={960} y={130} start={l(0, 0.3)} end={l(1, 0)} tex={`${col(C.red, '55 \\times 1 = 55')}`} size={72} />
      <Chip x={960} y={260} color={C.red} size={48} start={l(0, 0.5)} end={l(1, 0)} center solid={false}>all 55 pairs 1 apart?</Chip>
      <Chip x={X(0) + 50} y={LY - 170} color={C.red} size={48} start={l(1, 0.6)} end={l(2, 0)} solid={false}>0 apart</Chip>
      <Chip x={960} y={250} color={C.red} size={48} start={l(1, 0.1)} end={l(2, 0)} center solid={false}>3 dots, 2 share an end</Chip>
      <TexAt x={960} y={130} start={l(2, 0.3)} end={l(3, 0)} tex={`${col(C.red, '6 \\times 6 = 36')}`} size={72} />
      <TexAt x={960} y={250} start={l(2, 0.55)} end={l(3, 0)} tex={`${col(C.red, '6 + 6 = 12 \\text{ dots}')}`} size={60} />
      <TexAt x={960} y={130} start={l(3, 0.3)} end={l(4, 0)} tex={'5 \\times 5 = 25'} size={72} />
      <TexAt x={960} y={250} start={l(3, 0.55)} end={l(4, 0)} tex={'5 + 5 = 10 \\text{ dots}'} size={60} />
      <TexAt x={960} y={130} start={l(4, 0.55)} end={l(5, 0)} tex={`${col(C.green, '25 + 5 = 30')}`} size={72} />
      <TexAt x={960} y={130} start={l(5, 0.3)} tex={'3 \\times 11 = 33'} size={72} color={C.red} />
      <TexAt x={960} y={250} start={l(5, 0.4)} end={l(5, 0.62)} tex={'3 + 11 = 14 \\text{ dots}'} size={60} color={C.red} />
      <TexAt x={960} y={250} start={l(5, 0.78)} tex={'3 \\times 8 = 24'} size={72} />
    </>
  );
};

// ================================================================= variant
const VX = (u: number) => X(u);
const VAR_U = [1, 3, 4, 8, 9, 11, 12, 16, 19];
const VAxis: React.FC = () => <Axis labels={['2', '5']} mids={[[20 / 3, '3'], [40 / 3, '4']]} />;
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = ease(f, L(scene, 2, 0.2), 12);
  return (
    <>
      <Card x={160} y={130} w={1600} size={56}>
        Nine numbers, each from 2 to 5 (they may be equal). Largest possible sum of the distances over all 36 pairs?
      </Card>
      <Stage>
        <VAxis />
        <Dots dots={VAR_U.map((u) => ({ u }))} />
        {q > 0 && <Bracket x1={VX(0)} x2={VX(20)} y={LY - 90} c={PUR} o={q} />}
      </Stage>
      <Chip x={960} y={LY - 200} color={PUR} size={72} start={L(scene, 2, 0.25)} center>?</Chip>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} y={130} w={1200} size={46}>Nine numbers, each from 2 to 5 (they may be equal). Largest possible sum of the distances over all 36 pairs?</Card>
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const rowT = [l(1, 0.02), l(1, 0.3), l(1, 0.52), l(1, 0.72)];
  const aF = kf(f, [[0, 0], [l(0, 0.1), 0], [l(0, 0.9), 1], [rowT[1] - 4, 1], [rowT[1] + 14, 2], [rowT[2] - 4, 2], [rowT[2] + 14, 3], [rowT[3] - 4, 3], [rowT[3] + 14, 4]]);
  // dots start loose (VAR_U) and run to the ends one by one in line 0
  const loose = range(9).map((i) => {
    const q = ease(f, l(0, 0.08 + 0.09 * i), 20);
    const left = i < 1; // 1 | 8 first
    return { i, q, left };
  });
  const dots: DotP[] = aF >= 1 || f > l(0, 0.95)
    ? endDots(9, aF, (i, p) => (p > 0.5 ? PUR : GRN))
    : loose.map(({ i, q, left }) => ({ u: lerp(VAR_U[i], left ? 0 : 20, q), k: lerp(0, left ? 0 : 8 - i, q), dy: hop(q, 60), c: q > 0.5 ? (left ? PUR : GRN) : NEUT }));
  const rows = ['1 \\times 8 = 8', '2 \\times 7 = 14', '3 \\times 6 = 18', '4 \\times 5 = 20'];
  const l3 = l(3, 0.05);
  return (
    <>
      <Stage>
        <VAxis />
        <Dots dots={dots} />
        {ease(f, l(2, 0.1), 10) > 0 && <Bracket x1={VX(0)} x2={VX(20)} y={250} c={PUR} o={ease(f, l(2, 0.1), 10) * (1 - ease(f, l3 - 4, 8))} />}
      </Stage>
      {rows.map((r, i) => <TexAt key={i} x={960} y={110 + i * 72} start={rowT[i]} end={l(2, 0.05)} tex={r} size={56} color={i === 3 ? C.green : C.ink} />)}
      <TexAt x={960} y={110} start={l(2, 0.2)} end={l3} tex={'5 - 2 = 3'} size={64} color={PUR} />
      <TexAt x={960} y={150} start={l3} tex={`20 \\times 3 = ${col(C.green, '60')}`} size={96} />
      <Chime at={l(3, 0.95)} />
    </>
  );
};

// ================================================================= recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const dots: DotP[] = range(11).map((i) => {
    const q = ease(f, l(0, 0.25 + 0.05 * i), 22), toLeft = i < 5;
    return { u: lerp(GAP_U[i], toLeft ? 0 : 20, q), k: lerp(0, toLeft ? i : 10 - i, q), dy: hop(q, 70), c: q > 0.5 ? (toLeft ? PUR : GRN) : NEUT };
  });
  const out = 1 - ease(f, l(2, 0.05), 8);
  return (
    <>
      <div style={{ opacity: out }}>
        <Stage>
          <Axis />
          <Dots dots={dots} />
        </Stage>
        <Chip x={960} y={170} color={C.primary} size={60} start={l(0, 0.4)} end={l(1, 0)} center>push every dot to an end</Chip>
        <TexAt x={960} y={150} start={l(1, 0.3)} tex={`${col(PUR, '5')} \\times ${col(GRN, '6')} = 30`} size={88} />
      </div>
      <SignOff start={l(2, 0.1)} text="See you at the next one!" />
    </>
  );
};

// ================================================================= registry
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-slide': Sol1Slide,
  'sol1-ends': Sol1Ends,
  'sol1-count': Sol1Count,
  'sol2-gaps': Sol2Gaps,
  'sol2-bound': Sol2Bound,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the 0–1 line, eleven evenly spread dots, three arcs of different lengths. No answer, no stacks. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Spread', <span key="b">Them <span style={{ color: C.red }}>Out?</span></span>]}>
    <svg width={640} height={460} viewBox="0 0 640 460" style={{ display: 'block', overflow: 'visible' }}>
      <line x1={30} y1={330} x2={610} y2={330} stroke={INK} strokeWidth={12} strokeLinecap="round" />
      {[30, 610].map((x) => <line key={x} x1={x} y1={296} x2={x} y2={364} stroke={INK} strokeWidth={12} strokeLinecap="round" />)}
      {[[0, 3, C.violet], [2, 9, C.blue], [5, 10, C.green]].map(([a, b, c], i) => {
        const x1 = 30 + 58 * (a as number), x2 = 30 + 58 * (b as number);
        return <path key={i} d={`M ${x1} 300 Q ${(x1 + x2) / 2} ${300 - (x2 - x1) * 0.62} ${x2} 300`} fill="none" stroke={c as string} strokeWidth={12} strokeLinecap="round" />;
      })}
      {range(11).map((i) => <circle key={i} cx={30 + 58 * i} cy={330} r={22} fill={NEUT} stroke="#fff" strokeWidth={4} />)}
      <text x={30} y={440} fontSize={64} fontWeight={900} textAnchor="middle" fill={INK}>0</text>
      <text x={610} y={440} fontSize={64} fontWeight={900} textAnchor="middle" fill={INK}>1</text>
    </svg>
  </ThumbFrame>
);
void [fadeUp];
