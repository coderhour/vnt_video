import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { SFX, Sfx } from '../../lib/Short';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { NDot, NumLine, TriT } from './figs';
import { AMB, BLU, Eq, GRN, Mk, RED, Say, Tag, TICK, TokRow, VIO, pulse, type Tok } from './parts';
import { F, tA, tB, tC, tX } from './s1';
import { Straws, sMap } from './straws';

const Title: React.FC<{ start: number; out?: number; children: React.ReactNode }> = ({ start, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: 112, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      <div style={{ background: C.red, color: '#fff', borderRadius: 999, padding: '10px 48px', fontSize: 66, fontWeight: 900 }}>{children}</div>
    </div>
  );
};

// =====================================================================================
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const m1 = sMap(400, 640, 100);
  const m2 = sMap(200, 440, 60);
  const one = 1 - ease(f, t(3, 0.0), 8);
  const two = ease(f, t(3, 0.2), 10);
  const nx = (v: number) => 260 + 70 * v;
  const NY = 670;
  const P2 = pulse(f, t(2, 0.15), t(2, 0.7)) * 0.9;
  const dots = Array.from({ length: 14 }, (_, i) => i + 1);
  const fade1to7 = 1 - ease(f, t(5, 0.38), 12);
  return (
    <>
      <Sfx at={t(1, 0.55)} src={SFX.buzz} volume={0.15} />
      <Title start={t(0, 0.1)} out={t(3, 0.0)}>Trap 1: just one pair</Title>
      <Title start={t(3, 0.25)}>Trap 2: no lower limit</Title>
      <Stage>
        <g opacity={one}>
          <Straws m={m1} c={10} a={2} lb={3} th={0} ph={0} labels={{ a: '2', b: '3', c: '10' }} hingeLabels={false} labelSize={56} oa={ease(f, t(0, 0.6), 8)} ob={ease(f, t(0, 0.68), 8)} oc={ease(f, t(0, 0.78), 8)} gap={ease(f, t(1, 0.62), 10)} brightA={P2} brightB={P2} brightC={pulse(f, t(2, 0.5), t(2, 0.9))} ts={1.1} />
        </g>
        <g opacity={two}>
          <NumLine x0={260} y={NY} unit={70} max={20} o={ease(f, t(3, 0.7), 10)} />
        </g>
        {dots.map((v) => (
          <NDot key={v} x={nx(v)} y={NY} start={t(4, 0.45 + (v - 1) * 0.03)} color={v <= 7 ? RED : BLU} o={v <= 7 ? fade1to7 : 1} />
        ))}
        <NDot x={nx(15)} y={NY} start={t(4, 0.3)} color={RED} hollow />
        <circle cx={nx(2)} cy={NY - 12} r={21} fill="none" stroke={RED} strokeWidth={5} opacity={ease(f, t(4, 0.82), 8)} />
        <g opacity={two * ease(f, t(5, 0.0), 10)}>
          <Straws m={m2} c={11} a={2} lb={4} th={0} ph={0} labels={{ a: '2', b: '4', c: '11' }} hingeLabels={false} labelSize={50} gap={ease(f, t(5, 0.3), 10)} ts={0.9} />
        </g>
      </Stage>
      <Eq x={400} y={215} start={t(1, 0.12)} out={t(3, 0.0)} tex={`{\\color{#0cc281}10} + {\\color{#7b61ff}2} > {\\color{#f59f0a}3}`} size={72} />
      <Tag x={880} y={222} start={t(1, 0.3)} out={t(3, 0.0)} color="#9aa0ad" size={40}>✓ looks fine</Tag>
      <Eq x={400} y={315} start={t(1, 0.5)} out={t(3, 0.0)} tex={`2 + 3 = 5 < 10`} size={72} color={RED} />
      <Mk x={1040} y={325} ok={false} start={t(1, 0.82)} out={t(3, 0.0)} />
      <Tag x={400} y={420} start={t(2, 0.2)} out={t(3, 0.0)} color={BLU} size={46}>shortest two vs. longest</Tag>
      <Eq x={700} y={215} start={t(4, 0.18)} out={t(5, 0.0)} tex={`${tX()} < 15`} size={72} />
      <Eq x={960} y={290} start={t(5, 0.12)} tex={`2 + 4 = 6 < 11`} size={72} color={RED} />
      <Mk x={1565} y={300} ok={false} start={t(5, 0.35)} />
      <Tag x={960} y={400} start={t(5, 0.72)} color={RED} size={46}>too short AND too long</Tag>
    </>
  );
};

