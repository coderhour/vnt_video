import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { ZH_FONT } from '../../../lib/fonts';
import { Confetti } from '../../../lib/ui';
import { Chime, SLUG } from '../parts';
import { AMB, Arcs, At, BLU, Cover, F, Frame, GRN, Legend, PillC, RULE, Strip, Table, TokLine, VIO, lerp, tl, tn } from '../strips';

export { SLUG };

// Formula short, ~35 s: hook (empty strip + the rule) -> proof (sort the five tilings of 4 by last tile, cover, 5 = 3 + 2, the table) ->
// use (Example 1: long tiles, 44) -> reveal (= frame 0). Every number is in verify.py.

const Header: React.FC = () => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 10 · 核心公式</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
      <Tex tex={RULE} size={90} />
    </div>
  </>
);

const Fig0: React.FC = () => (
  <Stage>
    <Strip x={90} y={700} c={90} L={10} />
  </Stage>
);

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <PushIn frames={scene.frames} origin="540px 745px">
      <Fig0 />
    </PushIn>
  </>
);

// ---- proof ----
const ORDER = ['SSSS', 'SSD', 'SDS', 'DSS', 'DD'];
const Y0 = [340, 470, 600, 730, 860];
const Y1 = [340, 780, 470, 600, 910]; // sorted: squares first, then dominoes
const XS = 100;
const CS = 110;

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const td = (k: number) => at(scene, 0, 0.03 + k * 0.05);
  const mvT = (k: number) => at(scene, 0, 0.4) + k * 9;
  const mv = (k: number) => ease(f, mvT(k), 18);
  const L = [0, 2, 3]; // rows ending in a square: indexes into ORDER
  const D = [1, 4];
  const cvL = [0.1, 0.2, 0.3].map((t) => at(scene, 1, t));
  const cvD = [0.5, 0.58].map((t) => at(scene, 1, t));
  const out = F(f, at(scene, 2, 0.0), 10);
  const rowO = 1 - out;
  const rowTok = (a: number) => F(f, a, 10);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      {ORDER.map((_, k) => <Sfx key={`d${k}`} at={td(k)} src={SFX.click} volume={0.22} />)}
      {ORDER.map((_, k) => <Sfx key={`m${k}`} at={mvT(k)} src={SFX.whoosh} volume={0.18} />)}
      {[...cvL, ...cvD].map((t, i) => <Sfx key={`c${i}`} at={t} src={SFX.click} volume={0.25} />)}
      <div style={{ opacity: rowO }}>
        <Stage>
          {ORDER.map((str, k) => {
            const tiles = tl(str, 0, td(k) + 8, 5);
            const lastGlow = F(f, mvT(k) + 14, 10);
            tiles[tiles.length - 1].glow = lastGlow;
            return <Strip key={k} x={XS} y={lerp(Y0[k], Y1[k], mv(k))} c={CS} L={4} tiles={tiles} o={F(f, td(k), 8)} />;
          })}
          {L.map((k, j) => (
            <g key={k}>
              <Frame x={XS} y={Y1[k]} c={CS} s={0} n={3} col={GRN} o={F(f, cvL[j] + 10, 8)} />
              <Cover x={XS} y={Y1[k]} c={CS} s={3} n={1} col={VIO} t={cvL[j]} />
            </g>
          ))}
          {D.map((k, j) => (
            <g key={k}>
              <Frame x={XS} y={Y1[k]} c={CS} s={0} n={2} col={GRN} o={F(f, cvD[j] + 10, 8)} />
              <Cover x={XS} y={Y1[k]} c={CS} s={2} n={2} col={AMB} t={cvD[j]} />
            </g>
          ))}
        </Stage>
        <At cx={700} y={450} w={300} start={at(scene, 0, 0.72)} out={cvL[0]}><span style={{ fontSize: 130, fontWeight: 900, color: VIO }}>3</span></At>
        <At cx={700} y={800} w={300} start={at(scene, 0, 0.93)} out={cvD[0]}><span style={{ fontSize: 130, fontWeight: 900, color: AMB }}>2</span></At>
        {L.map((k, j) => (
          <div key={k} style={{ position: 'absolute', left: 600, top: Y1[k] + 26, fontSize: 46, fontWeight: 900, color: GRN, whiteSpace: 'nowrap', opacity: F(f, cvL[j] + 12, 8) }}>= 长度3的铺法</div>
        ))}
        {D.map((k, j) => (
          <div key={k} style={{ position: 'absolute', left: 600, top: Y1[k] + 26, fontSize: 46, fontWeight: 900, color: GRN, whiteSpace: 'nowrap', opacity: F(f, cvD[j] + 12, 8) }}>= 长度2的铺法</div>
        ))}
        <TokLine cx={540} y={1090} size={112} toks={[
          { tex: '5', color: GRN, show: rowTok(at(scene, 1, 0.74)) },
          { tex: '=', show: rowTok(at(scene, 1, 0.82)) },
          { tex: '3', color: VIO, show: rowTok(at(scene, 1, 0.86)) },
          { tex: '+', show: rowTok(at(scene, 1, 0.9)) },
          { tex: '2', color: AMB, show: rowTok(at(scene, 1, 0.94)) },
        ]} />
      </div>
      {/* the table: 1..5 and 6..10 */}
      {(() => {
        const vals = [1, 2, 3, 5, 8, 13, 21, 34, 55, 89];
        const ts = vals.map((_, k) => at(scene, 2, 0.34 + k * 0.065));
        const tnAt = at(scene, 2, 0.08);
        return (
          <>
            {ts.map((t, k) => <Sfx key={k} at={t} src={SFX.click} volume={0.2} />)}
            <Stage>
              <Table x0={140} w={160} yN={430} yA={525} n={5} from={1} vals={vals.slice(0, 5)} at={ts.slice(0, 5)} nAt={tnAt} h={92} />
              <Table x0={140} w={160} yN={760} yA={855} n={5} from={6} vals={vals.slice(5)} at={ts.slice(5)} nAt={tnAt} h={92} boom={ts[9]} boomIdx={4} />
              <Arcs x0={140} w={160} yB={575} dst={2} srcs={[{ i: 1, col: VIO }, { i: 0, col: AMB }]} t={ts[2] - 6} out={ts[3]} />
              <Arcs x0={140} w={160} yB={575} dst={3} srcs={[{ i: 2, col: VIO }, { i: 1, col: AMB }]} t={ts[3] - 6} out={ts[4]} />
              <Arcs x0={140} w={160} yB={575} dst={4} srcs={[{ i: 3, col: VIO }, { i: 2, col: AMB }]} t={ts[4] - 6} out={ts[5]} />
              <Arcs x0={140} w={160} yB={905} dst={2} srcs={[{ i: 1, col: VIO }, { i: 0, col: AMB }]} t={ts[7] - 6} out={ts[8]} />
              <Arcs x0={140} w={160} yB={905} dst={3} srcs={[{ i: 2, col: VIO }, { i: 1, col: AMB }]} t={ts[8] - 6} out={ts[9]} />
              <Arcs x0={140} w={160} yB={905} dst={4} srcs={[{ i: 3, col: VIO }, { i: 2, col: AMB }]} t={ts[9] - 6} />
            </Stage>
            <At cx={70} y={400} w={120} start={tnAt}><Tex tex="n" size={44} color="#64748b" /></At>
            <At cx={70} y={497} w={120} start={tnAt}><Tex tex={tn()} size={50} /></At>
            <At cx={540} y={310} w={900} start={at(scene, 2, 0.05)}><span style={{ fontSize: 56, fontWeight: 900 }}>把前两个加起来</span></At>
          </>
        );
      })()}
    </>
  );
};

