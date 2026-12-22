import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Card, Chime, Chip, ChoicePills, FillCard, JarRow, L, Lbl, MiniRow, MorphRow, Mk, QuestionCard, RED, TICK, TexRow, XMark, tG, tR, win } from './parts';

const Strike: React.FC<{ x1: number; x2: number; y: number; start: number }> = ({ x1, x2, y, start }) => {
  const f = useCurrentFrame();
  const d = ease(f, start, 10);
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <line x1={x1} y1={y} x2={x1 + (x2 - x1) * d} y2={y} stroke={RED} strokeWidth={5} strokeLinecap="round" opacity={0.85} />
    </svg>
  );
};

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const cards: [number[], number][] = [[[12, 3, 5, 0, 0], 1], [[11, 9, 0, 0, 0], 1], [[10, 10, 0, 0, 0], 2], [[20, 0, 0, 0, 0], 1]];
  return (
    <>
      <JarRow counts={[4, 4, 4, 4, 4]} start={0} stagger={1} capLabel />
      {cards.map(([v, n], i) => {
        const x = 170 + i * 400;
        const s = L(scene, 0, 0.12 + i * 0.13);
        return (
          <div key={i}>
            <FillCard x={x} y={116} w={380} h={84} vals={v} start={s} size={48} />
            {n === 1 ? (
              <Strike x1={x + 20} x2={x + 360} y={158} start={s + 16} />
            ) : (
              <>
                <XMark cx={x + 90} cy={158} size={56} start={s + 16} />
                <XMark cx={x + 160} cy={158} size={56} start={s + 30} />
              </>
            )}
          </div>
        );
      })}
      <Lbl x={960} y={218} w={1800} align="center" size={50} weight={800} start={L(scene, 1, 0.05)}>How many positive integers below 100,000 have digit sum 20?</Lbl>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const sh = [L(scene, 3, 0.14), L(scene, 3, 0.45), L(scene, 4, 0.14), L(scene, 4, 0.45), L(scene, 5, 0.14)];
  return (
    <>
      <QuestionCard x={110} y={128} w={1700} size={54} hl={[L(scene, 1, 0.5), L(scene, 2, 0.3)]} />
      <ChoicePills x={300} y={380} start={(i) => sh[i]} />
      <Lbl x={960} y={560} w={1200} align="center" size={72} weight={900} start={L(scene, 2, 0.4)}>□□□□□ → 20</Lbl>
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={200} y={150} start={L(scene, 0, 0.05)} color={C.violet} solid size={60}>less than 100,000</Chip>
      <Lbl x={960} y={150} w={200} align="center" size={72} weight={900} start={L(scene, 0, 0.35)}>→</Lbl>
      <Lbl x={1090} y={152} w={700} size={56} start={L(scene, 0, 0.35)} color={C.primary}>at most 5 digits</Lbl>
      <div style={{ position: 'absolute', left: 560, top: 290, display: 'flex', gap: 22 }}>
        {[0, 1, 2, 3, 4].map((i) => {
          const o = ease(f, L(scene, 0, 0.45 + i * 0.07), 8);
          return <div key={i} style={{ width: 110, height: 120, borderRadius: 18, border: `5px solid ${C.violet}`, background: '#fff', opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: C.muted }}>9</div>;
        })}
      </div>
      <Lbl x={1240} y={305} w={600} size={46} color={C.muted} start={L(scene, 0, 0.8)}>biggest: 99,999</Lbl>
      <TexRow x={960} y={520} w={1500} tex={'9920\\ \\to\\ 9+9+2=20'} size={88} start={L(scene, 1, 0.3)} />
      <Mk x={1560} y={548} ok start={L(scene, 1, 0.6)} size={72} />
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={110} y={110} w={1180} size={42} />
    <ChoicePills x={110} y={500} start={() => 0} always size={44} gap={16} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-pad
const Digits: React.FC<{ x: number; y: number; size: number; pad: number; num: string; start: number }> = ({ x, y, size, pad, num, start }) => (
  <Lbl x={x} y={y} w={900} size={size} weight={900} start={start}>
    {'0'.repeat(pad).split('').map((z, i) => <span key={i} style={{ color: '#c4c9d4' }}>{z}</span>)}
    {num}
  </Lbl>
);
export const Pad: SceneComponent = ({ scene }) => (
  <>
    <Lbl x={830} y={180} w={400} size={120} weight={900} start={L(scene, 0, 0.1)} align="right">9920</Lbl>
    <Lbl x={960} y={190} w={140} size={96} weight={900} start={L(scene, 0, 0.4)} align="center">→</Lbl>
    <Digits x={1090} y={180} size={120} pad={1} num="9920" start={L(scene, 0, 0.45)} />
    <Lbl x={830} y={340} w={400} size={80} weight={800} start={L(scene, 0, 0.7)} align="right" color={C.muted}>875</Lbl>
    <Lbl x={960} y={345} w={140} size={64} weight={900} start={L(scene, 0, 0.75)} align="center" color={C.muted}>→</Lbl>
    <Digits x={1090} y={335} size={80} pad={2} num="875" start={L(scene, 0, 0.78)} />
    <TexRow x={960} y={520} w={1400} tex={'0+9+9+2+0=20'} size={100} start={L(scene, 1, 0.45)} />
    <Mk x={1620} y={548} ok start={L(scene, 1, 0.8)} size={72} />
  </>
);

// ============================================================ sol1-jars
export const Jars: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const morph = L(scene, 1, 0.03);
  const cancel = f >= L(scene, 4, 0.15);
  return (
    <>
      <JarRow counts={[0, 9, 9, 2, 0]} start={L(scene, 0, 0.05)} stagger={5} drop digits digitStart={L(scene, 0, 0.7)} marblesEnd={morph} end={L(scene, 1, 0.4)} />
      <MorphRow counts={[0, 9, 9, 2, 0]} start={morph} y={270} glow={L(scene, 2, 0.35)} />
      <TexRow x={960} y={400} w={1500} tex={'20+4=24\\ \\text{spots}'} size={84} start={L(scene, 2, 0.25)} end={L(scene, 3, 0)} />
      <Chip x={620} y={540} start={L(scene, 2, 0.6)} end={L(scene, 3, 0)} color={C.violet} size={52}>order doesn't matter</Chip>
      <TexRow x={250} y={380} tex={'\\dfrac{24\\cdot23\\cdot22\\cdot21}{4\\cdot3\\cdot2\\cdot1}'} size={76} start={L(scene, 3, 0.15)} end={L(scene, 4, 0.15)} />
      <TexRow x={250} y={380} tex={'\\dfrac{\\cancel{24}\\cdot23\\cdot22\\cdot21}{\\cancel{4\\cdot3\\cdot2\\cdot1}}'} size={76} start={L(scene, 4, 0.15)} />
      <TexRow x={250} y={620} tex={'4\\cdot3\\cdot2\\cdot1=24'} size={56} color={C.muted} start={L(scene, 4, 0.05)} />
      <TexRow x={860} y={430} tex={'=23\\cdot22\\cdot21=10{,}626'} size={76} start={L(scene, 4, 0.6)} />
      <Chip x={1290} y={560} start={L(scene, 4, 0.75)} color={C.amber} size={52}>all fills</Chip>
      {f < 0 && null}
    </>
  );
};

// ============================================================ sol1-overflow
export const Overflow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sl = [0, 1, 2, 3, 4].map((i) => L(scene, 5, 0.12 + i * 0.13));
  return (
    <>
      <JarRow counts={[4, 4, 4, 4, 4]} start={0} stagger={1} pulse={L(scene, 0, 0.5)} end={L(scene, 1, 0)} />
      {f >= L(scene, 1, 0) && <JarRow counts={[12, 3, 5, 0, 0]} start={L(scene, 1, 0.1)} stagger={3} digits digitStart={L(scene, 1, 0.55)} end={L(scene, 2, 0)} />}
      {f >= L(scene, 2, 0) && <JarRow counts={[10, 0, 0, 0, 0]} redAll={[0]} start={L(scene, 2, 0.1)} stagger={3} end={L(scene, 4, 0)} />}
      <Chip x={380} y={212} start={L(scene, 2, 0.3)} end={L(scene, 4, 0)} color={RED} solid size={44}>+10 first</Chip>
      <Lbl x={1470} y={420} w={420} size={46} weight={800} color={RED} start={L(scene, 1, 0.65)} end={L(scene, 2, 0)}>12 isn't a digit</Lbl>
      <MiniRow m={10} d={4} y={190} start={L(scene, 3, 0.15)} end={L(scene, 4, 0)} />
      <TexRow x={1450} y={330} tex={'10+4=14'} size={64} start={L(scene, 3, 0.6)} end={L(scene, 4, 0)} />
      <Lbl x={1450} y={430} w={400} size={52} color={C.primary} start={L(scene, 3, 0.7)} end={L(scene, 4, 0)}>14 spots</Lbl>
      <TexRow x={960} y={330} w={1700} tex={'\\dfrac{14\\cdot13\\cdot12\\cdot11}{24}=1001'} size={92} start={L(scene, 4, 0.3)} end={L(scene, 5, 0)} />
      <TexRow x={960} y={250} w={1500} tex={'5\\times1001=5005'} size={96} start={L(scene, 5, 0.3)} />
      {sl.map((s, i) => (
        <Card key={i} x={330 + i * 270} y={440} w={240} h={96} size={52} start={s} color={RED}>
          <div style={{ textAlign: 'center' }}>1001</div>
        </Card>
      ))}
      {[0, 1, 2, 3, 4].map((i) => <Lbl key={i} x={450 + i * 270} y={550} w={240} align="center" size={44} color={C.muted} start={sl[i]}>jar {i + 1}</Lbl>)}
      <TexRow x={960} y={600} w={1700} tex={`10{,}626-5005=5621`} size={96} start={L(scene, 6, 0.3)} />
      <Chip x={1200} y={735} start={L(scene, 6, 0.75)} color={C.amber} solid size={52}>? not done yet</Chip>
    </>
  );
};

