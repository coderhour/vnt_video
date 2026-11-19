import { Audio, Sequence, interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CommentBubble, CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { CHIME, Dot, GOLD, GREEN, Lbl, Piece, Plot, SLUG, TexLbl, VIO, fixed, kline, meetX } from '../Composition';

export { SLUG };

// SAT-style short: hook (trap -1, NOPE), question card, comment bait, the spinning line + the bottom-right piece, reveal.
// The main figure (y = 2x - 5, the k = -1 line, the meeting dot just above the axis, quadrant IV shaded) is identical in
// frame 0 and in the last frame. No slope -2 line, no (2, -1) and no -2 readout before the reveal line; the spin stays
// within k in [-1, 1/2] and the fan uses k = -3, -5, -10 (never -2).

const CHOICES = ['-2', '-1', '1', '3'];
const before = () => -100;

/** Main figure, big: same place in the hook and the reveal. Window x in [-2, 6], y in [-7, 6]. */
const MAINF = { ox: 342, oy: 892, kx: 96, ky: 62, xr: [-2, 6] as [number, number], yr: [-7, 6] as [number, number] };
/** Smaller copy for the question / think scenes. */
const SMALLF = { ox: 330, oy: 810, kx: 48, ky: 30, xr: [-2, 6] as [number, number], yr: [-7, 6] as [number, number] };

const Figure: React.FC<{ geo: typeof MAINF; id: string; k?: number; w?: number; size?: number; pulse?: number }> = ({ geo, id, k = -1, w = 10, size = 44, pulse = 1 }) => (
  <Stage>
    <Plot {...geo} id={id} size={size} quad={1} curves={[{ fn: fixed, color: VIO, w }, { fn: kline(k), color: GREEN, w }]}>
      {(m) => (
        <>
          <Dot p={m(8 / 3, 1 / 3)} r={(geo.kx > 80 ? 17 : 10) * pulse} />
        </>
      )}
    </Plot>
  </Stage>
);

const Chip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>SAT · Challenge #6</div>
  </div>
);

const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nope = at(scene, 0, 0.8);
  return (
    <>
      <Chip />
      <Text x={540} y={385} w={1000} size={96} weight={900} align="center">
        Think it's <span style={{ color: C.red }}>−1</span>?
      </Text>
      <PushIn frames={scene.frames} origin="540px 1000px">
        <Figure geo={MAINF} id="s-hook" />
      </PushIn>
      <Sfx at={nope} src={SFX.buzz} volume={0.35} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 760, display: 'flex', justifyContent: 'center', opacity: ease(f, nope, 4) }}>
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
      <div style={{ position: 'absolute', left: 50, top: 250, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 36px', fontSize: 54, fontWeight: 800, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        <span style={{ color: GREEN, whiteSpace: 'nowrap' }}><Tex tex="y = kx + 3" size={58} /></span> and <span style={{ color: VIO, whiteSpace: 'nowrap' }}><Tex tex="y = 2x - 5" size={58} /></span>{' '}
        meet where <b style={{ color: C.violet }}><Tex tex="x" size={58} /> is positive</b> and <b style={{ color: C.violet }}><Tex tex="y" size={58} /> is negative</b>. Which value of <Tex tex="k" size={58} />?
      </div>
      <Figure geo={SMALLF} id="s-q" w={7} size={30} />
      <div style={{ position: 'absolute', left: 40, top: 1060, width: 1000, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 22 }}>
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
      <CommentBubble y={690} choices={4} />
    </>
  );
};

