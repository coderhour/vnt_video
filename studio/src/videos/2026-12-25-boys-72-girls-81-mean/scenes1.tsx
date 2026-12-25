import { useCurrentFrame } from 'remotion';
import { type Scene, type SceneComponent, at as L } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer, Mark } from '../../lib/ui';
import { Ab, Bal, CHIME, CMP, Card, Cases, Ch, Chip, Count, Dot, GRN, GREY, Lbl, ON, PUR, RD, TICK, TexAt, ds, win } from './parts';

// ============================================================ intro
export const Intro: SceneComponent = ({ scene: s }) => (
  <>
    <Bal pulse={[{ v: 72, t: L(s, 0, 0.3), color: PUR }, { v: 81, t: L(s, 0, 0.85), color: GRN }]} qchip={L(s, 1, 0.1)} />
    <Lbl x={960} y={120} start={L(s, 1, 0.05)} align="center" size={78} weight={900}>How many different classes?</Lbl>
    <Lbl x={960} y={690} start={L(s, 1, 0.3)} align="center" size={56} color={C.muted}>? boys, ? girls</Lbl>
    {'BGGBGGBGG'.split('').map((k, i) => (
      <Dot key={i} x={620 + i * 76} y={760} k={k as 'B' | 'G'} start={L(s, 1, 0.3 + i * 0.04)} />
    ))}
  </>
);

// ============================================================ question
const QCard: React.FC<{ s: Scene }> = ({ s }) => (
  <Card x={940} y={130} w={920} start={ON} style={{ fontSize: 36, fontWeight: 600, lineHeight: 1.4, padding: '18px 30px' }}>
    A class has <Mark on={L(s, 1, 0.1)}>fewer than 50 students</Mark> and has <Mark on={L(s, 1, 0.45)}>more girls than boys</Mark>. On a test, the boys' mean score was <Mark on={L(s, 2, 0.15)}>72</Mark> and the girls' mean score was <Mark on={L(s, 2, 0.6)}>81</Mark>. The mean score of the whole class was <Mark on={L(s, 3, 0.15)}>a whole number</Mark>. Every student took the test, and the class has <Mark on={L(s, 1, 0.8)}>at least one boy</Mark>. How many different <Mark on={L(s, 4, 0.1)}>pairs (number of boys, number of girls)</Mark> are possible?
  </Card>
);
export const Question: SceneComponent = ({ scene: s }) => (
  <>
    <Bal {...CMP} qchip={ON} />
    <Chip x={940} y={40} start={L(s, 0, 0.1)} color={C.violet} size={44}>Hi, I'm Vantee!</Chip>
    <QCard s={s} />
    <Ch x={940} y={620} start={ON} gap={14} size={40} />
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene: s }) => (
  <>
    <Bal {...CMP} qchip={ON} />
    <TexAt x={1250} y={140} start={L(s, 0, 0.1)} tex="(?,\ ?)" size={80} align="center" />
    <TexAt x={1250} y={250} start={L(s, 0, 0.3)} tex="(?,\ ?)" size={80} align="center" />
    <TexAt x={1250} y={360} start={L(s, 0, 0.5)} tex="\ldots" size={80} align="center" />
    <Chip x={1620} y={230} start={L(s, 0, 0.7)} color={C.violet} size={48} align="center">how many?</Chip>
    <Chip x={1100} y={540} start={L(s, 1, 0.15)} color={C.blue} size={52}><Tex tex="b + g < 50" size={52} color={C.blue} /></Chip>
    <Chip x={1100} y={640} start={L(s, 1, 0.4)} color={C.primary} size={52}><Tex tex="g > b" size={52} color={C.primary} /></Chip>
    <Chip x={1100} y={740} start={L(s, 1, 0.65)} color={C.violet} size={48}>class mean = whole number</Chip>
    <Chip x={1620} y={640} start={L(s, 1, 0.85)} color={C.muted} size={44}><Tex tex="b \ge 1" size={48} color={C.muted} /></Chip>
  </>
);

