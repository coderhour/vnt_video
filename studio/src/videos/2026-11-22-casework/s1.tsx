import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { BrandMark } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import {
  CASE, Clock, DemoGrid, GreenPill, StepsCard, SplitLines, CaseCard, At, clockWidth, Tex,
} from './kit';
import { Chime, Eq, F, Mk, Say, Tag, VIO, win } from './parts';

const pad2 = (n: number) => String(n).padStart(2, '0');

// ---------------------------------------------------------------- intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const t1 = L(1, 0.04);
  const t1e = L(1, 0.72);
  const roll = ease(f, t1, t1e - t1);
  const rolling = f >= t1 && f < t1e;
  const m = Math.min(1439, Math.floor(roll * 1440));
  const text = f < t1 ? '12:34' : `${pad2(Math.floor(m / 60))}:${pad2(m % 60)}`;
  const stair = f < t1 ? 30 * ease(f, 0, 16) : 0;
  const size = 220;
  const cx = (1920 - clockWidth(size)) / 2;
  const clockO = 1 - ease(f, L(2, 0), 10);
  const counter = f >= t1 ? Math.min(1440, m + 1) : 0;
  const titleO = F(f, L(3, 0.0), 14);
  return (
    <>
      <Say x={960} y={168} w={900} align="center" start={L(0, 0.25)} out={L(2, 0)} size={56} color={VIO} weight={900}>24-hour clock</Say>
      <Clock x={cx} y={250} text={text} size={size} stair={stair} blur={rolling ? 5 : 0} o={clockO} />
      {f >= t1 && clockO > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 640, textAlign: 'center', fontSize: 84, fontWeight: 900, opacity: clockO * ease(f, t1, 8), color: C.ink }}>
          <span style={{ color: VIO, display: 'inline-block', minWidth: 190, textAlign: 'right' }}>{counter}</span> minutes
        </div>
      )}
      {/* Hi, I'm Vantee. */}
      <Say x={960} y={190} w={1200} align="center" start={L(2, 0)} out={L(3, 0)} size={110} color={C.ink} weight={900}>Hi!</Say>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 380, display: 'flex', justifyContent: 'center', opacity: ease(f, L(2, 0.05), 12) * (1 - ease(f, L(3, 0), 10)), transform: `scale(${pop(f, L(2, 0.05))})` }}>
        <BrandMark size={150} />
      </div>
      {/* title card */}
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 250, textAlign: 'center', opacity: titleO, transform: `translateY(${(1 - titleO) * 30}px)` }}>
        <div style={{ fontSize: 190, fontWeight: 900, color: VIO, lineHeight: 1.1 }}>Casework</div>
        <div style={{ fontSize: 84, fontWeight: 800, color: C.ink, marginTop: 30 }}>
          <span style={{ color: CASE[0] }}>split</span> → <span style={{ color: CASE[2] }}>count</span> → <span style={{ color: CASE[3] }}>add</span>
        </div>
      </div>
    </>
  );
};

