import { useCurrentFrame } from 'remotion';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { Cb, DTile, E, EqC, GAIN, GRID, Layer, Txt, lerp, pitch, AMB, VIO, GRNL, LOST, paintFor } from './kit';
import { Chime, Eq, Mk, Say, tA, tB, tG } from './parts';
import { Card } from './kit';

const CUBE = 28;
const BOT = 470;
const cy = (k: number) => BOT - CUBE * (k + 1);
const vx0 = (i: number) => 120 + 44 * i;
const vx1 = (i: number) => 240 + 40 * i;
const ax0 = (j: number) => 500 + 44 * j;
const ax1 = (j: number) => 120 + 44 * j;

export const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sc: Scene = scene;
  // --- timeline (scene frames)
  const tRods = at(sc, 0, 0.32);
  const tCubes = at(sc, 0, 0.74);
  const tSwap = at(sc, 1, 0.04);
  const tLab2 = at(sc, 1, 0.45);
  const tGrow = [at(sc, 2, 0.12), at(sc, 2, 0.12) + 38];
  const tShr = (i: number) => at(sc, 3, 0.05) + 8 * i;
  const tTidy = at(sc, 3, 0.62);
  const tab = at(sc, 4, 0.0);
  const figO = 1 - 0.85 * E(f, at(sc, 6, 0), 14);
  const figOut = 1 - E(f, at(sc, 7, 0), 12);
  // tiles swap
  const sw = lerp(f, tSwap, tSwap + 30);
  const TXL = 740;
  const TP = pitch(0.6);
  const arc = (d: number) => d * Math.sin(Math.PI * sw);
  // tidy phases
  const rise = lerp(f, tTidy, tTidy + 10);
  const slide = lerp(f, tTidy + 10, tTidy + 32);
  const drop = lerp(f, tTidy + 32, tTidy + 44);
  const ghostFade = 1 - E(f, tTidy, 10);
  const liftA = 44 * (rise - drop);
  const slideE = slide * slide * (3 - 2 * slide);
  const growP = (j: number) => lerp(f, tGrow[j], tGrow[j] + 25);
  const shrP = (i: number) => lerp(f, tShr(i), tShr(i) + 25);
  const done = f >= tTidy + 44;
  const lab1 = (E(f, tCubes + 20, 8)) * (1 - E(f, tLab2, 8));
  const lab2 = E(f, tLab2, 8) * (1 - E(f, tTidy, 8));
  const lab3 = E(f, tTidy + 44, 8);
  const rowsOut = at(sc, 6, 0);
  return (
    <>
      <div style={{ opacity: figOut }}>
        {/* tiles: 8 2 swapping to 2 8 */}
        <DTile x={TXL + TP * sw} y={100 - arc(30)} ch="8" color={VIO} s={0.6} o={E(f, 4, 8)} />
        <DTile x={TXL + TP - TP * sw} y={100 + arc(30)} ch="2" color={AMB} s={0.6} o={E(f, 4, 8)} />
        <div style={{ opacity: figO }}>
          <Layer>
            {/* violet rods */}
            {Array.from({ length: 8 }, (_, i) => {
              const ap = E(f, tRods + 4 * i, 10);
              const p = shrP(i);
              const x = vx0(i) + (vx1(i) - vx0(i)) * slideE;
              return (
                <g key={i} opacity={ap}>
                  {Array.from({ length: 10 }, (_, k) => {
                    if (k === 0) return <Cb key={k} x={x} y={cy(0) + (1 - ap) * -30} size={CUBE} {...paintFor(VIO)} />;
                    const g = Math.max(0, Math.min(1, p * 9 - (9 - k)));
                    const full = paintFor(VIO);
                    return (
                      <g key={k}>
                        <Cb x={x} y={cy(k) + (1 - ap) * -30} size={CUBE} fill={full.fill} stroke={full.stroke} o={1 - g} />
                        <Cb x={x} y={cy(k) + (1 - ap) * -30} size={CUBE} fill={LOST.fill} stroke={LOST.stroke} o={g * ghostFade} />
                      </g>
                    );
                  })}
                  <Txt x={vx0(i) + 14} y={168} text="−9" size={32} color={C.muted} o={E(f, tShr(i) + 4, 8) * (1 - E(f, tTidy, 8))} />
                </g>
              );
            })}
            {/* amber cubes grow into rods */}
            {[0, 1].map((j) => {
              const ap = E(f, tCubes + 6 * j, 10);
              const p = growP(j);
              const x = ax0(j) + (ax1(j) - ax0(j)) * slideE;
              const lift = liftA;
              return (
                <g key={j} opacity={ap}>
                  <Cb x={x} y={cy(0) - lift + (1 - ap) * -30} size={CUBE} fill={paintFor(AMB).fill} stroke={GRID} />
                  {Array.from({ length: 9 }, (_, n) => {
                    const k = n + 1;
                    if (p < k / 9 - 0.0001) return null;
                    const g = GAIN(AMB);
                    return <Cb key={k} x={x} y={cy(k) - lift} size={CUBE} fill={g.fill} stroke={g.stroke} sw={2.5} />;
                  })}
                  <Txt x={ax0(j) + 14} y={j === 0 ? 148 : 100} text="+9" size={48} color={GRNL} o={E(f, tGrow[j] + 6, 8) * (1 - E(f, tTidy, 8))} />
                </g>
              );
            })}
            <Txt x={288} y={525} text="8 tens" size={48} color={VIO} o={lab1} />
            <Txt x={542} y={525} text="2 ones" size={48} color={AMB} o={lab1} />
            <Txt x={288} y={525} text="8 → ones" size={48} color={VIO} o={lab2} />
            <Txt x={542} y={525} text="2 → tens" size={48} color={AMB} o={lab2} />
            {done && (
              <>
                <Txt x={156} y={525} text="2 tens" size={48} color={AMB} o={lab3} />
                <Txt x={394} y={525} text="8 ones" size={48} color={VIO} o={lab3} />
              </>
            )}
          </Layer>
        </div>
      </div>

      {/* rows panel */}
      <Eq x={1060} y={200} start={at(sc, 2, 0.45)} tex={`${tG('+9')}\\;${tG('+9')} = 2 \\times 9`} size={60} out={rowsOut} />
      <Eq x={1060} y={320} start={at(sc, 3, 0.55)} tex={`-\\,8 \\times 9`} size={60} out={rowsOut} />
      <Eq x={1050} y={440} start={at(sc, 4, 0.3)} tex={`8 \\times 9 - 2 \\times 9 = 6 \\times 9`} size={52} out={rowsOut} />
      <Eq x={1660} y={440} start={at(sc, 4, 0.72)} tex={`= ${tG('54')}`} size={52} out={rowsOut} />
      <Eq x={1060} y={100} start={at(sc, 4, 0.78)} tex={`82 - 28 = 54`} size={56} out={rowsOut} />
      <Mk x={1480} y={110} ok start={at(sc, 4, 0.88)} out={rowsOut} />
      <Chime at={at(sc, 4, 0.92)} />
      <Eq x={1060} y={560} start={at(sc, 5, 0.5)} tex={`6 = ${'{\\color{#7b61ff}8}'} - ${'{\\color{#f59f0a}2}'}`} size={64} out={rowsOut} />
      <Say x={1060} y={670} start={at(sc, 5, 0.62)} out={rowsOut} size={40} color={C.muted} w={760}>↑ the difference of the digits</Say>

      <Eq x={1000} y={150} start={at(sc, 6, 0.15)} tex={`(10${tA()} + ${tB()}) - (10${tB()} + ${tA()})`} size={64} out={at(sc, 7, 0)} />
      <Eq x={1000} y={290} start={at(sc, 6, 0.4)} tex={`= 10${tA()} + ${tB()} - 10${tB()} - ${tA()}`} size={64} out={at(sc, 7, 0)} />
      <Eq x={1000} y={430} start={at(sc, 6, 0.62)} tex={`= 9${tA()} - 9${tB()}`} size={64} out={at(sc, 7, 0)} />
      <div style={{ position: 'absolute', left: 1000, top: 560 }}>
        <EqFramed start={at(sc, 6, 0.8)} out={at(sc, 7, 0)} tex={`= 9(${tA()} - ${tB()})`} />
      </div>

      <RodAndCube scene={sc} />
    </>
  );
};

