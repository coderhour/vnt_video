import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { Angles, BIG2, E3A, E3B, E3C, E3D, E3P, FigE3, FigS, ParMark, Piece, SMAP, T, tiling } from './figs';
import { BorderPill } from './scenesA';
import { AMB, Arc, BLU, Eq, F, Lbl, Mk, Pg, Seg, Tag, TokRow, VIO, pulse, tK, view } from './parts';

const PX = 900;

const Fade: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
  return o <= 0 ? null : <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

// =====================================================================================
// Traps
// =====================================================================================
const TT = view(60, 640, 45);
const TB = view(340, 640, 45);
const TE = view(100, 700, 40);
const TIL = tiling(2);

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (l: number, p = 0) => at(scene, l, p);
  const m = SMAP;
  const sWrong = F(f, s(0, 0.7), 10) * (1 - F(f, s(1, 0.58), 10));
  const right27 = f >= s(1, 0.62);
  const figOut = 1 - F(f, s(3, 0.0), 8);
  const P = view(100, 700, 40)(E3P);
  const eqArc = F(f, s(4, 0.3), 10);
  const lk = view(100, 700, 40);
  return (
    <>
      {/* traps 1 + 2 on the shadow figure */}
      <div style={{ opacity: figOut }}>
        <Stage>
          <FigS m={m} q={right27 ? '27 ft' : '?'} qColor={right27 ? C.green : C.muted}>
            <g opacity={sWrong}>
              <Seg a={m([0, 0])} b={m([0, 12])} color={C.red} w={9} />
              <Seg a={m([0, 12])} b={m([18, 0])} color={C.red} w={6} dash="12 10" />
              <Lbl p={m([-1.4, 6])} text="12" color={C.red} size={52} anchor="end" />
            </g>
          </FigS>
        </Stage>
      </div>
      <Tag x={PX} y={110} start={s(0, 0)} out={s(2, 0)} color={C.red} size={44}>Trap 1: a flipped ratio</Tag>
      <Eq x={PX} y={210} start={s(0, 0.5)} out={s(2, 0)} tex="18 \times \dfrac{4}{6} = 12" size={72} color={C.red} />
      <Mk x={PX + 560} y={245} ok={false} start={s(0, 0.8)} out={s(2, 0)} />
      <Eq x={PX} y={400} start={s(1, 0.12)} out={s(2, 0)} tex="\text{girl: } 6 > 4" size={60} />
      <Eq x={PX} y={490} start={s(1, 0.4)} out={s(2, 0)} tex="\text{tree: } 12 < 18" size={60} color={C.red} />
      <Mk x={PX + 520} y={510} ok={false} start={s(1, 0.5)} out={s(2, 0)} />
      <Eq x={PX} y={580} start={s(1, 0.68)} out={s(2, 0)} tex="\text{tree: } 27 > 18" size={60} color={C.green} />
      <Mk x={PX + 520} y={600} ok start={s(1, 0.8)} out={s(2, 0)} />
      <Tag x={PX} y={110} start={s(2, 0)} out={s(3, 0)} color={C.red} size={44}>Trap 2: adding</Tag>
      <Eq x={PX} y={210} start={s(2, 0.45)} out={s(3, 0)} tex="18 - 4 = 14" size={68} color={C.red} />
      <Eq x={PX} y={310} start={s(2, 0.75)} out={s(3, 0)} tex="6 + 14 = 20" size={68} color={C.red} />
      <Mk x={PX + 440} y={335} ok={false} start={s(2, 0.9)} out={s(3, 0)} />
      {/* trap 3: area */}
      <Fade a={s(3, 0)} b={s(4, 0)}>
        <Stage>
          {TIL.map((p, i) => (
            <Piece key={i} p={p} m={TB} fo={i === 3 ? 0.4 : 0.25} />
          ))}
          <Pg p={BIG2} m={TB} stroke={BLU} w={8} />
          <Pg p={T} m={TT} fill={AMB} fo={0.25} stroke={AMB} w={6} />
          <Lbl p={TB([5, -1.0])} text="×2" color={VIO} size={56} o={F(f, s(3, 0.2), 8)} />
        </Stage>
        <Tag x={PX + 100} y={110} start={s(3, 0.05)} color={C.red} size={44}>Trap 3: using k for area</Tag>
        <TokRow x={PX + 100} y={240} toks={[{ tex: '\\text{area}' }, { tex: '\\times 2', strike: F(f, s(3, 0.4), 12), color: C.red }]} size={72} />
        <TokRow x={PX + 100} y={360} toks={[{ tex: '\\text{area}', show: F(f, s(3, 0.6), 10) }, { tex: `\\times ${tK('2')}^2 = \\times 4`, show: F(f, s(3, 0.6), 10), color: C.green }]} size={72} />
      </Fade>
      {/* trap 4: matching by position */}
      <Fade a={s(4, 0)}>
        <Stage>
          <FigE3 m={lk} size={44} dpc={1} apb={1}>
            <Seg a={lk(E3D)} b={lk(E3P)} color={AMB} w={14} />
            <Seg a={lk(E3P)} b={lk(E3A)} color={C.red} w={14} o={F(f, s(4, 0.35), 8)} />
            <Seg a={lk(E3P)} b={lk(E3B)} color={C.green} w={14} o={F(f, s(4, 0.6), 8)} />
            {[0, 1].map((j) => (
              <g key={j}>
                <Arc c={P} r={34 + j * 11} a0={48.81} a1={138.37} color={C.ink} w={4} o={eqArc} />
                <Arc c={P} r={34 + j * 11} a0={228.81} a1={318.37} color={C.ink} w={4} o={eqArc} />
              </g>
            ))}
          </FigE3>
        </Stage>
        <Tag x={PX} y={110} start={s(4, 0.05)} color={C.red} size={44}>Trap 4: matching by position</Tag>
        <Eq x={PX} y={230} start={s(4, 0.4)} tex="DP \leftrightarrow PA" size={68} color={C.red} />
        <Mk x={PX + 420} y={250} ok={false} start={s(4, 0.5)} />
        <Eq x={PX} y={340} start={s(4, 0.65)} tex="DP \leftrightarrow PB" size={68} color={C.green} />
        <Mk x={PX + 420} y={360} ok start={s(4, 0.75)} />
      </Fade>
    </>
  );
};

