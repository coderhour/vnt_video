import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Arc, Badge, Brace, Card, Chime, Chip, Dot, FY, Floor, GREEN, GREY, Items, KH, Kid, L, LX, Lbl, Mk, NAVY, NEVER, ORANGE, PAD, PURPLE, PlanKids, QuestionCard, RED, Seat, Spot, TICK, TX, TexRow, insertPlan, mergePlans, win } from './parts';
import { O2 } from './scenes1';

const top = (k: number) => FY - KH(k);
const FACT_Y = 716;
const Factor: React.FC<{ i: number; t: string; start: number; color?: string; end?: number }> = ({ i, t, start, color = GREEN, end }) => (
  <Lbl x={TX(i)} y={FACT_Y} w={100} align="center" size={60} weight={900} color={color} start={start} end={end}>{t}</Lbl>
);
const Strip: React.FC<{ y: number; color: (k: number, f: number) => string; op: (k: number, f: number) => number; start: number; shake?: { k: number; t: number } }> = ({ y, color, op, start, shake }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 10 }, (_, i) => {
        const k = i + 1;
        const sh = shake && shake.k === k && f > shake.t && f < shake.t + 22 ? 10 * Math.sin((f - shake.t) * 1.6) : 0;
        return (
          <div key={k} style={{ opacity: op(k, f) }}>
            <Dot x={TX(i) + sh} y={y} d={84} size={48} start={start + i} color={color(k, f)}>{k}</Dot>
          </div>
        );
      })}
    </>
  );
};

// ============================================================ sol2-back
export const Back: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = L(scene, 2, 0.3), tR = L(scene, 2, 0.5), tGr = L(scene, 2, 0.7);
  const t3 = L(scene, 3, 0.25), l4 = L(scene, 4, 0), t5 = L(scene, 5, 0.3);
  const color = (k: number, ff: number) => {
    if (ff >= t5) return k === 1 || k === 2 || k === 4 ? GREEN : GREY;
    if (ff >= l4 + 12) return NAVY;
    if (ff >= t3) return k === 3 ? GREY : ff >= tGr && k >= 5 ? GREY : NAVY;
    if (ff >= tGr && k >= 5) return GREY;
    if (ff >= tR && k === 4) return RED;
    if (ff >= t2 && k <= 3) return GREEN;
    return NAVY;
  };
  const op = (k: number, ff: number) => (k === 3 && ff >= t3 ? 0.35 : 1);
  const g9 = ease(f, L(scene, 0, 0.3), 12) * (1 - ease(f, t3, 10));
  const g8 = ease(f, L(scene, 4, 0.1), 12);
  return (
    <>
      <Floor />
      {Array.from({ length: 10 }, (_, i) => (
        <Seat key={i} x={TX(i)} glow={i === 9 ? g9 : i === 8 ? g8 : 0} o={i === 9 ? 1 - 0.7 * ease(f, t3, 10) : 1} />
      ))}
      <Strip y={200} start={0} color={color} op={op} shake={{ k: 4, t: tR }} />
      <Lbl x={TX(9)} y={FY - 125} w={200} align="center" size={48} color={PURPLE} start={L(scene, 0, 0.35)} end={t3}>back</Lbl>
      <Brace x0={TX(0) - 55} x1={TX(8) + 55} y={FY + 30} start={L(scene, 1, 0.25)} end={l4} color={PURPLE} label="9 kids in front" gap={420} />
      <Brace x0={TX(0) - 55} x1={TX(8) + 55} y={FY + 30} start={l4 + 4} end={L(scene, 5, 0.7)} color={PURPLE} label="9 kids left" gap={420} />
      {[1, 2, 3].map((k, j) => (
        <Arc key={k} x1={TX(3)} y1={152} x2={TX(k - 1)} y2={152} start={L(scene, 2, 0.55 + 0.07 * j)} end={t3} color={RED} bulge={40 + 18 * j} w={5} />
      ))}
      <Kid k={3} x={TX(9)} lift={200 * (1 - ease(f, t3, 18))} op={ease(f, t3, 8)} />
      <Factor i={9} t="3" start={L(scene, 2, 0.88)} />
      <Factor i={8} t="3" start={L(scene, 5, 0.8)} />
    </>
  );
};

