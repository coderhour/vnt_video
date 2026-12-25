import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer, Mark } from '../../lib/ui';
import { Ab, Card, Ch, Chip, Ex, GRN, lockFree, Lbl, Mk, mkT, ON, PUR, RD, Scale, Svg, T, Table, Tally, TexAt, TICK, TR, win } from './parts';

const L = at;
const Q = (size: number) => ({ fontSize: size, fontWeight: 700 as const });

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ang = 9 * ease(f, L(scene, 1, 0.2), 26);
  return (
    <>
      <Svg><Scale cx={960} cy={250} ang={ang} nl={4} nr={4} /></Svg>
      <Ab x={960} y={60} start={L(scene, 0, 0.35)} align="center" style={{ border: `6px solid ${RD}`, background: '#fff', borderRadius: 28, padding: '6px 34px', fontSize: 72, fontWeight: 900 }}>
        <span style={{ position: 'relative' }}>
          256 ÷ 2 = 128
          <span style={{ position: 'absolute', left: 0, top: '52%', height: 9, borderRadius: 5, background: RD, width: `${100 * ease(f, L(scene, 0, 0.88), 10)}%` }} />
        </span>
      </Ab>
      <Lbl x={960} y={720} start={ON} align="center" size={46} color={C.muted}>Integers below 256: how many have more 1s than 0s in base 2?</Lbl>
      <Lbl x={604} y={110} start={L(scene, 1, 0.5)} align="center" size={120} color={PUR}>?</Lbl>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} y={130} w={1720} h={290} start={ON} />
    <Ab x={150} y={160} start={ON} style={{ ...Q(54), lineHeight: 1.5 }}>
      How many <Mark on={L(scene, 0, 0.55)}>positive integers less than 256</Mark>
    </Ab>
    <Ab x={150} y={275} start={ON} style={{ ...Q(54), lineHeight: 1.5 }}>
      have <Mark on={L(scene, 1, 0.3)}>more 1s than 0s</Mark> when written in <Mark on={L(scene, 1, 0.65)}>base 2</Mark>?
    </Ab>
    <Ch x={150} y={490} start={(i) => [L(scene, 1, 0.8), L(scene, 1, 0.85), L(scene, 1, 0.9), L(scene, 1, 0.95), L(scene, 2, 0.0)][i]} />
  </>
);

// ============================================================ asked
const PL = ['8', '4', '2', '1'];
export const Asked: SceneComponent = ({ scene }) => {
  const X0 = 300;
  const P = 160;
  const bTime = L(scene, 2, 0.1);
  return (
    <>
      {PL.map((p, i) => <Lbl key={p} x={X0 + i * P + 55} y={110} start={L(scene, 0, 0.1 + 0.1 * i)} align="center" size={56} color={C.muted}>{p}</Lbl>)}
      <TR x={X0} y={190} ds="1101" pitch={P} s={120} start={ON} end={bTime - 6} />
      <TR x={X0} y={190} ds="1100" pitch={P} s={120} start={bTime} />
      {range(3).map((i) => <Lbl key={i} x={X0 + i * P + 118} y={330} start={L(scene, 0, 0.55 + 0.1 * i)} size={44} color={C.muted}>←×2</Lbl>)}
      <TexAt x={X0} y={420} start={L(scene, 1, 0.1)} end={bTime - 6} tex={String.raw`1101_2=8+4+1=13`} size={64} />
      <Tally x={X0} y={530} start={L(scene, 1, 0.45)} end={bTime - 6} a={3} b={1} res="ok" />
      <Lbl x={X0} y={620} start={L(scene, 1, 0.7)} end={bTime - 6} size={46} color={C.green}>counts!</Lbl>
      <TexAt x={X0} y={420} start={bTime + 8} tex={String.raw`1100_2=8+4=12`} size={64} />
      <Tally x={X0} y={530} start={L(scene, 2, 0.4)} a={2} b={2} res="tie" />
      <Lbl x={X0} y={620} start={L(scene, 2, 0.7)} size={46} color={RD}>does not count</Lbl>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} y={135} w={1250} h={330} start={ON} />
    <Ab x={140} y={155} start={ON} style={{ ...Q(46), lineHeight: 1.5 }}>How many positive integers less than 256</Ab>
    <Ab x={140} y={240} start={ON} style={{ ...Q(46), lineHeight: 1.5 }}>have more 1s than 0s in base 2?</Ab>
    <Ch x={140} y={530} />
    <Countdown scene={scene} seconds={5} x={1600} y={580} tick={TICK} />
  </>
);

