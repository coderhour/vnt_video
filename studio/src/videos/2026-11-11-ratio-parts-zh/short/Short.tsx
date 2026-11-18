import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { ZH_FONT } from '../../../lib/fonts';
import { Confetti } from '../../../lib/ui';
import { AF, AM, Bar, BL, BlkTags, Brace, GR, Hl, SLOTS as _S, V, VF, cloud, type Div } from '../figs';
import { CHIME, Chime, Dot, Lbl, SLUG, cl, pulse } from '../parts';

export { SLUG };

// Ratio short (~35 s, 1080×1920): hook (uncut bars + "?") → proof (cut, pour the kids in, 15, gap, formula)
// → use (Example 1: 120 dollars, 1 : 2 : 5) → reveal (same figure as frame 0, CTA pill). Numbers from the long video.

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const tV = (s: string) => cl('#7b61ff', s);
const tA = (s: string) => cl('#f59f0a', s);
const tG = (s: string) => cl('#0cc281', s);
const tK = (s: string) => cl('#3c83f6', s);
const FORM = `${tV('a')} = \\dfrac{${tV('m')}}{${tV('m')}+${tA('n')}}\\cdot ${tG('\\text{总数}')}`;

// Figure 1, big: block 110, bar height 110.
const X0 = 100;
const BW = 110;
const BH = 110;
const BY = 830; // boys bar top
const GY = 960; // girls bar top
const bx = (i: number) => X0 + i * BW;
const SL: [number, number][] = [[26, 30], [60, 30], [43, 55], [26, 80], [60, 80]];
void _S;

const Header: React.FC = () => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 8 · 核心公式</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 370, textAlign: 'center', fontSize: 92, fontWeight: 900, lineHeight: 1.06, whiteSpace: 'nowrap' }}>
      <div>
        <span style={{ color: C.violet }}>3</span> : <span style={{ color: C.amber }}>5</span>，<span style={{ color: C.primary }}>40</span>个孩子
      </div>
      <div>
        <span style={{ color: C.violet }}>男生</span>有几个？
      </div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 585, display: 'flex', justifyContent: 'center' }}>
      <Tex tex={FORM} size={60} />
    </div>
  </>
);

/** The uncut bars + "?" + green total brace (frame 0 and the last frame). */
const Uncut: React.FC<{ q?: number }> = ({ q = 0 }) => (
  <>
    <Bar x={X0} y={BY} w={3 * BW} h={BH} color={V} fill={VF} />
    <Bar x={X0} y={GY} w={5 * BW} h={BH} color={AM} fill={AF} />
    <Lbl p={[X0 + 165, BY - 50 - 8 * q]} text="?" color={V} size={96 + 22 * q} />
    <Brace x1={X0 + 5 * BW + 30} y1={BY} y2={GY + BH} dir="right" color={GR} />
    <Lbl p={[X0 + 5 * BW + 80, (BY + GY + BH) / 2]} text="40" color={GR} size={64} anchor="start" />
  </>
);

const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = pulse(f, at(scene, 0, 0.55), at(scene, 0, 0.85));
  return (
    <>
      <Header />
      <PushIn frames={scene.frames} origin="400px 960px">
        <Stage>
          <Uncut q={q} />
        </Stage>
      </PushIn>
    </>
  );
};

