import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer, Mark } from '../../lib/ui';
import {
  BIG, CHIME, Card, ChoiceList, Coin, Dot, Hatch, KR, Ln, MID, OBIG, OVAR, Pl, RightMark, S3, Seg, Svg, T, T1, T2, TICK, TV, TriFill, TriRim, VAR, VMID,
  coinAt, kiteD, lap, lerp, poly, pulse, px, scrapD, sectorD, shiftT1, sliceD, tx, useL, vis, type P,
} from './parts';

const VI = 'rgba(123,97,255,0.55)';
const SW = 'rgba(12,194,129,0.30)';
const AMB = C.amber;
const AMBF = 'rgba(245,159,10,0.20)';
const SL = 'rgba(33,196,93,0.55)';
const PINK = '#e0529c';
const OC = (O: P[], tr: (p: P) => P) => O.map(tr);
const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const clampE = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) } as const;

/** Swept area = the centre path stroked 2 units wide. */
const Swept: React.FC<{ tr: (p: P) => P; O: P[]; k: number; o?: number }> = ({ tr, O, k, o = 1 }) => (
  <polygon points={poly(OC(O, tr))} fill="none" stroke={SW} strokeWidth={2 * k} strokeLinejoin="round" opacity={o} />
);
const Scraps: React.FC<{ O: P[]; tr: (p: P) => P; k: number; o?: number; fill?: string; ids?: number[] }> = ({ O, tr, k, o = 1, fill = VI, ids = [0, 1, 2] }) => (
  <>{ids.map((i) => <path key={i} d={scrapD(i, tr(O[i]), k)} fill={fill} stroke={fill} strokeWidth={2} strokeLinejoin="round" opacity={o} />)}</>
);
const MidTri: React.FC<{ tr: (p: P) => P; m: P[]; o?: number; fill?: string }> = ({ tr, m, o = 1, fill = VI }) => (
  <polygon points={poly(m.map(tr))} fill={fill} stroke={C.violet} strokeWidth={4} strokeLinejoin="round" opacity={o} />
);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = useL(scene);
  const tr = shiftT1(280);
  const k = 60;
  const u = lap(f, 4, L(0, 0.93), 0, 2) + 0.0;
  const c0 = tr(coinAt(u, OBIG));
  const q = ease2(f, L(1, 0.1), L(1, 0.42)); // coin leaves
  const r = ease2(f, L(1, 0.4), L(1, 0.85)); // scraps close in
  const target: P = [1560, 470];
  const kk = lerp(60, 95, r);
  const coinC: P = [lerp(c0[0], target[0], q), lerp(c0[1], target[1], q)];
  const flash = pulse(f, L(0, 0.86), 30);
  const so = f < L(0, 0.86) ? 0 : 1;
  return (
    <>
      <Svg>
        <TriFill tr={tr} pts={BIG} />
        <TriRim tr={tr} pts={BIG} />
        {[0, 1, 2].map((i) => {
          const c0i = tr(OBIG[i]);
          const ci: P = [lerp(c0i[0], target[0], r), lerp(c0i[1], target[1], r)];
          return <path key={i} d={scrapD(i, ci, kk)} fill={C.violet} fillOpacity={so * (0.55 + 0.4 * flash)} stroke={C.violet} strokeWidth={2 + 4 * flash} strokeLinejoin="round" opacity={so} />;
        })}
        <Coin c={coinC} k={kk} />
      </Svg>
    </>
  );
};
const ease2 = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clampE);

