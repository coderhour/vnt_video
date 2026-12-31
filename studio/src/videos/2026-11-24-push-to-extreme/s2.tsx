import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import { ChipAt, Chs } from './choices';
import { AMB, GRN, GRN_D, OK, PIZ, PUR, PizzaGrid, RED, Rule, SlotChip, Stamp, TAC, WALL, WallLine } from './kit';
import { Chime, Eq, EqSplit, F, Say, TICK, Tag, Thunk, lineEnd, wf, win } from './parts';

const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// ================================================================= EXAMPLE 1: pizza and tacos
const GX = 140;
const GY = 300;
const CELL = 44;

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tPiz = wf(scene, 0, 'seventy');
  const tTac = wf(scene, 0, 'eighty');
  const tPush = wf(scene, 2, 'push');
  const tThirty = wf(scene, 3, 'thirty');
  const tFifty = wf(scene, 4, 'fifty');
  const tOver = L(7, 0.0);
  const pn = Math.round(70 * ease(f, tPiz, 20));
  const tn = Math.round(80 * ease(f, tTac, 20));
  const push = ease(f, tPush, 24);
  const over = ease(f, tOver, 26);
  const ps = Math.round(8 * (1 - push));
  const te = Math.round(lerp(lerp(91, 99, push), 79, over));
  // the 50 is the answer: overlap cells stay pizza-coloured from the push until "fifty" is said
  const both = f < tFifty ? 100 * (1 - ease(f, tPush, 10)) : f < tFifty + 24 ? 50 * ease(f, tFifty, 24) : 100;
  const gone = 1 - ease(f, tOver, 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 124, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '16px 40px', fontSize: 48, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>
        <span style={{ opacity: ease(f, L(0, 0.2), 12) }}>In a class, 70% like pizza and 80% like tacos. </span>
        <span style={{ opacity: ease(f, L(1, 0.05), 12) }}>
          What is the <Mark on={wf(scene, 2, 'smallest possible')}>smallest possible</Mark> percent who like both?
        </span>
      </div>
      <Stage>
        <PizzaGrid x={GX} y={GY} cell={CELL} ps={ps} te={te} pn={pn} tn={tn} both={both} o={ease(f, 0, 10)} />
        {f >= tThirty && f < tOver && <rect x={GX - 6} y={GY + 7 * CELL} width={10 * CELL + 12} height={3 * CELL + 6} rx={14} fill="none" stroke={PUR} strokeWidth={6} opacity={ease(f, tThirty, 8) * gone} />}
      </Stage>
      <Tag x={GX} y={GY + 450} start={tPiz} color={PIZ} size={48}>pizza 70</Tag>
      <Tag x={GX + 268} y={GY + 450} start={tTac} color={TAC} size={48}>tacos 80</Tag>
      <Say x={620} y={640} w={1000} start={tThirty} out={wf(scene, 5, 'least')} size={50} color={C.ink} weight={800}>← 30 don’t like pizza: all tacos</Say>
      <div style={{ opacity: gone }}>
        <Tag x={700} y={460} start={tPush + 24} out={tFifty} color={PUR} size={52} outline>how many like both?</Tag>
        <EqSplit x={700} y={300} left="80 - 30" right="= 50" start={wf(scene, 4, 'thirty')} start2={tFifty} size={72} />
        <Say x={700} y={420} w={1100} start={wf(scene, 5, 'least')} size={100} color={GRN_D} weight={900}>at least 50%</Say>
        <div style={{ position: 'absolute', left: 700, top: 560, display: 'flex', gap: 18, whiteSpace: 'nowrap' }}>
          {[['50 both', PUR, 'fifty like both'], ['20 pizza only', PIZ, 'twenty like only'], ['30 tacos only', TAC, 'thirty like only tacos']].map(([t, c, k], i) => {
            const p = ease(f, wf(scene, 6, k as string), 10);
            return (
              <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 14}px)`, border: `5px solid ${c}`, color: c as string, background: '#fff', borderRadius: 999, padding: '0 22px', fontSize: 48, fontWeight: 900 }}>{t}</div>
            );
          })}
        </div>
        <Eq x={700} y={660} tex="= 100\%" start={wf(scene, 6, 'one hundred')} size={72} />
        <Stamp x={1050} y={665} ok start={wf(scene, 6, 'works')} size={84} text="it works" />
      </div>
      <Say x={700} y={380} w={1120} start={tOver + 20} size={76} color="#6b7285" weight={900}>70% = the LARGEST overlap</Say>
      <Chime at={wf(scene, 6, 'works')} />
      <Thunk at={tPush + 24} />
    </>
  );
};

// ================================================================= EXAMPLE 2: different odd numbers
export const Q2 = 'Zoe writes 90 as a sum of different odd numbers. What is the largest number of odd numbers she can use?';
export const CH2 = ['7', '8', '9', '10', '45'];

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 180, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '20px 44px', fontSize: 52, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', ...fadeUp(f, L(0, 0.15), 12) }}>
        Zoe writes 90 as a sum of <span style={{ color: PUR }}>different odd numbers</span>. What is the largest number of odd numbers she can use?
      </div>
      <Chs x={160} y={470} size={72} gap={22} items={CH2.map((c, i) => ({ label: c, start: L(0, 0.55) + i * 6 }))} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 100, top: 150, width: 1200, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '24px 40px', fontSize: 48, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>{Q2}</div>
    <Chs x={100} y={430} size={56} gap={16} items={CH2.map((c) => ({ label: c, start: 0 }))} />
    <Countdown scene={scene} seconds={5} x={1560} y={390} tick={TICK} />
  </>
);

// ----------------------------------------------------------------- ex2-solve
const CX0 = 100;
const CSTEP = 170;
const CY = 230;
const ck = (k: number) => CX0 + k * CSTEP;
const TOT = [1, 4, 9, 16];

const Dots: React.FC<{ n: number; cx: number; y: number; o: number }> = ({ n, cx, y, o }) => {
  const s = 36;
  const x0 = cx - (n * s) / 2;
  return (
    <g opacity={o}>
      {Array.from({ length: n * n }, (_, k) => {
        const r = Math.floor(k / n);
        const c = k % n;
        const newest = Math.max(r, c) === n - 1;
        return <circle key={k} cx={x0 + c * s + s / 2} cy={y + r * s + s / 2} r={13} fill={newest ? PUR : GRN} />;
      })}
    </g>
  );
};

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const t3 = L(3, 0);
  const t5 = L(5, 0);
  const t6 = L(6, 0);
  // chip k holds odd number 2k+1; when each one slides in
  const w1 = [wf(scene, 1, 'one'), wf(scene, 1, 'three'), wf(scene, 1, 'five'), wf(scene, 1, 'so', 0, 0, 1), wf(scene, 1, 'on')];
  const tChip = (k: number) => (k < 5 ? w1[k] : t3 + (k - 5) * 3);
  const chipOut = (k: number) => (k === 9 ? t5 - 4 : k >= 7 ? t6 : undefined);
  const sqT = [wf(scene, 2, 'one'), wf(scene, 2, 'four'), wf(scene, 2, 'nine'), wf(scene, 2, 'sixteen')];
  const sqOut = 1 - ease(f, t3, 10);
  const t81 = wf(scene, 3, 'eighty one');
  const t100 = wf(scene, 3, 'one hundred');
  const stage3 = (1 - ease(f, t5, 10)) * ease(f, t3, 8);
  const TX = 200;
  const U = 15; // px per unit on the track
  const tailO = (1 - ease(f, t6, 10));
  const v41 = wf(scene, 6, 'forty one');
  return (
    <>
      <Say x={960} y={130} w={1500} align="center" start={0} out={t3} size={56} color={PUR} weight={900}>to fit the most, make each one small</Say>
      {[0, 1, 2, 3, 4].map((k) => f < tChip(k) && <SlotChip key={`e${k}`} x={ck(k)} y={CY} size={100} />)}
      {Array.from({ length: 10 }, (_, k) => {
        const o = 1 - (chipOut(k) === undefined ? 0 : ease(f, chipOut(k) as number, 8));
        const slide = 1 - ease(f, tChip(k), 14);
        return <SlotChip key={k} x={ck(k) - slide * 120} y={CY} size={100} font={56} v={2 * k + 1} color={f >= tChip(k) ? GRN : undefined} start={tChip(k)} o={f >= tChip(k) ? o * (1 - slide * 0.4) : 0} />;
      })}
      {/* running totals and square dots */}
      {TOT.map((t, k) => (
        <div key={k} style={{ position: 'absolute', left: ck(k) - 35, top: 350, width: 170, textAlign: 'center', fontSize: 60, fontWeight: 900, color: PUR, opacity: ease(f, sqT[k], 8) * sqOut, transform: `translateX(-0px)` }}>{t}</div>
      ))}
      <Stage>
        {TOT.map((_, k) => <Dots key={k} n={k + 1} cx={ck(k) + 50} y={450} o={ease(f, sqT[k] + 6, 10) * sqOut} />)}
      </Stage>
      <Say x={960} y={660} w={1500} align="center" start={wf(scene, 2, 'square')} out={t3} size={64} color={PUR} weight={900}>the square numbers!</Say>
      {/* nine vs ten odd numbers against a wall at 90 */}
      <Eq x={100} y={350} tex="1+3+\cdots+17=81" start={t81} out={t5} size={60} color={GRN_D} />
      <Eq x={880} y={350} tex="1+3+\cdots+19=100" start={t100} out={t5} size={60} color={RED} />
      <Stage>
        <g opacity={stage3}>
          <WallLine x1={200 + 90 * 15} y1={470} x2={200 + 90 * 15} y2={690} />
          <rect x={TX} y={520} width={81 * U * ease(f, t81, 16)} height={56} rx={14} fill={GRN} />
          <rect x={TX} y={600} width={100 * U * ease(f, t100, 16)} height={56} rx={14} fill={RED} opacity={0.9} />
        </g>
      </Stage>
      <Say x={200 + 90 * 15} y={696} w={200} align="center" start={t3 + 8} out={t5} size={56} color={WALL} weight={900}>90</Say>
      <Stamp x={1730} y={512} ok start={t81 + 16} size={72} out={t5} />
      <Stamp x={1730} y={592} ok={false} start={t100 + 16} size={72} out={t5} />
      <Tag x={200} y={730} start={wf(scene, 4, 'at most')} out={t5} color={GRN_D} size={52}>at most 9</Tag>
      <Tag x={640} y={730} start={wf(scene, 4, 'can nine')} out={t5} color={PUR} size={52} outline>can 9 really happen?</Tag>
      {/* nine odd numbers always add to an odd number */}
      <Rule x={960} y={400} center start={wf(scene, 5, 'nine odd')} out={t6} size={56}>9 odd numbers → odd total</Rule>
      <Say x={960} y={520} w={1400} align="center" start={wf(scene, 5, 'ninety')} out={t6} size={64} color={C.ink} weight={900}>but 90 is even</Say>
      <Stamp x={560} y={640} ok={false} start={wf(scene, 5, 'impossible')} out={t6} text="9 is impossible" size={92} />
      {/* eight works */}
      <div style={{ opacity: 1 - tailO }}>
        <Eq x={100} y={350} tex="1+3+5+\cdots+13=49" start={wf(scene, 6, 'forty nine')} size={60} />
        <Eq x={1000} y={350} tex="49+41=90" start={wf(scene, 6, 'ninety')} size={60} color={GRN_D} />
      </div>
      <SlotChip x={ck(7)} y={CY} size={100} font={56} v={41} color={PUR} start={v41} o={f >= v41 ? 1 : 0} />
      <Tag x={100} y={470} start={v41} color={GRN_D} size={52}>8 numbers</Tag>
      <Stamp x={1440} y={355} ok start={wf(scene, 6, 'ninety')} size={72} />
      <Chs x={160} y={620} size={72} gap={22} items={CH2.map((c, i) => ({ label: c, start: L(7, 0), right: i === 1 ? wf(scene, 7, 'eight') : undefined }))} />
      <Chime at={lineEnd(scene, 7)} v={0.4} />
    </>
  );
};

// ----------------------------------------------------------------- ex2-check
export const Ex2Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const reasons: [number, string, number, React.ReactNode][] = [
    // [choice index, key, line, reason], in the order spoken
    [2, 'nine', 0, 'the push without the check'],
    [3, 'ten', 0, <span key="d">needs at least 100</span>],
    [0, 'seven', 1, 'seven odd numbers add to an odd total'],
    [4, 'forty', 2, '90 ÷ 2'],
  ];
  const rows = [0, 1, 2, 3, 4];
  return (
    <>
      {rows.map((i) => {
        const r = reasons.find((x) => x[0] === i);
        const tr = r ? (r[1] === 'nine' ? wf(scene, 0, 'nine', 0, -6) : wf(scene, r[2], r[1], 0, -6)) : undefined;
        const out = r ? tr : undefined;
        return (
          <div key={i}>
            <ChipAt cx={260} y={150 + i * 132} i={i} size={72} c={{ label: CH2[i], start: 0, right: i === 1 ? 0 : undefined, red: out }} />
            {r && <Say x={470} y={168 + i * 132} w={1380} start={(out ?? 0) + 4} size={56} color={RED} weight={800}>{r[3]}</Say>}
            {i === 1 && <Say x={470} y={168 + i * 132} w={1380} start={0} size={56} color={GRN_D} weight={800}>the answer</Say>}
          </div>
        );
      })}
    </>
  );
};

void [pop, win, OK, AMB, ease, TAC];
