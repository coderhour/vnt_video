import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { BAD, Chime, Choices, CX, NumLine, OVER, Pill, QCard, Row, Say, Snap, Tex, TICK, UNDER, ls, wf } from './kit';

const sup = (b: string, e: string) => (<>{b}<sup style={{ fontSize: '0.62em' }}>{e}</sup></>);

// x of a value on the linear 0.4..1.2 line of example 2
const X2 = (v: number) => 300 + ((v - 0.4) / 0.8) * 1320;
const XS2 = [0.5, 0.8, 0.9, 1, 1.1].map(X2);
const FR2 = '\\dfrac{10^{12}}{2^{40}}';

// ---------------------------------------------------------------- ex1
export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => ls(scene, i, t);
  const out = L(5, 0);
  const fadeOut = 1 - ease(f, out, 10);
  const sn1 = wf(scene, 2, 'twelve hundred', 1, 6);
  const sn2 = wf(scene, 2, 'quarter', 0, 6);
  const sn3 = wf(scene, 3, 'four liter', 1, 6);
  const c1 = wf(scene, 3, 'three hundred', 0, 0, 0);
  const c2 = wf(scene, 3, 'fifteen hundred');
  const c3 = wf(scene, 3, 'three hundred', 0, 0, 1);
  const topUp = wf(scene, 4, 'the top up');
  const jugUp = wf(scene, 4, 'the jug up');
  const ans = wf(scene, 4, 'answer is c', 2);
  const tilt = -5 * ease(f, topUp, 10) * (1 - ease(f, jugUp + 10, 16));
  const wob = f > jugUp + 26 && f < jugUp + 50 ? Math.sin((f - jugUp - 26) * 0.5) * 1.2 * (1 - ease(f, jugUp + 26, 24)) : 0;
  const ang = tilt + wob;
  const PX = 960;
  const PY = 730;
  const R = 400;
  const rad = (ang * Math.PI) / 180;
  const lx = PX - R * Math.cos(rad);
  const rx = PX + R * Math.cos(rad);
  const lyy = PY - R * Math.sin(rad);
  const ry = PY + R * Math.sin(rad);
  const bal = ease(f, topUp, 10) * fadeOut;
  return (
    <>
      <QCard y={140} size={48}>1,187 students each drink 0.24 L of milk a day. Milk comes in 3.8 L jugs. Which is closest to the number of jugs used in 5 days?</QCard>
      <Choices
        y={330}
        size={56}
        items={[
          { t: '75', start: 0, red: wf(scene, 5, 'seventy five'), note: '1 day of jugs' },
          { t: '285', start: 0, red: wf(scene, 5, 'two hundred eighty five'), note: '1 day of liters' },
          { t: '375', start: 0, green: ans },
          { t: '1424', start: 0, red: wf(scene, 6, 'one thousand four hundred'), note: '5 days of liters' },
          { t: '5700', start: 0, red: wf(scene, 6, 'five thousand seven hundred'), note: <>more jugs<br />than liters</> },
        ]}
      />
      <div style={{ opacity: fadeOut }}>
        <Snap x={110} y={432} h={150} ugly="1,187" friendly="1,200" at={sn1} dir={1} size={68} show={L(2, 0)} />
        <Snap x={690} y={432} h={150} ugly="0.24" friendly={<Tex tex="\dfrac{1}{4}" size={56} />} at={sn2} dir={1} size={68} show={L(2, 0.1)} />
        <Snap x={1220} y={432} h={150} ugly="3.8" friendly="4" at={sn3} dir={1} size={68} show={sn3 - 6} />
      </div>
      {/* the equations give way to the balance on line 4, then come back beside the wrong choices */}
      <div style={{ opacity: 1 - bal }}>
        <Row x={960} y={600} center size={56} gap={90} parts={[['1200\\times\\dfrac{1}{4}=300\\ \\text{L}', c1], ['300\\times 5=1500\\ \\text{L}', c2], ['1500\\div 4=375', c3]]} lastColor={C.green} />
      </div>
      {bal > 0 && (
        <div style={{ opacity: bal }}>
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
            <path d={`M ${PX} ${PY} l -34 56 h 68 z`} fill="#9aa3b5" />
            <line x1={lx} y1={lyy} x2={rx} y2={ry} stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
          </svg>
          <Pill x={lx} y={lyy - 84} start={topUp} center soft color={OVER} size={48}>top up a little ▲</Pill>
          <Pill x={rx} y={ry - 84} start={jugUp} center soft color={OVER} size={48}>jug up a little ▲</Pill>
        </div>
      )}
      <Chime at={ans + 14} />
    </>
  );
};

