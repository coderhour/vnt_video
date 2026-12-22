import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AxisSeg, Frame, FM, H, Little, MF, MM, PM, touches, Touch, Under } from './fig';
import { AMBER, At, Badge, Card, Chip, Dt, GREEN, Hl, L, Ln, NEVER, O, P2, PURPLE, RED, Svg, TICK, TexRow, type XY, win, tG, tP } from './parts';

const T3 = touches(PM, 20, 10, 10);
const TOB: XY = T3[0];
const TARC: XY = T3[1];
const TSEM: XY = T3[2];
export const CH = ['4', '5', '6', '8', '10'];

/** Answer choices as pills; `green` highlights one from `greenT`. */
export const Choices: React.FC<{ x: number; y: number; w: number; start: (i: number) => number; size?: number; gap?: number; always?: boolean; green?: number; greenT?: number }> = ({ x, y, w, start, size = 54, gap = 18, always, green, greenT = NEVER }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap }}>
      {CH.map((c, i) => {
        const isG = green === i && g > 0;
        return (
          <div key={i} style={{ ...(always ? {} : fadeUp(f, start(i), 10)), display: 'flex', alignItems: 'center', background: isG ? C.green : C.card, color: isG ? '#fff' : C.ink, borderRadius: 18, padding: '6px 24px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, transform: isG ? `scale(${1 + 0.08 * Math.sin(g * Math.PI)})` : undefined }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: size * 0.8, fontWeight: 800, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

export const QCard: React.FC<{ x: number; y: number; w: number; size: number; hl?: number[]; start?: number; variant?: boolean }> = ({ x, y, w, size, hl = [], start = -999, variant }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      {variant ? (
        <>
          A quarter circle has radius <b>24</b>. <Hl on={hl[0] ?? NEVER}>C is the middle of <b>OA</b>, and a semicircle sits on <b>OC</b></Hl>. <Hl on={hl[1] ?? NEVER}>A small circle touches <b>OB</b>, the big arc, and the semicircle.</Hl> Find its radius.
        </>
      ) : (
        <>
          <b>OA</b> and <b>OB</b> are radii of a quarter circle with radius <b>20</b>. <Hl on={hl[0] ?? NEVER}>A semicircle sits on <b>OA</b> as its diameter.</Hl> <Hl on={hl[1] ?? NEVER}>A small circle touches <b>OB</b>, the big arc, and the semicircle.</Hl> <Hl on={hl[2] ?? NEVER}>What is the radius of the small circle?</Hl>
        </>
      )}
    </div>
  );
};

/** r label on the little circle: green segment from P to the OB touch point. */
const Radius: React.FC<{ start: number; end?: number; label?: string; dy?: number }> = ({ start, end, label = 'r', dy = -34 }) => (
  <>
    <Svg>
      <Ln m={MF} a={PM} b={TOB} color={GREEN} w={11} start={start} end={end} />
    </Svg>
    <At m={MF} p={[2.5, H]} dy={dy} start={start + 8} end={end} color={GREEN}>{label}</At>
  </>
);

// ============================================================ intro: which is longer, r or a quarter of OA?
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = ease(f, 96, 12);
  return (
    <>
      <Frame m={MF} start={0} />
      <Little m={MF} p={PM} r={5} start={4} />
      <Radius start={14} />
      <Under m={MF} x0={0} x1={5} color={PURPLE} start={50} dy={22} />
      <At m={MF} p={[7.4, 0]} dy={52} start={58} color={PURPLE} size={44}>1/4 of OA</At>
      <Chip x={960} y={300} start={16} color={GREEN} solid size={52}>little radius r</Chip>
      <div style={{ position: 'absolute', left: 1330, top: 190, fontSize: 230, fontWeight: 900, color: C.violet, opacity: q, transform: `scale(${0.6 + 0.4 * q})`, lineHeight: 1 }}>?</div>
      <Chip x={1450} y={300} start={54} color={PURPLE} solid size={52}>1/4 of OA</Chip>
      <Chip x={1010} y={560} start={L(scene, 1, 0.05)} color={C.violet} size={60}>Guess now!</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const sh = [L(scene, 5, 0.1), L(scene, 5, 0.42), L(scene, 5, 0.75), L(scene, 6, 0.1), L(scene, 6, 0.5)];
  return (
    <>
      <Frame m={MF} start={0} flash={L(scene, 0, 0.35)} semiFlash={L(scene, 1, 0.35)} />
      <Little m={MF} p={PM} r={5} start={L(scene, 2, 0.15)} />
      {T3.map((t, i) => <Touch key={i} m={MF} p={t} start={L(scene, 2, 0.45 + i * 0.17)} />)}
      <At m={MF} p={PM} dy={4} start={L(scene, 3, 0.2)} color={GREEN} size={64}>r = ?</At>
      <QCard x={940} y={110} w={940} size={42} start={4} hl={[L(scene, 1, 0.1), L(scene, 2, 0.1), L(scene, 3, 0.1)]} />
      <Choices x={940} y={560} w={940} start={(i) => sh[i]} size={58} gap={20} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const glow = win(f, L(scene, 0, 0.1), L(scene, 1, 0.9));
  void glow;
  const labs: [XY, number, number, string][] = [[TOB, -78, 0, 'OB'], [TARC, 58, -34, 'arc'], [[8.1, 6.6], 0, 0, 'semicircle']];
  return (
    <>
      <Frame m={MF} start={-999} />
      <Little m={MF} p={PM} r={5} start={-999} />
      {T3.map((t, i) => <Touch key={i} m={MF} p={t} start={L(scene, 0, 0.1 + i * 0.12)} />)}
      {labs.map(([p, dx, dy, s], i) => <At key={s} m={MF} p={p} dx={dx} dy={dy} start={L(scene, 0, 0.15 + i * 0.12)} size={s === 'semicircle' ? 42 : 46} color={s === 'semicircle' ? PURPLE : C.ink}>{s}</At>)}
      <At m={MF} p={PM} dy={4} start={L(scene, 0, 0.45)} end={L(scene, 1, 0.05)} color={GREEN} size={64}>r = ?</At>
      <Dt m={MF} p={PM} color={AMBER} r={13} start={L(scene, 1, 0.1)} />
      <At m={MF} p={PM} dx={-30} dy={-32} start={L(scene, 1, 0.12)} size={52} color={C.ink}>P</At>
      <Chip x={960} y={170} start={L(scene, 0, 0.4)} color={GREEN} solid size={56}>find the radius r</Chip>
      <Card x={960} y={330} w={880} size={46} start={L(scene, 1, 0.1)} color={GREEN}>touches <b>OB</b>: a fact about P</Card>
      <Card x={960} y={450} w={880} size={46} start={L(scene, 1, 0.4)} color={C.ink}>touches the <b>arc</b>: a fact about P</Card>
      <Card x={960} y={570} w={880} size={46} start={L(scene, 1, 0.65)} color={PURPLE}>touches the <b>semicircle</b>: a fact about P</Card>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Frame m={MF} start={-999} />
    <Little m={MF} p={PM} r={5} start={-999} />
    {T3.map((t, i) => <Touch key={i} m={MF} p={t} start={-999} ring={false} />)}
    <At m={MF} p={PM} dy={4} start={-999} color={GREEN} size={64}>r = ?</At>
    <QCard x={940} y={90} w={940} size={31} start={-999} hl={[0, 0, 0]} />
    <Choices x={940} y={312} w={940} start={() => 0} always size={44} gap={16} />
    <Countdown scene={scene} seconds={5} x={1400} y={640} tick={TICK} />
  </>
);

// ============================================================ sol1-touch
export const Touch1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  return (
    <>
      <Frame m={MF} start={-999} />
      <Little m={MF} p={PM} r={5} start={-999} />
      <Dt m={MF} p={PM} color={AMBER} r={13} start={L(scene, 0, 0.4)} />
      <At m={MF} p={PM} dx={-34} dy={34} start={L(scene, 0, 0.45)} size={52}>P</At>
      {/* L1: P -> OB = r */}
      <Radius start={L(scene, 1, 0.45)} />
      <Touch m={MF} p={TOB} start={L(scene, 1, 0.45)} ring={false} />
      {/* L2: O -> P = 20 - r ; L3: extended to the arc, extra bit r */}
      <Svg>
        <Ln m={MF} a={O} b={PM} color={GREEN} w={9} start={L(scene, 2, 0.3)} />
        <Ln m={MF} a={PM} b={TARC} color={GREEN} w={9} dash="3 14" start={L(scene, 3, 0.2)} />
      </Svg>
      <At m={MF} p={[1.5, 8.3]} dx={0} dy={0} start={L(scene, 2, 0.5)} color={GREEN} size={46}>20 − r</At>
      <Touch m={MF} p={TARC} start={L(scene, 3, 0.2)} />
      <At m={MF} p={[5.9, 16.5]} dx={34} dy={0} start={L(scene, 3, 0.45)} color={GREEN} size={50}>r</At>
      {/* L4: M and the semicircle radius 10 ; L5: M -> P */}
      <Dt m={MF} p={MM} color={PURPLE} r={13} start={L(scene, 4, 0.2)} />
      <At m={MF} p={MM} dx={32} dy={-30} start={L(scene, 4, 0.22)} size={52}>M</At>
      <AxisSeg m={MF} x0={10} x1={20} color={PURPLE} start={L(scene, 4, 0.5)} />
      <At m={MF} p={[15, 0]} dy={-34} start={L(scene, 4, 0.7)} color={PURPLE} size={50}>10</At>
      <Svg>
        <Ln m={MF} a={MM} b={PM} color={PURPLE} w={9} start={L(scene, 5, 0.2)} />
      </Svg>
      <Touch m={MF} p={TSEM} start={L(scene, 5, 0.3)} color={PURPLE} />
      <At m={MF} p={[8.6, 6.5]} start={L(scene, 5, 0.4)} color={PURPLE} size={46}>10 + r</At>
      <TexRow x={960} y={150} tex={`${tG('\\text{distance to }OB=r')}`} size={54} start={L(scene, 1, 0.5)} box={GREEN} />
      <TexRow x={960} y={290} tex={`${tG('OP=20-r')}`} size={60} start={L(scene, 2, 0.5)} box={GREEN} />
      <TexRow x={960} y={430} tex={`${tG('OP+r=20')}`} size={60} start={L(scene, 3, 0.55)} box={GREEN} />
      <TexRow x={960} y={570} tex={`${tP('MA=10')}`} size={60} start={L(scene, 4, 0.7)} box={PURPLE} />
      <TexRow x={960} y={710} tex={`${tP('MP=10+r')}`} size={60} start={L(scene, 5, 0.5)} box={PURPLE} />
    </>
  );
};

// ============================================================ sol1-tri
export const Tri: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.25 * Math.sin(Math.min(1, Math.max(0, (f - L(scene, 4, 0.2)) / 40)) * Math.PI);
  return (
    <>
      <Frame m={MF} start={-999} />
      <Little m={MF} p={PM} r={5} start={-999} />
      <Svg>
        <polygon points={[O, FM, PM].map((p) => P2(MF, p).join(',')).join(' ')} fill="rgba(12,194,129,0.16)" opacity={win(f, L(scene, 2, 0.1))} />
        <polygon points={[FM, MM, PM].map((p) => P2(MF, p).join(',')).join(' ')} fill="rgba(123,97,255,0.16)" opacity={win(f, L(scene, 3, 0.1))} />
        <Ln m={MF} a={O} b={PM} color={GREEN} w={8} start={-999} />
        <Ln m={MF} a={PM} b={MM} color={PURPLE} w={8} start={-999} />
        <Ln m={MF} a={PM} b={FM} color={C.ink} w={9 * pulse} dash="14 12" start={L(scene, 0, 0.35)} />
        <Ln m={MF} a={O} b={FM} color={GREEN} w={13} start={L(scene, 1, 0.35)} />
        <Ln m={MF} a={FM} b={MM} color={PURPLE} w={13} start={L(scene, 3, 0.3)} />
      </Svg>
      <Dt m={MF} p={PM} color={AMBER} r={13} start={-999} />
      <At m={MF} p={PM} dx={34} dy={-34} start={-999} size={52}>P</At>
      <Dt m={MF} p={MM} color={PURPLE} r={13} start={-999} />
      <At m={MF} p={MM} dx={32} dy={-30} start={-999} size={52}>M</At>
      <At m={MF} p={[5, 10.5]} dx={0} dy={0} start={L(scene, 0, 0.55)} size={54 * pulse} color={C.ink}>h</At>
      <At m={MF} p={[2.5, 0]} dy={-30} start={L(scene, 1, 0.5)} color={GREEN} size={50}>r</At>
      <At m={MF} p={[7.0, 0]} dy={-30} start={L(scene, 3, 0.4)} color={PURPLE} size={42}>10 − r</At>
      <At m={MF} p={[1.5, 8.3]} start={L(scene, 2, 0.4)} color={GREEN} size={44}>20 − r</At>
      <At m={MF} p={[8.6, 6.5]} start={L(scene, 3, 0.55)} color={PURPLE} size={44}>10 + r</At>
      <TexRow x={960} y={170} tex={`${tG('\\text{Left: }r,\\ h,\\ 20-r')}`} size={58} start={L(scene, 2, 0.45)} box={GREEN} />
      <TexRow x={960} y={330} tex={`${tP('\\text{Right: }10-r,\\ h,\\ 10+r')}`} size={58} start={L(scene, 3, 0.55)} box={PURPLE} />
      <Chip x={960} y={500} start={L(scene, 4, 0.15)} color={C.violet} solid size={54}>both share the same h!</Chip>
    </>
  );
};

// ============================================================ sol1-solve
export const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hi = L(scene, 6, 0.0);
  const sz = 56;
  const X = 930;
  return (
    <>
      <Frame m={MF} start={-999} />
      <Little m={MF} p={PM} r={5} start={-999} />
      <Svg>
        <polygon points={[O, FM, PM].map((p) => P2(MF, p).join(',')).join(' ')} fill="rgba(12,194,129,0.14)" />
        <polygon points={[FM, MM, PM].map((p) => P2(MF, p).join(',')).join(' ')} fill="rgba(123,97,255,0.14)" />
        <Ln m={MF} a={O} b={PM} color={GREEN} w={7} start={-999} />
        <Ln m={MF} a={PM} b={MM} color={PURPLE} w={7} start={-999} />
        <Ln m={MF} a={PM} b={FM} color={C.ink} w={8} dash="14 12" start={-999} />
      </Svg>
      <At m={MF} p={[5, 10.5]} start={-999} size={54}>h</At>
      {/* hook payoff: radius = 5, a quarter of OA = 5 */}
      <Radius start={hi} label="r = 5" />
      <Under m={MF} x0={0} x1={5} color={PURPLE} start={hi + 6} dy={22} />
      <Chip x={1500} y={772} start={hi + 14} color={PURPLE} solid size={42}>= 1/4 of OA</Chip>
      <TexRow x={X} y={80} tex="h^2=(20-r)^2-r^2" size={sz} start={L(scene, 0, 0.3)} />
      {/* L1 expand, strike r^2 terms */}
      <TexRow x={X} y={158} tex="=400-40r+r^2-r^2" size={sz} start={L(scene, 1, 0.1)} end={L(scene, 1, 0.5)} />
      <TexRow x={X} y={158} tex="=400-40r+\cancel{r^2}-\cancel{r^2}" size={sz} start={L(scene, 1, 0.5)} />
      <TexRow x={X} y={236} tex="=400-40r" size={sz} start={L(scene, 1, 0.75)} color="#0a9a66" />
      <TexRow x={X} y={332} tex="h^2=(10+r)^2-(10-r)^2" size={sz} start={L(scene, 2, 0.3)} />
      {/* L3 */}
      <TexRow x={X} y={410} tex="=(100+20r+r^2)-(100-20r+r^2)" size={44} start={L(scene, 3, 0.05)} end={L(scene, 3, 0.4)} />
      <TexRow x={X} y={410} tex="=(\cancel{100}+20r+\cancel{r^2})-(\cancel{100}-20r+\cancel{r^2})" size={44} start={L(scene, 3, 0.4)} />
      <TexRow x={X} y={488} tex="=40r" size={sz} start={L(scene, 3, 0.7)} color="#6a4de0" />
      {/* L4 */}
      <TexRow x={X} y={584} tex="400-40r=40r" size={sz} start={L(scene, 4, 0.35)} />
      {/* L5 */}
      <TexRow x={X} y={662} tex="80r=400" size={sz} start={L(scene, 5, 0.3)} />
      <Badge x={X} y={752} w={330} h={104} tex="r=5" start={L(scene, 5, 0.75)} chimeAt={scene.lines[5].from + scene.lines[5].frames - 16} />
      <div style={{ position: 'absolute', left: 1300, top: 752, opacity: ease(f, L(scene, 5, 0.8), 10), background: C.green, color: '#fff', borderRadius: 18, padding: '6px 26px', fontSize: 62, fontWeight: 900 }}>B &nbsp;5</div>
    </>
  );
};
