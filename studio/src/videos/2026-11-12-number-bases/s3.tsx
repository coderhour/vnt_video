import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, BLU, BaseChip, Chart, type Col, F, FORM, GRN, Mk, Odo, Tag, Toks, VIO, num, tB, tD, tP, tR, tV, wheelsFrom, wx } from './parts';

const H = (scene: Parameters<SceneComponent>[0]['scene'], i: number, t: number) => at(scene, i, t);

const Hd: React.FC<{ x: number; y: number; o: number; children: React.ReactNode; size?: number; w?: number }> = ({ x, y, o, children, size = 56, w = 180 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: 70, borderRadius: 20, background: 'rgba(60,131,246,0.14)', border: `4px solid ${BLU}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, whiteSpace: 'nowrap' }}>
      <Tex tex={String(children)} size={size} color={BLU} />
    </div>
  );

// =====================================================================================
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k: number) => H(scene, i, k);
  const o1 = 1 - F(f, t(2, 0.0), 10);
  const o2 = F(f, t(2, 0.0), 12) * (1 - F(f, t(5, 0.0), 10));
  const o3 = F(f, t(5, 0.0), 12);
  const strike = F(f, t(0, 0.3), 12);
  // trap 2 chart
  const swap = t(4, 0.1);
  const cols2: Col[] = [
    { head: '16', head2: '8', headColor: C.red, headColor2: BLU, swapAt: swap, headAt: t(2, 0.0) + 4, digit: '1', digitAt: t(3, 0.1), prod: tR('16'), prod2: '8', prodAt: t(3, 0.62) },
    { head: '8', head2: '4', headColor: C.red, headColor2: BLU, swapAt: swap, headAt: t(2, 0.0) + 4, digit: '0', digitAt: t(3, 0.16), prod: tR('0'), prod2: '0', prodAt: t(3, 0.72) },
    { head: '4', head2: '2', headColor: C.red, headColor2: BLU, swapAt: swap, headAt: t(2, 0.0) + 4, digit: '1', digitAt: t(3, 0.22), prod: tR('4'), prod2: '2', prodAt: t(3, 0.82) },
    { head: '2', head2: '1', headColor: C.red, headColor2: BLU, swapAt: swap, headAt: t(2, 0.0) + 4, digit: '1', digitAt: t(3, 0.28), prod: tR('2'), prod2: '1', prodAt: t(3, 0.9), tag: 'b^0 = 1', tagAt: t(4, 0.55) },
  ];
  const ev3: [number, number][] = [[0, 0], [-100, 11]];
  return (
    <>
      {/* trap 1 */}
      <div style={{ opacity: o1 }}>
        <div style={{ position: 'absolute', left: 150, top: 230, width: 640, height: 400, background: C.card, borderRadius: 44, border: `8px solid ${C.red}`, boxShadow: '0 10px 34px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 240, fontWeight: 900, opacity: F(f, t(0, 0.0), 10), whiteSpace: 'nowrap' }}>
          <span>2</span>
          <span style={{ position: 'relative', display: 'inline-block', color: C.red }}>
            5
            <span style={{ position: 'absolute', left: -10, top: '50%', height: 16, width: `${(strike * 100) + 20}%`, maxWidth: 170, background: C.red, borderRadius: 8, transform: 'rotate(-14deg)' }} />
          </span>
          <span style={{ color: VIO, fontSize: 110, alignSelf: 'flex-end', marginBottom: 70, marginLeft: 6 }}>5</span>
        </div>
        <Tag x={150} y={670} start={t(0, 0.35)} color={C.red} size={52}>not a base-5 number</Tag>
        <div style={{ position: 'absolute', left: 920, top: 230, fontSize: 60, fontWeight: 900, color: VIO, opacity: F(f, t(0, 0.55)) }}>base-5 digits</div>
        <div style={{ position: 'absolute', left: 920, top: 330, display: 'flex', gap: 24 }}>
          {[0, 1, 2, 3, 4].map((d) => (
            <div key={d} style={{ width: 150, height: 170, borderRadius: 30, background: '#fff', border: `6px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, color: AMB, opacity: F(f, t(0, 0.62 + d * 0.06), 8), boxShadow: '0 6px 18px rgba(30,40,80,0.08)' }}>
              {d}
            </div>
          ))}
        </div>
        <Toks y={680} x={920} toks={[{ tex: `${tV('5')} = ${num('10', 5)}`, at: t(1, 0.3) }]} size={150} />
        <Mk x={1740} y={730} ok start={t(1, 0.7)} />
      </div>
      {/* trap 2 */}
      <div style={{ opacity: o2 }}>
        <BaseChip x={604} y={130} start={t(2, 0.0) + 6} size={56}>base 2</BaseChip>
        <Chart x={604} y={330} cols={cols2} scale={1.25} origin="960px 330px" />
        <Toks y={680} cx={960} toks={[{ tex: tR('16 + 0 + 4 + 2'), at: t(3, 0.62) }, { tex: tR('= 22'), at: t(3, 0.9) }]} size={96} out={t(4, 0.1)} />
        <Mk x={1500} y={705} ok={false} start={t(3, 0.95)} out={t(4, 0.1)} />
        <Toks y={680} cx={960} toks={[{ tex: `${tP('8')} + 0 + ${tP('2')} + ${tP('1')}`, at: t(4, 0.45) }, { tex: `= ${tV('11')}`, at: t(4, 0.8) }]} size={96} />
        <Mk x={1500} y={705} ok start={t(4, 0.85)} />
      </div>
      {/* trap 3 */}
      <div style={{ opacity: o3 }}>
        <Toks y={150} x={150} toks={[{ tex: `${tV('11')} = ${num('102', 3)}`, at: t(5, 0.3) }]} size={120} />
        <Mk x={850} y={185} ok start={t(5, 0.45)} />
        <Toks y={330} x={150} toks={[{ tex: tR(`12_{${tB('3')}} = 1 \\cdot 3 + 2 = 5`), at: t(5, 0.65) }]} size={96} />
        <Mk x={1120} y={350} ok={false} start={t(5, 0.9)} />
        <BaseChip x={150} y={560} start={t(5, 0.4)} size={52}>base 3</BaseChip>
        <Odo cx={960} cy={650} chs={wheelsFrom(3, 3, ev3)} glow={[0, ease(f, t(6, 0.2), 10), 0]} />
        <div style={{ position: 'absolute', left: 960 - 350, width: 700, top: 775, textAlign: 'center', fontSize: 52, fontWeight: 900, color: BLU, opacity: F(f, t(6, 0.2)) }}>holds the threes</div>
      </div>
    </>
  );
};

