import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import {
  AMB, Axes1, BLU, CB, CS, K1, KB2, KS2, LabT, Plane2, Fig1, P1, P2, BC2, BR2, BC2 as BIGC, Poly3, Pt1, RB, RightMark, Ring, SC2, SR2, Seg, bump, lerp, m1, m2, prog,
} from './figs';
import { Badge, Card, ChoiceChip, ChoiceRow, Chime, ERR, Eq, EqSeq, GRN, MarkIcon, Say, SLUG, Strike, TICK, Tag, VIO, win } from './parts';
import type { Pt } from '../../lib/grid';

export { SLUG };

const OKc = C.green;
const NB: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ whiteSpace: 'nowrap' }}>{children}</span>;
const CH = ['5', '9', '11', '17', '22'];
const PX = 1000; // right panel x

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** Fade a group of children out from frame `a` (and in from `inA` if given). */
const Grp: React.FC<{ o: number; children: React.ReactNode }> = ({ o, children }) => (o < 0.01 ? null : <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>);

// ---------- the question card ----------
const QCard: React.FC<{ y?: number; size?: number; start: number; m1?: number; m2?: number; m3?: number }> = ({ y = 150, size = 44, start, m1: a, m2: b, m3: c }) => {
  const M: React.FC<{ on?: number; children: React.ReactNode }> = ({ on, children }) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  return (
    <Card x={PX} y={y} w={880} start={start} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 32px' }}>
      A circle <M on={a}>touches both the positive <NB>x-axis</NB> and the positive <NB>y-axis</NB></M>, and it <M on={b}>passes through the point (2, 9)</M>. What is the <M on={c}>largest possible radius</M> of the circle?
    </Card>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (x: number) => at(scene, 0, x);
  const g = bump(f, t(0.8), t(0.98));
  return (
    <Bg>
      <Stage>
        <Fig1 s={prog(f, t(0.05), t(0.4))} b={prog(f, t(0.35), t(0.72))} p={prog(f, t(0.62), t(0.7))} glow={g} />
      </Stage>
    </Bg>
  );
};

// ---------- question ----------
const Tangents: React.FC<{ o: number; big?: boolean; small?: boolean }> = ({ o, big = true, small = true }) => (
  <g opacity={o}>
    {big && <Pt1 p={[CB[0], 800]} r={14} color={GRN} />}
    {big && <Pt1 p={[180, CB[1]]} r={14} color={GRN} />}
    {small && <Pt1 p={[CS[0], 800]} r={11} color={VIO} />}
    {small && <Pt1 p={[180, CS[1]]} r={11} color={VIO} />}
  </g>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <Stage>
        <Fig1 label={ease(f, at(scene, 2, 0.45), 10)} />
        <Tangents o={ease(f, at(scene, 1, 0.5), 10)} />
      </Stage>
      <QCard start={-20} m1={at(scene, 1, 0.3)} m2={at(scene, 2, 0.55)} m3={at(scene, 3, 0.08)} />
      <ChoiceRow x={PX} y={640} items={CH} size={56} start={() => -20} pulse={(i) => at(scene, 3, 0.62 + 0.07 * i)} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = bump(f, at(scene, 1, 0.5), at(scene, 1, 0.9));
  return (
    <Bg>
      <Stage>
        <Fig1 label={1} glow={bump(f, at(scene, 0, 0.7), at(scene, 0, 0.95))} bigW={10 + 8 * g} />
      </Stage>
      <QCard start={-20} m1={at(scene, 0, 0.12)} m2={at(scene, 0, 0.68)} m3={at(scene, 1, 0.55)} />
      <ChoiceRow x={PX} y={640} items={CH} size={56} start={() => -20} />
    </Bg>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Stage>
      <Fig1 label={1} />
    </Stage>
    <QCard start={-20} y={135} size={38} />
    <ChoiceRow x={PX} y={375} items={CH} size={44} start={() => -20} />
    {/* ponytail: scaled so it fits between the choice row and the caption band */}
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.7)', transformOrigin: '1440px 590px' }}>
      <Countdown scene={scene} seconds={5} x={1440} y={700} tick={TICK} />
    </div>
  </Bg>
);

// ---------- sol1-center ----------
const CENTER_LBL: Pt = [CB[0] - 18, CB[1] - 30];
const SolCenter: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const so = 1 - ease(f, 8, 22);
  const radEnd: Pt = [CB[0] + RB * Math.cos(0.61), CB[1] + RB * Math.sin(0.61)];
  const vEnd: Pt = [CB[0], 800];
  const hEnd: Pt = [180, CB[1]];
  const rad = prog(f, t(0, 0.3), t(0, 0.55));
  const radO = 1 - ease(f, t(1, 0.3), 10);
  const v = prog(f, t(1, 0.3), t(1, 0.6));
  const h = prog(f, t(2, 0.1), t(2, 0.4));
  return (
    <Bg>
      <Stage>
        <Axes1 />
        <Ring c={CS} r={58.7} color={VIO} o={so} />
        <Ring c={CB} r={RB} color={GRN} />
        <Pt1 p={P1} o={so} />
        <Pt1 p={CB} r={12} />
        <Seg a={CB} b={radEnd} color={AMB} p={rad} o={radO} />
        <LabT p={[CB[0] + 100, CB[1] + 135]} text="r" italic color={AMB} o={ease(f, t(0, 0.45), 8) * radO} />
        <Seg a={CB} b={vEnd} color={VIO} p={v} />
        <LabT p={[CB[0] + 38, 660]} text="r" italic color={VIO} anchor="start" o={ease(f, t(1, 0.55), 8)} />
        <Pt1 p={vEnd} r={14} color={VIO} o={v > 0.95 ? 1 : 0} />
        <Seg a={CB} b={hEnd} color={BLU} p={h} />
        <LabT p={[330, 548]} text="r" italic color={BLU} o={ease(f, t(2, 0.35), 8)} />
        <Pt1 p={hEnd} r={14} color={BLU} o={h > 0.95 ? 1 : 0} />
        <Seg a={m1(0, 0)} b={m1(480, 480)} color={C.muted} w={5} dash="14 12" p={prog(f, t(2, 0.8), t(2, 0.98))} o={0.7} />
        <LabT p={CENTER_LBL} text="(r, r)" anchor="end" o={ease(f, t(2, 0.72), 8)} />
      </Stage>
      <Tag x={PX} y={300} start={t(1, 0.3)} color={VIO} size={48}>r above the x-axis</Tag>
      <Tag x={PX} y={400} start={t(2, 0.2)} color={BLU} size={48}>r from the y-axis</Tag>
      <Eq x={PX} y={540} start={t(2, 0.72)} tex="\text{center} = (r,\ r)" size={84} />
    </Bg>
  );
};

