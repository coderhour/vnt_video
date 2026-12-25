import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Card, Chip, figPts, Lbl, MAIN, NEVER, Pulse, QCHOICES, small, Squares, Svg, TexAt, TEST, TICK, win } from './parts';

const L = at;

/** Right triangle, legs along the axes: right angle bottom-left; (x, y) = right-angle corner, w / h legs in px. */
export const Tri: React.FC<{ x: number; y: number; w: number; h: number; pulse?: number; fill?: string; stroke?: string }> = ({ x, y, w, h, pulse = 0, fill = 'rgba(12,194,129,0.15)', stroke = C.primary }) => (
  <g>
    <polygon points={`${x},${y} ${x + w},${y} ${x},${y - h}`} fill={fill} stroke={stroke} strokeWidth={6} strokeLinejoin="round" />
    <path d={`M${x} ${y - 28} h28 v28`} fill="none" stroke={C.ink} strokeWidth={4} transform={`translate(0 0)`} />
    <line x1={x} y1={y} x2={x + w} y2={y} stroke={C.violet} strokeWidth={6 + 8 * pulse} strokeLinecap="round" />
    <line x1={x} y1={y} x2={x} y2={y - h} stroke={C.violet} strokeWidth={6 + 8 * pulse} strokeLinecap="round" />
  </g>
);

