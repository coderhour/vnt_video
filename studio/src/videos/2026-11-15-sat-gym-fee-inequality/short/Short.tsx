import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { CHIME, GREEN, GymCard, SLUG, VIO, cl, rel } from '../Composition';

export { SLUG };

// SAT-style short: hook (trap 135, NOPE), question card, comment bait, "tie counts" rows, reveal.
// The two gym cards (no totals) are identical in frame 0 and in the last frame.

const CHOICES = ['120', '121', '134', '135'];
const before = () => -100;

const Cards: React.FC = () => (
  <>
    <GymCard who="A" x={100} y={510} w={820} s={1.0} start={-100} />
    <GymCard who="B" x={100} y={850} w={820} s={1.0} start={-100} />
  </>
);

const Chip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>SAT · Challenge #5</div>
  </div>
);

const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nope = at(scene, 0, 0.8);
  return (
    <>
      <Chip />
      <Text x={540} y={385} w={1000} size={96} weight={900} align="center">
        Think it's <span style={{ color: C.red }}>135</span>?
      </Text>
      <PushIn frames={scene.frames} origin="540px 860px">
        <Cards />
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
      <div style={{ position: 'absolute', left: 50, top: 270, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '20px 36px', fontSize: 54, fontWeight: 800, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        <div style={{ whiteSpace: 'nowrap' }}><span style={{ color: GREEN }}>Gym A</span>: fee <Tex tex="k" size={60} /> <Tex tex="+\$30" size={60} /> / mo</div>
        <div style={{ whiteSpace: 'nowrap' }}><span style={{ color: VIO }}>Gym B</span>: <Tex tex="\$45" size={60} /> / mo</div>
        <div style={{ whiteSpace: 'nowrap' }}><Tex tex="9" size={60} /> months: <b style={{ color: C.green }}>A costs less</b></div>
        <div style={{ whiteSpace: 'nowrap' }}><Tex tex="8" size={60} /> months: <b style={{ color: C.red }}>A does not cost less</b></div>
        <div style={{ whiteSpace: 'nowrap', fontWeight: 900 }}>Least whole <Tex tex="k" size={60} /> = ?</div>
      </div>
      <div style={{ position: 'absolute', left: 40, top: 850, width: 1000, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 22 }}>
        {CHOICES.map((c, i) => (
          <div key={c} style={{ ...fadeUp(f, start(i), 8), background: C.card, borderRadius: 22, padding: '10px 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, scale: String(pulse(i)) }}>
            <span style={{ color: C.muted, fontSize: 44, fontWeight: 900 }}>{'ABCD'[i]}</span>
            <Tex tex={c} size={62} />
          </div>
        ))}
      </div>
      <div style={{ display: 'none' }}>{f}</div>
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
      <CommentBubble y={1090} choices={4} />
    </>
  );
};

const Row: React.FC<{ y: number; start: number; tex: string; size?: number }> = ({ y, start, tex, size = 80 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 70, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const Tie: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r1 = at(scene, 0, 0.3);
  const r2 = at(scene, 0, 0.7);
  const call = at(scene, 1, 0.1);
  const tieB = at(scene, 1, 0.75);
  const r3 = at(scene, 2, 0.35);
  const five = 1 + 0.06 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - r3 - 20) / 20)));
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} volume={0.3} />
      {[r1, r2, call, r3].map((s, i) => <Sfx key={i} at={s} src={SFX.click} volume={0.25} />)}
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 270, display: 'flex', justifyContent: 'center', ...fadeUp(f, 2) }}>
        <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '8px 44px', fontSize: 60, fontWeight: 900 }}>8 months</div>
      </div>
      <Row y={400} start={r1} tex={`${cl(GREEN, '\\text{A: } k + 240')}`} />
      <Row y={530} start={r2} tex={`${cl(VIO, '\\text{B: } 360')}`} />
      <div style={{ position: 'absolute', left: 50, top: 690, width: 980, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.red}`, borderRadius: 28, padding: '14px 30px', textAlign: 'center', boxShadow: '0 8px 30px rgba(239,67,67,0.15)', ...fadeUp(f, call) }}>
        <div style={{ fontSize: 66, fontWeight: 900, color: C.red }}>does not cost less</div>
        <div style={{ fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
          = same or more <Tex tex={cl(C.green, '\\ge')} size={84} />
          <span style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '0 28px', fontSize: 52, opacity: ease(f, tieB, 8), transform: `scale(${pop(f, tieB)})` }}>tie ✓</span>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 60, top: 1010, transform: `scale(${five})`, transformOrigin: '0 50%', background: C.card, border: `6px solid ${C.amber}`, borderRadius: 28, padding: '10px 36px', whiteSpace: 'nowrap', boxShadow: '0 8px 30px rgba(245,159,10,0.2)', opacity: ease(f, r3, 12), translate: `0 ${(1 - ease(f, r3, 12)) * 24}px` }}>
        <Tex tex={`k + 240 ${rel(C.amber, '\\ge')} 360`} size={84} />
      </div>
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = at(scene, 0, 0.9);
  const chime = at(scene, 0, 0.98);
  const trapO = ease(f, at(scene, 1, 0.1), 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 290, display: 'flex', justifyContent: 'center', opacity: ease(f, hit, 4) }}>
        <div style={{ transform: `scale(${pop(f, hit)})`, background: C.green, color: '#fff', borderRadius: 28, padding: '14px 56px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex="k = 120" size={130} color="#fff" />
        </div>
      </div>
      <Cards />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 1150, display: 'flex', justifyContent: 'center', opacity: trapO }}>
        <div style={{ background: C.card, border: `6px solid ${C.red}`, borderRadius: 28, padding: '8px 36px', fontSize: 52, fontWeight: 900, color: C.red, whiteSpace: 'nowrap' }}>
          135 = tie at 9 months ✗
        </div>
      </div>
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

const VariantBody: React.FC = () => (
  <div style={{ position: 'absolute', left: 50, top: 270, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '20px 36px', fontSize: 54, fontWeight: 800, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
    <div style={{ whiteSpace: 'nowrap', color: C.violet, fontWeight: 900 }}>Your turn!</div>
    <div style={{ whiteSpace: 'nowrap' }}><span style={{ color: GREEN }}>Plan A</span>: fee <Tex tex="k" size={60} /> <Tex tex="+\$20" size={60} /> / mo</div>
    <div style={{ whiteSpace: 'nowrap' }}><span style={{ color: VIO }}>Plan B</span>: <Tex tex="\$32" size={60} /> / mo</div>
    <div style={{ whiteSpace: 'nowrap' }}><Tex tex="10" size={60} /> months: <b style={{ color: C.green }}>A costs less</b></div>
    <div style={{ whiteSpace: 'nowrap' }}><Tex tex="9" size={60} /> months: <b style={{ color: C.red }}>A does not cost less</b></div>
    <div style={{ whiteSpace: 'nowrap', fontWeight: 900 }}>Greatest whole <Tex tex="k" size={60} /> = ?</div>
  </div>
);

const YourTurn: SceneComponent = () => (
  <>
    <VariantBody />
    <Sfx at={0} src={SFX.whoosh} volume={0.3} />
  </>
);

const End: SceneComponent = ({ scene }) => (
  <>
    <VariantBody />
    <CtaPill start={at(scene, 0)} />
  </>
);

const SCENES: Record<string, SceneComponent> = { hook: Hook, question: Question, think: Think, tie: Tie, reveal: Reveal, yourturn: YourTurn, end: End };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="SAT-style" captions="words" music={MUSIC} /> : null;
