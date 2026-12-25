import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at as L, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { BoxRow, Card, Chime, Chip, Choices, FigA, G, Lbl, Mk, NEVER, QCard, R, T, TexAt, TICK, TEAL, V, win } from './parts';

// ============================================================ s2-shift
export const Shift: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <TexAt x={960} y={140} start={l(0, 0.15)} size={72} tex={'x^2-2x+1=(x-1)(x-1)=(x-1)^2'} w={1500} />
      <TexAt x={960} y={290} start={l(1, 0.5)} size={76} tex={`t=x-1`} w={800} />
      <TexAt x={960} y={410} start={l(1, 0.75)} size={76} tex={`x=1+t`} w={800} />
      <TexAt x={960} y={600} start={l(2, 0)} end={l(2, 0.3)} size={76} tex={`\\text{divisor}=(x-1)^2`} w={1200} />
      <TexAt x={960} y={600} start={l(2, 0.3)} size={76} tex={`\\text{divisor}=${V('t^2')}`} w={1200} />
    </>
  );
};

// ============================================================ s2-pick
const BX = (i: number) => 360 + i * 200; // bracket i of 7: 5 brackets, "...", 1 bracket
export const Pick: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const items = [0, 1, 2, 3, 4, 6]; // bracket slots (5 is "...")
  const l3 = l(3, 0.1), l3e = l(3, 0.95);
  const prog = Math.min(1, Math.max(0, (f - l3) / (l3e - l3)));
  const tPos = Math.min(5, Math.floor(prog * 6));
  const count = Math.round(prog * 50);
  // L1: markers flip between 1 and t (deterministic)
  const val = (k: number): 't' | '1' => {
    if (f < l(1, 0.2)) return '1';
    if (f < l(2, 0)) return (Math.floor((f - l(1, 0.2)) / 14) + k * 2) % 3 === 0 ? 't' : '1';
    if (f < l(3, 0)) return '1';
    if (f < l(4, 0)) return k === tPos ? 't' : '1';
    return k === 1 || k === 3 ? 't' : '1';
  };
  const markOn = win(f, l(1, 0.1));
  return (
    <>
      <div style={{ position: 'absolute', left: BX(0) - 110, top: 205, width: BX(6) - BX(0) + 220, height: 22, border: `6px solid ${C.violet}`, borderBottom: 'none', borderRadius: '16px 16px 0 0', opacity: win(f, l(0, 0.4)) }} />
      <Lbl x={960} y={140} w={600} align="center" size={48} color={C.violet} start={l(0, 0.4)}>50 brackets</Lbl>
      {items.map((s, k) => (
        <TexAt key={s} x={BX(s)} y={250} start={l(0, 0.05 + 0.04 * k)} w={190} size={60} tex={`(1+t)`} />
      ))}
      <TexAt x={BX(5)} y={250} start={l(0, 0.3)} w={190} size={60} tex={`\\cdots`} />
      {items.map((s, k) => {
        const v = val(k);
        return (
          <div key={s} style={{ position: 'absolute', left: BX(s) - 45, top: 360, width: 90, height: 90, borderRadius: '50%', boxSizing: 'border-box', opacity: markOn, background: v === 't' ? C.violet : '#fff', border: `5px solid ${v === 't' ? C.violet : TEAL}`, color: v === 't' ? '#fff' : TEAL, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>
            {v}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 260, top: 520, width: 1400, height: 190, boxSizing: 'border-box', background: '#fff', border: `4px dashed ${C.line}`, borderRadius: 30, opacity: win(f, l(1, 0.5)) }} />
      <Lbl x={290} y={528} w={600} size={40} color={C.muted} start={l(1, 0.5)}>add up every way</Lbl>
      <TexAt x={300} y={590} start={l(2, 0.5)} w={300} align="left" size={80} tex={`1`} />
      <TexAt x={440} y={590} start={l(3, 0.95)} w={400} align="left" size={80} tex={`+\\,${V('50t')}`} />
      <Chip x={1650} y={385} color={C.violet} size={44} start={l(3, 0.1)} end={l(4, 0)}>{`× ${count}`}</Chip>
      <TexAt x={880} y={590} start={l(4, 0.5)} end={l(4, 0.97)} w={760} align="left" size={64} tex={G('+\\,(\\text{multiples of }t^2)')} />
      <Chip x={1300} y={750} color={C.muted} size={46} start={l(4, 0.3)}>{'t·t = t²'}</Chip>
    </>
  );
};

// ============================================================ s2-back
export const Back: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <TexAt x={200} y={150} start={l(0, 0.15)} w={900} align="left" size={72} tex={`x^{50}\\to 1+${V('50t')}`} />
      <TexAt x={200} y={265} start={l(0, 0.55)} w={900} align="left" size={72} tex={`x^{30}\\to 1+${V('30t')}`} />
      <Lbl x={760} y={290} w={300} size={40} color={C.muted} start={l(0, 0.6)}>30 brackets</Lbl>
      <TexAt x={200} y={395} start={l(1, 0.4)} w={900} align="left" size={72} tex={`2+${V('80t')}`} />
      <Chip x={720} y={405} color={C.red} size={44} start={l(1, 0.6)}>still in t</Chip>
      <TexAt x={200} y={525} start={l(2, 0.3)} w={1100} align="left" size={64} tex={`${V('80t')}=80(x-1)=${V('80x')}-80`} />
      <TexAt x={200} y={655} start={l(3, 0.1)} w={1200} align="left" size={72} tex={`2+80x-80=${V('80x')}+\\boxed{${T('-78')}}\\ \\checkmark`} />
      <Card x={1120} y={150} w={720} start={l(4, 0.2)} border={C.violet} size={46}>Divisor = <Tex tex={'(x-1)^2'} size={50} /><br />→ let <Tex tex={`${V('t')}=x-1`} size={50} /></Card>
      <Chime at={l(3, 1)} />
    </>
  );
};

// ============================================================ traps
const TrapCard: React.FC<{ y: number; letter: string; tex: string; note: React.ReactNode; t: number; t1: number; end: number }> = ({ y, letter, tex, note, t, t1, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 12);
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: y, width: 900, height: 164, boxSizing: 'border-box', background: '#fff', border: `5px solid ${C.red}`, borderRadius: 24, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
        <div style={{ position: 'absolute', left: 20, top: 48, background: C.red, color: '#fff', borderRadius: '50%', width: 58, height: 58, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900 }}>{letter}</div>
        <div style={{ position: 'absolute', left: 100, top: 6, whiteSpace: 'nowrap' }}><Tex tex={tex} size={52} /></div>
        <div style={{ position: 'absolute', left: 100, top: 80, lineHeight: 1.2, whiteSpace: 'nowrap', fontSize: 44, fontWeight: 800, color: C.muted, opacity: ease(f, t1, 10) }}>{note}</div>
      </div>
      <Mk x={1790} y={y + 52} ok={false} start={end} size={60} />
    </>
  );
};
export const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <TexAt x={100} y={150} start={l(0, 0.4)} w={800} align="left" size={64} tex={`x=1:\\;1-2+1=0`} />
      <TexAt x={100} y={290} start={l(1, 0.15)} w={800} align="left" size={46} tex={`\\begin{aligned}1^{50}+1^{30}&=0\\cdot(\\text{something})\\\\&\\quad+a\\cdot1+b\\end{aligned}`} />
      <TexAt x={100} y={500} start={l(1, 0.65)} w={800} align="left" size={80} tex={V('a+b=2')} />
      <TrapCard y={120} letter="D" tex={'80+(-78)=2'} note={<span style={{ color: C.red }}>a + b, not b alone</span>} t={l(2, 0.15)} t1={l(2, 0.4)} end={l(2, 0.95)} />
      <TrapCard y={292} letter="A" tex={'80(x-1)=80x-80'} note={<span>lost the <span style={{ color: C.red }}>+ 2</span></span>} t={l(3, 0.15)} t1={l(3, 0.45)} end={l(3, 0.95)} />
      <TrapCard y={464} letter="B" tex={'1-80=-79'} note={<span>but <Tex tex={'(1+1)-80=-78'} size={44} /></span>} t={l(4, 0.15)} t1={l(4, 0.5)} end={l(4, 0.95)} />
      <TrapCard y={636} letter="E" tex={'80+78=158\\neq2'} note={<span style={{ color: C.red }}>sign flipped</span>} t={l(5, 0.15)} t1={l(5, 0.4)} end={l(5, 0.95)} />
    </>
  );
};

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <FigA top={`x^{40}${R('-')}x^{10}`} minus={L(scene, 0, 0.45)} pulse={L(scene, 1, 0.6)} />
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 100, top: 160, width: 1040, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '20px 34px', fontSize: 42, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      Now <Tex tex={'x^{40}-x^{10}'} size={52} /> is divided by <span style={{ whiteSpace: 'nowrap' }}><Tex tex={'x^2-2x+1'} size={52} />.</span> The remainder is <Tex tex={'ax+b'} size={52} />. What is <Tex tex="b" size={52} />?
    </div>
    <Countdown scene={scene} seconds={5} x={1450} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-sol
