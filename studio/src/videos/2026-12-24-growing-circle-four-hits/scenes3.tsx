import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer, Check } from '../../lib/ui';
import { AMB, Card, CHIME, Chip, CIR, Dots, endOf, Fig, L, meet, PAR, R, RED, Say, T, Tag, TICK, win } from './parts';
import { Lens } from './scenes2';

const tg = (s: string) => T`{\color{#0cc281}${s}}`;
const tv = (s: string) => T`{\color{#7b61ff}${s}}`;
const tr = (s: string) => T`{\color{#ef4343}${s}}`;
const FIG = { cx: 500, cy: 478, s: 36 };

export const Setup: SceneComponent = ({ scene }) => (
  <>
    <R x={300} y={130} tex={T`r^2=y^2+y+9`} start={L(scene, 0, 0.1)} size={72} />
    <R x={300} y={250} tex={T`y^2+y+(9-r^2)=0`} start={L(scene, 0, 0.5)} size={72} />
    <R x={300} y={375} tex={T`y=\dfrac{-1\pm\sqrt{\,?\,}}{2}`} start={L(scene, 1, 0.15)} end={L(scene, 3, 0.62)} size={66} />
    <R x={300} y={375} tex={T`y=\dfrac{-1\pm\sqrt{4r^2-35}}{2}`} start={L(scene, 3, 0.62)} size={66} color={C.green} />
    <Say x={1140} y={445} start={L(scene, 1, 0.45)} end={L(scene, 3, 0.62)} size={42} color={C.muted} w={700}>a = 1, b = 1, c = 9 − r²</Say>
    <R x={300} y={580} tex={T`?=1-4(9-r^2)`} start={L(scene, 2, 0.2)} size={68} />
    <R x={300} y={690} tex={T`=1-36+4r^2=4r^2-35`} start={L(scene, 3, 0.2)} size={68} />
  </>
);

export const Tests: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sq = (s: string) => `\\sqrt{${s}}`;
  const q = sq('4r^2-35');
  return (
    <>
      <Say x={60} y={110} start={L(scene, 0, 0.1)} size={44} color={C.violet} w={880}>Test 1: two different heights</Say>
      <R x={60} y={180} tex={T`4r^2-35>0`} start={L(scene, 0, 0.35)} size={60} />
      <R x={60} y={280} tex={T`4r^2>35`} start={L(scene, 0, 0.65)} size={60} />
      <R x={60} y={400} tex={T`r=2:\ 4\cdot4=16\ ${tr('\\times')}`} start={L(scene, 1, 0.1)} size={56} />
      <R x={60} y={490} tex={T`r=3:\ 4\cdot9=36\ ${tg('\\checkmark')}`} start={L(scene, 1, 0.4)} size={56} />
      <R x={60} y={600} tex={tg('r\\ge3')} start={L(scene, 1, 0.75)} size={64} />
      <Say x={980} y={110} start={L(scene, 2, 0.1)} size={44} color={C.violet} w={880}>Test 2: the lower height is above −9</Say>
      <R x={980} y={170} tex={T`\dfrac{-1-${q}}{2}>-9`} start={L(scene, 2, 0.45)} size={48} />
      <R x={980} y={318} tex={T`-1-${q}>-18`} start={L(scene, 3, 0.05)} size={50} />
      <R x={980} y={393} tex={T`-${q}>-17`} start={L(scene, 3, 0.3)} size={50} />
      <R x={980} y={468} tex={T`${q}<17`} start={L(scene, 3, 0.55)} size={50} color={C.green} />
      <div style={{ position: 'absolute', left: 960, top: 456, width: 440, height: 78, border: `5px solid ${C.red}`, borderRadius: 18, opacity: ease(f, L(scene, 3, 0.6), 10) }} />
      <Say x={1430} y={483} start={L(scene, 3, 0.62)} size={38} color={RED} w={440}>flip: &gt; becomes &lt;</Say>
      <R x={980} y={560} tex={T`4r^2-35<289`} start={L(scene, 4, 0.25)} size={54} />
      <R x={980} y={630} tex={T`4r^2<324`} start={L(scene, 5, 0.1)} size={54} />
      <R x={980} y={697} tex={T`r^2<81`} start={L(scene, 5, 0.38)} size={54} />
      <R x={980} y={762} tex={tg('r<9')} start={L(scene, 5, 0.65)} size={58} />
    </>
  );
};

export const End: SceneComponent = ({ scene }) => (
  <>
    {[3, 4, 5, 6, 7, 8].map((v, i) => (
      <Chip key={v} x={430 + i * 190} y={230} start={L(scene, 0, 0.08 + i * 0.05)} size={80}>{v}</Chip>
    ))}
    <Check x={700} y={400} start={L(scene, 0, 0.3)}>6 values</Check>
    <Chip x={400} y={560} start={L(scene, 0, 0.62)} color={CIR} size={50}>use it when the table isn't neat</Chip>
  </>
);

