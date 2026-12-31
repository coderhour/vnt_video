import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { NUNITO } from '../../lib/fonts';
import { Chs } from './choices';
import {
  Chime, EVEN, Eq, F, FlipTok, Gate, Lbl, Mk, NumI, ODD, OK, Person, QCard, RED, Say, TICK, Tag, Tok, TokI, VIO, flip, win, wordsOf,
} from './parts';

// ================================================================= EXAMPLE 1
const PX = (i: number) => 160 + i * 160;
const PRICE = [3, 5, 5, 3, 5, 3, 3, 5, 5, 3, 5];

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { wf } = wordsOf(scene);
  const tChild = wf(0, 'child tickets');
  const tAdult = wf(0, 'adult tickets');
  const tEleven = wf(1, 'eleven');
  const tQ = wf(1, 'exactly');
  const tSig = wf(2, 'the signal');
  const tEvery = wf(3, 'every ticket');
  const tOddF = wf(3, 'odd');
  const tPair = wf(4, 'pair them up');
  const tFive = wf(4, 'five pairs');
  const tOne = wf(4, 'one odd');
  const tMust = wf(5, 'odd');
  const t50 = wf(5, 'fifty');
  const tImp = wf(5, 'impossible');
  const t51 = wf(6, 'fifty one');
  const tMight = wf(6, 'might');
  const tNine = wf(7, 'nine adults');
  const tTwoC = wf(7, 'two children');
  const tSix = wf(7, 'pay six');
  const tSum = wf(7, 'forty five plus');
  const tMaybe = wf(8, 'parity');
  const swap = wf(7, 'nine');
  const A = 1 - ease(f, swap - 6, 8); // everything of lines 3-6 leaves at line 7
  const personO = 1 - ease(f, tEvery, 8);
  const cardO = (t: number) => ease(f, t, 12);
  const E5 = [tFive, tFive + 6, tFive + 12, tFive + 18, tFive + 24];
  return (
    <>
      {/* ticket cards */}
      {[['child', '$3', tChild, 100], ['adult', '$5', tAdult, 580]].map(([n, p, t, x]) => (
        <div key={n as string} style={{ position: 'absolute', left: x as number, top: 140, width: 440, height: 110, boxSizing: 'border-box', borderRadius: 24, background: C.card, border: `5px solid ${VIO}`, opacity: cardO(t as number), transform: `translateY(${(1 - cardO(t as number)) * 20}px)`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, fontSize: 60, fontWeight: 800, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>
          {n as string} <span style={{ color: VIO, fontWeight: 900 }}>{p as string}</span>
        </div>
      ))}
      <Tag x={1100} y={152} start={tQ} out={t51 - 4} color={VIO} size={62} outline>total = $50?</Tag>
      <Tag x={1100} y={152} start={t51 + 4} out={tMaybe} color={VIO} size={62} outline>total = $51?</Tag>
      <Tag x={1100} y={152} start={tMaybe} color={OK} size={62}>maybe → yes</Tag>
      {range(11).map((i) => <Person key={i} x={PX(i)} y={330} o={ease(f, tEleven + i * 2, 8) * personO} />)}
      <Tag x={100} y={470} start={tSig} out={tEvery} color={VIO} size={54}>signal: could it be?</Tag>
      {/* line 3: 11 tickets flip */}
      <div style={{ opacity: A }}>
        {range(11).map((i) => (
          <FlipTok key={i} cx={PX(i)} cy={330} n={PRICE[i]} num={`$${PRICE[i]}`} size={100} show={tEvery + i} flipAt={tOddF + i * 3} />
        ))}
        {/* line 4: pairs */}
        <Stage>
          {range(5).map((k) => {
            const a = PX(2 * k) - 50;
            const b = PX(2 * k + 1) + 50;
            const p = ease(f, tPair + k * 6, 14);
            return <path key={k} d={`M ${a} 452 V 478 H ${b} V 452`} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
          })}
        </Stage>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 520, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12 }}>
          {E5.map((t, k) => (
            <span key={k} style={{ display: 'inline-flex', alignItems: 'center', gap: 12, opacity: ease(f, t, 8), transform: `scale(${0.7 + 0.3 * pop(f, t)})` }}>
              <TokI p="E" size={86} />
              <span style={{ fontSize: 60, fontWeight: 900 }}>+</span>
            </span>
          ))}
          <span style={{ opacity: ease(f, tOne, 8), transform: `scale(${0.7 + 0.3 * pop(f, tOne)})` }}><TokI p="O" size={86} /></span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12, opacity: ease(f, tMust, 8) }}>
            <span style={{ fontSize: 60, fontWeight: 900, marginLeft: 12 }}>=</span>
            <TokI p="O" size={86} />
          </span>
        </div>
        <Gate x={230} y={640} w={700} h={180} gap={60} items={[
          { label: '$50', bin: 'E', drop: t50 }, { label: '$51', bin: 'O', drop: t51 },
        ]} stamps={[
          { bin: 'E', text: 'impossible', t: tImp, color: RED, bad: true },
          { bin: 'O', text: 'maybe', t: tMight, color: ODD },
        ]} o={ease(f, t50 - 10, 8)} />
      </div>
      {/* line 7: the check */}
      {range(11).map((i) => {
        const adult = i < 9;
        const t = adult ? tNine + i * 3 : tTwoC + (i - 9) * 4;
        const o = ease(f, t, 8);
        return o > 0 ? (
          <div key={i} style={{ position: 'absolute', left: PX(i) - 50, top: 280 + (1 - o) * 16, opacity: o }}>
            <NumI n={adult ? '$5' : '$3'} size={100} ring={adult ? VIO : C.primary} />
          </div>
        ) : null;
      })}
      <Eq y={450} start={tNine + 36} tex="9\times5=45" size={76} />
      <Eq y={570} start={tSix} tex="2\times3=6" size={76} />
      <Eq y={690} start={tSum} tex="45+6=51" size={88} color={OK} />
      <Mk x={1270} y={716} ok start={tSum + 10} size={76} />
      <Chime at={tSum + 10} />
    </>
  );
};

