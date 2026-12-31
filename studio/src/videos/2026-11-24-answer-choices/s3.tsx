import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Bench, HArrow, Lab, OR, Q, RED, Row, Tex, VIO } from './kit';
import { Eq, EqSplit, Mk, Say, TICK, Tag, win, wordsOf } from './parts';
import { DEMO_CH } from './s1';

export const CH3 = ['60', '71', '72', '82', '93'];
const Q3 = "Grandpa's age has two digits. Swapped, they give his grandson's age. Grandpa is 54 years older. Next year he'll be exactly 4 times as old as his grandson. How old is Grandpa now?";

export const Ex3: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Q start={L(0, 0.1)}>{Q3}</Q>
      <Row y={430} items={CH3.map((v, i) => ({ v, show: L(0, 0.8) + 3 * i }))} sound={false} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Q x={100} w={1200}>{Q3}</Q>
    <Row y={500} x0={100} w={200} gap={14} h={130} size={72} items={CH3.map((v) => ({ v }))} sound={false} />
    <Countdown scene={scene} seconds={5} x={1560} y={390} tick={TICK} />
  </>
);

const Facts: React.FC<{ s1: number; s2: number; b: number }> = ({ s1, s2, b }) => (
  <>
    <Bench y={124} h={200} start={b} />
    <Say x={285} y={142} w={1350} start={s1} size={52} weight={800}><span style={{ color: VIO }}>Fact 1:</span> Grandpa is 54 years older</Say>
    <Say x={285} y={228} w={1350} start={s2} size={52} weight={800}><span style={{ color: VIO }}>Fact 2:</span> next year, Grandpa = 4 × grandson</Say>
  </>
);

// ----------------------------------------------------------------- ex3-cross
export const Ex3Cross: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = wordsOf(scene);
  const pairs: [number, string, number][] = [[0, '60 and 6', w(2, 'and six', 1)], [1, '71 and 17', w(2, 'and seventeen', 1)], [3, '82 and 28', w(2, 'and twenty-eight', 1)], [4, '93 and 39', w(2, 'and thirty-nine', 1)]];
  return (
    <>
      <Facts b={L(0, 0)} s1={6} s2={12} />
      <Row
        y={360}
        items={CH3.map((v, i) => {
          const p = pairs.find((q) => q[0] === i);
          return {
            v,
            cross: i === 2 ? w(1, 'out') : undefined,
            tags: i === 2
              ? [{ t: '72 and 27', at: w(1, 'twenty-seven'), c: C.ink }, { t: '45 apart', at: w(1, 'forty-five') }]
              : [{ t: p![1], at: p![2], c: C.ink }, { t: '54 apart ✓', at: w(2, 'fifty-four'), c: C.green }],
          };
        })}
      />
    </>
  );
};

// ----------------------------------------------------------------- ex3-test
export const Ex3Test: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = wordsOf(scene);
  const big = w(2, 'too big'); // the first test stays on the bench until "too big"
  const o1 = big - 10;
  const o2 = L(4, 0);
  return (
    <>
      <Facts b={-20} s1={-20} s2={-20} />
      <Row
        y={360}
        items={CH3.map((v, i) => ({
          v,
          cross: i === 2 ? -30 : i === 3 ? w(2, 'move down') - 14 : undefined,
          green: i === 1 ? w(3, 'is b', 1) : undefined,
          tags: i === 2 ? [{ t: '45 apart', at: -20 }] : i === 3 ? [{ t: 'way too big', at: w(1, 'way too big') }] : undefined,
        }))}
        sel={[[w(0, 'eighty-two'), 3], [w(2, 'move down'), 1]]}
        selOff={o2}
      />
      <Bench y={590} h={230} start={w(0, 'test one')} />
      <EqSplit x={285} y={612} start={w(1, 'eighty-three')} start2={w(1, 'twenty-nine')} out={o1} left="\text{Next year: }83" right="\text{ and }29" />
      <EqSplit x={285} y={708} start={w(1, 'four times')} start2={w(1, 'one hundred')} out={o1} left="4\times29" right="{}=116" />
      <Mk x={800} y={716} ok={false} start={w(1, 'way too big')} out={o1} />
      <Say x={885} y={710} w={700} start={w(1, 'way too big')} out={o1} size={56} color={RED} weight={900}>way too big!</Say>
      <Say x={285} y={665} w={1350} start={big} out={L(3, 0)} size={60} color={OR} weight={900}>too big → grandson younger ◀</Say>
      <EqSplit x={285} y={612} start={w(3, 'seventy-two')} start2={w(3, 'eighteen')} out={o2} left="\text{Next year: }72" right="\text{ and }18" />
      <EqSplit x={285} y={708} start={w(3, 'four times')} start2={w(3, 'is seventy-two', 1)} out={o2} left="4\times18" right="{}=72" />
      <Mk x={760} y={716} ok start={w(3, 'it fits')} out={o2} />
    </>
  );
};

