import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CommentBubble, CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { NUNITO } from '../../../lib/fonts';
import { Tex } from '../../../lib/Tex';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { AMB, CHIME, Dot, GREEN, Hops, Lbl, Plot, QMark, SLUG, Tbl, cl, f2, type Geo } from '../Composition';

export { SLUG };

// SAT-style short (challenge #2): hook (trap -294, NOPE), question card, comment bait, table walk, reveal.
// The main figure (curve on x in [2, 5] only, red straight-line trap, "?" on the y-axis, no y numbers) is the same in frame 0
// and at the start of the reveal; the reveal then extends the curve to the y-axis.

const CHOICES = ['-294', '2', '3', '6'];
const before = () => -100;
const MINUS = '−';

const MAINF: Geo = { ox: 144, oy: 977, kx: 140, ky: 0.84, xr: [-0.6, 5.6], yr: [-340, 520] };
const SMALLF: Geo = { ox: 150, oy: 818, kx: 140, ky: 0.42, xr: [-0.6, 5.6], yr: [-340, 520] };

const Figure: React.FC<{ geo: Geo; id: string; w?: number; size?: number; lab?: number; red?: boolean; ext?: number; q?: number; callout?: number; cross?: number }> = ({
  geo, id, w = 12, size = 46, lab = 1, red = false, ext = 0, q = 1, callout = 0, cross = 0,
}) => (
  <Stage>
    <Plot {...geo} id={id} size={size} nums={1} xt={[1, 2, 3, 4, 5]} curves={[
      { fn: f2, color: GREEN, w, x0: 2, x1: 5 },
      { fn: f2, color: GREEN, w, x0: 2, x1: geo.xr[0], p: ext },
      { fn: f2, color: GREEN, w, x0: 5, x1: geo.xr[1], p: ext },
    ]}>
      {(m) => {
        const a = m(5, 486);
        const b = m(0, -294);
        const big = geo.kx > 120;
        return (
          <>
            {red && (
              <>
                <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={C.red} strokeWidth={10} strokeDasharray="28 18" strokeLinecap="round" />
                <circle cx={b[0]} cy={b[1]} r={15} fill={C.red} stroke={C.card} strokeWidth={4} />
                <rect x={b[0] + 36} y={b[1] - 36} width={190} height={74} rx={20} fill={C.card} stroke={C.red} strokeWidth={6} />
                <text x={b[0] + 131} y={b[1] + 3} fill={C.red} fontFamily={NUNITO} fontWeight={900} fontSize={58} textAnchor="middle" dominantBaseline="central">{MINUS}294</text>
                {cross > 0 && <line x1={b[0] + 46} y1={b[1] + 4} x2={b[0] + 216} y2={b[1] + 4} stroke={C.red} strokeWidth={5} strokeLinecap="round" opacity={cross} />}
              </>
            )}
            <QMark p={m(0, 80)} o={q} r={big ? 36 : 26} />
            <Dot p={m(2, 18)} r={big ? 18 : 12} />
            <Dot p={m(5, 486)} r={big ? 18 : 12} />
            <Lbl p={[m(2, 18)[0] - 26, m(2, 18)[1] - 48]} text="(2, 18)" size={big ? 54 : 40} anchor="end" o={lab} />
            <Lbl p={[a[0] - 30, a[1] - 6]} text="(5, 486)" size={big ? 54 : 40} anchor="end" o={lab} />
            {callout > 0 && (
              <g opacity={callout}>
                <line x1={m(0, 2)[0] + 6} y1={m(0, 2)[1] - 10} x2={m(0, 2)[0] + 26} y2={m(0, 2)[1] - 150} stroke={AMB} strokeWidth={6} strokeLinecap="round" />
                <Dot p={m(0, 2)} r={18} />
                <Lbl p={[m(0, 2)[0] + 40, m(0, 2)[1] - 176]} text="(0, 2)" size={60} anchor="start" />
              </g>
            )}
          </>
        );
      }}
    </Plot>
  </Stage>
);

const Chip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>SAT · Challenge #2</div>
  </div>
);

