import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage, type Pt } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { ZH_FONT } from '../../../lib/fonts';
import { AngleArc, LongArc, PT, Pizza, Sh, Wedge, arcD, sectorD } from '../figs';
import { AMB, BLU, Chime, GRN, Lbl, MAG, VIO, cl, pulse, tG, tM, tR, tT, tB, view } from '../parts';

export { SLUG } from '../parts';

// Formula short, ~35 s, 1080×1920:
//   hook   Figure 2's sector (theta = 100) big from frame 0, "How big is a slice of a circle?" + theta/360 ?
//   proof  pizza (six slices, one spins onto the next, 60 degrees = 1/6) -> general theta wedge -> area/arc rows -> segment = sector - triangle
//   use    Example 1: chord 12, 60 degrees, equilateral, radius 12, long arc 5/6 of 24 pi = 20 pi
//   reveal same sector as frame 0 (clean loop), CTA pill, comment question
// Every number comes from the long video (verify.py "Short" block: 6, 60, 1/6, 360, 12, 5/6, 24 pi, 20 pi).

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const TH = tT();
const FRAC = `\\dfrac{${TH}}{360}`;
const AREA_F = `${tG('\\text{面积}')}=${FRAC}\\cdot \\pi ${tR()}^2`;
const ARC_F = `${tG('\\text{弧长}')}=${FRAC}\\cdot 2\\pi ${tR()}`;
const SEG_F = `${tM('\\text{弓形}')}=${tG('\\text{扇形}')}-${tB('\\text{三角形}')}`;

// Figure 2 (hook + reveal): O at (300, 1110), r = 4 units × 85 px.
const WM = view(300, 1110, 85);
const WO: Pt = WM([0, 0]);
// Pizza / proof wedge: centre (420, 1030), R = 280.
const PZ: Pt = [420, 1030];
const PR = 280;
const PM = view(PZ[0], PZ[1], 70);
// Long arc: centre (360, 1040), 22 px per unit (R = 264).
const LM = view(340, 1040, 22);

