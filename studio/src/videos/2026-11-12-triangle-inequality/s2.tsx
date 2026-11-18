import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { SFX, Sfx } from '../../lib/Short';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { NDot, NumLine } from './figs';
import { AMB, BLU, Chime, Chips, Eq, GRN, Lbl, Mk, RED, RightMark, Say, Seg, Tag, TICK, TokRow, VIO, cl, type ChipState, type Tok } from './parts';
import { F, tA, tB, tC, tX } from './s1';
import { Straw, Straws, sMap, tint } from './straws';

type Spec = [string, number, string?][];
const toks = (f: number, spec: Spec): Tok[] => spec.map(([tex, time, color]) => ({ tex, color, show: F(f, time, 10) }));
const ink = (s: string) => s;
const pt = (v: number, c: string) => cl(c, v.toString());
void ink;
void pt;

// =====================================================================================
// Range: Figure R, the swinging side
const RP: [number, number] = [300, 640];
const RK = 80;
export const Range: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const Q: [number, number] = [RP[0] + 7 * RK, RP[1]];
  const sweep = ease(f, t(1, 0.38), t(1, 0.88) - t(1, 0.38));
  const back = ease(f, t(2, 0.0), 24);
  const psiNow = 180 - 180 * sweep + 60 * back; // 180 -> 0 -> 60
  const ang = (psiNow * Math.PI) / 180;
  const R: [number, number] = [Q[0] + 3 * RK * Math.cos(ang), Q[1] - 3 * RK * Math.sin(ang)];
  const oa = ease(f, t(0, 0.7), 10);
  const ob = ease(f, t(0, 0.45), 10);
  const gh1 = ease(f, t(1, 0.4), 10);
  const gh2 = ease(f, t(1, 0.9), 10);
  const g = (i: number, x: number) => ease(f, t(i, x), 10);
  const card: Tok[] = [
    { tex: 'b', color: AMB, show: g(1, 0.1) },
    { tex: '-', show: g(1, 0.22) },
    { tex: 'a', color: VIO, show: g(1, 0.3) },
    { tex: '<', show: g(1, 0.4) },
    { tex: 'c', color: GRN, show: g(1, 0.5) },
    { tex: '<', show: g(1, 0.6) },
    { tex: 'b', color: AMB, show: g(1, 0.7) },
    { tex: '+', show: g(1, 0.8) },
    { tex: 'a', color: VIO, show: g(1, 0.88) },
  ];
  const triO = ease(f, t(1, 0.3), 14) * 0.9;
  const cMid: [number, number] = [(RP[0] + R[0]) / 2, (RP[1] + R[1]) / 2];
  const dl = Math.hypot(R[0] - Q[0], R[1] - Q[1]) || 1;
  let nrm: [number, number] = [(R[1] - Q[1]) / dl, -(R[0] - Q[0]) / dl];
  if (nrm[1] > 0) nrm = [-nrm[0], -nrm[1]];
  const aLab: [number, number] = [(Q[0] + R[0]) / 2 + nrm[0] * 52, (Q[1] + R[1]) / 2 + nrm[1] * 52 - (psiNow > 170 ? 12 : 0)];
  return (
    <>
      <Sfx at={t(1, 0.4)} src={SFX.whoosh} volume={0.2} />
      <Stage>
        {/* ghosts of the two flat end states */}
        <Bar2 x={RP[0]} y={745} w={4 * RK} o={gh1 * 0.9} />
        <Bar2 x={RP[0]} y={790} w={10 * RK} o={gh2 * 0.9} />
        <g opacity={triO}>
          <polygon points={`${RP.join(',')} ${Q.join(',')} ${R.join(',')}`} fill={C.primary} fillOpacity={0.16} />
        </g>
        <Straw p={RP} q={Q} color={AMB} o={ob} />
        <Straw p={Q} q={R} color={VIO} o={oa} />
        <Seg a={RP} b={R} color={GRN} w={10} o={ease(f, t(1, 0.3), 10)} />
        <Lbl p={[(RP[0] + Q[0]) / 2, RP[1] + 54]} text="b" color={AMB} size={54} o={ob} />
        <Lbl p={aLab} text="a" color={VIO} size={54} o={oa} />
        <Lbl p={[cMid[0], cMid[1] - 52]} text="c" color={GRN} size={54} o={ease(f, t(1, 0.3), 10) * (psiNow > 150 ? 0 : 1)} />
      </Stage>
      <Tag x={650} y={712} start={t(1, 0.45)} color={RED} size={38}>flat: c = b − a</Tag>
      <Tag x={1130} y={757} start={t(1, 0.9)} color={RED} size={38}>flat: c = b + a</Tag>
      <div style={{ position: 'absolute', left: 1000, top: 110, width: 860, height: 150, background: C.card, borderRadius: 36, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: g(1, 0.02) }} />
      <TokRow x={1030} y={122} toks={card} size={88} />
      <Eq x={120} y={430} start={t(1, 0.3)} out={t(1, 0.42)} tex={`${tC()} = ${tB()} - ${tA()}`} size={72} />
      <Eq x={120} y={430} start={t(1, 0.93)} out={t(2, 0.0)} tex={`${tC()} = ${tB()} + ${tA()}`} size={72} />
      <Eq x={1100} y={310} start={t(2, 0.12)} tex={`${tC()} < ${tA()} + ${tB()}`} size={64} />
      <Tag x={1480} y={316} start={t(2, 0.2)} color={GRN} size={40}>sum caps c</Tag>
      <Eq x={1100} y={420} start={t(2, 0.55)} tex={`${tC()} + ${tA()} > ${tB()} \\;\\Rightarrow\\; ${tC()} > ${tB()} - ${tA()}`} size={58} />
    </>
  );
};

