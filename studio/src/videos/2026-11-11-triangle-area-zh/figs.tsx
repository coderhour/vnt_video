import type { Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { AMB, BLUE, GRN, Lbl, PINK, Pg, RightMark, SLATE, Seg, TEAL, Ticks, VIO, away, kOf, type Map } from './parts';

export const rot = (p: Pt, c: Pt, deg: number): Pt => {
  const a = (deg * Math.PI) / 180;
  const dx = p[0] - c[0];
  const dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)];
};
export const rotAll = (ps: Pt[], c: Pt, deg: number): Pt[] => ps.map((p) => rot(p, c, deg));
const D = '16 12';
const cl01 = (x: number) => Math.max(0, Math.min(1, x));

// =====================================================================================
// Figure 1: the hook pair. A (0,0), B (6,0); parallel lines y = 0 and y = 4.
// =====================================================================================
export const FA: Pt = [0, 0];
export const FB: Pt = [6, 0];
export const FP: Pt = [3, 4];
export const FQ: Pt = [13, 4];

export const HookFig: React.FC<{
  m: Map;
  apex?: Pt;
  pink?: number; // opacity of the slanted triangle ABQ
  blue?: number;
  ab?: number; // amber glow on AB
  par?: number; // pulse on the two parallel lines
  h?: number; // dashed height
  teal?: boolean; // dashed teal extension when the foot is past B
  lines?: number;
  blueFo?: number;
  pinkFo?: number;
  flash?: number;
  children?: React.ReactNode;
}> = ({ m, apex = FP, pink = 1, blue = 1, ab = 0, par = 0, h = 0, teal = false, lines = 1, blueFo = 0.14, pinkFo = 0.14, flash = 0, children }) => {
  const foot: Pt = [apex[0], 0];
  const k = kOf(m);
  return (
    <>
      <Seg a={m([-2, 0])} b={m([15, 0])} color={C.ink} w={4 + 8 * par} o={lines * (0.55 + 0.45 * par)} />
      <Seg a={m([-2, 4])} b={m([15, 4])} color={C.ink} w={4 + 8 * par} o={lines * (0.55 + 0.45 * par)} />
      <Pg p={[FA, FB, FQ]} m={m} fill={PINK} fo={pinkFo} stroke={PINK} w={6 + 8 * flash} o={pink} />
      <Pg p={[FA, FB, apex]} m={m} fill={BLUE} fo={blueFo} stroke={BLUE} w={6 + 8 * flash} o={blue} />
      <Seg a={m(FA)} b={m(FB)} color={AMB} w={14} o={ab} />
      {teal && apex[0] > 6 && <Seg a={m(FB)} b={m(foot)} color={TEAL} w={9} dash={D} o={h * cl01((apex[0] - 6) / 0.4)} />}
      <Seg a={m(apex)} b={m(foot)} color={VIO} w={8} dash={D} o={h} />
      <RightMark at={m(foot)} toward={m(apex)} along={m([foot[0] - 1, 0])} o={h} s={k * 0.3} />
      {children}
    </>
  );
};

