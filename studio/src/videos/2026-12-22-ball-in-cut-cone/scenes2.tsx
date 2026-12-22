import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import {
  AMBER, Arrow2, At, Card, ChoicePills, Chip, Dot2, Frus3D, GREEN, L, Lbl, type Map2, Mk, NEVER, ORANGE, P2, PURPLE, Poly2, RightAngle, Reveal, Seg, Svg, TICK, TexRow, Trap2D, mainG, varG, tGn, tP, tO, touch, win,
} from './parts';

const RED = C.red;
const tR = (s: string) => `{\\color{#ef4343}${s}}`;
const tG = (s: string) => `{\\color{#21c45d}${s}}`;

// ============================================================ sol2
const M2: Map2 = { ox: 380, oy: 760, s: 24 };
const Q: [number, number] = [0, 108 / 5];
export const Sol2: SceneComponent = ({ scene }) => {
  const m = M2;
  const f = useCurrentFrame();
  const e1 = L(scene, 1, 0.1);
  const a5 = L(scene, 5, 0);
  const a11 = L(scene, 11, 0);
  const a2 = ease(f, L(scene, 2, 0.15), 14);
  const rowEnd = a5 + 10;
  return (
    <>
      <Svg o={ease(f, 0, 12)}>
        <Trap2D m={m} R={9} r={4} h={12} circ={0} />
        <Poly2 m={m} pts={[[-9, 0], [9, 0], Q]} fill="rgba(123,97,255,0.06)" stroke={PURPLE} dash="14 10" sw={5} start={e1} />
        <Poly2 m={m} pts={[[-4, 12], [4, 12], Q]} fill="rgba(12,194,129,0.30)" stroke={GREEN} sw={5} start={e1 + 8} />
        <Seg m={m} a={[4, 12]} b={Q} color={C.ink} w={6} dash="12 10" start={e1} dur={24} />
        <Seg m={m} a={[-4, 12]} b={Q} color={C.ink} w={6} dash="12 10" start={e1} dur={24} />
        <Seg m={m} a={[0, 0]} b={Q} color={ORANGE} w={5} dash="4 10" start={L(scene, 3, 0.3)} dur={30} />
      </Svg>
      <Svg>
        <Arrow2 a={P2(m, [9.9, 0])} b={P2(m, [9.9, 12])} color={ORANGE} o={a2} />
        <Arrow2 a={P2(m, [9, 13.3])} b={P2(m, [4, 13.3])} color={GREEN} o={a2} />
      </Svg>
      <At m={m} p={[9.9, 6]} dx={105} start={L(scene, 2, 0.15)} color={ORANGE} size={52}>up 12</At>
      <At m={m} p={[6.5, 13.3]} dy={-40} start={L(scene, 2, 0.3)} color={GREEN} size={52}>−5</At>
      <TexRow x={388} y={590} tex={'\\dfrac{108}{5}'} size={52} start={L(scene, 4, 0.55)} box={ORANGE} />
      <TexRow x={150} y={300} tex={'\\dfrac{48}{5}'} size={52} start={L(scene, 3, 0.6)} box={ORANGE} />
      <TexRow x={860} y={130} tex={'\\text{big cone}-\\text{small cone}'} size={56} start={L(scene, 1, 0.5)} end={rowEnd} />
      <TexRow x={860} y={235} tex={'\\text{up }12\\text{: radius }-5'} size={56} start={L(scene, 2, 0.2)} end={rowEnd} />
      <TexRow x={860} y={330} tex={`\\text{radius }-4\\text{ more: }\\dfrac45\\cdot12=${tO('\\dfrac{48}{5}')}`} size={52} start={L(scene, 3, 0.15)} end={rowEnd} />
      <TexRow x={860} y={470} tex={`\\text{radius }-9\\text{: }\\dfrac95\\cdot12=${tO('\\dfrac{108}{5}')}`} size={52} start={L(scene, 4, 0.25)} end={rowEnd} />
      <TexRow x={860} y={100} tex={'V=\\dfrac13\\pi r^2h'} size={60} start={L(scene, 5, 0.3)} end={a11} />
      <TexRow x={860} y={250} tex={'\\dfrac13\\cdot81\\cdot\\dfrac{108}{5}\\pi'} size={52} start={L(scene, 6, 0.25)} end={a11} />
      <TexRow x={1350} y={250} tex={'=\\dfrac{2916\\pi}{5}'} size={52} start={L(scene, 7, 0.25)} end={a11} />
      <TexRow x={860} y={410} tex={'\\dfrac13\\cdot16\\cdot\\dfrac{48}{5}\\pi'} size={52} start={L(scene, 8, 0.25)} end={a11} />
      <TexRow x={1350} y={410} tex={'=\\dfrac{256\\pi}{5}'} size={52} start={L(scene, 9, 0.25)} end={a11} />
      <TexRow x={860} y={590} tex={`\\dfrac{2916\\pi}{5}-\\dfrac{256\\pi}{5}=\\dfrac{2660\\pi}{5}=${tG('532\\pi')}`} size={52} start={L(scene, 10, 0.12)} />
      <Card x={860} y={290} w={960} size={52} start={a11 + 6} color={GREEN}>Forgot the formula? Rebuild the shape.</Card>
    </>
  );
};