// ---------------------------------------------------------------- signals
const SIG = [
  { pre: '…the first digit ', mark: "can't be 0", post: '…', tag: 'a different rule' },
  { pre: '…the sum of ', mark: 'all the different possible', post: ' sizes…', tag: 'all the possible values' },
  { pre: '…the ', mark: 'first digit', post: ' is 0, 1 or 2…', tag: 'deciding feature' },
];
export const Signals: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      {SIG.map((s, i) => {
        const y = 150 + i * 240;
        const st = L(i, 0);
        const p = ease(f, st, 14);
        return (
          <div key={i} style={{ position: 'absolute', left: 120, top: y, width: 1680, height: 200, opacity: p, transform: `translateY(${(1 - p) * 30}px)`, background: C.card, borderRadius: 28, boxShadow: '0 6px 22px rgba(30,40,80,0.1)' }}>
            <div style={{ position: 'absolute', left: 30, top: 50, width: 100, height: 100, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
            <div style={{ position: 'absolute', left: 170, top: 24, fontSize: 62, fontWeight: 600, whiteSpace: 'nowrap' }}>
              {s.pre}
              <Mark on={st + 24}>{s.mark}</Mark>
              {s.post}
            </div>
            <div style={{ position: 'absolute', left: 170, top: 118, opacity: ease(f, st + 44, 10), transform: `translateY(${(1 - ease(f, st + 44, 10)) * 10}px)` }}>
              <div style={{ background: i === 2 ? CASE[0] : '#fff', color: i === 2 ? '#fff' : CASE[1], border: `4px solid ${i === 2 ? CASE[0] : CASE[1]}`, borderRadius: 999, padding: '0 24px', fontSize: 42, fontWeight: 900 }}>{s.tag}</div>
            </div>
          </div>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- steps
export const Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const starts = [L(0, 0.12), L(0, 0.55), L(1, 0.05), L(1, 0.55)];
  const CX = [1285, 1525, 1765];
  const counts = ['2', '3', '4'];
  return (
    <>
      <StepsCard x={90} y={140} w={980} size={60} starts={starts} title o={F(f, 0, 12)} />
      {/* the split, drawn once for step two */}
      <Tag x={1520} y={170} center start={L(0, 0.58)} color={VIO} size={44}>one big count</Tag>
      <Stage>
        <SplitLines from={[1520, 250]} to={CX.map((x) => [x, 330])} start={L(0, 0.68)} dur={22} />
      </Stage>
      {CX.map((x, i) => (
        <CaseCard key={i} x={x - 105} y={330} w={210} h={200} color={CASE[i]} label={`Case ${i + 1}`} labelSize={34} start={L(0, 0.76 + 0.05 * i)}>
          <At x={0} y={110} w={210} center o={F(f, L(1, 0.1 + 0.1 * i), 8)}>
            <div style={{ display: 'inline-block', transform: `scale(${pop(f, L(1, 0.1 + 0.1 * i))})` }}>
              <GreenPill>{counts[i]}</GreenPill>
            </div>
          </At>
        </CaseCard>
      ))}
      <div style={{ position: 'absolute', left: 1180, width: 680, top: 590, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
        {['2', '+3', '+4'].map((s, i) => (
          <span key={i} style={{ opacity: ease(f, L(1, 0.6 + 0.08 * i), 8) }}><Tex tex={s} size={72} /></span>
        ))}
        <span style={{ opacity: ease(f, L(1, 0.85), 8) }}><Tex tex="=9" size={72} color={C.green} /></span>
      </div>
    </>
  );
};

// ---------------------------------------------------------------- demo
const ROWT = (L: (i: number, t?: number) => number) => (t: number) => {
  if (t === 1) return L(2, 0.75);
  if (t === 2) return L(3, 0.62);
  return L(4, 0.28 + 0.095 * (t - 3));
};
export const DEMO_Q = 'How many two-digit numbers have digits that add up to 10 or more?';

export const Demo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const rt = ROWT(L);
  const sumParts: [string, number][] = [
    ['1', rt(1) + 8],
    ['+2', rt(2) + 8],
    ['+3', rt(3) + 8],
    ['+\\cdots', rt(5) + 4],
    ['+9', rt(9) + 8],
  ];
  const big = pop(f, L(5, 0.78));
  const hi = win(f, L(1, 0.08), L(2, 0.0), 10);
  return (
    <>
      <Stage>
        <DemoGrid o={F(f, L(0, 0.55), 14)} greenT={rt} countT={(t) => rt(t) + 6} labelHi={hi} />
      </Stage>
      <div style={{ position: 'absolute', left: 1060, top: 130, width: 470, boxSizing: 'border-box', background: C.card, borderRadius: 22, padding: '14px 24px', fontSize: 36, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', ...fadeUp(f, L(0, 0.1), 12) }}>{DEMO_Q}</div>
      <StepsCard x={1560} y={130} w={330} size={28} rowH={72} starts={[0, 0, 0, 0]} />
      <Tag x={1060} y={480} start={L(1, 0.3)} color={VIO} size={38} outline>deciding feature: tens digit</Tag>
      {/* the staircase counts add up term by term */}
      <div style={{ position: 'absolute', left: 1060, top: 580, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
        {sumParts.map(([tex, s], i) => (
          <span key={i} style={{ opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 8)) * 16}px)` }}>
            <Tex tex={tex} size={72} />
          </span>
        ))}
        <span style={{ opacity: ease(f, L(5, 0.78), 6), marginLeft: 8, display: 'inline-block', transform: `scale(${0.7 + 0.3 * big})` }}>
          <Tex tex="=\;45" size={88} color={C.green} />
        </span>
      </div>
      <Chime at={L(5, 0.9)} />
    </>
  );
};

// ---------------------------------------------------------------- safe
export const Safe: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const fl = (t: number) => {
    const a = L(0, 0.2 + 0.075 * (t - 1));
    return ease(f, a, 5) * (1 - ease(f, a + 14, 10));
  };
  return (
    <>
      <Stage>
        <DemoGrid greenT={() => -200} countT={() => -200} flash={fl} />
      </Stage>
      <Say x={1060} y={150} w={820} start={L(0, 0.08)} size={56} color={VIO} weight={900}>every number has exactly one tens digit</Say>
      <Say x={1060} y={400} w={780} start={L(1, 0.1)} size={56} color={C.ink} weight={900}>no number missed,<br />none counted twice</Say>
      <Mk x={1060} y={600} ok start={L(1, 0.4)} size={84} />
    </>
  );
};

void [range, CaseCard, CASE];
