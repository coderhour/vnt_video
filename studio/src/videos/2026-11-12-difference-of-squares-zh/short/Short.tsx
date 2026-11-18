import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { ZH_FONT } from '../../../lib/fonts';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { AB, DOWN, DimM, FigP, LEFT, R2Dims, RIGHT, UP, TRow, type PS } from '../figp';
import { AMB, Chime, SLUG, VIO, tA, tB, view } from '../parts';
import { FORM } from '../s1';

export { SLUG };

// Formula short: hook (Figure P, 7 x 7 square with the amber corner) -> proof (cut, turn, slide, count) -> use (Example 1 only) -> reveal (= frame 0).
// Every number comes from the long video (verify.py: 7, 3, 49, 9, 40, 4, 10; 52, 48, 4, 100, 400).

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const U = 72;
const M = view(200, 1230, U);
const TX0 = (1080 - 7 * U) / 2 - 200; // centres the 7 x 7 square on frame 0
const SZ = 56;

const START: PS = { o: 1, tint: 1, sq: 1, l: 0, amb: 1, ks: 0, ko: 1, ghost: 0, cut: 0, cut2: 0, mv: [0, 0, 0, 0], blue: 0, green: 0, gridO: 1, count: 0, rows: [0, 0, 0, 0] };
const END: PS = { o: 1, tint: 1, sq: 0, l: 1, amb: 1, ks: 1, ko: 0, ghost: 0, cut: 1, cut2: 1, mv: [1, 1, 1, 1], blue: 0, green: 1, gridO: 1, count: 1, rows: [0, 0, 0, 0] };

const Header: React.FC = () => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 8 · 核心公式</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
      <Tex tex={FORM} size={66} />
    </div>
  </>
);

const Fig: React.FC<{ s: PS; tx: number }> = ({ s, tx }) => (
  <Stage>
    <g transform={`translate(${tx} 0)`}>
      <FigP m={M} s={s} sw={4} />
    </g>
  </Stage>
);

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <PushIn frames={scene.frames} origin="540px 980px">
      <Fig s={START} tx={TX0} />
    </PushIn>
  </>
);

// ---------------------------------------------------------------------------------
const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const kS = T(0, 0.42);
  const ks = ease(f, kS, 30);
  const m0 = T(2, 0.04);
  const mv = [0, 1, 2, 3].map((i) => ease(f, m0 + i * 24, 22));
  const landed = m0 + 3 * 24 + 22;
  const tx = TX0 * (1 - mv[2]) - 40 * mv[2];
  const cutT = T(1, 0.55);
  const fl = pulse(f, T(1, 0.1), T(1, 0.35));
  const zoom = 1 + 0.05 * (F(f, T(3, 0.22), 14) - F(f, T(3, 0.85), 14));
  const s: PS = {
    o: 1, tint: 1 + 2 * fl, sq: 1 - ease(f, kS, 14), l: ease(f, kS, 14), amb: 1, ks, ko: 1 - ease(f, kS + 16, 14), ghost: 0,
    cut: ease(f, cutT, 18), cut2: ease(f, T(1, 0.78), 12), mv, blue: ease(f, m0 - 2, 6) * (1 - ease(f, landed, 8)),
    green: ease(f, T(3, 0.12), 14), gridO: 1, count: ease(f, T(4, 0.0), 14),
    rows: [0, 1, 2, 3].map((i) => pulse(f, T(4, 0.56 + i * 0.07), T(4, 0.6 + i * 0.07))),
  };
  const kx = 4.5 * ks;
  const kLab = F(f, T(0, 0.3)) * (1 - ease(f, kS + 16, 12));
  const row = (y: number, tex: string, a: number) => (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: F(f, a, 10) }}>
      <Tex tex={tex} size={84} />
    </div>
  );
  const dimsL = F(f, T(3, 0.2));
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={kS} src={SFX.whoosh} volume={0.25} />
      <Sfx at={cutT} src={SFX.click} volume={0.3} />
      {mv.map((_, i) => <Sfx key={i} at={m0 + i * 24} src={SFX.whoosh} volume={0.2} />)}
      <Sfx at={T(3, 0.12)} src={SFX.click} volume={0.3} />
      {[0, 1, 2, 3].map((i) => <Sfx key={`r${i}`} at={T(4, 0.56 + i * 0.07)} src={SFX.click} volume={0.25} />)}
      <Header />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '540px 1090px' }}>
        <Fig s={s} tx={tx} />
        <Stage>
          <g transform={`translate(${tx} 0)`}>
            <DimM m={M} a={[0, 0]} b={[0, 7]} n={LEFT} t="a" size={SZ} d={16} o={F(f, T(0, 0.1)) * (1 - ease(f, cutT, 8))} />
            <DimM m={M} a={[4 + kx, 7]} b={[7 + kx, 7]} n={UP} t="b" size={SZ} d={16} o={kLab} />
            <DimM m={M} a={[7 + kx, 4]} b={[7 + kx, 7]} n={RIGHT} t="b" size={SZ} d={16} o={kLab} />
            <AB p={M([3.2, 1.8])} t="a²-b²" size={64} o={F(f, T(1, 0.15)) * (1 - ease(f, cutT, 8))} />
            <R2Dims m={M} mv={mv} size={SZ} o={F(f, T(1, 0.85)) * (1 - ease(f, T(3, 0.1), 8)) * (1 - ease(f, m0 + 68, 8))} />
            <DimM m={M} a={[0, 0]} b={[0, 4]} n={LEFT} t="a-b" size={50} d={14} o={dimsL} />
            <DimM m={M} a={[0, 0]} b={[10, 0]} n={DOWN} t="a+b" size={SZ} d={16} o={F(f, T(3, 0.5))} />
          </g>
        </Stage>
      </div>
      {row(540, '49 - 9 = 40', T(4, 0.12))}
      {row(690, '4 \\times 10 = 40', T(4, 0.62))}
    </>
  );
};
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

