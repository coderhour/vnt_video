import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { Chs, ChipAt } from './choices';
import { DivRow, PairRow, PairsPill, type Seg, Tex } from './kit';
import { AMB, At, BLU, BRK, Card, Chime, Chip, Eq, EqSeq, EqSplit, F, Mk, RED, Say, Strike, TICK, Tag, VAL, wf, win } from './parts';

const CH3 = ['6', '15', '30', '45', '90'];
const QT = (size: number, br = false) => (
  <span>
    The product of all the divisors of 144 is <Tex tex="2^x\times3^y" size={size} />.{br ? <br /> : ' '}What is <Tex tex="x+y" size={size} />?
  </span>
);

// ================================================================= EXAMPLE 3
export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <DivRow y={150} size={56} appear={4} />
      <div style={{ position: 'absolute', left: 160, top: 330, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '22px 44px', fontSize: 54, fontWeight: 800, lineHeight: 1.4, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', ...fadeUp(f, L(1, 0.02), 12) }}>{QT(54, true)}</div>
      <Chs x={160} y={610} size={76} gap={22} items={CH3.map((c, i) => ({ label: c, start: L(1, 0.1 + 0.05 * i) }))} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 100, top: 130, width: 1180, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '22px 40px', fontSize: 52, fontWeight: 800, lineHeight: 1.4, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>{QT(52)}</div>
    <Chs x={100} y={420} size={64} gap={16} items={CH3.map((c) => ({ label: c, start: 0 }))} />
    <DivRow y={700} size={56} />
    <Countdown scene={scene} seconds={5} x={1560} y={390} tick={TICK} />
  </>
);

// ----------------------------------------------------------------- ex3-solve
export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const Y = 620;
  const tA = [W(1, 'one'), W(1, 'two'), W(1, 'three'), W(1, 'four', 1), W(2, 'six'), W(2, 'eight'), W(2, 'nine')];
  const arcs = tA.map((t) => ease(f, t, 18));
  const nPairs = arcs.filter((a) => a > 0.5).length;
  const o4 = W(4, 'product');
  const o6 = L(6, 0);
  const o7 = L(7, 0);
  const early = 1 - ease(f, o4, 10);
  const beat = ease(f, W(7, 'd'), 8) * (1 - ease(f, W(7, 'd') + 22, 14));
  const chs = CH3.map((c, i) => ({ label: c, start: W(7, 'x'), right: i === 3 ? W(7, 'd') : undefined }));
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: `960px ${Y}px`, transform: `scale(${1 + 0.03 * beat})` }}>
        <DivRow y={Y} size={56} arcs={arcs} hBase={90} hStep={22} label={tA[0] + 8} labelOut={L(3, 0)} loop={ease(f, W(3, 'own'), 20)} amber={ease(f, W(3, 'leftover'), 10)} arcColor={beat > 0.3 ? C.green : BRK} />
      </div>
      <div style={{ opacity: early }}>
        <Tag x={90} y={140} start={W(0, 'divisors')} color={BRK} size={48}>divisors come in partners</Tag>
        <Eq center={false} x={870} y={135} tex="d\times(144\div d)=144" size={64} start={W(0, 'each')} />
        <PairsPill x={1480} y={235} n={nPairs} o={ease(f, tA[0], 10)} />
        <Eq y={240} tex="12\times12=144" size={72} color={AMB} start={W(3, 'times')} />
        <Tag x={826} y={Y + 108} center start={W(3, 'leftover')} color={AMB} size={48}>leftover</Tag>
        <div style={{ position: 'absolute', left: 1010, top: Y + 130, opacity: ease(f, W(3, 'fifteen'), 10) }}>
          <Tex tex="7\times2+1=15\text{ divisors}" size={64} />
        </div>
      </div>
      <Eq y={170} tex="144^7\times12" size={80} start={W(4, 'one hundred')} out={o6} />
      <EqSeq y={270} size={68} parts={['=(12^2)^7\\times12', '=12^{14}\\times12', '=12^{15}']} starts={[W(5, 'twelve squared'), W(5, 'fourteenth'), W(5, 'fifteenth')]} out={o6} />
      <Eq y={170} tex="12=2^2\times3" size={72} start={W(6, 'twelve')} out={o7} />
      <EqSplit y={270} left="12^{15}=(2^2\times3)^{15}" right="=2^{30}\times3^{15}" start={W(6, 'so')} start2={W(6, 'thirtieth')} size={68} out={o7} />
      <EqSplit y={220} left="x+y=30+15" right="=45" start={W(7, 'thirty')} start2={W(7, 'forty')} size={112} color={C.green} />
      <Chs x={110} y={745} size={52} gap={16} items={chs} />
      <Chime at={W(7, 'd')} />
      <Confetti x={1500} y={300} start={W(7, 'd')} seed={3} />
    </>
  );
};

