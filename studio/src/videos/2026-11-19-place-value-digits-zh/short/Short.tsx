import { useCurrentFrame } from 'remotion';
import { ZH_FONT } from '../../../lib/fonts';
import { ease } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { DTile, pitch } from '../kit';
import { AMB, Chime, SLUG, VIO, tA, tB, tG, tR } from '../parts';

export { SLUG };

// Formula short, ~40 s: hook (82 <-> 28, gap = 9 x ?) -> proof (rods and cubes: +2 x 9, -8 x 9 = 54, = 9(a-b)) -> use (gap 36 -> a-b = 4) -> reveal (= frame 0).
// Every number is in the long video (82, 28, 54, 8, 2, 6, 36, 4).

const L = { chip: 'AMC 8 · 核心公式', gap: '差', minus: '各少9', plus: '各多9', t8: '8个十', o2: '2个一', t2: '2个十', o8: '8个一' };
const GRNL = C.primary;
const GRID = 'rgba(40,50,80,0.28)';
const lerp = (f: number, a: number, b: number) => Math.max(0, Math.min(1, (f - a) / Math.max(1, b - a)));
const E = (f: number, a: number, d = 12) => ease(f, a, d);

const Header: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>{L.chip}</div>
  </div>
);

/** A centred line of maths (HTML), fades up at `start`, away at `out`. */
const CEq: React.FC<{ y: number; tex: string; start: number; size?: number; out?: number; framed?: boolean }> = ({ y, tex, start, size = 70, out, framed }) => {
  const f = useCurrentFrame();
  const p = E(f, start, 12);
  const o = p * (out === undefined ? 1 : 1 - E(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - p) * 24}px)` }}>
      <div style={framed ? { border: `6px solid ${C.primary}`, borderRadius: 26, padding: '6px 34px', background: C.card } : undefined}>
        <Tex tex={tex} size={size} />
      </div>
    </div>
  );
};

const Lab: React.FC<{ x: number; y: number; text: string; color: string; o: number; size?: number }> = ({ x, y, text, color, o, size = 44 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x - 250, width: 500, top: y, textAlign: 'center', fontSize: size, fontWeight: 900, color, opacity: o, whiteSpace: 'nowrap' }}>{text}</div>
  );

// ---------------------------------------------------------------------------------
// hook / reveal figure: 8 2 <-> 2 8 and "gap = 9 x ?"
const TS = 1;
const TP = pitch(TS);
const Fig0: React.FC = () => (
  <>
    <DTile x={150} y={420} ch="8" color={VIO} s={TS} />
    <DTile x={150 + TP} y={420} ch="2" color={AMB} s={TS} />
    <div style={{ position: 'absolute', left: 150 + 2 * TP, width: 780 - 2 * 2 * TP - 0, top: 420, height: 124 * TS, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 90, fontWeight: 900, color: C.muted }}>⇄</div>
    <DTile x={930 - 2 * TP + 14 * TS} y={420} ch="2" color={AMB} s={TS} />
    <DTile x={930 - TP + 14 * TS} y={420} ch="8" color={VIO} s={TS} />
    <CEq y={670} tex={`82 - 28 = ?`} size={160} start={-20} />
    <CEq y={940} tex={`\\text{${L.gap}} = 9 \\times ?`} size={120} start={-20} />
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
const S = 42; // cube size
const BY = 1140; // baseline (bottom of the rods)
const cyk = (k: number) => BY - S * (k + 1);
const vx0 = (i: number) => 60 + 50 * i;
const vx1 = (i: number) => 560 + 50 * i;
const ax0 = (j: number) => 640 + 76 * j;
const ax1 = (j: number) => 130 + 76 * j;

const Cube: React.FC<{ x: number; y: number; fill: string; stroke: string; o?: number; sw?: number }> = ({ x, y, fill, stroke, o = 1, sw = 2 }) =>
  o <= 0 ? null : <div style={{ position: 'absolute', left: x, top: y, width: S, height: S, boxSizing: 'border-box', background: fill, border: `${sw}px solid ${stroke}`, opacity: o }} />;

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: number) => at(scene, i, t);
  const tRod = (i: number) => w(0, 0.04 + 0.045 * i);
  const tCube = (j: number) => w(0, 0.52 + 0.07 * j);
  const tFlip = w(0, 0.8);
  const tGrow = (j: number) => w(1, 0.04 + 0.12 * j);
  const tShr = (i: number) => w(1, 0.5 + 0.045 * i);
  const tSl = w(2, 0) - 4;
  const sl = lerp(f, tSl, tSl + 26);
  const slE = sl * sl * (3 - 2 * sl);
  const sw = lerp(f, tFlip, tFlip + 24);
  const tp = pitch(0.55);
  const lab1 = E(f, tCube(1) + 8, 8) * (1 - E(f, tGrow(0), 8));
  const lab3 = E(f, tSl + 26, 8);
  const tagO = 1 - E(f, tSl, 8);
  const out2 = w(3, 0);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={tFlip} src={SFX.whoosh} volume={0.25} />
      <Sfx at={tGrow(0) + 6} src={SFX.click} volume={0.3} />
      <Sfx at={tGrow(1) + 6} src={SFX.click} volume={0.3} />
      <Sfx at={tShr(0)} src={SFX.whoosh} volume={0.2} />
      <Sfx at={tSl} src={SFX.whoosh} volume={0.2} />
      <Sfx at={w(3, 0.55)} src={SFX.click} volume={0.3} />
      <Chime at={w(2, 0.93)} />
      {/* the number as tiles: 8 2 flips to 2 8 */}
      <div style={{ opacity: 1 }}>
        <DTile x={540 - tp + tp * sw} y={362 - 26 * Math.sin(Math.PI * sw)} ch="8" color={VIO} s={0.55} o={E(f, 2, 8)} />
        <DTile x={540 + 6 - tp * sw + 6 * 0} y={362 + 26 * Math.sin(Math.PI * sw)} ch="2" color={AMB} s={0.55} o={E(f, 2, 8)} />
      </div>
      {/* violet rods: 8 tens, each shrinks to one cube */}
      {Array.from({ length: 8 }, (_, i) => {
        const ap = E(f, tRod(i), 10);
        const g = lerp(f, tShr(i), tShr(i) + 22);
        const x = vx0(i) + (vx1(i) - vx0(i)) * slE;
        return (
          <div key={i} style={{ opacity: ap }}>
            {Array.from({ length: 10 }, (_, k) => {
              const gk = k === 0 ? 0 : Math.max(0, Math.min(1, g * 9 - (9 - k)));
              return (
                <div key={k}>
                  <Cube x={x} y={cyk(k) - (1 - ap) * 30} fill={`${VIO}b8`} stroke={GRID} o={1 - gk} />
                  <Cube x={x} y={cyk(k) - (1 - ap) * 30} fill="rgba(154,165,184,0.25)" stroke="rgba(154,165,184,0.45)" o={gk * (1 - slE)} />
                </div>
              );
            })}
            
          </div>
        );
      })}
      {/* amber cubes: 2 ones, each grows into a rod */}
      {[0, 1].map((j) => {
        const ap = E(f, tCube(j), 10);
        const p = lerp(f, tGrow(j), tGrow(j) + 24);
        const x = ax0(j) + (ax1(j) - ax0(j)) * slE;
        return (
          <div key={j} style={{ opacity: ap }}>
            <Cube x={x} y={cyk(0) - (1 - ap) * 30} fill={`${AMB}b8`} stroke={GRID} />
            {Array.from({ length: 9 }, (_, n) => (p < (n + 1) / 9 - 0.0001 ? null : <Cube key={n} x={x} y={cyk(n + 1)} fill={`${AMB}66`} stroke={GRNL} sw={3} />))}
            
          </div>
        );
      })}
      <Lab x={260} y={BY + 22} text={L.t8} color={VIO} o={lab1} />
      <Lab x={700} y={BY + 22} text={L.o2} color={AMB} o={lab1} />
      <Lab x={260} y={640} text={L.minus} color={C.muted} size={52} o={E(f, tShr(0) + 4, 8) * tagO} />
      <Lab x={ax0(0) + 59} y={640} text={L.plus} color={GRNL} size={52} o={E(f, tGrow(0) + 6, 8) * tagO} />
      <Lab x={190} y={BY + 22} text={L.t2} color={AMB} o={lab3} />
      <Lab x={760} y={BY + 22} text={L.o8} color={VIO} o={lab3} />
      {/* totals */}
      <CEq y={430} tex={`${tG('+2 \\times 9')}\\quad ${tR('-8 \\times 9')}`} size={78} start={w(2, 0.04)} out={out2} />
      <CEq y={540} tex={`= ${tR('-6 \\times 9')}`} size={78} start={w(2, 0.5)} out={out2} />
      <CEq y={555} tex={`82 - 28 = ${tG('54')}`} size={84} start={w(2, 0.86)} out={out2} framed />
      {/* the rule */}
      <CEq y={430} tex={`6 = ${tA('8')} - ${tB('2')}`} size={84} start={w(3, 0.12)} />
      <CEq y={550} tex={`9(${tA()} - ${tB()})`} size={110} start={w(3, 0.6)} framed />
    </>
  );
};

// ---------------------------------------------------------------------------------
const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: number) => at(scene, i, t);
  const hit = w(1, 0.9);
  const a = E(f, hit, 10);
  const pop = a * (1 + 0.22 * Math.sin(Math.PI * lerp(f, hit, hit + 14)));
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={w(1, 0.0)} src={SFX.click} volume={0.25} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={w(1, 0.97)} />
      <CEq y={380} tex={`\\overline{${tA()}${tB()}} - \\overline{${tB()}${tA()}} = 36`} size={104} start={0} />
      <CEq y={560} tex={`9(${tA()} - ${tB()}) = 36`} size={104} start={w(1, 0.02)} />
      <CEq y={740} tex={`${tA()} - ${tB()} =`} size={104} start={w(1, 0.45)} out={undefined} />
      <div style={{ position: 'absolute', left: 770, top: 735, width: 130, height: 130, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 90, fontWeight: 900, transform: `scale(${pop})`, opacity: a, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>4</div>
      <Confetti x={835} y={800} start={hit + 8} seed={5} />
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
