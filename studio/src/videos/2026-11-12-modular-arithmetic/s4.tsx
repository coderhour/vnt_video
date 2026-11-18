import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Clock, StepTicks, ang, walk } from './clock';
import { A, BLU, Eq, GRN, Mk, Say, Tag, TokRow, VIO, pm, tBig, tExp, tMod, tRed, tRem, type Tok } from './parts';

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const rad = (d: number) => (d * Math.PI) / 180;

// =====================================================================================
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, A(scene, i, t), d);
  const t6 = A(scene, 0, 0.28);
  const tg = A(scene, 0, 0.42);
  const v1 = walk(f, t6, 6, 6);
  const vg = walk(f, tg, 18, 3);
  const inL2 = f >= A(scene, 1, 0);
  const inL3 = f >= A(scene, 2, 0);
  const mo = F(f, A(scene, 2, 0.0), 14);
  const back = walk(f, A(scene, 1, 0.1), 3, 7); // 6 -> 3 (counter-clockwise)
  const spot12 = inL2 ? 6 - back : v1;
  const spot = inL3 ? (mo < 0.5 ? spot12 : f >= A(scene, 4, 0.4) ? 1 : 0) : spot12;
  const l12Out = 1 - g(2, 0.0);
  const ghostA = (
    <g opacity={0.5 * (inL2 ? 0 : g(0, 0.42)) * (1 - g(0, 0.97))}>
      <line x1={0} y1={0} x2={150 * Math.cos(rad(ang(vg, 12)))} y2={150 * Math.sin(rad(ang(vg, 12)))} stroke={VIO} strokeWidth={13} strokeLinecap="round" />
    </g>
  );
  const ghostB = (
    <g opacity={g(1, 0.2)}>
      <line x1={0} y1={0} x2={150 * Math.cos(rad(ang(9, 12)))} y2={150 * Math.sin(rad(ang(9, 12)))} stroke={C.red} strokeWidth={13} strokeLinecap="round" />
    </g>
  );
  const extra = inL2 ? ghostB : ghostA;
  const strip = (
    <div style={{ position: 'absolute', left: 940, top: 590, display: 'flex', gap: 22, alignItems: 'center', opacity: g(4, 0.0) }}>
      <Tex tex={`${tBig('2')}, ${tRem('4')}, ${tRem('1')}`} size={76} />
      <div style={{ width: 0 }} />
    </div>
  );
  const r1: Tok[] = [
    { tex: tBig('6'), show: g(0, 0.28) },
    { tex: '\\equiv', show: g(0, 0.5) },
    { tex: tBig('18'), show: g(0, 0.55) },
    { tex: pm('12'), show: g(0, 0.6) },
  ];
  return (
    <>
      <StepTicks t0={t6} n={6} per={6} />
      <Stage>
        <Clock
          cx={500}
          cy={470}
          s={1.12}
          m={12}
          m2={7}
          morph={mo}
          spot={spot}
          rings={inL3 || inL2 ? 0 : 1}
          ringV={Math.min(vg, 12)}
          trail={inL3 || inL2 ? null : [0, v1]}
          hl={inL2 && !inL3 ? [{ k: 3, o: g(1, 0.2), color: 'rgba(239,67,67,0.30)' }, { k: 9, o: g(1, 0.25), color: 'rgba(239,67,67,0.30)' }] : inL3 && f >= A(scene, 4, 0.4) ? [{ k: 1, o: g(4, 0.45) }] : []}
          extra={inL3 ? null : extra}
        />
      </Stage>
      <div style={{ opacity: l12Out }}>
        <TokRow x={940} y={140} toks={r1} size={84} />
        <Mk x={1730} y={165} ok start={A(scene, 0, 0.68)} />
        <Eq x={940} y={285} start={A(scene, 0, 0.82)} tex={`${tBig('6')} \\xrightarrow{\\ \\div 2\\ } 3`} size={76} />
        <Eq x={1300} y={285} start={A(scene, 0, 0.9)} tex={`${tBig('18')} \\xrightarrow{\\ \\div 2\\ } 9`} size={76} />
        <Eq x={940} y={440} start={A(scene, 1, 0.12)} tex={tRed('3 \\not\\equiv 9 \\pmod{12}')} size={84} />
        <Mk x={1790} y={445} ok={false} start={A(scene, 1, 0.45)} />
        <Tag x={940} y={610} start={A(scene, 1, 0.62)} color={C.red} size={64}>÷ breaks it</Tag>
      </div>
      <Eq x={940} y={140} start={A(scene, 2, 0.35)} tex={tRed(`2^{9} \\overset{?}{\\equiv} 2^{2}`)} size={78} />
      <Tag x={1400} y={150} start={A(scene, 2, 0.8)} color={C.red} size={46}>9 − 7</Tag>
      <Eq x={940} y={265} start={A(scene, 3, 0.1)} tex={`2^{9} = 512 \\equiv ${tRem('1')}`} size={72} />
      <Eq x={940} y={375} start={A(scene, 3, 0.55)} tex={`2^{2} = ${tRem('4')}`} size={72} />
      <Eq x={940} y={485} start={A(scene, 3, 0.88)} tex={tRed('1 \\ne 4')} size={72} />
      <Mk x={1180} y={500} ok={false} start={A(scene, 3, 0.9)} />
      {strip}
      <div style={{ position: 'absolute', left: 940, top: 680, width: 330, height: 24, borderLeft: `7px solid ${C.amber}`, borderRight: `7px solid ${C.amber}`, borderBottom: `7px solid ${C.amber}`, borderRadius: '0 0 14px 14px', opacity: g(4, 0.1) }} />
      <div style={{ position: 'absolute', left: 1290, top: 650, fontSize: 64, fontWeight: 900, color: C.amber, opacity: g(4, 0.1) }}>3</div>
      <Eq x={940} y={730} start={A(scene, 4, 0.45)} tex={`9 = ${tExp('3')} \\times 3 + ${tRem('0')} \\Rightarrow \\text{last spot: } ${tRem('1')}`} size={58} />
          </>
  );
};

