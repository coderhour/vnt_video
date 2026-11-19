import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AM, BOX, Card, F, GR, L1, Pillx, TL, TileMini, TileT, VI, tb, ta } from './common';
import { Eq, Say } from './parts';

// ======================================================================= proof-tiles
const PX = 1090;
export const ProofTiles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const cut0 = a(2, 0.05);
  const m0 = a(3, 0.0);
  const legT = m0 + 38;
  const D = 22;
  const leg = [0, 1, 2, 3].reduce((acc, k) => acc + ease(f, legT + k * D, D), 0);
  const l9 = F(f, a(8, 0.05), 12);
  const rowsOut = 1 - F(f, a(8, 0.02), 10);
  return (
    <>
      <TileT
        f={f}
        s={F(f, a(0, 0.3), 14)}
        r={F(f, a(0, 0.65), 14)}
        lbl={F(f, a(1, 0.1), 12)}
        rlbl={F(f, a(1, 0.55), 12)}
        cutLine={F(f, cut0, 20)}
        sep={F(f, cut0 + 22, 16)}
        m1={F(f, m0, 30)}
        leg={leg}
        r2lbl={F(f, legT + 4 * D, 10)}
        outline={F(f, a(4, 0.0), 40)}
        sqLbl={F(f, a(4, 0.3), 12)}
        corner={F(f, a(4, 0.55), 12)}
        qm={F(f, a(4, 0.6), 10)}
        kfill={F(f, a(5, 0.2), 12)}
        klbl={F(f, a(5, 0.25), 12)}
        rightShift={F(f, a(5, 0.15), 12)}
        lift={F(f, a(6, 0.3), 20)}
        minus25={F(f, a(6, 0.45), 12)}
        abc={F(f, a(8, 0.2), 20)}
        whole={F(f, a(6, 0.9), 16)}
      />
      <Eq x={PX} y={170} start={a(5, 0.65)} tex={`${AM('5')} = ${AM('10')} \\div 2`} size={64} />
      <Eq x={PX} y={290} start={a(6, 0.35)} tex={`x^2 + ${AM('10')}x = \\colorbox{${BOX}}{$(x+5)^2$} - ${GR('25')}`} size={54} />
      <div style={{ opacity: rowsOut }}>
        <Eq x={PX} y={440} start={a(7, 0.3)} tex="(x+5)^2 = (x+5)(x+5)" size={54} />
        <Eq x={PX} y={535} start={a(7, 0.5)} tex={`= x^2 + 5x + 5x + ${GR('25')}`} size={54} />
        <Eq x={PX} y={630} start={a(7, 0.68)} tex={`= x^2 + ${AM('10')}x + ${GR('25')}`} size={54} />
        <Say x={PX} y={730} start={a(7, 0.84)} size={40} color={C.muted} weight={800} w={760}>
          true for every x, not just tile sizes
        </Say>
      </div>
      {l9 > 0 && <Card x={890} y={410} tex={L1} size={56} o={F(f, a(8, 0.45), 14)} pad={22} border={C.primary} />}
      <Eq x={920} y={640} start={a(8, 0.7)} tex={`\\left(x+\\dfrac{b}{2}\\right)^2 = x^2 + bx + \\left(\\dfrac{b}{2}\\right)^2`} size={52} />
    </>
  );
};

// ======================================================================= proof-vertex
const GX = (X: number) => 540 + 40 * X;
const GY = (Y: number) => 780 - 40 * Y;
const curve = (x0: number, x1: number, fn: (X: number) => number, dx = 0.05) => {
  const pts: string[] = [];
  for (let X = x0; X <= x1 + 1e-9; X += dx) pts.push(`${pts.length ? 'L' : 'M'} ${GX(X).toFixed(1)} ${GY(fn(X)).toFixed(1)}`);
  return pts.join(' ');
};
const PARA = curve(-8.3, -1.7, (X) => (X + 5) ** 2 + 5);

