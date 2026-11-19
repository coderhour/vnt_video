import { useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer, Confetti } from '../../lib/ui';
import { AMB, CHIME, Card, Chime, Chips, Eq, GRN, Grp, Mk, QLine, Say, TICK, Tag, at, tA, tB, tBb, tN, tP, tS, tT, tX, type ChipState } from './parts';
import { Lab, ROWS, Rule, TapeBox, TapeRow } from './tape';

const BAND = (s: string) => `{\\color{#3c83f6}${s}}`;
const B = tB;
const ab = `${tA('a')}${tBb('b')}`;
const ba = `${tBb('b')}${tA('a')}`;

// ---------------------------------------------------------------- Example 3
const Q3: React.FC<{ start: number }> = ({ start }) => (
  <Card x={100} y={115} start={start} pad="6px 34px">
    <QLine>Digits <Tex tex={tA('a')} size={56} /> and <Tex tex={tBb('b')} size={56} /> satisfy <Tex tex={`0.\\overline{${ab}} + 0.\\overline{${ba}} = 0.\\overline{${B('7')}}`} size={56} />.</QLine>
  </Card>
);
const CH3 = ['4', '6', '7', '8', '16'];
const choices3 = (start: (i: number) => number, extra: Partial<ChipState>[] = []): ChipState[] => CH3.map((c, i) => ({ label: c, start: start(i), ...(extra[i] ?? {}) }));

export const Ex3: SceneComponent = ({ scene }) => (
  <>
    <Q3 start={at(scene, 0, 0.05)} />
    <Say x={100} y={285} w={1700} size={46} start={at(scene, 0, 0.3)}>ab here is the two-digit block, not a × b.</Say>
    <Say x={100} y={420} w={1700} size={52} start={at(scene, 1, 0.04)}>How many ordered pairs <Tex tex={`(${tA('a')}, ${tBb('b')})`} size={56} /> are possible? <span style={{ color: '#8a91a0' }}>(Digits may be 0.)</span></Say>
    <Chips x={110} y={600} items={choices3((i) => at(scene, 1, 0.55 + i * 0.09))} />
  </>
);

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Q3 start={-30} />
    <Say x={100} y={285} w={1000} size={46} start={-30}>ab here is the two-digit block, not a × b.</Say>
    <Say x={100} y={420} w={1100} size={52} start={-30}>How many ordered pairs <Tex tex={`(${tA('a')}, ${tBb('b')})`} size={56} /> are possible?</Say>
    <Chips x={110} y={640} items={choices3(() => -30)} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

