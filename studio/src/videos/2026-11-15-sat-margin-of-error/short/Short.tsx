import { Audio, Sequence, interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CommentBubble, CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { Confetti } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { CHIME, FALL, GOLD, GREEN, NumLine, ResultCard, SLUG, SPRING, VIO, rng, type Bar } from '../Composition';

export { SLUG };

// SAT-style short: hook (trap: "fell 6 points"), question, comment bait, the two ranges on a number line, reveal.
// Frame 0 and the last frame show the same figure (the two result cards, stacked), no bars.

const NAMES = ['Exactly 6', '1 to 11', "Can't be sure", 'Every town'];
const before = () => -100;

const CW = 800;
const CX = 140;
const SPR_Y = 540;
const FAL_Y = 940;

/** Main figure: spring card, arrow, fall card. Same place in the hook and the reveal. */
const Cards: React.FC<{ s1?: number }> = ({ s1 = -30 }) => (
  <>
    <ResultCard x={CX} y={SPR_Y} w={CW} h={320} name="Spring" pct={SPRING.c} mar={SPRING.m} color={GREEN} start={s1} />
    <div style={{ position: 'absolute', left: CX, width: CW, top: 860, height: 80, textAlign: 'center', fontSize: 80, fontWeight: 900, color: C.muted, lineHeight: '80px' }}>↓</div>
    <ResultCard x={CX} y={FAL_Y} w={CW} h={320} name="Fall" pct={FALL.c} mar={FALL.m} color={VIO} start={s1} />
  </>
);

const Chip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>SAT · Challenge #7</div>
  </div>
);

const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nope = at(scene, 0, 0.8);
  return (
    <>
      <Chip />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, textAlign: 'center', fontSize: 96, fontWeight: 900 }}>
        Fell <span style={{ color: C.red }}>6</span> points?
      </div>
      <PushIn frames={scene.frames} origin="540px 860px">
        <Cards />
      </PushIn>
      <Sfx at={nope} src={SFX.buzz} volume={0.35} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 800, display: 'flex', justifyContent: 'center', opacity: ease(f, nope, 4) }}>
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
      <ResultCard x={50} y={290} w={480} h={250} name="Spring" pct={SPRING.c} mar={SPRING.m} color={GREEN} start={-30} />
      <ResultCard x={550} y={290} w={480} h={250} name="Fall" pct={FALL.c} mar={FALL.m} color={VIO} start={-30} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 575, textAlign: 'center', fontSize: 64, fontWeight: 900 }}>What's best supported?</div>
      <div style={{ position: 'absolute', left: 60, top: 700, width: 860, display: 'flex', flexWrap: 'wrap', gap: 22 }}>
        {NAMES.map((n, i) => (
          <div key={n} style={{ ...fadeUp(f, start(i), 8), width: 419, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '18px 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 16, fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', scale: String(pulse(i)) }}>
            <span style={{ width: 66, height: 66, borderRadius: '50%', background: C.violetSoft, color: VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, flex: 'none' }}>{'ABCD'[i]}</span>
            {n}
          </div>
        ))}
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QuestionBody start={(i) => at(scene, 1, 0.1 + i * 0.2)} />
    <Sfx at={0} src={SFX.whoosh} volume={0.3} />
  </>
);

const Think: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <QuestionBody start={before} pulse={(i) => choicePulse(f, i)} />
      <CommentBubble y={1030} choices={4} />
    </>
  );
};

// number line: window 44..67 across x 40..1040
const LINE = { x0: 80, x1: 1000, ay: 1100, th: 96, labSize: 64, tickSize: 40, pad: 10, d0: 44, d1: 67 };
const SY = 725;
const FY = 910;

