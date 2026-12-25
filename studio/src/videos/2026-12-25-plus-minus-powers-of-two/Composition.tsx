import React from 'react';
import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Confetti, Choices, Mark } from '../../lib/ui';
import {
  AnswerPill, Card, Cells, Chime, DOWN, ORANGE, L, MINUS, NEVER, Panel, Pill, Ring, SLUG, SmallCountdown, Sup, Toggle, Txt, UP, VALS10, tx,
} from './parts';
import type { Ev } from './parts';

export { SLUG };

const RED = C.red, GRN = C.green, VIO = C.violet;
const M = MINUS;
const PX = 'P(x) = a₉x⁹ + a₈x⁸ + ⋯ + a₁x + a₀';
const PX5 = 'P(x) = a₅x⁵ + a₄x⁴ + a₃x³ + a₂x² + a₁x + a₀';
const ITEMS = ['256', '341', '342', '343', '512'];
const flip = (f: number, ...ks: number[]): Ev => ({ f, flip: ks });
const PW = (k: number) => `2${'⁰¹²³⁴⁵⁶⁷⁸⁹'[k]}`;
const Hi: React.FC<{ c: string; children: React.ReactNode }> = ({ c, children }) => <span style={{ color: c }}>{children}</span>;

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0);
  return (
    <>
      <Panel y={430} init="+-++--+-+-" evs={[flip(L(scene, 0, 0.3), 1), flip(L(scene, 0, 0.6), 4)]} readout={{ from: l1, q: true }} />
      <Pill x={960} y={740} start={L(scene, 1, 0.5)} size={56}>multiple of 3?</Pill>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => (
  <>
    <Card x={160} w={1600} y={130} start={0} size={58} color={C.primary} style={{ fontWeight: 700 }}>
      <div>{PX}</div>
      <div style={{ marginTop: 6 }}>every coefficient is <Mark on={L(scene, 1, 0.3)}>1 or {M}1</Mark></div>
      <div style={{ marginTop: 6 }}>How many have <Mark on={L(scene, 2, 0.25)}>P(2) divisible by 3</Mark>?</div>
    </Card>
    <Pill x={960} y={500} start={L(scene, 0, 0.55)} color={VIO}>10 coefficients: a₉ down to a₀</Pill>
    <Choices x={330} y={700} start={(i) => [L(scene, 3, 0.2), L(scene, 3, 0.4), L(scene, 3, 0.6), L(scene, 3, 0.75), L(scene, 3, 0.9)][i]} items={ITEMS} />
  </>
);

// ============================================================ asked
const POWERS = ['x⁹', 'x⁸', 'x⁷', 'x⁶', 'x⁵', 'x⁴', 'x³', 'x²', 'x', '1'];
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const turn = (k: number) => L(scene, 0, 0.3 + (9 - k) * 0.03);
  const lit = (k: number) => (k >= 6 ? L(scene, 0, 0.45 + (9 - k) * 0.1) : k === 0 ? L(scene, 0, 0.9) : NEVER);
  const o = 1 - ease(f, l1, 8);
  return (
    <>
      <Txt y={110} start={0} end={l1} size={90} color={VIO} weight={900}>x = 2</Txt>
      {o > 0 && VALS10.map((v, k) => (
        <div key={k} style={{ position: 'absolute', left: tx(k) - 80, top: 300, width: 160, textAlign: 'center', fontSize: 72, fontWeight: 900, opacity: o * ease(f, 0, 10), color: f >= lit(k) ? ORANGE : f >= turn(k) ? C.ink : C.muted, transform: `scale(${f >= lit(k) && f < lit(k) + 12 ? 1.18 : 1})` }}>
          {f >= turn(k) ? v : POWERS[k]}
        </div>
      ))}
      <Panel y={380} init="+-++--+-+-" from={l1} labels={['a₉', 'a₈', 'a₇', 'a₆', 'a₅', 'a₄', 'a₃', 'a₂', 'a₁', 'a₀']} labelsFrom={L(scene, 1, 0.6)} />
      <Txt y={600} start={L(scene, 1, 0.1)} end={l2} size={58}>P(2) = ±512 ± 256 ± ⋯ ± 2 ± 1</Txt>
      <Pill x={960} y={590} start={L(scene, 2, 0.1)} color={VIO} size={50}>count settings with total = multiple of 3</Pill>
      <Txt y={690} start={L(scene, 2, 0.45)} size={66}>⋯ {M}6, {M}3, 0, 3, 6 ⋯</Txt>
      <Txt y={775} start={L(scene, 2, 0.55)} size={48} color={ORANGE}>multiples of 3</Txt>
    </>
  );
};

