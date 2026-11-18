import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { ZH_FONT } from '../../../lib/fonts';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { Blk, Tile } from '../blocks';
import { AMB, BLU, Chime, GRN, PINK, SLUG, TEAL, cl, tA, tG, t5 } from '../parts';

export { SLUG };

// Formula short, ~36 s: hook (30! = ? zeros over six EMPTY columns) -> proof (2 x 5 = 10, teal blocks, amber block on 25, 6 + 1 = 7)
// -> use (Example 1: 125!) -> reveal (= frame 0). Every number comes from the long video (verify.py: 30!, 6 + 1 = 7, 125!, 25 + 5 + 1 = 31).

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const CX = (i: number) => 150 + 140 * i; // column centres, right edge 910 (< 920)
const NUMS = [5, 10, 15, 20, 25, 30];
const BASE = 1250;
const R1 = 1160;
const R2 = 1070;
const BWS = 120;
const BHS = 80;

const Header: React.FC = () => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 10 · 核心公式</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 395, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
      <Tex tex="30! = \; ?\text{ 个零}" size={120} />
    </div>
  </>
);

/** The six columns: base line + number tiles; blocks via props (frame each lands, or null). */
const Figure: React.FC<{ b1?: (number | null)[]; b2?: number | null; glow?: number }> = ({ b1 = [], b2 = null, glow = 0 }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      <line x1={60} x2={940} y1={BASE} y2={BASE} stroke="#94a3b8" strokeWidth={4} />
      {NUMS.map((n, i) => {
        const t = b1[i];
        const p = t === null || t === undefined ? 0 : ease(f, t, 10);
        return (
          <g key={n}>
            <Tile x={CX(i) - 46} y={BASE + 12} w={92} h={60} n={n} fs={44} />
            <Blk x={CX(i) - BWS / 2} y={R1} w={BWS} h={BHS} fs={46} color={TEAL} o={p} dy={-(1 - p) * 120} glow={glow * 0} />
          </g>
        );
      })}
      {(() => {
        const t = b2;
        const p = t === null ? 0 : pop(f, t, 30);
        return <Blk x={CX(4) - BWS / 2} y={R2} w={BWS} h={BHS} fs={46} color={AMB} o={Math.min(1, p * 2)} dy={-(1 - p) * 150} />;
      })()}
    </Stage>
  );
};

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <PushIn frames={scene.frames} origin="540px 1150px">
      <Figure />
    </PushIn>
  </>
);

// ---- proof ----
const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const snap = at(scene, 0, 0.5);
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const t = NUMS.map((_, i) => at(scene, 1, 0.03 + i * 0.09));
  const b2 = at(scene, 2, 0.46);
  const chip = F(f, at(scene, 0, 0.1), 10) * (1 - F(f, l1 + 4, 8));
  const slide = F(f, at(scene, 0, 0.12), 20);
  const sn = pop(f, snap, 30);
  const c1 = F(f, at(scene, 1, 0.66), 10);
  const c2 = F(f, at(scene, 2, 0.7), 10);
  const lab = F(f, at(scene, 2, 0.3), 10);
  const cOut = F(f, l3, 8);
  const rd = F(f, l3 + 10, 10);
  const zoom = 1 + 0.12 * (F(f, at(scene, 3, 0.2), 14) - F(f, at(scene, 3, 0.8), 14));
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={snap} src={SFX.click} volume={0.3} />
      {t.map((x, i) => <Sfx key={i} at={x} src={SFX.click} volume={0.25} />)}
      <Sfx at={b2} src={SFX.click} volume={0.3} />
      <Sfx at={l3} src={SFX.whoosh} volume={0.2} />
      <Chime at={at(scene, 3, 0.9)} />
      {/* L1: 2 x 5 = 10 snaps together */}
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 700, display: 'flex', justifyContent: 'center', alignItems: 'center', opacity: chip, gap: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', transform: `scale(${0.9 + 0.1 * sn})` }}>
          <div style={{ background: BLU, color: '#fff', borderRadius: '70px 0 0 70px', width: 150, height: 140, fontSize: 96, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translateX(${(1 - slide) * -120}px)` }}>2</div>
          <div style={{ background: TEAL, color: '#fff', borderRadius: '0 70px 70px 0', width: 150, height: 140, fontSize: 96, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translateX(${(1 - slide) * 120}px)` }}>5</div>
        </div>
        <div style={{ fontSize: 64, fontWeight: 900, color: C.ink, opacity: sn > 0.3 ? 1 : 0, whiteSpace: 'nowrap' }}>
          = 10 &rarr; 一个 <span style={{ color: GRN }}>0</span>
        </div>
      </div>
      <Header />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '520px 1150px' }}>
        <Figure b1={t} b2={b2} />
        <div style={{ position: 'absolute', left: CX(4) - 150, width: 300, top: 1000, textAlign: 'center', fontSize: 52, fontWeight: 900, color: AMB, opacity: lab * (1 - F(f, l3, 8)) }}>5 × 5</div>
      </div>
      {/* counters */}
      <div style={{ position: 'absolute', left: 40, width: 500, top: 640, display: 'flex', justifyContent: 'center', opacity: c1 * (1 - cOut) }}>
        <Tex tex={`\\dfrac{30}{5} = ${t5('6')}`} size={84} />
      </div>
      <div style={{ position: 'absolute', left: 540, width: 440, top: 640, display: 'flex', justifyContent: 'center', opacity: c2 * (1 - cOut) }}>
        <Tex tex={`\\dfrac{30}{25} \\to ${tA('1')}`} size={84} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 820, display: 'flex', justifyContent: 'center', opacity: rd, transform: `scale(${0.85 + 0.15 * rd})` }}>
        <Tex tex={`${t5('6')} + ${tA('1')} = ${tG('7')}`} size={130} />
      </div>
    </>
  );
};

// ---- use: Example 1 ----
const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = at(scene, 0, 0.8);
  const a = F(f, at(scene, 0, 0.32), 10);
  const b = F(f, at(scene, 0, 0.5), 10);
  const c = F(f, at(scene, 0, 0.6), 10);
  const c1 = F(f, at(scene, 0, 0.7), 10);
  const lab = pop(f, hit, 30);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={at(scene, 0, 0.97)} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 330, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: C.card, borderRadius: 40, padding: '10px 70px', boxShadow: '0 8px 30px rgba(30,40,80,0.10)' }}>
          <Tex tex="125!" size={190} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 680, display: 'flex', justifyContent: 'center', gap: 30, whiteSpace: 'nowrap', fontSize: 130, fontWeight: 900 }}>
        <span style={{ color: TEAL, opacity: a, transform: `translateY(${(1 - a) * 20}px)` }}>25</span>
        <span style={{ opacity: b }}>+</span>
        <span style={{ color: AMB, opacity: b, transform: `translateY(${(1 - b) * 20}px)` }}>5</span>
        <span style={{ opacity: c }}>+</span>
        <span style={{ color: PINK, opacity: c1, transform: `translateY(${(1 - c1) * 20}px)` }}>1</span>
      </div>
      {lab > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 900, display: 'flex', justifyContent: 'center', transform: `scale(${lab})`, opacity: Math.min(1, lab * 2) }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 60, padding: '6px 70px', fontSize: 170, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>31个零</div>
        </div>
      )}
      <Confetti x={540} y={1000} start={hit + 4} seed={5} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Header />
      <Figure />
      <div style={{ opacity: 1 - F(f, scene.frames - 16, 10) }}>
        <CtaPill start={at(scene, 0)} y={1535} text="练习更多题，就在 vantee.ai" />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 10 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;

void [ZH_FONT, cl];