// ---------- sol1-triangle ----------
const TriFig: React.FC<{ hyp?: number; fill?: number; legA?: number; legB?: number; lr?: number; l2?: number; l9?: number; rt?: number; so?: number; lab?: number }> = ({ hyp = 1, fill = 0, legA = 1, legB = 1, lr = 1, l2 = 1, l9 = 1, rt = 1, so = 0, lab = 1 }) => (
  <>
    <Axes1 />
    <Ring c={CS} r={58.7} color={VIO} o={so} />
    <Ring c={CB} r={RB} color={GRN} />
    <Poly3 a={P1} b={K1} c={CB} color={BLU} o={0.13 * fill} />
    <Seg a={P1} b={CB} color={AMB} p={hyp} />
    <Seg a={P1} b={K1} color={VIO} p={legA} />
    <Seg a={K1} b={CB} color={BLU} p={legB} />
    <RightMark k={K1} a={P1} b={CB} o={rt} />
    <Pt1 p={CB} r={12} />
    <Pt1 p={P1} />
    <Seg a={[172, 676]} b={[P1[0] - 14, P1[1] - 4]} color={C.muted} w={4} o={lab} />
    <LabT p={[160, 700]} text="(2, 9)" anchor="end" o={lab} />
    <LabT p={[318, 556]} text="r" italic color={AMB} o={lr} />
    <LabT p={[376, 668]} text="r − 2" color={VIO} size={50} o={l2} />
    <LabT p={[CB[0] + 28, 600]} text="r − 9" color={BLU} anchor="start" o={l9} />
  </>
);