// =====================================================================================
// Figure 2a: proof1 (right triangle in its rectangle). R = (0,0)-(6,4).
// =====================================================================================
export const T1: Pt[] = [[0, 0], [6, 0], [0, 4]];
export const T2: Pt[] = [[6, 0], [6, 4], [0, 4]];
export const Proof1Fig: React.FC<{ m: Map; mark?: number; lab?: number; rect?: number; diag?: number; tri2?: number; spin?: number; flash?: number; fs?: number }> = ({ m, mark = 1, lab = 1, rect = 0, diag = 0, tri2 = 0, spin = 0, flash = 0, fs = 64 }) => (
  <>
    <Pg p={T2} m={m} fill={PINK} fo={0.24} stroke={PINK} w={6 + 8 * flash} o={tri2} />
    <Pg p={T1} m={m} fill={BLUE} fo={0.24} stroke={BLUE} w={6 + 8 * flash} />
    <Pg p={[[0, 0], [6, 0], [6, 4], [0, 4]]} m={m} stroke={GRN} w={8} o={rect} />
    <Seg a={m([6, 0])} b={m([0, 4])} color={C.ink} w={6 + 8 * diag * (1 - tri2)} o={diag} />
    {spin > 0 && <Pg p={rotAll(T1, [3, 2], 180 * spin)} m={m} fill={BLUE} fo={0.3} stroke={BLUE} w={6 + 8 * flash} dash={spin < 1 ? '12 8' : undefined} />}
    <Seg a={m([0, 0])} b={m([6, 0])} color={AMB} w={12} o={mark} />
    <Seg a={m([0, 0])} b={m([0, 4])} color={VIO} w={12} o={mark} />
    <RightMark at={m([0, 0])} toward={m([0, 4])} along={m([6, 0])} o={mark} s={kOf(m) * 0.3} />
    <Lbl p={m([3, -0.6])} text="b" color={AMB} size={fs} o={lab} />
    <Lbl p={m([-0.55, 2])} text="h" color={VIO} size={fs} o={lab} />
  </>
);

// =====================================================================================
// Figure 2b: proof2 (any triangle, height inside). (0,0) (6,0) (2,4), foot (2,0).
// =====================================================================================
export const TL: Pt[] = [[0, 0], [2, 0], [2, 4]]; // left piece (blue)
export const TR: Pt[] = [[2, 0], [6, 0], [2, 4]]; // right piece (pink)
export const Proof2Fig: React.FC<{ m: Map; hgt?: number; lab?: number; rect?: number; split?: number; sp1?: number; sp2?: number; fs?: number; twin?: number }> = ({ m, hgt = 0, lab = 1, rect = 0, split = 0, sp1 = 0, sp2 = 0, fs = 64, twin = 0.26 }) => (
  <>
    <Pg p={[[0, 0], [6, 0], [2, 4]]} m={m} fill={BLUE} fo={0.07} stroke={C.ink} w={7} />
    <Pg p={[[0, 0], [6, 0], [6, 4], [0, 4]]} m={m} stroke={GRN} w={8} o={rect} />
    <Pg p={TL} m={m} fill={BLUE} fo={0.3} stroke={BLUE} w={6} o={split} />
    <Pg p={TR} m={m} fill={PINK} fo={0.3} stroke={PINK} w={6} o={split} />
    {sp1 > 0 && <Pg p={rotAll(TL, [1, 2], 180 * sp1)} m={m} fill={BLUE} fo={sp1 < 1 ? 0.3 : twin} stroke={BLUE} w={6} dash={sp1 < 1 ? '12 8' : undefined} />}
    {sp2 > 0 && <Pg p={rotAll(TR, [4, 2], 180 * sp2)} m={m} fill={PINK} fo={sp2 < 1 ? 0.3 : twin} stroke={PINK} w={6} dash={sp2 < 1 ? '12 8' : undefined} />}
    <Seg a={m([0, 0])} b={m([6, 0])} color={AMB} w={12} o={lab} />
    <Seg a={m([2, 4])} b={m([2, 0])} color={VIO} w={8} dash={D} o={hgt} />
    <RightMark at={m([2, 0])} toward={m([2, 4])} along={m([6, 0])} o={hgt} s={kOf(m) * 0.3} />
    <Lbl p={m([4, -0.6])} text="b" color={AMB} size={fs} o={lab} />
    <Lbl p={m([2.4, 1.6])} text="h" color={VIO} size={fs} o={hgt * lab} />
  </>
);

