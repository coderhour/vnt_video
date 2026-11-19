import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Poly, Stage, type Pt } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { E1Fig, QP, TP } from '../figs';
import { AMB, BLUE, Brace, Chime, D, GRN, PINK, Pg, RightMark, Seg, SLUG, SumLbl, Tag, TokRow, VIO, cl, F, kOf, pulse, rot, rotAll, tA, tH, view, type Tok } from '../parts';

export { SLUG };

// Formula short, ~38 s, 1080 x 1920:
//   hook   A = 1/2 (b1 + b2) h on top, the proof picture (trapezoid + its turned copy = parallelogram) from frame 0
//   proof  copy turns half a turn -> braces b1 + b2 -> "base times height" -> half of it lands -> end triangle slides (parallelogram -> rectangle)
//   use    Example 1: bases 5 and 11, height 8, slanted side 10 -> 64
//   reveal same header + figure as frame 0 (clean loop), CTA pill
// Every number comes from the long video (verify.py).

const HALF = '\\dfrac12';
const b1 = cl('#f59f0a', 'b_1');
const b2 = cl('#14b8a6', 'b_2');
const PM = view(40, 1010, 82); // 12 x 4: x 40..1024, y 682..1010
const MID: Pt = [6, 2];
const UNION: Pt[] = [[0, 0], [10, 0], [12, 4], [2, 4]];
const COPY: Pt[] = rotAll(TP, MID, 180);

/** Chip + formula row, identical on the hook and the reveal so the loop cuts cleanly. */
const Header: React.FC<{ hl?: [number, number, number]; title?: React.ReactNode }> = ({ hl = [0, 0, 0], title }) => {
  const toks: Tok[] = [
    { tex: tA() },
    { tex: '=' },
    { tex: HALF, hl: hl[0] },
    { tex: '(', hl: hl[1] },
    { tex: b1, hl: hl[1] },
    { tex: '+', hl: hl[1] },
    { tex: b2, hl: hl[1] },
    { tex: ')', hl: hl[1] },
    { tex: tH(), hl: hl[2] },
  ];
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 8 · Core Formula</div>
      </div>
      {title ? (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', fontSize: 100, fontWeight: 900, color: C.ink }}>{title}</div>
      ) : (
        <TokRow x={0} y={385} toks={toks} size={104} center={540} />
      )}
    </>
  );
};

/** The frame-0 figure: proof picture, no labels. */
const Pic: React.FC = () => (
  <Stage>
    <Pg p={COPY} m={PM} fill={PINK} fo={0.2} stroke={PINK} w={7} />
    <Pg p={TP} m={PM} fill={BLUE} fo={0.2} stroke={BLUE} w={7} />
    <Poly pts={UNION.map((p) => PM(p))} color={GRN} width={9} />
  </Stage>
);

