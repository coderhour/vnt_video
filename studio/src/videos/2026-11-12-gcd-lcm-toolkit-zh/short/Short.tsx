import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { ZH_FONT } from '../../../lib/fonts';
import { Confetti } from '../../../lib/ui';
import { E1_CUTS, F, R_CUTS, R_H, R_LEFTS, R_TILES3, R_W, RectFig, type TileSet } from '../fig';
import { AMB, BLU, CEq, Chime, GRN, SLUG, VIO, rv, tA, tB, tG, tR } from '../parts';

export { SLUG };

// Formula short: hook (Figure R + the formula) -> proof (cut squares, tiles never change) -> use (Example 1, GCD only) -> reveal (= frame 0).
// Every number comes from the long video (verify.py: 21, 6, 15, 9, 3; 1309, 1001, 308, 924, 77).

const FORM = `${tG()}(${tA()}, ${tB()}) = ${tG()}(${tR('a - b')}, ${tB()})`;
const OX = 110;
const OY = 760;
const K = 42;
const NONE = [1e9, 1e9, 1e9, 1e9];

const Header: React.FC<{ formula?: boolean }> = ({ formula = true }) => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 10 · 核心公式</div>
    </div>
    {formula && (
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
        <Tex tex={FORM} size={60} />
      </div>
    )}
  </>
);

const Title: React.FC = () => (
  <div style={{ position: 'absolute', left: 60, width: 960, top: 520, textAlign: 'center', fontSize: 58, whiteSpace: 'nowrap', fontWeight: 900, lineHeight: 1.15 }}>
    为什么切正方形，能找到<span style={{ color: GRN }}>最大公因数</span>？
  </div>
);

const Fig0: React.FC = () => (
  <Stage>
    <RectFig ox={OX} oy={OY} k={K} w={21} h={6} cuts={R_CUTS} cutAt={NONE} wl={R_W} hl={R_H} lefts={R_LEFTS} labSize={60} />
  </Stage>
);

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <Title />
    <PushIn frames={scene.frames} origin="540px 900px">
      <Fig0 />
    </PushIn>
  </>
);

// ---- proof ----
const Readout: React.FC<{ items: { t: number; text: string; color?: string }[] }> = ({ items }) => {
  const f = useCurrentFrame();
  let cur = items[0];
  items.forEach((it) => {
    if (f >= it.t) cur = it;
  });
  const s = f < 2 ? 1 : 0.9 + 0.1 * pop(f, cur.t);
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 520, display: 'flex', justifyContent: 'center' }}>
      <div style={{ transform: `scale(${s})`, background: cur.color ?? C.violet, color: '#fff', borderRadius: 999, padding: '6px 56px', fontSize: 88, fontWeight: 900, whiteSpace: 'nowrap' }}>{cur.text}</div>
    </div>
  );
};

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c1 = at(scene, 1, 0.1);
  const c2 = at(scene, 2, 0.22);
  const c3 = at(scene, 2, 0.5);
  const c4 = at(scene, 2, 0.75);
  const rst = at(scene, 3, 0.1);
  const lastT = at(scene, 4, 0.4);
  const sets: TileSet[] = [{ tiles: R_TILES3, at: at(scene, 0, 0.35), step: 2, pulse: [at(scene, 3, 0.5), at(scene, 3, 0.9)] }];
  const zoom = 1 + 0.08 * (F(f, at(scene, 4, 0.05), 14));
  const tilePx = (u: number, v: number): [number, number] => [OX + u * K, OY + v * K];
  const [gx, gy] = tilePx(18, 3);
  const glow = F(f, lastT, 10);
  const sw = (t: number) => <Sfx key={t} at={t} src={SFX.click} volume={0.25} />;
  const items = [
    { t: 0, text: '21 × 6' },
    { t: c1 + 8, text: '15 × 6' },
    { t: c2 + 8, text: '9 × 6' },
    { t: c3 + 8, text: '3 × 6' },
    { t: c4 + 8, text: '3 × 3' },
    { t: rst + 6, text: '同样的瓷砖能铺满', color: GRN },
    { t: at(scene, 4, 0.45), text: '最大公因数 = 3', color: C.green },
  ];
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      {[c1, c3].map(sw)}
      <Sfx at={rst} src={SFX.whoosh} volume={0.2} />
      <Header />
      <Readout items={items} />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: `540px ${gy + (3 * K) / 2}px` }}>
        <Stage>
          <RectFig ox={OX} oy={OY} k={K} w={21} h={6} cuts={R_CUTS} cutAt={[c1, c2, c3, c4]} lift={K} restoreAt={rst} tileSets={sets} wl={R_W} hl={R_H} hlFade={c4} lefts={R_LEFTS} labSize={60} />
          {glow > 0 && <rect x={gx + 2} y={gy + 2} width={3 * K - 4} height={3 * K - 4} rx={5} fill={`rgba(12,194,129,${0.35 * glow})`} stroke={GRN} strokeWidth={4 + 6 * glow} style={{ filter: `drop-shadow(0 0 ${18 * glow}px rgba(12,194,129,0.9))` }} />}
        </Stage>
      </div>
    </>
  );
};

