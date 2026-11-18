import { useCurrentFrame } from 'remotion';
import { pop } from '../../../lib/anim';
import { at, type Scene, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { ZH_FONT } from '../../../lib/fonts';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { BoxFig, Eqb, F } from '../kit';
import { B, BLU, Cc, Chime, MAG, R, S, SLUG, TokRow, pulse } from '../parts';

export { SLUG };

// Formula short: hook (formula + empty box) -> proof (the multiplication box) -> use (Example 1 only) -> reveal (= frame 0).
// Every number comes from the long video (verify.py: 3x^2 - 7x - 2, sum 7/3, product -2/3, 1/r + 1/s = -7/2).

const SUM = `${R()} + ${S()} = -\\dfrac{${B()}}{a}`;
const PRO = `${R()}\\,${S()} = \\dfrac{${Cc()}}{a}`;
const BX = 270;
const BY = 1050;
const CW = 290;
const CH = 130;

const Chip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 262, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 48, fontWeight: 900 }}>AMC 10 · 核心公式</div>
  </div>
);

const Row0: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 340, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: o }}>
    <Tex tex={`a x^2 + ${B()}\\,x + ${Cc()} = 0`} size={84} />
  </div>
);

/** Frame 0 / last frame: formula rows + the empty box. */
const Frame0: React.FC<{ chip?: boolean }> = ({ chip = true }) => (
  <>
    {chip && <Chip />}
    <Row0 />
    <Eqb centre={540} x={0} y={455} start={-30} tex={SUM} box={BLU} size={84} />
    <Eqb centre={540} x={0} y={715} start={-30} tex={PRO} box={MAG} size={84} />
    <BoxFig x={BX} y={BY} cw={CW} ch={CH} hs={60} cs={54} cells={[undefined, undefined, undefined, undefined]} />
  </>
);

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Chip />
    <PushIn frames={scene.frames} origin="540px 1000px">
      <Frame0 chip={false} />
    </PushIn>
  </>
);

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const cells = [a(1, 0.22), a(1, 0.42), a(1, 0.6), a(1, 0.84)];
  const merge = pulse(f, a(2, 0.08), a(2, 0.42));
  const zoom = 1 + 0.12 * (F(f, a(2, 0.06), 14) - F(f, a(2, 0.45), 14));
  const l12 = 1 - F(f, a(3, 0.0), 8);
  const fl1 = pulse(f, a(0, 0.5), a(0, 0.66));
  const fl2 = pulse(f, a(0, 0.78), a(0, 0.94));
  const row1: React.ReactNode = (
    <div style={{ opacity: l12 }}>
      <TokRow
        x={150}
        y={335}
        size={84}
        toks={[
          { tex: `(x - ${R()})`, hlColor: `rgba(123,97,255,${0.3 * fl1})`, sub: { tex: '= 0', show: F(f, a(0, 0.5), 8) } },
          { tex: `(x - ${S()})`, hlColor: `rgba(245,159,10,${0.34 * fl2})`, sub: { tex: '= 0', show: F(f, a(0, 0.78), 8) } },
        ]}
      />
    </div>
  );
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      {cells.map((c, i) => <Sfx key={i} at={c} src={SFX.click} volume={0.25} />)}
      <Sfx at={a(2, 0.06)} src={SFX.whoosh} volume={0.2} />
      <Chip />
      <Row0 o={1 - F(f, a(0, 0.0), 6)} />
      {row1}
      {/* line 3: expanded rows */}
      <div style={{ opacity: l12 }}>
        <Eqb centre={540} x={0} y={480} start={a(2, 0.5)} tex={`x^2 - (${R()} + ${S()})x + ${R()}${S()}`} size={64} />
        <Eqb centre={540} x={0} y={600} start={a(2, 0.66)} tex={`a x^2 - a(${R()} + ${S()})x + a${R()}${S()}`} size={52} />
      </div>
      {/* line 4: match, divide */}
      <Eqb centre={540} x={0} y={330} start={a(3, 0.08)} out={a(3, 0.58)} tex={`${B()} = -a(${R()} + ${S()})`} box={BLU} size={68} />
      <Eqb centre={540} x={0} y={480} start={a(3, 0.3)} out={a(3, 0.58)} tex={`${Cc()} = a\\,${R()}${S()}`} box={MAG} size={68} />
      <Eqb centre={540} x={0} y={320} start={a(3, 0.6)} tex={SUM} box={BLU} size={84} pop />
      <Eqb centre={540} x={0} y={595} start={a(3, 0.76)} tex={PRO} box={MAG} size={84} pop />
      <Sfx at={a(3, 0.6)} src={SFX.click} volume={0.25} />
      <Sfx at={a(3, 0.76)} src={SFX.click} volume={0.25} />
      <Chime at={a(3, 0.92)} />
      <Confetti x={540} y={600} start={a(3, 0.78)} seed={4} />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: `${BX + CW}px ${BY - 40}px` }}>
        <BoxFig x={BX} y={BY} cw={CW} ch={CH} hs={60} cs={54} cells={cells} merge={merge} />
      </div>
    </>
  );
};

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const hit = a(1, 0.8);
  const lab = pop(f, hit);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={a(1, 0.97)} />
      <Chip />
      <div style={{ opacity: 1 - F(f, a(1, 0.0), 8) }}>
        <Eqb centre={540} x={0} y={330} start={a(0, 0.0)} tex={`3x^2 ${B('- 7')}x ${Cc('- 2')} = 0`} size={64} />
      </div>
      <Eqb centre={540} x={0} y={345} start={a(1, 0.0)} tex={`\\dfrac{1}{${R()}} + \\dfrac{1}{${S()}} = \\ ?`} size={64} />
      <Eqb centre={540} x={0} y={510} start={a(0, 0.38)} tex={`${R()} + ${S()} = -\\dfrac{${B('-7')}}{3} = \\dfrac{7}{3}`} box={BLU} size={54} />
      <Eqb centre={540} x={0} y={700} start={a(0, 0.72)} tex={`${R()}\\,${S()} = \\dfrac{${Cc('-2')}}{3} = -\\dfrac{2}{3}`} box={MAG} size={54} />
      <Eqb centre={540} x={0} y={905} start={a(1, 0.3)} tex="= \dfrac{7}{3} \div \dfrac{-2}{3}" size={60} />
      {lab > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 1115, display: 'flex', justifyContent: 'center', transform: `scale(${lab})`, opacity: Math.min(1, lab * 2) }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 40, padding: '6px 50px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
            <Tex tex="-\dfrac{7}{2}" size={84} />
          </div>
        </div>
      )}
      <Confetti x={540} y={1180} start={hit + 4} seed={9} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = 1 - F(f, scene.frames - 14, 8);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Frame0 />
      <div style={{ opacity: out }}>
        <CtaPill start={at(scene, 0)} y={1515} text="练习更多题，就在 vantee.ai" />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 10 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;

void ([] as Scene[]);
