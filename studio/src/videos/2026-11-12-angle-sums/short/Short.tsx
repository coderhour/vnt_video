import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { AMB, Ac, BLU, C_, Chev, A_, B_, FigA, GRN, HEX, Ln, N9, PINK, PolyLine, Sec, TINT, TRI, Txt, VIO, fanTri, hd, inside, lerp, mp, outside, tA, tAm, tB, tCc, tG } from '../geo';
import { Chime, SLUG, view } from '../parts';

export { SLUG };

// Formula short, ~40 s: hook (triangle + its corners, the formula) -> proof (tear, Z copies, 180; hexagon fan) -> use (Example 1 only) -> reveal (= frame 0).
// Every number comes from the long video (verify.py: 180, 4 x 180 = 720, 9-gon: 360 / 9 = 40, 180 - 40 = 140).

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const HM = view(112, 1080, 95);

const Row: React.FC<{ y: number; tex: string; start: number; size?: number; out?: number }> = ({ y, tex, start, size = 76, out }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 10) * (out === undefined ? 1 : 1 - F(f, out, 10));
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const PM0 = view(230, 940, 68);

/** Chip + title (the hook in digits), identical on the hook and the reveal so the loop cuts cleanly. */
const Header: React.FC = () => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 8 · Core Formula</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 370, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 80, fontWeight: 900, lineHeight: 1.1 }}>
      Tear off the <span style={{ color: VIO }}>3</span> corners.
      <br />
      A <span style={{ color: GRN }}>straight</span> line?
    </div>
  </>
);

const Fig0: React.FC = () => (
  <Stage>
    <FigA m={PM0} t={[0, 0, 0]} sectors={1} />
  </Stage>
);

const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // the tear from frame 0: three corners fly to the line, which lights up on "straight"
  const s0 = [4, 24, 44];
  const t = s0.map((x) => F(f, x, 26));
  const lift = s0.map((x) => F(f, x - 6, 6) * (1 - F(f, x + 26, 6)));
  const line = F(f, at(scene, 0, 0.5), 14);
  return (
    <>
      <Header />
      {s0.map((x, i) => <Sfx key={i} at={x} src={SFX.click} volume={0.25} />)}
      <PushIn frames={scene.frames} origin="540px 800px">
        <Stage>
          <FigA m={PM0} t={t} lift={lift} line={line} glow={F(f, at(scene, 0, 0.55), 12)} ghostO={1 - 0.5 * Math.max(...t)} />
        </Stage>
      </PushIn>
    </>
  );
};