const PAIRS: [number, number][] = [[0, 7], [1, 6], [2, 5], [3, 4], [4, 3], [5, 2], [6, 1], [7, 0]];
const px = (i: number) => (i < 4 ? 1180 : 1520);
const py = (i: number) => 150 + (i % 4) * 100;

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pstart = (i: number) => at(scene, 4, 0.1 + i * 0.07);
  const count = PAIRS.filter((_, i) => f >= pstart(i)).length;
  const hit = at(scene, 4, 0.84);
  const l3 = at(scene, 2, 0) - 4;
  const l4 = at(scene, 3, 0) - 4;
  const l7 = at(scene, 5, 0);
  const l8 = at(scene, 6, 0);
  const s1 = ease(f, at(scene, 5, 0.55), 8); // (0,7) and (7,0) struck
  const s2 = ease(f, at(scene, 6, 0.1), 8); // only (0,7) struck
  const s2b = 1 - ease(f, at(scene, 6, 0.0), 6);
  const sA = ease(f, at(scene, 5, 0.1), 8);
  const ghost = ease(f, at(scene, 6, 0.55), 10);
  const row0 = Math.max(s2, s1 * s2b);
  const row7 = s1 * s2b;
  const pairTex = (i: number) => `(${tA(String(PAIRS[i][0]))},\\ ${tBb(String(PAIRS[i][1]))})`;
  return (
    <>
      {/* L1 rows + place-value boxes */}
      <Grp off={l3}>
        <Eq x={110} y={140} size={64} start={at(scene, 0, 0.2)} tex={`0.\\overline{${ab}} = \\dfrac{10${tA('a')} + ${tBb('b')}}{${tN('99')}}`} />
        <Eq x={110} y={340} size={64} start={at(scene, 0, 0.55)} tex={`0.\\overline{${ba}} = \\dfrac{10${tBb('b')} + ${tA('a')}}{${tN('99')}}`} />
        <Say x={1150} y={130} w={400} size={40} color="#8a91a0" start={at(scene, 0, 0.3)}>tens | ones</Say>
        {[0, 1].map((r) => {
          const t = at(scene, 0, 0.3 + r * 0.33);
          const y = 175 + r * 200;
          const L = r === 0 ? [tA('a'), tBb('b')] : [tBb('b'), tA('a')];
          return (
            <div key={r}>
              {[0, 1].map((k) => (
                <div key={k} style={{ position: 'absolute', left: 1150 + k * 105, top: y, width: 95, height: 95, background: C.card, border: '5px solid #c7cbd6', borderRadius: 18, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, t, 10) }}>
                  <Tex tex={L[k]} size={60} />
                </div>
              ))}
              <div style={{ position: 'absolute', left: 1380, top: y + 12, opacity: ease(f, t + 14, 10), whiteSpace: 'nowrap' }}>
                <Tex tex={r === 0 ? `10${tA('a')} + ${tBb('b')}` : `10${tBb('b')} + ${tA('a')}`} size={52} />
              </div>
            </div>
          );
        })}
      </Grp>
      {/* L2 */}
      <Grp on={at(scene, 1, 0.05)} off={l4}>
        <Eq x={110} y={560} size={56} start={at(scene, 1, 0.15)} tex={`\\dfrac{(10${tA('a')} + ${tBb('b')}) + (10${tBb('b')} + ${tA('a')})}{${tN('99')}} = \\dfrac{11${tA('a')} + 11${tBb('b')}}{${tN('99')}} = \\dfrac{11(${tA('a')} + ${tBb('b')})}{${tN('99')}}`} />
      </Grp>
      {/* L3 */}
      <Grp on={at(scene, 2, 0.05)} off={l4}>
        <Eq x={110} y={140} size={64} start={at(scene, 2, 0.1)} tex={`\\dfrac{11}{${tN('99')}} = \\dfrac{1}{9}`} />
        <Eq x={760} y={140} size={64} start={at(scene, 2, 0.5)} tex={`\\text{sum} = \\dfrac{${tA('a')} + ${tBb('b')}}{9}`} />
      </Grp>
      {/* L4 */}
      <Eq x={110} y={135} size={64} start={at(scene, 3, 0.1)} tex={`0.\\overline{${B('7')}} = \\dfrac{${B('7')}}{9}`} />
      <Eq x={110} y={325} size={64} start={at(scene, 3, 0.4)} tex={`\\dfrac{${tA('a')} + ${tBb('b')}}{9} = \\dfrac{7}{9}`} />
      <Card x={110} y={525} start={at(scene, 3, 0.75)} border={C.green} pad="0 30px"><Tex tex={`${tA('a')} + ${tBb('b')} = 7`} size={80} /></Card>
      {/* L5 pair table */}
      {PAIRS.map((p, i) => {
        const o = ease(f, pstart(i), 8);
        const strike = i === 0 ? row0 : i === 7 ? row7 : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: px(i), top: py(i), opacity: o * (1 - 0.6 * strike), transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', borderRadius: 14, padding: '0 14px' }}>
            <Tex tex={pairTex(i)} size={60} />
            {strike > 0 && <span style={{ position: 'absolute', left: 8, top: '50%', height: 8, width: `calc(${strike * 100}% - 16px)`, background: C.red, borderRadius: 4 }} />}
          </div>
        );
      })}
      <Grp off={l7}>
        <Say x={1180} y={575} w={300} size={52} start={pstart(0)} color={GRN}>{count} {count === 1 ? 'pair' : 'pairs'}</Say>
        <Answer x={1620} y={710} value="D" start={hit} chime={CHIME} />
        <Confetti x={1620} y={710} start={hit + 2} seed={3} />
      </Grp>
      <Chime at={at(scene, 4, 0.97)} />
      {/* L7, L8 wrong choices */}
      <Grp on={l7}>
        <Chips x={110} y={700} items={choices3(() => l7, [{ wrong: at(scene, 5, 0.3) }, { wrong: at(scene, 5, 0.75) }, { wrong: at(scene, 6, 0.3) }, { right: 0 }, { wrong: at(scene, 6, 0.8) }])} />
      </Grp>
      {sA > 0 && f < l8 && (
        <>
          <div style={{ position: 'absolute', left: px(3) - 8, top: py(3) - 4, width: 190, height: 84, border: `6px solid ${AMB}`, borderRadius: 18, opacity: sA, boxSizing: 'border-box' }} />
          <div style={{ position: 'absolute', left: px(4) - 8, top: py(4) - 4, width: 190, height: 84, border: `6px solid ${AMB}`, borderRadius: 18, opacity: sA, boxSizing: 'border-box' }} />
        </>
      )}
      <Tag x={1180} y={590} color={AMB} size={40} start={at(scene, 5, 0.1)} out={at(scene, 5, 0.5)}>same pair?</Tag>
      <Tag x={1180} y={590} color={C.red} size={40} start={at(scene, 5, 0.55)} out={at(scene, 6, 0.0)}>skip both zeros</Tag>
      <Tag x={1180} y={590} color={C.red} size={40} start={at(scene, 6, 0.1)} out={at(scene, 6, 0.5)}>a can't be 0</Tag>
      <Tag x={1180} y={590} color={C.red} size={40} start={at(scene, 6, 0.55)}>each pair twice: 8 × 2</Tag>
      {ghost > 0 && PAIRS.map((_, i) => (
        <div key={i} style={{ position: 'absolute', left: px(i) + 200, top: py(i) + 8, opacity: 0.6 * ghost, whiteSpace: 'nowrap' }}>
          <Tex tex={`(${tBb(String(PAIRS[i][1]))},\\ ${tA(String(PAIRS[i][0]))})`} size={42} />
        </div>
      ))}
    </>
  );
};