// ----------------------------------------------------------------- ex3-check
const Row: React.FC<{ y: number; letter: string; start: number; children: React.ReactNode }> = ({ y, letter, start, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 120, top: y, display: 'flex', alignItems: 'center', gap: 30, opacity: p, transform: `translateY(${(1 - p) * 18}px)`, whiteSpace: 'nowrap' }}>
      <div style={{ background: RED, color: '#fff', borderRadius: 999, minWidth: 84, height: 84, padding: '0 22px', boxSizing: 'border-box', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      {children}
    </div>
  );
};
export const Ex3Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const o = (t: number) => ({ opacity: ease(f, t, 10) });
  const CX = [210, 585, 960, 1335, 1700];
  const red = [W(0, 'a'), W(1, 'b'), W(1, 'c'), undefined, W(2, 'ninety')];
  const chs = CH3.map((c, i) => ({ label: c, start: -50, right: i === 3 ? -50 : undefined, red: red[i] }));
  return (
    <>
      {chs.map((c, i) => (
        <ChipAt key={i} cx={CX[i]} y={150} i={i} c={c} size={84} />
      ))}
      <Row y={320} letter="A" start={W(0, 'one hundred')}>
        <Tex tex="144" size={64} color={RED} />
        <span style={o(W(0, 'two'))}><Tex tex="=2^4\times3^2" size={64} color={RED} /></span>
        <span style={o(W(0, 'squared') + 6)}><Tex tex="\to\;4+2=6" size={64} color={RED} /></span>
      </Row>
      <Row y={470} letter="B  C" start={W(1, 'stop')}>
        <span style={{ fontSize: 56, fontWeight: 900, color: RED }}>one exponent only:</span>
        <Tex tex="y=15," size={64} />
        <Tex tex="x=30" size={64} />
      </Row>
      <Row y={620} letter="E" start={W(2, 'treats')}>
        <div style={{ lineHeight: 1.35 }}>
          <span style={o(W(2, 'fifteen', 1))}><Tex tex="144^{15}=2^{60}\times3^{30}\;\to\;60+30=90" size={64} color={RED} /></span>
          <div style={{ ...o(W(2, 'but')), fontSize: 54, fontWeight: 800, color: RED }}>15 divisors ≠ 15 pairs</div>
        </div>
      </Row>
    </>
  );
};