const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nope = at(scene, 0, 0.8);
  return (
    <>
      <Chip />
      <Text x={540} y={385} w={1000} size={96} weight={900} align="center">
        Think it's <span style={{ color: C.red }}>{MINUS}294</span>?
      </Text>
      <PushIn frames={scene.frames} origin="540px 860px">
        <Figure geo={MAINF} id="s-hook" red />
      </PushIn>
      <Sfx at={nope} src={SFX.buzz} volume={0.35} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 700, display: 'flex', justifyContent: 'center', opacity: ease(f, nope, 4) }}>
        <div style={{ transform: `rotate(-8deg) scale(${pop(f, nope)})`, border: `14px solid ${C.red}`, color: C.red, background: 'rgba(255,255,255,0.92)', borderRadius: 28, padding: '6px 54px', fontSize: 150, fontWeight: 900, letterSpacing: 6 }}>
          NOPE
        </div>
      </div>
    </>
  );
};

const QuestionBody: React.FC<{ start: (i: number) => number; pulse?: (i: number) => number }> = ({ start, pulse = () => 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 50, top: 250, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '20px 36px', fontSize: 52, fontWeight: 800, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        <span style={{ color: GREEN, whiteSpace: 'nowrap' }}><Tex tex="f(x) = a \cdot b^x" size={58} /></span>, <b style={{ color: C.violet }}>a, b positive</b>.{' '}
        <span style={{ whiteSpace: 'nowrap' }}><Tex tex="f(2) = 18" size={58} /></span>, <span style={{ whiteSpace: 'nowrap' }}><Tex tex="f(5) = 486" size={58} /></span>. What is <Tex tex="f(0)" size={58} />?
      </div>
      <Figure geo={SMALLF} id="s-q" w={8} size={34} />
      <div style={{ position: 'absolute', left: 40, top: 1030, width: 1000, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 22 }}>
        {CHOICES.map((c, i) => (
          <div key={c} style={{ ...fadeUp(f, start(i), 8), background: C.card, borderRadius: 22, padding: '12px 30px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, scale: String(pulse(i)) }}>
            <span style={{ color: C.muted, fontSize: 44, fontWeight: 900 }}>{'ABCD'[i]}</span>
            <Tex tex={c} size={68} />
          </div>
        ))}
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QuestionBody start={(i) => at(scene, 1, 0.5 + i * 0.1)} />
    <Sfx at={0} src={SFX.whoosh} volume={0.3} />
  </>
);

const Think: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <QuestionBody start={before} pulse={(i) => choicePulse(f, i)} />
      <CommentBubble y={700} choices={4} />
    </>
  );
};

const Row: React.FC<{ y: number; start: number; tex: string; size?: number }> = ({ y, start, tex, size = 70 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 90, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 42;
  const CW = 166;
  const six = f >= at(scene, 2, 0.6);
  const two = f >= at(scene, 2, 0.85);
  const cells = [
    { t: two ? '2' : '?', o: two ? ease(f, at(scene, 2, 0.85), 8) : 1, c: two ? C.green : AMB, hot: two },
    { t: six ? '6' : '?', o: six ? ease(f, at(scene, 2, 0.6), 8) : 1, c: six ? C.ink : AMB },
    { t: '18', o: 1 },
    { t: '?', o: 1, c: AMB },
    { t: '?', o: 1, c: AMB },
    { t: '486', o: 1 },
  ];
  const toThree = f >= at(scene, 1, 0.7);
  const flip = f >= at(scene, 2, 0.1);
  const right = [0, 1, 2, 3, 4].map((i) => (flip ? 0 : ease(f, at(scene, 0, 0.3 + i * 0.07), 8)));
  const left = [0, 1, 2, 3, 4].map((i) => ease(f, at(scene, 2, 0.1 + 0.07 * (4 - i)), 8));
  const br = ease(f, at(scene, 0, 0.7), 12);
  const c2 = X + CW * 2 + CW / 2;
  const c5 = X + CW * 5 + CW / 2;
  const bY = 620;
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} volume={0.3} />
      {[at(scene, 0, 0.7), at(scene, 1, 0.05), at(scene, 1, 0.6), at(scene, 2, 0.1), at(scene, 2, 0.6), at(scene, 2, 0.85)].map((s, i) => <Sfx key={i} at={s} src={SFX.click} volume={0.25} />)}
      <Tbl x={X} y={250} n={6} cw={CW} labelW={0} k={1.2} cells={cells} o={ease(f, 2, 10)} />
      <Stage>
        <Hops x={X} y={478} n={5} cw={CW} labelW={0} dir={1} label={toThree ? '×3' : '×b'} color={GREEN} os={right} size={72} />
        <Hops x={X} y={478} n={5} cw={CW} labelW={0} dir={-1} label="÷3" color={AMB} os={left} size={72} />
        <g opacity={br * (flip ? 0 : 1)} stroke={AMB} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={`M ${c2} ${bY - 18} L ${c2} ${bY} L ${c5} ${bY} L ${c5} ${bY - 18}`} />
        </g>
        <Lbl p={[(c2 + c5) / 2, bY + 50]} text="3 steps" color={AMB} size={76} o={br * (flip ? 0 : 1)} />
      </Stage>
      <Row y={740} start={at(scene, 1, 0.05)} tex="b^3 = 486 \div 18 = 27" size={92} />
      <Row y={900} start={at(scene, 1, 0.6)} tex={`b = ${cl(C.green, '3')}`} size={120} />
      <div style={{ position: 'absolute', left: 90, top: 1090, whiteSpace: 'nowrap', fontSize: 76, fontWeight: 900, color: AMB, ...fadeUp(f, at(scene, 2, 0.1)) }}>
        go left: divide by 3
      </div>
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = at(scene, 0, 0.33);
  const chime = at(scene, 0, 0.95);
  const ext = ease(f, hit, 22);
  const qo = 0;
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 290, display: 'flex', justifyContent: 'center' }}>
        <div style={{ transform: `scale(${pop(f, hit)})`, background: C.green, color: '#fff', borderRadius: 28, padding: '14px 56px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex="f(0) = 2" size={130} color="#fff" />
        </div>
      </div>
      <Figure geo={MAINF} id="s-rev" red ext={ext} q={qo} callout={ease(f, hit + 14, 10)} cross={ease(f, at(scene, 1, 0.2), 10)} />
      <Sfx at={0} src={SFX.whoosh} volume={0.3} />
      <Sfx at={Math.max(0, hit - 31)} src={SFX.riser} volume={0.3} />
      <Sfx at={at(scene, 1)} src={SFX.buzz} volume={0.2} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={540} y={400} start={chime} seed={9} />
    </>
  );
};