// ============================================================ try1
const QSHORT = 'P(x) = a₉x⁹ + a₈x⁸ + ⋯ + a₁x + a₀, every coefficient is 1 or −1. How many of these polynomials have P(2) divisible by 3?';
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} w={1100} y={140} start={-99} size={48} color={C.primary} style={{ fontWeight: 700 }}>{QSHORT}</Card>
    <Choices x={110} y={600} start={() => -99} items={ITEMS} />
    <SmallCountdown scene={scene} x={1530} y={450} />
  </>
);

// ============================================================ sol1-small
const SolSmall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const t = [L(scene, 1, 0.05), L(scene, 1, 0.3), L(scene, 1, 0.55), L(scene, 1, 0.8)];
  const rows = [`${M}2 ${M} 1 = ${M}3`, `${M}2 + 1 = ${M}1`, `+2 ${M} 1 = 1`, '+2 + 1 = 3'];
  const sets = ['--', '-+', '+-', '++'];
  const evs: Ev[] = [1, 2, 3].map((i) => ({ f: t[i] - 8, set: sets[i] }));
  const px = (v: number) => 960 + v * 230;
  const o = ease(f, l2, 10);
  return (
    <>
      <Panel vals={[2, 1]} cx={1350} y={250} evs={evs} readout={{ from: t[0], to: l2 }} />
      {rows.map((r, i) => <Txt key={i} y={190 + i * 100} x={100} w={800} start={t[i]} end={l2} size={64} align="left" weight={900}>{r}</Txt>)}
      <svg width={1920} height={860} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
        <line x1={px(-3.7)} y1={700} x2={px(3.7)} y2={700} stroke="#b6bcc9" strokeWidth={8} strokeLinecap="round" />
        {[-3, -1, 1, 3].map((v) => <circle key={v} cx={px(v)} cy={700} r={20} fill={DOWN} />)}
        {[-3, -1, 1].map((v) => <path key={v} d={`M ${px(v)} 672 Q ${px(v) + 230} 560 ${px(v) + 460} 672`} fill="none" stroke={ORANGE} strokeWidth={6} />)}
      </svg>
      {[-3, -1, 1, 3].map((v) => <Txt key={v} y={730} x={px(v) - 80} w={160} start={l2} size={56} weight={900}>{v < 0 ? M : ''}{Math.abs(v)}</Txt>)}
      {[-2, 0, 2].map((v) => <Txt key={v} y={560} x={px(v) - 80} w={160} start={L(scene, 2, 0.2)} size={52} color={ORANGE} weight={900}>+2</Txt>)}
      <Pill x={620} y={300} start={L(scene, 2, 0.55)} color={VIO} size={60}>ten switches?</Pill>
    </>
  );
};

