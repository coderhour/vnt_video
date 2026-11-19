import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CommentBubble, CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { CHIME, Dot, GREEN, Lbl, Plot, SLUG, VIO, cl, lin, par } from '../Composition';

export { SLUG };

// SAT-style short: hook (trap 4, NOPE), question card, comment bait, the "set equal -> discriminant" rows, reveal.
// The main figure (parabola touching the line, unnumbered axes) is identical in frame 0 and in the last frame.

const CHOICES = ['-2', '4', '6', '12'];
const before = () => -100;

/** Main figure, big: same place in the hook and the reveal. */
const MAINF = { ox: 158, oy: 1176, kx: 160, ky: 53, xr: [-0.8, 5.5] as [number, number], yr: [-1.5, 12] as [number, number] };
/** Smaller copy for the question / think scenes. */
const SMALLF = { ox: 160, oy: 948, kx: 150, ky: 24, xr: [-0.8, 5.5] as [number, number], yr: [-1.5, 12] as [number, number] };

const Figure: React.FC<{ geo: typeof MAINF; id: string; w?: number; size?: number; label?: number }> = ({ geo, id, w = 10, size = 46, label = 0 }) => (
  <Stage>
    <Plot {...geo} id={id} size={size} curves={[{ fn: par(6), color: GREEN, w }, { fn: lin, color: VIO, w }]}>
      {(m) => (
        <>
          <Dot p={m(3, 3)} r={geo.kx > 120 ? 18 : 12} />
          <Lbl p={m(3.55, 1.1)} text="(3, 3)" size={54} anchor="start" o={label} />
        </>
      )}
    </Plot>
  </Stage>
);

const Chip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>SAT · Challenge #1</div>
  </div>
);

const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nope = at(scene, 0, 0.8);
  return (
    <>
      <Chip />
      <Text x={540} y={385} w={1000} size={96} weight={900} align="center">
        Think it's <span style={{ color: C.red }}>4</span>?
      </Text>
      <PushIn frames={scene.frames} origin="540px 860px">
        <Figure geo={MAINF} id="s-hook" />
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
      <div style={{ position: 'absolute', left: 50, top: 290, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 36px', fontSize: 54, fontWeight: 800, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        <span style={{ color: GREEN, whiteSpace: 'nowrap' }}><Tex tex="y = x^2 - 4x + c" size={58} /></span> and <span style={{ color: VIO, whiteSpace: 'nowrap' }}><Tex tex="y = 2x - 3" size={58} /></span>{' '}
        <b style={{ color: C.violet }}>meet at exactly one point</b>. What is <Tex tex="c" size={58} />?
      </div>
      <Figure geo={SMALLF} id="s-q" w={7} size={36} />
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
    <QuestionBody start={(i) => at(scene, 1, 0.45 + i * 0.1)} />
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

const Row: React.FC<{ y: number; start: number; tex: string; size?: number; o?: number }> = ({ y, start, tex, size = 70, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 70, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 14) * o }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const Equal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r1 = at(scene, 0, 0.1);
  const r2 = at(scene, 0, 0.5);
  const zIn = at(scene, 0, 0.7);
  const r3 = at(scene, 1, 0.15);
  const r4 = at(scene, 2, 0.08);
  const need = at(scene, 2, 0.55);
  const r5 = at(scene, 3, 0.05);
  const zoom = 1 + 0.06 * ease(f, zIn, 12) - 0.06 * ease(f, r3 - 6, 12);
  const glow = ease(f, at(scene, 1, 0.55), 10);
  const five = 1 + 0.06 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - at(scene, 3, 0.5)) / 20)));
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} volume={0.3} />
      {[r1, r2, r3, r4, need, r5].map((s, i) => <Sfx key={i} at={s} src={SFX.click} volume={0.25} />)}
      <Sfx at={zIn} src={SFX.whoosh} volume={0.25} />
      <Sfx at={r3 - 6} src={SFX.whoosh} volume={0.22} />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '495px 560px' }}>
        <Row y={340} start={r1} tex={`${cl(GREEN, 'x^2 - 4x + c')} = ${cl(VIO, '2x - 3')}`} />
        <Row y={490} start={r2} tex={`${cl(GREEN, 'x^2 - 4x + c')} ${cl(C.amber, '- 2x + 3')} = 0`} o={1 - 0.6 * ease(f, r3, 10)} />
        <div style={{ position: 'absolute', left: 54, top: 626, width: 860, height: 124, borderRadius: 24, boxShadow: `0 0 0 ${6 * glow}px ${C.amber}` }} />
        <Row y={640} start={r3} tex={`x^2 - 6x + ${cl(C.amber, '(c + 3)')} = 0`} />
      </div>
      <div style={{ position: 'absolute', left: 70, top: 830, whiteSpace: 'nowrap', fontSize: 66, fontWeight: 900, ...fadeUp(f, r4) }}>
        1 point <Tex tex="\Longleftrightarrow" size={66} /> <span style={{ color: C.violet }}>discriminant = 0</span>
      </div>
      <div style={{ position: 'absolute', left: 40, top: 950, transform: `scale(${five})`, transformOrigin: '0 50%', background: C.card, border: `6px solid ${C.amber}`, borderRadius: 28, padding: '10px 36px', whiteSpace: 'nowrap', boxShadow: '0 8px 30px rgba(245,159,10,0.2)', opacity: ease(f, r5, 12), translate: `0 ${(1 - ease(f, r5, 12)) * 24}px` }}>
        <Tex tex={`(-6)^2 - 4\\,${cl(C.amber, '\\Bigl(c + 3\\Bigr)')} = 0`} size={74} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 1160, display: 'flex', justifyContent: 'center', opacity: ease(f, at(scene, 1, 0.6), 8) }}>
        <div style={{ background: f >= need ? C.amber : C.violet, color: '#fff', borderRadius: 24, padding: '8px 44px', fontSize: 64, fontWeight: 900, transform: `scale(${f >= need ? pop(f, need) : 1})` }}>
          {f >= need ? 'need: 1' : 'meeting points: ?'}
        </div>
      </div>
    </>
  );
};

