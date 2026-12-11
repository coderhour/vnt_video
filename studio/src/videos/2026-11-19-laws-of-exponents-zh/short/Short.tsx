import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { ZH_FONT } from '../../../lib/fonts';
import { Confetti } from '../../../lib/ui';
import { AMB, Brace, Chime, F, SLUG, Tag, Tile, Tx, VIO, tA, tG, tM, tN, tilePop } from '../parts';

export { SLUG };

// Formula short, ~35 s: hook (2^3 x 2^2 = 2^6 ? and the 3 + 2 tiles) -> proof (slide the tiles: five twos, then a^m a^n = a^(m+n)) -> use (2^4 x 2^20) -> reveal (= frame 0).
// Every number is in the long video's narration / verify.py (2^3 x 2^2 = 2^5; 2^4 x 2^20 = 2^24, the step in Example 2).

const L = {
  chip: 'AMC 8 · 核心公式',
  rule: '相乘 → 指数相加',
  add: '指数相加',
};

const TOPY = 590;
const TY = 810;
const XA = 170;
const XB = 680;
const tA_ = (k: number) => XA + 150 * k;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const Header: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>{L.chip}</div>
  </div>
);

const Top: React.FC<{ strike?: number; five?: number; pulse?: number; o?: number }> = ({ strike = 0, five = 0, pulse = 0, o = 1 }) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: TOPY, transform: 'translateY(-50%)', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28, whiteSpace: 'nowrap', opacity: o }}>
    <Tex tex="2^3 \times 2^2 =" size={100} />
    <span style={{ position: 'relative', display: 'inline-block', transform: `scale(${1 + 0.12 * pulse})`, opacity: 1 - 0.35 * strike }}>
      <Tex tex="2^6 \; {\color{#ef4343}?}" size={100} />
      {strike > 0 && <span style={{ position: 'absolute', left: -6, top: '50%', height: 9, width: `calc(${strike * 100}% + 12px)`, background: C.red, borderRadius: 6 }} />}
    </span>
    <span style={{ opacity: five, transform: `scale(${0.7 + 0.3 * five})`, display: 'inline-block' }}>
      <Tex tex="2^5" size={115} color={C.green} />
    </span>
  </div>
);

// frame 0's figure: the top row, 3 tiles + 2 tiles, violet / amber braces
const Fig0: React.FC = () => (
  <>
    <Top />
    {[0, 1, 2].map((k) => <Tile key={k} x={tA_(k)} y={TY} kind="2" size={110} gap={40} times={k < 2 ? 1 : 0} />)}
    {[0, 1].map((k) => <Tile key={3 + k} x={XB + 150 * k} y={TY} kind="2" size={110} gap={40} times={k < 1 ? 1 : 0} />)}
    <Brace x1={tA_(0)} x2={tA_(2) + 110} y={TY + 126} dir="down" color={VIO} label="2^3" labelSize={60} />
    <Brace x1={XB} x2={XB + 150 + 110} y={TY + 126} dir="down" color={AMB} label="2^2" labelSize={60} />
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
  const T = (i: number, t = 0) => at(scene, i, t);
  const sl = ease(f, T(1, 0.15), 30); // the two tiles slide left
  const moving = sl > 0 && sl < 0.99 ? 1 : 0;
  const bx = (k: number) => lerp(XB + 150 * k, tA_(3 + k), sl);
  const fiveT = T(2, 0.5);
  const clear = F(f, T(3, 0), 10);
  const old = 1 - clear;
  const count = (k: number) => { const s = T(0, 0.12 + 0.17 * k); return ease(f, s, 4) * (1 - ease(f, s + 6, 6)); };
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      {[0, 1, 2, 3, 4].map((k) => <Sfx key={k} at={T(0, 0.12 + 0.17 * k)} src={SFX.click} volume={0.25} />)}
      <Sfx at={T(1, 0.15)} src={SFX.whoosh} volume={0.25} />
      <Chime at={fiveT + 14} />
      <Sfx at={T(3, 0.1)} src={SFX.whoosh} volume={0.25} />
      <div style={{ opacity: old }}>
        <Top strike={F(f, fiveT, 10)} five={F(f, fiveT, 12)} />
        {[0, 1, 2].map((k) => <Tile key={k} x={tA_(k)} y={TY} kind="2" size={110} gap={40} hl={count(k)} times={k < 2 || sl > 0.99 ? 1 : 0} />)}
        {[0, 1].map((k) => <Tile key={3 + k} x={bx(k)} y={TY} kind="2" size={110} gap={40} hl={Math.max(moving, count(3 + k))} times={k === 0 ? 1 : 0} />)}
        <Brace x1={tA_(0)} x2={tA_(2) + 110} y={TY + 126} dir="down" color={VIO} label="2^3" labelSize={60} o={1 - F(f, T(1, 0.12), 8)} />
        <Brace x1={XB} x2={XB + 150 + 110} y={TY + 126} dir="down" color={AMB} label="2^2" labelSize={60} o={1 - F(f, T(1, 0.12), 8)} />
        <Brace x1={tA_(0)} x2={tA_(4) + 110} y={TY + 126} dir="down" color={C.green} label="5" labelSize={64} o={F(f, T(1, 0.6))} />
        <Tx x={540} y={1150} center mid size={78} start={T(2, 0.1)} tex={`2^{${tM('3')}} \\times 2^{${tN('2')}} = 2^{${tM('3')}+${tN('2')}} = 2^{${tG('5')}}`} />
      </div>
      <Tx x={540} y={780} center mid size={120} start={T(3, 0.12)} tex={`${tA('a')}^{${tM()}} \\cdot ${tA('a')}^{${tN()}} = ${tA('a')}^{${tM()}+${tN()}}`} />
      <Tag x={540} y={950} center start={T(3, 0.55)} color={C.primary} size={54}>{L.rule}</Tag>
    </>
  );
};

// ---------------------------------------------------------------------------------
const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const hit = T(1, 0.86);
  const s = pop(f, hit);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={T(1, 0.3)} src={SFX.click} volume={0.3} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={T(1, 0.97)} />
      <Tx x={540} y={580} center mid size={125} start={0} tex={`2^{${tM('4')}} \\times 2^{${tN('20')}}`} />
      <Tx x={540} y={790} center mid size={110} start={T(1, 0.12)} tex={`= 2^{${tM('4')}+${tN('20')}}`} />
      <Tag x={540} y={910} center start={T(1, 0.2)} color={C.primary} size={50}>{L.add}</Tag>
      {s > 0.01 && (
        <div style={{ position: 'absolute', left: 540, top: 1170, transform: `translate(-50%,-50%) scale(${s})`, background: C.green, borderRadius: 40, padding: '14px 56px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex="2^{24}" size={130} color="#fff" />
        </div>
      )}
      <Confetti x={540} y={1170} start={hit + 8} seed={5} />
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
void tilePop;
