import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { Chs } from './choices';
import {
  Chime, EVEN, Eq, F, FlipTok, Gate, Mk, NumI, ODD, OK, QCard, RED, RuleEq, SEAT, Say, TICK, Tag, TokI, TrapCard, VIO, circPt, flip, par, win, wordsOf, pc, type Par,
} from './parts';

// ================================================================= EXAMPLE 3 (question card + try)
const Q3 = 'Numbers 1 to 11 sit in a circle. Neighbors are added. What is the largest possible number of odd sums?';
const CH3 = ['5', '6', '9', '10', '11'];

const VChoices: React.FC<{ x: number; y: number; start: number; right?: number; red?: number[] }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: 'column', gap: 10 }}>
      {CH3.map((c, i) => (
        <div key={c} style={{ ...fadeUp(f, start + i * 5, 10), width: 260, boxSizing: 'border-box', background: C.card, borderRadius: 18, padding: '0 24px', fontSize: 58, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ opacity: 0.6, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}
        </div>
      ))}
    </div>
  );
};
const SmallCircle: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(11).map((k) => {
        const [x, y] = circPt(400, 608, 190, k);
        const o = ease(f, start + k * 3, 10);
        return <div key={k} style={{ position: 'absolute', left: x - 46, top: y - 46, opacity: o }}><NumI n={SEAT[k]} size={92} /></div>;
      })}
    </>
  );
};

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { wf } = wordsOf(scene);
  const tBack = wf(0, 'back');
  return (
    <>
      <QCard x={100} y={130} w={1200} size={48} o={ease(f, tBack, 12)}>{Q3}</QCard>
      <SmallCircle start={tBack} />
      <VChoices x={800} y={390} start={Math.min(wf(1, 'each pair'), 150)} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={130} w={1200} size={48}>{Q3}</QCard>
    <SmallCircle start={0} />
    <VChoices x={800} y={390} start={0} />
    <Countdown scene={scene} seconds={5} x={1560} y={390} tick={TICK} />
  </>
);