const Spin: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  // L0: the line spins over k in [-1, 1/2] only, ending back at -1
  const t0 = interpolate(f, [L(0, 0.3), L(0, 0.97)], [0, 1], clamp);
  const kSpin = -0.25 - 0.75 * Math.cos(2 * Math.PI * t0);
  // L2: aim at (5/2, 0): k goes -1 -> -6/5
  const aim = ease(f, L(2, 0.08), 30);
  let k = kSpin;
  if (f >= L(2, 0)) k = -1 + (-6 / 5 + 1) * aim;
  const fan = f >= L(3, 0);
  const fanKs = [-3, -5, -10];
  const missKs = [-1, -0.5];
  const fanO = (i: number) => ease(f, L(3, 0.0 + i * 0.1), 10);
  const missO = (i: number) => ease(f, L(3, 0.3 + i * 0.1), 10);
  const fade = fadeTo(f, L(3, 0.7), 0, 10); // tags + lines dim before the conclusion
  const dotAt = (kv: number): [number, number] => { const xx = meetX(kv); return [xx, fixed(xx)]; };
  const concl = ease(f, L(3, 0.62), 12);
  const geo = MAINF;
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} volume={0.3} />
      <Sfx at={L(1, 0.1)} src={SFX.click} volume={0.25} />
      <Sfx at={L(2, 0.5)} src={SFX.click} volume={0.25} />
      <Sfx at={L(3, 0)} src={SFX.whoosh} volume={0.25} />
      <Sfx at={L(3, 0.3)} src={SFX.click} volume={0.22} />
      <Stage>
        <Plot {...geo} id="s-spin" quad={1} curves={[
          { fn: fixed, color: VIO, w: 10 },
          ...(!fan ? [{ fn: kline(k), color: GREEN, w: 10 }] : []),
          ...fanKs.map((kv, i) => ({ fn: kline(kv), color: C.green, w: 8, o: fan ? fanO(i) * (1 - 0.65 * concl) : 0 })),
          ...missKs.map((kv, i) => ({ fn: kline(kv), color: C.red, w: 8, o: fan ? missO(i) * (1 - 0.7 * concl) : 0 })),
        ]}>
          {(m) => (
            <>
              <Piece m={m} p={ease(f, L(1, 0.1), 20)} glow={ease(f, L(1, 0.4), 10) * (1 - ease(f, L(2, 0.0), 10))} ends={ease(f, L(1, 0.6), 10)} w={20} />
              <Dot p={m(0, 3)} color={GREEN} r={16} />
              <Lbl p={m(-0.18, 2.3)} text="(0, 3)" size={52} anchor="end" o={ease(f, L(0, 0.1), 10)} />
              {f >= L(2, 0.4) && f < L(3, 0) && (
                <>
                  <line x1={m(0, 3)[0]} y1={m(0, 3)[1]} x2={m(0, 0)[0]} y2={m(0, 0)[1]} stroke={GOLD} strokeWidth={10} opacity={ease(f, L(2, 0.4), 8)} />
                  <line x1={m(0, 0)[0]} y1={m(0, 0)[1]} x2={m(2.5, 0)[0]} y2={m(2.5, 0)[1]} stroke={GOLD} strokeWidth={10} opacity={ease(f, L(2, 0.5), 8)} />
                </>
              )}
              {fan && fanKs.map((kv, i) => <Dot key={kv} p={m(...dotAt(kv))} color={C.green} r={19} o={fanO(i) * (1 - 0.65 * concl)} />)}
              {fan && missKs.map((kv, i) => <Dot key={kv} p={m(...dotAt(kv))} color={C.red} r={17} o={missO(i) * (1 - 0.7 * concl)} />)}
            </>
          )}
        </Plot>
      </Stage>
      <TexLbl p={[MAINF.ox - 100, MAINF.oy - 1.5 * MAINF.ky]} tex={'\\text{down } 3'} size={50} color={GOLD} o={ease(f, L(2, 0.4), 8) * (f < L(3, 0) ? 1 : 0)} />
      <TexLbl p={[MAINF.ox + 1.25 * MAINF.kx, MAINF.oy + 62]} tex={'\\text{run } \\dfrac{5}{2}'} size={50} color={GOLD} o={ease(f, L(2, 0.5), 8) * (f < L(3, 0) ? 1 : 0)} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 285, display: 'flex', justifyContent: 'center', opacity: ease(f, L(2, 0.55), 12) * fadeTo(f, L(3, 0), 0, 8) }}>
        <Tex tex={'-3 \\div \\dfrac{5}{2} = -\\dfrac{6}{5}'} size={80} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 250, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, opacity: ease(f, L(3, 0.0), 10) * fade }}>
        <div style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 64, fontWeight: 900 }}>steeper: hits ✓</div>
        <div style={{ background: C.red, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 64, fontWeight: 900, opacity: ease(f, L(3, 0.3), 10) }}>flatter: misses ✗</div>
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 270, display: 'flex', justifyContent: 'center', opacity: concl, transform: `scale(${0.9 + 0.1 * concl})` }}>
        <Tex tex={'k < -\\dfrac{6}{5}'} size={110} color={C.green} />
      </div>
    </>
  );
};