const MINI = { s: 15, sw: 4 };
export const Traps: SceneComponent = ({ scene }) => {
  const cards: { x: number; y: number; head: string; tex: string; note: React.ReactNode; fig: React.ReactNode }[] = [
    { x: 60, y: 110, head: 'A · 5', tex: T`4,5,6,7,8\to5`, note: 'threw out r = 3', fig: null },
    { x: 980, y: 110, head: 'C · 7', tex: T`3,4,\dots,9\to7`, note: 'kept r = 9: only 3 points', fig: null },
    { x: 60, y: 490, head: 'D · 8', tex: T`1,2,\dots,8\to8`, note: 'r = 1 and 2: 0 points', fig: null },
    { x: 980, y: 490, head: 'E · 9', tex: T`1,2,\dots,9\to9`, note: 'keeps 1 and 2, and keeps 9', fig: null },
  ];
  const f = useCurrentFrame();
  return (
    <>
      {cards.map((c, i) => {
        const st = L(scene, i, 0);
        return (
          <Card key={i} x={c.x} y={c.y} w={880} h={350} color={RED} start={st}>
            <div style={{ position: 'absolute', left: 34, top: 20, fontSize: 52, fontWeight: 900, color: RED }}>{c.head}</div>
            <div style={{ position: 'absolute', left: 34, top: 100, fontSize: 40, fontWeight: 800, color: C.muted, width: 520 }}>{c.note}</div>
            <div style={{ position: 'absolute', left: 34, top: 170, ...fadeUp(f, st + 14) }}><Tex tex={c.tex} size={54} /></div>
            {i === 0 && <div style={{ position: 'absolute', left: 34, top: 270, fontSize: 40, fontWeight: 800, color: C.green, width: 560, ...fadeUp(f, st + 50) }}>but 9 &gt; 8¾, so r = 3 stays</div>}
            {i === 3 && <div style={{ position: 'absolute', left: 34, top: 270, fontSize: 40, fontWeight: 800, color: RED, width: 560, ...fadeUp(f, st + 50) }}>both mistakes at once</div>}
          </Card>
        );
      })}
      {/* mini figures */}
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ease(f, L(scene, 0, 0.1), 10) }}>
        <Lens id="la" left={60 + 680} top={110 + 55} scale={160} start={L(scene, 0, 0.1)} dots={[L(scene, 0, 0.4), L(scene, 0, 0.5)]} sw={4} />
      </svg>
      <Fig id="tc" cx={980 + 700} cy={110 + 175} s={15} axes={false} sw={4} circles={[{ r: 9, op: ease(f, L(scene, 1, 0.1), 10) }]} par={ease(f, L(scene, 1, 0.1), 10)} ymin={-10.3} ymax={10.3} xl={10.3}>
        {(m) => <Dots m={m} r={9} start={[L(scene, 1, 0.3), L(scene, 1, 0.4), L(scene, 1, 0.5)]} size={7} />}
      </Fig>
      <Fig id="td" cx={60 + 700} cy={490 + 175} s={15} axes={false} sw={4} circles={[{ r: 1, op: ease(f, L(scene, 2, 0.1), 10) }, { r: 2, op: ease(f, L(scene, 2, 0.1), 10) }]} par={ease(f, L(scene, 2, 0.1), 10)} />
      <Fig id="te" cx={980 + 700} cy={490 + 175} s={15} axes={false} sw={4} circles={[1, 2, 9].map((r) => ({ r, op: ease(f, L(scene, 3, 0.1), 10) }))} par={ease(f, L(scene, 3, 0.1), 10)}>
        {(m) => <Dots m={m} r={9} start={[L(scene, 3, 0.5), L(scene, 3, 0.5), L(scene, 3, 0.5)]} size={7} />}
      </Fig>
    </>
  );
};

export const Variant: SceneComponent = ({ scene }) => <VariantBody scene={scene} countdown={false} />;
export const Try2: SceneComponent = ({ scene }) => <VariantBody scene={scene} countdown />;

const VariantBody: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; countdown: boolean }> = ({ scene, countdown }) => {
  const f = useCurrentFrame();
  const c = { cx: countdown ? 1010 : 1400, cy: 470, s: 58 };
  return (
    <>
      <Card x={countdown ? 60 : 70} y={150} w={countdown ? 640 : 900} h={countdown ? 600 : 540} start={0}>
        <div style={{ padding: '26px 34px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ fontSize: 34, fontWeight: 800, color: C.violet }}>Your turn!</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '4px 12px' }}>
            <Tex tex={tg('x^2+y^2=r^2')} size={countdown ? 46 : 56} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '4px 12px', opacity: countdown ? 1 : ease(f, L(scene, 0, 0.3), 12) }}>
            <Tex tex={tv('y=x^2-6')} size={countdown ? 46 : 56} />
          </div>
          <div style={{ padding: '4px 12px', fontSize: countdown ? 38 : 44, fontWeight: 700, lineHeight: 1.3, opacity: countdown ? 1 : ease(f, L(scene, 1, 0), 12) }}>
            For how many positive integers <i>r</i> does the circle meet the parabola at <b style={{ color: C.violet }}>exactly four points</b>?
          </div>
        </div>
      </Card>
      <Fig id="v" {...c} b={6} ymin={-6.5} ymax={6.5} xl={4.6} circles={[{ r: 4 }]} sw={7}>
        {(m) => (
          <>
            <line x1={m.X(0)} y1={m.Y(0)} x2={m.X(4 * Math.cos(0.35))} y2={m.Y(4 * Math.sin(0.35))} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
            <circle cx={m.X(0)} cy={m.Y(0)} r={8} fill={C.ink} />
            <Tag x={m.X(4 * Math.cos(0.35)) + 20} y={m.Y(4 * Math.sin(0.35)) - 10} start={0} size={46}>r = ?</Tag>
          </>
        )}
      </Fig>
      {countdown && <Countdown scene={scene} seconds={5} x={1660} y={520} tick={TICK} />}
    </>
  );
};

