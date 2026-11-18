import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { ZH_FONT } from '../../lib/fonts';
const PAUSE = <span style={{ fontFamily: ZH_FONT }}>暂停，试一试<span style={{ color: '#0cc281' }}>！</span></span>;
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { E1Fig } from './figs';
import {
  AMB, AnsChip, Arc, Brace, BLUE, Chime, Chips, D, F, Lbl, PINK, Pg, RightMark, Row, SLATE, Seg, TEAL, TICK, Tag, Ticks, TokRow, VIO, WrongRow, away, cl, kOf, pulse, tA, tH, view,
  type ChipState, type Tok,
} from './parts';

const HALF = '\\dfrac12';
const b1 = cl('#f59f0a', 'b_1');
const b2 = cl('#14b8a6', 'b_2');
const hh = tH();
const am = (s: string) => cl('#f59f0a', s);
const te = (s: string) => cl('#14b8a6', s);
const vi = (s: string) => cl('#7b61ff', s);
const gr = (s: string) => cl('#21c45d', s);
const FORMH = `${tA()} = ${HALF}\\,(${b1} + ${b2})\\,${hh}`;
const add = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];
const FS = 54;

// =====================================================================================
// Example 1
// =====================================================================================
const M1 = view(120, 690, 56);
export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      <E1Fig m={M1} draw={F(f, 4, 20)} n5={F(f, at(scene, 0, 0.4))} n11={F(f, at(scene, 0, 0.52))} n8={F(f, at(scene, 0, 0.64))} ten={F(f, at(scene, 0, 0.82))} q={F(f, at(scene, 0, 0.94))} />
    </Stage>
  );
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g11 = F(f, at(scene, 1, 0.1));
  const g5 = F(f, at(scene, 1, 0.28));
  const g8 = F(f, at(scene, 1, 0.55));
  const g8p = 1 + 0 * pulse(f, 0, 1);
  const grey = F(f, at(scene, 2, 0.15));
  const l4 = (t: number) => at(scene, 3, t);
  const l5 = (t: number) => at(scene, 4, t);
  const sh = (t: number) => F(f, l5(t), 10);
  const toks: Tok[] = [
    { tex: '8', show: sh(0.08) },
    { tex: '\\times', show: sh(0.14) },
    { tex: '8', show: sh(0.2) },
    { tex: '=', show: sh(0.34) },
    { tex: '64', show: sh(0.4) },
  ];
  return (
    <>
      <Stage>
        <E1Fig m={M1} g11={g11} g5={g5} g8={g8 * g8p} grey10={grey} ten={1} />
      </Stage>
      <Tag x={690} y={520} start={at(scene, 2, 0.2)} color="#9aa0ad" size={36}>不是高</Tag>
      <Row x={1020} y={170} start={at(scene, 0, 0.4)} out={at(scene, 1, 0.66)} size={FS + 4} tex={FORMH} />
      <Row x={1020} y={170} start={at(scene, 1, 0.7)} size={FS + 4} tex={`${HALF}\\,(${te('5')} + ${am('11')}) \\times ${vi('8')}`} />
      <Row x={1020} y={330} start={l4(0.1)} size={FS + 4} tex="5 + 11 = 16" />
      <Row x={1020} y={420} start={l4(0.55)} size={FS + 4} tex="16 \div 2 = 8" />
      <TokRow x={1020} y={510} toks={toks} size={FS + 14} />
      <AnsChip x={1020} y={640} tex={`${tA('A').replace('#0cc281', '#ffffff')} = 64`} start={l5(0.8)} size={72} />
      <Chime at={l5(0.97)} />
    </>
  );
};

// =====================================================================================
// Example 2: isosceles trapezoid A(0,0) B(20,0) C(14,8) D(6,8)
// =====================================================================================
const M2 = view(80, 560, 44);
const A2: Pt = [0, 0];
const B2: Pt = [20, 0];
const C2: Pt = [14, 8];
const D2: Pt = [6, 8];
const TR2: Pt[] = [A2, B2, C2, D2];