const VCH2 = ['-2', '-1', '1', '3'];
const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = at(scene, 0, 0.62);
  const chime = at(scene, 0, 0.95);
  const m2 = ease(f, hit, 18); // k: -1 -> -2 at the spoken answer
  const back = ease(f, at(scene, 1, 0.05), 16); // and back to the trap line
  const k = -1 - m2 * (1 - back);
  const o2 = ease(f, hit + 8, 10) * (1 - back);
  const pre = 1 - ease(f, hit, 12); // the spin's fan stays (dimmed) until the answer line lands
  const litA = ease(f, at(scene, 0, 0.15), 10);
  const ringO = ease(f, at(scene, 1, 0.3), 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 262, display: 'flex', justifyContent: 'center', gap: 18 }}>
        {VCH2.map((c, i) => (
          <div key={c} style={{ background: i === 0 && litA > 0.5 ? C.green : C.card, borderRadius: 18, padding: '6px 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 10, opacity: i === 0 ? 1 : 1 - 0.55 * litA }}>
            <span style={{ color: i === 0 && litA > 0.5 ? '#fff' : C.muted, fontSize: 36, fontWeight: 900 }}>{'ABCD'[i]}</span>
            <Tex tex={c} size={52} color={i === 0 && litA > 0.5 ? '#fff' : undefined} />
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 350, display: 'flex', justifyContent: 'center', opacity: 1 - back }}>
        <div style={{ transform: `scale(${pop(f, hit)})`, opacity: f >= hit ? 1 : 0, background: C.green, color: '#fff', borderRadius: 28, padding: '14px 56px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex="k = -2" size={84} color="#fff" />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 370, display: 'flex', justifyContent: 'center', opacity: back * 1 }}>
        <div style={{ background: C.red, color: '#fff', borderRadius: 999, padding: '10px 50px', fontSize: 80, fontWeight: 900 }}>−1: the trap</div>
      </div>
      <Stage>
        <Plot {...MAINF} id="s-rev" quad={1} curves={[{ fn: fixed, color: VIO, w: 10 }, { fn: kline(k), color: GREEN, w: 10 },
          ...[-3, -5, -10].map((kv) => ({ fn: kline(kv), color: C.green, w: 8, o: 0.3 * pre })),
          ...[-0.5].map((kv) => ({ fn: kline(kv), color: C.red, w: 8, o: 0.3 * pre }))]}>
          {(m) => (
            <>
              <Dot p={m(8 / 3, 1 / 3)} r={17} o={1 - m2 * (1 - back)} />
              <circle cx={m(8 / 3, 1 / 3)[0]} cy={m(8 / 3, 1 / 3)[1]} r={34} fill="none" stroke={C.red} strokeWidth={8} opacity={ringO} />
              <circle cx={m(2, -1)[0]} cy={m(2, -1)[1]} r={32} fill="none" stroke={C.green} strokeWidth={8} opacity={o2} />
              <Dot p={m(2, -1)} r={17} o={o2} />
            </>
          )}
        </Plot>
      </Stage>
      <TexLbl p={[MAINF.ox + 2 * MAINF.kx + 50, MAINF.oy + MAINF.ky + 6]} tex={'(2,\\, -1)'} size={60} anchor="left" o={o2} />
      <Sfx at={0} src={SFX.whoosh} volume={0.3} />
      <Sfx at={hit - 31} src={SFX.riser} volume={0.3} />
      <Sfx at={at(scene, 1)} src={SFX.buzz} volume={0.2} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={540} y={400} start={chime} seed={6} />
    </>
  );
};

const VCH = ['-3', '-1', '0', '4'];
const VariantBody: React.FC<{ start: (i: number) => number; pulse?: (i: number) => number }> = ({ start, pulse = () => 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 50, top: 250, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 36px', fontSize: 54, fontWeight: 800, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        <b style={{ color: C.violet }}>Your turn!</b> <span style={{ color: GREEN, whiteSpace: 'nowrap' }}><Tex tex="y = kx + 2" size={58} /></span> and <span style={{ color: VIO, whiteSpace: 'nowrap' }}><Tex tex="y = 3x - 6" size={58} /></span>{' '}
        meet where <Tex tex="x" size={58} /> is positive and <Tex tex="y" size={58} /> is negative. Which value of <Tex tex="k" size={58} />?
      </div>
      <div style={{ position: 'absolute', left: 40, top: 760, width: 1000, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 22 }}>
        {VCH.map((c, i) => (
          <div key={c} style={{ ...fadeUp(f, start(i), 8), background: C.card, borderRadius: 22, padding: '12px 30px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, scale: String(pulse(i)) }}>
            <span style={{ color: C.muted, fontSize: 44, fontWeight: 900 }}>{'ABCD'[i]}</span>
            <Tex tex={c} size={68} />
          </div>
        ))}
      </div>
    </>
  );
};

const YourTurn: SceneComponent = ({ scene }) => (
  <>
    <VariantBody start={(i) => at(scene, 0, 0.7 + i * 0.07)} />
    <Sfx at={0} src={SFX.whoosh} volume={0.3} />
  </>
);

const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VariantBody start={before} pulse={(i) => choicePulse(f, i)} />
      <CtaPill start={at(scene, 0)} y={1000} />
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, question: Question, think: Think, spin: Spin, reveal: Reveal, yourturn: YourTurn, end: End };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="SAT-style" captions="words" music={MUSIC} /> : null;
