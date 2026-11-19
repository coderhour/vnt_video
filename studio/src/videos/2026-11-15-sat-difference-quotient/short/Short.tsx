import { useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { CHIME, DQGraph, GOLD, GREEN, SLUG, cl } from '../Composition';
import { Audio, Sequence } from 'remotion';

export { SLUG };

// SAT-style short: hook (trap A), question card, comment bait, the combine-and-cancel rows, reveal (C + the trap),
// then the long video's variant card (your turn) and the comment prompt. No answer/leaks before the reveal line.

const QUOT = '\\dfrac{f(x+h)-f(x)}{h}';
const CH = ['-\\dfrac{1}{x^2}', '-\\dfrac{h}{x(x+h)}', '-\\dfrac{1}{x(x+h)}', '\\dfrac{1}{x(x+h)}'];
const before = () => -100;

const FIG = { ox: 90, oy: 1235, kx: 150, ky: 140, xr: [-0.4, 6.0] as [number, number], yr: [-0.5, 3.8] as [number, number] };
const SMALL = { ox: 100, oy: 1292, kx: 150, ky: 40, xr: [-0.4, 6.0] as [number, number], yr: [-0.5, 3.8] as [number, number] };

const Chip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>SAT · Challenge #3</div>
  </div>
);

const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nope = at(scene, 0, 0.86);
  return (
    <>
      <Chip />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 405, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, fontSize: 88, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>
        Think it's <Tex tex={cl(C.red, '-\\dfrac{1}{x^2}')} size={100} />?
      </div>
      <PushIn frames={scene.frames} origin="540px 900px">
        <DQGraph geo={FIG} id="s-hook" size={46} w={12} secW={9} dotR={18} />
      </PushIn>
      <Sfx at={nope} src={SFX.buzz} volume={0.35} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 760, display: 'flex', justifyContent: 'center', opacity: ease(f, nope, 4) }}>
        <div style={{ transform: `rotate(-8deg) scale(${pop(f, nope)})`, border: `14px solid ${C.red}`, color: C.red, background: 'rgba(255,255,255,0.92)', borderRadius: 28, padding: '6px 54px', fontSize: 150, fontWeight: 900, letterSpacing: 6 }}>NOPE</div>
      </div>
    </>
  );
};

const QuestionBody: React.FC<{ start: (i: number) => number; pulse?: (i: number) => number; showQ?: number }> = ({ start, pulse = () => 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 50, top: 290, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '16px 36px', fontSize: 50, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        <Tex tex="f(x) = \dfrac{1}{x}" size={64} /> <span style={{ fontSize: 44 }}>, x &gt; 0, h &gt; 0</span>
        <div style={{ fontSize: 44 }}>Which is equivalent to</div>
        <div style={{ textAlign: 'center' }}><Tex tex={`${QUOT}\\;?`} size={72} /></div>
      </div>
      <div style={{ position: 'absolute', left: 50, top: 730, width: 980, display: 'flex', flexWrap: 'wrap', gap: 20 }}>
        {CH.map((c, i) => (
          <div key={i} style={{ ...fadeUp(f, start(i), 8), width: 480, height: 170, boxSizing: 'border-box', background: C.card, borderRadius: 24, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, scale: String(pulse(i)) }}>
            <span style={{ color: C.muted, fontSize: 48, fontWeight: 900 }}>{'ABCD'[i]}</span>
            <Tex tex={c} size={58} />
          </div>
        ))}
      </div>
      <DQGraph geo={SMALL} id="s-q" size={32} w={7} secW={6} dotR={10} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QuestionBody start={(i) => at(scene, 1, 0.3 + i * 0.12)} />
    <Sfx at={0} src={SFX.whoosh} volume={0.3} />
  </>
);

const Think: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <QuestionBody start={before} pulse={(i) => choicePulse(f, i)} />
      <CommentBubble y={640} choices={4} />
    </>
  );
};