import { fadeUp, ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
const EqFramed: React.FC<{ start: number; out: number; tex: string }> = ({ start, out, tex }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ display: 'inline-block', border: `6px solid ${C.primary}`, borderRadius: 26, padding: '6px 30px', background: C.card, opacity: o, ...{ transform: fadeUp(f, start).transform } }}>
      <Tex tex={tex} size={72} />
    </div>
  );
};

const RodAndCube: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const t = at(scene, 7, 0.0);
  const o = E(f, t + 4, 12);
  const s = 40;
  const base = 640;
  if (o <= 0) return null;
  const pal = { fill: 'rgba(60,131,246,0.0)' };
  void pal;
  return (
    <>
      <Layer>
        <g opacity={o}>
          {Array.from({ length: 10 }, (_, k) => (
            <Cb key={k} x={200} y={base - s * (k + 1)} size={s} fill="rgba(12,194,129,0.35)" stroke={GRID} sw={2} />
          ))}
          <Cb x={330} y={base - s} size={s} fill="rgba(12,194,129,0.35)" stroke={GRID} sw={2} />
          <Txt x={220} y={base - 10 * s - 40} text="10" size={56} color={C.ink} o={E(f, t + 20, 8)} />
          <Txt x={350} y={base - s - 40} text="1" size={56} color={C.ink} o={E(f, t + 28, 8)} />
        </g>
      </Layer>
      <EqC cx={1060} y={180} start={t + 30} tex={`10 - 1 = ${tG('9')}`} size={120} />
      <Card x={520} y={400} w={1260} start={at(scene, 7, 0.4)} size={72} border={C.primary}>
        Not magic: a rod and a cube differ by <span style={{ color: C.primary }}>9</span>
      </Card>
    </>
  );
};
void Chime;
