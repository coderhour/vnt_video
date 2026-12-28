import { useCurrentFrame } from 'remotion';
import { ease, mulberry32, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import {
  A3, AMBER, At, B4, BLUE, Card, ChoiceRow, Chip, Circ, Dt, EqSplit, Fig, GREEN, Hatch, I1, L, Ln, M0, type Map2, NEVER, O, P2, PURPLE, Pg, QBadge, QuestionCard, RightMark, SLATE, Svg, TCA, TCB, TAB, TICK, TexRow, type XY, footAB, lerp, sq, win, wf,
} from './parts';

// ============================================================ intro: a raindrop in a garden with three fences
const CARD_IN = 200;
export const DROP: XY = [3.2, 2.0];
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [dx, dy] = P2(M0, DROP);
  const land = 66;
  const t = ease(f, 14, land - 14);
  const yy = dy - 560 * (1 - t * t);
  const splash = Math.max(0, Math.min(1, (f - land) / 26));
  const posts = (a: XY, b: XY, n: number) => range(n + 1).map((i) => P2(M0, lerp(a, b, i / n)));
  const fences: [XY, XY, number][] = [[O, A3, 6], [O, B4, 8], [A3, B4, 10]];
  const feet: [XY, string][] = [[[0, DROP[1]], AMBER], [[DROP[0], 0], PURPLE], [footAB(DROP), GREEN]];
  const d1 = L(scene, 1, 0.12);
  const [qx, qy] = P2(M0, footAB(DROP));
  return (
    <>
      <Svg>
        <polygon points={[O, B4, A3].map((p) => P2(M0, p).join(',')).join(' ')} fill="rgba(12,194,129,0.20)" stroke="#a16207" strokeWidth={11} strokeLinejoin="round" />
        {fences.map(([a, b, n], i) => posts(a, b, n).map(([x, y], k) => <circle key={`${i}-${k}`} cx={x} cy={y} r={9} fill="#854d0e" />))}
        {feet.map(([p, col], i) => {
          const [x2, y2] = P2(M0, p);
          const o = ease(f, d1 + i * 8, 14);
          return o > 0 ? <line key={i} x1={dx} y1={dy} x2={dx + (x2 - dx) * o} y2={dy + (y2 - dy) * o} stroke={col} strokeWidth={i === 2 ? 9 : 6} strokeDasharray="4 14" strokeLinecap="round" /> : null;
        })}
        {f >= land && <circle cx={dx} cy={dy} r={14 + splash * 46} fill="none" stroke={BLUE} strokeWidth={6} opacity={1 - splash} />}
        {f >= 14 && <circle cx={dx} cy={f >= land ? dy : yy} r={16} fill={BLUE} stroke="#1e3a8a" strokeWidth={4} />}
        <QBadge x={qx + 60} y={qy - 50} color={GREEN} start={wf(scene, 1, 'longest')} size={38} pulse />
      </Svg>
      {/* card and choices up by frame 240, in the question scene's places */}
      <QuestionCard x={960} y={110} w={920} size={48} start={CARD_IN} />
      <ChoiceRow x={960} y={590} w={920} start={() => CARD_IN} size={52} gap={16} />
    </>
  );
};

// ============================================================ question
export const PQ: XY = [3.0, 1.8]; // the random point P of the question figure
export const Question: SceneComponent = ({ scene }) => {
  const sh = [wf(scene, 3, 'choice a'), wf(scene, 3, 'choice b'), wf(scene, 3, 'choice c'), wf(scene, 4, 'choice d'), wf(scene, 4, 'choice e')];
  return (
    <>
      <Fig m={M0} start={-12} hypAt={NEVER} sides={{ AB: { color: GREEN, start: wf(scene, 2, 'hypotenuse') } }} />
      <Svg>
        <Dt m={M0} p={PQ} color={BLUE} r={14} start={wf(scene, 1, 'point')} />
      </Svg>
      <At m={M0} p={PQ} dx={-30} dy={-34} start={wf(scene, 1, 'point', 0, 8)}>P</At>
      <QuestionCard x={960} y={110} w={920} size={48} hl={[wf(scene, 0, 'legs'), wf(scene, 2, 'closer')]} />
      <ChoiceRow x={960} y={590} w={920} start={(i) => sh[i]} always ring size={52} gap={16} />
    </>
  );
};