// ============================================================ sol1-flip
const Corner: React.FC<{ start: number }> = ({ start }) => (
  <Txt y={26} x={700} w={760} start={start} size={48} color={VIO} align="left" style={{ whiteSpace: 'nowrap' }}>total = {M}1023 + 2N</Txt>
);
const SolFlip: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  return (
    <>
      <Panel y={300} evs={[flip(L(scene, 2, 0.45), 7), flip(L(scene, 3, 0.05), 7)]} readout={{ from: l1, tag: 'lowest', tagFrom: L(scene, 1, 0.5), tagTo: L(scene, 2, 0.4) }} />
      <Txt y={625} start={L(scene, 0, 0.25)} end={l1} size={54}>512 + 256 + 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = 1023</Txt>
      <Txt y={625} start={L(scene, 2, 0.2)} end={l3} size={64}>{M}4 → +4</Txt>
      <Pill x={tx(7)} y={120} start={L(scene, 2, 0.6)} end={l3} color={UP} size={54}>+8</Pill>
      <Cells items={['1 → +2', '2 → +4', '4 → +8', '⋯', '512 → +1024']} y={625} gap={340} starts={[0, 0.1, 0.2, 0.3, 0.4].map((t) => L(scene, 3, 0.25 + t * 0.3))} size={52} end={l4} />
      <Txt y={715} start={L(scene, 3, 0.6)} end={l4} size={60} color={VIO}>jump = 2 × value</Txt>
      <Card x={400} w={1120} y={600} start={L(scene, 4, 0.55)} color={VIO} size={74} style={{ textAlign: 'center' }}>total = {M}1023 + 2N</Card>
      <Txt y={735} start={L(scene, 4, 0.7)} size={50} color={C.muted}>N = sum of the values flipped to +</Txt>
      <Corner start={L(scene, 4, 0.92)} />
    </>
  );
};

// ============================================================ sol1-binary
const SolBinary: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0);
  const evs: Ev[] = [flip(L(scene, 1, 0.25), 7), flip(L(scene, 1, 0.45), 8), { f: l2 - 6, set: '----------' }];
  const st = (a: number) => [0, 1, 2, 3, 4].map((i) => L(scene, 2, a + i * 0.1));
  const gap = 340;
  const cx = (i: number) => 960 + (i - 2) * gap;
  return (
    <>
      <Panel y={250} evs={evs} sub={[9, 8, 7, 6, 5, 4, 3, 2, 1, 0].map((e) => `2${'⁰¹²³⁴⁵⁶⁷⁸⁹'[e]}`)} digitsFrom={L(scene, 0, 0.5)} />
      <Txt y={560} start={L(scene, 1, 0.55)} end={l2} size={64} color={VIO}>N = 4 + 2 = 6</Txt>
      <Cells items={['N = 0', 'N = 1', 'N = 2', '⋯', 'N = 1023']} y={580} gap={gap} starts={st(0.05)} end={NEVER} size={52} color={VIO} />
      <Cells items={['0000000000', '0000000001', '0000000010', '⋯', '1111111111']} y={655} gap={gap} starts={st(0.1)} size={48} />
      <Txt y={735} start={L(scene, 2, 0.7)} end={l3} size={54} color={VIO}>1024 settings ↔ 1024 values of N</Txt>
      <Cells items={[`${M}1023`, `${M}1021`, `${M}1019`, '⋯', '1023']} y={735} gap={gap} starts={st(0.12).map((_, i) => L(scene, 3, 0.1 + i * 0.12))} size={56} color={DOWN} />
      {[0, 1, 2].map((i) => <Txt key={i} y={742} x={cx(i) + gap / 2 - 60} w={120} start={L(scene, 3, 0.55 + i * 0.1)} size={48} color={ORANGE}>+2</Txt>)}
      <Corner start={0} />
    </>
  );
};

