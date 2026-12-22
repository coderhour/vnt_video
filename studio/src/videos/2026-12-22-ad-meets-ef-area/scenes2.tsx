import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import {
  A, AMB, Arc, B, Badge, Base, BLU, Cc, Chime, Chip, Cross, Dot, endOf, Fig, G, GRN, H, INK, L, Lbl, lp, M, MAIN, OK, Par, Poly, Pulse, RED, Row, Seg, T, TEAL, Ticks, Tx, V1, VIO, win, PINK, DKG, type Pt,
} from './parts';

const RX = 1030;
const { D, E, F, P } = MAIN;
const PDCE = [P, D, Cc, E] as const;
const ADC = [A, D, Cc] as const;
const ABD = [A, B, D] as const;
const APE = [A, P, E] as const;
const AFP = [A, F, P] as const;
const AFE = [A, F, E] as const;
const PURF = VIO;

// ============================================================ sol1-split
export const Split: SceneComponent = ({ scene }) => {
  const tT = L(scene, 0, 0.3), tS = L(scene, 1, 0.2), tABD = L(scene, 2, 0.25), tAFP = L(scene, 3, 0.1), tADC = L(scene, 4, 0.1), tAPE = L(scene, 5, 0.15);
  return (
    <>
      <Fig v={V1}>
        {(u) => (
          <>
            <Poly u={u} p={AFP} fill={PURF} fo={0.3} start={tS} />
            <Poly u={u} p={APE} fill={AMB} fo={0.4} start={tS} />
            <Poly u={u} p={AFE} stroke={INK} sw={6} start={tS} />
            <Poly u={u} p={ABD} stroke={BLU} dash sw={8} start={tABD} end={tADC} />
            <Poly u={u} p={ADC} stroke={BLU} dash sw={8} start={tADC} />
            <Base u={u} />
            <Seg u={u} a={A} b={P} color={DKG} w={16} start={tT} dur={14} end={tS + 20} op={0.9} />
            <Tx u={u} p={[P[0] + 60 * u, P[1] - 120 * u]} t="t" color={DKG} size={64} start={tT + 12} />
            <Tx u={u} p={[565, 238]} t="1/3" color={TEAL} size={50} start={tAFP} anchor="end" />
            <Tx u={u} p={[886, 372]} t="3/4" color={PINK} size={50} start={tAPE} anchor="start" />
            <Ticks u={u} a={A} b={B} at={[1 / 3]} start={tAFP} color={TEAL} />
            <Ticks u={u} a={A} b={Cc} at={[0.75]} start={tAPE} color={PINK} />
          </>
        )}
      </Fig>
      <Row x={RX} y={50} start={tT} tex={T`t = \dfrac{AP}{AD}`} size={50} box={GRN} />
      <Row x={RX} y={215} start={tABD} tex={T`[ABD] = \dfrac13`} size={52} />
      <Row x={RX} y={375} start={tAFP} tex={T`[AFP] = \dfrac13 \times t \times \dfrac13 = \dfrac{t}{9}`} size={50} />
      <Row x={RX} y={535} start={tADC} tex={T`[ADC] = \dfrac23`} size={52} />
      <Row x={RX} y={690} start={tAPE} tex={T`[APE] = t \times \dfrac34 \times \dfrac23 = \dfrac{t}{2}`} size={50} />
      <Lbl x={RX} y={300} start={tS + 10} end={tABD} size={46} color={C.muted}>purple: AFP · amber: APE</Lbl>
    </>
  );
};