// ============================================================ sol2-finish
const PICKS = [
  { k: 1, slot: 8, g: [1, 2, 4] }, { k: 5, slot: 7, g: [2, 4, 5] }, { k: 6, slot: 6, g: [2, 4, 6] }, { k: 4, slot: 5, g: [2, 4, 7] },
  { k: 2, slot: 4, g: [2, 7, 8] }, { k: 9, slot: 3, g: [7, 8, 9] }, { k: 8, slot: 2, g: [7, 8, 10] }, { k: 10, slot: 1, g: [7, 10] }, { k: 7, slot: 0, g: [7] },
];
export const Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tp = [8, 35, 62, 89, 116, 143, L(scene, 1, 0.1), L(scene, 2, 0.1), L(scene, 2, 0.55)];
  const placeAt = (j: number) => tp[j] + 12;
  const l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const placed = (k: number, ff: number) => k === 3 || PICKS.some((p, j) => p.k === k && ff >= placeAt(j));
  const greens = (ff: number) => {
    let cur = 0;
    tp.forEach((t, j) => { if (ff >= t) cur = j; });
    return PICKS[cur].g;
  };
  const color = (k: number, ff: number) => (placed(k, ff) ? GREY : greens(ff).includes(k) ? GREEN : NAVY);
  const op = (k: number, ff: number) => (placed(k, ff) ? 0.35 : 1) * (1 - ease(ff, l3, 8));
  const bx0 = TX(2) - 55, bx1 = TX(9) + 55;
  const facts: [number, string, number][] = [
    [7, '3', tp[1] + 16], [6, '3', tp[2] + 16], [5, '3', tp[3] + 16], [4, '3', tp[4] + 16], [3, '3', tp[5] + 16], [2, '3', L(scene, 1, 0.4)],
  ];
  return (
    <>
      <Floor />
      {Array.from({ length: 10 }, (_, i) => {
        const pj = PICKS.findIndex((p) => p.slot === i);
        const tPlace = i === 9 ? -1 : placeAt(pj);
        const cur = i === 9 ? 0 : ease(f, tp[pj] + 2, 8) * (1 - ease(f, tPlace, 10));
        return <Seat key={i} x={TX(i)} glow={cur} o={i === 9 ? 0.3 : 1 - 0.7 * ease(f, tPlace, 10)} />;
      })}
      <Strip y={200} start={-20} color={color} op={op} />
      <Kid k={3} x={TX(9)} />
      {PICKS.map((p, j) => (
        <Kid key={p.k} k={p.k} x={TX(p.slot)} lift={200 * (1 - ease(f, placeAt(j), 18))} op={ease(f, placeAt(j), 8)} />
      ))}
      <Factor i={9} t="3" start={-10} />
      <Factor i={8} t="3" start={-10} />
      {facts.map(([i, t, s]) => <Factor key={i} i={i} t={t} start={s} />)}
      <Factor i={1} t="2" start={L(scene, 2, 0.35)} color={PURPLE} />
      <Factor i={0} t="1" start={L(scene, 2, 0.7)} color={PURPLE} />
      <Brace x0={bx0} x1={bx1} y={FY + 108} start={L(scene, 1, 0.5)} color={GREEN} label="8 times" gap={260} />
      <Lbl x={960} y={82} w={900} align="center" size={48} color={PURPLE} start={L(scene, 1, 0.3)} end={L(scene, 2, 0)}>10 left, 9 left, …, 3 left</Lbl>
      <TexRow x={960} y={95} w={1300} tex="3^8 \cdot 2 \cdot 1 = 13122" size={76} start={L(scene, 3, 0.35)} end={l4} />
      <Mk x={1660} y={110} ok start={L(scene, 3, 0.8)} end={l4} size={64} />
      <Chime at={L(scene, 3, 1)} />
      <Card x={140} y={138} w={790} size={44} start={L(scene, 4, 0.2)} color={GREEN}>Solution 1: add kids, tallest first</Card>
      <Card x={970} y={138} w={790} size={44} start={L(scene, 4, 0.5)} color={PURPLE}>Solution 2: fill spots, back first</Card>
    </>
  );
};

