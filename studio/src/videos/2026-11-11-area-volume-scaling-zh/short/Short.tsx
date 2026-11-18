import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Poly, Stage, type Pt } from '../../../lib/grid';
import { CtaPill, MUSIC, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { ZH_FONT } from '../../../lib/fonts';
import { BIG2, BIG3, BoxOutline, CELLS, CubeAt, FigE, GAP, Mover, PIECES3, Piece, SH_AMB, T, piece3Pts, shift } from '../figs';
import { AMB, BLU, CHIME, Chime, Lbl, SLUG, VIO, tK, view } from '../parts';

export { SLUG };

// Formula short, ~40 s, 1080×1920. Every number comes from the long video (verify.py).
//   hook   frame 0: title + Figure P (T and the empty ×2 outline), no fade
//   proof  4 copies fill the ×2 triangle, 9 fill the ×3, 8 cubes fill the 2×2×2, the three-row formula card
//   use    Figure E (Example 1): 4 × 3² = 36
//   reveal frame 0's figure again (clean loop) + CTA pill

const F = (f: number, a: number, d = 12) => ease(f, a, d);

const PL = view(40, 1100, 70); // stamp T
const PB = view(350, 1100, 70); // ×2 triangle
const SL3 = view(40, 1100, 45); // ×3 stamp
const SB3 = view(270, 1100, 45);
const EM = view(100, 1200, 65);
const CB = view(330, 1100, 140);

const Header: React.FC<{ question: boolean }> = () => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 10 · 核心公式</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', fontSize: 96, fontWeight: 900, whiteSpace: 'nowrap' }}>
      <>为什么面积是 <span style={{ color: C.red, margin: '0 18px' }}>4 倍</span>？</>
    </div>
  </>
);

const FigP: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <g opacity={o}>
    <Piece p={T} m={PL} fo={0.25} stroke={AMB} w={7} />
    <Poly pts={BIG2.map(PB)} color={BLU} width={9} progress={1} />
  </g>
);