// ============================================================ question
const QCard: React.FC<{ L: (i: number, t?: number) => number; size?: number; w?: number }> = ({ L, size = 36 }) => (
  <>
    An equilateral triangle has side length <Mark on={L(1, 0.7)}>12</Mark>. A coin of radius <Mark on={L(2, 0.2)}>1</Mark> rolls around the inside. It always touches at least one side, and it goes all the way around.{' '}
    <Mark on={L(3, 0.1)}>What is the area of the part of the triangle that the coin never covers?</Mark>
  </>
);
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = useL(scene);
  const u = lap(f, L(3, 0), L(3, 0.92), 0, 3);
  const c = T1(coinAt(u, OBIG));
  const O = T1(OBIG[0]);
  return (
    <>
      <Svg>
        <TriFill tr={T1} pts={BIG} />
        <TriRim tr={T1} pts={BIG} />
        <Seg a={O} b={[O[0], 780]} color={C.red} w={6} p={Ln(f, L(2, 0.3))} o={f < L(3, 0) ? 1 : 0} />
        <circle cx={O[0]} cy={780} r={10 + 14 * pulse(f, L(2, 0.5))} fill={C.red} opacity={f < L(3, 0) ? vis(f, L(2, 0.35)) : 0} />
        <Coin c={c} />
      </Svg>
      <T x={460} y={818} tex="12" start={L(1, 0.7)} anchor="c" size={52} color={C.violet} />
      <T x={232} y={752} tex="1" start={L(2, 0.35)} end={L(3, 0)} anchor="c" size={52} color={C.red} />
      <Card x={980} y={96} w={900}><QCard L={L} /></Card>
      <ChoiceList x={980} y={410} start={L(3, 0.8)} gap={80} />
      <T x={1560} y={520} tex={tx`\text{area never}`} start={L(3, 0.4)} size={52} color={C.violet} />
      <T x={1560} y={590} tex={tx`\text{covered}=\,?`} start={L(3, 0.45)} size={52} color={C.violet} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = useL(scene);
  const u = 0.52 * ease2(f, L(0, 0.25), L(0, 0.95));
  const cp = coinAt(u, OBIG);
  const a = T1(OBIG[0]);
  const c = T1(cp);
  return (
    <>
      <Svg>
        <TriFill tr={T1} pts={BIG} />
        <line x1={a[0]} y1={a[1]} x2={c[0]} y2={c[1]} stroke={SW} strokeWidth={120} strokeLinecap="round" />
        <TriRim tr={T1} pts={BIG} />
        <Coin c={c} />
      </Svg>
      <T x={980} y={190} tex={tx`\text{coin: radius }1\text{, side }12`} start={L(0, 0.1)} size={56} />
      <T x={980} y={300} tex={tx`\text{wet paint}=\text{covered}`} start={L(0, 0.5)} size={56} color={C.primary} />
      <Pl x={980} y={470} start={L(1, 0.3)} color={C.violet} size={64}>Goal: unpainted area</Pl>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => {
  const L = useL(scene);
  const c = T1(OBIG[0]);
  return (
    <>
      <Svg>
        <TriFill tr={T1} pts={BIG} />
        <TriRim tr={T1} pts={BIG} />
        <Coin c={c} />
      </Svg>
      <T x={460} y={818} tex="12" start={0} anchor="c" size={52} color={C.violet} />
      <Card x={890} y={90} w={990} size={32}>
        An equilateral triangle has side length 12. A coin of radius 1 rolls all the way around the inside, always touching a side. What area does it never cover?
      </Card>
      <ChoiceList x={890} y={330} start={0} gap={78} />
      <Countdown scene={scene} seconds={5} x={1660} y={600} tick={TICK} />
      <T x={0} y={0} tex="" start={L(0, 0)} />
    </>
  );
};

// ============================================================ sol1-map
export const Map: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = useL(scene);
  const [a, b, cc] = OBIG.map(T1);
  const cen = T1([6, 1]);
  const cp = vis(f, L(0, 0.55));
  const barp = Ln(f, L(1, 0.3));
  const sw = vis(f, L(2, 0.05), undefined, 24);
  const vio = vis(f, L(2, 0.5), undefined, 20);
  return (
    <>
      <Svg>
        <TriFill tr={T1} pts={BIG} />
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={SW} strokeWidth={120} opacity={vis(f, L(1, 0.4), undefined, 16) * (1 - sw)} />
        <Swept tr={T1} O={OBIG} k={60} o={sw} />
        <MidTri tr={T1} m={MID} o={vio} />
        <Scraps O={OBIG} tr={T1} k={60} o={vio} />
        <TriRim tr={T1} pts={BIG} />
        <Coin c={cen} o={1 - sw} />
        <Seg a={cen} b={[cen[0], 780]} color={C.red} w={6} p={Ln(f, L(0, 0.15))} />
        {/* centre path draws itself, leg by leg */}
        <Seg a={a} b={b} color={C.primary} w={5} dash="14 12" p={Ln(f, L(0, 0.5), 20)} />
        <Seg a={b} b={cc} color={C.primary} w={5} dash="14 12" p={Ln(f, L(0, 0.68), 20)} />
        <Seg a={cc} b={a} color={C.primary} w={5} dash="14 12" p={Ln(f, L(0, 0.84), 20)} />
        <Seg a={T1([8.5, 0])} b={T1([8.5, 2])} color={AMB} w={8} p={barp} />
        <Dot c={T1([8.5, 0])} color={AMB} o={barp} />
        <Dot c={T1([8.5, 2])} color={AMB} o={barp} />
      </Svg>
      <T x={cen[0] + 36} y={cen[1] + 26} tex="1" start={L(0, 0.3)} end={L(1, 0)} anchor="c" size={52} color={C.red} />
      <T x={980} y={160} tex={tx`\text{center stays }1\text{ from the wall}`} start={L(0, 0.35)} size={52} color={C.primary} />
      <T x={980} y={290} tex={tx`1+1=2`} start={L(1, 0.35)} size={64} color={AMB} />
      <T x={980} y={390} tex={tx`\text{reach: }2\text{ in from the wall}`} start={L(1, 0.6)} size={52} />
      <T x={460} y={500} tex={tx`\text{middle}`} start={L(2, 0.6)} anchor="c" size={50} color="#fff" bg={C.violet} />
      <Pl x={980} y={560} start={L(2, 0.55)} color={C.violet} size={50}>middle</Pl>
      <Pl x={980} y={660} start={L(2, 0.7)} color={C.violet} size={50}>corner scrap ×3</Pl>
    </>
  );
};

// ============================================================ sol1-corner (View 2)
export const Corner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = useL(scene);
  const c = T2([S3, 1]);
  const slide = ease2(f, L(0, 0.2), L(0, 0.8));
  const cc: P = [lerp(c[0] + 330, c[0], slide), c[1]];
  const Pp = T2([S3, 0]);
  const Qq = T2([S3 / 2, 1.5]);
  const A = T2([0, 0]);
  const ks = 300;
  const s2 = vis(f, L(2, 0.05));
  const half1 = vis(f, L(3, 0.45));
  const fold = ease2(f, L(3, 0.55), L(3, 0.9));
  const p4 = vis(f, L(4, 0.1), L(6, 0));
  // pulled-out half (right panel)
  const sc = 150;
  const hA: P = [1090, 640], hP: P = [hA[0] + S3 * sc, hA[1]], hO: P = [hP[0], hA[1] - sc], hM: P = [hP[0], hA[1] + sc];
  const kiteO = vis(f, L(6, 0.4));
  return (
    <>
      <Svg>
        <clipPath id="c2"><rect x={60} y={130} width={900} height={700} /></clipPath>
        <g clipPath="url(#c2)">
          <polygon points={poly([[0, 0], [3.2, 0], [3.2, 4], [4 / S3, 4]].map((p) => T2(p as P)))} fill={C.card} />
          <path d={kiteD(0, c, ks)} fill={AMBF} opacity={kiteO} />
          <Seg a={A} b={T2([3, 0])} w={12} color="#333" />
          <Seg a={A} b={T2([1.6, 1.6 * S3])} w={12} color="#333" />
        </g>
        <Coin c={cc} k={300} />
        <g opacity={vis(f, L(1, 0.15), undefined, 12)}>
          <Seg a={c} b={Pp} color={C.red} w={7} p={Ln(f, L(1, 0.1))} />
          <Seg a={c} b={Qq} color={C.red} w={7} p={Ln(f, L(1, 0.3))} />
          <RightMark v={Pp} d1={[-1, 0]} d2={[0, -1]} s={34} o={vis(f, L(1, 0.5))} />
          <RightMark v={Qq} d1={[0.866, 0.5]} d2={[0.5, -0.866]} s={34} o={vis(f, L(1, 0.7))} />
        </g>
        <g opacity={s2}>
          <polygon points={poly([A, Pp, c, Qq])} fill="none" stroke={AMB} strokeWidth={9} strokeLinejoin="round" />
          {[A, Pp, c, Qq].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={12 + 14 * pulse(f, L(2, 0.15 + i * 0.2), 22)} fill={AMB} />)}
        </g>
        <g opacity={vis(f, L(3, 0.1), L(6, 0.3))}>
          <Seg a={A} b={c} color={C.primary} w={7} p={Ln(f, L(3, 0.1))} dash="16 10" />
          <path d={`M${A} L${Pp} L${c} Z`} fill={`rgba(12,194,129,${0.25 * half1})`} />
          <path d={`M${A} L${c} L${Qq} Z`} fill={`rgba(123,97,255,${0.25 * half1 * fold})`} />
        </g>
        <g opacity={p4}>
          <polygon points={poly([hA, hP, hO])} fill="rgba(12,194,129,0.22)" stroke={C.primary} strokeWidth={7} strokeLinejoin="round" />
          <polygon points={poly([hA, hP, hM])} fill="none" stroke={C.muted} strokeWidth={6} strokeDasharray="12 10" opacity={vis(f, L(4, 0.55), undefined, 14)} />
          <polygon points={poly([hA, hO, hM])} fill="none" stroke={C.primary} strokeWidth={6} opacity={vis(f, L(4, 0.7), undefined, 14)} />
          <RightMark v={hP} d1={[-1, 0]} d2={[0, -1]} s={26} />
        </g>
      </Svg>
      <T x={A[0] + 118} y={A[1] - 34} tex={tx`60^\circ`} start={L(3, 0.05)} end={L(3, 0.5)} anchor="c" size={50} color={C.primary} />
      <T x={A[0] + 135} y={A[1] - 22} tex={tx`30^\circ`} start={L(3, 0.7)} end={L(4, 0)} anchor="c" size={0.001 * 50 + 44} color={C.primary} />
      <T x={c[0] + 26} y={(c[1] + Pp[1]) / 2} tex="1" start={L(1, 0.4)} end={L(3, 0)} size={52} color={C.red} />
      <T x={(c[0] + Qq[0]) / 2 + 24} y={(c[1] + Qq[1]) / 2 - 56} tex="1" start={L(1, 0.5)} end={L(3, 0)} size={52} color={C.red} />
      {[['A', A, -52, 10], ['P', Pp, 24, 48], ['O', c, 52, -20], ['Q', Qq, -52, -10]].map(([n, p, dx, dy], i) => (
        <T key={i} x={(p as P)[0] + (dx as number)} y={(p as P)[1] + (dy as number)} tex={n as string} start={L(2, 0.15 + i * 0.2)} end={L(3, 0)} anchor="c" size={52} color={AMB} />
      ))}
      <T x={1000} y={170} tex={tx`60^\circ=30^\circ+30^\circ`} start={L(3, 0.65)} end={L(4, 0)} size={60} color={C.primary} />
      <T x={1000} y={170} tex={tx`\text{half the kite}`} start={L(4, 0.05)} end={L(6, 0)} size={52} color={C.primary} />
      <T x={hA[0] - 60} y={hA[1] - 20} tex={tx`30^\circ`} start={L(4, 0.2)} end={L(6, 0)} anchor="c" size={48} color={C.primary} />
      <T x={hP[0] - 76} y={hP[1] - 34} tex={tx`90^\circ`} start={L(4, 0.2)} end={L(6, 0)} anchor="c" size={48} color={C.ink} />
      <T x={hP[0] - 70} y={hO[1] - 58} tex={tx`60^\circ`} start={L(4, 0.2)} end={L(6, 0)} size={48} color={C.violet} />
      <T x={1420} y={280} tex={tx`\text{long side }2`} start={L(5, 0.15)} end={L(6, 0)} size={54} />
      <T x={1420} y={360} tex={tx`\text{short side }1`} start={L(5, 0.25)} end={L(6, 0)} size={54} />
      <T x={1420} y={470} tex={tx`2^2-1^2=3`} start={L(5, 0.5)} end={L(6, 0)} size={54} />
      <T x={1420} y={560} tex={tx`\text{other leg}=\sqrt3`} start={L(5, 0.75)} end={L(6, 0)} size={54} color={C.violet} />
      <T x={hA[0] + 165} y={hA[1] + 36} tex={tx`\sqrt3`} start={L(5, 0.75)} end={L(6, 0)} anchor="c" size={48} color={C.violet} />
      <T x={hP[0] + 12} y={(hP[1] + hO[1]) / 2 - 24} tex="1" start={L(5, 0.15)} end={L(6, 0)} size={48} color={C.red} />
      <T x={hA[0] + 108} y={hA[1] - 113} tex="2" start={L(5, 0.15)} end={L(6, 0)} anchor="c" size={48} color={C.primary} />
      <T x={1000} y={150} tex={tx`\dfrac12\cdot1\cdot\sqrt3=\dfrac{\sqrt3}{2}`} start={L(6, 0.1)} size={60} />
      <T x={1000} y={360} tex={tx`2\times\dfrac{\sqrt3}{2}=\sqrt3`} start={L(6, 0.5)} size={60} color={AMB} box={AMB} />
    </>
  );
};

