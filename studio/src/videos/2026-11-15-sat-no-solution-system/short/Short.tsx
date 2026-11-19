import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CommentBubble, CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { CHIME, GEO, GREEN, Graph, VIO, cl } from '../Composition';

export { SLUG } from '../Composition';

// SAT-style short: hook (trap 6, NOPE), question card, comment bait, slopes -> candidates -> intercepts, reveal.
// The hook shows an unlabeled parallel pair (the concept, never a value of a). Ends with the variant (kx + 2y = 5, 8x + ky = -10).

const CHOICES = ['-6', '-2', '2', '6'];
const before = () => -100;
const E1 = 'ax + 4y = 10';
const E2 = '3x + (a - 4)y = 5';

const MAINF = { ...GEO, ox: 540, oy: 892, kx: 64, ky: 62 };
const MIDF = { ...GEO, ox: 540, oy: 1048, kx: 60, ky: 48 };
const SMALLF = { ...GEO, ox: 540, oy: 1090, kx: 44, ky: 35 };

const Chip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>SAT · Challenge #4</div>
  </div>
);

const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nope = at(scene, 0, 0.8);
  return (
    <>
      <Chip />
      <Text x={540} y={385} w={1000} size={96} weight={900} align="center">
        Think it's <span style={{ color: C.red }}>6</span>?
      </Text>
      <PushIn frames={scene.frames} origin="540px 860px">
        <Stage><Graph id="s-hook" geo={MAINF} w={10} size={46} par={1} /></Stage>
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
      <div style={{ position: 'absolute', left: 50, top: 290, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 36px', fontSize: 54, fontWeight: 800, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        <div><Tex tex={E1} size={64} color={GREEN} /></div>
        <div><Tex tex={E2} size={64} color={VIO} /></div>
        <div>For which <Tex tex="a" size={58} /> is there <b style={{ color: C.violet }}>no solution</b>?</div>
      </div>
      <div style={{ position: 'absolute', left: 40, top: 700, width: 1000, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 22 }}>
        {CHOICES.map((c, i) => (
          <div key={c} style={{ ...fadeUp(f, start(i), 8), background: C.card, borderRadius: 22, padding: '12px 30px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, scale: String(pulse(i)) }}>
            <span style={{ color: C.muted, fontSize: 44, fontWeight: 900 }}>{'ABCD'[i]}</span>
            <Tex tex={c} size={68} />
          </div>
        ))}
      </div>
      <Stage><Graph id="s-q" geo={SMALLF} w={7} size={30} pairs={[{ a: 1, o: 1 }]} /></Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QuestionBody start={(i) => at(scene, 1, 0.45 + i * 0.1)} />
    <Sfx at={0} src={SFX.whoosh} volume={0.3} />
  </>
);

const Think: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <QuestionBody start={before} pulse={(i) => choicePulse(f, i)} />
      <CommentBubble y={1010} choices={4} />
    </>
  );
};

const Row: React.FC<{ y: number; start: number; tex: string; size?: number; o?: number }> = ({ y, start, tex, size = 70, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 70, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 14) * o }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const Slopes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r = [at(scene, 0, 0.5), at(scene, 1, 0.1), at(scene, 1, 0.45), at(scene, 1, 0.75)];
  const t6 = at(scene, 2, 0.08);
  const tN = at(scene, 2, 0.58);
  const six = ease(f, t6, 12) * (1 - ease(f, tN, 12));
  const par = ease(f, tN, 12);
  const gen = (1 - ease(f, t6, 12)) * 1;
  const dots = ease(f, at(scene, 2, 0.75), 10);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} volume={0.3} />
      {r.map((s, i) => <Sfx key={i} at={s} src={SFX.click} volume={0.25} />)}
      <Sfx at={t6} src={SFX.whoosh} volume={0.25} />
      <Sfx at={tN} src={SFX.whoosh} volume={0.25} />
      <div style={{ position: 'absolute', left: 70, top: 290, whiteSpace: 'nowrap', fontSize: 64, fontWeight: 900, ...fadeUp(f, r[0]) }}>
        no solution <Tex tex="\Longleftrightarrow" size={64} /> <span style={{ color: C.violet }}>parallel</span>
      </div>
      <Row y={370} size={62} start={r[0] + 14} tex="\dfrac{a}{4} = \dfrac{3}{a-4}" o={1 - 0.6 * ease(f, r[3], 10)} />
      <Row y={545} start={r[1]} tex="a^2 - 4a - 12 = 0" size={62} o={1 - 0.6 * ease(f, r[3], 10)} />
      <div style={{ position: 'absolute', left: 70, top: 650, whiteSpace: 'nowrap', ...fadeUp(f, r[3]) }}>
        <Tex tex={`a = ${cl(C.amber, '6')} \\text{ or } a = ${cl(C.amber, '-2')}`} size={70} />
      </div>
      <Stage>
        <Graph id="s-slopes" geo={MIDF} w={9} size={34} pairs={[{ a: 1, o: gen * (1 - par) }]} six={six} par={par} />
      </Stage>
      {/* the two intercepts, as the lines become parallel */}
      <div style={{ position: 'absolute', left: 60, top: 1255, whiteSpace: 'nowrap', fontSize: 50, fontWeight: 900, opacity: dots, translate: `0 ${(1 - dots) * 16}px` }}>
        <span style={{ color: GREEN }}>first: 5/2</span>
        <span style={{ color: VIO, marginLeft: 70 }}>second: −5/6</span>
      </div>
    </>
  );
};