const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const glow = 0.15 * Math.max(0, Math.sin((f / scene.frames) * Math.PI * 3));
  return (
    <>
      <Header question />
      <Stage>
        <FigP />
        <Poly pts={BIG2.map(PB)} color={BLU} width={9} fill={BLU} fillOpacity={glow} progress={1} />
        <Lbl p={PB([4, -0.9])} text="×2" color={VIO} o={F(f, at(scene, 0, 0.5), 8)} size={64} />
      </Stage>
    </>
  );
};

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // L0: P1..P3 slide in, P4 turns and slides in
  const t0 = at(scene, 0, 0.04);
  const V: Pt[] = [[0, 0], [4, 0], [1, 3]];
  const mv = V.map((_, i) => F(f, t0 + i * 26, 22));
  const r4 = at(scene, 0, 0.64);
  const rot = F(f, r4, 18);
  const mv4 = F(f, r4 + 18, 24);
  const landed = mv.filter((v) => v >= 0.999).length + (mv4 >= 0.999 ? 1 : 0);
  // L1: ×3
  const l1 = at(scene, 1, 0.34);
  const swap = F(f, l1, 12);
  const st = (i: number) => l1 + 8 + i * 6;
  const mvs = PIECES3.map((_, i) => F(f, st(i), 12));
  const n9 = mvs.filter((v) => v >= 0.999).length;
  // L2: chips + cube
  const cube = at(scene, 2, 0.5);
  const cubeIn = F(f, cube, 10);
  const cells = CELLS(2).map((_, i) => F(f, cube + 6 + i * 8, 8));
  const n8 = cells.filter((c) => c > 0.5).length;
  // L3: formula card
  const card = at(scene, 3, 0.0);
  const cardO = F(f, card, 10);
  const figO = 1 - F(f, card, 8);
  const zoom = 1 + 0.22 * F(f, at(scene, 1, 0.8), 10) * (1 - F(f, at(scene, 2, 0.0), 10));
  const rows: [string, number][] = [
    [`\\text{长度} \\times ${tK()}`, 0.12],
    [`\\text{面积} \\times ${tK()}^2`, 0.38],
    [`\\text{体积} \\times ${tK()}^3`, 0.64],
  ];
  const counter = (n: number, x: number, y: number, o: number, unit = 'copy') => (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, background: C.card, borderRadius: 28, padding: '6px 34px', boxShadow: '0 6px 22px rgba(30,40,80,0.1)', fontSize: 88, fontWeight: 900, whiteSpace: 'nowrap' }}>{n} <span style={{ fontSize: 64 }}>{unit === 'copy' ? '份' : '个方块'}</span></div>
  );
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      {[0, 1, 2].map((i) => <Sfx key={i} at={t0 + i * 26} src={SFX.click} volume={0.25} />)}
      <Sfx at={r4 + 18} src={SFX.click} volume={0.25} />
      <Sfx at={l1} src={SFX.whoosh} volume={0.25} />
      <Sfx at={at(scene, 2, 0.5)} src={SFX.whoosh} volume={0.25} />
      <div style={{ opacity: figO * (1 - swap), position: 'absolute', inset: 0 }}>
        <Stage>
          <Piece p={T} m={PL} fo={0.25} stroke={AMB} w={7} />
          <Poly pts={BIG2.map(PB)} color={BLU} width={9} progress={1} />
          {V.map((v, i) => <Mover key={i} from={PL} to={PB} tgt={shift(T, v)} mvS={mv[i]} o={mv[i] > 0 ? 1 : 0} />)}
          <Mover from={PL} to={PB} tgt={GAP} rotS={rot} mvS={mv4} o={f >= r4 ? 1 : 0} fo={0.3} />
        </Stage>
        {counter(Math.max(1, landed), 380, 330, F(f, t0 + 20, 8))}
      </div>
      <div style={{ opacity: figO * swap * (1 - cubeIn), position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '540px 1000px' }}>
        <Stage>
          <Piece p={T} m={SL3} fo={0.25} stroke={AMB} w={6} />
          <Poly pts={BIG3.map(SB3)} color={BLU} width={8} progress={1} />
          {PIECES3.map((p, i) => <Mover key={i} from={SL3} to={SB3} tgt={piece3Pts(p)} rotS={p.down ? mvs[i] : 0} mvS={mvs[i]} o={mvs[i] > 0 ? 1 : 0} />)}
        </Stage>
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: figO * swap * (1 - F(f, at(scene, 2, 0.0), 6)) }}>{counter(Math.max(1, n9), 380, 330, 1)}</div>
      {/* chips */}
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, textAlign: 'center', opacity: figO * F(f, at(scene, 2, 0.04), 8) * (1 - cubeIn * 0.0) }}>
        <Tex tex={`${tK('2')}^2 = 4`} size={110} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 410, textAlign: 'center', opacity: figO * F(f, at(scene, 2, 0.28), 8) }}>
        <Tex tex={`${tK('3')}^2 = 9`} size={110} />
      </div>
      {/* cube */}
      <div style={{ position: 'absolute', inset: 0, opacity: figO * cubeIn }}>
        <Stage>
          <BoxOutline m={CB} n={[2, 2, 2]} color={BLU} w={9} tint={0.06} />
          {CELLS(2).map(([x, y, z], i) => <CubeAt key={i} m={CB} x={x} y={y} z={z} sh={SH_AMB} o={cells[i]} dy={(1 - cells[i]) * 160} w={3} />)}
          <BoxOutline m={CB} n={[2, 2, 2]} color={BLU} w={9} />
        </Stage>
        {counter(Math.max(1, n8), 560, 560, F(f, cube + 6, 8), 'cube')}
      </div>
      {/* formula card */}
      {cardO > 0 && (
        <div style={{ position: 'absolute', left: 120, width: 760, top: 300, opacity: cardO, background: C.card, borderRadius: 44, padding: '36px 50px', boxShadow: `0 0 0 8px ${C.primary}, 0 24px 80px rgba(12,194,129,0.3)`, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {rows.map(([t, p], i) => (
            <div key={i} style={fadeUp(f, at(scene, 3, p))}>
              <Tex tex={t} size={88} />
            </div>
          ))}
        </div>
      )}
      <Chime at={at(scene, 3, 0.9)} />
    </>
  );
};

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = EM([3, 9]);
  const B = EM([0, 0]);
  const hit = at(scene, 1, 0.82);
  const chip = pop(f, hit);
  const br = F(f, at(scene, 1, 0.1), 10);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={at(scene, 1, 0.97)} />
      <Stage>
        <FigE m={EM} size={52} par={F(f, at(scene, 0, 0.55), 8)} tint={F(f, at(scene, 0, 0.3), 12)} big={br} letters={1}>
          <Lbl p={EM([3, 7.3])} text="4" size={64} color={AMB} o={F(f, at(scene, 0, 0.3), 8)} />
          {br > 0 && (
            <g opacity={br} stroke={BLU} strokeWidth={9} strokeLinecap="round">
              <line x1={A[0] - 34} y1={A[1]} x2={B[0] - 34} y2={B[1]} />
            </g>
          )}
        </FigE>
      </Stage>
      <div style={{ position: 'absolute', left: 0, top: 960, width: 190, textAlign: 'center', opacity: br }}>
        <div style={{ display: 'inline-block', background: C.violet, color: '#fff', borderRadius: 999, padding: '4px 20px', fontSize: 60, fontWeight: 900 }}>× 3</div>
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 290, display: 'flex', justifyContent: 'center', ...fadeUp(f, at(scene, 1, 0.42)) }}>
        <Tex tex={`4 \\times ${tK('3')}^2 = 4 \\times 9`} size={92} />
      </div>
      {chip > 0 && (
        <div style={{ position: 'absolute', left: 340, width: 300, top: 930, display: 'flex', justifyContent: 'center', opacity: Math.min(1, chip * 2), transform: `scale(${chip})` }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 40, padding: '8px 44px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)', fontSize: 140, fontWeight: 900 }}>36</div>
        </div>
      )}
      <Confetti x={820} y={1250} start={hit + 4} seed={7} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => (
  <>
    <Sfx at={0} src={SFX.whoosh} />
    <Header question={false} />
    <Stage>
      <FigP />
    </Stage>
    <CtaPill start={at(scene, 0)} y={1150} text="练习更多题，就在 vantee.ai" />
  </>
);

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 10 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;

void [CHIME, Hook];
