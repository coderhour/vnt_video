import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { CH, Card, Chime, Chips, Eq, ERR, FlipCopy, L, LenCards, MarkIcon, NTick, NumLine, OK, PA, Say, SLUG, Sign, Tag, TICK, TileRow, VB, Vis, W, tc } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const CX = 1165; // centre of the stage to the right of the length cards

const QP1 = (
  <>
    Take a whole number <Tex tex="n" size={48} /> from 1 to 2025.
  </>
);
const QP2 = (
  <>
    Subtract the number you get by reversing its digits. For how many <Tex tex="n" size={48} /> is that a multiple of <Tex tex="99" size={48} />?
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const col = (cx: number, labels: string[], title: string, flipAt: number) => {
    const n = labels.length;
    const w = 100;
    const half = (n * (w + 14)) / 2;
    return (
      <>
        <Card x={cx - 405} y={130} w={810} h={495} start={-100} />
        <Say x={cx} y={146} center start={-100} size={54} color={VB} weight={900}>{title}</Say>
        <TileRow cx={cx} y={290} labels={labels} w={w} h={120} start={-100} />
        <FlipCopy cx={cx} y1={290} y2={440} labels={labels} w={w} h={120} start={flipAt} dur={24} />
        <Say x={cx - half - 30} y={402} start={flipAt + 14} size={72} color={C.muted} right>−</Say>
        <div style={{ position: 'absolute', left: cx - half, top: 515, width: n * (w + 14) - 14 + 14, height: 6, background: C.ink, borderRadius: 3, opacity: 0.5 }} />
        <Say x={cx} y={530} center start={flipAt + 24} size={76} color={VB} weight={900}>?</Say>
      </>
    );
  };
  return (
    <Bg>
      {col(495, ['3', '5', '2'], '3 digits', 24)}
      {col(1425, ['1', '2', '3', '4'], '4 digits', 66)}
      <Say x={960} y={652} center start={a(1, 0.0)} size={68} weight={900}>
        Which <span style={{ color: VB }}>ALWAYS</span> gives a multiple of 99?
      </Say>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const rd = [W(scene, 3, 'Choice A'), W(scene, 3, 'B is'), W(scene, 3, 'C is'), W(scene, 4, 'Choice D'), W(scene, 4, 'E is')];
  const lab = ['1', '2', '0', '0'];
  return (
    <Bg>
      <Card x={120} y={120} w={1680} start={0} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.3, padding: '20px 36px' }}>
        <div>{QP1}</div>
        <div style={{ marginTop: 6 }}>{QP2}</div>
      </Card>
      <Vis a={a(2, 0)} b={a(3, 0)}>
        <TileRow cx={620} y={450} labels={lab} w={90} h={105} start={a(2, 0.02)} stag={3} />
        <FlipCopy cx={620} y1={450} y2={590} labels={lab} w={90} h={105} start={a(2, 0.3)} dur={22} fadeAt={{ 3: a(2, 0.62), 2: a(2, 0.62) }} />
        <Say x={880} y={555} start={a(2, 0.8)} size={80} weight={900} color={VB}>→ 21</Say>
      </Vis>
      <Chips x={400} y={690} start={(i) => rd[i] - 4} read={(i) => rd[i]} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const steps = [
    { t: 'flip', c: PA, at: a(0, 0.15) },
    { t: 'subtract', c: VB, at: W(scene, 0, 'subtract') },
    { t: 'multiple of 99?', c: C.blue, at: W(scene, 0, 'test') },
  ];
  const xs = [330, 960, 1590];
  return (
    <Bg>
      {steps.map((s, i) => (
        <div key={i}>
          <Card x={xs[i] - 270} y={190} w={540} h={150} start={s.at} color={s.c} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, color: s.c, padding: 0 }}>
            {s.t}
          </Card>
          {i > 0 && <Say x={(xs[i - 1] + xs[i]) / 2} y={215} center start={s.at} size={84} color={C.muted}>→</Say>}
        </div>
      ))}
      <Card x={540} y={470} w={840} h={150} start={a(1, 0.15)} color={OK} bg="#e3f7ea" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, padding: 0 }}>
        <Tex tex="0 = 99 \times 0" size={76} color={OK} />
        <svg width={64} height={64} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={OK} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </Card>
    </Bg>
  );
};

