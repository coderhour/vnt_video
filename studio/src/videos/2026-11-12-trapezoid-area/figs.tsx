import type { Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { AMB, BLUE, D, GRN, Lbl, PINK, Par, Pg, RightMark, Seg, TEAL, VIO, away, kOf, rotAll, type Map } from './parts';

const add = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];

export const TP: Pt[] = [[0, 0], [7, 0], [5, 4], [2, 4]];
export const QP: Pt[] = [[0, 0], [9, 0], [12, 4], [3, 4]];
export const E1P: Pt[] = [[0, 0], [11, 0], [5, 8], [0, 8]];

// =====================================================================================
// Figure 1: the trapezoid T. topL / topR morph the top base (tips scene).
// =====================================================================================
export const TFig: React.FC<{
  m: Map;
  topL?: number;
  topR?: number;
  blue?: number; // outline + tint opacity
  fo?: number;
  amber?: number; // bottom base glow
  teal?: number; // top base glow
  legs?: number; // both legs flash ink
  par?: number; // parallel chevrons
  hOn?: number; // dashed height + marks at both ends
  hx?: number;
  hy?: number;
  b1?: number; // label opacities
  b2?: number;
  h?: number;
  t1?: string; // label texts (default b1, b2, h)
  t2?: string;
  th?: string;
  fs?: number;
  children?: React.ReactNode;
}> = ({ m, topL = 2, topR = 5, blue = 1, fo = 0.14, amber = 0, teal = 0, legs = 0, par = 0, hOn = 0, hx = 3.5, hy = 2, b1 = 0, b2 = 0, h = 0, t1 = 'b1', t2 = 'b2', th = 'h', fs = 60, children }) => {
  const P: Pt[] = [[0, 0], [7, 0], [topR, 4], [topL, 4]];
  const k = kOf(m);
  return (
    <>
      <Pg p={P} m={m} fill={BLUE} fo={fo} stroke={C.ink} w={7} o={blue} />
      <Seg a={m([0, 0])} b={m([7, 0])} color={AMB} w={14} o={amber} />
      <Seg a={m([topL, 4])} b={m([topR, 4])} color={TEAL} w={14} o={teal} />
      <Seg a={m([0, 0])} b={m([topL, 4])} color={C.ink} w={15} o={legs} />
      <Seg a={m([7, 0])} b={m([topR, 4])} color={C.ink} w={15} o={legs} />
      <Par p={m([5.8, 0])} a={[0, 0]} b={[1, 0]} o={par} />
      <Par p={m([(topL + topR) / 2 + 0.7, 4])} a={[0, 0]} b={[1, 0]} o={par * (topR - topL > 1.6 ? 1 : 0)} />
      <Seg a={m([hx, 4])} b={m([hx, 0])} color={VIO} w={8} dash={D} o={hOn} />
      <RightMark at={m([hx, 0])} toward={m([hx, 4])} along={m([hx + 1, 0])} o={hOn} s={k * 0.28} />
      <RightMark at={m([hx, 4])} toward={m([hx, 0])} along={m([hx + 1, 4])} o={hOn} s={k * 0.28} />
      <Lbl p={add(m([3.5, 0]), 0, 52)} text={t1} color={AMB} size={fs} o={b1} />
      <Lbl p={add(m([(topL + topR) / 2, 4]), 0, -50)} text={t2} color={TEAL} size={fs} o={b2} />
      <Lbl p={add(m([hx, hy]), 30, 0)} text={th} color={VIO} size={fs} o={h} anchor="start" />
      {children}
    </>
  );
};