type E2S = {
  draw?: number; ticks?: number; q?: number; legs?: number; l10?: number; l10g?: number; hgt?: number; mid?: number; ends?: number; n6?: number; tri?: number; hl?: number; h8?: number; hq?: number; redLeg?: number; redEnd?: number; top?: number; bot?: number;
};
const E2Fig: React.FC<{ s?: E2S }> = ({ s = {} }) => {
  const { draw = 1, ticks = 0, q = 0, legs = 0, l10 = 0, l10g = 0, hgt = 0, mid = 0, ends = 0, n6 = 0, tri = 0, hl = 0, h8 = 0, redLeg = 0, redEnd = 0, top = 1, bot = 1 } = s;
  const m = M2;
  const k = kOf(m);
  const leftAt = away(m(A2), m(D2), m([10, 4]), 44);
  const rightAt = away(m(B2), m(C2), m([10, 4]), 44);
  return (
    <>
      <Pg p={[A2, [6, 0], D2]} m={m} fill={BLUE} fo={0.3} stroke={BLUE} w={5} o={tri} />
      <Pg p={TR2} m={m} fill={BLUE} fo={0.1} stroke={C.ink} w={7} o={draw} />
      <Pg p={[[6, 0], [14, 0], [14, 8], [6, 8]]} m={m} stroke={C.muted} w={4} dash="10 8" o={mid * 0.9} />
      <Seg a={m([6, 0])} b={m([14, 0])} color={TEAL} w={13} o={mid * hl} />
      <Seg a={m(A2)} b={m([6, 0])} color={AMB} w={13} o={ends} />
      <Seg a={m([14, 0])} b={m(B2)} color={AMB} w={13} o={ends} />
      <Seg a={m(A2)} b={m(D2)} color={C.ink} w={15} o={legs} />
      <Seg a={m(B2)} b={m(C2)} color={C.ink} w={15} o={legs} />
      <Seg a={m(A2)} b={m(D2)} color={C.red} w={15} o={redLeg} />
      <Seg a={m(A2)} b={m([6, 0])} color={C.red} w={15} o={redEnd} />
      <Seg a={m(D2)} b={m([6, 0])} color={VIO} w={8} dash={D} o={hgt} />
      <Seg a={m(C2)} b={m([14, 0])} color={VIO} w={8} dash={D} o={hgt} />
      <RightMark at={m([6, 0])} toward={m(D2)} along={m(A2)} o={hgt} s={k * 0.3} />
      <RightMark at={m([14, 0])} toward={m(C2)} along={m(B2)} o={hgt} s={k * 0.3} />
      <Ticks p={m(A2)} q={m(D2)} n={1} color={C.ink} o={ticks} />
      <Ticks p={m(B2)} q={m(C2)} n={1} color={C.ink} o={ticks} />
      <Lbl p={add(m([10, 8]), 0, -42)} text="8" size={FS} o={top} />
      <Lbl p={add(m([10, 0]), 0, 50)} text="20" size={FS} o={bot} />
      <Lbl p={m([10, 4])} text="?" color={C.muted} size={FS + 24} o={q} />
      <Lbl p={leftAt} text="10" size={FS} o={l10} color={l10g > 0.5 ? C.green : C.ink} />
      <Lbl p={rightAt} text="10" size={FS} o={l10} />
      <Lbl p={add(m([10, 0]), 0, -34)} text="8" color={TEAL} size={FS} o={mid * (s.hl ?? 0) * 0 + (s.mid ?? 0) * (s.hl ?? 0)} />
      <Lbl p={add(m([3, 0]), 0, 50)} text="6" color={AMB} size={FS} o={n6} />
      <Lbl p={add(m([17, 0]), 0, 50)} text="6" color={AMB} size={FS} o={n6} />
      <Lbl p={add(m([6, 4]), 30, 0)} text={h8 > 0.5 ? '8' : 'h'} color={VIO} size={FS} o={tri} anchor="start" />
    </>
  );
};