// =====================================================================================
// Figure 2c: proof3 (height outside). A (0,0), B (4,0), T (6,3), foot H (6,0).
// =====================================================================================
export const P3: { A: Pt; B: Pt; T: Pt; H: Pt } = { A: [0, 0], B: [4, 0], T: [6, 3], H: [6, 0] };
export const Proof3Fig: React.FC<{ m: Map; hgt?: number; gap?: number; ext?: number; big?: number; small?: number; slide?: number; smallOut?: number; fs?: number; children?: React.ReactNode }> = ({ m, hgt = 0, gap = 0, ext = 0, big = 0, small = 0, slide = 0, smallOut = 0, fs = 64, children }) => {
  const { A, B, T, H } = P3;
  const sm: Pt[] = [[4 + 3 * slide, 0], [6 + 3 * slide, 0], [6 + 3 * slide, 3]];
  return (
    <>
      <Pg p={[A, H, T]} m={m} fill={SLATE} fo={0.14} stroke={SLATE} w={6} o={big} />
      <Pg p={[A, B, T]} m={m} fill={BLUE} fo={0.2} stroke={BLUE} w={7} />
      <Pg p={sm} m={m} fill={PINK} fo={0.34} stroke={PINK} w={7} o={small * (1 - smallOut)} />
      <Seg a={m(A)} b={m(B)} color={AMB} w={12} />
      <Seg a={m(B)} b={m(H)} color={TEAL} w={10} dash={D} o={ext} />
      <Seg a={m(T)} b={m(H)} color={VIO} w={8} dash={D} o={hgt * (1 - 0.0)} />
      <RightMark at={m(H)} toward={m(T)} along={m([5, 0])} o={hgt} s={kOf(m) * 0.3} />
      <Lbl p={m([5, -0.62])} text="?" color={C.muted} size={fs} o={gap * (1 - ext)} />
      <Lbl p={m([2, -0.62])} text="b" color={AMB} size={fs} />
      <Lbl p={m([5, -0.62])} text="e" color={TEAL} size={fs} o={ext} />
      <Lbl p={m([6.45, 1.5])} text="h" color={VIO} size={fs} o={hgt} anchor="start" />
      {children}
    </>
  );
};

// =====================================================================================
// Figure 3: the 9-12-15 right triangle. R (0,0), X (12,0), Y (0,9).
// =====================================================================================
export const RX: Pt = [12, 0];
export const RY: Pt = [0, 9];
export const RtFig: React.FC<{
  m: Map;
  draw?: number;
  lab?: number;
  g12?: number;
  g9?: number;
  grey15?: number;
  red15?: number;
  rect?: number;
  mark?: number;
  fs?: number;
  children?: React.ReactNode;
}> = ({ m, draw = 1, lab = 1, g12 = 0, g9 = 0, grey15 = 0, red15 = 0, rect = 0, mark = 1, fs = 56, children }) => {
  const R: Pt = [0, 0];
  const lblPos = away(m(RY), m(RX), m(R), 44);
  return (
    <>
      <Pg p={[[0, 0], [12, 0], [12, 9], [0, 9]]} m={m} stroke={GRN} w={7} dash="16 12" o={rect} />
      <Pg p={[R, RX, RY]} m={m} fill={BLUE} fo={0.12} stroke={C.ink} w={7} o={draw} />
      <Seg a={m(R)} b={m(RX)} color={AMB} w={14} o={g12} />
      <Seg a={m(R)} b={m(RY)} color={VIO} w={14} o={g9} />
      <Seg a={m(RY)} b={m(RX)} color={C.red} w={14} o={red15} />
      <RightMark at={m(R)} toward={m(RY)} along={m(RX)} o={mark * draw} s={kOf(m) * 0.9 + 6 * (g9 + g12)} />
      <Lbl p={m([-1, 4.5])} text="9" color={g9 > 0.5 ? VIO : C.ink} size={fs} o={lab} />
      <Lbl p={m([6, -0.9])} text="12" color={g12 > 0.5 ? AMB : C.ink} size={fs} o={lab} />
      <Lbl p={lblPos} text="15" color={red15 > 0.5 ? C.red : grey15 > 0.5 ? C.muted : C.ink} size={fs} o={lab} />
      {children}
    </>
  );
};

