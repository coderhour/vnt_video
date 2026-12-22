import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AxisSeg, Frame, FM, H, Little, MF, MM, MV, PM, PV, touches, Touch } from './fig';
import { Choices, QCard } from './scenes1';
import { AMBER, At, Badge, Card, Chip, Dt, GREEN, L, Ln, Mk, O, P2, PURPLE, RED, Svg, TICK, TexRow, type XY, win, tG, tP, tR } from './parts';
import { SignOff } from '../../lib/Brand';

// ============================================================ sol2: tug of war
export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [x5, y5] = P2(MF, [5, 0]);
  const [, ytop] = P2(MF, [5, Math.sqrt(375)]);
  const [ox, oy] = P2(MF, O);
  const [ax, ay] = P2(MF, [20, 0]);
  const [bx, by] = P2(MF, [0, 20]);
  const t = ease(f, L(scene, 2, 0.3), 14);
  const t15 = ease(f, L(scene, 6, 0.4), 12);
  const pul = win(f, L(scene, 6, 0.1), L(scene, 6, 0.9)) * (1 + 0.25 * Math.sin(f / 4));
  return (
    <>
      <Frame m={MF} start={-999} />
      <Little m={MF} p={PM} r={5} start={-999} />
      {t > 0 && (
        <Svg o={t}>
          <defs>
            <clipPath id="qc"><path d={`M${ox} ${oy} L${ax} ${ay} A640 640 0 0 0 ${bx} ${by} Z`} /></clipPath>
          </defs>
          <g clipPath="url(#qc)">
            <rect x={ox} y={by - 10} width={x5 - ox} height={oy - by + 20} fill="rgba(12,194,129,0.17)" />
            <rect x={x5} y={by - 10} width={ax - x5} height={oy - by + 20} fill="rgba(123,97,255,0.15)" />
          </g>
        </Svg>
      )}
      <Svg>
        <Ln m={MF} a={PM} b={O} color={GREEN} w={9} start={L(scene, 0, 0.4)} />
        <Ln m={MF} a={PM} b={MM} color={PURPLE} w={9} start={L(scene, 0, 0.5)} />
        <line x1={x5} y1={oy} x2={x5} y2={oy + (ytop - oy) * ease(f, L(scene, 1, 0.3), 16)} stroke={C.ink} strokeWidth={7} strokeDasharray="16 12" opacity={win(f, L(scene, 1, 0.3))} />
      </Svg>
      <Dt m={MF} p={PM} color={AMBER} r={13 * (1 + pul)} start={-999} />
      <At m={MF} p={PM} dx={34} dy={-34} start={-999} size={52}>P</At>
      <Dt m={MF} p={MM} color={PURPLE} r={12} start={-999} />
      <At m={MF} p={MM} dx={32} dy={-30} start={-999} size={52}>M</At>
      <At m={MF} p={[1.5, 8.3]} start={L(scene, 0, 0.5)} end={L(scene, 6, 0.4)} color={GREEN} size={44}>20 − r</At>
      <At m={MF} p={[8.6, 6.5]} start={L(scene, 0, 0.6)} end={L(scene, 6, 0.4)} color={PURPLE} size={44}>10 + r</At>
      <At m={MF} p={[1.5, 8.3]} o={t15} color={GREEN} size={54}>15</At>
      <At m={MF} p={[8.6, 6.5]} o={t15} color={PURPLE} size={54}>15</At>
      <Chip x={930} y={80} start={L(scene, 1, 0.5)} color={C.ink} size={40}>halfway line: 5 from O</Chip>
      <Chip x={930} y={150} start={L(scene, 2, 0.35)} color={GREEN} solid size={40}>left of the line: closer to O</Chip>
      <Chip x={930} y={220} start={L(scene, 2, 0.55)} color={PURPLE} solid size={40}>right of the line: closer to M</Chip>
      <Card x={930} y={310} w={950} size={44} start={L(scene, 3, 0.4)} color={GREEN}>r &lt; 5 → P left of the line → closer to O</Card>
      <Card x={930} y={405} w={950} size={42} start={L(scene, 4, 0.45)} color={RED}>20 − r &gt; 15 and 10 + r &lt; 15 → closer to M!</Card>
      <Mk x={1810} y={420} ok={false} start={L(scene, 4, 0.8)} size={60} />
      <Card x={930} y={500} w={950} size={44} start={L(scene, 5, 0.4)} color={RED}>r &gt; 5: the same clash, flipped</Card>
      <Mk x={1810} y={515} ok={false} start={L(scene, 5, 0.8)} size={60} />
      <Chip x={930} y={610} start={L(scene, 6, 0.3)} color={C.green} solid size={50}>P is 15 from both centers</Chip>
      <Card x={930} y={700} w={950} size={38} start={L(scene, 7, 0.3)} color={C.violet}>as r grows: 20 − r shrinks, 10 + r grows</Card>
    </>
  );
};