// ============================================================ sol1-slice (View 2)
export const Slice: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = useL(scene);
  const c = T2([S3, 1]);
  const Pp = T2([S3, 0]);
  const Qq = T2([S3 / 2, 1.5]);
  const A = T2([0, 0]);
  const pu = 1 + 0.04 * pulse(f, L(0, 0.2), 30);
  const scr = vis(f, L(3, 0.1));
  return (
    <>
      <Svg>
        <clipPath id="c2"><rect x={60} y={130} width={900} height={700} /></clipPath>
        <g clipPath="url(#c2)">
          <polygon points={poly([[0, 0], [3.2, 0], [3.2, 4], [4 / S3, 4]].map((p) => T2(p as P)))} fill={C.card} />
          <Seg a={A} b={T2([3, 0])} w={12} color="#333" />
          <Seg a={A} b={T2([1.6, 1.6 * S3])} w={12} color="#333" />
        </g>
        <Coin c={c} k={300} />
        <path d={sliceD(0, c, 300 * pu)} fill={SL} stroke={C.green} strokeWidth={6} />
        <path d={scrapD(0, c, 300)} fill={VI} opacity={scr} />
        <polygon points={poly([A, Pp, c, Qq])} fill="none" stroke={AMB} strokeWidth={9} strokeLinejoin="round" />
        <RightMark v={Pp} d1={[-1, 0]} d2={[0, -1]} s={34} o={vis(f, L(1, 0.15))} />
        <RightMark v={Qq} d1={[0.866, 0.5]} d2={[0.5, -0.866]} s={34} o={vis(f, L(1, 0.25))} />
      </Svg>
      <T x={c[0] - 110} y={c[1] + 90} tex={tx`?^\circ`} start={L(0, 0.2)} end={L(1, 0.7)} anchor="c" size={64} color={C.ink} />
      <T x={c[0] - 110} y={c[1] + 90} tex={tx`120^\circ`} start={L(1, 0.7)} anchor="c" size={56} color={C.ink} />
      <T x={Pp[0] + 56} y={Pp[1] - 40} tex={tx`90^\circ`} start={L(1, 0.15)} anchor="c" size={48} />
      <T x={Qq[0] - 80} y={Qq[1] - 36} tex={tx`90^\circ`} start={L(1, 0.25)} anchor="c" size={48} />
      <T x={A[0] + 125} y={A[1] - 30} tex={tx`60^\circ`} start={L(1, 0.35)} anchor="c" size={48} color={C.primary} />
      <T x={760} y={380} tex={tx`\pi`} start={L(2, 0.5)} anchor="c" size={70} color={C.primary} />
      <T x={1000} y={140} tex={tx`360-90-90-60=120`} start={L(1, 0.45)} size={56} />
      <T x={1000} y={230} tex={tx`\dfrac{120}{360}=\dfrac13`} start={L(2, 0.15)} size={56} />
      <T x={1000} y={400} tex={tx`\text{slice}=\pi/3`} start={L(2, 0.6)} size={56} color={C.green} />
      <T x={1000} y={500} tex={tx`\text{scrap}=\sqrt3-\pi/3`} start={L(3, 0.1)} size={56} color={C.violet} />
      <T x={1000} y={620} tex={tx`\times3=3\sqrt3-\pi`} start={L(3, 0.55)} size={58} color={C.violet} box={C.violet} />
    </>
  );
};

