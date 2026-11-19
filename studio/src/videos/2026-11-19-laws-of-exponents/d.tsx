import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { RULES } from './a';
import { BLU, Brace, F, Mk, Say, Tag, Tile, Tx, VIO, cl, tA, tilePop } from './parts';

const RED = C.red;

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const g1 = T(1, 0.0);
  const g2 = T(2, 0.0);
  const o1 = 1 - ease(f, g1 - 2, 10);
  const o2 = ease(f, g1 + 4, 8) * (1 - ease(f, g2 - 2, 10));
  const o3 = ease(f, g2 + 4, 8);
  const mid = 1920 / 2;
  return (
    <>
      <div style={{ opacity: o1 }}>
        <Tx x={mid} y={200} center mid tex="2^3 \times 2^4" size={100} start={T(0, 0.05)} />
        {[0, 1, 2, 3, 4, 5, 6].map((k) => (
          <Tile key={k} x={mid - 245 + 70 * k} y={350} kind="2" size={56} gap={14} s={tilePop(f, T(0, 0.3 + 0.03 * k))} times={k < 6 ? 1 : 0} />
        ))}
        <Brace x1={mid - 245} x2={mid + 175 + 56} y={420} dir="down" color={C.green} label="7" labelSize={44} o={F(f, T(0, 0.55))} />
        <div style={{ position: 'absolute', left: mid + 130, top: 530, opacity: F(f, T(0, 0.5)), whiteSpace: 'nowrap' }}>
          <span style={{ position: 'relative', display: 'inline-block' }}>
            <Tex tex={`${cl(RED, '4^7')}`} size={84} />
            <span style={{ position: 'absolute', left: -6, right: -6, top: '48%', height: 8, background: RED, borderRadius: 4 }} />
          </span>
        </div>
        <Mk x={mid + 300} y={535} ok={false} start={T(0, 0.56)} size={64} />
        <Tag x={mid + 215} y={640} start={T(0, 0.68)} color={RED} size={36} center>base stays 2</Tag>
        <Tx x={mid - 330} y={560} center mid tex="= 2^7" size={84} start={T(0, 0.8)} color={C.green} />
        <Mk x={mid - 200} y={535} ok start={T(0, 0.88)} size={64} />
      </div>
      <div style={{ opacity: o2 }}>
        <Tx x={mid} y={250} center mid tex="2^3 + 2^4 = 8 + 16 = 24" size={92} start={g1 + 6} />
        <Tx x={mid - 40} y={500} center mid tex="2^{3+4} = 2^7 = 128" size={84} start={T(1, 0.62)} color={RED} />
        <Mk x={mid + 330} y={475} ok={false} start={T(1, 0.72)} size={64} />
        <Tx x={mid} y={640} center mid tex="24 \ne 128" size={84} start={T(1, 0.82)} />
        <Tag x={mid} y={340} start={T(1, 0.88)} color={VIO} size={40} center>no rule for sums</Tag>
      </div>
      <div style={{ opacity: o3 }}>
        <Tx x={mid - 40} y={240} center mid tex="2^{-3} = -8" size={96} start={g2 + 6} color={RED} />
        <Mk x={mid + 280} y={215} ok={false} start={g2 + 14} size={64} />
        <Tx x={mid - 40} y={440} center mid tex="2^{-3} = \dfrac{1}{8}" size={96} start={g2 + 40} color={C.green} />
        <Mk x={mid + 270} y={415} ok start={g2 + 48} size={64} />
        <Tx x={mid - 40} y={660} center mid tex="5^0 = 1" size={96} start={T(2, 0.7)} color={C.green} />
        <Mk x={mid + 220} y={635} ok start={T(2, 0.78)} size={64} />
      </div>
    </>
  );
};

const CARD_Y = (i: number) => [190, 330, 470, 600, 750][i];
const FRAC = (i: number) => i === 1 || i === 4; // the rows with a stacked fraction need a taller band
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const hl = (i: number) => (i < 2 ? ease(f, T(0, 0.1), 10) * (1 - ease(f, T(1, 0.0), 10)) : i === 2 || i === 4 ? ease(f, T(1, 0.1), 10) : 0);
  return (
    <>
      <Tag x={1180} y={140} start={T(0, 0.0)} color={C.primary} size={44}>count the copies</Tag>
      {RULES.map((r, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: 100, top: CARD_Y(i) - (FRAC(i) ? 75 : 58), width: 920, height: FRAC(i) ? 150 : 116, borderRadius: 24, background: `rgba(12,194,129,${0.2 * hl(i)})` }} />
          <div style={{ position: 'absolute', left: 120, top: CARD_Y(i), transform: 'translateY(-50%)', width: 52, height: 52, borderRadius: '50%', background: C.primary, color: '#fff', fontSize: 32, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
          <Tx x={200} y={CARD_Y(i)} mid tex={r.tex} size={58} start={2} />
        </div>
      ))}
      <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: ease(f, T(0, 0.2), 10) }} width={1920} height={1080}>
        <path d={`M 770 ${CARD_Y(0) - 30} L 790 ${CARD_Y(0) - 30} L 790 ${CARD_Y(1) + 30} L 770 ${CARD_Y(1) + 30}`} fill="none" stroke={VIO} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Tag x={810} y={(CARD_Y(0) + CARD_Y(1)) / 2 - 28} start={T(0, 0.2)} color={VIO} size={34}>same base</Tag>
      <Say x={1100} y={300} size={44} color={C.ink} start={T(1, 0.5)}>Primes: 20<sup>10</sup> ÷ (5<sup>9</sup> · 8<sup>3</sup>) = 10240</Say>
      <Say x={1100} y={400} size={44} color={C.ink} start={T(1, 0.65)}>Digits of 4<sup>12</sup> · 5<sup>20</sup>: 22</Say>
      <Say x={1100} y={500} size={44} color={C.ink} start={T(1, 0.8)}>Order: z &lt; x &lt; y</Say>
      <SignOff start={T(2, 0.6)} text="Now go power up!" />
    </>
  );
};

export { BLU, tA };
