import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { Check } from '../../lib/ui';
import { Box, Card, Chip, L, Lbl, LGrid, Mk, NEVER, OK, PURPLE, RED, Reveal, TEAL, TICK, TexRow, VariantCard, win, markCol, ChoicePills } from './parts';
import { BoxPair } from './scenes1';

// ============================================================ sol2-count
const ROWS = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ n, room: 100 - 12 * n, orders: Math.max(0, Math.floor((100 - 12 * n) / 7)) }));
const TX = { c1: 100, c2: 330, c3: 750, c4: 1000 };
export const Sol2Count: SceneComponent = ({ scene }) => {
  const rowT = [L(scene, 1, 0.5), L(scene, 3, 0.1), L(scene, 4, 0.46), L(scene, 4, 0.6), L(scene, 4, 0.7), L(scene, 4, 0.8), L(scene, 4, 0.93), L(scene, 5, 0.4)];
  const cellT = [L(scene, 2, 0.7), L(scene, 3, 0.7)];
  return (
    <>
      <Lbl x={TX.c1} y={125} start={4} size={36} color={C.muted} w={220}>boxes of 12</Lbl>
      <Lbl x={TX.c2} y={125} start={4} size={36} color={C.muted} w={400}>room left</Lbl>
      <Lbl x={TX.c3} y={125} start={4} size={36} color={C.muted} w={230}>boxes of 7</Lbl>
      <Lbl x={TX.c4} y={125} start={4} size={36} color={C.muted} w={160}>orders</Lbl>
      {ROWS.map((r, i) => {
        const col = r.n === 8 ? C.muted : C.ink;
        const y = 185 + i * 72;
        return (
          <div key={r.n}>
            <Lbl x={TX.c1} y={y} start={rowT[i]} size={48} color={col} w={150}>{r.n}</Lbl>
            <Lbl x={TX.c2} y={y} start={rowT[i]} size={48} color={col} w={420}>{`100 − ${12 * r.n} = ${r.room}`}</Lbl>
            <Lbl x={TX.c3} y={y} start={i < 2 ? cellT[i] : rowT[i]} size={48} color={col} w={230}>{r.n === 8 ? 'none' : `1 to ${r.orders}`}</Lbl>
            <Lbl x={TX.c4} y={y} start={i < 2 ? cellT[i] : rowT[i]} size={48} color={r.n === 8 ? C.muted : TEAL} w={120}>{r.orders}</Lbl>
          </div>
        );
      })}
      <Lbl x={1180} y={185} start={L(scene, 0, 0.45)} size={48} w={650}>100 − (orders that work)</Lbl>
      <TexRow x={1200} y={290} tex="12 \times 7 = 84 \le 88" start={L(scene, 2, 0.3)} end={L(scene, 3, 0.05)} size={56} />
      <TexRow x={1200} y={290} tex="10 \times 7 = 70 \le 76" start={L(scene, 3, 0.4)} end={L(scene, 4, 0)} size={56} />
      <TexRow x={1130} y={500} tex="12+10+9+7+5+4+2" start={L(scene, 6, 0.15)} size={48} />
      <TexRow x={1200} y={590} tex="= 49" start={L(scene, 6, 0.55)} size={90} color={OK} />
      <Chip x={1200} y={730} start={L(scene, 6, 0.7)} color={OK} size={48} solid>49 orders work</Chip>
    </>
  );
};