const Row: React.FC<{ y: number; start: number; tex: string; size?: number; x?: number; out?: number }> = ({ y, start, tex, size = 78, x = 60, out }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 14) * (out === undefined ? 1 : fadeTo(f, out, 0, 8)) }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const Combine: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r1 = at(scene, 0, 0.08);
  const r2 = at(scene, 0, 0.42);
  const keep = at(scene, 0, 0.8);
  const r3 = at(scene, 1, 0.1);
  const r4 = at(scene, 1, 0.6);
  const p = (s: string) => cl(GOLD, s);
  const swap = f >= r4;
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} volume={0.3} />
      {[r1, r2, r3, r4].map((s, i) => <Sfx key={i} at={s} src={SFX.click} volume={0.25} />)}
      <div style={{ position: 'absolute', left: 60, top: 290, fontSize: 48, fontWeight: 800, color: C.muted, ...fadeUp(f, 4) }}>the top of the big fraction:</div>
      <Row y={350} start={r1} tex="\dfrac{1}{x+h} - \dfrac{1}{x}" />
      <Row y={600} start={r2} tex={`\\dfrac{x - ${p('(')}x+h${p(')')}}{x(x+h)}`} />
      <div style={{ position: 'absolute', left: 640, top: 665, background: GOLD, color: '#fff', borderRadius: 999, padding: '4px 32px', fontSize: 52, fontWeight: 900, ...fadeUp(f, keep) }}>Keep them!</div>
      {!swap && <Row y={860} start={r3} tex="\dfrac{-h}{x(x+h)}" />}
      {swap && <Row y={860} start={r4} size={72} tex={`\\dfrac{-${cl(C.red, '\\cancel{h}')}}{x(x+h)} \\cdot \\dfrac{1}{${cl(C.red, '\\cancel{h}')}}`} />}
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = at(scene, 0, 0.88);
  const show = at(scene, 0, 0.02);
  const trapO = ease(f, at(scene, 1, 0.1), 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 290, display: 'flex', justifyContent: 'center' }}>
        <div style={{ transform: `scale(${pop(f, show)})`, background: C.green, color: '#fff', borderRadius: 28, padding: '14px 44px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)', display: 'flex', alignItems: 'center', gap: 20, fontSize: 100, fontWeight: 900 }}>
          <span style={{ display: 'inline-block', opacity: ease(f, hit - 4, 6), transform: `scale(${pop(f, hit)})` }}>C</span> <Tex tex="-\dfrac{1}{x(x+h)}" size={92} color="#fff" />
        </div>
      </div>
      <DQGraph geo={FIG} id="s-rev" size={46} w={12} secW={9} dotR={18} />
      <div style={{ position: 'absolute', left: 270, width: 760, top: 735, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.red}`, borderRadius: 28, padding: '8px 30px', textAlign: 'center', opacity: trapO, boxShadow: '0 8px 30px rgba(239,67,67,0.2)' }}>
        <div style={{ fontSize: 48, fontWeight: 900, color: C.red }}>A = the trap (h → 0)</div>
        <Tex tex="-\dfrac{1}{x^2}" size={72} />
      </div>
      <Sfx at={0} src={SFX.whoosh} volume={0.3} />
      <Sfx at={hit - 31} src={SFX.riser} volume={0.3} />
      <Sfx at={at(scene, 1)} src={SFX.buzz} volume={0.2} />
      <Sequence from={at(scene, 0, 0.97)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={540} y={400} start={at(scene, 0, 0.97)} seed={5} />
    </>
  );
};

const VariantCard: React.FC<{ scale?: number }> = ({ scale = 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 270, display: 'flex', justifyContent: 'center', ...fadeUp(f, 0) }}>
        <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 44px', fontSize: 64, fontWeight: 900 }}>Your turn!</div>
      </div>
      <div style={{ position: 'absolute', left: 50, top: 400, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 36px', fontSize: 50, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', scale: String(scale), ...fadeUp(f, 4) }}>
        <Tex tex="g(x) = \dfrac{1}{x+3}" size={72} /> <span style={{ fontSize: 44 }}>, x &gt; 0, h &gt; 0</span>
        <div style={{ fontSize: 44, marginTop: 8 }}>Simplify</div>
        <div style={{ textAlign: 'center' }}><Tex tex="\dfrac{g(x+h)-g(x)}{h}" size={88} /></div>
      </div>
    </>
  );
};

const YourTurn: SceneComponent = () => (
  <>
    <VariantCard />
    <Sfx at={0} src={SFX.whoosh} volume={0.3} />
  </>
);

const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VariantCard scale={1 + 0.02 * Math.sin((f / 30) * Math.PI * 2)} />
      <Sfx at={0} src={SFX.click} volume={0.25} />
      <CtaPill start={at(scene, 0)} y={1000} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, question: Question, think: Think, combine: Combine, reveal: Reveal, yourturn: YourTurn, end: End };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="SAT-style" captions="words" music={MUSIC} /> : null;

void GREEN;
void Text;
