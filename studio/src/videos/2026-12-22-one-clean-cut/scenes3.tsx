import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { BlockRow, Brk, Card, CardRow, Chime, Chip, CutLine, CutTable, L, Lbl, Mk, NEVER, PUR, RED, STD, TICK, TexRow, mk, cardX, win, type Blk, CUT } from './parts';
import { BigPill } from './scenes1';

const p = (t: string, w: number): Blk => ({ t, w, k: 'p' });

// ============================================================ traps
const Head: React.FC<{ letter: string; v: number; start: number; end?: number }> = ({ letter, v, start, end }) => (
  <Chip x={100} y={120} start={start} end={end} color={RED} solid size={56}>{letter} {v}</Chip>
);
const VALS = [71, 13, 9, 13, 71];
export const Traps: SceneComponent = ({ scene }) => {
  const appear = [0.1, 0.2, 0.3, 0.4, 0.5];
  const T = (i: number) => `\\text{cut after } ${i + 1}\\text{: } ${VALS[i]}`;
  const ghostWin = (i: number) => {
    // A (line 0): rows 4, 5 ghosted. B (line 1): row 3 ghosted. Otherwise solid.
    if (i >= 3) return [L(scene, 0, appear[i]), L(scene, 1, 0)] as const;
    if (i === 2) return [L(scene, 1, 0), L(scene, 2, 0)] as const;
    return [NEVER, NEVER] as const;
  };
  const dt = [0.1, 0.25, 0.4, 0.55, 0.7];
  const D = [
    '\\text{first cut after } 1\\text{: } 1\\times120=120',
    '\\text{first cut after } 2\\text{: } 1\\times24=24',
    '\\text{first cut after } 3\\text{: } 3\\times6=18',
    '\\text{first cut after } 4\\text{: } 13\\times2=26',
    '\\text{first cut after } 5\\text{: } 71\\times1=71',
  ];
  return (
    <>
      <Head letter="A" v={93} start={L(scene, 0, 0.02)} end={L(scene, 1, 0)} />
      <Head letter="B" v={168} start={L(scene, 1, 0.02)} end={L(scene, 2, 0)} />
      {VALS.map((_, i) => {
        const [g0, g1] = ghostWin(i);
        const solidStart = i >= 3 ? L(scene, 1, 0) : L(scene, 0, appear[i]);
        return (
          <div key={i}>
            {/* solid version */}
            {i < 3 && <TexRow x={100} y={215 + i * 95} tex={T(i)} size={52} start={L(scene, 0, appear[i])} end={i === 2 ? g0 : L(scene, 2, 0)} />}
            {i === 2 && <TexRow x={100} y={215 + i * 95} tex={T(i)} size={52} start={g0} end={L(scene, 2, 0)} color={C.muted} />}
            {i >= 3 && <TexRow x={100} y={215 + i * 95} tex={T(i)} size={52} start={g0} end={g1} color={C.muted} />}
            {i >= 3 && <TexRow x={100} y={215 + i * 95} tex={T(i)} size={52} start={solidStart} end={L(scene, 2, 0)} />}
            {i >= 3 && <Lbl x={560} y={223 + i * 95} start={g0} end={g1} color={RED} size={48} w={300}>✗ skipped</Lbl>}
            {i === 2 && <Lbl x={560} y={223 + i * 95} start={g0} end={L(scene, 2, 0)} color={RED} size={48} w={300}>✗ skipped</Lbl>}
          </div>
        );
      })}
      <TexRow x={760} y={330} tex={'71+13+9=93'} size={64} start={L(scene, 0, 0.7)} end={L(scene, 1, 0)} color={RED} />
      <TexRow x={760} y={330} tex={'2\\times(71+13)=168'} size={64} start={L(scene, 1, 0.5)} end={L(scene, 2, 0)} color={RED} />

      <Head letter="D" v={259} start={L(scene, 2, 0.1)} end={L(scene, 4, 0)} />
      <Lbl x={100} y={215} start={L(scene, 2, 0.3)} end={L(scene, 4, 0)} size={56} w={1000} weight={900}>counts orders with AT LEAST one cut</Lbl>
      {D.map((t, i) => <TexRow key={i} x={100} y={300 + i * 80} tex={t} size={50} start={L(scene, 3, dt[i])} end={L(scene, 4, 0)} />)}
      <TexRow x={100} y={705} tex={'120+24+18+26+71=259'} size={62} start={L(scene, 3, 0.86)} end={L(scene, 4, 0)} color={RED} />

      <Head letter="E" v={461} start={L(scene, 4, 0.05)} end={L(scene, 5, 0)} />
      <TexRow x={100} y={300} tex={'720-259=461'} size={72} start={L(scene, 4, 0.3)} end={L(scene, 5, 0)} />
      <Chip x={100} y={460} start={L(scene, 4, 0.6)} end={L(scene, 5, 0)} color={PUR} size={56}>= orders with NO cut</Chip>

      <BigPill x={260} y={300} w={560} h={230} text="No clean cut" sub="461" color={C.green} solid start={L(scene, 5, 0.25)} scale={1.12} />
      <BigPill x={1080} y={320} w={520} h={200} text="At least one" sub="259" color={C.muted} start={L(scene, 5, 0.1)} scale={0.95} />
      <Mk x={760} y={270} ok start={L(scene, 5, 0.6)} size={80} />
      <Chip x={620} y={650} start={L(scene, 5, 0.65)} color={C.green} solid size={56}>No cut wins!</Chip>
    </>
  );
};