const SolTriangle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  return (
    <Bg>
      <Stage>
        <TriFig
          hyp={prog(f, t(0, 0.25), t(0, 0.6))}
          lr={ease(f, t(0, 0.55), 8)}
          fill={ease(f, t(1, 0.45), 14)}
          legA={prog(f, t(1, 0.2), t(1, 0.45))}
          legB={prog(f, t(1, 0.4), t(1, 0.6))}
          rt={ease(f, t(1, 0.6), 8)}
          l2={ease(f, t(2, 0.35), 8)}
          l9={ease(f, t(2, 0.78), 8)}
        />
      </Stage>
      <Eq x={PX} y={240} start={t(3, 0.4)} tex="r < 9:\ \ 9 - r" size={66} color={BLU} />
      <Eq x={PX} y={335} start={t(3, 0.62)} tex="(9 - r)^2 = (r - 9)^2" size={66} />
      <EqSeq
        x={PX}
        y={520}
        size={66}
        segs={[
          { tex: '(r-2)^2', a: t(4, 0.2), color: VIO },
          { tex: '\\,+\\,(r-9)^2', a: t(4, 0.42), color: BLU },
          { tex: '\\,=\\,r^2', a: t(4, 0.72), color: AMB },
        ]}
      />
    </Bg>
  );
};

// ---------- sol1-solve ----------
const SolSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const out = 1 - ease(f, t(6), 12);
  const inn = ease(f, t(6), 14);
  const revealAt = t(7, 0.55); // after the pause, on "seventeen"
  const sm = prog(f, t(6, 0.2), t(6, 0.42));
  const bg = prog(f, t(6, 0.5), t(6, 0.72));
  const pulse = bump(f, revealAt, revealAt + 20);
  const row = (i: number, x: number, y: number, tex: string, size = 62, start?: number, color?: string) => (
    <Eq x={x} y={y} start={start ?? t(i, 0.08)} end={t(6, 0)} tex={tex} size={size} color={color} />
  );
  return (
    <Bg>
      <Grp o={out}>
        <Stage>
          <TriFig />
        </Stage>
      </Grp>
      {row(0, PX, 190, '(r-2)^2 = r^2 - 4r + 4')}
      {row(1, PX, 280, '(r-9)^2 = r^2 - 18r + 81')}
      {row(2, PX, 370, '2r^2 - 22r + 85 = r^2', 62)}
      {row(3, PX, 460, 'r^2 - 22r + 85 = 0', 62)}
      <Eq x={PX} y={560} start={t(4, 0.8)} end={t(6)} tex="5 \times 17 = 85" size={56} color={VIO} />
      <Eq x={PX + 420} y={560} start={t(4, 0.9)} end={t(6)} tex="5 + 17 = 22" size={56} color={VIO} />
      {row(5, PX, 650, '(r-5)(r-17) = 0', 62, t(5, 0.12))}
      {row(5, PX, 740, 'r = 5\\ \\text{ or }\\ r = 17', 62, t(5, 0.62))}
      <Grp o={inn}>
        <Stage>
          <Plane2 />
          <Ring c={SC2} r={SR2} color={VIO} p={sm} />
          <Ring c={BC2} r={BR2} color={GRN} p={bg} w={10 + 6 * pulse} />
          <Poly3 a={P2} b={KS2} c={SC2} color={VIO} o={0.12 * ease(f, t(6, 0.55), 12)} />
          <Poly3 a={P2} b={KB2} c={BC2} color={GRN} o={0.1 * ease(f, t(6, 0.88), 12)} />
          <Pt1 p={P2} />
          <Pt1 p={SC2} r={11} color={VIO} o={ease(f, t(6, 0.42), 8)} />
          <Pt1 p={BC2} r={13} color={GRN} o={ease(f, t(6, 0.75), 8)} />
          <LabT p={[SC2[0] + 112, SC2[1] + 16]} text="(5, 5)" color={VIO} anchor="start" o={ease(f, t(6, 0.45), 8)} />
          <LabT p={[BC2[0] + 20, BC2[1] - 30]} text="(17, 17)" color={GRN} anchor="start" o={ease(f, t(6, 0.8), 8)} />
        </Stage>
      </Grp>
      <Confetti x={1400} y={400} start={revealAt} seed={11} />
      <Badge x={1400} y={400} start={revealAt} text="r = 17" />
      <ChoiceChip x={1285} y={560} letter="D" value="17" start={t(7, 0.8)} color={OKc} size={72} />
      <Chime at={t(7, 0.93)} />
    </Bg>
  );
};