// ============================================================ sol1-solve
export const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = L(scene, 0, 0.05), t1 = L(scene, 1, 0.05), t2 = L(scene, 2, 0.3), t3 = L(scene, 3, 0.05);
  const snap = ease(f, t0, 30);
  const BX = RX, BW = 820, BY = 625, seg = BW / 22;
  const tAP = L(scene, 3, 0.22), tPD = L(scene, 3, 0.45), tMid = L(scene, 3, 0.78);
  const bo = ease(f, t3, 10);
  return (
    <>
      <Fig v={V1}>
        {(u) => (
          <>
            <Poly u={u} p={AFP} fill={PURF} fo={0.3} start={-99} dx={-26 * (1 - snap)} dy={14 * (1 - snap)} />
            <Poly u={u} p={APE} fill={AMB} fo={0.4} start={-99} dx={26 * (1 - snap)} dy={-14 * (1 - snap)} />
            <Poly u={u} p={AFE} stroke={INK} sw={6} start={t0 + 26} />
            <Base u={u} />
            <Tx u={u} p={[M[0] - 70 * u, M[1] + 4 * u]} t="middle" color={C.muted} size={44} start={tMid} end={tMid + 400} anchor="end" />
            <circle cx={M[0]} cy={M[1]} r={7 * u} fill="none" stroke={C.muted} strokeWidth={4 * u} opacity={ease(f, tMid, 10) * 0.8} />
          </>
        )}
      </Fig>
      <Row x={RX} y={100} start={t0} tex={T`\dfrac{t}{9} + \dfrac{t}{2} = \dfrac14`} size={50} />
      <Row x={RX} y={240} start={t1} tex={T`\dfrac{2t}{18} + \dfrac{9t}{18} = \dfrac{11t}{18} = \dfrac14`} size={50} />
      <Row x={RX} y={380} start={t2} tex={T`t = \dfrac{18}{44} = \dfrac{9}{22}`} size={52} box={GRN} />
      {bo > 0 && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <g opacity={bo}>
            <rect x={BX} y={BY} width={BW} height={60} rx={10} fill="#fff" stroke={INK} strokeWidth={5} />
            <rect x={BX} y={BY} width={seg * 9 * ease(f, tAP, 12)} height={60} rx={10} fill={GRN} fillOpacity={0.55} />
            <rect x={BX + seg * 9} y={BY} width={seg * 13 * ease(f, tPD, 12)} height={60} rx={10} fill={C.violetSoft} />
            {Array.from({ length: 21 }, (_, i) => <line key={i} x1={BX + seg * (i + 1)} y1={BY} x2={BX + seg * (i + 1)} y2={BY + 60} stroke={INK} strokeWidth={2.5} opacity={0.45} />)}
            <line x1={BX + seg * 11} y1={BY - 14} x2={BX + seg * 11} y2={BY + 74} stroke={C.muted} strokeWidth={5} strokeDasharray="8 8" opacity={ease(f, tMid, 10)} />
          </g>
        </svg>
      )}
      <Lbl x={BX + seg * 4.5} y={BY - 76} start={tAP} size={48} color={DKG} w={300} center>AP = 9</Lbl>
      <Lbl x={BX + seg * 15.5} y={BY - 76} start={tPD} size={48} color={VIO} w={300} center>PD = 13</Lbl>
      <Lbl x={BX + seg * 11} y={BY + 78} start={tMid} size={40} color={C.muted} w={200} center>middle</Lbl>
      <Row x={RX + 200} y={745} start={tPD + 14} tex={T`AP : PD = 9 : 13`} size={52} box={GRN} />
    </>
  );
};

// ============================================================ sol1-finish
export const Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = L(scene, 0, 0.25), t1 = L(scene, 1, 0.1), t2 = L(scene, 2, 0.35), t2b = L(scene, 2, 0.8);
  const tAns = endOf(scene, 2) - 2;
  const lift = ease(f, t1 + 6, 22);
  const gn = ease(f, tAns, 12);
  return (
    <>
      <Fig v={V1}>
        {(u) => (
          <>
            <Poly u={u} p={PDCE} fill={GRN} fo={0.25 + 0.3 * gn} start={t1} />
            <Poly u={u} p={ADC} stroke={BLU} dash sw={7} start={t1} />
            <Poly u={u} p={APE} fill={AMB} fo={0.5} start={-99} end={t1 + 4} />
            <Poly u={u} p={APE} fill={AMB} fo={0.5} stroke={AMB} start={t1} dx={100 * lift} dy={-20 * lift} op={1 - 0.45 * lift} />
            <Poly u={u} p={AFP} fill={PURF} fo={0.25} start={-99} end={t1} />
            <Base u={u} />
          </>
        )}
      </Fig>
      <Row x={RX} y={90} start={t0} tex={T`[APE] = \dfrac{t}{2} = \dfrac{9}{22} \times \dfrac12 = \dfrac{9}{44}`} size={52} />
      <Row x={RX} y={250} start={t1} tex={T`[PDCE] = \dfrac23 - \dfrac{9}{44}`} size={56} />
      <Row x={RX} y={430} start={t2} tex={T`= \dfrac{88}{132} - \dfrac{27}{132}`} size={56} />
      <Row x={RX} y={610} start={t2b} tex={T`= \dfrac{61}{132}`} size={62} color={OK} />
      <Badge x={1640} y={640} value="D · 61/132" start={tAns} size={56} />
      <Chime start={tAns} />
      <Lbl x={1640 - 150} y={780} start={tAns + 8} size={44} color={OK} w={300} center>✓ choice D</Lbl>
    </>
  );
};

