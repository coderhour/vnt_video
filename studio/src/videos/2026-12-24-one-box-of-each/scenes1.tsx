import { useCurrentFrame } from 'remotion';
import { ease, lerpFrame } from './anim2';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Books, Box, Card, ChoicePills, Chip, Hl, L, Lbl, LGrid, Mk, NEVER, OK, PURPLE, QuestionCard, RED, Svg, TEAL, TICK, TexRow, markCol, Reveal } from './parts';

void Hl;
// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const shelf = ease(f, 6, 14);
  return (
    <>
      <Box x={110} y={330} n={7} k={15} h={90} color={TEAL} start={4} />
      <Box x={290} y={330} n={12} k={15} h={90} color={PURPLE} start={12} />
      <Books x={110} y={500} n={20} start={L(scene, 0, 0.35)} />
      <div style={{ position: 'absolute', left: 90, top: 614, width: 780 * shelf, height: 14, borderRadius: 7, background: '#b9a07a' }} />
      <Chip x={110} y={660} start={L(scene, 0, 0.6)} color={C.violet} size={52} solid>1 to 100 books</Chip>
      <Card x={960} y={300} w={400} size={84} start={L(scene, 1, 0.25)} color={OK}><span style={{ color: '#13994a' }}>WORK?</span></Card>
      <Card x={1400} y={300} w={400} size={84} start={L(scene, 1, 0.4)} color={RED}><span style={{ color: RED }}>FAIL?</span></Card>
      <Chip x={1030} y={520} start={L(scene, 1, 0.6)} color={TEAL} size={56} solid>use both sizes</Chip>
    </>
  );
};

// ============================================================ question / asked / try1
export const BoxPair: React.FC<{ x: number; y: number; start: number; a?: number; b?: number; k?: number; h?: number }> = ({ x, y, start, a = 7, b = 12, k = 15, h = 90 }) => (
  <>
    <Box x={x} y={y} n={a} k={k} h={h} color={TEAL} start={start} />
    <Box x={x + a * k + 40} y={y} n={b} k={k} h={h} color={PURPLE} start={start + 6} />
  </>
);

export const Question: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={80} y={110} w={1760} size={52} hl={[L(scene, 0, 0.55), L(scene, 1, 0.1), L(scene, 1, 0.6), L(scene, 2, 0.4), L(scene, 2, 0.62)]} />
    <BoxPair x={130} y={540} start={6} />
    <ChoicePills x={600} y={560} start={(i) => L(scene, 3, 0.3 + i * 0.1)} />
  </>
);

export const Asked: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={80} y={110} w={1760} size={40} hl={[NEVER, NEVER, L(scene, 1, 0.1), NEVER, NEVER]} />
    <Box x={150} y={350} n={7} h={90} color={TEAL} start={L(scene, 1, 0.3)} />
    <Box x={290} y={350} n={12} h={90} color={PURPLE} start={L(scene, 1, 0.5)} />
    <Box x={510} y={350} n={12} h={90} color={PURPLE} start={L(scene, 1, 0.7)} />
    <TexRow x={780} y={355} tex="7 + 12 + 12 = 31" start={L(scene, 1, 0.8)} size={60} />
    <Mk x={1340} y={362} ok start={L(scene, 1, 0.9)} size={64} />
    <Box x={150} y={520} n={12} h={90} color={PURPLE} start={L(scene, 2, 0.2)} />
    <Box x={350} y={520} n={12} h={90} color={PURPLE} start={L(scene, 2, 0.35)} />
    <Box x={550} y={520} n={7} h={90} color={TEAL} start={L(scene, 2, 0.55)} dashed label="7" />
    <Lbl x={550} y={620} start={L(scene, 2, 0.6)} color={TEAL} size={44} w={300}>missing!</Lbl>
    <TexRow x={780} y={525} tex="12 + 12 = 24" start={L(scene, 2, 0.5)} size={60} />
    <Mk x={1340} y={532} ok={false} start={L(scene, 2, 0.7)} size={64} />
    <Chip x={150} y={700} start={L(scene, 2, 0.85)} color={RED} size={48}>count the sizes that fail</Chip>
  </>
);