// ================================================================= TRAPS
const Strk: React.FC<{ children: React.ReactNode; o: number; w: number }> = ({ children, o, w }) => (
  <span style={{ position: 'relative', display: 'inline-block' }}>
    {children}
    <span style={{ position: 'absolute', left: -6, top: '52%', width: (w + 12) * o, height: 10, borderRadius: 5, background: RED }} />
  </span>
);

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const w1 = win(f, 0, L(2, 0), 10);
  const w2 = win(f, L(2, 0), L(3, 0), 10);
  const w3 = win(f, L(3, 0), L(4, 0), 10);
  const w4 = win(f, L(4, 0), undefined, 10);
  const fl = (a: number) => ease(f, a, 10);
  return (
    <>
      {/* ---------------- trap 1 */}
      <Card x={100} y={120} w={1720} h={700} color={RED} label="Trap 1: the leftover" o={w1}>
        <At x={60} y={110} o={fl(W(0, 'example'))}>
          <Tex tex="1-2+\cdots+99-100" size={60} />
          <span style={{ marginLeft: 22, opacity: fl(W(0, 'forget')) }}>
            <Strk o={fl(W(0, 'forget') + 6)} w={150}><Tex tex="+101" size={60} color={RED} /></Strk>
          </span>
        </At>
        <At x={60} y={240} o={fl(W(0, 'negative'))}><Tex tex="=-50" size={92} color={RED} /></At>
        <Mk x={420} y={256} ok={false} start={W(0, 'negative')} size={70} />
        <At x={60} y={390} o={fl(W(0, 'negative'))}><span style={{ fontSize: 52, fontWeight: 800, color: RED }}>the leftover 101 was lost</span></At>
        <div style={{ position: 'absolute', left: 960, top: 100, width: 6, height: 520, borderRadius: 3, background: C.line, opacity: fl(L(1, 0)) }} />
        <Chip x={1010} y={150} text="12" size={64} color={AMB} fill="#fff4d6" o={fl(W(1, 'example'))} />
        <Chip x={1230} y={150} text="12" size={64} color={RED} dashed ink={RED} o={fl(W(1, 'example'))} />
        <svg viewBox="0 0 1720 700" width={1720} height={700} style={{ position: 'absolute', left: 0, top: 0, opacity: fl(W(1, 'pair')) }}>
          <path d="M 1070 140 C 1070 60, 1290 60, 1290 140" fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" strokeDasharray="14 12" />
        </svg>
        <At x={1000} y={270} o={fl(W(1, 'one hundred'))}><Tex tex="144^8" size={92} color={RED} /></At>
        <Mk x={1300} y={282} ok={false} start={W(1, 'one hundred')} size={70} />
        <At x={1000} y={410} o={fl(W(1, 'one twelve'))}><span style={{ fontSize: 52, fontWeight: 800, color: RED }}>one 12 too many</span></At>
      </Card>
      {/* ---------------- trap 2 */}
      <Card x={100} y={120} w={1720} h={700} color={RED} label="Trap 2: counting the pairs" o={w2}>
        <At x={70} y={120} o={fl(L(2, 0.05))}><Tex tex="40\text{ numbers}" size={80} /></At>
        <At x={70} y={260} o={fl(W(2, 'twenty'))}>
          <Tex tex="20\text{ pairs}" size={92} color={C.green} />
        </At>
        <Mk x={620} y={280} ok start={W(2, 'twenty')} size={70} />
        <At x={70} y={420} o={fl(W(2, 'not'))}>
          <Strk o={fl(W(2, 'not') + 10)} w={372}><Tex tex="40\text{ pairs}" size={92} color={RED} /></Strk>
        </At>
        <At x={830} y={310} w={820} center o={fl(W(2, 'make'))}><span style={{ fontSize: 52, fontWeight: 800, color: BRK }}>two numbers in each pair</span></At>
      </Card>
      <PairRow y={310} size={48} cx={1340} o={w2} segs={[
        { k: 'g', m: ['1', '−2'], v: '−1', show: W(2, 'forty'), br: W(2, 'make') },
        { k: 'g', m: ['+3', '−4'], v: '−1', show: W(2, 'forty') + 3, br: W(2, 'make') + 4 },
        { k: 'dots', show: W(2, 'forty') + 6 },
        { k: 'g', m: ['+39', '−40'], v: '−1', show: W(2, 'forty') + 9, br: W(2, 'make') + 8 },
      ]} />
      {/* ---------------- trap 3 */}
      <Card x={100} y={120} w={1720} h={700} color={RED} label="Trap 3: the sign of a pair" o={w3}>
        <At x={70} y={130} o={fl(W(3, 'negative'))}><Tex tex="(1-2)=-1" size={92} color={C.green} /></At>
        <Mk x={780} y={150} ok start={W(3, 'negative')} size={70} />
        <At x={70} y={290} o={fl(W(3, 'not'))}>
          <Tex tex="(1-2)=+1" size={92} color={RED} />
        </At>
        <Mk x={780} y={310} ok={false} start={W(3, 'not')} size={70} />
        <At x={70} y={470} o={fl(W(3, 'write'))}><span style={{ fontSize: 56, fontWeight: 900, color: BRK }}>write the first pair out in full</span></At>
      </Card>
      {/* ---------------- when NOT to pair */}
      <Card x={100} y={120} w={1720} h={700} color={BRK} label="When NOT to pair by hand" o={w4}>
        <At x={60} y={110} o={fl(W(4, 'one plus two'))}><Tex tex="1+2+\cdots+100" size={64} /></At>
        <At x={60} y={220} o={fl(W(5, 'formula'))}><Tex tex="S=\dfrac{n(a_1+a_n)}{2}" size={64} /></At>
        <At x={60} y={400} o={fl(W(5, 'fifty'))}><Tex tex="=50\times101" size={64} /><span style={{ opacity: fl(W(5, 'five')) }}><Tex tex="{}=5050" size={64} /></span></At>
        <At x={60} y={540} o={fl(W(5, 'formula'))}>
          <div style={{ display: 'inline-block', background: C.violetSoft, border: `5px solid ${BRK}`, borderRadius: 999, padding: '2px 30px', fontSize: 48, fontWeight: 900, color: BRK }}>Core Formula: Arithmetic series</div>
        </At>
        <div style={{ position: 'absolute', left: 900, top: 100, width: 6, height: 560, borderRadius: 3, background: C.line, opacity: fl(L(6, 0)) }} />
        <At x={960} y={110} o={fl(L(6, 0.05))}><Tex tex="1+2+4+8" size={64} /></At>
        {['1+8=9,\\;2+4=6', '1+4=5,\\;2+8=10', '1+2=3,\\;4+8=12'].map((t, i) => (
          <At key={i} x={960} y={230 + i * 105} o={fl(W(6, 'two pairs') + 14 * i)}>
            <Tex tex={t} size={60} />
          </At>
        ))}
        <At x={960} y={560} o={fl(W(6, 'match'))}><span style={{ fontSize: 52, fontWeight: 900, color: RED }}>no equal pairs</span></At>
      </Card>
    </>
  );
};