// =====================================================================================
// Pro tips
// =====================================================================================
const CARD_X = [70, 680, 1290];
const CARD_LBL = ['a parallel line', 'a bowtie', 'shadows'];
const K1 = view(230, 520, 40);
const K2 = view(840, 520, 40);
const K3 = view(1335, 520, 9);
const TM3 = view(130, 720, 60);

export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (l: number, p = 0) => at(scene, l, p);
  const cards = [0, 1, 2].map((i) => F(f, s(0, 0.12 + i * 0.3), 14));
  const cardsOut = 1 - F(f, s(1, 0.0), 10);
  const A: Pt[] = [[3, 6], [0, 0], [6, 0]];
  const trap: Pt[] = [[0, 0], [6, 0], [5, 5], [1, 5]];
  const pp: Pt = [3, 2.5];
  const eq = F(f, s(1, 0.65), 10);
  return (
    <>
      <div style={{ opacity: cardsOut }}>
        {CARD_X.map((x, i) => (
          <div key={i} style={{ position: 'absolute', left: x, top: 190, width: 560, height: 420, background: C.card, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: cards[i], transform: `translateY(${(1 - cards[i]) * 24}px)` }}>
            <div style={{ textAlign: 'center', fontSize: 48, fontWeight: 900, marginTop: 20 }}>{CARD_LBL[i]}</div>
          </div>
        ))}
        <Stage>
          <g opacity={cards[0]}>
            <Pg p={[[3, 6], [1.5, 3], [4.5, 3]]} m={K1} fill={AMB} fo={0.3} stroke="none" />
            <Pg p={A} m={K1} stroke={C.ink} w={6} />
            <Seg a={K1([1.5, 3])} b={K1([4.5, 3])} color={C.primary} w={9} />
            <ParMark p={K1([1.5, 3])} q={K1([4.5, 3])} />
            <ParMark p={K1([0, 0])} q={K1([6, 0])} />
          </g>
          <g opacity={cards[1]}>
            <Pg p={[[1, 5], pp, [5, 5]]} m={K2} fill={AMB} fo={0.3} stroke="none" />
            <Pg p={[[0, 0], pp, [6, 0]]} m={K2} fill={BLU} fo={0.22} stroke="none" />
            <Pg p={trap} m={K2} stroke={C.ink} w={6} />
            <Seg a={K2([0, 0])} b={K2([5, 5])} color={C.ink} w={5} />
            <Seg a={K2([6, 0])} b={K2([1, 5])} color={C.ink} w={5} />
            <ParMark p={K2([1, 5])} q={K2([5, 5])} />
            <ParMark p={K2([0, 0])} q={K2([6, 0])} />
          </g>
          <g opacity={cards[2]}>
            <FigS m={K3} l6={0} l4={0} l18={0} lq={0} />
          </g>
        </Stage>
      </div>
      <Fade a={s(1, 0)}>
        <Stage>
          <FigE3 m={TM3} dpc={1} apb={1} apd={F(f, s(1, 0.2), 12)} bpc={F(f, s(1, 0.35), 12)}>
            <Lbl p={TM3([4.125, 7.0])} text="9" size={52} />
            <Lbl p={TM3([4.8, 1.6])} text="25" size={52} />
            <Lbl p={TM3([1.79, 4.3])} text="15" size={52} o={F(f, s(1, 0.4), 8)} />
            <Lbl p={TM3([7.125, 4.3])} text="15" size={52} o={F(f, s(1, 0.4), 8)} />
            <Lbl p={TM3([4.45, 4.15])} text="=" size={64} color={C.green} o={eq} />
          </FigE3>
        </Stage>
      </Fade>
      <Tag x={PX} y={110} start={s(1, 0.05)} color={C.primary} size={44}>Pro tip 2: equal side pieces</Tag>
      <Tag x={60} y={122} start={s(0, 0)} out={s(1, 0)} color={C.primary} size={44}>Pro tip 1: where to look</Tag>
    </>
  );
};