// ----------------------------------------------------------------- ex3-solve
const CCX = 540;
const CCY = 450;
const CCR = 200;
const SW = range(11).map((g) => (SEAT[g] + SEAT[(g + 1) % 11]) % 2 === 1); // gap g is an odd sum
const Bolt: React.FC<{ x: number; y: number; o: number; sc?: number }> = ({ x, y, o, sc = 1 }) =>
  o <= 0 ? null : (
    <svg width={56} height={72} viewBox="0 0 56 72" style={{ position: 'absolute', left: x - 28, top: y - 36, opacity: o, transform: `scale(${sc})` }}>
      <path d="M32 2 L8 40 H26 L20 70 L48 28 H30 Z" fill={ODD} stroke="#b9770a" strokeWidth={4} strokeLinejoin="round" />
    </svg>
  );

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { wf } = wordsOf(scene);
  const L = (i: number) => scene.lines[i].from;
  const tSig = wf(0, 'the signal');
  const tFlip = wf(0, 'odd and even');
  const tTwo = wf(1, 'two neighbors');
  const tOddSum = wf(1, 'odd sum');
  const tOneOdd = wf(1, 'one is odd');
  const tOtherEven = wf(1, 'other is even');
  const tWalk0 = wf(2, 'walk');
  const tSwitch = wf(2, 'switch');
  const tWalk1 = wf(3, 'started');
  const tPairs = wf(3, 'pairs');
  const tSoEven = wf(4, 'so the number');
  const t11 = wf(4, 'eleven');
  const tImp = wf(4, 'impossible');
  const tMost = wf(5, 'the most');
  const tTen = wf(5, 'ten');
  const tSeat = wf(5, 'one to eleven');
  const t6a = wf(6, 'one plus two');
  const t6b = wf(6, 'two plus three');
  const t6z = wf(6, 'ten plus eleven');
  const t7 = wf(7, 'eleven plus one');
  const t12 = wf(7, 'twelve');
  const tTenOdd = wf(7, 'ten odd sums');
  const tAns = wf(7, 'answer') + 12;
  const seated = (k: number) => ease(f, tSeat + k * 3, 8);
  const flipAt = (k: number) => tFlip + k * 4;
  // gap g is passed at
  const gapT = (g: number) => tWalk0 + ((g + 0.5) / 11) * (tWalk1 - tWalk0);
  const walkP = Math.min(1, Math.max(0, (f - tWalk0) / (tWalk1 - tWalk0)));
  const [cxw, cyw] = circPt(CCX, CCY, CCR, walkP * 11);
  const switches = range(11).filter((g) => SW[g] && f >= gapT(g)).length;
  const eqO = win(f, tTwo, tWalk0 - 6, 8);
  const switchO = win(f, tSwitch, tSoEven - 6, 8);
  const rightO = win(f, tSoEven, tMost - 6, 8);
  const sumLab = (i: number) => (i === 0 ? t6a : i === 1 ? t6b : i === 9 ? t6z : t6b + ((t6z - t6b) * (i - 1)) / 8);
  const shown = range(10).filter((i) => f >= sumLab(i)).length;
  const kitchen = f >= tWalk0 && f < tMost;
  const bolt = (g: number) => (SW[g] ? ease(f, gapT(g), 8) * (1 - ease(f, tMost - 6, 8)) : 0);
  const [px, py] = [circPt(CCX, CCY, CCR, 1)[0], circPt(CCX, CCY, CCR, 1)[1]];
  const [qx, qy] = circPt(CCX, CCY, CCR, 2);
  return (
    <>
      <Tag x={1000} y={116} start={tSig} color={VIO} size={54} outline>signal: odd sums</Tag>
      {/* circle */}
      <Stage>
        <circle cx={CCX} cy={CCY} r={CCR} fill="none" stroke="#e1e4ec" strokeWidth={6} />
        {kitchen && <circle cx={cxw} cy={cyw} r={62} fill="none" stroke={VIO} strokeWidth={9} />}
        {ease(f, tTwo, 10) * (1 - ease(f, tWalk0 - 6, 8)) > 0 && (
          <ellipse cx={(px + qx) / 2} cy={(py + qy) / 2} rx={Math.hypot(px - qx, py - qy) / 2 + 62} ry={62} transform={`rotate(${(Math.atan2(qy - py, qx - px) * 180) / Math.PI} ${(px + qx) / 2} ${(py + qy) / 2})`} fill="none" stroke={VIO} strokeWidth={8} opacity={ease(f, tTwo, 10) * (1 - ease(f, tWalk0 - 6, 8))} />
        )}
      </Stage>
      {range(11).map((k) => {
        const [x, y] = circPt(CCX, CCY, CCR, k);
        const fl = flip(f, flipAt(k), 10);
        const back = seated(k);
        const tokenPart = fl.after ? <TokI p={par(SEAT[k])} size={96} sx={fl.sx} /> : <NumI n={SEAT[k]} size={96} sx={fl.sx} />;
        return (
          <div key={k} style={{ position: 'absolute', left: x - 48, top: y - 48 }}>
            <div style={{ opacity: 1 - back }}>{tokenPart}</div>
            <div style={{ position: 'absolute', left: 0, top: 0, opacity: back }}>
              <NumI n={k + 1} size={96} ring={pc(par(k + 1))} />
            </div>
          </div>
        );
      })}
      {/* bolts on the odd-sum gaps */}
      {range(11).map((g) => {
        const [x, y] = circPt(CCX, CCY, CCR + 70, g, 11, 0.5);
        return <Bolt key={g} x={x} y={y} o={bolt(g)} sc={1 + 0.3 * (1 - ease(f, gapT(g), 8))} />;
      })}
      {/* gap sums */}
      {range(10).map((i) => {
        const [x, y] = circPt(CCX, CCY, CCR + 106, i, 11, 0.5);
        const o = ease(f, sumLab(i), 8);
        return o > 0 ? (
          <div key={i} style={{ position: 'absolute', left: x - 48, top: y - 32, width: 96, textAlign: 'center', opacity: o, transform: `scale(${0.8 + 0.2 * pop(f, sumLab(i))})`, background: '#fff', border: `5px solid ${ODD}`, borderRadius: 18, boxSizing: 'border-box', height: 64, lineHeight: '54px', fontSize: 52, fontWeight: 900, color: ODD }}>{2 * i + 3}</div>
        ) : null;
      })}
      {(() => {
        const [x, y] = circPt(CCX, CCY, CCR + 106, 10, 11, 0.5);
        const o = ease(f, t12, 8);
        return o > 0 ? (
          <div style={{ position: 'absolute', left: x - 48, top: y - 32, width: 96, textAlign: 'center', opacity: o, background: '#fff', border: `5px solid ${EVEN}`, borderRadius: 18, boxSizing: 'border-box', height: 64, lineHeight: '54px', fontSize: 52, fontWeight: 900, color: EVEN }}>12</div>
        ) : null;
      })()}
      {/* right panel: the rules */}
      <div style={{ opacity: eqO }}>
        <RuleEq cx={1440} y={230} a="O" b="E" r="O" start={tOddSum} size={88} />
        <RuleEq cx={1440} y={370} a="O" b="O" r="E" start={tOneOdd} size={88} />
        <RuleEq cx={1440} y={510} a="E" b="E" r="E" start={tOtherEven} size={88} />
        <Say x={1440} y={640} w={800} align="center" start={tOddSum} size={54} color={C.ink}>odd + even → odd sum</Say>
      </div>
      {/* switch */}
      <div style={{ opacity: switchO }}>
        <div style={{ position: 'absolute', left: 1080, top: 250, width: 150, height: 230, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `7px solid ${C.ink}`, boxShadow: '0 6px 18px rgba(30,40,80,0.15)' }}>
          <div style={{ position: 'absolute', left: 33, top: switches % 2 === 0 ? 24 : 104, width: 70, height: 90, borderRadius: 16, background: switches % 2 === 0 ? '#9aa5c0' : ODD, transition: 'none' }} />
        </div>
        <Say x={1270} y={300} w={590} start={tSwitch} size={56} color={C.ink}>each odd sum flips the switch</Say>
        <Say x={1080} y={520} w={800} start={tPairs} size={60} weight={900} color={VIO}>switches: 2, 4, 6 …</Say>
      </div>
      <div style={{ opacity: rightO }}>
        <Say x={1080} y={330} w={800} start={tSoEven} size={58} color={C.ink}>number of odd sums: even</Say>
        <div style={{ position: 'absolute', left: 1080, top: 440, display: 'flex', alignItems: 'center', gap: 28, opacity: ease(f, t11, 8) }}>
          <NumI n="11" size={110} ring={RED} />
          <div style={{ border: `7px solid ${RED}`, color: RED, borderRadius: 18, padding: '0 26px', fontSize: 62, fontWeight: 900, transform: `rotate(-5deg) scale(${pop(f, tImp)})`, opacity: ease(f, tImp, 6) }}>impossible</div>
        </div>
      </div>
      {/* line 5-7 right panel */}
      <div style={{ position: 'absolute', left: 1080, top: 235, opacity: win(f, tTen, undefined, 8), transform: `scale(${0.8 + 0.2 * pop(f, tTen)})`, transformOrigin: '0 0' }}>
        <div style={{ display: 'inline-block', background: '#fff', border: `7px solid ${VIO}`, borderRadius: 26, padding: '0 40px', fontSize: 110, fontWeight: 900, color: VIO, opacity: 1 - ease(f, t6a, 8) }}>10?</div>
      </div>
      <div style={{ position: 'absolute', left: 1080, top: 235, opacity: win(f, t6a, tTenOdd - 4, 8), fontSize: 84, fontWeight: 900 }}>
        odd sums: <span style={{ color: ODD }}>{shown}</span>
      </div>
      <div style={{ position: 'absolute', left: 1080, top: 235, opacity: ease(f, tTenOdd, 8), fontSize: 92, fontWeight: 900, color: OK }}>10 odd sums</div>
      <Eq x={1080} center={false} y={400} start={t7} tex="11+1=12" size={88} color={EVEN} />
      <Chs x={1000} y={745} size={50} gap={16} items={CH3.map((c, i) => ({ label: c, start: 4 + i * 4, right: i === 3 ? tAns : undefined, red: i === 4 ? tImp : undefined, dim: i !== 3 && f > tAns ? tAns : undefined }))} />
      <Chime at={tAns} />
      <Confetti x={1450} y={560} start={tAns} seed={9} />
      <div style={{ display: 'none' }}>{L(0)}</div>
    </>
  );
};

