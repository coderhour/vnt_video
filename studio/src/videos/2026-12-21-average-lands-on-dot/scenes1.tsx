import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Board, Card, ChoicePills, Chip, Friend, L, Lbl, Mk, NAVY, QuestionCard, RC, RED, Star, Sticky, SumCard, TICK, TexRow, gx, gy, tc, win } from './parts';

const STAR: [number, number] = [gx(2), gy(1)];

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = ease(f, L(scene, 1, 0.05), 24);
  const q = Math.sin((f / 30) * Math.PI * 2) * 6;
  const pts: [number, number, string][] = [[0, 0, 'A'], [4, 1, 'B'], [2, 2, 'C']];
  return (
    <>
      <Board />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {pts.map(([x, y], i) => (
          <line key={i} x1={gx(x)} y1={gy(y)} x2={gx(x) + (STAR[0] - gx(x)) * d} y2={gy(y) + (STAR[1] - gy(y)) * d} stroke={NAVY} strokeWidth={5} strokeDasharray="14 12" strokeLinecap="round" opacity={0.7} />
        ))}
      </svg>
      {pts.map(([x, y, l], i) => <Friend key={l} x={x} y={y} label={l} start={L(scene, 0, 0.12 + i * 0.18)} />)}
      <Star cx={STAR[0]} cy={STAR[1]} r={52} start={L(scene, 1, 0.45)} />
      {f >= L(scene, 1, 0.5) && <Lbl x={STAR[0]} y={STAR[1] - 30 + q * 0.5} w={100} align="center" size={60} start={L(scene, 1, 0.5)} color={RED} weight={900}>?</Lbl>}
      <Card x={950} y={270} w={800} start={L(scene, 0, 0.15)}>
        3 friends, 3 different posts
        <div style={{ fontSize: 44, color: C.muted, marginTop: 4 }}>in a 5 × 5 garden</div>
      </Card>
      <Card x={950} y={470} w={800} start={L(scene, 1, 0.25)} color="#f5b800">
        Average spot = ★ ?
        <div style={{ fontSize: 44, color: C.muted, marginTop: 4 }}>is it exactly on a post?</div>
      </Card>
    </>
  );
};

