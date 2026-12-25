import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { Audio, Sequence, useCurrentFrame } from 'remotion';
import {
  Axis, Bar, Card, CHIME, CHOICES, Choices, Chip, col, Flag, FigA, GREY, Hl, kf, Lbl, Mk, NEG, NEVER, px, SLUG, TextCard, TEAL, TexAt, TICK, VIO, win,
} from './parts';

export { SLUG };
const L = at;

const QUESTION = (scene: Parameters<SceneComponent>[0]['scene'], size: number, w: number, hl = true) => (
  <TextCard x={100} y={125} w={w} size={size}>
    <span>Ann and Bo type an <Hl on={hl ? L(scene, 0, 0.55) : NEVER} off={L(scene, 1, 0)}>840-word</Hl> report. Ann types <Hl on={hl ? L(scene, 1, 0.1) : NEVER} off={L(scene, 2, 0)}>35 words per minute</Hl>, and Bo types at a <Hl on={hl ? L(scene, 1, 0.55) : NEVER} off={L(scene, 2, 0)}>different constant speed</Hl>. If they split the words so that both finish at the same moment, the report is done at a certain time. If instead each types exactly half of the words, the report is done 5 minutes later than that. What is the <Hl on={hl ? L(scene, 4, 0.35) : NEVER} off={L(scene, 5, 0)}>sum of all possible speeds</Hl> for Bo, in words per minute?</span>
  </TextCard>
);

const VARIANT = (hl: number[], size: number, w: number, x: number, y: number) => (
  <TextCard x={x} y={y} w={w} size={size}>
    Two machines label <Hl on={hl[0]} off={hl[1]}>240 jars</Hl>. Green labels <Hl on={hl[1]} off={hl[2]}>20 jars a minute</Hl>, and Purple has a <Hl on={hl[2]} off={hl[3]}>different steady speed</Hl>. Equal halves take <Hl on={hl[3]} off={hl[4]}>4 minutes longer</Hl> than splitting the jars so both finish at the same moment. What is the <Hl on={hl[4]}>sum of all possible speeds</Hl> for Purple?
  </TextCard>
);

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => (
  <>
    <FigA x={0} y={240} start={NEG} pulse2={L(scene, 0, 0.4)} pulse1={L(scene, 0, 0.72)} />
    <Lbl x={960} y={110} w={1500} size={76} align="center" start={L(scene, 1, 0)}>Which plan is faster?</Lbl>
    <Chip x={1560} y={262} color={GREY} size={46} start={L(scene, 1, 0.2)}>Plan 1 ?</Chip>
    <Chip x={1560} y={482} color={GREY} size={46} start={L(scene, 1, 0.3)}>Plan 2 ?</Chip>
  </>
);

// ============================================================ question
const Question: SceneComponent = ({ scene }) => (
  <>
    {QUESTION(scene, 36, 1720)}
    <FigA x={40} y={420} scale={0.62} start={NEG} arrow pulse1={L(scene, 2, 0.1)} flag1={L(scene, 2, 0.45)} pulse2={L(scene, 3, 0.1)} flag2={L(scene, 3, 0.4)} brk={L(scene, 3, 0.75)} />
    <Chip x={1060} y={440} color={TEAL} size={50} solid start={L(scene, 1, 0.25)} end={L(scene, 4, 0.2)}>Ann · 35 / min</Chip>
    <Chip x={1060} y={550} color={VIO} size={50} solid start={L(scene, 1, 0.7)} end={L(scene, 4, 0.2)}>Bo · ? / min</Chip>
    <Choices x={1050} y={440} items={CHOICES} w={800} show={L(scene, 4, 0.5)} />
  </>
);

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0);
  return (
    <>
      <Chip x={300} y={118} color={C.green} solid size={44} start={L(scene, 0, 0.1)}>Plan 1 ✓ faster</Chip>
      <Bar x={300} y={200} w={600} h={70} color={TEAL} label="Ann" start={L(scene, 0, 0.15)} grow />
      <Bar x={300} y={290} w={600} h={70} color={VIO} label="Bo" start={L(scene, 0, 0.2)} grow />
      <Lbl x={960} y={225} w={600} size={44} color={C.muted} start={L(scene, 0, 0.45)}>no one waits</Lbl>
      <Chip x={300} y={430} color={GREY} size={52} start={L(scene, 0, 0.55)}>Plan 2</Chip>
      <Bar x={300} y={540} w={600} h={70} color={GREY} label="?" start={L(scene, 0, 0.6)} grow />
      <Bar x={300} y={630} w={1200} h={70} color={GREY} label="?" start={L(scene, 0, 0.65)} grow />
      <Bar x={900} y={540} w={600} h={70} color={C.red} dashed label="waiting…" start={L(scene, 0, 0.75)} />
      <div style={{ position: 'absolute', left: 1450, top: 140, opacity: ease(useCurrentFrame(), l1, 14), transform: `scale(${0.8 + 0.2 * ease(useCurrentFrame(), l1, 14)})` }}>
        <div style={{ fontSize: 150, fontWeight: 900, color: C.amber, lineHeight: 1 }}>ALL</div>
      </div>
      <TexAt x={1560} y={360} w={600} size={64} start={L(scene, 1, 0.5)} tex={'?+\\dots=?'} />
      <Lbl x={1210} y={375} w={160} size={40} color={C.muted} start={L(scene, 1, 0.5)}>goal</Lbl>
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    {QUESTION(scene, 32, 1250, false)}
    <Choices x={100} y={470} items={CHOICES} size={52} w={1300} show={NEG} />
    <Countdown scene={scene} seconds={5} x={1620} y={520} tick={TICK} />
  </>
);

