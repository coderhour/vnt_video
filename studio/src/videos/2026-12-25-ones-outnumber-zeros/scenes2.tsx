import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer, Mark } from '../../lib/ui';
import { Ab, Card, CHIME, Ch, Chip, Ex, GRN, GREY, Lbl, lockFree, Mk, ON, PUR, RD, Scale, Svg, T, Tally, TexAt, TICK, TR, win } from './parts';

const L = at;
const Q = (size: number) => ({ fontSize: size, fontWeight: 700 as const });

/** A bracket under tiles from x1 to x2 at y. */
const Brk: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number }> = ({ x1, x2, y, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  return (
    <Svg>
      <path d={`M${x1} ${y - 14} V${y} H${x2} V${y - 14}`} stroke={PUR} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={o} />
    </Svg>
  );
};

// ============================================================ solution 2: flip
export const Sol2Flip: SceneComponent = ({ scene }) => {
  const e1 = L(scene, 1, 0.0);
  const X0 = 645;
  const N18 = '10010';
  const N29 = '11101';
  const fl = (i: number) => L(scene, 1, 0.3 + 0.1 * (i - 1));
  const bk = (i: number) => L(scene, 2, 0.05 + 0.1 * (i - 1));
  return (
    <>
      <Ab x={960} y={150} start={L(scene, 0, 0.45)} end={e1} align="center" style={{ display: 'flex', gap: 18, alignItems: 'center', fontSize: 64, fontWeight: 900 }}>
        {['1', '2', '3', '…', '254', '255'].map((v, i) => <div key={i} style={{ background: '#fff', border: `4px solid ${GREY}`, borderRadius: 18, padding: '4px 26px' }}>{v}</div>)}
      </Ab>
      <Lbl x={960} y={300} start={L(scene, 0, 0.8)} end={e1} align="center" size={64}>255 numbers</Lbl>
      {/* 18 -> 29 -> 18 */}
      <TexAt x={960} y={110} start={L(scene, 1, 0.1)} end={fl(1) - 4} align="center" tex={String.raw`10010_2=18`} size={72} />
      <TexAt x={960} y={110} start={L(scene, 1, 0.86)} end={L(scene, 2, 0.0)} align="center" tex={String.raw`11101_2=29`} size={72} />
      <TexAt x={960} y={110} start={L(scene, 2, 0.6)} align="center" tex={String.raw`10010_2=18`} size={72} />
      <T x={X0} y={250} d="1" start={L(scene, 1, 0.1)} mode="lock" />
      {range(4).map((i) => <T key={i} x={X0 + 130 * (i + 1)} y={250} d={N18[i + 1]} d2={N29[i + 1]} flip={fl(i + 1)} back={bk(i + 1)} start={L(scene, 1, 0.1)} />)}
      <Lbl x={X0 + 55} y={385} start={L(scene, 1, 0.2)} align="center" size={44} color={C.muted}>stays</Lbl>
      <Lbl x={X0 + 130 * 2.5 + 55} y={385} start={L(scene, 1, 0.2)} align="center" size={44} color={C.muted}>flip these four</Lbl>
      <TexAt x={960} y={520} start={L(scene, 2, 0.55)} align="center" tex={String.raw`18\;\longleftrightarrow\;29`} size={100} />
      <Chip x={960} y={680} start={L(scene, 2, 0.75)} align="center" color={PUR} size={56} solid>partners</Chip>
    </>
  );
};

// ============================================================ solution 2: pairs
export const Sol2Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e2 = L(scene, 2, 0.0);
  const X0 = 300;
  const tip = 9 * ease(f, L(scene, 3, 0.35), 26);
  return (
    <>
      {/* 18 and 29 */}
      <Lbl x={80} y={205} start={ON} end={e2} size={80}>18</Lbl>
      <TR x={X0} y={190} ds="10010" start={ON} end={e2} modes={lockFree} />
      <Lbl x={80} y={475} start={ON} end={e2} size={80}>29</Lbl>
      <TR x={X0} y={460} ds="11101" start={ON} end={e2} modes={lockFree} />
      <Brk x1={X0 + 130} x2={X0 + 130 * 4 + 110} y={325} start={L(scene, 0, 0.1)} end={e2} />
      <Lbl x={980} y={160} start={L(scene, 0, 0.1)} end={e2} size={40} color={C.muted}>free places</Lbl>
      <Tally x={980} y={205} start={L(scene, 0, 0.2)} end={e2} a={1} b={3} />
      <Lbl x={980} y={275} start={L(scene, 0, 0.5)} end={e2} size={40} color={C.muted}>whole number</Lbl>
      <Tally x={980} y={320} start={L(scene, 0, 0.6)} end={e2} a={2} b={3} res="no" />
      <Brk x1={X0 + 130} x2={X0 + 130 * 4 + 110} y={595} start={L(scene, 1, 0.1)} end={e2} />
      <Lbl x={980} y={430} start={L(scene, 1, 0.1)} end={e2} size={40} color={C.muted}>free places</Lbl>
      <Tally x={980} y={475} start={L(scene, 1, 0.2)} end={e2} a={3} b={1} />
      <Lbl x={980} y={545} start={L(scene, 1, 0.4)} end={e2} size={40} color={C.muted}>whole number</Lbl>
      <Tally x={980} y={590} start={L(scene, 1, 0.5)} end={e2} a={4} b={1} res="ok" />
      <Chip x={960} y={690} start={L(scene, 1, 0.6)} end={e2} align="center" color={GRN} size={50} solid>not tied → exactly 1 of 2 counts</Chip>
      <Lbl x={960} y={775} start={L(scene, 1, 0.7)} end={e2} align="center" size={42} color={C.muted}>more free 0s: the first 1 can only reach a tie</Lbl>
      {/* 5 and 6 */}
      <Lbl x={80} y={205} start={e2 + 6} size={80}>5</Lbl>
      <T x={X0} y={190} d="1" start={e2 + 6} mode="lock" glow={L(scene, 3, 0.1)} />
      <TR x={X0 + 130} y={190} ds="01" start={e2 + 6} />
      <Lbl x={80} y={475} start={e2 + 6} size={80}>6</Lbl>
      <T x={X0} y={460} d="1" start={e2 + 6} mode="lock" glow={L(scene, 3, 0.1)} />
      <TR x={X0 + 130} y={460} ds="10" start={e2 + 6} />
      <Brk x1={X0 + 130} x2={X0 + 130 * 2 + 110} y={325} start={L(scene, 2, 0.2)} />
      <Brk x1={X0 + 130} x2={X0 + 130 * 2 + 110} y={595} start={L(scene, 2, 0.2)} />
      <Lbl x={760} y={160} start={L(scene, 2, 0.2)} size={40} color={C.muted}>free places</Lbl>
      <Tally x={760} y={205} start={L(scene, 2, 0.3)} a={1} b={1} />
      <Lbl x={1130} y={212} start={L(scene, 2, 0.4)} size={44} color={C.muted}>tie</Lbl>
      <Lbl x={760} y={430} start={L(scene, 2, 0.3)} size={40} color={C.muted}>free places</Lbl>
      <Tally x={760} y={475} start={L(scene, 2, 0.4)} a={1} b={1} />
      <Lbl x={1130} y={482} start={L(scene, 2, 0.5)} size={44} color={C.muted}>tie</Lbl>
      <Lbl x={760} y={275} start={L(scene, 3, 0.3)} size={40} color={C.muted}>whole number</Lbl>
      <Tally x={760} y={320} start={L(scene, 3, 0.4)} a={2} b={1} res="ok" />
      <Lbl x={760} y={545} start={L(scene, 3, 0.5)} size={40} color={C.muted}>whole number</Lbl>
      <Tally x={760} y={590} start={L(scene, 3, 0.6)} a={2} b={1} res="ok" />
      <Chip x={960} y={690} start={L(scene, 3, 0.55)} align="center" color={GRN} size={50} solid>tied → both count</Chip>
      <Svg><g opacity={win(f, L(scene, 3, 0.3))}><Scale cx={1560} cy={300} ang={tip} nl={4} nr={4} sc={0.5} /></g></Svg>
    </>
  );
};