// ============================================================ sol1-hole
const tip = T1([2 * S3, 2]);
export const Hole: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = useL(scene);
  const [m1, m2, m3] = MID;
  const edges: [P, P][] = [[m1, m2], [m2, m3], [m3, m1]];
  const walls: [P, P][] = [[BIG[0], BIG[1]], [BIG[1], BIG[2]], [BIG[2], BIG[0]]];
  const cols = [C.blue, AMB, PINK];
  const perps: [P, P][] = [
    [[6, 2], [6, 0]],
    [[12 - 4.732, 4.196], [12 - 3.0, 5.196]],
    [[4.732, 4.196], [3.0, 5.196]],
  ];
  const mid1 = vis(f, L(0, 0.1));
  const par = vis(f, L(1, 0.15));
  const tri = vis(f, L(2, 0.15));
  const A = T1([0, 0]);
  const foot = T1([2 * S3, 0]);
  const leftFoot = T1([S3, 3]);
  const barX = 1000, barW = 840, un = barW / 12;
  const sx = (v: number) => barX + v * un;
  return (
    <>
      <Svg>
        <TriFill tr={T1} pts={BIG} />
        <MidTri tr={T1} m={MID} o={mid1} />
        <TriRim tr={T1} pts={BIG} />
        {perps.map(([a, b], i) => <Seg key={i} a={T1(a)} b={T1(b)} color={C.red} w={6} p={Ln(f, L(0, 0.35 + i * 0.1))} />)}
        <g opacity={par}>
          {edges.map(([a, b], i) => <Seg key={'e' + i} a={T1(a)} b={T1(b)} color={cols[i]} w={12} />)}
          {walls.map(([a, b], i) => <Seg key={'w' + i} a={T1(a)} b={T1(b)} color={cols[i]} w={12} />)}
        </g>
        <g opacity={vis(f, L(1, 0.15), L(2, 0.1))} />
        <g opacity={tri}>
          <polygon points={poly([A, foot, tip])} fill="rgba(12,194,129,0.28)" stroke={C.primary} strokeWidth={6} />
          <Seg a={tip} b={leftFoot} color={C.red} w={6} />
          <Seg a={A} b={tip} color={AMB} w={7} dash="12 8" />
          <RightMark v={foot} d1={[-1, 0]} d2={[0, -1]} s={22} />
        </g>
        {/* little 1 - sqrt3 - 2 triangle */}
        <g opacity={vis(f, L(2, 0.5), L(3, 0.4))}>
          <polygon points={poly([[1000, 470], [1000 + S3 * 100, 470], [1000 + S3 * 100, 370]])} fill="rgba(12,194,129,0.22)" stroke={C.primary} strokeWidth={6} strokeLinejoin="round" />
        </g>
        {/* bottom side split */}
        <g opacity={vis(f, L(3, 0.45))}>
          <rect x={sx(0)} y={560} width={2 * S3 * un} height={80} fill="rgba(12,194,129,0.25)" stroke={C.primary} strokeWidth={5} />
          <rect x={sx(2 * S3)} y={560} width={(12 - 4 * S3) * un} height={80} fill={VI} stroke={C.violet} strokeWidth={5} />
          <rect x={sx(12 - 2 * S3)} y={560} width={2 * S3 * un} height={80} fill="rgba(12,194,129,0.25)" stroke={C.primary} strokeWidth={5} />
        </g>
      </Svg>
      <T x={T1([6.5, 1])[0]} y={T1([6.5, 1])[1]} tex="2" start={L(0, 0.35)} anchor="c" size={52} color={C.red} />
      <T x={T1([7.86, 5.17])[0]} y={T1([7.86, 5.17])[1]} tex="2" start={L(0, 0.45)} anchor="c" size={52} color={C.red} />
      <T x={T1([4.14, 5.17])[0]} y={T1([4.14, 5.17])[1]} tex="2" start={L(0, 0.55)} anchor="c" size={52} color={C.red} />
      <T x={460} y={540} tex={tx`\text{side}=\,?`} start={L(1, 0.5)} anchor="c" size={52} color="#fff" bg={C.violet} />
      <T x={980} y={150} tex={tx`\text{edges are }2\text{ from the walls}`} start={L(0, 0.4)} end={L(1, 0.15)} size={52} color={C.red} />
      <T x={980} y={150} tex={tx`\text{three pairs of parallel edges}`} start={L(1, 0.2)} end={L(2, 0)} size={52} />
      <T x={tip[0] + 14} y={tip[1] + 22} tex="2" start={L(2, 0.35)} size={50} color={C.red} />
      <T x={mid(tip, leftFoot)[0] + 19} y={mid(tip, leftFoot)[1] - 33} tex="2" start={L(2, 0.45)} anchor="c" size={50} color={C.red} />
      <T x={1200} y={420} tex="1" start={L(2, 0.5)} end={L(3, 0.4)} anchor="c" size={48} />
      <T x={1000 + S3 * 50} y={510} tex={tx`\sqrt3`} start={L(2, 0.5)} end={L(3, 0.4)} anchor="c" size={48} />
      <T x={1060} y={380} tex="2" start={L(2, 0.5)} end={L(3, 0.4)} anchor="c" size={48} color={C.primary} />
      <T x={1260} y={410} tex={tx`\times2`} start={L(2, 0.7)} end={L(3, 0.4)} size={64} color={C.primary} />
      <T x={foot[0] / 2 + 40} y={foot[1] + 36} tex={tx`2\sqrt3`} start={L(3, 0.1)} anchor="c" size={48} color={C.primary} />
      <T x={980} y={160} tex={tx`\text{legs }2\text{ and }2\sqrt3`} start={L(3, 0.1)} size={52} color={C.primary} />
      <T x={sx(S3)} y={600} tex={tx`2\sqrt3`} start={L(3, 0.5)} anchor="c" size={48} />
      <T x={sx(6)} y={600} tex="?" start={L(3, 0.55)} end={L(4, 0.1)} anchor="c" size={52} color="#fff" />
      <T x={sx(12 - S3)} y={600} tex={tx`2\sqrt3`} start={L(3, 0.6)} anchor="c" size={48} />
      <T x={sx(6)} y={600} tex={tx`12-4\sqrt3`} start={L(4, 0.1)} anchor="c" size={44} color="#fff" />
      <T x={980} y={700} tex={tx`12-2\sqrt3-2\sqrt3=12-4\sqrt3`} start={L(4, 0.3)} size={54} box={C.violet} />
      <T x={980} y={800} tex={tx`\approx5.07`} start={L(4, 0.75)} size={40} color={C.muted} />
    </>
  );
};