// ============================================================ s1-setup
const S1Setup: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  return (
    <>
      <Lbl x={100} y={120} size={56} w={200} start={L(scene, 0, 0.05)} end={l1}>Plan 1</Lbl>
      <Bar x={300} y={200} w={900} color={TEAL} label="Ann" start={L(scene, 0, 0.1)} end={l1} grow />
      <Bar x={300} y={320} w={900} color={VIO} label="Bo" start={L(scene, 0, 0.2)} end={l1} grow />
      <div style={{ position: 'absolute', left: 1230, top: 200, width: 14, height: 210, borderRight: `8px solid ${C.ink}`, borderTop: `8px solid ${C.ink}`, borderBottom: `8px solid ${C.ink}`, borderRadius: '0 18px 18px 0', opacity: win(useCurrentFrame(), L(scene, 0, 0.5), l1) }} />
      <Lbl x={1280} y={278} size={48} w={600} start={L(scene, 0, 0.5)} end={l1}>Ann's speed + Bo's speed</Lbl>
      <Lbl x={100} y={120} size={56} w={200} start={l1 + 4} end={l2}>Plan 2</Lbl>
      <Bar x={300} y={200} w={720} color={GREY} label="420 words" start={l1 + 6} end={l2} grow />
      <Bar x={300} y={320} w={1140} color={GREY} label="420 words" start={l1 + 12} end={l2} grow />
      <Lbl x={300} y={140} size={40} w={300} color={C.muted} start={l1 + 20} end={l2}>faster</Lbl>
      <Lbl x={300} y={420} size={40} w={300} color={C.muted} start={l1 + 20} end={l2}>slower</Lbl>
      <Flag x={1440} y={170} y2={420} color={C.red} start={L(scene, 1, 0.65)} end={l2} label="done" drop />
      <TexAt x={960} y={500} w={1200} size={72} start={L(scene, 1, 0.3)} end={l2} tex={'840\\div2=420'} />
      <Chip x={420} y={640} color={C.red} size={46} start={L(scene, 1, 0.75)} end={l2}>slower one sets the time</Chip>
      <Chip x={160} y={300} color={TEAL} solid size={56} start={l2 + 4}>Case 1: Bo faster</Chip>
      <Chip x={1000} y={300} color={VIO} solid size={56} start={l2 + 14}>Case 2: Bo slower</Chip>
    </>
  );
};

