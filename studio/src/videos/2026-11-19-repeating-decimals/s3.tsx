import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { AMB, BLU, CHIME, Card, Chime, Chips, Eq, Grp, Mk, PRE, QLine, Say, Tag, TICK, TokRow, at, pulse, tB, tN, tP, tX, type ChipState } from './parts';
import { LY, Lab, ROWS, RY, Rule, TapeRow, UY } from './tape';

const BAND = (s: string) => `{\\color{#3c83f6}${s}}`;
const range = (n: number, from = 1) => Array.from({ length: n }, (_, i) => i + from);
const B = (s: string) => tB(s);

// ---------------------------------------------------------------- Example 1
export const Ex1: SceneComponent = ({ scene }) => {
  return (
    <>
      <Card x={110} y={118} start={0} pad="6px 34px"><QLine>What is <Tex tex={`0.\\overline{${B('12')}} + 0.\\overline{${B('21')}}`} size={56} /> as a fraction?</QLine></Card>
      <Mk x={150} y={265} ok start={at(scene, 1, 0.25)} />
      <Say x={225} y={265} w={600} size={44} start={at(scene, 1, 0.25)}>2-digit blocks</Say>
      <Mk x={830} y={265} ok start={at(scene, 1, 0.5)} />
      <Say x={905} y={265} w={800} size={44} start={at(scene, 1, 0.5)}>start right after the point</Say>
      <Eq x={110} y={350} size={64} start={at(scene, 2, 0.12)} tex={`0.\\overline{${B('12')}} = \\dfrac{${B('12')}}{${tN('99')}}`} />
      <Eq x={850} y={350} size={64} start={at(scene, 2, 0.5)} tex={`0.\\overline{${B('21')}} = \\dfrac{${B('21')}}{${tN('99')}}`} />
      <Eq x={110} y={570} size={64} start={at(scene, 3, 0.0)} tex={`\\dfrac{${B('12')}}{${tN('99')}} + \\dfrac{${B('21')}}{${tN('99')}} = \\dfrac{33}{${tN('99')}}`} />
      <Eq x={690} y={570} size={64} start={at(scene, 3, 0.72)} tex={`= \\dfrac{1}{3}`} />
      <Tag x={470} y={745} color="#8a91a0" size={40} start={at(scene, 3, 0.68)}>÷ 33</Tag>
      <Grp on={at(scene, 3, 0.9)}>
        <Answer x={1650} y={660} value="⅓" start={at(scene, 3, 0.92)} chime={CHIME} />
      </Grp>
    </>
  );
};

// ---------------------------------------------------------------- Example 2
const frac = (n: string, d: string) => `\\dfrac{${n}}{${d}}`;
const CH = [frac('3', '11'), frac('7', '22'), frac('106', '333'), frac('53', '165'), frac('35', '99')];
const choiceChips = (start: (i: number) => number, extra: Partial<ChipState>[] = []): ChipState[] =>
  CH.map((c, i) => ({ label: <Tex tex={c} size={48} />, start: start(i), ...(extra[i] ?? {}) }));

