import { interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Box, Chime, Chip, ChoiceRow, Eq, EqSeq, Fig, GR, Halo, INF, Label, NumLine, OK, OR, PU, QCard, RED, SLUG, SMALL, T, TICK, VAR, lineEnd } from './parts';

export { SLUG };

const R2 = Math.SQRT2;
const PX = 2 * R2, PY = -4 * R2; // the shared point for the a = 0 demo pin
const R0 = Math.sqrt(40);
const PHI = Math.atan2(PY, PX);
const PANEL = 960;

/** Perpendicular tick through (cx, cy) in maths coordinates. */
const tick = (X: (x: number) => number, Y: (y: number) => number, cx: number, cy: number, dx: number, dy: number, col: string) => {
  const n = Math.hypot(dx, dy), ux = -dy / n, uy = dx / n;
  return <line x1={X(cx - 0.45 * ux)} y1={Y(cy - 0.45 * uy)} x2={X(cx + 0.45 * ux)} y2={Y(cy + 0.45 * uy)} stroke={col} strokeWidth={6} strokeLinecap="round" />;
};
const dashedLine = (X: (x: number) => number, Y: (y: number) => number, p: [number, number], q: [number, number], col = '#6b7280', o = 1) => (
  <line x1={X(p[0])} y1={Y(p[1])} x2={X(q[0])} y2={Y(q[1])} stroke={col} strokeWidth={5} strokeDasharray="14 10" opacity={o} />
);
const Dot: React.FC<{ cx: number; cy: number; col?: string; r?: number; o?: number }> = ({ cx, cy, col = OR, r = 16, o = 1 }) => <circle cx={cx} cy={cy} r={r} fill={col} stroke="#fff" strokeWidth={4} opacity={o} />;

/** Arrowhead at (x, y) of a clockwise (on screen) circle at angle e. */
const headPath = (x: number, y: number, e: number) => {
  const bx = Math.sin(e), by = -Math.cos(e); // back along the path
  const rot = (a: number) => [bx * Math.cos(a) - by * Math.sin(a), bx * Math.sin(a) + by * Math.cos(a)];
  const [p, q] = [rot(0.5), rot(-0.5)];
  return `M${x + 34 * p[0]} ${y + 34 * p[1]} L${x} ${y} L${x + 34 * q[0]} ${y + 34 * q[1]}`;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t: number) => at(scene, i, t);
  const r0 = c(0, 0.12), r1 = c(0, 0.7);
  const rot = ease(f, r0, r1 - r0);
  const turning = f >= r0 && f < r1 + 4;
  const hill = f < r1 ? 0.14 : 0.14 + 0.86 * ease(f, r1, 8);
  return (
    <>
      <Fig id="in" a={0} hill={hill} rot={turning ? rot : undefined} wig={c(1, 0.12)}
        kids={(X, Y) => f >= c(1, 0.12) && <Halo x={X(0)} y={Y(0) - 120} size={72} color={RED}>?</Halo>} />
      <Chip x={1000} y={300} start={c(0, 0.15)} color={GR} size={64}>skate bowl</Chip>
      <Chip x={1000} y={430} start={c(0, 0.78)} color={PU} size={64}>hill</Chip>
      <Box x={1000} y={600} w={800} h={120} start={c(1, 0.4)} color={RED} size={56}>touch just once?</Box>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <QCard w={1160} mEq={c(1, 0.5)} mRot={c(2, 0.4)} mOne={c(3, 0.45)} mSum={c(4, 0.1)} />
      <ChoiceRow x={60} y={690} lit={[]} pulse={c(4, 0.55)} />
      <Fig id="qs" cfg={SMALL} a={0} hill={0} pin={false} axisLine />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t: number) => at(scene, i, t);
  const a = interpolate(f, [c(1, 0.05), c(1, 0.22), c(1, 0.55), c(1, 0.85)], [0, -1, 0.5, 0], clamp);
  const r0 = c(0, 0.3), r1 = c(0, 0.8);
  const turning = f >= r0 && f < r1 + 4;
  const hill = f < r1 ? 0.14 : 0.14 + 0.86 * ease(f, r1, 8);
  return (
    <>
      <Fig id="as" a={a} hill={hill} rot={turning ? ease(f, r0, r1 - r0) : undefined}
        kids={(X, Y) => (
          <>
            {f >= c(1, 0.02) && <Halo x={X(-2.2)} y={Y(-7) + 16} color={GR}>bowl</Halo>}
            {f >= c(1, 0.02) && <Halo x={X(2 * a - 1 + 3.3)} y={Y(8) + 16} color={PU}>hill</Halo>}
          </>
        )} />
      <Chip x={PANEL + 40} y={170} start={c(0, 0.3)} color={RED} size={60} soft>the pin is at (a, 0)</Chip>
      <Box x={PANEL + 40} y={400} w={840} h={115} start={c(2, 0.2)} color={RED} size={54}>exactly 1 shared point</Box>
      <Box x={PANEL + 40} y={560} w={840} h={115} start={c(2, 0.6)} color={PU} size={54}>add the values of a</Box>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1160} />
    <ChoiceRow x={60} y={690} />
    <Countdown scene={scene} seconds={5} x={1560} y={380} tick={TICK} />
  </>
);