// ============================================================ s1-fast
const S1Fast: SceneComponent = ({ scene }) => (
  <>
    <Bar x={300} y={220} w={720} color={TEAL} label="Ann" start={L(scene, 0, 0.1)} grow />
    <Bar x={300} y={340} w={296} color={VIO} label="Bo" torn start={L(scene, 0, 0.2)} grow />
    <Flag x={px(12)} y={190} y2={320} color={C.red} start={L(scene, 0, 0.55)} label="Plan 2 ends" drop />
    <Flag x={px(7)} y={190} y2={440} color={C.ink} start={L(scene, 2, 0.45)} label="Plan 1 ends" drop />
    <Axis start={L(scene, 0, 0.3)} nums={{ 12: L(scene, 1, 0.8), 7: L(scene, 2, 0.7) }} />
    <TexAt x={520} y={530} w={700} size={64} start={L(scene, 1, 0.3)} tex={'\\dfrac{420}{35}=12'} />
    <TexAt x={520} y={720} w={700} size={64} start={L(scene, 2, 0.3)} tex={'12-5=7'} />
    <TexAt x={1350} y={530} w={700} size={64} start={L(scene, 3, 0.3)} tex={'\\dfrac{840}{7}=120'} />
    <Lbl x={1580} y={575} w={300} size={44} color={C.muted} start={L(scene, 3, 0.7)}>team speed</Lbl>
    <TexAt x={1150} y={720} w={600} align="left" size={64} start={L(scene, 4, 0.12)} end={L(scene, 4, 0.55)} tex={'120-35='} />
    <TexAt x={1150} y={720} w={600} align="left" size={64} start={L(scene, 4, 0.55)} tex={'120-35=85'} />
    <Chip x={1330} y={110} color={TEAL} solid size={46} start={L(scene, 4, 0.85)}>Case 1: b = 85</Chip>
  </>
);

// ============================================================ s1-slow
const S1Slow: SceneComponent = ({ scene }) => {
  const l2 = L(scene, 2, 0);
  const off = l2 + 4;
  return (
    <>
      <Bar x={300} y={220} w={600} color={TEAL} label="Ann" start={L(scene, 0, 0.15)} end={off} grow />
      <Bar x={300} y={340} w={1000} color={VIO} label="Bo" torn start={L(scene, 0, 0.25)} end={off} grow />
      <Flag x={1300} y={190} y2={440} color={C.red} start={L(scene, 0, 0.55)} end={off} label="Plan 2 ends" drop />
      <Chip x={1380} y={235} color={VIO} size={44} start={L(scene, 0, 0.7)} end={off}>Bo's speed = b</Chip>
      <TexAt x={800} y={440} w={600} size={64} start={L(scene, 1, 0.45)} end={off} tex={'\\dfrac{420}{b}'} />
      <TexAt x={960} y={130} w={1700} size={64} start={L(scene, 2, 0.12)} tex={'\\dfrac{420}{b}-5=\\dfrac{840}{35+b}'} />
      <Lbl x={1250} y={120} w={500} size={40} color={C.muted} start={L(scene, 2, 0.6)}>team time</Lbl>
      <TexAt x={960} y={330} w={1700} size={64} start={L(scene, 3, 0.2)} tex={'\\dfrac{84}{b}-1=\\dfrac{168}{35+b}'} />
      <Chip x={1500} y={345} color={C.blue} size={44} start={L(scene, 3, 0.1)}>÷ 5</Chip>
      <Chip x={1500} y={505} color={C.blue} size={44} start={L(scene, 3, 0.55)}>× b(35+b)</Chip>
      <TexAt x={780} y={510} w={1400} size={48} start={L(scene, 3, 0.62)} tex={'\\dfrac{84}{\\cancel{b}}\\cdot\\cancel{b}(35+b)-b(35+b)=\\dfrac{168}{\\cancel{35+b}}\\cdot b\\,\\cancel{(35+b)}'} />
      <TexAt x={960} y={690} w={1700} size={64} start={L(scene, 3, 0.8)} tex={'84(35+b)-b(35+b)=168b'} />
    </>
  );
};

