import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { ZH_FONT } from '../../../lib/fonts';
import { Confetti } from '../../../lib/ui';
import { ArcS, Circ, Dt, Ln, O, Tint, Wedge, fade, polar, pt, wedgeLbl, type G } from '../geo';
import { AMB, BLU, Chime, GRN, Lbl, PNK, SLUG, Ticks, TokRow, VIO, tG, tV, tX, tY, type Tok } from '../parts';
import { FORM_TEX, F } from '../s1';

export { SLUG };

// Formula short, ~39 s: hook (Figure F + the formula) -> proof (two isosceles triangles, letters only) -> use (Example 1: 50 -> 100 -> 40) -> reveal (= frame 0).
// Every number comes from the long video (verify.py: 55/110 figure; x, y letters; Example 1: 50 -> 100 -> 80 -> 40).

const g: G = { cx: 540, cy: 940, k: 72, R: 5 };
const Ap = pt(g, 220);
const Bp = pt(g, 330);
const Cp = pt(g, 110);
const Dp = pt(g, 290);
const Op = O(g);

const Header: React.FC = () => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 10 · 核心公式</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
      <Tex tex={FORM_TEX} size={84} />
    </div>
  </>
);

const Fig0: React.FC<{ gf?: number; vf?: number }> = ({ gf = 0, vf = 0 }) => (
  <Stage>
    <Circ g={g} />
    <ArcS g={g} a0={220} a1={330} w={12} />
    <Ln a={Cp} b={Ap} w={5} />
    <Ln a={Cp} b={Bp} w={5} />
    <Ln a={Op} b={Ap} color={VIO} w={6} />
    <Ln a={Op} b={Bp} color={VIO} w={6} />
    <Wedge v={Cp} a={Ap} b={Bp} color={GRN} r={70 + 26 * gf} fo={0.3 + 0.3 * gf} />
    <Wedge v={Op} a={Ap} b={Bp} color={VIO} r={76 + 26 * vf} fo={0.3 + 0.3 * vf} />
    <Dt p={Op} color={VIO} r={12} />
    <Dt p={Ap} r={11} />
    <Dt p={Bp} r={11} />
    <Dt p={Cp} color={GRN} r={13} />
    <Lbl p={polar(Op, 220, g.R * g.k + 52)} text="A" size={60} />
    <Lbl p={polar(Op, 330, g.R * g.k + 52)} text="B" size={60} />
    <Lbl p={polar(Op, 110, g.R * g.k + 52)} text="C" size={60} />
    <Lbl p={polar(Op, 40, 60)} text="O" size={56} color={VIO} />
  </Stage>
);

const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gf = Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - at(scene, 0, 0.5)) / 22)) * Math.PI));
  const vf = Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - at(scene, 0, 0.78)) / 22)) * Math.PI));
  return (
    <>
      <Header />
      <PushIn frames={scene.frames} origin="540px 940px">
        <Fig0 gf={gf} vf={vf} />
      </PushIn>
    </>
  );
};

