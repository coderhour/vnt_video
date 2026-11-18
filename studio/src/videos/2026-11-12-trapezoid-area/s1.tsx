import { useCurrentFrame } from 'remotion';
import { pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { QFig, QP, TFig, TP } from './figs';
import {
  AMB, BLUE, Brace, CEq, Chime, DArrow, F, GRN, Lbl, PINK, Par, Pg, RightMark, Row, Say, Seg, SumLbl, TEAL, Tag, TokRow, VIO, cl, kOf, lerp, pulse, rot, rotAll, tA, tH, view,
  type Tok, D,
} from './parts';

const HALF = '\\dfrac12';
const b1 = cl('#f59f0a', 'b_1');
const b2 = cl('#14b8a6', 'b_2');
const bb = cl('#f59f0a', 'b');
const hh = tH();
export const FORM = `${tA()} = ${HALF}\\,(${b1} + ${b2})\\,${hh}`;
export const FORMB = `${tA()} = ${bb}\\,${hh}`;
const MID: Pt = [6, 2];
const UNION: Pt[] = [[0, 0], [10, 0], [12, 4], [2, 4]];

// =====================================================================================
// Intro
// =====================================================================================
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = view(480, 700, 80);
  const cpIn = F(f, at(scene, 0, 0.12), 10);
  const s0 = at(scene, 0, 0.3);
  const spin = F(f, s0, 45);
  const land = s0 + 46;
  const flash = pulse(f, land, land + 14);
  const union = F(f, land, 8);
  const t2 = at(scene, 1, 0);
  const title = F(f, t2 + 4, 14);
  const sub = F(f, t2 + 18, 14);
  const copy = rotAll(TP, MID, 180 * spin);
  return (
    <>
      <Stage>
        <Pg p={TP} m={m} fill={BLUE} fo={0.14} stroke={BLUE} w={7} />
        <Pg p={copy} m={m} fill={PINK} fo={0.16} stroke={PINK} w={7} dash={spin < 1 ? '14 10' : undefined} o={cpIn} />
        <Pg p={UNION} m={m} stroke={GRN} w={8 + 8 * flash} o={union} />
      </Stage>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 100, textAlign: 'center', fontSize: 120, fontWeight: 900, opacity: title, transform: `translateY(${(1 - title) * 24}px)` }}>Trapezoid Area</div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 245, textAlign: 'center', fontSize: 58, fontWeight: 800, color: C.muted, opacity: sub }}>and parallelogram</div>
    </>
  );
};

// =====================================================================================
// Names
// =====================================================================================
export const Names: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = view(560, 640, 100);
  const ab = F(f, at(scene, 0, 0.5));
  const bt = F(f, at(scene, 0, 0.66));
  const par = F(f, at(scene, 0, 0.2));
  const hOn = F(f, at(scene, 1, 0.3), 14);
  const legs = pulse(f, at(scene, 2, 0.12), at(scene, 2, 0.5));
  return (
    <>
      <Stage>
        <TFig m={m} fs={72} amber={ab * 0.9} teal={bt * 0.9} par={par} hOn={hOn} b1={F(f, at(scene, 0, 0.62))} b2={F(f, at(scene, 0, 0.84))} h={F(f, at(scene, 1, 0.6))} legs={legs} />
      </Stage>
      <Tag x={1230} y={410} start={at(scene, 2, 0.12)} out={at(scene, 2, 1.1)} color="#64748b">legs</Tag>
      <Tag x={40} y={420} start={at(scene, 2, 0.5)} color={C.red}>slanted leg ≠ h</Tag>
    </>
  );
};

