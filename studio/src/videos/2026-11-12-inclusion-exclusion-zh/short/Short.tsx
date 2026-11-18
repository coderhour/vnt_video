import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import type { Pt } from '../../../lib/grid';
import { Stage } from '../../../lib/grid';
import { ZH_FONT } from '../../../lib/fonts';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { AMB, BLU, Chime, FORMULA, GRN, SLUG, VIO, tA, tB, tBoth, tU, view } from '../parts';
import { GridG } from '../s2';
import { Chip, Ctr, Row } from '../ui2';
import { DOTS_U, Venn, inCat, inDog, isBoth, type DotSt, type Ring } from '../venn';

export { SLUG };

// Formula short, ~37 s: hook (the Venn + the formula) -> proof (stickers, peel five) -> use (Example 1 only) -> reveal (= frame 0).
// Every number comes from the long video (verify.py: 20, 15, 35, 30, 5; 15, 6, 3, 18).

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const KS = 78;
const MS = view(555, 900, KS);
const FORM_Y = 290;

const Header: React.FC<{ glow?: number; dim?: number }> = ({ glow = 0, dim = 1 }) => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: FORM_Y, display: 'flex', justifyContent: 'center', opacity: dim }}>
      <div style={{ background: C.card, borderRadius: 32, padding: '10px 34px', whiteSpace: 'nowrap', boxShadow: `0 8px ${30 + 40 * glow}px rgba(${glow > 0 ? '12,194,129' : '30,40,80'},${0.1 + 0.5 * glow})`, outline: glow > 0 ? `${6 * glow}px solid ${GRN}` : 'none', transform: `scale(${1 + 0.04 * glow})` }}>
        <Tex tex={FORMULA} size={72} />
      </div>
    </div>
  </>
);

const Fig0: React.FC = () => (
  <Stage>
    <Venn m={MS} k={KS} uid="s0" names={1} nameSize={52} />
  </Stage>
);

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <Chip x={540} y={425} start={-20} color={C.red} size={56}>20 + 15 = 35 ?</Chip>
    <PushIn frames={scene.frames} origin="540px 900px">
      <Fig0 />
    </PushIn>
  </>
);

const ring = (f: number, s: number) => ease(f, s, 4);

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const bT = L(0, 0.3);
  const aT = L(0, 0.72);
  const cen = MS([0.2, 0]);
  const Z = 1.4;
  const zoom = F(f, L(1, 0.05), 14) * (1 - F(f, L(3, 0.0), 12));
  const peelT = (j: number) => L(2, 0.06) + j * 14;
  const out3 = L(2, 0.0);
  const dots = (i: number): DotSt => {
    const z = isBoth(i) ? 1 + (Z - 1) * zoom : 1;
    const p0 = MS(DOTS_U[i]);
    const p: Pt = isBoth(i) ? [cen[0] + (p0[0] - cen[0]) * z, cen[1] + (p0[1] - cen[1]) * z] : p0;
    const rings: Ring[] = [];
    if (inDog(i)) rings.push({ u: 0.27, color: BLU, o: ring(f, bT + i * 3) });
    if (inCat(i)) {
      const j = i - 15;
      let o = ring(f, aT + j * 3);
      if (isBoth(i)) o *= 1 - F(f, peelT(j), 6);
      rings.push({ u: inDog(i) ? 0.34 : 0.27, color: AMB, o });
    }
    return { p, s: z, rings, glow: isBoth(i) ? zoom * 0.7 : 0 };
  };
  const nBlue = f < bT ? 0 : Math.min(20, Math.floor((f - bT) / 3) + 1);
  const nAmb = f < aT ? 0 : Math.min(15, Math.floor((f - aT) / 3) + 1);
  const chipTo: Pt = [250, 520];
  const flying = [0, 1, 2, 3, 4].map((j) => {
    const p0 = MS(DOTS_U[15 + j]);
    const p: Pt = [cen[0] + (p0[0] - cen[0]) * Z, cen[1] + (p0[1] - cen[1]) * Z];
    const e = F(f, peelT(j) + 2, 22);
    if (f < peelT(j) + 2) return null;
    const q: Pt = [p[0] + (chipTo[0] - p[0]) * e, p[1] + (chipTo[1] - p[1]) * e];
    return <circle key={j} cx={q[0]} cy={q[1]} r={0.34 * KS * Z * (1 - 0.6 * e)} fill="none" stroke={AMB} strokeWidth={5} opacity={1 - e} />;
  });
  const peeled = [0, 1, 2, 3, 4].filter((j) => f >= peelT(j) + 20).length;
  const glow = F(f, L(3, 0.3), 10) * (0.6 + 0.4 * Math.sin((f - L(3, 0.3)) / 5));
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      {[0, 1, 2, 3, 4].map((j) => <Sfx key={j} at={peelT(j)} src={SFX.click} volume={0.3} />)}
      <Sfx at={L(3, 0.3)} src={SFX.whoosh} volume={0.2} />
      <Header glow={Math.max(0, glow)} dim={1} />
      <Stage>
        <Venn m={MS} k={KS} uid="sp" names={1} nameSize={52} dots={dots} lens={0.3 * zoom} />
        {flying}
      </Stage>
      {nBlue > 0 && <Chip x={290} y={425} start={bT - 2} out={out3} color={BLU} size={54}>蓝色 {nBlue}</Chip>}
      {nAmb > 0 && <Chip x={760} y={425} start={aT - 2} out={out3} color={AMB} size={54}>黄色 {nAmb}</Chip>}
      <Chip x={cen[0]} y={610} start={L(1, 0.1)} out={out3} color={VIO} size={54} popIn>每人 2 张</Chip>
      <Chip x={chipTo[0]} y={470} start={peelT(0)} out={L(3, 0.0)} color={C.red} size={60} popIn>−{peeled || 1}</Chip>
      <Row x={700} y={470} start={L(2, 0.55)} out={L(3, 0.0)} tex={`35 - 5 = ${tU('30')}`} size={72} />
    </>
  );
};