// ============================================================ s1-solve
const S1Solve: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const algEnd = l(3, 0.02);
  const figEnd = l(4, 0.55);
  return (
    <>
      <TexAt x={760} y={110} w={1300} size={64} start={l(0, 0.1)} end={algEnd} tex={'2940+49b-b^2=168b'} />
      <TexAt x={760} y={200} w={700} size={48} start={l(0, 0.4)} end={algEnd} tex={'84b-35b=49b'} />
      <TexAt x={760} y={290} w={1300} size={64} start={l(0, 0.7)} end={algEnd} tex={`b^2+${col(C.amber, '119')}b-${col(C.amber, '2940')}=0`} />
      <TexAt x={760} y={440} w={1300} size={64} start={l(1, 0.3)} end={l(2, 0.1)} tex={'(b-\\,?\\,)(b+\\,?\\,)=0'} />
      <TexAt x={760} y={440} w={1300} size={64} start={l(2, 0.1)} end={algEnd} tex={'(b-21)(b+140)=0'} />
      <TexAt x={560} y={590} w={800} size={64} start={l(2, 0.35)} end={algEnd} tex={'\\cancel{b=-140}'} />
      <Chip x={360} y={700} color={C.red} size={44} start={l(2, 0.45)} end={algEnd}>not a speed</Chip>
      <div style={{ position: 'absolute', left: 1050, top: 570, padding: '4px 36px', border: `6px solid ${C.green}`, borderRadius: 20, opacity: win(useCurrentFrame(), l(2, 0.6), algEnd) }}>
        <Tex tex={'b=21'} size={72} />
      </div>
      <Chip x={1330} y={100} color={TEAL} solid size={44} start={NEG} end={algEnd}>Case 1: b = 85</Chip>
      <Chip x={1330} y={185} color={VIO} solid size={44} start={l(2, 0.75)} end={algEnd}>Case 2: b = 21</Chip>
      {/* to scale */}
      <Bar x={300} y={220} w={720} color={TEAL} label="Ann" start={l(3, 0.05)} end={figEnd} grow />
      <Bar x={300} y={340} w={1200} color={VIO} label="Bo" start={l(3, 0.1)} end={figEnd} grow />
      <Flag x={px(15)} y={190} y2={440} color={C.ink} start={l(3, 0.6)} end={figEnd} label="Plan 1 ends" drop />
      <Flag x={px(20)} y={190} y2={440} color={C.red} start={l(3, 0.1)} end={figEnd} label="Plan 2 ends" drop />
      <Axis start={l(3, 0.05)} end={figEnd} nums={{ 20: l(3, 0.3), 15: l(3, 0.78) }} />
      <TexAt x={520} y={560} w={700} size={60} start={l(3, 0.25)} end={figEnd} tex={'420\\div21=20'} />
      <TexAt x={520} y={680} w={700} size={60} start={l(3, 0.5)} end={figEnd} tex={'35+21=56'} />
      <TexAt x={1250} y={600} w={700} size={60} start={l(3, 0.7)} end={figEnd} tex={'\\dfrac{840}{56}=15'} />
      <div style={{ position: 'absolute', left: px(15), top: 530, width: 300 * ease(useCurrentFrame(), l(4, 0.05), 16), height: 6, background: C.green, opacity: win(useCurrentFrame(), l(4, 0.05), figEnd) }} />
      <Lbl x={px(17.5)} y={540} w={400} size={50} align="center" color={C.green} start={l(4, 0.15)} end={figEnd}>5 min ✓</Lbl>
      {/* answer */}
      <Chip x={660} y={170} color={TEAL} solid size={60} start={l(4, 0.5)}>85</Chip>
      <Chip x={930} y={170} color={VIO} solid size={60} start={l(4, 0.55)}>21</Chip>
      <TexAt x={960} y={290} w={1100} size={110} start={l(4, 0.5)} tex={'85+21='} />
      <Lbl x={1290} y={320} w={400} size={110} color={C.green} weight={900} start={l(4, 0.9)}>106 ✓</Lbl>
      <Sequence from={l(4, 0.95)}><Audio src={CHIME} volume={0.25} /></Sequence>
      <Choices x={160} y={600} items={CHOICES} size={60} w={1700} show={l(4, 0.55)} marks={{ 4: { start: l(4, 0.9), color: C.green } }} />
    </>
  );
};