export const ProofVertex: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const draw = F(f, a(2, 0.35), 50);
  const dot = F(f, a(3, 0.1), 10);
  const tie = F(f, a(5, 0.0), 14);
  const grid = [];
  for (let X = -11; X <= 5; X++) grid.push(<line key={`x${X}`} x1={GX(X)} y1={GY(-1)} x2={GX(X)} y2={GY(16)} stroke={C.line} strokeWidth={X % 5 === 0 ? 2.5 : 1.2} />);
  for (let Y = -1; Y <= 16; Y++) grid.push(<line key={`y${Y}`} x1={GX(-11)} y1={GY(Y)} x2={GX(5)} y2={GY(Y)} stroke={C.line} strokeWidth={Y % 5 === 0 ? 2.5 : 1.2} />);
  const numX = [-10, -5, 5];
  const numY = [5, 10, 15];
  const vx = GX(-5);
  const vy = GY(5);
  return (
    <>
      <Stage>
        {grid}
        <line x1={GX(-11)} y1={GY(0)} x2={GX(5)} y2={GY(0)} stroke={C.ink} strokeWidth={4} />
        <line x1={GX(0)} y1={GY(-1)} x2={GX(0)} y2={GY(16)} stroke={C.ink} strokeWidth={4} />
        {/* the green curve */}
        <path d={PARA} fill="none" stroke={C.primary} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={`${draw} 1.01`} opacity={draw > 0.001 ? 1 : 0} />
        {/* guides + vertex dot */}
        <line x1={vx} y1={vy} x2={GX(0)} y2={vy} stroke={C.ink} strokeWidth={3} strokeDasharray="8 8" opacity={dot} />
        <line x1={vx} y1={vy} x2={vx} y2={GY(0)} stroke={C.ink} strokeWidth={3} strokeDasharray="8 8" opacity={dot} />
        <circle cx={vx} cy={vy} r={12} fill={C.red} opacity={dot} />
      </Stage>
      {numX.map((X) => (
        <TL key={`nx${X}`} p={[GX(X), GY(0) + 30]} tex={String(X).replace('-', '-')} size={32} color={C.muted} />
      ))}
      {numY.map((Y) => (
        <TL key={`ny${Y}`} p={[GX(0) - 26, GY(Y)]} tex={String(Y)} size={32} color={C.muted} />
      ))}
      <TL p={[GX(5) - 6, GY(0) - 28]} tex="x" size={40} color={C.muted} />
      <TL p={[GX(0) + 28, GY(16) + 6]} tex="y" size={40} color={C.muted} />
      <TL p={[vx - 100, vy + 48]} tex="(-5,\ 5)" size={44} o={dot} />
      {/* panel */}
      <Eq x={800} y={115} start={a(0, 0.45)} tex="y = x^2 + 10x + 30" size={60} />
      <Eq x={800} y={195} start={a(1, 0.1)} tex={`= \\colorbox{${BOX}}{$(x+5)^2$} - ${GR('25')} + 30`} size={56} />
      <Pillx x={1500} y={205} o={F(f, a(1, 0.4), 10)} color="#9aa0ad" size={36}>{'−25 + 30 = +5'}</Pillx>
      <Eq x={800} y={280} start={a(1, 0.6)} tex="= (x+5)^2 + 5" size={56} />
      <Eq x={800} y={365} start={a(2, 0.12)} tex="(x+5)^2 \ge 0" size={54} />
      <Eq x={800} y={440} start={a(2, 0.3)} tex="= 0 \text{ when } x = -5" size={54} />
      <Pillx x={800} y={520} o={F(f, a(3, 0.5), 10)} color={C.primary} size={44}>vertex = lowest point</Pillx>
      <Eq x={800} y={595} start={a(4, 0.1)} tex={`\\text{vertex: } x = -\\dfrac{${tb}}{2${ta}} = -\\dfrac{${AM('10')}}{2} = -5`} size={46} />
      {/* a < 0 inset */}
      {(() => {
        const o = F(f, a(4, 0.6), 12);
        return (
          <div style={{ position: 'absolute', left: 800, top: 750, opacity: o, display: 'flex', alignItems: 'center', gap: 22 }}>
            <svg width={110} height={80} viewBox="0 0 110 80">
              <path d="M10 70 Q55 -40 100 70" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
              <circle cx={55} cy={15} r={9} fill={C.red} />
            </svg>
            <div style={{ fontSize: 42, fontWeight: 900 }}>
              <Tex tex={`${VI('a')} < 0:`} size={44} /> highest point
            </div>
          </div>
        );
      })()}
      <TileMini x={1570} y={300} k={0.5} o={tie} />
      <Pillx x={1570} y={525} o={tie} color={C.primary} size={40}>same square</Pillx>
    </>
  );
};

void [pop];
