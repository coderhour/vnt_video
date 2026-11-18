import { useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { E1Fig, QFig, TFig, TP, QP } from './figs';
import {
  AMB, BLUE, D, F, GRN, Lbl, Mk, PINK, Par, Pg, RightMark, Row, Say, Seg, TEAL, Tag, VIO, cl, kOf, lerp, pulse, rotAll, tA, tH, view, Dotc,
} from './parts';

const HALF = '\\dfrac12';
const b1 = cl('#f59f0a', 'b_1');
const b2 = cl('#14b8a6', 'b_2');
const bb = cl('#f59f0a', 'b');
const hh = tH();
const add = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];

// =====================================================================================
// Traps
// =====================================================================================
const M1 = view(120, 690, 56);
const MQ = view(100, 560, 70);
const M5 = view(560, 640, 60);

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const e1 = 1 - F(f, L(3, 0), 8);
  const e5 = F(f, L(4, 0), 10) * (1 - 0);
  const q = F(f, L(3, 0.05), 10);
  const copy = F(f, L(1, 0.45)) * (1 - F(f, L(2, 0.0), 8));
  const rect = F(f, L(1, 0.65)) * (1 - F(f, L(2, 0.0), 8));
  const rowOut = L(3, 0);
  const red5 = F(f, L(3, 0.45));
  const hgt = F(f, L(3, 0.85));
  const k5 = kOf(M5);
  const sideA = F(f, L(4, 0.35));
  const h6 = F(f, L(5, 0.15), 14);
  return (
    <>
      <Stage>
        <g opacity={e1}>
          <E1Fig m={M1} red10={F(f, L(2, 0.15))} copy={copy} rect={rect} ten={1} />
        </g>
        {/* parallelogram trap */}
        <g opacity={q * (1 - F(f, L(4, 0), 8))}>
          <QFig m={MQ} par={0} bo={F(f, L(3, 0.3))} b="9" ho={hgt} h="4" red5={red5} five={red5} fs={60} hgt={hgt} />
        </g>
        {/* sideways trapezoid */}
        <g opacity={e5}>
          <Pg p={[[0, 0], [0, 7], [-4, 5], [-4, 2]]} m={M5} fill={BLUE} fo={0.14} stroke={C.ink} w={7} />
          <Seg a={M5([0, 0])} b={M5([0, 7])} color={AMB} w={14} o={sideA} />
          <Seg a={M5([-4, 2])} b={M5([-4, 5])} color={TEAL} w={14} o={sideA} />
          <Par p={M5([0, 3.5])} a={[0, 0]} b={[0, 1]} o={sideA} />
          <Par p={M5([-4, 3.5])} a={[0, 0]} b={[0, 1]} o={sideA} />
          <Lbl p={add(M5([0, 5.5]), 30, 0)} text="b1" color={AMB} size={60} o={sideA} anchor="start" />
          <Lbl p={add(M5([-4, 4.5]), -30, 0)} text="b2" color={TEAL} size={60} o={sideA} anchor="end" />
          <Seg a={M5([-4, 3.5])} b={M5([0, 3.5])} color={VIO} w={8} dash={D} o={h6} />
          <RightMark at={M5([0, 3.5])} toward={M5([-4, 3.5])} along={M5([0, 4.5])} o={h6} s={k5 * 0.28} />
          <RightMark at={M5([-4, 3.5])} toward={M5([0, 3.5])} along={M5([-4, 4.5])} o={h6} s={k5 * 0.28} />
          <Lbl p={add(M5([-2, 3.5]), 0, -44)} text="h" color={VIO} size={64} o={h6} />
        </g>
      </Stage>
      <Row x={1060} y={240} start={L(1, 0.35)} out={rowOut} bad mx={560} size={60} tex="16 \times 8 = 128" color={C.red} />
      <Tag x={560} y={320} start={L(1, 0.7)} out={L(2, 0)} color={GRN} size={40}>two trapezoids</Tag>
      <Row x={1060} y={350} start={L(2, 0.4)} out={rowOut} bad mx={560} size={60} tex={`${HALF} \\times 16 \\times 10 = 80`} color={C.red} />
      <Row x={1010} y={250} start={L(3, 0.6)} out={L(4, 0)} bad mx={430} size={64} tex="9 \times 5 = 45" color={C.red} />
      <Mk x={400} y={440} ok start={L(3, 0.9)} out={L(4, 0)} />
      <Tag x={700} y={400} start={L(4, 0.3)} color="#64748b" size={40}>bases = the parallel pair</Tag>
      <Tag x={700} y={520} start={L(5, 0.4)} color={C.violet} size={40}>h = distance between them</Tag>
    </>
  );
};