// ============================================================ s2-idea
const S2Idea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), fly0 = L(scene, 1, 0.5), fly1 = L(scene, 1, 0.8);
  const t = kf(f, [[fly0, 0], [fly1, 1]]);
  const landed = f >= fly1;
  return (
    <>
      <Lbl x={300} y={170} w={300} size={42} color={C.muted} start={L(scene, 0, 0.1)}>slower</Lbl>
      <Bar x={300} y={220} w={px(20) - 300} color={GREY} label="" start={L(scene, 0, 0.15)} end={fly0 + 2} grow />
      <Bar x={300} y={220} w={px(15) - 300} color={GREY} label="" start={fly0 - 4} />
      <Lbl x={300} y={430} w={300} size={42} color={C.muted} start={L(scene, 0, 0.1)}>faster</Lbl>
      <Bar x={300} y={340} w={px(12) - 300} color={GREY} bg="#b5bbc9" label="" start={L(scene, 0, 0.25)} grow />
      <Lbl x={720} y={250} w={900} size={44} color="#fff" start={L(scene, 0, 0.5)} end={fly0}>equal halves</Lbl>
      <Flag x={px(15)} y={190} y2={445} color={C.ink} start={l1 + 6} label="Plan 1 ends" drop />
      {/* hatched last piece of the slower lane */}
      <div style={{ position: 'absolute', left: px(15), top: 220, width: 300, height: 90, boxSizing: 'border-box', border: `4px solid ${C.red}`, borderRadius: 14, background: 'repeating-linear-gradient(135deg, #ef434366 0 11px, #fff 11px 22px)', opacity: landed ? 0 : win(f, l1 + 14) * (1 - ease(f, fly0, 6)) }} />
      <Lbl x={px(15)} y={310} w={300} size={44} align="center" color={C.red} start={l1 + 20} end={fly0}>5 min</Lbl>
      {/* the same words, in flight, then landed (narrower: faster typist) */}
      {f >= fly0 && (
        <div style={{ position: 'absolute', left: px(15) + lerpX(t), top: 220 + 120 * t, width: 300 - 120 * t, height: 90, boxSizing: 'border-box', border: `4px solid ${C.red}`, borderRadius: 14, background: 'repeating-linear-gradient(135deg, #ef434366 0 11px, #fff 11px 22px)' }} />
      )}
      <Lbl x={px(15) - 300} y={165} w={600} size={44} align="center" color={C.red} start={fly0} end={fly1}>same words</Lbl>
      <Lbl x={px(12) - 60} y={460} w={500} size={44} color={C.red} start={fly1} >same words, faster</Lbl>
    </>
  );
};
// x of the flying piece: from x(15) to x(17) (its landing spot at the end of the faster lane)
const lerpX = (t: number) => (px(12) - px(15)) * t;

// ============================================================ s2-fast
const S2Fast: SceneComponent = ({ scene }) => (
  <>
    <Bar x={300} y={220} w={420} color={TEAL} label="Ann" start={L(scene, 0, 0.1)} grow />
    <Bar x={px(7)} y={220} w={300} color={TEAL} hatched label="" start={L(scene, 0, 0.35)} end={L(scene, 1, 0.2)} />
    <Lbl x={px(7) + 60} y={235} w={300} size={46} color={C.red} start={L(scene, 0, 0.5)} end={L(scene, 1, 0.2)}>5 min</Lbl>
    <TexAt x={520} y={600} w={700} size={64} start={L(scene, 0, 0.7)} tex={'5\\times35=175'} />
    <Bar x={300} y={340} w={296} color={VIO} label="420" start={L(scene, 1, 0.35)} grow />
    <Bar x={596} y={340} w={124} color={VIO} hatched label="" start={L(scene, 1, 0.55)} />
    <Lbl x={658} y={358} w={124} align="center" size={44} color={C.red} start={L(scene, 1, 0.65)}>175</Lbl>
    <Flag x={px(7)} y={190} y2={430} color={C.ink} start={L(scene, 1, 0.1)} label="Plan 1 ends" drop />
    <Axis start={L(scene, 0, 0.3)} y={480} nums={{ 7: L(scene, 1, 0.1), 12: L(scene, 0, 0.5) }} />
    <TexAt x={560} y={730} w={800} size={64} start={L(scene, 2, 0.2)} tex={'420+175=595'} />
    <TexAt x={1300} y={730} w={800} size={64} start={L(scene, 2, 0.5)} tex={'595\\div7=85'} />
    <Mk x={1700} y={735} ok start={L(scene, 2, 0.8)} size={70} />
  </>
);