const Bar2: React.FC<{ x: number; y: number; w: number; o: number }> = ({ x, y, w, o }) =>
  o <= 0 ? null : <rect x={x} y={y - 11} width={w} height={22} rx={11} fill={GRN} fillOpacity={0.22} stroke={GRN} strokeWidth={3} strokeDasharray="12 9" opacity={o} />;

// =====================================================================================
// Example 1
const T1 = (A: [number, number], k: number) => {
  const C0: [number, number] = [A[0] + 2.545 * k, A[1] - 3.09 * k];
  const B: [number, number] = [A[0] + 11 * k, A[1]];
  return { A, B, C: C0 };
};
export const Tri411: React.FC<{ A: [number, number]; k: number; start: number; size?: number; qO?: number; compact?: boolean }> = ({ A, k, start, size = 58, qO = 1, compact }) => {
  const f = useCurrentFrame();
  const { B, C: Cc } = T1(A, k);
  const d = ease(f, start, 40);
  const L = (p: [number, number], q: [number, number], u: number): [number, number] => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
  return (
    <g>
      <Seg a={A} b={L(A, Cc, Math.min(1, d * 3))} color={VIO} w={9} />
      <Seg a={Cc} b={L(Cc, B, Math.min(1, Math.max(0, d * 3 - 1)))} color={BLU} w={9} />
      <Seg a={A} b={L(A, B, Math.min(1, Math.max(0, d * 3 - 2)))} color={AMB} w={9} />
      <Lbl p={[(A[0] + Cc[0]) / 2 - 44, (A[1] + Cc[1]) / 2 - 10]} text="4" color={VIO} size={size} o={ease(f, start + 20, 8)} />
      <Lbl p={[(A[0] + B[0]) / 2, A[1] + (compact ? 40 : 54)]} text="11" color={AMB} size={size} o={ease(f, start + 34, 8)} />
      <Lbl p={[(Cc[0] + B[0]) / 2 + 44, (Cc[1] + B[1]) / 2 - 14]} text="x" color={BLU} size={size} o={ease(f, start + 48, 8)} />
      <Lbl p={[(Cc[0] + B[0]) / 2 + 100, (Cc[1] + B[1]) / 2 - 56]} text="?" color={RED} size={size} o={qO * ease(f, start + 48, 8)} />
    </g>
  );
};

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (x: number) => at(scene, 0, x);
  return (
    <>
      <Stage>
        <Tri411 A={[160, 560]} k={60} start={t(0.2)} size={62} qO={ease(f, t(0.8), 10)} />
      </Stage>
      <Tag x={160} y={680} start={t(0.2)} color={C.muted} size={38}>not to scale</Tag>
      <Say x={960} y={230} w={850} size={60} start={t(0.1)} color={C.ink}>Sides <span style={{ color: VIO }}>4</span>, <span style={{ color: AMB }}>11</span> and <span style={{ color: BLU }}>x</span></Say>
      <Say x={960} y={330} w={850} size={60} start={t(0.62)}><span style={{ color: BLU }}>x</span> is a whole number</Say>
      <Say x={960} y={430} w={850} size={66} start={t(0.82)} weight={900}>How many values can <span style={{ color: BLU }}>x</span> have?</Say>
    </>
  );
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const nx = (v: number) => 260 + 70 * v;
  const NY = 700;
  const dots = [8, 9, 10, 11, 12, 13, 14];
  const dt = (i: number) => t(3, 0.4 + i * 0.075);
  const sevenAt = t(4, 0.7);
  return (
    <>
      {dots.map((v, i) => <Sfx key={v} at={dt(i)} src={TICK} volume={0.3} />)}
      <Chime at={t(4, 0.97)} />
      <Stage>
        <Tri411 A={[110, 380]} k={38} start={-60} size={44} qO={0} compact />
        <NumLine x0={260} y={NY} unit={70} max={20} o={ease(f, t(3, 0.02), 10)} />
        <NDot x={nx(7)} y={NY} start={t(3, 0.18)} color={RED} hollow />
        <NDot x={nx(15)} y={NY} start={t(3, 0.3)} color={RED} hollow />
        {dots.map((v, i) => <NDot key={v} x={nx(v)} y={NY} start={dt(i)} color={BLU} />)}
      </Stage>
      <Eq x={700} y={125} start={t(0, 0.2)} out={t(0, 0.78)} tex={`${tB()} - ${tA()} < ${tC()} < ${tB()} + ${tA()}`} size={58} />
      <Eq x={700} y={125} start={t(0, 0.8)} tex={`${tB('11')} - ${tA('4')} < ${tX()} < ${tB('11')} + ${tA('4')}`} size={58} />
      <TokRow x={700} y={225} size={58} toks={toks(f, [[`${tX()} <`, t(1, 0.15)], [`${tA('4')} + ${tB('11')} =`, t(1, 0.35)], ['15', t(1, 0.78)]])} />
      <TokRow x={700} y={315} size={58} toks={toks(f, [[`${tX()} >`, t(2, 0.15)], [`${tB('11')} - ${tA('4')} =`, t(2, 0.4)], ['7', t(2, 0.85)]])} />
      <Eq x={700} y={405} start={t(3, 0.3)} tex={`7 < ${tX()} < 15`} size={62} />
      <TokRow x={700} y={500} size={62} toks={toks(f, [['14 - 8 + 1 =', t(4, 0.25)], ['7', sevenAt, C.green]])} />
      <Tag x={1220} y={502} start={sevenAt + 4} color={C.green} size={54}>7 values</Tag>
    </>
  );
};

