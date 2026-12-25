import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { type SceneComponent } from '../../lib/Explainer';
import { Base, Incircle, RX, bottom } from './scenes1';
import { AMB, Arc, Chime, Chip, Circ, Dot, endOf, Fig, GRN, ID, INK, L, Lbl, MAIN, GREY, OK, Poly, RA, RED, Row, Seg, T, Tri, Tx, VIO, off, mid, lp, mkGeo, win, type Pt } from './parts';
import { Countdown } from '../../lib/PauseCard';
import { TICK } from './parts';

// ============================================================ sol2-square
const KK = 22, X0 = 110, Y0 = 130;
const sq = (x: number, y: number): Pt => [X0 + KK * x, Y0 + KK * (24 - y)];
const CEN: Pt = sq(12, 12);
export const Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const a = g.de, b = g.ce;
  const t0 = ease(f, L(scene, 0, 0.12), 45);
  const final: [Pt, Pt, Pt] = [sq(0, 0), sq(a, 0), sq(0, b)]; // E, D, C
  const orig: [Pt, Pt, Pt] = [g.E, g.D, g.C];
  const cur = final.map((p, i) => lp(orig[i], p, t0)) as Pt[];
  const rot = (k: number) => -90 * k * ease(f, L(scene, 0, 0.25 + 0.16 * k), 26);
  const inner: Pt[] = [sq(a, 0), sq(24, a), sq(24 - a, 24), sq(0, 24 - a)];
  const sideMid = mid(inner[0], inner[3]);
  return (
    <>
      <Fig v={ID}>
        {() => (
          <>
            <Base g={g} op={1 - t0} letters={-99} lab={-99} diag={-99} dot={-99} mark={-99} />
            <Poly u={1} p={[sq(0, 0), sq(24, 0), sq(24, 24), sq(0, 24)]} stroke={INK} sw={7} start={L(scene, 0, 0.3)} />
            <Poly u={1} p={inner} fill={AMB} fo={0.4} start={L(scene, 2, 0.1)} />
            <Poly u={1} p={cur} fill={GRN} fo={0.35} stroke={INK} sw={6} start={-99} />
            {[1, 2, 3].map((k) => {
              const r = rot(k);
              return f >= L(scene, 0, 0.25 + 0.16 * k) ? (
                <g key={k} transform={`rotate(${r} ${CEN[0]} ${CEN[1]})`} opacity={ease(f, L(scene, 0, 0.25 + 0.16 * k), 6)}>
                  <polygon points={final.map((p) => p.join(',')).join(' ')} fill={GRN} fillOpacity={0.35} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
                </g>
              ) : null;
            })}
            <RA c={sq(0, 0)} a={sq(a, 0)} b={sq(0, b)} start={L(scene, 0, 0.6)} s={22} />
            <RA c={inner[0]} a={inner[1]} b={inner[3]} start={L(scene, 2, 0.5)} s={26} />
            <Tx u={1} p={lp(sideMid, CEN, 0.3)} t="18" size={58} color={INK} start={L(scene, 2, 0.4)} />
            {/* L1: one side = short + long */}
            <Seg u={1} a={off(sq(0, 0), 0, 26)} b={off(sq(a, 0), 0, 26)} color={VIO} w={12} start={L(scene, 1, 0.1)} dur={10} />
            <Seg u={1} a={off(sq(a, 0), 0, 26)} b={off(sq(24, 0), 0, 26)} color={GRN} w={12} start={L(scene, 1, 0.2)} dur={10} />
            <Tx u={1} p={off(lp(sq(0, 0), sq(a, 0), 0.5), 0, 78)} t="short" size={48} color={VIO} start={L(scene, 1, 0.25)} />
            <Tx u={1} p={off(lp(sq(a, 0), sq(24, 0), 0.5), 0, 78)} t="long" size={48} color={GRN} start={L(scene, 1, 0.35)} />
            <Tx u={1} p={off(lp(sq(0, 0), sq(24, 0), 0.5), 0, 140)} t="24" size={60} start={L(scene, 1, 0.5)} />
          </>
        )}
      </Fig>
      <Row x={720} y={130} start={L(scene, 1, 0.45)} tex={T`\text{from the circle: } 18 + 6 = 24`} size={60} />
      <Row x={720} y={390} start={L(scene, 3, 0.15)} tex={T`24^2 = 576`} size={72} />
      <Row x={720} y={490} start={L(scene, 3, 0.55)} tex={T`18^2 = 324`} size={72} />
      <Row x={720} y={610} start={L(scene, 4, 0.1)} tex={T`576 - 324 = 252`} size={72} />
      <Row x={720} y={720} start={L(scene, 4, 0.55)} tex={T`252 \div 4 = 63`} size={72} box={OK} />
    </>
  );
};

