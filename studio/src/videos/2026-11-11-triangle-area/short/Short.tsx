import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage, type Pt } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { HookFig, Proof1Fig, Proof2Fig, RtFig } from '../figs';
import { AMB, BLUE, Chime, Dotc, Lbl, PINK, Pg, SLUG, Seg, Tag, TokRow, VIO, cl, kOf, pulse, tA, tB, tH, view, type Tok } from '../parts';

export { SLUG };

// Formula short, ~35 s, 1080 x 1920:
//   hook   A = 1/2 b h on top, the proof2 picture (triangle in its rectangle) from frame 0
//   proof  right triangle -> any triangle -> 1/2 b h lands -> slide the top corner
//   use    Example 1: 9-12-15 -> 54
//   reveal same header + figure as frame 0 (clean loop), CTA pill
// Every number comes from the long video (verify.py).

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const HALF = '\\dfrac12';
const SM = view(165, 1215, 125); // 6 x 4 rectangle: x 240..840, y 720..1120
const M4 = view(150, 1150, 54); // Figure 1, lines -1..14
const RM = view(110, 1215, 66);

/** Chip + formula row, identical on the hook and the reveal so the loop cuts cleanly. */
const Header: React.FC<{ hl?: [number, number, number] }> = ({ hl = [0, 0, 0] }) => {
  const toks: Tok[] = [
    { tex: tA() },
    { tex: '=' },
    { tex: HALF, hl: hl[0] },
    { tex: tB(), hl: hl[1] },
    { tex: tH(), hl: hl[2] },
  ];
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 8 · Core Formula</div>
      </div>
      <TokRow x={0} y={385} toks={toks} size={120} center={540} />
    </>
  );
};

/** The frame-0 figure: proof2 picture, no labels. */
const Pic: React.FC = () => (
  <Stage>
    <Proof2Fig m={SM} hgt={1} rect={1} split={1} sp1={1} sp2={1} lab={0} twin={0.16} />
  </Stage>
);

