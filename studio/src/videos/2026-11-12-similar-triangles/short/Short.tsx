import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Poly, Stage, type Pt } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { BIG2, BIG3, FigS, GAP, Mover, PIECES3, Piece, piece3Pts, shift, T } from '../figs';
import { AMB, BLU, Chime, Pg, Seg, SLUG, VIO, tK, view } from '../parts';

export { SLUG };

// Formula short, ~35 s: hook (card + T + empty x2 outline) -> proof (4 copies, 9 copies, parallel cut) -> use (the tree) -> reveal (= frame 0).
// Every number comes from the long video (verify.py: T = (0,0)(5,0)(2,3); x2 = 4 copies; x3 = 1 + 3 + 5 = 9; 6 x 4.5 = 27 from shadows 18 and 4).

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const FORM = `\\text{same angles} \\Rightarrow \\times ${tK()}`;
const B2 = view(65, 1250, 85); // x2 triangle: 850 x 510
const S2 = view(590, 800, 85); // the stamp T, same scale
const B3 = view(65, 1250, 60); // x3 triangle: 900 x 540
const S3 = view(690, 690, 60);

const Header: React.FC<{ title?: React.ReactNode }> = ({ title }) => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 8 · Core Formula</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
      {title ?? <Tex tex={FORM} size={96} />}
    </div>
  </>
);

const Fig0: React.FC = () => (
  <Stage>
    <Piece p={T} m={S2} fo={0.28} stroke={AMB} w={8} />
    <Pg p={BIG2} m={B2} fill={BLU} fo={0.06} stroke={BLU} w={9} />
  </Stage>
);

const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // frame 0: copies of T slide into the corners of the doubled outline
  const V: Pt[] = [[0, 0], [5, 0], [2, 3]];
  const mv = V.map((_, i) => ease(f, i * 14, 22));
  return (
    <>
      <Header
        title={
          <div style={{ fontSize: 84, fontWeight: 900, color: C.ink }}>
            Sides <span style={{ color: C.red }}>×2</span>: area ×2?
          </div>
        }
      />
      <PushIn frames={scene.frames} origin="540px 1000px">
        <Stage>
          <Piece p={T} m={S2} fo={0.28} stroke={AMB} w={8} />
          <Pg p={BIG2} m={B2} fill={BLU} fo={0.06} stroke={BLU} w={9} />
          {V.map((v, i) => (
            <Mover key={i} from={S2} to={B2} tgt={shift(T, v)} mvS={mv[i]} o={mv[i] > 0 ? 1 : 0} />
          ))}
        </Stage>
      </PushIn>
    </>
  );
};

const Count: React.FC<{ x: number; y: number; text: string; o: number }> = ({ x, y, text, o }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, background: C.card, borderRadius: 30, padding: '4px 36px', fontSize: 76, fontWeight: 900, boxShadow: '0 6px 22px rgba(30,40,80,0.1)' }}>{text}</div>
  );

const Row: React.FC<{ y: number; tex: string; o: number; size?: number }> = ({ y, tex, o, size = 64 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: o }}>
      <Tex tex={tex} size={size} />
    </div>
  );

