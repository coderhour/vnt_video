import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { ZH_FONT } from '../../../lib/fonts';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { FigP } from '../fig';
import { Chime, SLUG, ta, tb, tx, ty } from '../parts';

export { SLUG };

// Formula short, ~35 s: hook (the formula's left side + the rectangle missing a corner) -> proof (fill the corner) -> use (Example 1) -> reveal (= frame 0).
// Every number comes from the long video (verify.py: xy + 2x + 3y = 29 -> (x + 3)(y + 2) = 35 = 5 x 7 -> x + y = 7).

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const LEFT = `${tx()}${ty()} + ${ta()}${tx()} + ${tb()}${ty()} + `;
const FK = 118;
const FOX = 170;
const FOY = 1250;
const cornerC = (): [number, number] => [FOX + FK * 5.75, FOY - FK * 4];

const Chip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 10 · 核心公式</div>
  </div>
);

const Row: React.FC<{ y: number; tex: string; size?: number; o?: number }> = ({ y, tex, size = 96, o = 1 }) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: o }}>
    <Tex tex={tex} size={size} />
  </div>
);

const Header: React.FC = () => (
  <>
    <Chip />
    <Row y={385} tex={`${LEFT}{?}`} />
  </>
);

const Fig0: React.FC = () => (
  <Stage>
    <FigP ox={FOX} oy={FOY} k={FK} r0={1} r1={1} r2={1} lx={1} ly={1} la={1} lb={1} p0={1} p1={1} p2={1} dash={1} q={1} ps={56} es={56} />
  </Stage>
);

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <PushIn frames={scene.frames} origin="540px 900px">
      <Fig0 />
    </PushIn>
  </>
);

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 0, 0.42);
  const t2 = at(scene, 1, 0.08);
  const t3 = at(scene, 2, 0.28);
  const zi = F(f, at(scene, 3, 0.45), 14);
  const zo = F(f, at(scene, 3, 0.8), 14);
  const zoom = 1 + 0.3 * (zi - zo);
  const [cx, cy] = cornerC();
  const miss = F(f, at(scene, 1, 0.58), 8) * (1 - F(f, t3, 6));
  const landed = f >= t3 + 20;
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={t1} src={SFX.click} volume={0.25} />
      <Sfx at={t2} src={SFX.click} volume={0.25} />
      <Sfx at={at(scene, 1, 0.58)} src={SFX.buzz} volume={0.12} />
      <Sfx at={t3 + 6} src={SFX.whoosh} volume={0.3} />
      <Sfx at={at(scene, 3, 0.45)} src={SFX.whoosh} volume={0.2} />
      <Chip />
      <Row y={385} tex={`${LEFT}${landed ? `${ta()}${tb()}` : '{?}'}`} o={1} />
      <Row y={535} tex={`= (${tx()} + ${tb()})(${ty()} + ${ta()})`} o={F(f, at(scene, 3, 0.2), 10)} size={80} />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: `553px 690px` }}>
        <Stage>
          <FigP
            ox={FOX}
            oy={FOY}
            k={FK}
            r0={F(f, 2, 14)}
            r1={F(f, t1, 30)}
            r2={F(f, t2, 30)}
            r3={F(f, t3, 26)}
            p0={F(f, 12, 8)}
            p1={F(f, t1 + 24, 8)}
            p2={F(f, t2 + 24, 8)}
            p3={F(f, t3 + 20, 8)}
            lx={F(f, 10, 8)}
            ly={F(f, 14, 8)}
            la={F(f, t1 + 24, 8)}
            lb={F(f, t2 + 24, 8)}
            dash={F(f, at(scene, 1, 0.5), 8)}
            q={miss}
            lglow={F(f, at(scene, 1, 0.5), 8) * (1 - F(f, t3, 8))}
            oglow={F(f, t3 + 20, 10)}
            brace={F(f, t3 + 24, 10)}
            ps={56}
            es={56}
            bs={56}
            vert
          />
        </Stage>
        {miss > 0 && (
          <div style={{ position: 'absolute', left: cx - 160, width: 320, top: cy - 175, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.red, opacity: miss, transform: `rotate(-6deg)` }}>缺了！</div>
        )}
      </div>
    </>
  );
};

// ---- use: Example 1 ----
const UK = 66;
const UOX = 330;
const UOY = 1285;

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = at(scene, 1, 0.86);
  const chip = pop(f, hit);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={at(scene, 1, 0.97)} />
      <Chip />
      <Row y={375} tex={`${tx()}${ty()} + 2${tx()} + 3${ty()} = 29`} size={66} o={F(f, at(scene, 0, 0.0), 8)} />
      <Row y={473} tex={`${tx()}${ty()} + 2${tx()} + 3${ty()} + 6 = 35`} size={60} o={F(f, at(scene, 0, 0.4), 10)} />
      <Row y={571} tex={`(${tx()} + 3)(${ty()} + 2) = 35`} size={66} o={F(f, at(scene, 0, 0.78), 10)} />
      <Row y={669} tex={'35 = 5 \\times 7'} size={66} o={F(f, at(scene, 1, 0.1), 10)} />
      <Stage>
        <FigP
          ox={UOX}
          oy={UOY}
          k={UK}
          r0={1}
          r1={1}
          r2={1}
          r3={F(f, at(scene, 0, 0.42), 24)}
          lx={1}
          ly={1}
          la={1}
          lb={1}
          p0={1}
          p1={1}
          p2={1}
          p3={F(f, at(scene, 0, 0.55), 8)}
          dash={1}
          q={0.8}
          aText={[['a', C.violet], [' = 2', C.ink]]}
          bText={[['b', C.amber], [' = 3', C.ink]]}
          cText={[['6', C.ink]]}
        />
      </Stage>
      {chip > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 790, display: 'flex', justifyContent: 'center', transform: `scale(${chip})`, opacity: Math.min(1, chip * 2) }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 40, padding: '4px 50px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
            <Tex tex="x + y = 7" size={80} color="#fff" />
          </div>
        </div>
      )}
      <Confetti x={540} y={850} start={hit + 4} seed={11} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fade = 1 - F(f, scene.frames - 16, 8);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Header />
      <Fig0 />
      <div style={{ opacity: fade }}>
        <CtaPill start={at(scene, 0)} y={1515} text="练习更多题，就在 vantee.ai" />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 10 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;