const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nope = at(scene, 0, 0.88);
  const sw = F(f, nope - 2, 8);
  const st = pop(f, nope);
  const trap: Tok[] = [{ tex: tA() }, { tex: '=' }, { tex: tB() }, { tex: tH() }, { tex: '?', color: C.red }];
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 8 · Core Formula</div>
      </div>
      <div style={{ opacity: 1 - sw }}>
        <TokRow x={0} y={385} toks={trap} size={120} center={540} />
      </div>
      <div style={{ opacity: sw }}>
        <TokRow x={0} y={385} toks={[{ tex: tA() }, { tex: '=' }, { tex: HALF, hl: pulse(f, nope + 4, nope + 16) }, { tex: tB() }, { tex: tH() }]} size={120} center={540} />
      </div>
      <PushIn frames={scene.frames} origin="540px 880px">
        {/* the trap: the whole b x h rectangle is drawn around the triangle from frame 0; on NOPE it splits and half is borrowed */}
        <Stage>
          <Proof2Fig m={SM} hgt={F(f, 1, 10)} rect={F(f, 1, 22)} split={F(f, nope, 8)} sp1={F(f, nope + 2, 14)} sp2={F(f, nope + 6, 14)} lab={0} twin={0.16} />
        </Stage>
      </PushIn>
      {st > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 1000, display: 'flex', justifyContent: 'center', transform: `rotate(-8deg) scale(${0.4 + 0.6 * st})`, opacity: Math.min(1, st * 1.6) }}>
          <div style={{ border: `14px solid ${C.red}`, color: C.red, borderRadius: 28, padding: '0 40px', fontSize: 180, fontWeight: 900, background: 'rgba(255,255,255,0.9)', letterSpacing: 6 }}>NOPE</div>
        </div>
      )}
      <Sfx at={nope} src={SFX.buzz} volume={0.35} />
    </>
  );
};

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // L0: right triangle
  const rect = F(f, at(scene, 0, 0.1), 12);
  const diag = F(f, at(scene, 0, 0.3), 8);
  const tri2 = F(f, at(scene, 0, 0.45), 12);
  const s0 = at(scene, 0, 0.58);
  const spin = F(f, s0, 30);
  const flash = pulse(f, s0 + 30, s0 + 46);
  const p1 = 1 - F(f, at(scene, 1, 0), 8);
  // L1: any triangle
  const hgt = F(f, at(scene, 1, 0.08), 12);
  const split = F(f, at(scene, 1, 0.3), 12);
  const a1 = at(scene, 1, 0.5);
  const sp1 = F(f, a1, 25);
  const sp2 = F(f, a1 + 28, 25);
  const p2 = F(f, at(scene, 1, 0), 8) * (1 - F(f, at(scene, 3, 0), 8));
  // L2: the row lands
  const rp = pop(f, at(scene, 2, 0.5), 30);
  // L3: slide
  const t0 = at(scene, 3, 0.12);
  const sl = F(f, t0, 50);
  const apex: Pt = [3 + 10 * sl, 4];
  const p4 = F(f, at(scene, 3, 0), 10);
  const fl = pulse(f, at(scene, 3, 0.82), at(scene, 3, 0.98));
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={s0} src={SFX.click} volume={0.25} />
      <Sfx at={a1} src={SFX.click} volume={0.25} />
      <Sfx at={a1 + 28} src={SFX.click} volume={0.25} />
      <Sfx at={t0} src={SFX.whoosh} volume={0.2} />
      <Stage>
        <g opacity={p1}>
          <Proof1Fig m={SM} rect={rect} diag={diag} tri2={tri2} spin={spin} flash={flash} fs={80} />
        </g>
        <g opacity={p2}>
          <Proof2Fig m={SM} hgt={hgt} rect={1} split={split} sp1={sp1} sp2={sp2} fs={80} />
        </g>
        <g opacity={p4}>
          <HookFig m={M4} pink={0.25} ab={1} h={1} teal apex={apex} flash={fl}>
            <Lbl p={M4([3, -1.0])} text="b" color={AMB} size={64} />
            <Lbl p={M4([-1.1, 2])} text="h" color={VIO} size={64} />
            <Pg p={[[0, 0], [6, 0], [13, 4]]} m={M4} stroke={PINK} w={5 + 7 * fl} o={0.9} />
          </HookFig>
        </g>
      </Stage>
      {/* rows */}
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 320, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: F(f, s0 + 24, 10) * (1 - F(f, at(scene, 1, 0.3), 8)) }}>
        <Tex tex={`\\text{right triangle} = ${HALF}\\,${tB()}${tH()}`} size={76} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 320, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: F(f, at(scene, 1, 0.3), 10) * (1 - F(f, at(scene, 2, 0.4), 8)) }}>
        <Tex tex={`\\text{two right triangles}`} size={76} />
      </div>
      {rp > 0 && (
        <div style={{ position: 'absolute', left: 140, width: 800, top: 280, textAlign: 'center', opacity: Math.min(1, rp * 1.5) * (1 - F(f, at(scene, 3, 0.05), 10) * 0.0), transform: `scale(${0.5 + 0.5 * rp})`, background: C.card, borderRadius: 40, padding: '14px 0', boxShadow: `0 0 0 8px ${C.primary}, 0 24px 80px rgba(12,194,129,0.35)` }}>
          <Tex tex={`${tA()} = ${HALF}\\,${tB()}${tH()}`} size={110} />
        </div>
      )}
      <Confetti x={540} y={800} start={at(scene, 2, 0.5) + 6} seed={4} />
      <Tag x={110} y={715} start={at(scene, 3, 0.4)} color={AMB} size={54}>same b</Tag>
      <Tag x={440} y={715} start={at(scene, 3, 0.62)} color={VIO} size={54}>same h</Tag>
      <Tag x={110} y={830} start={at(scene, 3, 0.82)} color={C.green} size={54}>same area</Tag>
      <Chime at={at(scene, 2, 0.97)} />
    </>
  );
};

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = at(scene, 1, 0.86);
  const chipPop = pop(f, hit);
  const g12 = F(f, at(scene, 1, 0.12));
  const g9 = F(f, at(scene, 1, 0.3));
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={at(scene, 1, 0.97)} />
      <Stage>
        <RtFig m={RM} draw={F(f, 4, 20)} lab={F(f, at(scene, 0, 0.45))} g12={g12} g9={g9} grey15={F(f, at(scene, 1, 0.2))} fs={64} />
      </Stage>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 320, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 0, 0.6)), opacity: F(f, at(scene, 0, 0.6)) * (1 - F(f, at(scene, 1, 0.05), 8)) }}>
        <Tex tex={`${tA()} = \\,?`} size={130} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 320, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: F(f, at(scene, 1, 0.08), 10) }}>
        <Tex tex={`${HALF}\\times ${cl('#f59f0a', '12')}\\times ${cl('#7b61ff', '9')}`} size={120} />
      </div>
      <div style={{ position: 'absolute', left: 600, top: 700, opacity: Math.min(1, chipPop * 2), transform: `scale(${chipPop})`, transformOrigin: 'left center', background: C.green, color: '#fff', borderRadius: 40, padding: '10px 44px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
        <Tex tex="54" size={150} color="#fff" />
      </div>
      <Confetti x={700} y={820} start={at(scene, 1, 0.97)} seed={5} />
    </>
  );
};

/** Same header and figure as frame 0 (loop), plus the CTA pill. */
const Reveal: SceneComponent = ({ scene }) => (
  <>
    <Sfx at={0} src={SFX.whoosh} />
    <Header />
    <Pic />
    <CtaPill start={at(scene, 0)} y={1235} />
  </>
);

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="Math Formulas" captions="words" music={MUSIC} /> : null;

void [BLUE, Seg, Dotc, kOf];