// ---- use: Example 1 ----
const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const vals = [1, 2, 4, 7, 13, 24, 44];
  const hit = at(scene, 1, 0.58);
  const ts = [0.03, 0.09, 0.15, 0.22, 0.31, 0.43].map((t) => at(scene, 1, t)).concat(hit);
  const X0 = 100;
  const W = 125;
  const chip = pop(f, hit);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={at(scene, 1, 0.97)} />
      <Stage>
        <Legend x={110} y={330} c={50} fs={36} kinds={['S', 'D']} o={F(f, 4, 8)} />
        <Legend x={110 + 238 + 288} y={330} c={50} fs={36} kinds={['L']} o={F(f, 6, 8)} />
        <Table x0={X0} w={W} yN={520} yA={620} n={7} from={1} vals={vals} at={ts} nAt={at(scene, 0, 0.05)} h={92} boom={hit} boomIdx={6} />
        <Arcs x0={X0} w={W} yB={670} dst={3} srcs={[{ i: 2, col: VIO }, { i: 1, col: AMB }, { i: 0, col: BLU }]} t={ts[3] - 6} out={ts[4]} />
        <Arcs x0={X0} w={W} yB={670} dst={4} srcs={[{ i: 3, col: VIO }, { i: 2, col: AMB }, { i: 1, col: BLU }]} t={ts[4] - 6} out={ts[5]} />
        <Arcs x0={X0} w={W} yB={670} dst={5} srcs={[{ i: 4, col: VIO }, { i: 3, col: AMB }, { i: 2, col: BLU }]} t={ts[5] - 6} out={hit} />
        <Arcs x0={X0} w={W} yB={670} dst={6} srcs={[{ i: 5, col: VIO }, { i: 4, col: AMB }, { i: 3, col: BLU }]} t={hit - 6} />
      </Stage>
      <Stage>
        <g opacity={1 - F(f, at(scene, 1, 0.0), 10)}>
          <Strip x={120} y={800} c={120} L={7} hatch={[0, 4]} hatchO={F(f, at(scene, 0, 0.55), 10)} tiles={[{ s: 4, len: 3, col: BLU, dx: (1 - F(f, at(scene, 0, 0.3), 24)) * 280, dy: (1 - F(f, at(scene, 0, 0.3), 24)) * -90, o: F(f, at(scene, 0, 0.26), 8) }]} />
        </g>
      </Stage>
      <Sfx at={at(scene, 0, 0.3)} src={SFX.whoosh} volume={0.2} />
      <PillC cx={540} y={392} start={at(scene, 0, 0.3)} color={C.ink} hollow size={46}>把前3个数加起来</PillC>
      {chip > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 790, display: 'flex', justifyContent: 'center', transform: `scale(${chip})`, opacity: Math.min(1, chip * 2) }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 60, padding: '4px 70px', fontSize: 150, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>44</div>
        </div>
      )}
      <Confetti x={540} y={880} start={hit + 4} seed={11} />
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
      <div style={{ opacity: 1 - ease(f, scene.frames - 14, 10) }}>
        <CtaPill start={at(scene, 0)} y={1515} text="练习更多题，就在 vantee.ai" />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 10 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;

void GRN;