// ============================================================ traps
const MT: Map2 = { ox: 360, oy: 760, s: 26 };
const Head: React.FC<{ label: string; val: string; start: number; end?: number }> = ({ label, val, start, end }) => (
  <Chip x={150} y={130} start={start} end={end} color={RED} solid size={52}>
    Choice {label} · {val}
  </Chip>
);

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A0 = L(scene, 0, 0), B0 = L(scene, 2, 0), C0 = L(scene, 3, 0), E0 = L(scene, 5, 0);
  const aEnd = B0, bEnd = C0, cEnd = E0;
  const cy = 480, cx = 1480, cr = 150;
  const p1 = ease(f, L(scene, 1, 0.1), 18);
  const m = MT;
  const c4 = L(scene, 4, 0.1);
  return (
    <>
      {/* A */}
      <Head label="A" val="266π" start={A0 + 4} end={aEnd} />
      <TexRow x={150} y={260} tex={`\\dfrac{${tR('6')}\\pi}{3}\\cdot133=266\\pi`} size={60} start={L(scene, 0, 0.45)} end={aEnd} />
      <Lbl x={150} y={420} start={L(scene, 0, 0.6)} end={aEnd} color={RED} size={48}>h = 6 ✗  that's the ball's radius</Lbl>
      <Svg o={p1 * (1 - ease(f, aEnd - 6, 8))}>
        <line x1={cx - 230} y1={cy - cr} x2={cx + 230} y2={cy - cr} stroke={C.ink} strokeWidth={5} strokeDasharray="12 10" />
        <line x1={cx - 230} y1={cy + cr} x2={cx + 230} y2={cy + cr} stroke={C.ink} strokeWidth={5} strokeDasharray="12 10" />
        <circle cx={cx} cy={cy} r={cr} fill="rgba(123,97,255,0.12)" stroke="#555" strokeWidth={5} />
        <Arrow2 a={[cx, cy]} b={[cx + cr, cy]} color={RED} w={8} o={1} />
        <Arrow2 a={[cx - 100, cy - cr]} b={[cx - 100, cy + cr]} color={C.green} w={9} o={ease(f, L(scene, 1, 0.45), 12)} />
      </Svg>
      <Lbl x={cx + 20} y={cy - 70} w={120} start={L(scene, 1, 0.1)} end={aEnd} color={RED} size={52}>6</Lbl>
      <Lbl x={cx - 330} y={cy - 36} w={200} align="right" start={L(scene, 1, 0.45)} end={aEnd} color={C.green} size={52}>12</Lbl>
      <Mk x={cx + 150} y={cy + cr + 20} ok start={L(scene, 1, 0.6)} end={aEnd} />
      {/* B */}
      <Head label="B" val="388π" start={B0 + 4} end={bEnd} />
      <TexRow x={150} y={250} tex={`\\dfrac{12\\pi}{3}(81+16)=4\\cdot97\\pi=388\\pi`} size={60} start={L(scene, 2, 0.4)} end={bEnd} />
      <TexRow x={150} y={420} tex={`81+${tR('\\cancel{4\\cdot9}')}+16`} size={64} start={L(scene, 2, 0.55)} end={bEnd} />
      {/* C */}
      <Head label="C" val="507π" start={C0 + 4} end={cEnd} />
      <TexRow x={760} y={215} tex={'\\pi\\left(\\dfrac{13}{2}\\right)^2\\cdot12=507\\pi'} size={60} start={L(scene, 3, 0.45)} end={cEnd} />
      <TexRow x={760} y={385} tex={'6\\tfrac12=6.5'} size={56} start={L(scene, 3, 0.2)} end={cEnd} />
      <Svg o={ease(f, c4, 12) * (1 - ease(f, cEnd - 6, 8))}>
        <Trap2D m={m} R={9} r={4} h={12} circ={0} />
        <rect x={m.ox - 6.5 * m.s} y={m.oy - 12 * m.s} width={13 * m.s} height={12 * m.s} fill="none" stroke={C.blue} strokeWidth={6} strokeDasharray="14 10" />
        <Poly2 m={m} pts={[[6.5, 0], [9, 0], [6.5, 6]]} fill="rgba(33,196,93,0.65)" start={c4 + 10} />
        <Poly2 m={m} pts={[[-6.5, 0], [-9, 0], [-6.5, 6]]} fill="rgba(33,196,93,0.65)" start={c4 + 10} />
        <Poly2 m={m} pts={[[6.5, 6], [6.5, 12], [4, 12]]} fill="rgba(239,67,67,0.65)" start={c4 + 24} />
        <Poly2 m={m} pts={[[-6.5, 6], [-6.5, 12], [-4, 12]]} fill="rgba(239,67,67,0.65)" start={c4 + 24} />
      </Svg>
      <At m={m} p={[0, 12]} dy={-70} start={c4} end={cEnd} color={C.blue} size={44}>cylinder, radius 6½</At>
      <At m={m} p={[9, 0.6]} dx={64} start={c4 + 10} end={cEnd} color={C.green} size={48}>gain</At>
      <At m={m} p={[6.5, 10]} dx={76} start={c4 + 24} end={cEnd} color={RED} size={48}>loss</At>
      <TexRow x={760} y={505} tex={`${tG('9^2-6.5^2=38.25')}`} size={52} start={L(scene, 4, 0.4)} end={cEnd} />
      <TexRow x={760} y={585} tex={`${tR('6.5^2-4^2=26.25')}`} size={52} start={L(scene, 4, 0.6)} end={cEnd} />
      <Lbl x={1330} y={513} start={L(scene, 4, 0.4)} end={cEnd} color={C.green} size={48}>gain slice</Lbl>
      <Lbl x={1330} y={593} start={L(scene, 4, 0.6)} end={cEnd} color={RED} size={48}>loss slice</Lbl>
      <TexRow x={760} y={670} tex={`507<532`} size={64} color={RED} start={L(scene, 4, 0.8)} end={cEnd} />
      <Lbl x={1130} y={688} start={L(scene, 4, 0.85)} end={cEnd} color={RED} size={48}>too small</Lbl>
      {/* E */}
      <Head label="E" val="676π" start={E0 + 4} />
      <TexRow x={150} y={250} tex={`\\dfrac{12\\pi}{3}(4+9)^2=4\\cdot169\\pi=676\\pi`} size={60} start={L(scene, 5, 0.4)} />
      <TexRow x={150} y={420} tex={`(4+9)^2=16+${tR('2\\cdot36')}+81`} size={60} start={L(scene, 6, 0.25)} />
      <TexRow x={150} y={540} tex={`\\text{formula: }16+36+81`} size={60} start={L(scene, 6, 0.6)} />
    </>
  );
};