// ============================================================ solution 1: rule
export const SolRule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X0 = 450;
  const dr = ease(f, L(scene, 1, 0.1), 14) * (1 - ease(f, L(scene, 1, 0.48), 12)); // the 0 dropping into slot 1
  const t2 = L(scene, 2, 0.1);
  return (
    <>
      <TexAt x={960} y={120} start={ON} align="center" tex={String.raw`255=11111111_2`} size={64} />
      {/* slot 1: a 1, then a 0 tries and bounces, then the 1 locks */}
      <T x={X0} y={300} d="1" start={ON} end={L(scene, 1, 0.1)} />
      <T x={X0} y={300 - 150 * (1 - Math.min(1, dr * 1.6)) + 0} d="0" start={L(scene, 1, 0.1)} end={L(scene, 1, 0.5)} mode="red" />
      <Mk x={X0 + 70} y={250} start={L(scene, 1, 0.25)} end={L(scene, 1, 0.5)} ok={false} />
      <T x={X0} y={300} d="1" start={L(scene, 1, 0.5)} mode="lock" glow={L(scene, 1, 0.5)} />
      <Lbl x={X0 + 65} y={440} start={L(scene, 1, 0.6)} align="center" size={44} color={C.muted}>never starts with 0</Lbl>
      {range(7).map((i) => (
        <div key={i}>
          <T x={X0 + 130 * (i + 1)} y={300} d="1" start={ON} end={t2} />
          <T x={X0 + 130 * (i + 1)} y={300} d="?" start={t2 + 3 * i} mode="free" />
        </div>
      ))}
      <Chip x={960} y={500} start={L(scene, 0, 0.5)} end={L(scene, 1, 0.0)} align="center" color={PUR} size={48}>largest number below 256</Chip>
      <Chip x={960} y={620} start={L(scene, 0, 0.8)} align="center" color={GRN} size={48} solid>1 to 8 digits</Chip>
      <Lbl x={X0 + 130 * 4 + 55} y={440} start={L(scene, 2, 0.4)} align="center" size={48} color={C.muted}>free: 0 or 1</Lbl>
      <TexAt x={960} y={690} start={L(scene, 3, 0.2)} align="center" tex={String.raw`\#\text{ of 0s} < \tfrac12\,(\#\text{ of digits})`} size={60} />
    </>
  );
};

// ============================================================ solution 1: small lengths
export const SolSmall: SceneComponent = ({ scene }) => {
  const e3 = L(scene, 3, 0.0);
  return (
    <>
      <Table t={mkT(0, { frame: L(scene, 0, 0.0), row: { 1: L(scene, 0, 0.5), 2: L(scene, 1, 0.7), 3: L(scene, 2, 0.1), 4: L(scene, 3, 0.1) }, cell: { '1,0': L(scene, 0, 0.7), '2,0': L(scene, 1, 0.85), '3,0': L(scene, 2, 0.45), '3,1': L(scene, 2, 0.7), '4,0': L(scene, 3, 0.5), '4,1': L(scene, 3, 0.75) }, way: { 1: L(scene, 0, 0.85), 2: L(scene, 1, 0.95), 3: L(scene, 2, 0.9), 4: L(scene, 3, 0.9) } })} />
      {/* line 0 + 1 */}
      <Ex x={60} y={140} ds="1" start={L(scene, 0, 0.2)} end={e3} val="= 1" res="ok" />
      <Ex x={60} y={300} ds="10" start={L(scene, 1, 0.45)} end={e3} res="no" tag="tie" modes={(i) => (i === 1 ? 'red' : 'plain')} />
      <Ex x={470} y={300} ds="11" start={L(scene, 1, 0.75)} end={e3} val="= 3" res="ok" />
      {/* line 2 */}
      <Ex x={60} y={475} ds="111" start={L(scene, 2, 0.1)} end={e3} val="= 7" res="ok" />
      <TR x={60} y={620} ds="101" pitch={112} s={100} start={L(scene, 2, 0.4)} end={L(scene, 2, 0.65)} />
      <TR x={60} y={620} ds="110" pitch={112} s={100} start={L(scene, 2, 0.65)} end={e3} />
      <Lbl x={400} y={640} start={L(scene, 2, 0.4)} end={L(scene, 2, 0.65)} size={52}>= 5</Lbl>
      <Lbl x={400} y={640} start={L(scene, 2, 0.65)} end={e3} size={52}>= 6</Lbl>
      <TexAt x={560} y={635} start={L(scene, 2, 0.75)} end={e3} tex={String.raw`1+2=3`} size={60} />
      {/* line 3 */}
      <Ex x={60} y={140} ds="1001" start={L(scene, 3, 0.05)} val="tie" res="no" modes={(i) => (i % 3 === 0 ? 'plain' : 'red')} />
      <Ex x={60} y={290} ds="1111" start={L(scene, 3, 0.2)} val="= 15" res="ok" />
      {['1011', '1101', '1110'].map((d, k) => (
        <div key={d}>
          <TR x={60} y={460} ds={d} pitch={112} s={100} start={L(scene, 3, 0.35 + 0.12 * k)} end={k < 2 ? L(scene, 3, 0.35 + 0.12 * (k + 1)) : undefined} />
          <Lbl x={530} y={480} start={L(scene, 3, 0.35 + 0.12 * k)} end={k < 2 ? L(scene, 3, 0.35 + 0.12 * (k + 1)) : undefined} size={52}>= {[11, 13, 14][k]}</Lbl>
        </div>
      ))}
      <TexAt x={60} y={640} start={L(scene, 3, 0.8)} tex={String.raw`1+3=4`} size={64} />
    </>
  );
};