// ============================================================ s2-slow
const S2Slow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fly0 = L(scene, 0, 0.35), fly1 = L(scene, 0, 0.8);
  const t = kf(f, [[fly0, 0], [fly1, 1]]);
  return (
    <>
      <Chip x={1400} y={230} color={C.muted} size={36} start={NEG}>not to scale</Chip>
      <Bar x={300} y={220} w={700} color={TEAL} torn label="Ann" start={L(scene, 0, 0.05)} grow />
      <Bar x={300} y={340} w={950} color={VIO} torn label="Bo" start={L(scene, 0, 0.1)} grow />
      <div style={{ position: 'absolute', left: 1250 - 250 * t, top: 340 - 120 * t, width: 300 - 50 * t, height: 90, boxSizing: 'border-box', border: `4px solid ${C.red}`, borderRadius: 14, background: 'repeating-linear-gradient(135deg, #ef434366 0 11px, #fff 11px 22px)', opacity: win(f, L(scene, 0, 0.2)) }} />
      <Lbl x={1125} y={156} w={250} size={52} align="center" color={C.red} start={fly1} >k</Lbl>
      <Lbl x={1300} y={355} w={300} size={40} color={C.red} start={L(scene, 0, 0.3)} end={fly0}>last 5 min</Lbl>
      <Lbl x={1020} y={230} w={400} size={46} color={C.ink} start={L(scene, 1, 0.1)} >35k</Lbl>
      <TexAt x={520} y={560} w={700} size={64} start={L(scene, 1, 0.55)} tex={'\\dfrac{35k}{5}=7k'} />
      <Chip x={740} y={590} color={VIO} size={44} start={L(scene, 1, 0.85)}>Bo's speed = 7k</Chip>
      <Lbl x={840} y={235} w={120} size={46} color="#fff" align="center" start={L(scene, 2, 0.1)}>12</Lbl>
      <TexAt x={775} y={445} w={700} size={56} start={L(scene, 2, 0.4)} tex={'12+k'} />
      <TexAt x={1500} y={575} w={800} size={56} start={L(scene, 3, 0.35)} tex={'12+k+5=17+k'} />
    </>
  );
};

// ============================================================ s2-solve
const S2Solve: SceneComponent = ({ scene }) => (
  <>
    <TexAt x={610} y={120} w={1200} size={68} start={L(scene, 0, 0.45)} tex={'7k\\times(17+k)=420'} />
    <TexAt x={610} y={260} w={1200} size={68} start={L(scene, 1, 0.45)} tex={'k\\times(17+k)=60'} />
    <TexAt x={610} y={400} w={1200} size={68} start={L(scene, 2, 0.25)} tex={'3\\times(17+3)=3\\times20=60'} />
    <Mk x={1115} y={410} ok start={L(scene, 2, 0.45)} size={60} />
    <Chip x={1200} y={290} color={C.blue} size={44} start={L(scene, 2, 0.6)}>bigger k → more</Chip>
    <Chip x={1200} y={400} color={C.blue} size={44} start={L(scene, 2, 0.75)}>smaller k → less</Chip>
    <TexAt x={600} y={540} w={800} size={68} start={L(scene, 3, 0.2)} tex={'7\\times3=21'} />
    <TexAt x={1300} y={540} w={900} size={68} start={L(scene, 3, 0.45)} tex={'85+21='} />
    <Answer x={1700} y={580} value="106" start={L(scene, 3, 0.95)} chime={CHIME} />
    <Card x={180} y={720} w={1560} border={C.violet} size={40} start={L(scene, 4, 0.3)}>
      <div style={{ textAlign: 'center' }}>Two plans, a few minutes apart → follow the words that move</div>
    </Card>
  </>
);