export const VariantSol: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <TexAt x={160} y={140} start={l(0, 0.2)} w={900} align="left" size={72} tex={`x^{40}\\to ${V('40x')}-${T('39')}`} />
      <TexAt x={160} y={250} start={l(0, 0.6)} w={900} align="left" size={72} tex={`x^{10}\\to ${V('10x')}-${T('9')}`} />
      <TexAt x={160} y={375} start={l(1, 0.1)} w={1000} align="left" size={64} tex={`(40x-39)-(10x-9)`} />
      <BoxRow x={160} y={480} start={l(1, 0.5)} tex={V('40x-10x=30x')} size={72} fill={l(3, 0.8)} value="-30" ok />
      <TexAt x={160} y={610} start={l(2, 0.3)} w={1000} align="left" size={64} tex={`-(-9)=+9`} />
      <TexAt x={160} y={710} start={l(3, 0.1)} w={1000} align="left" size={64} tex={`${T('-39+9')}`} />
      <TexAt x={1180} y={160} start={l(4, 0.3)} w={700} align="left" size={60} tex={`x=1:\\;1-1=0`} />
      <TexAt x={1180} y={270} start={l(4, 0.6)} w={700} align="left" size={60} tex={`30\\cdot1-30=0`} />
      <Chime at={l(3, 1)} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const fade = ease(f, l(1, 0.55), 14);
  return (
    <>
      <TexAt x={200} y={130} start={l(0, 0.2)} w={900} align="left" size={76} tex={`(x-1)^2\\to ${V('t^2')}`} />
      <TexAt x={200} y={260} start={l(0, 0.55)} w={900} align="left" size={76} tex={`t=x-1`} />
      <div style={{ position: 'absolute', left: 200, top: 420, opacity: win(f, l(1, 0.1)), whiteSpace: 'nowrap' }}>
        <Tex tex={`2+${V('80t')}`} size={76} />
        <span style={{ opacity: 1 - fade }}><Tex tex={G('+\\,(\\text{multiples of }t^2)')} size={64} /></span>
      </div>
      <TexAt x={200} y={560} start={l(1, 0.75)} w={1000} align="left" size={76} tex={`\\to\\ 80x-78`} />
      <SignOff start={l(2, 0.1)} text="You have got this!" />
    </>
  );
};
void [Card, Choices, QCard, Mk, NEVER, range, BoxRow, Lbl, Chip, G];