const QText: React.FC<{ x: number; y: number; w: number; size: number; marks?: number[] }> = ({ x, y, w, size, marks = [NEVER, NEVER, NEVER] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    The legs of a right triangle are <Mark on={marks[0]}>consecutive positive integers</Mark>, and its hypotenuse is also <Mark on={marks[1]}>an integer less than 1000</Mark>. <Mark on={marks[2]}>How many such triangles are there?</Mark>
  </div>
);
export const QChoices: React.FC<{ x: number; y: number; size?: number; ok?: number; dim?: boolean }> = ({ x, y, size = 52, ok = NEVER, dim }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {QCHOICES.map((c, i) => {
        const m = i === 2 ? ease(f, ok, 10) : 0;
        return (
          <div key={i} style={{ opacity: dim && !m ? 0.5 : 1, background: m ? 'rgba(33,196,93,0.14)' : '#fff', border: `5px solid ${m ? C.green : C.line}`, borderRadius: 20, padding: '6px 24px', display: 'flex', gap: 12, alignItems: 'center', fontWeight: 900, fontSize: size }}>
            <span style={{ color: m ? C.green : C.muted, fontSize: 40 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 0, 0.1), l2 = L(scene, 1, 0);
  const pu = Pulse(f, l1, 40);
  return (
    <>
      <Svg><Tri x={200} y={760} w={420} h={560} pulse={pu} /></Svg>
      <Lbl x={330} y={780} w={160} align="center" size={64} color={C.violet} start={0}>3</Lbl>
      <Lbl x={110} y={450} w={80} align="center" size={64} color={C.violet} start={0}>4</Lbl>
      <Lbl x={460} y={390} w={120} align="center" size={64} color={C.primary} start={0}>5</Lbl>
      <Chip x={720} y={150} color={C.violet} size={56} start={l1 + 8}>neighbors</Chip>
      <Card x={900} y={330} w={760} border={C.green} start={l2 + 4} size={80}>Dozens?</Card>
      <Card x={900} y={520} w={760} border={C.violet} start={l2 + 40} size={80}>Just a few?</Card>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const m = [L(scene, 0, 0.55), L(scene, 1, 0.3), L(scene, 2, 0.1)];
  return (
    <>
      <Svg><Tri x={260} y={700} w={420} h={420} fill="rgba(123,97,255,0.10)" stroke={C.violet} /></Svg>
      <Lbl x={400} y={720} w={140} align="center" size={56} color={C.violet} start={L(scene, 0, 0.5)}>n</Lbl>
      <Lbl x={245} y={440} w={200} align="right" size={52} color={C.violet} start={L(scene, 0, 0.5)}>n + 1</Lbl>
      <Lbl x={500} y={400} w={380} size={44} color={C.primary} start={L(scene, 1, 0.3)}>integer &lt; 1000</Lbl>
      <QText x={900} y={90} w={980} size={46} marks={m} />
      <QChoices x={920} y={560} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 1, 0.1);
  const nx = (n: number) => 1000 + 150 * (n - 2);
  return (
    <>
      <Svg>
        <line x1={nx(1.4)} y1={420} x2={nx(6)} y2={420} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
        {[2, 3, 4, 5, 6].map((n) => <g key={n}><line x1={nx(n)} y1={405} x2={nx(n)} y2={435} stroke={C.muted} strokeWidth={4} /><text x={nx(n)} y={480} textAnchor="middle" fontSize={44} fontWeight={800} fill={n === 3 || n === 4 ? C.violet : C.muted}>{n}</text></g>)}
        {[3, 4].map((n) => <circle key={n} cx={nx(n)} cy={420} r={18} fill={C.violet} opacity={ease(f, a, 10)} />)}
        <path d={`M${nx(3)} 370 q75 -60 150 0`} fill="none" stroke={C.violet} strokeWidth={6} strokeLinecap="round" opacity={ease(f, a + 14, 12)} />
      </Svg>
      <Lbl x={nx(3) + 75} y={280} w={300} align="center" size={50} color={C.violet} start={a + 14}>1 apart</Lbl>
      <Chip x={900} y={600} color={C.primary} solid size={52} start={L(scene, 1, 0.5)}>all of them, hypotenuse &lt; 1000</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QText x={620} y={110} w={1240} size={42} />
    <QChoices x={620} y={420} size={48} />
    <Countdown scene={scene} seconds={5} x={320} y={560} tick={TICK} label={<>Pause &amp; try it!</>} />
  </>
);

// ============================================================ sol1-squares
export const SolSquares: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const big = ease(f, l(0, 0.45), 45);
  const g = ease(f, l(1, 0.1), 28), v = ease(f, l(1, 0.5), 28);
  const ov = ease(f, l(3, 0.05), 14), corn = ease(f, l(3, 0.5), 14);
  const tri = win(f, 0, l(1, 0));
  return (
    <>
      <Svg>
        <Squares big={big} g={g} v={v} ov={ov} corn={corn} pulseOv={Pulse(f, l(3, 0.05), 30)} pulseCorn={Pulse(f, l(3, 0.5), 30)} />
        <g opacity={tri}><Tri x={1100} y={560} w={300} h={315} /></g>
      </Svg>
      <Lbl x={1100} y={575} w={300} align="center" size={44} color={C.violet} start={l(0, 0.1)} end={l(1, 0)}>short leg</Lbl>
      <Lbl x={1080} y={400} w={230} align="right" size={44} color={C.violet} start={l(0, 0.2)} end={l(1, 0)}>long leg</Lbl>
      <Lbl x={1290} y={360} w={300} size={44} color={C.primary} start={l(0, 0.3)} end={l(1, 0)}>hypotenuse</Lbl>
      <Lbl x={MAIN.ox + 290} y={MAIN.oy - 640} w={300} align="center" size={44} color={C.muted} start={l(0, 0.6)}>big square</Lbl>
      <Chip x={1000} y={170} color={C.green} size={44} start={l(1, 0.15)}>short leg's square</Chip>
      <Chip x={1000} y={260} color={C.violet} size={44} start={l(1, 0.55)}>long leg's square</Chip>
      <TexAt x={1440} y={400} w={900} size={56} start={l(2, 0.5)} tex={'\\color{#21c45d}\\text{short}^2+\\color{#7b61ff}\\text{long}^2=\\text{big}^2'} />
      <Lbl x={1050} y={520} w={800} size={44} color={C.violet} start={l(3, 0.1)}>overlap: counted twice</Lbl>
      <Lbl x={1050} y={590} w={800} size={44} color={C.amber} start={l(3, 0.55)}>two corners: missed</Lbl>
      <TexAt x={1440} y={690} w={900} size={56} start={l(4, 0.3)} tex={'\\text{overlap}=\\text{corner}+\\text{corner}'} />
    </>
  );
};

// ============================================================ sol1-gaps
export const SolGaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const swap = ease(f, l(3, 0), 14);
  const m = figPts(MAIN), t = figPts(TEST);
  return (
    <>
      <Svg>
        <g opacity={1 - swap}><Squares pulseCorn={Pulse(f, l(0, 0.2), 30)} pulseOv={Pulse(f, l(2, 0.1), 30)} /></g>
        <g opacity={swap}><Squares fig={TEST} grid={1} /></g>
      </Svg>
      <Lbl x={m.cornTL[0]} y={m.Y(29) - 66} w={120} align="center" size={52} color={C.amber} start={l(0, 0.3)} end={l(3, 0)}>p</Lbl>
      <Lbl x={m.cornLeft - 12} y={m.cornMidY - 30} w={180} align="right" size={52} color={C.amber} start={l(1, 0.4)} end={l(3, 0)}>p + 1</Lbl>
      <Lbl x={m.ovC[0]} y={m.ovC[1] - 30} w={120} align="center" size={60} color="#fff" start={l(2, 0.15)} end={l(3, 0)}>k</Lbl>
      <Lbl x={1000} y={520} w={880} size={40} color={C.muted} start={l(1, 0.5)} end={l(3, 0)}>gap to long leg = p, gap to short leg = p + 1</Lbl>
      <TexAt x={1440} y={220} w={900} size={72} start={l(2, 0.45)} end={l(3, 0)} tex={'k^2=2\\cdot p(p+1)'} />
      <Chip x={1000} y={230} color={C.muted} size={46} start={l(3, 0.3)}>3, 4, 5 test</Chip>
      <Lbl x={t.X(0)} y={t.Y(5) - 70} w={460} align="left" size={44} color={C.amber} start={l(3, 0.5)}>corners: 1 by 2</Lbl>
      <Lbl x={t.X(5) + 20} y={t.ovC[1] - 30} w={420} size={44} color={C.violet} start={l(3, 0.7)}>overlap: 2 by 2</Lbl>
      <TexAt x={1440} y={640} w={900} size={72} start={l(4, 0.1)} tex={'4=2+2'} />
      <Lbl x={1700} y={650} w={100} size={64} color={C.green} start={l(4, 0.5)}>✓</Lbl>
    </>
  );
};

// ============================================================ sol1-neighbors
export const SolNeighbors: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const X = 600;
  return (
    <>
      <Svg><Squares fig={small(9, 100, 420)} /></Svg>
      <TexAt x={X} y={120} w={1200} size={56} align="left" start={l(0, 0.05)} tex={'k^2=2\\cdot p(p+1)'} />
      <Chip x={1180} y={118} color={C.violet} size={42} start={l(0, 0.3)}>k is even</Chip>
      <TexAt x={X} y={190} w={800} size={56} align="left" start={l(0, 0.6)} tex={'k=2m'} />
      <TexAt x={X} y={265} w={1000} size={56} align="left" start={l(1, 0.05)} tex={'4m^2=2p(p+1)'} />
      <TexAt x={X} y={340} w={1000} size={56} align="left" start={l(1, 0.45)} tex={'2m^2=p(p+1)'} />
      {/* two tiles */}
      <Card x={X} y={450} w={330} border={C.amber} start={l(2, 0.05)} size={52}><div style={{ textAlign: 'center' }}>p</div></Card>
      <Card x={X + 620} y={450} w={330} border={C.violet} start={l(2, 0.05)} size={52}><div style={{ textAlign: 'center' }}>p + 1</div></Card>
      <Lbl x={X + 475} y={470} w={290} align="center" size={34} color={C.red} start={l(2, 0.3)}>no shared prime</Lbl>
      <Lbl x={X} y={575} w={1000} size={38} color={C.muted} start={l(2, 0.5)}>a shared factor would also divide their difference, 1</Lbl>
      <TexAt x={X} y={630} w={900} size={52} align="left" start={l(3, 0.05)} end={l(5, 0)} tex={'m^2=6^2=2\\cdot2\\cdot3\\cdot3'} />
      <Lbl x={X + 20} y={705} w={300} size={64} color={C.amber} start={l(3, 0.4)} end={l(4, 0.15)}>2 · 2</Lbl>
      <Lbl x={X + 640} y={705} w={300} size={64} color={C.violet} start={l(3, 0.5)} end={l(5, 0)}>3 · 3</Lbl>
      <Lbl x={X + 20} y={705} w={330} size={64} color={C.amber} start={l(4, 0.15)} end={l(5, 0)}>2 · 2 · 2</Lbl>
      <Lbl x={X + 20} y={775} w={420} size={44} color={C.amber} start={l(4, 0.3)} end={l(5, 0)}>2y² (double a square)</Lbl>
      <Lbl x={X + 640} y={775} w={420} size={44} color={C.violet} start={l(4, 0.3)} end={l(5, 0)}>x² (a square)</Lbl>
      <Chip x={X + 900} y={705} color={C.green} size={40} start={l(4, 0.6)} end={l(5, 0)}>in either order</Chip>
      <TexAt x={X} y={630} w={1000} size={56} align="left" start={l(5, 0.3)} tex={'8=2\\cdot2^2\\qquad 9=3^2'} />
      <TexAt x={X} y={715} w={1000} size={56} align="left" start={l(5, 0.65)} tex={'8\\cdot9=72=2\\cdot6^2'} />
    </>
  );
};
