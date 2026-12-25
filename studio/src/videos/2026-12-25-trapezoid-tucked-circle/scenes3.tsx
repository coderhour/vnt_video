import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { type SceneComponent } from '../../lib/Explainer';
import { Base, Incircle, RX, bottom, left, right, top } from './scenes1';
import { AMB, Arc, Badge, Chime, ChoicePills, Chip, Circ, Dot, endOf, Fig, GRN, ID, INK, L, Lbl, MAIN, NEVER, OK, Poly, Pulse, RED, Row, Seg, T, Tri, Tx, VIO, off, mid, cen, lp, mkGeo, win, type Pt } from './parts';

const PartDot: React.FC<{ p: Pt; n: number; color: string; start: number }> = ({ p, n, color, start }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      <circle cx={p[0]} cy={p[1]} r={32} fill="#fff" stroke={color} strokeWidth={7} />
      <text x={p[0]} y={p[1]} textAnchor="middle" dominantBaseline="central" fontSize={46} fontWeight={900} fill={color}>{n}</text>
    </g>
  );
};

// ============================================================ sol1-ratio
export const Ratio: SceneComponent = ({ scene }) => {
  const g = MAIN;
  return (
    <>
      <Fig v={ID}>
        {() => (
          <>
            <Tri p={bottom(g)} color={GRN} fo={0.2} start={-99} />
            <Base g={g} letters={-99} lab={-99} diag={-99} dot={-99} mark={-99} />
            <Circ c={g.I} r={g.R} start={-99} fo={0.2} sw={5} />
            <Tx u={1} p={g.m(11.2, 1.6)} t="63" size={70} start={-99} />
            {/* alternate angles: A with C along AC, then B with D along BD */}
            <Seg u={1} a={g.A} b={g.B} color={AMB} w={11} start={L(scene, 0, 0.04)} end={L(scene, 0, 0.5)} dur={10} />
            <Seg u={1} a={g.A} b={g.C} color={AMB} w={11} start={L(scene, 0, 0.1)} end={L(scene, 0, 0.5)} dur={14} />
            <Seg u={1} a={g.C} b={g.D} color={AMB} w={11} start={L(scene, 0, 0.16)} end={L(scene, 0, 0.5)} dur={10} />
            <Arc c={g.A} a={g.B} b={g.C} r={60} color={AMB} start={L(scene, 0, 0.26)} end={L(scene, 0, 0.5)} />
            <Arc c={g.C} a={g.D} b={g.A} r={60} color={AMB} start={L(scene, 0, 0.3)} end={L(scene, 0, 0.5)} />
            <Seg u={1} a={g.B} b={g.A} color={VIO} w={11} start={L(scene, 0, 0.54)} end={L(scene, 1, 0)} dur={10} />
            <Seg u={1} a={g.B} b={g.D} color={VIO} w={11} start={L(scene, 0, 0.58)} end={L(scene, 1, 0)} dur={14} />
            <Seg u={1} a={g.D} b={g.C} color={VIO} w={11} start={L(scene, 0, 0.62)} end={L(scene, 1, 0)} dur={10} />
            <Arc c={g.B} a={g.A} b={g.D} r={60} color={VIO} start={L(scene, 0, 0.74)} end={L(scene, 1, 0)} />
            <Arc c={g.D} a={g.C} b={g.B} r={60} color={VIO} start={L(scene, 0, 0.78)} end={L(scene, 1, 0)} />
            <PartDot p={mid(g.A, g.E)} n={2} color={VIO} start={L(scene, 2, 0.12)} />
            <PartDot p={mid(g.E, g.C)} n={3} color={GRN} start={L(scene, 2, 0.28)} />
            <PartDot p={mid(g.B, g.E)} n={2} color={VIO} start={L(scene, 2, 0.5)} />
            <PartDot p={mid(g.E, g.D)} n={3} color={GRN} start={L(scene, 2, 0.66)} />
          </>
        )}
      </Fig>
      <Row x={RX} y={150} start={L(scene, 1, 0.4)} tex={T`12 : 18 = 2 : 3`} size={84} />
      <Lbl x={RX} y={320} start={L(scene, 2, 0.6)} size={46} color={INK}>circled numbers = ratio parts</Lbl>
    </>
  );
};

