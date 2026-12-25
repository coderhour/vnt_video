import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ArcArrow, BASE, BH, Bars, BlockRow, BX, Card, CHIME, Choices5, Chip, Lbl, Svg, TexAt, TICK, TX, Track, win } from './parts';
import { Tex } from '../../lib/Tex';

const L = at;
const GREY = '#9aa1b2';
const LIGHT = '#b7a8ff';

/** The x7/6 arrow (with its label) from bar k to bar k+1. */
const Step: React.FC<{ k: number; start: number; end?: number; size?: number }> = ({ k, start, end, size = 48 }) => {
  const f = useCurrentFrame();
  const y1 = BASE - BH[k] - 12, y2 = BASE - BH[k + 1] - 12;
  return (
    <>
      <Svg><ArcArrow x1={BX(k)} y1={y1} x2={BX(k + 1)} y2={y2} lift={50} prog={ease(f, start, 14)} o={win(f, start, end)} /></Svg>
      <TexAt x={(BX(k) + BX(k + 1)) / 2} y={Math.min(y1, y2) - 195} w={200} size={size} start={start + 8} end={end} tex={'\\times\\dfrac76'} />
    </>
  );
};

const SIX = (f: number, scene: Parameters<SceneComponent>[0], line: number, t0: number, end?: number) => ({ f, scene, line, t0, end });
void SIX;

// ============================================================ sol2-back
export const Sol2Back: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = L(scene, 1, 0);
  return (
    <>
      <Svg>
        <Track
          y={560}
          token={false}
          ring={{ k: 6, at: 0, color: C.green }}
          lit={[0, 1, 2, 3, 4, 5].map((k) => ({ k, at: L(scene, 1, 0.1 + 0.13 * k), color: C.violet }))}
          hops={[0, 1, 2, 3, 4, 5].map((k) => ({ a: k, b: 6, at: L(scene, 2, 0.1 + 0.1 * k) }))}
        />
        <ArcArrow x1={TX(6)} y1={440} x2={TX(4)} y2={440} lift={80} o={win(f, L(scene, 0, 0.5), e)} prog={ease(f, L(scene, 0, 0.5), 16)} />
      </Svg>
      <TexAt x={960} y={250} w={1300} size={56} start={0} end={L(scene, 0, 0.45)} tex={'\\dfrac16+\\dfrac5{6^2}+\\dfrac{10}{6^3}+\\dfrac{10}{6^4}+\\dfrac5{6^5}+\\dfrac1{6^6}'} />
      <Lbl x={TX(5)} y={290} w={500} align="center" size={52} color={C.violet} start={L(scene, 0, 0.55)} end={e}>look back 1 roll</Lbl>
      <TexAt x={1500} y={300} w={400} size={56} start={L(scene, 2, 0.7)} tex={'\\text{each }\\dfrac16'} />
      <TexAt x={960} y={665} w={1700} size={48} start={L(scene, 3, 0.1)} tex={'\\text{chance}(6)=\\dfrac{\\text{chance}(0)+\\text{chance}(1)+\\dots+\\text{chance}(5)}{6}'} />
      <Lbl x={960} y={790} w={1600} align="center" size={44} color={C.muted} start={L(scene, 3, 0.55)}>only ONE total comes right before 6, so we add</Lbl>
      <Chip x={145} y={200} color={C.green} solid size={48} start={L(scene, 4, 0.4)}>chance 1</Chip>
    </>
  );
};

// ============================================================ sol2-small
export const Sol2Small: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 3, 0.2);
  return (
    <>
      <Svg>
        <Bars items={[{ k: 1, at: L(scene, 0, 0.7) }, { k: 2, at: L(scene, 2, 0.6) }]} />
        <ArcArrow x1={BX(1)} y1={BASE - BH[1] - 12} x2={BX(2)} y2={BASE - BH[2] - 12} lift={50} prog={ease(f, a, 14)} o={ease(f, a, 8)} />
      </Svg>
      <TexAt x={1065} y={380} w={300} size={52} start={a + 8} tex={'\\times\\dfrac76'} />
      <TexAt x={500} y={160} w={900} size={52} start={L(scene, 0, 0.3)} tex={'\\text{chance}(1)=1\\div6=\\dfrac16'} />
      <TexAt x={500} y={330} w={900} size={52} start={L(scene, 1, 0.4)} tex={'\\text{list for }2:\\ 1+\\dfrac16=\\dfrac76'} />
      <TexAt x={500} y={490} w={900} size={52} start={L(scene, 2, 0.35)} tex={'\\dfrac76\\div6=\\dfrac7{36}'} />
      <TexAt x={500} y={650} w={900} size={52} start={L(scene, 3, 0.55)} tex={'\\dfrac16\\times\\dfrac76=\\dfrac7{36}'} />
    </>
  );
};