const Q2: React.FC<{ start: number }> = ({ start }) => (
  <Card x={100} y={115} start={start} pad="6px 34px">
    <QLine>Which fraction equals <Tex tex={`0.${tP('3')}\\overline{${B('18')}}`} size={56} /> = <Tex tex={`0.31818\\ldots`} size={56} />,</QLine>
    <QLine>where <span style={{ color: '#3c83f6' }}>18</span> repeats forever?</QLine>
  </Card>
);

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ring = ease(f, at(scene, 1, 0.1), 10);
  const pl = pulse(f, at(scene, 1, 0.45), at(scene, 1, 0.9));
  return (
    <>
      <Q2 start={0} />
      <TapeRow y={370} spec={ROWS.r318} digits={8} buildAt={at(scene, 0, 0.5)} per={7} />
      <div style={{ position: 'absolute', left: 782, top: 364, width: 88, height: 108, border: `7px solid ${PRE}`, borderRadius: 18, opacity: ring, boxSizing: 'border-box' }} />
      <Tag x={760} y={490} color={PRE} size={44} start={at(scene, 1, 0.12)}>once</Tag>
      <Tag x={1000} y={490} color={BLU} size={44} start={at(scene, 1, 0.45)}>repeats</Tag>
      <div style={{ position: 'absolute', left: 864, top: 362, width: 466, height: 112, borderRadius: 20, border: `6px solid ${BLU}`, opacity: pl * 0.9, boxSizing: 'border-box' }} />
      <Chips x={110} y={720} items={choiceChips((i) => (i < 3 ? at(scene, 2, 0.3 + i * 0.22) : at(scene, 3, 0.2 + (i - 3) * 0.3)))} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Q2 start={-30} />
    <Chips x={110} y={720} items={choiceChips(() => -30)} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh1 = ease(f, at(scene, 0, 0.55), 30);
  const tUp = at(scene, 1, 0.05);
  const up = ease(f, tUp, 20);
  const upY = LY - (LY - UY) * up;
  const sh2 = 1 + 2 * ease(f, at(scene, 1, 0.4), 40);
  const lab = ease(f, tUp + 8, 12);
  const t2 = at(scene, 1, 0.78);
  const hl = (j: number) => {
    const t = t2 + 5 * (j - 1);
    return ease(f, t, 5) * (1 - ease(f, t + 12, 10));
  };
  const c0 = at(scene, 2, 0.12);
  const strike = (j: number) => ease(f, c0 + 4 * (j - 1), 8);
  const dotsO = 1 - ease(f, at(scene, 2, 0.4), 10);
  const o4 = at(scene, 3, 0) - 6;
  const gl = ease(f, at(scene, 2, 0.5), 12);
  const hit = at(scene, 3, 0.92);
  return (
    <>
      <Card x={1150} y={92} start={-30} pad="2px 30px"><Tex tex={`0.${tP('3')}\\overline{${B('18')}} = ?`} size={60} /></Card>
      <Grp off={o4}>
        <TapeRow y={LY} spec={ROWS.r318} label={<span style={{ position: 'relative' }}><span style={{ opacity: 1 - sh1 }}><Lab tex="x =" /></span><span style={{ position: 'absolute', right: 0, opacity: sh1 }}><Lab tex="10x =" /></span></span>} shift={sh1} buildAt={at(scene, 0, 0.12)} per={4} hl={hl} strike={strike} dotsO={dotsO} intGlow={gl} />
        {up > 0 && (
          <TapeRow y={upY} spec={ROWS.r318} label={<span style={{ position: 'relative' }}><span style={{ opacity: 1 - lab }}><Lab tex="10x =" /></span><span style={{ position: 'absolute', right: 0, opacity: lab }}><Lab tex="1000x =" /></span></span>} shift={Math.min(sh2, 3)} hl={hl} strike={strike} dotsO={dotsO} intGlow={gl} />
        )}
        <Tag x={110} y={245} color={AMB} size={44} start={at(scene, 0, 0.42)} out={at(scene, 1, 0.0)}>×10</Tag>
        <Tag x={80} y={115} color={AMB} size={44} start={at(scene, 1, 0.35)}>×100</Tag>
        <div style={{ position: 'absolute', left: 60, top: LY + 10, fontSize: 90, fontWeight: 800, opacity: ease(f, at(scene, 2, 0.0), 10), lineHeight: 1 }}>−</div>
        <Rule y={RY} o={ease(f, at(scene, 2, 0.04), 20)} />
        <Eq x={380} y={465} size={72} start={at(scene, 2, 0.55)} tex={`${tX('1000x')} - ${tX('10x')} = ${B('318')} - ${tP('3')}`} />
        <Eq x={380} y={565} size={72} start={at(scene, 2, 0.8)} tex={`${tN('990')}${tX('x')} = 315`} />
      </Grp>
      <Grp on={at(scene, 3, 0.0)}>
        <Eq x={120} y={190} size={80} start={at(scene, 3, 0.05)} tex={`${tX('x')} = \\dfrac{315}{990}`} />
        <Eq x={600} y={190} size={80} start={at(scene, 3, 0.62)} tex={`= \\dfrac{7}{22}`} />
        <Tag x={560} y={405} color="#8a91a0" size={40} start={at(scene, 3, 0.5)} out={at(scene, 4, 0.0)}>÷ 45</Tag>
      </Grp>
      <Grp on={hit - 4}>
        <Answer x={1640} y={300} value="B" start={hit} chime={CHIME} />
      </Grp>
      <Grp on={at(scene, 3, 0.0)}>
        <Chips x={110} y={690} items={choiceChips(() => at(scene, 3, 0.02), [{ wrong: at(scene, 6, 0.1) }, { right: hit }, { wrong: at(scene, 5, 0.1) }, { wrong: at(scene, 4, 0.15) }, { wrong: at(scene, 6, 0.55) }])} />
      </Grp>
      {/* wrong choices explained */}
      <Grp on={at(scene, 4, 0.0)} off={at(scene, 5, 0.0)}>
        <TokRow x={120} y={405} size={56} toks={[{ tex: `${tN('990')}${tX('x')} = ${B('318')}` }, { tex: `\\,-\\,3`, strike: ease(f, at(scene, 4, 0.2), 10), color: C.red }]} />
        <Eq x={120} y={490} size={56} start={at(scene, 4, 0.35)} tex={`${tX('x')} = \\dfrac{318}{990} = \\dfrac{53}{165}`} />
        <Tag x={800} y={600} color={C.red} size={40} start={at(scene, 4, 0.7)}>÷ 6 → choice D</Tag>
      </Grp>
      <Grp on={at(scene, 5, 0.0)} off={at(scene, 6, 0.0)}>
        <Eq x={120} y={430} size={64} start={at(scene, 5, 0.1)} tex={`0.\\overline{${B('318')}} = \\dfrac{${B('318')}}{${tN('999')}} = \\dfrac{106}{333}`} />
        <Tag x={800} y={590} color={C.red} size={40} start={at(scene, 5, 0.65)}>÷ 3 → choice C</Tag>
      </Grp>
      <Grp on={at(scene, 6, 0.0)}>
        <Eq x={120} y={395} size={48} start={at(scene, 6, 0.05)} tex={`\\dfrac{3}{11} = 0.2727\\ldots < 0.318\\ldots`} />
        <Tag x={1180} y={450} color={C.red} size={40} start={at(scene, 6, 0.2)}>A: too small</Tag>
        <Eq x={120} y={545} size={48} start={at(scene, 6, 0.5)} tex={`\\dfrac{35}{99} = 0.3535\\ldots > 0.318\\ldots`} />
        <Tag x={1180} y={600} color={C.red} size={40} start={at(scene, 6, 0.6)}>E: too big</Tag>
      </Grp>
      <Chime at={at(scene, 3, 0.96)} />
    </>
  );
};
