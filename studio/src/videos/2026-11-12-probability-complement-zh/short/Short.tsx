import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { Spinner, T } from '../figs';
import { BLU, Chime, F, GRN, NEUTRAL, SLUG, VIO, mix, tB, tG, tV } from '../parts';
import { ZH_FONT } from '../../../lib/fonts';

export { SLUG };

// Formula short, ~37 s: hook (spinner + the formula) -> proof (slices share one whole, 3/8 + 5/8 = 1, P(not A) = 1 - P(A))
// -> use (Example 1: Maya's coins, 2/3) -> reveal (= frame 0).
// Every number comes from the long video (verify.py): 8 slices, 3 green, 5 not; coins 5, 10, 25 -> 15, 30, 35 cents, 2 of 3 pairs.

const CX = 540;
const CY = 900;
const R = 330;
const FORM = `P(${tV('\\text{非}A')}) = ${tB('1')} - P(${tG('A')})`;

const Header: React.FC = () => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 8 · 核心公式</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
      <Tex tex={FORM} size={80} />
    </div>
  </>
);

const Fig0: React.FC = () => (
  <Stage>
    <Spinner cx={CX} cy={CY} r={R} pointer fill={(k) => (k < 3 ? GRN : NEUTRAL)} />
  </Stage>
);

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <PushIn frames={scene.frames} origin="540px 800px">
      <Fig0 />
    </PushIn>
  </>
);

const Row: React.FC<{ y: number; tex: string; start: number; out?: number; size?: number }> = ({ y, tex, start, out, size = 84 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, at(scene, i, t), d);
  const split = g(0, 0.12, 22);
  const gapOf = (k: number) => 24 * split * (k < 3 ? 1 - g(1, 0.05, 16) : 1 - g(1, 0.5, 16));
  const vio = (k: number) => g(1, 0.5 + (k - 3) * 0.05, 10);
  const glow = ease(f, at(scene, 2, 0.0), 10) * (1 - ease(f, at(scene, 2, 0.95), 10));
  const zoom = 1 + 0.12 * (g(3, 0.3, 14) - g(3, 0.75, 14));
  const lab = (k: number): [number, number] => {
    const mid = (-90 + 45 * (k + 0.5)) * (Math.PI / 180);
    return [CX + Math.cos(mid) * (R * 0.7 + gapOf(k)), CY + Math.sin(mid) * (R * 0.7 + gapOf(k))];
  };
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={at(scene, 0, 0.15)} src={SFX.click} volume={0.25} />
      <Sfx at={at(scene, 1, 0.05)} src={SFX.click} volume={0.25} />
      <Sfx at={at(scene, 1, 0.5)} src={SFX.click} volume={0.25} />
      <Sfx at={at(scene, 3, 0.3)} src={SFX.whoosh} volume={0.2} />
      <Chime at={at(scene, 3, 0.95)} />
      <Stage>
        <Spinner cx={CX} cy={CY} r={R} glow={glow} gap={gapOf} fill={(k) => (k < 3 ? GRN : mix(NEUTRAL, VIO, 0.85 * vio(k)))} />
      </Stage>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
        const [x, y] = lab(k);
        const o = g(0, 0.3 + k * 0.05, 8) * (1 - g(1, 0.0, 8));
        return o <= 0 ? null : (
          <div key={k} style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: o }}>
            <Tex tex="\dfrac{1}{8}" size={64} color={k < 3 ? '#fff' : C.ink} />
          </div>
        );
      })}
      <Row y={300} tex={`8 \\times \\dfrac{1}{8} = ${tB('1')}`} start={at(scene, 0, 0.6)} out={at(scene, 1, 0.0)} />
      <Row y={300} tex={`${tG('\\dfrac{3}{8}')}`} start={at(scene, 1, 0.2)} out={at(scene, 1, 0.58)} />
      <Row y={300} tex={`${tV('\\dfrac{5}{8}')}`} start={at(scene, 1, 0.62)} out={at(scene, 2, 0.0)} />
      <Row y={300} tex={`${tG('\\dfrac{3}{8}')} + ${tV('\\dfrac{5}{8}')} = ${tB('1')}`} start={at(scene, 2, 0.35)} out={at(scene, 3, 0.0)} />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '540px 400px' }}>
        <Row y={290} tex={FORM} start={at(scene, 3, 0.1)} size={76} />
        <Row y={410} tex={`${tV('\\dfrac{5}{8}')} = ${tB('1')} - ${tG('\\dfrac{3}{8}')}`} start={at(scene, 3, 0.45)} size={68} />
      </div>
    </>
  );
};

// ---- use: Example 1 (Maya's coins) ----
const COINS: [number, number, string, string][] = [
  [270, 80, '5¢', '5美分'],
  [540, 68, '10¢', '10美分'],
  [810, 96, '25¢', '25美分'],
];
const PAIRS = ['5¢ + 10¢ = 15¢', '5¢ + 25¢ = 30¢', '10¢ + 25¢ = 35¢'];

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, at(scene, i, t), d);
  const hit = at(scene, 1, 0.66);
  const lab = pop(f, hit);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={at(scene, 1, 0.97)} />
      <Stage>
        {COINS.map(([x, r, t, w], i) => {
          const d = g(0, 0.08 + i * 0.16, 12);
          if (d <= 0) return null;
          const y = 640 - (1 - d) * 260;
          return (
            <g key={w} opacity={Math.min(1, d * 3)}>
              <circle cx={x} cy={y} r={r} fill="#cbd5e1" stroke={C.ink} strokeWidth={5} />
              <circle cx={x} cy={y} r={r - 12} fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth={3} />
              <T x={x} y={y} s={t} size={58} />
              <T x={x} y={640 + 135} s={w} size={50} o={d >= 1 ? 1 : 0} />
            </g>
          );
        })}
      </Stage>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 285, display: 'flex', justifyContent: 'center', fontSize: 72, fontWeight: 900, opacity: g(0, 0.55) * (1 - g(1, 0.55, 8)), whiteSpace: 'nowrap' }}>
        加起来<span style={{ color: GRN, margin: '0 18px' }}>超过 20¢</span>？
      </div>
      {PAIRS.map((t, i) => {
        const s = g(1, 0.1 + i * 0.12, 10);
        const gr = i > 0 ? g(1, 0.52 + (i - 1) * 0.07, 8) : 0;
        return (
          <div key={t} style={{ position: 'absolute', left: 110, top: 905 + i * 118, width: 810, height: 100, borderRadius: 26, background: gr > 0 ? mix('#ffffff', GRN, 0.22 * gr) : C.card, border: `5px solid ${gr > 0 ? C.green : C.line}`, opacity: s, transform: `translateY(${(1 - s) * 20}px)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, color: i === 0 ? C.muted : C.ink, whiteSpace: 'nowrap' }}>
            {t}
          </div>
        );
      })}
      {lab > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 235, display: 'flex', justifyContent: 'center', transform: `scale(${lab})`, opacity: Math.min(1, lab * 2) }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 40, padding: '6px 54px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
            <Tex tex="\dfrac{2}{3}" size={100} color="#fff" />
          </div>
        </div>
      )}
      <Confetti x={540} y={330} start={hit + 4} seed={5} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Header />
      <Fig0 />
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, scene.frames - 14, 8) }}>
        <CtaPill start={at(scene, 0)} y={1515} text="练习更多题，就在 vantee.ai" />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 8 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;

void [BLU];