// ----------------------------------------------------------------- ex3-check
export const Ex3Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { wf } = wordsOf(scene);
  const ROWS: [string, string][] = [['A', '5'], ['B', '6'], ['C', '9'], ['D', '10'], ['E', '11']];
  const reason: Record<string, [string, number]> = {
    E: ['forgets: switches come in pairs', wf(0, 'forgets')],
    C: ['odd → impossible (and < 10)', wf(1, 'odd')],
    A: ['one sum per even number', wf(2, 'five counts')],
    B: ['one sum per odd number', wf(2, 'six')],
  };
  const tEach = wf(2, 'each number');
  const tTwoS = wf(2, 'two sums');
  return (
    <>
      {ROWS.map(([L, v], i) => {
        const r = reason[L];
        const red = r ? ease(f, r[1], 8) : 0;
        const green = L === 'D';
        return (
          <div key={L} style={{ position: 'absolute', left: 100, top: 130 + i * 94, ...fadeUp(f, 4 + i * 4, 10), display: 'flex', alignItems: 'center', gap: 36, whiteSpace: 'nowrap' }}>
            <div style={{ width: 240, boxSizing: 'border-box', background: green ? OK : red > 0.5 ? '#fde8e8' : C.card, color: green ? '#fff' : red > 0.5 ? RED : C.ink, border: `5px solid ${red > 0.5 ? RED : 'transparent'}`, borderRadius: 18, padding: '0 22px', fontSize: 58, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
              <span style={{ opacity: 0.6, fontSize: 48, marginRight: 14 }}>{L}</span>{v}
            </div>
            {r && <span style={{ fontSize: 52, fontWeight: 800, color: RED, opacity: red, transform: `translateX(${(1 - red) * 20}px)` }}>{r[0]}</span>}
          </div>
        );
      })}
      {/* five E tokens, each touching two sums */}
      {range(5).map((k) => {
        const cx = 400 + k * 250;
        const o = ease(f, tEach + k * 4, 8);
        return (
          <div key={k} style={{ opacity: o }}>
            <div style={{ position: 'absolute', left: cx - 120, top: 625, width: 16, height: 70, borderRadius: 8, background: ODD }} />
            <div style={{ position: 'absolute', left: cx + 104, top: 625, width: 16, height: 70, borderRadius: 8, background: ODD }} />
            <div style={{ position: 'absolute', left: cx - 50, top: 610 }}><TokI p="E" size={100} /></div>
          </div>
        );
      })}
      <Say x={100} y={734} w={1000} start={tEach} size={54} color={C.ink}>each number touches two sums</Say>
      <Eq x={1100} center={false} y={716} start={tTwoS} tex="5\times2=10" size={72} />
    </>
  );
};

// ================================================================= TRAPS
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { wf } = wordsOf(scene);
  const L = (i: number) => scene.lines[i].from;
  const w1 = win(f, 0, L(2), 10);
  const w2 = win(f, L(2), L(3), 10);
  const w3 = win(f, L(3), L(5), 10);
  const w4 = win(f, L(5), undefined, 10);
  const tMaybe = wf(0, 'maybe');
  const t57 = wf(1, 'fifty seven');
  const tOdd57 = wf(1, 'odd');
  const tEl = wf(1, 'eleven adult');
  const tMuch = wf(1, 'too much');
  const tT2 = wf(2, 'trap two');
  const tNot = wf(2, 'not');
  const t35 = wf(2, 'three plus five');
  const tEven = wf(2, 'which is even');
  const tOnly = wf(3, 'only even prime');
  const t85 = wf(4, 'eighty five');
  const tSumOdd = wf(4, 'sum is odd');
  const t83 = wf(4, 'eighty three');
  const tNotUse = wf(5, 'only tells');
  const tBoth = wf(6, 'both odd');
  const tDiv = wf(6, 'divisibility');
  return (
    <>
      {/* trap 1 */}
      <TrapCard label="Trap 1: maybe, not yes" o={w1} />
      <div style={{ opacity: w1 }}>
        <Say x={180} y={250} w={1500} start={tMaybe} size={64} weight={900} color={C.ink}>parity says <span style={{ color: ODD }}>maybe</span>, not yes</Say>
        <Gate x={180} y={400} w={500} h={200} gap={30} items={[{ label: '$57', bin: 'O', drop: t57 }]} stamps={[{ bin: 'O', text: 'maybe', t: tOdd57, color: ODD }]} o={ease(f, t57 - 8, 8)} />
        <Eq x={1260} center={false} y={380} start={tEl} tex="11\times5=55" size={80} />
        <Say x={1260} y={500} w={560} start={tEl} size={52} color={C.muted}>the most it can be</Say>
        <Eq x={1260} center={false} y={590} start={tMuch} tex="57>55" size={80} color={RED} />
        <Mk x={1640} y={604} ok={false} start={tMuch + 6} size={70} />
      </div>
      {/* trap 2 */}
      <TrapCard label="Trap 2: odd + odd" o={w2} />
      <div style={{ opacity: w2 }}>
        <RuleEq cx={640} y={270} a="O" b="O" r="O" start={tT2} wrong={tNot} size={100} />
        <Eq x={640} y={480} start={t35} tex="3+5=8" size={100} />
        <RuleEq cx={1330} y={480} a="O" b="O" r="E" start={tEven} size={100} />
        <Say x={640} y={640} w={900} align="center" start={tNot} size={60} weight={900} color={RED}>odd + odd is NOT odd</Say>
      </div>
      {/* trap 3 */}
      <TrapCard label="Trap 3: forgetting 2" o={w3} />
      <div style={{ opacity: w3 }}>
        <div style={{ position: 'absolute', left: 180, top: 240, display: 'flex', alignItems: 'center', gap: 24, fontSize: 70, fontWeight: 900, opacity: ease(f, tOnly - 10, 10) }}>
          <span>2</span> is the only <TokI p="E" size={96} /> prime
        </div>
        <Say x={180} y={416} w={500} start={t85} size={56} color={C.ink}>two primes:</Say>
        <Eq x={530} center={false} y={392} start={t85} tex="p+q=85" size={84} />
        <div style={{ position: 'absolute', left: 180, top: 520, display: 'flex', alignItems: 'center', gap: 22, fontSize: 56, fontWeight: 800, opacity: ease(f, tSumOdd, 10) }}>
          the sum is <TokI p="O" size={90} /> so one prime is <TokI p="E" size={90} />
        </div>
        <Eq x={180} center={false} y={660} start={t83} tex="2+83=85" size={88} color={OK} />
        <Mk x={780} y={684} ok start={t83 + 8} size={70} />
      </div>
      {/* trap 4 */}
      <TrapCard label="When NOT to use it" o={w4} />
      <div style={{ opacity: w4 }}>
        <Say x={180} y={250} w={1500} start={tNotUse} size={64} weight={900} color={C.ink}>parity only tells <TokI p="O" size={80} /> from <TokI p="E" size={80} /></Say>
        <Tag x={180} y={470} start={tBoth} color={VIO} size={64} outline>Parity?</Tag>
        {[['51', 520], ['57', 700]].map(([n, x], i) => (
          <div key={n} style={{ position: 'absolute', left: Number(x) + 220, top: 450, opacity: ease(f, tBoth + 8 + i * 8, 8) }}><NumI n={n} size={110} ring={ODD} /></div>
        ))}
        <Stage>
          <path d="M 1010 600 Q 1010 660 960 700" fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" opacity={ease(f, tDiv, 10)} />
          <path d="M 960 700 l 4 -34 M 960 700 l -34 -10" fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" opacity={ease(f, tDiv, 10)} />
        </Stage>
        <Tag x={960} y={720} center start={tDiv} color={VIO} size={56}>Core Formula: Divisibility Rules</Tag>
      </div>
    </>
  );
};

