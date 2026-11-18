import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { AMB, BLU, Bars, CChip, F, GRN, Mk, PX4, PlaceChart, Rw, Say, Tag, VIO, cue, tD, tN, tR, tS } from './parts';

const fall = (f: number, a: number) => 1 - ease(f, a, 10);

// =====================================================================================
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string) => cue(scene, i, p);
  const o2 = at(scene, 2, 0.0);
  const o4 = at(scene, 4, 0.0);
  const A1 = fall(f, o2);
  const sAt = [t(3, 'six minus'), t(3, 'minus two plus'), t(3, 'plus zero'), t(3, 'zero minus')];
  void sAt;
  return (
    <>
      {/* Trap 1 */}
      <div style={{ opacity: A1 }}>
        <div style={{ position: 'absolute', left: 110, top: 200, width: 760, height: 420, borderRadius: 44, background: C.card, border: `8px solid ${C.red}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: F(f, 0, 10) }} />
        <Tag x={150} y={165} start={0} color={C.red} size={50}>
          Trap 1
        </Tag>
        <div style={{ position: 'absolute', left: 110, width: 760, top: 290, textAlign: 'center', fontSize: 230, fontWeight: 900, color: BLU, opacity: F(f, t(0, 'one thousand'), 10) }}>1899</div>
        <Rw x={960} y={240} size={72} toks={[
          { tex: '1 + 8 + 9 + 9 =', at: t(0, 'has digit sum') - 6 },
          { tex: tS('27'), at: t(0, 'twenty-seven') },
          { tex: `${tD('?')}`, at: t(0, 'twenty-seven') + 8 },
        ]} />
        <Rw x={960} y={380} size={72} toks={[{ tex: `1899 = ${tD('27')} \\times 70 + 9`, at: t(1, "but it's") }]} />
        <Mk x={1780} y={398} ok={false} start={t(1, 'plus nine')} />
        <Rw x={960} y={520} size={72} toks={[{ tex: `10 - 1 = ${tS('9')}`, at: t(1, 'ten minus one') }]} />
        <Tag x={960} y={680} start={t(1, 'only works')} color={VIO} size={56}>
          digit sum: only 3 and 9
        </Tag>
      </div>
      {/* Trap 2 */}
      <div style={{ opacity: ease(f, o2 + 4, 10) }}>
        <Tag x={150} y={150} start={o2 + 4} color={C.red} size={50}>
          Trap 2
        </Tag>
        <PlaceChart digits={['2', '0', '2', '6']} dAt={[o2 + 6, o2 + 10, o2 + 14, o2 + 18]} cellAt={o2 + 4} labAt={-99} labels={[]} ul={[undefined, o2 + 40, undefined, o2 + 40]} />
        {[3, 2, 1, 0].map((i, k) => (
          <CChip key={i} cx={PX4[i]} cy={545} start={t(2, 'ones digit') + k * 6} bg={k % 2 === 0 ? GRN : AMB} size={64} w={90}>
            {k % 2 === 0 ? '+' : '−'}
          </CChip>
        ))}
        <Say x={PX4[3] - 250} y={610} w={500} align="center" size={52} color={GRN} start={t(2, 'ones digit')}>
          ↑ start here
        </Say>
        <Rw x={1000} y={200} size={68} toks={[
          { tex: '6 - 2 + 0 - 2 =', at: t(3, 'six minus') },
          { tex: tS('2'), at: t(3, 'is two') },
        ]} />
        <Rw x={1000} y={320} size={68} toks={[{ tex: `2026 = ${tD('11')} \\times 184 + ${tS('2')}`, at: t(3, 'check') }]} />
        <Mk x={1810} y={338} ok start={t(3, 'plus two')} />
        <Tag x={1000} y={430} start={t(4, 'from the left')} color={C.red} size={46}>
          from the left
        </Tag>
        <Rw x={1000} y={500} size={68} toks={[{ tex: `${tR('2 - 0 + 2 - 6 = -2')}`, at: t(4, 'two minus zero') }]} />
        <Rw x={1000} y={610} size={68} toks={[{ tex: `-2 + 11 = 9 \\ne 2`, at: t(4, 'add eleven') }]} />
        <Mk x={1740} y={628} ok={false} start={t(4, 'not two')} />
        <Tag x={150} y={740} start={t(4, 'only the yes')} color={VIO} size={46}>
          yes / no: either end
        </Tag>
        <Tag x={700} y={740} start={t(4, 'only the yes') + 10} color={GRN} size={46}>
          remainder: start at the ones
        </Tag>
      </div>
    </>
  );
};

// =====================================================================================
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string) => cue(scene, i, p);
  const g = (i: number, p: number) => F(f, at(scene, i, p), 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 130, width: 1800, height: 700, background: C.card, borderRadius: 40, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <Bars kind="nine" x0={130} y={300} u={54} lab={48} start={at(scene, 0, 0.05)} />
      <Bars kind="eleven" x0={130} y={500} u={54} lab={48} start={at(scene, 0, 0.35)} />
      <Rw x={800} y={200} size={56} toks={[{ tex: `10 \\equiv ${tS('1')} \\pmod{${tD('9')}} \\Rightarrow ${tN('N')} \\equiv ${tS('\\text{digit sum}')}`, at: t(0, 'nine') }]} />
      <Rw x={800} y={320} size={56} toks={[{ tex: `10 \\equiv ${tS('-1')} \\pmod{${tD('11')}} \\Rightarrow ${tN('N')} \\equiv ${tS('\\text{alt. sum}')}`, at: t(0, 'alternate') }]} />
      <Rw x={800} y={440} size={56} toks={[{ tex: `${tD('1001')} = ${tD('7')} \\times ${tD('11')} \\times ${tD('13')}`, at: t(1, 'one thousand one') }]} />
      <Say x={800} y={560} w={1000} size={46} color={C.muted} start={g(0, 0.6)}>
        ten sits one away from nine and from eleven
      </Say>
      {[
        ['92 631: three tests', VIO, 100, 0.45],
        ['1, 2, 3, 4: equal pairs', GRN, 640, 0.65],
        ['abccba: 99(c − a)', AMB, 1260, 0.85],
      ].map(([txt, col, x, p]) => (
        <Tag key={txt as string} x={x as number} y={700} start={at(scene, 1, p as number)} color={col as string} size={44}>
          {txt as string}
        </Tag>
      ))}
      <SignOff start={at(scene, 2, 0.35)} text="Happy digit hunting!" />
    </>
  );
};
