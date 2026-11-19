import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CommentBubble, CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { BLUE, CHIME, CHOICES, D, Fig, GOLD, Lbl, SLUG, TipTri, VIO, VOCT, cl, mk, pts, tipPoly, Brk, Seg } from '../Composition';

export { SLUG };

// SAT-style short: hook (trap = choice A, NOPE), question card, comment bait, the "cut the four corners" rows, reveal.
// The star figure (octagon shaded, no numbers) is identical in frame 0 and in the last frame.

const before = () => -100;
const BIG = { k: 45, cx: 540, cy: 890 };
const SMALL = { k: 27, cx: 540, cy: 815 };

const Chip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>SAT · Challenge #10</div>
  </div>
);

const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nope = at(scene, 0, 0.8);
  return (
    <>
      <Chip />
      <Text x={540} y={385} w={1040} size={92} weight={900} align="center">
        Think it's choice <span style={{ color: C.red }}>A</span>?
      </Text>
      <PushIn frames={scene.frames} origin="540px 890px">
        <Stage>
          <Fig v={BIG} octFill={0.7} fFill={0.2} tFill={0.2} />
        </Stage>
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
      <div style={{ position: 'absolute', left: 50, top: 290, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 36px', fontSize: 52, fontWeight: 800, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        Two square stones, each 10 ft on a side, share a center. One is turned 45°. <b style={{ color: C.violet }}>What area do both cover?</b>
      </div>
      <Stage>
        <Fig v={SMALL} octFill={0.7} fFill={0.2} tFill={0.2} />
      </Stage>
      <div style={{ position: 'absolute', left: 30, top: 1035, width: 1020, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 16 }}>
        {CHOICES.map((c, i) => (
          <div key={c} style={{ ...fadeUp(f, start(i), 8), background: C.card, borderRadius: 22, padding: '10px 16px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 10, scale: String(pulse(i)), whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: 44, fontWeight: 900 }}>{'ABCD'[i]}</span>
            <Tex tex={c} size={56} />
          </div>
        ))}
      </div>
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
      <CommentBubble y={690} choices={4} />
    </>
  );
};

const Row: React.FC<{ y: number; start: number; tex: string; size?: number; o?: number; color?: string }> = ({ y, start, tex, size = 70, o = 1, color }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 70, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 14) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Cut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(BIG);
  const l0 = at(scene, 0, 0.3);
  const l1 = at(scene, 1, 0.1);
  const l2 = at(scene, 2, 0.05);
  const l3 = at(scene, 3, 0.1);
  const tips = ease(f, at(scene, 0, 0.05), 10) * (0.5 + 0.2 * Math.sin(f * 0.3));
  const zoom = 1 + 0.2 * ease(f, l1 - 4, 12) - 0.2 * ease(f, l2 - 4, 12);
  const [zx, zy] = m(6, 0);
  const dO = ease(f, at(scene, 0, 0.55), 10);
  return (
    <>
      {[l0, l1, l2, l3].map((s, i) => <Sfx key={i} at={s} src={SFX.click} volume={0.25} />)}
      <Sfx at={0} src={SFX.whoosh} volume={0.3} />
      <Sfx at={l1 - 4} src={SFX.whoosh} volume={0.22} />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: `${zx}px ${zy}px` }}>
        <Stage>
          <Fig v={BIG} octFill={0.7} fFill={0.2} tFill={0.2}>
            {(mm) => (
              <>
                {[0, 1, 2, 3].map((i) => <polygon key={i} points={pts(mm, tipPoly(i))} fill={C.red} fillOpacity={tips} />)}
                <Brk a={mm(5, -0.6)} b={mm(5 + D, -0.6)} color={BLUE} o={dO} w={7} />
                <Lbl p={mm(6.1, -1.7)} text="d" color={BLUE} o={dO} size={64} />
              </>
            )}
          </Fig>
        </Stage>
      </div>
      <Row y={290} start={l0} tex={`${cl(BLUE, 'd')} = 5\\sqrt{2} - 5`} o={1 - 0.6 * ease(f, l1, 10) - 0.4 * ease(f, l2 - 10, 8)} />
      <Row y={375} start={l1} tex={`\\text{corner} = ${cl(BLUE, 'd')}^2`} o={1 - ease(f, l2 - 10, 8)} />
      <Row y={290} start={l2 + 10} tex={'\\text{4 corners} = 300 - 200\\sqrt{2}'} size={66} color={C.muted} o={1 - ease(f, l3, 8)} />
      <div style={{ position: 'absolute', left: 70, top: 380, background: C.muted, color: '#fff', borderRadius: 999, padding: '4px 34px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, at(scene, 2, 0.6), 10) * (1 - ease(f, l3 - 10, 8)), transform: `rotate(-3deg) scale(${pop(f, at(scene, 2, 0.6))})` }}>
        don't stop!
      </div>
      <Row y={290} start={l3 + 10} tex={'100 - (300 - 200\\sqrt{2})'} size={70} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = at(scene, 0, 0.87);
  const chime = at(scene, 0, 0.97);
  const pill = at(scene, 0, 0.3);
  const aO = ease(f, at(scene, 1, 0.1), 10) * (1 - ease(f, at(scene, 2, 0.0), 10));
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 285, display: 'flex', justifyContent: 'center' }}>
        <div style={{ opacity: ease(f, pill, 8), transform: `scale(${pop(f, pill)})`, background: C.green, color: '#fff', borderRadius: 28, padding: '12px 48px 12px 40px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)', display: 'flex', alignItems: 'center', gap: 28, whiteSpace: 'nowrap' }}>
          <span style={{ background: '#fff', color: C.green, borderRadius: 24, width: 100, height: 100, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, transform: `scale(${pop(f, hit)})`, opacity: ease(f, hit, 4) }}>C</span>
          <Tex tex="200\sqrt{2} - 200" size={86} color="#fff" />
        </div>
      </div>
      <Stage>
        <Fig v={BIG} octFill={0.7} fFill={0.2} tFill={0.2}>
          {(mm) => [0, 1, 2, 3].map((i) => <polygon key={i} points={pts(mm, tipPoly(i))} fill={C.red} fillOpacity={0.5 * aO} />)}
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 455, textAlign: 'center', fontSize: 66, fontWeight: 900, color: C.red, opacity: aO }}>
        A = just the 4 corners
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

