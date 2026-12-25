import { useCurrentFrame } from 'remotion';
import { type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Factors, PChip, Slot, EDGE, CELL, P7, P11, P13 } from './bits';
import { Chip, Choices5, Eq, F, GRN, MUT, QCard, RED, TICK, Tx, VIO, mk, pulse, g, x as gx, y as gy } from './kit';

export const T = '\\times';

const Bar: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; label?: React.ReactNode; color?: string; size?: number }> = ({ x: px, y: py, w, h = 120, start, end, label, color = CELL, size = 56 }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 12) * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: px, top: py, width: w, height: h, background: color, border: `5px solid ${EDGE}`, borderRadius: 14, boxSizing: 'border-box', opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{label}</div>
  );
};

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { L } = mk(scene);
  const cut = L(0, 0.55);
  const sp = F(f, cut, 16);
  return (
    <>
      {/* one night-sky bar, then a cut into a and b (no numbers on the parts) */}
      <Bar x={260} y={380} w={1400} start={-30} end={cut} color="#dfe6fb" label="1001 nights" />
      <Bar x={260} y={380} w={560 - 10} start={cut} label="a" />
      <div style={{ position: 'absolute', left: 260 + 540 + 10 * sp, top: 380 }} />
      <Bar x={820 + 20 * sp} y={380} w={840 - 20 * sp} start={cut} label="b" />
      <div style={{ position: 'absolute', left: 810, top: 340, width: 6, height: 200 * F(f, cut - 14, 14), background: RED, borderRadius: 3, opacity: 1 - F(f, cut + 12, 10) }} />
      <QCard x={140} y={540} w={1640} size={44} start={L(1, 0)} />
      <Choices5 x={190} y={725} size={50} start={L(1, 0)} gap={26} />
      <Eq x={420} y={180} start={L(1, 0.1)} tex={'\\text{lcm}(a, b) = \\square^{2}'} size={72} />
      <Eq x={1120} y={180} start={L(1, 0.6)} tex={'\\text{gcd}(a, b) = {?}'} size={72} />
    </>
  );
};

export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { L } = mk(scene);
  const hi = [F(f, L(0, 0.55), 18), F(f, L(1, 0.35), 18), F(f, L(2, 0.35), 18)];
  const ch = [0, 1, 2, 3, 4].map((i) => (i < 3 ? 0 : 0) + pulse(f, L(3, 0.18 + i * 0.16), L(3, 0.18 + i * 0.16) + 28));
  return (
    <>
      <QCard x={140} y={170} w={1640} size={56} hi={hi} start={-30} />
      <Choices5 x={190} y={560} size={64} glow={ch} start={-30} gap={30} />
    </>
  );
};

const DotSq: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1300, top: 330, display: 'grid', gridTemplateColumns: 'repeat(6, 54px)', gap: 8, opacity: F(f, start, 12) }}>
      {Array.from({ length: 36 }, (_, i) => (
        <div key={i} style={{ width: 54, height: 54, borderRadius: 27, background: VIO, transform: `scale(${F(f, start + i * 1.2, 8)})` }} />
      ))}
    </div>
  );
};

export const Asked: SceneComponent = ({ scene }) => {
  const { L } = mk(scene);
  return (
    <>
      <QCard x={140} y={150} w={1640} size={40} start={-30} />
      <Chip x={160} y={330} start={L(0, 0.15)} size={50}><span style={{ color: GRN }}>gcd</span> biggest number that goes into both</Chip>
      <Chip x={160} y={460} start={L(0, 0.6)} size={50}><span style={{ color: VIO }}>lcm</span> smallest number both go into</Chip>
      <DotSq start={L(1, 0.35)} />
      <Eq x={1300} y={715} start={L(1, 0.5)} tex={'36 = 6 \\times 6'} size={56} />
      <Chip x={160} y={640} start={-30} size={44} color={RED} border={RED}>goal: largest gcd</Chip>
    </>
  );
};

export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={140} y={130} w={1640} size={40} start={-30} />
    <Choices5 x={190} y={300} size={44} start={-30} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.78)', transformOrigin: '960px 620px' }}>
      <Countdown scene={scene} seconds={5} x={960} y={620} tick={TICK} />
    </div>
  </>
);

