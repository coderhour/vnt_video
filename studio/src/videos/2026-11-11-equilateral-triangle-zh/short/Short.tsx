import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Poly, Stage, type Pt } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { ZH_FONT } from '../../../lib/fonts';
import { BLUE, FigH, FigT, TA, TB, TC, TM } from '../figs';
import { AMB, CHIME, Chime, Pg, R3, SLUG, tA, tH, tS, view, pulse } from '../parts';

export { SLUG };

// Formula short, ~39 s, 1080×1920: hook (formula as a question) → proof (height, 30-60-90, box) → use (hexagon) → reveal.
// Every number comes from the long video (verify.py).

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const A_EQ = `${tA('A')} = \\dfrac{\\sqrt3}{4}${tS('s')}^2`;

// Hook + reveal figure: side 6 at 90 px/unit, x 270..810, apex y≈603, bottom labels ≈1125 (the CTA pill sits at y 1150).
const M0 = view(270, 1070, 90);
// Proof figure: 110 px/unit, x 200..860, apex y≈639.
const MP = view(200, 1210, 110);
// Hexagon at 80 px/unit.
const MH = view(540, 980, 80);

const Header: React.FC<{ question: boolean }> = ({ question }) => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 10 · 核心公式</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 365, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>
      {question && <span style={{ fontSize: 84, fontWeight: 900, fontFamily: ZH_FONT }}>为什么</span>}
      <Tex tex={A_EQ} size={88} />
      {question && <span style={{ fontSize: 84, fontWeight: 900, color: C.red, fontFamily: ZH_FONT }}>？</span>}
    </div>
  </>
);

const Row: React.FC<{ y: number; tex: string; start: number; out?: number; size?: number }> = ({ y, tex, start, out, size = 88 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', ...s, opacity: op }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Header question />
      <PushIn frames={scene.frames} origin="540px 900px">
        <Stage>
          <FigT m={M0} ticks={1} sides={[1, 1, 1]} fillA={F(f, at(scene, 0, 0.55), 20) * 0.6} />
        </Stage>
      </PushIn>
    </>
  );
};

