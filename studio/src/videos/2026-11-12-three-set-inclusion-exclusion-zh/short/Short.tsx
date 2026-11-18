import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { C } from '../../../lib/theme';
import { ZH_FONT } from '../../../lib/fonts';
import { Confetti } from '../../../lib/ui';
import { BLU, Chime, GRN, SLATE, VIO, cl, tA, tB, tC, tG, view } from '../parts';
import { Chip, Row, F, bump } from '../ui2';
import { DOTS, MID, PAIR_IDX, SINGLE_IDX, T3, Venn3, ringsOf, type DotSt, type Ring } from '../venn3';
import { SLUG } from '../parts';

export { SLUG };

// Formula short, ~37 s: hook (Venn + dots + the formula) -> proof (stickers, peel, the middle vanishes, add back) -> use (Example 1 only) -> reveal (= frame 0).
// Every number comes from the long video (verify.py: 1, 2, 3, 0, 45, 30, 18, 93, 15, 9, 6, 3, 66).

const K = 95;
const M = view(540, 873, K);
const vio = (s: string) => cl('#7b61ff', s);

const Header: React.FC<{ glow?: number }> = ({ glow = 0 }) => (
  <>
    <Chip x={290} y={262} start={-20} color={BLU} size={64}>+ 单个</Chip>
    <Chip x={770} y={262} start={-20} color={VIO} size={64}>− 两两</Chip>
    <div style={{ transform: `scale(${1 + 0.12 * glow})`, transformOrigin: '540px 420px' }}>
      <Chip x={540} y={372} start={-20} color={GRN} size={64}>+ 三个都在</Chip>
    </div>
  </>
);

const Fig0: React.FC<{ midGlow?: number }> = ({ midGlow = 0 }) => (
  <Stage>
    <Venn3 m={M} k={K} uid="s0" names={1} nameSize={52} dots={(i) => (i === MID && midGlow > 0 ? { glow: { color: GRN, o: midGlow } } : {})} />
  </Stage>
);

const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = bump(f, at(scene, 0, 0.82), at(scene, 0, 0.99)) * (0.6 + 0.4 * Math.sin(f / 4));
  return (
    <>
      <Header glow={Math.max(0, g)} />
      <PushIn frames={scene.frames} origin="540px 873px">
        <Fig0 midGlow={Math.max(0, g)} />
      </PushIn>
    </>
  );
};

// ---------------------------------------------------------------- proof
const TX = [560, 740, 920]; // value columns
const TY = [264, 338, 412];
const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const single = (i: number) => L(0, 0.05) + SINGLE_IDX.indexOf(i) * 3;
  const pairPop = (i: number, j: number) => L(0, 0.36) + PAIR_IDX.indexOf(i) * 4 + j * 2;
  const midPop = [L(0, 0.62), L(0, 0.74), L(0, 0.86)];
  const lensT: Record<string, number> = { AB: L(1, 0.12), AC: L(1, 0.26), BC: L(1, 0.4) };
  const lensT3: Record<string, number> = { AB: L(2, 0.3), AC: L(2, 0.5), BC: L(2, 0.72) };
  const zoom = F(f, L(2, 0.0), 12) * (1 - F(f, L(3, 0.85), 12));
  const ghost = F(f, L(2, 0.84), 8) * (1 - F(f, L(3, 0.12), 6));
  const green = F(f, L(3, 0.12), 6);
  const dots = (i: number): DotSt => {
    const set = DOTS[i].set;
    let rings: Ring[];
    if (set.length === 1) rings = ringsOf(i, () => ease(f, single(i), 4));
    else if (set.length === 2) rings = ringsOf(i, (j) => ease(f, pairPop(i, j), 4), (j) => (j === 1 ? F(f, lensT[set], 16) : 0));
    else {
      rings = ringsOf(i, (j) => ease(f, midPop[j], 4), (j, club) => F(f, lensT3[club === 'C' ? 'AB' : club === 'B' ? 'AC' : 'BC'], 16));
      rings.push({ u: 0.25, color: GRN, o: green });
    }
    return { rings, s: i === MID ? 1 + 1.2 * zoom : 1, ghost: i === MID ? ghost : 0 };
  };
  const lens = (k: string, t3: number) => ({ color: VIO, o: Math.max(bump(f, lensT[k], lensT[k] + 14), bump(f, t3, t3 + 14)) });
  const cell = (r: number, c: number, t: number, text: string, color: string = C.ink) => (
    <div key={`${r}${c}`} style={{ position: 'absolute', left: TX[c] - 70, top: TY[r], width: 140, textAlign: 'center', fontSize: 66, fontWeight: 900, color, opacity: ease(f, t, 6), transform: `scale(${1 + 0.2 * (1 - ease(f, t, 8))})` }}>
      {text}
    </div>
  );
  const arrow = (r: number, c: number, t: number) => (
    <div key={`a${r}${c}`} style={{ position: 'absolute', left: (TX[c] + TX[c + 1]) / 2 - 30, top: TY[r] + 8, width: 60, textAlign: 'center', fontSize: 50, fontWeight: 900, color: C.muted, opacity: ease(f, t, 6) }}>→</div>
  );
  const lab = (r: number, text: string) => (
    <div key={`l${r}`} style={{ position: 'absolute', left: 90, top: TY[r] + 14, width: 360, textAlign: 'right', fontSize: 48, fontWeight: 800, color: C.ink, opacity: ease(f, L(0, 0.5), 8) }}>{text}</div>
  );
  const picks = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      {picks.filter((_, i) => i % 2 === 0).map((i) => <Sfx key={`c${i}`} at={single(i)} src={SFX.click} volume={0.25} />)}
      {[0, 2, 4].map((j) => <Sfx key={`p${j}`} at={pairPop(PAIR_IDX[j], 0)} src={SFX.click} volume={0.25} />)}
      {['AB', 'AC', 'BC'].map((k) => <Sfx key={`l${k}`} at={lensT[k]} src={SFX.click} volume={0.25} />)}
      {['AB', 'AC', 'BC'].map((k) => <Sfx key={`m${k}`} at={lensT3[k]} src={SFX.click} volume={0.25} />)}
      <Sfx at={L(2, 0.0)} src={SFX.whoosh} volume={0.2} />
      <Sfx at={L(3, 0.12)} src={SFX.click} volume={0.3} />
      {lab(0, '1 个社团')}
      {lab(1, '2 个社团')}
      {lab(2, '3 个社团')}
      {cell(0, 0, L(0, 0.64), '1')}
      {cell(1, 0, L(0, 0.78), '2')}
      {cell(2, 0, L(0, 0.92), '3')}
      {arrow(0, 0, L(1, 0.3))}
      {arrow(1, 0, L(1, 0.75))}
      {arrow(2, 0, L(2, 0.85))}
      {cell(0, 1, L(1, 0.3), '1')}
      {cell(1, 1, L(1, 0.78), '1')}
      {cell(2, 1, L(2, 0.88), '0', C.red)}
      {arrow(0, 1, L(3, 0.3))}
      {arrow(1, 1, L(3, 0.42))}
      {arrow(2, 1, L(3, 0.54))}
      {cell(0, 2, L(3, 0.3), '1', GRN)}
      {cell(1, 2, L(3, 0.42), '1', GRN)}
      {cell(2, 2, L(3, 0.54), '1', GRN)}
      <Stage>
        <Venn3 m={M} k={K} uid="sp" names={1} nameSize={52} reg={{ lensAB: lens('AB', lensT3.AB), lensAC: lens('AC', lensT3.AC), lensBC: lens('BC', lensT3.BC) }} dots={dots} />
      </Stage>
      <Chip x={540} y={1020} start={L(2, 0.86)} out={L(3, 0.12)} color={C.red} size={64} popIn>0 张贴纸</Chip>
    </>
  );
};