// ============================================================ sol1-count
const SolCount: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const gap = 330;
  const ns = ['0', '3', '6', '⋯', '1023'];
  const mult = ['0', '1', '2', '⋯', '341'];
  return (
    <>
      <Corner start={0} />
      <Txt y={150} start={L(scene, 0, 0.1)} end={l1} size={84} weight={900}>1023 = 3 × 341</Txt>
      <Txt y={270} start={L(scene, 0, 0.5)} end={l1} size={84} weight={900}>{M}1023 = 3 × ({M}341)</Txt>
      <Pill x={960} y={410} start={L(scene, 0, 0.8)} end={l1} color={GRN} size={56}>multiple of 3 ✓</Pill>
      <Txt y={150} start={l1} end={l2} size={84} weight={900}>total = <Hi c={GRN}>{M}1023 ✓</Hi> + 2N</Txt>
      <Txt y={290} start={L(scene, 1, 0.15)} end={l2} size={64}>so 2N must be a multiple of 3</Txt>
      <Txt y={400} start={L(scene, 1, 0.6)} end={l2} size={60} color={VIO}>2 has no factor 3 → N is a multiple of 3</Txt>
      <Txt y={150} x={60} w={300} start={l2} size={56} color={C.muted} align="left">N =</Txt>
      <Cells items={ns} y={160} gap={gap} cx={1000} starts={ns.map((_, i) => L(scene, 2, 0.1 + i * 0.16))} size={80} color={VIO} ringFrom={(i) => (ns[i] === '⋯' ? NEVER : L(scene, 2, 0.2 + i * 0.16))} ringW={250} />
      <Txt y={300} x={60} w={300} start={l3} size={56} color={C.muted} align="left">N =</Txt>
      <Cells items={mult.map((m) => (m === '⋯' ? '⋯' : <>3 × <Hi c={ORANGE}>{m}</Hi></>))} y={310} gap={gap} cx={1000} starts={mult.map((_, i) => L(scene, 3, 0.1 + i * 0.16))} size={70} />
      <Card x={250} w={620} y={450} start={L(scene, 4, 0.05)} color={VIO} size={52}>0 → <Hi c={ORANGE}>+1</Hi></Card>
      <Card x={960} w={760} y={450} start={L(scene, 4, 0.2)} color={VIO} size={52}>1 to 341 → <Hi c={VIO}>341</Hi></Card>
      <Txt y={550} start={L(scene, 4, 0.35)} end={L(scene, 4, 0.8)} size={80}>341 + 1 = ?</Txt>
      <Txt y={550} start={L(scene, 4, 0.8)} size={80}>341 + 1 = <Hi c={GRN}>342</Hi></Txt>
      <AnswerPill x={960} y={665} w={560} text="342 · C" start={L(scene, 4, 0.88)} chimeAt={L(scene, 4, 0.97)} />
      <Confetti x={960} y={655} start={L(scene, 4, 0.88)} seed={7} />
      {void l3}
    </>
  );
};

// ============================================================ sol2-rule
const SolRule: SceneComponent = ({ scene }) => {
  const [l1, l2, l3, l4, l5, l6] = [1, 2, 3, 4, 5, 6].map((i) => L(scene, i, 0));
  return (
    <>
      <Panel y={230} init="+-+--++-+-" showAt={(k) => L(scene, 0, 0.12 + (9 - k) * 0.07)} />
      <Txt y={430} start={L(scene, 1, 0.45)} end={l2} size={58} color={VIO}>only factor: 2, never 3</Txt>
      <Txt y={430} x={60} w={880} start={L(scene, 2, 0.1)} end={l3} size={52} align="left">+4 = 3 + 1 → remainder 1</Txt>
      <Txt y={520} x={60} w={880} start={L(scene, 2, 0.28)} end={l3} size={52} align="left">{M}4 = {M}6 + 2 → remainder 2</Txt>
      <Txt y={430} x={1000} w={880} start={L(scene, 2, 0.55)} end={l3} size={52} align="left">+2 → remainder 2</Txt>
      <Txt y={520} x={1000} w={880} start={L(scene, 2, 0.75)} end={l3} size={52} align="left">{M}2 = {M}3 + 1 → remainder 1</Txt>
      <Txt y={430} start={l3} end={l4} size={60} color={VIO}>total so far: remainder 0</Txt>
      <Txt y={530} start={L(scene, 3, 0.4)} end={l4} size={60} color={RED}>0 + 1 → 1 ✗</Txt>
      <Txt y={630} start={L(scene, 3, 0.7)} end={l4} size={60} color={RED}>0 + 2 → 2 ✗</Txt>
      <Txt y={430} start={L(scene, 4, 0.1)} end={l5} size={60} color={GRN}>remainder 1 + 2 = 3 ✓</Txt>
      <Txt y={530} start={L(scene, 4, 0.4)} end={l5} size={60} color={GRN}>remainder 2 + 1 = 3 ✓</Txt>
      <Pill x={960} y={650} start={L(scene, 4, 0.75)} end={l5} color={VIO} size={56}>exactly one sign</Pill>
      <Txt y={450} start={l5} end={l6} size={64}>remainder 0</Txt>
      <Ring x={960} y={440} w={460} h={90} start={L(scene, 5, 0.3)} end={l6} />
      <Txt y={580} start={L(scene, 5, 0.45)} end={l6} size={60} color={ORANGE}>winner = multiple of 3</Txt>
      <Card x={100} w={860} y={410} start={L(scene, 6, 0.1)} color={ORANGE} size={48}>old winners → 0 new winners</Card>
      <Card x={980} w={840} y={410} start={L(scene, 6, 0.3)} color={VIO} size={48}>old losers → 1 new winner each</Card>
      <Card x={260} w={1400} y={580} start={L(scene, 6, 0.65)} color={GRN} size={58} style={{ textAlign: 'center' }}>new winners = old settings {M} old winners</Card>
    </>
  );
};

