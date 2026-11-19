import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CommentBubble, CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { AGE, Box, CHIME, CrowdFig, GREEN, Label, SLUG, VIO, buildCrowd, scatter, type R } from '../Composition';

export { SLUG };

// SAT-style short: hook (trap A, NOPE), question card, comment bait, "two questions" on the crowd, reveal.
// The hook figure (two coloured groups and a "?") is identical in frame 0 and in the last frame.

const CHOICES = [
  { l: 'A', t: 'This camp, likely cause' },
  { l: 'B', t: 'All 1,500 campers' },
  { l: 'C', t: 'Every age, whole country' },
  { l: 'D', t: 'Not just luck' },
];
const before = () => -100;

const FL: R = { x: 60, y: 650, w: 380, h: 250 };
const FR: R = { x: 540, y: 650, w: 380, h: 250 };
const inset = (r: R): R => ({ x: r.x + 14, y: r.y + 14, w: r.w - 28, h: r.h - 28 });
const DOTS_L = scatter(30, inset(FL), 3);
const DOTS_R = scatter(30, inset(FR), 5);

/** The hook / reveal figure: same place in both. */
const Figure: React.FC = () => (
  <Stage>
    <Box rc={FL} stroke={GREEN} w={9} />
    <Box rc={FR} stroke={VIO} w={9} />
    <Label x={FL.x} y={FL.y - 16} text={'Stretching\n100'} size={44} color={GREEN} />
    <Label x={FR.x} y={FR.y - 16} text={'Usual warm-up\n100'} size={44} color={VIO} />
    {DOTS_L.map((p, k) => <circle key={`a${k}`} cx={p[0]} cy={p[1]} r={12} fill={AGE[k % 4]} />)}
    {DOTS_R.map((p, k) => <circle key={`b${k}`} cx={p[0]} cy={p[1]} r={12} fill={AGE[(k + 1) % 4]} />)}
    <text x={490} y={822} fill={C.amber} fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={150} textAnchor="middle">?</text>
  </Stage>
);

const Chip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>SAT · Challenge #8</div>
  </div>
);

