import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import type { Pt } from '../../lib/grid';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { AngMark, FigF, RtMark, lerpP, mid, pul, type V } from './figs';
import { AMB, GRN, Lbl, Mk, Seg, Tag, TokRow, VIO, a2, v1, view } from './parts';
import { CARD_TEX, CardBox, PX } from './s1';
import { E1Fig, E1M } from './s2';

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const poly = (ps: Pt[]) => ps.map((p) => p.join(',')).join(' ');

// =====================================================================================
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, at(scene, i, t), d);
  const m = E1M;
  const A = m([0, 6]);
  const B = m([0, 0]);
  const Cc = m([8, 0]);
  const cen: Pt = [(A[0] + B[0] + Cc[0]) / 3, (A[1] + B[1] + Cc[1]) / 3];
  void cen;
  const l3: Pt = [mid(B, m([3, 0]))[0], B[1] + 74];
  const l5: Pt = [mid(m([3, 0]), Cc)[0], B[1] + 74];
  const l6: Pt = [A[0] - 62, mid(A, B)[1]];
  const mAC = mid(A, Cc);
  const lAC: Pt = [mAC[0] + 0.6 * 56, mAC[1] - 0.8 * 56];
  const links = g(1, 0.5);
  const links2 = links * (1 - g(2, 0.0));
  const p5 = pul(f, at(scene, 2, 0.35), at(scene, 2, 0.85));
  const figO = 1 - g(5, 0.0, 12);
  const figIn = g(0, 0.05, 14);
  const minis = g(5, 0.2, 14);
  const wrongTwo = g(3, 0.5, 8);
  const rowsOut1 = at(scene, 3, 0.0);
  // minis (trap three): B=(cx-220,700) C=(cx+220,700) A=(cx-60,280)
  const mini = (cx: number): { A: Pt; B: Pt; C: Pt } => ({ A: [cx - 60, 270], B: [cx - 230, 690], C: [cx + 230, 690] });
  const cxs = [330, 960, 1590];
  const M1 = mini(cxs[0]);
  const M2 = mini(cxs[1]);
  const M3 = mini(cxs[2]);
  const abL = Math.hypot(M3.A[0] - M3.B[0], M3.A[1] - M3.B[1]);
  const acL = Math.hypot(M3.A[0] - M3.C[0], M3.A[1] - M3.C[1]);
  const D3: Pt = lerpP(M3.B, M3.C, abL / (abL + acL));
  const H1: Pt = [M1.A[0], M1.B[1]];
  const X2: Pt = [M2.B[0] + 0.78 * (M2.C[0] - M2.B[0]), M2.B[1]];
  const mt = (M: { A: Pt; B: Pt; C: Pt }) => (
    <>
      <polygon points={poly([M.A, M.B, M.C])} fill="none" stroke="#6b7385" strokeWidth={7} strokeLinejoin="round" />
      <Lbl p={[M.A[0], M.A[1] - 46]} text="A" size={50} />
      <Lbl p={[M.B[0] - 44, M.B[1] + 30]} text="B" size={50} />
      <Lbl p={[M.C[0] + 44, M.C[1] + 30]} text="C" size={50} />
    </>
  );
  // arcs at A given angle in px space: use AngMark with an identity-like map (y up): map = p -> p
  const idm = (p: V): Pt => [p[0], p[1]];
  const up = (p: Pt): V => [p[0], -p[1]]; // pixel -> maths (y flipped) so AngMark's flip lands back on the pixel
  const idm2 = (p: V): Pt => [p[0], -p[1]];
  void idm;
  const arcAt = (v: Pt, p: Pt, q: Pt, r: number, col: string, w = 8, tick = false) => <AngMark m={idm2} v={up(v)} p={up(p)} q={up(q)} r={r} color={col} w={w} tick={tick} />;
  return (
    <>
      <Stage>
        <g opacity={figIn * figO}>
          <E1Fig
            c={{ ab: 1, bd: 1, ac: 1, dc: 1 }}
            n3={1}
            n5={1}
            n6={1}
            q={1}
            acText="?"
            pulse={{ ac: p5, dc: p5 }}
          />
          {/* crossed colour links (3 -> AC, 5 -> 6) */}
          <g opacity={links2} stroke={C.red} strokeWidth={7} strokeDasharray="14 10" strokeLinecap="round">
            <line x1={l3[0]} y1={l3[1] - 34} x2={lAC[0] - 8} y2={lAC[1] + 30} />
            <line x1={l5[0]} y1={l5[1] - 34} x2={l6[0] + 40} y2={l6[1] + 30} />
          </g>
        </g>
        {minis > 0 && (
          <g opacity={minis}>
            {mt(M1)}
            <line x1={M1.A[0]} y1={M1.A[1]} x2={H1[0]} y2={H1[1]} stroke={C.blue} strokeWidth={7} strokeDasharray="14 10" strokeLinecap="round" />
            <RtMark at={H1} toward={M1.A} along={M1.C} s={26} />
            {arcAt(M1.A, M1.B, H1, 70, C.red, 8)}
            {arcAt(M1.A, H1, M1.C, 100, C.red, 8)}
            {mt(M2)}
            <line x1={M2.A[0]} y1={M2.A[1]} x2={X2[0]} y2={X2[1]} stroke={C.red} strokeWidth={7} strokeLinecap="round" />
            {arcAt(M2.A, M2.B, X2, 70, C.red, 8)}
            {arcAt(M2.A, X2, M2.C, 110, C.red, 8)}
          </g>
        )}
        <g opacity={g(6, 0.1, 14)}>
          {mt(M3)}
          <Seg a={M3.A} b={lerpP(M3.A, D3, g(6, 0.15, 24))} color={GRN} w={7} />
          {arcAt(M3.A, M3.B, D3, 80, GRN, 8, true)}
          {arcAt(M3.A, D3, M3.C, 80, GRN, 8, true)}
          <Lbl p={[D3[0] + 40, D3[1] + 34]} text="D" size={50} />
        </g>
      </Stage>
      {/* trap one */}
      <TokRow
        x={PX}
        y={250}
        size={52}
        out={rowsOut1 + 4}
        toks={[
          { tex: `\\dfrac{${v1('3')}}{${a2('5')}}`, show: g(1, 0.22) },
          { tex: `= \\dfrac{${a2('AC')}}{${v1('6')}}`, show: g(1, 0.42) },
          { tex: `\\Rightarrow\\; ${'{\\color{#ef4343}'}AC = \\dfrac{18}{5}}`, show: g(1, 0.74) },
        ]}
      />
      <Mk x={PX + 680} y={290} ok={false} start={at(scene, 1, 0.88)} out={rowsOut1 + 4} />
      <TokRow x={PX} y={415} size={52} out={at(scene, 3, 0.0)} toks={[{ tex: `{\\color{#21c45d}\\dfrac{3}{5} = \\dfrac{6}{AC} \\Rightarrow AC = 10}`, show: g(2, 0.12) }]} />
      <Mk x={PX + 690} y={440} ok start={at(scene, 2, 0.3)} out={at(scene, 3, 0.0)} />
      <Tag x={PX} y={590} start={at(scene, 2, 0.45)} out={at(scene, 3, 0.0)} color={AMB} size={46}>longer side ↔ longer piece</Tag>
      {/* trap two */}
      <TokRow x={PX} y={230} size={64} toks={[{ tex: `{\\color{#ef4343}6 = 3 + 3}`, show: g(3, 0.12) }]} out={at(scene, 5, 0.0)} />
      <TokRow x={PX} y={340} size={64} toks={[{ tex: `{\\color{#ef4343}AC = 5 + 3 = 8}`, show: g(3, 0.55) }]} out={at(scene, 5, 0.0)} />
      <Mk x={PX + 560} y={355} ok={false} start={at(scene, 3, 0.9)} out={at(scene, 5, 0.0)} />
      {wrongTwo > 0 && null}
      <TokRow
        x={PX}
        y={470}
        size={72}
        out={at(scene, 5, 0.0)}
        toks={[
          { tex: `{\\color{#21c45d}\\times 2}`, show: g(4, 0.35) },
          { tex: `\\text{not}`, show: g(4, 0.55) },
          { tex: `{\\color{#ef4343}+3}`, show: g(4, 0.62), strike: g(4, 0.72) },
        ]}
      />
      {/* trap three tags */}
      <Tag x={cxs[0] - 170} y={760} start={at(scene, 5, 0.35)} color={C.red} size={44}>not a bisector</Tag>
      <Tag x={cxs[1] - 170} y={760} start={at(scene, 5, 0.7)} color={C.red} size={44}>not a bisector</Tag>
      <Tag x={cxs[2] - 250} y={760} start={at(scene, 6, 0.4)} color={C.green} size={44}>cut the ANGLE in half</Tag>
      <Mk x={cxs[0] - 27} y={170} ok={false} start={at(scene, 5, 0.35)} />
      <Mk x={cxs[1] - 27} y={170} ok={false} start={at(scene, 5, 0.7)} />
      <Mk x={cxs[2] - 27} y={170} ok start={at(scene, 6, 0.4)} />
    </>
  );
};