const rot = (p: Pt, c: Pt, deg: number): Pt => {
  const a = (deg * Math.PI) / 180;
  const dx = p[0] - c[0];
  const dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)];
};
const H3 = 3 * R3;
const BOX: Pt[] = [[0, 0], [6, 0], [6, H3], [0, H3]];
const CL: Pt = [1.5, H3 / 2];
const CR: Pt = [4.5, H3 / 2];

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = MP;
  // line 1: height, halves, marks, 30-60-90
  const hp = F(f, at(scene, 0, 0.06), 22);
  const tint = F(f, at(scene, 0, 0.22));
  const rm = F(f, at(scene, 0, 0.32));
  const arcB = F(f, at(scene, 0, 0.42));
  const arc30 = F(f, at(scene, 0, 0.55));
  // line 2: half labels, h
  const l3 = at(scene, 2, 0.0);
  const late = F(f, l3, 10);
  const half = F(f, at(scene, 1, 0.15)) * (1 - late);
  const hLab = F(f, at(scene, 1, 0.55)) * (1 - late);
  // line 3: box + two half-turns
  const box = F(f, at(scene, 2, 0.05), 24);
  const sl1 = F(f, at(scene, 2, 0.3), 30);
  const sl2 = F(f, at(scene, 2, 0.62), 30);
  const green = F(f, at(scene, 3, 0.0), 14);
  const L: Pt[] = [TB, TM, TA];
  const R: Pt[] = [TM, TC, TA];
  const OL: Pt[] = [TB, [0, H3], TA];
  const OR: Pt[] = [[6, 0], [6, H3], TA];
  const gL = L.map((p) => rot(p, CL, 180 * sl1));
  const gR = R.map((p) => rot(p, CR, 180 * sl2));
  const l4a = at(scene, 3, 0.05);
  const l4b = at(scene, 3, 0.42);
  const rp = pop(f, l4b, 30);
  const out2 = at(scene, 2, 0.0);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={at(scene, 2, 0.3)} src={SFX.click} volume={0.28} />
      <Sfx at={at(scene, 2, 0.62)} src={SFX.click} volume={0.28} />
      <Sfx at={at(scene, 0, 0.55)} src={SFX.click} volume={0.22} />
      <Sfx at={at(scene, 1, 0.55)} src={SFX.click} volume={0.22} />
      <Sfx at={l4b - 31} src={SFX.riser} volume={0.25} />
      <Chime at={at(scene, 3, 0.96)} />
      <Stage>
        {box > 0 && late > 0 && (
          <>
            <Pg p={L} m={m} fill={C.violet} fo={0.22} o={late * (1 - green)} />
            <Pg p={R} m={m} fill={C.violet} fo={0.22} o={late * (1 - green)} />
            <Pg p={OL} m={m} fill="#8a91a0" fo={0.26} o={late} />
            <Pg p={OR} m={m} fill="#8a91a0" fo={0.26} o={late} />
          </>
        )}
        <FigT
          m={m}
          hp={hp}
          tintL={tint * (1 - late)}
          tintR={tint * (1 - late)}
          rm={rm * (1 - late)}
          arcBo={arcB * (1 - late)}
          arc30={arc30 * (1 - late)}
          half={half}
          hLab={hLab}
          fillA={green}
          sides={[late, 0, 0]}
          size={64}
        >
          <Poly pts={BOX.map(m)} color={BLUE} width={8} progress={box} />
          {late > 0.5 && green < 1 && (
            <>
              <Pg p={gL} m={m} fill={C.violet} fo={0.4} stroke={C.violet} w={6} o={1} />
              <Pg p={gR} m={m} fill={C.violet} fo={0.4} stroke={C.violet} w={6} o={1} />
            </>
          )}
        </FigT>
      </Stage>
      {/* line 1: the 1 : √3 : 2 ratio */}
      <Row y={310} start={at(scene, 0, 0.55)} out={at(scene, 1, 0.3)} tex={`${tS('1')} : ${tH('\\sqrt3')} : ${tS('2')}`} size={110} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 460, display: 'flex', justifyContent: 'center', ...fadeUp(f, at(scene, 0, 0.7)), opacity: F(f, at(scene, 0, 0.7)) * (1 - F(f, at(scene, 1, 0.3), 8)) }}>
        <div style={{ background: BLUE, color: '#fff', borderRadius: 999, padding: '10px 36px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>30° · 60° · 90°</div>
      </div>
      {/* line 2 */}
      <Row y={290} start={at(scene, 1, 0.55)} out={out2} tex={`${tH('h')} = \\dfrac{\\sqrt3}{2}${tS('s')}`} size={92} />
      {/* line 3 */}
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 340, display: 'flex', justifyContent: 'center', opacity: F(f, at(scene, 2, 0.1)) * (1 - F(f, l4a, 8)) }}>
        <div style={{ background: '#8a91a0', color: '#fff', borderRadius: 999, padding: '10px 36px', fontSize: 56, fontWeight: 900 }}>各占小长方形的一半</div>
      </div>
      {/* line 4 */}
      <Row y={270} start={l4a} tex={`${tA('A')} = \\dfrac12 \\cdot ${tS('s')} \\cdot ${tH('h')}`} size={64} />
      {rp > 0 && (
        <div style={{ position: 'absolute', left: 90, width: 900, top: 425, textAlign: 'center', transform: `scale(${0.5 + 0.5 * rp})`, opacity: Math.min(1, rp * 1.5), background: C.card, borderRadius: 40, padding: '14px 0', boxShadow: `0 0 0 8px ${C.primary}, 0 24px 80px rgba(12,194,129,0.35)` }}>
          <Tex tex={A_EQ} size={92} />
        </div>
      )}
      <Confetti x={540} y={560} start={l4b + 6} seed={21} />
    </>
  );
};

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = at(scene, 1, 0.76);
  const done = F(f, hit, 8);
  const chipPop = pop(f, hit);
  const spokes = [0, 1, 2, 3, 4, 5].map((i) => F(f, at(scene, 0, 0.35 + i * 0.07), 10));
  const tint = [0, 1, 2, 3, 4, 5].map((i) => F(f, at(scene, 0, 0.7 + i * 0.05), 8));
  const hi = pulse(f, at(scene, 1, 0.0), at(scene, 1, 0.5));
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} volume={0.3} />
      <Chime at={at(scene, 1, 0.97)} />
      <Stage>
        <FigH m={MH} draw={1} sideTick={1} bottom4={F(f, 4)} spokes={spokes} tint={tint} hi={hi * 0.0}>
          <g />
        </FigH>
      </Stage>
      <Row y={290} start={at(scene, 1, 0.1)} tex={`\\dfrac{\\sqrt3}{4}\\cdot 16 = 4\\sqrt3`} size={84} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 530, display: 'flex', justifyContent: 'center', opacity: Math.min(1, chipPop * 2), transform: `scale(${chipPop})` }}>
        <div style={{ background: C.green, color: '#fff', borderRadius: 40, padding: '10px 44px', textAlign: 'center', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex="24\sqrt3" size={120} color="#fff" />
        </div>
      </div>
      {done > 0 && <Confetti x={540} y={640} start={hit} seed={5} />}
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => (
  <>
    <Sfx at={0} src={SFX.whoosh} />
    <Header question />
    <Stage>
      <FigT m={M0} ticks={1} sides={[1, 1, 1]} />
    </Stage>
    <CtaPill start={at(scene, 0)} y={1160} text="练习更多题，就在 vantee.ai" />
  </>
);

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 10 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;

void [CHIME, AMB];
