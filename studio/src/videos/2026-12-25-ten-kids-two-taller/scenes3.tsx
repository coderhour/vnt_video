import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { Badge, Brace, Card, GREEN, Items, Kid, L, Lbl, PURPLE, TexRow } from './parts';
import { O2 } from './scenes1';

// ============================================================ sol1-answer: finished line small on the left, sums on the right
const SX = (i: number) => 130 + 84 * i;
const FY3 = 640;
const S3 = 0.7;
// kids step out shortest first, each leaving the number of taller kids it stood behind
const OUT: [number, number][] = [[10, 1], [9, 2], [8, 1], [7, 0]];
export const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const outT = (k: number) => L(scene, 1, 0.3 + 0.13 * OUT.findIndex(([q]) => q === k));
  const items = ['1', '2', '3', '3', '3', '3', '3', '3', '3', '3'].map((t, j) => ({ t, start: L(scene, 0, 0.08 + 0.065 * j), color: j >= 2 ? GREEN : undefined }));
  return (
    <>
      <div style={{ position: 'absolute', left: SX(0) - 40, top: FY3, width: 84 * 9 + 80, height: 6, borderRadius: 3, background: '#c5cbd9' }} />
      <Lbl x={SX(0) - 40} y={FY3 - 375} w={700} size={44} color={C.muted} start={L(scene, 0, 0.05)}>◀ front</Lbl>
      {O2.map((k, i) => {
        const t = outT(k);
        const gone = ease(f, t, 12);
        const isOut = OUT.some(([q]) => q === k);
        return (
          <div key={k}>
            <Kid k={k} x={SX(i)} fy={FY3} s={S3} lift={isOut ? 150 * gone : 0} op={isOut ? 1 - gone : 1} />
            {isOut && <Kid k={k} x={SX(i)} fy={FY3} s={S3} ghost color={PURPLE} op={gone * 0.8} />}
          </div>
        );
      })}
      {OUT.map(([k, n]) => {
        const i = O2.indexOf(k);
        return <Lbl key={k} x={SX(i)} y={FY3 + 14} w={80} align="center" size={56} color={PURPLE} start={outT(k) + 14}>{n}</Lbl>;
      })}
      <Lbl x={SX(3) + 46} y={FY3 + 22} w={540} size={44} color={PURPLE} start={outT(10) + 14}>kids in front when added</Lbl>
      <Card x={110} y={735} w={820} size={44} start={L(scene, 1, 0.85)} color={PURPLE}>1 line = 1 way to build it</Card>
      <Items x={1010} y={150} items={items} />
      <Brace x0={1010 + 76 * 2 - 36} x1={1010 + 76 * 9 + 36} y={135} up start={L(scene, 0, 0.75)} color={GREEN} label="8 kids" gap={220} />
      <TexRow x={1000} y={290} tex="3^8 = 3^4 \cdot 3^4 = 81 \cdot 81" size={64} start={L(scene, 2, 0.2)} />
      <TexRow x={1000} y={390} tex="= 6561" size={64} start={L(scene, 3, 0.15)} />
      <TexRow x={1000} y={500} tex="2 \cdot 6561" size={72} start={L(scene, 4, 0.05)} />
      <TexRow x={1360} y={500} tex="= 13122" size={72} start={L(scene, 4, 0.5)} />
      <Badge x={1400} y={680} text="A  13122" start={L(scene, 4, 0.58)} chime={L(scene, 4, 1)} />
    </>
  );
};
