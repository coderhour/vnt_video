import { useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Answer, Check } from '../../lib/ui';
import {
  Arc, Card, Chip, Dot, Lbl, Main, MainPathsDashed, NEVER, Poly, QuestionCard, RA, RAmarks, Ring, Seg, Svg, TICK, CHIME, Tx, TurnTri, V, add, keys, lerpV, mk, win, unit,
  MA, MB, MC, MD, MF_AB, MF_BC, MF_CA, MH, MO, PM, VA, VB, VC, VD, VF_AB, VF_BC, VF_CA, VH, VO, VR, PV,
} from './parts';
import { QTEXT } from './scenes1';

const OLD = -1000;
const G = C.primary, VI = C.violet, BL = C.blue, AM = C.amber;
const SOFT = 'rgba(123,97,255,0.2)';
const stag = (a: number): number[] => [a, a + 10, a + 20];
const OLabel: React.FC<{ a?: number; b?: number }> = ({ a = OLD, b }) => <Lbl x={MO[0]} y={MO[1] - 38} a={a} b={b} color={G} size={52}>O</Lbl>;

export const SolDist: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const lens = [39, 33, 25].map((n) => (n / 8) * 36 * 1.6);
  const feet: V[] = [MF_AB, MF_BC, MF_CA];
  const k = keys(f, [[L(7, 0.1), 0], [L(7, 0.5), 1]]);
  let x = 800;
  const targets = lens.map((len) => { const s: V = [x, 650], e: V = [x + len, 650]; x += len + 6; return [s, e] as [V, V]; });
  const row = (y: number, side: string, half: string, dist: string, a0: number, a1: number) => (
    <>
      <Tx x={820} y={y} a={a0} tex={side} size={56} />
      <Tx x={960} y={y} a={a1} tex={half} size={56} />
      <Tx x={1560} y={y} a={a1 + 0} tex={dist} size={0} />
    </>
  );
  void row;
  const D = (y: number, tex: string, a: number) => <Tx x={1400} y={y} a={a} tex={tex} size={60} color={VI} />;
  const eq = (y: number, tex: string, a: number, b?: number) => <Tx x={800} y={y} a={a} b={b} tex={tex} size={54} />;
  const gone = L(7, 0.05);
  return (
    <>
      <Main letters={OLD} sides={[OLD, OLD, OLD]} circle={OLD} o={OLD} />
      <OLabel />
      <Svg>
        <Poly p={[MO, MF_AB, MB]} a={L(1, 0.2)} b={L(3, 0)} fill={SOFT} />
        <Poly p={[MO, MF_CA, MC]} a={L(3, 0.2)} b={L(5, 0)} fill={SOFT} />
        <Poly p={[MO, MF_BC, MC]} a={L(5, 0.2)} b={L(7, 0)} fill={SOFT} />
        <g opacity={1 - k}>
          <Seg p={MO} q={MF_AB} a={L(1, 0.3)} color={VI} w={9} dash="2 15" />
          <Seg p={MO} q={MF_CA} a={L(3, 0.3)} color={VI} w={9} dash="2 15" />
          <Seg p={MO} q={MF_BC} a={L(5, 0.3)} color={VI} w={9} dash="2 15" />
          <RA p={MF_AB} q={MO} r={MA} a={L(1, 0.5)} color={VI} />
          <RA p={MF_CA} q={MO} r={MA} a={L(3, 0.5)} color={VI} />
          <RA p={MF_BC} q={MO} r={MC} a={L(5, 0.5)} color={VI} />
        </g>
        {k > 0 && targets.map(([s, e], i) => (
          <line key={i} x1={lerpV(MO, s, k)[0]} y1={lerpV(MO, s, k)[1]} x2={lerpV(feet[i], e, k)[0]} y2={lerpV(feet[i], e, k)[1]} stroke={VI} strokeWidth={14} opacity={[1, 0.7, 0.45][i]} strokeLinecap="butt" />
        ))}
      </Svg>
      <Tx x={800} y={140} a={L(0, 0.05)} tex="R = 65/8" size={60} color={G} />
      <Lbl x={820} y={240} a={L(0, 0.05)} align="left" size={44} color={C.muted} weight={800}>side</Lbl>
      <Lbl x={960} y={240} a={L(0, 0.05)} align="left" size={44} color={C.muted} weight={800}>half the side</Lbl>
      <Lbl x={1400} y={240} a={L(0, 0.05)} align="left" size={44} color={C.muted} weight={800}>distance</Lbl>
      <Tx x={820} y={320} a={L(0, 0.15)} tex="13" size={56} />
      <Tx x={820} y={420} a={L(0, 0.15)} tex="15" size={56} />
      <Tx x={820} y={520} a={L(0, 0.15)} tex="14" size={56} />
      <Tx x={960} y={320} a={L(0, 0.35)} tex="13/2 = 52/8" size={56} />
      <Tx x={960} y={520} a={L(0, 0.6)} tex="14/2 = 56/8" size={56} />
      <Tx x={960} y={420} a={L(0, 0.85)} tex="15/2 = 60/8" size={56} />
      {D(320, '39/8', L(2, 0.75))}
      {D(420, '25/8', L(4, 0.75))}
      {D(520, '33/8', L(6, 0.7))}
      {eq(650, '52 = 4 \\times 13,\\quad 65 = 5 \\times 13', L(1, 0.15), L(3, 0))}
      {eq(740, '3 \\times 13 = 39', L(2, 0.3), L(3, 0))}
      {eq(650, '60 = 12 \\times 5,\\quad 65 = 13 \\times 5', L(3, 0.15), L(5, 0))}
      {eq(740, '5 \\times 5 = 25', L(4, 0.3), L(5, 0))}
      {eq(650, '65^2 - 56^2 = 4225 - 3136 = 1089', L(5, 0.15), gone)}
      {eq(740, '= 33^2', L(6, 0.15), gone)}
      <Tx x={800} y={770} a={L(7, 0.5)} tex="39/8 + 33/8 + 25/8" size={54} color={G} />
      <Tx x={800} y={850} a={L(7, 0.68)} tex="= 97/8" size={54} color={G} />
      <Answer x={1760} y={700} value="B" start={L(7, 1)} chime={CHIME} />
    </>
  );
};