// =====================================================================================
// Summary
// =====================================================================================
const SMT = view(80, 500, 45);

export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (l: number, p = 0) => at(scene, l, p);
  const rows: [string, number][] = [
    [`\\text{length} \\times ${tK()}`, 0.1],
    [`\\text{area} \\times ${tK()}^2`, 0.4],
    [`\\text{volume} \\times ${tK()}^3`, 0.7],
  ];
  const til = F(f, s(2, 0.05), 14);
  return (
    <>
      <Eq x={700} y={70} start={s(0, 0.1)} tex={`\\dfrac{${'{\\color{#3c83f6}\\text{big side}}'}}{${'{\\color{#f59f0a}\\text{small side}}'}} = ${tK()}`} size={76} />
      {rows.map(([tx, p], i) => (
        <Eq key={i} x={700} y={310 + i * 100} start={s(1, p)} tex={tx} size={66} />
      ))}
      <Stage>
        <g opacity={til}>
          {tiling(2).map((p, i) => (
            <Piece key={i} p={p} m={SMT} fo={0.25} stroke={C.ink} w={3} />
          ))}
          <Pg p={BIG2} m={SMT} stroke={BLU} w={7} />
          <Lbl p={SMT([5, -1.0])} text="×2" color={VIO} size={56} />
        </g>
      </Stage>
      <BorderPill x={80} y={600} start={s(0, 0.4)} color={C.primary} size={50}>same angles → similar</BorderPill>
      <Tag x={60} y={735} start={s(3, 0.25)} color={BLU} size={44}>Tree: k from the shadows</Tag>
      <Tag x={720} y={735} start={s(3, 0.5)} color={C.primary} size={44}>Square: parallel cut</Tag>
      <Tag x={1240} y={735} start={s(3, 0.75)} color={AMB} size={44}>Bowtie: k from areas</Tag>
      <SignOff start={at(scene, 4, 0.6)} text="Happy hunting!" />
    </>
  );
};

void [fadeUp, Angles, E3A, E3B, E3C];