// ============================================================ sol2-lines
const HF: [Pt, Pt] = [F, H];
const GE: [Pt, Pt] = [G, E];
export const Lines: SceneComponent = ({ scene }) => {
  const tH = L(scene, 0, 0.3), tG = L(scene, 1, 0.3), tU = L(scene, 2, 0.35), t3 = L(scene, 3, 0.15), t4 = L(scene, 4, 0.12);
  const Fr: Pt = [533.3333, 346.6667];
  const Hr: Pt = [A[0] + (D[0] - A[0]) / 3, 346.6667];
  const rightF: Pt = [A[0] + (Cc[0] - A[0]) * (206.6667 / 620), 346.6667];
  const leftE: Pt = [A[0] + (B[0] - A[0]) * (465 / 620), 605];
  return (
    <>
      <Fig v={V1}>
        {(u) => (
          <>
            <Poly u={u} p={ABD} stroke={BLU} dash sw={7} start={t3} end={t4} />
            <Poly u={u} p={[A, H, F]} fill={VIO} fo={0.3} start={t3} />
            <Poly u={u} p={ADC} stroke={BLU} dash sw={7} start={t4} />
            <Poly u={u} p={[A, G, E]} fill={AMB} fo={0.35} start={t4} />
            <Base u={u} labP={false} noP />
            <Seg u={u} a={Fr} b={rightF} color={BLU} w={6} dash start={tH} dur={18} />
            <Seg u={u} a={leftE} b={E} color={BLU} w={6} dash start={tG} dur={18} />
            <Dot u={u} p={H} r={9} color={DKG} start={tH + 14} />
            <Dot u={u} p={G} r={9} color={DKG} start={tG + 14} />
            <Tx u={u} p={[H[0] + 36 * u, H[1] - 30 * u]} t="H" size={52} start={tH + 14} anchor="start" color={DKG} />
            <Tx u={u} p={[G[0] - 34 * u, G[1] + 38 * u]} t="G" size={52} start={tG + 14} anchor="end" color={DKG} />
            <Par u={u} a={B} b={Cc} t={0.8} start={tH + 20} color={BLU} />
            <Par u={u} a={F} b={H} t={0.5} start={tH + 20} color={BLU} />
            <Par u={u} a={B} b={Cc} t={0.9} start={tG + 20} color={BLU} n={2} />
            <Par u={u} a={G} b={E} t={0.8} start={tG + 20} color={BLU} n={2} />
            <Tx u={u} p={[310, 715]} t="1" size={56} color={BLU} start={tU} />
            <Tx u={u} p={[760, 715]} t="2" size={56} color={BLU} start={tU} />
            <Seg u={u} a={F} b={H} color={VIO} w={14} start={t3 + 24} dur={10} />
            <Seg u={u} a={G} b={E} color={AMB} w={14} start={t4 + 24} dur={10} />
          </>
        )}
      </Fig>
      <Row x={RX} y={100} start={tU} tex={T`BD = 1,\quad DC = 2`} size={60} />
      <Lbl x={RX} y={250} start={t3} end={t4} size={46} color={VIO}>AHF is a 1/3 copy of ABD</Lbl>
      <Row x={RX} y={320} start={t3 + 20} tex={T`HF = \dfrac13 \times 1 = \dfrac13`} size={60} />
      <Lbl x={RX} y={480} start={t4} size={46} color={DKG}>AGE is a 3/4 copy of ADC</Lbl>
      <Row x={RX} y={550} start={t4 + 20} tex={T`GE = \dfrac34 \times 2 = \dfrac32`} size={60} />
    </>
  );
};
void [HF, GE, lp, Cross, Pulse, RED, Chip, G, H, TEAL, B];

