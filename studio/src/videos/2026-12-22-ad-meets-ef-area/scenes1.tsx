import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import {
  AMB, Base, BLU, Card, CHOICES, ChoicePills, Chip, Cross, Dot, Fig, GRN, Hl, INK, L, Lbl, M, MAIN, Poly, Pulse, QV, RatioMarks, RED, Row, SIDE, Seg, T, TEAL, TICK, Ticks, Tx, V1, VIO, win, A, B, Cc, lp, NEVER, OK, PINK, type Pt,
} from './parts';

const RX = 1030;
const { D, E, F, P } = MAIN;
const PDCE = [P, D, Cc, E] as const;
const ADC = [A, D, Cc] as const;
const APE = [A, P, E] as const;
const AFP = [A, F, P] as const;
const AFE = [A, F, E] as const;

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = L(scene, 0, 0.08);
  const tX = L(scene, 0, 0.7);
  const tTick = L(scene, 1, 0.1);
  const tP = L(scene, 1, 0.42);
  const tXm = L(scene, 1, 0.72);
  const nx = (a: Pt, b: Pt): Pt => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; };
  const n = nx(A, D);
  const o = win(f, tTick);
  return (
    <>
      <Fig v={V1}>
        {(u) => (
          <>
            <Base u={u} />
            {o > 0 && (
              <g opacity={o}>
                <line x1={M[0] - n[0] * 40 * u} y1={M[1] - n[1] * 40 * u} x2={M[0] + n[0] * 40 * u} y2={M[1] + n[1] * 40 * u} stroke={INK} strokeWidth={7 * u} strokeDasharray={`${9 * u} ${8 * u}`} strokeLinecap="round" />
                <circle cx={M[0]} cy={M[1]} r={8 * u} fill="#fff" stroke={INK} strokeWidth={4 * u} />
              </g>
            )}
            <Tx u={u} p={[M[0] - 70 * u, M[1] + 8 * u]} t="?" color={INK} start={tTick + 6} size={64} />
            <Pulse u={u} p={P} start={tP} color={GRN} />
            <Cross u={u} p={M} start={tXm} size={30} />
          </>
        )}
      </Fig>
      <Chip x={RX + 30} y={230} start={t0} color={RED} size={120}>5/12 ?</Chip>
      {f >= tX && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <g opacity={ease(f, tX, 8)}>
            <path d={`M${RX + 100} 250 L${RX + 100 + 400 * ease(f, tX, 10)} ${250 + 150 * ease(f, tX, 10)}`} stroke={RED} strokeWidth={16} strokeLinecap="round" />
            <path d={`M${RX + 500} 250 L${RX + 500 - 400 * ease(f, tX + 5, 10)} ${250 + 150 * ease(f, tX + 5, 10)}`} stroke={RED} strokeWidth={16} strokeLinecap="round" />
          </g>
        </svg>
      )}
      <Lbl x={RX + 30} y={540} start={L(scene, 1, 0.05)} size={54} color={INK}>P = middle of AD ?</Lbl>
      <Lbl x={RX + 30} y={630} start={tXm} size={54} color={RED}>No: P is closer to A</Lbl>
    </>
  );
};

// ============================================================ question
const QCard: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; hl?: boolean; w?: number; size?: number; x?: number; y?: number }> = ({ scene, hl = true, w = 940, size = 44, x = 930, y = 110 }) => {
  const h = (i: number, t: number) => (hl ? L(scene, i, t) : -99);
  const k = (s: string) => <Tex tex={s} size={size} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.42, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      In triangle {k('ABC')}, point {k('D')} is on side {k('BC')} with <Hl on={h(0, 0.4)}>{k(T`BD : DC = 1 : 2`)}</Hl>, point {k('F')} is on {k('AB')} with <Hl on={h(1, 0.4)}>{k(T`AF : FB = 1 : 2`)}</Hl>, and point {k('E')} is on {k('AC')} with <Hl on={h(2, 0.4)}>{k(T`AE : EC = 3 : 1`)}</Hl>.{' '}
      <Hl on={h(3, 0.3)}>Segments {k('AD')} and {k('EF')} meet at {k('P')}.</Hl> What fraction of the area of triangle {k('ABC')} is the four-sided shape <Hl on={h(4, 0.3)}>{k('PDCE')}</Hl>?
    </div>
  );
};