/** Small inset: y = x² − 4x + 4 touching the x-AXIS (vertex on the axis). Placed below-right of the touch point. */
const Inset: React.FC<{ o: number }> = ({ o }) => {
  if (o <= 0) return null;
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: 680, top: 990, width: 360, height: 265, background: C.card, border: `5px solid ${C.red}`, borderRadius: 24, boxSizing: 'border-box', boxShadow: '0 8px 30px rgba(239,67,67,0.2)' }}>
        <div style={{ position: 'absolute', left: 0, width: '100%', top: 4, textAlign: 'center', fontSize: 44, fontWeight: 900, color: C.red }}>4 = the trap</div>
      </div>
      <Stage>
        <Plot ox={745} oy={1215} kx={62} ky={26} xr={[-0.3, 4.3]} yr={[-0.4, 5.5]} id="s-inset" size={26}
          curves={[{ fn: (x) => x * x - 4 * x + 4, color: GREEN, w: 6 }]}>
          {(m) => <circle cx={m(2, 0)[0]} cy={m(2, 0)[1]} r={14} fill="none" stroke={C.red} strokeWidth={6} />}
        </Plot>
      </Stage>
    </div>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = at(scene, 0, 0.37);
  const chime = at(scene, 0, 0.95);
  const inO = ease(f, at(scene, 1, 0.12), 10) * fadeTo(f, at(scene, 1, 0.92), 0, 8);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 290, display: 'flex', justifyContent: 'center' }}>
        <div style={{ transform: `scale(${pop(f, hit)})`, background: C.green, color: '#fff', borderRadius: 28, padding: '14px 56px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex="c = 6" size={130} color="#fff" />
        </div>
      </div>
      <Figure geo={MAINF} id="s-rev" label={ease(f, at(scene, 0, 0.62), 10)} />
      <Inset o={inO} />
      <CtaPill start={at(scene, 2)} />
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

const SCENES: Record<string, SceneComponent> = { hook: Hook, question: Question, think: Think, equal: Equal, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="SAT-style" captions="words" music={MUSIC} /> : null;