// =====================================================================================
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const m = view(150, 640, 75);
  const reminders = ['1: find a side', '2: another corner', '3: twice in a row'];
  const rt = [0.25, 0.5, 0.78];
  return (
    <>
      <Stage>
        <FigF m={m} c={{ ab: 1, bd: 1, ac: 1, dc: 1 }} />
      </Stage>
      <CardBox x={PX - 220} y={165} w={1080} h={340} o={g(1, 0.0)} border={GRN} />
      <TokRow x={PX + 80} y={190} size={104} toks={[{ tex: CARD_TEX, show: g(1, 0.05) }]} />
      <Tag x={PX - 220} y={545} start={at(scene, 0, 0.5)} color={VIO} size={46}>pairs: each piece ↔ the side it touches</Tag>
      <Tag x={PX - 220} y={630} start={at(scene, 0, 0.8)} color={GRN} size={46}>bisector of the ANGLE</Tag>
      {reminders.map((r, i) => (
        <div key={r} style={{ position: 'absolute', left: 100 + i * 590, top: 730, width: 560, textAlign: 'center', background: C.card, borderRadius: 30, padding: '20px 0', fontSize: 52, fontWeight: 900, color: [VIO, AMB, GRN][i], boxShadow: '0 6px 22px rgba(30,40,80,0.10)', opacity: g(3, rt[i]), transform: `scale(${0.9 + 0.1 * pop(f, at(scene, 3, rt[i]))})` }}>
          {r}
        </div>
      ))}
      <SignOff start={at(scene, 4, 0.6)} text="Go find a bisector!" />
    </>
  );
};

