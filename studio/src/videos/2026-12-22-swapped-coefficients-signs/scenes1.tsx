import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { A, B, BoxTex, Card, ChoiceRow, Chip, GA, GB, Grid, HL, L, Lbl, Mk, OK, QuestionCard, RED, TICK, TexRow, TexSwap, hl, red } from './parts';

// ============================================================ intro
const Kid: React.FC<{ x: number; y: number; letter: string; color: string; start: number; skin: string; hair: string }> = ({ x, y, letter, color, start, skin, hair }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  const bob = Math.sin((f / 30) * Math.PI) * 4;
  return (
    <svg style={{ position: 'absolute', left: x - 170, top: y - 90 + bob, transform: `scale(${s})`, transformOrigin: '170px 250px' }} width={340} height={420} viewBox="-170 -90 340 420">
      <rect x={-70} y={70} width={140} height={170} rx={50} fill={color} opacity={0.85} />
      <circle cx={0} cy={0} r={70} fill={skin} />
      <path d="M-72 -8 Q-60 -80 0 -78 Q60 -80 72 -8 Q40 -48 0 -44 Q-40 -48 -72 -8Z" fill={hair} />
      <circle cx={-25} cy={6} r={7} fill={C.ink} />
      <circle cx={25} cy={6} r={7} fill={C.ink} />
      <path d="M-22 32 Q0 52 22 32" stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" />
      <rect x={-72} y={96} width={144} height={150} rx={18} fill="#fff" stroke={color} strokeWidth={8} />
      <text x={0} y={206} textAnchor="middle" fontSize={120} fontWeight={900} fontStyle="italic" fill={color}>{letter}</text>
      <circle cx={-80} cy={150} r={20} fill={skin} />
      <circle cx={80} cy={150} r={20} fill={skin} />
    </svg>
  );
};

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Kid x={300} y={210} letter="a" color={GA} start={4} skin="#f5c9a0" hair="#4b3326" />
      <Kid x={1620} y={210} letter="b" color={GB} start={14} skin="#e7b48a" hair="#1f1f2e" />
      {range(20).map((i) => {
        const p = ease(f, 20 + i * 2, 10);
        return (
          <div key={i} style={{ position: 'absolute', left: 150 + i * 83, top: 640, width: 78, height: 78, boxSizing: 'border-box', borderRadius: 14, background: C.card, border: `4px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900, color: C.ink, opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
            {i + 1}
          </div>
        );
      })}
      <TexRow x={960} y={170} w={900} align="center" size={86} tex={`${A}x+${B}y=1`} start={L(scene, 1, 0.1)} />
      <TexRow x={960} y={300} w={900} align="center" size={86} tex={`${B}x+${A}y=2`} start={L(scene, 1, 0.25)} />
      <Chip x={720} y={450} start={L(scene, 1, 0.5)} color={C.amber} size={56}>x, y ≥ 0 ?</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={110} y={120} w={1700} size={58} q={{ r1: 0, r2: 0, r3: 0, mark: L(scene, 3, 0.55) }} />
    <ChoiceRow x={300} y={640} start={(i) => (i < 3 ? L(scene, 4, 0.12 + i * 0.3) : L(scene, 5, 0.12 + (i - 3) * 0.45))} />
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const boxes = ['solve → x, y', 'both ≥ 0 ?', 'count'];
  return (
    <>
      <Grid start={4} />
      <Chip x={940} y={140} start={L(scene, 0, 0.3)} color={C.ink} size={56}>20 × 20 = 400 pairs</Chip>
      {boxes.map((t, i) => {
        const s = L(scene, 1, 0.1 + i * 0.22);
        const o = ease(f, s, 10);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: 940 + i * 300, top: 330, width: 250, height: 130, boxSizing: 'border-box', borderRadius: 24, background: C.card, border: `6px solid ${[GA, C.amber, GB][i]}`, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 40, fontWeight: 900, lineHeight: 1.15, opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>{t}</div>
            {i < 2 && <div style={{ position: 'absolute', left: 1192 + i * 300, top: 366, fontSize: 56, fontWeight: 900, color: C.muted, opacity: o }}>→</div>}
          </div>
        );
      })}
      <TexRow x={940} y={560} size={60} start={L(scene, 1, 0.55)} tex={`\\text{count only if }${hl('x\\ge0\\text{ and }y\\ge0')}`} w={920} />
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={110} y={120} w={1250} size={48} q={{ r1: 0, r2: 0, r3: 0 }} />
    <div style={{ position: 'absolute', left: 0, top: 0 }}>
      <ChoiceRow x={110} y={620} start={() => 0} />
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-solve
export const Solve: SceneComponent = ({ scene }) => {
  const e4 = L(scene, 4, 0.0) - 4;
  const X = 790;
  const aby = `{\\color{#0cc281}a}{\\color{#7b61ff}b}y`;
  return (
    <>
      <TexRow x={110} y={130} size={60} tex={`${A}x+${B}y=1`} start={L(scene, 0, 0.5)} end={e4} />
      <TexRow x={110} y={215} size={60} tex={`${B}x+${A}y=2`} start={L(scene, 0, 0.65)} end={e4} />
      {/* multiply */}
      <TexRow x={520} y={130} size={52} tex={`\\times ${A}\\ \\to`} start={L(scene, 1, 0.2)} end={e4} w={240} />
      <TexRow x={520} y={215} size={52} tex={`\\times ${B}\\ \\to`} start={L(scene, 1, 0.45)} end={e4} w={240} />
      <TexSwap x={X} y={130} size={60} start={L(scene, 1, 0.25)} swap={L(scene, 2, 0.12)} end={e4} a={`${A}^2x+${hl(aby)}=${A}`} b={`${A}^2x+\\cancel{${aby}}=${A}`} />
      <TexSwap x={X} y={215} size={60} start={L(scene, 1, 0.5)} swap={L(scene, 2, 0.12)} end={e4} a={`${B}^2x+${hl(aby)}=2${B}`} b={`${B}^2x+\\cancel{${aby}}=2${B}`} />
      <Lbl x={520} y={310} size={40} color={C.muted} start={L(scene, 2, 0.3)} end={e4}>subtract</Lbl>
      <TexRow x={X} y={300} size={60} tex={`(${A}^2-${B}^2)x=${A}-2${B}`} start={L(scene, 2, 0.4)} end={e4} />
      {/* y */}
      <TexRow x={520} y={405} size={52} tex={`\\times ${B}\\ \\to`} start={L(scene, 3, 0.1)} end={e4} w={240} />
      <TexRow x={520} y={490} size={52} tex={`\\times ${A}\\ \\to`} start={L(scene, 3, 0.2)} end={e4} w={240} />
      <TexSwap x={X} y={405} size={60} start={L(scene, 3, 0.12)} swap={L(scene, 3, 0.5)} end={e4} a={`${A}${B}x+${B}^2y=${B}`.replace(`${A}${B}x`, hl(`${A}${B}x`))} b={`\\cancel{${A}${B}x}+${B}^2y=${B}`} />
      <TexSwap x={X} y={490} size={60} start={L(scene, 3, 0.22)} swap={L(scene, 3, 0.5)} end={e4} a={`${A}${B}x+${A}^2y=2${A}`.replace(`${A}${B}x`, hl(`${A}${B}x`))} b={`\\cancel{${A}${B}x}+${A}^2y=2${A}`} />
      <Lbl x={520} y={585} size={40} color={C.muted} start={L(scene, 3, 0.62)} end={e4}>subtract</Lbl>
      <TexRow x={X} y={575} size={60} tex={`(${A}^2-${B}^2)y=2${A}-${B}`} start={L(scene, 3, 0.65)} end={e4} />
      {/* a = b */}
      <Card x={150} y={120} w={1620} h={420} start={L(scene, 4, 0.0)} end={L(scene, 6, 0.0)} color={RED}>
        <div />
      </Card>
      <Chip x={190} y={150} start={L(scene, 4, 0.05)} end={L(scene, 6, 0.0)} color={RED} size={52}>if a = b</Chip>
      <TexRow x={260} y={290} size={72} tex={`${A}(x+y)=1`} start={L(scene, 4, 0.5)} end={L(scene, 6, 0.0)} w={560} />
      <TexRow x={1080} y={290} size={72} tex={`${A}(x+y)=2`} start={L(scene, 4, 0.68)} end={L(scene, 6, 0.0)} w={560} />
      <Mk x={880} y={290} ok={false} start={L(scene, 4, 0.8)} end={L(scene, 6, 0.0)} size={110} />
      <Chip x={620} y={410} start={L(scene, 5, 0.35)} end={L(scene, 6, 0.0)} color={RED} size={64}>20 pairs out</Chip>
      {/* result */}
      <TexSwap x={250} y={190} size={84} start={L(scene, 6, 0.18)} swap={L(scene, 6, 0.55)} w={800}
        a={`x=\\dfrac{${A}-2${B}}{${A}^2-${B}^2}`} b={`x=\\dfrac{${A}-2${B}}{${hl(`${A}^2-${B}^2`)}}`} />
      <TexSwap x={1030} y={190} size={84} start={L(scene, 6, 0.3)} swap={L(scene, 6, 0.55)} w={800}
        a={`y=\\dfrac{2${A}-${B}}{${A}^2-${B}^2}`} b={`y=\\dfrac{2${A}-${B}}{${hl(`${A}^2-${B}^2`)}}`} />
      <BoxFrame x={220} y={165} w={640} h={320} start={L(scene, 6, 0.4)} />
      <BoxFrame x={1000} y={165} w={640} h={320} start={L(scene, 6, 0.45)} />
      <Chip x={720} y={560} start={L(scene, 6, 0.6)} color={OK} size={56}>same bottom</Chip>
    </>
  );
};

const BoxFrame: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px solid ${OK}`, borderRadius: 22, opacity: o }} />;
};

// ============================================================ sol1-signs
const CaseCol: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; x: number; i0: number; head: string; col: string; bottom: string; tops: string; auto: string; rule: string; end: number }> = ({ scene, x, i0, head, col, bottom, tops, auto, rule, end }) => (
  <>
    <Card x={x - 30} y={110} w={870} h={560} start={L(scene, i0, 0.0)} end={end} />
    <Chip x={x} y={130} start={L(scene, i0, 0.05)} end={end} color={col} size={50}>{head}</Chip>
    <TexRow x={x} y={225} size={54} tex={bottom} start={L(scene, i0, 0.35)} end={end} w={800} />
    <TexRow x={x} y={315} size={54} tex={tops} start={L(scene, i0, 0.65)} end={end} w={800} />
    <TexRow x={x} y={405} size={54} tex={auto} start={L(scene, i0 + 1, 0.08)} end={end} w={500} />
    <Lbl x={x + 500} y={420} size={40} color={C.muted} start={L(scene, i0 + 1, 0.2)} end={end}>automatic ✓</Lbl>
    <BoxTex x={x} y={510} size={62} tex={rule} start={L(scene, i0 + 1, 0.55)} end={end} />
  </>
);

export const Signs: SceneComponent = ({ scene }) => {
  const e4 = L(scene, 4, 0) - 4;
  return (
    <>
      <CaseCol scene={scene} x={140} i0={0} head="Case 1: a > b" col={GA} bottom={`\\text{bottom: }${A}^2-${B}^2>0`} tops={`\\text{both tops }\\ge0`} auto={`2${A}-${B}>0`} rule={`${A}\\ge2${B}`} end={e4} />
      <CaseCol scene={scene} x={1010} i0={2} head="Case 2: b > a" col={GB} bottom={`\\text{bottom: }${A}^2-${B}^2<0`} tops={`\\text{both tops }\\le0`} auto={`${A}-2${B}<0`} rule={`${B}\\ge2${A}`} end={e4} />
      {/* test cards */}
      <Card x={100} y={140} w={840} h={470} start={L(scene, 4, 0.0)} color={OK}>
        <div />
      </Card>
      <TexRow x={140} y={170} size={64} tex={`(${A},${B})=(5,2)`} start={L(scene, 4, 0.05)} w={600} />
      <TexRow x={140} y={280} size={60} tex={`5\\ge4\\ \\text{ so }\\ ${A}\\ge2${B}`} start={L(scene, 4, 0.3)} w={760} />
      <TexRow x={140} y={400} size={72} tex={`${'{\\color{#21c45d}'}x=\\dfrac{1}{21}}\\quad ${'{\\color{#21c45d}'}y=\\dfrac{8}{21}}`} start={L(scene, 4, 0.5)} w={780} />
      <Mk x={850} y={150} ok start={L(scene, 4, 0.75)} size={70} />
      <Card x={980} y={140} w={840} h={470} start={L(scene, 5, 0.0)} color={RED}>
        <div />
      </Card>
      <TexRow x={1020} y={170} size={64} tex={`(${A},${B})=(3,2)`} start={L(scene, 5, 0.05)} w={600} />
      <TexRow x={1020} y={280} size={60} tex={`3<4\\ \\text{ so }\\ ${A}<2${B}`} start={L(scene, 5, 0.3)} w={760} />
      <TexRow x={1020} y={400} size={72} tex={`${red('x=-\\dfrac{1}{5}')}\\quad {\\color{#8a91a0}y=\\dfrac{4}{5}}`} start={L(scene, 5, 0.5)} w={780} />
      <Mk x={1730} y={150} ok={false} start={L(scene, 5, 0.75)} size={70} />
      <div style={{ display: 'none' }}>{HL}</div>
    </>
  );
};