const STL: React.FC<{ p: Pt; tex: string; size?: number; o?: number; color?: string }> = ({ p, tex, size = 52, o = 1, color = C.ink }) =>
  o <= 0 ? null : (
    <foreignObject x={p[0] - 300} y={p[1] - 90} width={600} height={180} opacity={o} style={{ overflow: 'visible' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', whiteSpace: 'nowrap', textShadow: `0 0 8px ${C.bg}, 0 0 8px ${C.bg}, 0 0 8px ${C.bg}` }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </foreignObject>
  );

/** A white card with KaTeX, centred at x = 540 (or `x`), top `y`. */
const Row: React.FC<{ y: number; tex: string; size?: number; start: number; out?: number; glow?: number; x?: number }> = ({ y, tex, size = 60, start, out, glow = 0, x = 540 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) ${(s.transform as string) ?? ''}`, whiteSpace: 'nowrap', background: C.card, borderRadius: 28, padding: '6px 34px', fontSize: size, lineHeight: 2.3, boxShadow: `0 6px 22px rgba(30,40,80,0.10)${glow > 0 ? `, 0 0 0 ${8 * glow}px ${GRN}` : ''}`, opacity: op }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const Pill: React.FC<{ x: number; y: number; color: string; start: number; out?: number; children: React.ReactNode }> = ({ x, y, color, start, out, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  const o = Math.min(1, p * 2) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${p})`, opacity: o, background: color, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

/** Chip + title, identical position on the hook and the reveal so the loop cuts cleanly. */
const Header: React.FC<{ question: boolean }> = ({ question }) => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 10 · 核心公式</div>
    </div>
    <div style={{ position: 'absolute', left: 40, width: 880, top: 385, textAlign: 'center', fontSize: question ? 92 : 86, fontWeight: 900, lineHeight: 1.1, whiteSpace: question ? undefined : 'nowrap' }}>
      {question ? (
        <>
          圆的一块，<br />
          有多大<span style={{ color: C.red }}>？</span>
        </>
      ) : (
        <>
          <span style={{ color: GRN }}>扇形</span>与<span style={{ color: MAG }}>弓形</span>
        </>
      )}
    </div>
  </>
);

/** Figure 2 at its fixed place: the hook, the reveal and the loop all use it. */
const Fig2: React.FC<{ glow?: number }> = ({ glow = 0 }) => (
  <Stage>
    <Wedge m={WM} r={4} a0={20} a1={120} disc={0} sec={1 + 0.5 * glow} radii={1} arc={1} arcW={16}>
      <Sh d={arcD(WO, 340, 20, 120)} stroke={GRN} w={16 + 14 * glow} />
      <AngleArc c={WO} R={74} a0={20} a1={120} w={11} />
      <STL p={PT(WO, 135, 70)} tex={TH} size={76} />
    </Wedge>
  </Stage>
);

const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = pulse(f, at(scene, 0, 0.55), at(scene, 0, 0.95));
  return (
    <>
      <Header question />
      <PushIn frames={scene.frames} origin="540px 1000px">
        <Fig2 glow={g} />
      </PushIn>
      <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <STL p={[775, 900]} tex={`${FRAC}\\ ${cl(C.red, '?')}`} size={96} />
      </svg>
    </>
  );
};

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 1, 0.0);
  const l3 = at(scene, 2, 0.0);
  const l4 = at(scene, 3, 0.0);
  // L1 pizza
  const base = F(f, 0, 14);
  const cuts = 6 * F(f, at(scene, 0, 0.1), 34);
  const t0 = at(scene, 0, 0.32);
  const spin = f < t0 || f > l2 ? -1 : 60 * F(f, t0, 26) + 60 * F(f, t0 + 32, 26);
  const flash = pulse(f, t0 + 62, t0 + 84);
  const pizzaO = 1 - 0.75 * F(f, l2, 10);
  const cutsO = 1 - F(f, l2, 10);
  // L2 general wedge
  const wedge = F(f, l2 + 4, 12);
  const th = F(f, l2 + 14, 10);
  // L3 rows
  const gA = pulse(f, at(scene, 2, 0.1), at(scene, 2, 0.45));
  const gB = pulse(f, at(scene, 2, 0.55), at(scene, 2, 0.95));
  // L4 segment
  const chord = F(f, l4 + 6, 16);
  const triT = F(f, l4 + 14, 8);
  const slide = F(f, at(scene, 3, 0.4), 36);
  const sk = 70;
  const tx = -1.5 * sk * slide;
  const ty = 3 * sk * slide;
  const A = PT(PZ, PR, 20);
  const B = PT(PZ, PR, 120);
  const tri: Pt[] = [PZ, A, B].map((p) => [p[0] + tx, p[1] + ty]);
  const triD = `M ${tri.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join(' L ')} Z`;
  const secFade = 1 - slide;
  const wedgeO = wedge;
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={t0} src={SFX.click} volume={0.25} />
      <Sfx at={t0 + 32} src={SFX.click} volume={0.25} />
      <Sfx at={l4 + 6} src={SFX.click} volume={0.22} />
      <Sfx at={at(scene, 3, 0.4)} src={SFX.whoosh} volume={0.25} />
      <Stage>
        <g opacity={pizzaO}>
          <Pizza c={PZ} R={PR} base={base} cuts={cuts} cutsO={cutsO} spin={spin} flash={flash} s1={0} />
        </g>
        <g opacity={wedgeO}>
          <Wedge m={PM} r={4} a0={20} a1={120} disc={0} sec={secFade} radii={secFade} chord={chord} seg={slide} arc={1} arcW={14}>
            <AngleArc c={PZ} R={64} a0={20} a1={120} o={th * (1 - F(f, l4, 8))} w={10} />
            <Sh d={sectorD(PZ, PR, 20, 120)} stroke={GRN} w={0} />
          </Wedge>
          <Sh d={triD} fill={BLU} fo={0.2 * triT} stroke={BLU} w={7} o={triT} />
          <Sh d={arcD(PZ, PR, 20, 120)} stroke={GRN} w={14 + 12 * gB} />
          <STL p={PT(PZ, 120, 70)} tex={TH} size={70} o={th * (1 - F(f, l4, 8))} />
        </g>
      </Stage>
      <Pill x={800} y={800} color={AMB} start={at(scene, 0, 0.62)} out={l2}>60°</Pill>
      <Pill x={800} y={940} color={GRN} start={at(scene, 0, 0.85)} out={l2}>
        <Tex tex="\dfrac16" size={64} color="#fff" />
      </Pill>
      <div style={{ opacity: F(f, l2 + 16, 10) * (1 - F(f, l3, 8)) }}>
        <Row y={400} tex={FRAC} size={110} start={l2 + 16} out={l3} />
      </div>
      <Row y={300} tex={AREA_F} size={62} start={at(scene, 2, 0.08)} out={l4} glow={gA} />
      <Row y={520} tex={ARC_F} size={62} start={at(scene, 2, 0.55)} out={l4} glow={gB} />
      <Row y={340} tex={SEG_F} size={58} start={at(scene, 3, 0.3)} />
    </>
  );
};

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = at(scene, 1, 0.75);
  const done = F(f, hit, 8);
  const chipPop = pop(f, hit);
  const O = LM([0, 0]);
  const l2 = at(scene, 1, 0.0);
  const twelve = F(f, at(scene, 0, 0.72));
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={at(scene, 1, 0.97)} />
      <Stage>
        <LongArc m={LM} chord={F(f, 4, 14)} radii={F(f, at(scene, 0, 0.35))} ang={F(f, at(scene, 0, 0.3)) * (1 - F(f, l2, 8))} major={F(f, l2, 28)} tri={F(f, at(scene, 0, 0.5))} glow={done}>
          <Lbl p={LM([0, 10.39 + 2.3])} text="12" color={C.ink} size={64} o={F(f, 6)} />
          <Lbl p={PT(O, 82, 15)} text="12" color={VIO} size={60} o={twelve} />
          <Lbl p={PT(O, 82, 165)} text="12" color={VIO} size={60} o={twelve} />
          <Lbl p={PT(O, 120, 90)} text="60°" color={AMB} size={54} o={F(f, 6) * (1 - F(f, l2, 8))} />
        </LongArc>
      </Stage>
      <Row y={330} tex={`\\dfrac56\\cdot 24\\pi`} size={92} start={l2 + 20} />
      <Pill x={540} y={330} color={BLU} start={at(scene, 0, 0.55)} out={l2}>等边三角形</Pill>
      <div style={{ position: 'absolute', left: 625, top: 930, opacity: Math.min(1, chipPop * 2), transform: `scale(${chipPop})`, transformOrigin: '0 50%' }}>
        <div style={{ background: C.green, color: '#fff', borderRadius: 40, padding: '16px 32px', textAlign: 'center', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex="20\pi" size={92} color="#fff" />
        </div>
      </div>
      <Confetti x={740} y={1010} start={at(scene, 1, 0.97)} seed={5} />
    </>
  );
};

/** Same figure and header as frame 0 (loop), plus the CTA pill and the comment question. */
const Reveal: SceneComponent = ({ scene }) => (
  <>
    <Sfx at={0} src={SFX.whoosh} />
    <Header question />
    <Fig2 />
    <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <STL p={[775, 900]} tex={`${FRAC}\\ ${cl(C.red, '?')}`} size={96} />
    </svg>
    <CtaPill start={at(scene, 0)} y={1150} text="练习更多题，就在 vantee.ai" />
  </>
);

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 10 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;

