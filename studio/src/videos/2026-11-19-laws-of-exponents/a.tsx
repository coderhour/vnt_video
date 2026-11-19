import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, BLU, Brace, Chime, F, Mk, Say, Tag, Tile, Tx, VIO, cl, tA, tM, tN, tilePop, win } from './parts';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** The top row `2^3 × 2^2 = 2^6 ?`; the 2^6 ? gets struck out and 2^5 appears. Shared by intro and hook. */
export const TopRow: React.FC<{ y: number; size: number; strike?: number; five?: number; pulse?: number }> = ({ y, size, strike = 0, five = 0, pulse = 0 }) => (
  <div style={{ position: 'absolute', left: 0, width: 1920, top: y, transform: 'translateY(-50%)', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: size * 0.3, whiteSpace: 'nowrap' }}>
    <Tex tex="2^3 \times 2^2 =" size={size} />
    <span style={{ position: 'relative', display: 'inline-block', transform: `scale(${1 + 0.12 * pulse})`, opacity: 1 - 0.35 * strike }}>
      <Tex tex={`2^6 \\; ${cl(C.red, '?')}`} size={size} />
      {strike > 0 && <span style={{ position: 'absolute', left: -6, top: '50%', height: size * 0.09, width: `calc(${strike * 100}% + 12px)`, background: C.red, borderRadius: 6 }} />}
    </span>
    <span style={{ opacity: five, transform: `scale(${0.7 + 0.3 * five})`, display: 'inline-block' }}>
      <Tex tex="2^5" size={size * 1.15} color={C.green} />
    </span>
  </div>
);

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const sh = ease(f, T(1, 0), 20);
  const p0 = T(0, 0.8);
  const pulse = ease(f, p0, 6) * (1 - ease(f, p0 + 8, 10));
  return <TopRow y={lerp(360, 180, sh)} size={lerp(130, 84, sh)} pulse={pulse} />;
};

// ---------------------------------------------------------------------------
const X0 = 160;
const tx = (k: number) => X0 + 115 * k;

export const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fps = 30;
  const T = (i: number, t = 0) => at(scene, i, t);
  const Y = 420;
  const sl = ease(f, T(1, 0.02), 32); // the two tiles slide left
  const bx = (k: number) => 640 + 115 * k + (tx(3 + k) - (640 + 115 * k)) * sl;
  const fiveT = T(1, 0.66);
  const out = 1 - ease(f, scene.frames - 12, 10);
  const smallRow = F(f, T(2, 0.1));
  const braceOut = 1 - ease(f, T(1, 0.02), 8);
  return (
    <div style={{ opacity: out }}>
      <TopRow y={180} size={84} strike={F(f, fiveT, 10)} five={F(f, fiveT, 12)} />
      {[0, 1, 2].map((k) => (
        <Tile key={k} x={tx(k)} y={Y} kind="2" s={tilePop(f, T(0, 0.35 + 0.08 * k), fps)} times={k < 2 ? 1 : sl > 0.99 ? 1 : 0} />
      ))}
      {[0, 1].map((k) => (
        <Tile key={3 + k} x={bx(k)} y={Y} kind="2" s={tilePop(f, T(0, 0.74 + 0.08 * k), fps)} times={k === 0 ? 1 : 0} hl={sl > 0 && sl < 0.99 ? 1 : 0} />
      ))}
      <Brace x1={tx(0)} x2={tx(2) + 80} y={Y + 92} dir="down" color={VIO} label={`2^3`} o={F(f, T(0, 0.64)) * braceOut} />
      <Brace x1={640} x2={640 + 115 + 80} y={Y + 92} dir="down" color={AMB} label={`2^2`} o={F(f, T(0, 0.96)) * braceOut} />
      <Brace x1={tx(0)} x2={tx(4) + 80} y={Y + 92} dir="down" color={C.green} label="5" o={F(f, T(1, 0.34))} />
      <Tx x={960} y={680} tex="2^3 \times 2^2 = 2^{3+2} = 2^5" size={64} start={T(2, 0.12)} center mid />
      <Tag x={960} y={760} start={T(2, 0.4)} color={C.primary} center>count the copies</Tag>
      <Chime at={T(1, 0.97)} />
      {void smallRow}
    </div>
  );
};

