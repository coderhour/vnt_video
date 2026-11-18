import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { ZH_FONT } from '../../../lib/fonts';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { A_B, Arr, Dots, F, Nums, P, PathL, Ring, Streets, eio, glowBg, sm, wordPts, type G, type Num } from '../lat';
import { GE1, PASCAL, lowerOp } from '../figs';
import { AMB, BLU, Chime, GRN, SLUG, TEAL, VIO, cl } from '../parts';

export { SLUG };

// Formula short, ~35 s: hook (Figure H upright + the Pascal card) -> proof (path, left + below, ones, 2 3 3 6, tip) -> use (Example 1: 4 across, 3 up -> 35) -> reveal (= frame 0).
// Every number comes from the long video (1, 2, 3, 6, 4 R, 3 U, 7 choose 3 = 35); see verify.py.

const gS = (tilt: number): G => {
  const s = 140 - 35 * tilt;
  return { a: 5, b: 5, s, X0: 540 - 2.5 * s, Y0: 900 + 2.5 * s, tilt };
};

const Header: React.FC = () => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 10 · 核心公式</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
      <Tex tex={PASCAL} size={78} />
    </div>
  </>
);

const Fig0: React.FC = () => {
  const g = gS(0);
  return (
    <Stage>
      <Streets g={g} />
      <Dots g={g} />
      <A_B g={g} size={52} dA={[-50, 10]} />
    </Stage>
  );
};

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <PushIn frames={scene.frames} origin="540px 900px">
      <Fig0 />
    </PushIn>
  </>
);

// ---------------------------------------------------------------------------------
const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const q = (i: number, t: number, d = 10) => F(f, T(i, t), d);
  const tilt = eio(f, T(3, 0.1), 40);
  const g = gS(tilt);
  const glow = F(f, T(3, 0.55), 14);
  const lo = 1 - 0.7 * glow;
  const zoom = 1 + 0.2 * (F(f, T(3, 0.62), 14) - F(f, T(3, 0.9), 14));
  const zo = P(gS(1), 2, 2);
  // numbers
  const nums: Num[] = [];
  const onesT = T(1, 0.52);
  for (let s = 0; s <= 5; s++) {
    nums.push({ x: s, y: 0, v: 1, at: onesT + s * 4 });
    if (s > 0) nums.push({ x: 0, y: s, v: 1, at: onesT + s * 4 });
  }
  const adds: [number, number, number, number][] = [[1, 1, 2, T(2, 0.2)], [1, 2, 3, T(2, 0.5)], [2, 1, 3, T(2, 0.53)], [2, 2, 6, T(2, 0.82)]];
  adds.forEach(([x, y, v, t]) => nums.push({ x, y, v, at: t }));
  for (let s = 4; s <= 5; s++)
    for (let x = 1; x < s; x++) {
      if (s === 4 && x === 2) continue;
      nums.push({ x, y: s - x, v: Math.round(factorial(s) / (factorial(x) * factorial(s - x))), at: T(2, 0.93) + (s - 4) * 8 });
    }
  const numsG = nums.map((n) => ({ ...n, bg: glowBg(glow) }));
  const walk = [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]] as [number, number][];
  const wp = sm(f, T(0, 0.04), T(0, 0.5));
  const walkO = 1 - F(f, T(1, 0.3), 10);
  const a22 = F(f, T(0, 0.58), 8) * (1 - F(f, T(1, 0.42), 8));
  const box = [P(g, 4, 0), P(g, 0, 4)];
  const row = (y: number, tex: string, s: number, out?: number) => (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: F(f, s, 10) * (out === undefined ? 1 : 1 - F(f, out, 8)) }}>
      <Tex tex={tex} size={80} />
    </div>
  );
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      {[0, 2, 4].map((k) => <Sfx key={k} at={onesT + k * 4} src={SFX.click} volume={0.22} />)}
      {[0, 1, 2, 3].map((k) => <Sfx key={`n${k}`} at={adds[k][3]} src={SFX.click} volume={0.25} />)}
      <Sfx at={T(3, 0.1)} src={SFX.whoosh} />
      <Sfx at={T(3, 0.62)} src={SFX.whoosh} volume={0.2} />
      {row(300, `\\text{路口} = ${cl(VIO, '\\text{左边}')} + ${cl(TEAL, '\\text{下面}')}`, T(0, 0.55), T(3, 0.05))}
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 300, display: 'flex', justifyContent: 'center', opacity: F(f, T(3, 0.6), 10) }}>
        <div style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '8px 44px', fontSize: 72, fontWeight: 900 }}>杨辉三角</div>
      </div>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: `${zo[0]}px ${zo[1]}px` }}>
        <Stage>
          <Streets g={g} o={lowerOp(lo)} />
          <Dots g={g} o={(x, y) => (x + y > 5 ? lo : 1)} />
          <A_B g={g} size={52} dA={[-50, 10]} o={1 - tilt} />
          <PathL g={g} pts={walk} prog={wp} o={walkO} w={14} />
          <Ring p={P(g, 2, 2)} o={a22} r={50} />
          <Arr p={P(g, 1, 2)} q={P(g, 2, 2)} color={VIO} o={F(f, T(0, 0.66), 8) * (1 - F(f, T(1, 0.42), 8))} gap={30} w={12} head={26} />
          <Arr p={P(g, 2, 1)} q={P(g, 2, 2)} color={TEAL} o={F(f, T(0, 0.86), 8) * (1 - F(f, T(1, 0.42), 8))} gap={30} w={12} head={26} />
          <rect x={box[0][0] - 44} y={box[0][1] - 40} width={box[1][0] - box[0][0] + 88} height={80} rx={36} fill="none" stroke={GRN} strokeWidth={7} opacity={F(f, T(3, 0.64), 10)} />
          <Nums g={g} items={numsG} />
        </Stage>
      </div>
    </>
  );
};

