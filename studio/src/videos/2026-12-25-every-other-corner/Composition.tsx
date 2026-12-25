import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer, Mark } from '../../lib/ui';
import { bump, Card, CHIME, Chip, Lbl, Mk, NEVER, SLUG, Svg, TexAt, TICK, win } from './parts';

export { SLUG };
const L = at;

// ------------------------------------------------------------------ geometry (screen px, y down; brief)
type Pt = [number, number];
type Geo = { p: Pt[]; off: Pt[]; par: 0 | 1 };
const MAIN: Geo = {
  p: [[240, 672], [635.2, 786.6], [848, 672], [787.2, 276.8], [392, 162.2], [179.2, 276.8]],
  off: [[-52, 10], [0, 40], [52, 10], [48, -6], [40, -26], [-54, -8]],
  par: 0,
};
const VAR: Geo = {
  p: [[160, 320], [200, 660], [520, 800], [760, 660], [720, 320], [400, 180]],
  off: [[-50, -6], [-52, 24], [58, 22], [50, 10], [50, -8], [0, -36]],
  par: 1,
};
const M = MAIN.p;
const PCOL = [C.violet, '#f97316', C.primary];
const TINT = [C.violet, C.blue, '#e0489b'];
const SIDE_DIR = [[0, 1], [1, 2], [2, 3], [4, 3], [5, 4], [0, 5]]; // direction-matched, so parallel sides get the same chevron
const NEVER6 = [NEVER, NEVER, NEVER, NEVER, NEVER, NEVER];
const pts = (a: Pt[]) => a.map((q) => q.join(',')).join(' ');
const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const turnPt = (p: Pt, c: Pt): Pt => [2 * c[0] - p[0], 2 * c[1] - p[1]];
const flapIdx = (par: 0 | 1) => (par === 0 ? [[0, 1, 2], [2, 3, 4], [4, 5, 0]] : [[1, 2, 3], [3, 4, 5], [5, 0, 1]]);
const triIdx = (par: 0 | 1) => (par === 0 ? [0, 2, 4] : [1, 3, 5]);
const flapOf = (g: Geo, k: number): { tri: Pt[]; c: Pt } => {
  const t = flapIdx(g.par)[k].map((i) => g.p[i]);
  return { tri: t, c: mid(t[0], t[2]) };
};
const P0 = turnPt(M[1], mid(M[0], M[2])); // P = A + C - B
const pairsAt = (a: number, b: number, c: number) => [a, b, c, a, b, c];

const Chev: React.FC<{ p: Pt; q: Pt; col: string; o: number }> = ({ p, q, col, o }) => {
  const m = mid(p, q);
  const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy);
  const u = [dx / l, dy / l], n = [-u[1], u[0]];
  const w = (s: number): string => `${m[0] - 10 * u[0] + s * 18 * n[0]},${m[1] - 10 * u[1] + s * 18 * n[1]}`;
  return <polyline points={`${w(1)} ${m[0] + 10 * u[0]},${m[1] + 10 * u[1]} ${w(-1)}`} fill="none" stroke={col} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
};

/** Animated straight segment. */
const Seg: React.FC<{ p: Pt; q: Pt; col: string; w?: number; start: number; end?: number; dash?: string; dur?: number }> = ({ p, q, col, w = 8, start, end, dash, dur = 16 }) => {
  const f = useCurrentFrame();
  const e = ease(f, start, dur);
  const o = end === undefined ? 1 : 1 - ease(f, end, 8);
  if (e <= 0 || o <= 0) return null;
  return <line x1={p[0]} y1={p[1]} x2={p[0] + (q[0] - p[0]) * e} y2={p[1] + (q[1] - p[1]) * e} stroke={col} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};

const Dot: React.FC<{ p: Pt; col?: string; r?: number; start: number }> = ({ p, col = C.ink, r = 10, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  return o > 0 ? <circle cx={p[0]} cy={p[1]} r={r * o} fill={col} /> : null;
};

const Poly: React.FC<{ p: Pt[]; col: string; w?: number; fill?: string; start: number; end?: number; dash?: string }> = ({ p, col, w = 7, fill = 'none', start, end, dash }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  return o > 0 ? <polygon points={pts(p)} fill={fill} stroke={col} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash} opacity={o} /> : null;
};

/** A flap that makes a half turn about the middle of its triangle side; ghost stays, the copy keeps its landing place. */
const Turn: React.FC<{ tri: Pt[]; c: Pt; start: number; col: string; dur?: number; fillA?: number; appear?: number; dot?: boolean }> = ({ tri, c, start, col, dur = 48, fillA = 0.22, appear = -999, dot = true }) => {
  const f = useCurrentFrame();
  const e = ease(f, start, dur);
  const o = ease(f, appear, 12);
  const a = Math.round(fillA * 255).toString(16).padStart(2, '0');
  return (
    <g opacity={o}>
      <polygon points={pts(tri)} fill={col + '14'} stroke={col} strokeWidth={4} strokeDasharray="10 8" strokeLinejoin="round" opacity={0.7} />
      <polygon points={pts(tri)} fill={col + a} stroke={col} strokeWidth={6} strokeLinejoin="round" transform={`rotate(${180 * e} ${c[0]} ${c[1]})`} />
      {dot && <circle cx={c[0]} cy={c[1]} r={10 * ease(f, start - 14, 8)} fill={C.ink} />}
    </g>
  );
};