// =====================================================================================
// Figure 4: box minus corners. A (0,0) B (12,0) C (12,8) D (0,8), E (12,4), F (6,8).
// =====================================================================================
export const BA: Pt = [0, 0];
export const BB: Pt = [12, 0];
export const BC: Pt = [12, 8];
export const BD: Pt = [0, 8];
export const BE: Pt = [12, 4];
export const BF: Pt = [6, 8];
export const Grid: React.FC<{ m: Map; o: number; w: number; h: number }> = ({ m, o, w, h }) =>
  o <= 0 ? null : (
    <>
      {Array.from({ length: w + 1 }, (_, i) => <Seg key={`v${i}`} a={m([i, 0])} b={m([i, h])} color={C.line} w={3} o={o} />)}
      {Array.from({ length: h + 1 }, (_, i) => <Seg key={`h${i}`} a={m([0, i])} b={m([w, i])} color={C.line} w={3} o={o} />)}
    </>
  );

export type Box2S = {
  mid?: number; // E, F and their ticks
  tri?: number; // AEF tint
  q?: number; // "?" inside AEF
  sides?: number; // flash the three sides of AEF
  rectG?: number; // rectangle outline glows green
  c1?: number; // corner ABE tint
  c2?: number;
  c3?: number;
  n4?: number; // 4 4 6 6 labels
  l1?: number; // legs of ABE glow
  nums?: number; // 24 / 12 / 24 inside the corners (each per corner via c-values)
  done?: number; // AEF turns green, corners lift
  abFlash?: number; // bottom side AB flashes
  n36?: number;
};
export const Box2: React.FC<{ m: Map; s?: Box2S; grid?: number; fs?: number }> = ({ m, s = {}, grid = 1, fs = 52 }) => {
  const { mid = 0, tri = 0, q = 0, sides = 0, rectG = 0, c1 = 0, c2 = 0, c3 = 0, n4 = 0, l1 = 0, done = 0, abFlash = 0, n36 = 0 } = s;
  const lift = done;
  const k = kOf(m);
  void k;
  return (
    <>
      <Grid m={m} o={grid * 0.9} w={12} h={8} />
      <Pg p={[BA, BE, BF]} m={m} fill={done > 0.5 ? C.green : '#9aa0ad'} fo={done > 0.5 ? 0.45 : 0.3} stroke={done > 0.5 ? C.green : C.ink} w={6} o={tri} />
      <Pg p={[BA, BB, BE]} m={m} fill={BLUE} fo={0.3} stroke={BLUE} w={6} o={c1 * (1 - lift)} />
      <Pg p={[BE, BC, BF]} m={m} fill={PINK} fo={0.3} stroke={PINK} w={6} o={c2 * (1 - lift)} />
      <Pg p={[BF, BD, BA]} m={m} fill={SLATE} fo={0.3} stroke={SLATE} w={6} o={c3 * (1 - lift)} />
      <Pg p={[BA, BB, BC, BD]} m={m} stroke={rectG > 0.3 ? GRN : C.ink} w={7 + 6 * rectG} />
      {sides > 0 && (
        <>
          <Seg a={m(BA)} b={m(BE)} color={C.ink} w={14} o={sides} />
          <Seg a={m(BE)} b={m(BF)} color={C.ink} w={14} o={sides} />
          <Seg a={m(BF)} b={m(BA)} color={C.ink} w={14} o={sides} />
        </>
      )}
      <Seg a={m(BA)} b={m(BB)} color={AMB} w={14} o={l1} />
      <Seg a={m(BB)} b={m(BE)} color={VIO} w={14} o={l1} />
      <Seg a={m(BA)} b={m(BB)} color={C.red} w={16} o={abFlash} />
      <Ticks p={m(BB)} q={m(BE)} n={1} color={C.ink} o={mid} />
      <Ticks p={m(BE)} q={m(BC)} n={1} color={C.ink} o={mid} />
      <Ticks p={m(BC)} q={m(BF)} n={2} color={C.ink} o={mid} />
      <Ticks p={m(BF)} q={m(BD)} n={2} color={C.ink} o={mid} />
      <Lbl p={m([-0.8, -0.7])} text="A" size={fs} />
      <Lbl p={m([12.8, -0.7])} text="B" size={fs} />
      <Lbl p={m([12.8, 8.7])} text="C" size={fs} />
      <Lbl p={m([-0.8, 8.7])} text="D" size={fs} />
      <Lbl p={m([13.0, 3.3])} text="E" size={fs} o={mid} />
      <Lbl p={m([6, 9.0])} text="F" size={fs} o={mid} />
      <Lbl p={m([6, -1.1])} text="12" size={56} />
      <Lbl p={m([-1.35, 4])} text="8" size={56} />
      <Lbl p={m([6, 3.9])} text="?" size={72} color={C.muted} o={q * (1 - done)} />
      <Lbl p={m([12.9, 2])} text="4" color={C.ink} size={52} o={n4} anchor="start" />
      <Lbl p={m([12.9, 6])} text="4" color={C.ink} size={52} o={n4} anchor="start" />
      <Lbl p={m([9, 9.0])} text="6" color={C.ink} size={52} o={n4} />
      <Lbl p={m([3, 9.0])} text="6" color={C.ink} size={52} o={n4} />
      <Lbl p={m([8, 1.3])} text="24" color={BLUE} size={56} o={c1 * (1 - lift) * (s.nums ?? 0)} />
      <Lbl p={m([10.3, 6.6])} text="12" color={PINK} size={56} o={c2 * (1 - lift) * (s.nums ?? 0)} />
      <Lbl p={m([2, 5.2])} text="24" color={SLATE} size={56} o={c3 * (1 - lift) * (s.nums ?? 0)} />
      <Lbl p={m([6, 4])} text="36" color={C.green} size={64} o={n36} />
    </>
  );
};