// ---- second copy of the triangle for solution 2: 24 px per unit ----
const P2 = mk(22, 1540, 640);
const A2 = P2(5, 12), B2 = P2(0, 0), C2 = P2(14, 0), I2 = P2(6, 4), H2 = P2(5, 0);
const R2 = 88;
const foot = (p: V, a: V, b: V): V => { const u = unit(a, b); const t = (p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1]; return add(a, u, t); };

export const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const r3: V[] = [foot(I2, B2, A2), foot(I2, B2, C2), foot(I2, C2, A2)];
  const row = (y: number, tex: string, a: number, b?: number, color = C.ink) => <Tx x={780} y={y} a={a} b={b} tex={tex} size={52} color={color} />;
  return (
    <>
      <Main letters={OLD} sides={[OLD, OLD, OLD]} circle={OLD} o={OLD} />
      <OLabel />
      <MainPathsDashed a={stag(L(1, 0.2))} />
      <RAmarks a={stag(L(1, 0.2) + 12)} />
      <Svg>
        <Arc p={MA} q={MB} r={MC} a={L(3, 0.45)} b={L(5, 0)} rad={52} color={AM} />
        <Arc p={MB} q={MA} r={MC} a={L(3, 0.5)} b={L(5, 0)} rad={52} color={AM} />
        <Arc p={MC} q={MA} r={MB} a={L(3, 0.55)} b={L(5, 0)} rad={52} color={AM} />
        {/* copy 2: the inscribed circle */}
        <Poly p={[A2, B2, C2]} a={L(2, 0.1)} fill="rgba(255,255,255,0.0)" stroke={C.ink} w={5} />
        <Ring c={I2} r={R2} a={L(2, 0.3)} color={BL} w={6} dur={30} />
        <Dot p={I2} a={L(2, 0.5)} color={BL} r={9} />
        <Seg p={I2} q={r3[1]} a={L(2, 0.55)} color={BL} w={6} />
        <Seg p={A2} q={H2} a={L(4, 0.3)} b={L(5, 0.1)} color={BL} w={6} dash="2 12" />
        <RA p={H2} q={A2} r={C2} a={L(4, 0.5)} b={L(5, 0.1)} s={16} color={BL} />
        <Poly p={[I2, B2, C2]} a={L(5, 0.15)} fill="rgba(60,131,246,0.18)" />
        <Poly p={[I2, C2, A2]} a={L(5, 0.3)} fill="rgba(12,194,129,0.18)" />
        <Poly p={[I2, A2, B2]} a={L(5, 0.45)} fill="rgba(245,159,10,0.2)" />
        {[A2, B2, C2].map((p, i) => <Seg key={i} p={I2} q={p} a={L(5, 0.15 + 0.15 * i)} color={C.ink} w={4} />)}
        {r3.map((p, i) => <Seg key={i} p={I2} q={p} a={L(5, 0.6 + 0.1 * i)} color={BL} w={6} />)}
        {r3.map((p, i) => <RA key={i} p={p} q={I2} r={[A2, C2, A2][i]} a={L(5, 0.7 + 0.1 * i)} s={14} color={BL} />)}
      </Svg>
      <Lbl x={I2[0] + 24} y={I2[1] + 50} a={L(2, 0.6)} color={BL} size={52}>r</Lbl>
      <Chip x={780} y={150} a={L(0, 0.2)} color={VI} size={48}>Carnot's theorem</Chip>
      <Chip x={1290} y={150} a={L(2, 0.5)} color={AM} size={44}>borrowed fact</Chip>
      <Tx x={780} y={250} a={L(1, 0.4)} tex="\text{sum of distances} = R + r" size={54} />
      <Chip x={780} y={340} a={L(1, 0.75)} color={AM} size={44}>only when O is inside</Chip>
      {row(440, '15^2 < 13^2 + 14^2', L(3, 0.2), L(4, 0))}
      {row(530, '225 < 365', L(3, 0.45), L(4, 0))}
      <div style={{ opacity: 1 - win(useCurrentFrame(), L(4, 0)) }}><Check x={780} y={585} start={L(3, 0.7)}>O is inside</Check></div>
      {row(440, '\\text{Area} = 1/2 \\times 14 \\times 12 = 84', L(4, 0.3), L(7, 0))}
      {row(530, '1/2(13 + 14 + 15) = 21', L(6, 0.15), L(7, 0))}
      {row(620, 'r \\times 21 = 84', L(6, 0.5), L(7, 0))}
      {row(710, 'r = 4', L(6, 0.8), L(7, 0), G)}
      {row(440, '4 = 32/8', L(7, 0.2), L(8, 0))}
      {row(540, '65/8 + 32/8 = 97/8', L(7, 0.55), L(8, 0), G)}
      <div style={{ opacity: 1 - win(f, L(8, 0)) }}><Answer x={1300} y={670} value="✓" start={L(7, 1)} chime={CHIME} /></div>
      <Chip x={780} y={460} a={L(8, 0.15)} color={VI} size={48}>Only the total? R + r</Chip>
      <Chip x={780} y={570} a={L(8, 0.5)} color={G} size={48}>Each distance? Right triangles</Chip>
    </>
  );
};

