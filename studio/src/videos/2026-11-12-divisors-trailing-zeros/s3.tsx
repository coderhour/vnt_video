import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { NUNITO } from '../../lib/fonts';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Blk, Tile, Tower30 } from './blocks';
import { AMB, BLU, GRN, Mk, RED, Say, TEAL, Tag, VIO, cl, fl, t2, t5, tA, tG } from './parts';
import { Eq } from './parts';
import { FormulaCard } from './s1';

const F = (f: number, a: number, d = 12) => ease(f, a, d);

// =====================================================================================
const NLX = (n: number) => 160 + n * 32;

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o1 = 1 - F(f, at(scene, 2, 0), 10);
  const o2 = 1 - F(f, at(scene, 4, 0), 10);
  const l1 = F(f, at(scene, 1, 0.0), 10);
  const l1Out = o1;
  const fg = (t: number, tex: string, c: string) => (f >= t ? cl(c, tex) : `{\\color{transparent}${tex}}`);
  return (
    <>
      {/* ---- Trap 1 ---- */}
      <div style={{ opacity: o1 }}>
        <Tag x={160} y={150} start={2} color={RED} size={54}>Trap 1: rounding up</Tag>
        <Eq x={160} y={285} start={at(scene, 0, 0.5)} tex="\dfrac{49}{25}" size={88} />
        <Eq x={440} y={320} start={at(scene, 0, 0.82)} tex={`{\\color{#ef4343}\\to 2}`} size={110} />
        <Mk x={660} y={345} ok={false} start={at(scene, 0, 0.9)} />
        <Eq x={1000} y={290} start={at(scene, 1, 0.45)} tex={`${fl(49, 25)} = ${fg(at(scene, 1, 0.8), '1', '#0cc281')}`} size={68} />
        <Mk x={1560} y={335} ok start={at(scene, 1, 0.85)} />
        <Stage>
          <g opacity={l1}>
            <line x1={NLX(0)} x2={NLX(50)} y1={640} y2={640} stroke="#94a3b8" strokeWidth={5} />
            {[0, 25, 50].map((n) => (
              <g key={n}>
                <line x1={NLX(n)} x2={NLX(n)} y1={626} y2={654} stroke="#94a3b8" strokeWidth={5} />
                <text x={NLX(n)} y={700} fontFamily={NUNITO} fontWeight={800} fontSize={52} fill={C.ink} textAnchor="middle" dominantBaseline="central">{n}</text>
              </g>
            ))}
            <path d={`M ${NLX(0)} 590 V 574 H ${NLX(49)} V 590`} fill="none" stroke={GRN} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={F(f, at(scene, 1, 0.3), 10)} />
            <text x={(NLX(0) + NLX(49)) / 2} y={535} fontFamily={NUNITO} fontWeight={900} fontSize={54} fill={GRN} textAnchor="middle" dominantBaseline="central" opacity={F(f, at(scene, 1, 0.3), 10)}>
              up to 49
            </text>
            <circle cx={NLX(25)} cy={640} r={18} fill={GRN} opacity={F(f, at(scene, 1, 0.5), 8)} />
            <circle cx={NLX(50)} cy={640} r={18} fill={RED} opacity={F(f, at(scene, 1, 0.62), 8)} />
          </g>
        </Stage>
        <div style={{ position: 'absolute', left: NLX(25) - 300, width: 600, top: 745, textAlign: 'center', fontSize: 50, fontWeight: 900, color: GRN, opacity: F(f, at(scene, 1, 0.5), 10) }}>only 25 fits</div>
      </div>
      <div style={{ opacity: l1Out > 0 ? 0 : 0 }} />
      {/* ---- Trap 2 ---- */}
      <div style={{ opacity: o2 }}>
        <Tag x={160} y={150} start={at(scene, 2, 0.02)} color={RED} size={54}>Trap 2: every count happens?</Tag>
        <Eq x={160} y={270} start={at(scene, 2, 0.45)} tex={`24! \\to ${tG('4')} \\text{ zeros}`} size={80} />
        <Eq x={960} y={250} start={at(scene, 2, 0.75)} tex={`${fl(24, 5, '#0ea5a4')} = ${t5('4')}`} size={52} />
        <Eq x={160} y={450} start={at(scene, 3, 0.2)} tex={`25! \\to ${tG('6')} \\text{ zeros}`} size={80} />
        <Eq x={160} y={575} start={at(scene, 3, 0.42)} tex={`${t5('5')} + ${tA('1')} = ${tG('6')}`} size={64} />
        <Stage>
          <g opacity={F(f, at(scene, 3, 0.3), 10)}>
            <line x1={1300} x2={1700} y1={560} y2={560} stroke="#94a3b8" strokeWidth={3} />
            <Blk x={1415} y={480} w={170} h={74} color={TEAL} fs={44} />
            <Blk x={1415} y={398} w={170} h={74} color={AMB} fs={44} o={F(f, at(scene, 3, 0.36), 10)} />
            <Tile x={1450} y={580} w={100} h={70} n={25} />
          </g>
        </Stage>
        <Tag x={160} y={730} start={at(scene, 3, 0.7)} color={RED} size={50}>5 zeros &#10007;</Tag>
        <Say x={460} y={733} w={1100} size={50} weight={900} color={RED} start={at(scene, 3, 0.74)}>
          no factorial ends in exactly 5 zeros
        </Say>
      </div>
      {/* ---- Trap 3 ---- */}
      <Trap3 scene={scene} />
    </>
  );
};

const T3X = [240, 420, 600, 780, 960, 1140, 1320, 1500];
const T3 = ['1', '3', '5', '7', '\\cdots', '15', '\\cdots', '25'];