const VariantCard: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 300, display: 'flex', justifyContent: 'center', ...fadeUp(f, start) }}>
        <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 56, fontWeight: 900 }}>Your turn!</div>
      </div>
      <div style={{ position: 'absolute', left: 50, top: 450, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '36px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start + 4) }}>
        <div><Tex tex="g(x) = a \cdot b^x" size={84} color={GREEN} /></div>
        <div style={{ fontSize: 54, fontWeight: 800, margin: '10px 0 14px' }}>a, b positive</div>
        <div style={{ display: 'flex', gap: 60 }}><Tex tex="g(2) = 80" size={84} /><Tex tex="g(4) = 20" size={84} /></div>
        <div style={{ fontSize: 70, fontWeight: 900, marginTop: 26 }}>What is <Tex tex="g(0)" size={84} />?</div>
      </div>
    </>
  );
};

const YourTurn: SceneComponent = ({ scene }) => (
  <>
    <VariantCard start={4} />
    <Sfx at={0} src={SFX.whoosh} volume={0.3} />
    {void scene}
  </>
);

const End: SceneComponent = ({ scene }) => (
  <>
    <VariantCard start={-100} />
    <CtaPill start={at(scene, 0)} />
  </>
);

const SCENES: Record<string, SceneComponent> = { hook: Hook, question: Question, think: Think, steps: Steps, reveal: Reveal, yourturn: YourTurn, end: End };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="SAT-style" captions="words" music={MUSIC} /> : null;