// ---- use: Example 1 (GCD only) ----
const EX = 190;
const EY = 640;
const EK = 0.45;

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cut = [at(scene, 0, 0.62), at(scene, 1, 0.2), at(scene, 1, 0.4), at(scene, 1, 0.6)];
  const hit = at(scene, 2, 0.88);
  const labAt = [at(scene, 0, 0.8), 1e9, 1e9, at(scene, 1, 0.88)];
  const sets: TileSet[] = [{ tiles: [0, 1, 2, 3].map((i) => ({ x: 1001 + 77 * i, y: 924, s: 77, cut: -1 })), at: at(scene, 2, 0.08), step: 8 }];
  const zoom = 1 + 0.08 * (F(f, at(scene, 2, 0.05), 14) - F(f, at(scene, 2, 0.8), 14));
  const lab = pop(f, hit);
  const px = EX + 1155 * EK;
  const py = EY + 962 * EK;
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      {cut.map((t, i) => (i % 2 === 0 ? <Sfx key={i} at={t} src={SFX.click} volume={0.25} /> : null))}
      <Sfx at={at(scene, 2, 0.05)} src={SFX.whoosh} volume={0.2} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={at(scene, 2, 0.97)} />
      <Header formula={false} />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: `540px ${py}px` }}>
        <Stage>
          <RectFig ox={EX} oy={EY} k={EK} w={1309} h={1001} cuts={E1_CUTS} cutAt={cut} labAt={labAt} lefts={[{ text: '308', color: VIO }, { text: '', color: VIO }, { text: '', color: VIO }, { text: '77', color: VIO }]} glow={hit} tileSets={sets} wl={{ text: '1309', color: BLU }} hl={{ text: '1001', color: AMB }} labSize={54} />
        </Stage>
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 380, height: 260, background: C.bg }} />
      <CEq y={390} x0={0} w={1080} start={at(scene, 0, 0.75)} tex={`1309 - 1001 = ${rv(f, at(scene, 0, 0.78), '#7b61ff', '308')}`} size={70} />
      <CEq y={480} x0={0} w={1080} start={at(scene, 1, 0.5)} tex={`1001 - 3 \\times 308 = ${rv(f, at(scene, 1, 0.86), '#7b61ff', '77')}`} size={70} />
      <CEq y={570} x0={0} w={1080} start={at(scene, 2, 0.2)} tex={`4 \\times 77 = 308`} size={70} />
      {lab > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 900, top: 800, display: 'flex', justifyContent: 'center', transform: `scale(${lab})`, opacity: Math.min(1, lab * 2) }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 40, padding: '4px 50px', fontSize: 100, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>最大公因数 = 77</div>
        </div>
      )}
      <Confetti x={450} y={870} start={hit + 4} seed={5} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Header />
      <Title />
      <Fig0 />
      <div style={{ opacity: 1 - ease(f, scene.frames - 14, 10) }}>
        <CtaPill start={at(scene, 0)} y={1515} text="练习更多题，就在 vantee.ai" />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 10 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;
void [tR];