type FigProps = {
  g?: Geo; sideAt?: number[]; marks?: boolean; tri?: 'dash' | 'bold' | 'ac' | 'none'; triAt?: number; triFill?: number; flapFill?: number;
  flapCols?: string[]; lettersAt?: number; lpulse?: number[]; hexOp?: number; under?: React.ReactNode; children?: React.ReactNode;
};
const Fig: React.FC<FigProps> = ({ g = MAIN, sideAt = NEVER6, marks, tri = 'none', triAt = 0, triFill = 0, flapFill = 0, flapCols, lettersAt = 0, lpulse, hexOp = 1, under, children }) => {
  const f = useCurrentFrame();
  const P = g.p;
  const fl = flapIdx(g.par), ti = triIdx(g.par).map((i) => P[i]);
  const to = ease(f, triAt, 12);
  const sides: [Pt, Pt][] = [[ti[0], ti[1]], [ti[1], ti[2]], [ti[2], ti[0]]];
  return (
    <Svg>
      <polygon points={pts(P)} fill="#fff" opacity={hexOp} />
      {flapFill > 0 && fl.map((k, i) => <polygon key={i} points={pts(k.map((j) => P[j]))} fill={(flapCols ?? [C.violet, C.violet, C.violet])[i]} fillOpacity={0.3 * flapFill} />)}
      {triFill > 0 && <polygon points={pts(ti)} fill={C.primary} fillOpacity={0.3 * triFill} />}
      {under}
      {tri !== 'none' && sides.map(([p, q], i) => (tri === 'ac' && i > 0 ? null : (
        <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={C.primary} strokeWidth={tri === 'bold' ? 10 : 6} strokeDasharray={tri === 'bold' ? undefined : '16 12'} strokeLinecap="round" opacity={to} />
      )))}
      <polygon points={pts(P)} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" opacity={hexOp} />
      {SIDE_DIR.map(([a, b], i) => {
        const o = ease(f, sideAt[i], 10);
        if (o <= 0) return null;
        const col = PCOL[i % 3];
        return (
          <g key={i}>
            <line x1={P[a][0]} y1={P[a][1]} x2={P[b][0]} y2={P[b][1]} stroke={col} strokeWidth={11} strokeLinecap="round" opacity={o} />
            {marks && <Chev p={P[a]} q={P[b]} col={col} o={ease(f, sideAt[i] + 6, 8)} />}
          </g>
        );
      })}
      {P.map((q, i) => {
        const o = ease(f, lettersAt, 10);
        const s = 1 + 0.35 * bump(f, lpulse?.[i] ?? NEVER);
        return (
          <text key={i} x={q[0] + g.off[i][0]} y={q[1] + g.off[i][1]} textAnchor="middle" dominantBaseline="central" fontSize={52} fontWeight={900} fill={lpulse && bump(f, lpulse[i]) > 0 ? C.primary : C.ink} opacity={o}
            transform={`translate(${q[0] + g.off[i][0]},${q[1] + g.off[i][1]}) scale(${s}) translate(${-(q[0] + g.off[i][0])},${-(q[1] + g.off[i][1])})`}>
            {'ABCDEF'[i]}
          </text>
        );
      })}
      {children}
    </Svg>
  );
};

const Num: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, end, color = C.primary, children }) => (
  <Lbl x={x} y={y - 34} w={120} align="center" size={60} color={color} start={start} end={end}>{children}</Lbl>
);
const N7: Pt = [263, 401], N8: Pt = [544, 722], N9: Pt = [661, 380];
const Nums: React.FC<{ s: [number, number, number]; end?: number }> = ({ s, end }) => (
  <>
    <Num x={N7[0]} y={N7[1]} start={s[0]} end={end}>7</Num>
    <Num x={N8[0]} y={N8[1]} start={s[1]} end={end}>8</Num>
    <Num x={N9[0]} y={N9[1]} start={s[2]} end={end}>9</Num>
  </>
);

const Wob: React.FC<{ c: Pt; start: number; children: React.ReactNode }> = ({ c, start, children }) => {
  const f = useCurrentFrame();
  const t = (f - start) / 22;
  const r = t < 0 || t > 1 ? 0 : 5 * Math.sin(t * Math.PI * 2);
  return <div style={{ position: 'absolute', left: 0, top: 0, transform: `rotate(${r}deg)`, transformOrigin: `${c[0]}px ${c[1]}px` }}>{children}</div>;
};

/** Triangle / flaps comparison cards (intro and the tie). */
const Duel: React.FC<{ y: number; start: number; wob?: number; eq?: boolean }> = ({ y, start, wob = NEVER, eq }) => (
  <>
    <Wob c={[1160, y + 40]} start={wob}><Card x={980} y={y} w={330} border={C.primary} size={52} start={start}>triangle</Card></Wob>
    <Lbl x={1390} y={y - 20} w={140} align="center" size={110} color={eq ? C.green : C.violet} start={start + 6}>{eq ? '=' : '?'}</Lbl>
    <Wob c={[1680, y + 40]} start={wob}><Card x={1470} y={y} w={410} border={C.violet} size={52} start={start + 3}>three flaps</Card></Wob>
  </>
);

