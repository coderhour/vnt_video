import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { ZH_FONT } from '../../../lib/fonts';
import { Confetti } from '../../../lib/ui';
import { TLabels, tintStyle } from '../common';
import { Chime, SLUG, tM, tN, tS, view } from '../parts';
import { Level, Lock, SLATE, Towers, type Mv } from '../towers';

export { SLUG };

// Formula short, ~39 s: hook (towers 3,7,4,6 + the formula) -> proof (level them, then a tower of ten) -> use (Example 1) -> reveal (= frame 0).
// Every number comes from the long video (verify.py: 3,7,4,6 -> 20 = 5 x 4; tower 10 -> mean 6; 38, 7 x 7 = 49, 11).

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const FORM = `${tS()} = ${tM('\\text{平均数}')} \\times ${tN('\\text{个数}')}`;
const T0 = [3, 7, 4, 6];
const XS4 = [0, 2, 4, 6];
const PA = view(260, 1090, 80);
const PB = view(200, 1100, 62);

const Header: React.FC = () => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 8 · 核心公式</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
      <Tex tex={FORM} size={72} />
    </div>
  </>
);

const Fig0: React.FC = () => (
  <Stage>
    <Towers m={PA} heights={T0} />
    <TLabels m={PA} xs={XS4} vals={T0} size={60} />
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

const Counter: React.FC<{ o: number }> = ({ o }) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 290, display: 'flex', justifyContent: 'center', opacity: o }}>
    <svg width={420} height={110} viewBox="0 0 420 110">
      <rect x={0} y={5} width={420} height={100} rx={50} fill={C.blue} />
      <Lock x={64} y={52} s={1.3} />
      <text x={110} y={56} dominantBaseline="central" fontFamily="inherit" fontWeight={900} fontSize={64} fill="#fff">总数 20</text>
    </svg>
  </div>
);

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 0, 0.3);
  const t2 = at(scene, 1, 0.1);
  const mvA: Mv[] = [
    { from: [1, 6], to: [0, 3], t: t1, d: 30 },
    { from: [1, 5], to: [0, 4], t: t1 + 40, d: 30 },
    { from: [3, 5], to: [2, 4], t: t2, d: 30 },
  ];
  const sw = F(f, at(scene, 3, 0.0), 10);
  const lvl = F(f, at(scene, 1, 0.75));
  const zoom = 1 + 0.4 * (F(f, at(scene, 2, 0.45), 14) - F(f, at(scene, 2, 0.8), 14));
  const tB = at(scene, 3, 0.12);
  const D = 20;
  const mvB: Mv[] = [9, 8, 7, 6].map((j, i) => ({ from: [4, j] as [number, number], to: [i, 5] as [number, number], t: tB + i * 22, d: D, tint: 'amber' as const }));
  const lv = 5 + F(f, tB + 4 * 22 + 4, 18);
  const rowsOut = 1 - F(f, at(scene, 3, 0.0), 10);
  const row = (y: number, tex: string, s: number) => (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: F(f, s, 10) * rowsOut }}>
      <Tex tex={tex} size={80} />
    </div>
  );
  const flashAll = (i: number) => tintStyle(C.blue, 0 * i);
  void flashAll;
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      {[t1, t1 + 40, t2].map((t, i) => <Sfx key={i} at={t} src={SFX.click} volume={0.25} />)}
      <Sfx at={at(scene, 2, 0.45)} src={SFX.whoosh} volume={0.2} />
      {[0, 2].map((i) => <Sfx key={`b${i}`} at={tB + i * 22} src={SFX.click} volume={0.25} />)}
      <Counter o={F(f, t1 - 4, 10) * (1 - F(f, at(scene, 2, 0.0), 8))} />
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - sw, transform: `scale(${zoom})`, transformOrigin: `${PA([3.5, 5])[0]}px ${PA([3.5, 5])[1]}px` }}>
        <Stage>
          <Towers m={PA} heights={T0} moves={mvA} />
          <Level m={PA} y={5} x0={-0.4} x1={7.4} o={lvl} w={5} />
        </Stage>
        <Stage>
          <TLabels m={PA} xs={XS4} vals={[f >= t1 + 70 ? 5 : f >= t1 + 30 ? 4 : 3, f >= t1 + 70 ? 5 : f >= t1 + 30 ? 6 : 7, f >= t2 + 30 ? 5 : 4, f >= t2 + 30 ? 5 : 6]} size={60} />
        </Stage>
      </div>
      {row(300, `${tS('20')} = ${tM('5')} \\times ${tN('4')}`, at(scene, 2, 0.15))}
      {row(410, `${tM('\\text{平均数}')} = ${tM('5')}`, at(scene, 2, 0.5))}
      <div style={{ position: 'absolute', inset: 0, opacity: sw }}>
        <Stage>
          <Towers m={PB} heights={[5, 5, 5, 5, 10]} xs={[0, 2, 4, 6, 8]} moves={mvB} appear={(i, j) => (i < 4 || j < 5 ? -30 : at(scene, 3, 0.05) + (j - 5) * 3)} style={(i, j) => (i === 4 && j >= 5 ? { fill: 'rgba(245,159,10,0.38)', stroke: C.amber, sw: 3 } : undefined)} />
          <Level m={PB} y={lv} x0={-0.4} x1={9.4} o={1} w={5} />
        </Stage>
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 300, display: 'flex', justifyContent: 'center', opacity: F(f, tB + 4 * 22 + 8, 10) }}>
          <div style={{ background: C.primary, color: '#fff', borderRadius: 999, padding: '8px 44px', fontSize: 80, fontWeight: 900 }}>平均数 6</div>
        </div>
      </div>
    </>
  );
};