export const S1Pull: SceneComponent = ({ scene }) => {
  const { L } = mk(scene);
  return (
    <>
      {/* a = g x, b = g y */}
      <Bar x={160} y={190} w={160} h={100} start={L(0, 0.1)} color={GRN} label={<span style={{ color: '#fff' }}>g</span>} />
      <Bar x={320} y={190} w={240} h={100} start={L(0, 0.35)} color="#dfe6fb" label={<span style={{ color: VIO }}>x</span>} />
      <Bar x={160} y={320} w={160} h={100} start={L(0, 0.3)} color={GRN} label={<span style={{ color: '#fff' }}>g</span>} />
      <Bar x={320} y={320} w={420} h={100} start={L(0, 0.55)} color="#dfe6fb" label={<span style={{ color: VIO }}>y</span>} />
      <Eq x={800} y={206} start={L(0, 0.4)} tex={`a = ${g} ${T} ${gx}`} size={56} />
      <Eq x={800} y={336} start={L(0, 0.65)} tex={`b = ${g} ${T} ${gy}`} size={56} />
      <Chip x={1180} y={270} start={L(1, 0.3)} size={44} color={VIO} border={VIO}>x and y share only 1</Chip>
      <Eq x={160} y={470} start={L(2, 0.15)} tex={`${g}${gx} + ${g}${gy} = 1001`} size={60} />
      <Eq x={160} y={570} start={L(2, 0.6)} tex={`${g}(${gx} + ${gy}) = 1001`} size={64} box edge={GRN} />
      <Eq x={160} y={700} parts={[['1001 =', L(3, 0.35)], [`{\\color{${P7}}7}`, L(3, 0.55)], [`${T}`, L(3, 0.55)], [`{\\color{${P11}}11}`, L(3, 0.7)], [`${T}`, L(3, 0.7)], [`{\\color{${P13}}13}`, L(3, 0.85)]]} size={68} gap={22} />
    </>
  );
};

export const S1Lcm: SceneComponent = ({ scene }) => {
  const { L } = mk(scene);
  const o = L(0, 0.55);
  return (
    <>
      <Bar x={160} y={190} w={160} h={100} start={-30} end={o} color={GRN} label={<span style={{ color: '#fff' }}>g</span>} />
      <Bar x={320} y={190} w={240} h={100} start={-30} end={o} color="#dfe6fb" label={<span style={{ color: VIO }}>x</span>} />
      <Bar x={160} y={320} w={160} h={100} start={-30} end={o} color={GRN} label={<span style={{ color: '#fff' }}>g</span>} />
      <Bar x={320} y={320} w={420} h={100} start={-30} end={o} color="#dfe6fb" label={<span style={{ color: VIO }}>y</span>} />
      <Bar x={160} y={250} w={160} h={100} start={o} color={GRN} label={<span style={{ color: '#fff' }}>g</span>} />
      <Bar x={320} y={250} w={240} h={100} start={o + 8} color="#dfe6fb" label={<span style={{ color: VIO }}>x</span>} />
      <Bar x={560} y={250} w={420} h={100} start={o + 16} color="#dfe6fb" label={<span style={{ color: VIO }}>y</span>} />
      <Eq x={160} y={480} start={L(1, 0.2)} tex={`\\text{lcm} = ${g} ${T} ${gx} ${T} ${gy} = \\square^{2}`} size={64} box edge={GRN} />
    </>
  );
};

export const S1Partner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { L } = mk(scene);
  const end2 = L(2, 0);
  const a = L(2, 0.05);
  const col2 = (k: number) => F(f, L(2, k), 10);
  return (
    <>
      <Factors x={160} y={170} toks={['36', '=', '2', '×', '2', '×', '3', '×', '3']} colors={[undefined, undefined, P7, undefined, P7, undefined, P13, undefined, P13]} pitch={100} start={L(0, 0.08)} end={end2}
        arcs={[{ a: 2, b: 4, start: L(0, 0.6) }, { a: 6, b: 8, start: L(0, 0.8), color: P13 }]} />
      <Factors x={160} y={400} toks={['1001', '=', '7', '×', '11', '×', '13']} colors={[undefined, undefined, P7, undefined, P11, undefined, P13]} pitch={170} start={L(1, 0.05)} end={end2} />
      <Chip x={160} y={560} start={L(1, 0.55)} end={end2} size={46} color={GRN} border={GRN}>one of each, so g has no repeats</Chip>
      {/* L2: a generic g with two primes p and q, and their empty partner slots */}
      <PChip x={200} y={190} p="p" start={a} color={GRN} />
      <PChip x={470} y={190} p="q" start={a + 6} color={GRN} />
      <Tx x={620} y={205} start={a} size={48} color={GRN} w={500}>primes of g</Tx>
      <Slot x={150} y={330} start={L(2, 0.35)} />
      <Slot x={420} y={330} start={L(2, 0.45)} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: col2(0.55) }}>
        <defs><marker id="ah" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill={MUT} /></marker></defs>
        <path d="M245 435 C 250 570 880 580 940 440" stroke={MUT} strokeWidth={6} fill="none" markerEnd="url(#ah)" />
        <path d="M515 435 C 520 520 1100 560 1150 440" stroke={MUT} strokeWidth={6} fill="none" markerEnd="url(#ah)" />
      </svg>
      <Bar x={880} y={320} w={150} h={110} start={L(2, 0.6)} color="#dfe6fb" label={<span style={{ color: VIO }}>x</span>} />
      <Bar x={1080} y={320} w={150} h={110} start={L(2, 0.7)} color="#dfe6fb" label={<span style={{ color: VIO }}>y</span>} />
      <Eq x={160} y={650} start={L(2, 0.75)} tex={'\\text{each prime of } g \\text{ needs a partner in } x \\text{ or } y'} size={46} />
      <span style={{ display: 'none', color: C.ink }} />
    </>
  );
};