// ---------- solution 1: pair up the points ----------
const Sol1Pair: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t: number) => at(scene, i, t);
  const s0 = c(2, 0.12), s1 = c(2, 0.62);
  const spinning = f >= s0 && f < c(2, 0.86);
  const e = ease(f, c(3, 0.1), c(3, 0.7) - c(3, 0.1));
  const th = PHI + Math.PI * e;
  const hillOp = f < c(1, 0) ? 0 : ease(f, c(1, 0), 12);
  const gray = f >= c(0, 0.3) && f < c(1, 0.25) ? ease(f, c(0, 0.3), 10) * (1 - ease(f, c(1, 0.1), 12)) : 0;
  const arrived = e > 0.985;
  return (
    <>
      <Fig id="p1" a={0} hill={hillOp} spin={spinning ? ease(f, s0, s1 - s0) : undefined}
        dots={[[PX, PY, c(1, 0.3)], ...(f >= c(3, 0.1) ? ([[-PX, -PY, c(3, 0.7)]] as [number, number, number][]) : [])]}
        kids={(X, Y) => (
          <>
            {gray > 0 && (
              <g opacity={gray}>
                {dashedLine(X, Y, [5, 3], [-5, -3])}
                {tick(X, Y, 2.5, 1.5, 5, 3, '#6b7280')}
                {tick(X, Y, -2.5, -1.5, 5, 3, '#6b7280')}
                <Dot cx={X(5)} cy={Y(3)} col="#9aa1b0" />
                <Dot cx={X(-5)} cy={Y(-3)} col="#9aa1b0" />
              </g>
            )}
            {f >= c(1, 0.35) && f < c(3, 0.1) && <circle cx={X(PX)} cy={Y(PY)} r={30} fill="none" stroke={OR} strokeWidth={6} opacity={ease(f, c(1, 0.35), 8) * (1 - ease(f, c(3, 0.05), 6))} />}
            {f >= c(1, 0.65) && f < c(3, 0.1) && (
              <g opacity={ease(f, c(1, 0.65), 10)} stroke={OR} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d={`M${X(0) + 110 * Math.cos(-2.8)} ${Y(0) + 110 * Math.sin(-2.8)} A 110 110 0 1 1 ${X(0) + 110 * Math.cos(1.9)} ${Y(0) + 110 * Math.sin(1.9)}`} />
                <path d={headPath(X(0) + 110 * Math.cos(1.9), Y(0) + 110 * Math.sin(1.9), 1.9)} />
              </g>
            )}
            {f >= c(3, 0.1) && (
              <>
                <path d={Array.from({ length: 41 }, (_, k) => { const t2 = PHI + (Math.PI * Math.min(e, 1) * k) / 40; return `${k ? 'L' : 'M'}${X(R0 * Math.cos(t2))} ${Y(R0 * Math.sin(t2))}`; }).join('')} fill="none" stroke={OR} strokeWidth={5} strokeDasharray="6 10" opacity={0.7} />
                {!arrived && <Dot cx={X(R0 * Math.cos(th))} cy={Y(R0 * Math.sin(th))} col="#fbbf24" />}
                {arrived && <g>{dashedLine(X, Y, [PX, PY], [-PX, -PY], OR)}{tick(X, Y, PX / 2, PY / 2, PX, PY, OR)}{tick(X, Y, -PX / 2, -PY / 2, PX, PY, OR)}</g>}
              </>
            )}
          </>
        )} />
      <Chip x={PANEL + 40} y={170} start={c(0, 0.5)} end={c(1, 0)} color={C.muted} soft size={52}>partners across the pin</Chip>
      <Chip x={PANEL + 40} y={170} start={c(1, 0.2)} end={c(2, 0)} color={OR} soft size={52}>a point on both curves</Chip>
      <Chip x={PANEL + 40} y={170} start={c(2, 0.3)} end={c(3, 0)} color={PU} soft size={52}>the curves trade places</Chip>
      <Chip x={PANEL + 40} y={170} start={c(3, 0.7)} end={c(4, 0)} color={OR} soft size={52}>its partner is shared too</Chip>
      <Box x={PANEL + 40} y={330} w={840} h={115} start={c(4, 0.15)} color={OR} size={52}>away from the pin: 2 by 2</Box>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, c(4, 0.3), 10) }} width={1920} height={1080}>
        <path d="M1180 640 Q1380 500 1580 640" fill="none" stroke={OR} strokeWidth={7} strokeLinecap="round" />
        <Dot cx={1180} cy={640} r={22} />
        <Dot cx={1580} cy={640} r={22} />
      </svg>
    </>
  );
};