const CARD_Y = [115, 290, 465, 640];
const TrapCard: React.FC<{ i: number; letter: string; a: number; tex: string; sub: string }> = ({ i, letter, a, tex, sub }) => (
  <Card x={800} y={CARD_Y[i]} w={1060} h={165} a={a} border={C.red}>
    <div style={{ position: 'absolute', left: 22, top: 50, width: 64, height: 64, borderRadius: 32, background: C.red, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
    <Tx x={110} y={52} a={a} tex={tex} size={54} />
    <Tx x={110} y={126} a={a} tex={`\\text{${sub}}`} size={42} color={C.red} />
  </Card>
);

export const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const Ic = PM(6, 4);
  const o2 = L(2, 0);
  return (
    <>
      <Main letters={OLD} sides={[OLD, OLD, OLD]} circle={NEVER} o={NEVER} />
      <Svg>
        <Ring c={MO} r={292.5} a={OLD} b={o2} color={G} w={6} />
        <Dot p={MO} a={OLD} b={o2} color={G} r={12} />
        <Seg p={MO} q={MA} a={L(0, 0.2)} b={L(2, 0)} color={G} w={11} />
        <Seg p={MO} q={MB} a={L(1, 0.15)} b={L(2, 0)} color={G} w={11} />
        <Seg p={MO} q={MC} a={L(1, 0.3)} b={L(2, 0)} color={G} w={11} />
        <Ring c={Ic} r={144} a={o2} color={BL} w={7} dur={30} />
        <Dot p={Ic} a={o2 + 20} color={BL} r={10} />
        <Seg p={[Ic[0] - 144, Ic[1]]} q={[Ic[0] + 144, Ic[1]]} a={o2 + 30} color={BL} w={8} />
      </Svg>
      <Lbl x={MO[0] + 40} y={MO[1] - 22} a={OLD} b={o2} color={G} size={52}>O</Lbl>
      <Lbl x={Ic[0]} y={Ic[1] + 38} a={o2 + 40} color={BL} size={56} bg="rgba(255,255,255,0.9)">8</Lbl>
      <TrapCard i={0} letter="A" a={L(0, 0.2)} tex="R = 65/8" sub="to one corner" />
      <TrapCard i={1} letter="E" a={L(1, 0.15)} tex="3 \times 65/8 = 195/8" sub="to the corners, not the sides" />
      <TrapCard i={2} letter="C" a={L(2, 0.2)} tex="65/8 + 8 = 65/8 + 64/8 = 129/8" sub="the small circle's diameter, not its radius" />
      <TrapCard i={3} letter="D" a={L(3, 0.2)} tex="65/4 + 8 = 65/4 + 32/4 = 97/4" sub="both diameters, so double the answer" />
    </>
  );
};

// ---------- variant ----------
const VQ = 'A triangle has side lengths 10, 10, and 12. What is the sum of the distances from the center of the circle through its vertices to the three sides?';
const VARC = PV(6, 7 / 4);
const VarBase: React.FC<{ tri: number; side: number; circle: number; o: number; circleOp?: number; hide12?: number }> = ({ tri, side, circle, o, circleOp = 1, hide12 }) => (
  <>
    <Svg>
      <Ring c={VO} r={VR} a={circle} color={G} w={6} op={circleOp} />
      <Poly p={[VA, VB, VC]} a={tri} fill="none" stroke={C.ink} w={5} />
      {[VA, VB, VC].map((p, i) => <Dot key={i} p={p} a={tri} color={C.ink} r={9} />)}
      <Dot p={VO} a={o} color={G} r={12} />
    </Svg>
    <Lbl x={VF_AB[0] - 48} y={VF_AB[1] - 34} a={side} size={56}>10</Lbl>
    <Lbl x={VF_CA[0] + 48} y={VF_CA[1] - 34} a={side + 6} size={56}>10</Lbl>
    <Lbl x={VF_BC[0]} y={VF_BC[1] + 62} a={side + 12} b={hide12} size={56}>12</Lbl>
    {void VARC}
  </>
);

export const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const mid = (p: V): V => lerpV(VO, p, 0.5);
  return (
    <>
      <VarBase tri={L(0, 0.2)} side={L(0, 0.5)} circle={L(1, 0.1)} o={L(1, 0.6)} />
      <Svg>
        <Seg p={VO} q={VF_AB} a={L(2, 0.3)} color={VI} w={9} dash="2 15" />
        <Seg p={VO} q={VF_BC} a={L(2, 0.4)} color={VI} w={9} dash="2 15" />
        <Seg p={VO} q={VF_CA} a={L(2, 0.5)} color={VI} w={9} dash="2 15" />
        <RA p={VF_AB} q={VO} r={VA} a={L(2, 0.5)} color={VI} />
        <RA p={VF_BC} q={VO} r={VC} a={L(2, 0.6)} color={VI} />
        <RA p={VF_CA} q={VO} r={VA} a={L(2, 0.7)} color={VI} />
      </Svg>
      {[VF_AB, VF_BC, VF_CA].map((p, i) => <Lbl key={i} x={mid(p)[0] + [-44, 52, 44][i]} y={mid(p)[1] + [30, -6, 30][i]} a={L(2, 0.5 + 0.1 * i)} color={VI} size={[60, 52, 60][i]}>?</Lbl>)}
      <QuestionCard text={VQ} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VarBase tri={OLD} side={OLD} circle={OLD} o={OLD} />
    <Svg>
      <Seg p={VO} q={VF_AB} a={OLD} color={VI} w={9} dash="2 15" />
      <Seg p={VO} q={VF_BC} a={OLD} color={VI} w={9} dash="2 15" />
      <Seg p={VO} q={VF_CA} a={OLD} color={VI} w={9} dash="2 15" />
      <RA p={VF_AB} q={VO} r={VA} a={OLD} color={VI} />
      <RA p={VF_BC} q={VO} r={VC} a={OLD} color={VI} />
      <RA p={VF_CA} q={VO} r={VA} a={OLD} color={VI} />
    </Svg>
    <QuestionCard text={VQ} a={OLD} />
    <Countdown scene={scene} seconds={5} x={1400} y={620} tick={TICK} />
  </>
);

export const VariantSol: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const row = (y: number, tex: string, a: number, b?: number, color = C.ink, size = 58) => <Tx x={800} y={y} a={a} b={b} tex={tex} size={size} color={color} />;
  const g = win(f, L(1, 0));
  const h = 1 - win(f, L(3, 0));
  return (
    <>
      <VarBase tri={OLD} side={OLD} circle={L(0, 0.1)} circleOp={0.25 + 0.75 * g} o={L(1, 0.2)} hide12={L(0, 0.4)} />
      <Svg>
        <Poly p={[VA, VH, VB]} a={L(0, 0.15)} fill="rgba(60,131,246,0.16)" stroke={BL} w={5} op={h} />
        <g opacity={h}>
          <Seg p={VA} q={VH} a={L(0, 0.15)} color={BL} w={8} />
          <RA p={VH} q={VA} r={VC} a={L(0, 0.4)} s={24} color={BL} />
          <Seg p={VA} q={VD} a={L(1, 0.05)} color={G} w={8} />
          <Dot p={VD} a={L(1, 0.1)} color={C.ink} r={10} />
          <Seg p={VD} q={VC} a={L(1, 0.2)} color={C.ink} w={6} />
        </g>
        <g opacity={g * h}><TurnTri pa={VA} ph={VH} pb={VB} start={L(1, 0.35)} end={L(1, 0.85)} deg={36.87} k={1.25} /></g>
        {/* three short paths, one by one */}
        <Poly p={[VO, VF_AB, VA]} a={L(3, 0.1)} b={L(4, 0)} fill={SOFT} />
        <Poly p={[VO, VF_CA, VA]} a={L(3, 0.2)} b={L(4, 0)} fill={SOFT} />
        <Poly p={[VO, VF_BC, VC]} a={L(4, 0.1)} b={L(5, 0)} fill={SOFT} />
        <Seg p={VO} q={VF_AB} a={L(3, 0.1)} color={VI} w={9} dash="2 15" />
        <Seg p={VO} q={VF_CA} a={L(3, 0.2)} color={VI} w={9} dash="2 15" />
        <Seg p={VO} q={VF_BC} a={L(4, 0.1)} color={VI} w={9} dash="2 15" />
        <RA p={VF_AB} q={VO} r={VA} a={L(3, 0.3)} color={VI} />
        <RA p={VF_CA} q={VO} r={VA} a={L(3, 0.35)} color={VI} />
        <RA p={VF_BC} q={VO} r={VC} a={L(4, 0.3)} color={VI} />
      </Svg>
      <div style={{ opacity: h }}>
        <Lbl x={248} y={PV(0, 0)[1] + 52} a={L(0, 0.45)} size={56} color={AM}>6</Lbl>
        <Lbl x={512} y={PV(0, 0)[1] + 52} a={L(0, 0.55)} size={56} color={AM}>6</Lbl>
        <Lbl x={VA[0] + 40} y={330} a={L(0, 0.75)} size={56} color={BL}>8</Lbl>
      </div>
      <Tx x={455} y={518} a={L(4, 0.5)} tex="7/4" size={52} color={VI} align="center" />
      {row(200, '(6,\\ 8,\\ 10)', L(0, 0.6), L(3, 0))}
      {row(320, '8 \\to 10', L(1, 0.5), L(3, 0))}
      {row(440, '10 \\div 8 = 5/4', L(1, 0.7), L(3, 0))}
      {row(560, '10 \\times 5/4 = 25/2', L(2, 0.25), L(3, 0))}
      {row(680, 'R = 25/4', L(2, 0.6), undefined, G, 64)}
      {row(200, '5 = 20/4', L(3, 0.1), L(4, 0))}
      {row(300, '(15,\\ 20,\\ 25) = 5 \\times (3,\\ 4,\\ 5)', L(3, 0.4), L(4, 0))}
      {row(420, '\\text{each side: }15/4', L(3, 0.5), L(4, 0), VI, 56)}
      {row(200, '6 = 24/4', L(4, 0.1), L(5, 0))}
      {row(300, '(7,\\ 24,\\ 25)', L(4, 0.4), L(5, 0))}
      {row(390, '25^2 - 24^2 = 625 - 576 = 49 = 7^2', L(4, 0.55), L(5, 0), C.ink, 48)}
      {row(200, '15/4 + 15/4 + 7/4', L(5, 0.05), undefined, G, 64)}
      {row(290, '= 37/4', L(5, 0.72), undefined, G, 64)}
      <Answer x={1600} y={470} value="✓" start={L(5, 1)} chime={CHIME} />
    </>
  );
};

