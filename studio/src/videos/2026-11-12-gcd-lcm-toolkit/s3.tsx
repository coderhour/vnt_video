import { useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { F, R_CUTS, R_H, R_LEFTS, R_W, RectFig } from './fig';
import { AMB, CEq, Eq, GRN, Mk, Say, Tag, VIO, tA, tB, tG, tR } from './parts';

const RED = (s: string) => `{\\color{#ef4343}${s}}`;
const GREEN = (s: string) => `{\\color{#21c45d}${s}}`;

// =====================================================================================
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o1 = at(scene, 3, 0);
  const o2 = at(scene, 7, 0);
  const fig = 1 - F(f, o1, 10);
  const XA = 110;
  const XB = 980;
  const XC = 470;
  return (
    <>
      {/* Trap 1 */}
      <div style={{ opacity: fig }}>
        <Stage>
          <RectFig ox={120} oy={270} k={30} w={21} h={6} cuts={R_CUTS} cutAt={[at(scene, 0, 0.82), 1e9, 1e9, 1e9]} lift={30} wl={R_W} hl={R_H} lefts={R_LEFTS} labSize={46} />
        </Stage>
        <Eq x={860} y={270} start={at(scene, 1, 0.3)} out={o1} tex={`${tG()}(21, 6) ${RED('\\ne 15')}`} size={84} />
        <Mk x={1620} y={296} ok={false} start={at(scene, 1, 0.5)} out={o1} />
        <Say x={860} y={400} start={at(scene, 1, 0.6)} out={o1} size={56} weight={800} color={C.red} w={900}>15 doesn&apos;t divide 6</Say>
        <Eq x={120} y={590} start={at(scene, 2, 0.1)} out={o1} tex={`${tG()}(21, 6) \\to ${tG()}(15, 6) \\to \\dots \\to`} size={72} />
        <Tag x={1520} y={598} start={at(scene, 2, 0.6)} out={o1} color={VIO} size={50}>remainder 0</Tag>
        <Tag x={120} y={715} start={at(scene, 2, 0.4)} out={o1} color={GRN} size={54}>keep going</Tag>
      </div>
      {/* Trap 2 */}
      <div style={{ opacity: 1 - F(f, o2, 10) }}>
        <Eq x={XA} y={200} start={at(scene, 3, 0.3)} tex={`4(n + 6) ${RED('\\ne 4n + 6')}`} size={68} />
        <Mk x={XA + 690} y={222} ok={false} start={at(scene, 4, 0.5)} />
        <Eq x={XA} y={330} start={at(scene, 4, 0.7)} tex={`4(n + 6) = ${GREEN('4n + 24')}`} size={68} />
        <Mk x={XA + 750} y={352} ok start={at(scene, 4, 0.9)} />
        <Eq x={XB} y={200} start={at(scene, 5, 0.1)} tex={RED('(4n + 6) - (4n + 1) = 5')} size={64} />
        <Eq x={XB} y={320} start={at(scene, 5, 0.55)} tex={RED('n + 6 = 10 \\Rightarrow n = 4')} size={64} />
        <Eq x={XC} y={560} start={at(scene, 6, 0.25)} tex={RED('4 \\times 4 + 1 = 17')} size={72} />
        <Eq x={XC} y={680} start={at(scene, 6, 0.6)} tex={`${RED('\\text{GCD}(10, 17) = 1')}`} size={72} />
        <Mk x={XC + 680} y={705} ok={false} start={at(scene, 6, 0.85)} />
      </div>
      {/* Trap 3 */}
      <CEq y={190} x0={0} w={1920} start={at(scene, 7, 0.45)} tex={`${tR('2n + 1')} \\qquad ${tR('2n + 3')}`} size={84} />
      <Tag x={645} y={300} start={at(scene, 8, 0.5)} color={AMB} size={44}>odd</Tag>
      <Tag x={1135} y={300} start={at(scene, 8, 0.5)} color={AMB} size={44}>odd</Tag>
      <CEq y={400} start={at(scene, 7, 0.8)} tex={`(2n + 3) - (2n + 1) = ${tR('2')}`} size={76} />
      <CEq y={510} start={at(scene, 8, 0.12)} tex={`${tG()}\\text{ divides } ${tR('2')}`} size={76} />
      <CEq y={615} start={at(scene, 8, 0.72)} tex={`${tG()} = ${tG('1')}\\text{ (always)}`} size={80} />
      <Tag x={360} y={770} start={at(scene, 9, 0.2)} color={VIO} size={44}>a limit, not the answer: check it&apos;s reached</Tag>
    </>
  );
};

// =====================================================================================
export const Tips: SceneComponent = ({ scene }) => (
  <>
    <CEq y={200} start={at(scene, 0, 0.1)} tex={`n \\qquad\\qquad n + 1`} size={120} />
    <CEq y={410} start={at(scene, 1, 0.1)} tex={`(n + 1) - n = ${tR('1')}`} size={84} />
    <CEq y={560} start={at(scene, 1, 0.55)} tex={`${tG()}(n,\\ n + 1) = ${tG('1')}`} size={96} />
  </>
);

// =====================================================================================
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  const cardsAt = (i: number) => at(scene, 1, 0.15 + i * 0.25);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 120, width: 1800, height: 710, background: C.card, borderRadius: 40, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <CEq y={160} start={at(scene, 0, 0.25)} tex={`${tG()}(${tA()}, ${tB()}) = ${tG()}(${tR('a - b')}, ${tB()})`} size={100} />
      <Stage>
        <RectFig ox={140} oy={340} k={36} w={21} h={6} cuts={R_CUTS} cutAt={[-1000, -1000, -1000, -1000]} lift={36} glow={-1000} wl={R_W} hl={R_H} lefts={R_LEFTS} labSize={46} />
      </Stage>
      <Tag x={110} y={690} start={at(scene, 0, 0.8)} color={GRN} size={46}>use remainders to jump ahead</Tag>
      <Tag x={980} y={360} start={cardsAt(0)} color={VIO} size={46}>1001 &amp; 1309: subtract</Tag>
      <Tag x={980} y={470} start={cardsAt(1)} color={AMB} size={46}>Smallest n: cancel the n&apos;s</Tag>
      <Tag x={980} y={580} start={cardsAt(2)} color={C.blue} size={46}>Largest GCD: check it&apos;s reached</Tag>
      <SignOff start={at(scene, 2, 0.6)} text="Keep cutting squares!" />
    </>
  );
};
void Say;