export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = L(scene, 4, 0);
  const three = L(scene, 3, 0.3);
  const rStep = f < L(scene, 3, 0.5) ? 3 : f < L(scene, 3, 0.72) ? 4 : 5;
  const showSix = f >= L(scene, 2, 0) && f < L(scene, 3, 0.25);
  const showRing = f >= three && f < e + 30;
  const r = showSix ? 6 : showRing ? rStep : 0;
  return (
    <>
      <Fig id="vs" cx={500} cy={478} s={58} b={6} ymin={-6.5} ymax={6.5} xl={7.5} circles={r ? [{ r }] : []} sw={7}>
        {(m) => (
          <>
            {showSix && <Dots m={m} r={6} b={6} start={[L(scene, 2, 0.3), L(scene, 2, 0.4), L(scene, 2, 0.5)]} />}
            {showRing && <Dots m={m} r={rStep} b={6} start={f < L(scene, 3, 0.5) ? three + 6 : f < L(scene, 3, 0.72) ? L(scene, 3, 0.5) + 6 : L(scene, 3, 0.72) + 6} />}
          </>
        )}
      </Fig>
      <R x={980} y={120} tex={tv('x^2')+T`=y+6`} start={L(scene, 0, 0.1)} end={e} size={64} />
      <R x={980} y={205} tex={T`r^2=y^2+y+6`} start={L(scene, 0, 0.55)} end={e} size={64} />
      <R x={980} y={320} tex={T`\dfrac14-\dfrac12+6=5\dfrac34`} start={L(scene, 1, 0.3)} end={e} size={58} />
      <R x={980} y={480} tex={T`(-6)^2-6+6=36`} start={L(scene, 2, 0.2)} end={e} size={58} />
      <Say x={980} y={555} start={L(scene, 2, 0.55)} end={e} size={46} color={RED} w={880}>r = 6 gives only 3 points</Say>
      <R x={980} y={615} tex={T`5\tfrac34<r^2<36`} start={L(scene, 3, 0.08)} end={e} size={62} />
      <R x={1560} y={625} tex={tr('2^2=4\\ \\times')} start={L(scene, 3, 0.22)} end={e} size={48} />
      {[3, 4, 5].map((v, i) => (
        <Chip key={v} x={980 + i * 200} y={735} start={L(scene, 3, 0.3 + i * 0.22)} size={50}>r = {v}</Chip>
      ))}
      <Answer x={1400} y={470} value="3" start={endOf(scene, 4)} chime={CHIME} />
    </>
  );
};

export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = L(scene, 2, 0);
  const twins = L(scene, 1, 0.2);
  return (
    <>
      <Fig id="rc" {...FIG} circles={f < L(scene, 1, 0) ? [] : f < l3 ? [{ r: 9 }] : [{ r: 3 }]}>
        {(m) => (f >= L(scene, 1, 0) && f < l3 ? <Dots m={m} r={9} start={[twins, twins + 8, twins + 40]} /> : f >= l3 ? <Dots m={m} r={3} start={-30} /> : null)}
      </Fig>
      <R x={980} y={150} tex={tg('x^2+y^2=r^2')} start={L(scene, 0, 0.1)} end={L(scene, 1, 0)} size={64} />
      <R x={980} y={240} tex={tv('y=x^2-9')} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)} size={64} />
      <R x={980} y={340} tex={T`\Downarrow`} start={L(scene, 0, 0.55)} end={L(scene, 1, 0)} size={64} />
      <R x={980} y={445} tex={T`r^2=y^2+y+9`} start={L(scene, 0, 0.6)} end={L(scene, 1, 0)} size={72} color={C.green} />
      <Say x={980} y={200} start={L(scene, 1, 0.1)} end={l3} size={50} w={880}>Each height above the bottom: <b style={{ color: C.green }}>2 points</b></Say>
      <Say x={980} y={340} start={L(scene, 1, 0.55)} end={l3} size={50} w={880}>The bottom: <b style={{ color: RED }}>1 point</b></Say>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <Lens id="lr" left={1180} top={95} scale={480} start={l3 + 6} dots={[l3 - 100, l3 - 100]} />
      </svg>
      <R x={1440} y={430} tex={T`9>8\tfrac34`} start={l3 + 30} end={L(scene, 3, 0)} size={76} />
      <SignOff start={L(scene, 3, 0.1)} text="Keep exploring!" />
    </>
  );
};
void [AMB, meet, PAR, win];