// ================================================================= PRO TIPS
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const swap = wf(scene, 2, 'product'); // "= 9" stays readable for 2 s
  const t1 = win(f, 0, swap, 10);
  const swap3 = W(3, 'check');
  const t2 = win(f, swap, swap3, 10);
  const t3 = win(f, swap3, undefined, 10);
  const sg = W(1, 'signs');
  const segs1: Seg[] = [
    { k: 'g', m: ['1', '+2', '−3'], v: '0', show: W(0, 'look'), br: W(1, 'group'), co: W(1, 'zero'), pulse: sg },
    { k: 'g', m: ['+4', '+5', '−6'], v: '3', show: W(0, 'look') + 6, br: W(1, 'group') + 8, co: W(1, 'three', 1), pulse: sg + 14 },
    { k: 'g', m: ['+7', '+8', '−9'], v: '6', show: W(0, 'look') + 12, br: W(1, 'group') + 16, co: W(1, 'six'), pulse: sg + 28 },
  ];
  const segs3: Seg[] = [
    { k: 'g', m: ['1', '−2'], v: '−1', show: W(3, 'like'), br: W(4, 'one'), co: W(4, 'negative') },
    { k: 'one', t: '+3', show: W(3, 'like') + 6, amber: W(4, 'leftover') },
  ];
  return (
    <>
      <div style={{ opacity: t1 }}>
        <Tag x={90} y={130} start={W(0, 'tip')} color={BRK} size={52}>Tip 1: bigger groups</Tag>
        <PairRow y={300} size={60} segs={segs1} />
        <EqSplit y={480} left="0+3+6" right="=9" start={W(1, 'zero')} start2={W(1, 'nine', 1)} size={104} />
      </div>
      <div style={{ opacity: t2 }}>
        <Tag x={90} y={130} start={swap} color={BRK} size={52}>Tip 2: product of the divisors</Tag>
        <Eq y={290} tex="\text{product}=n^{k\div2}" size={104} start={W(2, 'number')} />
        <Say x={960} y={450} w={1500} align="center" start={W(2, 'half')} size={54} color={C.muted}>n = the number, k = how many divisors</Say>
        <Eq y={580} tex="144^{15\div2}=12^{15}" size={80} start={W(2, 'count')} color={BRK} />
      </div>
      <div style={{ opacity: t3 }}>
        <Tag x={90} y={130} start={swap3} color={BRK} size={52}>Tip 3: test a tiny version</Tag>
        <PairRow y={290} size={84} segs={segs3} />
        <EqSplit y={520} left="(-1)+3" right="=2" start={W(4, 'three')} start2={W(4, 'two')} size={96} />
        <div style={{ position: 'absolute', left: 960, top: 680, transform: 'translateX(-50%)', opacity: fl2(f, W(4, 'really')), display: 'flex', alignItems: 'center', gap: 26, whiteSpace: 'nowrap' }}>
          <Tex tex="1-2+3=2" size={88} color={C.green} />
          <svg width={70} height={70} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.primary} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </div>
    </>
  );
};
const fl2 = (f: number, a: number) => ease(f, a, 10);