// ---------------------------------------------------------------- ex2
export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'ten to the twelfth');
  const p = ease(f, 0, 12);
  return (
    <>
      <Say x={960} y={140} start={0} size={56}>Which is closest to…</Say>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 225, textAlign: 'center', opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
        <Tex tex={FR2} size={108} />
      </div>
      <Choices y={565} items={['0.5', '0.8', '0.9', '1', '1.1'].map((t) => ({ t, start: 8 }))} />
      <NumLine xs={XS2} y={750} x0={300} x1={1620} o={ease(f, t0, 14)} />
    </>
  );
};

// ---------------------------------------------------------------- try2
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Say x={120} y={150} center={false} start={0} size={56}>Which is closest to…</Say>
    <div style={{ position: 'absolute', left: 120, top: 250 }}><Tex tex={FR2} size={120} /></div>
    <Choices y={720} items={['0.5', '0.8', '0.9', '1', '1.1'].map((t) => ({ t, start: 0 }))} />
    <Countdown scene={scene} seconds={5} x={1500} y={400} tick={TICK} />
  </>
);

// ---------------------------------------------------------------- ex2-solve
export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => ls(scene, i, t);
  const e4 = L(4, 0) - 4;
  const sn = wf(scene, 1, 'about a thousand', 0, 0);
  const g = wf(scene, 5, "that's c", 1);
  const lt1 = wf(scene, 3, 'less than one');
  const hi = 300 + (X2(1) - 300) * ease(f, lt1, 22);
  const ans = wf(scene, 5, 'zero point nine one', 3);
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 150 }}><Tex tex={FR2} size={80} /></div>
      <Say x={1180} y={190} start={L(0, 0.1)} end={L(1, 0)} size={56} color={C.violet} weight={900}>close together → track over and under</Say>
      {/* line 1-3 */}
      <Snap x={640} y={190} ugly={<Tex tex="2^{10}=1024" size={72} />} friendly={<Tex tex="1000" size={72} />} at={sn} dir={-1} size={72} show={L(1, 0)} end={e4} />
      <Row x={120} y={385} size={72} end={e4} parts={[['2^{40}=(2^{10})^4', wf(scene, 2, 'two to the fortieth')], ['\\approx 1000^4', wf(scene, 2, 'a thousand to the fourth')], ['=10^{12}', wf(scene, 2, 'ten to the twelfth')], ['\\Rightarrow\\ \\text{answer}\\approx 1', wf(scene, 2, 'about one')]]} />
      <Pill x={120} y={492} start={wf(scene, 3, 'more')} end={e4} color={UNDER} size={52}>a bit MORE</Pill>
      <Pill x={515} y={490} start={wf(scene, 3, 'the bottom is bigger')} end={e4} soft color={UNDER} size={52}>bottom bigger</Pill>
      <Pill x={995} y={492} start={lt1} end={e4} color={C.green} size={52}>{'answer < 1'}</Pill>
      {/* lines 4-5 */}
      <Row x={640} y={150} size={80} parts={[['1.024^2\\approx 1.05', wf(scene, 4, 'one point zero five')]]} />
      <Row x={640} y={250} size={80} parts={[['1.05^2\\approx 1.1', wf(scene, 5, 'about one point one')]]} />
      <Row x={640} y={350} size={80} parts={[['2^{40}\\approx 1.1\\times10^{12}', wf(scene, 5, 'about one point one', 3)]]} />
      <Row x={1390} y={320} size={80} parts={[['\\dfrac{1}{1.1}\\approx 0.91', ans - 12]]} lastColor={C.green} />
      <Choices
        y={600}
        items={[
          { t: '0.5', start: 0 },
          { t: '0.8', start: 0 },
          { t: '0.9', start: 0, green: g },
          { t: '1', start: 0, red: wf(scene, 4, 'cross out one', 2) },
          { t: '1.1', start: 0, red: wf(scene, 4, 'one point one', 2) },
        ]}
      />
      <NumLine xs={XS2} y={770} x0={300} x1={1620} lo={f >= lt1 ? 300 : undefined} hi={f >= lt1 ? hi : undefined} o={ease(f, L(0, 0.05), 12)} pin={{ x: X2(0.91), label: '0.91', at: ans }} />
      <Chime at={g + 10} />
    </>
  );
};

// ---------------------------------------------------------------- ex2-check
export const Ex2Check: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 120, top: 150 }}><Tex tex={FR2} size={92} /></div>
    <Choices
      y={520}
      items={[
        { t: '0.5', start: 0, red: wf(scene, 1, 'zero point five'), note: 'needs a much bigger bottom' },
        { t: '0.8', start: 0, red: wf(scene, 1, 'zero point eight'), note: 'needs a much bigger bottom' },
        { t: '0.9', start: 0, green: 0 },
        { t: '1', start: 0, red: wf(scene, 0, 'one treats'), note: <>treats {sup('2', '10')} as exactly 1000</> },
        { t: '1.1', start: 0, red: wf(scene, 0, 'one point one'), note: 'flips the fraction' },
      ]}
    />
  </>
);

void [BAD, CX, QCard];