// ============================================================ traps
const TrapCard: React.FC<{ x: number; y: number; letter: string; v: string; start: number; end: number; children: React.ReactNode }> = ({ x, y, letter, v, start, end, children }) => (
  <>
    <Card x={x} y={y} w={850} border={C.red} size={44} start={start}>
      <div style={{ height: 290, position: 'relative' }}>
        <div style={{ fontSize: 60, fontWeight: 900 }}><span style={{ color: C.muted }}>{letter}</span> {v}</div>
        {children}
      </div>
    </Card>
    <Mk x={x + 760} y={y - 20} ok={false} start={end} size={80} />
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const e = (i: number) => L(scene, i, 0.88);
  return (
    <>
      <TrapCard x={60} y={125} letter="C" v="85" start={L(scene, 0, 0.05)} end={e(0)}>
        <div style={{ position: 'absolute', top: 100, left: 0 }}>
          <Chip x={0} y={0} color={C.green} size={44} solid start={L(scene, 0, 0.25)}>Case 1: Bo faster ✓</Chip>
          <Chip x={0} y={95} color={C.red} size={44} start={L(scene, 0, 0.5)}>Case 2: missing</Chip>
        </div>
      </TrapCard>
      <TrapCard x={1010} y={125} letter="A" v="21" start={L(scene, 1, 0.05)} end={e(1)}>
        <div style={{ position: 'absolute', top: 100, left: 0 }}>
          <Chip x={0} y={0} color={C.red} size={44} start={L(scene, 1, 0.5)}>Case 1: missing</Chip>
          <Chip x={0} y={95} color={C.green} size={44} solid start={L(scene, 1, 0.25)}>Case 2: Bo slower ✓</Chip>
        </div>
      </TrapCard>
      <TrapCard x={60} y={490} letter="B" v="64" start={L(scene, 2, 0.05)} end={e(2)}>
        <div style={{ position: 'absolute', top: 90, left: 0 }}>
          <TexAt x={0} y={0} w={500} align="left" size={64} start={L(scene, 2, 0.35)} tex={'85-21=64'} />
          <Lbl x={0} y={110} w={800} size={44} color={C.muted} start={L(scene, 2, 0.6)}>but we need the <span style={{ textDecoration: 'underline', color: C.red }}>sum</span></Lbl>
        </div>
      </TrapCard>
      <TrapCard x={1010} y={490} letter="D" v="100" start={L(scene, 3, 0.05)} end={e(3)}>
        <div style={{ position: 'absolute', top: 78, left: 0 }}>
          <TexAt x={0} y={0} w={500} align="left" size={64} start={L(scene, 3, 0.3)} tex={'85+15=100'} />
          <TexAt x={0} y={78} w={800} align="left" size={48} start={L(scene, 3, 0.55)} tex={'\\text{words/min}+\\text{min}'} />
          <Lbl x={0} y={145} w={800} size={42} color={C.red} start={L(scene, 3, 0.65)}>15 = the team's time</Lbl>
        </div>
      </TrapCard>
    </>
  );
};

// ============================================================ variant
const Variant: SceneComponent = ({ scene }) => (
  <>{VARIANT([L(scene, 0, 0.35), L(scene, 0, 0.55), L(scene, 1, 0.1), L(scene, 1, 0.6), L(scene, 2, 0.3)], 52, 1720, 100, 130)}</>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    {VARIANT([NEVER, NEVER, NEVER, NEVER, NEVER], 38, 1250, 100, 130)}
    <Countdown scene={scene} seconds={5} x={1620} y={520} tick={TICK} />
  </>
);

