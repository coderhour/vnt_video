import { useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { BoxFig, Card, F, Pillx } from './kit';
import { B, BLU, Cc, Eq, MAG, Mk, R, S, Tag, VIO, pulse } from './parts';

const RED = C.red;
const GRN = C.green;

const CardBg: React.FC<{ x: number; w: number; start: number }> = ({ x, w, start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: 120, width: w, height: 710, background: C.card, borderRadius: 36, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: F(f, start, 12) }} />;
};

// =====================================================================================
export const Traps: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <CardBg x={60} w={890} start={0} />
      <CardBg x={985} w={880} start={a(2, 0)} />
      {/* trap 1: the sign */}
      <Pillx x={100} y={140} start={a(0, 0.05)} color={RED} size={44}>Trap 1: the sign</Pillx>
      <Eq x={110} y={235} start={a(0, 0.2)} tex={`x^2 ${B('- 5')}x ${Cc('+ 6')}`} size={64} />
      <Eq x={110} y={330} start={a(0, 0.72)} tex={`${R()} + ${S()} = 5`} size={72} color={GRN} />
      <Mk x={500} y={350} ok start={a(0, 0.92)} />
      <Eq x={110} y={430} start={a(1, 0.3)} tex={`{\\color{#ef4343}${R()} + ${S()} = \\dfrac{${B('b')}}{a} = -5}`} size={64} />
      <Mk x={700} y={490} ok={false} start={a(1, 0.45)} />
      <Tag x={500} y={588} start={a(1, 0.34)} color={RED} size={36}>{'forgot the \u2212'}</Tag>
      <Eq x={110} y={655} start={a(1, 0.65)} tex={`${R()}\\,${S()} = \\dfrac{${Cc('c')}}{a} = 6`} size={58} color={GRN} />
      <Mk x={600} y={710} ok start={a(1, 0.92)} />
      {/* trap 2: forgetting a */}
      <Pillx x={1025} y={140} start={a(2, 0.05)} color={RED} size={44}>Trap 2: forgetting a</Pillx>
      <Eq x={1025} y={225} start={a(2, 0.35)} tex="2x^2 - 6x + 4 = 2(x - 1)(x - 2)" size={50} />
      <Eq x={1025} y={305} start={a(2, 0.7)} tex={`${R('r = 1')},\\quad ${S('s = 2')}`} size={64} />
      <Eq x={1025} y={405} start={a(3, 0.3)} tex={`{\\color{#ef4343}${R()} + ${S()} = 6,\\ \\ ${R()}${S()} = 4}`} size={58} />
      <Mk x={1650} y={420} ok={false} start={a(3, 0.45)} />
      <Tag x={1025} y={495} start={a(3, 0.36)} color={RED} size={36}>{'forgot \u00f7 a'}</Tag>
      <Eq x={1025} y={560} start={a(3, 0.62)} tex={`\\dfrac{6}{2} = 3 = 1 + 2`} size={48} color={GRN} />
      <Eq x={1025} y={695} start={a(3, 0.85)} tex={`\\dfrac{4}{2} = 2 = 1 \\times 2`} size={48} color={GRN} />
    </>
  );
};

// =====================================================================================
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = pulse(f, a(1, 0.02), a(1, 0.3));
  const rem: [string, string][] = [
    ['Ex 1: 1/r + 1/s = (r + s)/rs', BLU],
    ['Ex 2: r² + s² = (r + s)² − 2rs', MAG],
    ['Ex 3: Vieta twice', VIO],
  ];
  const xs = [90, 690, 1390];
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, zIndex: 0, isolation: 'isolate' }}>
      <div style={{ position: 'absolute', left: 60, top: 110, width: 1800, height: 730, background: C.card, borderRadius: 40, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <div style={{ filter: g > 0.02 ? `drop-shadow(0 0 ${34 * g}px ${C.primary})` : 'none' }}>
        <BoxFig x={290} y={320} cw={230} ch={150} hs={64} cs={54} hdr={undefined} cells={[a(0, 0.5), a(0, 0.56), a(0, 0.62), a(0, 0.68)]} />
      </div>
      <div style={{ position: 'absolute', left: 110, top: 650, width: 640, fontSize: 38, fontWeight: 800, lineHeight: 1.35, opacity: F(f, a(1, 0.05), 12) }}>
        <span style={{ color: BLU }}>sum</span> {'↔'} <span style={{ color: BLU }}>{'−b/a'}</span>, <span style={{ color: MAG }}>product</span> {'↔'} <span style={{ color: MAG }}>c/a</span>
        <br />
        no solving, no guessing
      </div>
      <Card x={800} y={140} s0={60} s1={70} gap1={100} gap2={335} t={{ a: a(0, 0.12), b: a(0, 0.2), c: a(0, 0.28), eq: a(0, 0.34), roots: a(0, 0.36), sum: a(0, 0.42), sumR: a(0, 0.55), pro: a(0, 0.68), proR: a(0, 0.85) }} />
      {rem.map(([t, c], i) => (
        <Tag key={t} x={xs[i]} y={765} start={a(1, 0.25 + i * 0.25)} color={c} size={36}>
          {t}
        </Tag>
      ))}
      </div>
      <SignOff start={a(2, 0.6)} text="See you at the next formula!" />
    </>
  );
};

void [Pillx];
