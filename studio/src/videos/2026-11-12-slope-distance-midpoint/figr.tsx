import type { Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { Lbl, kOf, view, type Map, AMB, BLU, VIO } from './parts';
import { Ln, RAngle } from './fig';

// Figure R: the quarter turn. Maths coords, y up. Pivot S = (3, 1); run S -> R = (6, 1) (violet), rise R -> T = (6, 3) (amber).
export const S0: Pt = [3, 1];
export const R0: Pt = [6, 1];
export const T0: Pt = [6, 3];
export const L1A: Pt = [1.5, 0];
export const L1B: Pt = [8, 13 / 3];
export const L2A: Pt = [11 / 3, 0];
export const L2B: Pt = [0, 5.5];
export const TURN_ANG0 = (Math.atan2(2, 3) * 180) / Math.PI; // direction of l1, degrees

/** Figure R view: 80 px per unit, grid x 0..8, y 0..6. */
export const RV = view(130, 790, 80);

export const rotP = (p: Pt, th: number): Pt => {
  const dx = p[0] - S0[0];
  const dy = p[1] - S0[1];
  const c = Math.cos(th);
  const s = Math.sin(th);
  return [S0[0] + c * dx - s * dy, S0[1] + s * dx + c * dy];
};

export type RLab = [string, number];
export type RProps = {
  m: Map;
  l1?: number; // opacity of l1 (and the pivot dot)
  l2?: number; // draw progress of l2
  mark?: number; // right-angle mark opacity
  runP?: number; // staircase draw progress, run then rise
  riseP?: number;
  tint?: number; // triangle tint opacity
  turn?: number; // 0..1
  ghost?: number; // opacity of the ghost staircase once turning (default 0.3)
  glowRun?: number;
  glowRise?: number;
  arc?: number; // opacity of the curved arrow
  pivot?: number; // 0..1 pulse ring at S
  labs?: { gRun?: RLab; gRise?: RLab; nRise?: RLab; nRun?: RLab };
  fs?: number; // label font size
  w?: number; // line width
};

export const FigR: React.FC<RProps> = ({ m, l1 = 1, l2 = 0, mark = 0, runP = 0, riseP = 0, tint = 0, turn = 0, ghost = 0.3, glowRun = 0, glowRise = 0, arc = 0, pivot = 0, labs = {}, fs = 46, w = 9 }) => {
  const k = kOf(m);
  const th = (Math.PI / 2) * turn;
  const Rt = rotP(R0, th);
  const Tt = rotP(T0, th);
  const px = (p: Pt) => m(p);
  const poly = (a: Pt, b: Pt, c: Pt) => [a, b, c].map((p) => px(p).join(',')).join(' ');
  const S = px(S0);
  // curved arrow: arc of radius 1.5 units around S from l1's direction, turning with the staircase
  const r = 1.5 * k;
  const a0 = TURN_ANG0;
  const a1 = a0 + 90 * turn;
  const P = (a: number): Pt => [S[0] + r * Math.cos((a * Math.PI) / 180), S[1] - r * Math.sin((a * Math.PI) / 180)];
  const arcEnd = P(a1);
  const tang: Pt = [-Math.sin((a1 * Math.PI) / 180), -Math.cos((a1 * Math.PI) / 180)];
  const hd = (sg: number): Pt => {
    const ca = Math.cos(0.55 * sg);
    const sa = Math.sin(0.55 * sg);
    const bx = -tang[0];
    const by = -tang[1];
    return [arcEnd[0] + 28 * (bx * ca - by * sa), arcEnd[1] + 28 * (bx * sa + by * ca)];
  };
  const turning = turn > 0.001;
  const lab = (l: RLab | undefined, p: Pt, color: string, anchor: 'middle' | 'start' = 'middle') => (l && l[1] > 0 ? <Lbl p={p} text={l[0]} color={color} size={fs} o={l[1]} anchor={anchor} /> : null);
  const stair = (a: Pt, b: Pt, c: Pt, o: number, rp: number, ip: number, gl1 = 0, gl2 = 0) => (
    <g opacity={o}>
      {tint > 0 && rp >= 1 && ip >= 1 && <polygon points={poly(a, b, c)} fill={BLU} opacity={0.13 * tint} />}
      {gl1 > 0 && <Ln m={m} a={a} b={b} color={VIO} w={w + 20} o={0.35 * gl1} />}
      {gl2 > 0 && <Ln m={m} a={b} b={c} color={AMB} w={w + 20} o={0.35 * gl2} />}
      <Ln m={m} a={a} b={b} p={rp} color={VIO} w={w} arrow />
      <Ln m={m} a={b} b={c} p={ip} color={AMB} w={w} arrow />
    </g>
  );
  return (
    <>
      {l1 > 0 && <Ln m={m} a={L1A} b={L1B} color={BLU} w={w} o={l1} />}
      {l2 > 0 && <Ln m={m} a={L2A} b={L2B} p={l2} color={BLU} w={w} dash="20 13" />}
      {turning && stair(S0, R0, T0, ghost, 1, 1)}
      {stair(S0, turning ? Rt : R0, turning ? Tt : T0, 1, turning ? 1 : runP, turning ? 1 : riseP, glowRun, glowRise)}
      {mark > 0 && <RAngle m={m} c={S0} a={[6, 3]} b={[1, 4]} o={mark} s={0.32 * k} />}
      {arc > 0 && turn > 0.01 && (
        <g opacity={arc} stroke={C.ink} strokeWidth={7} strokeLinecap="round" fill="none">
          <path d={`M ${P(a0).join(' ')} A ${r} ${r} 0 0 0 ${arcEnd.join(' ')}`} />
          <path d={`M ${hd(1).join(' ')} L ${arcEnd.join(' ')} L ${hd(-1).join(' ')}`} />
        </g>
      )}
      {l1 > 0 && (
        <>
          {pivot > 0 && <circle cx={S[0]} cy={S[1]} r={12 + 26 * pivot} fill={C.ink} opacity={0.22 * (1 - 0.5 * pivot)} />}
          <circle cx={S[0]} cy={S[1]} r={10} fill={C.ink} opacity={l1} />
        </>
      )}
      {lab(labs.gRun, [m([4.7, 1])[0], m([4.7, 1])[1] + 0.62 * k], VIO)}
      {lab(labs.gRise, [m([6, 2])[0] + 0.2 * k, m([6, 2])[1]], AMB, 'start')}
      {lab(labs.nRise, [m([3.42, 3.6])[0], m([3.42, 3.6])[1]], VIO, 'start')}
      {lab(labs.nRun, [m([2.8, 4.58])[0], m([2.8, 4.58])[1]], AMB)}
    </>
  );
};