// ============================================================ traps
type Term = { t: string; color?: string; strike?: number; fix?: { t: string; at: number } };
const X0 = 520, SP = 120;
const TrapRow: React.FC<{ letter: string; terms: Term[]; tail: string; start: number; end?: number }> = ({ letter, terms, tail, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: 250, top: 130, width: 1600, height: 190, borderRadius: 28, border: `5px solid ${RED}`, background: '#fdeaea', opacity: o }} />
      <Dot x={330} y={225} d={96} color={RED} size={60} start={start} end={end}>{letter}</Dot>
      {terms.map((tm, j) => {
        const x = X0 + SP * j;
        const fixed = tm.fix && f >= tm.fix.at;
        const sk = tm.strike === undefined ? 0 : ease(f, tm.strike, 10);
        return (
          <div key={j}>
            {j > 0 && <Lbl x={x - SP / 2} y={200} w={60} align="center" size={72} color={C.muted} start={start} end={end}>·</Lbl>}
            <Lbl x={x} y={200} w={100} align="center" size={72} weight={900} color={tm.color ?? C.ink} start={start} end={end}>{tm.t}</Lbl>
            {sk > 0 && <div style={{ position: 'absolute', left: x - 36, top: 240, width: 72 * sk, height: 7, background: RED, borderRadius: 4, transform: 'rotate(-24deg)', opacity: o }} />}
            {fixed && <Lbl x={x} y={138} w={100} align="center" size={56} weight={900} color={GREEN} start={tm.fix!.at} end={end}>{tm.fix!.t}</Lbl>}
          </div>
        );
      })}
      <TexRow x={X0 + SP * terms.length - 40} y={195} tex={tail} size={64} start={start} end={end} />
    </>
  );
};

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l5 = L(scene, 5, 0);
  const T = (n: string) => ({ t: n });
  const dTerms: Term[] = [{ t: '3', strike: L(scene, 1, 0.3), fix: { t: '1', at: L(scene, 1, 0.4) } }, { t: '3', strike: L(scene, 1, 0.55), fix: { t: '2', at: L(scene, 1, 0.65) } }, T('3'), T('⋯'), T('3')];
  const cTerms: Term[] = [T('2'), T('3'), T('3'), T('⋯'), T('3')];
  const bTerms: Term[] = [T('1'), { t: '3', color: f >= L(scene, 3, 0.5) ? RED : undefined, strike: L(scene, 4, 0.75), fix: { t: '2', at: L(scene, 4, 0.8) } }, T('3'), T('⋯'), T('3')];
  const eTerms: Term[] = [T('10'), T('9'), T('8'), T('⋯'), T('1')];
  const sB = 0.8, sE = 0.7;
  const sx = (i: number) => 380 + 120 * i;
  return (
    <>
      <Floor />
      <TrapRow letter="D" terms={dTerms} tail="= 3^{10} = 59049" start={0} end={l2} />
      <TrapRow letter="C" terms={cTerms} tail="= 2 \cdot 3^9 = 39366" start={l2} end={l3} />
      <TrapRow letter="B" terms={bTerms} tail="= 3^9 = 19683" start={l3} end={l5} />
      <TrapRow letter="E" terms={eTerms} tail="= 3628800" start={l5} />
      <Lbl x={X0} y={335} w={300} align="center" size={44} color={RED} start={L(scene, 2, 0.45)} end={l3}>should be 1</Lbl>
      <Lbl x={X0 + SP} y={385} w={300} align="center" size={44} color={RED} start={L(scene, 2, 0.7)} end={l3}>should be 2</Lbl>
      {/* B: kid 2 meets a line of one */}
      <Kid k={1} x={LX(1, 0)} s={sB} op={win(f, L(scene, 4, 0.0), l5)} />
      <Kid k={2} x={PAD} s={sB} color={PURPLE} op={win(f, L(scene, 4, 0.0), l5)} />
      <Spot x={LX(2, 0)} start={L(scene, 4, 0.1)} end={l5} tG={L(scene, 4, 0.25)} label="0" />
      <Spot x={LX(2, 1)} start={L(scene, 4, 0.1)} end={l5} tG={L(scene, 4, 0.4)} label="1" />
      <Spot x={LX(2, 2)} start={L(scene, 4, 0.5)} end={l5} tR={L(scene, 4, 0.55)} label="behind 2?" />
      <Lbl x={1330} y={520} w={560} size={48} color={RED} start={L(scene, 4, 0.6)} end={l5}>only 1 kid here</Lbl>
      {/* E: the blocked line, no rule used */}
      {Array.from({ length: 10 }, (_, i) => (
        <Kid key={i} k={i + 1} x={sx(i)} s={sE} color={i === 3 ? RED : undefined} op={ease(f, l5 + 20 + i * 2, 8)} />
      ))}
      <Mk x={sx(3) - 40} y={FY - KH(4) * sE - 96} ok={false} start={L(scene, 5, 0.6)} size={80} />
      <Lbl x={1520} y={430} w={380} align="center" size={50} color={RED} start={L(scene, 5, 0.7)}>no rule used</Lbl>
    </>
  );
};