// ---------------------------------------------------------------- Traps
const R45: typeof ROWS.r45 = ROWS.r45;

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = at(scene, 2, 0) - 6;
  const l4 = at(scene, 3, 0) - 6;
  const l6 = at(scene, 5, 0) - 6;
  const ne = ease(f, at(scene, 1, 0.78), 12);
  return (
    <>
      <Grp off={l3}>
        <TapeRow y={110} spec={R45} digits={8} buildAt={at(scene, 0, 0.04)} per={5} />
        <Eq x={120} y={225} size={64} start={at(scene, 0, 0.4)} tex={`0.\\overline{${B('45')}} = \\dfrac{${B('45')}}{${tN('99')}} = \\dfrac{5}{11}`} />
        <Card x={1560} y={150} start={at(scene, 0, 0.85)} border={C.green} pad="10px 24px"><Tex tex="\dfrac{5}{11}" size={64} /></Card>
        <TapeRow y={410} spec={ROWS.r455} digits={8} buildAt={at(scene, 1, 0.04)} per={5} />
        <Eq x={120} y={525} size={48} start={at(scene, 1, 0.25)} tex={`${tX('100x')} - ${tX('10x')} = 45.5\\ldots - 4.5\\ldots = 45 - ${tP('4')}`} />
        <Eq x={120} y={585} size={52} start={at(scene, 1, 0.6)} tex={`${tN('90')}${tX('x')} = 41`} />
        <Eq x={120} y={690} size={56} start={at(scene, 1, 0.76)} tex={`${tX('x')} = \\dfrac{41}{${tN('90')}}`} />
        <Card x={1560} y={560} start={at(scene, 1, 0.85)} border={C.green} pad="10px 24px"><Tex tex="\dfrac{41}{90}" size={64} /></Card>
        <div style={{ position: 'absolute', left: 1585, top: 385, fontSize: 130, fontWeight: 900, color: C.red, opacity: ne, transform: `scale(${0.6 + 0.4 * ne})`, lineHeight: 1 }}>≠</div>
      </Grp>
      <Grp on={at(scene, 2, 0)} off={l4}>
        <Card x={110} y={200} start={at(scene, 2, 0.25)} border={C.red} pad="14px 30px"><Tex tex="\dfrac{27}{100} = 0.27" size={80} /></Card>
        <Tag x={200} y={470} color={C.red} size={46} start={at(scene, 2, 0.6)}>stops</Tag>
        <Card x={980} y={200} start={at(scene, 2, 0.55)} border={C.green} pad="14px 30px"><Tex tex={`\\dfrac{${B('27')}}{${tN('99')}} = 0.\\overline{${B('27')}}`} size={80} /></Card>
        <Tag x={1180} y={470} color={C.green} size={46} start={at(scene, 2, 0.8)}>repeats</Tag>
      </Grp>
      <Grp on={at(scene, 3, 0)} off={l6}>
        <Eq x={110} y={150} size={100} start={at(scene, 3, 0.1)} tex={`\\dfrac{3}{12}`} />
        <Eq x={520} y={200} size={72} start={at(scene, 3, 0.4)} tex={`12 = 2 \\times 2 \\times ${tS('3')}`} />
        <Tag x={520} y={380} color={C.red} size={46} start={at(scene, 3, 0.75)}>forever?</Tag>
        <Eq x={110} y={440} size={72} start={at(scene, 4, 0.1)} tex={`\\dfrac{3}{12} = \\dfrac{1}{4} = 0.25`} color={C.green} />
        <Tag x={1130} y={520} color={C.green} size={46} start={at(scene, 4, 0.4)}>stops</Tag>
        <Eq x={110} y={690} size={64} start={at(scene, 4, 0.5)} tex={`4 = ${tT('2')} \\times ${tT('2')}`} />
        <Tag x={620} y={700} color={AMB} size={44} start={at(scene, 4, 0.7)}>reduce first</Tag>
      </Grp>
      <Grp on={at(scene, 5, 0)}>
        <Eq x={120} y={140} size={110} start={at(scene, 5, 0.04)} tex={`2.\\overline{${B('9')}} = 3`} />
        <Stage>
          <line x1={300} y1={560} x2={1620} y2={560} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          {[2, 3, 4, 5, 6, 7].map((v) => <line key={v} x1={300 + (v - 2) * 264} y1={535} x2={300 + (v - 2) * 264} y2={585} stroke={C.ink} strokeWidth={7} />)}
          {[3, 6].map((v) => <circle key={v} cx={300 + (v - 2) * 264} cy={560} r={22} fill={C.bg} stroke={C.ink} strokeWidth={9} opacity={ease(f, at(scene, 5, 0.45), 10)} />)}
          {[4, 5].map((v, i) => <circle key={v} cx={300 + (v - 2) * 264} cy={560} r={22} fill={C.green} opacity={ease(f, at(scene, 5, 0.65 + i * 0.12), 10)} />)}
        </Stage>
        {[2, 3, 4, 5, 6, 7].map((v) => (
          <div key={v} style={{ position: 'absolute', left: 300 + (v - 2) * 264 - 60, top: 610, width: 120, textAlign: 'center', fontSize: 64, fontWeight: 800 }}>{v}</div>
        ))}
        <Say x={700} y={300} w={900} size={50} start={at(scene, 5, 0.3)}>whole numbers between 3 and 6</Say>
      </Grp>
    </>
  );
};

