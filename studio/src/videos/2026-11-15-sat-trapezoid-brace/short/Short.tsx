import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage, XMark, type Pt } from '../../../lib/grid';
import { CommentBubble, CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO } from '../../../lib/fonts';
import { Body, Brace, CHIME, Diags, Dot, G1, GV, GREEN, Lbl, Mid, RED, SLUG, Seg, VIO, cl, mk } from '../Composition';

export { SLUG };

// SAT-style short: hook (trap 9, NOPE), question card, comment bait, the "ratio -> one third down -> 4 + 4" figure, reveal.
// The main figure (trapezoid, diagonals, brace, red midsegment with its 9 chip) is identical in frame 0 and in the last frame.

const CHOICES = ['3', '4', '8', '9'];
const before = () => -100;
const g = G1;
const g1 = G1;

/** Main figure place: same in the hook, the aha scene and the reveal. */
const MAINM = mk(50, 1100, 70);
/** Smaller copy for the question / think scenes. */
const SMALLM = mk(270, 985, 44);

const MidChip: React.FC<{ m: (p: Pt) => Pt; o: number }> = ({ m, o }) => {
  const e = m(g.MR);
  return (
    <g opacity={o}>
      <rect x={e[0] + 40} y={e[1] - 6} width={104} height={80} rx={22} fill={C.card} stroke={RED} strokeWidth={6} />
      <text x={e[0] + 92} y={e[1] + 36} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={60} fill={RED}>9</text>
    </g>
  );
};

/** Hook / reveal figure: body, diagonals, brace, the red midsegment with its 9 chip. */
const MainFigure: React.FC<{ label: string; labelColor?: string; x?: number }> = ({ label, x = 0 }) => {
  const m = MAINM;
  return (
    <Stage>
      <Body m={m} g={g} />
      <Diags m={m} g={g} />
      <Mid m={m} g={g} />
      <Brace m={m} g={g} />
      <Dot p={m(g.O)} r={16} />
      <Lbl p={m([g.O[0] + 2.4, g.O[1] + 0.5])} text={label} color={GREEN} size={70} />
      <MidChip m={m} o={1} />
      <XMark at={[m(g.MR)[0] + 92, m(g.MR)[1] + 34]} size={92} opacity={x} />
    </Stage>
  );
};

const SmallFigure: React.FC<{ g?: typeof G1; top?: string }> = ({ g: gg = g, top = '6' }) => {
  const m = SMALLM;
  const g = gg;
  return (
    <Stage>
      <Body m={m} g={g} sw={6} />
      <Diags m={m} g={g} w={5} />
      <Brace m={m} g={g} w={9} />
      <Dot p={m(g.O)} r={10} />
      <Lbl p={m([g.O[0] + (gg === g1 ? 2.4 : 1.3), g.O[1] + 0.5])} text="?" color={GREEN} size={50} />
      <Lbl p={[m([4.5, 6])[0], m([4.5, 6])[1] - 34]} text={top} size={52} />
      <Lbl p={[m([6, 0])[0], m([6, 0])[1] + 40]} text="12" size={52} />
    </Stage>
  );
};

const Chip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>SAT · Challenge #11</div>
  </div>
);