// ============================================================ sol2-chain
const SET = ['2', '4', '8', '16', '32', '64', '128', '256', '512', '1024'];
const WIN = [0, 2, 2, 6, 10, 22, 42, 86, 170, 342];
const TableRow: React.FC<{ k: number; start: number; next?: number }> = ({ k, start, next = NEVER }) => {
  const f = useCurrentFrame();
  const right = k > 5;
  const y = 235 + ((k - 1) % 5) * 84;
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  const hot = f >= next && f < next + 60 ? 1 : 0;
  const ox = right ? 930 : 0;
  const cell = (cx: number, w: number, node: React.ReactNode, col = C.ink) => (
    <div style={{ position: 'absolute', left: cx + ox - w / 2, top: y, width: w, textAlign: 'center', fontSize: 54, fontWeight: 800, color: col, whiteSpace: 'nowrap' }}>{node}</div>
  );
  return (
    <div style={{ opacity: o }}>
      {cell(170, 120, k, C.muted)}
      {cell(390, 200, SET[k - 1], hot ? VIO : C.ink)}
      {cell(750, 420, k === 1 ? '0' : <>{SET[k - 2]} {M} {WIN[k - 2]} = <span style={{ color: GRN }}>{WIN[k - 1]}</span></>, hot ? ORANGE : C.ink)}
      {k > 1 && <div style={{ position: 'absolute', left: 470 + ox, top: y, fontSize: 54, color: VIO, fontWeight: 900 }}>↑</div>}
    </div>
  );
};
const SolChain: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l5 = L(scene, 5, 0);
  const starts = [L(scene, 0, 0.15), L(scene, 1, 0.12), L(scene, 2, 0.12), ...[0, 1, 2, 3, 4, 5].map((i) => L(scene, 3, 0.08 + i * 0.15)), L(scene, 4, 0.1)];
  const ringed = (v: string, on: number) => (
    <span style={{ display: 'inline-block', border: `6px solid ${ORANGE}`, borderRadius: 40, padding: '0 14px', opacity: 1, borderColor: f >= on ? ORANGE : 'transparent' }}>{v}</span>
  );
  return (
    <>
      {['switches', 'settings', 'winners'].map((h, i) => (
        <React.Fragment key={h}>
          <Txt y={150} x={[170, 390, 750][i] - 150} w={300} start={0} size={44} color={C.muted}>{h}</Txt>
          <Txt y={150} x={[170, 390, 750][i] - 150 + 930} w={300} start={starts[5]} size={44} color={C.muted}>{h}</Txt>
        </React.Fragment>
      ))}
      {SET.map((_, i) => <TableRow key={i} k={i + 1} start={starts[i]} next={i < 9 ? starts[i + 1] : NEVER} />)}
      <Txt y={700} start={L(scene, 0, 0.5)} end={l1} size={60}>totals: 1, {M}1</Txt>
      <Txt y={700} start={L(scene, 1, 0.4)} end={l2} size={60}>totals: {ringed(`${M}3`, L(scene, 1, 0.75))}, {M}1, 1, {ringed('3', L(scene, 1, 0.8))}</Txt>
      <Txt y={700} start={L(scene, 4, 0.6)} end={l5} size={56} color={GRN}>✓ the same 342 as solution 1</Txt>
      <Chime at={L(scene, 4, 0.95)} />
      <Card x={100} w={860} y={690} start={L(scene, 5, 0.1)} color={VIO} size={48}>divisor 3 → one switch at a time</Card>
      <Card x={980} w={840} y={690} start={L(scene, 5, 0.5)} color={ORANGE} size={48}>other divisors → list the totals</Card>
    </>
  );
};