// ============================================================ asked
const DOTS: XY[] = (() => {
  const r = mulberry32(11);
  const out: XY[] = [];
  while (out.length < 16) {
    const x = r() * 8, y = r() * 6;
    if (3 * x + 4 * y < 22.8 && x > 0.3 && y > 0.3) out.push([x, y]);
  }
  return out;
})();
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const both = wf(scene, 2, 'both');
  return (
    <>
      <Fig m={M0} hypAt={NEVER} tintStart={wf(scene, 1, 'whole')} fill="rgba(60,131,246,0.14)" sides={{ CA: { color: AMBER, start: both }, CB: { color: PURPLE, start: both } }} />
      <Svg>
        {DOTS.map((p, i) => {
          const [x, y] = P2(M0, p);
          const o = ease(f, L(scene, 0, 0.35) + i * 3, 8) * (1 - ease(f, L(scene, 1, 0.1), 10));
          return o > 0 ? <circle key={i} cx={x} cy={y} r={11} fill={BLUE} opacity={o * 0.8} /> : null;
        })}
      </Svg>
      <Chip x={1000} y={150} start={wf(scene, 0, 'compare')} color={BLUE} solid size={54}>random point = compare areas</Chip>
      <EqSplit x={1000} y={320} size={80} parts={[['\\dfrac{6\\cdot 8}{2}', wf(scene, 1, 'six')], ['=24', wf(scene, 1, 'twenty')]]} />
      <TexRow x={1000} y={550} tex={'\\text{probability}='} size={56} start={wf(scene, 2, 'we')} />
      <TexRow x={1000} y={650} tex={'\\dfrac{\\text{area closer to the hypotenuse}}{24}'} size={56} start={wf(scene, 2, 'twenty')} />
    </>
  );
};

// ============================================================ try1
const MT: Map2 = { ox: 120, oy: 600, s: 55 };
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Fig m={MT} start={-999} hypAt={NEVER} sides={{ AB: { color: GREEN } }} />
    <QuestionCard x={600} y={90} w={800} size={48} hl={[-999, 0]} />
    <ChoiceRow x={600} y={590} w={920} start={() => 0} always size={48} gap={14} />
    <Countdown scene={scene} seconds={5} x={1650} y={600} tick={TICK} />
  </>
);

// ============================================================ sol1-setup (new): name the corners, the hypotenuse is 10
export const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pul = 1 + 0.25 * Math.sin(Math.min(1, Math.max(0, (f - wf(scene, 0, 'right')) / 40)) * Math.PI);
  const [cx, cy] = P2(M0, O);
  const ten = wf(scene, 1, 'ten');
  return (
    <>
      <Fig m={M0} letters lettersAt={wf(scene, 0, 'corners')} hypAt={ten} />
      <Svg>
        <g transform={`translate(${cx} ${cy}) scale(${pul}) translate(${-cx} ${-cy})`}>
          <RightMark m={M0} start={wf(scene, 0, 'right')} size={22} color={C.red} />
        </g>
      </Svg>
      <EqSplit x={960} y={260} size={56} parts={[
        ['6^2+8^2', wf(scene, 1, 'thirty', 0, -12)],
        ['=36+64', wf(scene, 1, 'thirty')],
        ['=100', wf(scene, 1, 'one hundred')],
        ['=10^2', wf(scene, 1, 'hypotenuse')],
      ]} />
    </>
  );
};