// ============================================================ solution 2: count the ties
export const Sol2Count: SceneComponent = ({ scene }) => {
  const e3 = L(scene, 3, 0.0);
  const CX = (i: number) => 100 + i * 440;
  const VAL = ['1', '2', '6', '20'];
  const SRC = ['', '3 digits, 1 zero', '5 digits, 2 zeros', '7 digits, 3 zeros'];
  return (
    <>
      {range(4).map((i) => (
        <Card key={i} x={CX(i)} y={130} w={400} h={150} start={L(scene, 0, 0.3 + 0.1 * i)} end={e3} style={{ textAlign: 'center', padding: '10px 0' }}>
          <div style={{ fontSize: 36, color: C.muted }}>free places</div>
          <div style={{ fontSize: 76, fontWeight: 900, lineHeight: 1.1 }}>{i * 2}</div>
        </Card>
      ))}
      <T x={CX(0) + 150} y={310} d="1" start={L(scene, 1, 0.1)} end={e3} s={100} mode="lock" />
      {range(4).map((i) => (
        <Lbl key={i} x={CX(i) + 200} y={430} start={i === 0 ? L(scene, 1, 0.55) : L(scene, 2, 0.12 + 0.2 * (i - 1))} end={e3} align="center" size={96} color={C.green} weight={900}>{VAL[i]}</Lbl>
      ))}
      {range(3).map((j) => (
        <Card key={j} x={CX(j + 1) + 10} y={560} w={380} h={74} start={L(scene, 2, 0.2 + 0.2 * j)} end={e3} style={{ fontSize: 36, textAlign: 'center', padding: '10px 0', color: C.muted, boxShadow: 'none', border: `3px solid ${GREY}` }}>{SRC[j + 1]}: <span style={{ color: C.green }}>{VAL[j + 1]}</span></Card>
      ))}
      <TexAt x={100} y={670} start={L(scene, 2, 0.78)} end={e3} tex={String.raw`1+2+6+20=29`} size={84} />
      <TexAt x={100} y={190} start={L(scene, 3, 0.1)} tex={String.raw`255-29=226`} size={96} />
      <TexAt x={100} y={340} start={L(scene, 3, 0.55)} tex={String.raw`226\div2=113`} size={96} />
      <TexAt x={100} y={500} start={L(scene, 4, 0.3)} tex={String.raw`113+29=142`} size={110} color={C.green} />
      <Answer x={1500} y={420} value="D" start={L(scene, 4, 0.85)} chime={CHIME} />
      <Card x={360} y={690} w={1200} start={L(scene, 5, 0.2)} border={PUR} style={{ textAlign: 'center', fontSize: 54 }}>Two sides that swap? Flip and pair up.</Card>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (i: number) => L(scene, i + 1, 0.0);
  const strike = ease(f, L(scene, 3, 0.75), 12);
  return (
    <>
      <Ch x={100} y={125} hi={{ 0: { t: L(scene, 2, 0.1), ok: false }, 1: { t: L(scene, 0, 0.1), ok: false }, 2: { t: L(scene, 1, 0.1), ok: false }, 3: { t: ON, ok: true }, 4: { t: L(scene, 4, 0.1), ok: false } }} />
      {/* B */}
      <TexAt x={100} y={230} start={L(scene, 0, 0.1)} end={e(0)} tex={String.raw`256\div2=128`} size={84} color={RD} />
      <TR x={100} y={380} ds="1???????" start={L(scene, 0, 0.35)} end={e(0)} modes={lockFree} />
      <T x={100} y={380} d="1" start={L(scene, 0, 0.35)} end={e(0)} mode="lock" glow={L(scene, 0, 0.5)} />
      <Lbl x={100} y={530} start={L(scene, 0, 0.6)} end={e(0)} size={50}>the first digit is always 1: not a fair match</Lbl>
      {/* C */}
      <TexAt x={100} y={230} start={L(scene, 1, 0.1)} end={e(1)} tex={String.raw`142-1=141`} size={84} color={RD} />
      <T x={100} y={380} d="1" start={L(scene, 1, 0.4)} end={e(1)} s={110} />
      <Tally x={100} y={520} start={L(scene, 1, 0.55)} end={e(1)} a={1} b={0} res="ok" />
      <Lbl x={100} y={600} start={L(scene, 1, 0.7)} end={e(1)} size={50}>the number 1 counts!</Lbl>
      {/* A */}
      <TexAt x={100} y={230} start={L(scene, 2, 0.1)} end={e(2)} tex={String.raw`93`} size={96} color={RD} />
      <Lbl x={100} y={370} start={L(scene, 2, 0.35)} end={e(2)} size={52}>what you would get if every number is padded to 8 digits</Lbl>
      {/* 7 = 111 vs 00000111 */}
      <Ex x={100} y={250} ds="111" start={L(scene, 3, 0.1)} end={e(3)} val="= 7" res="ok" />
      <Tally x={100} y={390} start={L(scene, 3, 0.2)} end={e(3)} a={3} b={0} res="ok" />
      <TR x={640} y={250} ds="00000111" pitch={112} s={100} start={L(scene, 3, 0.4)} end={e(3)} modes={(i) => (i < 5 ? 'red' : 'plain')} />
      <Ab x={640} y={296} start={L(scene, 3, 0.4)} end={e(3)} style={{ width: 5 * 112 * strike - 12 * strike, height: 8, borderRadius: 4, background: RD }}>{''}</Ab>
      <Tally x={640} y={390} start={L(scene, 3, 0.6)} end={e(3)} a={3} b={5} res="no" />
      <Lbl x={640} y={470} start={L(scene, 3, 0.8)} end={e(3)} size={46} color={RD}>five zeros that aren&apos;t really there</Lbl>
      {/* E */}
      <TexAt x={100} y={230} start={L(scene, 4, 0.1)} tex={String.raw`93+70=163`} size={84} color={RD} />
      <TR x={100} y={370} ds="00001111" pitch={112} s={100} start={L(scene, 4, 0.4)} />
      <Tally x={100} y={500} start={L(scene, 4, 0.55)} a={4} b={4} res="tie" />
      <Lbl x={100} y={580} start={L(scene, 4, 0.7)} size={46}>70 padded numbers have four 1s and four 0s</Lbl>
    </>
  );
};

// ============================================================ variant
export const VariantQ: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} y={200} w={1720} h={300} start={ON} />
    <Ab x={150} y={230} start={ON} style={{ ...Q(56), lineHeight: 1.5 }}>How many positive integers less than 64</Ab>
    <Ab x={150} y={350} start={ON} style={{ ...Q(56), lineHeight: 1.5 }}>have <Mark on={L(scene, 1, 0.3)}>more 0s</Mark> than 1s in base 2?</Ab>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} y={120} w={1250} h={300} start={ON} />
    <Ab x={140} y={140} start={ON} style={{ ...Q(46), lineHeight: 1.5 }}>How many positive integers less than 64</Ab>
    <Ab x={140} y={235} start={ON} style={{ ...Q(46), lineHeight: 1.5 }}>have more 0s than 1s in base 2?</Ab>
    <Countdown scene={scene} seconds={5} x={1600} y={580} tick={TICK} />
  </>
);