// ================================================================= EXAMPLE 2
const Q2 = 'Put a plus or a minus sign in front of each number from 1 to 10. Then add all ten. How many different results are possible?';
const CH2 = ['28', '55', '56', '110', '111'];

/** ±1 … ±10 = ?  (signs flicker) */
const SignRow: React.FC<{ x: number; y: number; t0: number; flick?: boolean }> = ({ x, y, t0, flick = true }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, alignItems: 'baseline', whiteSpace: 'nowrap', opacity: ease(f, t0, 10), fontFamily: NUNITO }}>
      {range(10).map((i) => {
        const plus = !flick || Math.floor((f + i * 5) / 12 + i * 0.37) % 2 === 0;
        return (
          <span key={i} style={{ fontSize: 66, fontWeight: 900 }}>
            <span style={{ color: flick ? (plus ? C.ink : VIO) : C.muted, display: 'inline-block', minWidth: 40, textAlign: 'center' }}>{flick ? (plus ? '+' : '−') : '±'}</span>
            {i + 1}
          </span>
        );
      })}
      <span style={{ fontSize: 66, fontWeight: 900, marginLeft: 12 }}>= ?</span>
    </div>
  );
};

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { wf } = wordsOf(scene);
  const tPut = wf(0, 'put');
  const tFront = wf(0, 'in front');
  return (
    <>
      <QCard x={100} y={130} w={1700} size={52} o={ease(f, tPut, 12)}>{Q2}</QCard>
      <SignRow x={100} y={400} t0={tFront} />
      <Chs x={100} y={600} size={60} gap={20} items={CH2.map((c, i) => ({ label: c, start: tFront + 24 + i * 5 }))} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={140} w={1200} size={48}>{Q2}</QCard>
    <SignRow x={100} y={480} t0={0} flick={false} />
    <Chs x={100} y={660} size={56} gap={16} items={CH2.map((c) => ({ label: c, start: 0 }))} />
    <Countdown scene={scene} seconds={5} x={1560} y={390} tick={TICK} />
  </>
);

