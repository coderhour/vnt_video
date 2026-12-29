import { useCurrentFrame } from 'remotion';
import { type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Chip, Choices5, Eq, F, GRN, QCard, Stamp, TICK, Tile, Tx, mk, pulse } from './kit';

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w } = mk(scene);
  const t = (s: number) => F(f, s, 12);
  const gl = pulse(f, w(0, 'what'), w(0, 'what') + 40);
  return (
    <div style={{ position: 'absolute', left: 430, top: 300, display: 'flex', alignItems: 'center', gap: 36 }}>
      <div style={{ opacity: t(w(0, 'two')) }}><Tile size={200} glow={gl} /></div>
      <div style={{ fontSize: 110, fontWeight: 900, opacity: t(w(0, 'multiply')) }}>×</div>
      <div style={{ opacity: t(w(0, 'numbers')) }}><Tile size={270} glow={gl} /></div>
      <div style={{ fontSize: 120, fontWeight: 900, opacity: t(w(0, 'thousand')), whiteSpace: 'nowrap' }}>= 1200</div>
    </div>
  );
};

export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { L, w } = mk(scene);
  const hi = [F(f, w(1, 'product'), 18), F(f, L(2, 0), 18), F(f, L(3, 0), 18)];
  const ch = ['a', 'b', 'c'].map((k) => pulse(f, w(4, k), w(4, k) + 30));
  const ch2 = ['d', 'e'].map((k) => pulse(f, w(4, k), w(4, k) + 30));
  const gl = pulse(f, w(3, 'larger'), w(3, 'larger') + 50);
  return (
    <>
      <QCard x={140} y={170} w={1640} size={56} hi={hi} start={-30} />
      <Choices5 x={190} y={560} size={64} glow={[...ch, ...ch2]} start={-30} gap={30} />
      <div style={{ position: 'absolute', left: 190, top: 710, display: 'flex', alignItems: 'center', gap: 22, opacity: F(f, w(1, 'product'), 12) }}>
        <Tile size={110} />
        <span style={{ fontSize: 64, fontWeight: 900 }}>×</span>
        <div style={{ opacity: 1 }}><Tile size={110} glow={gl} /></div>
        <span style={{ fontSize: 64, fontWeight: 900, opacity: F(f, w(1, 'thousand'), 10), whiteSpace: 'nowrap' }}>= 1200</span>
      </div>
      <Chip x={800} y={724} start={w(2, 'ten')} size={50} color={GRN} border={GRN}>greatest common factor = 10</Chip>
    </>
  );
};

export const Asked: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  return (
    <>
      <QCard x={90} y={140} w={1740} size={48} start={-30} />
      <Choices5 x={190} y={340} size={48} start={-30} />
      <Stamp x={120} y={450} n={0} start={w(0, 'clue')} />
      <Stamp x={120} y={560} n={1} start={w(1, 'clue')} />
      <Stamp x={120} y={670} n={2} start={w(2, 'clue')} />
      <Eq x={1000} y={460} start={w(0, 'multiply')} tex={'{?} \\times {?} = 1200'} size={60} />
      <Tx x={1000} y={576} start={w(1, 'biggest')} size={48} w={850}>biggest shared factor</Tx>
      <Tx x={1000} y={686} start={w(2, 'smaller')} size={48} w={850}>smaller doesn't go evenly into larger</Tx>
    </>
  );
};

export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={140} w={1740} size={48} start={-30} />
    <Choices5 x={190} y={325} size={48} start={-30} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.78)', transformOrigin: '960px 640px' }}>
      <Countdown scene={scene} seconds={5} x={960} y={640} tick={TICK} />
    </div>
  </>
);