// ============================================================ traps
const ChoiceRow: React.FC<{ cur: [number, number, number][]; xs: [number, number][] }> = ({ cur, xs }) => {
  const f = useCurrentFrame();
  return (
    <>
      {ITEMS.map((v, i) => {
        const on = cur.some(([k, a, b]) => k === i && f >= a && f < b);
        const bad = xs.find(([k]) => k === i);
        const x = 150 + i * 330;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: 125, width: 300, height: 100, boxSizing: 'border-box', borderRadius: 22, background: i === 2 ? '#dff7ea' : '#fff', border: `${on ? 9 : 5}px solid ${i === 2 ? GRN : on ? VIO : '#d5d9e4'}`, textAlign: 'center', fontSize: 56, fontWeight: 900, lineHeight: '86px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ color: C.muted, fontSize: 40, marginRight: 14 }}>{'ABCDE'[i]}</span>{v}
            {bad && f >= bad[1] && <span style={{ position: 'absolute', right: -14, top: -22, width: 56, height: 56, borderRadius: 28, background: RED, color: '#fff', fontSize: 40, lineHeight: '56px' }}>✗</span>}
          </div>
        );
      })}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [l1, l2, l3, l4] = [1, 2, 3, 4].map((i) => L(scene, i, 0));
  const strip = [`${M}9`, `${M}7`, `${M}5`, `${M}3`, `${M}1`, '1', '3', '5', '7', '9'];
  return (
    <>
      <ChoiceRow cur={[[1, 0, l1], [3, l1, l2], [0, l2, l4], [4, l4, NEVER]]} xs={[[1, L(scene, 0, 0.8)], [3, L(scene, 1, 0.85)], [0, L(scene, 3, 0.85)], [4, L(scene, 4, 0.8)]]} />
      <Txt y={330} start={L(scene, 0, 0.1)} end={l1} size={60}>N = 3, 6, …, 1023 → 341</Txt>
      <Txt y={440} start={L(scene, 0, 0.5)} end={l1} size={52} color={RED}>✗ N = 0 missing: all minuses → {M}1023 = 3 × ({M}341)</Txt>
      <Txt y={330} start={l1} end={l2} size={56}>342 real winners + a total of 0 → 343</Txt>
      <Txt y={440} start={L(scene, 1, 0.45)} end={l2} size={52} color={RED}>✗ totals … {M}3, {M}1, 1, 3 … skip 0 (all odd)</Txt>
      {f >= l2 && f < l4 && <Panel y={520} init="----------" from={l2} />}
      <Txt y={310} x={tx(3.5) - 300} w={600} start={L(scene, 2, 0.3)} end={l3} size={64} color={VIO}>2<Sup>8</Sup> = 256</Txt>
      <Pill x={(tx(8) + tx(9)) / 2} y={310} start={L(scene, 2, 0.7)} end={l4} color={ORANGE} size={50}>forced?</Pill>
      <Txt y={705} start={L(scene, 3, 0.2)} end={l4} size={54}>{M}2 {M} 1 = {M}3 ✓ and +2 + 1 = 3 ✓</Txt>
      <Txt y={775} start={L(scene, 3, 0.6)} end={l4} size={56} color={RED}>two ways, not one ✗</Txt>
      <Txt y={330} start={l4} size={70}>1024 ÷ 2 = 512</Txt>
      <Cells items={strip} y={470} gap={170} starts={strip.map((_, i) => L(scene, 4, 0.15 + i * 0.03))} size={66} color={DOWN} ringFrom={(i) => ([0, 3, 6, 9].includes(i) ? L(scene, 4, 0.5 + (i / 3) * 0.08) : NEVER)} ringW={130} />
      <Txt y={620} start={L(scene, 4, 0.65)} size={56} color={RED}>only every third one works ✗</Txt>
    </>
  );
};