const CH2 = ['56', '84', '112', '140', '224'];
const chips2 = (start: number): ChipState[] => CH2.map((label, i) => ({ label, start: start + i * 6 }));

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <E2Fig s={{ draw: F(f, 4, 20), top: F(f, at(scene, 0, 0.5)), bot: F(f, at(scene, 0, 0.8)), ticks: F(f, at(scene, 1, 0.1)), q: F(f, at(scene, 1, 0.8)) }} />
      </Stage>
      <Tag x={960} y={300} start={at(scene, 1, 0.1)} color={C.violet} size={38}>等腰：两腰相等</Tag>
      <Tag x={960} y={390} start={at(scene, 1, 0.55)} color={C.violet} size={38}>周长 48</Tag>
      <Chips x={80} y={700} items={chips2(at(scene, 2, 0.35))} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <E2Fig s={{ ticks: 1, q: 1 }} />
    </Stage>
    <Tag x={960} y={300} start={0} color={C.violet} size={38}>等腰：两腰相等</Tag>
    <Tag x={960} y={390} start={0} color={C.violet} size={38}>周长 48</Tag>
    <Chips x={80} y={700} items={chips2(0)} />
    <Countdown scene={scene} seconds={5} x={1650} y={520} tick={TICK} label={PAUSE} />
  </>
);

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const s: E2S = {
    ticks: 1,
    legs: pulse(f, L(1, 0.3), L(1, 1.0)),
    l10: F(f, L(2, 0.45)),
    l10g: F(f, L(5, 0.1)),
    hgt: F(f, L(3, 0.1), 14),
    mid: F(f, L(3, 0.3)),
    hl: F(f, L(3, 0.85)),
    ends: pulse(f, L(4, 0.1), L(4, 0.9)),
    n6: F(f, L(4, 0.65)),
    tri: F(f, L(5, 0.1)),
    h8: F(f, L(7, 0.85)),
    redLeg: pulse(f, L(11, 0.15), L(11, 0.5)),
    redEnd: pulse(f, L(11, 0.6), L(11, 0.95)),
  };
  const out6 = L(5, 0);
  const out8 = L(8, 0);
  const out10 = L(10, 0);
  const l9 = (t: number) => L(9, t);
  const toks: Tok[] = [
    { tex: '14', show: F(f, l9(0.08), 10) },
    { tex: '\\times', show: F(f, l9(0.14), 10) },
    { tex: '8', show: F(f, l9(0.2), 10) },
    { tex: '=', show: F(f, l9(0.3), 10) },
    { tex: '112', show: F(f, l9(0.36), 10) },
  ];
  const tokOp = 1 - ease(f, out10, 10);
  return (
    <>
      <Stage>
        <E2Fig s={s} />
      </Stage>
      <Tag x={380} y={430} start={L(1, 0.3)} out={L(2, 0.0)} color="#64748b" size={40}>两条腰</Tag>
      <Row x={1000} y={150} start={L(0, 0.55)} out={out8} size={FS} tex={`${tA()} = ${HALF}\\,(${te('8')} + ${am('20')})\\,${hh}\\,?`} />
      <Row x={1000} y={290} start={L(1, 0.35)} out={out6} size={FS} tex="48 - 8 - 20 = 20" />
      <Row x={1000} y={380} start={L(2, 0.45)} out={out6} size={FS} tex="20 \div 2 = 10" />
      <Row x={1000} y={470} start={L(4, 0.2)} out={out6} size={FS} tex="20 - 8 = 12" />
      <Row x={1000} y={560} start={L(4, 0.6)} out={out6} size={FS} tex="12 \div 2 = 6" />
      <Row x={1000} y={290} start={L(6, 0.3)} out={out8} size={FS} tex={`6^2 + ${vi('h')}^2 = ${gr('10')}^2`} />
      <Row x={1000} y={380} start={L(6, 0.75)} out={out8} size={FS} tex={`36 + ${vi('h')}^2 = 100`} />
      <Row x={1000} y={470} start={L(7, 0.3)} out={out8} size={FS} tex={`${vi('h')}^2 = 100 - 36 = 64`} />
      <Row x={1000} y={560} start={L(7, 0.75)} out={out8} size={FS} tex={`${vi('h')} = 8`} />
      <Row x={1000} y={320} start={L(8, 0.3)} out={out10} size={FS} tex={`${am('20')} + ${te('8')} = 28`.replace(am('20') + ' + ' + te('8'), '8 + 20')} />
      <Row x={1000} y={410} start={L(8, 0.75)} out={out10} size={FS} tex="28 \div 2 = 14" />
      <div style={{ opacity: tokOp }}>
        <TokRow x={1000} y={500} toks={toks} size={FS + 6} />
      </div>
      <AnsChip x={1000} y={160} tex="112" start={l9(0.8)} size={84} />
      <Chime at={l9(0.97)} />
      <Confetti x={1200} y={220} start={l9(0.82)} seed={21} />
      <WrongRow x={1000} y={300} value="224" tex="28 \times 8" tag="没除以2" start={L(10, 0.15)} />
      <WrongRow x={1000} y={410} value="56" tex="112 \div 2" tag="除了两次2" start={L(10, 0.6)} />
      <WrongRow x={1000} y={520} value="140" tex="14 \times 10" tag="不垂直" start={L(11, 0.15)} />
      <WrongRow x={1000} y={630} value="84" tex="14 \times 6" tag="不是高" start={L(11, 0.6)} />
      <Tag x={80} y={700} start={L(11, 0.75)} color={C.violet} size={40}>不知道高？画出来 → 直角三角形</Tag>
    </>
  );
};

