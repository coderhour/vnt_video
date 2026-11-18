import { useCurrentFrame } from 'remotion';
import { ease } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { ZH_FONT } from '../../../lib/fonts';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { F, HBrace, OFig, PRow, SLATE, T, TexAt } from '../figs';
import { Chime, SLUG, tN, tP } from '../parts';

export { SLUG };

// Formula short: hook (1+3+5+7+9 = ?) -> proof (L-shapes up to 5 x 5) -> use (Example 1 only) -> reveal (= frame 0).
const OX = 240;
const OY = 1300;
const OU = 120;

const Header: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 10 · 核心公式</div>
  </div>
);
const Row0: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
    <Tex tex="1 + 3 + 5 + 7 + 9 = \;?" size={80} />
  </div>
);
const Block0: React.FC = () => (
  <Stage>
    <OFig ox={OX} oy={OY} u={OU} layers={1} appear={() => -99} />
  </Stage>
);

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <Row0 />
    <PushIn frames={scene.frames} origin="540px 1250px">
      <Block0 />
    </PushIn>
  </>
);

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const per = 5;
  const st = [0, a(0, 0.5), a(1, 0.22), a(1, 0.52), a(1, 0.8)];
  const appear = (k: number, idx: number) => (k === 1 ? -99 : st[k - 1] + idx * per);
  const side = f >= st[4] + 9 * per ? 5 : f >= st[3] + 7 * per ? 4 : f >= st[2] + 5 * per ? 3 : f >= st[1] + 3 * per ? 2 : 1;
  const split = F(f, a(2, 0.15), 10);
  const lab = (t: number) => F(f, a(2, t), 8);
  const zoom = 1 + 0.14 * (F(f, a(3, 0.62), 14) - F(f, a(3, 0.98), 10));
  const nn = F(f, a(3, 0.9), 8);
  const row = (tex: string, s: number, out?: number) => <PRow x={540} y={385} center={1000} size={80} parts={[[tex, s]]} out={out} />;
  const clicks = [st[1], st[1] + 2 * per, st[2], st[3], st[4]];
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      {clicks.map((t, i) => <Sfx key={i} at={t} src={SFX.click} volume={0.25} />)}
      <Sfx at={a(3, 0.62)} src={SFX.whoosh} volume={0.2} />
      <PRow x={540} y={385} center={1000} size={80} parts={[['1', 3]]} out={st[1]} />
      {row(`1 + 3 = ${tP('4')}`, st[1] + 2 * per, st[2])}
      {row(`1 + 3 + 5 = ${tP('9')}`, st[2] + 4 * per, st[3])}
      {row(`1 + \\cdots + 7 = ${tP('16')}`, st[3] + 6 * per, st[4] - 4)}
      <PRow x={540} y={385} center={1000} size={80} parts={[[`1 + 3 + 5 + 7 + 9`, st[4] + 2 * per], [`= ${tP('25')}`, a(3, 0.84)]]} />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: `${OX + 2.5 * OU}px ${OY - 2 * OU}px` }}>
        <Stage>
          <OFig ox={OX} oy={OY} u={OU} layers={5} appear={appear} split={split} splitK={5} />
          <HBrace x0={OX} x1={OX + side * OU} y={OY - side * OU - 12} color={C.ink} />
          <T x={OX + 4.5 * OU} y={OY - 2 * OU} t="4" color={C.violet} size={72} o={lab(0.28) * (1 - nn)} halo={false} />
          <T x={OX + 1.5 * OU} y={OY - 4.5 * OU} t="4" color={C.violet} size={72} o={lab(0.15) * (1 - nn)} halo={false} />
          <T x={OX + 4.5 * OU} y={OY - 4.5 * OU} t="1" color={C.ink} size={72} o={lab(0.42) * (1 - nn)} halo={false} />
        </Stage>
        <TexAt x={OX + (side * OU) / 2} y={OY - side * OU - 70} tex={`${side} \\times ${side}`} size={64} />
      </div>
    </>
  );
};

// ---- use: Example 1 (band between the 100-square and the 50-square) ----
const UX = 290;
const UY = 1260;
const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const hit = a(1, 0.8);
  const pop = Math.min(1, Math.max(0, (f - hit) / 8));
  const greyOut = F(f, a(1, 0.45), 14);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={a(1, 0.97)} />
      <TexAt x={540} y={355} tex="101 + 103 + \cdots + 199" size={64} color={C.muted} o={F(f, 4, 8)} />
      <PRow x={540} y={420} center={1000} size={80} parts={[[`100^2`, a(1, 0.1)], [`- 50^2`, a(1, 0.38)]]} />
      <Stage>
        <rect x={UX} y={UY - 500} width={500} height={500} fill="rgba(245,159,10,0.3)" stroke={C.amber} strokeWidth={5} opacity={F(f, 6, 14)} />
        <rect x={UX} y={UY - 250} width={250} height={250} fill={`rgba(100,116,139,${0.55 * (1 - greyOut)})`} stroke={SLATE} strokeWidth={4} opacity={F(f, a(1, 0.3), 12)} />
        <rect x={UX + 2} y={UY - 248} width={246} height={246} fill={`rgba(246,247,251,${greyOut})`} stroke={C.amber} strokeWidth={4 * greyOut} opacity={F(f, a(1, 0.3), 12)} />
        <HBrace x0={UX} x1={UX + 500} y={UY - 512} color={C.ink} o={F(f, a(0, 0.5), 10)} />
      </Stage>
      <TexAt x={UX + 250} y={UY - 575} tex="100" size={64} o={F(f, a(0, 0.5), 10)} />
      <TexAt x={UX + 125} y={UY - 125} tex="50" size={64} color={SLATE} o={F(f, a(1, 0.3), 12) * (1 - greyOut)} />
      {pop > 0 && (
        <div style={{ position: 'absolute', left: UX + 250, width: 250, top: UY - 500 + 80, display: 'flex', justifyContent: 'center', transform: `scale(${0.6 + 0.4 * pop})`, opacity: pop }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 40, padding: '2px 30px', fontSize: 84, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>7500</div>
        </div>
      )}
      <Confetti x={UX + 380} y={UY - 380} start={hit + 4} seed={7} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Header />
      <Row0 />
      <Block0 />
      <div style={{ opacity: 1 - ease(f, scene.frames - 14, 8) }}>
        <CtaPill start={at(scene, 0)} y={1515} text="练习更多题，就在 vantee.ai" />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 10 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;

void [tN];