// ---------- try ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={100} y={140} w={1220} start={0} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.3, padding: '20px 30px' }}>
      <div>
        Take a whole number <Tex tex="n" size={48} /> from 1 to 2025. Subtract the number you get by reversing its digits. For how many <Tex tex="n" size={48} /> is that a multiple of <Tex tex="99" size={48} />?
      </div>
    </Card>
    <Chips x={100} y={520} start={() => 4} size={48} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

// ---------- sol1-short ----------
const SolShort: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const active = f < a(1, 0) ? undefined : f < a(2, 0) ? 0 : 1;
  const chips = ['11', '22', '33', '44', '55', '66', '77', '88', '99'];
  return (
    <Bg>
      <LenCards start={a(0, 0.15)} active={active} tally={[a(1, 0.7), a(5, 0.8), undefined, undefined]} />
      {/* L1: one digit */}
      <Vis a={a(1, 0)} b={a(2, 0)}>
        <TileRow cx={CX} y={230} labels={['7']} start={a(1, 0.05)} />
        <FlipCopy cx={CX} y1={230} y2={400} labels={['7']} start={a(1, 0.25)} dur={20} />
        <Say x={CX - 120} y={368} start={a(1, 0.3)} size={72} color={C.muted} right>−</Say>
        <Eq x={CX} y={540} center start={a(1, 0.5)} tex="7 - 7 = 0" size={88} color={OK} />
        <MarkIcon ok x={CX + 250} y={565} start={a(1, 0.6)} />
      </Vis>
      {/* L2-L3: two digits */}
      <Vis a={a(2, 0)} b={a(4, 0)}>
        <TileRow cx={660} y={190} labels={['a', 'b']} w={100} h={110} start={a(2, 0.05)} />
        <FlipCopy cx={660} y1={190} y2={310} labels={['a', 'b']} w={100} h={110} start={a(2, 0.2)} dur={22} />
        <Eq x={500} y={390} start={a(2, 0.55)} tex={`(10${L('a')} + ${L('b')}) - (10${L('b')} + ${L('a')})`} size={68} />
        <Eq x={500} y={490} start={a(3, 0.0)} tex={`= 9${L('a')} - 9${L('b')}`} size={68} />
        <Eq x={500} y={590} start={a(3, 0.22)} tex={`= 9(${L('a')} - ${L('b')})`} size={72} />
        <Tag x={500} y={710} start={W(scene, 3, 'For ninety-nine')} size={50}>need <Tex tex={`11 \\mid (${'a'} - b)`} size={50} color="#fff" /></Tag>
      </Vis>
      {/* L4 */}
      <Vis a={a(4, 0)} b={a(5, 0)}>
        <Eq x={CX} y={160} center start={a(4, 0.0)} tex="11 \mid (a - b)" size={76} color={VB} />
        <Eq x={CX} y={275} center start={W(scene, 4, 'Two digits')} tex="|a - b| \le 9" size={76} />
        <Eq x={CX} y={390} center start={W(scene, 4, 'so a must')} tex="\Rightarrow\; a = b" size={84} color={OK} />
        <Card x={CX - 380} y={540} w={760} h={130} start={W(scene, 4, 'Seventy')} color={ERR} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, padding: 0 }}>
          <Tex tex="73 - 37 = 36" size={76} color={ERR} />
          <svg width={60} height={60} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={ERR} /><path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" /></svg>
        </Card>
      </Vis>
      {/* L5 */}
      <Vis a={a(5, 0)}>
        <div style={{ position: 'absolute', left: 470, top: 300, display: 'flex', gap: 14 }}>
          {chips.map((c, i) => {
            const s = ease(f, a(5, 0.06 + 0.065 * i), 8);
            return (
              <div key={c} style={{ width: 126, textAlign: 'center', background: C.card, border: `5px solid ${PA}`, borderRadius: 18, padding: '10px 0', fontSize: 58, fontWeight: 900, opacity: s, transform: `scale(${0.6 + 0.4 * s})`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>{c}</div>
            );
          })}
        </div>
        <Tag x={CX + 20} y={470} center start={W(scene, 5, "That's nine")} size={56} color={PA}>9 numbers</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- sol1-three ----------
const SolThree: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const x1 = `(100${L('a')} + 10${L('b')} + ${L('c')}) - (100${L('c')} + 10${L('b')} + ${L('a')})`;
  const cb = tc(VB, '\\cancel{10b}');
  const x2 = `(100${L('a')} + ${cb} + ${L('c')}) - (100${L('c')} + ${cb} + ${L('a')})`;
  const sw = ease(f, a(0, 0.62), 10);
  return (
    <Bg>
      <LenCards start={-100} active={2} tally={[-1, -1, a(2, 0.8), undefined]} />
      <TileRow cx={CX} y={165} labels={['a', 'b', 'c']} w={100} h={100} start={a(0, 0.05)} />
      <FlipCopy cx={CX} y1={165} y2={285} labels={['c', 'b', 'a']} w={100} h={100} start={a(0, 0.2)} dur={22} />
      <div style={{ position: 'absolute', left: CX - 6, top: 215, width: 12, height: 120, background: VB, borderRadius: 6, opacity: 0.35 * sw, zIndex: 9 }} />
      <div style={{ opacity: 1 - sw }}><Eq x={CX} y={355} center start={a(0, 0.42)} tex={x1} size={60} /></div>
      <div style={{ opacity: sw }}><Eq x={CX} y={355} center start={a(0, 0.42)} tex={x2} size={60} /></div>
      <Eq x={CX} y={455} center start={a(1, 0.0)} tex={`= 99${L('a')} - 99${L('c')}`} size={68} />
      <Eq x={CX} y={555} center start={a(1, 0.3)} tex={`= 99(${L('a')} - ${L('c')})`} size={80} />
      <Tag x={CX + 480} y={470} center rot={-7} start={W(scene, 1, 'ALWAYS')} size={64} color={OK}>ALWAYS</Tag>
      <Eq x={CX} y={690} center start={a(2, 0.35)} tex="352 - 253 = 99 = 99 \times 1" size={68} color={OK} />
      <MarkIcon ok x={CX + 480} y={702} start={a(2, 0.5)} />
    </Bg>
  );
};

// ---------- sol1-four ----------
const SolFour: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const R3x = 450;
  const boxO = ease(f, a(3, 0.05), 10);
  const termsO = 1 - 0.7 * ease(f, a(3, 0.7), 14);
  const ad = `(${L('a')}-${L('d')})`;
  const bc = `(${L('b')}-${L('c')})`;
  return (
    <Bg>
      <LenCards start={-100} active={3} tally={[-1, -1, -1, undefined]} />
      <Vis b={a(6, 0)}>
        <TileRow cx={760} y={150} labels={['a', 'b', 'c', 'd']} w={90} h={95} start={a(0, 0.05)} />
        <FlipCopy cx={760} y1={150} y2={255} labels={['a', 'b', 'c', 'd']} w={90} h={95} start={a(0, 0.2)} dur={22} />
      </Vis>
      <Vis b={a(4, 0)}>
        <Eq x={R3x} y={320} start={a(0, 0.55)} tex={`(1000${L('a')}+100${L('b')}+10${L('c')}+${L('d')})-(1000${L('d')}+100${L('c')}+10${L('b')}+${L('a')})`} size={48} />
        <Eq x={R3x} y={415} start={a(1, 0.0)} tex={`=999${ad}+90${bc}`} size={64} />
        <Eq x={1190} y={130} start={a(2, 0.05)} tex="999 = 990 + 9" size={56} color={VB} />
        <Eq x={1190} y={205} start={a(2, 0.5)} tex="90 = 99 - 9" size={56} color={VB} />
        <div style={{ position: 'absolute', left: R3x, top: 500, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', opacity: ease(f, a(2, 0.75), 12) }}>
          <Tex tex="=" size={56} />
          <span style={{ margin: '0 10px 0 14px', padding: '4px 14px', border: `6px solid ${boxO > 0.5 ? OK : 'transparent'}`, borderRadius: 20, opacity: termsO }}>
            <Tex tex={`990${ad}+99${bc}`} size={56} />
          </span>
          <Tex tex={`+9${ad}-9${bc}`} size={56} />
        </div>
        <Tag x={R3x + 340} y={620} center start={a(3, 0.05)} color={OK} size={44}>multiples of 99</Tag>
      </Vis>
      <Vis a={a(4, 0)} b={a(6, 0)}>
        <Eq x={R3x} y={310} start={a(4, 0.0)} tex={`=9\\,[${ad}-${bc}]`} size={64} />
        <Eq x={R3x} y={410} start={a(4, 0.45)} tex={`=9\\,[(${L('a')}+${L('c')})-(${L('b')}+${L('d')})]`} size={64} />
        <Card x={R3x - 10} y={540} w={900} start={a(5, 0.0)} color={VB} style={{ padding: '10px 28px' }}>
          <Tex tex={`11 \\mid (${L('a')}+${L('c')})-(${L('b')}+${L('d')})`} size={60} />
        </Card>
        <Eq x={R3x} y={690} start={a(5, 0.5)} tex="99 \mid 9X \iff 11 \mid X" size={60} color={C.muted} />
      </Vis>
      <Vis a={a(6, 0)}>
        <TileRow cx={CX} y={235} labels={['a', 'b', 'c', 'd']} w={120} h={140} start={a(6, 0.05)} />
        <Eq x={CX} y={380} center start={a(6, 0.3)} tex={`(${L('a')}+${L('c')})-(${L('b')}+${L('d')})`} size={72} />
        <Eq x={CX} y={520} center start={a(6, 0.55)} tex="11 \mid n" size={90} color={VB} />
      </Vis>
    </Bg>
  );
};

// ---------- sol1-count ----------
const SolCount: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const x0 = 520;
  const x1 = 1800;
  const ly = 380;
  const lab = ['1', '2', '1', '0'];
  return (
    <Bg>
      <LenCards start={-100} active={3} tally={[-1, -1, -1, a(6, 0.8)]} />
      <Vis b={a(2, 0)}>
        <Eq x={CX} y={130} center start={a(0, 0.0)} tex="1210 = 11 \times 110" size={72} />
        <TileRow cx={CX - 120} y={300} labels={lab} w={100} h={120} start={a(0, 0.1)} />
        <FlipCopy cx={CX - 120} y1={300} y2={450} labels={lab} w={100} h={120} start={a(0, 0.4)} dur={22} fadeAt={{ 3: a(0, 0.75) }} />
        <Say x={CX - 120 - 270} y={418} start={a(0, 0.45)} size={72} color={C.muted}>−</Say>
        <Say x={CX + 190} y={410} start={a(0, 0.8)} size={76} weight={900} color={VB}>= 121</Say>
        <Eq x={CX} y={555} center start={a(1, 0.1)} tex="1210 - 121 = 1089 = 99 \times 11" size={64} color={OK} />
        <MarkIcon ok x={CX + 520} y={565} start={a(1, 0.5)} />
      </Vis>
      <Vis a={a(2, 0)} b={a(3, 0)}>
        <Eq x={CX} y={250} center start={a(2, 0.05)} tex="1200 - 21 = 1179" size={88} color={ERR} />
        <Eq x={CX} y={500} center start={a(2, 0.2)} tex="11 \nmid 1200" size={64} color={ERR} />
        <Tag x={CX} y={400} center start={a(2, 0.55)} color={ERR} size={52}>not a multiple of 99</Tag>
      </Vis>
      <Vis a={a(3, 0)} b={a(7, 0)}>
        <Say x={CX} y={160} center start={a(3, 0.15)} size={58} color={VB} weight={900}>multiples of 11 from 1000 to 2025</Say>
        <NumLine x0={x0} x1={x1} y={ly} lo={1000} hi={2025} start={a(3, 0.1)}>
          <Say x={x0} y={ly + 50} start={a(3, 0.5)} size={52} color={C.muted}>1000</Say>
          <Say x={x1 + 10} y={ly + 50} start={a(3, 0.5)} size={52} color={C.muted} right>2025</Say>
          <NTick x0={x0} x1={x1} y={ly} lo={1000} hi={2025} v={1001} start={a(4, 0.35)} align="left" label={<>1001 = 11 × 91</>} />
          <NTick x0={x0} x1={x1} y={ly} lo={1000} hi={2025} v={2024} start={a(5, 0.4)} align="right" label={<>2024 = 11 × 184</>} />
        </NumLine>
        <Eq x={CX} y={560} center start={a(6, 0.1)} tex="184 - 91 + 1 = 94" size={88} />
      </Vis>
      <Vis a={a(7, 0)}>
        <Eq x={CX} y={190} center start={a(7, 0.15)} tex="9 + 9 + 900 + 94" size={96} />
        <Eq x={CX} y={330} center start={W(scene, 8, 'one thousand twelve')} tex="= 1012" size={110} color={OK} />
        <Chips x={470} y={520} start={() => -100} good={a(8, 0.12)} size={48} />
      </Vis>
      <Chime at={a(8, 0.88)} />
    </Bg>
  );
};

// ---------- sol2 ----------
const SIGN4: ('+' | '-')[] = ['-', '+', '-', '+'];
const Sol2: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const t4 = (cx: number) => [cx - 186, cx - 62, cx + 62, cx + 186];
  const t5 = [960 - 248, 960 - 124, 960, 960 + 124, 960 + 248];
  const s5: ('+' | '-')[] = ['+', '-', '+', '-', '+'];
  const x4 = t4(960);
  void f;
  return (
    <Bg>
      {/* L0-L2: two panels */}
      <Vis b={a(3, 0)}>
        <Eq x={960} y={118} center start={a(0, 0.1)} tex="99 = 9 \times 11" size={84} />
        <Card x={90} y={250} w={820} h={520} start={a(0, 0.5)} color={PA}>
          <div style={{ fontSize: 64, fontWeight: 900, color: PA }}>÷ 9</div>
        </Card>
        <Card x={1010} y={250} w={820} h={520} start={a(0, 0.65)} color={VB}>
          <div style={{ fontSize: 64, fontWeight: 900, color: VB }}>÷ 11</div>
        </Card>
        <TileRow cx={250} y={410} labels={['3', '5', '2']} w={84} h={100} start={a(1, 0.15)} />
        <TileRow cx={250} y={530} labels={['2', '5', '3']} w={84} h={100} start={a(1, 0.4)} />
        <Eq x={420} y={372} start={a(1, 0.45)} tex="3+5+2=10" size={52} />
        <Eq x={420} y={492} start={a(1, 0.7)} tex="2+5+3=10" size={52} />
        <Say x={500} y={600} center start={a(2, 0.05)} size={44}>same sum ⇒ 9 divides it</Say>
        <Tag x={500} y={665} center start={W(scene, 2, 'Nine comes')} size={46} color={OK}>free!</Tag>
      </Vis>
      <Tag x={960} y={112} center start={a(3, 0.0)} end={a(10, 0)} size={64} color={VB}>÷ 11</Tag>
      {/* L3-L4: signs from the right */}
      <Vis a={a(3, 0)} b={a(5, 0)}>
        <TileRow cx={960} y={400} labels={['1', '2', '1', '0']} w={110} h={130} start={a(3, 0.08)} />
        {x4.map((x, s) => (
          <Sign key={s} x={x} y={300} sign={SIGN4[s]} start={a(3, 0.22 + 0.1 * (3 - s))} />
        ))}
        <Eq x={960} y={530} center start={a(3, 0.75)} tex="0 - 1 + 2 - 1 = 0" size={80} />
        <Eq x={960} y={665} center start={a(4, 0.1)} tex="11 \mid n \iff 11 \mid \text{alternating sum}" size={58} color={VB} />
      </Vis>
      {/* L5-L6: five digits */}
      <Vis a={a(5, 0)} b={a(7, 0)}>
        <TileRow cx={960} y={380} labels={['a', 'b', 'c', 'd', 'e']} w={110} h={130} start={a(5, 0.02)} rings={f > a(5, 0.5) ? [0, 4] : []} />
        {t5.map((x, s) => (
          <Sign key={s} x={x} y={266} sign={s5[s]} start={a(5, 0.1 + 0.05 * s)} />
        ))}
        <FlipCopy cx={960} y1={380} y2={560} labels={['a', 'b', 'c', 'd', 'e']} w={110} h={130} start={a(6, 0.05)} dur={26} />
        {t5.map((x, s) => (
          <Sign key={s} x={x} y={665} sign={s5[s]} start={a(6, 0.5)} />
        ))}
        <Say x={960} y={725} center start={a(6, 0.62)} size={52} color={OK} weight={900}>same signs ⇒ passes the 11 test</Say>
      </Vis>
      {/* L7: four digits, the signs swap */}
      <Vis a={a(7, 0)} b={a(8, 0)}>
        <TileRow cx={960} y={380} labels={['a', 'b', 'c', 'd']} w={110} h={130} start={a(7, 0.0)} />
        {x4.map((x, s) => (
          <Sign key={s} x={x} y={266} sign={SIGN4[s]} start={a(7, 0.02)} />
        ))}
        <FlipCopy cx={960} y1={380} y2={560} labels={['a', 'b', 'c', 'd']} w={110} h={130} start={a(7, 0.12)} dur={26} />
        {x4.map((x, s) => (
          <Sign key={s} x={x} y={665} sign={SIGN4[s]} from={SIGN4[3 - s] === '+' ? '-' : '+'} flipAt={a(7, 0.6)} start={a(7, 0.45)} />
        ))}
        <Say x={960} y={725} center start={a(7, 0.62)} size={52} color={VB} weight={900}>every sign swaps!</Say>
      </Vis>
      {/* L8-L9: 1234 */}
      <Vis a={a(8, 0)} b={a(10, 0)}>
        <TileRow cx={700} y={295} labels={['1', '2', '3', '4']} w={100} h={120} start={a(8, 0.0)} />
        <FlipCopy cx={700} y1={295} y2={450} labels={['1', '2', '3', '4']} w={100} h={120} start={a(8, 0.5)} dur={22} />
        <Eq x={1000} y={258} start={a(8, 0.15)} tex="4 - 3 + 2 - 1 = 2" size={72} />
        <Eq x={1000} y={413} start={a(8, 0.7)} tex="1 - 2 + 3 - 4 = -2" size={72} />
        <Eq x={960} y={585} center start={a(9, 0.12)} tex="2 - (-2) = 4 = 2 \times \text{alt. sum}" size={72} />
        <Eq x={960} y={715} center start={a(9, 0.5)} tex="\Rightarrow\; \text{need } 11 \mid n" size={68} color={VB} />
      </Vis>
      {/* L10 */}
      <Vis a={a(10, 0)}>
        <Say x={960} y={230} center start={a(10, 0.05)} size={84} weight={900}>5 or 6 digits?</Say>
        <Card x={300} y={400} w={640} h={130} start={a(10, 0.35)} color={PA} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: PA, padding: 0 }}>÷ 9: digit sum</Card>
        <Card x={980} y={400} w={640} h={130} start={a(10, 0.5)} color={VB} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: VB, padding: 0 }}>÷ 11: alternating sum</Card>
      </Vis>
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; start: number; head: string; tex: string; note: string }> = ({ x, y, start, head, tex, note }) => (
  <Card x={x} y={y} w={840} h={260} start={start} color={ERR} style={{ padding: '14px 30px' }}>
    <div style={{ fontSize: 64, fontWeight: 900, color: ERR, lineHeight: 1.1 }}>{head}</div>
    <div style={{ marginTop: 6 }}><Tex tex={tex} size={56} /></div>
    <div style={{ fontSize: 44, fontWeight: 700, color: C.muted, marginTop: 6 }}>{note}</div>
    <MarkIcon ok={false} x={730} y={20} start={start + 8} />
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <TrapCard x={100} y={140} start={a(0, 0.0)} head="A  918" tex="9 + 9 + 900 = 918" note="forgot the 4-digit numbers" />
      <TrapCard x={980} y={140} start={a(1, 0.0)} head="C  1013" tex="9 + 9 + 900 + 95 = 1013" note="95 instead of 94: one too many" />
      <TrapCard x={100} y={440} start={a(2, 0.0)} head="D  1104" tex="1104 - 918 = 186" note="186 four-digit winners? Only 94." />
      <TrapCard x={980} y={440} start={a(3, 0.0)} head="E  2025" tex="73 - 37 = 36" note="every n? 73 fails" />
    </Bg>
  );
};