// ============================================================ sol2-why
export const Sol2Why: SceneComponent = ({ scene }) => {
  const l2 = L(scene, 2, 0);
  const bl = 330;
  return (
    <>
      <Lbl x={40} y={215} w={280} size={40} color={C.muted} start={L(scene, 0, 0.1)} end={l2}>list for 2</Lbl>
      <BlockRow x={bl} y={200} h={80} items={[{ label: '1', color: GREY, w: 130, at: L(scene, 0, 0.15), end: l2 }, { label: 'p_1', color: C.violet, w: 130, at: L(scene, 0, 0.25), end: l2 }]} />
      <Lbl x={40} y={335} w={280} size={40} color={C.muted} start={L(scene, 0, 0.45)}>list for 3</Lbl>
      <BlockRow x={bl} y={320} h={80} items={[{ label: '1', color: GREY, w: 130, at: L(scene, 0, 0.5) }, { label: 'p_1', color: C.violet, w: 130, at: L(scene, 0, 0.5) }, { label: 'p_2', color: C.amber, w: 130, at: L(scene, 0, 0.72) }]} />
      <Lbl x={bl + 276} y={405} w={200} size={40} color={C.amber} start={L(scene, 0, 0.78)}>new</Lbl>
      <TexAt x={520} y={115} w={800} size={40} color={C.muted} start={L(scene, 0, 0.2)} tex={'p_n=\\text{chance for total }n'} />
      <TexAt x={1440} y={170} w={800} size={56} start={L(scene, 1, 0.45)} end={L(scene, 3, 0)} tex={'(1+p_1)\\div6=p_2'} />
      {/* line 2: the old list becomes six equal blocks of the same total length, plus one more */}
      <Lbl x={40} y={485} w={280} size={40} color={C.muted} start={L(scene, 2, 0.15)}>old list + new</Lbl>
      <BlockRow x={bl} y={470} h={80} gap={6} ls={38} items={[0, 1, 2, 3, 4, 5].map((i) => ({ label: 'p_2', color: LIGHT, w: 70, at: L(scene, 2, 0.15 + 0.03 * i) })).concat([{ label: 'p_2', color: C.amber, w: 70, at: L(scene, 2, 0.5) }])} />
      <Lbl x={330 + 6 * 76 + 35 - 60} y={550} w={120} align="center" size={36} color={C.amber} start={L(scene, 2, 0.5)}>new</Lbl>
      <TexAt x={560} y={540} w={400} size={56} start={L(scene, 2, 0.3)} tex={'6\\times p_2'} />
      <TexAt x={600} y={605} w={800} size={56} start={L(scene, 2, 0.55)} tex={'+1\\text{ more}=7\\times p_2'} />
      <TexAt x={600} y={680} w={900} size={56} start={L(scene, 2, 0.75)} tex={'p_3=\\dfrac{7p_2}{6}=\\dfrac76p_2'} />
      <Svg>
        <Bars items={[{ k: 1, at: -100 }, { k: 2, at: -100 }, { k: 3, at: L(scene, 2, 0.8) }, { k: 4, at: L(scene, 3, 0.2) }, { k: 5, at: L(scene, 3, 0.45) }, { k: 6, at: L(scene, 3, 0.7), color: C.green }]} />
      </Svg>
      <Step k={1} start={-100} />
      <Step k={2} start={L(scene, 2, 0.85)} />
      <Step k={3} start={L(scene, 3, 0.15)} />
      <Step k={4} start={L(scene, 3, 0.4)} />
      <Step k={5} start={L(scene, 3, 0.65)} />
    </>
  );
};

