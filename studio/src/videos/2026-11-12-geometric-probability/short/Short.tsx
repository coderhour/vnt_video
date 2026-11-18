import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage, type Pt } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { AMB, board, Brace, cue, Dart, F, FAV, FramePath, GridLines, Hatch, HATCH, lerp, Rc, SLATE_D, TOT, tF, tT, tX, tY, VIO } from '../common';
import { Chime, Lbl, SLUG } from '../parts';

export { SLUG };

// Formula short, ~36 s: hook (board + inner square + dart + the formula) -> proof (16 cells, 6/16, finer cuts, two numbers = one dart)
// -> use (Example 1: the edge frame) -> reveal (= frame 0). Every number comes from the long video (verify.py: 16, 1/16, 6/16, 10, 3, 4, 100, 84, 21/25).

const FORM = `P = \\dfrac{${tF('\\text{favorable area}')}}{${tT('\\text{total area}')}}`;
const B = board(240, 1300, 150);

const Cx: React.FC<{ y: number; tex: string; size?: number; o?: number }> = ({ y, tex, size = 80, o = 1 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: o }}>
      <Tex tex={tex} size={size} />
    </div>
  );

const Header: React.FC<{ formula?: number }> = ({ formula = 1 }) => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 10 · Core Formula</div>
    </div>
    <Cx y={385} tex={FORM} size={96} o={formula} />
  </>
);

const Fig0: React.FC = () => (
  <Stage>
    <Rc m={B} x0={0} y0={0} x1={4} y1={4} fill={TOT} fo={0.08} stroke={TOT} w={6} />
    <Rc m={B} x0={1} y0={1} x1={3} y1={3} fill={FAV} fo={0.45} stroke={FAV} w={5} />
    <Dart p={B([1.8, 2.3])} t={-99} s={1.3} />
  </Stage>
);

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <PushIn frames={scene.frames} origin="540px 1000px">
      <Fig0 />
    </PushIn>
  </>
);

