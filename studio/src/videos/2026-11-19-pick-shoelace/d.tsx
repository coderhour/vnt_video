import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { F, GridLines, RowT, wt } from './fig';
import { Arr, HFig, Lat, ROSE, cnt, tA, tAm, tB, tI, tRo } from './kit';
import { AMB, BLU, GRN, Lbl, Mk, Pg, Seg, Tag, VIO, type Map } from './parts';

const GREY = '#475569';

// =====================================================================================
// Traps
// =====================================================================================
const QM: Map = (p) => [200 + 60 * p[0], 800 - 60 * p[1]];
const QM2: Map = (p) => [900 + 60 * p[0], 800 - 60 * p[1]];
const QP: Pt[] = [[0, 0], [8, 2], [6, 8], [1, 6]];
const QS: Pt[] = [[0, 0], [8, 2], [1, 6], [6, 8]];
const G3: Map = (p) => [260 + 120 * p[0], 760 - 120 * p[1]];
const SQ: Pt[] = [[0.5, 0.5], [2.5, 0.5], [2.5, 2.5], [0.5, 2.5]];
const crossPt = (): Pt => {
  // (8,2)->(1,6) with (6,8)->(0,0)
  const t = 0.6;
  return [8 - 7 * t, 2 + 4 * t];
};

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t3 = at(scene, 2, 0);
  const figQ = 1 - F(f, t3, 10);
  const draw1 = F(f, wt(scene, 0, 'four-sided'), 40);
  // second copy: walk the swapped order, segment by segment
  const walkAt = wt(scene, 1, 'Swap the last');
  const seg = (k: number) => F(f, walkAt + 20 + k * 22, 22);
  const X = QM2(crossPt());
  const flash = ease(f, walkAt + 20 + 3 * 22 + 8, 6) * (1 - ease(f, walkAt + 20 + 3 * 22 + 30, 10));
  const W = QS.map(QM2);
  const win4 = F(f, t3, 10);
  const inAt = wt(scene, 2, 'four dots inside');
  const sqP = F(f, wt(scene, 2, 'This square'), 30);
  const edgeGlow = F(f, wt(scene, 3, 'miss every dot'), 10);
  return (
    <>
      {/* trap 1 */}
      <Stage>
        <g opacity={figQ}>
          <Poly pts={QP.map(QM)} progress={draw1} color={BLU} width={6} fill={BLU} fillOpacity={0.14} />
          {QP.map((p, i) => <circle key={i} cx={QM(p)[0]} cy={QM(p)[1]} r={9} fill={C.ink} opacity={draw1} />)}
          {/* the swapped walk */}
          <g opacity={F(f, walkAt, 8)}>
            {W.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={9} fill={C.ink} />)}
            {W.map((p, i) => {
              const q = W[(i + 1) % 4];
              return <Arr key={i} a={p} b={q} p={seg(i)} color={C.red} w={7} head={0.1} />;
            })}
            <circle cx={X[0]} cy={X[1]} r={14 + 30 * flash} fill="none" stroke={C.red} strokeWidth={6} opacity={flash} />
          </g>
        </g>
      </Stage>
      <Tag x={960} y={110} start={at(scene, 0, 0.1)} color={GREY} size={46} out={t3}>
        Trap 1 · corners out of order
      </Tag>
      <Tag x={250} y={225} start={wt(scene, 0, 'area forty')} color={BLU} size={50} out={t3}>
        A = 40
      </Tag>
      <Tag x={960} y={225} start={wt(scene, 1, 'gives nine')} color={C.red} size={50} out={t3}>
        A = 9 ✗
      </Tag>
      <Tag x={1330} y={225} start={wt(scene, 1, 'Go around')} color={GREY} size={44} out={t3}>
        go around in order!
      </Tag>
      {/* trap 3 */}
      <Tag x={960} y={110} start={t3 + 2} color={GREY} size={46}>
        Trap 2 · corners off the dots
      </Tag>
      <Stage>
        <g opacity={win4}>
          {[0, 1, 2, 3].flatMap((y) => [0, 1, 2, 3].map((x) => <circle key={`${x}-${y}`} cx={G3([x, y])[0]} cy={G3([x, y])[1]} r={7} fill="#c9ced8" />))}
          <Poly pts={SQ.map(G3)} progress={sqP} color={BLU} width={6} fill={BLU} fillOpacity={0.14} />
          {[[1, 1], [1, 2], [2, 1], [2, 2]].map((p, i) => {
            const t = f - (inAt + i * 5);
            return t < 0 ? null : <circle key={i} cx={G3(p as Pt)[0]} cy={G3(p as Pt)[1]} r={13 * (1 + 0.45 * Math.max(0, 1 - t / 10))} fill={GRN} />;
          })}
          <Poly pts={SQ.map(G3)} progress={1} color={VIO} width={16} opacity={0.35 * edgeGlow} />
        </g>
      </Stage>
      <RowT x={960} y={210} size={72} parts={[[`${tA('A')} = 2 \\times 2 = ${tA('4')}`, wt(scene, 2, 'area four')]]} />
      <RowT x={960} y={320} size={72} parts={[[`${tI('I')} = ${tI('4')}`, wt(scene, 2, 'four dots inside')]]} />
      <RowT x={960} y={430} size={72} parts={[[`${tB('B')} = ${tB('0')}`, wt(scene, 3, 'miss every dot')]]} />
      <RowT
        x={960}
        y={560}
        size={68}
        parts={[
          ['\\color{#ef4343}4', wt(scene, 3, 'four, plus')],
          ['\\color{#ef4343}+ \\dfrac{0}{2}', wt(scene, 3, 'plus zero')],
          ['\\color{#ef4343}- 1', wt(scene, 3, 'minus one')],
          ['\\color{#ef4343}= 3 \\neq 4', wt(scene, 3, 'three')],
        ]}
      />
      <Mk x={1660} y={590} ok={false} start={wt(scene, 3, 'Wrong')} />
      {void [GridLines, ROSE, AMB, Seg, Pg, Lat, HFig, cnt, tAm, tRo, Tex, Lbl]}
    </>
  );
};
const tRoR = (s: string) => `\\color{#ef4343}${s}`;

