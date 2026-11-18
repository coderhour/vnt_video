import { useCurrentFrame } from 'remotion';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ZH_FONT } from '../../lib/fonts';
const PAUSE = <span style={{ fontFamily: ZH_FONT }}>暂停，试一试<span style={{ color: '#0cc281' }}>！</span></span>;
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { AMB, Ac, GRN, Ln, PolyLine, Pillx, Sec, Txt, VIO, mp, tAm, tG, tV } from './geo';
import { Chime, Chips, Eq, F, Say, TICK, view, type ChipState } from './parts';

const N = (f: number, a: number, d = 12) => F(f, a, d);
type P2 = [number, number];

const RM = view(250, 560, 56);
const QM = view(620, 560, 56);
const U = 56;

/** One corner close-up: vertex at the map's origin, heading right, turning left by `out` degrees. */
const Corner: React.FC<{ m: (p: P2) => P2; out: number; o?: number; arc?: number; pulse?: number }> = ({ m, out, o = 1, arc = 0, pulse = 0 }) => {
  const v = m([0, 0]);
  const s1 = m([-3, 0]);
  const s2 = m(mp([0, 0], 3, out));
  const ext = m([1.9, 0]);
  return (
    <g opacity={o}>
      <Ln a={s1} b={v} color={C.ink} w={8} />
      <Ln a={v} b={s2} color={C.ink} w={8} />
      <Ln a={v} b={ext} color={AMB} w={6} dash="12 9" />
      <Sec c={v} r={U * (2.1 + 0.25 * pulse)} a0={0} a1={out} fill={AMB} fo={0.45 + 0.3 * pulse} w={3} />
      <Ac c={v} r={U * 0.95} a0={out} a1={180} color={VIO} w={9} o={arc} />
    </g>
  );
};

const Corners: React.FC<{ o?: number; arc?: number; pulse?: number; label?: number; hide?: number }> = ({ o = 1, arc = 0, pulse = 0, label = 1 }) => (
  <g>
    <Corner m={RM} out={30} o={o} arc={arc} pulse={pulse} />
    <Corner m={QM} out={15} o={o} arc={arc} pulse={pulse} />
    <Txt p={[250, 645]} text="R" size={52} o={o * label} />
    <Txt p={[470, 645]} text="Q：边数是 R 的 2 倍" size={48} o={o * label} anchor="start" />
  </g>
);

const CH3 = ['6', '8', '10', '12', '24'];
const chips3 = (start: (i: number) => number): ChipState[] => CH3.map((label, i) => ({ label, start: start(i) }));

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Corners o={N(f, 4, 14)} arc={N(f, at(scene, 1, 0.1), 12)} label={N(f, at(scene, 0, 0.35), 10)} />
      </Stage>
      <Pillx x={840} y={190} color={C.card} tc={C.ink} border={`3px solid ${C.line}`} start={at(scene, 1, 0.55)} size={40}>
        {"Q 的内角 = R 的内角 + 15°"}
      </Pillx>
      <Say x={840} y={290} start={at(scene, 2, 0.05)} size={54} weight={900}>R 有几条边？</Say>
      <Chips x={60} y={700} items={chips3((i) => at(scene, 2, 0.3 + i * 0.1))} />
    </>
  );
};

const Pause: React.FC<{ scene: Scene }> = ({ scene }) => (
  <>
    <Stage>
      <Corners arc={1} />
    </Stage>
    <Pillx x={840} y={190} color={C.card} tc={C.ink} border={`3px solid ${C.line}`} start={0} size={40}>
      {"Q 的内角 = R 的内角 + 15°"}
    </Pillx>
    <Say x={840} y={290} start={0} size={54} weight={900}>R 有几条边？</Say>
    <Chips x={60} y={700} items={chips3(() => 0)} />
    <Countdown scene={scene} seconds={5} x={1500} y={720} tick={TICK} label={PAUSE} />
  </>
);

export const Try3: SceneComponent = ({ scene }) => <Pause scene={scene} />;