// ---- proof ----
const CELLS: [number, number][] = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [0, 2]];
const discPath = (n: number): string => {
  const s = 4 / n;
  let d = '';
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (((i + 1) * s) ** 2 + ((j + 1) * s) ** 2 <= 16) {
        const [x0, y1] = B([i * s, j * s]);
        const [x1, y0] = B([(i + 1) * s, (j + 1) * s]);
        d += `M ${x0} ${y1} L ${x1} ${y1} L ${x1} ${y0} L ${x0} ${y0} Z `;
      }
    }
  }
  return d;
};
const DISC = { 8: discPath(8), 16: discPath(16), 32: discPath(32) } as const;
const U = board(290, 1300, 500);

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const formula = 1 - F(f, 0, 10);
  const stair = 1 - F(f, at(scene, 2, 0.0), 8);
  const disc = F(f, at(scene, 2, 0.02), 10) * (1 - F(f, at(scene, 3, 0.0), 8));
  const sqIn = F(f, at(scene, 3, 0.02), 10);
  const flashT = (k: number) => at(scene, 0, 0.32) + k * 3;
  const shT = (k: number) => at(scene, 1, 0.08) + k * 12;
  const counted = CELLS.filter((_, k) => f >= shT(k)).length;
  const n8 = F(f, at(scene, 2, 0.12), 8);
  const n16 = F(f, at(scene, 2, 0.4), 8);
  const n32 = F(f, at(scene, 2, 0.68), 8);
  const [ox, oy] = B([0, 0]);
  const arc = `M ${ox + 600} ${oy} A 600 600 0 0 0 ${ox} ${oy - 600} L ${ox} ${oy} Z`;
  // P4: two number lines fold into the square
  const X = 0.62;
  const Y = 0.35;
  const slide = F(f, at(scene, 3, 0.04), 24);
  const mv = F(f, at(scene, 3, 0.2), 30);
  const lineIn = F(f, at(scene, 3, 0.07), 8);
  const V0: Pt = [290, 470];
  const A0: Pt = [290, 620];
  const vL = (p: number): Pt => [290 + 500 * p, lerp(V0[1], 1300, mv)];
  const aL = (p: number): Pt => [290, lerp(A0[1], 1300 - 500 * p, mv)];
  const aLine = (p: number): Pt => [lerp(A0[0] + 500 * p, 290, mv), lerp(A0[1], 1300 - 500 * p, mv)];
  const dV = vL(X * slide);
  const dA = aLine(Y * slide);
  const dartP = U([X, Y]);
  const colT = cue(scene, 3, 'a column');
  const rowT = cue(scene, 3, 'a row');
  const col = F(f, colT, 8);
  const row = F(f, rowT, 8);
  const glow = F(f, rowT + 14, 8);
  const guide = F(f, at(scene, 3, 0.4), 10);
  const gridP = F(f, at(scene, 3, 0.5), 20);
  const cut = n32 > 0 ? '32 \\times 32' : n16 > 0 ? '16 \\times 16' : '8 \\times 8';
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      {[0, 4, 8, 12].map((k) => <Sfx key={k} at={flashT(k)} src={SFX.click} volume={0.22} />)}
      {CELLS.map((_, k) => (k % 2 === 0 ? <Sfx key={`s${k}`} at={shT(k)} src={SFX.click} volume={0.25} /> : null))}
      <Sfx at={at(scene, 2, 0.0)} src={SFX.whoosh} volume={0.22} />
      {[0.12, 0.4, 0.68].map((t) => <Sfx key={t} at={at(scene, 2, t)} src={SFX.click} volume={0.25} />)}
      <Sfx at={at(scene, 3, 0.0)} src={SFX.whoosh} volume={0.25} />
      <Sfx at={at(scene, 3, 0.2)} src={SFX.whoosh} volume={0.2} />
      <Sfx at={colT} src={SFX.click} volume={0.25} />
      <Header formula={formula} />
      <Stage>
        <Hatch />
        <g opacity={stair}>
          <Rc m={B} x0={0} y0={0} x1={4} y1={4} fill={TOT} fo={0.08} stroke={TOT} w={6} />
          {range(16).map((k) => {
            const c = k % 4;
            const r = Math.floor(k / 4);
            const fl = ease(f, flashT(k), 3) * (1 - ease(f, flashT(k) + 5, 8));
            return fl > 0.01 ? <Rc key={k} m={B} x0={c} y0={r} x1={c + 1} y1={r + 1} fill={TOT} fo={0.4 * fl} /> : null;
          })}
          {CELLS.map(([c, r], k) => <Rc key={k} m={B} x0={c} y0={r} x1={c + 1} y1={r + 1} fill={FAV} fo={0.5 * F(f, shT(k), 6)} />)}
          {[1, 2, 3].map((k) => {
            const a = F(f, at(scene, 0, 0.08 + k * 0.07), 10);
            return (
              <g key={k} stroke={C.ink} strokeWidth={3} opacity={0.4 * a}>
                <line x1={B([k, 0])[0]} y1={B([k, 0])[1]} x2={B([k, 4 * a])[0]} y2={B([k, 4 * a])[1]} />
                <line x1={B([0, k])[0]} y1={B([0, k])[1]} x2={B([4 * a, k])[0]} y2={B([4 * a, k])[1]} />
              </g>
            );
          })}
          {range(16).map((k) => {
            const c = k % 4;
            const r = Math.floor(k / 4);
            const sample = c === 3 && r === 3;
            return <Lbl key={k} p={B([c + 0.5, r + 0.5])} text="1/16" size={46} o={F(f, flashT(k) + 2, 6) * (sample ? 1 : 1 - F(f, cue(scene, 0, 'one over'), 10))} />;
          })}
        </g>
        <g opacity={disc}>
          <path d={arc} fill={FAV} fillOpacity={0.12} stroke={FAV} strokeWidth={7} strokeLinejoin="round" />
          <path d={DISC[8]} fill={FAV} fillOpacity={0.5 * n8 * (1 - n16)} />
          <path d={DISC[16]} fill={FAV} fillOpacity={0.5 * n16 * (1 - n32)} />
          <path d={DISC[32]} fill={FAV} fillOpacity={0.5 * n32} />
          <GridLines m={B} n={8} x1={4} y1={4} o={0.35 * n8 * (1 - n16)} w={3} />
          <GridLines m={B} n={16} x1={4} y1={4} o={0.3 * n16 * (1 - n32)} w={2.5} />
          <GridLines m={B} n={32} x1={4} y1={4} o={0.3 * n32} w={2} />
        </g>
        {/* P4 */}
        <g opacity={sqIn}>
          <Rc m={U} x0={0} y0={0} x1={1} y1={1} fill={TOT} fo={0.08 * mv} stroke={TOT} w={6} />
        </g>
        <g opacity={sqIn}>
          <GridLines m={U} n={10} x1={1} y1={1} o={0.3} w={2.5} p={gridP} />
          <Rc m={U} x0={0.6} y0={0} x1={0.7} y1={1} fill={VIO} fo={0.25 * col} />
          <Rc m={U} x0={0} y0={0.3} x1={1} y1={0.4} fill={AMB} fo={0.28 * row} />
          <Rc m={U} x0={0.6} y0={0.3} x1={0.7} y1={0.4} fill={FAV} fo={0.6 * glow} stroke={FAV} w={6 * glow} o={glow} />
          <line x1={vL(0)[0]} y1={vL(0)[1]} x2={vL(1)[0]} y2={vL(1)[1]} stroke={VIO} strokeWidth={12} strokeLinecap="round" opacity={lineIn} />
          <line x1={aLine(0)[0]} y1={aLine(0)[1]} x2={aLine(1)[0]} y2={aLine(1)[1]} stroke={AMB} strokeWidth={12} strokeLinecap="round" opacity={lineIn} />
          <circle cx={dV[0]} cy={dV[1]} r={20} fill={VIO} stroke="#fff" strokeWidth={4} opacity={lineIn} />
          <circle cx={dA[0]} cy={dA[1]} r={20} fill={AMB} stroke="#fff" strokeWidth={4} opacity={lineIn} />
          <Lbl p={[vL(1)[0] + 50, vL(1)[1]]} text="x" size={60} color={VIO} o={lineIn} />
          <Lbl p={[lerp(A0[0] + 500 + 50, 290, mv), lerp(A0[1], 800 - 50, mv)]} text="y" size={60} color={AMB} o={lineIn} />
          <g opacity={guide} strokeWidth={6} strokeDasharray="12 10" strokeLinecap="round">
            <line x1={dartP[0]} y1={1300} x2={dartP[0]} y2={dartP[1]} stroke={VIO} />
            <line x1={290} y1={dartP[1]} x2={dartP[0]} y2={dartP[1]} stroke={AMB} />
          </g>
          <Dart p={dartP} t={at(scene, 3, 0.4)} s={1.4} />
        </g>
      </Stage>
      <Cx y={430} tex="\text{each cell} = \dfrac{1}{16}" size={78} o={F(f, cue(scene, 0, 'one over'), 10) * (1 - F(f, at(scene, 1, 0.04), 8))} />
      <div style={{ position: 'absolute', left: 130, top: 405, display: 'flex', alignItems: 'center', gap: 20, opacity: F(f, shT(0) - 4, 8) * stair * (1 - F(f, cue(scene, 1, 'Shaded area'), 8)) }}>
        <div style={{ width: 130, height: 130, borderRadius: 65, background: FAV, color: '#fff', fontSize: 92, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{counted}</div>
      </div>
      <div style={{ position: 'absolute', left: 300, top: 395, opacity: F(f, cue(scene, 1, 'six over'), 8) * stair * (1 - F(f, cue(scene, 1, 'Shaded area'), 8)), whiteSpace: 'nowrap' }}>
        <Tex tex={`P = \\dfrac{${tF('6')}}{${tT('16')}}`} size={92} />
      </div>
      <Cx y={410} tex={`P = \\dfrac{${tF('\\text{shaded area}')}}{${tT('\\text{total area}')}}`} size={80} o={F(f, cue(scene, 1, 'Shaded area'), 10) * stair} />
      <Cx y={430} tex={cut} size={100} o={disc * F(f, at(scene, 2, 0.08), 8)} />
      <Cx y={420} tex={`${tX('\\dfrac{1}{10}')} \\times ${tY('\\dfrac{1}{10}')} = ${tF('\\dfrac{1}{100}')}`} size={78} o={F(f, colT + 6, 10) * sqIn} />
    </>
  );
};

