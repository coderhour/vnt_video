import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import type { SceneComponent, Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { ZH_FONT } from '../../../lib/fonts';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { Brace, Cell, Hop, QFig } from '../fig';
import { Chime, SLUG, at, tA, tN, tR, tS, VIO, AMB, GRN, BLU } from '../parts';

export { SLUG };

// Formula short, ~40 s: hook (halving square + the sum as a question) -> proof (row x3, slide, subtract; letters; fill to P10) ->
// use (Example 1 only) -> reveal (= frame 0). Every number comes from the long video (verify.py).

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const Q_SUM = `\\tfrac12 + \\tfrac14 + \\tfrac18 + \\cdots = 1\\ ?`;
const SQ = { x: 170, y: 540, S: 740 };
const Q0 = [-30, -30, -30]; // P1-P3 on screen from frame 0

const Header: React.FC = () => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 10 · 核心公式</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
      <Tex tex={Q_SUM} size={80} />
    </div>
  </>
);

const Fig0: React.FC = () => (
  <Stage>
    <QFig ox={SQ.x} oy={SQ.y} S={SQ.S} starts={Q0} labels={[-30, -30, -30]} />
  </Stage>
);

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <PushIn frames={scene.frames} origin="540px 900px">
      <Fig0 />
    </PushIn>
  </>
);