// ================================================================= TIPS
const TokRow: React.FC<{ cx: number; y: number; items: (Par | string)[]; size?: number; o?: number; fade?: number[] }> = ({ cx, y, items, size = 100, o = 1, fade = [] }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)', opacity: o, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' }}>
      {items.map((it, i) =>
        it === 'O' || it === 'E' ? <TokI key={i} p={it} size={size} o={fade[i] ?? 1} /> : <span key={i} style={{ fontSize: size * 0.66, fontWeight: 900 }}>{it}</span>,
      )}
    </div>
  );

export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { wf } = wordsOf(scene);
  const L = (i: number) => scene.lines[i].from;
  const o0 = win(f, 0, L(1) - 4, 8);
  const o1 = win(f, L(1) - 4, L(2) - 4, 8);
  const o2 = win(f, L(2) - 4, undefined, 8);
  const tProd = wf(0, 'a product');
  const tOne = wf(0, 'one even');
  const tSum = wf(1, 'a sum');
  const tPair = wf(1, 'odd parts');
  const tIgn = wf(1, 'even parts');
  const tRes = wf(1, 'matter');
  const tAB = wf(2, 'a plus b');
  const tAlways = wf(2, 'always');
  const tSame = wf(2, 'same parity');
  const xs = [590, 774, 958, 1142, 1326];
  const evFade = 1 - 0.75 * ease(f, tIgn, 10);
  return (
    <>
      <div style={{ opacity: o0 }}>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 160, opacity: ease(f, tProd, 10) }}><TokRow cx={960} y={0} items={['O', '×', 'O', '×', 'O', '=', 'O']} /></div>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 380, opacity: ease(f, tOne, 10) }}><TokRow cx={960} y={0} items={['O', '×', 'E', '=', 'E']} /></div>
        <Say x={960} y={560} w={1500} align="center" start={tOne} size={60} weight={900} color={EVEN}>one even number makes it even</Say>
      </div>
      <div style={{ opacity: o1 }}>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 200, opacity: ease(f, tSum, 10) }}>
          <TokRow cx={960} y={0} items={['O', '+', 'E', '+', 'O', '+', 'O', '+', 'E']} fade={[1, 1, evFade, 1, 1, 1, 1, 1, evFade]} />
        </div>
        <Stage>
          <path d={`M ${xs[2] - 56} 360 V 390 H ${xs[3] + 56} V 360`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, tPair, 14)} />
        </Stage>
        <div style={{ position: 'absolute', left: 1050 - 50, top: 430, opacity: ease(f, tPair + 16, 8), transform: `scale(${pop(f, tPair + 16)})` }}><TokI p="E" size={100} /></div>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 600, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24, fontSize: 64, fontWeight: 900, opacity: ease(f, tRes, 10) }}>
          one <TokI p="O" size={90} /> is left, so the sum is <TokI p="O" size={100} />
        </div>
      </div>
      <div style={{ opacity: o2 }}>
        <Eq x={600} y={190} start={tAB} tex="a+b" size={110} />
        <Eq x={1320} y={190} start={tAB + 10} tex="a-b" size={110} />
        <Eq x={960} y={400} start={tAlways} tex="(a+b)-(a-b)=2b" size={92} />
        <Say x={960} y={580} w={1500} align="center" start={tSame} size={62} weight={900} color={VIO}>an even gap → the same parity</Say>
      </div>
    </>
  );
};