const VariantBody: React.FC<{ o?: number }> = ({ o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 50, top: 290, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 36px', fontSize: 52, fontWeight: 800, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 2), opacity: o * ease(f, 2, 14) }}>
        Flat stone: 10 ft on a side. Turned stone: diagonals 12 ft. <b style={{ color: C.violet }}>Area covered by both = ?</b>
      </div>
      <Stage>
        <Fig v={{ k: 40, cx: 540, cy: 900 }} half={6} oct={VOCT} octFill={0.7} fFill={0.2} tFill={0.2}>
          {(m) => (
            <>
              <Seg a={m(-6, 0)} b={m(6, 0)} color={C.primary} w={6} dash="12 9" />
              <Lbl p={m(0, 1.2)} text="12 ft" color={C.primary} size={56} />
              <Lbl p={m(-3.2, 5.9)} text="10 ft" color={VIO} size={56} />
            </>
          )}
        </Fig>
      </Stage>
    </>
  );
};

const YourTurn: SceneComponent = () => (
  <>
    <VariantBody />
    <Sfx at={0} src={SFX.whoosh} volume={0.3} />
  </>
);

const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VariantBody />
      <CtaPill start={at(scene, 0)} y={1160} />
      {void f}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, question: Question, think: Think, cut: Cut, reveal: Reveal, yourturn: YourTurn, end: End };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="SAT-style" captions="words" music={MUSIC} /> : null;

void TipTri;
void VIO;
void fadeTo;