export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={80} y={110} w={1240} size={42} />
    <BoxPair x={130} y={520} start={-999} />
    <ChoicePills x={100} y={680} start={() => 0} always size={46} gap={20} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-aside
export const Sol1Aside: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lift = ease(f, L(scene, 0, 0.45), 22);
  const e1 = L(scene, 2, 0);
  const e3 = L(scene, 4, 0);
  const row = [{ n: 7, x: 100 }, { n: 12, x: 200 }, { n: 12, x: 360 }, { n: 7, x: 520 }, { n: 7, x: 620 }];
  const dest = [140, 244];
  const mix = [12, 7, 7, 12, 7];
  return (
    <>
      {row.map((b, i) => {
        const lifted = i < 2;
        const x = lifted ? lerpFrame(b.x, dest[i], lift) : b.x;
        const y = lifted ? lerpFrame(200, 370, lift) : 200;
        return (
          <div key={i}>
            {lifted && <Box x={b.x} y={200} n={b.n} k={12} h={80} color={b.n === 7 ? TEAL : PURPLE} dashed start={4} end={e1} />}
            <Box x={x} y={y} n={b.n} k={12} h={80} color={b.n === 7 ? TEAL : PURPLE} start={4 + i * 4} end={lifted ? e1 + 30 : e1} />
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 110, top: 350, width: 320, height: 120, borderRadius: 20, border: `5px dashed ${C.muted}`, opacity: ease(f, L(scene, 0, 0.4), 10) * (1 - ease(f, e1, 8)) }} />
      <Lbl x={460} y={385} start={L(scene, 0, 0.5)} end={e1} size={48}>one of each</Lbl>
      <TexRow x={760} y={375} tex="7 + 12 = 19" start={L(scene, 1, 0.2)} end={e1} size={60} />
      {Array.from({ length: 18 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: 100 + i * 58, top: 540, width: 52, height: 70, borderRadius: 10, background: 'rgba(239,67,67,0.22)', border: `4px solid ${RED}`, boxSizing: 'border-box', opacity: ease(f, L(scene, 1, 0.45 + i * 0.015), 8) * (1 - ease(f, e1, 8)) }} />
      ))}
      <Lbl x={100} y={625} start={L(scene, 1, 0.5)} end={e1} size={48} w={100}>1</Lbl>
      <Lbl x={1050} y={625} start={L(scene, 1, 0.6)} end={e1} size={48} w={100}>18</Lbl>
      <Card x={1230} y={535} w={520} size={56} start={L(scene, 1, 0.75)} end={e1} color={RED}>too small: 18</Card>
      <TexRow x={100} y={150} tex="\text{size} - 19 = \text{books left over}" start={L(scene, 2, 0.1)} end={e3 + 20} size={56} />
      <TexRow x={100} y={250} tex="19 \to 0" start={L(scene, 2, 0.45)} end={e3 + 20} size={60} />
      <TexRow x={520} y={250} tex="100 \to 81" start={L(scene, 2, 0.6)} end={e3 + 20} size={60} />
      <Chip x={1000} y={250} start={L(scene, 2, 0.8)} end={e3 + 20} color={C.violet} size={52} solid>0 to 81</Chip>
      <Chip x={100} y={380} start={L(scene, 3, 0.1)} end={e3} color={OK} size={52}>✓ one of each</Chip>
      {mix.map((n, i) => {
        const x = 100 + mix.slice(0, i).reduce((a, b) => a + b * 12 + 16, 0);
        return <Box key={i} x={x} y={490} n={n} k={12} h={80} color={n === 7 ? TEAL : PURPLE} start={L(scene, 3, 0.35 + i * 0.05)} end={e3} />;
      })}
      <Chip x={1000} y={500} start={L(scene, 3, 0.5)} end={e3} color={C.violet} size={48}>any mix</Chip>
      <Box x={100} y={630} n={12} k={12} h={80} color={C.muted} dashed label="" start={L(scene, 3, 0.7)} end={e3} />
      <Chip x={1000} y={630} start={L(scene, 3, 0.75)} end={e3} color={C.muted} size={48}>even none: 0 left over</Chip>
      <Card x={160} y={310} w={1500} size={60} start={L(scene, 4, 0.15)}>Which left-over numbers<br />can&apos;t be made from 7s and 12s?</Card>
    </>
  );
};