// ---------------------------------------------------------------------------
const RX = 200;
const CY = (i: number) => [182, 298, 420, 560, 655, 760][i];

const Badge: React.FC<{ n: number; y: number; start: number; hl?: number }> = ({ n, y, start, hl = 0 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 110, top: y, transform: 'translateY(-50%)', width: 58, height: 58, borderRadius: '50%', background: C.primary, color: '#fff', fontSize: 36, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, boxShadow: hl ? `0 0 0 ${8 * hl}px rgba(12,194,129,0.25)` : undefined }}>{n}</div>
  );
};

export const RULES: { tex: string; tag: string }[] = [
  { tex: `${tA('a')}^{${tM()}} \\cdot ${tA('a')}^{${tN()}} = ${tA('a')}^{${tM()}+${tN()}}`, tag: 'multiply → add' },
  { tex: `\\dfrac{${tA('a')}^{${tM()}}}{${tA('a')}^{${tN()}}} = ${tA('a')}^{${tM()}-${tN()}}`, tag: 'divide → subtract, a ≠ 0' },
  { tex: `(${tA('a')}^{${tM()}})^{${tN()}} = ${tA('a')}^{${tM()}${tN()}}`, tag: 'power of a power' },
  { tex: `(${tA('a')}${cl('#d6458c', 'b')})^{${tN()}} = ${tA('a')}^{${tN()}} ${cl('#d6458c', 'b')}^{${tN()}}`, tag: 'power of a product' },
  { tex: `${tA('a')}^0 = 1 \\qquad ${tA('a')}^{-${tN()}} = \\dfrac{1}{${tA('a')}^{${tN()}}}`, tag: 'a ≠ 0' },
];

export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const starts = [T(1, 0.12), T(2, 0.12), T(3, 0.12), T(4, 0.12), T(5, 0.12)];
  const tagsOut = T(7, 0.0);
  const tagOut = (k: number) => (k === 0 || k === 1 || k === 3 ? T(6, 0.1) : tagsOut);
  return (
    <>
      <Tag x={520} y={44} start={T(0, 0.02)} color={C.violet} size={36}>Laws of Exponents</Tag>
      <Tag x={1150} y={160} start={T(0, 0.82)} color={C.primary} size={36}>shows up on the AMC 8</Tag>
      <Tx x={RX} y={CY(0)} mid tex={`${tA('a')}^{${tM()}} = \\underbrace{${tA('a')} \\cdot ${tA('a')} \\cdots ${tA('a')}}_{${tM()}\\ \\text{copies}}`} size={56} start={T(0, 0.3)} />
      {RULES.map((r, k) => {
        const i = k + 1;
        const hl = k < 2 ? win(f, T(6, 0.1), undefined) : 0;
        return (
          <div key={k}>
            <Badge n={i} y={CY(i)} start={starts[k]} />
            <Tx x={RX} y={CY(i)} mid tex={r.tex} size={72} start={starts[k]} />
            <Say x={1000} y={CY(i)} mid size={40} weight={800} color={C.muted} start={starts[k] + 6} out={tagOut(k)}>{r.tag}</Say>
            {void hl}
          </div>
        );
      })}
      <Tag x={1000} y={CY(1) - 26} start={T(6, 0.2)} color={VIO} size={36} out={tagsOut}>same base</Tag>
      <Tag x={1000} y={CY(2) - 26} start={T(6, 0.25)} color={VIO} size={36} out={tagsOut}>same base</Tag>
      <Tag x={1000} y={CY(4) - 26} start={T(6, 0.6)} color={C.primary} size={36} out={tagsOut}>backwards: same exponent</Tag>
      <Say x={1000} y={330} size={44} color={C.muted} start={T(7, 0.1)}>Quick check</Say>
      <Tx x={1000} y={400} tex={`(2^2)^3 = 4^3 = 64`} size={60} start={T(7, 0.2)} />
      <Tx x={1000} y={520} tex={`2^{2 \\times 3} = 2^6 = 64`} size={60} start={T(7, 0.55)} />
      <Mk x={1640} y={534} ok start={T(7, 0.9)} />
    </>
  );
};

export { BLU, Mk };