// ---------- sol2 ----------
const Block: React.FC<{ y: number; start: number; tag: string; children?: React.ReactNode }> = ({ y, start, tag, children }) => (
  <>
    <Tag x={960} y={y + 4} start={start} color={VIO} size={46}>{tag}</Tag>
    {children}
  </>
);

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const tableO = 1 - ease(f, t(7, 0), 12);
  const hl = bump(f, t(6, 0.7), t(6, 0.98));
  const gone = ease(f, t(6, 0), 10);
  const big = 1 - 0.82 * gone;
  const bl = 1 - gone;
  return (
    <Bg>
      <Stage>
        <Plane2 />
        <Ring c={SC2} r={SR2} color={VIO} o={0.55} />
        <Ring c={BC2} r={BR2} color={GRN} o={0.9} />
        <Pt1 p={P2} />
        {/* big triangle */}
        <Seg a={P2} b={KB2} color={VIO} p={prog(f, t(2, 0.55), t(2, 0.7))} o={big} />
        <Seg a={KB2} b={BC2} color={BLU} p={prog(f, t(2, 0.82), t(2, 0.95))} o={big} />
        <Seg a={P2} b={BC2} color={AMB} p={prog(f, t(3, 0.7), t(3, 0.9))} o={big} />
        <LabT p={[340, 630]} text="15" color={VIO} o={ease(f, t(2, 0.6), 8) * bl} />
        <LabT p={[KB2[0] + 24, 580]} text="8" color={BLU} anchor="start" o={ease(f, t(2, 0.9), 8) * bl} />
        <LabT p={[305, 528]} text="17" color={AMB} o={ease(f, t(3, 0.78), 8) * bl} />
        {/* small triangle (3-4-5) */}
        <Seg a={P2} b={KS2} color={VIO} w={9} p={prog(f, t(6, 0.25), t(6, 0.4))} />
        <Seg a={KS2} b={SC2} color={BLU} w={9} p={prog(f, t(6, 0.42), t(6, 0.58))} />
        <Seg a={P2} b={SC2} color={AMB} w={9} p={prog(f, t(6, 0.6), t(6, 0.72))} />
        <LabT p={[222, 626]} text="3" color={VIO} o={ease(f, t(6, 0.3), 8)} />
        <LabT p={[SC2[0] + 24, 706]} text="4" color={BLU} anchor="start" o={ease(f, t(6, 0.5), 8)} />
      </Stage>
      <Grp o={tableO}>
        <Eq x={PX - 30} y={165} start={t(1, 0.45)} tex="(r-2)^2 + (r-9)^2 \overset{?}{=} r^2" size={54} />
        {/* 17 */}
        <div style={{ position: 'absolute', left: 945, top: 268, width: 940, height: 190, borderRadius: 26, background: `rgba(33,196,93,${0.14 * hl})`, border: `5px solid rgba(33,196,93,${hl})` }} />
        <Tag x={960} y={298} start={t(2, 0.22)} color={VIO} size={46}>17</Tag>
        <EqSeq x={1090} y={288} size={50} segs={[{ tex: '17-2=15', a: t(2, 0.5) }, { tex: ',\\ \\ 17-9=8', a: t(2, 0.84) }]} />
        <EqSeq x={980} y={372} size={46} segs={[{ tex: '15^2+8^2', a: t(3, 0.14) }, { tex: '=225+64', a: t(3, 0.38) }, { tex: '=289', a: t(3, 0.62) }, { tex: '=17^2', a: t(3, 0.8), color: OKc }]} />
        <MarkIcon ok x={1830} y={378} start={t(3, 0.86)} />
        {/* 22 */}
        <Tag x={960} y={497} start={t(4, 0.2)} color={VIO} size={46}>22</Tag>
        <EqSeq x={1090} y={487} size={50} segs={[{ tex: '22-2=20', a: t(4, 0.5) }, { tex: ',\\ \\ 22-9=13', a: t(4, 0.85) }]} />
        <EqSeq x={980} y={567} size={46} segs={[{ tex: '400+169', a: t(5, 0.08) }, { tex: '=569', a: t(5, 0.3) }, { tex: ',\\ \\ 22^2=484', a: t(5, 0.52) }]} />
        <Eq x={980} y={645} start={t(5, 0.8)} tex="569 \ne 484" size={46} color={ERR} />
        <Strike x={1090} y={521} w={680} start={t(5, 0.88)} />
        <Strike x={980} y={601} w={700} start={t(5, 0.92)} />
        <Strike x={980} y={679} w={300} start={t(5, 0.96)} />
        <MarkIcon ok={false} x={1830} y={652} start={t(5, 0.85)} />
        {/* 5 */}
        <Tag x={960} y={752} start={t(6, 0.08)} color={VIO} size={46}>5</Tag>
        <EqSeq x={1090} y={745} size={44} segs={[{ tex: '5-2=3', a: t(6, 0.3) }, { tex: ',\\ 9-5=4', a: t(6, 0.5) }, { tex: ',\\ (3,4,5)', a: t(6, 0.66), color: OKc }]} />
        <MarkIcon ok x={1830} y={745} start={t(6, 0.72)} />
      </Grp>
      {/* when to pick it */}
      <Card x={1010} y={330} w={860} start={t(8, 0.3)} style={{ textAlign: 'center', padding: '28px 30px' }}>
        <div style={{ fontSize: 50, fontWeight: 800, marginBottom: 14 }}>famous right triangles</div>
        <Tex tex="(3,4,5)\qquad(8,15,17)" size={66} color={GRN} />
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number) => at(scene, i, 0);
  const t = (i: number, x = 0) => at(scene, i, x);
  const c9: Pt = m2(9, 9);
  const c11: Pt = m2(11, 11);
  const K11: Pt = [c11[0], P2[1]];
  const small = ease(f, s(0), 10) * (1 - ease(f, s(1), 10)); // A highlight
  const showB = ease(f, s(1), 10) * (1 - ease(f, s(2), 10));
  const c3 = ease(f, s(2), 10) * (1 - ease(f, s(3), 10));
  const c5 = ease(f, s(4), 10) * (1 - ease(f, s(5), 10));
  const bigDim = 0.28;
  return (
    <Bg>
      <Stage>
        <Plane2 />
        <Ring c={SC2} r={SR2} color={VIO} w={10 + 4 * small} o={bigDim + (1 - bigDim) * small} />
        <Ring c={BC2} r={BR2} color={GRN} o={bigDim} />
        <Pt1 p={P2} />
        {/* B: the point's height */}
        <Seg a={[P2[0], 830]} b={P2} color={ERR} w={7} dash="12 10" o={showB} />
        {/* B check: centre (9, 9) */}
        <Ring c={c9} r={180} color={ERR} dash="16 12" o={c3} p={prog(f, t(2, 0.05), t(2, 0.3))} />
        <Pt1 p={c9} r={11} color={ERR} o={c3 * ease(f, t(2, 0.2), 8)} />
        <Seg a={c9} b={P2} color={AMB} p={prog(f, t(2, 0.3), t(2, 0.55))} o={c3} />
        <LabT p={[(c9[0] + P2[0]) / 2, 700]} text="7" color={AMB} o={ease(f, t(2, 0.52), 8) * c3} />
        <LabT p={[c9[0] + 14, c9[1] + 52]} text="(9, 9)" anchor="start" color={ERR} o={ease(f, t(2, 0.2), 8) * c3} />
        <LabT p={[P2[0] + 22, P2[1] - 34]} text="(2, 9)" anchor="start" o={ease(f, t(2, 0.35), 8) * c3} />
        {/* C check: centre (11, 11), sides 9 and 2 */}
        <Ring c={c11} r={220} color={ERR} dash="16 12" o={c5} />
        <Poly3 a={P2} b={K11} c={c11} color={ERR} o={0.14 * c5} />
        <Seg a={P2} b={K11} color={VIO} p={prog(f, t(4, 0.12), t(4, 0.24))} o={c5} />
        <Seg a={K11} b={c11} color={BLU} p={prog(f, t(4, 0.22), t(4, 0.3))} o={c5} />
        <LabT p={[(P2[0] + K11[0]) / 2, 706]} text="9" color={VIO} o={ease(f, t(4, 0.17), 8) * c5} />
        <LabT p={[K11[0] + 26, 636]} text="2" color={BLU} anchor="start" o={ease(f, t(4, 0.28), 8) * c5} />
        <Pt1 p={c11} r={11} color={ERR} o={c5} />
      </Stage>
      <ChoiceChip x={PX} y={185} letter="A" value="5" start={s(0)} end={s(1)} />
      <Tag x={PX} y={310} start={t(0, 0.55)} end={s(1)} color={VIO} size={46}>real, but not the LARGEST</Tag>
      <ChoiceChip x={PX} y={185} letter="B" value="9" start={s(1)} end={s(3)} />
      <Say x={PX} y={315} start={t(1, 0.5)} end={s(2)} size={50}>the point&apos;s height</Say>
      <Eq x={PX} y={340} start={t(2, 0.58)} end={s(3)} tex="9 - 2 = 7" size={72} />
      <Eq x={PX} y={440} start={t(2, 0.85)} end={s(3)} tex="7 \ne 9" size={72} color={ERR} />
      <ChoiceChip x={PX} y={185} letter="C" value="11" start={s(3)} end={s(5)} />
      <Eq x={PX} y={315} start={t(3, 0.68)} end={s(4)} tex="2 + 9" size={80} />
      <Eq x={PX} y={340} start={t(4, 0.42)} end={s(5)} tex="81 + 4 = 85" size={66} />
      <Eq x={PX} y={430} start={t(4, 0.66)} end={s(5)} tex="11^2 = 121" size={66} />
      <Eq x={PX} y={520} start={t(4, 0.86)} end={s(5)} tex="85 \ne 121" size={66} color={ERR} />
      <ChoiceChip x={PX} y={185} letter="E" value="22" start={s(5)} end={s(6)} />
      <Eq x={PX} y={315} start={t(5, 0.72)} end={s(6)} tex="5 + 17" size={80} />
      <Card x={PX - 20} y={230} w={880} start={s(6) + 4} color={GRN} style={{ textAlign: 'center', padding: '34px 30px' }}>
        <div style={{ fontSize: 54, fontWeight: 800, marginBottom: 18 }}>touches both positive axes</div>
        <div style={{ fontSize: 60, color: C.muted, fontWeight: 900, lineHeight: 1 }}>↓</div>
        <div style={{ marginTop: 12 }}>
          <Tex tex="\text{center} = (r,\ r)" size={88} color={GRN} />
        </div>
      </Card>
    </Bg>
  );
};