// =====================================================================================
// Figure 2: the parallelogram Q (para, traps L4, summary).
// =====================================================================================
export const QFig: React.FC<{
  m: Map;
  draw?: number;
  par?: number;
  base?: number; // amber glow on the bottom
  hgt?: number; // dashed violet height (3,4)->(3,0)
  notH?: number; // slanted left side greys
  red5?: number; // slanted side red
  b?: string;
  h?: string;
  bo?: number;
  ho?: number;
  five?: number;
  fs?: number;
  children?: React.ReactNode;
}> = ({ m, draw = 1, par = 0, base = 0, hgt = 0, notH = 0, red5 = 0, b = 'b', h = 'h', bo = 0, ho = 0, five = 0, fs = 56, children }) => {
  const k = kOf(m);
  return (
    <>
      <Pg p={QP} m={m} fill={BLUE} fo={0.12} stroke={C.ink} w={7} o={draw} />
      <Seg a={m([0, 0])} b={m([9, 0])} color={AMB} w={14} o={base} />
      <Seg a={m([0, 0])} b={m([3, 4])} color="#9aa0ad" w={14} o={notH} />
      <Seg a={m([0, 0])} b={m([3, 4])} color={C.red} w={14} o={red5} />
      <Seg a={m([9, 0])} b={m([12, 4])} color={C.red} w={14} o={red5} />
      <Par p={m([6, 0])} a={[0, 0]} b={[1, 0]} o={par} />
      <Par p={m([7.5, 4])} a={[0, 0]} b={[1, 0]} o={par} />
      <Par p={m([1.5, 2])} a={[0, 0]} b={[3, 4]} n={2} o={par} />
      <Par p={m([10.5, 2])} a={[0, 0]} b={[3, 4]} n={2} o={par} />
      <Seg a={m([3, 4])} b={m([3, 0])} color={VIO} w={8} dash={D} o={hgt} />
      <RightMark at={m([3, 0])} toward={m([3, 4])} along={m([4, 0])} o={hgt} s={k * 0.3} />
      <Lbl p={add(m([4.5, 0]), 0, 52)} text={b} color={AMB} size={fs} o={bo} />
      <Lbl p={add(m([3, 2]), 30, 0)} text={h} color={VIO} size={fs} o={ho} anchor="start" />
      <Lbl p={add(m([1.5, 2]), -34, -6)} text="5" color={C.red} size={fs} o={five} anchor="end" />
      {children}
    </>
  );
};

// =====================================================================================
// Figure 3: Example 1, the right trapezoid. (0,0) (11,0) (5,8) (0,8).
// =====================================================================================
export const E1Fig: React.FC<{
  m: Map;
  draw?: number;
  nums?: number; // 5, 11, 8
  n5?: number;
  n11?: number;
  n8?: number;
  ten?: number; // label 10
  q?: number;
  g11?: number;
  g5?: number;
  g8?: number;
  grey10?: number;
  red10?: number;
  copy?: number;
  rect?: number;
  letters?: boolean; // b1, b2, h instead of numbers
  fs?: number;
  children?: React.ReactNode;
}> = ({ m, draw = 1, nums = 1, n5 = nums, n11 = nums, n8 = nums, ten = 0, q = 0, g11 = 0, g5 = 0, g8 = 0, grey10 = 0, red10 = 0, copy = 0, rect = 0, letters = false, fs = 54, children }) => {
  const k = kOf(m);
  const cp = E1P.map((p): Pt => [16 - p[0], 8 - p[1]]);
  const tenAt = away(m([11, 0]), m([5, 8]), m([2, 4]), 44);
  return (
    <>
      <Pg p={cp} m={m} fill={PINK} fo={0.14} stroke={PINK} w={6} dash="14 10" o={copy} />
      <Pg p={[[0, 0], [16, 0], [16, 8], [0, 8]]} m={m} stroke={GRN} w={8} o={rect} />
      <Pg p={E1P} m={m} fill={BLUE} fo={0.14} stroke={C.ink} w={7} o={draw} />
      <Seg a={m([11, 0])} b={m([5, 8])} color="#9aa0ad" w={14} o={grey10} />
      <Seg a={m([11, 0])} b={m([5, 8])} color={C.red} w={14} o={red10} />
      <Seg a={m([0, 0])} b={m([11, 0])} color={AMB} w={14} o={g11} />
      <Seg a={m([0, 8])} b={m([5, 8])} color={TEAL} w={14} o={g5} />
      <Seg a={m([0, 0])} b={m([0, 8])} color={VIO} w={8 + 8 * g8} dash={g8 > 0 ? undefined : D} o={g8} />
      <RightMark at={m([0, 0])} toward={m([0, 8])} along={m([1, 0])} o={draw * n8} s={k * 0.3 + 8 * g8} />
      <RightMark at={m([0, 8])} toward={m([0, 0])} along={m([1, 8])} o={draw * n8} s={k * 0.3 + 8 * g8} />
      <Lbl p={add(m([2.5, 8]), 0, -42)} text={letters ? 'b2' : '5'} color={g5 > 0.4 ? TEAL : C.ink} size={fs} o={n5} />
      <Lbl p={add(m([5.5, 0]), 0, 48)} text={letters ? 'b1' : '11'} color={g11 > 0.4 ? AMB : C.ink} size={fs} o={n11} />
      <Lbl p={add(m([0, 4]), -42, 0)} text={letters ? 'h' : '8'} color={g8 > 0.4 ? VIO : C.ink} size={fs} o={n8} />
      <Lbl p={tenAt} text="10" color={red10 > 0.4 ? C.red : grey10 > 0.4 ? C.muted : C.ink} size={fs} o={ten} />
      <Lbl p={m([3, 4])} text="?" color={C.muted} size={fs + 20} o={q} />
      {children}
    </>
  );
};

export { rotAll };