// =====================================================================================
// Figure 5: the point inside. Same rectangle, P = (7,3).
// =====================================================================================
export const BP: Pt = [7, 3];
export type Box3S = {
  grid?: number;
  ab?: number; // AB glows amber
  bc?: number; // BC glows amber
  pab?: number; // PAB tint + 18
  pbc?: number; // PBC tint + 20
  pac?: number; // PAC dashed outline
  q?: number; // "?" inside PAC
  h3?: number; // dashed violet P->(7,0) and 3
  h5?: number; // dashed violet P->(12,3) and 5
  d7?: number; // dashed ink (0,3)->P and 7
  diag?: number;
  abc?: number; // ABC pale green + 48
  dots?: number;
  pPulse?: number;
  green?: number; // PAC turns green + 10
  acd?: number;
  pda?: number;
  n18?: number;
  n20?: number;
  p?: number; // P visible
};
export const Box3: React.FC<{ m: Map; s?: Box3S; fs?: number }> = ({ m, s = {}, fs = 52 }) => {
  const { grid = 0, ab = 0, bc = 0, pab = 0, pbc = 0, pac = 0, q = 0, h3 = 0, h5 = 0, d7 = 0, diag = 0, abc = 0, dots = 0, pPulse = 0, green = 0, acd = 0, pda = 0 } = s;
  const n18 = s.n18 ?? pab;
  const n20 = s.n20 ?? pbc;
  return (
    <>
      <Grid m={m} o={grid * 0.9} w={12} h={8} />
      <Pg p={[BA, BB, BC]} m={m} fill={GRN} fo={0.12} stroke={GRN} w={4} o={abc} />
      <Pg p={[BA, BC, BD]} m={m} fill={C.amber} fo={0.18} stroke={C.amber} w={5} o={acd} />
      <Pg p={[BP, BD, BA]} m={m} fill={SLATE} fo={0.3} stroke={SLATE} w={7} o={pda} />
      <Pg p={[BP, BA, BB]} m={m} fill={BLUE} fo={0.28} stroke={BLUE} w={6} o={pab} />
      <Pg p={[BP, BB, BC]} m={m} fill={PINK} fo={0.28} stroke={PINK} w={6} o={pbc} />
      <Pg p={[BP, BA, BC]} m={m} fill={C.green} fo={0.4 * green} stroke={green > 0.5 ? C.green : C.ink} w={6} dash={green > 0.5 ? undefined : '14 10'} o={pac} />
      <Pg p={[BA, BB, BC, BD]} m={m} stroke={C.ink} w={7} />
      <Seg a={m(BA)} b={m(BC)} color={GRN} w={8} o={diag} />
      <Seg a={m(BA)} b={m(BB)} color={AMB} w={14} o={ab} />
      <Seg a={m(BB)} b={m(BC)} color={AMB} w={14} o={bc} />
      <Seg a={m(BP)} b={m([7, 0])} color={VIO} w={8} dash={D} o={h3} />
      <Seg a={m(BP)} b={m([12, 3])} color={VIO} w={8} dash={D} o={h5} />
      <Seg a={m([0, 3])} b={m(BP)} color={C.ink} w={5} dash={D} o={d7} />
      {[[3, 2], [6, 4], [9, 6]].map((p, i) => <circle key={i} cx={m(p as Pt)[0]} cy={m(p as Pt)[1]} r={11} fill={GRN} opacity={dots} />)}
      <circle cx={m(BP)[0]} cy={m(BP)[1]} r={11 + 9 * pPulse} fill={C.ink} opacity={s.p ?? 1} />
      <Lbl p={m([-0.8, -0.7])} text="A" size={fs} />
      <Lbl p={m([12.8, -0.7])} text="B" size={fs} />
      <Lbl p={m([12.8, 8.7])} text="C" size={fs} />
      <Lbl p={m([-0.8, 8.7])} text="D" size={fs} />
      <Lbl p={m([7.0, 3.75])} text="P" size={fs} o={s.p ?? 1} />
      <Lbl p={m([6, -1.1])} text="12" size={56} />
      <Lbl p={m([-1.35, 4])} text="8" size={56} />
      <Lbl p={m([4.6, 0.95])} text="18" color={BLUE} size={52} o={n18} />
      <Lbl p={m([10.6, 5.0])} text="20" color={PINK} size={52} o={n20} />
      <Lbl p={m([5.0, 2.75])} text="?" color={C.muted} size={72} o={q * (1 - green)} />
      <Lbl p={m([5.0, 2.75])} text="10" color={C.green} size={64} o={green} />
      <Lbl p={m([9.7, 1.7])} text="48" color={GRN} size={64} o={abc * (1 - pab)} />
      <Lbl p={m([7.6, 1.5])} text="3" color={VIO} size={52} o={h3} anchor="start" />
      <Lbl p={m([9.6, 2.35])} text="5" color={VIO} size={52} o={h5} />
      <Lbl p={m([3.5, 3.6])} text="7" color={C.ink} size={52} o={d7} />
    </>
  );
};

/** Three pill chips of the leaning-case: used by check scene. */
export const MiniTri: React.FC<{ m: Map; pts: Pt[]; foot: Pt; ext?: Pt; right?: boolean; o?: number }> = ({ m, pts, foot, ext, right, o = 1 }) => (
  <g opacity={o}>
    <Pg p={pts} m={m} fill={BLUE} fo={0.14} stroke={BLUE} w={6} />
    <Seg a={m(pts[0])} b={m(pts[1])} color={AMB} w={11} />
    {ext && <Seg a={m(ext)} b={m(foot)} color={TEAL} w={9} dash={D} />}
    <Seg a={m(pts[2])} b={m(foot)} color={VIO} w={right ? 11 : 8} dash={right ? undefined : D} />
    <RightMark at={m(foot)} toward={m(pts[2])} along={m([foot[0] + (foot[0] >= pts[1][0] ? -1 : 1), 0])} s={kOf(m) * 0.35} />
  </g>
);
