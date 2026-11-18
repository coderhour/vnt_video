import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { ZH_FONT } from '../../../lib/fonts';
import { Proof3Fig, type P3 } from '../figs';
import { CHIME, Chime, SLUG, tA, tB, view } from '../parts';

export { SLUG };

// Factoring-identities short (~35 s): hook (formula + a×a square with its amber b×b corner) -> proof 3 big ->
// use (101² − 99²) -> reveal (back to the frame-0 figure, CTA pill). Numbers: 101, 99, 2, 200, 400 (long video's check scene).

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const A = tA();
const B = tB();
const FORM = `${A}^2 - ${B}^2 = (${A}-${B})(${A}+${B})`;
const M = view(165, 1150, 108);
const FS = 50;
/** Frame-0 figure: the a × a square with its b × b corner tinted amber. */
const P0: P3 = { draw: 1, sideA: 1, ctint: 1, cornerLab: 1, fs: FS };

const Header: React.FC = () => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 10 · 核心公式</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
      <Tex tex={FORM} size={74} />
    </div>
  </>
);

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <PushIn frames={scene.frames} origin="540px 900px">
      <Stage>
        <Proof3Fig m={M} p={P0} />
      </Stage>
    </PushIn>
  </>
);

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = at(scene, 2, 0.04);
  const s2 = at(scene, 2, 0.3);
  const s3 = at(scene, 2, 0.52);
  const s4 = s3 + 32;
  const gT = Math.max(at(scene, 3, 0.05), s4 + 26);
  const st: P3 = {
    draw: 1,
    sideA: 1,
    inA2: 0,
    cornerLab: 1,
    ctint: 1,
    cmove: F(f, at(scene, 0, 0.55), 36),
    cfade: F(f, at(scene, 0, 0.88), 12),
    ghost: F(f, at(scene, 0, 0.6), 10),
    lab1: F(f, at(scene, 1, 0.1)),
    cut: F(f, at(scene, 1, 0.5), 14),
    edges: F(f, at(scene, 1, 0.75)),
    s1: F(f, s1, 26),
    s2: F(f, s2, 30),
    s3: F(f, s3, 30),
    s4: F(f, s4, 30),
    green: F(f, gT, 14),
    fin: F(f, gT + 6, 12),
    r2a: 1 - F(f, gT + 6, 12),
    fs: FS,
  };
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={at(scene, 0, 0.55)} src={SFX.whoosh} volume={0.3} />
      <Sfx at={at(scene, 1, 0.5)} src={SFX.click} volume={0.25} />
      {[s1, s2, s3, s4].map((t, i) => (
        <Sfx key={i} at={t} src={SFX.whoosh} volume={0.28} />
      ))}
      <Sfx at={gT} src={SFX.click} volume={0.3} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 10 · 核心公式</div>
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 3, 0.35)) }}>
        <Tex tex={FORM} size={74} />
      </div>
      <div style={{ position: 'absolute', inset: 0 }}>
        <Stage>
          <Proof3Fig m={M} p={st} />
        </Stage>
      </div>
      <Chime at={at(scene, 3, 0.97)} />
    </>
  );
};

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = at(scene, 1, 0.3);
  const chipPop = pop(f, hit);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={Math.max(1, hit - 31)} src={SFX.riser} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 300, display: 'flex', justifyContent: 'center', ...fadeUp(f, at(scene, 0, 0.1)) }}>
        <Tex tex="101^2 - 99^2" size={96} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 440, display: 'flex', justifyContent: 'center', ...fadeUp(f, at(scene, 0, 0.3)) }}>
        <Tex tex="= (101 - 99)(101 + 99)" size={76} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 560, display: 'flex', justifyContent: 'center', ...fadeUp(f, at(scene, 0, 0.7)) }}>
        <Tex tex="= 2 \times 200" size={76} />
      </div>
      <div style={{ position: 'absolute', left: 240, width: 440, top: 740, display: 'flex', justifyContent: 'center', opacity: Math.min(1, chipPop * 2), transform: `scale(${chipPop})` }}>
        <div style={{ background: C.green, color: '#fff', borderRadius: 40, padding: '16px 56px', textAlign: 'center', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex="400" size={150} color="#fff" />
          <div style={{ fontSize: 52, fontWeight: 900, marginTop: -8 }}>只要 10 秒</div>
        </div>
      </div>
      <Confetti x={460} y={860} start={at(scene, 1, 0.97)} seed={5} />
      <Chime at={at(scene, 1, 0.97)} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // the pieces drift back to the frame-0 square (same figure, same place as the hook)
  const back = F(f, 0, 20);
  const st: P3 = back < 0.5 ? { draw: 1, cut: 1, cfade: 1, s1: 1, s2: 1, s3: 1, s4: 1, green: 1, fin: 1, r2a: 0, fs: FS } : P0;
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Header />
      <Stage>
        <Proof3Fig m={M} p={st} />
      </Stage>
      <CtaPill start={at(scene, 0)} y={1215} text="练习更多题，就在 vantee.ai" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 10 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;

void CHIME;