const N1: Pt[] = [[4, 6], [9, 6], [6, 9]];
const N2: Pt[] = [[2, 3], [12, 3], [6, 9]];

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, p = 0) => at(scene, i, p);
  // x2: three copies slide in, then the flipped fourth
  const t0 = s(0, 0.22);
  const V: Pt[] = [[0, 0], [5, 0], [2, 3]];
  const mv = V.map((_, i) => F(f, t0 + i * 20, 22));
  const landed = mv.filter((v) => v >= 0.999).length;
  const c4 = s(1, 0.05);
  const rot = F(f, c4, 16);
  const mv4 = F(f, c4 + 16, 22);
  const n2 = mv4 >= 0.999 ? 4 : Math.max(1, landed);
  const g2 = 1 - F(f, s(2, 0.0), 8);
  // x3: nine copies in rows
  const g3 = F(f, s(2, 0.0), 8);
  const st = (i: number) => s(2, 0.05) + i * 9.5;
  const mvs = PIECES3.map((p, i) => F(f, st(i) + (p.down ? 8 : 0), 14));
  const rots = PIECES3.map((p, i) => (p.down ? F(f, st(i), 8) : 0));
  const n3 = Math.max(1, mvs.filter((v) => v >= 0.999).length);
  const zoom = 1 + 0.12 * (F(f, s(2, 0.55), 12) - F(f, s(2, 0.85), 12));
  const glow = F(f, s(3, 0.05), 8);
  const t1 = F(f, s(3, 0.3), 10) * (1 - F(f, s(3, 0.6), 10));
  const t4 = F(f, s(3, 0.6), 10);
  const cx = B3([7.5, 3])[0];
  const cy = B3([7.5, 3])[1];
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      {[0, 1, 2].map((i) => <Sfx key={i} at={t0 + i * 20} src={SFX.click} volume={0.25} />)}
      <Sfx at={c4 + 16 + 16} src={SFX.click} volume={0.25} />
      <Sfx at={s(2, 0.5)} src={SFX.whoosh} volume={0.2} />
      {[0, 3, 8].map((i) => <Sfx key={`r${i}`} at={st(i) + 8} src={SFX.click} volume={0.22} />)}
      <div style={{ opacity: g2 }}>
        <Stage>
          <Piece p={T} m={S2} fo={0.28} stroke={AMB} w={8} />
          <Pg p={BIG2} m={B2} stroke={BLU} w={9} />
          <Pg p={GAP} m={B2} stroke={C.ink} w={5} dash="14 10" o={F(f, s(0, 0.9), 10) * (mv4 >= 0.999 ? 0 : 1)} />
          {V.map((v, i) => (
            <Mover key={i} from={S2} to={B2} tgt={shift(T, v)} mvS={mv[i]} o={mv[i] > 0 ? 1 : 0} />
          ))}
          <Mover from={S2} to={B2} tgt={GAP} rotS={rot} mvS={mv4} o={F(f, c4, 6)} fo={0.3} />
        </Stage>
        <Row y={290} tex={`\\text{area} \\times 4 = \\text{area} \\times ${tK('2')}^2`} o={F(f, s(1, 0.55), 10)} size={62} />
        <Count x={70} y={430} text={`${n2} ${n2 === 1 ? 'copy' : 'copies'}`} o={F(f, t0 + 10, 8)} />
      </div>
      <div style={{ opacity: g3 }}>
        <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: `${cx}px ${cy}px` }}>
          <Stage>
            <Piece p={T} m={S3} fo={0.28} stroke={AMB} w={8} />
            <Poly pts={BIG3.map(B3)} color={BLU} width={9} progress={g3} />
            {PIECES3.map((p, i) => (
              <Mover key={i} from={S3} to={B3} tgt={piece3Pts(p)} rotS={rots[i]} mvS={mvs[i]} o={mvs[i] > 0 || rots[i] > 0 ? 1 : 0} />
            ))}
            <Pg p={N1} m={B3} fill={AMB} fo={0.5} stroke={AMB} w={8} o={t1} />
            <Pg p={N2} m={B3} fill={BLU} fo={0.3} stroke={BLU} w={9} o={t4} />
            <Seg a={B3([2, 3])} b={B3([12, 3])} color={C.ink} w={10} o={glow} />
            <Seg a={B3([4, 6])} b={B3([9, 6])} color={C.ink} w={10} o={glow} />
          </Stage>
        </div>
        <Count x={70} y={430} text={`${n3} ${n3 === 1 ? 'copy' : 'copies'}`} o={F(f, st(0), 8) * (1 - F(f, s(3, 0.0), 8))} />
        <Row y={290} tex={`1 + 3 + 5 = 9 = ${tK('3')}^2`} o={F(f, s(2, 0.78), 10) * (1 - F(f, s(3, 0.0), 8))} />
        <Row y={290} tex="\text{parallel cut} \Rightarrow \text{scaled copy}" o={F(f, s(3, 0.1), 10)} size={56} />
      </div>
    </>
  );
};

// ---- use: the tree ----
const U = view(110, 1190, 26);

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, p = 0) => at(scene, i, p);
  const hit = s(1, 0.78);
  const lab = pop(f, hit);
  const g = F(f, s(0, 0.2), 20);
  const t = F(f, s(0, 0.55), 30);
  const m = U;
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={s(1, 0.97)} />
      <Row y={275} tex={`${tK()} = \\dfrac{18}{4} = 4.5`} o={F(f, s(1, 0.0), 10)} size={72} />
      <Row y={480} tex={`6 \\times 4.5 = {\\color{${f >= hit ? '#21c45d' : 'transparent'}}27}`} o={F(f, s(1, 0.3), 10)} size={72} />
      <Stage>
        <FigS m={m} g={g} t={t} l6={F(f, s(0, 0.08), 8)} l4={F(f, s(0, 0.32), 8)} l18={F(f, s(0, 0.82), 8)} lq={0} sun={0} size={52} treeLine={F(f, s(1, 0.1), 12)} girlTint={F(f, s(0, 0.3), 12)} />
      </Stage>
      {lab > 0 && (
        <div style={{ position: 'absolute', left: 290, top: 610, transform: `scale(${lab})`, transformOrigin: 'left center', opacity: Math.min(1, lab * 2) }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 40, padding: '6px 40px', fontSize: 100, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>27 ft</div>
        </div>
      )}
      <Confetti x={420} y={620} start={hit + 4} seed={9} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => (
  <>
    <Sfx at={0} src={SFX.whoosh} />
    <Header />
    <Fig0 />
    <CtaOut scene={scene} />
  </>
);

const CtaOut: React.FC<{ scene: { frames: number; lines: { from: number }[] } }> = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: 1 - F(f, scene.frames - 16, 10) }}>
      <CtaPill start={scene.lines[0].from} y={1530} />
    </div>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 8 · Core Formula" captions="words" music={MUSIC} /> : null;

void VIO;