// =====================================================================================
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, A(scene, i, t), d);
  const R = 250;
  const a0 = rad(ang(0, 7));
  const a6 = rad(ang(6, 7));
  const rr = R + 46;
  const lab = g(0, 0.12);
  const arrow = (
    <g opacity={g(0, 0.05, 14)}>
      <path d={`M ${rr * Math.cos(a0)} ${rr * Math.sin(a0)} A ${rr} ${rr} 0 0 0 ${rr * Math.cos(a6)} ${rr * Math.sin(a6)}`} fill="none" stroke={C.amber} strokeWidth={9} strokeLinecap="round" />
      <path d={`M ${rr * Math.cos(a6) + 28 * Math.cos(a6 + 1.9)} ${rr * Math.sin(a6) + 28 * Math.sin(a6 + 1.9)} L ${rr * Math.cos(a6)} ${rr * Math.sin(a6)} L ${rr * Math.cos(a6) + 28 * Math.cos(a6 - 0.9)} ${rr * Math.sin(a6) + 28 * Math.sin(a6 - 0.9)}`} fill="none" stroke={C.amber} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      <text x={(R + 100) * Math.cos(a6 - 0.12)} y={(R + 100) * Math.sin(a6 - 0.12)} fill={C.amber} opacity={lab} fontSize={60} fontWeight={900} textAnchor="middle" dominantBaseline="central">−1</text>
    </g>
  );
  return (
    <>
      <StepTicks t0={A(scene, 0, 0.1)} n={1} per={10} />
      <Stage>
        <Clock cx={560} cy={490} s={1.1} m={7} spot={6 + 7 * 0 - 6 * (1 - walk(f, A(scene, 0, 0.1), 1, 10)) + 0} extra={arrow} hl={[{ k: 6, o: g(0, 0.2), color: 'rgba(245,159,10,0.30)' }]} />
      </Stage>
      <Eq x={1000} y={250} start={A(scene, 0, 0.5)} tex={`${tRem('6')} \\equiv ${tRem('-1')} ${pm('7')}`} size={92} />
      <Eq x={1000} y={470} start={A(scene, 1, 0.1)} tex={`${tBig('6')}^{${tExp('100')}} \\equiv (${tRem('-1')})^{${tExp('100')}} = ${f >= A(scene, 1, 0.8) ? tRem('1') : '\\color{transparent}1'}`} size={84} />
    </>
  );
};

// =====================================================================================
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, A(scene, i, t), d);
  const toks: Tok[] = [
    { tex: tBig('a'), show: g(0, 0.1) },
    { tex: '\\equiv', show: g(0, 0.14) },
    { tex: tRem('b'), show: g(0, 0.18) },
    { tex: pm('m'), show: g(0, 0.22) },
  ];
  const cards: [string, string][] = [
    [`${tBig('2025')}^{${tExp('2026')}}`, 'shrink the base'],
    [`${tExp('n')}^2+${tExp('n')}+1`, 'remainder table'],
    [`3^{${tExp('n')}}+${tBig('n')}^3`, 'two cycles'],
  ];
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 130, width: 1800, height: 700, background: C.card, borderRadius: 40, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <Stage>
        <Clock cx={340} cy={400} s={0.62} m={12} spot={3} hl={[{ k: 3, o: g(0, 0.1) }]} />
      </Stage>
      <TokRow x={700} y={170} toks={toks} size={110} />
      <Say x={700} y={330} start={A(scene, 0, 0.28)} size={56} w={1100}>
        = same spot on an <span style={{ color: VIO }}>m</span>-hour clock
      </Say>
      <Tag x={700} y={440} start={A(scene, 0, 0.62)} color={C.green} size={60}>+ − × ✓</Tag>
      <Tag x={1100} y={440} start={A(scene, 0, 0.88)} color={C.red} size={60}>÷ ✗</Tag>
      {cards.map(([tex, txt], i) => {
        const o = g(1, 0.0 + i * 0.12);
        return (
          <div key={i} style={{ position: 'absolute', left: 100 + i * 590, top: 640, width: 560, height: 150, background: '#f1efff', border: `4px solid ${VIO}`, borderRadius: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
            <Tex tex={tex} size={56} />
            <div style={{ fontSize: 42, fontWeight: 900, color: VIO }}>{txt}</div>
          </div>
        );
      })}
      <SignOff start={A(scene, 1, 0.62)} text="Keep exploring!" />
    </>
  );
};
void [BLU, GRN, tMod];