// ============================================================ sol2-bowtie (zoomed in: the small triangle is tiny at full size)
const PHF = [P, H, F] as const;
const PGE = [P, G, E] as const;
const VZ = { tx: -916, ty: -504, s: 2.0 };
export const Bowtie: SceneComponent = ({ scene }) => {
  const t0 = L(scene, 0, 0.3), t1 = L(scene, 1, 0.15), t1b = L(scene, 1, 0.5), t2 = L(scene, 2, 0.3), t3 = L(scene, 3, 0.2);
  const adA = lp(A, D, 0.28), adB = lp(A, D, 0.85);
  return (
    <>
      <Fig v={VZ}>
        {(u) => (
          <>
            <Poly u={u} p={PHF} fill={VIO} fo={0.45} start={t0} />
            <Poly u={u} p={PGE} fill={AMB} fo={0.45} start={t0} />
            <Seg u={u} a={F} b={H} color={BLU} w={5} dash start={-99} />
            <Seg u={u} a={G} b={E} color={BLU} w={5} dash start={-99} />
            <Seg u={u} a={adA} b={adB} color={GRN} w={7} start={-99} />
            <Seg u={u} a={F} b={E} color={VIO} w={7} start={-99} />
            {[F, H, P, G, E].map((p, i) => <Dot key={i} u={u} p={p} r={6} start={-99} />)}
            <Tx u={u} p={[F[0] - 34 * u, F[1] - 10 * u]} t="F" size={52} start={-99} anchor="end" />
            <Tx u={u} p={[H[0] + 30 * u, H[1] - 30 * u]} t="H" size={52} start={-99} anchor="start" color={DKG} />
            <Tx u={u} p={[P[0] - 46 * u, P[1] + 14 * u]} t="P" size={52} start={-99} anchor="end" />
            <Tx u={u} p={[G[0] - 30 * u, G[1] + 34 * u]} t="G" size={52} start={-99} anchor="end" color={DKG} />
            <Tx u={u} p={[E[0] + 34 * u, E[1] - 6 * u]} t="E" size={52} start={-99} anchor="start" />
            <Tx u={u} p={[(F[0] + H[0]) / 2, F[1] - 40 * u]} t="1/3" size={46} color={VIO} start={t2 - 24} />
            <Tx u={u} p={[(G[0] + E[0]) / 2, G[1] + 42 * u]} t="3/2" size={46} color={AMB} start={t2 - 24} />
            <Par u={u} a={F} b={H} t={0.5} start={t1} color={BLU} glow={t1} />
            <Par u={u} a={G} b={E} t={0.5} start={t1} color={BLU} glow={t1} />
            <Arc u={u} v={P} p1={H} p2={F} r={34} n={1} color={RED} start={t1b} />
            <Arc u={u} v={P} p1={G} p2={E} r={34} n={1} color={RED} start={t1b} />
            <Arc u={u} v={F} p1={H} p2={P} r={44} n={2} color={TEAL} start={t1b + 8} />
            <Arc u={u} v={E} p1={G} p2={P} r={44} n={2} color={TEAL} start={t1b + 8} />
            <Arc u={u} v={H} p1={F} p2={P} r={36} n={3} color={PINK} start={t1b + 16} />
            <Arc u={u} v={G} p1={E} p2={P} r={36} n={3} color={PINK} start={t1b + 16} />
            <Seg u={u} a={H} b={G} color={DKG} w={12} start={t3} dur={14} />
            <Tx u={u} p={[H[0] + 44 * u, (H[1] + P[1]) / 2 + 2 * u]} t="2" size={60} color={VIO} start={t3 + 12} anchor="start" />
            <Tx u={u} p={[(P[0] + G[0]) / 2 - 36 * u, (P[1] + G[1]) / 2 + 30 * u]} t="9" size={60} color={AMB} start={t3 + 24} anchor="end" />
          </>
        )}
      </Fig>
      <Lbl x={RX} y={120} start={t1} size={50} color={BLU}>HF ∥ GE → same shape</Lbl>
      <Row x={RX} y={250} start={t2} tex={T`\dfrac13 : \dfrac32 = 2 : 9`} size={64} />
      <Row x={RX} y={440} start={t3} tex={T`HP : PG = 2 : 9`} size={64} box={GRN} />
    </>
  );
};

