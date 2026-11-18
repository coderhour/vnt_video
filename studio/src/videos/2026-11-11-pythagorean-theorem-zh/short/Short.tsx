import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { ZH_FONT } from '../../../lib/fonts';
import { Confetti } from '../../../lib/ui';
import { Ladder, Proof, TriSquares } from '../figs';
import { CHIME, Chime, Lbl, Pg, SLUG, TokRow, cl, pulse, tA, tB, tC, view, type Tok } from '../parts';

export { SLUG };

// Formula short (reference for the "Core Formula" series), ~35 s, 1080×1920:
//   hook   formula as a question, figure 1 (three squares) on screen from frame 0
//   proof  the long video's four-triangle proof, re-laid out big (build, c² gap, slide, cancel, a² + b² = c²)
//   use    the ladder: 8 and 17 give 15
//   reveal same figure as frame 0 (clean loop), CTA pill, comment question
// Every number comes from the long video (verify.py: 17² − 8² = 225, h = 15).

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const FORM = `${tA('a')}^2 + ${tB('b')}^2 = ${tC('c')}^2`;

// Figure 1 (hook + reveal): bbox x −3..7, y −4..7 at 68 px/unit, centred, below the title.
const M1 = view(404, 1050, 68);
// Proof: big square 8 × 8 at 88 px/unit (x 150…854 keeps the right 160 px free).
const PM = view(150, 1165, 88);
// Ladder: 44 px/unit.
const LM = view(250, 1230, 44);

/** Chip + title row, identical on the hook and the reveal so the loop cuts cleanly. */
const Header: React.FC<{ question: boolean }> = ({ question }) => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 8 · 核心公式</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
      {question && <span style={{ fontSize: 84, fontWeight: 900, fontFamily: ZH_FONT }}>为什么</span>}
      <Tex tex={FORM} size={question ? 88 : 116} />
      {question && <span style={{ fontSize: 84, fontWeight: 900, color: C.red, fontFamily: ZH_FONT }}>？</span>}
    </div>
  </>
);

/** Opens on the figure (no fade-in), squares glow in turn while the question is asked. */
const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: [number, number, number] = [
    pulse(f, at(scene, 0, 0.3), at(scene, 0, 0.48)),
    pulse(f, at(scene, 0, 0.48), at(scene, 0, 0.66)),
    pulse(f, at(scene, 0, 0.66), at(scene, 0, 0.98)),
  ];
  return (
    <>
      <Header question />
      <PushIn frames={scene.frames} origin="540px 900px">
        <Stage>
          <TriSquares m={M1} glow={g} />
        </Stage>
      </PushIn>
    </>
  );
};