// ----------------------------------------------------------------- ex2-solve
const NLY = 380;
const nvx = (v: number) => 960 + v * 15.2;
const greedy = (a: number) => {
  const out: number[] = [];
  let r = a;
  for (let n = 10; n >= 1; n--) if (r >= n) { out.push(n); r -= n; }
  return out;
};

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { wf } = wordsOf(scene);
  const L = (i: number) => scene.lines[i].from;
  const tSig = wf(0, 'the signal');
  const t55 = wf(1, 'fifty five');
  const tO1 = wf(1, 'odd');
  const tMinus = wf(2, 'minus');
  const tSix = wf(2, 'six');
  const tTwice = wf(2, 'twice');
  const tEvery = wf(3, 'every flip');
  const tPar = wf(3, 'parity');
  const t4 = L(4);
  const tAllOdd = wf(4, 'every result');
  const tMinus55 = wf(4, 'minus fifty five');
  const tAbove = wf(4, 'above fifty five');
  const tOddNums = wf(5, 'odd numbers');
  const t56 = wf(5, 'fifty six');
  const t6 = L(6);
  const tPick = wf(6, 'pick any');
  const tMake = wf(7, 'make');
  const tTot = wf(7, 'the total');
  const tAns = wf(8, 'answer');
  // blocks
  const flickO = win(f, 0, L(1) - 4, 8);
  const rowO = win(f, wf(1, 'with all'), t4 - 6, 8);
  const lineO = win(f, t4, t6 - 6, 8);
  const sliderO = win(f, t6, undefined, 8);
  const minus3 = f >= tMinus;
  const fl = flip(f, tO1, 10);
  // slider value
  const dur = Math.max(60, L(7) - tPick - 20);
  const sv = Math.round(55 * ease(f, tPick, dur));
  const lit = greedy(sv);
  const sx = (v: number) => 360 + (v / 55) * 1200;
  const parts: [string, boolean][] = [['1', false], ['+', false], ['2', false], [minus3 ? '−' : '+', true], ['3', false], ['+', false], ['⋯', false], ['+', false], ['10', false]];
  return (
    <>
      <Tag x={100} y={130} start={tSig} out={t4} color={VIO} size={54} outline>signal: flipping signs</Tag>
      <div style={{ opacity: flickO }}><SignRow x={100} y={250} t0={tSig + 20} /></div>
      {/* lines 1-3: the row of terms */}
      <div style={{ position: 'absolute', left: 240, top: 240, display: 'flex', alignItems: 'center', gap: 16, fontSize: 80, fontWeight: 900, opacity: rowO, whiteSpace: 'nowrap', fontFamily: NUNITO }}>
        {parts.map(([t, s], i) => (
          <span key={i} style={{ color: s && minus3 ? RED : C.ink, display: 'inline-block', transform: s && minus3 ? `scale(${1 + 0.25 * (1 - ease(f, tMinus, 10))})` : undefined }}>{t}</span>
        ))}
        <span style={{ opacity: win(f, t55, tMinus, 8), display: win(f, t55, tMinus, 8) > 0 ? 'inline-flex' : 'none', alignItems: 'center', gap: 16 }}>
          = 55
          <span style={{ opacity: ease(f, tO1, 6) }}><TokI p={fl.after ? 'O' : 'E'} size={90} sx={Math.max(0.02, fl.sx)} /></span>
        </span>
        <span style={{ opacity: win(f, tTwice, undefined, 8), display: f >= tTwice ? 'inline-flex' : 'none', alignItems: 'center', gap: 16 }}>
          = 49
          <span style={{ opacity: ease(f, tPar, 8) }}><TokI p="O" size={90} /></span>
        </span>
      </div>
      <Tag x={240} y={400} start={tSix} out={t4} color={RED} size={56} outline>−6 = −(3 × 2)</Tag>
      <Say x={240} y={520} w={1500} start={tEvery} out={t4} size={56} color={C.ink}>every flip: down an even number, so the parity stays <TokI p="O" size={64} /></Say>
      {/* line 4-5: number line of odd results */}
      <div style={{ opacity: lineO }}>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 140, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24, fontSize: 70, fontWeight: 900, opacity: ease(f, tAllOdd, 10) }}>
          every result is <TokI p="O" size={100} />
        </div>
        <Stage>
          <line x1={nvx(-55) - 20} y1={NLY} x2={nvx(55) + 20} y2={NLY} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          {range(111).map((k) => {
            const v = k - 55;
            const odd = Math.abs(v) % 2 === 1;
            const t = tAllOdd + ((v + 55) / 2) * (110 / 55);
            const p = odd ? ease(f, t, 8) : 0;
            return odd ? (
              <line key={k} x1={nvx(v)} y1={NLY - 18 - 16 * p} x2={nvx(v)} y2={NLY + 18 + 16 * p} stroke={p > 0.05 ? ODD : '#d9dce4'} strokeWidth={p > 0.05 ? 7 : 3} strokeLinecap="round" />
            ) : (
              <line key={k} x1={nvx(v)} y1={NLY - 8} x2={nvx(v)} y2={NLY + 8} stroke="#d9dce4" strokeWidth={3} />
            );
          })}
          <Lbl p={[nvx(-55), NLY + 76]} text="−55" size={56} o={ease(f, tMinus55, 8)} />
          <Lbl p={[nvx(55), NLY + 76]} text="55" size={56} o={ease(f, tAbove, 8)} />
          <Lbl p={[nvx(-28), NLY + 76]} text="28 negative" size={52} color={VIO} o={ease(f, t56 - 20, 8)} />
          <Lbl p={[nvx(28), NLY + 76]} text="28 positive" size={52} color={VIO} o={ease(f, t56 - 20, 8)} />
        </Stage>
        <Eq y={500} start={tOddNums} tex="-55,\ -53,\ \ldots,\ 53,\ 55" size={72} />
        <div style={{ position: 'absolute', left: 960, top: 620, transform: `translateX(-50%) scale(${pop(f, t56)})`, opacity: ease(f, t56, 6), background: OK, color: '#fff', borderRadius: 999, padding: '0 40px', fontSize: 66, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 8px 20px rgba(33,196,93,0.35)' }}>56 numbers</div>
      </div>
      {/* lines 6-7: the slider */}
      <div style={{ opacity: sliderO }}>
        <Say x={100} y={165} w={260} start={t6} size={56} weight={900} color={VIO}>amount</Say>
        <div style={{ position: 'absolute', left: 360, top: 200, width: 1200, height: 14, borderRadius: 7, background: '#d9dce4' }} />
        <div style={{ position: 'absolute', left: 360, top: 200, width: sx(sv) - 360, height: 14, borderRadius: 7, background: VIO }} />
        <div style={{ position: 'absolute', left: sx(sv) - 28, top: 179, width: 56, height: 56, borderRadius: '50%', background: '#fff', border: `8px solid ${VIO}`, boxSizing: 'border-box', boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }} />
        <Say x={360} y={246} w={120} align="center" start={t6} size={56} weight={800} color={C.muted}>0</Say>
        <Say x={1560} y={246} w={120} align="center" start={t6} size={56} weight={800} color={C.muted}>55</Say>
        {range(10).map((i) => {
          const n = i + 1;
          const on = lit.includes(n) && f >= tPick;
          return (
            <div key={n} style={{ position: 'absolute', left: 220 + i * 150, top: 360, opacity: ease(f, tPick - 6 + i * 2, 8) }}>
              <div style={{ width: 118, height: 118, boxSizing: 'border-box', borderRadius: 26, background: on ? VIO : '#fff', color: on ? '#fff' : C.ink, border: `5px solid ${on ? VIO : C.line}`, fontSize: n === 10 ? 52 : 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${on ? 1.06 : 1})`, boxShadow: '0 4px 12px rgba(30,40,80,0.1)' }}>{on ? `−${n}` : n}</div>
            </div>
          );
        })}
        <Eq y={530} start={tTot} tex="\text{total}=55-2\times\text{amount}" size={80} />
        <Say x={960} y={650} w={1500} align="center" start={tMake} size={56} color={VIO} weight={900}>the minus numbers add up to the amount</Say>
      </div>
      <Chs x={100} y={745} size={54} gap={18} items={CH2.map((c, i) => ({ label: c, start: 0, right: i === 2 ? tAns + 14 : undefined, dim: i !== 2 && f > tAns + 14 ? tAns + 14 : undefined }))} />
      <Chime at={tAns + 14} />
      <Confetti x={470} y={800} start={tAns + 14} seed={5} />
    </>
  );
};

// ----------------------------------------------------------------- ex2-check
const ROWS: [string, string, number][] = [['A', '28', 0], ['B', '55', 1], ['C', '56', 2], ['D', '110', 3], ['E', '111', 4]];
export const Ex2Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { wf } = wordsOf(scene);
  const reason: Record<string, [string, number]> = {
    A: ['positive results only', wf(0, 'positive')],
    B: ['the total, not the count', wf(1, 'the total')],
    D: ['all whole numbers −55…55 except 0', wf(2, 'leaves out')],
    E: ['all of them', wf(2, 'keeps')],
  };
  const tEv = wf(2, 'even numbers');
  const tAll = wf(3, 'every result');
  return (
    <>
      {ROWS.map(([L, v, i]) => {
        const r = reason[L];
        const red = r ? ease(f, r[1], 8) : 0;
        const green = L === 'C';
        return (
          <div key={L}>
            <div style={{ position: 'absolute', left: 100, top: 140 + i * 125, ...fadeUp(f, 4 + i * 4, 10), display: 'flex', alignItems: 'center', gap: 36, whiteSpace: 'nowrap' }}>
              <div style={{ width: 300, boxSizing: 'border-box', background: green ? OK : red > 0.5 ? '#fde8e8' : C.card, color: green ? '#fff' : red > 0.5 ? RED : C.ink, border: `5px solid ${red > 0.5 ? RED : 'transparent'}`, borderRadius: 18, padding: '2px 22px', fontSize: 60, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
                <span style={{ opacity: 0.6, fontSize: 48, marginRight: 14 }}>{L}</span>{v}
              </div>
              {r && <span style={{ fontSize: 54, fontWeight: 800, color: RED, opacity: red, transform: `translateX(${(1 - red) * 20}px)` }}>{r[0]}</span>}
            </div>
            {(L === 'D' || L === 'E') && (
              <div style={{ position: 'absolute', left: 1560, top: 148 + i * 125, opacity: ease(f, tEv + (L === 'E' ? 8 : 0), 8), border: `5px solid ${EVEN}`, background: `${EVEN}1f`, color: EVEN, borderRadius: 16, padding: '0 22px', fontSize: 54, fontWeight: 900, letterSpacing: 2 }}>EVEN</div>
            )}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 960, top: 770, transform: `translateX(-50%) rotate(-3deg) scale(${pop(f, tAll)})`, opacity: ease(f, tAll, 6), display: 'flex', alignItems: 'center', gap: 22, background: '#fff', border: `7px solid ${ODD}`, borderRadius: 22, padding: '0 36px', fontSize: 66, fontWeight: 900, whiteSpace: 'nowrap', color: C.ink }}>
        every result is <TokI p="O" size={86} />
      </div>
    </>
  );
};

void [Tok, Lbl, EVEN, F];