// ---------- variant ----------
const VariantCard: React.FC<{ start: number; y?: number; w?: number; x?: number; size?: number }> = ({ start, y = 190, w = 1500, x = 210, size = 58 }) => (
  <Card x={x} y={y} w={w} start={start} color={VB} style={{ fontSize: size, fontWeight: 700, lineHeight: 1.35, padding: '26px 40px' }}>
    <div style={{ color: VB, fontWeight: 900, fontSize: size * 0.8, marginBottom: 8 }}>Your turn</div>
    <div>
      Take <Tex tex="n" size={size} /> from <Tex tex="1 \le n \le 1500" size={size} />. How many <Tex tex="n" size={size} /> make <Tex tex="n" size={size} /> minus its reversal a multiple of <Tex tex="99" size={size} />?
    </div>
  </Card>
);
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <VariantCard start={at(scene, 0, 0.1)} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VariantCard start={0} x={80} y={150} w={1100} size={48} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

const VarSol: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const x0 = 360;
  const x1 = 1560;
  const ly = 400;
  return (
    <Bg>
      {[['1 digit', '9', 0], ['2 digits', '9', 1], ['3 digits', '900', 2]].map(([l, v, i]) => (
        <Card key={String(i)} x={330 + Number(i) * 440} y={130} w={400} h={100} start={a(0, 0.1 + 0.2 * Number(i))} style={{ padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 44, fontWeight: 800 }}>{l}</span>
          <span style={{ fontSize: 58, fontWeight: 900, color: OK }}>{v}</span>
        </Card>
      ))}
      <NumLine x0={x0} x1={x1} y={ly} lo={1000} hi={1500} start={a(1, 0.08)}>
        <Say x={x0} y={ly + 50} start={a(1, 0.2)} size={52} color={C.muted}>1000</Say>
        <Say x={x1 + 10} y={ly + 50} start={a(1, 0.2)} size={52} color={C.muted} right>1500</Say>
        <NTick x0={x0} x1={x1} y={ly} lo={1000} hi={1500} v={1001} start={a(1, 0.45)} align="left" label={<>1001</>} />
        <NTick x0={x0} x1={x1} y={ly} lo={1000} hi={1500} v={1496} start={a(1, 0.7)} align="right" label={<>1496</>} />
      </NumLine>
      <Eq x={960} y={540} center start={a(2, 0.05)} tex="11 \times 91 \;\ldots\; 11 \times 136" size={60} />
      <Eq x={960} y={625} center start={a(2, 0.5)} tex="136 - 91 + 1 = 46" size={68} />
      <Eq x={960} y={725} center start={a(3, 0.2)} tex="9 + 9 + 900 + 46 = 964" size={80} color={OK} />
      <Chime at={a(3, 0.88)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <Card x={210} y={160} w={1500} start={a(0, 0.1)} color={PA} style={{ padding: '24px 40px', textAlign: 'center' }}>
        <div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>flip keeps the digit sum</div>
        <Tex tex="\Rightarrow\; 9 \mid \text{difference}" size={76} color={PA} />
      </Card>
      <Card x={210} y={400} w={1500} start={a(1, 0.05)} color={OK} style={{ padding: '18px 40px', fontSize: 52, fontWeight: 800 }}>
        <span style={{ color: OK }}>odd length:</span> same alternating sum ⇒ always
      </Card>
      <Card x={210} y={560} w={1500} start={a(1, 0.45)} color={VB} style={{ padding: '18px 40px', fontSize: 52, fontWeight: 800 }}>
        <span style={{ color: VB }}>even length:</span> sign flips ⇒ need <Tex tex="11 \mid n" size={56} />
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-short': SolShort,
  'sol1-three': SolThree,
  'sol1-four': SolFour,
  'sol1-count': SolCount,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => {
  const stack = (cx: number, top: string[], bot: string[]) => {
    const w = 78;
    const h = 96;
    const g = 10;
    const n = top.length;
    const xs = top.map((_, i) => cx + (i - (n - 1) / 2) * (w + g));
    const tile = (x: number, y: number, s: string, k: string) => (
      <g key={k}>
        <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={18} fill="#fff" stroke="#c9cfdc" strokeWidth={4} />
        <text x={x} y={y + 4} fill={C.ink} fontSize={66} fontWeight={900} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">{s}</text>
      </g>
    );
    const left = xs[0] - w / 2;
    return (
      <g>
        {top.map((s, i) => tile(xs[i], 100, s, `t${i}`))}
        {bot.map((s, i) => tile(xs[i], 270, s, `b${i}`))}
        <text x={left - 26} y={270} fill={C.muted} fontSize={72} fontWeight={900} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">−</text>
        <path d={`M ${cx - 46} 172 Q ${cx} 215 ${cx + 46} 172`} fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
        <path d={`M ${cx + 22} 160 L ${cx + 47} 170 L ${cx + 30} 193`} fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        <text x={cx} y={400} fill={VB} fontSize={64} fontWeight={900} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">÷ 99 ?</text>
      </g>
    );
  };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['3 or 4', <span key="d" style={{ color: ERR }}>Digits?</span>]}>
      <svg viewBox="0 0 770 470" style={{ width: '100%', height: '100%' }}>
        {stack(190, ['3', '5', '2'], ['2', '5', '3'])}
        {stack(585, ['1', '2', '3', '4'], ['4', '3', '2', '1'])}
      </svg>
    </ThumbFrame>
  );
};
void CH;
void fadeUp;