// ============================================================ sol1-total
export const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = useL(scene);
  const sc = 1.3;
  const tr = ([x, y]: P): P => [150 + 60 * sc * (x - 2 * S3), 620 - 60 * sc * (y - 2)];
  return (
    <>
      <Svg>
        <polygon points={poly(MID.map(tr))} fill={VI} stroke={C.violet} strokeWidth={5} strokeLinejoin="round" />
      </Svg>
      <T x={tr([6, 3])[0]} y={tr([6, 3])[1]} tex="s" start={L(0, 0.3)} anchor="c" size={64} color="#fff" />
      <T x={tr([6, 2])[0]} y={tr([6, 2])[1] + 56} tex={tx`s=12-4\sqrt3`} start={L(0, 0.55)} anchor="c" size={50} color={C.violet} />
      <T x={980} y={70} tex={tx`\text{Area}=\dfrac{\sqrt3}{4}\cdot s^2`} start={L(0, 0.15)} end={L(3, 0.1)} size={56} />
      <T x={980} y={250} tex={tx`(12-4\sqrt3)^2`} start={L(1, 0.1)} end={L(3, 0.05)} size={54} />
      <T x={980} y={320} tex={tx`=144-2\cdot12\cdot4\sqrt3+(4\sqrt3)^2`} start={L(1, 0.35)} end={L(3, 0.05)} size={52} />
      <T x={980} y={390} tex={tx`=144-96\sqrt3+48`} start={L(1, 0.65)} end={L(3, 0.05)} size={54} />
      <T x={980} y={460} tex={tx`=192-96\sqrt3`} start={L(2, 0.2)} end={L(3, 0.05)} size={54} />
      <T x={980} y={100} tex={tx`192\cdot\dfrac{\sqrt3}{4}=48\sqrt3`} start={L(3, 0.25)} size={54} />
      <T x={980} y={270} tex={tx`96\sqrt3\cdot\dfrac{\sqrt3}{4}=\dfrac{96\cdot3}{4}=72`} start={L(3, 0.4)} size={54} />
      <T x={980} y={450} tex={tx`\text{middle}=48\sqrt3-72`} start={L(3, 0.7)} size={58} color={C.violet} box={C.violet} />
      <T x={980} y={570} tex={tx`+\;3\sqrt3-\pi`} start={L(4, 0.2)} size={58} color={C.violet} />
      <T x={980} y={670} tex={tx`=51\sqrt3-72-\pi`} start={L(5, 0.15)} size={62} color={C.green} />
      <T x={150} y={730} tex={tx`\text{scraps: }3\sqrt3-\pi`} start={L(4, 0.2)} size={52} color={C.violet} box={C.violet} />
      <Answer x={1740} y={700} value="C" start={L(5, 1)} chime={CHIME} />
    </>
  );
};