const Sol1Lone: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t: number) => at(scene, i, t);
  const a = 4 * ease(f, c(2, 0.2), c(2, 0.62) - c(2, 0.2));
  const m0 = c(1, 0.35), m1 = c(1, 0.8);
  const s = 1 - ease(f, m0, m1 - m0); // grey pair slides in to the pin
  const pairOn = f >= m0 - 8 && f < m1 + 2;
  return (
    <>
      <Fig id="p2" a={a} pulse={c(1, 0.3)}
        dots={[[4, 0, c(2, 0.66)]]}
        kids={(X, Y) => pairOn && (
          <g opacity={ease(f, m0 - 8, 8)}>
            {dashedLine(X, Y, [5 * s, 3 * s], [-5 * s, -3 * s])}
            <Dot cx={X(5 * s)} cy={Y(3 * s)} col="#9aa1b0" />
            <Dot cx={X(-5 * s)} cy={Y(-3 * s)} col="#9aa1b0" />
          </g>
        )} />
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, c(0, 0.25), 10) * (1 - ease(f, c(2, 0) - 7, 7)) }} width={1920} height={1080}>
        <Dot cx={1250} cy={450} r={26} />
        <circle cx={1620} cy={450} r={34} fill="none" stroke={C.muted} strokeWidth={6} strokeDasharray="10 8" />
        <path d="M1598 428 L1642 472 M1642 428 L1598 472" stroke={RED} strokeWidth={9} strokeLinecap="round" />
      </svg>
      <Label x={1250} y={310} start={c(0, 0.25)} end={c(2, 0)} size={52}>one shared point</Label>
      <Label x={1620} y={510} start={c(0, 0.45)} end={c(2, 0)} size={52} color={RED}>no partner</Label>
      <Chip x={PANEL + 40} y={640} start={c(1, 0.45)} end={c(2, 0)} color={RED} size={56}>its own partner</Chip>
      <Chip x={PANEL + 40} y={170} start={c(2, 0.7)} color={OR} size={64}>pin is on the parabola</Chip>
    </>
  );
};

const Sol1Solve: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <Fig id="p3" a={4} label={f < c(3, 0.1) ? '(a, 0)' : false} dots={[[4, 0, 0], [-2, 0, c(3, 0.45)]]}
        kids={(X, Y) => (
          <>
            {f >= c(3, 0.2) && <Halo x={X(4)} y={Y(0) + 62} color={OK}>4</Halo>}
            {f >= c(3, 0.45) && <Halo x={X(-2)} y={Y(0) + 62} color={OK}>−2</Halo>}
          </>
        )} />
      <Label x={PANEL + 40} y={130} start={c(0, 0.1)} size={54} color={C.muted} center={false}>height of the pin = 0</Label>
      <EqSeq x={PANEL + 40} y={205} size={64} stages={[[T`y=x^2-2x-8`, c(0, 0.3)], [T`0=\textcolor{#f59e0b}{a}^2-2\textcolor{#f59e0b}{a}-8`, c(0, 0.72)]]} />
      <EqSeq x={PANEL + 40} y={330} size={64} stages={[[T`?\times?=-8`, c(1, 0.2)], [T`-4\times2=-8`, c(2, 0.2)]]} />
      <EqSeq x={PANEL + 40} y={420} size={64} stages={[[T`?+?=-2`, c(1, 0.55)], [T`-4+2=-2`, c(2, 0.3)]]} />
      <Eq x={PANEL + 40} y={540} start={c(2, 0.6)} tex={T`(a-4)(a+2)=0`} size={68} color={PU} />
      <Eq x={PANEL + 40} y={670} start={c(3, 0.2)} tex={T`a=4\ \text{ or }\ a=-2`} size={68} color={OK} />
    </>
  );
};

