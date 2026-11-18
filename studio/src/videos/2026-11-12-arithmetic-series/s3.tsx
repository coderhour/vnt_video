import { useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, BLU, Chime, Eq, GRN, PINK, VIO, tA1, tAn, tN, tR, tS } from './parts';
import { BASE, F, NthCard, PALE_PINK, PillTag, SLATE, Stair, SumCard, T } from './stair';
import { HS1 } from './s1';

const Title: React.FC<{ start: number; out?: number; children: React.ReactNode }> = ({ start, out, children }) => (
  <PillTag x={200} y={130} start={start} out={out} color={C.ink} size={64}>
    {children}
  </PillTag>
);

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o1 = 1 - F(f, at(scene, 1, 0.0), 8);
  const strike = F(f, at(scene, 0, 0.5), 10);
  const hop = F(f, at(scene, 0, 0.78), 14);
  const o2 = F(f, at(scene, 1, 0.0), 8) * (1 - F(f, at(scene, 3, 0.0), 8));
  const o3 = F(f, at(scene, 3, 0.0), 8);
  const wrongFade = 1 - 0.88 * F(f, at(scene, 5, 0.0), 10);
  return (
    <>
      <Chime at={at(scene, 5, 0.97)} />
      {/* Trap 1 */}
      <div style={{ opacity: o1 }}>
        <Title start={at(scene, 0, 0.0)}>Trap 1: n steps, not n − 1</Title>
        <div style={{ position: 'absolute', left: 300, top: 260, whiteSpace: 'nowrap', opacity: F(f, at(scene, 0, 0.3), 10) }}>
          <Tex tex={`{\\color{#ef4343}7 + ${tN('20')} \\times 4 = 87}`} size={104} />
          <span style={{ position: 'absolute', left: 0, top: '52%', height: 9, width: `${strike * 100}%`, background: C.red, borderRadius: 5 }} />
        </div>
        <Stage>
          <line x1={420} y1={700} x2={1500} y2={700} stroke={SLATE} strokeWidth={7} strokeLinecap="round" />
          <g opacity={F(f, at(scene, 0, 0.65), 10)}>
            <rect x={692} y={560} width={16} height={140} rx={3} fill={SLATE} />
            <T x={700} y={485} text="83" size={104} color={GRN} />
            <T x={700} y={762} text="20th" size={64} color={VIO} />
            <T x={830} y={762} text="✓" size={72} color={C.green} />
          </g>
          <g opacity={hop}>
            <rect x={1232} y={560} width={16} height={140} rx={3} fill={SLATE} />
            <T x={1240} y={485} text="87" size={104} color={C.red} />
            <T x={1240} y={762} text="21st" size={64} color={VIO} />
            <path d="M 800 510 Q 970 400 1140 510" fill="none" stroke={AMB} strokeWidth={9} strokeLinecap="round" />
            <T x={970} y={436} text="+4" size={64} color={AMB} />
          </g>
        </Stage>
      </div>
      {/* Trap 2: gaps vs terms */}
      <div style={{ opacity: o2 }}>
        <Title start={at(scene, 1, 0.05)}>Trap 2: gaps vs terms</Title>
        <Eq x={300} y={250} start={at(scene, 1, 0.62)} tex={`4,\\ 7,\\ 10,\\ \\ldots,\\ 31`} size={104} />
        <Eq x={300} y={420} start={at(scene, 2, 0.17)} tex={`31 - 4 = 27`} size={84} />
        <Eq x={300} y={530} start={at(scene, 2, 0.52)} tex={`27 \\div 3 = 9\\ {\\color{#f59f0a}\\text{steps}}`} size={84} />
        <Eq x={300} y={640} start={at(scene, 2, 0.84)} tex={`9 + 1 = ${tN('10')}\\ \\checkmark`} size={84} />
        <div style={{ position: 'absolute', left: 1050, top: 645, display: 'flex', alignItems: 'center', gap: 16, fontSize: 60, fontWeight: 900, color: C.red, opacity: F(f, at(scene, 2, 0.95), 8), whiteSpace: 'nowrap' }}>
          <span style={{ textDecoration: 'line-through' }}>9 numbers</span>
          <span style={{ fontSize: 72 }}>✗</span>
        </div>
      </div>
      {/* Trap 3 */}
      <div style={{ opacity: o3 }}>
        <Title start={at(scene, 3, 0.1)}>Trap 3: wrong shortcut</Title>
        <Eq x={300} y={225} start={at(scene, 3, 0.55)} tex="2 + 4 + 6 + \cdots + 20" size={104} />
        <div style={{ opacity: wrongFade }}>
          <Eq x={300} y={370} start={at(scene, 4, 0.42)} tex={`${tR('\\dfrac{20 \\times 21}{2} = 210')}`} size={76} />
          <PillTag x={1280} y={450} start={at(scene, 4, 0.8)} color={VIO} size={56}>only 10 terms</PillTag>
        </div>
        <Eq x={300} y={520} start={at(scene, 5, 0.38)} tex={`${tA1('2')} + ${tAn('20')} = 22`} size={60} />
        <Eq x={300} y={612} start={at(scene, 5, 0.74)} tex={`\\dfrac{${tN('10')} \\times 22}{2} = ${tS('110')}\\ \\checkmark`} size={68} />
      </div>
    </>
  );
};

export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rect = F(f, at(scene, 1, 0.3));
  const rem = ['20th term: 19 steps', 'Mean = halfway', 'Rows of three'];
  return (
    <>
      <NthCard x={220} y={150} size={84} t0={at(scene, 0, 0.2)} dt={14} />
      <SumCard x={220} y={400} size={84} t0={at(scene, 1, 0.1)} dt={12} labels={at(scene, 1, 0.35)} />
      <Stage>
        <g opacity={rect}>
          <g transform="translate(1330 150) scale(0.72) translate(-300 -290)">
            <Stair x0={300} bw={80} bh={80} hs={HS1} />
            <Stair x0={300} bw={80} bh={80} hs={HS1} fill={PALE_PINK} stroke={PINK} tf={`translate(0 -80) rotate(180 500 ${BASE - 200})`} />
            <rect x={300} y={BASE - 480} width={400} height={480} fill="none" stroke={PINK} strokeWidth={6} />
          </g>
        </g>
      </Stage>
      <PillTag x={1150} y={560} start={at(scene, 1, 0.6)} color={SLATE} size={52}>same step every time</PillTag>
      <div style={{ position: 'absolute', left: 150, top: 735, display: 'flex', gap: 28 }}>
        {rem.map((t, i) => {
          const o = F(f, at(scene, 2, 0.0) - 70 + i * 14, 10);
          return (
            <div key={i} style={{ background: C.card, borderRadius: 22, padding: '8px 26px', fontSize: 44, fontWeight: 800, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>{t}</div>
          );
        })}
      </div>
      <SignOff start={at(scene, 2, 0.6)} text="Keep stepping up!" />
    </>
  );
};
void [BLU];
