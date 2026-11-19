import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AM, BOX, Card, F, GR, L1, L2L, L2R, L3, Pillx, TL, TileMini, VI } from './common';
import { Eq } from './parts';

const Mark: React.FC<{ ok: boolean; o: number }> = ({ ok, o }) => (
  <svg width={46} height={46} viewBox="0 0 54 54" style={{ opacity: o, flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={ok ? C.primary : C.red} />
    {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
  </svg>
);

const TrapRow: React.FC<{ x: number; y: number; ok: boolean; tex: string; start: number; size?: number }> = ({ x, y, ok, tex, start, size = 48 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>
      <Mark ok={ok} o={1} />
      <Tex tex={tex} size={size} />
    </div>
  );
};

// ======================================================================= traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const X = [30, 650, 1270];
  const card = (i: number, title: string) => {
    const o = F(f, a(i, 0.0), 12);
    return (
      <div key={i} style={{ position: 'absolute', left: X[i], top: 150, width: 600, height: 690, background: C.card, borderRadius: 36, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
        <div style={{ margin: '24px 0 0 28px', fontSize: 44, fontWeight: 900, color: C.ink }}>{title}</div>
      </div>
    );
  };
  return (
    <>
      {card(0, 'Trap 1: the corner')}
      <TrapRow x={X[0] + 28} y={270} ok={false} tex="x^2 + 10x = (x+5)^2" start={a(0, 0.3)} size={48} />
      <TrapRow x={X[0] + 28} y={400} ok tex="(x+5)^2" start={a(0, 0.62)} size={48} />
      <div style={{ position: 'absolute', left: X[0] + 90, top: 490, opacity: F(f, a(0, 0.7), 10) }}>
        <Tex tex={`= x^2 + 10x ${GR('+ 25')}`} size={48} />
      </div>
      {card(1, 'Trap 2: the sign')}
      <div style={{ position: 'absolute', left: X[1] + 28, top: 270, opacity: F(f, a(1, 0.15), 10) }}>
        <Tex tex="(x-3)^2 = 0" size={52} />
      </div>
      <TrapRow x={X[1] + 28} y={400} ok={false} tex="x = -3" start={a(1, 0.78)} size={48} />
      <TrapRow x={X[1] + 28} y={510} ok tex="x = 3" start={a(1, 0.45)} size={48} />
      {card(2, 'Trap 3: the 2 in front')}
      <TrapRow x={X[2] + 28} y={270} ok={false} tex={`2(x-3)^2 - 9 + 23`} start={a(2, 0.25)} size={48} />
      <div style={{ position: 'absolute', left: X[2] + 90, top: 380, opacity: F(f, a(2, 0.75), 10) }}>
        <Tex tex={`= 2(x-3)^2 + {\\color{#ef4343}14}`} size={48} />
      </div>
      <TrapRow x={X[2] + 28} y={540} ok tex={`${VI('2')} \\cdot ${GR('9')} = 18`} start={a(2, 0.55)} size={48} />
      <div style={{ position: 'absolute', left: X[2] + 90, top: 650, opacity: F(f, a(2, 0.8), 10) }}>
        <Tex tex={`-18 + 23 = ${GR('5')}`} size={48} />
      </div>
    </>
  );
};

// ======================================================================= tips
const TX = (X: number) => 960 + 40 * X;
const TY = (Y: number) => 440 - 40 * Y;
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const draw = F(f, a(2, 0.0), 40);
  const gl: React.ReactNode[] = [];
  for (let X = -3; X <= 9; X++) gl.push(<line key={`x${X}`} x1={TX(X)} y1={TY(1.5)} x2={TX(X)} y2={TY(-9.5)} stroke={C.line} strokeWidth={X % 5 === 0 ? 2.5 : 1.2} />);
  for (let Y = -9; Y <= 1; Y++) gl.push(<line key={`y${Y}`} x1={TX(-3)} y1={TY(Y)} x2={TX(9)} y2={TY(Y)} stroke={C.line} strokeWidth={1.2} />);
  const cO = F(f, a(1, 0.55), 10);
  return (
    <>
      <Eq x={100} y={125} start={a(0, 0.35)} tex="x^2 - 6x + y^2 + 8y = 0" size={50} />
      <Eq x={100} y={205} start={a(1, 0.0)} tex={`(-6 \\div 2)^2 = 9,\\quad (8 \\div 2)^2 = 16`} size={44} color={C.primary} />
      <Eq x={100} y={285} start={a(1, 0.1)} tex={`x^2 - 6x ${GR('+ 9')} + y^2 + 8y ${GR('+ 16')}`} size={48} />
      <Eq x={100} y={365} start={a(1, 0.3)} tex={`= 0 ${GR('+ 9 + 16')}`} size={48} />
      <Eq x={100} y={450} start={a(1, 0.55)} tex={`\\colorbox{${BOX}}{$(x-3)^2$} + \\colorbox{${BOX}}{$(y+4)^2$} = 25`} size={52} />
      <Pillx x={100} y={560} o={F(f, a(2, 0.1), 10)} color={C.primary} size={40}>
        <Tex tex="\text{center } (3, -4)" size={40} color="#fff" />
      </Pillx>
      <Pillx x={100} y={650} o={F(f, a(2, 0.4), 10)} color={C.primary} size={40}>
        <Tex tex="r = \sqrt{25} = 5" size={40} color="#fff" />
      </Pillx>
      <div style={{ position: 'absolute', left: 100, top: 745, opacity: F(f, a(2, 0.75), 10), display: 'flex', alignItems: 'center', gap: 14 }}>
        <Mark ok={false} o={1} />
        <Tex tex="r = 25" size={46} color={C.red} />
      </div>
      <Stage>
        {gl}
        <line x1={TX(-3)} y1={TY(0)} x2={TX(9)} y2={TY(0)} stroke={C.ink} strokeWidth={4} />
        <line x1={TX(0)} y1={TY(1.5)} x2={TX(0)} y2={TY(-9.5)} stroke={C.ink} strokeWidth={4} />
        <circle cx={TX(3)} cy={TY(-4)} r={200} fill="rgba(12,194,129,0.08)" stroke={C.primary} strokeWidth={6} pathLength={1} strokeDasharray={`${draw} 1.01`} transform={`rotate(-90 ${TX(3)} ${TY(-4)})`} strokeOpacity={draw > 0 ? 1 : 0} fillOpacity={draw} />
        <circle cx={TX(3)} cy={TY(-4)} r={10} fill={C.red} opacity={F(f, a(2, 0.15), 10)} />
        <circle cx={TX(0)} cy={TY(0)} r={9} fill={C.ink} opacity={draw > 0.7 ? 1 : 0} />
      </Stage>
      <TL p={[TX(3) + 98, TY(-4) + 0]} tex="(3,-4)" size={44} o={F(f, a(2, 0.15), 10)} />
      <TL p={[TX(0) - 70, TY(0) - 30]} tex="(0,0)" size={40} color={C.muted} o={cO * 0 + (draw > 0.7 ? 1 : 0)} />
    </>
  );
};

// ======================================================================= summary
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const chips = ['halve b', 'square it', 'add it', 'take it back out'];
  return (
    <>
      <div style={{ position: 'absolute', left: 50, top: 125, width: 1820, height: 725, background: C.card, borderRadius: 40, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <div style={{ position: 'absolute', left: 100, top: 140, opacity: F(f, a(0, 0.05), 12) }}>
        <Tex tex={L1} size={76} />
      </div>
      <div style={{ position: 'absolute', left: 100, top: 410, opacity: F(f, a(0, 0.1), 12) }}>
        <Tex tex={`${L2L} = ${L2R}`} size={52} />
      </div>
      <div style={{ position: 'absolute', left: 100, top: 595, opacity: F(f, a(0, 0.15), 12), background: C.primarySoft, borderRadius: 30, padding: '4px 36px' }}>
        <Tex tex={L3} size={50} />
      </div>
      <div style={{ position: 'absolute', left: 740, top: 625, display: 'flex', gap: 14 }}>
        {chips.map((c, i) => {
          const o = F(f, a(0, 0.35 + i * 0.13), 10);
          return (
            <div key={c} style={{ opacity: o, transform: `scale(${0.85 + 0.15 * pop(f, a(0, 0.35 + i * 0.13))})`, background: i === 3 ? C.primary : C.primarySoft, color: i === 3 ? '#fff' : C.ink, border: `4px solid ${C.primary}`, borderRadius: 999, padding: '6px 20px', fontSize: 38, fontWeight: 900, whiteSpace: 'nowrap' }}>
              {i + 1}. {c}
            </div>
          );
        })}
      </div>
      {['Smallest value: 5', 'Perfect square: 16', 'Two squares: 10 pairs'].map((t, i) => (
        <Pillx key={t} x={100 + i * 590} y={755} o={F(f, a(1, 0.15 + i * 0.28), 10)} color={C.card} fg={C.ink} size={42} border>
          {t}
        </Pillx>
      ))}
      <TileMini x={1560} y={150} k={0.5} o={F(f, a(0, 0.05), 12)} />
      <SignOff start={at(scene, 2, 0.1)} text="Fill in that corner!" />
    </>
  );
};

void [AM];