// ============================================================ sol2-hug
export const Hug: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = useL(scene);
  const slide = ease2(f, L(0, 0.12), L(0, 0.5));
  const grow = ease2(f, L(0, 0.55), L(0, 0.95));
  const k = lerp(60, 170, grow);
  const target: P = [lerp(460, 480, grow), lerp(500, 540, grow)];
  const ctrs: P[] = OBIG.map((o) => {
    const c = T1(o);
    return [lerp(c[0], target[0], slide), lerp(c[1], target[1], slide)] as P;
  });
  const lift = ease2(f, L(3, 0.45), L(3, 0.8));
  const bigO = 1 - 0.8 * slide;
  const hugC = ctrs[0];
  const tri = [KR[0].W, KR[1].W, KR[2].W].map((r) => px(hugC, k, r));
  const touch: P[] = [px(hugC, k, [0, -1]), px(hugC, k, [S3 / 2, 0.5]), px(hugC, k, [-S3 / 2, 0.5])];
  return (
    <>
      <Svg>
        <g opacity={bigO}>
          <TriFill tr={T1} pts={BIG} />
          <TriRim tr={T1} pts={BIG} />
        </g>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <path d={scrapD(i, ctrs[i], k)} fill={VI} stroke={C.violet} strokeWidth={2} />
            <path d={kiteD(i, ctrs[i], k)} fill="none" stroke={AMB} strokeWidth={5} strokeLinejoin="round" opacity={1 - vis(f, L(2, 0.1))} />
            <g transform={`translate(0 ${-lift * 200})`} opacity={1 - lift}><path d={sliceD(i, ctrs[i], k)} fill={SL} stroke={C.green} strokeWidth={4} /></g>
          </g>
        ))}
        <g opacity={vis(f, L(1, 0.2), L(2, 0))}>
          {[0, 1, 2].map((i) => {
            const a = Math.atan2(-(KR[i].W[1]), KR[i].W[0]);
            const r = k * 0.42;
            return <path key={i} d={`M${hugC[0] + r * Math.cos(a - 1.0472)},${hugC[1] + r * Math.sin(a - 1.0472)} A ${r} ${r} 0 0 1 ${hugC[0] + r * Math.cos(a + 1.0472)},${hugC[1] + r * Math.sin(a + 1.0472)}`} fill="none" stroke={C.ink} strokeWidth={4} />;
          })}
        </g>
        <g opacity={vis(f, L(2, 0.15))}>
          <polygon points={poly(tri)} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          {touch.map((p, i) => <Dot key={i} c={p} r={10 + 10 * pulse(f, L(2, 0.3 + i * 0.15), 20)} color={C.red} />)}
        </g>
      </Svg>
      {[0, 1, 2].map((i) => {
        const a = Math.atan2(-(KR[i].W[1]), KR[i].W[0]);
        return <T key={i} x={hugC[0] + k * 0.62 * Math.cos(a)} y={hugC[1] + k * 0.62 * Math.sin(a)} tex={tx`120^\circ`} start={L(1, 0.2 + i * 0.12)} end={L(2, 0)} anchor="c" size={48} />;
      })}
      <T x={980} y={160} tex={tx`3\times120^\circ=360^\circ`} start={L(1, 0.5)} size={58} />
      <T x={980} y={290} tex={tx`90^\circ+90^\circ=180^\circ`} start={L(2, 0.35)} size={58} />
      <T x={980} y={410} tex={tx`\text{a straight edge}`} start={L(2, 0.6)} end={L(3, 0)} size={52} color={C.muted} />
      <T x={980} y={470} tex={tx`3\times\sqrt3=3\sqrt3`} start={L(3, 0.1)} size={58} color={AMB} />
      <T x={980} y={560} tex={tx`-\;\pi`} start={L(3, 0.55)} size={58} color={C.green} />
      <T x={980} y={650} tex={tx`3\sqrt3-\pi`} start={L(3, 0.8)} size={62} color={C.violet} box={C.violet} />
    </>
  );
};