// ----------------------------------------------------------------- ex3-check
const CHK3: { i: number; v: string; l: string; r: string; tag: string }[] = [
  { i: 0, v: '60', l: '4\\times7', r: '{}=28\\neq61', tag: 'next year: 61 and 7' },
  { i: 4, v: '93', l: '4\\times40', r: '{}=160\\neq94', tag: 'next year: 94 and 40' },
  { i: 2, v: '72', l: '71+1=72', r: '{}', tag: "that's Grandpa next year" },
];
export const Ex3Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = wordsOf(scene);
  const starts = [at(scene, 0), at(scene, 1), w(1, 'seventy-two')];
  const left = [w(0, 'four times'), w(1, 'four times'), w(1, "grandpa's age")];
  const right = [w(0, 'twenty-eight'), w(1, 'one hundred'), left[2]];
  const why = [w(0, 'next year'), w(1, 'gives'), w(1, 'next year')];
  return (
    <>
      {CHK3.map((c, k) => {
        const y = 130 + k * 240;
        const s = starts[k];
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: 160, top: y, width: 1600, height: 210, boxSizing: 'border-box', background: C.card, borderRadius: 28, borderLeft: `16px solid ${RED}`, boxShadow: '0 6px 22px rgba(30,40,80,0.1)', ...fadeUp(f, s, 12) }} />
            <Row y={y + 35} x0={230} w={230} h={140} items={[{ v: c.v, show: s, red: s + 6 }]} li={[c.i]} sound={false} />
            <EqSplit x={520} y={y + 20} start={left[k]} start2={right[k]} size={60} left={c.l} right={c.r} />
            <Say x={520} y={y + 115} w={1150} start={why[k]} size={52} color={RED} weight={900}>{c.tag}</Say>
          </div>
        );
      })}
    </>
  );
};