// =====================================================================================
// Example 2
const E2 = [
  { tex: '2k - 1', len: 500 },
  { tex: 'k + 4', len: 400 },
  { tex: '11', len: 330 },
];
const Ex2Board: React.FC<{ scene: Scene; pause?: boolean }> = ({ scene, pause }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => (pause ? -100 : at(scene, i, x));
  const sT = [t(0, 0.4), t(0, 0.6), t(0, 0.8)];
  const chips: ChipState[] = ['12', '13', '14', '15', '16'].map((label, i) => ({ label, start: t(1, 0.55 + 0.09 * i) }));
  return (
    <>
      <Stage>
        {E2.map((s, i) => (
          <Straw key={i} p={[120, 200 + 70 * i]} q={[120 + s.len, 200 + 70 * i]} color={BLU} o={ease(f, sT[i], 12)} hinge={false} />
        ))}
      </Stage>
      {E2.map((s, i) => (
        <Eq key={i} x={680} y={170 + 70 * i} start={sT[i] + 6} tex={s.tex} size={58} />
      ))}
      <Tag x={120} y={400} start={sT[0]} color={C.muted} size={36}>not to scale</Tag>
      <Say x={120} y={475} w={900} size={54} start={t(1, 0.0)}><span style={{ color: BLU }}>k</span> is a positive whole number</Say>
      <Say x={120} y={545} w={1000} size={58} weight={900} start={t(1, 0.25)}>How many values can <span style={{ color: BLU }}>k</span> have?</Say>
      <Chips x={120} y={650} items={chips} />
    </>
  );
};
export const Ex2: SceneComponent = ({ scene }) => <Ex2Board scene={scene} />;
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Ex2Board scene={scene} pause />
    <Countdown scene={scene} seconds={5} x={1480} y={580} tick={TICK} />
  </>
);

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const kx = (v: number) => 260 + (1400 / 17) * v;
  const NY = 770;
  const rowsOut = t(6, -0.02);
  const sz = 54;
  const dots = Array.from({ length: 13 }, (_, i) => i + 3);
  const chips: ChipState[] = [
    { label: '12', start: t(6, 0.0), dim: t(9, 0.05) },
    { label: '13', start: t(6, 0.0), right: t(6, 0.88) },
    { label: '14', start: t(6, 0.0), dim: t(7, 0.1) },
    { label: '15', start: t(6, 0.0), dim: t(8, 0.05) },
    { label: '16', start: t(6, 0.0), dim: t(8, 0.5) },
  ];
  const tags: Record<number, { text: string; start: number; dy?: number }> = {
    0: { text: 'dropped the −1', start: t(9, 0.1) },
    2: { text: 'k = 16', start: t(7, 0.12) },
    3: { text: 'forgot pair 1: k = 1, 2', start: t(8, 0.1) },
    4: { text: 'forgot pair 1 + flat', start: t(8, 0.55) },
  };
  const rowFade = 1 - ease(f, rowsOut, 10);
  return (
    <>
      {dots.map((v, i) => <Sfx key={v} at={t(6, 0.04 + i * 0.03)} src={TICK} volume={0.25} />)}
      <Chime at={t(6, 0.97)} />
      <Stage>
        {/* small reminder: the three lengths */}
        {E2.map((s, i) => (
          <Straw key={i} p={[100, 190 + 56 * i]} q={[100 + s.len / 2.6, 190 + 56 * i]} color={BLU} hinge={false} t={18} />
        ))}
        <NumLine x0={260} y={NY} unit={1400 / 17} max={17} o={ease(f, t(2, 0.3), 10)} size={36} />
        <rect x={kx(8 / 3)} y={NY - 8} width={kx(17) - kx(8 / 3)} height={16} fill={BLU} opacity={0.35 * ease(f, t(2, 0.88), 10)} />
        <rect x={kx(0)} y={NY - 8} width={kx(16) - kx(0)} height={16} fill={BLU} opacity={0.35 * ease(f, t(4, 0.85), 10)} />
        <NDot x={kx(8 / 3)} y={NY} start={t(2, 0.55)} color={RED} hollow />
        <NDot x={kx(16)} y={NY} start={t(4, 0.72)} color={RED} hollow />
        {dots.map((v, i) => <NDot key={v} x={kx(v)} y={NY} start={t(6, 0.04 + i * 0.03)} color={BLU} r={15} />)}
      </Stage>
      {E2.map((s, i) => <Eq key={i} x={330} y={160 + 56 * i} start={-100} tex={s.tex} size={40} />)}
      <Tag x={600} y={125} start={t(0, 0.55)} out={rowsOut} color={BLU} size={44}>check all 3 pairs</Tag>
      <TokRow x={600} y={205} size={sz} out={rowsOut} toks={toks(f, [[`(${tX('2k - 1')}) + (${tX('k + 4')})`, t(1, 0.1)], ['= 3k + 3', t(1, 0.58)], ['> 11', t(1, 0.88)]])} />
      <TokRow x={600} y={295} size={sz} out={rowsOut} toks={toks(f, [['3k > 8', t(2, 0.12)], ['\\Rightarrow k > \\dfrac{8}{3} \\approx 2.7', t(2, 0.5)], ['\\Rightarrow k \\ge 3', t(2, 0.82)]])} />
      <TokRow x={600} y={430} size={sz} out={rowsOut} toks={toks(f, [[`(${tX('k + 4')}) + 11`, t(3, 0.1)], ['= k + 15', t(3, 0.5)], [`> ${tX('2k - 1')}`, t(3, 0.85)]])} />
      <TokRow x={600} y={520} size={sz} out={rowsOut} toks={toks(f, [['k + 16 > 2k', t(4, 0.35)], ['\\Rightarrow k < 16', t(4, 0.65)], ['\\Rightarrow k \\le 15', t(4, 0.88)]])} />
      <TokRow x={600} y={605} size={sz} out={rowsOut} toks={toks(f, [[`(${tX('2k - 1')}) + 11`, t(5, 0.12)], ['= 2k + 10', t(5, 0.5)], [`> ${tX('k + 4')}`, t(5, 0.72)]])} />
      <Mk x={1590} y={613} ok start={t(5, 0.85)} out={rowsOut} />
      <Say x={1660} y={605} w={240} size={42} start={t(5, 0.88)} out={rowsOut}>always</Say>
      <TokRow x={600} y={215} size={64} toks={toks(f, [['15 - 3 + 1 =', t(6, 0.5)], ['13', t(6, 0.85), C.green]])} out={undefined} />
      <div style={{ display: 'none' }}>{rowFade}</div>
      <Chips x={500} y={330} items={chips} tags={tags} />
      <Eq x={500} y={640} start={t(7, 0.35)} out={t(9, 0.0)} tex={`31,\\ 20,\\ 11:\\ \\ 20 + 11 = 31`} size={56} />
      <Tag x={1360} y={645} start={t(7, 0.8)} out={t(9, 0.0)} color={RED} size={40}>flat</Tag>
      <Eq x={500} y={640} start={t(9, 0.3)} tex={`{\\color{#ef4343}k + 15 > 2k \\Rightarrow k < 15 \\Rightarrow k \\le 14}`} size={56} />
      <Mk x={1540} y={652} ok={false} start={t(9, 0.8)} />
    </>
  );
};