// ============================================================ traps
const TR: { r: number; l: number; rr: number }[] = [
  { r: 4, l: 240, rr: 160 },
  { r: 6, l: 160, rr: 240 },
  { r: 8, l: 80, rr: 320 },
  { r: 10, l: 0, rr: 400 },
];
const Ghost: React.FC<{ r: number; start: number; end?: number }> = ({ r, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const p: XY = [r, Math.sqrt((20 - r) ** 2 - r * r)];
  const [cx, cy] = P2(MF, p);
  const [mx, my] = P2(MF, MM);
  return (
    <Svg o={o}>
      <defs>
        <clipPath id={`semi${r}`}><circle cx={mx} cy={my} r={320} /></clipPath>
      </defs>
      <circle cx={cx} cy={cy} r={r * 32} fill="rgba(239,67,67,0.10)" stroke={RED} strokeWidth={8} strokeDasharray="14 8" />
      {r > 5 && <circle cx={cx} cy={cy} r={r * 32} fill="rgba(239,67,67,0.45)" clipPath={`url(#semi${r})`} />}
      {r === 4 && (() => {
        const d = Math.hypot(p[0] - 10, p[1]);
        const u: XY = [(p[0] - 10) / d, p[1] / d];
        const a = P2(MF, [10 + 10 * u[0], 10 * u[1]]);
        const b = P2(MF, [p[0] - 4 * u[0], p[1] - 4 * u[1]]);
        return (
          <g stroke={RED} strokeWidth={8} strokeLinecap="round">
            <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
            <line x1={a[0] - 14} y1={a[1] - 6} x2={a[0] + 14} y2={a[1] + 6} />
            <line x1={b[0] - 14} y1={b[1] - 6} x2={b[0] + 14} y2={b[1] + 6} />
          </g>
        );
      })()}
      <circle cx={cx} cy={cy} r={9} fill={RED} />
    </Svg>
  );
};
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = [L(scene, 1, 0.5), L(scene, 3, 0.45), L(scene, 4, 0.45), L(scene, 6, 0.3)];
  const X = 940;
  const ry = (i: number) => 190 + i * 100;
  const e = L(scene, 6, 0.0);
  const [mx, my] = P2(MF, MM);
  const [ax, ay] = P2(MF, [20, 0]);
  const hm = win(f, e + 20);
  return (
    <>
      <Frame m={MF} start={-999} />
      <Ghost r={4} start={L(scene, 2, 0.25)} end={L(scene, 3, 0.25)} />
      <Ghost r={6} start={L(scene, 3, 0.4)} end={L(scene, 4, 0.3)} />
      <Ghost r={8} start={L(scene, 4, 0.4)} end={L(scene, 6, 0.1)} />
      <At m={MF} p={[3.5, 10.4]} start={L(scene, 2, 0.5)} end={L(scene, 3, 0.2)} color={RED} size={44}>gap</At>
      {hm > 0 && (
        <Svg o={hm}>
          <line x1={mx} y1={my} x2={ax} y2={ay} stroke={RED} strokeWidth={16} strokeLinecap="round" />
        </Svg>
      )}
      <At m={MF} p={[15, 0]} dy={-36} start={e + 22} color={RED} size={50}>10</At>
      <Card x={1060} y={700} w={820} size={38} start={e + 26} color={RED}>10 is the semicircle's radius MA</Card>
      {/* table */}
      <TexRow x={X} y={80} tex="r\quad|\quad 400-40r\quad|\quad 40r" size={54} start={L(scene, 0, 0.5)} />
      <div style={{ position: 'absolute', left: X, top: 160, width: 860, height: 5, background: C.ink, opacity: ease(f, L(scene, 0, 0.5), 10) }} />
      {TR.map((t, i) => (
        <TexRow key={t.r} x={X} y={ry(i)} start={rows[i]} size={60} tex={`${tR(`${t.r}`)}\\quad|\\quad ${t.l}\\quad|\\quad ${t.rr}\\quad ${tR('\\neq')}`} />
      ))}
      <TexRow x={X} y={ry(4)} start={L(scene, 6, 0.75)} size={60} color="#0a9a66" tex="5\quad|\quad 200\quad|\quad 200\quad =" />
      <Card x={1060} y={640} w={820} size={40} start={L(scene, 5, 0.3)} end={e} color={RED}>Using 20 for OP gives a little over 8</Card>
    </>
  );
};

