import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { Chs, ChipAt } from './choices';
import { PairRow, PairsPill, type Seg, SqRow, Tex } from './kit';
import { AMB, BLU, BRK, Chime, Eq, EqSplit, F, Mk, RED, Say, TICK, Tag, wf } from './parts';


// ================================================================= EXAMPLE 1
export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const r0 = L(0, 0.25);
  const b0 = W(1, 'pair');
  const c0 = W(2, 'each');
  const segs: Seg[] = [
    { k: 'g', m: ['1', '−2'], v: '−1', show: r0, br: b0, co: c0 },
    { k: 'g', m: ['+3', '−4'], v: '−1', show: r0 + 5, br: b0 + 8, co: c0 + 6 },
    { k: 'dots', show: r0 + 10 },
    { k: 'g', m: ['+99', '−100'], v: '−1', show: r0 + 15, br: b0 + 16, co: c0 + 12 },
    { k: 'one', t: '+101', show: r0 + 20, amber: W(3, 'partner') },
  ];
  const tF = W(2, 'fifty');
  const n = Math.round(50 * ease(f, tF, 24));
  return (
    <>
      <Tag x={960} y={106} center start={W(1, 'signal')} color={BRK} size={48}>signal one</Tag>
      <PairRow y={220} size={60} segs={segs} />
      <PairsPill x={90} y={450} n={n} o={ease(f, tF, 10)} />
      <EqSplit y={440} left="50\times(-1)" right="=-50" start={W(2, 'fifty', 1)} start2={W(2, 'negative', 2)} size={96} />
      <EqSplit y={580} left="-50+101" right="=51" start={W(4, 'negative')} start2={W(4, 'fifty', 1)} size={104} color={C.green} />
      <div style={{ position: 'absolute', left: 960, top: 730, transform: `translateX(-50%) translateY(${(1 - ease(f, W(5, 'odd'), 12)) * 18}px)`, opacity: ease(f, W(5, 'odd'), 12), background: C.primarySoft, border: `5px solid ${C.primary}`, borderRadius: 26, padding: '6px 36px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>
        odd number of terms → one leftover. Count it once.
      </div>
      <Chime at={W(4, 'fifty', 1)} />
    </>
  );
};

// ================================================================= EXAMPLE 2
const CH2 = ['−420', '−210', '−200', '200', '210'];

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 150, width: 1720, height: 190, boxSizing: 'border-box', background: C.card, borderRadius: 26, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', ...fadeUp(f, L(0, 0.0), 12) }} />
      <SqRow y={200} size={56} t={[W(0, 'one squared'), W(0, 'three squared'), W(0, 'and'), W(0, 'so'), W(1, 'nineteen')]} hi={W(1, 'nineteen')} />
      <Say x={120} y={370} w={900} start={W(1, 'what')} size={52} weight={800}>What is the total?</Say>
      <Chs x={110} y={480} size={72} gap={22} items={CH2.map((c, i) => ({ label: c, start: W(0, 'three squared') + 5 * i }))} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Say x={100} y={150} w={1000} start={0} size={56} weight={800}>What is the total?</Say>
    <Chs x={100} y={290} size={52} gap={12} items={CH2.map((c) => ({ label: c, start: 0 }))} />
    <SqRow y={640} size={60} t={[-50, -50, -50, -50, -50]} />
    <Countdown scene={scene} seconds={5} x={1560} y={390} tick={TICK} />
  </>
);

