import { useCurrentFrame } from 'remotion';
import { type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { AMB, Chip, Choices5, Cross, F, GRN, LCM, MUT, QCard, RED, TICK, Tx, VARIANT_Q, VIO, Eq, mk, pulse } from './kit';

export { VARIANT_Q };

const PAIRS: (string | null)[] = ['1 + 119', '2 + 118', '3 + 117', '…', null, '…', '60 + 60'];

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w } = mk(scene);
  const t0 = w(0, 'sixty', 0, 0.1);
  const grey = F(f, w(0, 'just', 0, 0.6), 12);
  let chipN = 0;
  return (
    <>
      <Eq x={640} y={170} size={116} parts={[['? + ? =', w(0, 'add', 0, 0.3)], ['120', w(0, 'one', 0, 0.4)]]} />
      <div style={{ position: 'absolute', left: 110, top: 400, display: 'flex', gap: 22, alignItems: 'center' }}>
        {PAIRS.map((p, i) => {
          if (p === '…') return <div key={i} style={{ fontSize: 64, fontWeight: 900, color: MUT, opacity: F(f, t0 + i * 6, 10) }}>…</div>;
          const n = chipN++;
          const o = F(f, t0 + i * 6, 12);
          if (p === null) {
            const gl = F(f, w(0, 'just', 0, 0.6) + 6, 12);
            return (
              <div key={i} style={{ opacity: o, background: '#fff', borderRadius: 24, padding: '8px 30px', fontSize: 52, fontWeight: 900, color: VIO, border: `5px dashed ${VIO}`, boxShadow: gl > 0 ? `0 0 0 ${10 * gl}px rgba(12,194,129,${0.55 * gl})` : undefined, transform: `scale(${1 + 0.08 * gl})` }}>
                ? + ?
              </div>
            );
          }
          return (
            <div key={i} style={{ opacity: o, position: 'relative', background: grey > 0.5 ? '#ececf1' : '#fff', color: grey > 0.5 ? MUT : C.ink, borderRadius: 24, padding: '8px 30px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
              {p}
              {grey > 0.5 && <div style={{ position: 'absolute', right: -12, top: -16, opacity: grey }}><Cross size={44} /></div>}
              <span style={{ display: 'none' }}>{n}</span>
            </div>
          );
        })}
      </div>
      <Chip x={300} y={560} start={t0} size={48} color={VIO}>60 pairs</Chip>
      <Eq x={300} y={700} start={w(0, 'passes', 0, 0.8)} tex={`${LCM} = (\\text{greatest common factor})^2`} size={54} box edge={GRN} />
    </>
  );
};

export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { L, w } = mk(scene);
  const hi = [F(f, L(1, 0.1), 18), F(f, L(2, 0), 18), F(f, w(2, 'what', 0, 0.7), 18)];
  const ch = ['a', 'b', 'c'].map((k) => pulse(f, w(3, k, 0, 0.3), w(3, k, 0, 0.3) + 30));
  const ch2 = ['d', 'e'].map((k) => pulse(f, w(4, k, 0, 0.3), w(4, k, 0, 0.3) + 30));
  void AMB;
  return (
    <>
      <QCard x={140} y={170} w={1640} size={56} hi={hi} start={-30} />
      <Choices5 x={190} y={560} size={64} glow={[...ch, ...ch2]} start={-30} gap={30} />
    </>
  );
};

export const Asked: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  return (
    <>
      <QCard x={140} y={150} w={1640} size={40} start={-30} />
      <Choices5 x={190} y={350} size={42} start={-30} />
      <Chip x={200} y={560} start={w(0, 'nineteen', 0, 0.3)} size={56}>1 + 119</Chip>
      <Chip x={560} y={560} start={w(0, 'eighteen', 0, 0.5)} size={56}>2 + 118</Chip>
      <Tx x={900} y={560} start={w(0, 'up', 0, 0.7)} size={64} weight={900} color={MUT} w={120}>…</Tx>
      <Chip x={1050} y={560} start={w(0, 'sixty', 1, 0.9)} size={56}>60 + 60</Chip>
      <Chip x={700} y={700} start={w(0, 'sixty', 0, 0.2)} size={52} color={VIO}>60 pairs</Chip>
    </>
  );
};

export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={140} y={130} w={1640} size={40} start={-30} />
    <Choices5 x={190} y={300} size={44} start={-30} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.78)', transformOrigin: '960px 620px' }}>
      <Countdown scene={scene} seconds={5} x={960} y={620} tick={TICK} />
    </div>
  </>
);
void RED;