// ============================================================ variant
const T3V = touches(PV, 24, 6, 6);
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Frame m={MV} R={24} sc={6} sr={6} start={0} />
    <At m={MV} p={[0, 12]} dx={-52} start={L(scene, 0, 0.5)} size={52} color={C.ink}>24</At>
    <Dt m={MV} p={[12, 0]} color={PURPLE} r={12} start={L(scene, 1, 0.3)} />
    <At m={MV} p={[12, 0]} dx={30} dy={-30} start={L(scene, 1, 0.32)} size={52}>C</At>
    <AxisSeg m={MV} x0={0} x1={12} color={PURPLE} start={L(scene, 1, 0.5)} />
    <At m={MV} p={[6, 0]} dy={84} start={L(scene, 1, 0.65)} color={PURPLE} size={50}>12</At>
    <Little m={MV} p={PV} r={8} start={L(scene, 2, 0.25)} />
    {T3V.map((t, i) => <Touch key={i} m={MV} p={t} start={L(scene, 2, 0.5 + i * 0.12)} />)}
    <At m={MV} p={PV} dy={4} start={L(scene, 2, 0.45)} color={GREEN} size={64}>r = ?</At>
    <QCard x={940} y={150} w={940} size={44} start={4} variant hl={[L(scene, 1, 0.1), L(scene, 2, 0.1)]} />
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Frame m={MV} R={24} sc={6} sr={6} start={-999} />
    <Little m={MV} p={PV} r={8} start={-999} />
    {T3V.map((t, i) => <Touch key={i} m={MV} p={t} start={-999} ring={false} />)}
    <At m={MV} p={PV} dy={4} start={-999} color={GREEN} size={64}>r = ?</At>
    <At m={MV} p={[12, 0]} dx={30} dy={-30} start={-999} size={52}>C</At>
    <QCard x={940} y={110} w={940} size={44} start={-999} variant hl={[0, 0]} />
    <Countdown scene={scene} seconds={5} x={1400} y={660} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VarAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const MP: XY = [6, 0];
  const F: XY = [PV[0], 0];
  const X = 930;
  const sz = 56;
  return (
    <>
      <Frame m={MV} R={24} sc={6} sr={6} start={-999} />
      <Little m={MV} p={PV} r={8} start={-999} />
      <Svg>
        <polygon points={[O, F, PV].map((p) => P2(MV, p).join(',')).join(' ')} fill="rgba(12,194,129,0.14)" opacity={win(f, L(scene, 1, 0.1))} />
        <polygon points={[F, MP, PV].map((p) => P2(MV, p).join(',')).join(' ')} fill="rgba(123,97,255,0.16)" opacity={win(f, L(scene, 3, 0.1))} />
        <Ln m={MV} a={PV} b={F} color={C.ink} w={8} dash="14 12" start={L(scene, 1, 0.1)} />
        <Ln m={MV} a={O} b={PV} color={GREEN} w={8} start={L(scene, 1, 0.1)} />
        <Ln m={MV} a={MP} b={PV} color={PURPLE} w={8} start={L(scene, 3, 0.1)} />
      </Svg>
      <Dt m={MV} p={MP} color={PURPLE} r={12} start={L(scene, 0, 0.3)} />
      <At m={MV} p={MP} dx={-26} dy={-62} start={L(scene, 0, 0.32)} size={50}>M</At>
      <At m={MV} p={[3, 0]} dy={-30} start={L(scene, 0, 0.6)} color={PURPLE} size={46}>6</At>
      <Svg>
        <Ln m={MV} a={F} b={MP} color={PURPLE} w={13} start={L(scene, 3, 0.4)} />
      </Svg>
      <At m={MV} p={[7, 0]} dy={34} start={L(scene, 3, 0.45)} color={PURPLE} size={40}>r − 6</At>
      <At m={MV} p={[9.4, 11.5]} start={L(scene, 3, 0.5)} size={50}>h</At>
      <At m={MV} p={[6.2, 7]} dx={-52} start={L(scene, 3, 0.6)} end={L(scene, 6, 0.3)} color={PURPLE} size={40}>6 + r</At>
      <At m={MV} p={PV} dx={-30} dy={-34} start={-999} size={50}>P</At>
      <At m={MV} p={[3.2, 8]} dx={-72} dy={8} start={L(scene, 6, 0.3)} color={GREEN} size={50}>16</At>
      <At m={MV} p={[9.8, 7.9]} start={L(scene, 6, 0.5)} color={PURPLE} size={50}>14</At>
      <TexRow x={X} y={90} tex="h^2=(24-r)^2-r^2" size={sz} start={L(scene, 1, 0.4)} />
      <TexRow x={X} y={170} tex="=576-48r" size={sz} start={L(scene, 2, 0.35)} color="#0a9a66" />
      <TexRow x={X} y={270} tex="h^2=(6+r)^2-(r-6)^2" size={sz} start={L(scene, 4, 0.05)} />
      <TexRow x={X} y={350} tex="=24r" size={sz} start={L(scene, 4, 0.55)} color="#6a4de0" />
      <TexRow x={X} y={430} tex="(r-6)^2=(6-r)^2" size={44} start={L(scene, 4, 0.25)} color={C.muted} />
      <TexRow x={X} y={540} tex="576-48r=24r" size={sz} start={L(scene, 5, 0.1)} />
      <TexRow x={X} y={618} tex="72r=576" size={sz} start={L(scene, 5, 0.4)} />
      <Badge x={X} y={706} w={300} h={100} tex="r=8" start={L(scene, 5, 0.75)} chimeAt={scene.lines[5].from + scene.lines[5].frames - 16} />
      <TexRow x={X + 340} y={716} tex={`${tG('OP=16')},\\ ${tP('MP=14')}`} size={50} start={L(scene, 6, 0.3)} />
      <TexRow x={X + 340} y={790} tex="h^2=16^2-8^2=192" size={44} start={L(scene, 6, 0.55)} color="#0a9a66" />
      <TexRow x={X + 340} y={852} tex="h^2=14^2-2^2=192" size={44} start={L(scene, 6, 0.75)} color="#6a4de0" />
    </>
  );
};