export const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Main letters={OLD} sides={[OLD, NEVER, OLD]} circle={OLD} circleOp={0.5} o={OLD} />
      <OLabel />
      <Svg>
        <Poly p={[MO, MF_BC, MC]} a={L(0, 0.2)} fill={SOFT} />
        <Poly p={[MO, MF_AB, MB]} a={L(1, 0.4)} b={L(1, 0.55)} fill={SOFT} />
        <Poly p={[MO, MF_CA, MC]} a={L(1, 0.55)} b={L(1, 0.7)} fill={SOFT} />
        <Poly p={[MO, MF_BC, MC]} a={L(1, 0.7)} b={L(1, 0.9)} fill={SOFT} />
        <Seg p={MO} q={MC} a={L(0, 0.3)} color={G} w={9} />
        <Seg p={MO} q={MF_BC} a={L(0, 0.2)} color={VI} w={9} dash="2 15" />
        <RA p={MF_BC} q={MO} r={MC} a={L(0, 0.35)} color={VI} />
        <Seg p={MO} q={MF_AB} a={L(1, 0.4)} color={VI} w={9} dash="2 15" />
        <Seg p={MO} q={MF_CA} a={L(1, 0.55)} color={VI} w={9} dash="2 15" />
        <RA p={MF_AB} q={MO} r={MA} a={L(1, 0.45)} color={VI} />
        <RA p={MF_CA} q={MO} r={MA} a={L(1, 0.6)} color={VI} />
      </Svg>
      <Lbl x={506} y={702} a={L(0, 0.4)} size={48} color={AM} bg="rgba(245,247,251,0.95)">half the side</Lbl>
      <Lbl x={268} y={576} a={L(0, 0.55)} size={48} color={VI}>distance</Lbl>
      <Lbl x={566} y={512} a={L(0, 0.7)} size={48} color={G} bg="rgba(255,255,255,0.9)">radius</Lbl>
      <Tx x={800} y={220} a={L(0, 0.5)} tex="(\text{half the side})^2 + \text{distance}^2" size={54} />
      <Tx x={800} y={305} a={L(0, 0.65)} tex="= \text{radius}^2" size={60} />
      <Chip x={800} y={460} a={L(1, 0.1)} color={G} size={56}>find R once</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};