// ============================================================ sol1-grid / sol1-count
export const G = { R: 7, M: 12, cw: 98, ch: 84, x0: 80, y0: 190, max: 81 };
const cx = (c: number) => G.x0 + c * G.cw + G.cw / 2;
const cy = (r: number) => G.y0 + r * G.ch + G.ch / 2;

export const Sol1Grid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const markT: Record<number, number> = { 0: L(scene, 2, 0.55), 12: L(scene, 2, 0.65), 24: L(scene, 2, 0.76), 36: L(scene, 2, 0.9), 48: L(scene, 3, 0.02), 60: L(scene, 3, 0.2), 72: L(scene, 3, 0.4) };
  const redT = L(scene, 5, 0.65);
  const hop = (c: number, t: number) => {
    const p = ease(f, t, 12);
    if (p <= 0) return null;
    return <path key={c} d={`M${cx(c) + 10} 184 Q${cx(c) + 49} 140 ${cx(c + 1) - 14} 184`} stroke={TEAL} strokeWidth={6} fill="none" strokeLinecap="round" opacity={p} markerEnd="url(#ah)" />;
  };
  const stepTimes = [0.35, 0.5, 0.65, 0.8];
  return (
    <>
      <LGrid {...G} show={L(scene, 0, 0.04)} markAt={(v) => markT[v] ?? NEVER}
        greenAt={(r, c) => (r === 5 && c >= 1 && c <= 10 ? L(scene, 1, 0.12 + (c - 1) * 0.05) : NEVER)} greenEnd={L(scene, 2, 0) - 8}
        redAt={() => redT} allGreenAt={() => redT}
        rings={[
          { r: 5, c: 1, at: L(scene, 1, 0.02), end: L(scene, 1, 0.6), color: PURPLE },
          { r: 1, c: 4, at: L(scene, 4, 0.05), end: L(scene, 5, 0.4) },
          ...[3, 2, 1, 0].map((c, i) => ({ r: 1, c, at: L(scene, 4, stepTimes[i]), end: L(scene, 5, 0.4) })),
        ]}
        xs={[4, 3, 2, 1, 0].map((c, i) => ({ r: 1, c, at: L(scene, 5, 0.45 + i * 0.04) }))} />
      <Svg>
        <defs>
          <marker id="ah" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 z" fill={TEAL} /></marker>
          <marker id="ah2" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 z" fill="#f59f0a" /></marker>
        </defs>
        {hop(0, L(scene, 0, 0.45))}
        {hop(1, L(scene, 0, 0.62))}
        {[4, 3, 2, 1].map((c, i) => {
          const p = ease(f, L(scene, 4, stepTimes[i] - 0.05), 10) * (1 - ease(f, L(scene, 5, 0.4), 8));
          return p > 0 ? <path key={c} d={`M${cx(c) - 32} ${cy(1)} L${cx(c - 1) + 32} ${cy(1)}`} stroke="#f59f0a" strokeWidth={6} strokeLinecap="round" markerEnd="url(#ah2)" opacity={p} /> : null;
        })}
      </Svg>
      <Lbl x={cx(1) - 28} y={112} start={L(scene, 0, 0.5)} size={48} color={TEAL} w={100}>+7</Lbl>
      <Lbl x={1310} y={130} start={L(scene, 0, 0.1)} size={44}>books left over</Lbl>
      <Chip x={1380} y={300} start={L(scene, 1, 0.2)} end={L(scene, 2, 0)} color={OK} size={48}>12 → 19, 26, …</Chip>
      <Chip x={1380} y={300} start={L(scene, 2, 0.5)} end={L(scene, 4, 0)} color={PURPLE} size={48}>12×0, 12×1, …</Chip>
      {[0, 1, 2, 3, 4, 5, 6].map((r) => {
        const o = ease(f, L(scene, 3, 0.62) + r * 4, 8) * (1 - ease(f, L(scene, 4, 0), 8));
        return o > 0 ? <div key={r} style={{ position: 'absolute', left: 1268, top: cy(r) - 20, width: 40, height: 40, borderRadius: 20, background: PURPLE, opacity: o }} /> : null;
      })}
      <Chip x={1380} y={560} start={L(scene, 3, 0.65)} end={L(scene, 4, 0)} color={PURPLE} size={48}>1 mark per row</Chip>
      <TexRow x={1380} y={300} tex="29 = \text{7s} + \text{12s}\;?" start={L(scene, 4, 0.1)} end={L(scene, 5, 0.4)} size={56} />
      <Chip x={1380} y={420} start={L(scene, 4, 0.35)} end={L(scene, 5, 0.4)} color="#f59f0a" size={48}>−7 each step</Chip>
      <Chip x={1380} y={300} start={L(scene, 5, 0.78)} color={RED} size={48}>left of a mark: no</Chip>
    </>
  );
};

