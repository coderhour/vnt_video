import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { at, type SceneComponent } from '../../lib/Explainer';
import {
  AMB, Arc, BLUC, Card, ChoicePills, Chip, Circ, Dot, Fig, GRN, Geo, Hl, ID, INK, L, Lbl, MAIN, NEVER, OK, ORGC, Par, Poly, Pulse, RA, RED, Row, Seg, T, TICK, Ticks, Tri, Tx, VAR, VIO, mid, off, win, cen, lp, type Pt,
} from './parts';

export const RX = 1090;
export type Sc = Parameters<SceneComponent>[0]['scene'];
const ink = (g: Geo): [Pt, Pt, Pt, Pt] => [g.A, g.B, g.C, g.D];
export const bottom = (g: Geo): [Pt, Pt, Pt] => [g.C, g.D, g.E];
export const left = (g: Geo): [Pt, Pt, Pt] => [g.A, g.D, g.E];
export const right = (g: Geo): [Pt, Pt, Pt] => [g.B, g.C, g.E];
export const top = (g: Geo): [Pt, Pt, Pt] => [g.A, g.B, g.E];

/** Trapezoid + diagonals + E + right-angle mark + letters + parallel-side labels, each from its own start frame. */
export const Base: React.FC<{ g: Geo; op?: number; fill?: string; letters?: number; lab?: number; diag?: number; dot?: number; mark?: number; sw?: number; letF?: number }> = ({
  g, op = 1, fill, letters = -99, lab = -99, diag = -99, dot = -99, mark = -99, sw = 7, letF,
}) => {
  const { A, B, C, D, E } = g;
  return (
    <g opacity={op}>
      <Poly u={1} p={ink(g)} fill={fill} fo={0.12} stroke={INK} sw={sw} start={-99} />
      <Seg u={1} a={A} b={C} color={INK} w={6} start={diag} dur={20} />
      <Seg u={1} a={B} b={D} color={INK} w={6} start={diag} dur={20} />
      <Dot u={1} p={E} r={9} start={dot} />
      <RA c={E} a={D} b={C} start={mark} s={g.k > 40 ? 28 : 24} />
      <Tx u={1} p={off(A, -34, -30)} t="A" start={letters} />
      <Tx u={1} p={off(B, 34, -30)} t="B" start={letters} />
      <Tx u={1} p={off(C, 36, 32)} t="C" start={letters} />
      <Tx u={1} p={off(D, -36, 32)} t="D" start={letters} />
      <Tx u={1} p={off(E, -36, 4)} t="E" start={dot} />
      {letF !== undefined && <Tx u={1} p={off(g.F, 36, 32)} t="F" start={letF} />}
      <Tx u={1} p={off(mid(A, B), 0, -46)} t={String(g.ab)} start={lab} />
      <Tx u={1} p={off(mid(D, C), 0, 52)} t={String(g.cd)} start={lab} />
    </g>
  );
};

/** Circle with its radius to the bottom side labelled 3. */
export const Incircle: React.FC<{ g: Geo; start: number; pulse?: number; end?: number; lab?: number; fo?: number }> = ({ g, start, pulse, end, lab, fo }) => (
  <>
    <Circ c={g.I} r={g.R} start={start} end={end} pulse={pulse} fo={fo} />
    <Seg u={1} a={g.I} b={g.TB} color={INK} w={6} dash start={lab ?? start} end={end} />
    <Tx u={1} p={off(mid(g.I, g.TB), 30, 0)} t="3" size={g.k > 40 ? 54 : 48} start={lab ?? start} end={end} />
    <Dot u={1} p={g.I} r={6} start={lab ?? start} end={end} />
  </>
);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const t1 = L(scene, 1, 0);
  const pl = (a: number, b: number) => { const x = (f - L(scene, 1, a)) / (L(scene, 1, b) - L(scene, 1, a)); return x > 0 && x < 1 ? Math.sin(x * Math.PI) : 0; };
  const pa = pl(0.05, 0.5), pb = pl(0.5, 0.95);
  const strike = ease(f, L(scene, 0, 0.72), 12);
  return (
    <>
      <Fig v={ID}>
        {() => (
          <>
            <Base g={g} lab={-99} dot={-99} mark={-99} />
            <Incircle g={g} start={-99} />
            <Poly u={1} p={left(g)} stroke={VIO} sw={6 + 14 * pa} fill={VIO} fo={0.25 * pa} start={t1 - 5} />
            <Poly u={1} p={right(g)} stroke={VIO} sw={6 + 14 * pb} fill={VIO} fo={0.25 * pb} start={t1 - 5} />
          </>
        )}
      </Fig>
      <Lbl x={1230} y={200} start={-99} size={250} color={RED} w={500} center weight={900}>91?</Lbl>
      <div style={{ position: 'absolute', left: 1230 - 250 * strike, top: 355, width: 500 * strike, height: 22, borderRadius: 11, background: INK, opacity: strike > 0 ? 1 : 0 }} />
    </>
  );
};