// =====================================================================================
// Example 3: altitudes (the drawn triangle uses the hidden 5 : 4 : 6 shape, never labelled)
const E3 = { P: [0, 0], Q: [6, 0], R: [3.75, 3.307] } as const;
const FT1: [number, number] = [3.375, 2.976]; // foot on PR from Q
const FT2: [number, number] = [4.102, 2.79]; // foot on QR from P
const FT3: [number, number] = [3.75, 0]; // foot on PQ from R

const Tri3: React.FC<{ o: [number, number]; k: number; size: number; drawAt: number; altAt: [number, number, number]; labelOpacity?: [number, number, number]; glow?: [number, number, number]; hLabel?: string }> = ({ o, k, size, drawAt, altAt, glow = [0, 0, 0], hLabel = 'h?' }) => {
  const f = useCurrentFrame();
  const m = (p: readonly [number, number]): [number, number] => [o[0] + k * p[0], o[1] - k * p[1]];
  const P = m(E3.P);
  const Q = m(E3.Q);
  const R = m(E3.R);
  const L = (p: [number, number], q: [number, number], u: number): [number, number] => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
  const d = ease(f, drawAt, 40);
  const alt = (v: [number, number], foot: [number, number], base: [number, number], color: string, at0: number, g: number) => {
    const u = ease(f, at0, 16);
    return (
      <g>
        <Seg a={v} b={L(v, foot, u)} color={color} w={5 + 4 * g} dash="10 8" />
        <RightMark at={foot} toward={base} along={v} o={u} s={Math.max(14, size * 0.4)} />
      </g>
    );
  };
  const mid = (a: readonly [number, number], b: readonly [number, number]): [number, number] => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const M1 = mid(E3.Q, FT1);
  const M2: [number, number] = [FT2[0] * 0.4, FT2[1] * 0.4];
  const lab = (p: [number, number], dx: number, dy: number): [number, number] => m([p[0] + dx, p[1] + dy]);
  return (
    <g>
      <polygon points={`${P} ${Q} ${R}`} fill={C.primary} fillOpacity={0.05 * d} />
      <Seg a={P} b={L(P, R, Math.min(1, d * 3))} color={VIO} w={8 + 6 * glow[0]} />
      <Seg a={R} b={L(R, Q, Math.min(1, Math.max(0, d * 3 - 1)))} color={AMB} w={8 + 6 * glow[1]} />
      <Seg a={P} b={L(P, Q, Math.min(1, Math.max(0, d * 3 - 2)))} color={BLU} w={8 + 6 * glow[2]} />
      {alt(Q, m(FT1), P, VIO, altAt[0], glow[0])}
      {alt(P, m(FT2), Q, AMB, altAt[1], glow[1])}
      {alt(R, m(FT3), Q, BLU, altAt[2], glow[2])}
      <Lbl p={lab(M1, 0, 0)} text="12" color={VIO} size={size} pill o={ease(f, altAt[0] + 10, 8)} />
      <Lbl p={lab(M2, 0, 0)} text="15" color={AMB} size={size} pill o={ease(f, altAt[1] + 10, 8)} />
      <Lbl p={[m(FT3)[0] - size * 1.5, m(FT3)[1] + 0.3 * (R[1] - m(FT3)[1])]} text={hLabel} color={BLU} size={size} pill o={ease(f, altAt[2] + 10, 8)} />
    </g>
  );
};