// ================================================================= TRAPS
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w1 = win(f, 0, L(2, 0), 10);
  const w2 = win(f, L(2, 0), L(3, 0), 10);
  const w3 = win(f, L(3, 0), L(4, 0), 10);
  const w4 = win(f, L(4, 0), undefined, 10);
  const w4a = win(f, L(4, 0), L(6, 0), 10);
  const w4b = win(f, L(6, 0), undefined, 10);
  const Wrap: React.FC<{ o: number; children: React.ReactNode }> = ({ o, children }) => (o <= 0.001 ? null : <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>{children}</div>);
  const dads = [45, 38, 36, 35, 30];
  const w = wordsOf(scene);
  const stamp = ease(f, w(1, 'proves nothing'), 8);
  return (
    <>
      <Wrap o={w1}>
        <Say x={960} y={110} w={1700} align="center" start={0} size={60} color={RED} weight={900}>Trap 1: checking only one fact</Say>
        <Say x={960} y={220} w={1700} align="center" start={w(0, "ana's question")} size={52} color={C.muted} weight={800}>Ana + dad</Say>
        {DEMO_CH.map((v, i) => (
          <div key={i} style={{ position: 'absolute', left: 245 + i * 290, top: 300, width: 270, textAlign: 'center', opacity: ease(f, w(0, 'every choice') + 5 * i, 8) }}>
            <Tex tex={`${v}+${dads[i]}`} size={64} />
            <div style={{ marginTop: 6, opacity: ease(f, w(0, 'fifty'), 8) }}><Tex tex="=50" size={64} color={C.green} /></div>
          </div>
        ))}
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 520, textAlign: 'center', opacity: stamp, transform: `rotate(-3deg) scale(${0.8 + 0.2 * stamp})` }}>
          <span style={{ display: 'inline-block', border: `10px solid ${RED}`, color: RED, borderRadius: 24, padding: '0 50px', fontSize: 92, fontWeight: 900 }}>proves nothing</span>
        </div>
        <Tag x={960} y={728} center start={w(1, 'fit every')} color={C.green} size={56}>fits EVERY fact</Tag>
      </Wrap>
      <Wrap o={w2}>
        <Say x={960} y={110} w={1700} align="center" start={L(2, 0.05)} size={60} color={RED} weight={900}>Trap 2: the word NOT</Say>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 240, textAlign: 'center', fontSize: 96, fontWeight: 900, opacity: ease(f, w(2, 'the word not'), 10) }}>
          Which is <span style={{ background: RED, color: '#fff', borderRadius: 18, padding: '0 22px' }}>NOT</span> possible?
        </div>
        <Row
          y={470}
          items={['pass', 'pass', 'fail', 'pass', 'pass'].map((v, i) => ({ v, show: w(2, 'the choice') + 3 * i, green: i === 2 ? w(2, 'the answer') : undefined }))}
          size={64}
          sound={false}
        />
        <Lab x={560} y={630} w={800} start={w(2, 'the answer')} color={C.green} size={56}>fails the test → the answer!</Lab>
      </Wrap>
      <Wrap o={w3}>
        <Say x={960} y={110} w={1700} align="center" start={L(3, 0.05)} size={60} color={RED} weight={900}>Trap 3: undoing in the wrong order</Say>
        <div style={{ position: 'absolute', left: 170, top: 260, width: 760, height: 250, boxSizing: 'border-box', background: C.card, borderRadius: 30, border: `8px solid ${RED}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, opacity: ease(f, w(3, 'wrong order'), 10) }}>
          <span>×2, then +1</span>
          <svg width={760} height={250} style={{ position: 'absolute', left: -8, top: -8 }}>
            <line x1={90} y1={125} x2={90 + 580 * ease(f, w(3, 'wrong order') + 14, 10)} y2={125} stroke={RED} strokeWidth={14} strokeLinecap="round" />
          </svg>
        </div>
        <div style={{ position: 'absolute', left: 990, top: 260, width: 760, height: 250, boxSizing: 'border-box', background: C.card, borderRadius: 30, border: `8px solid ${C.green}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, opacity: ease(f, w(3, 'undo the last'), 10) }}>+1, then ×2</div>
        <Lab x={160} y={580} w={1600} start={w(3, 'undo the last')} size={56} color={C.ink}>undo the LAST step first</Lab>
        <Lab x={260} y={680} w={650} start={w(3, 'minus becomes')} size={56} color={OR}>minus → plus</Lab>
        <Lab x={1010} y={680} w={650} start={w(3, 'half becomes')} size={56} color={OR}>half → double</Lab>
      </Wrap>
      <Wrap o={w4}>
        <Say x={960} y={110} w={1700} align="center" start={L(4, 0.05)} size={60} color={RED} weight={900}>Trap 4: sometimes solving is faster</Say>
        <Wrap o={w4a}>
          <div style={{ position: 'absolute', left: 0, width: 1920, top: 250, display: 'flex', justifyContent: 'center', gap: 60, alignItems: 'center' }}>
            <span style={{ opacity: ease(f, w(4, 'up twenty'), 8) }}><Tex tex="+20\%" size={100} color={C.green} /></span>
            <span style={{ opacity: ease(f, w(4, 'then down'), 8), fontSize: 90, fontWeight: 900 }}>→</span>
            <span style={{ opacity: ease(f, w(4, 'down twenty'), 8) }}><Tex tex="-20\%" size={100} color={RED} /></span>
            <span style={{ opacity: ease(f, w(4, 'percent', 0, 0, 1), 8), fontSize: 100, fontWeight: 900 }}>?</span>
          </div>
          <Tag x={960} y={470} center start={w(5, 'percent change')} color={VIO} outline size={52}>Formula: Percent and percent change</Tag>
          <EqSplit x={600} y={620} start={w(5, 'one point two')} start2={w(5, 'is zero', 1)} size={96} left="1.2\times0.8" right="{}=0.96" />
        </Wrap>
        <Wrap o={w4b}>
          <Say x={960} y={290} w={1700} align="center" start={w(6, 'how-many')} size={110} weight={900}>"How many …?"</Say>
          <Tag x={960} y={520} center start={w(6, 'the whole count')} color={RED} size={64}>checking = counting everything</Tag>
        </Wrap>
      </Wrap>
    </>
  );
};

