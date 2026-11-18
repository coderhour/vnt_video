import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { ZH_FONT } from '../../../lib/fonts';
import { Confetti } from '../../../lib/ui';
import { F, GridLines, Ln, MidDot, RowT, TexAt, wtS } from '../fig';
import { Txt } from '../figg';
import { FigR } from '../figr';
import { AMB, Chime, GRN, MID, SLUG, VIO, tD, tM, tMid, tRise, tRun, view, win } from '../parts';

export { SLUG };

// Formula short: hook (Figure R big + the question) -> proof (turn, swap, cancel, rule) -> use (Example 1 only) -> reveal (= frame 0).
// Numbers all come from the long video (verify.py): slope 2/3, run 3 rise 2, quarter turn about S, m2 = -3/2; Example 1: M = (2, 3), sqrt 13.

const SR = view(100, 1190, 110);
const FORM = `${tM('m_1')} \\times ${tM('m_2')} = -1`;

const Header: React.FC<{ card?: number }> = ({ card = 1 }) => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 10 · 核心公式</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: card }}>
      <Tex tex={FORM} size={96} />
    </div>
  </>
);

const Fig0: React.FC = () => (
  <Stage>
    <GridLines m={SR} x0={0} x1={8} y0={0} y1={6} />
    <FigR m={SR} l1={1} runP={1} riseP={1} tint={1} labs={{ gRun: ['水平 3', 1], gRise: ['竖直 2', 1] }} fs={54} w={11} />
  </Stage>
);

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <PushIn frames={scene.frames} origin="540px 860px">
      <Fig0 />
    </PushIn>
  </>
);

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tTurn = wtS(scene, 1, 'quarter turn');
  const turn = F(f, tTurn, 40);
  const tPerp = wtS(scene, 1, 'right angle');
  const t2 = at(scene, 2, 0);
  const t3 = at(scene, 3, 0);
  const t4 = at(scene, 4, 0);
  const tM2 = wtS(scene, 3, 'three over negative two');
  const tTimes = wtS(scene, 3, 'Times two thirds');
  const tNeg = wtS(scene, 3, 'Negative one');
  const tCx = tTimes + 18;
  const cancel = (on: boolean, s: string) => (on ? `{\\color{#ef4343}\\cancel{${s}}}` : s);
  const glowRun = win(f, wtS(scene, 0, 'run three'), wtS(scene, 0, 'rise two')) * (0.7 + 0.3 * Math.sin(f / 4)) + win(f, wtS(scene, 2, 'run of three'), wtS(scene, 2, 'rise of two')) * (0.7 + 0.3 * Math.sin(f / 4));
  const glowRise = win(f, wtS(scene, 0, 'rise two'), t2 - 1) * (0.7 + 0.3 * Math.sin(f / 4)) + win(f, wtS(scene, 2, 'rise of two'), t3) * (0.7 + 0.3 * Math.sin(f / 4));
  const tNR = wtS(scene, 2, 'negative two');
  const card = 1 - F(f, t3, 8);
  const ghostA = 1 - 0.65 * F(f, tTurn, 10);
  const flip = pop(f, t4 + 2);
  return (
    <>
      <Sfx at={tTurn - 2} src={SFX.whoosh} />
      <Sfx at={tPerp} src={SFX.click} volume={0.25} />
      <Sfx at={wtS(scene, 2, 'run of three')} src={SFX.click} volume={0.25} />
      <Sfx at={tNR} src={SFX.click} volume={0.25} />
      <Sfx at={tNeg - 2} src={SFX.whoosh} volume={0.2} />
      <Sfx at={t4} src={SFX.whoosh} volume={0.2} />
      <Chime at={tNeg + 10} />
      <Header card={card} />
      <Stage>
        <GridLines m={SR} x0={0} x1={8} y0={0} y1={6} />
        <FigR
          m={SR}
          l1={1}
          l2={F(f, tPerp - 14, 24)}
          mark={pop(f, tPerp)}
          runP={1}
          riseP={1}
          tint={1}
          turn={turn}
          glowRun={glowRun}
          glowRise={glowRise}
          arc={F(f, tTurn, 8) * (1 - F(f, tTurn + 50, 12))}
          labs={{
            gRun: ['水平 3', ghostA],
            gRise: ['竖直 2', ghostA],
            nRise: ['新竖直 3', F(f, wtS(scene, 2, 'run of three'), 8)],
            nRun: ['新水平 −2', F(f, tNR, 8)],
          }}
          fs={50}
          w={11}
        />
      </Stage>
      <RowT x={540} y={392} size={72} center out={tTimes - 10} parts={[[`${tM('m_2')} = \\dfrac{${tRun('3')}}{${tRise('-2')}}`, tM2]]} />
      <RowT
        x={540}
        y={392}
        size={72}
        center
        out={t4}
        start={tTimes}
        tex={(ff) => `\\dfrac{${cancel(ff >= tCx + 12, '2')}}{${cancel(ff >= tCx, '3')}} \\times \\left(-\\dfrac{${cancel(ff >= tCx, '3')}}{${cancel(ff >= tCx + 12, '2')}}\\right) ${ff >= tNeg ? '= -1' : '\\phantom{= -1}'}`}
      />
      {flip > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 388, display: 'flex', justifyContent: 'center', transform: `scale(${0.7 + 0.3 * flip})`, opacity: Math.min(1, flip * 2) }}>
          <div style={{ fontSize: 70, fontWeight: 900, whiteSpace: 'nowrap', background: C.card, borderRadius: 40, padding: '8px 36px', boxShadow: '0 12px 36px rgba(30,40,80,0.16)' }}>
            <span style={{ color: AMB }}>倒过来</span> + <span style={{ color: C.red }}>变号</span>
          </div>
        </div>
      )}
      {void [ease, GRN, MID, VIO, tD, tMid, Ln, MidDot, TexAt, Txt, Confetti]}
    </>
  );
};