const Row: React.FC<{ y: number; tex: string; start: number; size?: number; out?: number }> = ({ y, tex, start, size = 80, out }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 10) * (out === undefined ? 1 : 1 - F(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

// ---- proof ----
const CX = (k: number) => 70 + 180 * k; // column left edges, cells 164 wide
const CWS = 164;
const R1 = 580;
const R2 = 760;
const N1 = ['2', '6', '18', '54'];
const N2 = ['6', '18', '54', '162'];

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, at(scene, i, t), d);
  const cin = [0.02, 0.1, 0.2, 0.3].map((t) => at(scene, 0, t));
  const arcs = [0.46, 0.5, 0.54].map((t) => at(scene, 0, t));
  const dropT = at(scene, 0, 0.56);
  const mt = [0.6, 0.64, 0.68, 0.72].map((t) => at(scene, 0, t));
  const slideT = at(scene, 0, 0.78);
  const slide = F(f, slideT, 24);
  const st = [0.08, 0.2, 0.32].map((t) => at(scene, 1, t));
  const sk = (c: number) => F(f, st[c - 1], 8);
  const gone = (c: number) => 1 - F(f, st[c - 1] + 10, 8);
  const numOut = 1 - g(2, 0.0, 8);
  const L1 = [`${tA()}`, `${tA()}${tR()}`, `${tA()}${tR()}^{2}`, '\\cdots', `${tA()}${tR()}^{${tN('n-1')}}`];
  const letIn = g(2, 0.0, 8) * (1 - g(2, 0.2, 8));
  // zoom on the boxed formula
  const zT = at(scene, 2, 0.28);
  const zoom = 1 + 0.15 * (F(f, zT, 14) - F(f, zT + 40, 14));
  const fillT = [0.5, 0.54, 0.58, 0.62, 0.66, 0.7, 0.74].map((t) => at(scene, 2, t));
  const starts = [-30, -30, -30, ...fillT];
  const sqIn = g(2, 0.46, 12);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={slideT} src={SFX.whoosh} volume={0.3} />
      {st.map((t, i) => <Sfx key={i} at={t} src={SFX.click} volume={0.25} />)}
      <Sfx at={zT} src={SFX.whoosh} volume={0.2} />
      <div style={{ position: 'absolute', inset: 0, opacity: numOut }}>
        <Stage>
          <Brace x0={CX(0)} x1={CX(3) + CWS} y={R1 - 14} dir={-1} o={F(f, cin[3], 8)} label="S" lsize={64} />
          {[0, 1, 2].map((i) => (
            <Hop key={i} x0={CX(i) + CWS / 2} x1={CX(i + 1) + CWS / 2} y={R1 - 4} label="×3" o={F(f, arcs[i], 8) * (1 - F(f, dropT, 8))} />
          ))}
        </Stage>
        {N1.map((t, c) => (
          <Cell key={c} x={CX(c)} y={R1} w={CWS} h={130} size={76} tex={t} o={F(f, cin[c], 8) * (c >= 1 && c <= 3 ? gone(c) : 1)} strike={c >= 1 && c <= 3 ? sk(c) : 0} edge={c === 0 && g(1, 0.6) > 0 ? GRN : C.line} edgeW={c === 0 ? 4 + 5 * g(1, 0.6) : 4} />
        ))}
        {N2.map((t, j) => {
          const c = j + 1;
          const m = F(f, mt[j], 10);
          return (
            <Cell key={j} x={CX(j) + 160 * slide} y={R1 + (R2 - R1) * F(f, dropT, 16)} w={CWS} h={130} size={76} tex={N1[j]} tex2={t} m={m} edge={j === 3 && g(1, 0.6) > 0 ? GRN : AMB} edgeW={5} fill={m > 0.5 ? '#fff7e8' : C.card} o={F(f, dropT, 6) * (c <= 3 ? gone(c) : 1)} strike={c <= 3 ? sk(c) : 0} />
          );
        })}
        <Row y={950} tex={`162 - 2 = 160 = 2${tS('S')}`} start={at(scene, 1, 0.42)} size={84} />
        <Row y={1090} tex={`${tS('S')} = ${tS('80')}`} start={at(scene, 1, 0.82)} size={120} />
      </div>
      {/* letters */}
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 580, display: 'flex', justifyContent: 'center', gap: 12, opacity: letIn }}>
        {L1.map((t, i) => (
          <div key={i} style={{ width: 180, height: 130, background: C.card, border: `4px solid ${C.line}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>
            <Tex tex={t} size={52} />
          </div>
        ))}
      </div>
      {/* boxed formula */}
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 290, display: 'flex', justifyContent: 'center', opacity: g(2, 0.16, 8), transform: `scale(${(0.7 + 0.3 * pop(f, at(scene, 2, 0.16))) * zoom})`, transformOrigin: '540px 440px' }}>
        <div style={{ background: C.card, border: `8px solid ${GRN}`, borderRadius: 40, padding: '18px 54px', boxShadow: '0 16px 50px rgba(12,194,129,0.3)' }}>
          <Tex tex={`${tS()} = ${tA()} \\cdot \\dfrac{${tR()}^{${tN()}} - 1}{${tR()} - 1}`} size={100} />
        </div>
      </div>
      <Stage>
        <QFig ox={80} oy={650} S={420} starts={starts} op={sqIn} />
      </Stage>
      <div style={{ position: 'absolute', left: 560, top: 700, opacity: g(2, 0.62), whiteSpace: 'nowrap' }}>
        <div style={{ border: `7px solid ${AMB}`, borderRadius: 999, padding: '0 28px', background: C.card, display: 'inline-block' }}>
          <Tex tex={`-1 < ${tR('r')} < 1`} size={52} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 560, top: 830, opacity: g(2, 0.7), whiteSpace: 'nowrap' }}>
        <Tex tex={`${tR('r')}^{${tN()}} \\to 0`} size={72} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 1100, display: 'flex', justifyContent: 'center', opacity: g(2, 0.82, 10), transform: `scale(${0.8 + 0.2 * pop(f, at(scene, 2, 0.82))})` }}>
        <div style={{ background: C.card, border: `7px solid ${GRN}`, borderRadius: 34, padding: '8px 44px', boxShadow: '0 12px 40px rgba(12,194,129,0.3)' }}>
          <Tex tex={`${tS('S_\\infty')} = \\dfrac{${tA()}}{1 - ${tR()}}`} size={82} />
        </div>
      </div>
    </>
  );
};

// ---- use: Example 1 only ----
const UX = [70, 240, 410];
const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, at(scene, i, t), d);
  const hit = at(scene, 1, 0.8);
  const lab = pop(f, hit);
  const cin = [0.06, 0.14, 0.22].map((t) => at(scene, 0, t));
  const cell = (x: number, w: number, tex: string, o: number, key: string | number) => (
    <div key={key} style={{ position: 'absolute', left: x, top: 450, width: w, height: 130, opacity: o, background: C.card, border: `4px solid ${C.line}`, borderRadius: 22, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      <Tex tex={tex} size={72} />
    </div>
  );
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={at(scene, 1, 0.97)} />
      <Stage>
        {[0, 1].map((i) => <Hop key={i} x0={UX[i] + 80} x1={UX[i + 1] + 80} y={446} label="×2" o={g(0, 0.3 + i * 0.06)} />)}
      </Stage>
      {['3', '6', '12'].map((t, i) => cell(UX[i], 160, t, F(f, cin[i], 8), i))}
      <div style={{ position: 'absolute', left: 590, top: 450, width: 90, height: 130, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: g(0, 0.4) }}>
        <Tex tex="\cdots" size={64} />
      </div>
      {cell(690, 230, '1536', g(0, 0.5), 'last')}
      <Row y={640} tex={`1536 \\div 3 = 512 = ${tR('2')}^{${tN('9')}}`} start={at(scene, 0, 0.58)} size={78} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 790, display: 'flex', justifyContent: 'center', opacity: g(0, 0.8), transform: `scale(${0.7 + 0.3 * pop(f, at(scene, 0, 0.8))})` }}>
        <div style={{ background: BLU, color: '#fff', borderRadius: 999, padding: '4px 50px', fontSize: 72, fontWeight: 900 }}>10 项</div>
      </div>
      <Row y={930} tex={`3\\,(2^{${tN('10')}} - 1)`} start={at(scene, 1, 0.12)} size={96} />
      {lab > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 1090, display: 'flex', justifyContent: 'center', transform: `scale(${lab})`, opacity: Math.min(1, lab * 2) }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 50, padding: '4px 70px', fontSize: 150, fontWeight: 900, boxShadow: '0 20px 50px rgba(33,196,93,0.35)' }}>3069</div>
        </div>
      )}
      <Confetti x={540} y={1190} start={hit + 4} seed={11} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = 1 - F(f, scene.frames - 26, 12);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Header />
      <Fig0 />
      <div style={{ opacity: out }}>
        <CtaPill start={at(scene, 0)} y={1565} text="练习更多题，就在 vantee.ai" />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 10 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;
void VIO;