// =====================================================================================
// Formula
// =====================================================================================
export const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = view(1270, 610, 56);
  const sh = (t: number) => F(f, at(scene, 0, t), 10);
  const glow = (a: number, b: number) => pulse(f, at(scene, 0, a), at(scene, 0, b));
  const toks: Tok[] = [
    { tex: tA(), show: sh(0.16) },
    { tex: '=', show: sh(0.28) },
    { tex: HALF, show: sh(0.38) },
    { tex: '(', show: sh(0.5) },
    { tex: b1, show: sh(0.56), hl: glow(0.56, 0.72) },
    { tex: '+', show: sh(0.7) },
    { tex: b2, show: sh(0.76), hl: glow(0.76, 0.88) },
    { tex: ')', show: sh(0.86) },
    { tex: hh, show: sh(0.9), hl: glow(0.9, 1.1) },
  ];
  return (
    <>
      <Stage>
        <TFig m={m} fs={56} amber={glow(0.56, 0.72)} teal={glow(0.76, 0.88)} hOn={sh(0.9)} b1={sh(0.56)} b2={sh(0.76)} h={sh(0.9)} />
      </Stage>
      <TokRow x={50} y={300} toks={toks} size={110} />
      <Tag x={60} y={640} start={at(scene, 1, 0.2)} color="#64748b" size={42}>add the bases</Tag>
      <Tag x={430} y={640} start={at(scene, 1, 0.5)} color="#64748b" size={42}>take half</Tag>
      <Tag x={720} y={640} start={at(scene, 1, 0.74)} color="#64748b" size={42}>× height</Tag>
    </>
  );
};

// =====================================================================================
// Check
// =====================================================================================
export const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = view(130, 610, 90);
  const l0 = (t: number) => f >= at(scene, 0, t);
  const l1 = (t: number) => at(scene, 1, t);
  return (
    <>
      <Stage>
        <TFig m={m} fs={64} amber={0.9} teal={0.9} hOn={1} b1={1} b2={1} h={1} t1={l0(0.6) ? '7' : 'b1'} t2={l0(0.38) ? '3' : 'b2'} th={l0(0.86) ? '4' : 'h'} />
      </Stage>
      <Row x={900} y={220} start={l1(0.1)} size={76} tex={`${cl('#14b8a6', '3')} + ${cl('#f59f0a', '7')} = 10`} />
      <Row x={900} y={340} start={l1(0.32)} size={76} tex="10 \div 2 = 5" />
      <Row x={900} y={460} start={l1(0.54)} size={76} tex={`5 \\times ${tH('4')} = 20`} />
      <Row x={900} y={580} start={l1(0.78)} size={80} color={C.green} ok tex={`${tA()} = 20`} mx={420} />
    </>
  );
};

// =====================================================================================
// Para
// =====================================================================================
export const Para: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = view(220, 540, 60);
  const l3 = f >= at(scene, 2, 0.18);
  const l3h = f >= at(scene, 2, 0.42);
  return (
    <>
      <Stage>
        <QFig m={m} draw={F(f, 4, 14)} par={F(f, at(scene, 0, 0.45))} base={F(f, at(scene, 1, 0.1))} bo={F(f, at(scene, 1, 0.1))} hgt={F(f, at(scene, 1, 0.4), 14)} ho={F(f, at(scene, 1, 0.5))} notH={F(f, at(scene, 1, 0.7))} b={l3 ? '9' : 'b'} h={l3h ? '4' : 'h'} fs={60} />
      </Stage>
      <Tag x={120} y={395} start={at(scene, 1, 0.7)} color="#9aa0ad" size={40}>not h</Tag>
      <Row x={1020} y={250} start={at(scene, 1, 0.3)} size={80} tex={FORMB} />
      <Row x={1020} y={400} start={at(scene, 2, 0.6)} size={80} tex={`${cl('#f59f0a', '9')} \\times ${tH('4')} = 36`} />
    </>
  );
};