// =====================================================================================
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, k: number) => F(f, at(scene, i, k), 10);
  const cards: [string, string][] = [
    ['Into base 8: bundle', VIO],
    ['Digit counts: powers', BLU],
    ['Reversed digits: digit rule', AMB],
  ];
  const ev: [number, number][] = [[0, 0], [at(scene, 0, 0.3), 9]];
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 130, width: 1800, height: 690, background: C.card, borderRadius: 40, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 165, display: 'flex', justifyContent: 'center', opacity: g(0, 0.15), whiteSpace: 'nowrap' }}>
        <Tex tex={FORM} size={84} />
      </div>
      <BaseChip x={150} y={330} start={at(scene, 0, 0.3)} size={48}>base 3</BaseChip>
      <Odo cx={420} cy={500} chs={wheelsFrom(3, 3, ev)} w={120} h={150} pitch={140} fs={100} />
      {[0, 1, 2].map((k) => (
        <Hd key={k} x={wx(420, 3, 140, k)} y={605} o={g(0, 0.5 + k * 0.08)} size={50} w={118}>{['1', '3', '9'][k]}</Hd>
      ))}
      <Tag x={760} y={360} start={at(scene, 0, 0.7)} color={AMB} size={56}>
        <Tex tex="\text{digits } 0 \ldots b - 1" size={60} color="#fff" />
      </Tag>
      <Tag x={760} y={480} start={at(scene, 0, 0.82)} color={VIO} size={56}>
        <Tex tex="b = 2, 3, 4, \ldots" size={60} color="#fff" />
      </Tag>
      <Toks y={590} x={760} toks={[{ tex: `${num('100', 3)} = ${tV('9')} = ${tP('3^2')}`, at: at(scene, 0, 0.9) }]} size={72} />
      <div style={{ position: 'absolute', left: 90, top: 730, display: 'flex', gap: 30 }}>
        {cards.map(([tx, col], i) => {
          const o = g(1, 0.2 + i * 0.25);
          return (
            <div key={tx} style={{ background: col, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 24}px)` }}>
              {tx}
            </div>
          );
        })}
      </div>
      <SignOff start={at(scene, 2, 0.6)} text="Keep rolling those odometers!" />
    </>
  );
};
void [GRN, tD];
