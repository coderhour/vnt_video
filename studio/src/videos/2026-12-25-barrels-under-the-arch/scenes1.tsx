import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer, Mark } from '../../lib/ui';
import { BigV, Card, ChoiceRow, ChordV, Cr, Dt, Lbl, NEVER, PairV, PLUM, Pulse, RA, Sg, STONE, Svg, Tk, TexAt, TICK, CHIME, U, V, win, type Pt } from './parts';

const L = at;

// ---- View 1 (whole disk): disk, chord, small circles
const SMALL1: Pt[] = [U(-8, 15), U(8, 15)];
const Fig1: React.FC<{ shade?: number; circles?: number; o?: number }> = ({ shade = 0, circles = 1, o = 1 }) => {
  const [ax, ay] = U(-24, 7);
  const [bx, by] = U(24, 7);
  return (
    <g opacity={o}>
      <path d={`M ${ax} ${ay} A 350 350 0 0 1 ${bx} ${by} Z`} fill={C.amber} opacity={0.2 * shade} />
      <circle cx={440} cy={480} r={350} fill="none" stroke={C.ink} strokeWidth={6} />
      <Sg a={[ax, ay]} b={[bx, by]} w={11} />
      {SMALL1.map((c, i) => <Cr key={i} c={c} r={112} o={circles} />)}
    </g>
  );
};

// ============================================================ intro: two barrels under a bridge arch
const arcBand = () => {
  const R = 468;
  const ang = (x: number, y: number) => Math.atan2(y, x);
  const a = ang(-24, 7), b = ang(24, 7);
  const p = (t: number): Pt => [480 + R * Math.cos(t), 720 - R * Math.sin(t)];
  const A = p(a), B = p(b);
  return `M ${A[0]} ${A[1]} A ${R} ${R} 0 0 1 ${B[0]} ${B[1]}`;
};
export const Barrel: React.FC<{ c: Pt }> = ({ c }) => (
  <g>
    <circle cx={c[0]} cy={c[1]} r={144} fill="#e9c98c" stroke="#8a5a2b" strokeWidth={14} />
    <circle cx={c[0]} cy={c[1]} r={104} fill="none" stroke="#b07a3f" strokeWidth={8} />
    <circle cx={c[0]} cy={c[1]} r={58} fill="none" stroke="#b07a3f" strokeWidth={8} />
    <circle cx={c[0]} cy={c[1]} r={16} fill="#8a5a2b" />
  </g>
);
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = L(scene, 1, 0.1);
  return (
    <>
      <Svg>
        <path d={arcBand()} fill="none" stroke={STONE} strokeWidth={36} strokeLinecap="butt" />
        <rect x={20} y={594} width={920} height={44} rx={8} fill="#d8d1c2" />
        <line x1={20} y1={594} x2={940} y2={594} stroke={C.ink} strokeWidth={8} />
        <Barrel c={V(-8, 15)} />
        <Barrel c={V(8, 15)} />
        <g opacity={ease(f, q, 10)}>
          <Sg a={V(8, 15)} b={V(16, 15)} w={9} color={C.red} />
          <polygon points="768,450 740,436 740,464" fill={C.red} />
        </g>
      </Svg>
      <Lbl x={V(12, 15)[0]} y={V(12, 15)[1] - 76} w={160} align="center" size={96} color={C.red} start={q + 6}>?</Lbl>
    </>
  );
};