// =====================================================================================
// Proof 1: parallelogram -> rectangle
// =====================================================================================
export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = view(100, 560, 64);
  const k = kOf(m);
  const piece = F(f, at(scene, 1, 0.45), 6);
  const hgt = F(f, at(scene, 1, 0.12), 14);
  const sl0 = at(scene, 2, 0.28);
  const sl = F(f, sl0, 40);
  const land = sl0 + 40;
  const fl = pulse(f, land, land + 14);
  const glow = pulse(f, sl0 - 6, land + 20);
  const rect = F(f, at(scene, 3, 0.1), 16);
  const bTri = F(f, at(scene, 3, 0.05), 10);
  const tri: Pt[] = [[9 * sl, 0], [3 + 9 * sl, 0], [3 + 9 * sl, 4]];
  const mv = (x: number, y: number): Pt => m([x + 9 * sl, y]);
  return (
    <>
      <Stage>
        <Pg p={QP} m={m} fill={BLUE} fo={0.14} stroke={C.ink} w={7} o={1 - piece} />
        <Pg p={[[3, 0], [9, 0], [12, 4], [3, 4]]} m={m} fill={BLUE} fo={0.14} stroke={BLUE} w={7} o={piece} />
        <Pg p={tri} m={m} fill={PINK} fo={0.16} stroke={PINK} w={7 + 8 * fl} o={piece} />
        <Pg p={[[3, 0], [12, 0], [12, 4], [3, 4]]} m={m} stroke={GRN} w={9} o={rect} />
        <Seg a={m([0, 0])} b={m([3, 0])} color={AMB} w={14} o={1 - piece} />
        <Seg a={m([3, 0])} b={m([9, 0])} color={AMB} w={14} />
        <Seg a={m([9 * sl, 0])} b={m([3 + 9 * sl, 0])} color={AMB} w={14} o={piece} />
        <Seg a={m([3, 4])} b={m([3, 0])} color={VIO} w={8} dash={D} o={hgt} />
        <RightMark at={m([3, 0])} toward={m([3, 4])} along={m([4, 0])} o={hgt} s={k * 0.3} />
        {/* slanted sides glow with matching >> */}
        <Seg a={mv(0, 0)} b={mv(3, 4)} color={C.ink} w={14} o={glow * piece} />
        <Seg a={m([9, 0])} b={m([12, 4])} color={C.ink} w={14} o={glow * piece} />
        <Par p={[(mv(0, 0)[0] + mv(3, 4)[0]) / 2, (mv(0, 0)[1] + mv(3, 4)[1]) / 2]} a={[0, 0]} b={[3, 4]} n={2} color={PINK} o={glow * piece} />
        <Par p={m([10.5, 2])} a={[0, 0]} b={[3, 4]} n={2} color={C.ink} o={glow * piece} />
        <Lbl p={[m([4.5 + 3 * sl, 0])[0], m([4.5, 0])[1] + 52]} text="b" color={AMB} size={64} />
        <Lbl p={[m([3, 2])[0] + 32, m([3, 2])[1]]} text="h" color={VIO} size={64} o={hgt} anchor="start" />
        <Ring3 o={bTri} />
      </Stage>
      <Row x={940} y={230} start={at(scene, 3, 0.55)} size={60} ok mx={640} tex={`\\text{parallelogram} = ${bb}\\,${hh}`} />
    </>
  );
};
const Ring3: React.FC<{ o: number }> = () => null;

