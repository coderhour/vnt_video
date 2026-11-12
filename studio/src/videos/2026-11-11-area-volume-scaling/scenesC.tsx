import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { BIG3, BoxOutline, CELLS, CubeAt, FigE, GAP, Piece, SH_AMB, SH_WAM, SH_WAT, shift, T, V2 } from './figs';
import { RedPill, Tank } from './scenesA';
import { AMB, BLU, Eq, F, Lbl, Mk, Pg, Say, Tag, TokRow, VIO, pulse, tK, view, win, type Tok } from './parts';

const PX = 900;

// =====================================================================================
// Traps
// =====================================================================================
const TU = view(150, 640, 110);
const TE = view(150, 720, 45);
const TR = view(130, 640, 70);

const Fade: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
  return o <= 0 ? null : <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (l: number, p = 0) => at(scene, l, p);
  const sq = (n: number, h = n): Pt[] => [[0, 0], [n, 0], [n, h], [0, h]];
  const wrong = (a: number): Tok => ({ tex: '\\times 2', strike: F(f, a, 12), color: C.red });
  void wrong;
  return (
    <>
      {/* trap 1: square 1 -> 2 */}
      <Fade a={s(0, 0)} b={s(1, 0)}>
        <Stage>
          <Pg p={sq(2)} m={TU} fill={BLU} fo={0.1} stroke={BLU} w={8} o={F(f, s(0, 0.35), 14)} />
          {[0, 1, 2, 3].map((i) => (
            <Pg key={i} p={shift(sq(1), [i % 2, Math.floor(i / 2)])} m={TU} fill={AMB} fo={0.25} stroke={AMB} w={5} o={i === 0 ? 1 : F(f, s(0, 0.4 + i * 0.1), 10)} />
          ))}
          <Lbl p={TU([0.5, -0.45])} text="1" size={52} o={1 - F(f, s(0, 0.4), 6)} />
          <Lbl p={TU([1, -0.45])} text="2" size={52} o={F(f, s(0, 0.45), 8)} />
        </Stage>
        <TokRow x={PX} y={250} toks={[{ tex: '\\text{area}', hl: 0 }, { tex: '\\times 2', strike: F(f, s(0, 0.5), 12), color: C.red }]} size={72} />
        <TokRow x={PX} y={370} toks={[{ tex: '\\text{area}', show: F(f, s(0, 0.7), 10) }, { tex: '\\times 4', show: F(f, s(0, 0.7), 10), color: C.green, hl: 0 }]} size={80} />
      </Fade>
      {/* trap 2: cube 1 -> 2 */}
      <Fade a={s(1, 0)} b={s(2, 0)}>
        <Stage>
          <g opacity={F(f, s(1, 0.1), 10)}>
            <CubeAt m={view(120, 640, 100)} x={0} y={0} z={0} sh={SH_AMB} w={4} />
          </g>
          <BoxOutline m={view(400, 640, 100)} n={[2, 2, 2]} color={BLU} grid w={7} tint={0.08} o={F(f, s(1, 0.2), 14)} />
        </Stage>
        <TokRow x={PX} y={250} toks={[{ tex: '\\text{volume}' }, { tex: '\\times 4', strike: F(f, s(1, 0.45), 12), color: C.red }]} size={72} />
        <TokRow x={PX} y={370} toks={[{ tex: '\\text{volume}', show: F(f, s(1, 0.65), 10) }, { tex: `\\times 8 = ${tK('2')}^3`, show: F(f, s(1, 0.65), 10), color: C.green }]} size={80} />
      </Fade>
      {/* traps 3 + 4: the wrong ratio */}
      <Fade a={s(2, 0)} b={s(4, 0)}>
        <Stage>
          <FigE m={TE} size={44} tint={0.25} big={F(f, s(3, 0.78), 10)} glowAD={Math.max(F(f, s(2, 0.3), 10), F(f, s(3, 0.8), 10)) * (1 - F(f, s(3, 0.0), 1) * 0)} glowAB={F(f, s(3, 0.82), 10)}>
            <Lbl p={TE([1.5, 7.7])} text="3" size={48} />
            <Lbl p={TE([0.05, 3.1])} text="6" size={48} />
            <g opacity={pulse(f, s(2, 0.45), s(3, 0.0))}>
              <line x1={TE([2, 6])[0]} y1={TE([2, 6])[1]} x2={TE([0, 0])[0]} y2={TE([0, 0])[1]} stroke={C.red} strokeWidth={14} strokeLinecap="round" />
            </g>
          </FigE>
        </Stage>
        <Eq x={PX} y={200} start={s(2, 0.35)} out={s(3, 0.0)} tex="AD : DB = 3 : 6" size={64} />
        <Eq x={PX} y={300} start={s(2, 0.6)} out={s(3, 0.0)} tex="\dfrac{6}{3} = 2" size={84} color={C.red} />
        <Mk x={PX + 330} y={332} ok={false} start={s(2, 0.8)} out={s(3, 0.0)} />
        <Eq x={PX} y={200} start={s(3, 0.25)} tex="4 \times 2^2 = 16" size={72} color={C.red} />
        <Mk x={PX + 520} y={222} ok={false} start={s(3, 0.38)} />
        <Eq x={PX} y={320} start={s(3, 0.5)} tex="16 - 4 = 12" size={72} color={C.red} />
        <Mk x={PX + 460} y={342} ok={false} start={s(3, 0.62)} />
        <Eq x={PX} y={470} start={s(3, 0.82)} tex="\dfrac{9}{3} = 3" size={84} color={C.green} />
        <Mk x={PX + 330} y={502} ok start={s(3, 0.92)} />
      </Fade>
      {/* trap 5: not similar */}
      <Fade a={s(4, 0)}>
        <Stage>
          <Pg p={sq(6, 2)} m={TR} fill={BLU} fo={0.08} stroke={BLU} w={8} o={F(f, s(4, 0.4), 16)} />
          <Pg p={sq(3, 2)} m={TR} fill={AMB} fo={0.25} stroke={AMB} w={8} />
          <Lbl p={TR([1.5, -0.6])} text="3" size={52} />
          <Lbl p={TR([-0.6, 1])} text="2" size={52} />
          <Lbl p={TR([4.5, -0.6])} text="6" size={52} o={F(f, s(4, 0.5), 8)} color={BLU} />
        </Stage>
        <Tag x={PX} y={250} start={s(4, 0.55)} color={C.ink} size={52}>
          <Tex tex="\text{area} \times 2" size={52} color="#fff" />
        </Tag>
        <RedPill x={PX} y={400} start={s(4, 0.7)} size={46}>not similar: the rule doesn't apply</RedPill>
      </Fade>
      <Tag x={PX} y={120} start={s(0, 0)} out={s(1, 0)} color={C.red} size={44}>Trap 1: area × k</Tag>
      <Tag x={PX} y={120} start={s(1, 0)} out={s(2, 0)} color={C.red} size={44}>Trap 2: volume × k²</Tag>
      <Tag x={PX} y={120} start={s(2, 0)} out={s(3, 0.0)} color={C.red} size={44}>Trap 3: the wrong ratio</Tag>
      <Tag x={PX} y={120} start={s(3, 0)} out={s(4, 0)} color={C.red} size={44}>Trap 3: compare AD with AB</Tag>
      <Tag x={PX} y={120} start={s(4, 0)} color={C.red} size={44}>Trap 4: not similar</Tag>
    </>
  );
};