// ============================================================ solution 1: five and six digits
export const SolMid: SceneComponent = ({ scene }) => {
  const e4 = L(scene, 4, 0.0);
  const e5 = L(scene, 5, 0.0);
  const free = (i: number) => lockFree(i);
  const tab = mkT(4, { row: { 5: L(scene, 0, 0.7), 6: L(scene, 5, 0.3) }, cell: { '5,0': L(scene, 1, 0.3), '5,1': L(scene, 1, 0.7), '5,2': L(scene, 3, 0.85), '6,0': L(scene, 5, 0.5), '6,1': L(scene, 5, 0.58), '6,2': L(scene, 5, 0.7) }, way: { 5: L(scene, 4, 0.6), 6: L(scene, 5, 0.9) } });
  const smallTile = (i: number, y: number, x: number, zero: boolean, tag: string, st: number, en?: number) => (
    <T key={`${y}${x}${i}`} x={x + i * 82} y={y} d={zero ? '0' : '1'} s={70} fs={44} start={st} end={en} />
  );
  return (
    <>
      <Table t={tab} />
      <TR x={80} y={130} ds="1????" pitch={112} s={100} start={ON} end={e5} modes={free} />
      <TR x={80} y={130} ds="1?????" pitch={112} s={100} start={e5} modes={free} />
      <TexAt x={80} y={265} start={L(scene, 0, 0.5)} end={L(scene, 1, 0.0)} tex={String.raw`2\text{ zeros}<2.5`} size={60} />
      <Lbl x={80} y={265} start={L(scene, 1, 0.2)} end={L(scene, 2, 0.0)} size={52}>no zeros → 1 way</Lbl>
      <Lbl x={80} y={335} start={L(scene, 1, 0.6)} end={L(scene, 2, 0.0)} size={52}>one zero → 4 ways</Lbl>
      <TexAt x={80} y={265} start={L(scene, 2, 0.4)} end={e4} tex={String.raw`4\times3=12`} size={72} />
      <Lbl x={80} y={365} start={L(scene, 2, 0.6)} end={e4} size={46} color={C.muted}>4 places for the first, 3 for the second</Lbl>
      {/* line 3: the zeros swap, the row looks the same */}
      {range(5).map((i) => smallTile(i, 460, 80, i === 1 || i === 3, '', L(scene, 3, 0.1), e4))}
      {range(5).map((i) => smallTile(i, 460, 580, i === 1 || i === 3, '', L(scene, 3, 0.35), e4))}
      <Lbl x={80 + 82 + 35} y={415} start={L(scene, 3, 0.15)} end={e4} align="center" size={40} color={RD}>a</Lbl>
      <Lbl x={80 + 3 * 82 + 35} y={415} start={L(scene, 3, 0.15)} end={e4} align="center" size={40} color={RD}>b</Lbl>
      <Lbl x={580 + 82 + 35} y={415} start={L(scene, 3, 0.35)} end={e4} align="center" size={40} color={RD}>b</Lbl>
      <Lbl x={580 + 3 * 82 + 35} y={415} start={L(scene, 3, 0.35)} end={e4} align="center" size={40} color={RD}>a</Lbl>
      <Lbl x={500} y={468} start={L(scene, 3, 0.35)} end={e4} size={52}>=</Lbl>
      <TexAt x={80} y={580} start={L(scene, 3, 0.6)} end={e4} tex={String.raw`12\div2=6`} size={72} />
      <TexAt x={80} y={265} start={e4 + 8} end={e5} tex={String.raw`1+4+6=11`} size={72} />
      {/* line 5: six digits */}
      <Lbl x={80} y={265} start={L(scene, 5, 0.2)} size={46} color={C.muted} style={{ textDecoration: 'line-through' }}>3 zeros = tie</Lbl>
      <TexAt x={80} y={360} start={L(scene, 5, 0.42)} tex={String.raw`5\times4\div2=10`} size={64} />
      <TexAt x={80} y={460} start={L(scene, 5, 0.78)} tex={String.raw`1+5+10=16`} size={72} />
    </>
  );
};