// ---------------------------------------------------------------- Summary
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l4 = at(scene, 3, 0);
  return (
    <>
      <div>
        <Card x={160} y={110} start={at(scene, 0, 0.1)} pad="14px 44px"><Tex tex={`0.\\overline{${BAND('\\text{block}')}} = \\dfrac{${BAND('\\text{block}')}}{${tN('99\\ldots9')}}`} size={72} /></Card>
        <Say x={170} y={345} w={1500} size={46} start={at(scene, 0, 0.6)}>the block must start right after the point</Say>
        <Say x={170} y={440} w={1180} size={46} start={at(scene, 1, 0.1)}>Late start: shift one block, subtract. The tail cancels.</Say>
        <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, at(scene, 1, 0.3), 12) }}>
          <TapeBox sc={0.4} tx={1224} ty={310}>
            <TapeRow y={420} spec={ROWS.r27} digits={5} label={undefined} strike={() => 1} dotsO={0} />
            <TapeRow y={280} spec={ROWS.r27} digits={5} shift={2} strike={() => 1} dotsO={0} intGlow={1} />
            <Rule y={540} o={1} x0={440} x1={1168} />
          </TapeBox>
        </div>
        <Say x={170} y={535} w={1500} size={46} start={at(scene, 2, 0.1)}>Lowest terms: <span style={{ color: C.green }}>stops</span> only if the bottom is just <span style={{ color: GRN }}>2s</span> and <span style={{ color: GRN }}>5s</span></Say>
      </div>
      <Eq x={60} y={650} size={52} start={l4 + 4} tex={`0.\\overline{${B('12')}} + 0.\\overline{${B('21')}} = \\dfrac{1}{3}`} />
      <Eq x={730} y={650} size={52} start={at(scene, 3, 0.35)} tex={`0.${tP('3')}\\overline{${B('18')}} = \\dfrac{7}{22}`} />
      <Eq x={1170} y={650} size={52} start={at(scene, 3, 0.65)} tex={`${tA('a')} + ${tBb('b')} = 7 \\;\\Rightarrow\\; \\text{8 pairs}`} />
      <SignOff start={at(scene, 4, 0.1)} text="Line up those tails!" />
    </>
  );
};
export { Lab };