// ---------- variant ----------
const VP: Pt = m1(70, 150);
const VarFig: React.FC<{ o?: number; label?: number }> = ({ o = 1, label = 1 }) => (
  <g opacity={o}>
    <Axes1 />
    <Pt1 p={VP} />
    <LabT p={[VP[0] + 26, VP[1] - 34]} text="(1, 8)" anchor="start" o={label} />
  </g>
);
const VCard: React.FC<{ y?: number; size?: number; start: number; m?: number }> = ({ y = 150, size = 46, start, m }) => (
  <Card x={PX} y={y} w={880} start={start} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '22px 32px' }}>
    A circle touches both positive axes and passes through the point (1, 8). What is the {m === undefined ? <>largest possible radius</> : <Mark on={m}>largest possible radius</Mark>} of this circle?
  </Card>
);

const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Stage>
      <VarFig label={ease(useCurrentFrame(), at(scene, 0, 0.7), 10)} />
    </Stage>
    <VCard start={at(scene, 0, 0.1)} m={at(scene, 1, 0.3)} />
  </Bg>
);

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Stage>
      <VarFig />
    </Stage>
    <VCard start={-20} y={160} size={40} />
    <Countdown scene={scene} seconds={5} x={1440} y={640} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const V3 = 20;
const m3 = (x: number, y: number): Pt => [150 + V3 * x, 830 - V3 * y];
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const rev = 79 + t(4); // "thirteen!" starts 79 frames into line 5 (after the short pause)
  const end = t(4, 0.3);
  void end;
  const sw = ease(f, rev, 12);
  const rowsEnd = rev - 6;
  const cp = m3(13, 13);
  const pp = m3(1, 8);
  const kp: Pt = [cp[0], pp[1]];
  const rr = (y: number, i: number, tex: string, x: number, s: number, size = 62, color?: string) => <Eq x={x} y={y} start={s} end={rowsEnd} tex={tex} size={size} color={color} />;
  return (
    <Bg>
      <Grp o={1 - sw}>
        <Stage>
          <VarFig label={1} />
        </Stage>
      </Grp>
      <Grp o={sw}>
        <Stage>
          <Plane2 />
          <Ring c={cp} r={260} color={GRN} p={prog(f, rev + 2, rev + 28)} />
          <Poly3 a={pp} b={kp} c={cp} color={GRN} o={0.12 * ease(f, t(4, 0.55), 12)} />
          <Seg a={pp} b={kp} color={VIO} p={prog(f, t(4, 0.5), t(4, 0.58))} />
          <Seg a={kp} b={cp} color={BLU} p={prog(f, t(4, 0.6), t(4, 0.68))} />
          <Seg a={pp} b={cp} color={AMB} p={prog(f, t(4, 0.74), t(4, 0.84))} />
          <Pt1 p={pp} />
          <Pt1 p={cp} r={11} color={GRN} />
          <LabT p={[(pp[0] + kp[0]) / 2, 716]} text="12" color={VIO} o={ease(f, t(4, 0.52), 8)} />
          <LabT p={[kp[0] + 24, 632]} text="5" color={BLU} anchor="start" o={ease(f, t(4, 0.62), 8)} />
          <LabT p={[262, 574]} text="13" color={AMB} o={ease(f, t(4, 0.76), 8)} />
        </Stage>
      </Grp>
      {rr(180, 0, '\\text{center} = (r,\\ r)', PX, t(0, 0.08), 62)}
      {rr(260, 0, 'r - 1,\\ \\ r - 8', PX, t(0, 0.55), 62)}
      {rr(350, 1, '(r-1)^2 = r^2 - 2r + 1', PX, t(1, 0.3), 56)}
      {rr(430, 1, '(r-8)^2 = r^2 - 16r + 64', PX, t(1, 0.62), 56)}
      {rr(520, 2, 'r^2 - 18r + 65 = 0', PX, t(2, 0.55), 62)}
      <Eq x={PX} y={610} start={t(3, 0.12)} end={rowsEnd} tex="5 \times 13 = 65" size={54} color={VIO} />
      <Eq x={PX + 420} y={610} start={t(3, 0.4)} end={rowsEnd} tex="5 + 13 = 18" size={54} color={VIO} />
      {rr(695, 3, 'r = 5\\ \\text{ or }\\ r = 13', PX, t(3, 0.75), 62)}
      <Confetti x={1400} y={350} start={rev} seed={23} />
      <Badge x={1400} y={350} start={rev} text="r = 13" />
      <Tag x={1400} y={520} center start={t(4, 0.74)} color={GRN} size={56}>(5, 12, 13)</Tag>
      <Chime at={t(4, 0.96)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  return (
    <Bg>
      <Stage>
        <Plane2 />
        <Ring c={BC2} r={BR2} color={GRN} o={0.5} />
        <Poly3 a={P2} b={KB2} c={BC2} color={GRN} o={0.12} />
        <Seg a={P2} b={BC2} color={AMB} o={0.9} />
        <Pt1 p={P2} />
        <Pt1 p={BC2} r={13} color={GRN} />
      </Stage>
      <Card x={PX - 20} y={190} w={880} start={t(0, 0.35)} color={GRN} style={{ textAlign: 'center', padding: '26px 24px' }}>
        <Tex tex="\text{center} = (r,\ r)" size={88} color={GRN} />
      </Card>
      <Tag x={PX} y={420} start={t(1, 0.12)} color={AMB} size={46}>right triangle, long side r</Tag>
      <Tag x={PX} y={510} start={t(1, 0.48)} color={VIO} size={46}>solve</Tag>
      <Tag x={PX} y={600} start={t(1, 0.7)} color={GRN} size={46}>pick what&apos;s asked</Tag>
      <SignOff start={t(2, 0.1)} text="Keep spotting hidden triangles!" />
      {f < 0 ? null : null}
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-center': SolCenter,
  'sol1-triangle': SolTriangle,
  'sol1-solve': SolSolve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);
export type { Scene };

// ---------- thumbnail: the off-scale schematic, a "?" on the big circle's radius ----------
export const Thumb: React.FC = () => {
  const end: Pt = [CB[0] + RB * Math.cos(0.75), CB[1] - RB * Math.sin(0.75)];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Two Circles,</span>, <span key="b" style={{ color: GRN }}>One Point</span>]}>
      <svg viewBox="110 130 880 770" style={{ width: '100%', height: '100%' }}>
        <Axes1 />
        <Ring c={CS} r={58.7} color={VIO} w={13} />
        <Ring c={CB} r={RB} color={GRN} w={13} />
        <Seg a={CB} b={end} color={AMB} w={10} dash="2 16" />
        <LabT p={lerp(CB, end, 0.55)} text="?" color={AMB} size={96} />
        <Pt1 p={P1} r={15} />
        <LabT p={[P1[0] + 24, P1[1] - 36]} text="(2, 9)" anchor="start" size={60} />
      </svg>
    </ThumbFrame>
  );
};
void [BIGC, Plane2, ERR, GRN, win, OKc, KS2, m1, SC2];