// =====================================================================================
// Tips
// =====================================================================================
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = view(120, 620, 75);
  const L = (i: number, t = 0) => at(scene, i, t);
  const e1 = F(f, L(0, 0.3), 45);
  const e2 = F(f, L(1, 0.12), 45);
  const e3 = F(f, L(2, 0.0), 30);
  // top corners: tri (3.5, 3.5) -> para (2, 9) -> T (2, 5)
  let topL = lerp(2, 3.5, e1);
  let topR = lerp(5, 3.5, e1);
  if (f >= L(1, 0)) {
    topL = lerp(3.5, 2, e2);
    topR = lerp(3.5, 9, e2);
  }
  if (f >= L(2, 0)) {
    topL = 2;
    topR = lerp(9, 5, e3);
  }
  const midl = F(f, L(2, 0.35));
  const k = kOf(m);
  return (
    <>
      <Stage>
        <TFig m={m} topL={topL} topR={topR} hOn={1} hy={1.2} amber={0.9} teal={0.9} b1={1} b2={1} h={1} t1={f >= L(2, 0) ? 'b1' : 'b'} t2={e1 > 0.95 && f < L(1, 0) ? '0' : 'b2'} fs={60} />
        {/* L4 midline */}
        <Seg a={m([1, 2])} b={m([6, 2])} color={GRN} w={12} o={midl} />
        <circle cx={m([1, 2])[0]} cy={m([1, 2])[1]} r={11} fill={GRN} opacity={midl} />
        <circle cx={m([6, 2])[0]} cy={m([6, 2])[1]} r={11} fill={GRN} opacity={midl} />
      </Stage>
      <Row x={900} y={250} start={L(0, 0.6)} out={L(1, 0.05)} ok mx={700} size={56} tex={`${HALF}\\,(${b1.replace('b_1', 'b')} + 0)\\,${hh} = ${HALF}\\,${bb}\\,${hh}`} />
      <Tag x={900} y={420} start={L(0, 0.8)} out={L(1, 0.05)} color="#64748b" size={44}>triangle</Tag>
      <Row x={900} y={250} start={L(1, 0.55)} out={L(2, 0.05)} ok mx={840} size={50} tex={`${HALF}\\,(${bb} + ${bb})\\,${hh} = ${HALF} \\cdot 2${bb} \\cdot ${hh} = ${bb}\\,${hh}`} />
      <div style={{ position: 'absolute', left: 650, top: 400, opacity: midl }}>
        <Tex tex={`\\dfrac{${b1} + ${b2}}{2}`} size={56} color={C.green} />
      </div>
      <Row x={900} y={250} start={L(2, 0.55)} size={60} tex={`${tA()} = \\text{midline} \\times ${hh}`} />
    </>
  );
};

// =====================================================================================
// Summary
// =====================================================================================
const Arrow: React.FC<{ x: number; y: number; o?: number }> = ({ x, y, o = 1 }) => (
  <g stroke={C.muted} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={o}>
    <line x1={x} y1={y} x2={x + 44} y2={y} />
    <path d={`M ${x + 30} ${y - 14} L ${x + 46} ${y} L ${x + 30} ${y + 14}`} />
  </g>
);

export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const mT = view(1120, 330, 56);
  const mQ = view(1120, 540, 30);
  const mk = view(0, 0, 22);
  const mini = (ps: Pt[], ox: number, oy: number) => ps.map((p) => [ox + mk(p)[0], oy + mk(p)[1]] as Pt);
  const flipT = rotAll(TP, [3.5, 2], 180);
  const sh = (ps: Pt[], dx: number): Pt[] => ps.map((p) => [p[0] + dx, p[1]]);
  const card = F(f, L(3, 0.05), 12);
  const t1 = F(f, L(1, 0.2), 12);
  const t2 = F(f, L(1, 0.7), 12);
  const ref = (i: number, t: number, text: string, c: string) => <Say key={i} x={1130} y={640 + i * 66} start={L(4, t)} size={42} w={800}><span style={{ color: c }}>● </span>{text}</Say>;
  return (
    <>
      <Stage>
        <g opacity={t1}>
          <TFig m={mT} amber={0.9} teal={0.9} hOn={1} b1={1} b2={1} h={1} fs={52} />
        </g>
        <g opacity={t2}>
          <QFig m={mQ} base={0.9} hgt={1} bo={1} ho={1} fs={44} />
        </g>
        <g opacity={card}>
          <Pg p={mini(TP, 70, 700)} m={(p) => p} fill={BLUE} fo={0.14} stroke={BLUE} w={5} />
          <Pg p={mini(sh(flipT, 7.4), 70, 700)} m={(p) => p} fill={PINK} fo={0.16} stroke={PINK} w={5} />
          <Arrow x={440} y={655} />
          <Pg p={mini([[0, 0], [10, 0], [12, 4], [2, 4]], 520, 700)} m={(p) => p} fill={BLUE} fo={0.1} stroke={GRN} w={6} />
          <Pg p={mini([[7, 0], [10, 0], [12, 4], [5, 4]], 520, 700)} m={(p) => p} fill={PINK} fo={0.16} stroke={PINK} w={4} />
          <Arrow x={810} y={655} />
          <Pg p={mini([[3, 0], [12, 0], [12, 4], [3, 4]], 880 - 66, 700)} m={(p) => p} fill={BLUE} fo={0.14} stroke={GRN} w={6} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 60, top: 100, opacity: F(f, L(1, 0.15), 12), transform: `translateY(${(1 - F(f, L(1, 0.15), 12)) * 20}px)`, whiteSpace: 'nowrap' }}>
        <Tex tex={`${tA()} = ${HALF}\\,(${b1} + ${b2})\\,${hh}`} size={96} />
      </div>
      <div style={{ position: 'absolute', left: 60, top: 330, opacity: t2, whiteSpace: 'nowrap' }}>
        <Tex tex={`${tA()} = ${bb}\\,${hh}`} size={80} />
      </div>
      <Say x={60} y={460} start={L(2, 0.1)} size={46} w={950}><span style={{ color: AMB }}>bases</span> = the parallel sides</Say>
      <Say x={60} y={530} start={L(2, 0.5)} size={46} w={950}><span style={{ color: VIO }}>h</span> meets them at 90°</Say>
      {ref(0, 0.1, 'Right trapezoid: straight', AMB)}
      {ref(1, 0.4, 'Missing height: drop it', VIO)}
      {ref(2, 0.7, 'Crossing diagonals: h = average', TEAL)}
      <SignOff start={at(scene, 5, 0.6)} text="Go hunt some trapezoids!" />
    </>
  );
};