// ============================================================ question
const SX = 190, SY = 830, SS = 62;
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh = [L(scene, 4, 0.14), L(scene, 4, 0.4), L(scene, 4, 0.62), L(scene, 5, 0.14), L(scene, 5, 0.6)];
  const three: [number, number][] = [[0, 0], [4, 1], [2, 2]];
  const n3 = ease(f, L(scene, 1, 0.45), 10);
  return (
    <>
      <QuestionCard x={110} y={110} w={1700} size={50} hl={[L(scene, 0, 0.3), L(scene, 1, 0.3), L(scene, 2, 0.55)]} />
      <ChoicePills x={470} y={440} start={(i) => sh[i]} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {range(25).map((i) => {
          const x = Math.floor(i / 5), y = i % 5;
          const p = pop(f, L(scene, 0, 0.45) + i * 2, 30);
          const hit = three.some(([a, b]) => a === x && b === y);
          return <circle key={i} cx={SX + SS * x} cy={SY - SS * y} r={(hit && n3 > 0 ? 17 : 11) * p} fill={hit && n3 > 0 ? NAVY : C.ink} />;
        })}
      </svg>
      <TexRow x={560} y={580} tex={'\\bar{x}=\\dfrac{x_1+x_2+x_3}{3}'} size={60} start={L(scene, 2, 0.35)} />
      <TexRow x={1180} y={580} tex={'\\bar{y}=\\dfrac{y_1+y_2+y_3}{3}'} size={60} start={L(scene, 2, 0.6)} />
      <Chip x={560} y={750} start={L(scene, 2, 0.75)} color={C.green} size={48}>both whole numbers?</Chip>
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const star = win(f, 0, L(scene, 1, 0.66));
  const moveT = L(scene, 1, 0.66);
  const t1 = L(scene, 1, 0.3), t2 = L(scene, 1, 0.5);
  return (
    <>
      <Board />
      <Friend x={0} y={0} label="A" />
      <Friend x={4} y={1} label="B" />
      <Friend x={2} y={2} label="C" to={[2, 3]} moveT={moveT} />
      {star > 0 && <Star cx={STAR[0]} cy={STAR[1]} r={36} start={-999} end={moveT} />}
      <Chip x={950} y={140} start={L(scene, 0, 0.1)} color={C.ink} size={46}>group of 3 · order doesn't matter</Chip>
      <TexRow x={950} y={236} tex={'\\{A, B, C\\} = \\{C, A, B\\}'} size={58} start={L(scene, 0, 0.4)} />
      <Card x={950} y={340} w={880} size={44} start={L(scene, 1, 0.08)} color={C.violet}>sum of x and sum of y: multiples of 3</Card>
      <TexRow x={950} y={470} tex={`x:\\ 0+4+2=6 \\to 6\\div 3=2`} size={50} start={t1} />
      <Mk x={1772} y={484} ok start={t1 + 18} size={58} />
      <TexRow x={950} y={580} tex={`y:\\ 0+1+2=3 \\to 3\\div 3=1`} size={50} start={t2} end={moveT} />
      <Mk x={1772} y={594} ok start={t2 + 18} size={58} end={moveT} />
      <TexRow x={950} y={580} tex={`y:\\ 0+1+3=4 \\to 4\\div 3`} size={50} color={RED} start={moveT + 14} />
      <Mk x={1772} y={594} ok={false} start={moveT + 30} size={58} />
      <Lbl x={950} y={690} start={moveT + 30} color={RED} size={44}>C moved to (2, 3): not whole</Lbl>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={110} y={110} w={1180} size={42} />
    <ChoicePills x={110} y={500} start={() => 0} always size={44} gap={16} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-rule
export const Rule: SceneComponent = ({ scene }) => {
  const tags = [0, 1, 2, 3, 4].map((i) => L(scene, 1, 0.12 + i * 0.16));
  const same: [string, number][] = [[`${tc(0, '0')}+${tc(0, '0')}+${tc(0, '0')}`, 0], [`${tc(1, '1')}+${tc(1, '1')}+${tc(1, '1')}`, 1], [`${tc(2, '2')}+${tc(2, '2')}+${tc(2, '2')}`, 2]];
  const two: [string, number, number][] = [
    [`${tc(0, '0')}+${tc(0, '0')}+${tc(1, '1')}=1`, 0, 0], [`${tc(0, '0')}+${tc(0, '0')}+${tc(2, '2')}=2`, 1, 0],
    [`${tc(1, '1')}+${tc(1, '1')}+${tc(0, '0')}=2`, 2, 0], [`${tc(1, '1')}+${tc(1, '1')}+${tc(2, '2')}=4`, 0, 1],
    [`${tc(2, '2')}+${tc(2, '2')}+${tc(0, '0')}=4`, 1, 1], [`${tc(2, '2')}+${tc(2, '2')}+${tc(1, '1')}=5`, 2, 1],
  ];
  return (
    <>
      <Board tags={tags} />
      <Chip x={950} y={130} start={L(scene, 0, 0.15)} color={C.violet} solid size={44}>remainder ÷ 3</Chip>
      <Lbl x={950} y={250} start={L(scene, 2, 0.05)} color={C.green} size={40}>all same ✓</Lbl>
      {same.map(([t, i]) => <SumCard key={i} x={950 + i * 300} y={296} w={280} tex={t} color={C.green} start={L(scene, 2, 0.12 + i * 0.12)} />)}
      <SumCard x={950} y={398} w={400} tex={`${tc(0, '0')}+${tc(1, '1')}+${tc(2, '2')}=3`} color={C.green} start={L(scene, 2, 0.58)} />
      <Lbl x={1380} y={416} start={L(scene, 2, 0.62)} color={C.green} size={40}>all different ✓</Lbl>
      <Lbl x={950} y={520} start={L(scene, 3, 0.05)} color={RED} size={40}>two alike, one different ✗</Lbl>
      {two.map(([t], i) => { const c = Math.floor(i / 3), r = i % 3; return (
        <SumCard key={i} x={950 + c * 470} y={566 + r * 94} w={440} tex={t} color={RED} size={50} start={L(scene, 3, 0.1 + i * 0.07)} mark={i === 3 ? L(scene, 3, 0.62) : undefined} />
      ); })}
      <Sticky start={L(scene, 4, 0.15)} />
    </>
  );
};
void [RC, Tex];