const Ranges: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sp = rng(SPRING);
  const fa = rng(FALL);
  const g1 = ease(f, at(scene, 0, 0.55), at(scene, 0, 0.95) - at(scene, 0, 0.55));
  const g2 = ease(f, at(scene, 1, 0.15), at(scene, 1, 0.9) - at(scene, 1, 0.15));
  const bars: Bar[] = [
    { ...sp, color: GREEN, y: SY, grow: g1, labO: ease(f, at(scene, 0, 0.9), 10) },
    { ...fa, color: VIO, y: FY, grow: g2, labO: ease(f, at(scene, 1, 0.85), 10), below: true },
  ];
  const band = ease(f, at(scene, 2, 0.25), 12);
  const drop = interpolate(f, [at(scene, 3, 0.1), at(scene, 3, 0.7)], [SY - 120, FY + 60], clamp);
  const zoom = 1 + 0.12 * ease(f, at(scene, 2, 0.2), 14) - 0.12 * ease(f, at(scene, 3, 0.9), 12);
  const X = (v: number) => LINE.x0 + ((v - 44) * (LINE.x1 - LINE.x0)) / 23;
  const rowAt = [at(scene, 0, 0.3), at(scene, 1, 0.05), at(scene, 2, 0.0), at(scene, 3, 0.1)];
  return (
    <>
      {rowAt.slice(0, 3).map((s, i) => <Sfx key={i} at={s} src={SFX.click} volume={0.25} />)}
      <Sfx at={at(scene, 2, 0.2)} src={SFX.whoosh} volume={0.25} />
      <Sfx at={at(scene, 3, 0.9)} src={SFX.whoosh} volume={0.22} />
      <div style={{ position: 'absolute', left: 50, top: 350, whiteSpace: 'nowrap', ...fadeUp(f, rowAt[0]), color: GREEN }}><Tex tex={'58 \\pm 5 \\;\\to\\; 53 \\text{ to } 63'} size={68} /></div>
      <div style={{ position: 'absolute', left: 50, top: 450, whiteSpace: 'nowrap', ...fadeUp(f, rowAt[1]), color: VIO }}><Tex tex={'52 \\pm 5 \\;\\to\\; 47 \\text{ to } 57'} size={68} /></div>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: `${X(55)}px 900px` }}>
        <Stage>
          <NumLine {...LINE} bars={bars}>
            {() => (
              <>
                {band > 0 && <rect x={X(53)} y={SY - 70} width={X(57) - X(53)} height={FY - SY + 140} rx={18} fill={GOLD} opacity={0.3 * band} />}
                {f >= at(scene, 3, 0.1) && (
                  <>
                    <line x1={X(55)} y1={SY - 120} x2={X(55)} y2={drop} stroke={GOLD} strokeWidth={10} strokeLinecap="round" strokeDasharray="2 18" />
                    <circle cx={X(55)} cy={drop} r={24} fill={GOLD} stroke="#fff" strokeWidth={5} />
                    {[[SY, 0.35], [FY, 0.65]].map(([y, t], i) => {
                      const s = pop(f, at(scene, 3, t), 30);
                      return s > 0 ? (
                        <g key={i} transform={`translate(${X(55)} ${y}) scale(${s})`}>
                          <circle r={34} fill={C.green} stroke="#fff" strokeWidth={6} />
                          <path d="M-16 1 L-5 13 L17 -12" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                        </g>
                      ) : null;
                    })}
                  </>
                )}
              </>
            )}
          </NumLine>
        </Stage>
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 1230, textAlign: 'center', fontSize: 66, fontWeight: 900, color: '#b57600', opacity: ease(f, at(scene, 2, 0.45), 10) * fadeTo(f, at(scene, 3, 0.05), 0, 8) }}>
        overlap: 53 to 57
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 1230, textAlign: 'center', fontSize: 66, fontWeight: 900, opacity: ease(f, at(scene, 3, 0.45), 10) }}>
        55% both times: <span style={{ color: C.green }}>no change</span>
      </div>
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = at(scene, 0, 0.2);
  const chime = at(scene, 0, 0.95);
  const gapO = ease(f, at(scene, 1, 0.1), 10) * fadeTo(f, at(scene, 1, 0.92), 0, 8);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 300, display: 'flex', justifyContent: 'center' }}>
        <div style={{ transform: `scale(${pop(f, hit)})`, background: C.green, color: '#fff', borderRadius: 28, padding: '14px 50px', fontSize: 100, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
          C · Can't be sure
        </div>
      </div>
      <Cards />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 852, display: 'flex', justifyContent: 'center', opacity: gapO }}>
        <div style={{ background: C.card, border: `6px solid ${C.red}`, color: C.red, borderRadius: 999, padding: '0 30px', fontSize: 46, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 8px 30px rgba(239,67,67,0.2)' }}>6 = just the gap</div>
      </div>
      <Sfx at={0} src={SFX.whoosh} volume={0.3} />
      <Sfx at={hit - 31} src={SFX.riser} volume={0.3} />
      <Sfx at={at(scene, 1)} src={SFX.buzz} volume={0.2} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={540} y={380} start={chime} seed={5} />
    </>
  );
};

const VSP = { c: 61, m: 3 };
const VFA = { c: 52, m: 3 };
const VariantBody: React.FC<{ pulse?: number }> = ({ pulse = 1 }) => (
  <>
    <ResultCard x={50} y={390} w={480} h={250} name="Spring" pct={VSP.c} mar={VSP.m} color={GREEN} start={-30} />
    <ResultCard x={550} y={390} w={480} h={250} name="Fall" pct={VFA.c} mar={VFA.m} color={VIO} start={-30} />
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 700, textAlign: 'center', fontSize: 84, fontWeight: 900, transform: `scale(${pulse})` }}>
      Sure <span style={{ color: VIO }}>fall</span>?
    </div>
  </>
);

const YourTurn: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 270, display: 'flex', justifyContent: 'center', ...fadeUp(f, 0) }}>
        <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 56, fontWeight: 900 }}>Your turn!</div>
      </div>
      <VariantBody />
      <Sfx at={0} src={SFX.whoosh} volume={0.3} />
    </>
  );
};

const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 270, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 56, fontWeight: 900 }}>Your turn!</div>
      </div>
      <VariantBody pulse={1 + 0.06 * Math.sin((f / 30) * Math.PI * 2)} />
      <CommentBubble y={900} choices={0} text="Comment your answer!" />
      <CtaPill start={at(scene, 0)} y={1130} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, question: Question, think: Think, ranges: Ranges, reveal: Reveal, yourturn: YourTurn, end: End };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="SAT-style" captions="words" music={MUSIC} /> : null;
