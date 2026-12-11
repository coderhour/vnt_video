import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { ZH_FONT } from '../../../lib/fonts';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { BLU, CATC, Chime, IsoCubes, SHADES, SLUG, TEAL, mkProj, paintCount, visibleEdges, type CubeFill } from '../parts';

export { SLUG };

// Formula short, ~40 s: hook (5x5x5 cube, how many get no paint?) -> proof (8 + 36 + 54 + 27 = 125, n-2) -> use (6x6x6, two painted faces: 12 x 4 = 48) -> reveal (= frame 0).
// Every number is in the long video's verify.py (5-cube: 8, 36, 54, 27, 125; 6-cube edges: 12 x 4 = 48).

const T = {
  badge: 'AMC 8 · 核心公式',
  q: '有多少个一点颜色都没有？',
  qSize: 76,
  faces: (c: number) => `${c}个面`,
  l3: '角',
  l2: '棱',
  l1: '面的中间',
  l0: '里面',
  key: '每个3其实是 n − 2！',
  two: '2个面有颜色',
};
const Header: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>{T.badge}</div>
  </div>
);

const P5 = mkProj(5, 5, 5, 58, 540, 1030); // proof + reveal cube
const H5 = mkProj(5, 5, 5, 80, 540, 900); // hook / reveal cube
const P6 = mkProj(6, 6, 6, 50, 540, 1030);
const cornerIdx = (i: number, j: number, k: number) => (i > 0 ? 4 : 0) + (j > 0 ? 2 : 0) + (k > 0 ? 1 : 0);
const E5 = visibleEdges(5);
const E6 = visibleEdges(6);
const edgeIdx = (E: ReturnType<typeof visibleEdges>, i: number, j: number, k: number) => E.findIndex((e) => e.cubes.some((c) => c[0] === i && c[1] === j && c[2] === k));

const Fade: React.FC<{ start: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ start, children, style }) => {
  const f = useCurrentFrame();
  const q = ease(f, start, 10);
  if (q <= 0) return null;
  return <div style={{ position: 'absolute', opacity: q, transform: `translateY(${(1 - q) * 14}px)`, ...style }}>{children}</div>;
};

const Title: React.FC<{ text: string; top: number; size: number }> = ({ text, top, size }) => (
  <div style={{ position: 'absolute', left: 40, width: 1000, top, textAlign: 'center', fontSize: size, fontWeight: 900, color: C.ink, lineHeight: 1.1 }}>{text}</div>
);

// ---------------------------------------------------------------------------------
const Fig0: React.FC = () => (
  <>
    <Title text={T.q} top={395} size={T.qSize} />
    <Stage>
      <IsoCubes p={H5} n={5} sw={3} />
    </Stage>
  </>
);

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <PushIn frames={scene.frames} origin="540px 800px">
      <Fig0 />
    </PushIn>
  </>
);

