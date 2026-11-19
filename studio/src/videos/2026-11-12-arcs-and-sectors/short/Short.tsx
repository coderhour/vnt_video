import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage, type Pt } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { AngleArc, BLUE_FILL, CHEESE, CUT, F, Ln, PT, Sh, Slice, TexChip, arcD, pul, sectorD, wd } from '../geo';
import { Chime, GRN, Lbl, SLUG, VIO, tG, tR, tT, tU, AMB } from '../parts';

export { SLUG };

// Formula short (~39 s): hook (8-slice pizza + theta/360) -> proof (spin, 45 deg, 1/8, 135 deg, 3/8, theta/360) -> use (Example 1's crust) -> reveal (= frame 0).
// Every number comes from the long video (verify.py: 8 slices, 360/8 = 45, 45/360 = 1/8, 3 x 45 = 135 = 3/8, r = 9, 80 deg = 2/9, 2 pi 9 = 18 pi, 2/9 x 18 pi = 4 pi).

const FORM = `\\dfrac{${tT()}}{360}`;
const H: Pt = [540, 985];
const HR = 285;
const K = range(8);

const Header: React.FC<{ title?: React.ReactNode }> = ({ title }) => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 8 · Core Formula</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
      {title ?? <Tex tex={FORM} size={96} />}
    </div>
  </>
);

/** Eight-slice pizza at pixel centre c, radius R. */
const P8: React.FC<{ c: Pt; R: number; blue?: number[]; blueO?: number; crust?: [number, number, number][]; flash?: number; cutsO?: number; rimO?: number }> = ({ c, R, blue = [], blueO = 1, crust = [], flash = 0, cutsO = 1, rimO = 1 }) => (
  <>
    <circle cx={c[0]} cy={c[1]} r={R} fill={CHEESE} />
    {blue.map((k) => (
      <path key={k} d={sectorD(c, R, 45 * k, 45 * k + 45)} fill={BLUE_FILL} opacity={blueO} />
    ))}
    {K.map((k) => (
      <Ln key={k} a={c} b={PT(c, R, 45 * k)} color={CUT} w={5} o={cutsO} />
    ))}
    {flash > 0 && K.map((k) => <Ln key={`f${k}`} a={c} b={PT(c, R, 45 * k)} color={VIO} w={5 + 8 * flash} o={flash} />)}
    <circle cx={c[0]} cy={c[1]} r={R} fill="none" stroke={CUT} strokeWidth={8} opacity={rimO} />
    {crust.map(([a0, a1, p], i) => (
      <Sh key={i} d={arcD(c, R, a0, a1)} stroke={GRN} w={16} o={p} />
    ))}
  </>
);

const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = ease(f, 0, 14);
  const spin = ease(f, 6, 30);
  return (
    <>
      <Header
        title={
          <div style={{ fontSize: 80, fontWeight: 900, color: C.ink }}>
            45° slice = <span style={{ color: C.red }}>¼</span> pizza?
          </div>
        }
      />
      <PushIn frames={scene.frames} origin={`${H[0]}px ${H[1]}px`}>
        <Stage>
          <P8 c={H} R={HR} blue={[0]} blueO={0.9 * p} />
          <Slice c={H} R={HR} a0={0} a1={45} fill={VIO} fo={0.22} rc={VIO} rw={9} ao={0} o={F(f, 4, 5) * (1 - F(f, 40, 8))} tf={`rotate(${-45 * spin} ${H[0]} ${H[1]})`} />
          <AngleArc c={H} R={110} a0={2} a1={43} o={F(f, 2, 10)} w={10} />
          <Lbl p={PT(H, HR * 0.62, 22.5)} text="45°" size={60} color={AMB} o={F(f, 6, 10)} />
        </Stage>
      </PushIn>
    </>
  );
};