const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nope = at(scene, 0, 0.8);
  return (
    <>
      <Chip />
      <Text x={540} y={385} w={1000} size={96} weight={900} align="center">
        Think it's <span style={{ color: C.red }}>A</span>?
      </Text>
      <PushIn frames={scene.frames} origin="540px 860px">
        <Figure />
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
  const gl: R = { x: 60, y: 810, w: 440, h: 110 };
  const gr: R = { x: 580, y: 810, w: 440, h: 110 };
  return (
    <>
      <div style={{ position: 'absolute', left: 50, top: 270, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 36px', fontSize: 46, fontWeight: 800, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        A camp picked 200 of its 1,500 campers at random, then split them at random: stretching or the usual warm-up. The stretching group had far fewer injuries. Which claim <b style={{ color: C.violet }}>can NOT</b> be supported?
      </div>
      <Stage>
        <Box rc={gl} stroke={GREEN} w={7} />
        <Box rc={gr} stroke={VIO} w={7} />
        <Label x={gl.x} y={gl.y - 12} text="Stretching" size={40} color={GREEN} />
        <Label x={gr.x} y={gr.y - 12} text="Usual warm-up" size={40} color={VIO} />
        {scatter(18, { x: gl.x + 12, y: gl.y + 12, w: gl.w - 24, h: gl.h - 24 }, 3).map((p, k) => <circle key={`a${k}`} cx={p[0]} cy={p[1]} r={9} fill={AGE[k % 4]} />)}
        {scatter(18, { x: gr.x + 12, y: gr.y + 12, w: gr.w - 24, h: gr.h - 24 }, 5).map((p, k) => <circle key={`b${k}`} cx={p[0]} cy={p[1]} r={9} fill={AGE[(k + 1) % 4]} />)}
      </Stage>
      <div style={{ position: 'absolute', left: 60, top: 990, width: 860, display: 'flex', flexWrap: 'wrap', gap: 16 }}>
        {CHOICES.map((c, i) => (
          <div key={c.l} style={{ ...fadeUp(f, start(i), 8), width: 422, height: 128, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '12px 18px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, scale: String(pulse(i)) }}>
            <span style={{ flex: 'none', width: 56, height: 56, borderRadius: 28, background: C.violetSoft, color: C.violet, fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{c.l}</span>
            <span style={{ fontSize: 40, fontWeight: 900, lineHeight: 1.1 }}>{c.t}</span>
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
      <CommentBubble y={715} choices={4} />
    </>
  );
};

const CAMP: R = { x: 60, y: 440, w: 960, h: 220 };
const STUDY: R = { x: 60, y: 810, w: 960, h: 110 };
const CROWD = buildCrowd(CAMP, STUDY, 300, 40, 20, 11, false);

const Two: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hi = ease(f, at(scene, 0, 0.1), 10);
  const lift = ease(f, at(scene, 0, 0.3), 40);
  const bound = ease(f, at(scene, 0, 0.68), 14);
  const split = ease(f, at(scene, 1, 0.5), 45);
  const alike = ease(f, at(scene, 1, 0.75), 12);
  const q2 = f >= at(scene, 1, 0);
  const backed = [0.38, 0.55, 0.8].map((t) => at(scene, 2, t));
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} volume={0.3} />
      <Sfx at={at(scene, 0, 0.3)} src={SFX.whoosh} volume={0.22} />
      <Sfx at={at(scene, 1, 0.5)} src={SFX.whoosh} volume={0.22} />
      {backed.map((b, k) => <Sfx key={k} at={b} src={SFX.click} volume={0.25} />)}
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
        <div key={q2 ? 'b' : 'a'} style={{ ...fadeUp(f, q2 ? at(scene, 1, 0) : 2, 8), background: q2 ? GREEN : C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 58, fontWeight: 900, whiteSpace: 'nowrap' }}>
          {q2 ? 'Who got the stretching?' : 'How were they picked?'}
        </div>
      </div>
      <Stage>
        <rect x={38} y={372} width={1004} height={310} rx={30} fill="none" stroke={C.amber} strokeWidth={8} strokeDasharray="24 14" opacity={bound} />
        <CrowdFig m={CROWD} camp={CAMP} lift={lift} split={split} hi={hi} r={6} rs={10} ls={42}
          campLabel="CAMP · 1,500 campers" studyLabel="Study · 200" groupLabels={['Stretching · 100', 'Usual warm-up · 100']} groupColors={[GREEN, VIO]} />
      </Stage>
      <div style={{ position: 'absolute', left: 60, top: 690, whiteSpace: 'nowrap', fontSize: 46, fontWeight: 900, color: C.amber, opacity: bound * (1 - split) }}>result reaches: this camp</div>
      <div style={{ position: 'absolute', left: 60, top: 940, whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900, color: GREEN, opacity: alike, transform: `translateY(${(1 - alike) * 16}px)` }}>groups start alike → cause likely</div>
      <div style={{ position: 'absolute', left: 60, top: 1030, display: 'flex', gap: 28 }}>
        {['A', 'B', 'D'].map((l, k) => {
          const p = ease(f, backed[k], 8);
          return (
            <div key={l} style={{ opacity: p, transform: `scale(${0.8 + 0.2 * pop(f, backed[k])})`, width: 260, boxSizing: 'border-box', background: C.card, border: `7px solid ${C.green}`, borderRadius: 28, padding: '10px 0', textAlign: 'center', fontSize: 84, fontWeight: 900, color: C.ink }}>
              {l} <span style={{ color: C.green }}>✓</span>
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', left: 60, top: 1190, fontSize: 52, fontWeight: 900, color: C.green, opacity: ease(f, backed[2], 10) }}>backed by the study</div>
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = at(scene, 0, 0.14);
  const chime = at(scene, 0, 0.14);
  const sub = ease(f, at(scene, 0, 0.5), 10) * (1 - ease(f, at(scene, 1, 0.08), 8));
  const trap = ease(f, at(scene, 1, 0.12), 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 270, display: 'flex', justifyContent: 'center' }}>
        <div style={{ transform: `scale(${pop(f, hit)})`, background: C.green, color: '#fff', borderRadius: 28, padding: '0 90px', fontSize: 150, fontWeight: 900, lineHeight: 1.15, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>C</div>
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 462, textAlign: 'center', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', color: C.red, opacity: sub }}>every age, whole country</div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 462, textAlign: 'center', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', opacity: trap }}>
        <span style={{ color: C.red }}>A</span> is backed <span style={{ color: C.green }}>✓</span> · not the answer
      </div>
      <Figure />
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

const VCH = ['Club causes more reading', 'All 3,000 members: club members likely read more', 'Every library in the country', 'Gap not likely due to who chose'];
const VariantBody: React.FC<{ pulse?: (i: number) => number }> = ({ pulse = () => 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 50, top: 270, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 36px', fontSize: 46, fontWeight: 800, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        A library picked 120 of its 3,000 members at random. Each chose whether to join a reading club. Club members read more. Which claim <b style={{ color: C.green }}>CAN</b> be supported?
      </div>
      <div style={{ position: 'absolute', left: 60, top: 800, width: 860, display: 'flex', flexWrap: 'wrap', gap: 16 }}>
        {VCH.map((t, i) => (
          <div key={t} style={{ ...fadeUp(f, 10 + i * 4, 8), width: 422, height: 190, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '12px 18px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, scale: String(pulse(i)) }}>
            <span style={{ flex: 'none', width: 56, height: 56, borderRadius: 28, background: C.violetSoft, color: C.violet, fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{'ABCD'[i]}</span>
            <span style={{ fontSize: 38, fontWeight: 900, lineHeight: 1.1 }}>{t}</span>
          </div>
        ))}
      </div>
    </>
  );
};
const YourTurn: SceneComponent = () => (
  <>
    <Sfx at={0} src={SFX.whoosh} volume={0.3} />
    <VariantBody />
  </>
);
const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VariantBody pulse={(i) => choicePulse(f, i)} />
      <CtaPill start={at(scene, 0)} y={1160} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, question: Question, think: Think, two: Two, reveal: Reveal, yourturn: YourTurn, end: End };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="SAT-style" captions="words" music={MUSIC} /> : null;