// =====================================================================================
// Example 3: A(0,0) B(14,0) C(10,10) D(4,10), diagonals cross at P(7,7)
// =====================================================================================
const M3 = view(110, 650, 48);
const A3: Pt = [0, 0];
const B3: Pt = [14, 0];
const C3: Pt = [10, 10];
const D3: Pt = [4, 10];
const P3: Pt = [7, 7];
const MM: Pt = [7, 0];
const NN: Pt = [7, 10];

type E3S = {
  draw?: number; ticks?: number; diag?: number; q?: number; pLbl?: number; mirror?: number; leftHalf?: number; rightHalf?: number; dticks?: number; apb?: number; rp?: number; arcs?: number; a45?: number; pm?: number; mLbl?: number; am?: number; n7am?: number; amp?: number; a90?: number; p45?: number; pmTick?: number; n7pm?: number;
  b14?: number; dpc?: number; rpc?: number; pn?: number; nLbl?: number; n3?: number; full?: number; n10?: number; h10?: number;
};
const E3Fig: React.FC<{ s?: E3S; m?: (p: Pt) => Pt; fs?: number; small?: boolean }> = ({ s = {}, m = M3, fs = 48, small = false }) => {
  const { b14 = 0, draw = 1, ticks = 1, diag = 1, q = 0, pLbl = 0, mirror = 0, leftHalf = 0, rightHalf = 0, dticks = 0, apb = 0, rp = 0, arcs = 0, a45 = 0, pm = 0, mLbl = 0, am = 0, n7am = 0, amp = 0, a90 = 0, p45 = 0, pmTick = 0, n7pm = 0, dpc = 0, rpc = 0, pn = 0, nLbl = 0, n3 = 0, full = 0, n10 = 0 } = s;
  const k = kOf(m);
  const lab = !small;
  return (
    <>
      <Pg p={[A3, MM, NN, D3]} m={m} fill={SLATE} fo={0.3} stroke="none" o={leftHalf} />
      <Pg p={[MM, B3, C3, NN]} m={m} fill={SLATE} fo={0.3} stroke="none" o={rightHalf} />
      <Pg p={[A3, B3, C3, D3]} m={m} fill={BLUE} fo={0.08} stroke={C.ink} w={small ? 5 : 7} o={draw} />
      <Pg p={[A3, B3, P3]} m={m} fill={BLUE} fo={0.3} stroke={BLUE} w={5} o={apb} />
      <Pg p={[D3, C3, P3]} m={m} fill={PINK} fo={0.3} stroke={PINK} w={5} o={dpc} />
      <Pg p={[A3, MM, P3]} m={m} stroke={SLATE} w={7} o={amp} />
      <Seg a={m(A3)} b={m(C3)} color={C.ink} w={small ? 4 : 6} o={diag} />
      <Seg a={m(B3)} b={m(D3)} color={C.ink} w={small ? 4 : 6} o={diag} />
      <Seg a={m([7, -0.5])} b={m([7, 10.5])} color={C.muted} w={4} dash="10 10" o={mirror} />
      <Seg a={m(P3)} b={m(MM)} color={VIO} w={8} dash={D} o={pm} />
      <Seg a={m(P3)} b={m(NN)} color={VIO} w={8} dash={D} o={pn} />
      <Seg a={m(MM)} b={m(NN)} color={VIO} w={13} o={full} />
      <Seg a={m(A3)} b={m(MM)} color={AMB} w={13} o={am} />
      <Ticks p={m(A3)} q={m(D3)} n={1} color={C.ink} o={ticks} />
      <Ticks p={m(B3)} q={m(C3)} n={1} color={C.ink} o={ticks} />
      <Ticks p={m(A3)} q={m(P3)} n={2} color={C.ink} o={dticks} />
      <Ticks p={m(B3)} q={m(P3)} n={2} color={C.ink} o={dticks} />
      <Ticks p={m(D3)} q={m(P3)} n={2} color={C.ink} o={rpc} />
      <Ticks p={m(C3)} q={m(P3)} n={2} color={C.ink} o={rpc} />
      <Ticks p={m(P3)} q={m(MM)} n={3} color={SLATE} o={pmTick} />
      <Ticks p={m(A3)} q={m(MM)} n={3} color={SLATE} o={pmTick} />
      <RightMark at={m(P3)} toward={m(C3)} along={m(D3)} o={diag} s={k * 0.6} color={C.ink} />
      <RightMark at={m(P3)} toward={m(A3)} along={m(B3)} o={rp} s={k * 0.5} color={BLUE} />
      <RightMark at={m(MM)} toward={m(P3)} along={m(B3)} o={pm} s={k * 0.34} />
      <RightMark at={m(P3)} toward={m(D3)} along={m(C3)} o={rpc} s={k * 0.5} color={PINK} />
      <RightMark at={m(NN)} toward={m(P3)} along={m(C3)} o={pn} s={k * 0.34} />
      <Arc c={m(A3)} r={k * 1.5} a0={0} a1={45} color={BLUE} o={arcs} w={7} />
      <Arc c={m(B3)} r={k * 1.5} a0={135} a1={180} color={BLUE} o={arcs} w={7} />
      {lab && (
        <>
          <Lbl p={add(m([10.5, 0]), 0, 48)} text="14" size={fs} o={1 - b14} />
          <Brace x0={m(A3)[0]} x1={m(B3)[0]} y={m(A3)[1] + 84} dir={1} o={b14} />
          <Lbl p={add(m([7, 0]), 0, 148)} text="14" size={fs} o={b14} />
          <Lbl p={add(m([5.4, 10]), 0, -42)} text="6" size={fs} />
          <Lbl p={add(m(A3), -34, 30)} text="A" size={fs} />
          <Lbl p={add(m(B3), 34, 30)} text="B" size={fs} />
          <Lbl p={add(m(C3), 34, -30)} text="C" size={fs} />
          <Lbl p={add(m(D3), -34, -30)} text="D" size={fs} />
          <Lbl p={m([7, 3.4])} text="?" color={C.muted} size={fs + 20} o={q} />
          <Lbl p={add(m(P3), 40, -34)} text="P" size={fs} o={pLbl} />
          <Lbl p={add(m(MM), 0, 48)} text="M" size={fs} o={mLbl} />
          <Lbl p={add(m(NN), 0, -42)} text="N" size={fs} o={nLbl} />
          <Lbl p={m([3.0, 0.95])} text="45°" color={BLUE} size={fs - 4} o={a45} />
          <Lbl p={m([11.0, 0.95])} text="45°" color={BLUE} size={fs - 4} o={a45} />
          <Lbl p={m([6.55, 1.0])} text="90°" anchor="end" color={SLATE} size={fs - 4} o={a90} />
          <Lbl p={m([6.1, 5.55])} text="45°" color={SLATE} size={fs - 4} o={p45} anchor="end" />
          <Lbl p={add(m([3.5, 0]), 0, 48)} text="7" color={AMB} size={fs} o={n7am} />
          <Lbl p={add(m([7, 3.5]), 52, 0)} text="7" color={SLATE} size={fs} o={n7pm} anchor="start" />
          <Lbl p={m([6.7, 8.95])} text="3" color={VIO} size={fs} o={n3} anchor="end" />
          <g opacity={n10}>
            <path d={`M ${m([-0.4, 0])[0] + 12} ${m([0, 0])[1]} L ${m([-0.4, 0])[0]} ${m([0, 0])[1]} L ${m([-0.4, 0])[0]} ${m([0, 10])[1]} L ${m([-0.4, 0])[0] + 12} ${m([0, 10])[1]}`} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <Lbl p={m([-0.15, 5])} text="10" color={VIO} size={fs} o={n10} anchor="start" />
        </>
      )}
    </>
  );
};