// ================================================================= SUMMARY
const SUM_SIG = ['Signs that flip', 'Lists with equal steps', 'Partners, like divisors'];
const SUM_STEPS = ['Pair up the terms', 'Find one pair’s value', 'Count the pairs', 'Multiply, add leftover'];
const SUM_EX = ['1 − ⋯ − 40 → −20', 'Squares → −210', 'Divisors → 12¹⁵'];
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const tSig = [W(0, 'signs'), W(0, 'a list'), W(0, 'things')];
  const tStep = [W(1, 'pair'), W(1, 'find'), W(1, 'count'), W(1, 'then')];
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 118, width: 1720, height: 715, boxSizing: 'border-box', background: C.card, borderRadius: 36, boxShadow: '0 10px 34px rgba(30,40,80,0.1)', padding: '20px 50px' }}>
        <div style={{ fontSize: 92, fontWeight: 900, color: BRK, lineHeight: 1.1, ...fadeUp(f, 0, 12) }}>Pairing</div>
        <div style={{ display: 'flex', gap: 30, marginTop: 8, whiteSpace: 'nowrap' }}>
          <div style={{ width: 545, ...fadeUp(f, W(0, 'signals'), 12) }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: VAL, letterSpacing: 3, marginBottom: 4 }}>SIGNALS</div>
            {SUM_SIG.map((s, i) => (
              <div key={i} style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.25, marginBottom: 10, opacity: ease(f, tSig[i], 10) }}>
                <span style={{ color: VAL }}>● </span>{s}
              </div>
            ))}
          </div>
          <div style={{ width: 570, ...fadeUp(f, W(1, 'steps'), 12) }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: BRK, letterSpacing: 3, marginBottom: 4 }}>STEPS</div>
            {SUM_STEPS.map((s, i) => (
              <div key={i} style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.25, marginBottom: 10, opacity: ease(f, tStep[i], 10) }}>
                <span style={{ color: BRK }}>{i + 1}. </span>{s}
              </div>
            ))}
          </div>
          <div style={{ ...fadeUp(f, L(2, 0), 12) }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: AMB, letterSpacing: 3, marginBottom: 4 }}>EXAMPLES</div>
            {SUM_EX.map((s, i) => (
              <div key={i} style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.25, marginBottom: 10, opacity: ease(f, L(2, 0) + 8 * i, 10) }}>
                <span style={{ color: AMB }}>● </span>{s}
              </div>
            ))}
          </div>
        </div>
        <div style={{ marginTop: 22, display: 'inline-block', background: C.primarySoft, border: `5px solid ${C.primary}`, borderRadius: 24, padding: '2px 34px', fontSize: 54, fontWeight: 900, ...fadeUp(f, W(2, 'every'), 12) }}>Every term in exactly one pair, or the one leftover</div>
        <div style={{ marginTop: 22, fontSize: 54, fontWeight: 900, color: C.ink, ...fadeUp(f, L(3, 0.0), 12) }}>Find the partners, and a long problem gets short.</div>
      </div>
      <SignOff start={W(3, 'happy')} text="Happy pairing!" />
    </>
  );
};

void [BLU, F, PairsPill, Strike, pop];