const Proof4: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // 1. big square + four triangles
  const big = F(f, at(scene, 0, 0.0), 24);
  const drop = [0.4, 0.55, 0.7, 0.85].map((t) => F(f, at(scene, 0, t), 14)) as [number, number, number, number];
  const edge = F(f, at(scene, 0, 0.2)) * (1 - F(f, at(scene, 2, 0.0), 8));
  // 2. the gap is a c × c square
  const t0 = at(scene, 2, 0.05); // 3. slides, 30 frames apart
  const sl = (i: number) => F(f, t0 + i * 30, 28);
  const tEnd = t0 + 2 * 30 + 28;
  const gapOut = 1 - F(f, t0, 6);
  const cSides = F(f, at(scene, 1, 0.1), 10) * gapOut;
  const flash = pulse(f, at(scene, 1, 0.1), at(scene, 1, 0.45));
  const gapFill = F(f, at(scene, 1, 0.5), 14) * (1 - F(f, tEnd + 4, 14));
  const c2 = F(f, at(scene, 1, 0.55)) * gapOut;
  const sqs = F(f, Math.max(at(scene, 2, 0.65), tEnd + 6));
  // 4. the same big square, counted two ways
  const hl = F(f, at(scene, 3, 0.2), 8);
  const strike = F(f, at(scene, 3, 0.4), 14);
  const rowsOut = at(scene, 3, 0.55);
  const reveal = at(scene, 3, 0.62);
  const rp = pop(f, reveal, 30);
  const one: Tok[] = [
    { tex: '\\text{大正方形}', hl, strike },
    { tex: '=' },
    { tex: '4\\triangle', hl, strike },
    { tex: '+' },
    { tex: `${tC('c')}^2`, hl: F(f, at(scene, 3, 0.5), 8) },
  ];
  const two: Tok[] = [
    { tex: '\\text{大正方形}', hl, strike },
    { tex: '=' },
    { tex: '4\\triangle', hl, strike },
    { tex: '+' },
    { tex: `${tA('a')}^2`, hl: F(f, at(scene, 3, 0.5), 8) },
    { tex: '+' },
    { tex: `${tB('b')}^2`, hl: F(f, at(scene, 3, 0.5), 8) },
  ];
  const figO = 1 - 0.85 * F(f, rowsOut, 12);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      {drop.map((_, i) => <Sfx key={i} at={at(scene, 0, 0.4 + i * 0.15)} src={SFX.click} volume={0.25} />)}
      {[0, 1, 2].map((i) => <Sfx key={`s${i}`} at={t0 + i * 30} src={SFX.click} volume={0.25} />)}
      <Stage>
        <g opacity={figO}>
          <Proof m={PM} big={big} drop={drop} edge={edge} cSides={cSides} cLab={cSides} c2={c2} gapFill={gapFill} mv={[sl(0), sl(1), sl(2)]} sqs={sqs}>
            {flash > 0 && <Pg p={[[3, 0], [8, 3], [5, 8], [0, 5]]} m={PM} stroke={C.primary} w={14} o={flash} />}
          </Proof>
        </g>
      </Stage>
      <div style={{ opacity: F(f, at(scene, 1, 0.6)) * (1 - F(f, rowsOut, 10)) }}>
        <TokRow x={60} y={290} toks={one} size={54} />
      </div>
      <div style={{ opacity: F(f, at(scene, 2, 0.78)) * (1 - F(f, rowsOut, 10)) }}>
        <TokRow x={60} y={360} toks={two} size={54} />
      </div>
      {rp > 0 && (
        <div style={{ position: 'absolute', left: 90, width: 900, top: 650, textAlign: 'center', transform: `scale(${0.5 + 0.5 * rp})`, opacity: Math.min(1, rp * 1.5), background: C.card, borderRadius: 40, padding: '30px 0', boxShadow: `0 0 0 8px ${C.primary}, 0 24px 80px rgba(12,194,129,0.35)` }}>
          <Tex tex={FORM} size={130} />
        </div>
      )}
      <Confetti x={540} y={800} start={reveal + 6} seed={11} />
      <Chime at={at(scene, 3, 0.97)} />
    </>
  );
};

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = at(scene, 1, 0.88);
  const done = F(f, hit, 8);
  const chipPop = pop(f, hit);
  const R = LM([0, 0]);
  void R;
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={at(scene, 1, 0.97)} />
      <Stage>
        <Ladder m={LM} rm={1} lad={F(f, 6, 22)} lab={0} leg={F(f, at(scene, 1, 0.3))} h={done > 0.5 ? '15' : 'h'} hGlow={done} />
        <Lbl p={LM([5.7, 8.3])} text="17" color={C.primary} o={F(f, at(scene, 0, 0.3))} size={60} />
        <Lbl p={LM([4, -1.4])} text="8" o={F(f, at(scene, 0, 0.6))} size={60} />
        <Lbl p={LM([-1.7, 7.5])} text="h" o={F(f, at(scene, 0, 0.8))} size={60} />
      </Stage>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 290, display: 'flex', justifyContent: 'center', ...fadeUp(f, at(scene, 1, 0.3)) }}>
        <Tex tex={`${tA('8')}^2 + ${cl('#f59f0a', 'h')}^2 = ${tC('17')}^2`} size={88} />
      </div>
      <div style={{ position: 'absolute', left: 680, width: 240, top: 740, display: 'flex', justifyContent: 'center', opacity: Math.min(1, chipPop * 2), transform: `scale(${chipPop})` }}>
        <div style={{ background: C.green, color: '#fff', borderRadius: 40, padding: '16px 36px', textAlign: 'center', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex="15" size={130} color="#fff" />
          <div style={{ fontSize: 48, fontWeight: 900, marginTop: -8 }}>英尺</div>
        </div>
      </div>
      <Confetti x={800} y={820} start={at(scene, 1, 0.97)} seed={5} />
    </>
  );
};

/** Same figure and header as frame 0 (loop), plus the CTA pill and the comment question. */
const Reveal: SceneComponent = ({ scene }) => (
  <>
    <Sfx at={0} src={SFX.whoosh} />
    <Header question={false} />
    <Stage>
      <TriSquares m={M1} />
    </Stage>
    <CtaPill start={at(scene, 0)} y={1150} text="练习更多题，就在 vantee.ai" />
  </>
);

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof4, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 8 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;

void CHIME;