// ---------------------------------------------------------------------------------
const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = at(scene, 0, 0.9);
  const chip = pop(f, hit);
  const row = (y: number, toks: { tex: string; tag?: { t: string; color: string } }[], a: number, cx = 540) => (
    <div style={{ opacity: F(f, a, 10) }}>
      <TRow x={0} center={cx} y={y} size={80} toks={toks.map((t) => ({ ...t, tag: t.tag ? { ...t.tag, show: F(f, a + 4, 8) } : undefined }))} />
    </div>
  );
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={at(scene, 0, 0.97)} />
      <Header />
      {row(550, [{ tex: '52^2', tag: { t: 'a', color: VIO } }, { tex: '-' }, { tex: '48^2', tag: { t: 'b', color: AMB } }], at(scene, 0, 0.02))}
      {row(650, [{ tex: '= (52-48)(52+48)' }], at(scene, 0, 0.3))}
      {row(765, [{ tex: '= 4 \\times 100' }], at(scene, 0, 0.58), 330)}
      <Fig s={END} tx={-40} />
      {chip > 0 && (
        <div style={{ position: 'absolute', left: 620, top: 790, transform: `scale(${chip})`, background: C.green, color: '#fff', borderRadius: 44, padding: '0 40px', fontSize: 100, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>400</div>
      )}
      <Stage>
        <Confetti x={760} y={830} start={at(scene, 0, 0.97)} seed={7} />
      </Stage>
    </>
  );
};

// ---------------------------------------------------------------------------------
const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b = 6;
  const seg = (i: number) => ease(f, b + i * 16, 14); // 0..1 each, sequential
  // reverse of the proof: slide up, slide left, turn back, drop, then the corner returns
  const mv = [1 - seg(3), 1 - seg(2), 1 - seg(1), 1 - seg(0)];
  const cutB = b + 4 * 16;
  const kB = cutB + 14;
  const out = 1 - ease(f, scene.frames - 12, 10);
  const s: PS = {
    ...START,
    sq: ease(f, kB + 8, 12), l: 1 - ease(f, kB + 8, 12), ks: 1 - ease(f, kB, 18), ko: ease(f, kB + 4, 14),
    cut: 1 - ease(f, cutB, 10), cut2: 1 - ease(f, cutB, 10),
    mv: [1 - ease(f, b + 3 * 16, 14), 1 - ease(f, b + 2 * 16, 14), 1 - ease(f, b + 1 * 16, 14), 1 - ease(f, b, 14)],
    blue: 0.0, green: 1 - ease(f, b - 6, 8), count: 1 - ease(f, b - 6, 8),
  };
  const tx = -40 + (TX0 + 40) * ease(f, b + 16, 14);
  void [mv, seg];
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      {[0, 1, 2, 3].map((i) => <Sfx key={i} at={b + i * 16} src={SFX.whoosh} volume={0.15} />)}
      <Header />
      <Fig s={s} tx={tx} />
      <div style={{ opacity: out }}>
        <CtaPill start={at(scene, 0)} y={1550} text="练习更多题，就在 vantee.ai" />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 8 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;

void [tA, tB];
