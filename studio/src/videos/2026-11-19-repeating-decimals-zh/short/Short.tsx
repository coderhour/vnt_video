import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { ZH_FONT } from '../../../lib/fonts';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { AMB, BLU, Chime, Eq, Tag, pulse, tB, tN, tX } from '../parts';
import { CELL_H, Guide, ROWS, TapeBox, TapeRow } from '../tape';

export { SLUG } from '../parts';

// Formula short, ~40 s: hook (0.999... < 1 ?) -> proof (x, 10x, subtract: the tails cancel, x = 1) -> use (0.2727... = 27/99 = 3/11) -> reveal (= frame 0).
// Every number is in the long video's verify.py (0.999.. = 1, 27/99 = 3/11).

const SC = 1.6; // the tape (laid out for 1920x1080) is scaled up to fill the 1080-wide frame
const TX = -1024;
const TapeScaled: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <TapeBox sc={SC} tx={TX} ty={0}>
    {children}
  </TapeBox>
);
const LYB = 475; // proof: lower row (x), screen y 760
const UYB = 325; // proof: upper row (10x), screen y 520

const Header: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 8 · 核心公式</div>
  </div>
);

const Lab: React.FC<{ tex: string; y: number; o?: number }> = ({ tex, y, o = 1 }) => (
  <div style={{ position: 'absolute', left: 70, top: y, opacity: o }}>
    <Tex tex={tex} size={60} color="#7b61ff" />
  </div>
);

const Fig0: React.FC = () => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 400, display: 'flex', justifyContent: 'center' }}>
      <Tex tex={`0.\\overline{${tB('9')}} < 1\\,?`} size={150} />
    </div>
    <TapeScaled>
      <TapeRow y={430} spec={ROWS.r9} digits={5} />
    </TapeScaled>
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
const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: number) => at(scene, i, t);
  const tUp = w(0, 0.42);
  const up = ease(f, tUp, 20);
  const upY = LYB - (LYB - UYB) * up;
  const shift = ease(f, w(0, 0.7), 22);
  const lab = ease(f, tUp + 8, 12);
  const t3 = w(1, 0.12);
  const hl = (j: number) => ease(f, t3 + 5 * (j - 1), 5) * (1 - ease(f, t3 + 5 * (j - 1) + 12, 10));
  const gOut = w(2, 0.0);
  const c0 = w(2, 0.02);
  const strike = (j: number) => ease(f, c0 + 4 * (j - 1), 8);
  const dotsO = 1 - ease(f, w(2, 0.3), 10);
  const left = ease(f, w(2, 0.36), 12);
  const glow = pulse(f, w(1, 0.55), w(1, 0.95));
  const rule = ease(f, w(2, 0.0), 20);
  const hit = w(3, 0.15);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={tUp} src={SFX.whoosh} volume={0.2} />
      <Sfx at={w(0, 0.7)} src={SFX.click} volume={0.3} />
      {[1, 2, 3, 4, 5].map((j) => <Sfx key={j} at={t3 + 5 * (j - 1)} src={SFX.click} volume={0.2} />)}
      <Sfx at={w(2, 0.36)} src={SFX.whoosh} volume={0.2} />
      <Chime at={hit} />
      <TapeScaled>
        <TapeRow y={LYB} spec={ROWS.r9} digits={5} hl={hl} strike={strike} dotsO={dotsO} dotsGlow={glow} />
        {up > 0 && <TapeRow y={upY} spec={ROWS.r9} digits={5} shift={shift} hl={hl} strike={strike} dotsO={dotsO} dotsGlow={glow} intGlow={left} />}
        {[1, 2, 3, 4, 5].map((j) => <Guide key={j} j={j} y0={UYB - 10} y1={LYB + CELL_H + 6} o={ease(f, t3 + 5 * (j - 1), 6) * (1 - ease(f, gOut, 10))} />)}
      </TapeScaled>
      <Lab tex="x =" y={SC * LYB - 78} />
      {up > 0 && (
        <div style={{ position: 'absolute', left: 0, top: SC * upY - 78 }}>
          <Lab tex="x =" y={0} o={1 - lab} />
          <Lab tex="10x =" y={0} o={lab} />
        </div>
      )}
      <Tag x={420} y={SC * UYB - 80} color={AMB} size={50} start={w(0, 0.5)}>×10</Tag>
      <div style={{ position: 'absolute', left: 14, top: SC * LYB + 20, fontSize: 90, fontWeight: 800, lineHeight: 1, opacity: ease(f, w(2, 0.0), 10) }}>−</div>
      <div style={{ position: 'absolute', left: 60, top: 940, width: 900 * rule, height: 5, background: C.ink, borderRadius: 3 }} />
      <Eq x={70} y={965} size={78} start={w(2, 0.4)} tex={`${tX('10x')} - ${tX('x')} = ${tB('9')}`} />
      <Eq x={70} y={1060} size={78} start={w(2, 0.78)} tex={`${tN('9')}${tX('x')} = ${tB('9')}`} />
      <Eq x={70} y={1150} size={120} start={hit} color={C.green} tex={`${tX('x')} = 1`} />
    </>
  );
};

// ---------------------------------------------------------------------------------
const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: number) => at(scene, i, t);
  const hit = w(1, 0.88);
  const s = pop(f, hit);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={w(0, 0.55)} src={SFX.click} volume={0.3} />
      <Sfx at={w(1, 0.3)} src={SFX.whoosh} volume={0.2} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={w(1, 0.97)} />
      <TapeScaled>
        <TapeRow y={262} spec={ROWS.r27} digits={5} buildAt={w(0, 0.03)} per={3} />
      </TapeScaled>
      <Tag x={70} y={620} color={AMB} size={50} start={w(0, 0.5)}>2位 → 2个9</Tag>
      <Eq x={70} y={715} size={100} start={w(0, 0.62)} tex={`0.\\overline{${tB('27')}} = \\dfrac{${tB('27')}}{${tN('99')}}`} />
      <Tag x={650} y={800} color="#8a91a0" size={46} start={w(1, 0.1)}>÷ 9</Tag>
      {s > 0.01 && (
        <div style={{ position: 'absolute', left: 70, top: 1010, background: C.green, borderRadius: 36, padding: '24px 50px 8px', transform: `scale(${s})`, transformOrigin: '0 50%', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex="= \dfrac{3}{11}" size={100} color="#fff" />
        </div>
      )}
      <Confetti x={640} y={1060} start={hit + 8} seed={5} />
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
void BLU;