// =====================================================================================
// Summary
// =====================================================================================
const SUM_Y = 400; // y of the lace mini and its chip, below the 72px shoelace card
const SM2: Map = (p) => [140 + 50 * p[0], 790 - 50 * p[1]];
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const t2 = at(scene, 1, 0);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 120, width: 1800, height: 720, background: C.card, borderRadius: 40, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <Stage>
        <g opacity={g(0, 0.1)}>
          <HFig m={SM2} inAt={-1000} edAt={-1000} r={9} />
        </g>
        <g opacity={g(1, 0.1)}>
          <Arr a={[1130, SUM_Y - 20]} b={[1290, SUM_Y + 60]} color={AMB} w={8} head={20} />
          <Arr a={[1130, SUM_Y + 60]} b={[1290, SUM_Y - 20]} color={ROSE} w={8} head={20} />
          <circle cx={1110} cy={SUM_Y - 20} r={10} fill={C.ink} />
          <circle cx={1110} cy={SUM_Y + 60} r={10} fill={C.ink} />
          <circle cx={1310} cy={SUM_Y - 20} r={10} fill={C.ink} />
          <circle cx={1310} cy={SUM_Y + 60} r={10} fill={C.ink} />
        </g>
      </Stage>
      <RowT
        x={90}
        y={150}
        size={84}
        parts={[
          [tA('A'), wt(scene, 0, 'area is')],
          [`= ${tI('I')}`, wt(scene, 0, 'is I')],
          [`+ \\dfrac{${tB('B')}}{2}`, wt(scene, 0, 'plus B')],
          ['- 1', wt(scene, 0, 'minus one')],
        ]}
      />
      <Tag x={110} y={400} start={wt(scene, 0, 'Corners on')} color={GREY} size={46}>
        corners on grid points
      </Tag>
      <RowT
        x={815}
        y={170}
        size={72}
        parts={[[`${tA('A')} = \\dfrac{1}{2}\\left|\\,\\textstyle\\sum \\left(${tAm('x_i y_{i+1}')} - ${tRo('x_{i+1} y_i')}\\right)\\right|`, wt(scene, 1, 'shoelace formula')]]}
      />
      <Tag x={1360} y={SUM_Y + 10} start={wt(scene, 1, 'Corners in order')} color={GREY} size={46}>
        corners in order
      </Tag>
      <RowT x={960} y={520} size={58} parts={[[`\\text{Triangle: area } ${tA('13')}`, wt(scene, 2, 'area of thirteen')]]} />
      <RowT x={960} y={610} size={58} parts={[[`\\text{Dots inside: } ${tI('30')}`, wt(scene, 2, 'thirty dots')]]} />
      <RowT x={960} y={700} size={58} parts={[['\\text{Find } n\\text{: } n = 20', wt(scene, 2, 'n equals')]]} />
      <SignOff start={at(scene, 3, 0.6)} text="Happy dot counting!" />
      {void [t2, GRN, VIO, BLU]}
    </>
  );
};

// =====================================================================================
// Thumbnail: Figure H with its dots, a short hook, no example answers
// =====================================================================================
const TM: Map = (p) => [60 + 90 * p[0], 570 - 90 * p[1]];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Formula" lines={[<span key="a" style={{ fontSize: 84 }}>Count Dots,</span>, <span key="b" style={{ fontSize: 84 }}>Get Area?</span>]}>
    <svg viewBox="0 0 700 620" style={{ width: '100%', height: '100%' }}>
      <HFig m={TM} inAt={-1000} edAt={-1000} r={12} />
    </svg>
  </ThumbFrame>
);