// ---- use: Example 1 (the only example the short uses) ----
const GX = 60;
const GY = 430;
const CW = 96;

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const evenCols = [1, 3, 5, 7, 9];
  const blue = Array.from({ length: 10 }, (_, c) => {
    const i = evenCols.indexOf(c);
    return i < 0 ? 0 : F(f, L(1, 0.03 + i * 0.03), 8);
  });
  const amb = Array.from({ length: 10 }, (_, c) => (c === 4 ? F(f, L(1, 0.24), 8) : c === 9 ? F(f, L(1, 0.3), 8) : 0));
  const v9 = F(f, L(1, 0.44), 10);
  const vio = Array.from({ length: 10 }, (_, c) => (c === 9 ? v9 : 0));
  const hit = L(1, 0.9);
  const pulse = (n: number) => {
    if (n % 10 !== 0) return 0;
    const i = n / 10 - 1;
    const a = L(1, 0.46 + i * 0.04);
    return ease(f, a, 5) * (1 - ease(f, a + 6, 5));
  };
  const a18 = pop(f, hit);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={L(1, 0.97)} />
      <Chip x={290} y={310} start={L(0, 0.55)} color={BLU} size={54}>A = 偶数</Chip>
      <Chip x={770} y={310} start={L(0, 0.8)} color={AMB} size={54}>B = 5 的倍数</Chip>
      <Stage>
        <GridG appear={(n) => F(f, 4 + n * 1.5, 8)} blue={blue} amb={amb} vio={vio} pulse={pulse} x={GX} y={GY} cw={CW} ns={44} />
      </Stage>
      <Chip x={290} y={750} start={L(1, 0.12)} color={BLU} size={54}>A = 15</Chip>
      <Chip x={540} y={750} start={L(1, 0.34)} color={AMB} size={54}>B = 6</Chip>
      <Chip x={790} y={750} start={L(1, 0.55)} color={VIO} size={54}>两者都 = 3</Chip>
      <Row x={540} y={850} start={L(1, 0.64)} tex={`${tA('15')} + ${tB('6')} - ${tBoth('3')}`} size={84} />
      {a18 > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 990, display: 'flex', justifyContent: 'center', transform: `scale(${a18})`, opacity: Math.min(1, a18 * 2) }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 44, padding: '4px 64px', fontSize: 140, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>18</div>
        </div>
      )}
      <Confetti x={250} y={1040} start={hit + 4} seed={7} />
      <Confetti x={830} y={1040} start={hit + 4} seed={8} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fade = 1 - F(f, scene.frames - 20, 12);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Header />
      <Chip x={540} y={425} start={-20} color={C.red} size={56}>20 + 15 = 35 ?</Chip>
      <Fig0 />
      <div style={{ opacity: fade }}>
        <CtaPill start={at(scene, 0)} y={1515} text="练习更多题，就在 vantee.ai" />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 8 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;
void [Ctr, VIO, tB];
