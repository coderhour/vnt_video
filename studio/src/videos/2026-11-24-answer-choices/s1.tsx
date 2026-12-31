import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { BrandMark } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import { Age, Bench, Lab, OR, Q, RED, Row, VIO } from './kit';
import { Chime, Eq, EqSplit, F, Mk, Say, Tag, wordsOf } from './parts';

export const CH_MAIN = ['60', '71', '72', '82', '93'];

// ---------------------------------------------------------------- intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = wordsOf(scene);
  const out = 1 - ease(f, L(2, 0), 10);
  const bad = ease(f, w(1, "don't need algebra"), 10);
  const row = w(1, 'one idea');
  return (
    <>
      <div style={{ opacity: out }}>
        <Age x={250} y={140} name="Grandpa" v="??" color={VIO} />
        <Age x={1190} y={140} name="Grandson" v="??" color={OR} />
        <Say x={960} y={170} w={460} align="center" start={0} size={110} color={C.ink} weight={900}>⇄</Say>
        <Say x={960} y={300} w={460} align="center" start={w(0, 'digits swapped')} size={48} color={VIO} weight={900}>swap digits</Say>
        <Tag x={700} y={420} center start={w(0, 'fifty-four')} color={VIO} size={52}>+54 years</Tag>
        <Tag x={1230} y={420} center start={w(1, 'four times')} color={OR} size={52}>next year: ×4</Tag>
        <div style={{ opacity: 1 - ease(f, row - 6, 8) }}>
          <Eq x={540} y={545} start={w(1, 'how old')} size={56} tex="10a+b-(10b+a)=54" />
          <Eq x={540} y={630} start={w(1, 'is grandpa')} size={56} tex="10a+b+1=4(10b+a+1)" />
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
            {bad > 0 && <line x1={520} y1={690} x2={520 + 880 * bad} y2={690 - 140 * bad} stroke={RED} strokeWidth={14} strokeLinecap="round" />}
          </svg>
        </div>
        <div style={{ transform: `translateY(${(1 - ease(f, row, 14)) * 120}px)` }}>
          <Row y={580} items={CH_MAIN.map((v, i) => ({ v, show: row + 3 * i }))} sound={false} />
        </div>
      </div>
      <Say x={960} y={190} w={1200} align="center" start={L(2, 0)} out={L(3, 0)} size={110} color={C.ink} weight={900}>Hi!</Say>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 380, display: 'flex', justifyContent: 'center', opacity: ease(f, L(2, 0.05), 12) * (1 - ease(f, L(3, 0), 10)), transform: `scale(${pop(f, L(2, 0.05))})` }}>
        <BrandMark size={150} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 280, textAlign: 'center', opacity: F(f, L(3, 0), 14), transform: `translateY(${(1 - F(f, L(3, 0), 14)) * 30}px)` }}>
        <div style={{ fontSize: 130, fontWeight: 900, color: VIO, lineHeight: 1.1 }}>Use the Answer Choices</div>
        <div style={{ fontSize: 84, fontWeight: 800, color: C.ink, marginTop: 40 }}>
          <span style={{ color: RED }}>cross out</span> → <span style={{ color: VIO }}>test</span> → <span style={{ color: OR }}>move</span>
        </div>
      </div>
    </>
  );
};

// ---------------------------------------------------------------- signals
const SIG = [
  { pre: '', mark: 'Which of these', post: ' numbers is in the list?', tag: 'test them, or cross some out' },
  { pre: 'How old is ', mark: 'Ana', post: ' now?', tag: 'plug in each choice:' },
  { pre: '…she has ', mark: '1 egg left', post: '. How many at the start?', tag: 'work backward from the end' },
];
export const Signals: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = wordsOf(scene);
  const mark = [w(0, 'which of these'), w(1, 'one hidden number'), w(2, 'how it ends')];
  const tag = [w(0, 'then test'), w(1, 'plug them in'), w(2, 'work backward')];
  const nums = w(1, 'five numbers');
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
              <Mark on={mark[i]}>{s.mark}</Mark>
              {s.post}
            </div>
            <div style={{ position: 'absolute', left: 170, top: 118, display: 'flex', gap: 14, alignItems: 'center' }}>
              <div style={{ opacity: ease(f, tag[i], 10), background: i === 2 ? OR : '#fff', color: i === 2 ? '#fff' : VIO, border: `4px solid ${i === 2 ? OR : VIO}`, borderRadius: 999, padding: '0 24px', fontSize: 48, fontWeight: 900 }}>{s.tag}</div>
              {i === 1 && ['5', '12', '14', '15', '20'].map((v) => <div key={v} style={{ opacity: ease(f, nums, 10), background: '#eef0f6', borderRadius: 14, padding: '0 18px', fontSize: 48, fontWeight: 900 }}>{v}</div>)}
            </div>
          </div>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- steps