const CH3 = ['50', '60', '100', '140', '200'];
const chips3 = (start: number): ChipState[] => CH3.map((label, i) => ({ label, start: start + i * 6 }));

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <E3Fig s={{ draw: F(f, 4, 20), ticks: F(f, at(scene, 0, 0.7)), diag: F(f, at(scene, 1, 0.1), 18), q: F(f, at(scene, 1, 0.8)) }} />
      </Stage>
      <Chips x={900} y={260} items={chips3(at(scene, 2, 0.35))} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <E3Fig s={{ q: 1 }} />
    </Stage>
    <Chips x={900} y={230} items={chips3(0)} />
    <Countdown scene={scene} seconds={5} x={1400} y={620} tick={TICK} label={PAUSE} />
  </>
);

export const Ex3Solve1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const s: E3S = {
    q: 1 - F(f, L(1, 0.1)),
    pLbl: F(f, L(0, 0.6)),
    mirror: F(f, L(1, 0.2), 14),
    leftHalf: pulse(f, L(1, 0.25), L(1, 0.45)),
    rightHalf: pulse(f, L(1, 0.4), L(1, 0.6)),
    dticks: F(f, L(1, 0.5)),
    apb: F(f, L(1, 0.72)),
    rp: pulse(f, L(1, 0.8), L(1, 1.0)),
    arcs: F(f, L(2, 0.1)),
    a45: F(f, L(2, 0.55)),
    b14: F(f, L(3, 0.0), 10),
    pm: F(f, L(3, 0.2), 14),
    mLbl: F(f, L(3, 0.3)),
    am: F(f, L(3, 0.45)),
    n7am: F(f, L(3, 0.7)),
    amp: F(f, L(4, 0.05)),
    a90: F(f, L(4, 0.2)),
    p45: F(f, L(4, 0.7)),
    pmTick: F(f, L(5, 0.4)),
    n7pm: F(f, L(5, 0.6)),
  };
  return (
    <>
      <Stage>
        <E3Fig s={s} />
      </Stage>
      <Row x={900} y={190} start={L(0, 0.3)} size={FS} tex={`${tA()} = ${HALF}\\,(${am('14')} + ${te('6')})\\,${hh}\\,?`} />
      <Row x={900} y={330} start={L(3, 0.55)} size={FS} tex={`${am('14')} \\div 2 = 7`} />
      <Row x={900} y={440} start={L(5, 0.6)} size={FS} tex="PM = AM = 7" />
    </>
  );
};