// ============================================================ sol1-fold
const P0: XY = [0.9, 4.2];
const P1: XY = [1.5, 4.0];
const Arc: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return <path d="M260 400 A60 60 0 0 0 308 376" fill="none" stroke={BLUE} strokeWidth={7} opacity={ease(f, start, 10)} />;
};
const Slide: React.FC<{ s0: number; s1: number }> = ({ s0, s1 }) => {
  const f = useCurrentFrame();
  const o = win(f, s0);
  if (o <= 0) return null;
  const t = ease(f, s1, 45);
  const p = lerp(P0, P1, t);
  const fa: XY = [0, p[1]];
  const fb = footAB(p);
  return (
    <Svg>
      <Ln m={M0} a={p} b={fa} color={SLATE} w={8} start={s0} />
      <Ln m={M0} a={p} b={fb} color={SLATE} w={8} start={s0} />
      <Ln m={M0} a={p} b={fb} color={GREEN} w={10} start={s1 + 6} draw={1} op={ease(f, s1 + 6, 20)} />
      <Hatch m={M0} a={p} b={fa} n={1} color={C.ink} start={s0 + 10} op={1 - ease(f, s1, 8)} />
      <Hatch m={M0} a={p} b={fb} n={1} color={C.ink} start={s0 + 10} op={1 - ease(f, s1, 8)} />
      <Dt m={M0} p={p} color={C.ink} r={13} start={s0} ring={false} />
    </Svg>
  );
};
export const Fold: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fl = ease(f, L(scene, 1, 0.02), 46);
  const th = ((-90 + 53.13 * fl) * Math.PI) / 180;
  const end: XY = [6 * Math.cos(th), 6 + 6 * Math.sin(th)];
  const flapO = win(f, L(scene, 1, 0.0), L(scene, 2, 0.0));
  return (
    <>
      <Fig m={M0} letters base="#a8b3c4" sides={{ AB: { color: GREEN, start: L(scene, 0, 0.1) }, CA: { color: AMBER, start: L(scene, 0, 0.25) } }} />
      <Svg>
        <Arc start={L(scene, 0, 0.55)} />
        {flapO > 0 && (
          <>
            <line x1={260} y1={340} x2={P2(M0, end)[0]} y2={P2(M0, end)[1]} stroke={AMBER} strokeWidth={11} strokeLinecap="round" strokeDasharray="2 16" opacity={flapO * 0.9} />
            <circle cx={P2(M0, end)[0]} cy={P2(M0, end)[1]} r={12} fill={AMBER} opacity={flapO} />
          </>
        )}
        <Ln m={M0} a={A3} b={I1} color={BLUE} w={10} start={L(scene, 1, 0.55)} />
        <Ln m={M0} a={I1} b={[3, 0]} color={BLUE} w={6} dash="4 14" op={0.5} start={L(scene, 1, 0.7)} />
        {win(f, L(scene, 1, 0.78), L(scene, 3, 0)) > 0 && <line x1={330} y1={480} x2={505} y2={425} stroke={BLUE} strokeWidth={4} opacity={win(f, L(scene, 1, 0.78), L(scene, 3, 0))} />}
        <Slide s0={L(scene, 2, 0.12)} s1={L(scene, 3, 0.3)} />
      </Svg>
      <Chip x={505} y={365} start={L(scene, 1, 0.78)} end={L(scene, 3, 0)} color={BLUE} size={48}>angle bisector</Chip>
      <Chip x={1000} y={330} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)} color={SLATE} size={48}>two sides, one corner</Chip>
      <Chip x={1000} y={330} start={L(scene, 2, 0.5)} end={L(scene, 3, 0.3)} color={BLUE} size={48}>same distance from both</Chip>
      <Chip x={1000} y={330} start={L(scene, 3, 0.6)} color={GREEN} solid size={52}>AB is nearer</Chip>
    </>
  );
};