// ============================================================ variant: answer
export const VariantSol: SceneComponent = ({ scene }) => {
  const e3 = L(scene, 3, 0.0);
  const e4 = L(scene, 4, 0.0);
  const e5 = L(scene, 5, 0.0);
  return (
    <>
      <TR x={80} y={130} ds="111111" pitch={112} s={100} start={ON} end={e3} modes={(i) => (i === 0 ? 'lock' : 'plain')} />
            <TexAt x={80} y={262} start={L(scene, 0, 0.2)} end={e3} tex={String.raw`63=111111_2`} size={64} />
      <Lbl x={80} y={345} start={L(scene, 0, 0.6)} end={e3} size={44} color={C.muted}><span style={{ color: RD }}>− </span>the locked 1 counts against the 0s</Lbl>
      <Ex x={80} y={420} ds="1" start={L(scene, 1, 0.15)} end={e3} res="no" />
      <Ex x={330} y={420} ds="10" start={L(scene, 1, 0.4)} end={e3} res="no" tag="tie" />
      <Ex x={650} y={420} ds="11" start={L(scene, 1, 0.65)} end={e3} res="no" />
      <Ex x={80} y={600} ds="100" start={L(scene, 2, 0.15)} end={e3} val="= 4" res="ok" />
      <Ex x={700} y={600} ds="1000" start={L(scene, 2, 0.5)} end={e3} val="= 8" res="ok" />
      <Lbl x={80} y={730} start={L(scene, 2, 0.75)} end={e3} size={46} color={C.muted}>with four digits, two 0s would tie</Lbl>
      {/* five digits */}
      <TR x={80} y={130} ds="1????" pitch={112} s={100} start={e3} end={e4} modes={lockFree} />
      <Lbl x={80} y={270} start={L(scene, 3, 0.2)} end={e4} size={50}>three zeros: one 1 in 4 places → 4</Lbl>
      <TexAt x={80} y={350} start={L(scene, 3, 0.4)} end={e4} tex={String.raw`10001\quad10010\quad10100\quad11000`} size={56} />
      <Lbl x={80} y={450} start={L(scene, 3, 0.6)} end={e4} size={50}>four zeros: 10000 → 1</Lbl>
      <TexAt x={80} y={540} start={L(scene, 3, 0.8)} end={e4} tex={String.raw`4+1=5`} size={76} />
      {/* six digits */}
      <TR x={80} y={130} ds="1?????" pitch={112} s={100} start={e4} end={e5} modes={lockFree} />
      <Lbl x={80} y={270} start={L(scene, 4, 0.2)} end={e5} size={50}>four zeros: one 1 in 5 places → 5</Lbl>
      <Lbl x={80} y={350} start={L(scene, 4, 0.45)} end={e5} size={50}>five zeros: 100000 → 1</Lbl>
      <TexAt x={80} y={440} start={L(scene, 4, 0.7)} end={e5} tex={String.raw`5+1=6`} size={76} />
      <Lbl x={80} y={560} start={L(scene, 4, 0.85)} end={e5} size={44} color={C.muted}>three 0s would tie</Lbl>
      {/* total */}
      <TexAt x={100} y={300} start={L(scene, 5, 0.2)} tex={String.raw`1+1+5+6`} size={110} color={C.green} />
      <TexAt x={880} y={300} start={L(scene, 5, 0.83)} tex={String.raw`=13`} size={110} color={C.green} />
      <Answer x={1500} y={420} value="13" start={L(scene, 5, 1.0)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    {range(8).map((k) => (
      <TR key={k} x={80} y={135 + k * 85} ds={'1' + '?'.repeat(k)} pitch={80} s={70} fs={44} start={L(scene, 0, 0.05 + 0.08 * k)} modes={(i) => (i === 0 ? 'lock' : 'free')} />
    ))}
    <Chip x={800} y={150} start={L(scene, 0, 0.3)} color={GRN} size={50} solid>first digit: always 1</Chip>
    <Chip x={800} y={270} start={L(scene, 0, 0.55)} color={PUR} size={50}>free places: where do the zeros go?</Chip>
    <Ex x={800} y={470} ds="1100" start={L(scene, 1, 0.1)} res="no" tag="tie" />
    <Chip x={800} y={650} start={L(scene, 1, 0.45)} color={RD} size={50}>a tie does not count</Chip>
    <SignOff start={L(scene, 2, 0.1)} text="You have got this!" />
  </>
);