export const Sol1Count: SceneComponent = ({ scene }) => {
  const counts = [0, 1, 2, 3, 4, 5, 6].map((r) => markCol(r, G.R, G.M));
  const t = [0.7, 0.3, 0.45, 0.55, 0.66, 0.76, 0.92];
  return (
    <>
      <LGrid {...G} markAt={(v) => (v % G.M === 0 ? 0 : NEVER)} redAt={() => 0} allGreenAt={() => 0} rings={[{ r: 2, c: 9, at: L(scene, 3, 0.25), color: '#f59f0a' }]} />
      <Lbl x={1300} y={130} start={0} size={40} color={RED}>can&apos;t be made</Lbl>
      {counts.map((n, r) => (
        <Lbl key={r} x={1300} y={cy(r) - 32} start={L(scene, r === 0 ? 0 : 1, t[r])} size={60} color={RED} w={100}>{n}</Lbl>
      ))}
      <TexRow x={1430} y={170} tex="0+5+10+3" start={L(scene, 2, 0.1)} size={52} />
      <TexRow x={1430} y={240} tex="{}+8+1+6" start={L(scene, 2, 0.25)} size={52} />
      <TexRow x={1430} y={310} tex="= 33" start={L(scene, 2, 0.6)} size={84} color={RED} />
      <TexRow x={1430} y={470} tex="65 + 19 = 84" start={L(scene, 3, 0.4)} size={56} />
      <Chip x={1380} y={560} start={L(scene, 3, 0.75)} color={RED} size={44}>last size that fails</Chip>
    </>
  );
};

export const Sol1Total: SceneComponent = ({ scene }) => (
  <>
    <Card x={140} y={200} w={600} size={54} start={L(scene, 0, 0.2)} color={RED}>too small: 18</Card>
    <Card x={800} y={200} w={980} size={54} start={L(scene, 0, 0.45)} color={RED}>left-over can&apos;t be made: 33</Card>
    <TexRow x={620} y={340} tex="18 + 33" start={L(scene, 0, 0.7)} size={96} />
    <Reveal x={560} y={500} w={420} tex="= 51" start={L(scene, 1, 0.5)} chimeAt={L(scene, 1, 1)} size={90} />
    <ChoicePills x={300} y={730} start={() => 0} always lit={2} litAt={L(scene, 1, 0.55)} />
  </>
);