// ============================================================ sol2-scale
const equi = (c: P, s: number): P[] => [[c[0] - s / 2, c[1] + (s * S3) / 6], [c[0] + s / 2, c[1] + (s * S3) / 6], [c[0], c[1] - (s * S3) / 3]];
export const Scale: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = useL(scene);
  const row = vis(f, L(0, 0.15), L(3, 0));
  const nest = vis(f, L(3, 0.05));
  const s = 250;
  const cs: P[] = [[190, 470], [500, 470], [810, 470]];
  const cols = [C.primary, C.violet, '#333'];
  const rin = (s * S3) / 6;
  const A = T1([0, 0]);
  const inc = T1([6, 2 * S3]);
  const up = -360 * ease2(f, L(5, 0) + 8, L(5, 0) + 28); // line 4 rows move to the top once the old rows are gone
  return (
    <>
      <Svg>
        <g opacity={row}>
          {cs.map((c, i) => (
            <g key={i}>
              <polygon points={poly(equi(c, s))} fill={i === 1 ? VI : C.card} stroke={cols[i]} strokeWidth={7} strokeLinejoin="round" />
              <circle cx={c[0]} cy={c[1]} r={rin} fill="rgba(12,194,129,0.22)" stroke={C.primary} strokeWidth={5} />
            </g>
          ))}
          <g opacity={vis(f, L(1, 0.15), L(2, 0))}>
            <Seg a={cs[0]} b={[cs[0][0], cs[0][1] + rin]} color={C.red} w={5} />
            <Seg a={[cs[0][0], cs[0][1] + rin]} b={[cs[0][0] + s / 2, cs[0][1] + rin]} color={AMB} w={10} />
            <Dot c={cs[0]} r={6} />
          </g>
          <g opacity={vis(f, L(2, 0.15), L(3, 0))}>
            <Seg a={cs[2]} b={[cs[2][0], cs[2][1] + rin]} color={C.red} w={5} />
            <Seg a={[cs[2][0], cs[2][1] + rin]} b={[cs[2][0] + s / 2, cs[2][1] + rin]} color={AMB} w={10} />
            <Dot c={cs[2]} r={6} />
          </g>
        </g>
        <g opacity={nest}>
          <TriFill tr={T1} pts={BIG} />
          <MidTri tr={T1} m={MID} o={0.5} />
          <circle cx={inc[0]} cy={inc[1]} r={2 * S3 * 60} fill="none" stroke={C.primary} strokeWidth={5} strokeDasharray="12 8" />
          <circle cx={inc[0]} cy={inc[1]} r={(2 * S3 - 2) * 60} fill="rgba(12,194,129,0.22)" stroke={C.primary} strokeWidth={5} />
          <TriRim tr={T1} pts={BIG} />
          <Seg a={inc} b={[inc[0], A[1]]} color={C.red} w={5} o={vis(f, L(3, 0.2))} />
          <Seg a={T1([6, 0])} b={T1([6, 2])} color={AMB} w={10} o={vis(f, L(3, 0.4))} />
          <Dot c={inc} r={7} />
        </g>
      </Svg>
      <T x={cs[0][0]} y={cs[0][1] + 175} tex={tx`\text{hugging}`} start={L(0, 0.3)} end={L(3, 0)} anchor="c" size={48} color={C.primary} />
      <T x={cs[1][0]} y={cs[1][1] + 175} tex={tx`\text{middle}`} start={L(0, 0.45)} end={L(3, 0)} anchor="c" size={48} color={C.violet} />
      <T x={cs[2][0]} y={cs[2][1] + 175} tex={tx`\text{big}`} start={L(0, 0.6)} end={L(3, 0)} anchor="c" size={48} />
      <T x={cs[0][0] + 20} y={cs[0][1] + 28} tex="1" start={L(1, 0.3)} end={L(2, 0)} anchor="c" size={48} color={C.red} />
      <T x={cs[0][0] + s / 4} y={cs[0][1] + rin + 40} tex={tx`\sqrt3`} start={L(1, 0.4)} end={L(2, 0)} anchor="c" size={48} color={AMB} />
      <T x={cs[2][0] + 22} y={cs[2][1] + 30} tex="r" start={L(2, 0.3)} end={L(3, 0)} anchor="c" size={48} color={C.red} />
      <T x={cs[2][0] + s / 4} y={cs[2][1] + rin + 40} tex="6" start={L(2, 0.25)} end={L(3, 0)} anchor="c" size={48} color={AMB} />
      <T x={inc[0] - 80} y={inc[1] + 130} tex={tx`2\sqrt3`} start={L(3, 0.25)} anchor="c" size={48} color={C.red} bg="rgba(255,255,255,0.85)" />
      <T x={T1([6, 1])[0] + 40} y={T1([6, 1])[1] + 5} tex="2" start={L(3, 0.45)} anchor="c" size={48} color={AMB} />
      <T x={980} y={110} tex={tx`\text{half side}=\sqrt3\times\text{radius}`} start={L(1, 0.5)} end={L(5, 0)} size={52} color={AMB} />
      <T x={980} y={200} tex={tx`r=\dfrac{6}{\sqrt3}=\dfrac{6\sqrt3}{3}=2\sqrt3`} start={L(2, 0.5)} end={L(5, 0)} size={52} />
      <T x={980} y={360} tex={tx`r_{\text{mid}}=2\sqrt3-2`} start={L(3, 0.6)} end={L(5, 0)} size={54} color={C.violet} />
      <T x={980} y={470 + up} tex={tx`(2\sqrt3-2)^2=12-8\sqrt3+4`} start={L(4, 0.15)} size={52} />
      <T x={980} y={545 + up} tex={tx`=16-8\sqrt3`} start={L(4, 0.35)} size={54} color={C.violet} />
      <T x={980} y={655 + up} tex={tx`\text{radius }1\to\text{area }3\sqrt3`} start={L(4, 0.55)} size={50} color={C.primary} />
      <T x={980} y={735 + up} tex={tx`\text{middle's area}=3\sqrt3\cdot(2\sqrt3-2)^2`} start={L(4, 0.7)} size={48} color={C.primary} />
      <T x={980} y={500} tex={tx`3\sqrt3\cdot(16-8\sqrt3)=48\sqrt3-72\;\checkmark`} start={L(5, 0.35)} size={48} color={C.green} />
      <T x={980} y={585} tex={tx`8\sqrt3\cdot3\sqrt3=72`} start={L(5, 0.6)} size={52} color={C.muted} />
      <Pl x={980} y={770} start={L(6, 0.3)} color={C.violet} size={38} w={880}>scaled copies → one area gives the other</Pl>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = useL(scene);
  const stage = (i: number) => f >= L(i, 0) && f < L(i + 1, 0);
  const cK: P = [1500, 560];
  const kk = 170;
  const midHatch = vis(f, L(0, 0.4), L(1, 0));
  const scrapHatch = vis(f, L(1, 0.4), L(2, 0));
  const thin = vis(f, L(2, 0.2), L(3, 0));
  const good = vis(f, L(3, 0.35), L(4, 0));
  const kitesE = vis(f, L(4, 0.1));
  const blink = pulse(f, L(4, 0.55), 40) + pulse(f, L(4, 0.8), 40);
  return (
    <>
      <Svg>
        <Hatch />
        <TriFill tr={T1} pts={BIG} />
        <MidTri tr={T1} m={MID} o={stage(1) ? 1 : 0} />
        <polygon points={poly(MID.map(T1))} fill="url(#hatch)" stroke={C.red} strokeWidth={5} opacity={midHatch} />
        <Scraps O={OBIG} tr={T1} k={60} o={stage(0) || stage(4) ? (stage(0) ? 1 : 0.0) : 0} />
        {[0, 1, 2].map((i) => <path key={'h' + i} d={scrapD(i, T1(OBIG[i]), 60)} fill="url(#hatch)" stroke={C.red} strokeWidth={4} opacity={scrapHatch} />)}
        {[0, 1, 2].map((i) => (
          <g key={'k' + i} opacity={kitesE}>
            <path d={kiteD(i, T1(OBIG[i]), 60)} fill={AMBF} stroke={AMB} strokeWidth={4} />
            <path d={sliceD(i, T1(OBIG[i]), 60)} fill={`rgba(33,196,93,${0.35 + 0.5 * Math.min(1, blink)})`} />
          </g>
        ))}
        <TriRim tr={T1} pts={BIG} />
        <g opacity={vis(f, L(2, 0.1), L(4, 0))}>
          <path d={kiteD(0, cK, kk)} fill={AMBF} stroke={AMB} strokeWidth={6} strokeLinejoin="round" />
          <circle cx={cK[0]} cy={cK[1]} r={kk} fill="none" stroke={C.muted} strokeWidth={3} strokeDasharray="8 8" />
          <path d={sectorD(cK, kk, 180, 240)} fill="rgba(239,67,67,0.5)" stroke={C.red} strokeWidth={4} opacity={thin} />
          <path d={sectorD(cK, kk, 150, 270)} fill={SL} stroke={C.green} strokeWidth={4} opacity={good} />
        </g>
      </Svg>
      <T x={980} y={96} tex={tx`\text{A}\;\;3\sqrt3-\pi`} start={L(0, 0.05)} end={L(1, 0)} size={64} color={C.red} />
      <T x={980} y={200} tex={tx`\text{forgot the middle}`} start={L(0, 0.35)} end={L(1, 0)} size={54} color={C.red} />
      <T x={460} y={715} tex={tx`\text{forgotten}`} start={L(0, 0.45)} end={L(1, 0)} anchor="c" size={50} color={C.red} bg="rgba(255,255,255,0.9)" />
      <T x={980} y={96} tex={tx`\text{B}\;\;48\sqrt3-72`} start={L(1, 0.05)} end={L(2, 0)} size={64} color={C.red} />
      <T x={980} y={200} tex={tx`\text{forgot the corners}`} start={L(1, 0.35)} end={L(2, 0)} size={54} color={C.red} />
      <T x={980} y={96} tex={tx`\text{D}\;\;51\sqrt3-72-\pi/2`} start={L(2, 0.05)} end={L(3, 0)} size={62} color={C.red} />
      <T x={980} y={200} tex={tx`3\times\dfrac{\pi}{6}=\dfrac{\pi}{2}`} start={L(2, 0.3)} end={L(3, 0)} size={58} color={C.red} />
      <T x={980} y={96} tex={tx`\text{D}\;\;51\sqrt3-72-\pi/2`} start={L(3, 0.05)} end={L(4, 0)} size={62} color={C.red} />
      <T x={980} y={200} tex={tx`3\times\dfrac{\pi}{3}=\pi`} start={L(3, 0.3)} end={L(4, 0)} size={58} color={C.green} />
      <T x={cK[0] - S3 * kk + 96} y={cK[1] + kk - 46} tex={tx`60^\circ`} start={L(3, 0.1)} end={L(4, 0)} anchor="c" size={48} />
      <T x={cK[0] - S3 * kk - 40} y={cK[1] + kk + 14} tex={tx`\text{wall's corner}`} start={L(3, 0.1)} end={L(4, 0)} size={48} color={C.muted} />
      <T x={cK[0] - 68} y={cK[1] + 40} tex={tx`120^\circ`} start={L(3, 0.45)} end={L(4, 0)} anchor="c" size={48} />
      <T x={980} y={96} tex={tx`\text{E}\;\;51\sqrt3-72`} start={L(4, 0.05)} size={64} color={C.red} />
      <T x={980} y={200} tex={tx`48\sqrt3-72+3\sqrt3=51\sqrt3-72`} start={L(4, 0.25)} size={52} />
      <T x={980} y={300} tex={tx`\text{covered!}`} start={L(4, 0.55)} size={60} color={C.green} />
    </>
  );
};