// ============================================================ sol1-region
const CREASE_B_END: XY = [0, 8 / 3];
export const Region: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fl = ease(f, L(scene, 0, 0.0), 36);
  const th = ((180 - 36.87 * fl) * Math.PI) / 180;
  const end: XY = [8 + 8 * Math.cos(th), 8 * Math.sin(th)];
  const flapO = win(f, L(scene, 0, 0.0), L(scene, 0, 0.62));
  const [ex, ey] = P2(M0, end);
  const [bx, by] = P2(M0, B4);
  return (
    <>
      <Fig m={M0} letters />
      <Svg>
        <Pg m={M0} pts={[A3, [3, 0], B4]} fill="rgba(60,131,246,0.24)" start={L(scene, 1, 0.2)} end={L(scene, 2, 0.1)} />
        <Pg m={M0} pts={[B4, CREASE_B_END, A3]} fill="rgba(123,97,255,0.24)" start={L(scene, 1, 0.55)} end={L(scene, 2, 0.1)} />
        <Pg m={M0} pts={[A3, B4, I1]} fill="rgba(12,194,129,0.42)" start={L(scene, 2, 0.25)} />
        <Ln m={M0} a={A3} b={I1} color={BLUE} w={10} start={-999} />
        <Ln m={M0} a={I1} b={[3, 0]} color={BLUE} w={6} dash="4 14" op={0.5} start={-999} end={L(scene, 2, 0.25)} />
        {flapO > 0 && (
          <>
            <line x1={bx} y1={by} x2={ex} y2={ey} stroke={PURPLE} strokeWidth={11} strokeLinecap="round" strokeDasharray="2 16" opacity={flapO * 0.9} />
            <circle cx={ex} cy={ey} r={12} fill={PURPLE} opacity={flapO} />
          </>
        )}
        <Ln m={M0} a={B4} b={I1} color={PURPLE} w={10} start={L(scene, 0, 0.5)} />
        <Ln m={M0} a={I1} b={CREASE_B_END} color={PURPLE} w={6} dash="4 14" op={0.5} start={L(scene, 0, 0.7)} end={L(scene, 2, 0.25)} />
        <Dt m={M0} p={I1} color={C.ink} start={L(scene, 2, 0.35)} />
        {/* three equal distances, then the circle */}
        <Ln m={M0} a={I1} b={TCA} color={SLATE} w={8} start={L(scene, 3, 0.1)} />
        <Ln m={M0} a={I1} b={TCB} color={SLATE} w={8} start={L(scene, 3, 0.2)} />
        <Ln m={M0} a={I1} b={TAB} color={SLATE} w={8} start={L(scene, 3, 0.3)} />
        <Hatch m={M0} a={I1} b={TCA} color={C.ink} start={L(scene, 3, 0.4)} />
        <Hatch m={M0} a={I1} b={TCB} color={C.ink} start={L(scene, 3, 0.4)} />
        <Hatch m={M0} a={I1} b={TAB} color={C.ink} start={L(scene, 3, 0.4)} />
        <Circ m={M0} c={I1} r={2} color={BLUE} start={wf(scene, 3, 'incenter')} />
      </Svg>
      <At m={M0} p={I1} dx={34} dy={44} start={L(scene, 2, 0.35)}>I</At>
      <At m={M0} p={[1, 2]} dx={0} dy={-46} color={BLUE} start={wf(scene, 3, 'incenter', 0, 20)}>r</At>
      <Chip x={1000} y={330} start={L(scene, 1, 0.2)} end={L(scene, 2, 0.3)} color={BLUE} size={48}>the AB side of both creases</Chip>
      <Chip x={1000} y={330} start={L(scene, 2, 0.4)} end={L(scene, 3, 0.1)} color={GREEN} solid size={52}>triangle ABI</Chip>
      <Chip x={1000} y={330} start={wf(scene, 3, 'incenter')} color={BLUE} solid size={52}>I = incenter</Chip>
      <Card x={1000} y={450} w={760} size={48} start={L(scene, 3, 0.1)}>same distance from all 3 sides</Card>
    </>
  );
};