// ============================================================ sol2-finish
export const Sol2Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = L(scene, 4, 0);
  const steps = [1, 2, 3, 4, 5].map((k) => L(scene, 0, 0.3 + 0.14 * k));
  const n = steps.filter((s) => f >= s).length;
  return (
    <>
      <Svg><Bars items={[1, 2, 3, 4, 5].map((k) => ({ k, at: -100, end: e })).concat([{ k: 6, at: -100, end: e, color: C.green } as never])} /></Svg>
      {[1, 2, 3, 4, 5].map((k) => <Step key={k} k={k} start={steps[k - 1]} end={e} />)}
      <TexAt x={500} y={135} w={900} size={56} start={0} end={e} tex={'\\dfrac16\\times\\dfrac76\\times\\dfrac76\\times\\dfrac76\\times\\dfrac76\\times\\dfrac76'} />
      <Lbl x={100} y={285} w={800} size={48} color={C.violet} start={steps[0]} end={e}>{`times 7/6: ${n} of 5`}</Lbl>
      <TexAt x={500} y={355} w={900} size={64} start={L(scene, 1, 0.3)} end={e} tex={'7^5=16807'} />
      <TexAt x={500} y={435} w={900} size={40} color={C.muted} start={L(scene, 1, 0.55)} end={e} tex={'7\\to49\\to343\\to2401\\to16807'} />
      <TexAt x={500} y={495} w={900} size={56} start={L(scene, 2, 0.4)} end={e} tex={'6\\times6^5=6^6=46656'} />
      <TexAt x={440} y={610} w={800} size={64} start={L(scene, 3, 0.25)} end={e} tex={'\\dfrac{16807}{46656}\\approx0.360'} />
      <Chip x={730} y={650} color={C.green} solid size={52} start={L(scene, 3, 0.4)} end={e}>✓ C</Chip>
      <Lbl x={100} y={775} w={700} size={48} color={C.green} start={L(scene, 3, 0.7)} end={e}>about 36%</Lbl>
      <Card x={200} y={250} w={1500} start={L(scene, 4, 0.1)} border={C.violet} size={56}>small total: list the ways</Card>
      <Card x={200} y={470} w={1500} start={L(scene, 4, 0.5)} border={C.green} size={56}>long list: look back one roll</Card>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0), l5 = L(scene, 5, 0);
  const hit = 504, miss = 896;
  return (
    <>
      <Choices5 x={110} y={125} good={0} bad={{ 0: L(scene, 0, 0.05), 1: l1 + 2, 4: l2 + 2, 3: l3 + 2 }} />
      {/* A: only the big arc */}
      <Svg>
        <g opacity={1 - ease(f, l1, 8)}><Track y={640} token={false} hops={[{ a: 0, b: 6, at: L(scene, 0, 0.3) }]} /></g>
      </Svg>
      <TexAt x={900} y={745} w={700} size={52} color={C.muted} start={L(scene, 0, 0.6)} end={l1} tex={'2+4,\\ 3+3,\\ \\dots'} />
      <Lbl x={1250} y={752} w={400} size={48} color={C.red} start={L(scene, 0, 0.65)} end={l1}>missing</Lbl>
      {/* B: average roll */}
      <TexAt x={520} y={320} w={900} size={56} start={L(scene, 1, 0.15)} end={l2} tex={'\\dfrac{1+2+3+4+5+6}{6}=\\dfrac72'} />
      <TexAt x={520} y={540} w={900} size={56} start={L(scene, 1, 0.4)} end={l2} tex={'1\\div\\dfrac72=\\dfrac27'} />
      <Card x={1040} y={310} w={820} start={L(scene, 1, 0.6)} end={l2} border={C.red} size={44}>far-away totals: very close to <Tex tex={'\\dfrac27\\approx0.286'} size={48} /></Card>
      <Card x={1040} y={570} w={820} start={L(scene, 1, 0.8)} end={l2} border={C.green} size={44}>total 6: about <Tex tex={'0.360'} size={48} /></Card>
      <Lbl x={520} y={478} w={600} align="center" size={40} color={C.muted} start={L(scene, 1, 0.25)} end={l2}>average roll</Lbl>
      <Lbl x={520} y={690} w={700} align="center" size={40} color={C.muted} start={L(scene, 1, 0.5)} end={l2}>about 1 hit every 7/2 steps</Lbl>
      {/* E: hit / miss boxes to scale */}
      <Svg>
        <g opacity={win(f, L(scene, 2, 0.3), l3)}>
          <rect x={260} y={400} width={hit} height={150} rx={18} fill={C.green} opacity={0.85} />
          <rect x={260 + hit} y={400} width={miss} height={150} rx={18} fill={C.red} opacity={0.75} />
          <line x1={960} y1={360} x2={960} y2={590} stroke={C.ink} strokeWidth={5} strokeDasharray="12 10" />
        </g>
      </Svg>
      <Lbl x={260 + hit / 2} y={445} w={hit} align="center" size={56} color="#fff" start={L(scene, 2, 0.35)} end={l3}>hit 36%</Lbl>
      <Lbl x={260 + hit + miss / 2} y={445} w={miss} align="center" size={56} color="#fff" start={L(scene, 2, 0.4)} end={l3}>miss 64%</Lbl>
      <Lbl x={960} y={290} w={400} align="center" size={52} color={C.red} start={L(scene, 2, 0.55)} end={l3}>1/2 would be here</Lbl>
      {/* D: one multiplication too many */}
      <TexAt x={960} y={300} w={1500} size={56} start={L(scene, 3, 0.15)} end={l4} tex={'\\dfrac{16807}{46656}\\times\\dfrac76=\\dfrac{117649}{279936}'} />
      <Svg>
        <Bars items={[1, 2, 3, 4, 5].map((k) => ({ k, at: L(scene, 3, 0.1) })).concat([{ k: 6, at: L(scene, 3, 0.1), color: C.green } as never, { k: 7, at: L(scene, 5, 0.3) } as never])} />
        <rect x={BX(7) - 50} y={BASE - 420} width={100} height={420} rx={10} fill="none" stroke={C.red} strokeWidth={6} strokeDasharray="14 10" opacity={win(f, L(scene, 3, 0.55), l4)} />
        <ArcArrow x1={BX(6)} y1={BASE - BH[6] - 12} x2={BX(7)} y2={BASE - 420 - 12} lift={50} dash color={C.red} prog={1} o={win(f, L(scene, 3, 0.55), l4)} />
      </Svg>
      <Lbl x={BX(7)} y={BASE - 300} w={160} align="center" size={90} color={C.red} start={L(scene, 3, 0.6)} end={l4}>?</Lbl>
      <TexAt x={(BX(6) + BX(7)) / 2} y={185} w={220} size={48} start={L(scene, 3, 0.6)} end={l4} tex={'\\times\\dfrac76'} />
      {/* 7: no single roll is a seven */}
      <Lbl x={40} y={295} w={280} size={40} color={C.muted} start={L(scene, 4, 0.1)}>list for 7</Lbl>
      <BlockRow x={330} y={280} h={80} gap={8} items={[0, 1, 2, 3, 4, 5, 6].map((k) => ({ label: k === 0 ? '\\cancel{0}' : String(k), color: k === 0 ? '#cfd3df' : C.violet, w: 100, at: L(scene, 4, 0.15 + 0.05 * k) }))} />
      <Svg>
        <g opacity={win(f, L(scene, 4, 0.4))}>
          <path d="M 150 720 Q 525 440 900 720" fill="none" stroke={C.red} strokeWidth={8} strokeLinecap="round" />
          <circle cx={150} cy={720} r={16} fill={C.ink} /><circle cx={900} cy={720} r={16} fill={C.ink} />
          <rect x={485} y={540} width={80} height={80} rx={18} fill="#fff" stroke={C.red} strokeWidth={6} />
          <text x={525} y={598} textAnchor="middle" fontSize={56} fontWeight={900} fill={C.red}>7</text>
          <line x1={470} y1={625} x2={580} y2={535} stroke={C.red} strokeWidth={9} strokeLinecap="round" />
        </g>
      </Svg>
      <TexAt x={1580} y={125} w={500} size={44} start={L(scene, 4, 0.55)} tex={'\\dfrac{117649}{279936}-\\dfrac16'} />
      <TexAt x={1500} y={270} w={700} size={52} start={L(scene, 5, 0.15)} tex={'=\\dfrac{70993}{279936}\\approx0.254'} />
      <Svg>
        <polygon points="1618,398 1632,366 1650,388 1668,366 1682,398" fill={C.amber} opacity={ease(f, L(scene, 5, 0.6), 10)} />
      </Svg>
      <Lbl x={BX(7)} y={BASE - BH[7] - 70} w={160} align="center" size={48} color={C.amber} start={L(scene, 5, 0.5)}>≈ 25%</Lbl>
    </>
  );
};