// =====================================================================================
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const A: [number, number] = [1030, 700];
  const k = 95;
  const per = pulse(f, t(1, 0.62), t(2, 0.5));
  const pts = [A, [A[0] + 8 * k, A[1]], [A[0] + 1.5 * k, A[1] - 2.598 * k]];
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 160, background: C.card, borderRadius: 32, padding: '18px 48px', fontSize: 58, fontWeight: 900, boxShadow: '0 8px 30px rgba(30,40,80,0.1)', border: `4px solid ${C.primary}`, opacity: F(f, t(0, 0.35), 12) }}>
        each side {'<'} <span style={{ color: GRN }}>half the perimeter</span>
      </div>
      <Stage>
        <TriT A={A} k={k} gc={pulse(f, t(1, 0.1), t(1, 0.5))} />
        {per > 0 && <polygon points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={BLU} strokeWidth={14} strokeDasharray="22 14" strokeLinejoin="round" opacity={per} />}
      </Stage>
      <Eq x={120} y={330} start={t(1, 0.3)} tex={`${tC()} < ${tA()} + ${tB()}`} size={68} />
      <Eq x={120} y={440} start={t(1, 0.7)} tex={`2${tC()} < ${tA()} + ${tB()} + ${tC()} = P`} size={68} />
      <Eq x={120} y={560} start={t(2, 0.15)} tex={`P = 20 \\;\\Rightarrow\\; c < \\tfrac{P}{2} = 10`} size={68} />
      <Eq x={120} y={670} start={t(2, 0.55)} tex={`\\Rightarrow\\; \\text{each whole side} \\le 9`} size={68} />
    </>
  );
};

// =====================================================================================
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const g = (i: number, x: number) => F(f, t(i, x), 10);
  const formula: Tok[] = [
    { tex: 'a', color: VIO, show: g(0, 0.3) },
    { tex: '+', show: g(0, 0.4) },
    { tex: 'b', color: AMB, show: g(0, 0.5) },
    { tex: '>', show: g(0, 0.6) },
    { tex: 'c', color: GRN, show: g(0, 0.72) },
  ];
  const range: Tok[] = [
    { tex: 'b', color: AMB, show: g(1, 0.45) },
    { tex: '-', show: g(1, 0.5) },
    { tex: 'a', color: VIO, show: g(1, 0.55) },
    { tex: '<', show: g(1, 0.6) },
    { tex: 'c', color: GRN, show: g(1, 0.65) },
    { tex: '<', show: g(1, 0.75) },
    { tex: 'b', color: AMB, show: g(1, 0.8) },
    { tex: '+', show: g(1, 0.85) },
    { tex: 'a', color: VIO, show: g(1, 0.9) },
  ];
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 120, width: 1720, height: 690, background: C.card, borderRadius: 44, boxShadow: '0 10px 40px rgba(30,40,80,0.1)', opacity: F(f, 0, 12) }} />
      <TokRow x={160} y={190} toks={formula} size={104} />
      <TokRow x={160} y={370} toks={range} size={84} />
      <Tag x={160} y={510} start={t(0, 0.62)} color={RED} size={44}>flat isn't a triangle</Tag>
      <Stage>
        <TriT A={[1050, 560]} k={90} o={F(f, t(0, 0.05), 12)} size={56} />
      </Stage>
      <Tag x={160} y={660} start={t(2, 0.2)} color={BLU} size={44}>Ex 1: 7 {'<'} x {'<'} 15</Tag>
      <Tag x={700} y={660} start={t(2, 0.42)} color={VIO} size={44}>Ex 2: all 3 pairs</Tag>
      <Tag x={1150} y={660} start={t(2, 0.64)} color={AMB} size={44}>Ex 3: altitudes → sides</Tag>
      <SignOff start={t(3, 0.6)} text="Short sides need extra length!" />
      <div style={{ display: 'none' }}>{TICK}{Mk.name}{Say.name}</div>
    </>
  );
};