// ================================================================= SUMMARY
const SUM_SIG = ['odd / even in the question', 'could it happen? is it possible?', 'the same move again and again'];
const SUM_STEPS = ['O or E', 'the rules', 'the parity it must have', 'cross out, then check'];
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { wf } = wordsOf(scene);
  const sigT = [wf(0, 'odd or even'), wf(0, 'could it'), wf(0, 'the same')];
  const stepT = [wf(1, 'write'), wf(1, 'use'), wf(1, 'find'), wf(1, 'cross')];
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 122, width: 1720, height: 718, boxSizing: 'border-box', background: C.card, borderRadius: 36, boxShadow: '0 10px 34px rgba(30,40,80,0.1)', padding: '14px 50px' }}>
        <div style={{ fontSize: 68, fontWeight: 900, color: VIO, lineHeight: 1, ...fadeUp(f, 0, 12) }}>Parity</div>
        <div style={{ display: 'flex', gap: 44, marginTop: 8 }}>
          <div style={{ flex: 1.1, ...fadeUp(f, wf(0, 'the signals'), 12) }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: C.primary, letterSpacing: 3, marginBottom: 4 }}>SIGNALS</div>
            {SUM_SIG.map((s, i) => (
              <div key={i} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3, opacity: ease(f, sigT[i], 10) }}>
                <span style={{ color: C.primary }}>● </span>{s}
              </div>
            ))}
          </div>
          <div style={{ flex: 1, ...fadeUp(f, wf(1, 'the steps'), 12) }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: VIO, letterSpacing: 3, marginBottom: 4 }}>STEPS</div>
            {SUM_STEPS.map((s, i) => (
              <div key={i} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3, opacity: ease(f, stepT[i], 10) }}>
                <span style={{ color: VIO }}>{i + 1}. </span>{s}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 150, top: 566, display: 'flex', gap: 70, alignItems: 'center', opacity: ease(f, wf(1, 'rules') + 8, 12) }}>
        {([['O', 'O', 'E'], ['E', 'E', 'E'], ['O', 'E', 'O']] as Par[][]).map(([a, b, r], i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <TokI p={a} size={84} /><span style={{ fontSize: 58, fontWeight: 900 }}>+</span><TokI p={b} size={84} /><span style={{ fontSize: 58, fontWeight: 900 }}>=</span><TokI p={r} size={84} />
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 150, top: 664, display: 'inline-block', background: C.primarySoft, border: `5px solid ${C.primary}`, borderRadius: 24, padding: '2px 34px', fontSize: 54, fontWeight: 900, ...fadeUp(f, wf(2, 'check'), 12) }}>then check that what's left can happen</div>
      <div style={{ position: 'absolute', left: 150, top: 756, fontSize: 56, fontWeight: 900, color: C.ink, ...fadeUp(f, wf(3, 'too many'), 12) }}>Too many cases? Ask: odd or even?</div>
      <SignOff start={wf(3, 'stay sharp')} text="Stay sharp!" />
    </>
  );
};

void [F, FlipTok, Chime, QCard, Tex, TICK];