/** Small inset: a = 6, one line made of two strokes. Sits bottom-centre of the figure, clear of the right UI strip. */
const Inset: React.FC<{ o: number }> = ({ o }) => {
  if (o <= 0) return null;
  const g = { ...GEO, ox: 730, oy: 1252, kx: 24, ky: 17 };
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: 560, top: 1090, width: 340, height: 235, background: C.card, border: `5px solid ${C.red}`, borderRadius: 24, boxSizing: 'border-box', boxShadow: '0 8px 30px rgba(239,67,67,0.2)' }}>
        <div style={{ position: 'absolute', left: 0, width: '100%', top: 4, textAlign: 'center', fontSize: 40, fontWeight: 900, color: C.red }}>6 = the trap</div>
      </div>
      <Stage>
        <Graph id="s-inset" geo={g} w={5} size={20} six={1} />
      </Stage>
    </div>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = at(scene, 0, 0.5);
  const chime = at(scene, 0, 0.52);
  const inO = ease(f, at(scene, 1, 0.12), 10) * fadeTo(f, at(scene, 1, 0.92), 0, 8);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 290, display: 'flex', justifyContent: 'center' }}>
        <div style={{ transform: `scale(${pop(f, hit)})`, background: C.green, color: '#fff', borderRadius: 28, padding: '14px 56px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex="a = -2" size={130} color="#fff" />
        </div>
      </div>
      <Stage><Graph id="s-rev" geo={MAINF} w={10} size={46} par={1} gap={ease(f, at(scene, 0, 0.62), 10)} /></Stage>
      <Inset o={inO} />
      <Sfx at={0} src={SFX.whoosh} volume={0.3} />
      <Sfx at={hit - 31} src={SFX.riser} volume={0.3} />
      <Sfx at={at(scene, 1)} src={SFX.buzz} volume={0.2} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={540} y={400} start={chime} seed={5} />
    </>
  );
};

const VariantCard: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center', ...fadeUp(f, start) }}>
        <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 56, fontWeight: 900 }}>Your turn!</div>
      </div>
      <div style={{ position: 'absolute', left: 50, top: 420, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 40px', fontSize: 58, fontWeight: 800, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start + 4) }}>
        <div><Tex tex="kx + 2y = 5" size={78} color={GREEN} /></div>
        <div><Tex tex="8x + ky = -10" size={78} color={VIO} /></div>
        <div style={{ marginTop: 8 }}>Which <Tex tex="k" size={66} /> gives <b style={{ color: C.violet }}>no solution</b>?</div>
      </div>
    </>
  );
};

const YourTurn: SceneComponent = () => (
  <>
    <VariantCard start={0} />
    <Sfx at={0} src={SFX.whoosh} volume={0.3} />
  </>
);

const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.03 * Math.sin(f / 5);
  return (
    <>
      <div style={{ transform: `scale(${pulse})`, transformOrigin: '540px 640px' }}><VariantCard start={-100} /></div>
      <CtaPill start={at(scene, 0)} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, question: Question, think: Think, slopes: Slopes, reveal: Reveal, yourturn: YourTurn, end: End };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="SAT-style" captions="words" music={MUSIC} /> : null;