// ============================================================ sol1-pieces
export const Pieces: SceneComponent = ({ scene }) => {
  const g = MAIN;
  const f = useCurrentFrame();
  const e = (i: number) => L(scene, i, 0);
  const lab = (p: Pt, t: string, s: number) => <Tx u={1} p={p} t={t} size={76} start={s} />;
  void f;
  return (
    <>
      <Fig v={ID}>
        {() => (
          <>
            <Tri p={bottom(g)} color={GRN} fo={0.25} start={L(scene, 0, 0.1)} />
            <Tri p={left(g)} color={VIO} fo={0.25} start={L(scene, 0, 0.1)} />
            <Tri p={right(g)} color={VIO} fo={0.25} start={L(scene, 3, 0.05)} />
            <Tri p={top(g)} color={AMB} fo={0.3} start={L(scene, 4, 0.05)} />
            <Base g={g} letters={-99} lab={-99} diag={-99} dot={-99} mark={-99} />
            <Circ c={g.I} r={g.R} start={-99} fo={0.15} sw={5} />
            <Tx u={1} p={g.m(11.2, 1.6)} t="63" size={70} start={-99} />
            <PartDot p={mid(g.A, g.E)} n={2} color={VIO} start={-99} />
            <PartDot p={mid(g.E, g.C)} n={3} color={GRN} start={-99} />
            <PartDot p={mid(g.B, g.E)} n={2} color={VIO} start={L(scene, 3, 0.2)} />
            <PartDot p={mid(g.E, g.D)} n={3} color={GRN} start={L(scene, 3, 0.3)} />
            {/* L0: bases AE, EC on AC */}
            <Seg u={1} a={g.A} b={g.E} color={VIO} w={14} start={L(scene, 0, 0.3)} end={e(1)} dur={10} />
            <Seg u={1} a={g.E} b={g.C} color={GRN} w={14} start={L(scene, 0, 0.5)} end={e(1)} dur={10} />
            {/* L1: tip D, height DE */}
            <Pulse u={1} p={g.D} start={L(scene, 1, 0.1)} color={RED} />
            <Seg u={1} a={g.D} b={g.E} color={RED} w={14} start={L(scene, 1, 0.35)} end={e(2) + 20} dur={10} />
            <Tx u={1} p={off(mid(g.D, g.E), -100, 20)} t="height" size={46} color={RED} start={L(scene, 1, 0.45)} end={e(2)} />
            {/* L3: bases BE, ED on BD, tip C, height CE */}
            <Seg u={1} a={g.B} b={g.E} color={VIO} w={14} start={L(scene, 3, 0.2)} end={e(4)} dur={10} />
            <Seg u={1} a={g.E} b={g.D} color={GRN} w={14} start={L(scene, 3, 0.3)} end={e(4)} dur={10} />
            <Pulse u={1} p={g.C} start={L(scene, 3, 0.35)} color={RED} />
            <Seg u={1} a={g.C} b={g.E} color={RED} w={14} start={L(scene, 3, 0.55)} end={e(4)} dur={10} />
            {/* L4: tip A, bases BE, ED, height AE */}
            <Seg u={1} a={g.B} b={g.E} color={AMB} w={14} start={L(scene, 4, 0.2)} end={e(5) + 30} dur={10} />
            <Seg u={1} a={g.E} b={g.D} color={VIO} w={14} start={L(scene, 4, 0.3)} end={e(5) + 30} dur={10} />
            <Pulse u={1} p={g.A} start={L(scene, 4, 0.35)} color={RED} />
            <Seg u={1} a={g.A} b={g.E} color={RED} w={14} start={L(scene, 4, 0.55)} end={e(5) + 30} dur={10} />
            {lab(cen(...left(g)), '42', L(scene, 2, 0.8))}
            {lab(cen(...right(g)), '42', L(scene, 3, 0.8))}
            {lab(cen(...top(g)), '28', L(scene, 5, 0.75))}
          </>
        )}
      </Fig>
      <Row x={RX} y={40} start={L(scene, 2, 0.5)} tex={T`\dfrac23 \times 63 = 42`} size={56} />
      <Row x={RX} y={200} start={L(scene, 3, 0.5)} tex={T`\dfrac23 \times 63 = 42`} size={56} />
      <Row x={RX} y={360} start={L(scene, 5, 0.45)} tex={T`\dfrac23 \times 42 = 28`} size={56} />
      <Row x={RX} y={510} start={L(scene, 6, 0.1)} end={L(scene, 6, 0.75)} tex={T`63 + 42 + 42 + 28`} size={52} />
      <Row x={RX} y={510} start={L(scene, 6, 0.75)} tex={T`63 + 42 + 42 + 28 = 175`} size={52} box={OK} />
      <ChoicePills x={1070} y={630} start={() => L(scene, 6, 0.05)} green={4} greenT={L(scene, 6, 0.75)} />
      <Chime start={endOf(scene, 6)} />
    </>
  );
};
void [ease, lp, mkGeo, Seg];