// =====================================================================================
// Pro tips
// =====================================================================================
const PT1 = view(100, 660, 40);
const PT2 = view(340, 660, 40);
const PC1 = view(100, 660, 95);
const PC2 = view(360, 660, 95);

export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (l: number, p = 0) => at(scene, l, p);
  const cubes = CELLS(2).map((_, i) => F(f, s(2, 0.62 + i * 0.03), 10));
  return (
    <>
      <Fade a={s(0, 0)} b={s(1, 0)}>
        <Stage>
          <Piece p={T} m={PT1} fo={0.25} stroke={AMB} w={6} />
          <Pg p={BIG3} m={PT2} fill={BLU} fo={0.1} stroke={BLU} w={7} />
        </Stage>
        <Eq x={PX} y={250} start={s(0, 0.3)} tex="\text{areas } 9 : 1" size={72} />
        <Eq x={PX} y={380} start={s(0, 0.62)} tex="\Rightarrow \text{sides } \sqrt{9} = 3 : 1" size={72} />
      </Fade>
      <Fade a={s(1, 0)} b={s(2, 0)}>
        <Stage>
          <BoxOutline m={PC1} n={[1, 1, 1]} color={AMB} tint={0.25} w={8} />
          <BoxOutline m={PC2} n={[2, 2, 2]} color={BLU} grid tint={0.1} w={8} />
        </Stage>
        <Eq x={PX} y={250} start={s(1, 0.2)} tex="\text{volumes } 8 : 1" size={72} />
        <Eq x={PX} y={380} start={s(1, 0.6)} tex="\Rightarrow \text{sides } \sqrt[3]{8} = 2 : 1" size={72} />
      </Fade>
      <Fade a={s(2, 0)}>
        <Stage>
          <Tank m={PC1} n={1} sh={SH_WAM} edge={AMB} fills={[F(f, s(2, 0.62), 10)]} />
          <Tank m={PC2} n={2} sh={SH_WAT} edge={BLU} fills={cubes} />
          <BoxOutline m={PC1} n={[1, 1, 1]} color={C.primary} tint={0.5} w={9} o={pulse(f, s(2, 0.28), s(2, 0.55))} />
          <BoxOutline m={PC2} n={[2, 2, 2]} color={C.primary} tint={0.5} w={9} o={pulse(f, s(2, 0.28), s(2, 0.55))} />
        </Stage>
        <Eq x={PX} y={250} start={s(2, 0.3)} tex={`\\text{paint} \\times 4 = ${tK('2')}^2`} size={72} />
        <Eq x={PX} y={380} start={s(2, 0.62)} tex={`\\text{water} \\times 8 = ${tK('2')}^3`} size={72} />
      </Fade>
      <Tag x={PX} y={120} start={s(0, 0)} out={s(1, 0)} color={C.primary} size={44}>Pro tip 1: run it backwards</Tag>
      <Tag x={PX} y={120} start={s(1, 0)} out={s(2, 0)} color={C.primary} size={44}>Pro tip 1: run it backwards</Tag>
      <Tag x={PX} y={120} start={s(2, 0)} color={C.primary} size={44}>Pro tip 2: surface area is an area</Tag>
    </>
  );
};