// ============================================================ variant
const VQ: React.FC<{ y: number; size: number }> = ({ y, size }) => (
  <div style={{ position: 'absolute', left: 110, top: y, width: 1700, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    A fair four-sided die (<Tex tex="1,2,3,4" size={size} />) is rolled again and again, and a running total is kept. What is the probability that the running total is exactly <Tex tex="4" size={size} /> at some point?
  </div>
);
export const VariantQ: SceneComponent = ({ scene }) => (
  <>
    <VQ y={120} size={50} />
    <Svg><Track y={700} n={8} ring={{ k: 4, at: L(scene, 1, 0.6), color: C.green }} /></Svg>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VQ y={100} size={44} />
    <Countdown scene={scene} seconds={5} x={960} y={640} tick={TICK} />
  </>
);

export const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const cx = [250, 500, 750, 1000];
  const st = [0.15, 0.4, 0.65].map((t) => L(scene, 2, t));
  const n = st.filter((s) => f >= s).length;
  return (
    <>
      <TexAt x={500} y={170} w={800} size={56} start={L(scene, 0, 0.4)} end={l4} tex={'\\text{chance}(1)=\\dfrac14'} />
      <Lbl x={40} y={345} w={280} size={40} color={C.muted} start={L(scene, 1, 0.1)} end={l2}>old list + new</Lbl>
      <BlockRow x={330} y={330} h={80} gap={8} items={[0, 1, 2, 3].map((i) => ({ label: 'p', color: C.violet, w: 120, at: L(scene, 1, 0.12 + 0.05 * i), end: l2 })).concat([{ label: 'p', color: C.amber, w: 120, at: L(scene, 1, 0.5), end: l2 }])} />
      <Lbl x={330} y={425} w={700} size={40} color={C.muted} start={L(scene, 1, 0.5)} end={l2}>p = the last chance</Lbl>
      <TexAt x={1400} y={310} w={700} size={56} start={L(scene, 1, 0.55)} end={l2} tex={'4p+p=5p'} />
      <TexAt x={1400} y={410} w={700} size={56} start={L(scene, 1, 0.8)} end={l2} tex={'5p\\div4'} />
      <Svg>
        {cx.map((x, i) => (
          <g key={i} opacity={win(f, L(scene, 2, 0.05 + 0.1 * i), l4)}>
            <circle cx={x} cy={640} r={48} fill="#fff" stroke={C.violet} strokeWidth={6} />
            <text x={x} y={658} textAnchor="middle" fontSize={52} fontWeight={900} fill={C.violet}>{i + 1}</text>
          </g>
        ))}
        {st.map((s, i) => <ArcArrow key={i} x1={cx[i] + 58} y1={620} x2={cx[i + 1] - 58} y2={620} lift={36} prog={ease(f, s, 14)} o={win(f, s, l4)} />)}
      </Svg>
      {st.map((s, i) => <TexAt key={i} x={(cx[i] + cx[i + 1]) / 2} y={440} w={200} size={48} start={s + 8} end={l4} tex={'\\times\\dfrac54'} />)}
      <Lbl x={1100} y={540} w={500} size={52} color={C.violet} start={st[0]} end={l4}>{`step ${n} of 3`}</Lbl>
      <TexAt x={1500} y={620} w={760} size={56} start={L(scene, 2, 0.75)} end={l4} tex={'\\dfrac14\\times\\left(\\dfrac54\\right)^3'} />
      <TexAt x={1480} y={170} w={760} size={56} start={L(scene, 3, 0.2)} end={l4} tex={'5^3=125'} />
      <TexAt x={1480} y={300} w={760} size={56} start={L(scene, 3, 0.55)} end={l4} tex={'4\\times4^3=4^4=256'} />
      <TexAt x={560} y={250} w={640} size={96} color={C.green} start={L(scene, 4, 0.2)} tex={'\\dfrac{125}{256}'} />
      <Answer x={230} y={400} value="✓" start={L(scene, 4, 1)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  return (
    <>
      <Svg>
        <g opacity={1 - ease(f, l1, 8)}>
          <Track y={560} token={false} ring={{ k: 6, at: 0, color: C.green }} hops={[0, 1, 2, 3, 4, 5].map((k) => ({ a: k, b: 6, at: L(scene, 0, 0.25 + 0.08 * k) }))} />
        </g>
      </Svg>
      <Lbl x={40} y={265} w={280} size={40} color={C.muted} start={L(scene, 1, 0.15)}>list for 2</Lbl>
      <BlockRow x={330} y={250} h={80} items={[{ label: '1', color: GREY, w: 130, at: L(scene, 1, 0.15) }, { label: 'p_1', color: C.violet, w: 130, at: L(scene, 1, 0.15) }]} />
      <Lbl x={40} y={405} w={280} size={40} color={C.muted} start={L(scene, 1, 0.45)}>list for 3</Lbl>
      <BlockRow x={330} y={390} h={80} items={[{ label: '1', color: GREY, w: 130, at: L(scene, 1, 0.45) }, { label: 'p_1', color: C.violet, w: 130, at: L(scene, 1, 0.45) }, { label: 'p_2', color: C.amber, w: 130, at: L(scene, 1, 0.65) }]} />
      <SignOff start={L(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};
void [Audio, Sequence, Choices5];