export const Ex3Solve2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const s: E3S = {
    b14: 1, pLbl: 1, mirror: 1, dticks: 1, pm: 1, mLbl: 1, am: 1, n7am: 1, n7pm: 1, pmTick: 1,
    dpc: F(f, L(0, 0.05)),
    rpc: F(f, L(0, 0.3)),
    pn: F(f, L(1, 0.15), 14),
    nLbl: F(f, L(1, 0.2)),
    n3: F(f, L(1, 0.6)),
    full: pulse(f, L(2, 0.1), L(2, 0.95)) * 0.9 + F(f, L(2, 0.95)) * 0,
    n10: F(f, L(2, 0.8)),
  };
  const out3 = L(3, 0);
  const out4 = L(4, 0);
  const out6 = L(6, 0);
  const ans = L(3, 0.8);
  const ring = ease(f, ans, 26);
  const strong = pop(f, ans);
  return (
    <>
      <Stage>
        <E3Fig s={s} />
        {f >= ans && <circle cx={1150} cy={560} r={60 + 360 * ring} fill="none" stroke={C.green} strokeWidth={18 * (1 - ring)} opacity={1 - ring} />}
      </Stage>
      <Row x={900} y={190} start={0} out={out3} size={FS} tex={`${tA()} = ${HALF}\\,(${am('14')} + ${te('6')})\\,${hh}\\,?`} />
      <Row x={900} y={330} start={0} out={out3} size={FS} tex={`${am('14')} \\div 2 = 7`} />
      <Row x={900} y={430} start={L(1, 0.5)} out={out3} size={FS} tex={`${te('6')} \\div 2 = 3`} />
      <Row x={900} y={530} start={L(2, 0.55)} out={out3} size={FS} tex={`${vi('h')} = 7 + 3 = 10`} />
      <Row x={900} y={190} start={L(3, 0.22)} out={out4} size={FS + 6} tex={`${am('14')} + ${te('6')} = 20`} />
      <Row x={900} y={290} start={L(3, 0.45)} out={out4} size={FS + 6} tex="20 \div 2 = 10" />
      <Row x={900} y={390} start={L(3, 0.65)} out={out4} size={FS + 6} tex={`10 \\times ${vi('10')} = 100`.replace('10 \\times ', '10 \\times ')} />
      <div style={{ opacity: 1 - F(f, L(6, 0.05), 8) }}>
        <AnsChip x={900} y={510} tex="100" start={ans} size={110} />
      </div>
      <Confetti x={1050} y={580} start={ans + 2} seed={33} />
      <Confetti x={1450} y={500} start={ans + 8} seed={34} />
      <Chime at={L(3, 0.97)} />
      <WrongRow x={900} y={170} value="200" tex="20 \times 10" tag="没除以2" start={L(4, 0.15)} out={L(6, 0)} />
      <WrongRow x={900} y={260} value="50" tex="100 \div 2" tag="除了两次2" start={L(4, 0.6)} out={L(6, 0)} />
      <WrongRow x={900} y={350} value="140" tex="14 \times 10" tag="只用了一条底" start={L(5, 0.12)} out={L(6, 0)} />
      <WrongRow x={900} y={440} value="60" tex="6 \times 10" tag="只用了一条底" start={L(5, 0.55)} out={L(6, 0)} />
      {/* L7 card */}
      <div style={{ position: 'absolute', left: 900, top: 170, width: 880, height: 560, borderRadius: 40, background: C.card, boxShadow: '0 12px 40px rgba(30,40,80,0.12)', opacity: F(f, L(6, 0.15), 12), transform: `scale(${0.9 + 0.1 * strong * 0 + 0.1 * F(f, L(6, 0.15), 12)})` }}>
        <div style={{ position: 'absolute', left: 0, width: 880, top: 20, display: 'flex', justifyContent: 'center' }}>
          <Tex tex={`${vi('h')} = \\dfrac{${b1} + ${b2}}{2}`} size={92} />
        </div>
        <div style={{ position: 'absolute', left: 0, width: 880, top: 300, textAlign: 'center', fontSize: 44, fontWeight: 900, color: C.violet }}>等腰 + 对角线 ⟂</div>
      </div>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: F(f, L(6, 0.25), 12), pointerEvents: 'none' }}>
        <E3Fig m={view(1214, 705, 18)} small s={{ draw: 1, diag: 1 }} />
      </svg>
    </>
  );
};