// ---- use: Example 1 (the edge frame) ----
const E = board(240, 1300, 60);

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const frame = F(f, cue(scene, 0, 'Within three'), 14);
  const mid = F(f, at(scene, 1, 0.0), 12);
  const hit = cue(scene, 2, 'Twenty-one');
  const pp = pop(f, hit);
  const c = (a: number, color: string, s: string) => `{\\color{${f >= a ? color : 'transparent'}}${s}}`;
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={at(scene, 2, 0.97)} />
      <Header formula={0} />
      <Stage>
        <Hatch />
        <Rc m={E} x0={0} y0={0} x1={10} y1={10} fill={TOT} fo={0.08} stroke={TOT} w={6} />
        <FramePath m={E} s={10} d={3} fill={FAV} fo={0.45} o={frame} />
        <Rc m={E} x0={3} y0={3} x1={7} y1={7} fill={HATCH} stroke={SLATE_D} w={6} o={mid} />
        <Brace a={[E([3, 3])[0], E([3, 3])[1] + 12]} b={[E([7, 3])[0], E([7, 3])[1] + 12]} color={SLATE_D} o={mid} />
        <Brace a={[E([10, 10])[0] + 18, E([10, 10])[1]]} b={[E([10, 0])[0] + 18, E([10, 0])[1]]} side={-1} color={TOT} o={F(f, at(scene, 0, 0.05), 10)} />
        <Lbl p={[E([10, 5])[0] + 78, E([10, 5])[1]]} text="10" size={56} color={TOT} o={F(f, at(scene, 0, 0.05), 10)} />
      </Stage>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: E([5, 1.5])[1] + 4, display: 'flex', justifyContent: 'center', opacity: F(f, cue(scene, 1, 'ten minus'), 10) }}>
        <div style={{ background: C.card, borderRadius: 22, padding: '2px 22px' }}>
          <Tex tex={`10 - 3 - 3 = ${c(cue(scene, 1, 'four.', true) - 10, '#64748b', '4')}`} size={60} />
        </div>
      </div>
      <Cx y={395} tex={`10 \\times 10 = ${c(cue(scene, 0, 'one hundred'), '#3c83f6', '100')}`} size={72} o={F(f, cue(scene, 0, 'area one'), 10)} />
      <Cx y={485} tex={`4 \\times 4 = ${c(cue(scene, 1, 'Area sixteen', true) - 8, '#64748b', '16')}`} size={72} o={F(f, cue(scene, 1, 'Area sixteen'), 10)} />
      <Cx y={575} tex={`100 - 16 = ${c(cue(scene, 2, 'eighty-four'), '#0cc281', '84')}`} size={72} o={F(f, at(scene, 2, 0.0), 10)} />
      {pp > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 880, display: 'flex', justifyContent: 'center', transform: `scale(${pp})`, opacity: Math.min(1, pp * 2) }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 48, padding: '8px 60px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
            <Tex tex="\tfrac{21}{25}" size={150} />
          </div>
        </div>
      )}
      <Confetti x={540} y={960} start={hit + 4} seed={5} />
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
      <div style={{ opacity: 1 - ease(f, scene.frames - 22, 12) }}>
        <CtaPill start={at(scene, 0)} y={1515} />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 10 · Core Formula" captions="words" music={MUSIC} /> : null;