// ---------------- proof ----------------
const PM = view(230, 940, 68);
const M1: [number, number] = [1.5, 3];
const M2: [number, number] = [6, 3];
const HF = view(190, 1070, 90);

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 0, 0);
  const L3 = at(scene, 1, 0);
  const L4 = at(scene, 2, 0);
  const b = F(f, 2, 8) * (1 - F(f, L4, 8));
  const c = F(f, L4, 8);
  // B: Z copies
  const p = PM;
  const vA = p(A_);
  const vB = p(B_);
  const vC = p(C_);
  const R = 90;
  const [a0, a1] = inside(TRI, 0);
  const [b0, b1] = inside(TRI, 1);
  const [c0, c1] = inside(TRI, 2);
  const lineP = F(f, at(scene, 0, 0.04), 20);
  const sp1 = F(f, at(scene, 0, 0.3), 36);
  const sp2 = F(f, at(scene, 0, 0.6), 36);
  const glow = F(f, at(scene, 1, 0.45), 12);
  const zoom = 1 + 0.15 * (F(f, at(scene, 1, 0.2), 14) - F(f, at(scene, 1, 0.85), 14));
  const zLines = 1 - F(f, L3, 10);
  const m1 = p(M1);
  const m2 = p(M2);
  // C: fan
  const d = [at(scene, 2, 0.12), at(scene, 2, 0.32), at(scene, 2, 0.52)];
  const dg = d.map((x) => F(f, x, 14));
  const tintAt = [d[0] + 12, d[1] + 12, d[2] + 12, d[2] + 24];
  const tris = [0, 1, 2, 3].map((k) => fanTri(k));
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={L2} src={SFX.whoosh} volume={0.2} />
      <Sfx at={at(scene, 0, 0.3)} src={SFX.click} volume={0.25} />
      <Sfx at={at(scene, 0, 0.6)} src={SFX.click} volume={0.25} />
      <Sfx at={at(scene, 1, 0.2)} src={SFX.whoosh} volume={0.2} />
      <Sfx at={L4} src={SFX.whoosh} volume={0.2} />
      {tintAt.map((x, i) => <Sfx key={`t${i}`} at={x} src={SFX.click} volume={0.25} />)}
      {/* B */}
      <div style={{ position: 'absolute', inset: 0, opacity: b, transform: `scale(${zoom})`, transformOrigin: `${vC[0]}px ${vC[1]}px` }}>
        <Stage>
          <Ln a={p([3, 6])} b={p([-2, 6])} p={lineP} color={C.ink} w={6} />
          <Ln a={p([3, 6])} b={p([10, 6])} p={lineP} color={C.ink} w={6} />
          <Ln a={p([-2, 6])} b={p([10, 6])} p={glow} color={GRN} w={10} glow={glow} />
          <Chev p={p([7, 0])} a={0} o={lineP} />
          <Chev p={p([8.2, 6])} a={0} o={lineP} />
          <polygon points={TRI.map((q) => p(q).join(',')).join(' ')} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <Ac c={vA} r={60} a0={a0} a1={a1} color={VIO} w={10} />
          <Ac c={vB} r={60} a0={b0} a1={b1} color={PINK} w={10} />
          <g opacity={F(f, at(scene, 0, 0.25), 8) * zLines} transform={`rotate(${-180 * sp1} ${m1[0]} ${m1[1]})`}>
            <Ln a={vA} b={p([4, 0])} color={VIO} w={12} />
            <Ln a={vA} b={vC} color={VIO} w={12} />
            <Ln a={vC} b={p([-1, 6])} color={VIO} w={12} />
          </g>
          <g opacity={F(f, at(scene, 0, 0.55), 8) * zLines} transform={`rotate(${-180 * sp2} ${m2[0]} ${m2[1]})`}>
            <Ln a={vB} b={p([5, 0])} color={PINK} w={12} />
            <Ln a={vB} b={vC} color={PINK} w={12} />
            <Ln a={vC} b={p([7, 6])} color={PINK} w={12} />
          </g>
          <g transform={`rotate(${-180 * sp1} ${m1[0]} ${m1[1]})`}>
            <Sec c={vA} r={R} a0={a0} a1={a1} fill={VIO} fo={0.5} w={3} o={F(f, at(scene, 0, 0.25), 8)} />
          </g>
          <g transform={`rotate(${-180 * sp2} ${m2[0]} ${m2[1]})`}>
            <Sec c={vB} r={R} a0={b0} a1={b1} fill={PINK} fo={0.5} w={3} o={F(f, at(scene, 0, 0.55), 8)} />
          </g>
          <Sec c={vC} r={R} a0={c0} a1={c1} fill={BLU} fo={0.45} w={3} o={F(f, at(scene, 1, 0.1), 8)} />
          <Txt p={p([-0.7, -0.55])} text="A" size={56} color={VIO} />
          <Txt p={p([9.7, -0.55])} text="B" size={56} color={PINK} />
          <Txt p={p([3, 6.75])} text="C" size={56} color={BLU} />
        </Stage>
      </div>
      {/* C */}
      <div style={{ position: 'absolute', inset: 0, opacity: c }}>
        <Stage>
          {tris.map((tr, k) => {
            const o = F(f, tintAt[k], 10);
            return o > 0 ? <polygon key={k} points={tr.map((q) => HF(q).join(',')).join(' ')} fill={TINT[k].f} stroke={TINT[k].s} strokeWidth={3} opacity={o} /> : null;
          })}
          <PolyLine P={HEX} m={HF} w={9} />
          {[2, 3, 4].map((i, k) => <Ln key={i} a={HF(HEX[0])} b={HF(HEX[i])} p={dg[k]} color={C.ink} w={6} />)}
        </Stage>
      </div>
      <Row y={300} tex={`${tA()} + ${tCc()} + ${tB()} = ${tG('180^\\circ')}`} start={at(scene, 1, 0.3)} out={L4} />
      <Row y={300} tex={`4 \\times 180^\\circ = ${tG('720^\\circ')}`} start={at(scene, 2, 0.55)} />
    </>
  );
};

// ---------------- use: Example 1 only ----------------
const E = view(540, 880, 80);

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = at(scene, 1, 0.88);
  const v4 = N9[4];
  const [o0, o1] = outside(N9, 4);
  const [i0, i1] = inside(N9, 4);
  const lab = pop(f, hit);
  const inward = E(lerp(v4, [0, 0], 0.5));
  const vp = E(v4);
  const ext = F(f, at(scene, 0, 0.4), 12);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={at(scene, 1, 0.97)} />
      <Row y={300} tex={`360^\\circ \\div 9 = ${tAm('40^\\circ')}`} start={at(scene, 0, 0.55)} />
      <Row y={410} tex={`180^\\circ - ${tAm('40^\\circ')} = ${lab > 0 ? tG('140^\\circ') : '{\\color{transparent}140^\\circ}'}`} start={at(scene, 1, 0.15)} />
      <Stage>
        <PolyLine P={N9} m={E} p={F(f, 2, 24)} w={9} fill={VIO} fo={0.05} />
        <Ln a={vp} b={E(mp(v4, 1.8, hd(N9[3], v4)))} color={AMB} w={7} dash="14 10" o={ext} />
        <Sec c={vp} r={85} a0={o0} a1={o1} fill={AMB} fo={0.45} w={3} o={ext} />
        <Ac c={vp} r={64} a0={i0} a1={i1} color={VIO} w={10} o={F(f, at(scene, 1, 0.05), 10)} />
        {lab <= 0 && <Txt p={inward} text="?" size={110} color={VIO} o={F(f, at(scene, 0, 0.6), 10)} />}
        {lab > 0 && (
          <g transform={`translate(${inward[0]} ${inward[1]}) scale(${lab})`} opacity={Math.min(1, lab * 2)}>
            <rect x={-120} y={-56} width={240} height={112} rx={56} fill={C.green} />
            <text x={0} y={3} fontSize={80} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">140°</text>
          </g>
        )}
      </Stage>
      <Confetti x={inward[0]} y={inward[1]} start={hit + 4} seed={5} />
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
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - F(f, scene.frames - 12, 10) }}>
        <CtaPill start={at(scene, 0)} y={1515} />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 8 · Core Formula" captions="words" music={MUSIC} /> : null;

void [C_];