// =====================================================================================
// Proof 2: two trapezoids -> parallelogram
// =====================================================================================
export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = view(100, 600, 70);
  const s0 = at(scene, 0, 0.5);
  const spin = F(f, s0, 45);
  const cpIn = F(f, at(scene, 0, 0.3), 10);
  const mDot = F(f, at(scene, 0, 0.12), 8);
  const rightLeg = pulse(f, at(scene, 0, 0.0), at(scene, 0, 0.2));
  const noGap = pulse(f, at(scene, 1, 0.1), at(scene, 1, 0.95));
  const lines = pulse(f, at(scene, 2, 0.1), at(scene, 2, 0.9));
  const arrow = F(f, at(scene, 2, 0.45));
  const l4 = (t: number) => F(f, at(scene, 3, t), 10);
  const ghost = 1 - 0.75 * F(f, at(scene, 5, 0.05), 14);
  const copy = rotAll(TP, MID, 180 * spin);
  const rp = (p: Pt) => m(rot(p, MID, 180 * spin));
  const ln = (a: Pt, b: Pt): [Pt, Pt] => [rp(a), rp(b)];
  const [ca1, ca2] = ln([0, 0], [7, 0]); // copy's b1
  const [ct1, ct2] = ln([2, 4], [5, 4]); // copy's b2
  const T0 = m([0, 0]);
  const unionP = F(f, at(scene, 3, 0.55), 20);
  const l6 = at(scene, 5, 0.12);
  const rp3 = pop(f, l6, 30);
  const tPulse = pulse(f, l6 + 6, l6 + 26);
  const swap = F(f, at(scene, 3, 0.1), 8);
  const hideOld = F(f, at(scene, 3, 0.55), 8);
  return (
    <>
      <Stage>
        <g opacity={ghost}>
          <Pg p={copy} m={m} fill={PINK} fo={0.16} stroke={PINK} w={7} dash={spin < 1 ? '14 10' : undefined} o={cpIn} />
          <Seg a={ca1} b={ca2} color={AMB} w={12} o={cpIn * 0.95} />
          <Seg a={ct1} b={ct2} color={TEAL} w={12} o={cpIn * 0.95} />
        </g>
        <Pg p={TP} m={m} fill={BLUE} fo={0.14} stroke={BLUE} w={7 + 6 * tPulse} />
        <Seg a={m([0, 0])} b={m([7, 0])} color={AMB} w={12} />
        <Seg a={m([2, 4])} b={m([5, 4])} color={TEAL} w={12} />
        <Seg a={m([3.5, 4])} b={m([3.5, 0])} color={VIO} w={8} dash={D} />
        <RightMark at={m([3.5, 0])} toward={m([3.5, 4])} along={m([4.5, 0])} s={kOf(m) * 0.28} />
        <RightMark at={m([3.5, 4])} toward={m([3.5, 0])} along={m([4.5, 4])} s={kOf(m) * 0.28} />
        <Lbl p={[T0[0] + 3.5 * 70, T0[1] + 52]} text="b1" color={AMB} size={60} />
        <Lbl p={[T0[0] + 3.5 * 70, T0[1] - 4 * 70 - 50]} text="b2" color={TEAL} size={60} />
        <Lbl p={[T0[0] + 3.5 * 70 + 28, T0[1] - 2 * 70]} text="h" color={VIO} size={60} anchor="start" />
        {/* copy labels turn with it */}
        <g opacity={cpIn * ghost}>
          <Lbl p={m(rot([3.5, -0.75], MID, 180 * spin))} text="b1" color={AMB} size={60} />
          <Lbl p={m(rot([3.5, 4.75], MID, 180 * spin))} text="b2" color={TEAL} size={60} />
        </g>
        {/* L1: right leg + midpoint */}
        <Seg a={m([7, 0])} b={m([5, 4])} color={C.ink} w={16} o={rightLeg} />
        <circle cx={m(MID)[0]} cy={m(MID)[1]} r={10} fill={C.ink} opacity={mDot * (1 - 0.5 * spin)} />
        {/* L2: shared leg in both colours */}
        <Seg a={m([7, 0])} b={m([5, 4])} color={BLUE} w={18} o={noGap} />
        <Seg a={m([7, 0])} b={m([5, 4])} color={PINK} w={8} o={noGap} />
        {/* L3: straight lines + h arrow */}
        <Seg a={m([0, 0])} b={m([10, 0])} color={C.ink} w={12} o={lines * 0.85} />
        <Seg a={m([2, 4])} b={m([12, 4])} color={C.ink} w={12} o={lines * 0.85} />
        <DArrow a={[56, m([0, 0])[1] - 6]} b={[56, m([0, 4])[1] + 6]} color={VIO} o={arrow} />
        <Lbl p={[86, m([0, 2])[1]]} text="h" color={VIO} size={56} o={arrow} anchor="start" />
        {/* L4: colour the copy's bases, braces, outline */}
        <Seg a={m([7, 0])} b={m([10, 0])} color={TEAL} w={13} o={l4(0.1) * swap} />
        <Seg a={m([5, 4])} b={m([12, 4])} color={AMB} w={13} o={l4(0.1) * swap} />
        <g opacity={ghost}>
          <Brace x0={m([0, 0])[0]} x1={m([10, 0])[0]} y={m([0, 0])[1] + 100} dir={1} o={l4(0.35)} />
          <SumLbl p={[m([5, 0])[0], m([0, 0])[1] + 170]} size={58} o={l4(0.35)} />
          <Brace x0={m([2, 4])[0]} x1={m([12, 4])[0]} y={m([0, 4])[1] - 100} dir={-1} o={l4(0.35)} />
          <SumLbl p={[m([7, 4])[0], m([0, 4])[1] - 170]} size={58} o={l4(0.35)} />
        </g>
        <Poly pts={UNION.map((p) => m(p))} progress={unionP} color={GRN} width={9} />
        <g opacity={ghost}>
          <circle cx={0} cy={0} r={0} />
        </g>
      </Stage>
      <Tag x={720} y={700} start={at(scene, 0, 0.0)} out={s0 - 4} color="#64748b" size={40}>right side</Tag>
      <Tag x={590} y={440} start={at(scene, 1, 0.1)} out={at(scene, 1, 1.0)} color={C.ink} size={42}>no gap</Tag>
      <Tag x={330} y={430} start={at(scene, 3, 0.62)} out={at(scene, 4, 0.1)} color={GRN} size={48}>parallelogram!</Tag>
      <Row x={990} y={215} start={0} size={54} tex={`\\text{parallelogram} = ${bb}\\,${hh}`} />
      <Row x={990} y={330} start={at(scene, 4, 0.5)} size={54} tex={`\\text{parallelogram} = (${b1} + ${b2})\\,${hh}`} />
      {rp3 > 0 && (
        <div style={{ position: 'absolute', left: 970, top: 450, opacity: Math.min(1, rp3 * 1.5), transform: `scale(${0.6 + 0.4 * rp3})`, transformOrigin: 'left center', background: C.card, borderRadius: 36, padding: '16px 34px', boxShadow: `0 0 0 8px ${C.primary}, 0 24px 70px rgba(12,194,129,0.35)`, whiteSpace: 'nowrap' }}>
          <Tex2 tex={`\\text{trapezoid} = ${HALF}\\,(${b1} + ${b2})\\,${hh}`} />
        </div>
      )}
      <Confetti x={1400} y={540} start={l6 + 6} seed={12} />
      <Chime at={at(scene, 5, 0.96)} />
      <div style={{ display: 'none' }}>{hideOld}</div>
    </>
  );
};
import { Tex } from '../../lib/Tex';
const Tex2: React.FC<{ tex: string }> = ({ tex }) => <Tex tex={tex} size={58} />;

