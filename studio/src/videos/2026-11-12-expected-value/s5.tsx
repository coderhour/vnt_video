import { useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { SLATE_C, Eq, F, Mk, PriceTag, Say, Spinner, Tag, TokRow, cw, pulse, tE, tP, tR, tX, type Tok } from './parts';
import { PICK, Sheet } from './s3';
import { f1Toks } from './s1';

// =====================================================================================
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (a: number) => F(f, a, 8);
  const tL4 = at(scene, 3, 0);
  const sOut = 1 - g(tL4);
  const t3 = at(scene, 2, 0);
  const flash = pulse(f, t3 + 4, t3 + 50);
  const strike = g(cw(scene, 2, 'No!') + 6);
  const row2: Tok[] = [
    { tex: tR('\\dfrac{0+4+12}{3} ='), show: g(cw(scene, 1, 'Their plain average')), strike },
    { tex: tR('\\dfrac{16}{3} > 5'), show: g(cw(scene, 1, 'sixteen over three')), strike },
  ];
  const row3: Tok[] = [{ tex: `\\text{weighted} = ${tE('4')}`, show: g(cw(scene, 2, 'worth four')) }];
  const rowA: Tok[] = [
    { tex: tR('20\\times\\dfrac14\\times 5 ='), show: g(cw(scene, 3, 'twenty times')) },
    { tex: tR('25'), show: g(cw(scene, 3, 'twenty-five', false, 0)) },
  ];
  const rowB: Tok[] = [
    { tex: '20\\times\\dfrac34\\times 1 =', show: g(cw(scene, 4, 'twenty times')) },
    { tex: '15', show: g(cw(scene, 4, 'fifteen points')) },
  ];
  const rowC: Tok[] = [
    { tex: `25 - 15 = ${tE('10')}`, show: g(cw(scene, 4, 'Twenty-five minus')) },
  ];
  return (
    <>
      <div style={{ opacity: sOut }}>
        <Stage>
          <Spinner cx={440} cy={520} r={250} lit={[flash, 0, 0]} />
        </Stage>
        <Tag x={900} y={150} start={at(scene, 0, 0.05)} color={C.red} size={56}>Trap 1: plain average</Tag>
        <TokRow x={900} y={270} toks={row2} size={68} pad={4} gap={6} />
        <Mk x={1800} y={330} ok={false} start={cw(scene, 2, 'No!')} />
        <TokRow x={900} y={500} toks={row3} size={84} pad={4} gap={6} />
        <Mk x={1560} y={525} ok start={cw(scene, 2, 'worth four')} />
        <Say x={315} y={790} w={480} start={t3 + 6} size={44} weight={900} color={C.violet} align="center">half the spinner</Say>
      </div>
      <div style={{ opacity: g(tL4) }}>
        <Stage>
          <g transform="translate(6 9) scale(0.95)">
            <Sheet fill={PICK.map(() => 1)} />
          </g>
        </Stage>
        <Tag x={800} y={150} start={tL4 + 4} color={C.red} size={56}>Trap 2: forgetting the minus</Tag>
        <TokRow x={800} y={250} toks={rowA} size={72} pad={4} gap={6} />
        <Mk x={1500} y={310} ok={false} start={cw(scene, 3, 'twenty-five', false, 0)} />
        <TokRow x={800} y={472} toks={rowB} size={72} pad={4} gap={6} />
        <TokRow x={800} y={660} toks={rowC} size={84} pad={4} gap={6} />
        <Mk x={1400} y={685} ok start={cw(scene, 4, 'is ten')} />
      </div>
    </>
  );
};

// =====================================================================================
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (a: number) => F(f, a, 10);
  const reminders: [string, string][] = [
    ['Guessed test: ½ × 20', SLATE_C],
    ['Heads then tails: 12 pairs', SLATE_C],
    ['Marbles: ⅓ each', SLATE_C],
  ];
  const f2: Tok[] = [
    { tex: `${tE('E')}[X+Y]`, show: g(at(scene, 1, 0.1)) },
    { tex: '=', show: g(at(scene, 1, 0.1)) },
    { tex: `${tE('E')}[X]+${tE('E')}[Y]`, show: g(at(scene, 1, 0.1)) },
  ];
  const f3: Tok[] = [
    { tex: `${tE('E')}[\\text{count}] = ${tP('p_1+p_2+\\cdots+p_n')}`, show: g(at(scene, 2, 0.1)) },
  ];
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 130, width: 1800, height: 690, background: C.card, borderRadius: 40, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <Stage>
        <Spinner cx={290} cy={420} r={170} size={46} />
      </Stage>
      <TokRow x={560} y={160} toks={f1Toks((k) => g(at(scene, 0, 0.1 + 0.12 * k)))} size={84} pad={4} gap={3} />
      <Say x={560} y={280} w={1200} start={at(scene, 0, 0.7)} size={52} weight={900} color={C.primary}>= long-run average</Say>
      <TokRow x={560} y={390} toks={f2} size={72} pad={4} gap={6} />
      <TokRow x={560} y={510} toks={f3} size={72} pad={4} gap={6} />
      <Say x={560} y={620} w={1200} start={at(scene, 2, 0.15)} size={40} weight={700} color={C.muted}>an expected count is a sum of chances</Say>
      {reminders.map(([t, c], i) => (
        <Tag key={t} x={[100, 650, 1260][i]} y={715} start={at(scene, 3, 0.1 + i * 0.25)} color={c} size={42}>{t}</Tag>
      ))}
      <SignOff start={at(scene, 4, 0.25)} text="Play smart!" />
    </>
  );
};

void [Tex, Eq, PriceTag, tX];