// ============================================================ try1
export const Try1: SceneComponent = ({ scene: s }) => (
  <>
    <Bal {...CMP} qchip={ON} />
    <Card x={940} y={70} w={440} start={2} style={{ fontSize: 31, fontWeight: 600, lineHeight: 1.35, padding: '14px 24px' }}>
      Fewer than 50 students, more girls than boys, at least one boy. Boys' mean 72, girls' mean 81, whole-number class mean. How many pairs (boys, girls)?
    </Card>
    <Ch x={940} y={720} start={6} gap={12} size={40} />
    <Countdown scene={s} seconds={5} x={1660} y={430} tick={TICK} />
  </>
);

// ============================================================ sol1-where
export const Where: SceneComponent = ({ scene: s }) => (
  <>
    <Bal
      B={ds(1, L(s, 0, 0.3))}
      G={[...ds(1, L(s, 0, 0.7)), { s: L(s, 2, 0.1), i: 1 }]}
      fx={[{ v: 76.5, t: L(s, 1, 0.55), chip: '76.5', end: L(s, 2, 0) }]}
      tint={{ v: 76.5, t: L(s, 2, 0.3) }}
      arrow={{ t: L(s, 2, 0.25) }}
      ring={{ t: L(s, 2, 0.6) }}
      ticks={[77, 78, 79, 80].map((v, i) => ({ v, t: L(s, 3, 0.1 + i * 0.17) }))}
    />
    <Lbl x={960} y={720} start={L(s, 1, 0.2)} end={L(s, 2, 0)} align="center" size={56}>1 boy, 1 girl</Lbl>
    <Lbl x={1560} y={640} start={L(s, 2, 0.6)} align="center" size={48} color={RD} style={{ textDecoration: 'line-through' }}>needs 0 boys</Lbl>
    <Cases start={L(s, 3, 0.6)} />
  </>
);

// ============================================================ sol1-77
const Pk: React.FC<{ x: number; y: number; start: number; end?: number; t: string; color?: string }> = ({ x, y, start, end, t, color = C.ink }) => (
  <Chip x={x} y={y} start={start} end={end} color={color} size={52} align="center">{t}</Chip>
);
export const Sol77: SceneComponent = ({ scene: s }) => {
  const bs = ds(4, L(s, 3, 0.05), 10);
  const gs = ds(5, L(s, 3, 0.4), 8);
  return (
    <>
      <Bal
        fx={[{ v: 77, t: L(s, 0, 0.1), chip: '77' }]}
        brk={[{ a: 72, b: 77, t: '5 below', color: PUR, start: L(s, 0, 0.4) }, { a: 77, b: 81, t: '4 above', color: GRN, start: L(s, 0, 0.75) }]}
        B={bs} G={gs}
      />
      <Cases start={ON} done={[]} res={{ 0: L(s, 5, 0.85) }} lit={0} />
      <Lbl x={960} y={740} start={L(s, 1, 0.2)} end={L(s, 2, 0)} align="center" size={56}>total below = total above</Lbl>
      <TexAt x={960} y={722} start={L(s, 2, 0.3)} end={L(s, 3, 0)} tex="5b = 4g" size={76} align="center" />
      <Lbl x={1280} y={745} start={L(s, 2, 0.5)} end={L(s, 3, 0)} size={40} color={C.muted}>b = boys, g = girls</Lbl>
      <Count x={240} y={150} starts={bs.map((d) => d.s)} per={5} color={PUR} end={L(s, 4, 0)} />
      <Count x={1680} y={150} starts={gs.map((d) => d.s)} per={4} color={GRN} end={L(s, 4, 0)} />
      <TexAt x={600} y={722} start={L(s, 3, 0.55)} end={L(s, 4, 0)} tex="4 \times 5 = 20" size={64} align="center" color={PUR} />
      <TexAt x={1320} y={722} start={L(s, 3, 0.8)} end={L(s, 4, 0)} tex="5 \times 4 = 20" size={64} align="center" color={GRN} />
      <Card x={120} y={728} w={760} start={L(s, 4, 0.1)} end={L(s, 5, 0)} style={{ fontSize: 50, padding: '6px 24px', textAlign: 'center' }}>4 boys + 5 girls = 9</Card>
      <Pk x={1020} y={738} start={L(s, 4, 0.5)} end={L(s, 5, 0)} t="(4, 5)" color={C.blue} />
      <Pk x={1290} y={738} start={L(s, 4, 0.65)} end={L(s, 5, 0)} t="(8, 10)" color={C.blue} />
      <Pk x={1610} y={738} start={L(s, 4, 0.8)} end={L(s, 5, 0)} t="(12, 15)" color={C.blue} />
      <Lbl x={960} y={300} start={L(s, 4, 0.35)} end={L(s, 5, 0)} align="center" size={42} color={C.muted}>4 and 5 share no factor</Lbl>
      {[9, 18, 27, 36, 45].map((n, i) => <Pk key={n} x={250 + i * 230} y={738} start={L(s, 5, 0.25 + i * 0.1)} t={String(n)} color={C.blue} />)}
      <Ab x={1470} y={738} start={L(s, 5, 0.75)} align="center" style={{ fontSize: 52, fontWeight: 900, color: GREY, textDecoration: 'line-through', padding: '4px 26px' }}>54</Ab>
    </>
  );
};