// =====================================================================================
// Proof 3: a diagonal
// =====================================================================================
const MiniCard: React.FC<{ x: number; o: number; children: React.ReactNode }> = ({ x, o, children }) => (
  <g opacity={o}>
    <rect x={x} y={300} width={800} height={250} rx={36} fill="#fff" stroke={C.line} strokeWidth={4} />
    {children}
  </g>
);
const Arrow: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g stroke={C.muted} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none">
    <line x1={x} y1={y} x2={x + 50} y2={y} />
    <path d={`M ${x + 34} ${y - 16} L ${x + 52} ${y} L ${x + 34} ${y + 16}`} />
  </g>
);

export const Proof3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = view(100, 600, 70);
  const diag = F(f, at(scene, 0, 0.25), 20);
  const tin = F(f, at(scene, 1, 0.05), 10);
  const tin2 = F(f, at(scene, 1, 0.22), 10);
  const hg = F(f, at(scene, 1, 0.6), 14);
  const card = F(f, at(scene, 3, 0.0), 14);
  const fig = 1 - F(f, at(scene, 3, 0.0), 10);
  const k = kOf(m);
  const g = (p: Pt): Pt => [m(p)[0], m(p)[1]];
  const dA = g([2, 4]);
  const dB = g([7, 0]);
  const e: Pt = [dA[0] + (dB[0] - dA[0]) * diag, dA[1] + (dB[1] - dA[1]) * diag];
  // mini figures
  const mk = view(0, 0, 26);
  const sh = (ps: Pt[], dx: number, dy: number): Pt[] => ps.map((p) => [p[0] + dx, p[1] + dy]);
  const T = TP;
  const flipT = rotAll(TP, [3.5, 2], 180);
  const mini = (ps: Pt[], ox: number, oy: number) => ps.map((p) => [ox + mk(p)[0], oy + mk(p)[1]] as Pt);
  return (
    <>
      <Stage>
        <g opacity={fig}>
          <Pg p={TP} m={m} fill={BLUE} fo={0.1} stroke={C.ink} w={7} />
          <Pg p={[[0, 0], [7, 0], [2, 4]]} m={m} fill={BLUE} fo={0.24} stroke={BLUE} w={7} o={tin} />
          <Pg p={[[2, 4], [5, 4], [7, 0]]} m={m} fill={PINK} fo={0.26} stroke={PINK} w={7} o={tin2} />
          <line x1={dA[0]} y1={dA[1]} x2={e[0]} y2={e[1]} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          <Seg a={m([0, 0])} b={m([7, 0])} color={AMB} w={13} o={tin} />
          <Seg a={m([2, 4])} b={m([5, 4])} color={TEAL} w={13} o={tin2} />
          <Seg a={m([2, 4])} b={m([2, 0])} color={VIO} w={8} dash={D} o={hg} />
          <RightMark at={m([2, 0])} toward={m([2, 4])} along={m([3, 0])} o={hg} s={k * 0.28} />
          <Seg a={m([5, 4])} b={m([7, 4])} color={TEAL} w={9} dash={D} o={hg} />
          <Seg a={m([7, 0])} b={m([7, 4])} color={VIO} w={8} dash={D} o={hg} />
          <RightMark at={m([7, 4])} toward={m([7, 0])} along={m([6, 4])} o={hg} s={k * 0.28} />
          <Lbl p={[m([3.5, 0])[0], m([0, 0])[1] + 52]} text="b1" color={AMB} size={60} o={tin} />
          <Lbl p={[m([3.5, 4])[0], m([0, 4])[1] - 50]} text="b2" color={TEAL} size={60} o={tin2} />
          <Lbl p={[m([2, 2])[0] + 28, m([2, 2])[1]]} text="h" color={VIO} size={60} o={hg} anchor="start" />
          <Lbl p={[m([7, 2])[0] + 28, m([7, 2])[1]]} text="h" color={VIO} size={60} o={hg} anchor="start" />
        </g>
        {/* L4 card: two trapezoids -> parallelogram, parallelogram -> rectangle */}
        <MiniCard x={100} o={card}>
          <Pg p={mini(T, 115, 470)} m={(p) => p} fill={BLUE} fo={0.14} stroke={BLUE} w={5} />
          <Pg p={mini(sh(flipT, 7.4, 0), 115, 470)} m={(p) => p} fill={PINK} fo={0.16} stroke={PINK} w={5} />
          <Arrow x={505} y={420} />
          <Pg p={mini(UNION, 560, 470)} m={(p) => p} fill={BLUE} fo={0.1} stroke={GRN} w={6} />
          <Pg p={mini([[7, 0], [10, 0], [12, 4], [5, 4]], 560, 470)} m={(p) => p} fill={PINK} fo={0.16} stroke={PINK} w={4} />
        </MiniCard>
        <MiniCard x={1020} o={card}>
          <Pg p={mini(QP, 1150, 470)} m={(p) => p} fill={BLUE} fo={0.14} stroke={BLUE} w={5} />
          <Arrow x={1490} y={420} />
          <Pg p={mini([[3, 0], [12, 0], [12, 4], [3, 4]], 1560 - 3 * 26, 470)} m={(p) => p} fill={BLUE} fo={0.14} stroke={GRN} w={6} />
        </MiniCard>
      </Stage>
      <Row x={990} y={230} start={at(scene, 2, 0.08)} size={54} tex={`${HALF}\\,${b1}\\,${hh} + ${HALF}\\,${b2}\\,${hh}`} out={at(scene, 3, 0)} />
      <Row x={990} y={390} start={at(scene, 2, 0.62)} size={54} ok mx={640} tex={`= ${HALF}\\,(${b1} + ${b2})\\,${hh}`} out={at(scene, 3, 0)} />
      <Say x={960} y={600} start={at(scene, 3, 0.45)} size={56} color={C.ink} w={1720} align="center">half a parallelogram · a rectangle in disguise</Say>
    </>
  );
};
void [lerp, Par, CEq];