const Sol1Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t: number) => at(scene, i, t);
  const jump = c(4, 0.1);
  const a = f < jump ? 4 : -2;
  const gap = f >= c(3, 0.1) && f < jump;
  return (
    <>
      <Fig id="p4" a={a} dots={[f < jump ? [4, 0, c(3, 0.4)] : [-2, 0, jump + 6]]}
        kids={(X, Y) => gap && (
          <g opacity={ease(f, c(3, 0.1), 10)}>
            <path d={`M${X(5)} ${Y(5)} V${Y(7)}`} stroke={OR} strokeWidth={9} strokeLinecap="round" />
            <path d={`M${X(3)} ${Y(-5)} V${Y(-7)}`} stroke={OR} strokeWidth={9} strokeLinecap="round" />
            <Halo x={X(5) + 20} y={Y(6) + 16} color={OR} anchor="start">gap</Halo>
            <Halo x={X(3) + 20} y={Y(-6) + 16} color={OR} anchor="start">gap</Halo>
          </g>
        )} />
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, c(0, 0.3), 10) * (1 - ease(f, c(1, 0.1), 8)) }} width={1920} height={1080}>
        <circle cx={1140} cy={380} r={34} fill="none" stroke={C.muted} strokeWidth={6} strokeDasharray="10 8" />
        <circle cx={1300} cy={380} r={34} fill="none" stroke={C.muted} strokeWidth={6} strokeDasharray="10 8" />
        <text x={1140} y={398} fontSize={52} fontWeight={900} fill={C.muted} textAnchor="middle">?</text>
        <text x={1300} y={398} fontSize={52} fontWeight={900} fill={C.muted} textAnchor="middle">?</text>
      </svg>
      <Label x={1220} y={250} start={c(0, 0.3)} end={c(1, 0.1)} size={54}>an extra pair?</Label>
      <Eq x={PANEL + 40} y={150} start={c(1, 0.12)} end={c(3, 0)} tex={T`\textcolor{#0cc281}{y=\textcolor{#f59e0b}{x^2}-2x-8}`} size={58} />
      <Eq x={PANEL + 40} y={235} start={c(1, 0.45)} end={c(3, 0)} tex={T`\textcolor{#7b61ff}{y=\textcolor{#f59e0b}{-x^2}+\cdots}`} size={58} />
      <Eq x={PANEL + 40} y={340} start={c(1, 0.8)} end={c(3, 0)} tex={T`x^2-2x-8=-x^2+\cdots`} size={58} />
      <Eq x={PANEL + 40} y={430} start={c(2, 0.15)} end={c(3, 0)} tex={T`2x^2+\cdots=0`} size={58} />
      <Label x={PANEL + 500} y={242} start={c(1, 0.55)} end={c(3, 0)} size={48} center={false} color={C.muted}>⋯ = the rest</Label>
      <Chip x={PANEL + 40} y={525} start={c(2, 0.35)} end={c(3, 0)} color={PU} size={52}>at most 2 solutions</Chip>
      <Eq x={PANEL + 40} y={640} start={c(2, 0.65)} end={c(3, 0)} tex={T`\text{pin}+\text{pair}=3`} size={58} />
      <Chip x={PANEL + 560} y={640} start={c(2, 0.85)} end={c(3, 0)} color={RED} size={56}>✗</Chip>
      <Box x={PANEL + 40} y={330} w={840} h={115} start={c(3, 0.3)} end={jump} color={OK} size={52}>they touch only at the pin</Box>
      <Chip x={PANEL + 40} y={300} start={jump + 8} color={OK} size={60}>✓ pin at the other root</Chip>
      <Eq x={PANEL + 40} y={450} start={c(4, 0.55)} tex={T`4+(-2)=2`} size={88} color={OK} />
      <ChoiceRow x={PANEL + 40} y={680} size={50} start={c(4, 0.4)} green={lineEnd(scene, 4)} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 2: walk from the pin ----------