export const Question: SceneComponent = ({ scene }) => {
  const tD = L(scene, 0, 0.35), tF = L(scene, 1, 0.35), tE = L(scene, 2, 0.35), tAD = L(scene, 3, 0.2), tP = L(scene, 3, 0.55);
  const pillT = [L(scene, 6, 0.02), L(scene, 6, 0.36), L(scene, 6, 0.68), L(scene, 7, 0.04), L(scene, 7, 0.55)];
  return (
    <>
      <QCard scene={scene} />
      <Fig v={QV}>
        {(u) => (
          <>
            <Base u={u} tD={tD} tF={tF} tE={tE} tAD={tAD} tEF={tAD} tP={tP} />
            <RatioMarks u={u} tBC={tD} tAB={tF} tAC={tE} />
            <Poly u={u} p={PDCE} fill={GRN} fo={0.35} start={L(scene, 4, 0.35)} />
            <Pulse u={u} p={P} start={tP} color={GRN} />
          </>
        )}
      </Fig>
      <ChoicePills x={930} y={640} start={(i) => pillT[i]} w={290} size={50} cols={3} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tADC = L(scene, 0, 0.25), tApe = L(scene, 0, 0.55), tLift = L(scene, 0, 0.72);
  const lift = ease(f, tLift, 22);
  const tq = L(scene, 1, 0.05), arrive = L(scene, 1, 0.6);
  const q = lp(A, P, ease(f, tq, arrive - tq));
  return (
    <>
      <Fig v={V1}>
        {(u) => (
          <>
            <Poly u={u} p={PDCE} fill={GRN} fo={0.35} start={0} />
            <Poly u={u} p={APE} fill={AMB} fo={0.5} start={tApe} end={tLift + 6} />
            <Poly u={u} p={APE} fill={AMB} fo={0.5} stroke={AMB} start={tLift} dx={100 * lift} dy={-20 * lift} op={1 - 0.45 * lift} />
            <Poly u={u} p={ADC} fill={BLU} fo={0.12} stroke={BLU} dash sw={10} start={tADC} />
            <Base u={u} />
            {f >= tq && f < arrive + 40 && <circle cx={q[0]} cy={q[1]} r={34 * u} fill={AMB} opacity={1 - ease(f, arrive + 20, 20)} />}
            {f >= tq && f < arrive + 40 && <text x={q[0]} y={q[1] + 2 * u} textAnchor="middle" dominantBaseline="central" fontSize={50 * u} fontWeight={900} fill="#fff" opacity={1 - ease(f, arrive + 20, 20)}>?</text>}
          </>
        )}
      </Fig>
      <Chip x={RX} y={130} start={L(scene, 0, 0.05)} color={INK} size={60}><Tex tex={T`[ABC] = 1`} size={60} /></Chip>
      <Row x={RX} y={290} start={L(scene, 0, 0.62)} tex={T`[PDCE] = [ADC] - [APE]`} size={58} />
      <Lbl x={RX} y={400} start={tADC} size={46} color={BLU}>dashed: triangle ADC</Lbl>
      <Lbl x={RX} y={470} start={tApe} size={46} color={AMB}>amber: triangle APE, cut away</Lbl>
      <Row x={RX} y={600} start={L(scene, 1, 0.4)} tex={T`\dfrac{AP}{AD} = \ ?`} size={70} box={GRN} />
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} hl={false} x={80} w={1100} size={36} y={100} />
    <Fig v={{ tx: 10, ty: 470, s: 0.4 }}>{(u) => <><Poly u={u} p={PDCE} fill={GRN} fo={0.3} start={-99} /><Base u={u} /></>}</Fig>
    <ChoicePills x={560} y={510} start={() => -99} w={270} size={46} cols={2} />
    <Countdown scene={scene} seconds={5} x={1500} y={500} tick={TICK} />
  </>
);

// ============================================================ sol1-tool
export const Tool: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const K: Pt = [1130, 640], U: Pt = [1800, 640], W: Pt = [1470, 250];
  const U3: Pt = lp(K, U, 1 / 3);
  const W3: Pt = lp(K, W, 3 / 4);
  const t1 = L(scene, 1, 0.4), t2 = L(scene, 2, 0.1), t2b = L(scene, 2, 0.55), t3 = L(scene, 3, 0.0);
  const demoO = 1 - ease(f, t3 - 6, 10);
  const mainO = 0.3 + 0.7 * ease(f, t3, 12);
  const sm = ease(f, t2b, 16);
  const apex: Pt = lp(W, W3, sm);
  return (
    <>
      <Fig v={V1} opacity={mainO}>
        {(u) => (
          <>
            <Poly u={u} p={AFE} fill={GRN} fo={0.35} start={t3 + 4} />
            <Base u={u} />
            <Tx u={u} p={[565, 232]} t="1/3" color={TEAL} size={50} start={L(scene, 3, 0.05)} anchor="end" />
            <Tx u={u} p={[885, 372]} t="3/4" color={PINK} size={50} start={L(scene, 3, 0.1)} anchor="start" />
            <Ticks u={u} a={A} b={B} at={[1 / 3]} start={L(scene, 3, 0.05)} color={TEAL} />
            <Ticks u={u} a={A} b={Cc} at={[0.75]} start={L(scene, 3, 0.1)} color={PINK} />
          </>
        )}
      </Fig>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: demoO }} width={1920} height={1080}>
        <polygon points={[K, U, W].map((p) => p.join(',')).join(' ')} fill="#e9ecf4" stroke={INK} strokeWidth={7} strokeLinejoin="round" opacity={ease(f, 4, 10)} />
        <line x1={K[0]} y1={K[1]} x2={U[0]} y2={U[1]} stroke={INK} strokeWidth={7} strokeLinecap="round" />
        {f >= t2 && <line x1={W[0]} y1={W[1]} x2={W[0]} y2={K[1]} stroke={RED} strokeWidth={7} strokeDasharray="14 10" opacity={ease(f, t2, 10)} />}
        {f >= t1 && <polygon points={[K, U3, apex].map((p) => p.join(',')).join(' ')} fill={GRN} fillOpacity={0.45} stroke={GRN} strokeWidth={8} strokeLinejoin="round" opacity={ease(f, t1, 10)} />}
        {f >= t1 && <line x1={U3[0]} y1={U3[1]} x2={U[0]} y2={U[1]} stroke={INK} strokeWidth={7} strokeDasharray="3 14" strokeLinecap="round" />}
        {f >= t2 && <line x1={W[0] - 130} y1={W[1]} x2={W[0] + 130} y2={W[1]} stroke={RED} strokeWidth={5} strokeDasharray="10 10" opacity={ease(f, t2, 10)} />}
        <circle cx={K[0]} cy={K[1]} r={14} fill={INK} />
        <circle cx={apex[0]} cy={apex[1]} r={11} fill={INK} opacity={f >= t2 ? 1 : 0} />
      </svg>
      <div style={{ opacity: demoO }}>
        <Lbl x={K[0] - 20} y={665} start={L(scene, 0, 0.3)} size={46} color={INK}>shared corner</Lbl>
        <Lbl x={W[0] - 150} y={150} start={t2 + 8} size={46} color={RED} w={300} center>same height</Lbl>
        <Row x={K[0]} y={730} start={t1} end={t2b} tex={T`\text{area} \times 1/3`} size={56} />
        <Row x={K[0]} y={730} start={t2b} tex={T`\text{area} \times 1/3 \times 3/4`} size={56} />
      </div>
      <Row x={RX} y={250} start={L(scene, 3, 0.45)} tex={T`[AFE] = \dfrac13 \times \dfrac34 = \dfrac14`} size={66} box={GRN} />
      <Lbl x={RX} y={470} start={L(scene, 3, 0.55)} size={46} color={TEAL}>AF = 1/3 of AB</Lbl>
      <Lbl x={RX} y={540} start={L(scene, 3, 0.62)} size={46} color={PINK}>AE = 3/4 of AC</Lbl>
    </>
  );
};
void [CHOICES, OK, NEVER, VIO, SIDE, Card, Dot, Seg, pop, B, AFP];
