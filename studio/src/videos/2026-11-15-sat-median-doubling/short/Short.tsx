import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CommentBubble, CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { CHIME, Dot, W, GOLD, GREEN, Lbl, Pg, RMark, SLUG, Seg, T, Tent, VIO, cl, mix, mk, rotAbout, side } from '../Composition';

export { SLUG };

// SAT-style short: hook (trap 130, NOPE), question card, comment bait, double the median, reveal.
// Ends with the variant card (yourturn, end).

const CHOICES = ['60', '120', '130', '240'];
const before = () => -100;
const TF = { k: 26, ox: 60, oy: 930 };
const tm = mk(TF.k, TF.ox, TF.oy);

const Figure: React.FC<{ geo?: typeof TF; size?: number; sw?: number }> = ({ geo = TF, size = 60, sw = 9 }) => (
  <Stage>
    <Tent {...geo} card={false} size={size} sw={sw} mLabel={1} />
  </Stage>
);

const Chip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>SAT · Challenge #9</div>
  </div>
);

const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nope = at(scene, 0, 0.8);
  return (
    <>
      <Chip />
      <Text x={540} y={385} w={1000} size={96} weight={900} align="center">
        Think it's <span style={{ color: C.red }}>130</span>?
      </Text>
      <PushIn frames={scene.frames} origin="540px 860px">
        <Figure />
      </PushIn>
      <Sfx at={nope} src={SFX.buzz} volume={0.35} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 560, display: 'flex', justifyContent: 'center', opacity: ease(f, nope, 4) }}>
        <div style={{ transform: `rotate(-8deg) scale(${pop(f, nope)})`, border: `14px solid ${C.red}`, color: C.red, background: 'rgba(255,255,255,0.92)', borderRadius: 28, padding: '6px 54px', fontSize: 150, fontWeight: 900, letterSpacing: 6 }}>
          NOPE
        </div>
      </div>
    </>
  );
};

