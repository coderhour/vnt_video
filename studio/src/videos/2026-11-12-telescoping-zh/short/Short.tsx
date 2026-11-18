import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { ZH_FONT } from '../../../lib/fonts';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { Brace, Chain, CRow, Chip, F, Lab, PALE, Spyglass, type TileS } from '../kit';
import { AMB, Chime, SLUG, VIO, cl, tG } from '../parts';

export { SLUG };

// Formula short, ~39 s: hook (the formula as a question + an empty 6-cell strip) -> proof (strip k = 2, then four dominoes cancel)
// -> use (Example 1: 1/4 - 1/20 = 1/5) -> reveal (= frame 0). Every number comes from the long video (verify.py).

const vi = (s: string) => cl('#7b61ff', s);
const am = (s: string) => cl('#f59f0a', s);
const CARD = `\\dfrac{1}{${vi('2')}\\cdot${am('3')}}=${vi('\\dfrac12')}-${am('\\dfrac13')}`;

// strip: 6 cells of 140 px, 840 px wide, centred
const SX = 120;
const CW = 140;
const SY = 760;
const SH = 140;

const Header: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <div style={{ opacity: o }}>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 10 · 核心公式</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>
      <span style={{ fontSize: 80, fontWeight: 900, color: C.ink }}>为什么</span>
      <Tex tex={CARD} size={84} />
      <span style={{ fontSize: 80, fontWeight: 900, color: C.ink }}>？</span>
    </div>
  </div>
);

const EmptyStrip: React.FC = () => (
  <Stage>
    <rect x={SX} y={SY} width={6 * CW} height={SH} fill={PALE} stroke="#333" strokeWidth={4} />
    {[1, 2, 3, 4, 5].map((i) => <line key={i} x1={SX + i * CW} x2={SX + i * CW} y1={SY} y2={SY + SH} stroke="#333" strokeWidth={3} />)}
  </Stage>
);

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <PushIn frames={scene.frames} origin="540px 830px">
      <EmptyStrip />
    </PushIn>
  </>
);