// ============================================================ variant
const VarFig: React.FC<{ coinC?: P; extra?: React.ReactNode; under?: React.ReactNode }> = ({ coinC, extra, under }) => (
  <Svg>
    <TriFill tr={TV} pts={VAR} />
    {under}
    <TriRim tr={TV} pts={VAR} />
    {extra}
    <Coin c={coinC ?? TV(OVAR[0])} k={68} />
  </Svg>
);
const VQ: React.FC = () => (
  <>
    Coin radius 1. Equilateral triangle, side <Tex tex={tx`6\sqrt3`} size={48} />. Area never covered = ?
  </>
);
export const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = useL(scene);
  const u = lap(f, L(1, 0.3), L(1, 0.95), 0, 3);
  return (
    <>
      <VarFig coinC={TV(coinAt(u, OVAR))} />
      <T x={TV([3 * S3, 0])[0]} y={818} tex={tx`6\sqrt3`} start={L(1, 0.2)} anchor="c" size={52} color={C.violet} />
      <Card x={980} y={170} w={900} start={L(0, 0.1)} size={46}><VQ /></Card>
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VarFig />
    <T x={TV([3 * S3, 0])[0]} y={818} tex={tx`6\sqrt3`} start={0} anchor="c" size={52} color={C.violet} />
    <Card x={980} y={90} w={900} size={40}><VQ /></Card>
    <Countdown scene={scene} seconds={5} x={1430} y={650} tick={TICK} />
  </>
);
export const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = useL(scene);
  const midO = vis(f, L(1, 0.1));
  return (
    <>
      <VarFig
        coinC={TV(OVAR[0])}
        under={<>
          <MidTri tr={TV} m={VMID} o={midO} />
          <Scraps O={OVAR} tr={TV} k={68} o={vis(f, L(0, 0.2))} />
        </>}
        extra={<Seg a={TV(VMID[0])} b={TV(VMID[1])} color={AMB} w={10} o={vis(f, L(1, 0.5))} />}
      />
      <T x={TV([3 * S3, 2])[0]} y={TV([3 * S3, 2])[1] + 50} tex={tx`2\sqrt3`} start={L(1, 0.7)} anchor="c" size={50} color={AMB} />
      <T x={980} y={120} tex={tx`\text{scraps: }3\sqrt3-\pi`} start={L(0, 0.35)} size={56} color={C.violet} />
      <T x={980} y={240} tex={tx`6\sqrt3-2\sqrt3-2\sqrt3`} start={L(1, 0.2)} size={54} />
      <T x={980} y={320} tex={tx`=6\sqrt3-4\sqrt3=2\sqrt3`} start={L(1, 0.55)} size={54} color={AMB} />
      <T x={980} y={430} tex={tx`(2\sqrt3)^2=12`} start={L(2, 0.15)} size={54} />
      <T x={980} y={510} tex={tx`12\cdot\dfrac{\sqrt3}{4}=3\sqrt3`} start={L(2, 0.5)} size={54} color={C.violet} />
      <T x={980} y={680} tex={tx`3\sqrt3+3\sqrt3-\pi=6\sqrt3-\pi`} start={L(3, 0.3)} size={58} color={C.green} box={C.green} />
      <Answer x={1740} y={330} value="✓" start={L(3, 1)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = useL(scene);
  const [a, b, cc] = OBIG.map(T1);
  const cen = T1([6, 1]);
  const cor = (i: number) => 1 + 0.25 * pulse(f, L(1, 0.1 + i * 0.15), 24);
  return (
    <>
      <Svg>
        <TriFill tr={T1} pts={BIG} />
        <MidTri tr={T1} m={MID} o={vis(f, L(1, 0.65)) * (0.6 + 0.4 * pulse(f, L(1, 0.65), 40))} />
        <Scraps O={OBIG} tr={T1} k={60} o={vis(f, L(1, 0.05))} />
        <TriRim tr={T1} pts={BIG} />
        <polygon points={poly([a, b, cc])} fill="none" stroke={C.primary} strokeWidth={5} strokeDasharray="14 12" />
        <Coin c={cen} />
        <Seg a={cen} b={[cen[0], 780]} color={C.red} w={6} />
        {[0, 1, 2].map((i) => <circle key={i} cx={T1(OBIG[i])[0]} cy={T1(OBIG[i])[1]} r={60 * cor(i)} fill="none" stroke={C.violet} strokeWidth={5} opacity={pulse(f, L(1, 0.1 + i * 0.15), 24)} />)}
      </Svg>
      <T x={cen[0] + 40} y={cen[1] + 28} tex="1" start={0} anchor="c" size={52} color={C.red} />
      <T x={980} y={170} tex={tx`\text{follow the center}`} start={L(0, 0.2)} size={60} color={C.primary} />
      <T x={980} y={290} tex={tx`\text{check the corners}`} start={L(1, 0.15)} size={60} color={C.violet} />
      <T x={980} y={410} tex={tx`\text{check the middle}`} start={L(1, 0.65)} size={60} color={C.violet} />
      <SignOff start={L(2, 0.1)} text="See you at the next one!" />
    </>
  );
};