// =====================================================================================
// Summary
// =====================================================================================
const SM = view(1080, 440, 36);
const SC = view(1520, 450, 48);

export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (l: number, p = 0) => at(scene, l, p);
  const rows: [string, number][] = [
    ['\\text{length} \\times\\,', 0.28],
    ['\\text{area} \\times\\,', 0.55],
    ['\\text{volume} \\times\\,', 0.84],
  ];
  const kk = ['', '^2', '^3'];
  const hl = [pulse(f, s(1, 0.15), s(1, 0.3)), pulse(f, s(1, 0.4), s(1, 0.55)), pulse(f, s(1, 0.65), s(1, 0.8))];
  const tiles: Pt[][] = [...[[0, 0], [4, 0], [1, 3]].map((v) => shift(T, v as Pt)), GAP];
  const cap = (i: number) => F(f, s(0, 0.55 + i * 0.1), 10);
  return (
    <>
      {rows.map(([t, p], i) => (
        <TokRow key={i} x={100} y={150 + i * 130} size={84} toks={[{ tex: t, show: F(f, s(0, p), 10) }, { tex: `${tK()}${kk[i]}`, show: F(f, s(0, p), 10), hl: hl[i] }]} />
      ))}
      <Stage>
        {tiles.map((p, i) => <Piece key={i} p={p} m={SM} fo={0.25} o={F(f, s(0, 0.55), 12)} stroke={C.ink} w={3} />)}
        <Pg p={[[0, 0], [8, 0], [2, 6]]} m={SM} stroke={BLU} w={6} o={F(f, s(0, 0.55), 12)} />
        {CELLS(2).map(([x, y, z], i) => <CubeAt key={i} m={SC} x={x} y={y} z={z} sh={SH_AMB} o={F(f, s(0, 0.85 + i * 0.01), 10)} w={2.5} />)}
        <BoxOutline m={SC} n={[2, 2, 2]} color={BLU} w={6} o={F(f, s(0, 0.85), 10)} />
      </Stage>
      <RedPill x={100} y={580} start={s(1, 0.05)} size={46}>every length × the same k (similar shapes)</RedPill>
      <Tag x={100} y={730} start={s(2, 0.3)} color={BLU} size={44}>Parallel line: × k²</Tag>
      <Tag x={620} y={730} start={s(2, 0.52)} color={AMB} size={44}>Cone cup: × k³</Tag>
      <Tag x={1030} y={730} start={s(2, 0.74)} color={C.primary} size={44}>Trapezoid: hidden triangle</Tag>
      <SignOff start={at(scene, 3, 0.6)} text="Scale up your skills, see you soon!" />
      <g display="none">{cap(0)}</g>
    </>
  );
};

void [Say, VIO, win, V2];