// ============================================================ sol1-78
export const Sol78: SceneComponent = ({ scene: s }) => (
  <>
    <Bal
      fx={[{ v: 78, t: L(s, 0, 0.05), chip: '78' }]}
      brk={[{ a: 72, b: 78, t: '6 below', color: PUR, start: L(s, 0, 0.3), end: L(s, 2, 0) }, { a: 78, b: 81, t: '3 above', color: GRN, start: L(s, 0, 0.65), end: L(s, 2, 0) }]}
      B={ds(1, L(s, 1, 0.3))} G={ds(2, L(s, 1, 0.45), 12)}
    />
    <Cases start={ON} res={{ 1: L(s, 2, 0.85) }} done={[0]} lit={1} />
    <TexAt x={960} y={722} start={L(s, 0, 0.75)} end={L(s, 1, 0)} tex="6b = 3g" size={76} align="center" />
    <TexAt x={560} y={722} start={L(s, 1, 0.1)} end={L(s, 1, 0.62)} tex="g = 2b" size={72} align="center" />
    <TexAt x={1360} y={722} start={L(s, 1, 0.35)} end={L(s, 1, 0.62)} tex="6 = 3 + 3" size={72} align="center" />
    <Card x={460} y={728} w={1000} start={L(s, 1, 0.65)} end={L(s, 2, 0)} style={{ fontSize: 52, padding: '6px 24px', textAlign: 'center' }}>1 boy + 2 girls = 3</Card>
    {Array.from({ length: 16 }, (_, i) => (
      <Chip key={i} x={175 + (i % 8) * 160} y={i < 8 ? 655 : 750} start={L(s, 2, 0.1 + i * 0.03)} color={C.blue} size={48} align="center">{3 * (i + 1)}</Chip>
    ))}
    <TexAt x={1620} y={715} start={L(s, 2, 0.6)} tex="48 \div 3 = 16" size={56} align="center" color={C.green} />
  </>
);

