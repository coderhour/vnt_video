import { useCurrentFrame } from 'remotion';
import { type SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { Chip, Cross, Eq, F, GRN, MUT, OK, RED, T, Tick, Tx, TrapCard, Verdict, mk } from './kit';

const colX = (i: number) => 470 + i * 225;

/** One candidate column of the Solution 2 table: smaller number, its partner, their LCM. */
const Col: React.FC<{ i: number; cand: string; cs: number; partner: string; ps: number; lcm?: string; ls?: number; bad?: number; good?: number }> = ({ i, cand, cs, partner, ps, lcm, ls, bad, good }) => {
  const f = useCurrentFrame();
  const o = F(f, cs, 12);
  if (o <= 0) return null;
  const kb = bad === undefined ? 0 : F(f, bad, 10);
  const kg = good === undefined ? 0 : F(f, good, 10);
  const cell = (t: string | undefined, s: number | undefined, c = C.ink) => (
    <div style={{ height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, color: c, opacity: s === undefined ? 0 : F(f, s, 10) }}>{t}</div>
  );
  return (
    <div style={{ position: 'absolute', left: colX(i), top: 455, width: 200, height: 250, background: kb > 0.5 ? '#f6e3e3' : '#fff', borderRadius: 24, border: `5px solid ${kg > 0 ? OK : kb > 0.5 ? RED : 'transparent'}`, boxShadow: kg > 0 ? `0 0 0 ${8 * kg}px rgba(33,196,93,0.35)` : '0 4px 14px rgba(30,40,80,0.08)', opacity: o }}>
      {cell(cand, cs, kb > 0.5 ? MUT : C.ink)}
      {cell(partner, ps, kb > 0.5 ? MUT : C.ink)}
      {cell(lcm, ls, kg > 0 ? OK : kb > 0.5 ? MUT : C.ink)}
      {kb > 0 && <div style={{ position: 'absolute', right: -16, top: -22, opacity: kb }}><Cross size={52} /></div>}
      {kg > 0 && <div style={{ position: 'absolute', right: -16, top: -22, opacity: kg }}><Tick size={52} /></div>}
    </div>
  );
};

export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w } = mk(scene);
  const out4 = w(4, 'out');
  const out5 = w(5, 'out');
  const lab = w(3, 'from');
  const not2 = w(2, 'not');
  return (
    <>
      <Eq x={160} y={138} box edge={GRN} parts={[['\\text{both are factors of}', w(0, 'both', 1)], ['180', w(0, 'one')]]} size={52} />
      <Eq x={160} y={258} parts={[[`30 \\;${T}`, w(1, 'thirty', 0)], ['30', w(1, 'thirty', 1)], ['= 900', w(1, 'nine')]]} size={56} />
      <Eq x={1000} y={258} parts={[['\\text{smaller} \\le', w(1, 'smaller')], ['30', w(1, 'thirty', 2)]]} size={56} />
      <Eq x={160} y={350} parts={[[`9 \\;${T}`, w(2, 'nine')], ['100 = 900', w(2, 'one')]]} size={56} />
      <div style={{ position: 'absolute', left: 660, top: 357, opacity: F(f, not2, 10) }}><Cross size={56} /></div>
      <Eq x={1000} y={350} parts={[['\\text{smaller} \\ge', w(2, 'least')], ['10', w(2, 'ten', 0)]]} size={56} />
      {(['smaller', 'partner', 'LCM'] as const).map((t, r) => (
        <Tx key={t} x={160} y={465 + r * 80} start={lab} size={48} weight={800} color={MUT} w={290}>{t}</Tx>
      ))}
      <Col i={0} cand="10" cs={w(3, 'ten', 1)} partner="90" ps={w(5, 'ninety', 0)} lcm="90" ls={w(5, 'ninety', 1)} bad={out5} />
      <Col i={1} cand="12" cs={w(3, 'twelve')} partner="75" ps={w(4, 'seventy-five')} bad={out4} />
      <Col i={2} cand="15" cs={w(3, 'fifteen')} partner="60" ps={w(5, 'sixty', 0)} lcm="60" ls={w(5, 'sixty', 1)} bad={out5} />
      <Col i={3} cand="18" cs={w(3, 'eighteen')} partner="50" ps={w(4, 'fifty')} bad={out4} />
      <Col i={4} cand="20" cs={w(3, 'twenty')} partner="45" ps={w(6, 'forty-five')} lcm="180" ls={w(6, 'one')} good={w(6, 'same')} />
      <Col i={5} cand="30" cs={w(3, 'thirty', 1)} partner="30" ps={w(5, 'thirty', 1)} lcm="30" ls={w(5, 'thirty', 2)} bad={out5} />
      <Chip x={160} y={730} start={w(7, 'pick')} size={50}>Small numbers: list the pairs</Chip>
      <Chip x={1000} y={730} start={w(7, 'with')} size={50}>Big numbers: find <span style={{ color: GRN }}>g</span> first</Chip>
    </>
  );
};

// ---------------------------------------------------------------- traps
export const Traps: SceneComponent = ({ scene }) => {
  const { L, w } = mk(scene);
  return (
    <>
      <TrapCard x={140} y={160} w={1640} h={124} letter="A" val="45" start={L(0, 0.02)} valStart={w(0, 'forty-five')} struck={w(0, 'question')}>
        <Tx x={330} y={34} start={w(0, 'just')} size={50} weight={900} color={RED} w={1250}>just the larger number, not the sum</Tx>
      </TrapCard>
      <TrapCard x={140} y={310} w={520} h={480} letter="B" val="55" start={L(1, 0.03)} valStart={w(1, 'fifty-five')} struck={w(2, 'need')}>
        <Eq x={24} y={115} parts={[[`27 \\;+`, w(1, 'twenty-seven')], ['28', w(1, 'twenty-eight')], ['= 55', w(1, 'twenty-eight') + 10]]} size={52} />
        <Eq x={24} y={190} parts={[[`27 ${T} 28 =`, w(1, 'product')], ['756', w(1, 'seven')]]} size={52} />
        <Eq x={24} y={265} parts={[['756', w(2, 'biggest')], ['< 900', w(2, 'nine')]]} size={52} />
        <Verdict x={24} y={340} start={w(2, 'need')} size={48}>too small</Verdict>
      </TrapCard>
      <TrapCard x={700} y={310} w={520} h={480} letter="D" val="185" start={L(3, 0.03)} valStart={w(3, 'one')} struck={w(3, 'not')}>
        <Eq x={24} y={120} parts={[['180 \\;+', w(3, 'lcm')], ['5', w(3, 'gcf')], ['= 185', w(3, 'gcf') + 10]]} size={52} />
        <Verdict x={24} y={210} start={w(3, 'not')} size={48}>not the pair</Verdict>
      </TrapCard>
      <TrapCard x={1260} y={310} w={520} h={480} letter="E" val="225" start={L(4, 0.03)} valStart={w(4, 'two')} struck={w(4, 'added')}>
        <Eq x={24} y={120} parts={[['45 \\;+', w(4, 'forty-five')], ['180', w(4, 'lcm')], ['= 225', w(4, 'lcm') + 10]]} size={52} />
        <Verdict x={24} y={210} start={w(4, 'added')} size={48}>not 20 + 45</Verdict>
      </TrapCard>
    </>
  );
};
