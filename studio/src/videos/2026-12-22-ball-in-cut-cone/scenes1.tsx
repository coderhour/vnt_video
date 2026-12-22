import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import {
  Arrow2, At, ChoicePills, Chip, Dot2, F3, Frus3D, GREEN, L, Lbl, type Map2, Mk, NEVER, ORANGE, P2, P3, PURPLE, Poly2, QuestionCard, Reveal, RightAngle, Seg, Svg, TICK, Ticks, Trap2D, TexRow, mainG, touch, tG, tO, win, Card, AMBER, tGn, tP,
} from './parts';

const G_RED = C.red;
const TOUCH = touch(9, 4, 12);
const TP: [number, number] = [TOUCH[0], TOUCH[1]];
const TPm: [number, number] = [-TOUCH[0], TOUCH[1]];

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mainG(700, 700, 36);
  const glow = ease(f, L(scene, 0, 0.1), 20) * (1 - ease(f, L(scene, 1, 0.1), 20) * 0.7);
  const d = ease(f, L(scene, 1, 0.12), 16);
  const sl = ease(f, L(scene, 1, 0.4), 16);
  const [mx, my] = P3(g, 6.5, 6);
  const [bx, by] = P3(g, 0, 6);
  return (
    <>
      <Frus3D g={g} id="in" glow={glow} diam={d} slant={sl} />
      <Svg>
        {d > 0 && <line x1={410} y1={by} x2={bx} y2={by} stroke={PURPLE} strokeWidth={5} strokeDasharray="4 10" strokeLinecap="round" opacity={d} />}
        {sl > 0 && <line x1={mx} y1={my} x2={1020} y2={my} stroke={ORANGE} strokeWidth={5} strokeDasharray="4 10" strokeLinecap="round" opacity={sl} />}
      </Svg>
      <Chip x={60} y={my - 36} start={L(scene, 1, 0.12)} color={PURPLE} size={44}>ball's width ?</Chip>
      <Chip x={1030} y={my - 36} start={L(scene, 1, 0.4)} color={ORANGE} size={44}>slanted side ?</Chip>
      <Chip x={1180} y={190} start={L(scene, 1, 0.62)} color={C.violet} solid size={56}>Which is longer?</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const g = mainG(1500, 590, 30);
  const sh = [L(scene, 5, 0.14), L(scene, 5, 0.45), L(scene, 5, 0.78), L(scene, 6, 0.14), L(scene, 6, 0.55)];
  const radii = ease(useCurrentFrame(), L(scene, 2, 0.45), 14);
  const ring = ease(useCurrentFrame(), L(scene, 3, 0.35), 16);
  return (
    <>
      <QuestionCard x={80} y={110} w={1040} size={44} hl={[L(scene, 1, 0.45), L(scene, 2, 0.3), L(scene, 3, 0.15), L(scene, 4, 0.1)]} />
      <Frus3D g={g} id="q" radii={radii} ring={ring} dots={ring} />
      <ChoicePills x={60} y={580} start={(i) => sh[i]} size={48} gap={16} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mainG(560, 670, 36);
  const glow = ease(f, L(scene, 0, 0.74), 16);
  const radii = ease(f, L(scene, 0, 0.08), 14);
  return (
    <>
      <Frus3D g={g} id="as" radii={radii} glow={glow} />
      <TexRow x={1100} y={170} tex={`${tGn('r=4')}`} size={64} start={L(scene, 0, 0.12)} />
      <Mk x={1330} y={178} ok start={L(scene, 0, 0.2)} />
      <TexRow x={1100} y={290} tex={`${tP('R=9')}`} size={64} start={L(scene, 0, 0.3)} />
      <Mk x={1330} y={298} ok start={L(scene, 0, 0.38)} />
      <TexRow x={1100} y={410} tex={`h=?`} size={64} color={G_RED} start={L(scene, 0, 0.52)} box={G_RED} />
      <Chip x={1100} y={560} start={L(scene, 0, 0.74)} color={AMBER} size={48}>the ball is the clue</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => {
  const g = mainG(720, 680, 16);
  return (
    <>
      <QuestionCard x={110} y={110} w={1180} size={42} hl={[-999, -999, -999, -999]} />
      <Frus3D g={g} id="t1" />
      <ChoicePills x={110} y={735} start={() => 0} always size={48} gap={16} />
      <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
    </>
  );
};

// ============================================================ sol1-slice
const M1: Map2 = { ox: 470, oy: 720, s: 38 };
const M0: Map2 = { ox: 480, oy: 700, s: 36 };
export const Slice: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mainG(480, 700, 36);
  const sweep = ease(f, L(scene, 0, 0.12), 22) * (1 - ease(f, L(scene, 0, 0.62), 12));
  const morph = ease(f, L(scene, 0, 0.55), 22);
  const a = L(scene, 2, 0.1);
  return (
    <>
      <Frus3D g={g} id="sl" o={1 - morph} slice={sweep} />
      <Svg o={morph}><Trap2D m={M0} R={9} r={4} h={12} /></Svg>
      <Svg>
        <Dot2 m={M0} p={[0, 12]} start={L(scene, 1, 0.5)} color={AMBER} />
        <Dot2 m={M0} p={[0, 0]} start={L(scene, 1, 0.58)} color={AMBER} />
        <Dot2 m={M0} p={TP} start={L(scene, 1, 0.66)} color={AMBER} />
        <Dot2 m={M0} p={TPm} start={L(scene, 1, 0.74)} color={AMBER} />
        <Seg m={M0} a={[-4, 12]} b={[0, 12]} color={GREEN} start={a} />
        <Seg m={M0} a={[4, 12]} b={[0, 12]} color={GREEN} start={a + 4} />
        <Seg m={M0} a={[-9, 0]} b={[0, 0]} color={PURPLE} start={a + 14} />
        <Seg m={M0} a={[9, 0]} b={[0, 0]} color={PURPLE} start={a + 18} />
      </Svg>
      <Chip x={1000} y={200} start={L(scene, 0, 0.3)} color={C.blue} size={48}>slice through the middle</Chip>
      <Chip x={1000} y={320} start={L(scene, 1, 0.1)} color={C.ink} size={48}>trapezoid + circle</Chip>
      <At m={M0} p={[-2, 12]} dy={-34} start={a} color={GREEN}>4</At>
      <At m={M0} p={[2, 12]} dy={-34} start={a + 4} color={GREEN}>4</At>
      <At m={M0} p={[-4.5, 0]} dy={54} start={a + 14} color={PURPLE}>9</At>
      <At m={M0} p={[4.5, 0]} dy={54} start={a + 18} color={PURPLE}>9</At>
      <TexRow x={1000} y={450} tex={`${tGn('4+4=8')}`} size={64} start={L(scene, 2, 0.12)} />
      <TexRow x={1000} y={570} tex={`${tP('9+9=18')}`} size={64} start={L(scene, 2, 0.5)} />
    </>
  );
};

// ============================================================ sol1-tangent
const Generic: React.FC<{ start: number; ticks: number }> = ({ start, ticks }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (o <= 0) return null;
  const cx = 1200, cy = 410, r = 90, d = 320;
  const ex = cx + d, ey = cy;
  const th = Math.acos(r / d);
  const tp = [1, -1].map((sgn) => [cx + r * Math.cos(th), cy + sgn * r * Math.sin(th)]);
  const t = ease(f, ticks, 10);
  return (
    <Svg o={o}>
      <circle cx={cx} cy={cy} r={r} fill="rgba(123,97,255,0.10)" stroke="#555" strokeWidth={5} />
      {tp.map(([x, y], i) => (
        <g key={i}>
          <line x1={ex} y1={ey} x2={x} y2={y} stroke={C.blue} strokeWidth={8} strokeLinecap="round" />
          <circle cx={x} cy={y} r={11} fill={AMBER} stroke={C.ink} strokeWidth={3} />
          <line x1={(ex + x) / 2 - 12 * Math.sign(y - ey) * 0.0 - 14 * Math.sin(Math.atan2(y - ey, x - ex))} y1={(ey + y) / 2 + 14 * Math.cos(Math.atan2(y - ey, x - ex))} x2={(ex + x) / 2 + 14 * Math.sin(Math.atan2(y - ey, x - ex))} y2={(ey + y) / 2 - 14 * Math.cos(Math.atan2(y - ey, x - ex))} stroke={C.blue} strokeWidth={6} strokeLinecap="round" opacity={t} />
        </g>
      ))}
      <circle cx={ex} cy={ey} r={13} fill={C.ink} />
    </Svg>
  );
};

export const Tangent: SceneComponent = ({ scene }) => {
  const m = M1;
  return (
    <>
      <Svg><Trap2D m={m} R={9} r={4} h={12} /></Svg>
      <Svg>
        <Dot2 m={m} p={[0, 12]} start={-999} color={AMBER} />
        <Dot2 m={m} p={[0, 0]} start={-999} color={AMBER} />
        <Dot2 m={m} p={TP} start={-999} color={AMBER} />
        <Dot2 m={m} p={TPm} start={-999} color={AMBER} />
        <Seg m={m} a={[4, 12]} b={[0, 12]} color={GREEN} start={L(scene, 2, 0.1)} />
        <Seg m={m} a={[4, 12]} b={TP} color={GREEN} start={L(scene, 3, 0.1)} />
        <Seg m={m} a={[9, 0]} b={[0, 0]} color={PURPLE} start={L(scene, 4, 0.1)} />
        <Seg m={m} a={[9, 0]} b={TP} color={PURPLE} start={L(scene, 4, 0.35)} />
        <Ticks m={m} a={[4, 12]} b={[0, 12]} n={1} color={C.ink} start={L(scene, 2, 0.4)} />
        <Ticks m={m} a={[4, 12]} b={TP} n={1} color={C.ink} start={L(scene, 3, 0.4)} />
        <Ticks m={m} a={[9, 0]} b={[0, 0]} n={2} color={C.ink} start={L(scene, 4, 0.55)} />
        <Ticks m={m} a={[9, 0]} b={TP} n={2} color={C.ink} start={L(scene, 4, 0.7)} />
      </Svg>
      <At m={m} p={[0, 12]} dy={-62} start={L(scene, 1, 0.35)} end={L(scene, 2, 0)} size={44}>centre of top face</At>
      <At m={m} p={[2, 12]} dy={-34} start={L(scene, 2, 0.2)} color={GREEN}>4</At>
      <At m={m} p={[4.8, 10.2]} dx={46} start={L(scene, 3, 0.25)} color={GREEN}>4</At>
      <At m={m} p={[4.5, 0]} dy={54} start={L(scene, 4, 0.2)} color={PURPLE}>9</At>
      <At m={m} p={[7.3, 4.2]} dx={46} start={L(scene, 4, 0.5)} color={PURPLE}>9</At>
      <Card x={900} y={130} w={950} size={44} start={L(scene, 0, 0.1)}>Tangents from one point are equal</Card>
      <Generic start={L(scene, 0, 0.3)} ticks={L(scene, 0, 0.6)} />
      <TexRow x={900} y={610} tex={`\\text{slant}=${tGn('4')}+${tP('9')}=13`} size={64} start={L(scene, 5, 0.25)} />
      <Seg m={m} a={[4, 12]} b={[9, 0]} color={ORANGE} w={5} start={L(scene, 5, 0.1)} dash="2 12" />
    </>
  );
};

// ============================================================ sol1-height
export const Height: SceneComponent = ({ scene }) => {
  const m = M1;
  return (
    <>
      <Svg>
        <Trap2D m={m} R={9} r={4} h={12} />
        <Poly2 m={m} pts={[[4, 0], [9, 0], [4, 12]]} fill="rgba(245,159,10,0.25)" start={L(scene, 0, 0.5)} />
        <Seg m={m} a={[4, 12]} b={[9, 0]} color={ORANGE} w={8} start={L(scene, 0, 0.5)} />
        <Seg m={m} a={[4, 12]} b={[4, 0]} color={ORANGE} w={9} dash="16 12" start={L(scene, 0, 0.15)} dur={20} />
        <RightAngle m={m} at={[4, 0]} d1={[1, 0]} d2={[0, 1]} color={ORANGE} start={L(scene, 0, 0.6)} />
        <Seg m={m} a={[0, 0]} b={[0, 12]} color={PURPLE} w={9} start={L(scene, 3, 0.1)} />
      </Svg>
      <At m={m} p={[6.5, 0]} dy={54} start={L(scene, 1, 0.15)} color={ORANGE}>5</At>
      <At m={m} p={[6.5, 6]} dx={50} start={L(scene, 1, 0.5)} color={ORANGE}>13</At>
      <At m={m} p={[4, 6]} dx={-46} start={L(scene, 2, 0.5)} color={ORANGE}>12</At>
      <DArrow m={m} start={L(scene, 3, 0.1)} />
      <TexRow x={940} y={170} tex={`\\text{bottom leg}=9-4=${tO('5')}`} size={60} start={L(scene, 1, 0.12)} />
      <TexRow x={940} y={285} tex={`${tO('5')}^2+h^2=13^2`} size={60} start={L(scene, 2, 0.12)} />
      <TexRow x={940} y={395} tex={`h=${tO('12')}`} size={64} start={L(scene, 2, 0.45)} />
      <Chip x={1330} y={398} start={L(scene, 2, 0.3)} color={ORANGE} size={52}>(5, 12, 13)</Chip>
      <Chip x={940} y={510} start={L(scene, 3, 0.2)} color={PURPLE} size={48}>ball's width = height = 12</Chip>
      <Bars scene={scene} />
    </>
  );
};

const DArrow: React.FC<{ m: Map2; start: number }> = ({ m, start }) => {
  const f = useCurrentFrame();
  return <Svg><Arrow2 a={P2(m, [0, 0])} b={P2(m, [0, 12])} color={PURPLE} o={ease(f, start, 14)} /></Svg>;
};

const Bars: React.FC<{ scene: Parameters<SceneComponent>[0]['scene'] }> = ({ scene }) => {
  const f = useCurrentFrame();
  const s0 = L(scene, 4, 0.08);
  const w1 = 28 * 12 * ease(f, s0, 20);
  const w2 = 28 * 13 * ease(f, s0 + 14, 20);
  const o = ease(f, s0, 8);
  if (o <= 0) return null;
  return (
    <>
      <Lbl x={940} y={620} start={s0} size={48} color={PURPLE}>ball 12</Lbl>
      <Lbl x={940} y={715} start={s0 + 14} size={48} color={ORANGE}>slant 13</Lbl>
      <Svg>
        <rect x={1220} y={620} width={w1} height={64} rx={14} fill={PURPLE} />
        <rect x={1220} y={715} width={w2} height={64} rx={14} fill={ORANGE} />
      </Svg>
      <Mk x={1220 + 28 * 13 + 24} y={712} ok start={s0 + 36} size={64} />
    </>
  );
};

// ============================================================ sol1-volume
const MV: Map2 = { ox: 330, oy: 640, s: 24 };
const CH = [{ s: 0 }];
void CH;
export const Volume: SceneComponent = ({ scene }) => {
  const m = MV;
  const rev = L(scene, 4, 0.12);
  return (
    <>
      <Svg><Trap2D m={m} R={9} r={4} h={12} /></Svg>
      <At m={m} p={[0, 12]} dy={-40} start={-999} color={GREEN} size={52}>r = 4</At>
      <At m={m} p={[0, 0]} dy={64} start={-999} color={PURPLE} size={52}>R = 9</At>
      <TexRow x={700} y={90} tex={'V=\\dfrac{\\pi h}{3}\\left(R^2+Rr+r^2\\right)'} size={60} start={L(scene, 1, 0.5)} />
      <TexRow x={700} y={240} tex={`4^2+4\\cdot9+9^2=${tGn('16')}+36+${tP('81')}=133`} size={56} start={L(scene, 2, 0.1)} />
      <TexRow x={700} y={340} tex={'\\dfrac{12}{3}=4'} size={60} start={L(scene, 3, 0.1)} />
      <TexRow x={700} y={500} tex={'4\\cdot133\\pi='} size={60} start={L(scene, 3, 0.55)} />
      <Reveal x={700} y={605} w={520} tex={'532\\pi'} start={rev} chimeAt={L(scene, 4, 0.78)} />
      <ChoicePills x={700} y={790} start={() => -999} always size={48} gap={14} green={3} greenT={rev + 6} />
    </>
  );
};
void Seg; void NEVER;