// ---------------- proof ----------------
const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t: number) => at(scene, i, t);
  const diam = F(f, L(0, 0.05), 24);
  const tintX = F(f, L(0, 0.35), 12);
  const wx = F(f, L(0, 0.72), 10);
  const wAOC = F(f, L(1, 0.35), 10);
  const lineGlow = pulse2(f, L(1, 0.6), L(1, 0.9));
  const wAOD = F(f, L(1, 0.72), 10);
  const tintY = F(f, L(2, 0.1), 12);
  const wy = F(f, L(2, 0.4), 10);
  const w2y = F(f, L(2, 0.7), 10);
  const rows = F(f, L(3, 0.1), 10);
  const boxAt = L(3, 0.8);
  const boxP = pop(f, boxAt);
  const rowsOut = 1 - F(f, boxAt, 8);
  const zoom = 1 + 0.12 * (F(f, boxAt, 10) - F(f, boxAt + 26, 14));
  const glowC = pulse2(f, L(3, 0.18), L(3, 0.4));
  const glowO = pulse2(f, L(3, 0.45), L(3, 0.7));
  const dim = 1;
  void dim;
  const lbl = (p: [number, number], t: string, o: number, c: string, s = 60) => <Lbl p={p} text={t} color={c} size={s} o={o} />;
  const wlO = polar(Op, 165, 140);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={L(0, 0.05)} src={SFX.whoosh} volume={0.2} />
      {[L(0, 0.72), L(1, 0.72), L(2, 0.7)].map((t, i) => <Sfx key={i} at={t} src={SFX.click} volume={0.25} />)}
      <Sfx at={boxAt - 6} src={SFX.whoosh} volume={0.25} />
      <Chime at={L(3, 0.97)} />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '540px 940px' }}>
        <Stage>
          <Circ g={g} />
          <Tint pts={[Op, Ap, Cp]} color={BLU} o={tintX} fo={0.16} />
          <Tint pts={[Op, Bp, Cp]} color={PNK} o={tintY} fo={0.16} />
          <Ln a={Cp} b={Ap} w={5} />
          <Ln a={Cp} b={Bp} w={5} />
          <Ln a={Op} b={Ap} color={VIO} w={6} />
          <Ln a={Op} b={Cp} color={VIO} w={6} o={tintX} />
          <Ln a={Op} b={Bp} color={VIO} w={6} o={tintY} />
          <Ln a={Cp} b={Dp} color={C.ink} w={3} dash="12 10" p={diam} o={1 - lineGlow} />
          <Ln a={Cp} b={Dp} color={AMB} w={11} o={lineGlow} />
          <Ticks p={Op} q={Ap} n={1} color={VIO} o={tintX} />
          <Ticks p={Op} q={Cp} n={1} color={VIO} o={tintX} />
          <Ticks p={Op} q={Bp} n={2} color={VIO} o={tintY} />
          <Wedge v={Ap} a={Op} b={Cp} color={BLU} r={74} o={wx} />
          <Wedge v={Cp} a={Op} b={Ap} color={BLU} r={80} o={wx} />
          {lbl(wedgeLbl(Ap, Op, Cp, 130), 'x', wx, BLU)}
          {lbl(wedgeLbl(Cp, Op, Ap, 135), 'x', wx, BLU)}
          <Wedge v={Op} a={Ap} b={Cp} color={VIO} r={62} o={wAOC * (1 - wAOD)} fo={0.35} />
          {lbl([wlO[0] - 18, wlO[1] - 60], '180° − 2x', wAOC * (1 - wAOD), VIO, 44)}
          <Wedge v={Op} a={Ap} b={Dp} color={BLU} r={66} o={wAOD} fo={0.4} />
          {lbl(polar(Op, 255, 126), '2x', wAOD, BLU)}
          <Wedge v={Bp} a={Op} b={Cp} color={PNK} r={72} o={wy} />
          <Wedge v={Cp} a={Op} b={Bp} color={PNK} r={100} o={wy} />
          {lbl(wedgeLbl(Bp, Op, Cp, 105), 'y', wy, PNK)}
          {lbl(wedgeLbl(Cp, Op, Bp, 215), 'y', wy, PNK)}
          <Wedge v={Op} a={Bp} b={Dp} color={PNK} r={78} o={w2y} fo={0.4} />
          {lbl(polar(Op, 310, 158), '2y', w2y, PNK)}
          <Wedge v={Cp} a={Ap} b={Bp} color={GRN} r={110} o={glowC} fo={0.25} w={6} />
          <Wedge v={Op} a={Ap} b={Bp} color={VIO} r={110} o={glowO} fo={0.25} w={6} />
          <Dt p={Op} color={VIO} r={12} />
          <Dt p={Ap} r={11} />
          <Dt p={Bp} r={11} />
          <Dt p={Cp} color={GRN} r={13} />
          <Dt p={Dp} r={11} o={diam > 0.95 ? 1 : 0} />
          <Lbl p={polar(Op, 220, g.R * g.k + 52)} text="A" size={56} />
          <Lbl p={polar(Op, 330, g.R * g.k + 52)} text="B" size={56} />
          <Lbl p={polar(Op, 110, g.R * g.k + 52)} text="C" size={56} />
          <Lbl p={[Dp[0] + 56, Dp[1] + 8]} text="D" size={56} o={fade(f, L(0, 0.4))} />
          <Lbl p={polar(Op, 30, 60)} text="O" size={52} color={VIO} />
        </Stage>
      </div>
      <div style={{ opacity: rows * rowsOut }}>
        <TokRow x={110} y={262} size={72} toks={tk(f, [[`${tG('\\angle ACB')} =`, L(3, 0.1)], [`${tX('x')} + ${tY('y')}`, L(3, 0.2)]])} />
        <TokRow x={110} y={362} size={72} toks={tk(f, [[`${tV('\\angle AOB')} =`, L(3, 0.4)], [`${tX('2x')} + ${tY('2y')}`, L(3, 0.58)]])} />
      </div>
      {boxP > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 300, display: 'flex', justifyContent: 'center', transform: `scale(${boxP})`, opacity: Math.min(1, boxP) }}>
          <div style={{ background: C.card, border: `7px solid ${C.green}`, borderRadius: 30, padding: '14px 36px', boxShadow: '0 14px 40px rgba(33,196,93,0.28)', whiteSpace: 'nowrap' }}>
            <Tex tex={FORM_TEX} size={84} />
          </div>
        </div>
      )}
    </>
  );
};