// ============================================================ sol1-twice
export const Twice: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = L(scene, 1, 0.02), s2 = L(scene, 1, 0.5);
  const gone = L(scene, 3, 0);
  const chips = ['12', '13', '14', '15', '23', '24', '25', '34', '35', '45'];
  return (
    <>
      <JarRow counts={[10, 10, 0, 0, 0]} start={L(scene, 0, 0.1)} stagger={2} digits digitStart={L(scene, 0, 0.4)} />
      <Card x={1490} y={280} w={390} h={130} size={40} start={s1} end={gone} color={RED}>jar 1 over<div style={{ color: C.muted }}>1001 fills</div></Card>
      <Card x={1490} y={440} w={390} h={130} size={40} start={s2} end={gone} color={RED}>jar 2 over<div style={{ color: C.muted }}>1001 fills</div></Card>
      <XMark cx={460} cy={500} size={220} start={s1 + 8} end={gone} from={[1685, 345]} />
      <XMark cx={680} cy={500} size={220} start={s2 + 8} end={gone} from={[1685, 505]} />
      <Lbl x={1490} y={600} w={400} size={50} color={RED} start={L(scene, 2, 0.1)} end={gone}>removed 2×</Lbl>
      <Lbl x={1490} y={656} w={400} size={50} start={L(scene, 2, 0.4)} end={gone}>should be 1×</Lbl>
      <Chip x={1490} y={720} start={L(scene, 2, 0.7)} color={C.green} solid size={50} end={gone}>+1 back</Chip>
      <TexRow x={1030} y={130} tex={'10+10=20'} size={80} start={L(scene, 3, 0.35)} end={L(scene, 4, 0)} />
      <Lbl x={1490} y={300} w={400} size={46} color={C.muted} start={L(scene, 3, 0.6)} end={L(scene, 4, 0)}>other jars: 0</Lbl>
      <TexRow x={1500} y={118} tex={'\\dfrac{5\\cdot4}{2}=10'} size={68} start={L(scene, 4, 0.3)} end={L(scene, 5, 0)} />
      {chips.map((c, i) => (
        <Chip key={c} x={1490 + (i % 2) * 190} y={290 + Math.floor(i / 2) * 68} start={L(scene, 4, 0.45 + i * 0.045)} end={L(scene, 5, 0)} color={C.violet} size={42}>{c}</Chip>
      ))}
      <TexRow x={1030} y={130} tex={tR('3\\times10=30>20')} size={80} start={L(scene, 5, 0.25)} />
      <Mk x={1560} y={300} ok={false} start={L(scene, 5, 0.6)} size={90} />
      {f < 0 && null}
    </>
  );
};

// ============================================================ sol1-answer
export const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = L(scene, 1, 0.12);
  const done = L(scene, 1, 0.8);
  return (
    <>
      <TexRow x={960} y={160} w={1500} tex={'5621+10='} size={120} start={L(scene, 0, 0.35)} />
      {f >= t && <div style={{ position: 'absolute', left: 0, width: 1920, top: 330, textAlign: 'center', fontSize: 230, fontWeight: 900, color: C.green, transform: `scale(${pop(f, t)})`, lineHeight: 1 }}>5631</div>}
      <ChoicePills x={300} y={640} start={() => 0} always green={done} />
      <Chime at={done} />
    </>
  );
};
