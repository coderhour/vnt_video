import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Axes, Card, Chip, Chime, G, GREY, INK, L, Lbl, Ln, OK, PU, Pt, RED, TICK, TexRow, T, Tri, tc } from './parts';
import { IntDots, PDot, Parabola, Shift, type PB } from './scenes3';

const VQ: React.FC<{ start: number; hl?: number; y?: number; size?: number }> = ({ start, hl = 99999, y = 130, size = 52 }) => {
  const f = useCurrentFrame();
  const sweep = ease(f, hl, 22);
  return (
    <Card x={960} y={y} w={920} size={size} start={start} color={PU}>
      <div style={{ lineHeight: 1.4 }}>
        Take every line through {T('(1,\\,3)', size * 1.1)} with a nonzero integer slope. For how many is the triangle with the axes{' '}
        <span style={{ background: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${sweep * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 6px' }}>at most {T('8', size * 1.1)}</span> in area?
      </div>
    </Card>
  );
};

const VPlane: React.FC<{ show?: boolean }> = () => (
  <>
    <Axes />
    <Tri m={-2} px={1} py={3} color={G} start={-999} />
    <Ln m={-2} px={1} py={3} color={PU} start={-999} id="v2" />
    <Pt px={1} py={3} label="(1,\,3)" start={-999} labelStart={-999} />
  </>
);

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <VPlane />
    <VQ start={L(scene, 0, 0.35)} hl={L(scene, 1, 0.45)} />
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VPlane />
    <VQ start={-999} y={100} size={44} />
    <Countdown scene={scene} seconds={5} x={1420} y={640} tick={TICK} />
  </>
);

// ============================================================ var-solve
const PG: PB = { f: (m) => m * m - 22 * m + 9, m0: -1, m1: 23, px: 33, x0: 1000, y0: 293, k: 4.17 };

const Mini: React.FC<{ ox: number; oy: number; s: number; a: number; b: number; start: number; slope: string; lx: React.ReactNode; ly: React.ReactNode }> = ({ ox, oy, s, a, b, start, slope, lx, ly }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
        <path d={`M${ox} ${oy} L${ox + a * s} ${oy} L${ox} ${oy - b * s} Z`} fill={G} fillOpacity={0.25} stroke={G} strokeWidth={4} />
        <path d={`M${ox - 30} ${oy} L${ox + a * s + 50} ${oy} M${ox} ${oy + 20} L${ox} ${oy - b * s - 30}`} stroke={INK} strokeWidth={4} />
        <path d={`M${ox + a * s} ${oy} L${ox} ${oy - b * s}`} stroke={PU} strokeWidth={8} strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: ox + (a * s) / 2 - 70, width: 140, top: oy + 10, textAlign: 'center', opacity: o }}>{lx}</div>
      <div style={{ position: 'absolute', left: ox - 150, width: 110, top: oy - (b * s) / 2 - 30, textAlign: 'right', opacity: o }}>{ly}</div>
      <div style={{ position: 'absolute', left: ox - 40, width: 400, top: oy - b * s - 90, fontSize: 48, fontWeight: 900, color: PU, opacity: o, whiteSpace: 'nowrap' }}>{slope}</div>
      <div style={{ position: 'absolute', left: ox + 10, top: oy + 130, opacity: o, whiteSpace: 'nowrap', background: G, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 46, fontWeight: 900 }}>area 8</div>
    </>
  );
};

export const VarSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e3 = L(scene, 3, 0.15);
  const c = L(scene, 5, 0.85);
  const nl = ease(f, L(scene, 4, 0.1), 12);
  const g9 = ease(f, L(scene, 4, 0.45), 20);
  return (
    <>
      <TexRow x={110} y={150} size={64} start={L(scene, 0, 0.35)} tex={`m^2-22m+9\\le0`} />
      <Shift dx={0} start={L(scene, 1, 0.05)} end={e3}>
        <Parabola p={PG} start={L(scene, 1, 0.05)} axisM={11} axisStart={L(scene, 1, 0.55)} axisLabel="11" />
        <PDot p={PG} m={1} color={PU} start={L(scene, 1, 0.2)} label="-12" side="left" dy={-30} />
        <PDot p={PG} m={21} color={PU} start={L(scene, 1, 0.3)} label="-12" side="right" dy={-30} />
        <PDot p={PG} m={0} color={RED} start={L(scene, 1, 0.65)} label="+9" side="right" dy={-55} />
        <PDot p={PG} m={22} color={RED} start={L(scene, 1, 0.75)} label="+9" side="left" dy={-55} />
        <IntDots p={PG} lo={1} hi={21} start={L(scene, 2, 0.1)} green={L(scene, 2, 0.15)} />
      </Shift>
      <Chip x={110} y={300} start={L(scene, 2, 0.45)} color={G} solid size={64}>21 uphill</Chip>
      <TexRow x={110} y={440} size={64} start={L(scene, 3, 0.4)} tex={`(k-1)(k-9)\\le0`} box={PU} />
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: nl }} width={1920} height={1080}>
        <path d="M100 690 L780 690" stroke={INK} strokeWidth={4} />
        {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={130 + i * 80} cy={690} r={16} fill={OK} />)}
      </svg>
      {Array.from({ length: 9 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: 130 + i * 80 - 30, width: 60, top: 712, textAlign: 'center', fontSize: 48, fontWeight: 900, color: INK, opacity: nl }}>{i + 1}</div>
      ))}
      <Lbl x={110} y={590} start={L(scene, 4, 0.1)} size={52} color={OK}>k = 1 to 9</Lbl>
      <Mini ox={1060} oy={640} s={50} a={4} b={4} start={L(scene, 4, 0.2)} slope="slope −1" lx={T('4', 52)} ly={T('4', 52)} />
      <Mini ox={1560} oy={640} s={26} a={4 / 3} b={12} start={L(scene, 4, 0.5)} slope="slope −9" lx={T('\\dfrac43', 52)} ly={T('12', 52)} />
      <TexRow x={1420} w={900} y={60} size={96} start={L(scene, 5, 0.3)} tex={`${tc(G, '21')}+${tc(PU, '9')}=30`} box={OK} />
      <Chime at={c} />
      <span style={{ display: 'none' }}>{g9}</span>
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <Card x={260} y={140} w={1300} size={58} color={G} start={L(scene, 0, 0.15)}>
      <span style={{ color: G }}>1</span>  area from the slope
    </Card>
    <Card x={260} y={290} w={1300} size={58} color={PU} start={L(scene, 0, 0.45)}>
      <span style={{ color: PU }}>2</span>  limit → quadratic inequality
    </Card>
    <Card x={260} y={440} w={1300} size={58} color={OK} start={L(scene, 0, 0.75)}>
      <span style={{ color: OK }}>3</span>  count the whole-number slopes
    </Card>
    <Card x={260} y={620} w={1300} size={58} color={RED} start={L(scene, 1, 0.3)}>
      check <span style={{ color: G }}>uphill</span> AND <span style={{ color: RED }}>downhill</span>
    </Card>
    <SignOff start={L(scene, 2, 0.1)} text="Happy solving!" />
  </>
);

void [GREY];