// ---------- proof ----------
const KIDS = (() => {
  const c = cloud(40, 110, 800, 1110, 1285);
  return Array.from({ length: 40 }, (_, k) => {
    const violet = k < 15;
    const j = violet ? k : k - 15;
    const g = j % 5;
    const row = Math.floor(j / 5);
    return { violet, g, order: violet ? row : 3 + row, cloud: c[k], blk: [X0 + row * BW + SL[g][0], (violet ? BY : GY) + SL[g][1]] as [number, number] };
  });
})();

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cut = [0, 1, 2, 3, 4, 5].map((i) => at(scene, 0, 0.42 + i * 0.075));
  const boysP = [0, 1].map((i) => F(f, cut[i], 12));
  const girlsP = [0, 1, 2, 3].map((i) => F(f, cut[2 + i], 12));
  const w0 = at(scene, 1, 0.06);
  const waveT = (g: number) => w0 + g * 12;
  const rowO = F(f, at(scene, 1, 0.74));
  const tagP = Array.from({ length: 8 }, (_, i) => F(f, at(scene, 1, 0.8) + i * 3, 8));
  const rev = at(scene, 2, 0.27);
  const done = F(f, rev, 8);
  const zin = F(f, at(scene, 2, 0.04), 18);
  const zout = F(f, at(scene, 2, 0.42), 18);
  const z = 1 + 0.4 * (zin - zout);
  const gapT = at(scene, 2, 0.6);
  const gapO = F(f, gapT, 10);
  const fOut = at(scene, 3, 0.0);
  const t4 = (t: number) => F(f, at(scene, 3, t), 10);
  const fo = 1 - F(f, at(scene, 3, 0.0), 8);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      {cut.map((c, i) => <Sfx key={i} at={c} src={SFX.click} volume={0.22} />)}
      {[0, 2, 4].map((g) => <Sfx key={g} at={waveT(g) + 6} src={SFX.click} volume={0.25} />)}
      <Sfx at={at(scene, 2, 0.04)} src={SFX.whoosh} volume={0.25} />
      <Sfx at={at(scene, 2, 0.42)} src={SFX.whoosh} volume={0.25} />
      <Sfx at={rev - 4} src={SFX.click} volume={0.3} />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: '265px 880px' }}>
        <Stage>
          <Bar x={X0} y={BY} w={3 * BW} h={BH} color={V} fill={VF} divs={[1, 2].map((i) => ({ x: bx(i), p: boysP[i - 1] }))} />
          <Bar x={X0} y={GY} w={5 * BW} h={BH} color={AM} fill={AF} divs={[1, 2, 3, 4].map((i) => ({ x: bx(i), p: girlsP[i - 1] }))} />
          <Hl x={bx(3)} y={GY} w={2 * BW} h={BH} color={AM} fo={0.45} o={gapO} />
          <BlkTags x0={X0} y={BY} bw={BW} n={3} text="5" ps={tagP.slice(0, 3)} size={40} />
          <BlkTags x0={X0} y={GY} bw={BW} n={5} text="5" ps={tagP.slice(3)} size={40} />
          {KIDS.map((d, k) => {
            const o = F(f, at(scene, 1, 0.0) + (k % 8) * 2, 10);
            const tb = F(f, waveT(d.g) + d.order * 2, 20);
            const px = (1 - tb) * d.cloud[0] + tb * d.blk[0];
            const py = (1 - tb) * d.cloud[1] + tb * d.blk[1];
            return <Dot key={k} p={[px, py]} color={d.violet ? V : AM} r={11} o={o} />;
          })}
          <Lbl p={[X0 + 165, BY - 58]} text="?" color={V} size={96} o={1 - done} />
          <Lbl p={[X0 + 165, BY - 58]} text="15" color={V} size={96 + 24 * (1 - done)} o={done} />
          <Hl x={X0} y={BY} w={3 * BW} h={BH} color={C.green} fo={0.25} o={pulse(f, rev, rev + 24)} />
          <Brace x1={X0 + 5 * BW + 30} y1={BY} y2={GY + BH} dir="right" color={GR} o={fo} />
          <Lbl p={[X0 + 5 * BW + 80, (BY + GY + BH) / 2]} text="40" color={GR} size={64} anchor="start" o={fo} />
        </Stage>
      </div>
      <div style={{ position: 'absolute', left: 100, top: 1115, opacity: rowO * (1 - F(f, fOut, 8)) * (1 - (zin - zout)) }}>
        <Tex tex={`${tG('40')} \\div 8 = ${tK('5')}`} size={76} />
      </div>
      <div style={{ position: 'absolute', left: 100, top: 1205, fontSize: 60, fontWeight: 900, color: C.amber, opacity: gapO * (1 - F(f, fOut, 8)), whiteSpace: 'nowrap' }}>相差 = 2 个方块 = 10</div>
      <div style={{ position: 'absolute', left: 100, top: 1110, opacity: t4(0.05) }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ opacity: t4(0.1) }}><Tex tex={tV('a')} size={92} /></span>
          <span style={{ opacity: t4(0.16) }}><Tex tex="=" size={92} /></span>
          <span style={{ opacity: t4(0.26) }}><Tex tex={`\\dfrac{${tV('m')}}{${tV('m')}+${tA('n')}}`} size={92} /></span>
          <span style={{ opacity: t4(0.46) }}><Tex tex="\cdot" size={92} /></span>
          <span style={{ opacity: t4(0.54) }}><Tex tex={tG('\\text{总数}')} size={92} /></span>
        </div>
      </div>
      <Chime at={rev + 24} />
      <div style={{ ...fadeUp(f, 0), opacity: 0 }} />
    </>
  );
};