const factorial = (n: number): number => (n <= 1 ? 1 : n * factorial(n - 1));

// ---------------------------------------------------------------------------------
const GU: G = { ...GE1, s: 150, X0: 240, Y0: 1290 };
const ANS = wordPts('RRURUUR');

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const q = (i: number, t: number, d = 10) => F(f, T(i, t), d);
  const hit = at(scene, 1, 0.6);
  const lab = pop(f, hit);
  const chip = (x: number, c: string, text: string, s: number) => (
    <div style={{ position: 'absolute', left: x, top: 290, background: c, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap', opacity: F(f, s, 10), transform: `scale(${0.8 + 0.2 * F(f, s, 10)})` }}>{text}</div>
  );
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={at(scene, 1, 0.97)} />
      {[0.1, 0.4, 0.65].map((t, i) => <Sfx key={i} at={T(0, t)} src={SFX.click} volume={0.22} />)}
      {chip(120, BLU, '4 R', T(0, 0.35))}
      {chip(330, AMB, '3 U', T(0, 0.5))}
      {chip(540, '#64748b', '7 步', T(0, 0.62))}
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 400, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: F(f, T(0, 0.78), 10) }}>
        <Tex tex="\binom{7}{3}" size={120} />
      </div>
      <Stage>
        <Streets g={GU} />
        <Dots g={GU} />
        <A_B g={GU} size={52} dA={[-52, 8]} dB={[52, -30]} />
        <PathL g={GU} pts={ANS} prog={sm(f, T(0, 0.08), T(0, 0.6))} w={14} />
      </Stage>
      {lab > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 640, display: 'flex', justifyContent: 'center', transform: `scale(${lab})`, opacity: Math.min(1, lab * 2) }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 60, padding: '4px 64px', fontSize: 130, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>35</div>
        </div>
      )}
      <Confetti x={540} y={720} start={hit + 4} seed={7} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = 1 - ease(f, scene.frames - 14, 8);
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

void [Ring, AMB];