// ----------------------------------------------------------------- ex2-solve
export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const out = L(4, 0);
  const chs = CH2.map((c, i) => ({ label: c, start: -50, right: i === 1 ? W(6, 'choice') : undefined }));
  const row = (y: number, a: string, b: string, c: string, t0: number, t1: number, t2: number) => {
    const o = 1 - ease(f, out, 10);
    return (
      <div style={{ opacity: o }}>
        <Eq center={false} x={120} y={y} tex={a} start={t0} size={68} />
        <Eq center={false} x={120} y={y} tex={`\\phantom{${a}}${b}`} start={t1} size={68} />
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
          <g opacity={ease(f, t2, 10)} stroke={BRK} strokeWidth={7} strokeLinecap="round" fill="none">
            <line x1={965} y1={y + 52} x2={1060} y2={y + 52} />
            <path d={`M 1032 ${y + 30} L 1062 ${y + 52} L 1032 ${y + 74}`} />
          </g>
        </svg>
        <Eq center={false} x={1110} y={y} tex={c} start={t2} size={68} color={BRK} />
      </div>
    );
  };
  return (
    <>
      <SqRow y={130} size={56} t={[-50, -50, -50, -50, -50]} outline={W(0, 'bracket')} />
      {row(270, '1^2-2^2=1-4', '=-3', '1+2=3', W(1, 'one squared'), W(1, 'negative'), W(1, 'plus'))}
      {row(390, '3^2-4^2=9-16', '=-7', '3+4=7', W(2, 'three squared'), W(2, 'negative'), W(2, 'plus'))}
      <div style={{ position: 'absolute', left: 960, top: 515, transform: `translateX(-50%) translateY(${(1 - ease(f, W(3, 'when'), 12)) * 18}px)`, opacity: ease(f, W(3, 'when'), 12) * (1 - ease(f, out, 10)), whiteSpace: 'nowrap', background: C.card, borderRadius: 22, padding: '6px 34px', boxShadow: '0 6px 22px rgba(30,40,80,0.1)' }}>
        <Tex tex="(n+1)^2-n^2=n+(n+1)" size={76} />
      </div>
      <Tag x={960} y={648} center start={W(3, 'difference')} out={out} color={BRK} size={48} outline>Core Formula: Difference of squares</Tag>
      <Eq y={240} tex="\text{total}=-(1+2+3+\cdots+20)" size={84} start={W(4, 'negative')} />
      <Tag x={960} y={366} center start={W(5, 'one')} out={W(6, 'negative')} color={BRK} size={48} outline>Core Formula: Arithmetic series</Tag>
      <EqSplit y={468} left="\dfrac{20\times21}{2}" right="=210" start={W(5, 'twenty')} start2={W(5, 'two hundred')} size={88} out={W(6, 'negative')} />
      <Eq y={480} tex="-210" size={130} color={C.green} start={W(6, 'negative')} />
      <Chs x={110} y={745} size={52} gap={16} items={chs} />
      <Chime at={W(6, 'choice')} />
      <Confetti x={1500} y={300} start={W(6, 'choice')} seed={7} />
    </>
  );
};

// ----------------------------------------------------------------- ex2-check
const Row: React.FC<{ y: number; letter: string; start: number; children: React.ReactNode }> = ({ y, letter, start, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 120, top: y, display: 'flex', alignItems: 'center', gap: 30, opacity: p, transform: `translateY(${(1 - p) * 18}px)`, whiteSpace: 'nowrap' }}>
      <div style={{ background: RED, color: '#fff', borderRadius: 999, width: 84, height: 84, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      {children}
    </div>
  );
};
export const Ex2Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const o = (t: number) => ({ opacity: ease(f, t, 10) });
  const CX = [210, 585, 960, 1335, 1700];
  const red = [W(1, 'a'), undefined, W(2, 'c'), W(3, 'd'), W(0, 'e')];
  const chs = CH2.map((c, i) => ({ label: c, start: -50, right: i === 1 ? -50 : undefined, red: red[i] }));
  return (
    <>
      {chs.map((c, i) => (
        <ChipAt key={i} cx={CX[i]} y={150} i={i} c={c} size={84} />
      ))}
      <Row y={320} letter="E" start={W(0, 'sign')}>
        <span style={{ fontSize: 60, fontWeight: 900, color: RED }}>sign backwards</span>
        <Tex tex="-210\to+210" size={64} color={RED} />
      </Row>
      <Row y={450} letter="A" start={W(1, 'counts')}>
        <Tex tex="2\times(-210)" size={64} color={RED} />
        <span style={{ fontSize: 56, fontWeight: 800, color: C.muted }}>every pair counted twice</span>
      </Row>
      <Row y={580} letter="C" start={W(2, 'off')}>
        <span style={{ fontSize: 56, fontWeight: 900, color: RED }}>off by one</span>
        <span style={o(W(2, 'negative', 1))}><Tex tex="-2" size={64} color={RED} /></span>
        <span style={{ ...o(W(2, 'instead')), fontSize: 56, fontWeight: 800, color: C.muted }}>not</span>
        <span style={o(W(2, 'negative', 2))}><Tex tex="-3," size={64} /></span>
        <span style={o(W(2, 'negative', 3))}><Tex tex="-6" size={64} color={RED} /></span>
        <span style={{ ...o(W(2, 'instead', 1)), fontSize: 56, fontWeight: 800, color: C.muted }}>not</span>
        <span style={o(W(2, 'negative', 4))}><Tex tex="-7" size={64} /></span>
      </Row>
      <Row y={710} letter="D" start={W(3, 'both')}>
        <span style={{ fontSize: 60, fontWeight: 900, color: RED }}>both slips</span>
        <span style={{ fontSize: 56, fontWeight: 800, color: C.muted }}>sign backwards + off by one</span>
      </Row>
    </>
  );
};

void [AMB, BLU, F, Mk, PairsPill];