const pulse2 = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const tk = (f: number, parts: [string, number][]): Tok[] => parts.map(([tex, t]) => ({ tex, show: F(f, t, 10) }));

// ---------------- use: Example 1 ----------------
const u: G = { cx: 540, cy: 960, k: 60, R: 5 };
const uA = pt(u, 100);
const uB = pt(u, 215);
const uC = pt(u, 315);
const uO = O(u);

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t: number) => at(scene, i, t);
  const hit = L(1, 0.78);
  const rad = F(f, L(0, 0.5), 18);
  const wO = F(f, L(0, 0.62), 10);
  const t100 = F(f, L(0, 0.8), 8);
  const q = F(f, L(1, 0.0), 10);
  const t80 = F(f, L(1, 0.3), 8);
  const chip = pop(f, hit);
  const qOut = 1 - F(f, hit, 6);
  const row = (y: number, parts: [string, number][]) => <TokRow x={170} y={y} size={72} toks={tk(f, parts)} />;
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={L(0, 0.62)} src={SFX.click} volume={0.25} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={L(1, 0.97)} />
      {row(270, [[`${tG('50^\\circ')} \\times 2 =`, L(0, 0.35)], [tV('100^\\circ'), L(0, 0.8)]])}
      {row(370, [[`180^\\circ - ${tV('100^\\circ')} =`, L(1, 0.05)], ['80^\\circ', L(1, 0.3)]])}
      {row(470, [['80^\\circ \\div 2 =', L(1, 0.45)]])}
      <Stage>
        <Circ g={u} />
        <Ln a={uA} b={uB} w={5} />
        <Ln a={uB} b={uC} w={5} />
        <Ln a={uC} b={uA} w={5} />
        <Ln a={uO} b={uB} color={VIO} w={6} p={rad} />
        <Ln a={uO} b={uC} color={VIO} w={6} p={rad} />
        <Wedge v={uA} a={uB} b={uC} color={GRN} r={58} />
        <Lbl p={[uA[0], uA[1] + 112]} text="50°" size={60} color={GRN} />
        <Wedge v={uO} a={uB} b={uC} color={VIO} r={56} o={wO} />
        <Lbl p={polar(uO, 265, 112)} text="100°" size={52} color={VIO} o={t100} />
        <Wedge v={uB} a={uO} b={uC} color={BLU} r={70} o={q} fo={0.25} />
        <Lbl p={wedgeLbl(uB, uO, uC, 124)} text="?" size={72} color={C.ink} o={q * qOut} />
        <Lbl p={wedgeLbl(uB, uO, uC, 124)} text="40°" size={52} color={C.green} o={F(f, hit + 6, 8)} />
        <Dt p={uO} color={VIO} r={10} />
        <Dt p={uA} r={10} />
        <Dt p={uB} r={10} />
        <Dt p={uC} r={10} />
        <Lbl p={[uA[0] + 60, uA[1] - 10]} text="A" size={56} />
        <Lbl p={polar(uO, 215, u.R * u.k + 48)} text="B" size={56} />
        <Lbl p={polar(uO, 315, u.R * u.k + 48)} text="C" size={56} />
      </Stage>
      {chip > 0 && (
        <div style={{ position: 'absolute', left: 560, width: 300, top: 466, display: 'flex', justifyContent: 'flex-start', transform: `scale(${chip})`, transformOrigin: '0 50%', opacity: Math.min(1, chip * 2) }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 50, padding: '2px 40px', fontSize: 88, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>40°</div>
        </div>
      )}
      <Confetti x={680} y={500} start={hit + 4} seed={5} />
    </>
  );
};

// ---------------- reveal ----------------
const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = 1 - ease(f, scene.frames - 20, 8);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Header />
      <Fig0 />
      <div style={{ opacity: out }}>
        <CtaPill start={at(scene, 0)} y={1515} text="练习更多题，就在 vantee.ai" />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 10 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;

void [Chime, pulse2];