// ============================================================ sol2-twice
export const Sol2Twice: SceneComponent = ({ scene }) => {
  const e2 = L(scene, 2, 0);
  const small = Array.from({ length: 12 }, (_, i) => i);
  const big = Array.from({ length: 7 }, (_, i) => i);
  return (
    <>
      <Chip x={100} y={130} start={4} color={OK} size={52} solid>49 orders work</Chip>
      {small.map((i) => <Box key={i} x={100 + i * 56} y={250} n={7} k={8} h={80} color={TEAL} plain start={L(scene, 0, 0.3 + i * 0.02)} end={e2} />)}
      {big.map((i) => <Box key={i} x={100 + i * 96} y={390} n={12} k={8} h={80} color={PURPLE} plain start={L(scene, 0, 0.5 + i * 0.03)} end={e2} />)}
      <Lbl x={820} y={270} start={L(scene, 0, 0.7)} end={e2} size={48} color={C.violet}>same size?</Lbl>
      <TexRow x={100} y={510} tex="12 \times 7 = 84 = 7 \times 12" start={L(scene, 1, 0.3)} end={e2} size={60} />
      <Chip x={100} y={620} start={L(scene, 1, 0.7)} end={e2} color={C.violet} size={44}>84 = first multiple of both 7 and 12</Chip>
      <TexRow x={100} y={260} tex="84 + 7 + 12 = 103 > 100" start={L(scene, 2, 0.5)} size={64} color={RED} />
      <Mk x={1240} y={262} ok={false} start={L(scene, 2, 0.85)} size={64} />
      <Check x={100} y={400} start={L(scene, 3, 0.2)}>49 different sizes</Check>
      <TexRow x={100} y={510} tex="100 - 49 = 51" start={L(scene, 3, 0.55)} size={90} />
      <Reveal x={900} y={540} w={170} tex="51" start={L(scene, 3, 0.85)} chimeAt={L(scene, 3, 1)} size={80} />
      <Chip x={100} y={720} start={L(scene, 4, 0.5)} color={C.violet} size={44}>top size too small for a swap? Count what works</Chip>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hdr = (i: number, txt: string, end?: number) => <Chip x={140} y={140} start={L(scene, i, 0.05)} end={end} color={RED} size={60} solid>{txt}</Chip>;
  const e = [1, 2, 3, 4].map((i) => L(scene, i, 0));
  const ring = ease(f, L(scene, 2, 0.8), 12);
  return (
    <>
      {hdr(0, 'Choice A: 33', e[0])}
      <Box x={200} y={320} n={7} h={90} color={TEAL} start={L(scene, 0, 0.3)} end={e[0]} />
      <Box x={340} y={320} n={12} h={90} color={PURPLE} start={L(scene, 0, 0.35)} end={e[0]} />
      <Mk x={600} y={330} ok={false} start={L(scene, 0, 0.45)} end={e[0]} size={72} />
      <TexRow x={200} y={470} tex="\text{can't be made at all: } 33" start={L(scene, 0, 0.55)} end={e[0]} size={60} />
      <Chip x={200} y={600} start={L(scene, 0, 0.8)} end={e[0]} color={C.muted} size={52}>+ 18 (missing)</Chip>

      {hdr(1, 'Choice E: 67', e[1])}
      <TexRow x={200} y={360} tex="100 - 33 = 67" start={L(scene, 1, 0.3)} end={e[1]} size={90} />
      <Lbl x={200} y={520} start={L(scene, 1, 0.55)} end={e[1]} size={48} color={C.muted} w={1400}>one-of-each rule forgotten, then counting the sizes that CAN be packed</Lbl>

      {hdr(2, 'Choice B: 49', e[2])}
      <TexRow x={200} y={330} tex="100 - 51 = 49" start={L(scene, 2, 0.25)} end={e[2]} size={90} />
      <Card x={200} y={500} w={480} size={64} start={L(scene, 2, 0.5)} end={e[2]} color={OK}>works: 49</Card>
      <Card x={760} y={500} w={480} size={64} start={L(scene, 2, 0.65)} end={e[2]} color={RED}>fails: 51</Card>
      {ring > 0 && <div style={{ position: 'absolute', left: 750, top: 488, width: 500, height: 144, borderRadius: 34, border: `8px solid ${RED}`, opacity: ring * (1 - ease(f, e[2], 8)) }} />}

      {hdr(3, 'Choice D: 52')}
      <TexRow x={200} y={310} tex="51 + 1 = 52" start={L(scene, 3, 0.25)} size={90} />
      <Chip x={620} y={440} start={L(scene, 3, 0.5)} color={RED} size={48}>the extra 1 = 19?</Chip>
      <TexRow x={200} y={560} tex="7 + 12 = 19" start={L(scene, 4, 0.2)} size={64} />
      <TexRow x={200} y={670} tex="19 - 19 = 0 \text{ left over}" start={L(scene, 4, 0.55)} size={64} />
      <Mk x={900} y={676} ok start={L(scene, 4, 0.8)} size={64} />
    </>
  );
};

// ============================================================ variant / try2
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <VariantCard x={80} y={130} w={1760} size={54} hl={[L(scene, 0, 0.6), L(scene, 1, 0.1), L(scene, 1, 0.55), L(scene, 1, 0.8)]} />
    <BoxPair x={330} y={540} start={6} a={5} b={8} k={24} h={110} />
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard x={80} y={130} w={1240} size={42} />
    <BoxPair x={180} y={560} start={-999} a={5} b={8} k={20} h={100} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
const V = { R: 5, M: 8, cw: 110, ch: 96, x0: 80, y0: 230, max: 37 };
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mt: Record<number, number> = { 0: L(scene, 2, 0.4), 8: L(scene, 2, 0.5), 16: L(scene, 2, 0.6), 24: L(scene, 2, 0.75), 32: L(scene, 2, 0.88) };
  const redT = L(scene, 3, 0.45);
  const counts = [0, 1, 2, 3, 4].map((r) => markCol(r, V.R, V.M));
  const t = [0.3, 0.4, 0.5, 0.6, 0.7];
  const vx = (c: number) => V.x0 + c * V.cw + V.cw / 2;
  const hop = (c: number, a: number) => {
    const p = ease(f, a, 12);
    return p > 0 ? <path key={c} d={`M${vx(c) + 10} 224 Q${vx(c) + 55} 180 ${vx(c + 1) - 14} 224`} stroke={TEAL} strokeWidth={6} fill="none" strokeLinecap="round" opacity={p} markerEnd="url(#ah3)" /> : null;
  };
  return (
    <>
      <LGrid {...V} show={L(scene, 1, 0.3)} markAt={(v) => mt[v] ?? NEVER} redAt={() => redT} allGreenAt={() => redT} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <defs><marker id="ah3" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 z" fill={TEAL} /></marker></defs>
        {hop(0, L(scene, 1, 0.6))}
        {hop(1, L(scene, 1, 0.72))}
      </svg>
      <Lbl x={vx(1) - 30} y={150} start={L(scene, 1, 0.65)} size={48} color={TEAL} w={100}>+5</Lbl>
      <Lbl x={560} y={160} start={L(scene, 1, 0.3)} end={L(scene, 2, 0)} size={44} w={400}>muffins left over</Lbl>
      <TexRow x={1050} y={150} tex="5 + 8 = 13" start={L(scene, 0, 0.25)} size={64} />
      <Chip x={1050} y={250} start={L(scene, 0, 0.7)} color={RED} size={52} solid>too small: 12</Chip>
      <TexRow x={1050} y={380} tex="50 - 13 = 37" start={L(scene, 1, 0.2)} size={64} />
      {counts.map((n, r) => (
        <Lbl key={r} x={990} y={V.y0 + r * V.ch + 18} start={L(scene, 3, t[r])} size={60} color={RED} w={80}>{n}</Lbl>
      ))}
      <TexRow x={1130} y={480} tex="0+3+6+1+4 = 14" start={L(scene, 3, 0.8)} size={56} />
      <TexRow x={1050} y={580} tex="12 + 14" start={L(scene, 4, 0.1)} size={70} />
      <Reveal x={1050} y={680} w={300} tex="= 26" start={L(scene, 4, 0.82)} chimeAt={L(scene, 4, 1)} size={84} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <Card x={80} y={170} w={900} size={52} start={L(scene, 0, 0.3)}>1. Take one of each out</Card>
    <Card x={80} y={300} w={900} size={52} start={L(scene, 0, 0.62)}>2. Solve what&apos;s left</Card>
    <Card x={80} y={430} w={900} size={52} start={L(scene, 0, 0.85)}>3. Add the too-small sizes</Card>
    <Card x={1060} y={220} w={760} size={80} start={L(scene, 1, 0.3)} color={OK}><span style={{ color: '#13994a' }}>WORK 49</span></Card>
    <Card x={1060} y={400} w={760} size={80} start={L(scene, 1, 0.55)} color={RED}><span style={{ color: RED }}>FAIL 51</span></Card>
    <SignOff start={L(scene, 2, 0.1)} text="Keep exploring!" />
  </>
);
void win; void PURPLE; void ChoicePills;