// ---------- use: Example 1 ----------
const UX = 230;
const UB = 100;
const UH = 90;
const UY = [570, 690, 810];

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lines = at(scene, 0, 0.55);
  const dv = (n: number, off: number): Div[] => Array.from({ length: n - 1 }, (_, i) => ({ x: UX + (i + 1) * UB, p: F(f, lines + (off + i) * 5, 10) }));
  const tg = Array.from({ length: 8 }, (_, i) => F(f, at(scene, 0, 0.8) + i * 3, 8));
  const hl = F(f, at(scene, 1, 0.1));
  const hit = at(scene, 1, 0.9);
  const done = F(f, hit, 8);
  const chipPop = pop(f, hit);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 290, textAlign: 'center', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, 2) }}>
        <span style={{ color: C.primary }}>120</span>元，<Tex tex={`${tV('1')} : 2 : ${tA('5')}`} size={72} />
      </div>
      <Stage>
        <Bar x={UX} y={UY[0]} w={UB} h={UH} color={V} fill={VF} />
        <Bar x={UX} y={UY[1]} w={2 * UB} h={UH} color={C.muted} fill="rgba(138,145,160,0.18)" divs={dv(2, 1)} o={1 - 0.5 * hl} />
        <Bar x={UX} y={UY[2]} w={5 * UB} h={UH} color={AM} fill={AF} divs={dv(5, 3)} />
        <Lbl p={[UX - 16, UY[0] + 45]} text="小龙" color={V} size={46} anchor="end" />
        <Lbl p={[UX - 16, UY[1] + 45]} text="小明" color={C.muted} size={46} anchor="end" o={1 - 0.5 * hl} />
        <Lbl p={[UX - 16, UY[2] + 45]} text="小红" color={AM} size={46} anchor="end" />
        <Brace x1={UX + 5 * UB + 30} y1={UY[0]} y2={UY[2] + UH} dir="right" color={GR} />
        <Lbl p={[UX + 5 * UB + 80, UY[1] + 45]} text="120" color={GR} size={60} anchor="start" />
        <BlkTags x0={UX} y={UY[0]} bw={UB} n={1} text="15" ps={tg.slice(0, 1)} size={38} />
        <BlkTags x0={UX} y={UY[1]} bw={UB} n={2} text="15" ps={tg.slice(1, 3).map((p) => p * (1 - 0.5 * hl))} size={38} />
        <BlkTags x0={UX} y={UY[2]} bw={UB} n={5} text="15" ps={tg.slice(3)} size={38} />
        <Hl x={UX + UB} y={UY[2]} w={4 * UB} h={UH} color={AM} fo={0.35} o={hl} />
        <Lbl p={[UX + 3 * UB, UY[2] + UH + 42]} text="?" color={AM} size={64} o={hl * (1 - done)} />
      </Stage>
      <div style={{ position: 'absolute', left: 100, top: 960, ...fadeUp(f, at(scene, 0, 0.8)) }}>
        <Tex tex={`${tG('120')} \\div 8 = ${tK('15')}`} size={72} />
      </div>
      <div style={{ position: 'absolute', left: 100, top: 1060, ...fadeUp(f, at(scene, 1, 0.45)) }}>
        <Tex tex={f >= hit ? `4 \\times ${tK('15')} = 60` : `4 \\times ${tK('15')}`} size={72} />
      </div>
      <div style={{ position: 'absolute', left: 560, width: 340, top: 1010, display: 'flex', justifyContent: 'center', opacity: Math.min(1, chipPop * 2), transform: `scale(${chipPop})` }}>
        <div style={{ background: C.green, color: '#fff', borderRadius: 40, padding: '14px 40px', textAlign: 'center', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex="60" size={120} color="#fff" />
          <div style={{ fontSize: 46, fontWeight: 900, marginTop: -8 }}>元</div>
        </div>
      </div>
      <Chime at={at(scene, 1, 0.97)} />
      <Confetti x={730} y={1100} start={at(scene, 1, 0.97)} seed={5} />
    </>
  );
};

/** Same header and figure as frame 0 (clean loop), plus the CTA pill and the comment question. */
const Reveal: SceneComponent = ({ scene }) => (
  <>
    <Sfx at={0} src={SFX.whoosh} />
    <Header />
    <Stage>
      <Uncut />
    </Stage>
    <CtaPill start={at(scene, 0)} y={1150} text="练习更多题，就在 vantee.ai" />
  </>
);

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 8 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;

void [CHIME, BL];
