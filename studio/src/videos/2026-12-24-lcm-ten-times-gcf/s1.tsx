import { useCurrentFrame } from 'remotion';
import { type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Chip, Choices5, Eq, F, GRN, QCard, TICK, Verdict, VIO, mk, pulse } from './kit';

const Tile: React.FC<{ x: number; start: number }> = ({ x, start }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: 420, width: 240, height: 220, borderRadius: 40, border: `8px dashed ${VIO}`, background: '#fff', color: VIO, fontSize: 150, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * 30}px)` }}>?</div>
  );
};

const Big: React.FC<{ x: number; y: number; start: number; size: number; color?: string; children: React.ReactNode }> = ({ x, y, start, size, color = C.ink, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: 200, textAlign: 'center', fontSize: size, fontWeight: 900, color, opacity: F(f, start, 12) }}>{children}</div>;
};

export const Intro: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  const t = w(0, 'two');
  return (
    <>
      <Big x={860} y={140} start={-30} size={170}>99</Big>
      <Tile x={390} start={t} />
      <Big x={660} y={460} start={t} size={100}>+</Big>
      <Tile x={890} start={w(0, 'secret')} />
      <Big x={1160} y={460} start={w(0, 'secret')} size={100}>=</Big>
      <Big x={1350} y={460} start={w(0, 'numbers')} size={110}>99</Big>
      <Chip x={700} y={720} start={w(0, 'product')} size={64} color={GRN} border={GRN}>product = ?</Chip>
    </>
  );
};

export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { L, w } = mk(scene);
  const hi = [F(f, L(1, 0.1), 18), F(f, L(2, 0), 18), F(f, w(2, 'what'), 18)];
  const glow = ['a', 'b', 'c', 'd', 'e'].map((k) => pulse(f, w(3, k), w(3, k) + 40));
  return (
    <>
      <QCard x={140} y={180} w={1640} size={60} hi={hi} start={-30} />
      <Choices5 x={190} y={600} size={64} glow={glow} start={-30} gap={30} />
    </>
  );
};

const Card: React.FC = () => (
  <>
    <QCard x={140} y={130} w={1640} size={48} start={-30} />
    <Choices5 x={190} y={370} size={50} start={-30} />
  </>
);

export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w } = mk(scene);
  return (
    <>
      <Card />
      <Eq x={300} y={525} parts={[['33', w(0, 'thirty')], ['+ \\, 66', w(0, 'sixty')], ['= 99', w(0, 'ninety')]]} size={64} />
      <Chip x={900} y={525} start={w(0, 'greatest')} size={48} color={GRN} border={GRN}>greatest common factor 33</Chip>
      <Chip x={300} y={640} start={w(1, 'multiple')} size={48}>
        least common multiple
        <span style={{ opacity: F(f, w(1, 'sixty'), 10) }}>66</span>
        <span style={{ opacity: F(f, w(1, 'only'), 10) }}>= 2 × 33</span>
      </Chip>
      <Verdict x={1300} y={640} start={w(1, 'we')}>need 10 ×</Verdict>
    </>
  );
};

export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.72)', transformOrigin: '960px 670px' }}>
      <Countdown scene={scene} seconds={5} x={960} y={670} tick={TICK} />
    </div>
  </>
);