// ================================================================= TIPS
const TEN = ['10', '20', '30', '40', '50'];
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const W = [win(f, 0, L(1, 0), 10), win(f, L(1, 0), L(2, 0), 10), win(f, L(2, 0), L(3, 0), 10), win(f, L(3, 0), undefined, 10)];
  const Wrap: React.FC<{ o: number; children: React.ReactNode }> = ({ o, children }) => (o <= 0.001 ? null : <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>{children}</div>);
  const w = wordsOf(scene);
  const drop = ease(f, w(1, 'back in'), 18);
  return (
    <>
      <Wrap o={W[0]}>
        <Say x={960} y={110} w={1700} align="center" start={0} size={60} color={VIO} weight={900}>Pro tip 1: start with C</Say>
        <Row y={300} items={TEN.map((v, i) => ({ v, show: 3 * i }))} sel={[[w(0, 'start with c', 2), 2]]} sound={false} />
        <Lab x={245} y={500} w={560} start={w(0, 'too big')} color={OR} size={52}>too big → A, B</Lab>
        <HArrow x={400} y={570} w={250} color={OR} flip={1} o={ease(f, w(0, 'too big'), 8)} />
        <Lab x={1115} y={500} w={560} start={w(0, 'too small')} color={OR} size={52}>too small → D, E</Lab>
        <HArrow x={1270} y={570} w={250} color={OR} o={ease(f, w(0, 'too small'), 8)} />
      </Wrap>
      <Wrap o={W[1]}>
        <Say x={960} y={110} w={1700} align="center" start={L(1, 0.0)} size={60} color={VIO} weight={900}>Pro tip 2: plug your answer back in</Say>
        <Q y={380} x={270} w={1380} size={56} start={L(1, 0.1)}>Ana + dad = 50. Ten years ago, dad = 5 × Ana.</Q>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 230 + 300 * drop, textAlign: 'center', opacity: ease(f, w(1, 'plug your answer'), 8) }}>
          <span style={{ display: 'inline-block', background: C.green, color: '#fff', borderRadius: 999, padding: '0 50px', fontSize: 80, fontWeight: 900 }}>Ana = 15</span>
        </div>
        <Mk x={1220} y={545} ok start={w(1, 'free check')} size={80} />
        <Lab x={160} y={680} w={1600} start={w(1, 'free check')} color={C.green} size={64}>a free check</Lab>
      </Wrap>
      <Wrap o={W[2]}>
        <Say x={960} y={110} w={1700} align="center" start={L(2, 0.0)} size={60} color={VIO} weight={900}>Pro tip 3: stuck? Cross out, then guess</Say>
        <Row
          y={300}
          items={TEN.map((v, i) => ({ v, show: 3 * i, cross: i === 1 ? w(2, 'cross out') : i === 3 ? w(2, 'what you can') : undefined, tags: i === 4 ? [{ t: 'best guess', at: w(2, 'best guess'), c: C.green }] : undefined }))}
          sel={[[w(2, 'best guess'), 4]]}
        />
      </Wrap>
      <Wrap o={W[3]}>
        <Say x={960} y={150} w={1700} align="center" start={L(3, 0.0)} size={60} color={VIO} weight={900}>Check your contest's rules</Say>
        <Say x={960} y={300} w={1700} align="center" start={w(3, 'if a wrong')} size={72} weight={900}>A wrong answer costs nothing?</Say>
        <Say x={960} y={460} w={1700} align="center" start={w(3, 'never leave')} size={100} color={C.green} weight={900}>Never leave a blank.</Say>
      </Wrap>
    </>
  );
};

// ================================================================= SUMMARY
const SUM_SIG = ['which of these', 'one hidden number + 5 choices', 'a chain with a known end'];
const SUM_MOVE = ['cross out what breaks a rule', 'test from the middle', 'work backward from the end'];
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = wordsOf(scene);
  const sig = [w(0, 'which of these'), w(0, 'one hidden'), w(0, 'a chain')];
  const mov = [w(1, 'cross out'), w(1, 'test from'), w(1, 'work backward')];
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 124, width: 1720, height: 706, boxSizing: 'border-box', background: C.card, borderRadius: 36, boxShadow: '0 10px 34px rgba(30,40,80,0.1)', padding: '20px 50px' }}>
        <div style={{ fontSize: 92, fontWeight: 900, color: VIO, lineHeight: 1.1, ...fadeUp(f, 0, 12) }}>Use the Answer Choices</div>
        <div style={{ display: 'flex', gap: 50, marginTop: 14 }}>
          <div style={{ flex: 1, ...fadeUp(f, w(0, 'the signals'), 12) }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: C.primary, letterSpacing: 3, marginBottom: 4 }}>SIGNALS</div>
            {SUM_SIG.map((s, i) => (
              <div key={i} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3, opacity: ease(f, sig[i], 10) }}>
                <span style={{ color: C.primary }}>● </span>{s}
              </div>
            ))}
          </div>
          <div style={{ flex: 1, ...fadeUp(f, w(1, 'the moves'), 12) }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: VIO, letterSpacing: 3, marginBottom: 4 }}>MOVES</div>
            {SUM_MOVE.map((s, i) => (
              <div key={i} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3, opacity: ease(f, mov[i], 10) }}>
                <span style={{ color: VIO }}>● </span>{s}
              </div>
            ))}
          </div>
        </div>
        <div style={{ marginTop: 34, display: 'inline-block', background: C.primarySoft, border: `5px solid ${C.primary}`, borderRadius: 24, padding: '2px 34px', fontSize: 58, fontWeight: 900, ...fadeUp(f, w(2, 'must fit'), 12) }}>The answer must fit EVERY fact</div>
        <div style={{ marginTop: 26, fontSize: 60, fontWeight: 900, color: C.ink, ...fadeUp(f, at(scene, 3), 12) }}>Make the choices do the work.</div>
      </div>
      <SignOff start={w(3, 'and see you')} text="Let the choices help!" />
    </>
  );
};