// ---------------------------------------------------------------- use: Example 1 only
const NUMS: Record<string, [number, number]> = { A: [-2.9, 1.7], B: [2.9, 1.7], C: [0, -3.7], AB: [0, 2.2], AC: [-1.95, -1.1], BC: [1.95, -1.1], ABC: [0, 0.03] };
const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const hit = L(1, 0.84);
  const a = F(f, 2, 16);
  const nm: [string, string, string] = [f >= L(0, 0.52) ? '÷2: 45' : '÷2', f >= L(0, 0.55) ? '÷3: 30' : '÷3', f >= L(0, 0.58) ? '÷5: 18' : '÷5'];
  const pop66 = pop(f, hit);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={L(1, 0.97)} />
      <Chip x={905} y={205} start={4} color={SLATE} size={46}>1 到 90</Chip>
      <Row x={540} y={282} start={L(0, 0.4)} tex={`${tA('45')} + ${tB('30')} + ${tC('18')} =`} res="93" resAt={L(0, 0.62)} size={58} />
      <Row x={540} y={350} start={L(0, 0.78)} tex={`${vio('15 + 9 + 6')} =`} res={vio('30')} resAt={L(0, 0.97)} size={58} />
      <Row x={540} y={418} start={L(1, 0.04)} tex={`93 - 30 + ${tG('3')} =`} res="66" resAt={hit} size={58} />
      <Stage>
        <Venn3 dots={null} m={M} k={K} uid="su" a={a} b={a} c={a} names={1} nameTexts={nm} nameSize={50} reg={{ lensAB: { color: VIO, o: F(f, L(0, 0.7), 10) * 0.9 }, lensAC: { color: VIO, o: F(f, L(0, 0.78), 10) * 0.9 }, lensBC: { color: VIO, o: F(f, L(0, 0.86), 10) * 0.9 }, ABC: { color: GRN, o: F(f, L(1, 0.06), 10) * 0.9 } }} />
        <T3 p={M(NUMS.AB)} t="15" color={VIO} size={60} o={F(f, L(0, 0.72), 8)} />
        <T3 p={M(NUMS.AC)} t="9" color={VIO} size={60} o={F(f, L(0, 0.8), 8)} />
        <T3 p={M(NUMS.BC)} t="6" color={VIO} size={60} o={F(f, L(0, 0.88), 8)} />
        <T3 p={M(NUMS.ABC)} t="3" color={GRN} size={64} o={F(f, L(1, 0.1), 8)} />
      </Stage>
      {pop66 > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 1095, display: 'flex', justifyContent: 'center', transform: `scale(${pop66})`, opacity: Math.min(1, pop66 * 2) }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 44, padding: '2px 64px', fontSize: 120, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>66</div>
        </div>
      )}
      <Confetti x={250} y={1190} start={hit + 4} seed={7} />
      <Confetti x={830} y={1190} start={hit + 4} seed={8} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fade = 1 - F(f, scene.frames - 20, 12);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Header />
      <Fig0 />
      <div style={{ opacity: fade }}>
        <CtaPill start={at(scene, 0)} y={1515} text="练习更多题，就在 vantee.ai" />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 10 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;
void [ringsOf, vio];