// ============================================================ variant-sol
const VariantSol: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const c1End = l(2, 0.0);
  const c2End = l(6, 0.05);
  return (
    <>
      <Chip x={150} y={125} color={TEAL} solid size={52} start={l(0, 0.05)} end={c1End}>Green slower</Chip>
      <TexAt x={560} y={250} w={800} size={64} start={l(0, 0.35)} end={c1End} tex={'120\\div20=6'} />
      <TexAt x={560} y={380} w={800} size={64} start={l(0, 0.7)} end={c1End} tex={'6-4=2'} />
      <TexAt x={1380} y={250} w={800} size={64} start={l(1, 0.25)} end={c1End} tex={'240\\div2=120'} />
      <TexAt x={1380} y={380} w={800} size={64} start={l(1, 0.65)} end={c1End} tex={'120-20=100'} />
      <Chip x={1260} y={105} color={TEAL} size={44} start={c1End + 6}>Green slower: 100</Chip>
      <Chip x={150} y={125} color={VIO} solid size={52} start={l(2, 0.05)} end={c2End}>Purple slower</Chip>
      <Bar x={300} y={220} w={700} h={80} color={TEAL} torn label="Green" start={l(2, 0.2)} end={c2End} grow />
      <Bar x={1000} y={220} w={250} h={80} color={TEAL} hatched label="" start={l(2, 0.45)} end={c2End} />
      <Lbl x={1125} y={305} w={250} size={52} align="center" color={C.red} start={l(2, 0.5)} end={c2End}>k</Lbl>
      <Lbl x={1280} y={235} w={500} size={44} start={l(2, 0.6)} end={c2End}>20k jars</Lbl>
      <TexAt x={560} y={400} w={800} size={60} start={l(3, 0.1)} end={c2End} tex={'20k\\div4=5k'} />
      <TexAt x={1380} y={400} w={800} size={60} start={l(3, 0.55)} end={c2End} tex={'6+k+4=10+k'} />
      <TexAt x={760} y={510} w={1300} size={60} start={l(4, 0.15)} end={c2End} tex={'5k\\times(10+k)=120'} />
      <TexAt x={760} y={605} w={1300} size={60} start={l(4, 0.6)} end={c2End} tex={'k\\times(10+k)=24'} />
      <TexAt x={520} y={705} w={800} size={60} start={l(5, 0.1)} end={c2End} tex={'2\\times(10+2)=2\\times12=24'} />
      <TexAt x={1150} y={705} w={400} size={60} start={l(5, 0.45)} end={c2End} tex={'k=2'} />
      <TexAt x={1500} y={705} w={800} size={60} start={l(5, 0.7)} end={c2End} tex={'5\\times2=10'} />
      <TexAt x={760} y={330} w={1300} size={110} start={l(6, 0.2)} tex={'100+10='} />
      <Lbl x={1260} y={355} w={500} size={110} color={C.green} weight={900} start={l(6, 0.8)}>110 ✓</Lbl>
      <Sequence from={l(6, 0.95)}><Audio src={CHIME} volume={0.25} /></Sequence>
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Bar x={300} y={230} w={720} color={TEAL} label="Ann" start={L(scene, 0, 0.1)} end={L(scene, 1, 0.1)} grow />
    <Bar x={300} y={350} w={1200} color={VIO} label="Bo" start={L(scene, 0, 0.2)} end={L(scene, 1, 0.1)} grow />
    <Flag x={px(20)} y={200} y2={450} color={C.red} start={L(scene, 0, 0.5)} end={L(scene, 1, 0.1)} label="last one sets the time" drop />
    <Card x={300} y={260} w={600} border={C.green} size={64} start={L(scene, 1, 0.15)}>
      <div style={{ textAlign: 'center' }}>Bo faster<br />85 ✓</div>
    </Card>
    <Card x={1020} y={260} w={600} border={C.green} size={64} start={L(scene, 1, 0.45)}>
      <div style={{ textAlign: 'center' }}>Bo slower<br />21 ✓</div>
    </Card>
    <SignOff start={L(scene, 2, 0.1)} text="Now go try the variant again without me!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  's1-setup': S1Setup,
  's1-fast': S1Fast,
  's1-slow': S1Slow,
  's1-solve': S1Solve,
  's2-idea': S2Idea,
  's2-fast': S2Fast,
  's2-slow': S2Slow,
  's2-solve': S2Solve,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: one report page cut down the middle, Ann on the left, Bo "?" on the right. No answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Half', <span key="a" style={{ color: C.red }}>Each?</span>]}>
    <div style={{ width: 600, height: 560, position: 'relative' }}>
      <div style={{ position: 'absolute', left: 20, top: 20, width: 560, height: 420, background: '#fff', borderRadius: 24, boxShadow: '0 8px 30px rgba(30,40,80,0.16)', border: `5px solid ${C.ink}` }}>
        <div style={{ textAlign: 'center', fontSize: 58, fontWeight: 900, marginTop: 24 }}>840 words</div>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 36, right: 36, top: 130 + i * 52, height: 20, borderRadius: 10, background: '#e3e6ee' }} />
        ))}
        <div style={{ position: 'absolute', left: 278, top: 100, bottom: 10, borderLeft: `8px dashed ${C.red}` }} />
      </div>
      <div style={{ position: 'absolute', left: 6, top: 420, background: TEAL, color: '#fff', borderRadius: 999, padding: '6px 24px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>Ann 35/min</div>
      <div style={{ position: 'absolute', right: 6, top: 420, background: VIO, color: '#fff', borderRadius: 999, padding: '6px 24px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>Bo ?/min</div>
    </div>
  </ThumbFrame>
);