// ============================================================ solution 1: seven and eight digits
export const SolBig: SceneComponent = ({ scene }) => {
  const e4 = L(scene, 4, 0.0);
  const tab = mkT(6, { row: { 7: L(scene, 0, 0.4), 8: L(scene, 4, 0.1) }, cell: { '7,0': L(scene, 0, 0.5), '7,1': L(scene, 0, 0.65), '7,2': L(scene, 0, 0.9), '7,3': L(scene, 2, 0.85), '8,0': L(scene, 4, 0.12), '8,1': L(scene, 4, 0.25), '8,2': L(scene, 4, 0.4), '8,3': L(scene, 4, 0.58) }, way: { 7: L(scene, 3, 0.7), 8: L(scene, 4, 0.9) } });
  const ORD = ['abc', 'acb', 'bac', 'bca', 'cab', 'cba'];
  return (
    <>
      <Table t={tab} />
      <TR x={80} y={175} ds="1??????" pitch={112} s={100} start={ON} end={L(scene, 2, 0.05)} modes={lockFree} />
      <TR x={80} y={175} ds="1?0?0?0" pitch={112} s={100} start={L(scene, 2, 0.05)} end={e4} modes={(i) => (i === 0 ? 'lock' : i % 2 ? 'plain' : 'free')} />
      <TR x={80} y={175} ds="1???????" pitch={112} s={100} start={e4} modes={lockFree} />
      {['a', 'b', 'c'].map((c, i) => <Lbl key={c} x={80 + (2 * i + 1) * 112 + 50} y={125} start={L(scene, 2, 0.05)} end={e4} align="center" size={44} color={RD}>{c}</Lbl>)}
      <TexAt x={80} y={310} start={L(scene, 0, 0.75)} end={e4} tex={String.raw`6\times5\div2=15`} size={60} />
      <TexAt x={80} y={395} start={L(scene, 1, 0.35)} end={e4} tex={String.raw`6\times5\times4=120`} size={60} />
      {ORD.map((o, i) => <Lbl key={o} x={80 + (i % 3) * 190} y={490 + Math.floor(i / 3) * 70} start={L(scene, 2, 0.15 + 0.06 * i)} end={e4} size={52} color={PUR}>{o}</Lbl>)}
      <TexAt x={80} y={640} start={L(scene, 2, 0.6)} end={e4} tex={String.raw`120\div6=20`} size={64} />
      <TexAt x={80} y={740} start={L(scene, 3, 0.2)} end={e4} tex={String.raw`1+6+15+20=42`} size={64} />
      <TexAt x={80} y={310} start={L(scene, 4, 0.15)} tex={String.raw`7\times6\div2=21`} size={60} />
      <TexAt x={80} y={400} start={L(scene, 4, 0.4)} tex={String.raw`7\times6\times5\div6=35`} size={60} />
      <TexAt x={80} y={500} start={L(scene, 4, 0.7)} tex={String.raw`1+7+21+35=64`} size={64} />
    </>
  );
};

// ============================================================ solution 1: total
export const SolTotal: SceneComponent = ({ scene }) => {
  const hl = (k: number) => L(scene, 0, 0.1 + 0.1 * (k - 1));
  return (
    <>
      <Table t={{ ...mkT(8), hl }} />
      <TexAt x={80} y={150} start={L(scene, 0, 0.25)} tex={String.raw`1+1+3+4+11+16+42+64`} size={50} />
      <TexAt x={80} y={290} start={L(scene, 1, 0.3)} tex={String.raw`=142`} size={120} color={C.green} />
      <Ch x={80} y={770} hi={{ 3: { t: L(scene, 1, 0.6), ok: true } }} />
      <Answer x={760} y={580} value="D" start={L(scene, 1, 1.0)} chime={CHIME_} />
    </>
  );
};
import { CHIME as CHIME_ } from './parts';