const Trap3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const badge = (i: number, text: string, t: number) => (
    <div key={i} style={{ position: 'absolute', left: T3X[i] - 70, width: 140, top: 250, display: 'flex', justifyContent: 'center', opacity: F(f, t, 8), transform: `scale(${0.6 + 0.4 * F(f, t, 8)})` }}>
      <div style={{ background: TEAL, color: '#fff', borderRadius: 999, padding: '2px 28px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>{text}</div>
    </div>
  );
  return (
    <>
      <Tag x={160} y={150} start={at(scene, 4, 0.02)} color={RED} size={54}>Trap 3: not a factorial</Tag>
      <Tag x={1040} y={150} start={at(scene, 4, 0.55)} color={BLU} size={54}>count the 2s too</Tag>
      <div style={{ opacity: F(f, at(scene, 5, 0.08), 10) }}>
        {T3.map((t, i) => (
          <div key={i} style={{ position: 'absolute', left: T3X[i] - 80, width: 160, top: 320, textAlign: 'center' }}>
            <Tex tex={t} size={72} />
          </div>
        ))}
        {T3X.slice(0, -1).map((x, i) => (
          <div key={i} style={{ position: 'absolute', left: x + 40, width: 100, top: 328, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.muted }}>
            &times;
          </div>
        ))}
      </div>
      {badge(2, '5', at(scene, 5, 0.34))}
      {badge(5, '5', at(scene, 5, 0.42))}
      {badge(7, '5 5', at(scene, 5, 0.5))}
      <Eq x={240} y={480} start={at(scene, 5, 0.55)} tex={`${t5('\\text{5s: } 4')}`} size={84} />
      <Eq x={760} y={480} start={at(scene, 5, 0.68)} tex={`${t2('\\text{2s: } 0')}`} size={84} />
      <Eq x={1280} y={470} start={at(scene, 5, 0.86)} tex={`${tG('0 \\text{ zeros}')}`} size={96} />
    </>
  );
};

// =====================================================================================
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const items = [
    { v: '1000', t: at(scene, 1, 0.22) },
    { v: '200', t: at(scene, 1, 0.45) },
    { v: '40', t: at(scene, 1, 0.62) },
    { v: '8', t: at(scene, 1, 0.78) },
    { v: '1', t: at(scene, 1, 0.92) },
  ];
  return (
    <>
      <Say x={160} y={160} w={900} size={56} weight={900} start={at(scene, 0, 0.05)} color={TEAL}>
        keep dividing by 5
      </Say>
      <div style={{ position: 'absolute', left: 150, top: 280, display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}>
        {items.map((it, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
            {i > 0 && (
              <div style={{ width: 190, textAlign: 'center', opacity: F(f, it.t - 4, 8) }}>
                <div style={{ fontSize: 52, fontWeight: 900, color: TEAL, lineHeight: 1 }}>&divide;5</div>
                <div style={{ fontSize: 80, fontWeight: 900, color: C.muted, lineHeight: 0.8 }}>&rarr;</div>
              </div>
            )}
            <div style={{ fontSize: 120, fontWeight: 900, opacity: F(f, it.t, 8), transform: `translateY(${(1 - F(f, it.t, 8)) * 20}px)`, color: i === 0 ? C.ink : TEAL }}>{it.v}</div>
          </div>
        ))}
      </div>
      <Tag x={1400} y={455} start={at(scene, 1, 0.88)} color={VIO} size={48}>round down</Tag>
      <Eq x={160} y={560} start={at(scene, 2, 0.2)} tex={`200 + 40 + 8 + 1 = ${f >= at(scene, 2, 0.76) ? tG('249') : '{\\color{transparent}249}'}`} size={104} />
      <Eq x={160} y={720} start={at(scene, 2, 0.68)} tex={`1000! \\text{ ends in } ${tG('249')} \\text{ zeros}`} size={70} />
    </>
  );
};

// =====================================================================================
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh = [0.58, 0.64, 0.7, 0.76, 0.82, 0.88, 0.94].map((t) => F(f, at(scene, 0, t), 10));
  const b1 = [0, 1, 2, 3, 4, 5].map((i) => at(scene, 0, 0.62) + i * 5);
  const b2 = at(scene, 0, 0.8);
  const rem = (y: number, start: number, node: React.ReactNode) => (
    <div style={{ position: 'absolute', left: 1060, top: y, opacity: F(f, start, 10), transform: `translateX(${(1 - F(f, start, 10)) * 30}px)`, background: C.card, borderRadius: 26, padding: '10px 36px', fontSize: 52, fontWeight: 800, boxShadow: '0 6px 22px rgba(30,40,80,0.09)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 16 }}>
      {node}
    </div>
  );
  return (
    <>
      <Eq x={150} y={190} start={at(scene, 0, 0.3)} tex="n = p^a q^b \Rightarrow (a + 1)(b + 1)" size={70} bg />
      <FormulaCard x={130} y={360} size={68} shows={sh} w={1700} />
      <Stage>
        <g transform="translate(-160 222) scale(0.75)">
          <Tower30 b1={b1} b2={b2} />
        </g>
      </Stage>
      <Eq x={160} y={540} start={at(scene, 0, 0.88)} tex={`${t5('6')} + ${tA('1')} = ${tG('7')}`} size={72} />
      {rem(560, at(scene, 1, 0.3), <><Tex tex="125!" size={52} /><span>: 25 + 5 + 1</span></>)}
      {rem(650, at(scene, 1, 0.5), <span>smallest n: step back</span>)}
      {rem(740, at(scene, 1, 0.72), <><Tex tex="10!" size={52} /><span>: even exponents</span></>)}
      <SignOff start={at(scene, 2, 0.4)} text="Fives make the zeros!" />
    </>
  );
};