// ============================================================ question
export const QText: React.FC<{ scene: Sc; hl?: boolean; w?: number; size?: number; x?: number; y?: number }> = ({ scene, hl = true, w = 810, size = 40, x = 1070, y = 100 }) => {
  const h = (i: number, t: number) => (hl ? L(scene, i, t) : -99);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      In trapezoid ABCD, <Hl on={h(0, 0.55)}>AB is parallel to CD</Hl>. <Hl on={h(1, 0.3)}>AB = 12 and CD = 18</Hl>. <Hl on={h(2, 0.2)}>The diagonals are perpendicular</Hl> and cross at point E.{' '}
      <Hl on={h(3, 0.25)}>The circle inscribed in triangle CDE has radius 3.</Hl> <Hl on={h(4, 0.2)}>What is the area of trapezoid ABCD?</Hl>
    </div>
  );
};

export const Question: SceneComponent = ({ scene }) => {
  const g = MAIN;
  const pill = [0.1, 0.25, 0.4, 0.55, 0.7].map((t) => L(scene, 4, t));
  const gl = L(scene, 1, 0);
  return (
    <>
      <QText scene={scene} />
      <Fig v={ID}>
        {() => (
          <>
            <Poly u={1} p={[g.A, g.B, g.C, g.D]} fill={VIO} fo={0.1} start={L(scene, 4, 0.05)} />
            <Base g={g} letters={L(scene, 0, 0.1)} lab={L(scene, 1, 0.3)} diag={L(scene, 2, 0.05)} dot={L(scene, 2, 0.5)} mark={L(scene, 2, 0.55)} />
            <Seg u={1} a={g.A} b={g.B} color={GRN} w={15} start={L(scene, 0, 0.3)} end={gl} />
            <Seg u={1} a={g.D} b={g.C} color={GRN} w={15} start={L(scene, 0, 0.35)} end={gl} />
            <Par p={mid(g.A, g.B)} start={L(scene, 0, 0.45)} end={L(scene, 2, 0)} />
            <Par p={mid(g.D, g.C)} start={L(scene, 0, 0.5)} end={L(scene, 2, 0)} />
            <Pulse u={1} p={off(mid(g.A, g.B), 0, -46)} start={L(scene, 1, 0.3)} color={GRN} />
            <Pulse u={1} p={off(mid(g.D, g.C), 0, 52)} start={L(scene, 1, 0.5)} color={GRN} />
            <Tri p={bottom(g)} color={GRN} fo={0} stroke={GRN} sw={11} start={L(scene, 3, 0.02)} end={L(scene, 4, 0)} />
            <Incircle g={g} start={L(scene, 3, 0.2)} pulse={L(scene, 3, 0.25)} lab={L(scene, 3, 0.6)} />
          </>
        )}
      </Fig>
      <ChoicePills x={1070} y={580} start={(i) => pill[i]} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const g = MAIN;
  const tp = [g.TB, g.TD, g.TC];
  const e = (i: number) => L(scene, i, 0.2 + 0.28 * 0);
  void e;
  return (
    <>
      <Fig v={ID}>
        {() => (
          <>
            <Tri p={bottom(g)} color={GRN} fo={0.28} start={L(scene, 0, 0.3)} />
            <Tri p={left(g)} color={VIO} fo={0.22} start={L(scene, 2, 0.3)} />
            <Tri p={right(g)} color={VIO} fo={0.22} start={L(scene, 2, 0.5)} />
            <Tri p={top(g)} color={AMB} fo={0.28} start={L(scene, 2, 0.7)} />
            <Base g={g} letters={-99} lab={-99} diag={-99} dot={-99} mark={-99} />
            <Incircle g={g} start={-99} />
            <Pulse u={1} p={g.E} start={L(scene, 0, 0.1)} color={RED} />
            {tp.map((p, i) => (
              <g key={i}>
                <Dot u={1} p={p} r={10} color={RED} start={L(scene, 1, 0.15 + 0.25 * i)} />
                <Pulse u={1} p={p} start={L(scene, 1, 0.15 + 0.25 * i)} color={RED} />
              </g>
            ))}
          </>
        )}
      </Fig>
      <Chip x={RX} y={130} start={L(scene, 0, 0.5)} color={GRN} size={64}>right triangle CDE</Chip>
      <Chip x={RX} y={270} start={L(scene, 1, 0.1)} color={RED} size={64}>touches all 3 sides</Chip>
      <Chip x={RX} y={440} start={L(scene, 2, 0.8)} color={VIO} size={84}>area = ?</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => {
  const g = mkSmall();
  return (
    <>
      <QText scene={scene} hl={false} x={80} y={90} w={1150} size={40} />
      <Fig v={ID}>
        {() => (
          <>
            <Base g={g} letters={-99} lab={-99} diag={-99} dot={-99} mark={-99} />
            <Incircle g={g} start={-99} />
          </>
        )}
      </Fig>
      <ChoicePills x={760} y={470} start={() => -99} w={240} size={44} cols={2} />
      <Countdown scene={scene} seconds={5} x={1500} y={500} tick={TICK} />
    </>
  );
};
import { mkGeo } from './parts';
const mkSmall = () => mkGeo(12, 18, 3, 24, 250, 740);
export { mkSmall };
void [Card, NEVER, OK, ORGC, BLUC, VAR, win, cen, lp, at, Arc, T, Ticks, RA, Row];