// ============================================================ sol2-numbers
export const Numbers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = L(scene, 0, 0.3), t1 = L(scene, 1, 0.1), t1b = L(scene, 1, 0.42), t1c = L(scene, 1, 0.7), t2 = L(scene, 2, 0.35), t3 = L(scene, 3, 0.1), t3b = L(scene, 3, 0.35), t3c = L(scene, 3, 0.75), t4 = L(scene, 4, 0.1);
  const X0 = 1030, W = 820, k = W / 132;
  const x = (v: number) => X0 + v * k;
  const BY = 210;
  const mk = (v: number, label: string, t: number, color: string) => (
    <g key={label} opacity={ease(f, t, 8)}>
      <line x1={x(v)} y1={BY - 18} x2={x(v)} y2={BY + 42} stroke={color} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
  return (
    <>
      <Fig v={V1}>
        {(u) => (
          <>
            <Base u={u} labP />
            <Dot u={u} p={H} r={9} color={DKG} start={-99} />
            <Dot u={u} p={G} r={9} color={DKG} start={-99} />
            <Tx u={u} p={[H[0] + 36 * u, H[1] - 30 * u]} t="H" size={52} start={-99} anchor="start" color={DKG} />
            <Tx u={u} p={[G[0] - 34 * u, G[1] + 38 * u]} t="G" size={52} start={-99} anchor="end" color={DKG} />
          </>
        )}
      </Fig>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <g opacity={ease(f, t0, 10)}>
          <line x1={x(0)} y1={BY + 12} x2={x(132) * ease(f, t0, 14) + x(0) * (1 - ease(f, t0, 14))} y2={BY + 12} stroke={INK} strokeWidth={10} strokeLinecap="round" />
          {mk(0, 'A', t0, INK)}{mk(132, 'D', t0, INK)}
        </g>
        {mk(44, 'H', t1, DKG)}
        {mk(99, 'G', t1b, DKG)}
        {f >= t1c && <line x1={x(44)} y1={BY + 12} x2={x(44) + (x(99) - x(44)) * ease(f, t1c, 14)} y2={BY + 12} stroke={GRN} strokeWidth={16} strokeLinecap="round" />}
        {mk(54, 'P', t2, INK)}
      </svg>
      <Lbl x={x(0)} y={BY - 90} start={t0} size={52} color={INK} w={80} center>A</Lbl>
      <Lbl x={x(132)} y={BY - 90} start={t0} size={52} color={INK} w={80} center>D</Lbl>
      <Lbl x={x(44)} y={BY - 90} start={t1} size={52} color={DKG} w={80} center>H</Lbl>
      <Lbl x={x(99)} y={BY - 90} start={t1b} size={52} color={DKG} w={80} center>G</Lbl>
      <Lbl x={x(54) + 14} y={BY - 90} start={t3b} size={52} color={INK} w={80} center>P</Lbl>
      <Lbl x={x(0)} y={BY + 54} start={t0} size={44} color={C.muted} w={80} center>0</Lbl>
      <Lbl x={x(132)} y={BY + 54} start={t0} size={44} color={C.muted} w={120} center>132</Lbl>
      <Lbl x={x(44) - 10} y={BY + 54} start={t1} size={44} color={C.muted} w={90} center>44</Lbl>
      <Lbl x={x(99)} y={BY + 54} start={t1b} size={44} color={C.muted} w={90} center>99</Lbl>
      <Lbl x={x(54) + 20} y={BY + 54} start={t3b} size={44} color={C.muted} w={90} center>54</Lbl>
      <Lbl x={x(49)} y={BY + 110} start={t2} size={44} color={VIO} w={100} center>10</Lbl>
      <Lbl x={x(76.5)} y={BY + 110} start={t2 + 6} size={44} color={AMB} w={100} center>45</Lbl>
      <Row x={X0} y={400} start={t1} end={t4} tex={T`AH = 1/3 \times 132 = 44`} size={56} />
      <Row x={X0} y={490} start={t1b} end={t4} tex={T`AG = 3/4 \times 132 = 99`} size={56} />
      <Row x={X0} y={580} start={t1c} end={t4} tex={T`HG = 99 - 44 = 55`} size={56} />
      <Row x={X0} y={400} start={t0} end={t1} tex={T`AD = 132`} size={56} />
      <Row x={X0} y={670} start={t3} end={t4} tex={T`AP = 44 + 10 = 54`} size={56} />
      <Row x={X0} y={750} start={t3c} end={t4} tex={T`54/132 = 9/22`} size={56} box={OK} />
      <Chime start={t3c + 40} />
      <Card x={X0} y={420} w={820} start={t4} color={GRN} size={52}>
        Lengths can be easier than areas: try parallel lines.
      </Card>
      <Lbl x={X0} y={330} start={t0} end={t1} size={44} color={C.muted}>3, 4 and 11 all divide 132</Lbl>
    </>
  );
};
import { Card } from './parts';
void [Badge, win];
