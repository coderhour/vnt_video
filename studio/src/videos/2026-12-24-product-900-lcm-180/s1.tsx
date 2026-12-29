import { useCurrentFrame } from 'remotion';
import { type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Chip, Choices5, Eq, F, GRN, MUT, QCard, TICK, Tx, VIO, Wanted, mk, pulse } from './kit';


export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w } = mk(scene);
  const bar = F(f, w(0, 'under'), 14);
  const num = F(f, w(0, 'one'), 10);
  return (
    <>
      <Wanted x={380} y={170} w={400} h={420} start={4}><span style={{ fontSize: 240 }}>?</span></Wanted>
      <Wanted x={1140} y={170} w={400} h={420} start={12}><span style={{ fontSize: 240 }}>?</span></Wanted>
      <div style={{ position: 'absolute', left: 380, top: 650, width: 1160, height: 100, borderRadius: 50, background: 'rgba(12,194,129,0.16)', border: `6px solid ${GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: GRN, opacity: bar, transform: `scaleX(${0.6 + 0.4 * bar})` }}>
        under <span style={{ opacity: num, marginLeft: 16 }}>100</span>
      </div>
    </>
  );
};

export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { L, w } = mk(scene);
  const hi = [F(f, w(1, 'product'), 18), F(f, w(2, 'least'), 18), F(f, w(2, 'less'), 18), F(f, w(3, 'sum'), 18)];
  const cs = [w(3, 'forty-five'), w(3, 'fifty-five'), w(3, 'sixty-five'), w(3, 'one'), w(3, 'two')];
  const ch = cs.map((s) => pulse(f, s, s + 30));
  void L;
  return (
    <>
      <QCard x={140} y={170} w={1640} size={56} hi={hi} start={-30} />
      <Choices5 x={190} y={560} size={64} glow={ch} start={-30} gap={30} />
    </>
  );
};

export const Asked: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  return (
    <>
      <QCard x={140} y={150} w={1640} size={48} hi={[0, 0, 0, 0]} start={-30} />
      <Choices5 x={190} y={360} size={48} start={-30} />
      <Eq x={160} y={470} parts={[['\\text{LCM} =', w(0, 'lcm')], ['\\text{smallest positive number both go into}', w(0, 'smallest')]]} size={52} />
      <Wanted x={160} y={590} w={260} h={200} start={w(1, 'we')}><span style={{ fontSize: 100, lineHeight: 1 }}>?</span></Wanted>
      <Wanted x={450} y={590} w={260} h={200} start={w(1, 'we') + 6}><span style={{ fontSize: 100, lineHeight: 1 }}>?</span></Wanted>
      <Chip x={760} y={590} start={w(1, 'product')} size={50} border={VIO}>product 900</Chip>
      <Chip x={1150} y={590} start={w(1, 'lcm')} size={50} border={VIO}>LCM 180</Chip>
      <Chip x={1457} y={590} start={w(1, 'size')} size={50} border={VIO}>both &lt; 100</Chip>
      <Chip x={760} y={710} start={w(1, 'sum')} size={56} bg={GRN} color="#fff">sum = ?</Chip>
    </>
  );
};

export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={140} y={130} w={1640} size={48} hi={[0, 0, 0, 0]} start={-30} />
    <Choices5 x={190} y={312} size={48} start={-30} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.78)', transformOrigin: '960px 620px' }}>
      <Countdown scene={scene} seconds={5} x={960} y={620} tick={TICK} />
    </div>
  </>
);