const Sol2Setup: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const arrow = (x1: number, x2: number, y: number, col: string, X: (x: number) => number, Y: (y: number) => number) => {
    const dir = Math.sign(x2 - x1);
    return <path d={`M${X(x1)} ${Y(y)} H${X(x2)} m ${-dir * 24} -18 l ${dir * 24} 18 l ${-dir * 24} 18`} stroke={col} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
  };
  return (
    <>
      <Fig id="s2" a={3}
        kids={(X, Y) => (
          <>
            {f >= c(2, 0.1) && (
              <g opacity={ease(f, c(2, 0.1), 10)}>
                <line x1={X(1)} x2={X(1)} y1={Y(-9.4)} y2={Y(9.4)} stroke="#6b7280" strokeWidth={5} strokeDasharray="14 10" />
                <Halo x={X(1) + 10} y={Y(7.9)} color="#6b7280" anchor="start">x=1</Halo>
              </g>
            )}
            {f >= c(2, 0.45) && <g opacity={ease(f, c(2, 0.45), 10)}>{arrow(1, 3, 5.6, OR, X, Y)}<Halo x={X(2)} y={Y(5.6) - 26} color={OR}>d</Halo></g>}
            {f >= c(3, 0.2) && (
              <g opacity={ease(f, c(3, 0.2), 10)}>
                <path d={`M${X(3)} ${Y(-2)} V${Y(-4.4)} M${X(4.5)} ${Y(0)} V${Y(-4.4)}`} stroke="#6b7280" strokeWidth={3} />
                {arrow(3, 4.5, -4, OR, X, Y)}
                <Halo x={X(3.85)} y={Y(-5.4)} color={OR}>t</Halo>
                {f < c(4, 0) && <path d={`M${X(4.5)} ${Y(0)} V${Y(3.25)}`} stroke={GR} strokeWidth={8} strokeLinecap="round" />}
                {f < c(4, 0) && <circle cx={X(4.5)} cy={Y(3.25)} r={14} fill={GR} stroke="#fff" strokeWidth={4} />}
              </g>
            )}
            {f >= c(4, 0.1) && (
              <g opacity={ease(f, c(4, 0.1), 10)}>
                {dashedLine(X, Y, [1.5, -8.75], [4.5, 8.75])}
                <path d={`M${X(1.5)} ${Y(0)} V${Y(-8.75)}`} stroke="#6b7280" strokeWidth={3} />
                {arrow(3, 1.5, -4, OR, X, Y)}
                <Halo x={X(2.6)} y={Y(-5.4)} color={OR}>t</Halo>
                <circle cx={X(1.5)} cy={Y(-8.75)} r={15} fill={GR} stroke="#fff" strokeWidth={4} />
                <circle cx={X(4.5)} cy={Y(8.75)} r={15} fill={PU} stroke="#fff" strokeWidth={4} />
              </g>
            )}
          </>
        )} />
      <Label x={PANEL + 40} y={130} start={c(0, 0.2)} end={c(1, 0)} size={60} center={false} color={PU}>How many points for any pin?</Label>
      <Eq x={PANEL + 20} y={150} start={c(1, 0.2)} end={c(3, 0)} tex={T`x^2-2x-8=(x^2-2x+1)-9`} size={50} />
      <Eq x={PANEL + 40} y={240} start={c(1, 0.65)} end={c(3, 0)} tex={T`=(x-1)^2-9`} size={60} color={GR} />
      <Eq x={PANEL + 40} y={380} start={c(2, 0.6)} tex={T`d=a-1`} size={64} color={OR} />
      <Label x={PANEL + 40} y={470} start={c(2, 0.8)} end={c(3, 0)} size={48} center={false} color={C.muted}>pin on the left: d is negative</Label>
      <Eq x={PANEL + 40} y={490} start={c(3, 0.3)} end={c(5, 0)} tex={T`x=a+t`} size={56} />
      <Eq x={PANEL + 40} y={565} start={c(3, 0.55)} end={c(5, 0)} tex={T`x-1=d+t`} size={56} />
      <Eq x={PANEL + 40} y={650} start={c(3, 0.8)} end={c(5, 0)} tex={T`\text{bowl: }(d+t)^2-9`} size={56} color={GR} />
      <Eq x={PANEL + 40} y={490} start={c(5, 0.15)} tex={T`\text{bowl: }(d-t)^2-9`} size={56} color={GR} />
      <Eq x={PANEL + 40} y={590} start={c(5, 0.55)} tex={T`\text{hill: }-\big((d-t)^2-9\big)`} size={56} color={PU} />
      <Eq x={PANEL + 40} y={685} start={c(5, 0.75)} tex={T`=9-(d-t)^2`} size={56} color={PU} />
    </>
  );
};