// ============================================================ sol1-rest
export const SolRest: SceneComponent = ({ scene: s }) => {
  const p2 = L(s, 2, 0);
  return (
    <>
      <Bal
        fx={[{ v: 79, t: L(s, 0, 0.05), chip: '79' }, { v: 80, t: L(s, 2, 0.05), chip: '80' }]}
        brk={[
          { a: 72, b: 79, t: '7 below', color: PUR, start: L(s, 0, 0.1), end: p2 },
          { a: 79, b: 81, t: '2 above', color: GRN, start: L(s, 0, 0.25), end: p2 },
          { a: 72, b: 80, t: '8 below', color: PUR, start: L(s, 2, 0.1) },
          { a: 80, b: 81, t: '1 above', color: GRN, start: L(s, 2, 0.3) },
        ]}
        B={[...ds(2, L(s, 0, 0.45), 12, p2), ...ds(1, L(s, 2, 0.5))]}
        G={[...ds(7, L(s, 0, 0.5), 8, p2), ...ds(8, L(s, 2, 0.55), 6)]}
      />
      <Cases start={ON} res={{ 2: L(s, 1, 0.7), 3: L(s, 3, 0.7) }} done={[0, 1]} lit={undefined} />
      <TexAt x={960} y={722} start={L(s, 0, 0.3)} end={L(s, 0, 0.62)} tex="7b = 2g" size={76} align="center" />
      <TexAt x={600} y={722} start={L(s, 0, 0.65)} end={L(s, 1, 0)} tex="2 \times 7 = 14" size={64} align="center" color={PUR} />
      <TexAt x={1320} y={722} start={L(s, 0, 0.8)} end={L(s, 1, 0)} tex="7 \times 2 = 14" size={64} align="center" color={GRN} />
      <TexAt x={960} y={722} start={L(s, 1, 0.2)} end={p2} tex="2 + 7 = 9" size={76} align="center" />
      <TexAt x={960} y={722} start={L(s, 2, 0.3)} end={L(s, 2, 0.62)} tex="8b = 1g" size={76} align="center" />
      <TexAt x={600} y={722} start={L(s, 2, 0.65)} end={L(s, 3, 0)} tex="1 \times 8 = 8" size={64} align="center" color={PUR} />
      <TexAt x={1320} y={722} start={L(s, 2, 0.8)} end={L(s, 3, 0)} tex="8 \times 1 = 8" size={64} align="center" color={GRN} />
      <TexAt x={960} y={722} start={L(s, 3, 0.15)} tex="1 + 8 = 9" size={76} align="center" />
    </>
  );
};

// ============================================================ sol1-answer
const PACKS = ['4 + 5 = 9', '1 + 2 = 3', '2 + 7 = 9', '1 + 8 = 9'];
export const SolAnswer: SceneComponent = ({ scene: s }) => (
  <>
    {[0, 1, 2, 3].map((i) => {
      const hot = [0.12, 0.38, 0.6, 0.8][i];
      return (
        <Card key={i} x={110 + i * 440} y={150} w={410} h={330} start={L(s, 0, 0.02 * i)} style={{ textAlign: 'center', padding: '16px 10px' }}>
          <div style={{ fontSize: 56, fontWeight: 900, color: C.muted }}>mean {77 + i}</div>
          <div style={{ fontSize: 46, marginTop: 14 }}>{PACKS[i]}</div>
          <div style={{ fontSize: 66, marginTop: 14, color: C.green, fontWeight: 900 }}>{[5, 16, 5, 5][i]} pairs</div>
          <Glow at={L(s, 0, hot)} />
        </Card>
      );
    })}
    <TexAt x={800} y={560} start={L(s, 1, 0.05)} tex="5 + 16 + 5 + 5\;\phantom{=\ 31}" size={84} align="center" color={C.green} />
    <TexAt x={800} y={560} start={L(s, 1, 0.65)} tex="\phantom{5 + 16 + 5 + 5\;}=\ 31" size={84} align="center" color={C.green} />
    <Answer x={1720} y={650} value="C" start={L(s, 1, 1)} chime={CHIME} />
  </>
);
const Glow: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const g = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - at) / 36)));
  return g > 0 ? <div style={{ position: 'absolute', inset: -6, borderRadius: 30, border: `8px solid ${C.amber}`, opacity: g }} /> : null;
};