const QuestionBody: React.FC<{ start: (i: number) => number; pulse?: (i: number) => number }> = ({ start, pulse = () => 1 }) => {
  const f = useCurrentFrame();
  const small = { k: 22, ox: 190, oy: 830 };
  return (
    <>
      <div style={{ position: 'absolute', left: 50, top: 290, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 36px', fontSize: 54, fontWeight: 800, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        Tent panel <Tex tex="ABC" size={58} />: <span style={{ color: GREEN, whiteSpace: 'nowrap' }}><Tex tex="AB = 10" size={58} /></span>, <span style={{ color: GREEN, whiteSpace: 'nowrap' }}><Tex tex="AC = 26" size={58} /></span>, median <span style={{ color: GOLD, whiteSpace: 'nowrap' }}><Tex tex="AM = 12" size={58} /></span>.{' '}
        <b style={{ color: C.violet }}>What is the area?</b>
      </div>
      <Figure geo={small} size={56} sw={7} />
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
    <QuestionBody start={(i) => at(scene, 1, 0.1 + i * 0.1)} />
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

const Row: React.FC<{ y: number; start: number; tex: string; size?: number }> = ({ y, start, tex, size = 72 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 70, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const Double: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [A, B, Cc, M, D] = [tm(T.A), tm(T.B), tm(T.C), tm(T.M), tm(T.D)];
  const ext = ease(f, at(scene, 0, 0.35), 24);
  const tint = ease(f, at(scene, 1, 0.02), 12);
  const r0 = at(scene, 1, 0.22);
  const rot = ease(f, r0, at(scene, 1, 0.8) - r0);
  const th = Math.PI * rot;
  const moved = [T.A, T.M, T.C].map((p) => tm(rotAbout(p, T.M, th)));
  const abd = ease(f, at(scene, 2, 0.05), 12);
  const lab = (i: number, t: number) => ease(f, at(scene, i, t), 8);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} volume={0.3} />
      {[at(scene, 0, 0.35), at(scene, 1, 0.22), at(scene, 2, 0.3), at(scene, 3, 0.4)].map((s, i) => <Sfx key={i} at={s} src={SFX.click} volume={0.25} />)}
      <Text x={540} y={300} w={1000} size={88} weight={900} align="center" color={GREEN}>Double the median</Text>
      <Stage>
        <Tent k={TF.k} ox={TF.ox} oy={TF.oy} card={false} size={60} sw={9} mLabel={1} ticks={1} medT={0.5} ac={1 - 0.0} />
        <Seg a={M} b={D} color={GOLD} w={9} dash="18 14" p={ext} />
        <Dot p={D} color={GOLD} o={ext} r={16} />
        <Lbl p={[D[0] + 4, D[1] + 56]} text="D" size={60} o={ext} />
        <Lbl p={side(A, mix(A, D, 1.5), B, 50)} text="24" size={60} color={GOLD} o={lab(0, 0.85)} />
        <Pg p={[A, M, Cc]} fill={VIO} fo={0.4 * tint * (1 - 0.7 * Math.min(1, rot * 6))} />
        <Pg p={[A, M, Cc]} stroke={VIO} w={6} dash="12 10" o={0.55 * tint * (rot > 0 ? 1 : 0)} />
        <Pg p={moved.map((p) => p)} fill={VIO} fo={0.4} stroke={VIO} w={9} o={tint * (f >= r0 ? 1 : 0)} />
        <Lbl p={side(B, D, M, 52)} text="26" size={60} color={VIO} o={lab(1, 0.9)} />
        <Pg p={[A, B, D]} stroke={C.ink} w={10} o={abd} />
        <RMark a={A} b={B} c={D} s={36} o={lab(2, 0.55)} />
      </Stage>
      <Row y={400} start={at(scene, 2, 0.3)} tex={'10^2 + 24^2 = 26^2'} />
      <Row y={500} start={at(scene, 3, 0.4)} tex={'\\tfrac12 \\cdot 10 \\cdot 24'} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = at(scene, 0, 0.3);
  const chime = at(scene, 0, 0.35);
  const inO = ease(f, at(scene, 1, 0.12), 10) * fadeTo(f, at(scene, 1, 0.92), 0, 8);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 290, display: 'flex', justifyContent: 'center' }}>
        <div style={{ transform: `scale(${pop(f, hit)})`, background: C.green, color: '#fff', borderRadius: 28, padding: '14px 56px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)', fontSize: 130, fontWeight: 900 }}>
          B · 120
        </div>
      </div>
      <Figure />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 1120, display: 'flex', justifyContent: 'center', opacity: inO }}>
        <div style={{ background: C.card, border: `6px solid ${C.red}`, color: C.red, borderRadius: 24, padding: '8px 40px', fontSize: 64, fontWeight: 900 }}>130 = the trap</div>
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

const VBody: React.FC = () => {
  const f = useCurrentFrame();
  const m = mk(20, 80, 900);
  const [P, Q, R, N] = [m(W.P), m(W.Q), m(W.R), m(W.N)];
  return (
    <>
      <div style={{ position: 'absolute', left: 50, top: 290, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 36px', fontSize: 54, fontWeight: 800, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        <b style={{ color: C.violet }}>Your turn!</b> Triangle <Tex tex="PQR" size={58} />: <span style={{ color: GREEN, whiteSpace: 'nowrap' }}><Tex tex="PQ = 9" size={58} /></span>, <span style={{ color: GREEN, whiteSpace: 'nowrap' }}><Tex tex="PR = 41" size={58} /></span>, median <span style={{ color: GOLD, whiteSpace: 'nowrap' }}><Tex tex="PN = 20" size={58} /></span>. Area?
      </div>
      <Stage>
        <Pg p={[P, Q, R]} fill={GREEN} fo={0.16} stroke={GREEN} w={9} />
        <Seg a={P} b={N} color={GOLD} w={9} dash="18 14" />
        <Dot p={N} color={GOLD} r={14} />
        <Lbl p={[P[0], P[1] - 56]} text="P" size={60} />
        <Lbl p={[Q[0] - 20, Q[1] + 56]} text="Q" size={60} />
        <Lbl p={[R[0] + 10, R[1] + 56]} text="R" size={60} />
        <Lbl p={[N[0], N[1] + 56]} text="N" size={60} />
        <Lbl p={side(P, Q, R, 50)} text="9" size={60} />
        <Lbl p={side(P, R, Q, 50)} text="41" size={60} />
        <Lbl p={side(P, N, R, 50)} text="20" size={60} color={GOLD} />
      </Stage>
    </>
  );
};

const YourTurn: SceneComponent = () => (
  <>
    <VBody />
    <Sfx at={0} src={SFX.whoosh} volume={0.3} />
  </>
);

const End: SceneComponent = ({ scene }) => (
  <>
    <VBody />
    <CtaPill start={at(scene, 0)} />
  </>
);

const SCENES: Record<string, SceneComponent> = { hook: Hook, question: Question, think: Think, double: Double, reveal: Reveal, yourturn: YourTurn, end: End };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="SAT-style" captions="words" music={MUSIC} /> : null;

void cl;
