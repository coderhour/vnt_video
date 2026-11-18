import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { ZH_FONT } from '../../../lib/fonts';
import { TL, TileFig, formTex, F } from '../common';
import { Chime, SLUG, view } from '../parts';

export { SLUG };

// Formula short, ~35 s: hook (card + S + strip) -> proof (tiles: x^2 + 6x = 7) -> use (Example 1: the rectangle) -> reveal (= frame 0).
// Numbers all come from the long video (verify.py): 6, 7, 3, 9, 16, 1, -7, and Example 1: w^2 + 2w - 10 = 0, w = root 11 - 1.

const TS = view(90, 1190, 66); // proof (R2's path needs the room)
const TS0 = view(193, 1190, 66); // hook / reveal: S + strip centred
const UP = -50; // hook / reveal: figure a little higher
const CARD = formTex('plain');

const Header: React.FC<{ card?: number; glow?: number; scale?: number }> = ({ card = 1, glow = 0, scale = 1 }) => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 10 · 核心公式</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: card, transform: `scale(${scale})`, transformOrigin: '540px 500px' }}>
      <div style={{ borderRadius: 40, padding: '6px 30px', boxShadow: glow > 0 ? `0 0 ${50 * glow}px rgba(12,194,129,${0.7 * glow})` : undefined, background: glow > 0 ? C.card : undefined }}>
        <Tex tex={CARD} size={88} />
      </div>
    </div>
  </>
);

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <div style={{ position: 'absolute', inset: 0, transform: `translateY(${UP}px)` }}>
      <TileFig m={TS0} left={false} rightX={false} />
    </div>
  </>
);

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cutT = at(scene, 1, 0.1);
  const legT = at(scene, 1, 0.3);
  const D = 11;
  const leg = [0, 1, 2, 3, 4].reduce((a, k) => a + ease(f, legT + k * D, D), 0);
  const zoom = 1 + 0.1 * (F(f, at(scene, 3, 0.35), 14) - F(f, at(scene, 3, 0.9), 14));
  const e1 = F(f, at(scene, 0, 0.55), 18);
  const e2 = F(f, at(scene, 2, 0.05), 16);
  const ty = UP * (1 - e1);
  const tx = 103 * (1 - e1) + 186 * e2;
  const cardT = at(scene, 4, 0.3);
  const cp = pop(f, cardT);
  const row = (y: number, tex: string, s: number, out?: number) => (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: F(f, s, 10) * (out === undefined ? 1 : 1 - F(f, out, 8)) }}>
      <Tex tex={tex} size={72} />
    </div>
  );
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      {[0, 1, 2, 3, 4].map((k) => <Sfx key={k} at={legT + k * D} src={SFX.click} volume={0.22} />)}
      <Sfx at={at(scene, 3, 0.35)} src={SFX.whoosh} volume={0.2} />
      <Sfx at={cardT - 4} src={SFX.whoosh} volume={0.25} />
      <Chime at={at(scene, 4, 0.9)} />
      {row(265, 'x^2 + 6x = 7', at(scene, 0, 0.3), at(scene, 3, 0.0))}
      {row(355, 'x^2 + 6x + 9 = 7 + 9', at(scene, 2, 0.55), at(scene, 3, 0.0))}
      {row(265, '(x + 3)^2 = 16', at(scene, 3, 0.15), at(scene, 4, 0.0))}
      {row(355, 'x = 1 \\;\\text{或}\\; x = -7', at(scene, 3, 0.7), at(scene, 4, 0.0))}
      <div style={{ position: 'absolute', inset: 0, transform: `translate(${tx}px, ${ty}px)` }}>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: `${TS([4, 5])[0]}px ${TS([4, 5])[1]}px` }}>
        <TileFig
          m={TS}
          left={false}
          rightX={false}
          s={1}
          r={1}
          cut={F(f, cutT, 12)}
          leg={leg}
          corner={F(f, at(scene, 2, 0.1), 10)}
          cornerLbl={f >= at(scene, 2, 0.35) ? 2 : 1}
          fill={F(f, at(scene, 2, 0.75), 10)}
          sq={F(f, at(scene, 3, 0.0), 14)}
        />
      </div>
      </div>
      {cp > 0 && <Header card={Math.min(1, cp * 2)} glow={F(f, cardT, 10) * (1 - F(f, cardT + 40, 20) * 0.4)} scale={0.8 + 0.2 * Math.min(1.06, cp)} />}
    </>
  );
};

// ---- use: Example 1 (rectangle) ----
const RX = 130;
const RY = 760;
const RW = 820;
const RH = 440;
const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const line = scene.lines[1]?.caption ?? '';
  const idx = line.indexOf('根号11');
  const frac = idx > 0 ? idx / Math.max(1, line.length) : 0.75;
  const hit = at(scene, 1, Math.min(0.9, frac + 0.02));
  const lab = pop(f, hit);
  const e = F(f, at(scene, 0, 0.3), 14);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={at(scene, 1, 0.97)} />
      <Stage>
        <rect x={RX} y={RY} width={RW} height={RH} rx={8} fill={C.primarySoft} stroke={C.primary} strokeWidth={10} opacity={e} />
      </Stage>
      <TL p={[RX + RW / 2, RY + RH / 2]} tex="\text{面积} = 10" size={76} o={e} />
      <TL p={[RX + RW / 2, RY + RH + 56]} tex="w + 2" size={72} o={e} />
      <TL p={[RX - 56, RY + RH / 2]} tex={lab > 0.3 ? '\\sqrt{11} - 1' : 'w'} size={lab > 0.3 ? 52 : 72} o={e} color={C.primary} rot={lab > 0.3 ? -90 : 0} />
      {(() => {
        const o = F(f, at(scene, 1, 0.12), 10);
        return (
          <div style={{ position: 'absolute', left: 0, width: 1080, top: 330, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: o }}>
            <Tex tex="w^2 + 2w - 10 = 0" size={84} />
          </div>
        );
      })()}
      {lab > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 480, display: 'flex', justifyContent: 'center', transform: `scale(${lab})`, opacity: Math.min(1, lab * 2) }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 40, padding: '6px 50px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
            <Tex tex="w = \sqrt{11} - 1" size={92} color="#fff" />
          </div>
        </div>
      )}
      <Confetti x={540} y={620} start={hit + 4} seed={12} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Header />
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${UP}px)` }}>
        <TileFig m={TS0} left={false} rightX={false} />
      </div>
      <div style={{ opacity: 1 - ease(f, scene.frames - 16, 10) }}>
        <CtaPill start={at(scene, 0)} y={1515} text="练习更多题，就在 vantee.ai" />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 10 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;

void TL;