// ============================================================ variant
const VG = mk(505, 500, 150, 190);
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Card x={160} y={130} w={1600} size={58} start={L(scene, 0, 0.1)}>5 cards, numbered 1 to 5.</Card>
    <Card x={160} y={260} w={1600} size={58} start={L(scene, 1, 0.1)} color={PUR}>How many of the 120 orders have exactly one clean cut?</Card>
    <CardRow g={VG} vals={[3, 1, 2, 5, 4]} start={(i) => L(scene, 0, 0.35 + i * 0.1)} />
  </>
);

export const Try2: SceneComponent = ({ scene }) => {
  const g = mk(150, 520, 110, 140);
  return (
    <>
      <Card x={110} y={130} w={1150} size={54} start={-999}>5 cards, numbered 1 to 5.</Card>
      <Card x={110} y={260} w={1150} size={54} start={-999} color={PUR}>How many of the 120 orders have exactly one clean cut?</Card>
      <CardRow g={g} vals={[3, 1, 2, 5, 4]} start={() => -999} />
      <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
    </>
  );
};

// ============================================================ variant-answer
const VA: { b: Blk[]; tex: string; row: number }[] = [
  { b: [p('1 card', 190), p('4 cards', 230)], tex: '1\\times13=13', row: 0 },
  { b: [p('2 cards', 210), p('3 cards', 210)], tex: '1\\times3=3', row: 1 },
  { b: [p('3 cards', 210), p('2 cards', 210)], tex: '3\\times1=3', row: 2 },
  { b: [p('4 cards', 230), p('1 card', 190)], tex: '13\\times1=13', row: 3 },
];
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const at0 = [0.25, 0.45, 0.65, 0.85];
  const at1 = [0.12, 0.35, 0.6, 0.85];
  return (
    <>
      {VA.map((r, i) => (
        <div key={i}>
          <BlockRow x={100} y={150 + i * 110} blocks={r.b} start={L(scene, 0, at0[i])} h={80} />
          <TexRow x={780} y={156 + i * 110} tex={r.tex} size={54} start={L(scene, 1, at1[i])} />
        </div>
      ))}
      <TexRow x={100} y={640} tex={'13+3+3+13=?'} size={66} start={L(scene, 2, 0.25)} end={L(scene, 3, 0)} />
      <TexRow x={100} y={640} tex={'13+3+3+13=32'} size={66} start={L(scene, 3, 0.05)} color={C.green} glow={L(scene, 3, 0.05)} />
      <Confetti x={560} y={670} start={L(scene, 3, 0.1)} seed={3} />
      <Chime start={L(scene, 3, 0.85)} />
      <CutTable start={-999} vals={[-999, -999, -999, -999, -999]} dim={[4]} hl={[0, 1, 2, 3].map((r) => ({ row: r, t: L(scene, 0, 0.5) }))} />
    </>
  );
};

// ============================================================ recap
const RG = { ...STD, y: 230 };
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <CardRow g={RG} vals={[3, 1, 2, 6, 4, 5]} start={(i) => L(scene, 0, 0.1 + i * 0.05)} />
    <CutLine g={RG} k={3} start={L(scene, 0, 0.35)} />
    <Brk x1={cardX(RG, 0)} x2={cardX(RG, 2) + 150} y={520} start={L(scene, 0, 0.45)} label="cut-free" />
    <Brk x1={cardX(RG, 3)} x2={cardX(RG, 5) + 150} y={520} start={L(scene, 0, 0.55)} label="cut-free" />
    <Lbl x={960} y={500} start={L(scene, 0, 0.6)} w={120} align="center" size={72} color={PUR} weight={900}>×</Lbl>
    <Card x={260} y={640} w={1400} size={50} start={L(scene, 0, 0.7)} color={CUT}>clean cut → split into blocks, multiply the cut-free counts</Card>
    <SignOff start={L(scene, 1, 0.1)} text="Keep exploring!" />
  </>
);

export { win };