// ---- use: Example 1 (midpoint, then the distance from the origin) ----
const UV = view(368, 1078, 62);
const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = UV;
  const O = m([0, 0]);
  const A = m([-3, 8]);
  const B = m([7, -2]);
  const M = m([2, 3]);
  const tMid_ = wtS(scene, 0, 'two, three');
  const mp = pop(f, tMid_);
  const tSq = wtS(scene, 1, 'Two squared');
  const tSq3 = wtS(scene, 1, 'three squared');
  const t13 = wtS(scene, 1, 'is thirteen');
  const hit = wtS(scene, 1, 'Root thirteen');
  const ans = pop(f, hit);
  const tag = F(f, wtS(scene, 0, 'Average'), 10) * (1 - Math.min(1, mp));
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={at(scene, 1, 1) - 8} />
      <Stage>
        <GridLines m={m} x0={-4} x1={8} y0={-3} y1={9} axes />
        <Ln m={m} a={[-3, 8]} b={[7, -2]} p={F(f, wtS(scene, 0, 'seven, negative two'), 24)} color="#94a3b8" w={9} />
        <circle cx={A[0]} cy={A[1]} r={11} fill={C.ink} opacity={F(f, wtS(scene, 0, 'negative three'), 8)} />
        <circle cx={B[0]} cy={B[1]} r={11} fill={C.ink} opacity={F(f, wtS(scene, 0, 'seven, negative two'), 8)} />
        <Txt p={[A[0] + 22, A[1] - 34]} text="(−3, 8)" anchor="start" size={44} o={F(f, wtS(scene, 0, 'negative three'), 8)} />
        <Txt p={[B[0], B[1] + 46]} text="(7, −2)" size={44} o={F(f, wtS(scene, 0, 'seven, negative two'), 8)} />
        <circle cx={O[0]} cy={O[1]} r={9} fill={C.ink} />
        <Txt p={[O[0] - 26, O[1] + 30]} text="O" size={44} />
        <Ln m={m} a={[0, 0]} b={[2, 0]} p={F(f, tSq - 4, 16)} color={VIO} w={11} arrow />
        <Ln m={m} a={[2, 0]} b={[2, 3]} p={F(f, tSq3 - 4, 16)} color={AMB} w={11} arrow />
        <Ln m={m} a={[0, 0]} b={[2, 3]} p={F(f, t13 - 6, 16)} color={GRN} w={12} />
        <Txt p={[m([1, 0])[0], O[1] + 44]} text="2" color={VIO} size={48} o={F(f, tSq, 8)} />
        <Txt p={[m([2, 1.5])[0] + 36, m([2, 1.5])[1]]} text="3" color={AMB} size={48} anchor="start" o={F(f, tSq3, 8)} />
        <MidDot p={M} color={MID} s={mp} />
        {mp > 0 && <Txt p={[M[0] + 34, M[1] - 40]} text="M(2, 3)" color={MID} anchor="start" size={46} o={Math.min(1, mp)} />}
      </Stage>
      {tag > 0 && (
        <div style={{ position: 'absolute', left: M[0] + 90, top: M[1] - 70, transform: 'translate(-50%, -50%)', opacity: tag, background: MID, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>
          M ?
        </div>
      )}
      <RowT x={540} y={375} size={88} center parts={[['2^2 + 3^2', tSq + 2], ['= 13', t13]]} />
      {ans > 0 && (
        <div style={{ position: 'absolute', left: 560, top: 640, transform: `scale(${ans})`, opacity: Math.min(1, ans * 2) }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 40, padding: '6px 38px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
            <Tex tex="\sqrt{13}" size={110} color="#fff" />
          </div>
        </div>
      )}
      <Confetti x={720} y={720} start={hit + 4} seed={17} />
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
      <div style={{ opacity: 1 - ease(f, scene.frames - 22, 10) }}>
        <CtaPill start={at(scene, 0)} y={1515} text="练习更多题，就在 vantee.ai" />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 10 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;