// ============================================================ variant
export const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = varG(520, 640, 40);
  return (
    <>
      <Frus3D g={g} id="vq" radii={ease(f, L(scene, 0, 0.3), 14)} rText="r = 2" RText="R = 8" />
      <TexRow x={1050} y={380} tex={'\\text{Volume}=?'} size={88} start={L(scene, 0, 0.5)} box={AMBER} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => {
  const g = varG(520, 640, 40);
  return (
    <>
      <Frus3D g={g} id="t2" radii={1} rText="r = 2" RText="R = 8" />
      <TexRow x={880} y={120} tex={'\\text{Volume}=?'} size={64} start={0} />
      <Countdown scene={scene} seconds={5} x={1500} y={480} tick={TICK} />
    </>
  );
};

const MA: Map2 = { ox: 400, oy: 680, s: 40 };
export const VariantA: SceneComponent = ({ scene }) => {
  const m = MA;
  const TPv = touch(8, 2, 8);
  const t0 = L(scene, 0, 0.1);
  const rev = L(scene, 4, 0.1);
  return (
    <>
      <Svg>
        <Trap2D m={m} R={8} r={2} h={8} />
        <Dot2 m={m} p={[0, 8]} start={t0} color={AMBER} />
        <Dot2 m={m} p={[0, 0]} start={t0} color={AMBER} />
        <Dot2 m={m} p={[TPv[0], TPv[1]]} start={t0} color={AMBER} />
        <Seg m={m} a={[-2, 8]} b={[0, 8]} color={GREEN} start={t0} />
        <Seg m={m} a={[2, 8]} b={[0, 8]} color={GREEN} start={t0} />
        <Seg m={m} a={[2, 8]} b={[TPv[0], TPv[1]]} color={GREEN} start={t0 + 6} />
        <Seg m={m} a={[-8, 0]} b={[0, 0]} color={PURPLE} start={t0 + 10} />
        <Seg m={m} a={[8, 0]} b={[0, 0]} color={PURPLE} start={t0 + 10} />
        <Seg m={m} a={[8, 0]} b={[TPv[0], TPv[1]]} color={PURPLE} start={t0 + 16} />
        <Poly2 m={m} pts={[[2, 0], [8, 0], [2, 8]]} fill="rgba(245,159,10,0.25)" start={L(scene, 1, 0.1)} />
        <Seg m={m} a={[2, 8]} b={[2, 0]} color={ORANGE} w={9} dash="16 12" start={L(scene, 1, 0.05)} />
        <RightAngle m={m} at={[2, 0]} d1={[1, 0]} d2={[0, 1]} color={ORANGE} start={L(scene, 1, 0.3)} size={26} />
      </Svg>
      <At m={m} p={[-1, 8]} dy={-34} start={t0} color={GREEN} size={52}>2</At>
      <At m={m} p={[1, 8]} dy={-34} start={t0} color={GREEN} size={52}>2</At>
      <At m={m} p={[3.2, 7.4]} dx={44} start={t0 + 6} color={GREEN} size={52}>2</At>
      <At m={m} p={[-4, 0]} dy={54} start={t0 + 10} color={PURPLE} size={52}>8</At>
      <At m={m} p={[4, 0]} dy={54} start={t0 + 10} color={PURPLE} size={52}>8</At>
      <At m={m} p={[6.1, 3.2]} dx={44} start={t0 + 16} color={PURPLE} size={52}>8</At>
      <At m={m} p={[5, 4]} dx={215} start={L(scene, 0, 0.7)} color={ORANGE} size={52}>10</At>
      <Seg m={m} a={[2, 8]} b={[8, 0]} color={ORANGE} w={5} dash="2 12" start={L(scene, 0, 0.65)} />
      <At m={m} p={[5, 1]} start={L(scene, 1, 0.4)} color={ORANGE} size={52}>6</At>
      <At m={m} p={[2, 4]} dx={-40} start={L(scene, 1, 0.7)} color={ORANGE} size={52}>8</At>
      <TexRow x={880} y={110} tex={`${tGn('2')}+${tP('8')}=10`} size={64} start={L(scene, 0, 0.6)} />
      <TexRow x={880} y={210} tex={`8-2=${tO('6')}`} size={60} start={L(scene, 1, 0.15)} />
      <TexRow x={880} y={305} tex={`(6,8,10)\\ \\Rightarrow\\ h=${tO('8')}`} size={60} start={L(scene, 1, 0.55)} />
      <TexRow x={880} y={405} tex={`2^2+2\\cdot8+8^2=4+16+64=84`} size={56} start={L(scene, 2, 0.2)} />
      <TexRow x={880} y={510} tex={'\\dfrac{8}{3}\\cdot84\\pi='} size={60} start={L(scene, 3, 0.2)} />
      <Reveal x={880} y={680} w={400} tex={'224\\pi'} start={rev} chimeAt={L(scene, 4, 0.7)} size={84} />
    </>
  );
};

// ============================================================ recap
const MR: Map2 = { ox: 440, oy: 720, s: 36 };
export const Recap: SceneComponent = ({ scene }) => {
  const m = MR;
  const TPm = touch(9, 4, 12);
  const steps = ['tangents', 'right triangle', 'height', 'volume'];
  return (
    <>
      <Svg>
        <Trap2D m={m} R={9} r={4} h={12} />
        <Dot2 m={m} p={[TPm[0], TPm[1]]} start={L(scene, 0, 0.2)} color={AMBER} />
        <Seg m={m} a={[4, 12]} b={[TPm[0], TPm[1]]} color={GREEN} w={14} start={L(scene, 0, 0.25)} />
        <Seg m={m} a={[9, 0]} b={[TPm[0], TPm[1]]} color={PURPLE} w={14} start={L(scene, 0, 0.45)} />
      </Svg>
      <At m={m} p={[4.8, 10.2]} dx={50} start={L(scene, 0, 0.3)} color={GREEN} size={56}>4</At>
      <At m={m} p={[7.3, 4.2]} dx={50} start={L(scene, 0, 0.5)} color={PURPLE} size={56}>9</At>
      <TexRow x={960} y={140} tex={`\\text{slant}=${tGn('r')}+${tP('R')}`} size={64} start={L(scene, 0, 0.55)} />
      {steps.map((s, i) => (
        <Chip key={s} x={1000} y={320 + i * 130} start={L(scene, 1, 0.1 + i * 0.2)} color={[GREEN, ORANGE, ORANGE, PURPLE][i]} size={52}>
          {i + 1}. {s}
        </Chip>
      ))}
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};
void win; void NEVER; void Mk; void ChoicePills; void mainG;