const Ex3Board: React.FC<{ scene: Scene; pause?: boolean }> = ({ scene, pause }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => (pause ? -100 : at(scene, i, x));
  const chips: ChipState[] = ['23', '52', '53', '54', '59'].map((label, i) => ({ label, start: t(2, 0.35 + 0.1 * i) }));
  return (
    <>
      <Stage>
        <Tri3 o={[110, 720]} k={100} size={54} drawAt={t(0, 0.1)} altAt={[t(0, 0.6), t(0, 0.8), t(1, 0.3)]} />
      </Stage>
      <Say x={700} y={310} w={780} size={46} start={t(0, 0.55)}>Two altitudes are <span style={{ color: VIO }}>12</span> and <span style={{ color: AMB }}>15</span>. The third is a whole number <span style={{ color: BLU }}>h</span>.</Say>
      <Say x={700} y={235} w={1000} size={54} weight={900} start={t(2, 0.0)}>How many values can <span style={{ color: BLU }}>h</span> have?</Say>
      <Chips x={760} y={140} items={chips} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};
export const Ex3: SceneComponent = ({ scene }) => <Ex3Board scene={scene} />;
export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Ex3Board scene={scene} pause />
    <Countdown scene={scene} seconds={5} x={1640} y={650} tick={TICK} />
  </>
);

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const pl = (i: number, a: number, b: number) => ease(f, t(i, a), 6) * (1 - ease(f, t(i, b), 6));
  const g0 = (i: number) => Math.max(ease(f, t(0, 0.3), 6) * (1 - ease(f, t(0, 0.8), 6)), pl(1, 0.1 + i * 0.13, 0.2 + i * 0.13));
  const glow: [number, number, number] = [g0(0), g0(1), g0(2)];
  const A_OUT = t(5, 0.0);
  const B_OUT = t(9, 0.0);
  const sz = 54;
  const chips: ChipState[] = [
    { label: '23', start: t(9, 0.05), dim: t(12, 0.15) },
    { label: '52', start: t(9, 0.05), dim: t(10, 0.05) },
    { label: '53', start: t(9, 0.05), right: t(9, 0.62) },
    { label: '54', start: t(9, 0.05), dim: t(10, 0.45) },
    { label: '59', start: t(9, 0.05), dim: t(11, 0.1) },
  ];
  const tags: Record<number, { text: string; start: number; dy?: number }> = {
    0: { text: 'rule on altitudes', start: t(12, 0.2) },
    1: { text: '59 − 7: forgot an end', start: t(10, 0.12) },
    3: { text: 'h = 60: flat', start: t(10, 0.7) },
    4: { text: 'no lower limit', start: t(11, 0.15) },
  };
  const strawO = ease(f, t(4, 0.25), 8) * (1 - ease(f, t(7, 0.0), 8));
  const SX = 700;
  const part = 70;
  const pageA = 1 - ease(f, A_OUT, 10);
  const win53 = t(9, 0.62);
  const flatO = ease(f, t(10, 0.4), 10) * (1 - ease(f, t(11, 0.0), 8));
  const mS = sMap(1020, 470, 60);
  return (
    <>
      <Chime at={t(9, 0.97)} />
      <Sfx at={win53} src={SFX.riser} volume={0.2} />
      <Stage>
        <Tri3 o={[100, 420]} k={60} size={40} drawAt={-60} altAt={[-50, -50, -50]} glow={glow} hLabel="h" />
        {/* three straws in parts */}
        <g opacity={strawO}>
          <Straw p={[SX, 695]} q={[SX + 5 * part, 695]} color={VIO} hinge={false} o={ease(f, t(4, 0.28), 8)} />
          <Straw p={[SX, 745]} q={[SX + 4 * part, 745]} color={AMB} hinge={false} o={ease(f, t(4, 0.52), 8)} />
          <Straw p={[SX, 795]} q={[SX + 3.4 * part, 795]} color={BLU} hinge={false} dash o={ease(f, t(4, 0.74), 8)} />
        </g>
        {flatO > 0 && (
          <g opacity={flatO}>
            <Straw p={[1020, 505]} q={[1320, 505]} color={VIO} hinge={false} />
            <Straw p={[1020, 450]} q={[1260, 450]} color={AMB} hinge={false} />
            <Straw p={[1260, 450]} q={[1320, 450]} color={BLU} hinge={false} dash />
            <Lbl p={[1140, 410]} text="4" color={AMB} size={42} />
            <Lbl p={[1290, 410]} text="1" color={BLU} size={42} />
            <Lbl p={[1170, 552]} text="5" color={VIO} size={42} />
          </g>
        )}
      </Stage>
      <div style={{ opacity: strawO }}>
        <Say x={SX + 5 * part + 30} y={669} w={400} size={44} start={t(4, 0.28)} color={VIO}>5 parts</Say>
        <Say x={SX + 4 * part + 30} y={719} w={400} size={44} start={t(4, 0.52)} color={AMB}>4 parts</Say>
        <Say x={SX + 3.4 * part + 30} y={769} w={500} size={44} start={t(4, 0.74)} color={BLU}>60/h parts</Say>
      </div>
      {/* page A */}
      <Tag x={640} y={125} start={t(0, 0.4)} out={A_OUT} color={BLU} size={42}>rule = sides, we know altitudes</Tag>
      <Eq x={640} y={205} start={t(1, 0.25)} out={A_OUT} tex={`\\text{side} \\times \\text{altitude} = 2 \\times \\text{area}`} size={sz} />
      <Eq x={640} y={285} start={t(2, 0.2)} out={A_OUT} tex={`2 \\times \\text{area} = 60 \\text{ parts}`} size={sz} />
      <Tag x={1300} y={292} start={t(2, 0.55)} out={A_OUT} color={C.muted} size={36}>12 and 15 both go into 60</Tag>
      <Eq x={640} y={365} start={t(3, 0.25)} out={A_OUT} tex={`\\text{side} = \\dfrac{60}{\\text{altitude}}`} size={sz} />
      <TokRow x={640} y={510} size={sz} out={A_OUT} toks={toks(f, [[`\\dfrac{60}{12} = ${tA('5')}`, t(4, 0.12)], ['\\quad', t(4, 0.12)], [`\\dfrac{60}{15} = ${tB('4')}`, t(4, 0.36)], ['\\quad', t(4, 0.36)], [`\\dfrac{60}{${tX('h')}}`, t(4, 0.62)]])} />
      <div style={{ display: 'none' }}>{pageA}</div>
      {/* page B */}
      <Tag x={640} y={105} start={t(5, 0.3)} out={B_OUT} color={VIO} size={42}>scaling keeps the rule</Tag>
      <Eq x={640} y={205} start={t(6, 0.3)} out={B_OUT} tex={`${tA('5')} - ${tB('4')} < \\dfrac{60}{${tX('h')}} < ${tA('5')} + ${tB('4')}`} size={sz} />
      <Eq x={640} y={345} start={t(6, 0.88)} out={B_OUT} tex={`1 < \\dfrac{60}{${tX('h')}} < 9`} size={sz} />
      <TokRow x={640} y={485} size={sz} out={B_OUT} toks={toks(f, [[`\\dfrac{60}{${tX('h')}} < 9`, t(7, 0.12)], ['\\Rightarrow h > \\dfrac{60}{9} \\approx 6.7', t(7, 0.45)], ['\\Rightarrow h \\ge 7', t(7, 0.82)]])} />
      <TokRow x={640} y={625} size={sz} out={B_OUT} toks={toks(f, [[`\\dfrac{60}{${tX('h')}} > 1`, t(8, 0.12)], ['\\Rightarrow h < 60', t(8, 0.45)], ['\\Rightarrow h \\le 59', t(8, 0.85)]])} />
      {/* page C */}
      <Chips x={640} y={190} items={chips} tags={tags} />
      <TokRow x={640} y={620} size={72} toks={toks(f, [['59 - 7 + 1 =', t(9, 0.18)], ['53', win53, C.green]])} />
      <Tag x={1360} y={440} start={t(10, 0.72)} out={t(11, 0.0)} color={RED} size={38}>h = 60: flat</Tag>
      <Eq x={640} y={520} start={t(12, 0.1)} tex={`{\\color{#ef4343}15 - 12 < h < 15 + 12}`} size={56} />
      <Mk x={1420} y={532} ok={false} start={t(12, 0.4)} />
      <Confetti x={1065} y={225} start={t(9, 0.97)} seed={4} />
    </>
  );
};

void tint;
void tB;
void tC;