const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // the proof picture builds from frame 0: the copy turns half a turn onto the trapezoid
  const spin = ease(f, 0, 44);
  return (
    <>
      <Header
        title={
          <span>
            Area = <span style={{ color: C.red }}>16 × 8</span>?
          </span>
        }
      />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 500, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', fontSize: 58, fontWeight: 800, color: '#64748b' }}>bases 5 and 11, height 8</div>
      <PushIn frames={scene.frames} origin="540px 850px">
        <Stage>
          <Pg p={rotAll(TP, MID, 180 * spin)} m={PM} fill={PINK} fo={0.2} stroke={PINK} w={7} />
          <Pg p={TP} m={PM} fill={BLUE} fo={0.2} stroke={BLUE} w={7} />
          <Poly pts={UNION.map((p) => PM(p))} color={GRN} width={9} progress={ease(f, 40, 20)} />
        </Stage>
      </PushIn>
    </>
  );
};

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  // L0: copy + half turn
  const cpIn = F(f, L(0, 0.2), 10);
  const s0 = L(0, 0.38);
  const spin = F(f, s0, 42);
  const mDot = F(f, L(0, 0.1), 8) * (1 - 0.5 * spin);
  const turnTag = F(f, L(0, 0.3), 8) * (1 - F(f, L(1, 0), 8));
  const copy = rotAll(TP, MID, 180 * spin);
  // L1: braces + parallelogram
  const br = F(f, L(1, 0.12), 10);
  const ring = F(f, L(1, 0.5), 18);
  const rowPar = F(f, L(1, 0.7), 10) * (1 - F(f, L(2, 0.5), 8));
  // L2: half lands
  const ghost = 1 - 0.75 * F(f, L(2, 0.5), 14);
  const rp = pop(f, L(2, 0.58), 30);
  // L3: parallelogram -> rectangle
  const q = F(f, L(3, 0), 10);
  const fig1 = 1 - F(f, L(3, 0), 8);
  const hgt = F(f, L(3, 0.1), 12);
  const sl0 = L(3, 0.28);
  const sl = F(f, sl0, 40);
  const fl = pulse(f, sl0 + 40, sl0 + 54);
  const rect = F(f, L(3, 0.8), 14);
  const tri: Pt[] = [[9 * sl, 0], [3 + 9 * sl, 0], [3 + 9 * sl, 4]];
  const QM = view(36, 1010, 80);
  const k = kOf(QM);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={s0} src={SFX.click} volume={0.25} />
      <Sfx at={L(1, 0.12)} src={SFX.click} volume={0.25} />
      <Sfx at={L(3, 0)} src={SFX.whoosh} volume={0.2} />
      <Sfx at={sl0} src={SFX.click} volume={0.25} />
      <Stage>
        <g opacity={fig1}>
          <g opacity={ghost}>
            <Pg p={copy} m={PM} fill={PINK} fo={0.2} stroke={PINK} w={7} dash={spin < 1 ? '14 10' : undefined} o={cpIn} />
          </g>
          <Pg p={TP} m={PM} fill={BLUE} fo={0.2} stroke={BLUE} w={7} />
          <circle cx={PM(MID)[0]} cy={PM(MID)[1]} r={12} fill={C.ink} opacity={mDot} />
          <Seg a={PM([0, 0])} b={PM([10, 0])} color={AMB} w={0} o={0} />
          <Poly pts={UNION.map((p) => PM(p))} progress={ring} color={GRN} width={9} />
          <g opacity={ghost}>
            <Brace x0={PM([0, 0])[0]} x1={PM([10, 0])[0]} y={PM([0, 0])[1] + 36} dir={1} o={br} />
            <SumLbl p={[PM([5, 0])[0], PM([0, 0])[1] + 110]} size={68} o={br} />
            <Brace x0={PM([2, 4])[0]} x1={PM([12, 4])[0]} y={PM([0, 4])[1] - 36} dir={-1} o={br} />
            <SumLbl p={[PM([7, 4])[0], PM([0, 4])[1] - 110]} size={68} o={br} />
          </g>
        </g>
        {/* L3: parallelogram -> rectangle */}
        <g opacity={q}>
          <Pg p={QP} m={QM} fill={BLUE} fo={0.14} stroke={C.ink} w={7} o={1 - hgt} />
          <Pg p={[[3, 0], [9, 0], [12, 4], [3, 4]]} m={QM} fill={BLUE} fo={0.16} stroke={BLUE} w={7} o={hgt} />
          <Pg p={tri} m={QM} fill={PINK} fo={0.2} stroke={PINK} w={7 + 8 * fl} o={hgt} />
          <Pg p={[[3, 0], [12, 0], [12, 4], [3, 4]]} m={QM} stroke={GRN} w={9} o={rect} />
          <Seg a={QM([3, 4])} b={QM([3, 0])} color={VIO} w={8} dash={D} o={hgt} />
          <RightMark at={QM([3, 0])} toward={QM([3, 4])} along={QM([4, 0])} o={hgt} s={k * 0.3} />
        </g>
      </Stage>
      <Tag x={330} y={520} start={L(0, 0.3)} out={L(1, 0)} color="#64748b" size={52}>half turn</Tag>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 300, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: rowPar }}>
        <Tex tex={`(${b1} + ${b2})\\,${tH()} = \\text{parallelogram}`} size={64} />
      </div>
      {rp > 0 && (
        <div style={{ position: 'absolute', left: 60, width: 960, top: 290, textAlign: 'center', opacity: Math.min(1, rp * 1.5), transform: `scale(${0.5 + 0.5 * rp})`, background: C.card, borderRadius: 40, padding: '14px 0', boxShadow: `0 0 0 8px ${C.primary}, 0 24px 80px rgba(12,194,129,0.35)` }}>
          <Tex tex={`${tA()} = ${HALF}\\,(${b1} + ${b2})\\,${tH()}`} size={92} />
        </div>
      )}
      <Confetti x={540} y={760} start={L(2, 0.58) + 6} seed={14} />
      <Chime at={L(2, 0.97)} />
      <Tag x={60} y={1090} start={L(3, 0.62)} color={GRN} size={64}>b × h</Tag>
    </>
  );
};

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = view(130, 1100, 62);
  const hit = at(scene, 1, 0.88) + 8;
  const chipPop = pop(f, hit);
  const grey = F(f, at(scene, 1, 0.08));
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={at(scene, 1, 0.97)} />
      <Stage>
        <E1Fig m={m} draw={F(f, 4, 16)} n5={F(f, at(scene, 0, 0.12))} n11={F(f, at(scene, 0, 0.3))} n8={F(f, at(scene, 0, 0.5))} ten={F(f, at(scene, 0, 0.7))} grey10={grey} fs={64} />
      </Stage>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 320, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: F(f, at(scene, 0, 0.82), 10) * (1 - F(f, at(scene, 1, 0.05), 8)) }}>
        <Tex tex={`${tA()} = \\,?`} size={130} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: F(f, at(scene, 1, 0.1), 10) * (1 - F(f, at(scene, 1, 0.45), 8)) }}>
        <Tex tex={`${HALF}\\,(${cl('#14b8a6', '5')} + ${cl('#f59f0a', '11')}) \\times ${cl('#7b61ff', '8')}`} size={96} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 330, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: F(f, at(scene, 1, 0.48), 10) * (1 - F(f, at(scene, 1, 0.72), 8)) }}>
        <Tex tex="16 \div 2 = 8" size={110} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 330, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: F(f, at(scene, 1, 0.74), 10) }}>
        <Tex tex={`8 \\times ${cl('#7b61ff', '8')}`} size={120} />
      </div>
      <Tag x={700} y={870} start={at(scene, 1, 0.1)} color="#9aa0ad" size={52}>not h</Tag>
      <div style={{ position: 'absolute', left: 620, top: 540, opacity: Math.min(1, chipPop * 2), transform: `scale(${chipPop})`, transformOrigin: 'left center', background: C.green, color: '#fff', borderRadius: 40, padding: '10px 44px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
        <Tex tex="64" size={120} color="#fff" />
      </div>
      <Confetti x={780} y={680} start={at(scene, 1, 0.97)} seed={5} />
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

void [ease, fadeUp, rot];