// ---- question card (right panel)
const QText: React.FC<{ size: number; marks?: number[] }> = ({ size, marks = [NEVER, NEVER, NEVER, NEVER] }) => (
  <div>
    Circle <Tex tex="\omega" size={size} /> has <Mark on={marks[0]}>radius <Tex tex="25" size={size} /></Mark>, and chord <Tex tex="AB" size={size} /> has <Mark on={marks[1]}>length <Tex tex="48" size={size} /></Mark>, dividing the disk into two regions.{' '}
    <Mark on={marks[2]}>Two congruent circles lie in the smaller region, touching each other, the chord, and the arc.</Mark>{' '}
    <Mark on={marks[3]}>What is the radius of each small circle?</Mark>
  </div>
);
const QBox: React.FC<{ y: number; size: number; marks?: number[] }> = ({ y, size, marks }) => (
  <div style={{ position: 'absolute', left: 960, top: y, width: 920, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 30px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    <QText size={size} marks={marks} />
  </div>
);

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const marks = [L(scene, 1, 0.6), L(scene, 2, 0.45), L(scene, 3, 0.1), L(scene, 4, 0.1)];
  const rO = U(0, 0);
  const rEnd: Pt = [rO[0] - 247, rO[1] + 247];
  const rp = ease(f, L(scene, 1, 0.55), 18);
  const sh = ease(f, L(scene, 3, 0.05), 20);
  const t0 = L(scene, 3, 0.3);
  const touch: Pt[] = [U(0, 15), U(-8, 7), U(8, 7), U(-11.76, 22.06), U(11.76, 22.06)];
  const sweep = win(f, L(scene, 4, 0.2), L(scene, 5, 0));
  return (
    <>
      <Svg>
        <g opacity={ease(f, 0, 14)}><Fig1 shade={sh} /></g>
        <Dt p={rO} color={C.ink} o={ease(f, L(scene, 1, 0.5), 8)} />
        <Sg a={rO} b={rEnd} w={7} prog={rp} />
        {/* span bracket under the chord */}
        <g opacity={ease(f, L(scene, 2, 0.4), 12)} stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round">
          <polyline points="104,408 104,424 776,424 776,408" />
        </g>
        {touch.map((p, i) => <Pulse key={i} p={p} start={t0 + i * 14} />)}
        <g opacity={sweep}>
          <Sg a={U(8, 15)} b={U(16, 15)} w={8} color={C.red} />
          <polygon points="664,270 636,256 636,284" fill={C.red} />
        </g>
      </Svg>
      <Lbl x={rO[0] - 215} y={rO[1] + 80} w={130} align="center" size={52} start={L(scene, 1, 0.7)}>25</Lbl>
      <Lbl x={600} y={434} w={160} align="center" size={52} start={L(scene, 2, 0.5)}>48</Lbl>
      <Lbl x={U(-24, 7)[0] - 46} y={330} w={60} size={52} start={L(scene, 2, 0)}>A</Lbl>
      <Lbl x={U(24, 7)[0] + 14} y={330} w={60} size={52} start={L(scene, 2, 0)}>B</Lbl>
      <Lbl x={U(12, 15)[0]} y={U(12, 15)[1] - 72} w={120} align="center" size={80} color={C.red} start={L(scene, 4, 0.2)} end={L(scene, 5, 0)}>?</Lbl>
      <QBox y={90} size={38} marks={marks} />
      <ChoiceRow x={960} y={560} light={(i) => L(scene, 5, 0.1 + i * 0.17)} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = [L(scene, 0, 0.12), L(scene, 0, 0.45), L(scene, 0, 0.72)];
  const g1 = ease(f, L(scene, 1, 0.05), 14);
  const r = ease(f, L(scene, 1, 0.45), 16);
  return (
    <>
      <Svg>
        <Fig1 shade={0} />
        <Sg a={U(-24, 7)} b={U(24, 7)} color={C.amber} w={15} o={win(f, a[0], a[1])} />
        <path d={`M ${U(-24, 7)[0]} ${U(-24, 7)[1]} A 350 350 0 0 1 ${U(24, 7)[0]} ${U(24, 7)[1]}`} fill="none" stroke={C.amber} strokeWidth={15} opacity={win(f, a[1], a[2])} />
        {SMALL1.map((c, i) => <Cr key={i} c={c} r={112} color={C.violet} w={12} fill="none" o={win(f, a[2])} />)}
        {SMALL1.map((c, i) => <Sg key={i} a={c} b={[c[0] + 112, c[1]]} w={8} color={C.red} prog={r} />)}
      </Svg>
      <Lbl x={U(-24, 7)[0] - 46} y={330} w={60} size={52} start={0}>A</Lbl>
      <Lbl x={U(24, 7)[0] + 14} y={330} w={60} size={52} start={0}>B</Lbl>
      <Card x={960} y={110} w={900} start={a[0]} border={C.amber} size={54}>ground = <b>chord AB</b></Card>
      <Card x={960} y={260} w={900} start={a[1]} border={C.amber} size={54}>bridge = <b>the arc</b></Card>
      <Card x={960} y={410} w={900} start={a[2]} border={C.violet} size={54}>barrels = <b>circles</b></Card>
      {SMALL1.map((c, i) => <Lbl key={i} x={c[0] + 56} y={c[1] - 64} w={80} align="center" size={56} color={C.red} start={L(scene, 1, 0.5)}>r</Lbl>)}
      <Card x={960} y={600} w={900} start={L(scene, 1, 0.05)} border={C.red} size={52}>same size → one number: <b style={{ color: C.red }}>r</b></Card>
      <div style={{ opacity: g1 * 0 }} />
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Svg><Fig1 /></Svg>
    <Lbl x={U(-24, 7)[0] - 46} y={330} w={60} size={52} start={0}>A</Lbl>
    <Lbl x={U(24, 7)[0] + 14} y={330} w={60} size={52} start={0}>B</Lbl>
    <QBox y={90} size={32} />
    <Countdown scene={scene} seconds={5} x={1420} y={590} tick={TICK} />
  </>
);

// ---- View 2 helper: label placement
const O2 = V(0, 0), M2 = V(0, 7), A2 = V(-24, 7), B2 = V(24, 7), K2 = V(0, 25), P2 = V(8, 15), Q2 = V(-8, 15), F2 = V(0, 15), T2 = V(11.76, 22.06);

// ============================================================ sol1-chord
export const SolChord: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  // slanted candidate paths from O to the chord, then only the perpendicular stays
  const slants: Pt[] = [V(-18, 7), V(-10, 7), V(-4, 7), V(6, 7), V(14, 7), V(20, 7)];
  const sl = win(f, L(scene, 2, 0.02), L(scene, 2, 0.28));
  return (
    <>
      <Svg>
        <BigV />
        <ChordV />
        <PairV o={0.4} fill={false} w={5} />
        <Sg a={F2} b={M2} color={C.muted} w={5} dash o={0} />
        {slants.map((p, i) => <Sg key={i} a={O2} b={p} color={C.muted} w={5} dash o={sl} />)}
        <Sg a={O2} b={M2} color={C.red} w={8} dash prog={ease(f, l1 + 10, 25)} o={1 - ease(f, l2 + 4, 6) * 0} />
        {/* triangle OMA */}
        <polygon points={`${O2} ${M2} ${A2}`} fill={C.violet} opacity={0.14 * ease(f, l3 + 10, 18)} />
        <Sg a={O2} b={A2} color={C.violet} w={6} o={ease(f, L(scene, 2, 0.45), 12) * 0.8} />
        <Sg a={O2} b={B2} color={C.violet} w={6} o={ease(f, L(scene, 2, 0.45), 12) * 0.8} />
        <Tk a={O2} b={A2} o={ease(f, L(scene, 2, 0.55), 10)} />
        <Tk a={O2} b={B2} o={ease(f, L(scene, 2, 0.55), 10)} />
        <RA v={M2} d1={[-1, 0]} d2={[0, 1]} o={ease(f, L(scene, 2, 0.4), 10)} />
        <Dt p={O2} color={C.ink} r={13} o={ease(f, 8, 8)} />
        <Dt p={P2} color={C.primary} r={13} o={ease(f, 20, 8)} />
        <Dt p={Q2} color={C.primary} r={13} o={ease(f, 32, 8)} />
        <Dt p={M2} color={C.ink} r={10} o={ease(f, L(scene, 2, 0.4), 8)} />
      </Svg>
      <Lbl x={O2[0] + 22} y={O2[1] - 10} w={80} size={52} start={l1 + 6}>O</Lbl>
      <Lbl x={M2[0] + 14} y={M2[1] - 62} w={80} size={52} start={L(scene, 2, 0.4)}>M</Lbl>
      <Lbl x={O2[0] + 70} y={650} w={300} size={52} color={C.red} start={l1 + 30} end={l2 + 20}>OM = ?</Lbl>
      <Lbl x={A2[0] - 10} y={A2[1] - 60} w={80} size={52} start={L(scene, 2, 0.6)}>A</Lbl>
      <Lbl x={B2[0] - 30} y={B2[1] - 60} w={80} size={52} start={L(scene, 2, 0.6)}>B</Lbl>
      <TexAt x={A2[0] + 46} y={A2[1] - 118} w={300} size={48} color={C.violet} start={L(scene, 2, 0.7)} tex="AM = 24" />
      <TexAt x={A2[0] + 110} y={A2[1] + 92} w={250} size={48} color={C.violet} start={l3 + 14} tex="OA = 25" />
      <Lbl x={O2[0] + 22} y={652} w={60} size={52} color={C.red} start={l4 + 150}>7</Lbl>
      <TexAt x={990} y={150} w={900} size={60} start={l4 + 10} tex="OM^2 = 25^2 - 24^2" />
      <TexAt x={990} y={250} w={900} size={60} start={l4 + 40} tex="= 625 - 576 = 49" />
      <TexAt x={990} y={350} w={900} size={64} color={C.green} start={l4 + 130} tex="OM = 7" />
    </>
  );
};

// ---- shared bits for sol1-centers / sol1-solve (View 2 with the 7 label)


// ============================================================ sol1-centers
export const SolCenters: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const flip = ease(f, l(5, 0.3), 16);
  const tangent = (): [Pt, Pt] => {
    // short tangent at T, perpendicular to O-T
    const d: Pt = [T2[0] - O2[0], T2[1] - O2[1]];
    const n = Math.hypot(d[0], d[1]);
    const t: Pt = [-d[1] / n, d[0] / n];
    return [[T2[0] - t[0] * 90, T2[1] - t[1] * 90], [T2[0] + t[0] * 90, T2[1] + t[1] * 90]];
  };
  const [ta, tb] = tangent();
  return (
    <>
      <Svg>
        <BigV />
        <ChordV />
        <Cr c={P2} r={144} o={ease(f, l(0, 0.5), 12)} />
        <Cr c={Q2} r={144} o={ease(f, l(5, 0.0), 12)} />
        <Sg a={F2} b={K2} color={C.muted} w={5} dash o={ease(f, l(1, 0.5), 10)} />
        <Sg a={O2} b={M2} color={C.violet} w={6} />
        <Dt p={O2} r={13} /><Dt p={P2} color={C.primary} r={13} />
        {/* r down from P to chord */}
        <Sg a={P2} b={V(8, 7)} color={C.red} w={8} prog={ease(f, l(1, 0.05), 18)} o={1 - ease(f, l(5, 0), 8)} />
        <Sg a={M2} b={F2} color={C.red} w={8} o={ease(f, l(1, 0.5), 10)} />
        <Sg a={V(-1.4, 7)} b={V(-1.4, 7)} />
        {/* bracket 7 + r on the middle line */}
        <g opacity={ease(f, l(1, 0.7), 12)} stroke={C.violet} strokeWidth={6} fill="none" strokeLinecap="round"><polyline points={`${O2[0] - 40},${O2[1]} ${O2[0] - 56},${O2[1]} ${O2[0] - 56},${F2[1]} ${O2[0] - 40},${F2[1]}`} /></g>
        {/* tangent at T */}
        <Pulse p={T2} start={l(2, 0.3)} />
        <Dt p={T2} color={C.amber} r={13} o={ease(f, l(2, 0.3), 8)} />
        <Sg a={ta} b={tb} color={C.amber} w={7} o={ease(f, l(2, 0.5), 12)} />
        <Sg a={O2} b={T2} color={C.violet} w={6} o={ease(f, l(3, 0.0), 12)} />
        <Sg a={P2} b={T2} color={C.violet} w={6} o={ease(f, l(3, 0.0), 12)} />
        <RA v={T2} d1={[-0.9, -0.43]} d2={[-0.43, 0.9]} o={ease(f, l(3, 0.25), 10)} s={22} />
        <g opacity={ease(f, l(3, 0.6), 10)}>
          <Sg a={O2} b={P2} color={C.violet} w={12} o={0.35} />
        </g>
        <Dt p={F2} color={C.ink} r={9} o={ease(f, l(5, 0.3), 8)} />
        <Pulse p={F2} start={l(5, 0.6)} color={C.violet} />
        {/* flip arrow */}
        <g opacity={ease(f, l(5, 0.1), 12)} stroke={C.violet} strokeWidth={7} fill="none" strokeLinecap="round">
          <path d={`M ${P2[0] - 44} ${P2[1] - 216} Q ${F2[0]} ${P2[1] - 270} ${Q2[0] + 44} ${Q2[1] - 216}`} />
          <polyline points={`${Q2[0] + 70},${Q2[1] - 214} ${Q2[0] + 44},${Q2[1] - 216} ${Q2[0] + 62},${Q2[1] - 238}`} />
          <polyline points={`${P2[0] - 70},${P2[1] - 214} ${P2[0] - 44},${P2[1] - 216} ${P2[0] - 62},${P2[1] - 238}`} />
        </g>
        {/* F-P segment with right angle at F */}
        <Sg a={F2} b={P2} color={C.red} w={8} prog={ease(f, l(6, 0.1), 16)} />
        <RA v={F2} d1={[1, 0]} d2={[0, 1]} o={ease(f, l(6, 0.55), 10)} />
        <Dt p={Q2} color={C.primary} r={13} o={ease(f, l(5, 0.2), 8)} />
      </Svg>
      <Lbl x={P2[0] + 28} y={P2[1] - 40} w={80} size={52} start={l(0, 0.55)}>P</Lbl>
      <Lbl x={O2[0] + 22} y={O2[1] - 10} w={80} size={52} start={0}>O</Lbl>
      <Lbl x={F2[0] + 72} y={F2[1] - 66} w={100} align="center" size={52} color={C.red} start={l(6, 0.3)}>r</Lbl>
      <TexAt x={990} y={300} w={800} size={56} color={C.violet} start={l(4, 0.1)} tex="OT = 25" />
      <TexAt x={990} y={380} w={800} size={56} color={C.red} start={l(4, 0.4)} tex="PT = r" />
      <TexAt x={990} y={460} w={800} size={56} color={C.violet} start={l(4, 0.7)} tex="OP = 25 - r" />
      <Lbl x={O2[0] - 105} y={600} w={80} align="right" size={52} color={C.violet} start={0}>7</Lbl>
      <Lbl x={P2[0] + 12} y={V(8, 11)[1] - 28} w={80} size={52} color={C.red} start={l(1, 0.2)} end={l(5, 0.0)}>r</Lbl>
      <Lbl x={O2[0] + 18} y={V(0, 10.5)[1] - 28} w={80} size={52} color={C.red} start={l(1, 0.55)}>r</Lbl>
      <Lbl x={O2[0] - 160} y={500} w={100} align="right" size={52} color={C.violet} start={l(1, 0.7)}>7 + r</Lbl>
      <Lbl x={T2[0] + 10} y={T2[1] - 70} w={60} size={52} color={C.amber} start={l(2, 0.3)}>T</Lbl>
      <Lbl x={T2[0] - 150} y={T2[1] - 20} w={100} align="right" size={44} color={C.ink} start={l(2, 0.55)} end={l(3, 0)}>tangent</Lbl>
      <Lbl x={O2[0] + 98} y={606} w={260} size={52} color={C.violet} start={l(4, 0.7)}>25 − r</Lbl>
      <Lbl x={(P2[0] + T2[0]) / 2 - 50} y={(P2[1] + T2[1]) / 2 - 14} w={60} size={52} color={C.red} start={l(4, 0.4)}>r</Lbl>
      <Card x={990} y={150} w={880} start={l(5, 0.45)} border={C.violet} size={44}>same height, same distance from O</Card>
      <div style={{ opacity: flip * 0 }} />
    </>
  );
};


// ============================================================ sol1-solve
export const SolSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const tri = ease(f, l(0, 0.05), 18);
  const final = l(9, 0);
  const g = ease(f, final, 12); // labels become 8, 15, 17
  const swap = (a: string, b: string) => (f >= final ? b : a);
  const rows: [number, number | undefined, number, string, string?][] = []; // unused, kept simple below
  void rows;
  const rEnd = l(8, 0.88); // "r = 8" lands at the END of line 8
  const kill = l(5, 0.0);
  return (
    <>
      <Svg>
        <BigV />
        <ChordV />
        <PairV o={0.55} />
        <Sg a={F2} b={K2} color={C.muted} w={5} dash />
        <polygon points={`${O2} ${F2} ${P2}`} fill={C.violet} opacity={0.2 * tri} />
        <Sg a={O2} b={F2} color={C.violet} w={8} o={tri} />
        <Sg a={F2} b={P2} color={C.violet} w={8} o={tri} />
        <Sg a={O2} b={P2} color={C.violet} w={8} o={tri} />
        <RA v={F2} d1={[1, 0]} d2={[0, 1]} o={tri} />
        <Dt p={O2} r={13} /><Dt p={P2} color={C.primary} r={13} /><Dt p={F2} r={9} />
        <circle cx={P2[0]} cy={P2[1]} r={190} fill="none" stroke={C.green} strokeWidth={10} opacity={0.0 + 0 * g} />
      </Svg>
      <Lbl x={F2[0] - 28} y={640} w={160} align="right" size={52} color={C.violet} start={l(0, 0.45)} end={final}>7 + r</Lbl>
      <Lbl x={F2[0] - 28} y={640} w={160} align="right" size={52} color={C.violet} start={final + 4}>15</Lbl>
      <Lbl x={F2[0] + 72} y={F2[1] - 66} w={100} align="center" size={52} color={C.violet} start={l(0, 0.2)} end={final}>r</Lbl>
      <Lbl x={F2[0] + 72} y={F2[1] - 66} w={100} align="center" size={52} color={C.violet} start={final + 4}>8</Lbl>
      <Lbl x={O2[0] + 98} y={606} w={260} size={52} color={C.violet} start={l(0, 0.7)} end={final}>25 − r</Lbl>
      <Lbl x={O2[0] + 98} y={606} w={260} size={52} color={C.violet} start={final + 4}>17</Lbl>
      {/* right panel: one row per line */}
      <TexAt x={980} y={110} size={56} start={l(1, 0.15)} end={kill} tex="r^2 + (7+r)^2 = (25-r)^2" />
      <TexAt x={980} y={200} size={48} start={l(2, 0.35)} end={kill} tex="r^2 + 49 + 14r + r^2 = 2r^2 + 14r + 49" />
      <TexAt x={980} y={290} size={48} start={l(3, 0.35)} end={kill} tex="625 - 50r + r^2" />
      <TexAt x={980} y={380} size={50} start={l(4, 0.1)} end={final - 4} tex="2r^2 + 14r + 49 = 625 - 50r + r^2" />
      <TexAt x={980} y={455} size={48} start={l(4, 0.45)} end={l(5, 0)} color={C.violet} tex="-r^2 \qquad +50r \qquad -49" />
      <TexAt x={980} y={470} size={56} start={l(5, 0.25)} end={final - 4} tex="r^2 + 64r = 576" />
      <TexAt x={980} y={550} size={56} start={l(6, 0.35)} end={final - 4} tex="r(r + 64) = 576" />
      <TexAt x={980} y={630} size={48} start={l(7, 0.3)} end={final - 4} color={C.muted} tex="6 \times 70 = 420 \;\text{(too small)}" />
      <TexAt x={980} y={695} size={50} start={l(7, 0.65)} end={final - 4} color={C.green} tex="8 \times 72 = 576 \;\checkmark" />
      <TexAt x={980} y={755} size={64} start={rEnd - 14} end={final - 4} color={C.green} tex="r = 8" />
      <TexAt x={980} y={330} size={64} start={final + 4} color={C.green} tex="r = 8" />
      <TexAt x={980} y={420} size={52} start={final + 14} tex="8^2 + 15^2 = 64 + 225 = 289 = 17^2" />
      <Answer x={1730} y={238} value="A" start={rEnd} chime={CHIME} />
    </>
  );
};