// ============================================================ variant
const VCard: React.FC<{ scene: Scene2; small?: boolean }> = ({ scene, small }) => (
  <Card x={small ? 100 : 160} w={small ? 1100 : 1600} y={small ? 140 : 160} start={small ? -99 : 0} size={small ? 48 : 58} color={VIO} style={{ fontWeight: 700 }}>
    <div>{PX5}</div>
    <div style={{ marginTop: 6 }}>each coefficient is 1 or {M}1</div>
    <div style={{ marginTop: 6 }}>How many have P(2) divisible by <Mark on={small ? NEVER : L(scene, 1, 0.8)}>5</Mark>?</div>
  </Card>
);
type Scene2 = Parameters<SceneComponent>[0]['scene'];
const VariantQ: SceneComponent = ({ scene }) => <VCard scene={scene} />;
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard scene={scene} small />
    <SmallCountdown scene={scene} x={1530} y={450} />
  </>
);

// ============================================================ variant-a
const SolVariant: SceneComponent = ({ scene }) => {
  const [l1, l2, l3, l4] = [1, 2, 3, 4].map((i) => L(scene, i, 0));
  const pos = ['5', '15', '25', '35', '45', '55'];
  const neg = pos.map((p) => M + p);
  const six = (a: number) => pos.map((_, i) => L(scene, a, 0.22 + i * 0.1));
  return (
    <>
      <Panel vals={[32, 16, 8, 4, 2, 1]} y={225} evs={[{ f: L(scene, 3, 0.45), set: '+---+-' }, { f: L(scene, 3, 0.75), set: '-+++-+' }]} readout={{ from: L(scene, 0, 0.5), to: l2 }} />
      <Txt y={540} start={L(scene, 0, 0.2)} end={l1} size={62}>32 + 16 + 8 + 4 + 2 + 1 = 63</Txt>
      <Cells items={[`${M}63`, `${M}61`, '⋯', '61', '63']} y={530} gap={300} starts={[0, 0.12, 0.24, 0.36, 0.48].map((t) => L(scene, 1, t))} size={74} color={DOWN} end={l2} />
      <Pill x={960} y={660} start={L(scene, 1, 0.65)} end={l2} color={VIO} size={56}>odd, once each</Pill>
      <Cells items={pos} y={470} gap={220} starts={six(2)} size={72} color={ORANGE} end={l4} />
      <Pill x={1730} y={485} start={L(scene, 2, 0.85)} end={l4} color={ORANGE} size={56}>6</Pill>
      <Txt y={590} start={L(scene, 2, 0.55)} end={l3} size={48} color={C.muted}>10, 20, 30 … are even: out</Txt>
      <Cells items={neg} y={565} gap={220} starts={six(3)} size={72} color={DOWN} end={l4} />
      <Pill x={1730} y={580} start={L(scene, 3, 0.85)} end={l4} color={DOWN} size={56}>6</Pill>
      <Txt y={665} start={L(scene, 3, 0.45)} end={l4} size={50}>5 = 32 {M} 16 {M} 8 {M} 4 + 2 {M} 1</Txt>
      <Txt y={745} start={L(scene, 3, 0.75)} end={l4} size={50}>{M}5 = {M}32 + 16 + 8 + 4 {M} 2 + 1</Txt>
      <Txt y={440} start={L(scene, 4, 0.35)} size={100}>6 + 6 = 12</Txt>
      <AnswerPill x={960} y={620} w={300} text="12" start={L(scene, 4, 0.8)} chimeAt={L(scene, 4, 0.96)} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const tick = (i: number) => 200 + 50 * i;
  const o = ease(f, l1, 10) * (1 - ease(f, l2, 8));
  const ex = [`+1 ${M}2 +4 = 3`, `${M}1 +2 ${M}4 = ${M}3`, '+1 +2 +4 = 7'];
  return (
    <>
      <Txt y={150} start={0} end={l1} size={92} weight={900}>± 1 ± 2 ± 4 ± 8 ± ⋯</Txt>
      {ex.map((e, i) => <Txt key={i} y={360} x={150 + i * 540} w={540} start={L(scene, 0, 0.35 + i * 0.2)} end={l1} size={54} color={VIO}>{e}</Txt>)}
      <svg width={1920} height={860} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
        {[[0, 10], [11, 19], [20, 30]].map(([a, b]) => <line key={a} x1={tick(a)} y1={420} x2={tick(b)} y2={420} stroke="#b6bcc9" strokeWidth={8} strokeLinecap="round" />)}
        {[10.5, 19.5].map((m) => [-9, 9].map((d) => <line key={`${m}${d}`} x1={tick(m) + d - 8} y1={450} x2={tick(m) + d + 8} y2={390} stroke={C.ink} strokeWidth={6} />))}
        {Array.from({ length: 31 }, (_, i) => (
          <g key={i}>
            <circle cx={tick(i)} cy={420} r={11} fill={DOWN} />
            {i % 3 === 0 && <circle cx={tick(i)} cy={420} r={26} fill="none" stroke={ORANGE} strokeWidth={7} opacity={ease(f, L(scene, 1, 0.5 + i * 0.01), 8)} />}
          </g>
        ))}
      </svg>
      <Txt y={500} x={60} w={500} start={L(scene, 1, 0.1)} end={l2} size={50}>lowest<br />{M}1023</Txt>
      <Txt y={500} x={1360} w={500} start={L(scene, 1, 0.1)} end={l2} size={50}>highest<br />1023</Txt>
      <Txt y={520} start={L(scene, 1, 0.6)} end={l2} size={52} color={ORANGE}>multiples of 3</Txt>
      <Txt y={620} start={L(scene, 1, 0.3)} end={l2} size={46} color={C.muted}>not to scale (//)</Txt>
      <SignOff start={L(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-small': SolSmall, 'sol1-flip': SolFlip, 'sol1-binary': SolBinary,
  'sol1-count': SolCount, 'sol2-rule': SolRule, 'sol2-chain': SolChain, traps: Traps, 'variant-q': VariantQ, try2: Try2, 'variant-a': SolVariant, recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: five toggles from the panel (512 256 128 ⋯ 2 1), mixed signs, over "total = ?". No answer. */
export const Thumb: React.FC = () => {
  const slots: [string, number | null][] = [['512', 1], ['256', 0], ['128', 1], ['⋯', null], ['2', 0], ['1', 1]];
  const g = 108;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Which</span>, <span key="b" style={{ color: RED }}>Totals?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 440 }}>
        {slots.map(([v, u], i) => (
          <React.Fragment key={i}>
            {u === null
              ? <div style={{ position: 'absolute', left: 54 + i * g - 50, top: 120, width: 100, textAlign: 'center', fontSize: 80, fontWeight: 900, color: C.muted }}>⋯</div>
              : <Toggle cx={54 + i * g} cy={140} u={u} s={0.95} />}
            {u !== null && <div style={{ position: 'absolute', left: 54 + i * g - 54, top: 232, width: 108, textAlign: 'center', fontSize: 46, fontWeight: 900 }}>{v}</div>}
          </React.Fragment>
        ))}
        <div style={{ position: 'absolute', left: 80, top: 330, width: 500, textAlign: 'center', background: '#fff', border: `7px solid ${VIO}`, borderRadius: 999, fontSize: 64, fontWeight: 900, lineHeight: '84px' }}>total = ?</div>
      </div>
    </ThumbFrame>
  );
};
void UP;