const STEP_TXT = ['Read the 5 choices', 'Cross out what breaks a rule', 'Test the middle choice', 'Too big or too small? Move and test again'];
export const Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = wordsOf(scene);
  const starts = [w(0, 'read the five'), w(0, 'cross out'), w(1, 'test the middle'), w(1, 'too big')];
  const small = w(1, 'too small');
  return (
    <>
      <div style={{ position: 'absolute', left: 90, top: 130, width: 860, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '16px 36px', boxShadow: '0 8px 28px rgba(30,40,80,0.1)', ...fadeUp(f, 0, 12) }}>
        {STEP_TXT.map((s, i) => (
          <div key={i} style={{ ...fadeUp(f, starts[i], 12), display: 'flex', alignItems: 'center', gap: 26, minHeight: 150 }}>
            <div style={{ flex: 'none', width: 80, height: 80, borderRadius: '50%', background: i === 1 ? RED : i === 2 ? VIO : i === 3 ? OR : C.primary, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
            <div style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.15, textWrap: 'balance' }}>{s}</div>
          </div>
        ))}
      </div>
      <Row
        x0={1000} w={168} gap={6} h={130} size={64} y={250}
        items={['10', '20', '30', '40', '50'].map((v, i) => ({ v, show: starts[0] + 3 * i, cross: i === 0 ? starts[1] : undefined, tags: i === 0 ? [{ t: 'out', at: starts[1] + 6 }] : undefined }))}
        sel={[[starts[2], 2], [w(1, 'move that way'), 3]]}
      />
      <Lab x={1000} y={440} w={864} start={starts[2] + 6} out={small - 8} color={VIO}>test the middle</Lab>
      <Lab x={1000} y={440} w={864} start={small} color={OR}>too small → move ▶</Lab>
    </>
  );
};

// ---------------------------------------------------------------- demo
export const DEMO_CH = ['5', '12', '14', '15', '20'];
export const Demo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = wordsOf(scene);
  const big = w(5, 'too big'); // the first test stays on the bench until "too big"
  const o1 = big - 10;
  const is15 = w(7, 'ana is');
  return (
    <>
      <Q start={L(0, 0.1)}>Ana + dad = 50. Ten years ago, dad = 5 × Ana. How old is Ana now?</Q>
      <Row
        y={270}
        items={DEMO_CH.map((v, i) => ({
          v,
          show: L(0, 0.8) + 3 * i,
          cross: [w(2, 'is out', 1), w(7, 'fourteen times'), w(4, 'too many') + 6, undefined, w(7, 'only twice')][i],
          green: i === 3 ? w(6, 'it fits') + 4 : undefined,
          tags: [
            [{ t: '10 years ago:', at: w(2, 'ten years ago') }, { t: '−5', at: w(2, 'minus five') }],
            [{ t: '28 ÷ 2', at: w(7, 'twelve') }, { t: '14 times', at: w(7, 'fourteen times') }],
            [{ t: 'too many', at: w(4, 'too many') }],
            [],
            [{ t: '20 ÷ 10', at: w(7, 'twenty') }, { t: 'only 2 times', at: w(7, 'only twice') }],
          ][i],
        }))}
        sel={[[w(3, 'middle choice'), 2], [w(5, 'move up'), 3]]}
        selOff={L(7, 0)}
      />
      <Bench y={548} h={278} start={L(3, 0)} out={L(7, 0)} />
      {/* test 1: 14 */}
      <EqSplit x={285} y={562} start={w(3, 'fourteen')} start2={w(3, 'thirty-six')} out={o1} left="\text{Ana }14,\ \text{dad }50-14" right="{}=36" />
      <EqSplit x={285} y={646} start={w(4, 'four')} start2={w(4, 'and twenty-six', 1)} out={o1} left="\text{10 years ago: }4" right="\text{ and }26" />
      <EqSplit x={285} y={730} start={w(4, 'twenty-six is')} start2={w(4, 'six and a half')} out={o1} left="26\div4" right="{}=6.5" />
      <Mk x={700} y={738} ok={false} start={w(4, 'too many')} out={o1} />
      <Say x={780} y={734} w={700} start={w(4, 'too many')} out={o1} size={52} color={RED} weight={900}>need 5 times</Say>
      {/* move up */}
      <Say x={285} y={690} w={1300} start={big} out={L(6, 0)} size={60} color={OR} weight={900}>dad's share too big → Ana is older ▶</Say>
      {/* test 2: 15 */}
      <Eq x={285} y={562} start={w(5, 'fifteen')} out={L(7, 0)} tex="\text{Ana }15,\ \text{dad }50-15=35" />
      <EqSplit x={285} y={646} start={w(6, 'five and')} start2={w(6, 'and twenty-five', 1)} out={L(7, 0)} left="\text{10 years ago: }5" right="\text{ and }25" />
      <EqSplit x={285} y={730} start={w(6, 'twenty-five is')} start2={w(6, 'five times five')} out={L(7, 0)} left="25" right="{}=5\times5" />
      <Mk x={700} y={738} ok start={w(6, 'it fits')} out={L(7, 0)} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 620, textAlign: 'center', opacity: ease(f, is15, 8), transform: `scale(${0.7 + 0.3 * pop(f, is15)})` }}>
        <span style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '4px 60px', fontSize: 100, fontWeight: 900 }}>Ana is 15</span>
      </div>
    </>
  );
};

// ---------------------------------------------------------------- safe
export const Safe: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = wordsOf(scene);
  const br = ease(f, w(0, 'the right answer'), 16);
  const all = w(1, 'is the answer');
  return (
    <>
      <Say x={960} y={140} w={1500} align="center" start={w(0, 'the right answer')} size={64} color={VIO} weight={900}>the answer is one of these 5</Say>
      <svg width={1920} height={400} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d="M 245 290 L 245 260 L 1675 260 L 1675 290" fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - br} opacity={br > 0 ? 1 : 0} />
      </svg>
      <Row y={310} items={DEMO_CH.map((v, i) => ({ v, show: 2 * i }))} sound={false} />
      {[w(1, 'fits every'), w(1, 'every fact', 1)].map((t, i) => (
        <div key={i}>
          <Say x={520} y={510 + i * 95} w={900} start={t} size={60} weight={800}>fits fact {i + 1}</Say>
          <Mk x={420} y={516 + i * 95} ok start={t} size={64} />
        </div>
      ))}
      <Say x={420} y={715} w={1300} start={all} size={64} color={C.green} weight={900}>fits EVERY fact → the answer</Say>
      <Chime at={all} v={0.2} />
    </>
  );
};