// ---------------- proof ----------------
const TW = 340;
const TH = 165;
const STEP = 172;
const X0 = 40;
const Y0 = 400;
const FR = ['\\dfrac12', '\\dfrac16', '\\dfrac1{12}', '\\dfrac1{20}'];
const T4: [string, string][] = [['1', '-\\dfrac12'], ['\\dfrac12', '-\\dfrac13'], ['\\dfrac13', '-\\dfrac14'], ['\\dfrac14', '-\\dfrac15']];

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2, 0);
  const strip = 1 - F(f, L2, 10);
  const bV = F(f, at(scene, 0, 0.4), 14);
  const bA = F(f, at(scene, 0, 0.72), 14);
  const gap = F(f, at(scene, 1, 0.1), 10);
  const zoom = 1 + 0.2 * (F(f, at(scene, 1, 0.04), 14) - F(f, at(scene, 1, 0.55), 14));
  const pulse = 1 + 0.1 * Math.sin(Math.min(1, Math.max(0, (f - at(scene, 1, 0.1)) / 20)) * Math.PI);
  // dominoes
  const tIn = [0, 1, 2, 3].map((i) => at(scene, 2, 0.14 + 0.15 * i));
  const cancels = [at(scene, 3, 0.05), at(scene, 3, 0.22), at(scene, 3, 0.38)];
  const sv0 = at(scene, 3, 0.56);
  const sv3 = at(scene, 3, 0.7);
  const tiles: TileS[] = T4.map((t, i) => ({
    shell: tIn[i],
    plus: { tex: t[0], show: tIn[i] + 4, cancel: i > 0 ? cancels[i - 1] : undefined, ring: i === 0 ? sv0 : undefined },
    minus: { tex: t[1], show: tIn[i] + 8, cancel: i < 3 ? cancels[i] : undefined, ring: i === 3 ? sv3 : undefined },
  }));
  const sg = F(f, at(scene, 3, 0.74), 22);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      {tIn.map((t, i) => <Sfx key={`t${i}`} at={t} src={SFX.click} volume={0.2} />)}
      {cancels.map((t, i) => <Sfx key={`c${i}`} at={t} src={SFX.click} volume={0.28} />)}
      <Sfx at={at(scene, 1, 0.04)} src={SFX.whoosh} volume={0.2} />
      <Sfx at={at(scene, 3, 0.7) - 31} src={SFX.riser} volume={0.25} />
      <Chime at={at(scene, 3, 0.9)} />
      {/* strip, k = 2 */}
      <div style={{ opacity: strip }}>
        <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '470px 865px' }}>
          <Stage>
            <rect x={SX} y={SY} width={6 * CW} height={SH} fill={PALE} />
            <rect x={SX} y={SY} width={3 * CW * bV} height={SH / 2} fill="rgba(123,97,255,0.5)" />
            <rect x={SX} y={SY + SH / 2} width={2 * CW * bA} height={SH / 2} fill="rgba(245,159,10,0.5)" />
            <rect x={SX + 2 * CW} y={SY + SH / 2} width={CW} height={SH / 2} fill={C.green} opacity={0.95 * gap} transform={`translate(${SX + 2.5 * CW} ${SY + 1.5 * (SH / 2)}) scale(${pulse}) translate(${-(SX + 2.5 * CW)} ${-(SY + 1.5 * (SH / 2))})`} />
            {[1, 2, 3, 4, 5].map((i) => <line key={i} x1={SX + i * CW} x2={SX + i * CW} y1={SY} y2={SY + SH} stroke="#333" strokeWidth={3} />)}
            <rect x={SX} y={SY} width={6 * CW} height={SH} fill="none" stroke="#333" strokeWidth={4} />
            <Brace x0={SX} x1={SX + 3 * CW} y={SY - 26} dir={-1} color={VIO} o={bV} p={bV} />
            <Brace x0={SX} x1={SX + 2 * CW} y={SY + SH + 26} dir={1} color={AMB} o={bA} p={bA} />
          </Stage>
          <Lab x={SX + 1.5 * CW} y={640} start={at(scene, 0, 0.42)} tex="\dfrac12 = 3\text{ 格}" size={60} color={VIO} />
          <Lab x={SX + CW} y={1000} start={at(scene, 0, 0.74)} tex="\dfrac13 = 2\text{ 格}" size={60} color={AMB} />
        </div>
        <Chip x={800} y={620} start={at(scene, 1, 0.6)} color={C.green} size={40} center>相差 1 → 1 格</Chip>
        <CRow
          y={1110}
          size={80}
          cx={540}
          w={1080}
          toks={[
            { tex: `${vi('\\dfrac12')}-${am('\\dfrac13')}`, at: at(scene, 1, 0.12) },
            { tex: '=\\dfrac16', at: at(scene, 1, 0.3), color: C.green, pop: true },
          ]}
        />
      </div>
      {/* dominoes */}
      {T4.map((_, i) => {
        const x = X0 + (TW / 2) * i;
        const y = Y0 + STEP * i;
        return (
          <div key={i}>
            <Chain g={{ cx: x + TW / 2, y, tw: TW, th: TH, gaps: [] }} tiles={[tiles[i]]} size={61} />
            <Lab x={i === 0 ? x + TW + 90 : x - 82} y={y + TH / 2} start={tIn[i]} tex={i === 0 ? `=${FR[i]}` : `${FR[i]}=`} size={52} />
          </div>
        );
      })}
      <CRow
        y={1100}
        size={72}
        cx={540}
        w={1080}
        toks={[
          { tex: `${tG('1')}-${tG('\\dfrac15')}`, at: at(scene, 3, 0.62) },
          { tex: '=\\dfrac45', at: at(scene, 3, 0.88), color: C.green, pop: true },
        ]}
      />
      <Spyglass x={790} y={1120} p={sg} o={F(f, at(scene, 3, 0.74), 8)} />
    </>
  );
};

// ---------------- use: Example 1 ----------------
const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = at(scene, 1, 0.76);
  const lab = pop(f, hit);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={at(scene, 1, 0.97)} />
      <CRow
        y={400}
        size={66}
        cx={540}
        w={1080}
        toks={[
          { tex: '\\dfrac{1}{4\\cdot5}', at: at(scene, 0, 0.1) },
          { tex: '+\\cdots+', at: at(scene, 0, 0.45) },
          { tex: '\\dfrac{1}{19\\cdot20}', at: at(scene, 0, 0.62) },
        ]}
      />
      <CRow
        y={610}
        size={84}
        cx={540}
        w={1080}
        toks={[
          { tex: '=', at: at(scene, 1, 0.04) },
          { tex: `${tG('\\dfrac14')}`, at: at(scene, 1, 0.08) },
          { tex: `-${tG('\\dfrac1{20}')}`, at: at(scene, 1, 0.42) },
        ]}
      />
      {lab > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 880, display: 'flex', justifyContent: 'center', transform: `scale(${lab})`, opacity: Math.min(1, lab * 2) }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 60, padding: '18px 70px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
            <Tex tex="\dfrac15" size={110} color="#fff" />
          </div>
        </div>
      )}
      <Confetti x={540} y={1000} start={hit + 4} seed={12} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Header />
      <EmptyStrip />
      <div style={{ opacity: 1 - ease(f, scene.frames - 18, 10) }}>
        <CtaPill start={at(scene, 0)} y={1515} text="练习更多题，就在 vantee.ai" />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 10 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;