// regular polygon (ccw) for the check shapes
const reg = (n: number, r: number, c: P2): P2[] => Array.from({ length: n }, (_, k): P2 => [c[0] + r * Math.cos(((90 + (360 / n) * k) * Math.PI) / 180), c[1] + r * Math.sin(((90 + (360 / n) * k) * Math.PI) / 180)]);

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const id = (x: P2) => x;
  const pl = (i: number, a: number, b: number) => N(f, at(scene, i, a), 6) * (1 - N(f, at(scene, i, b), 8));
  const pulse = pl(1, 0.55, 0.85);
  const A_out = at(scene, 2, 0);
  const C_out = at(scene, 5, 0);
  const D_out = at(scene, 8, 0);
  const rev = at(scene, 5, 0.8);
  const poly12 = N(f, at(scene, 5, 0.5), 40);
  const poly24 = N(f, at(scene, 5, 0.6), 40);
  const dimAt = [at(scene, 8, 0.28), at(scene, 8, 0.7), at(scene, 8, 0.5), undefined, at(scene, 7, 0.55)];
  const chips: ChipState[] = chips3(() => -20).map((c, i) => ({ ...c, dim: dimAt[i], right: i === 3 ? rev : undefined }));
  const row = (y: number, tex: string, s: number, o?: number, size = 58) => <Eq x={840} y={y} start={s} tex={tex} size={size} out={o} />;
  return (
    <>
      <Stage>
        <Corners arc={1} pulse={pulse} />
        <PolyLine P={reg(12, 1, [0, 0])} m={(p: P2) => [250 + p[0] * 105, 300 - p[1] * 105] as P2} p={poly12} w={7} color={GRN} />
        <PolyLine P={reg(24, 1, [0, 0])} m={(p: P2) => [620 + p[0] * 80, 300 - p[1] * 80] as P2} p={poly24} w={5} color={GRN} />
        {void id}
      </Stage>
      <Pillx x={840} y={150} color={AMB} start={at(scene, 0, 0.5)} out={A_out} size={42}>用外角</Pillx>
      {/* phase A: L2 */}
      {row(240, `${tV('\\text{内角}')} + ${tAm('\\text{外角}')} = ${tG('180^\\circ')}`, at(scene, 1, 0.12), A_out)}
      {row(330, `${tV('\\text{内角}')} + 15^\\circ \\Rightarrow ${tAm('\\text{外角}')} - 15^\\circ`, at(scene, 1, 0.5), A_out)}
      {/* phase B: L3-L5 */}
      {row(160, `${tAm('\\text{外角}_R')} = 360^\\circ \\div n`, at(scene, 2, 0.45), C_out)}
      {row(240, `${tAm('\\text{外角}_Q')} = 360^\\circ \\div 2n = \\dfrac{1}{2}\\,${tAm('\\text{外角}_R')}`, at(scene, 3, 0.45), C_out, 52)}
      {row(395, `\\dfrac{1}{2}\\,${tAm('\\text{外角}_R')} = 15^\\circ`, at(scene, 4, 0.3), C_out)}
      {row(525, `${tAm('\\text{外角}_R')} = 30^\\circ`, at(scene, 4, 0.7), D_out)}
      {/* phase C: L6 */}
      {row(170, `360^\\circ \\div 30^\\circ = ${tG('12')}`, at(scene, 5, 0.3), at(scene, 6, 0), 64)}
      {/* phase D: L7-L8 */}
      {row(170, `180^\\circ - 30^\\circ = ${tV('150^\\circ')}`, at(scene, 6, 0.18), D_out)}
      <Say x={1480} y={178} start={at(scene, 6, 0.3)} out={D_out} size={40} color={C.muted} w={500}>（12条边）</Say>
      {row(255, `180^\\circ - 15^\\circ = ${tV('165^\\circ')}`, at(scene, 6, 0.65), D_out)}
      <Say x={1480} y={263} start={at(scene, 6, 0.8)} out={D_out} size={40} color={C.muted} w={500}>（24条边）</Say>
      {row(350, `165^\\circ - 150^\\circ = 15^\\circ`, at(scene, 7, 0.2), D_out)}
      {/* phase E: L9 */}
      {[['6', '30^\\circ'], ['10', '18^\\circ'], ['8', '\\text{在中间}']].map(([c, v], i) => (
        <div key={c}>
          {row(170 + i * 90, `${c} \\to ${v}`, at(scene, 8, 0.28 + i * 0.2))}
          <Eq x={1330} y={170 + i * 90} start={at(scene, 8, 0.8)} tex={`> 15^\\circ`} size={58} color={C.red} />
        </div>
      ))}
      <Pillx x={1330} y={440} color={C.red} start={at(scene, 8, 0.82)} size={44}>太大了！</Pillx>
      <Chips x={60} y={700} items={chips} tags={{ 4: { text: "Q 的边数", start: at(scene, 7, 0.55) } }} />
      <Confetti x={620} y={725} start={rev + 6} seed={12} />
      <Chime at={at(scene, 5, 0.96)} />
      {void [Ac]}
    </>
  );
};