// ---------------------------------------------------------------------------------
const Row: React.FC<{ cat: number; y: number; start: number; tex: string; label: string }> = ({ cat, y, start, tex, label }) => (
  <Fade start={start} style={{ left: 60, top: y, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>
    <div style={{ background: CATC[cat], color: cat === 0 ? C.ink : '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 44, fontWeight: 900, minWidth: 190, textAlign: 'center' }}>{T.faces(cat)}</div>
    <Tex tex={tex} size={58} />
    <span style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>{label}</span>
  </Fade>
);

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: number) => at(scene, i, t);
  const t3 = w(0, 0.55);
  const t2 = w(1, 0.25);
  const t1 = w(2, 0.25);
  const tIn = w(3, 0.08);
  const shell = 1 - 0.8 * ease(f, tIn, 14);
  const fill = (i: number, j: number, k: number): CubeFill => {
    const c = paintCount(5, i, j, k);
    let t: number | undefined;
    if (c === 3) t = i + j + k === 0 ? undefined : t3 + (cornerIdx(i, j, k) - 1) * 6;
    else if (c === 2) {
      const e = edgeIdx(E5, i, j, k);
      t = e < 0 ? undefined : t2 + e * 7;
    } else if (c === 1) t = t1 + (k === 4 ? 0 : j === 4 ? 1 : 2) * 22;
    return t === undefined ? undefined : { s: SHADES[c], o: ease(f, t, 8) };
  };
  const inner = ease(f, tIn, 12);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={t3} src={SFX.click} volume={0.3} />
      <Sfx at={t2} src={SFX.click} volume={0.3} />
      <Sfx at={t1} src={SFX.click} volume={0.3} />
      <Sfx at={tIn} src={SFX.whoosh} volume={0.25} />
      <Sfx at={w(3, 0.55)} src={SFX.click} volume={0.3} />
      <Stage>
        <IsoCubes p={P5} n={5} fill={fill} opacity={shell} />
        {inner > 0 && <IsoCubes p={P5} n={5} present={(i, j, k) => paintCount(5, i, j, k) === 0} fill={() => ({ s: SHADES[0], o: 1 })} opacity={inner} />}
      </Stage>
      <Row cat={3} y={335} start={t3} tex="8" label={T.l3} />
      <Row cat={2} y={411} start={t2} tex="12 \times 3 = 36" label={T.l2} />
      <Row cat={1} y={487} start={t1} tex="6 \times 9 = 54" label={T.l1} />
      <Row cat={0} y={563} start={tIn + 6} tex="3^3 = 27" label={T.l0} />
      <Fade start={w(3, 0.55)} style={{ left: 0, width: 1080, top: 646, textAlign: 'center', fontSize: 50, fontWeight: 900, color: TEAL }}>
        {T.key}
      </Fade>
    </>
  );
};

// ---------------------------------------------------------------------------------
const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: number) => at(scene, i, t);
  const hit = w(1, 0.9);
  const t0 = w(0, 0.45);
  const fill = (i: number, j: number, k: number): CubeFill => {
    if (paintCount(6, i, j, k) !== 2) return undefined;
    const e = edgeIdx(E6, i, j, k);
    return e < 0 ? undefined : { s: SHADES[2], o: ease(f, t0 + e * 7, 8) };
  };
  const swap = ease(f, w(1, 0.5), 8);
  const a = ease(f, hit, 10);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={t0} src={SFX.click} volume={0.3} />
      <Sfx at={w(1, 0.5)} src={SFX.click} volume={0.3} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={w(1, 0.97)} />
      <Fade start={0} style={{ left: 0, width: 1080, top: 330, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' }}>
        <Tex tex="6 \times 6 \times 6" size={78} />
        <div style={{ background: BLU, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: 46, fontWeight: 900 }}>{T.two}</div>
      </Fade>
      <Fade start={w(1, 0.1)} style={{ left: 0, width: 1080, top: 470, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
        <div style={{ position: 'relative' }}>
          <div style={{ opacity: 1 - swap }}>
            <Tex tex="12 \times (6 - 2)" size={96} />
          </div>
          <div style={{ opacity: swap, position: 'absolute', left: 0, right: 0, top: 0, display: 'flex', justifyContent: 'center' }}>
            <Tex tex="12 \times 4" size={96} />
          </div>
        </div>
      </Fade>
      <Stage>
        <IsoCubes p={P6} n={6} fill={fill} sw={2.2} />
      </Stage>
      {a > 0 && (
        <div style={{ position: 'absolute', left: 830 - 105, top: 620 - 105, width: 210, height: 210, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${pop(f, hit)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          48
        </div>
      )}
      <Confetti x={830} y={620} start={hit + 8} seed={5} />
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
      <div style={{ opacity: 1 - ease(f, scene.frames - 12, 8) }}>
        <CtaPill start={at(scene, 0)} y={1565} text="练习更多题，就在 vantee.ai" />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 8 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;