// ---- use: Example 1 ----
const U = view(130, 1180, 44);
const PITCH = 105 / 44;
const BW = 74 / 44;
const XS = [0, 1, 2, 3, 4, 5, 6].map((i) => i * PITCH);
const H = [5, 8, 3, 9, 6, 7];
const NAMES = ['1号', '2号', '3号', '4号', '5号', '6号', '新'];

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = at(scene, 1, 0.88);
  const fl = [0.03, 0.07, 0.11, 0.15, 0.19, 0.23].map((t) => at(scene, 0, t));
  const run = [5, 13, 16, 25, 31, 38];
  let shown = 0;
  fl.forEach((t, i) => { if (f >= t) shown = run[i]; });
  const fillAt = at(scene, 1, 0.5);
  const lab = pop(f, hit);
  const nx = U([XS[6], 0])[0];
  const topY = U([0, 11])[1];
  const row = (y: number, tex: string, s: number) => (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: F(f, s, 10) }}>
      <Tex tex={tex} size={76} />
    </div>
  );
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={at(scene, 1, 0.97)} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 275, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 24, fontSize: 52, fontWeight: 800, color: C.muted }}>
        累计 <span style={{ fontSize: 100, fontWeight: 900, color: C.blue, minWidth: 140 }}>{shown}</span>
      </div>
      {row(385, `${tM('7')} \\times ${tN('7')} = ${tS('49')}`, at(scene, 1, 0.08))}
      {row(470, `${tS('49')} - ${tS('38')} = {\\color{${f >= hit ? '#f59f0a' : 'transparent'}}11}`, at(scene, 1, 0.4))}
      <Stage>
        {Array.from({ length: 12 }, (_, g) => (
          <line key={g} x1={U([-0.3, g])[0]} x2={U([6 * PITCH + BW + 0.3, g])[0]} y1={U([0, g])[1]} y2={U([0, g])[1]} stroke={g === 0 ? SLATE : C.line} strokeWidth={g === 0 ? 3 : 2} />
        ))}
        <Towers m={U} heights={[...H, 11]} xs={XS} bw={BW} appear={(i, j) => (i === 6 ? fillAt + j * 4 : 4 + i * 6 + j)} style={(i, j) => (i === 6 ? { fill: 'rgba(245,159,10,0.30)', stroke: C.amber, sw: 3 } : tintStyle(C.blue, Math.max(0, 1 - Math.abs(f - fl[i]) / 8)))} />
        {NAMES.map((n, i) => (
          <text key={n} x={U([XS[i] + BW / 2, 0])[0]} y={1232} fill={i === 6 ? C.amber : C.ink} fontSize={42} fontWeight={800} textAnchor="middle">{n}</text>
        ))}
        {f < fillAt && (
          <text x={nx + (BW * 44) / 2} y={U([0, 4])[1]} fill={C.amber} fontSize={100} fontWeight={900} textAnchor="middle" opacity={F(f, at(scene, 0, 0.55))}>?</text>
        )}
        <Level m={U} y={7} x0={-0.3} x1={6 * PITCH + BW + 0.3} o={F(f, at(scene, 0, 0.6))} w={5} />
        <text x={U([6 * PITCH + BW + 0.4, 7])[0]} y={U([0, 7])[1] + 4} fill={C.primary} fontSize={44} fontWeight={900} dominantBaseline="central" opacity={F(f, at(scene, 0, 0.65))}>平均 7</text>
      </Stage>
      {lab > 0 && (
        <div style={{ position: 'absolute', left: nx - 40, width: 160, top: topY - 112, display: 'flex', justifyContent: 'center', transform: `scale(${lab})`, opacity: Math.min(1, lab * 2) }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 36, padding: '4px 34px', fontSize: 92, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>11</div>
        </div>
      )}
      <Confetti x={nx + 30} y={topY + 100} start={hit + 4} seed={9} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => (
  <>
    <Sfx at={0} src={SFX.whoosh} />
    <Header />
    <Fig0 />
    <CtaPill start={at(scene, 0)} y={1215} text="练习更多题，就在 vantee.ai" />
  </>
);

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 8 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;