const Sol2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t: number) => at(scene, i, t);
  const jump = c(7, 0.5);
  const a = f < jump ? 0 : 5;
  const quit = c(7, 0);
  return (
    <>
      <Fig id="s3" a={f < c(7, 0) ? 3 : a}
        dots={f >= c(7, 0.08) && f < c(7, 0.46) ? [[PX, PY, c(7, 0.1)], [-PX, -PY, c(7, 0.1)]] : []}
        kids={(X, Y) => f < c(7, 0) && f >= c(0, 0.5) && dashedLine(X, Y, [1.5, -8.75], [4.5, 8.75], '#6b7280', 0.7)} />
      <Eq x={PANEL + 40} y={130} start={c(0, 0.2)} end={c(2, 0)} tex={T`(d+t)^2-9=9-(d-t)^2`} size={56} />
      <Eq x={PANEL + 40} y={215} start={c(0, 0.7)} end={c(2, 0)} tex={T`(d+t)^2+(d-t)^2=18`} size={56} />
      <EqSeq x={PANEL + 40} y={320} size={48} end={c(2, 0)} stages={[[T`d^2+2dt+t^2+d^2-2dt+t^2=18`, c(1, 0.15)], [T`d^2+\textcolor{#ef4343}{\cancel{2dt}}+t^2+d^2\textcolor{#ef4343}{\cancel{-2dt}}+t^2=18`, c(1, 0.5)]]} />
      <Eq x={PANEL + 40} y={420} start={c(1, 0.75)} end={c(2, 0)} tex={T`2d^2+2t^2=18`} size={60} />
      <Box x={PANEL + 40} y={130} w={520} h={120} start={c(2, 0.3)} color={OK} size={64} end={INF}><Tex tex={T`d^2+t^2=9`} size={68} color={C.ink} /></Box>
      <Chip x={PANEL + 40} y={310} start={c(3, 0.2)} end={c(4, 0)} color={OR} size={52}>t = 0 → one point</Chip>
      <Chip x={PANEL + 40} y={410} start={c(3, 0.6)} end={c(4, 0)} color={PU} size={52}>t and −t → two points</Chip>
      <Eq x={PANEL + 40} y={275} start={c(4, 0.1)} end={quit} tex={T`d^2=9\ \Rightarrow\ d=3\ \text{or}\ d=-3`} size={52} />
      <Eq x={PANEL + 40} y={355} start={c(4, 0.45)} end={quit} tex={T`a=1+3=4\ \text{or}\ 1-3=-2`} size={52} />
      <NumLine x={PANEL + 60} y={470} w={780} min={-3.2} max={5.2} start={c(4, 0.3)} end={quit} ticks={[[-2, '−2', GR], [1, '1', NAVYC], [4, '4', GR]]} hops={[[1, 4, '+3', c(4, 0.55), OR], [1, -2, '−3', c(4, 0.7), OR]]} />
      <Eq x={PANEL + 40} y={640} start={c(5, 0.15)} end={c(6, 0.2)} tex={T`4+(-2)=2`} size={80} color={OK} />
      <Chime start={lineEnd(scene, 5)} />
      <Box x={PANEL + 40} y={720} w={840} h={110} start={c(6, 0.3)} end={quit} color={PU} size={50}>count the points for every pin</Box>
      <Chip x={PANEL + 40} y={290} start={c(7, 0.15)} color={OK} size={52}>closer than 3: two</Chip>
      <Chip x={PANEL + 40} y={390} start={c(7, 0.3)} color={OR} size={52}>3: one</Chip>
      <Chip x={PANEL + 40} y={490} start={c(7, 0.55)} color={RED} size={52}>farther than 3: none</Chip>
    </>
  );
};
const NAVYC = '#2f3a56';

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t: number) => at(scene, i, t);
  const t1 = c(0, 0.4), t2 = c(0, 0.75);
  const a = f < t1 ? 4 : f < c(3, 0.05) ? -2 : 1 - 0 * f;
  const slide = f >= c(3, 0.05) ? 0 : 0;
  void slide;
  const aa = f < c(3, 0.05) ? a : -2 + 3 * ease(f, c(3, 0.05), 20);
  const e4 = f >= t1 ? (f < t2 ? 0 : 0) : 1;
  void e4;
  const card = (L: string, v: string, lit: boolean, x: number) => (
    <Box x={x} y={250} w={400} h={120} start={c(0, 0.15)} end={c(1, 0)} color={lit ? OK : RED} dashed={!lit} fill={lit ? '#e8faf0' : '#fff'} fg={lit ? C.ink : C.muted} size={60}>{L} · {v}</Box>
  );
  return (
    <>
      <Fig id="tr" a={aa}
        dots={f < c(3, 0.05) ? [[f < t1 ? 4 : -2, 0, 0]] : f >= c(3, 0.3) ? [[-2, 0, c(3, 0.3), RED], [4, 0, c(3, 0.45), RED]] : []} />
      <Eq x={PANEL + 40} y={130} start={c(0, 0.1)} end={c(1, 0)} tex={T`(a-4)(a+2)=0`} size={64} color={PU} />
      {card('A', '−2', f >= t1, PANEL + 40)}
      {card('E', '4', f < t1, PANEL + 480)}
      <Label x={PANEL + 40} y={450} start={c(0, 0.78)} end={c(1, 0)} size={54} center={false}>sum of ALL the values</Label>
      <Chip x={PANEL + 40} y={130} start={c(1, 0.05)} end={c(2, 0)} color={GR} size={56}>B · 0</Chip>
      <EqSeq x={PANEL + 40} y={225} size={56} end={c(2, 0)} stages={[[T`x^2-2x-8=0`, c(1, 0.12)], [T`x^2\textcolor{#ef4343}{\cancel{-2x}}-8=0`, c(1, 0.32)]]} />
      <Eq x={PANEL + 40} y={320} start={c(1, 0.5)} end={c(2, 0)} tex={T`x=2\sqrt2\ \text{or}\ x=-2\sqrt2`} size={56} />
      <Eq x={PANEL + 40} y={415} start={c(1, 0.78)} end={c(2, 0)} tex={T`2\sqrt2+(-2\sqrt2)=0`} size={56} />
      <Label x={PANEL + 40} y={530} start={c(1, 0.82)} end={c(2, 0)} size={48} center={false} color={C.muted}>what you'd get if you lost −2x</Label>
      <Chip x={PANEL + 40} y={130} start={c(2, 0.05)} end={c(3, 0)} color={PU} size={56}>C · 1</Chip>
      <NumLine x={PANEL + 60} y={210} w={780} min={-3.2} max={5.2} start={c(2, 0.1)} end={c(3, 0)} ticks={[[-2, '−2', GR], [1, '1', PU], [4, '4', GR]]} />
      <Eq x={PANEL + 40} y={440} start={c(2, 0.5)} end={c(3, 0)} tex={T`\text{average}=\dfrac{-2+4}{2}=1`} size={56} />
      <Eq x={PANEL + 40} y={590} start={c(2, 0.8)} end={c(3, 0)} tex={T`\text{sum}=-2+4=2`} size={60} color={OK} />
      <Eq x={PANEL + 40} y={190} start={c(3, 0.35)} tex={T`x=-2\ \text{and}\ x=4`} size={60} />
      <Chip x={PANEL + 40} y={340} start={c(3, 0.6)} color={RED} size={60}>2 points ✗</Chip>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; size: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x, y, w, size, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const mk = (on: number, ch: React.ReactNode) => (on >= INF ? <span>{ch}</span> : <Mark on={on}>{ch}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px 22px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 700, lineHeight: 1.4, whiteSpace: 'nowrap' }}>
      <div>A parabola has equation</div>
      <div style={{ textAlign: 'center' }}>{mk(m1, <Tex tex={T`y=x^2-4x+7`} size={size + 4} />)}</div>
      <div>Rotate it {mk(m2, '180°')} about {mk(m2, <Tex tex={T`(a,\textcolor{#ef4343}{4})`} size={size + 4} />)}.</div>
      <div>The two parabolas meet at</div>
      <div>{mk(m3, 'exactly one point')}.</div>
      <div>What are {mk(m4, 'all possible values of a')}?</div>
    </div>
  );
};
const VFig: React.FC<{ a: number; dots?: [number, number, number][]; hill?: number }> = ({ a, dots = [], hill = 1 }) => (
  <Fig id="vf" cfg={VAR} a={a} hill={hill} label="(a, 4)" dots={dots}
    kids={(X, Y) => <line x1={X(-2.5)} x2={X(6.5)} y1={Y(4)} y2={Y(4)} stroke="#6b7280" strokeWidth={4} strokeDasharray="12 10" opacity={0.7} />} />
);
const VariantQ: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <VFig a={0} />
      <VCard x={PANEL - 20} y={130} w={920} size={48} m1={c(0, 0.5)} m2={c(1, 0.3)} m3={c(2, 0.15)} m4={c(2, 0.6)} />
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={130} w={1160} size={52} />
    <Countdown scene={scene} seconds={5} x={1560} y={380} tick={TICK} />
  </>
);
const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t: number) => at(scene, i, t);
  const second = f >= c(4, 0.5);
  const a = f < c(4, 0.02) ? 0 : second ? 3 : 1;
  return (
    <>
      <VFig a={a} dots={[[1, 4, c(4, 0.1)], [3, 4, c(4, 0.52)]]} />
      <Box x={PANEL + 40} y={150} w={840} h={115} start={c(0, 0.25)} color={RED} size={50}>lone point = pin</Box>
      <Box x={PANEL + 40} y={300} w={840} h={115} start={c(0, 0.6)} color={OK} size={50}>pin is on the parabola</Box>
      <Eq x={PANEL + 40} y={460} start={c(1, 0.35)} tex={T`a^2-4a+7=4`} size={68} />
      <Label x={PANEL + 700} y={474} start={c(1, 0.6)} size={60} color={RED} strike>= 0</Label>
      <Eq x={PANEL + 40} y={560} start={c(2, 0.35)} tex={T`a^2-4a+3=0`} size={68} />
      <Eq x={PANEL + 40} y={660} start={c(3, 0.3)} tex={T`(a-1)(a-3)=0`} size={68} color={PU} />
      <Eq x={PANEL + 40} y={760} start={c(4, 0.15)} tex={T`a=1\ \text{ or }\ a=3`} size={72} color={OK} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t: number) => at(scene, i, t);
  const lone = f >= c(0, 0.6);
  return (
    <>
      <Fig id="rc" a={lone ? 4 : 0} pulse={c(1, 0.2)}
        dots={lone ? [[4, 0, c(0, 0.65)]] : [[PX, PY, 0], [-PX, -PY, 0]]}
        kids={(X, Y) => !lone && <g>{dashedLine(X, Y, [PX, PY], [-PX, -PY], OR)}{tick(X, Y, PX / 2, PY / 2, PX, PY, OR)}{tick(X, Y, -PX / 2, -PY / 2, PX, PY, OR)}</g>} />
      <Chip x={PANEL + 40} y={200} start={c(0, 0.1)} end={c(0, 0.58)} color={OR} soft size={56}>shared points come in pairs</Chip>
      <Chip x={PANEL + 40} y={200} start={c(0, 0.65)} color={OK} size={56}>a lone one sits on the pin</Chip>
      <Box x={PANEL + 40} y={420} w={840} h={115} start={c(1, 0.3)} color={RED} size={54}>the center stays put</Box>
      <SignOff start={c(2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-pair': Sol1Pair,
  'sol1-lone': Sol1Lone,
  'sol1-solve': Sol1Solve,
  'sol1-check': Sol1Check,
  'sol2-setup': Sol2Setup,
  'sol2-solve': Sol2Solve,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: bowl and hill at a = 0, a big pin at the origin with a half-turn arrow, dots on the two crossings. No numbers. */
export const Thumb: React.FC = () => {
  const S = 28, cx = 320, cy = 280;
  const X = (x: number) => cx + S * x, Y = (y: number) => cy - S * y;
  const path = (fn: (x: number) => number) => Array.from({ length: 460 }, (_, k) => { const x = -11.4 + k * 0.05; return `${k ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(fn(x)).toFixed(1)}`; }).join('');
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Pin It', <span key="h" style={{ color: C.red }}>Here?</span>]}>
      <svg width={640} height={560} viewBox="0 0 640 560" style={{ background: '#fff', borderRadius: 28, border: `4px solid ${C.line}` }}>
        <path d={path((x) => (x - 1) ** 2 - 9)} fill="none" stroke={GR} strokeWidth={10} strokeLinecap="round" />
        <path d={path((x) => 9 - (x + 1) ** 2)} fill="none" stroke={PU} strokeWidth={10} strokeLinecap="round" />
        <circle cx={X(PX)} cy={Y(PY)} r={17} fill={OR} stroke="#fff" strokeWidth={5} />
        <circle cx={X(-PX)} cy={Y(-PY)} r={17} fill={OR} stroke="#fff" strokeWidth={5} />
        <path d={`M${cx - 100} ${cy} A 100 100 0 0 0 ${cx + 100} ${cy} M${cx + 72} ${cy + 36} L${cx + 100} ${cy} L${cx + 128} ${cy + 36}`} fill="none" stroke={C.ink} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
        <g transform={`translate(${cx} ${cy}) scale(1.9)`}>
          <line x1={0} y1={0} x2={0} y2={-30} stroke="#4b5563" strokeWidth={6} strokeLinecap="round" />
          <path d="M-20 -30 H20 L12 -52 H-12 Z" fill="#d93b3b" stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
          <circle cx={0} cy={-68} r={22} fill={RED} stroke="#fff" strokeWidth={4} />
          <circle cx={-7} cy={-75} r={6} fill="#fff" opacity={0.7} />
        </g>
      </svg>
    </ThumbFrame>
  );
};