// ============================================================ sol1-r
const TexSpan: React.FC<{ tex: string }> = ({ tex }) => <Tex tex={tex} size={50} />;
export const SolR: SceneComponent = ({ scene }) => {
  const six = wf(scene, 3, 'six'), eight = wf(scene, 3, 'eight');
  const [t6, t8, t10] = sq(scene, 4, 'six eight ten');
  const [t14, t10b] = sq(scene, 5, 'fourteen ten');
  return (
    <>
      <Fig m={M0} letters fill="rgba(12,194,129,0.06)" sides={{ AB: { color: GREEN, start: L(scene, 0, 0.2), end: L(scene, 4, 0) } }} />
      <Svg>
        <Pg m={M0} pts={[A3, B4, I1]} fill="rgba(12,194,129,0.28)" start={-999} />
        <Circ m={M0} c={I1} r={2} color={BLUE} w={6} start={-999} />
        <Ln m={M0} a={I1} b={TAB} color={GREEN} w={10} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)} />
        <Pg m={M0} pts={[O, TCB, I1, TCA]} fill="rgba(245,165,36,0.18)" stroke={AMBER} start={L(scene, 1, 0.2)} sw={6} />
        <Ln m={M0} a={I1} b={TCA} color={AMBER} w={9} start={L(scene, 1, 0.35)} />
        <Ln m={M0} a={I1} b={TCB} color={AMBER} w={9} start={L(scene, 1, 0.45)} />
        <Ln m={M0} a={A3} b={TCA} color={AMBER} w={11} start={L(scene, 2, 0.1)} />
        <Ln m={M0} a={A3} b={TAB} color={AMBER} w={11} start={L(scene, 2, 0.4)} />
        <Hatch m={M0} a={A3} b={TCA} n={2} color={C.ink} start={L(scene, 2, 0.6)} />
        <Hatch m={M0} a={A3} b={TAB} n={2} color={C.ink} start={L(scene, 2, 0.7)} />
        <Dt m={M0} p={TCA} color={AMBER} r={10} start={L(scene, 2, 0.1)} />
        <Dt m={M0} p={TAB} color={AMBER} r={10} start={L(scene, 2, 0.4)} />
        <Ln m={M0} a={B4} b={TCB} color={PURPLE} w={11} start={eight} />
        <Ln m={M0} a={B4} b={TAB} color={PURPLE} w={11} start={eight + 8} />
        <Hatch m={M0} a={B4} b={TCB} n={1} color={C.ink} start={eight + 18} />
        <Hatch m={M0} a={B4} b={TAB} n={1} color={C.ink} start={eight + 18} />
        <Dt m={M0} p={TCB} color={PURPLE} r={10} start={eight} />
        <Dt m={M0} p={I1} color={C.ink} start={-999} r={11} />
      </Svg>
      <At m={M0} p={I1} dx={34} dy={44}>I</At>
      <At m={M0} p={lerp(I1, TAB, 0.5)} dx={-34} dy={-14} color={GREEN} start={L(scene, 0, 0.35)} end={L(scene, 1, 0)}>r</At>
      <At m={M0} p={[1, 0]} dx={0} dy={56} color={AMBER} start={L(scene, 1, 0.4)}>r</At>
      <At m={M0} p={[0, 1]} dx={-48} dy={0} color={AMBER} start={L(scene, 1, 0.5)}>r</At>
      <At m={M0} p={[0, 4.8]} dx={-100} dy={-6} start={six} size={50}><span style={{ color: '#d98a0b' }}><TexSpan tex="6-r" /></span></At>
      <At m={M0} p={lerp(A3, TAB, 0.5)} dx={26} dy={-70} start={six + 8} size={50}><span style={{ color: '#d98a0b' }}><TexSpan tex="6-r" /></span></At>
      <At m={M0} p={[6.2, 0]} dx={0} dy={56} start={eight + 4} size={50}><span style={{ color: PURPLE }}><TexSpan tex="8-r" /></span></At>
      <At m={M0} p={lerp(B4, TAB, 0.5)} dx={56} dy={-56} start={eight + 12} size={50}><span style={{ color: PURPLE }}><TexSpan tex="8-r" /></span></At>
      {/* right panel */}
      <TexRow x={1000} y={150} tex={'\\text{base}=10'} size={64} start={L(scene, 0, 0.45)} end={L(scene, 1, 0)} color={GREEN} />
      <TexRow x={1000} y={260} tex={'\\text{height}=r'} size={64} start={wf(scene, 0, 'height')} end={L(scene, 1, 0)} color={GREEN} />
      <Chip x={1000} y={150} start={L(scene, 1, 0.5)} end={L(scene, 2, 0)} color={AMBER} size={50}>an r-by-r square</Chip>
      <Chip x={1000} y={150} start={L(scene, 2, 0.35)} end={L(scene, 3, 0)} color={AMBER} size={50}>tangents from A are equal</Chip>
      <EqSplit x={1000} y={150} size={72} parts={[['(6-r)', t6], ['{}+(8-r)', t8], ['=10', t10]]} />
      <EqSplit x={1000} y={290} size={72} parts={[['14-2r', t14], ['=10', t10b]]} />
      <TexRow x={1000} y={430} tex={'r=2'} size={88} start={wf(scene, 5, 'r equals two', 2)} box={GREEN} color={GREEN} />
    </>
  );
};