// ============================================================ recap
const Mini: React.FC<{ x: number; y: number; start: number; inside: boolean }> = ({ x, y, start, inside }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: o }} width={340} height={260}>
      {inside ? (
        <>
          <circle cx={170} cy={130} r={110} fill="none" stroke={C.ink} strokeWidth={7} />
          <circle cx={130} cy={130} r={70} fill="rgba(12,194,129,0.15)" stroke={GREEN} strokeWidth={7} />
          <circle cx={130} cy={130} r={8} fill={C.ink} />
          <circle cx={170} cy={130} r={8} fill={C.ink} />
          <circle cx={60} cy={130} r={10} fill={AMBER} stroke={C.ink} strokeWidth={3} />
        </>
      ) : (
        <>
          <circle cx={100} cy={130} r={80} fill="none" stroke={PURPLE} strokeWidth={7} />
          <circle cx={250} cy={130} r={70} fill="rgba(12,194,129,0.15)" stroke={GREEN} strokeWidth={7} />
          <circle cx={180} cy={130} r={10} fill={AMBER} stroke={C.ink} strokeWidth={3} />
        </>
      )}
    </svg>
  );
};
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = ease(f, L(scene, 2, 0.15), 12);
  return (
    <>
      <Card x={200} y={120} w={1520} size={58} start={L(scene, 0, 0.3)} color={C.violet}>A touch → a distance between the centers</Card>
      <Mini x={140} y={290} start={L(scene, 1, 0.1)} inside />
      <TexRow x={230} y={570} tex={`${tG('R-r')}`} size={90} start={L(scene, 1, 0.15)} />
      <Chip x={110} y={710} start={L(scene, 1, 0.2)} color={GREEN} size={40}>inside touch: subtract</Chip>
      <Mini x={640} y={290} start={L(scene, 1, 0.5)} inside={false} />
      <TexRow x={730} y={570} tex={`${tP('R+r')}`} size={90} start={L(scene, 1, 0.55)} />
      <Chip x={640} y={710} start={L(scene, 1, 0.6)} color={PURPLE} size={40}>outside touch: add</Chip>
      <svg style={{ position: 'absolute', left: 1180, top: 280, opacity: q }} width={600} height={300}>
        <polygon points="40,260 300,260 300,30" fill="rgba(12,194,129,0.18)" stroke={GREEN} strokeWidth={7} />
        <polygon points="300,260 560,260 300,30" fill="rgba(123,97,255,0.18)" stroke={PURPLE} strokeWidth={7} />
        <line x1={300} y1={260} x2={300} y2={30} stroke={C.ink} strokeWidth={8} strokeDasharray="14 10" />
        <text x={316} y={160} fontSize={50} fontWeight={900} fill={C.ink}>h</text>
      </svg>
      <div style={{ position: 'absolute', left: 1180, top: 610, width: 600, textAlign: 'center', opacity: q }}>
        <div style={{ fontSize: 46, fontWeight: 800 }}>two triangles, one shared h</div>
      </div>
      <TexRow x={1250} y={710} tex="\cancel{r^2}\ \text{cancels}" size={64} start={L(scene, 2, 0.6)} color="#d9363e" />
      <SignOff start={L(scene, 3, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};