const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nope = at(scene, 0, 0.8);
  return (
    <>
      <Chip />
      <Text x={540} y={385} w={1000} size={96} weight={900} align="center">
        Think it's <span style={{ color: C.red }}>9</span>?
      </Text>
      <PushIn frames={scene.frames} origin="540px 900px">
        <MainFigure label="?" />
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
      <div style={{ position: 'absolute', left: 50, top: 290, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 36px', fontSize: 50, fontWeight: 800, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        A trapezoid has parallel bases <b style={{ color: C.violet }}>6</b> and <b style={{ color: C.violet }}>12</b>. A brace runs through the point where the <span style={{ color: VIO }}>diagonals</span> cross. <b>How long is the brace?</b>
      </div>
      <SmallFigure />
      <div style={{ position: 'absolute', left: 40, top: 1085, width: 1000, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 22 }}>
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
    <div style={{ position: 'absolute', left: 70, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const Cross: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = MAINM;
  const [A, B, C2, D, O, P, Q] = [m(g.A), m(g.B), m(g.C), m(g.D), m(g.O), m(g.P), m(g.Q)];
  const topO = ease(f, at(scene, 0, 0.3), 12);
  const botO = ease(f, at(scene, 0, 0.55), 12);
  const lab = ease(f, at(scene, 0, 0.78), 10);
  const mark = ease(f, at(scene, 1, 0.45), 12);
  const small = ease(f, at(scene, 2, 0.2), 12);
  const l4 = ease(f, at(scene, 3, 0.1), 10);
  const r4 = ease(f, at(scene, 3, 0.55), 10);
  const braceR = ease(f, at(scene, 3, 0.5), 14);
  const zoom = 1;
  const ax = m([12.2, 0])[0];
  const tri = (pts: Pt[], color: string, fill: string, o: number) =>
    o <= 0 ? null : (
      <g opacity={o}>
        <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={fill} />
        <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill="none" stroke={color} strokeWidth={7} strokeLinejoin="round" />
      </g>
    );
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} volume={0.3} />
      <Sfx at={at(scene, 0, 0.3)} src={SFX.click} volume={0.25} />
      <Sfx at={at(scene, 0, 0.78)} src={SFX.click} volume={0.25} />
      <Sfx at={at(scene, 1, 0.45)} src={SFX.click} volume={0.25} />
      <Sfx at={at(scene, 2, 0.05)} src={SFX.whoosh} volume={0.25} />
      <Sfx at={at(scene, 2, 0.2)} src={SFX.click} volume={0.25} />
      <Sfx at={at(scene, 3, 0.1)} src={SFX.click} volume={0.25} />
      <Sfx at={at(scene, 3, 0.55)} src={SFX.click} volume={0.25} />
      <Row y={300} start={at(scene, 0, 0.3)} tex={`6 : 12 = ${cl(C.amber, '1 : 2')}`} />
      <Row y={400} start={at(scene, 1, 0.3)} tex={`\\text{crossing: } ${cl(C.amber, '\\tfrac{1}{3}')} \\text{ down}`} size={66} />
      <Row y={510} start={at(scene, 2, 0.35)} tex={f >= at(scene, 3, 0.1) ? `\\tfrac{1}{3} \\times 12 = ${cl(GREEN, '4')}` : '\\tfrac{1}{3} \\times 12'} size={70} />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: `${O[0]}px ${O[1]}px` }}>
        <Stage>
          <Body m={m} g={g} />
          {tri([A, B, O], GREEN, 'rgba(12,194,129,0.24)', topO)}
          {tri([D, C2, O], VIO, 'rgba(123,97,255,0.16)', botO)}
          {tri([A, P, O], GREEN, 'rgba(12,194,129,0.34)', small)}
          <Diags m={m} g={g} />
          <Lbl p={[m([4.5, 6])[0], m([4.5, 6])[1] - 38]} text="6" size={58} />
          <Lbl p={[m([6, 0])[0], m([6, 0])[1] + 44]} text="12" size={58} />
          <Lbl p={[(A[0] + O[0]) / 2 - 22, (A[1] + O[1]) / 2 + 32]} text="1" color={C.amber} size={60} o={lab} />
          <Lbl p={[(O[0] + C2[0]) / 2 - 22, (O[1] + C2[1]) / 2 + 32]} text="2" color={C.amber} size={60} o={lab} />
          <Seg a={P} b={O} color={GREEN} w={14} p={small} />
          <Seg a={O} b={Q} color={GREEN} w={14} p={braceR} />
          <Dot p={O} r={14} />
          {/* 1/3 down marker */}
          <g opacity={mark}>
            <line x1={ax} y1={m([0, 0])[1]} x2={ax} y2={m([0, 6])[1]} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
            <line x1={ax - 22} y1={O[1]} x2={ax + 22} y2={O[1]} stroke={C.amber} strokeWidth={10} strokeLinecap="round" />
          </g>
          <Lbl p={[P[0] + (O[0] - P[0]) / 2, P[1] + 44]} text="4" color={GREEN} size={64} o={l4} />
          <Lbl p={[O[0] + (Q[0] - O[0]) / 2, Q[1] + 44]} text="4" color={GREEN} size={64} o={r4} />
        </Stage>
      </div>
      <div style={{ position: 'absolute', left: ax + 22, top: O[1] - 46, ...fadeUp(f, at(scene, 1, 0.45)) }}><Tex tex="\tfrac{1}{3}" size={64} color={C.amber} /></div>
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = at(scene, 0, 0.88);
  const chime = at(scene, 0, 0.98);
  const xO = ease(f, at(scene, 1, 0.3), 8);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 290, display: 'flex', justifyContent: 'center' }}>
        <div style={{ transform: `scale(${pop(f, hit)})`, background: C.green, color: '#fff', borderRadius: 28, padding: '14px 56px', fontSize: 130, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          8 meters
        </div>
      </div>
      <MainFigure label={f >= hit ? '8' : '?'} x={xO} />
      <Sfx at={0} src={SFX.whoosh} volume={0.3} />
      <Sfx at={hit - 31} src={SFX.riser} volume={0.3} />
      <Sfx at={at(scene, 1, 0.3)} src={SFX.buzz} volume={0.2} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={540} y={400} start={chime} seed={9} />
    </>
  );
};

const VariantBody: React.FC<{ pulse?: number }> = ({ pulse = 1 }) => (
  <>
    <div style={{ position: 'absolute', left: 50, top: 290, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 36px', fontSize: 50, fontWeight: 800, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', scale: String(pulse) }}>
      A trapezoid has parallel bases <b style={{ color: C.violet }}>4</b> and <b style={{ color: C.violet }}>12</b>. A brace runs through the point where the <span style={{ color: VIO }}>diagonals</span> cross. <b>How long is the brace?</b>
    </div>
    <SmallFigure g={GV} top="4" />
  </>
);

const YourTurn: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} volume={0.3} />
      <VariantBody />
      <Sfx at={at(scene, 0, 0.5)} src={SFX.click} volume={0.25} />
    </>
  );
};

const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} volume={0.3} />
      <VariantBody pulse={choicePulse(f, 0)} />
      <CtaPill start={at(scene, 0)} y={1150} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, question: Question, think: Think, cross: Cross, reveal: Reveal, yourturn: YourTurn, end: End };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="SAT-style" captions="words" music={MUSIC} /> : null;

void fadeTo;