const Row: React.FC<{ y: number; tex: string; start: number; out?: number; size?: number }> = ({ y, tex, start, out, size = 78 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y - (1 - ease(f, start, 10)) * -20, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: o }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

// ---- proof ----
const PC: Pt = [540, 940];
const PR = 330;

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tSpin = at(scene, 0, 0.3);
  const spin = ease(f, tSpin, 34);
  const tFlash = at(scene, 0, 0.78);
  const ghostO = F(f, tSpin, 5) * (1 - F(f, tFlash, 8));
  const fl = Math.min(1, pul(f, tFlash, 24));
  const t1 = at(scene, 1, 0.04);
  const t45 = at(scene, 1, 0.62);
  const t2 = at(scene, 2, 0.02);
  const t3 = at(scene, 3, 0.02);
  const t3b = at(scene, 3, 0.68);
  const t4 = at(scene, 4, 0.0);
  const zoom = 1 + 0.1 * (F(f, t3, 16) - F(f, t4 - 4, 14));
  const s3 = F(f, t3 + 6, 14) * (1 - F(f, t4, 12));
  const s1b = F(f, t2, 14) * (1 - F(f, t3, 8));
  const wedge = F(f, t4 + 4, 14);
  const W0 = 20;
  const W1 = 120;
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={tSpin} src={SFX.click} volume={0.25} />
      <Sfx at={t2} src={SFX.click} volume={0.25} />
      <Sfx at={t3} src={SFX.whoosh} volume={0.2} />
      <Sfx at={t4} src={SFX.click} volume={0.25} />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: `${PC[0]}px 1270px` }}>
        <Stage>
          <P8
            c={PC}
            R={PR}
            blue={[0]}
            blueO={Math.max(s1b, s3)}
            flash={fl}
            crust={[[0, 135, s3]]}
          />
          {s3 > 0 && [1, 2].map((k) => <path key={k} d={sectorD(PC, PR, 45 * k, 45 * k + 45)} fill={BLUE_FILL} opacity={s3} />)}
          {s3 > 0 && K.map((k) => <Ln key={`c${k}`} a={PC} b={PT(PC, PR, 45 * k)} color={CUT} w={5} o={s3} />)}
          <Slice c={PC} R={PR} a0={0} a1={45} fill={VIO} fo={0.22} rc={VIO} rw={9} ao={0} o={ghostO} tf={`rotate(${-45 * spin} ${PC[0]} ${PC[1]})`} />
          {K.map((k) => (
            <AngleArc key={k} c={PC} R={72} a0={45 * k + 2} a1={45 * k + 43} o={F(f, t1 + k * 4, 8) * (1 - F(f, t3, 8) * 0)} w={10} />
          ))}
          <Lbl p={PT(PC, 150, 22.5)} text="45°" size={54} color={AMB} o={F(f, t45, 10) * (1 - F(f, t3, 8))} />
          <AngleArc c={PC} R={118} a0={0} a1={135} o={s3} w={12} />
          <Lbl p={PT(PC, 170, 67.5)} text="135°" size={56} color={AMB} o={s3} />
          {/* theta wedge */}
          <path d={sectorD(PC, PR, W0, W1)} fill={BLUE_FILL} opacity={wedge} />
          {K.map((k) => <Ln key={`w${k}`} a={PC} b={PT(PC, PR, 45 * k)} color={CUT} w={5} o={wedge * 0.6} />)}
          <Sh d={arcD(PC, PR, W0, W1)} stroke={GRN} w={16} o={wedge} />
          <AngleArc c={PC} R={90} a0={W0} a1={W1} o={wedge} w={12} />
          <Lbl p={PT(PC, 160, (W0 + W1) / 2)} text="θ" size={80} color={AMB} o={wedge} />
        </Stage>
        <TexChip x={PT(PC, 235, 22.5)[0]} y={PT(PC, 235, 22.5)[1]} bg="#fff" fg={C.blue} tex="\dfrac18" start={t2 + 4} out={t3} size={72} />
      </div>
      {/* the row on top changes with every line */}
      <Row y={285} tex={`8\\text{ tips} = ${tT('360^\\circ')}`} start={t1 + 6} out={t45} />
      <Row y={285} tex={`\\text{each} = ${tT('45^\\circ')}`} start={t45} out={t2} />
      <Row y={275} tex={`\\dfrac{${tT('45')}}{360} = ${tU('\\dfrac18')}`} start={t2} out={t3} />
      <Row y={285} tex={`3\\times ${tT('45^\\circ')} = ${tT('135^\\circ')}`} start={t3 + 6} out={t3b} />
      <Row y={275} tex={`\\dfrac{${tT('135')}}{360} = ${tU('\\dfrac38')}`} start={t3b} out={t4} />
      <Row y={275} tex={`${tU(`\\dfrac{${tT()}}{360}`)}\\ \\text{of the circle}`} start={t4 + 4} size={80} />
      {f < tSpin && <div style={{ position: 'absolute', left: 0, width: 1080, top: 300, display: 'flex', justifyContent: 'center', opacity: F(f, 6, 10) }}><div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '8px 44px', fontSize: 72, fontWeight: 900 }}>8 equal slices</div></div>}
    </>
  );
};

// ---- use: Example 1's crust ----
const UC: Pt = [540, 1190];
const UR = 400;
const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const draw = F(f, 4, 30);
  const tFrac = wd(scene, 0, 'Eighty over');
  const t18 = at(scene, 1, 0.06);
  const t4 = wd(scene, 1, 'Two ninths');
  const hit = at(scene, 1, 0.84);
  const lab = pop(f, hit);
  const glow = F(f, t18, 12);
  const row = (y: number, tex: string, s: number, size = 70) => (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: F(f, s, 10) }}>
      <Tex tex={tex} size={size} />
    </div>
  );
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={at(scene, 1, 0.97)} />
      <Stage>
        <Slice c={UC} R={UR} a0={50} a1={130} fill={CHEESE} fo={draw} ro={draw} rc={VIO} rw={9} ao={1} ap={draw} aw={10 + 8 * glow} />
        <Lbl p={[PT(UC, UR / 2, 130)[0] - 70, PT(UC, UR / 2, 130)[1]]} text="9" size={70} color={VIO} o={F(f, at(scene, 0, 0.12), 10)} />
        <AngleArc c={UC} R={105} a0={50} a1={130} o={F(f, at(scene, 0, 0.3), 10)} text="80°" lr={165} size={64} />
      </Stage>
      {row(262, `\\dfrac{${tT('80')}}{360} = \\dfrac29`, tFrac)}
      {row(470, `2\\pi\\cdot ${tR('9')} = ${tG('18\\pi')}`, t18)}
      {row(585, `\\dfrac29\\cdot ${tG('18\\pi')} = ${tG('4\\pi')}`, t4)}
      {lab > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 748, display: 'flex', justifyContent: 'center', transform: `scale(${lab})`, opacity: Math.min(1, lab * 2) }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 40, padding: '4px 44px 8px', fontSize: 96, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>4π</div>
        </div>
      )}
      <Confetti x={540} y={880} start={hit + 4} seed={5} />
    </>
  );
};

const Fig0: React.FC = () => (
  <Stage>
    <P8 c={H} R={HR} />
  </Stage>
);

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Header />
      <Fig0 />
      <div style={{ opacity: 1 - ease(f, scene.frames - 12, 10) }}>
        <CtaPill start={at(scene, 0)} y={1545} />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="" captions="words" music={MUSIC} /> : null;