// ============================================================ variant
const VX = (i: number) => 960 + 150 * (i - 2.5);
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QuestionCard x={110} y={130} w={1700} size={46} text="variant" hl={[L(scene, 0, 0.3), L(scene, 1, 0.4)]} />
      <Floor />
      {[3, 5, 2, 6, 1, 4].map((k, i) => <Kid key={k} k={k} x={VX(i)} s={0.7} num={0} op={ease(f, 20 + i * 4, 10)} />)}
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={110} y={130} w={1200} size={42} text="variant" />
    <Countdown scene={scene} seconds={5} x={1640} y={440} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 2, 0), l3 = L(scene, 3, 0);
  const plan = mergePlans(
    insertPlan([], 1, [{ s: 0, open: L(scene, 0, 0.05), stay: true }]),
    insertPlan([1], 2, [{ s: 0, open: L(scene, 0, 0.27), stay: true }]),
    insertPlan([2, 1], 3, [{ s: 2, open: L(scene, 0, 0.5), stay: true }]),
    insertPlan([2, 1, 3], 4, [{ s: 1, open: L(scene, 2, 0.08), stay: true }]),
  );
  const rowEnd = l3;
  const appear: Record<number, number> = { 1: 0, 2: L(scene, 0, 0.2), 3: L(scene, 0, 0.42), 4: L(scene, 1, 0), 5: L(scene, 2, 0.3) };
  const nk = [5, 4, 3, 2, 1].find((k) => f >= appear[k]); // the new kid is purple until the next one arrives
  return (
    <>
      <Floor />
      <Seat x={PAD} />
      <PlanKids kids={[1, 2, 3, 4]} plan={plan} appear={appear} color={(k) => (k === nk ? PURPLE : undefined)} />
      <Kid k={5} x={PAD} color={PURPLE} op={ease(f, appear[5], 10)} />
      {[0, 1, 2, 3].map((s) => (
        <Spot key={`a${s}`} x={LX(4, s)} start={L(scene, 1, 0.15)} end={L(scene, 2, 0.08)} tG={L(scene, 1, 0.3 + 0.1 * s)} label={s === 0 ? '0 in front' : String(s)} />
      ))}
      {[0, 1, 2, 3, 4].map((s) => (
        <Spot key={`b${s}`} x={LX(5, s)} start={L(scene, 2, 0.35)} tG={s < 4 ? L(scene, 2, 0.5 + 0.06 * s) : NEVER} tR={s === 4 ? L(scene, 2, 0.8) : NEVER} label={s === 0 ? '0 in front' : String(s)} />
      ))}
      <Items x={1360} y={150} end={rowEnd} items={[
        { t: '1', start: L(scene, 0, 0.2) }, { t: '2', start: L(scene, 0, 0.4) }, { t: '3', start: L(scene, 0, 0.62) },
        { t: '4', start: L(scene, 1, 0.5) }, { t: '4', start: L(scene, 2, 0.7) }, { t: '4', start: L(scene, 2, 0.8) },
      ]} />
      <TexRow x={1340} y={140} tex="1 \cdot 2 \cdot 3 = 6" size={64} start={L(scene, 3, 0.1)} />
      <TexRow x={1340} y={250} tex="4 \cdot 4 \cdot 4 = 64" size={64} start={L(scene, 3, 0.5)} />
      <TexRow x={1340} y={400} tex="6 \cdot 64" size={72} start={L(scene, 4, 0.05)} />
      <TexRow x={1590} y={400} tex="= 384" size={72} start={L(scene, 4, 0.5)} />
      <Badge x={1560} y={560} text="384" start={L(scene, 4, 0.55)} chime={L(scene, 4, 1)} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const plan = mergePlans(
    insertPlan([], 1, [{ s: 0, open: L(scene, 0, 0.2), stay: true }]),
    insertPlan([1], 2, [{ s: 0, open: L(scene, 0, 0.45), stay: true }]),
    insertPlan([2, 1], 3, [{ s: 2, open: L(scene, 0, 0.7), stay: true }]),
  );
  const hl = ease(f, L(scene, 2, 0.5), 18);
  return (
    <>
      <Floor />
      <Chip x={440} y={90} start={L(scene, 0, 0.05)} color={PURPLE} solid size={54}>Taller in front? Add the tallest first.</Chip>
      <Seat x={PAD} o={ease(f, L(scene, 1, 0), 10)} />
      <PlanKids kids={[1, 2, 3]} plan={plan} appear={{ 1: L(scene, 0, 0.1), 2: L(scene, 0, 0.35), 3: L(scene, 0, 0.6) }} />
      <Kid k={4} x={PAD} color={PURPLE} op={ease(f, L(scene, 1, 0), 10)} />
      {[0, 1, 2, 3].map((s) => (
        <Spot key={s} x={LX(4, s)} start={L(scene, 1, 0.1)} tG={s < 3 ? L(scene, 1, 0.25 + 0.1 * s) : NEVER} tR={s === 3 ? L(scene, 1, 0.6) : NEVER} label={s === 0 ? '0 in front' : String(s)} />
      ))}
      <Lbl x={1340} y={250} w={500} size={72} color={PURPLE} start={L(scene, 1, 0.7)}>× 3 ways</Lbl>
      <div style={{ position: 'absolute', left: 1330, top: 440, width: 150 * hl, height: 90, borderRadius: 16, background: C.primarySoft }} />
      <Items x={1360} y={450} items={[
        { t: '1', start: L(scene, 2, 0.1) }, { t: '2', start: L(scene, 2, 0.25) }, { t: '3', start: L(scene, 2, 0.4) }, { t: '3', start: L(scene, 2, 0.55) }, { t: '⋯', start: L(scene, 2, 0.7) },
      ]} />
      <SignOff start={L(scene, 3, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};