// ------------------------------------------------------------------ question card and choices
const QCard: React.FC<{ y?: number; size?: number; marks?: number[] }> = ({ y = 80, size = 40, marks = [NEVER, NEVER, NEVER, NEVER] }) => (
  <div style={{ position: 'absolute', left: 1000, top: y, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    <Mark on={marks[0]}>Convex hexagon ABCDEF</Mark> has <Mark on={marks[1]}>AB = DE, BC = EF and CD = FA</Mark>, and each of these pairs of opposite sides is parallel.{' '}
    <Mark on={marks[2]}>Triangle ACE has side lengths 7, 8 and 9</Mark>. What is <Mark on={marks[3]}>the area of the hexagon</Mark>?
  </div>
);
const CH = ['12\\sqrt5', '18\\sqrt5', '24\\sqrt5', '36\\sqrt5', '48\\sqrt5'];
const Choices5: React.FC<{ y: number; size?: number; w?: number; show?: (i: number) => number }> = ({ y, size = 44, w = 880, show = () => 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1000, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: size < 40 ? 8 : 14 }}>
      {CH.map((c, i) => {
        const o = ease(f, show(i), 10);
        return (
          <div key={i} style={{ opacity: o, transform: `translateY(${(1 - o) * 12}px)`, background: '#fff', border: `5px solid ${C.line}`, borderRadius: 20, padding: size < 40 ? '2px 11px' : '4px 20px', display: 'flex', gap: size < 40 ? 8 : 12, alignItems: 'center', fontWeight: 900 }}>
            <span style={{ color: C.muted, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span><Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

const qMarks = (scene: Scene) => [L(scene, 0, 0.3), L(scene, 1, 0.3), L(scene, 2, 0.1), L(scene, 2, 0.7)];

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = bump(f, L(scene, 0, 0.18)), fl = bump(f, L(scene, 0, 0.6));
  return (
    <>
      <Fig tri="dash" triFill={t * 1.6} flapFill={fl * 1.6} />
      <Duel y={330} start={L(scene, 0, 0.5)} wob={L(scene, 1, 0.1)} />
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sAt = pairsAt(L(scene, 1, 0.1), L(scene, 1, 0.4), L(scene, 1, 0.7));
  return (
    <>
      <Fig sideAt={sAt} marks tri="dash" triAt={L(scene, 2, 0.1)} triFill={ease(f, L(scene, 2, 0.15), 12)} flapFill={ease(f, L(scene, 2, 0.78), 14) * 0.8}
        lpulse={range(6).map((i) => L(scene, 0, 0.12 + 0.12 * i))} />
      <Nums s={[L(scene, 2, 0.3), L(scene, 2, 0.45), L(scene, 2, 0.6)]} />
      <QCard y={104} marks={qMarks(scene)} />
      <Choices5 y={474} size={48} show={(i) => (i < 3 ? L(scene, 3, 0.12 + 0.3 * i) : L(scene, 4, 0.1 + 0.35 * (i - 3)))} />
      <Chip x={1000} y={694} color={C.violet} size={54} start={L(scene, 2, 0.78)}>hexagon area = ?</Chip>
    </>
  );
};

// ============================================================ asked
const sketch = (dent: boolean) => (dent ? '60,0 300,0 360,110 300,220 200,110 60,220 0,110' : '60,0 300,0 360,110 300,220 60,220 0,110');
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = ease(f, L(scene, 0, 0.55), 12);
  const ctr: Pt = [515, 470];
  const sides = SIDE_DIR.map(([a, b]) => mid(M[a], M[b]));
  const fl = ease(f, L(scene, 1, 0.6), 12);
  return (
    <>
      <Fig sideAt={range(6).map(() => 0)} marks tri="dash" flapFill={fl * 0.8} />
      {([['AB \\parallel DE', 0], ['BC \\parallel EF', 1], ['CD \\parallel FA', 2]] as [string, number][]).map(([t, i]) => (
        <Chip key={t} x={1000} y={60 + 100 * i} color={PCOL[i]} size={46} start={L(scene, 0, 0.1 + 0.15 * i)}><Tex tex={t} size={46} color={PCOL[i]} /></Chip>
      ))}
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
        <svg style={{ position: 'absolute', left: 1000, top: 380 }} width={380} height={240} viewBox="-10 -10 380 240"><polygon points={sketch(true)} fill="#fff" stroke={C.red} strokeWidth={8} strokeLinejoin="round" /></svg>
        <svg style={{ position: 'absolute', left: 1460, top: 380 }} width={380} height={240} viewBox="-10 -10 380 240"><polygon points={sketch(false)} fill="#fff" stroke={C.green} strokeWidth={8} strokeLinejoin="round" /></svg>
        <Lbl x={1190} y={640} w={380} align="center" size={46} color={C.red} start={0}>dented</Lbl>
        <Lbl x={1650} y={640} w={380} align="center" size={46} color={C.green} start={0}>convex</Lbl>
        <Mk x={1180} y={400} ok={false} start={L(scene, 0, 0.6)} size={64} />
        <Mk x={1640} y={400} ok start={L(scene, 0, 0.7)} size={64} />
      </div>
      {sides.map((m, i) => {
        const [a, b] = SIDE_DIR[i], l = Math.hypot(M[b][0] - M[a][0], M[b][1] - M[a][1]);
        let nx = -(M[b][1] - M[a][1]) / l, ny = (M[b][0] - M[a][0]) / l;
        if (nx * (m[0] - ctr[0]) + ny * (m[1] - ctr[1]) < 0) { nx = -nx; ny = -ny; }
        return <Lbl key={i} x={m[0] + nx * 60} y={m[1] + ny * 60 - 32} w={60} align="center" size={60} color={C.red} start={L(scene, 1, 0.05 + 0.07 * i)}>?</Lbl>;
      })}
      <Lbl x={1000} y={740} w={880} size={60} color={C.violet} start={L(scene, 1, 0.6)}>triangle + <span style={{ color: C.red }}>?</span> flaps</Lbl>
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Fig tri="dash" flapFill={0.8} sideAt={pairsAt(0, 0, 0)} />
    <Nums s={[0, 0, 0]} />
    <Card x={1000} y={104} w={880} size={40} border={C.violet} start={0}>Triangle ACE: 7, 8, 9. Opposite sides parallel and equal. Hexagon area = ?</Card>
    <Choices5 y={270} size={48} w={330} show={() => 0} />
    <Countdown scene={scene} seconds={5} x={1680} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-turn
const SolTurn: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [A, B, Cc, , E] = M;
  const m = mid(A, Cc), P = P0;
  const turn = flapOf(MAIN, 0);
  const l2 = L(scene, 2, 0);
  const p3 = L(scene, 3, 0.05), p4 = L(scene, 4, 0.05);
  void B; void E;
  return (
    <>
      <Fig tri="dash" sideAt={[p3, NEVER, NEVER, p4, NEVER, NEVER]} marks
        under={<>
          <Poly p={[A, B, Cc, P]} col={C.blue} w={7} start={l2 + 6} />
          <Seg p={P} q={Cc} col={C.violet} w={11} start={p3} />
        </>}>
        <Turn tri={turn.tri} c={m} start={L(scene, 0, 0.4)} col={TINT[0]} />
        <Chev p={P} q={Cc} col={C.violet} o={ease(f, p3 + 6, 8)} />
        <Dot p={P} col={C.red} r={12} start={L(scene, 1, 0.35)} />
      </Fig>
      <Lbl x={P[0] + 40} y={P[1] - 84} w={60} size={56} color={C.red} align="center" start={L(scene, 1, 0.4)}>P</Lbl>
      <Nums s={[0, 0, 0]} />
      <Chip x={1000} y={110} color={C.violet} size={42} start={L(scene, 0, 0.2)} end={L(scene, 2, 0)}>half turn about the middle of AC</Chip>
      <Chip x={1000} y={110} color={C.blue} size={42} start={l2 + 6}>parallelogram ABCP</Chip>
      <TexAt x={1440} y={260} w={880} size={60} start={L(scene, 4, 0.55)} tex={'PC \\parallel AB \\parallel DE'} />
      <TexAt x={1440} y={360} w={880} size={60} start={L(scene, 4, 0.75)} tex={'PC = AB = DE'} />
    </>
  );
};

// ============================================================ sol1-fill
const SolFill: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [A, B, Cc, D, E, F] = M;
  void B; void F;
  const P = P0;
  const fA = (k: number) => flapOf(MAIN, k);
  const l5 = L(scene, 5, 0), l6 = L(scene, 6, 0);
  const fill5 = 0.22 + 0.2 * ease(f, L(scene, 5, 0.2), 20);
  const fade = 1 - ease(f, L(scene, 5, 0.2), 20);
  const pk = bump(f, L(scene, 4, 0.5)) + bump(f, L(scene, 4, 0.75));
  return (
    <>
      <Fig tri="dash" sideAt={[0, NEVER, NEVER, 0, NEVER, NEVER]} flapFill={0.55 * fade} flapCols={TINT}
        under={<>
          <Poly p={[Cc, D, E, P]} col={C.blue} w={7} start={L(scene, 0, 0.1)} end={L(scene, 1, 0.2)} />
          <Poly p={[E, F, A, P]} col={C.blue} w={7} start={L(scene, 3, 0.1)} end={L(scene, 4, 0.1)} />
        </>}>
        <Turn tri={fA(0).tri} c={fA(0).c} start={-999} col={TINT[0]} fillA={fill5} dot={false} />
        <Seg p={P} q={Cc} col={C.violet} w={11} start={-999} />
        <Seg p={E} q={P} col={C.ink} w={6} start={L(scene, 0, 0.55)} />
        <Seg p={Cc} q={E} col={C.primary} w={11} dash="16 12" start={L(scene, 1, 0.1)} end={L(scene, 2, 0)} />
        <Turn tri={fA(1).tri} c={fA(1).c} start={L(scene, 1, 0.4)} col={TINT[1]} fillA={fill5} />
        <Seg p={A} q={P} col="#f97316" w={11} start={L(scene, 2, 0.3)} />
        <Turn tri={fA(2).tri} c={fA(2).c} start={L(scene, 3, 0.4)} col={TINT[2]} fillA={fill5} />
        <Poly p={[A, Cc, E]} col={C.primary} w={12} dash="16 12" start={L(scene, 4, 0.15)} end={l5} />
        <Poly p={[A, Cc, E]} col={C.primary} w={10} start={l5 + 20} />
        {f >= l5 && [A, Cc, E].map((q, i) => <Seg key={i} p={P} q={q} col={C.ink} w={5} dash="10 8" start={l5} />)}
        <circle cx={P[0]} cy={P[1]} r={11 + 12 * pk} fill={C.red} opacity={ease(f, L(scene, 0, 0), 4)} />
      </Fig>
      <Dot p={mid(Cc, E)} start={L(scene, 1, 0.3)} />
      <Dot p={mid(E, A)} start={L(scene, 3, 0.3)} />
      <Lbl x={P[0] + 40} y={P[1] - 84} w={60} size={56} color={C.red} align="center" start={0}>P</Lbl>
      <Num x={N7[0]} y={N7[1]} start={0} end={l5}>7</Num>
      <Num x={N8[0]} y={N8[1]} start={0} end={l5}>8</Num>
      <Num x={N9[0]} y={N9[1]} start={0} end={l5}>9</Num>
      <TexAt x={1440} y={130} w={880} size={60} start={L(scene, 2, 0.5)} end={l6} tex={'AP \\parallel BC \\parallel EF'} />
      <TexAt x={1440} y={230} w={880} size={60} start={L(scene, 2, 0.75)} end={l6} tex={'AP = BC = EF'} />
      <Duel y={300} start={l6 + 4} eq />
      <Chip x={1230} y={470} color={C.green} solid size={72} start={l6 + 16}>TIE!</Chip>
      <TexAt x={1440} y={620} w={880} size={60} start={L(scene, 6, 0.6)} tex={'\\text{hexagon} = 2 \\times \\text{triangle}'} />
    </>
  );
};

// ============================================================ sol1-heron
const SolHeron: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l5 = L(scene, 5, 0);
  return (
    <>
      <Fig tri="bold" triFill={0.9} />
      <Nums s={[0, 0, 0]} />
      <TexAt x={1010} y={72} w={880} align="left" size={46} start={0} tex={'\\text{hexagon} = 2 \\times \\text{triangle}'} />
      <Card x={1000} y={150} w={880} size={42} start={L(scene, 1, 0.1)}>
        <div>Heron: <Tex tex={'\\sqrt{s(s-a)(s-b)(s-c)}'} size={46} /></div>
        <div>s = half the perimeter</div>
      </Card>
      <TexAt x={1010} y={320} w={380} align="left" size={48} start={L(scene, 1, 0.45)} tex={'7 + 8 + 9 = 24'} />
      <TexAt x={1450} y={320} w={440} align="left" size={48} start={L(scene, 1, 0.75)} tex={'s = 24 \\div 2 = 12'} />
      {['12 - 7 = 5', '12 - 8 = 4', '12 - 9 = 3'].map((t, i) => <TexAt key={t} x={1130 + 305 * i} y={400} w={290} size={48} start={L(scene, 2, 0.25 + 0.25 * i)} tex={t} />)}
      <TexAt x={1010} y={480} w={860} align="left" size={52} start={L(scene, 3, 0.3)} tex={'\\sqrt{12 \\cdot 5 \\cdot 4 \\cdot 3} = \\sqrt{720}'} />
      <TexAt x={1010} y={560} w={860} align="left" size={52} start={L(scene, 4, 0.2)} tex={'720 = 144 \\cdot 5'} />
      <TexAt x={1010} y={640} w={860} align="left" size={52} start={L(scene, 4, 0.55)} tex={'\\sqrt{720} = 12\\sqrt5'} />
      <TexAt x={493} y={380} w={300} size={64} color={C.primary} start={L(scene, 4, 0.7)} tex={'12\\sqrt5'} />
      <Card x={1000} y={745} w={620} border={C.green} size={52} start={L(scene, 5, 0.42)}><Tex tex={'2 \\times 12\\sqrt5 = 24\\sqrt5'} size={52} /></Card>
      <Answer x={1760} y={690} value="C" start={L(scene, 5, 0.97)} chime={CHIME} />
      {f < 0 && null}
    </>
  );
};

// ============================================================ sol2-slice
const N: Pt = [392, 672], G: Pt = [392, 276.8];
const Bracket: React.FC<{ y1: number; y2: number; label: string; start: number; end?: number }> = ({ y1, y2, label, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <>
      <Svg><path d={`M62 ${y1} H46 V${y2} H62`} fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" opacity={o} /></Svg>
      <Lbl x={72} y={(y1 + y2) / 2 - 34} w={60} size={60} color={C.ink} start={start} end={end}>{label}</Lbl>
    </>
  );
};
const SolSlice: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [A, B, Cc, D, E, F] = M;
  const l3 = L(scene, 3, 0);
  const capCol = '#e0489b';
  return (
    <>
      <Fig tri="ac" sideAt={[NEVER, NEVER, L(scene, 1, 0.35), NEVER, NEVER, L(scene, 1, 0.5)]} marks
        under={<>
          <Poly p={[A, Cc, D, F]} col="none" w={0} fill={C.primary + '2e'} start={L(scene, 1, 0.55)} />
          <Poly p={[D, E, F]} col="none" w={0} fill={capCol + '33'} start={l3 + 8} />
          <Poly p={[A, B, Cc]} col="none" w={0} fill={capCol + '33'} start={l3 + 8} />
        </>}>
        <Seg p={F} q={D} col={C.ink} w={10} start={L(scene, 0, 0.3)} dur={24} />
        <Seg p={A} q={Cc} col={C.ink} w={10} start={L(scene, 2, 0.2)} />
        <Seg p={E} q={N} col={C.red} w={6} dash="12 10" start={L(scene, 6, 0.55)} />
        <Dot p={G} col={C.red} start={L(scene, 6, 0.8)} />
        <Dot p={N} col={C.red} start={L(scene, 6, 0.7)} />
        {f >= l3 + 8 && <>
          <Seg p={A} q={B} col={C.violet} w={11} start={l3 + 8} />
          <Seg p={D} q={E} col={C.violet} w={11} start={l3 + 8} />
          <Seg p={B} q={Cc} col="#f97316" w={11} start={l3 + 14} />
          <Seg p={E} q={F} col="#f97316" w={11} start={l3 + 14} />
        </>}
      </Fig>
      <Num x={620} y={318} start={L(scene, 2, 0.4)}>8</Num>
      <Num x={N8[0]} y={N8[1]} start={L(scene, 2, 0.5)}>8</Num>
      <Chip x={1000} y={90} color={capCol} size={52} start={l3 + 30}>congruent</Chip>
      <TexAt x={1010} y={190} w={880} align="left" size={52} start={l3 + 40} tex={'FD = AC = 8'} />
      <Bracket y1={G[1]} y2={672} label="h" start={L(scene, 4, 0.3)} />
      <Bracket y1={162.2} y2={G[1]} label="k" start={L(scene, 4, 0.5)} />
      <Bracket y1={672} y2={786.6} label="k" start={L(scene, 4, 0.7)} />
      <TexAt x={1010} y={320} w={800} align="left" size={56} start={L(scene, 5, 0.3)} tex={'\\text{parallelogram} = 8h'} />
      <TexAt x={1010} y={400} w={860} align="left" size={56} start={L(scene, 5, 0.65)} tex={'\\text{each cap} = \\dfrac{1}{2} \\cdot 8k = 4k'} />
      <TexAt x={1010} y={540} w={860} align="left" size={56} start={L(scene, 5, 0.85)} tex={'\\text{both caps} = 8k'} />
      <TexAt x={1010} y={660} w={860} align="left" size={56} start={L(scene, 6, 0.3)} tex={'8h + 8k = 8(h + k)'} />
      <Lbl x={415} y={190} w={60} size={52} color={C.red} start={L(scene, 6, 0.8)}>k</Lbl>
      <Lbl x={415} y={440} w={60} size={52} color={C.red} start={L(scene, 6, 0.8)}>h</Lbl>
    </>
  );
};

// ============================================================ sol2-height
const SolHeight: SceneComponent = ({ scene }) => {
  const [, , Cc, , E] = M;
  void Cc;
  const l5 = L(scene, 5, 0);
  return (
    <>
      <Fig tri="dash" triFill={0.5}
        under={<polygon points={pts([M[0], M[2], M[3], M[5]])} fill="none" stroke={C.line} strokeWidth={5} strokeDasharray="10 8" />}>
        <Seg p={E} q={N} col={C.red} w={9} start={L(scene, 0, 0.1)} />
        <Poly p={[N, [N[0] + 30, N[1]], [N[0] + 30, N[1] - 30], [N[0], N[1] - 30]]} col={C.red} w={5} start={L(scene, 0, 0.45)} />
      </Fig>
      <Nums s={[0, 0, 0]} />
      <Lbl x={316} y={600} w={80} align="center" size={56} color={C.violet} start={L(scene, 0, 0.55)}>x</Lbl>
      <Lbl x={620} y={600} w={140} align="center" size={56} color={C.violet} start={L(scene, 0, 0.75)}>8 − x</Lbl>
      <TexAt x={1010} y={80} w={880} align="left" size={52} start={L(scene, 1, 0.25)} end={l5} tex={'7^2 - x^2 = 9^2 - (8-x)^2'} />
      <TexAt x={1010} y={158} w={880} align="left" size={52} start={L(scene, 1, 0.55)} end={l5} tex={'49 - x^2 = 81 - (8-x)^2'} />
      <Lbl x={1010} y={232} w={860} size={40} color={C.muted} start={L(scene, 1, 0.75)} end={l5}>both sides = the height squared</Lbl>
      <TexAt x={1010} y={292} w={880} align="left" size={52} start={L(scene, 2, 0.25)} end={l5} tex={'49 - \\cancel{x^2} = 81 - 64 + 16x - \\cancel{x^2}'} />
      <TexAt x={1010} y={372} w={880} align="left" size={52} start={L(scene, 2, 0.6)} end={l5} tex={'32 = 16x \\;\\Rightarrow\\; x = 2'} />
      <TexAt x={1010} y={452} w={880} align="left" size={52} start={L(scene, 3, 0.2)} end={l5} tex={'49 - 4 = 45'} />
      <TexAt x={1010} y={532} w={880} align="left" size={52} start={L(scene, 3, 0.5)} end={l5} tex={'\\sqrt{45} = \\sqrt{9 \\cdot 5} = 3\\sqrt5'} />
      <TexAt x={425} y={380} w={220} align="left" size={56} color={C.red} start={L(scene, 3, 0.6)} tex={'3\\sqrt5'} />
      <TexAt x={1010} y={612} w={880} align="left" size={52} start={L(scene, 4, 0.2)} end={l5} tex={'8 \\times 3\\sqrt5 = 24\\sqrt5'} />
      <Answer x={1740} y={690} value="C" start={L(scene, 4, 0.97)} chime={CHIME} />
      <Card x={1000} y={90} w={860} border={C.violet} size={48} start={l5 + 6}>a handy base?<br /><span style={{ color: C.violet }}>slice it</span></Card>
      <Card x={1000} y={300} w={860} border={C.primary} size={48} start={L(scene, 5, 0.5)}>only the triangle&apos;s area?<br /><span style={{ color: C.primary }}>Heron</span></Card>
    </>
  );
};

// ============================================================ traps
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [0, 1, 2, 3].map((i) => L(scene, i, 0));
  const ph = t.filter((x) => f >= x).length - 1;
  const cur = ['A', 'B', 'D', 'E'][Math.max(ph, 0)];
  const tw = f >= t[3] + 90;
  const rows: [string, string, string?][] = [
    ['12\\sqrt5', '', undefined],
    ['12\\sqrt5 + \\textcolor{#ef4343}{6}\\sqrt5 = 18\\sqrt5', "what you'd get if the flaps = half the triangle"],
    ['12\\sqrt5 + \\textcolor{#ef4343}{2 \\cdot} 12\\sqrt5 = 36\\sqrt5', "what you'd get if the flaps counted twice"],
    ['12\\sqrt5 + \\textcolor{#ef4343}{3 \\cdot} 12\\sqrt5 = 48\\sqrt5', "what you'd get if EACH flap = the triangle"],
  ];
  const tw0 = L(scene, 3, 0.55);
  const fl = flapOf(MAIN, 0);
  void fl;
  return (
    <>
      <Fig tri="dash" triFill={ph >= 0 ? 0.9 : 0}>
        {[0, 1, 2].map((k) => {
          const q = flapOf(MAIN, k);
          return <Turn key={k} tri={q.tri} c={q.c} start={-999} col={TINT[k]} fillA={0.22} dot={false} appear={tw ? tw0 : NEVER} />;
        })}
      </Fig>
      {ph === 0 && [[574, 722], [676, 380], [262, 380]].map((q, i) => <Lbl key={i} x={q[0] - 30} y={q[1] - 40} w={60} align="center" size={72} color={C.red} start={L(scene, 0, 0.35 + 0.15 * i)} end={t[1]}>?</Lbl>)}
      {['A', 'B', 'C', 'D', 'E'].map((l, i) => (
        <div key={l} style={{ position: 'absolute', left: 1000 + 100 * i, top: 20, width: 80, height: 80, borderRadius: 40, background: l === cur ? C.red : '#fff', color: l === cur ? '#fff' : C.muted, border: `5px solid ${l === cur ? C.red : C.line}`, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{l}</div>
      ))}
      {rows.map(([tex, note], i) => (
        <div key={i}>
          <TexAt x={1010} y={140 + 150 * i} w={880} align="left" size={52} start={L(scene, i, 0.35)} tex={tex} />
          {note && <Lbl x={1010} y={140 + 150 * i + 76} w={880} size={38} color={C.muted} start={L(scene, i, 0.6)}>{note}</Lbl>}
          <Mk x={1810} y={140 + 150 * i + 4} ok={false} start={L(scene, i, 0.8)} size={56} />
        </div>
      ))}
      <Lbl x={1000} y={780} w={880} size={44} color={C.green} start={tw0}>all 3 flaps together = the triangle</Lbl>
    </>
  );
};

// ============================================================ variant
const VarFig: React.FC<{ s: [number, number, number]; sideAt: number[]; triAt: number; extra?: React.ReactNode; flapFill?: number; children?: React.ReactNode }> = ({ s, sideAt, triAt, extra, flapFill = 0, children }) => (
  <>
    <Fig g={VAR} sideAt={sideAt} marks tri="dash" triAt={triAt} flapFill={flapFill}>{children}</Fig>
    <Num x={620} y={390} start={s[1]}>15</Num>
    <Num x={480} y={715} start={s[0]}>14</Num>
    <Num x={248} y={400} start={s[2]}>13</Num>
    {extra}
  </>
);
const VQ = 'This time, triangle BDF has sides 13, 14 and 15. What is the hexagon\u2019s area?';
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VarFig sideAt={pairsAt(L(scene, 0, 0.5), L(scene, 0, 0.7), L(scene, 0, 0.9))} triAt={L(scene, 1, 0.2)} s={[L(scene, 1, 0.5), L(scene, 1, 0.65), L(scene, 1, 0.8)]} />
    <Card x={1000} y={130} w={880} size={46} border={C.violet} start={L(scene, 0, 0.1)}>New convex hexagon: opposite sides parallel and equal again.</Card>
    <Card x={1000} y={330} w={880} size={46} border={C.violet} start={L(scene, 1, 0.1)}>{VQ}</Card>
    <Chip x={1000} y={600} color={C.violet} size={54} start={L(scene, 1, 0.85)}>hexagon area = ?</Chip>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VarFig sideAt={pairsAt(0, 0, 0)} triAt={0} s={[0, 0, 0]} />
    <Card x={1000} y={110} w={880} size={34} border={C.violet} start={0}>{VQ}</Card>
    <Countdown scene={scene} seconds={5} x={1440} y={640} tick={TICK} />
  </>
);

// ============================================================ variant-answer
const VarAns: SceneComponent = ({ scene }) => {
  const [t0, t1, t2] = [L(scene, 0, 0.15), L(scene, 0, 0.42), L(scene, 0, 0.7)];
  return (
    <>
      <VarFig sideAt={pairsAt(0, 0, 0)} triAt={0} s={[0, 0, 0]} flapFill={0.6}>
        {[t0, t1, t2].map((s, k) => { const q = flapOf(VAR, k); return <Turn key={k} tri={q.tri} c={q.c} start={s} col={TINT[k]} />; })}
      </VarFig>
      <TexAt x={1010} y={72} w={880} align="left" size={46} start={L(scene, 0, 0.8)} tex={'\\text{hexagon} = 2 \\times \\text{triangle}'} />
      <TexAt x={1010} y={150} w={800} align="left" size={52} start={L(scene, 1, 0.4)} tex={'13 + 14 + 15 = 42'} />
      <TexAt x={1010} y={225} w={800} align="left" size={52} start={L(scene, 1, 0.75)} tex={'42 \\div 2 = 21'} />
      {['21 - 13 = 8', '21 - 14 = 7', '21 - 15 = 6'].map((t, i) => <TexAt key={t} x={1010} y={300 + 58 * i} w={500} align="left" size={48} start={L(scene, 2, 0.25 + 0.25 * i)} tex={t} />)}
      <TexAt x={1010} y={490} w={860} align="left" size={52} start={L(scene, 3, 0.2)} tex={'21 \\cdot 8 \\cdot 7 \\cdot 6 = 7056'} />
      <TexAt x={1010} y={565} w={860} align="left" size={52} start={L(scene, 3, 0.6)} tex={'\\sqrt{7056} = 84'} />
      <Card x={1000} y={660} w={560} border={C.green} size={52} start={L(scene, 4, 0.63)}><Tex tex={'2 \\times 84 = 168'} size={52} /></Card>
      <Answer x={1740} y={680} value="168" start={L(scene, 4, 0.97)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = ease(f, L(scene, 1, 0.1), 14);
  return (
    <>
      <Fig sideAt={pairsAt(L(scene, 0, 0.1), L(scene, 0, 0.25), L(scene, 0, 0.4))} marks tri="dash" triAt={L(scene, 0, 0.55)} triFill={a * 0.5}>
        {[0, 1, 2].map((k) => { const q = flapOf(MAIN, k); return <Turn key={k} tri={q.tri} c={q.c} start={-999} col={TINT[k]} dot={false} appear={L(scene, 1, 0.1)} />; })}
      </Fig>
      <Card x={1000} y={170} w={880} size={50} border={C.primary} start={L(scene, 1, 0.3)}>
        <div>convex + opposite sides parallel and equal</div>
        <div style={{ color: C.primary, display: 'flex', alignItems: 'center', gap: 14 }}>→ triangle = <Tex tex={'\\dfrac{1}{2}'} size={56} /> hexagon</div>
      </Card>
      <SignOff start={L(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-turn': SolTurn,
  'sol1-fill': SolFill,
  'sol1-heron': SolHeron,
  'sol2-slice': SolSlice,
  'sol2-height': SolHeight,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the solid hexagon, the dashed triangle, labels 7, 8, 9. No P, no flaps turned in, no slice, no answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Too Little', <span key="t" style={{ color: C.red }}>Info?</span>]}>
    <svg width={640} height={600} viewBox="150 130 730 685">
      <polygon points={pts(M)} fill="#fff" stroke={C.ink} strokeWidth={11} strokeLinejoin="round" />
      <polygon points={pts([M[0], M[2], M[4]])} fill={C.primary} fillOpacity={0.25} stroke={C.primary} strokeWidth={10} strokeDasharray="22 16" strokeLinejoin="round" />
      <text x={262} y={392} textAnchor="middle" dominantBaseline="central" fontSize={78} fontWeight={900} fill={C.primary}>7</text>
      <text x={544} y={622} textAnchor="middle" dominantBaseline="central" fontSize={78} fontWeight={900} fill={C.primary}>8</text>
      <text x={668} y={372} textAnchor="middle" dominantBaseline="central" fontSize={78} fontWeight={900} fill={C.primary}>9</text>
    </svg>
  </ThumbFrame>
);