// ============================================================ sol2-slide
const SG = mkGeo(12, 18, 3, 28, 290, 670);
export const Slide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = SG;
  const t = ease(f, L(scene, 0, 0.2), 50);
  const sh = 12 * g.k * t;
  const arrowY = g.A[1] - 100;
  const PX = 1180;
  return (
    <>
      <Fig v={ID}>
        {() => (
          <>
            <Tri p={bottom(g)} color={GRN} fo={0.3} start={L(scene, 3, 0.1)} />
            <Poly u={1} p={[g.D, g.B, g.F]} stroke={VIO} sw={11} start={L(scene, 1, 0.1)} />
            <Base g={g} letters={-99} lab={-99} diag={-99} dot={-99} mark={-99} letF={L(scene, 0, 0.8)} />
            <Seg u={1} a={g.A} b={g.C} color={GREY} w={6} dash start={L(scene, 0, 0.1)} />
            <Seg u={1} a={[g.A[0] + sh, g.A[1]]} b={[g.C[0] + sh, g.C[1]]} color={AMB} w={12} start={-99} />
            <path d={`M${g.A[0] + 6} ${arrowY} L${g.B[0] - 14} ${arrowY} M${g.B[0] - 34} ${arrowY - 16} L${g.B[0] - 12} ${arrowY} L${g.B[0] - 34} ${arrowY + 16}`} fill="none" stroke={AMB} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, L(scene, 0, 0.55), 10)} />
            <Tx u={1} p={[mid(g.A, g.B)[0], arrowY - 34]} t="12" size={52} color={AMB} start={L(scene, 0, 0.6)} />
            <Tx u={1} p={off(mid(g.C, g.F), 0, 52)} t="12" size={52} color={AMB} start={L(scene, 0, 0.7)} />
            <Seg u={1} a={g.B} b={[g.B[0], g.D[1]]} color={INK} w={6} dash start={L(scene, 2, 0.3)} />
            <Tx u={1} p={off(lp(g.B, [g.B[0], g.D[1]], 0.78), 62, 0)} t="height" size={46} color={INK} start={L(scene, 2, 0.4)} />
            <Arc c={g.D} a={g.F} b={g.B} r={70} color={VIO} start={L(scene, 3, 0.25)} />
            <Arc c={g.C} a={g.D} b={g.E} r={44} color={GRN} start={L(scene, 3, 0.4)} />
            <Arc c={g.F} a={g.D} b={g.B} r={44} color={GRN} start={L(scene, 3, 0.4)} />
            <RA c={g.B} a={g.D} b={g.F} start={L(scene, 3, 0.55)} s={24} />
            <RA c={g.E} a={g.D} b={g.C} start={-99} s={24} />
          </>
        )}
      </Fig>
      <Row x={g.D[0] + 150} y={770} start={L(scene, 1, 0.5)} tex={T`18 + 12 = 30`} size={56} />
      <Row x={PX} y={105} start={L(scene, 2, 0.15)} tex={T`\text{trapezoid} = \dfrac12 \times (12 + 18) \times h`} size={44} />
      <Row x={PX} y={215} start={L(scene, 2, 0.45)} tex={T`\text{triangle} = \dfrac12 \times 30 \times h`} size={44} />
      <Row x={PX} y={350} start={L(scene, 3, 0.6)} tex={T`18 \to 30:\ \times \dfrac53`} size={52} />
      <Row x={PX} y={480} start={L(scene, 4, 0.35)} tex={T`\dfrac53 \times \dfrac53 = \dfrac{25}{9}`} size={52} />
      <Row x={1210} y={620} start={L(scene, 5, 0.1)} tex={T`63 \div 9 = 7`} size={48} />
      <Row x={1500} y={620} start={L(scene, 5, 0.45)} tex={T`25 \times 7 = 175`} size={48} box={OK} />
      <Chip x={PX - 20} y={740} start={L(scene, 6, 0.4)} color={VIO} size={44}>Whole trapezoid in one step</Chip>
      <Chime start={endOf(scene, 5)} />
    </>
  );
};
void [Incircle, Circ, Dot, Lbl, RED, VIO, Countdown, TICK, win, Chip];
