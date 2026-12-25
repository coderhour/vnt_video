import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import {
  AMB, angDeg, arcBetween, arcPts, BLU, Badge, Bites, capArc, Chime, COR, Dot, Eq, GOOD, GRN, H, Hex, INK, K, L, Lab, LabAt, endOf,
  lp, mid, Note, O, OK, pulse, pxPt, QPanel, R6, RED, RightMark, Ring, S3, Seg, SMALL, SMID, Sub, Svg, V, VIO, W, Wedge, wedgeMid, win, XN, Z, Poly, T,
  halfDisk, rot, HOFF, type Pt,
} from './parts';

const P1: Pt = [0.25, -1.27];
const P2: Pt = [0.2, 0.15];
const PAL = [VIO, GRN, AMB, BLU, '#e0529c', '#0891b2'];

/** the good region (green) with the six bites (flat red) on the hexagon. */
const Base: React.FC<{ red?: number; green?: number }> = ({ red = 0.22, green = 0.3 }) => (
  <>
    <Poly m={H} p={GOOD} fill={OK} fo={green} />
    <Bites fo={red} />
  </>
);
const PDot: React.FC<{ m: typeof H; p: Pt; dx?: number; dy?: number }> = ({ m, p, dx = -38, dy = -34 }) => (
  <>
    <Dot m={m} p={p} r={13} color={VIO} />
    <Lab m={m} p={p} dx={dx} dy={dy} color={VIO}>P</Lab>
  </>
);
const Rays: React.FC<{ m: typeof H; p: Pt; to: Pt[]; color?: string; w?: number }> = ({ m, p, to, color = INK, w = 5 }) => (
  <>{to.map((q, i) => <Seg key={i} m={m} a={p} b={q} color={color} w={w} />)}</>
);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = ease(f, L(scene, 0, 0.18), 50);
  const P = lp(P2, P1, t);
  const bad = angDeg(P, COR[0], COR[1]) >= 90;
  const [lx, ly] = pxPt(H, P);
  return (
    <>
      <Svg>
        <Hex />
        <Wedge m={H} v={P} p={COR[0]} q={COR[1]} r={80} fill={bad ? RED : OK} fo={0.4} />
        <Rays m={H} p={P} to={[COR[0], COR[1]]} w={7} />
        <PDot m={H} p={P} />
        {bad && <LabAt x={lx} y={ly - 85} color={RED} size={56}>{'> 90°'}</LabAt>}
      </Svg>
      <Note x={1400} y={280} a={L(scene, 1, 0.2)} color={VIO} size={64}>more than half?</Note>
      <Note x={1400} y={430} a={L(scene, 1, 0.5)} color={BLU} size={64}>less than half?</Note>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 2, 0.08), b = L(scene, 2, 0.85);
  const k = f < a ? -1 : Math.min(5, Math.floor(((f - a) / (b - a)) * 6));
  const X = COR[Math.max(k, 0)], Y = COR[(Math.max(k, 0) + 1) % 6];
  const lab = (c: Pt) => { const i = COR.indexOf(c); const [x, y] = pxPt(H, c); return [x + HOFF[i][0], y + HOFF[i][1]] as const; };
  return (
    <>
      <QPanel marks={[L(scene, 1, 0.35), L(scene, 2, 0.3), L(scene, 3, 0.2)]} />
      <Svg>
        <Hex labels={false} />
        <W a={L(scene, 1, 0.35)} b={L(scene, 2, 0)}>
          <Seg m={H} a={COR[0]} b={COR[1]} color={VIO} w={12} />
          <Lab m={H} p={mid(COR[0], COR[1])} dy={-40} color={VIO} size={56}>2</Lab>
        </W>
        <W a={a} b={L(scene, 3, 0)}>
          {k >= 0 && (
            <>
              <Seg m={H} a={X} b={Y} color={VIO} w={12} />
              <Wedge m={H} v={P2} p={X} q={Y} r={70} fill={OK} fo={0.35} />
              <Rays m={H} p={P2} to={[X, Y]} w={6} />
              <LabAt x={lab(X)[0]} y={lab(X)[1]} color={VIO}>X</LabAt>
              <LabAt x={lab(Y)[0]} y={lab(Y)[1]} color={VIO}>Y</LabAt>
            </>
          )}
        </W>
        <PDot m={H} p={P2} />
      </Svg>
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const jump = L(scene, 1, 0.5);
  const P = f >= jump ? P1 : P2;
  const phase0 = f < L(scene, 1, 0);
  return (
    <>
      <Svg>
        <Hex />
        {R6.map((i) => {
          const x = COR[i], y = COR[(i + 1) % 6];
          const wide = angDeg(P, x, y) >= 90;
          return (
            <W key={i} a={phase0 ? L(scene, 0, 0.08 + 0.13 * i) : 0}>
              <Wedge m={H} v={P} p={x} q={y} r={95} fill={phase0 ? PAL[i] : wide ? RED : OK} fo={0.38} />
              {phase0 && <LabAt x={wedgeMid(H, P, x, y, 140)[0]} y={wedgeMid(H, P, x, y, 140)[1]} color={PAL[i]} size={52}>{i + 1}</LabAt>}
            </W>
          );
        })}
        <Rays m={H} p={P} to={COR} w={4} />
        <PDot m={H} p={P} dx={-42} dy={-36} />
      </Svg>
      <Note x={1400} y={290} a={L(scene, 0, 0.1)} color={VIO}>6 sides = 6 angles</Note>
      <Note x={1400} y={430} a={L(scene, 1, 0.05)} b={jump} color={OK}>all six under 90°: good</Note>
      <Note x={1400} y={430} a={jump + 4} color={RED}>one wide angle: bad</Note>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QPanel y={95} size={40} cy={390} />
    <Svg>
      <Hex />
      <PDot m={H} p={P2} />
    </Svg>
    <Ring scene={scene} x={1650} y={765} />
  </>
);

// ============================================================ sol1-circle
const D = Math.PI / 180;
const KM: Pt = [0, -S3];
const KA = COR[0], KB = COR[1];
const Parc: Pt = [Math.cos(115 * D), -S3 + Math.sin(115 * D)];
const Pin: Pt = [-0.25, -S3 + 0.5];
const Pout: Pt = [-0.25, -S3 + 1.5];
const Q: Pt = [5 / 13, -S3 + 12 / 13];
const Q2: Pt = [-0.6, -S3 + 0.8]; // where A-Pout meets the arc
export const Sol1Circle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = lp(lp(Parc, Pin, ease(f, L(scene, 4, 0), 30)), Pout, ease(f, L(scene, 6, 0), 30));
  const circ = arcPts(KM, 1, 0, Math.PI, 60);
  const n = Math.round(circ.length * ease(f, L(scene, 0, 0.02), Math.round(scene.lines[0].frames * 0.45)));
  const out4 = L(scene, 4, 0);
  const mMid = (a: Pt, b: Pt) => mid(a, b);
  return (
    <>
      <Svg>
        <Poly m={K} p={circ.slice(0, Math.max(n, 2))} closed={false} stroke={VIO} sw={9} />
        <Seg m={K} a={KA} b={KB} w={10} />
        <Dot m={K} p={KA} r={13} /><Dot m={K} p={KB} r={13} />
        <Lab m={K} p={KA} dx={-44} dy={30}>A</Lab>
        <Lab m={K} p={KB} dx={44} dy={30}>B</Lab>
        <W a={L(scene, 0, 0.55)}>
          <Seg m={K} a={P} b={KA} w={6} /><Seg m={K} a={P} b={KB} w={6} />
          <PDot m={K} p={P} dx={pxPt(K, P)[1] < 220 ? 46 : -44} dy={pxPt(K, P)[1] < 220 ? 0 : -14} />
        </W>
        {/* [1] radii */}
        <W a={L(scene, 1, 0)}>
          <Dot m={K} p={KM} r={13} color={VIO} />
          <Lab m={K} p={KM} dy={50} color={VIO}>M</Lab>
        </W>
        <W a={L(scene, 1, 0.4)} b={out4}>
          <Seg m={K} a={KM} b={KA} color={VIO} w={9} /><Seg m={K} a={KM} b={KB} color={VIO} w={9} /><Seg m={K} a={KM} b={Parc} color={VIO} w={9} />
        </W>
        <W a={L(scene, 1, 0.55)} b={out4}>
          <Lab m={K} p={mMid(KM, KA)} dy={-38} color={VIO}>1</Lab>
          <Lab m={K} p={mMid(KM, KB)} dy={-38} color={VIO}>1</Lab>
          <Lab m={K} p={mMid(KM, Parc)} dx={-40} color={VIO}>1</Lab>
        </W>
        {/* [2] a and b */}
        <W a={L(scene, 2, 0.1)} b={out4}>
          <Wedge m={K} v={KA} p={KB} q={Parc} r={80} fill={AMB} />
          <Wedge m={K} v={Parc} p={KA} q={KM} r={62} fill={AMB} />
          <Wedge m={K} v={Parc} p={KM} q={KB} r={62} fill={BLU} />
          <Wedge m={K} v={KB} p={KA} q={Parc} r={80} fill={BLU} />
          <LabAt x={wedgeMid(K, KA, KB, Parc, 130)[0]} y={wedgeMid(K, KA, KB, Parc, 130)[1]} color={AMB}>a</LabAt>
          <LabAt x={wedgeMid(K, KB, KA, Parc, 125)[0]} y={wedgeMid(K, KB, KA, Parc, 125)[1]} color={BLU}>b</LabAt>
          <LabAt x={wedgeMid(K, Parc, KA, KM, 105)[0]} y={wedgeMid(K, Parc, KA, KM, 105)[1]} color={AMB}>a</LabAt>
          <LabAt x={wedgeMid(K, Parc, KM, KB, 105)[0]} y={wedgeMid(K, Parc, KM, KB, 105)[1]} color={BLU}>b</LabAt>
        </W>
        {/* [3] right angle */}
        <W a={L(scene, 3, 0.55)} b={out4}>
          <RightMark m={K} v={Parc} p={KA} q={KB} size={44} />
        </W>
        {/* [4]-[5] Q */}
        <W a={L(scene, 4, 0.45)} b={L(scene, 6, 0)}>
          <Seg m={K} a={Pin} b={Q} color={AMB} w={6} dash />
          <Dot m={K} p={Q} r={13} color={AMB} />
          <Lab m={K} p={Q} dx={38} dy={-30} color={AMB}>Q</Lab>
        </W>
        <W a={L(scene, 5, 0.1)} b={L(scene, 6, 0)}>
          <Seg m={K} a={Q} b={KB} w={6} />
          <RightMark m={K} v={Q} p={KA} q={KB} size={40} />
        </W>
        <W a={L(scene, 5, 0.4)} b={L(scene, 6, 0)}>
          <Wedge m={K} v={KB} p={Pin} q={Q} r={95} fill={RED} fo={0.45} />
        </W>
        <W a={L(scene, 5, 0.55)} b={L(scene, 6, 0)}>
          <Wedge m={K} v={Pin} p={KA} q={KB} r={85} fill={VIO} fo={0.2} />
          <LabAt x={wedgeMid(K, Pin, KA, KB, 125)[0]} y={wedgeMid(K, Pin, KA, KB, 125)[1]} color={RED} size={52}>{'> 90°'}</LabAt>
        </W>
        {/* [6] outside */}
        <W a={L(scene, 6, 0.3)}>
          <Wedge m={K} v={Pout} p={KA} q={KB} r={80} fill={OK} fo={0.4} />
          <LabAt x={wedgeMid(K, Pout, KA, KB, 135)[0]} y={wedgeMid(K, Pout, KA, KB, 135)[1]} color={OK} size={52}>{'< 90°'}</LabAt>
        </W>
        <W a={L(scene, 6, 0.5)}>
          <Dot m={K} p={Q2} r={13} color={AMB} />
          <Lab m={K} p={Q2} dx={-42} dy={-6} color={AMB}>Q</Lab>
          <Seg m={K} a={Q2} b={KB} w={6} />
          <RightMark m={K} v={Q2} p={KA} q={KB} size={40} />
        </W>
      </Svg>
      <Eq x={980} y={160} a={L(scene, 1, 0.55)} b={out4} tex={T`MA=MP=MB`} color={VIO} />
      <Eq x={980} y={280} a={L(scene, 2, 0.15)} b={out4} tex={T`\triangle AMP:\ a,\ a`} color={AMB} />
      <Eq x={980} y={390} a={L(scene, 2, 0.5)} b={out4} tex={T`\triangle BMP:\ b,\ b`} color={BLU} />
      <Eq x={980} y={510} a={L(scene, 3, 0.1)} b={out4} tex={T`a+a+b+b=180^\circ`} />
      <Eq x={980} y={620} a={L(scene, 3, 0.4)} b={out4} tex={T`a+b=90^\circ`} color={OK} />
      <Eq x={980} y={730} a={L(scene, 3, 0.65)} b={out4} tex={T`\angle APB=90^\circ`} color={OK} />
      <Note x={1410} y={170} a={L(scene, 4, 0.1)} b={L(scene, 6, 0)} color={VIO}>P inside the half-circle</Note>
      <Eq x={980} y={290} a={L(scene, 5, 0.1)} b={L(scene, 6, 0)} tex={T`\angle AQB=90^\circ`} color={AMB} />
      <Eq x={980} y={410} a={L(scene, 5, 0.6)} b={L(scene, 6, 0)} tex={T`\angle APB=90^\circ+\angle PBQ>90^\circ`} size={52} color={RED} />
      <Note x={1410} y={560} a={L(scene, 5, 0.75)} b={L(scene, 6, 0)} color={C.muted} size={40}>outside angle of triangle PQB</Note>
      <Note x={1410} y={190} a={L(scene, 6, 0.4)} color={RED} size={48}>inside: over 90°</Note>
      <Note x={1410} y={310} a={L(scene, 6, 0.55)} color={VIO} size={48}>on: exactly 90°</Note>
      <Note x={1410} y={430} a={L(scene, 6, 0.7)} color={OK} size={48}>outside: under 90°</Note>
      <Eq x={980} y={540} a={L(scene, 6, 0.8)} tex={T`\angle APB=90^\circ-\angle PBQ<90^\circ`} size={52} color={OK} />
    </>
  );
};

// ============================================================ sol1-bites
export const Sol1Bites: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tb = (i: number) => L(scene, 0, 0.06 + 0.13 * i);
  const shown = R6.filter((i) => f >= tb(i));
  const nOut = L(scene, 1, 0);
  const N = XN(0), Mm = SMID(0), Mp = SMID(5);
  const sq = 1 + 0.25 * pulse(f, L(scene, 1, 0.45), L(scene, 2, 0));
  return (
    <>
      <Svg>
        <Poly m={H} p={COR} fill={OK} fo={0.16} />
        <Bites which={shown} fo={0.32} />
        {R6.map((i) => (
          <W key={i} a={tb(i)} b={tb(i) + 20}>
            <Poly m={H} p={halfDisk(i)} stroke={VIO} sw={9} />
          </W>
        ))}
        <Hex />
        <W a={L(scene, 0, 0.1)} b={L(scene, 1, 0)}>
          <Seg m={H} a={SMID(0)} b={[0, 1 - S3]} color={VIO} w={8} />
          <Lab m={H} p={[0, (1 - S3 - S3) / 2]} dx={30} dy={0} color={VIO}>1</Lab>
        </W>
        {/* [1] arcs glow, ? at N */}
        <W a={L(scene, 1, 0.1)}>
          <Poly m={H} p={GOOD} stroke={OK} sw={9 + 5 * pulse(f, L(scene, 1, 0.1), L(scene, 2, 0))} />
        </W>
        <W a={L(scene, 1, 0.5)} b={L(scene, 2, 0.1)}>
          <Lab m={H} p={N} dx={-48} dy={-8} color={VIO} size={72 * sq}>?</Lab>
        </W>
        {/* [2] OA..OF */}
        <W a={L(scene, 2, 0.12)}>
          {R6.map((i) => <Seg key={i} m={H} a={O} b={COR[i]} color={C.muted} w={5} dash />)}
          <Dot m={H} p={O} r={10} />
          <Lab m={H} p={O} dx={32} dy={-30}>O</Lab>
          <Poly m={H} p={[O, COR[0], COR[1]]} fill={VIO} fo={0.14} />
        </W>
        <W a={L(scene, 2, 0.5)} b={L(scene, 3, 0)}>
          <Lab m={H} p={mid(O, COR[0])} dx={-50} dy={-22} color={VIO} size={52}>2</Lab>
        </W>
        {/* [3] N, AN, AM, 60 */}
        <W a={L(scene, 3, 0.1)}>
          <Dot m={H} p={N} r={12} color={VIO} />
          <Lab m={H} p={N} dx={48} dy={-10} color={VIO}>N</Lab>
          <Dot m={H} p={Mm} r={11} color={VIO} />
        </W>
        <W a={L(scene, 3, 0.65)}>
          <Wedge m={H} v={COR[0]} p={COR[1]} q={O} r={60} fill={AMB} />
          
        </W>
        {/* [4] triangle AMN */}
        <W a={L(scene, 4, 0.1)}>
          <Poly m={H} p={[COR[0], Mm, N]} fill={GRN} fo={0.35} stroke={GRN} sw={6} />
          <Seg m={H} a={Mm} b={N} color={VIO} w={8} />
        </W>
        <W a={L(scene, 4, 0.7)} b={L(scene, 5, 0)}>
          <Poly m={H} p={halfDisk(0)} stroke={VIO} sw={9} />
          <circle cx={H(N[0], N[1])[0]} cy={H(N[0], N[1])[1]} r={26 + 8 * pulse(f, L(scene, 4, 0.7), L(scene, 5, 0))} fill="none" stroke={VIO} strokeWidth={5} />
        </W>
        {/* [5] mirror */}
        <W a={L(scene, 5, 0.1)}>
          <Seg m={H} a={O} b={COR[0]} color={VIO} w={9} />
          <Dot m={H} p={Mp} r={11} color={VIO} />
        </W>
        <W a={L(scene, 5, 0.4)}>
          <Seg m={H} a={Mp} b={N} color={VIO} w={8} />
          <Poly m={H} p={halfDisk(5)} stroke={VIO} sw={9} />
        </W>
        {/* labels last, above fills and arcs */}
        <W a={L(scene, 3, 0.1)}><Lab m={H} p={Mm} dx={40} dy={-28} color={VIO}>M</Lab></W>
        <W a={L(scene, 3, 0.4)}>
          <Lab m={H} p={mid(COR[0], N)} dx={30} dy={-2} color={VIO} size={52}>1</Lab>
          <Lab m={H} p={mid(COR[0], Mm)} dx={0} dy={-32} color={VIO} size={52}>1</Lab>
        </W>
        <W a={L(scene, 4, 0.1)}><Lab m={H} p={mid(Mm, N)} dx={36} dy={-30} color={VIO} size={52}>1</Lab></W>
        <W a={L(scene, 5, 0.1)}><Lab m={H} p={Mp} dx={-52} dy={20} color={VIO}>{"M'"}</Lab></W>
        <W a={L(scene, 5, 0.4)}><Lab m={H} p={mid(Mp, N)} dy={-34} color={VIO} size={52}>1</Lab></W>
      </Svg>
      <Note x={1400} y={150} a={tb(0)} b={nOut} color={RED} size={56}>bites taken: {shown.length}</Note>
      <Note x={1400} y={270} a={L(scene, 0, 0.8)} b={nOut} color={OK} size={52}>what's left is good</Note>
      <Note x={1410} y={330} a={L(scene, 1, 0.3)} b={L(scene, 2, 0)} color={VIO}>where do neighbors cross?</Note>
      <Note x={1410} y={330} a={L(scene, 2, 0.3)} b={L(scene, 3, 0)} color={GRN}>six equilateral triangles</Note>
      <Eq x={980} y={200} a={L(scene, 3, 0.45)} tex={T`AN=1,\ AM=1,\ \angle A=60^\circ`} size={52} />
      <Eq x={980} y={330} a={L(scene, 4, 0.2)} tex={T`\triangle AMN\ \text{equilateral}`} size={52} />
      <Eq x={980} y={440} a={L(scene, 4, 0.45)} tex={T`MN=1`} color={VIO} />
      <Eq x={980} y={570} a={L(scene, 5, 0.5)} tex={T`M'N=1`} color={VIO} />
    </>
  );
};

// ============================================================ sol1-hex
export const Sol1Hex: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tri = [XN(0), XN(1), O];
  return (
    <>
      <Svg>
        <Base red={0.16} green={0.25} />
        <Hex labels={false} />
        <W a={L(scene, 0, 0.1)}>
          <Poly m={H} p={SMALL} stroke={GRN} sw={9} />
          {SMALL.map((p, i) => <Dot key={i} m={H} p={p} r={11} color={GRN} />)}
        </W>
        <W a={L(scene, 0, 0.55)} b={L(scene, 1, 0)}>
          <Seg m={H} a={O} b={XN(0)} color={GRN} w={7} />
          <Dot m={H} p={O} r={10} />
          <Lab m={H} p={mid(O, XN(0))} dx={-36} dy={-14} color={GRN} size={52}>1</Lab>
        </W>
        <W a={L(scene, 1, 0.1)}>
          {SMALL.map((p, i) => <Seg key={i} m={H} a={O} b={p} color={GRN} w={5} />)}
          <Poly m={H} p={tri} fill={GRN} fo={0.4} stroke={GRN} sw={6} />
        </W>
        <W a={L(scene, 2, 0.55)}>
          {R6.map((i) => <Poly key={i} m={H} p={[O, XN(i), XN(i + 1)]} fill={GRN} fo={0.22} stroke={GRN} sw={4} />)}
        </W>
        <W a={L(scene, 3, 0.1)}>
          {R6.map((i) => <Poly key={i} m={H} p={capArc(i)} fill={RED} fo={0.35 + 0.4 * pulse(f, L(scene, 3, 0.1), L(scene, 4, 0))} stroke={RED} sw={4} />)}
        </W>
      </Svg>
      {/* enlarged triangle (pixel coordinates) */}
      <W2 a={L(scene, 1, 0.2)} b={L(scene, 3, 0)}>
        <polygon points="1280,340 1540,340 1410,115" fill={GRN} fillOpacity={0.3} stroke={GRN} strokeWidth={7} strokeLinejoin="round" />
        <line x1={1410} y1={115} x2={1410} y2={340} stroke={C.ink} strokeWidth={5} strokeDasharray="14 10" />
        <polyline points="1410,314 1436,314 1436,340" fill="none" stroke={INK} strokeWidth={4} />
        <LabAt x={1410} y={378} color={VIO} size={52}>1</LabAt>
      </W2>
      <W2 a={L(scene, 1, 0.5)} b={L(scene, 3, 0)}><line x1={1413} y1={245} x2={1518} y2={245} stroke={AMB} strokeWidth={4} /></W2>
      <Eq x={1545} y={190} a={L(scene, 1, 0.5)} b={L(scene, 3, 0)} tex={T`h=\dfrac{\sqrt3}{2}`} size={48} color={AMB} />
      <Eq x={1000} y={440} a={L(scene, 1, 0.75)} b={L(scene, 3, 0)} tex={T`h^2=1^2-\left(\tfrac12\right)^2=\tfrac34`} size={46} />
      <Eq x={980} y={545} a={L(scene, 2, 0.1)} b={L(scene, 3, 0)} tex={T`\dfrac12\cdot1\cdot\dfrac{\sqrt3}{2}=\dfrac{\sqrt3}{4}`} size={46} />
      <Eq x={980} y={695} a={L(scene, 2, 0.5)} b={L(scene, 3, 0)} tex={T`6\cdot\dfrac{\sqrt3}{4}=\dfrac{3\sqrt3}{2}`} size={46} color={OK} />
      <Note x={1410} y={300} a={L(scene, 3, 0.2)} color={RED}>six thin caps</Note>
    </>
  );
};
/** html-free svg layer in pixel space that fades like W. */
const W2: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  return o > 0 ? <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>{children}</svg> : null;
};

// ============================================================ sol1-cap
const ZM = SMID(0);
const ZA = COR[0], ZB = COR[1], ZN = XN(0), ZN2 = XN(1);
const Zbase = (
  <>
    <Poly m={Z} p={[O, ZA, ZB]} stroke={C.muted} sw={6} />
    <Poly m={Z} p={arcPts(ZM, 1, 0, Math.PI, 60)} closed={false} stroke={VIO} sw={5} dash />
    <Seg m={Z} a={ZN} b={ZN2} color={GRN} w={7} />
    <Dot m={Z} p={O} r={10} /><Dot m={Z} p={ZM} r={12} color={VIO} /><Dot m={Z} p={ZN} r={12} color={GRN} /><Dot m={Z} p={ZN2} r={12} color={GRN} />
    <Lab m={Z} p={O} dx={44} dy={-4}>O</Lab>
    <Lab m={Z} p={ZA} dx={-46} dy={18}>A</Lab>
    <Lab m={Z} p={ZB} dx={46} dy={18}>B</Lab>
    <Lab m={Z} p={ZM} dy={48} color={VIO}>M</Lab>
    <Lab m={Z} p={ZN} dx={-44} dy={-8} color={GRN}>N</Lab>
    <Lab m={Z} p={ZN2} dx={52} dy={-8} color={GRN}><Sub s="N" n="2" /></Lab>
  </>
);
export const Sol1Cap: SceneComponent = ({ scene }) => {
  const arcNN = arcBetween(ZM, ZN, ZN2);
  return (
    <>
      <Svg>
        {Zbase}
        <W a={L(scene, 0, 0.35)}>
          <Seg m={Z} a={ZM} b={ZN} color={VIO} w={8} /><Seg m={Z} a={ZM} b={ZN2} color={VIO} w={8} />
        </W>
        <W a={L(scene, 1, 0.05)}>
          <Poly m={Z} p={[ZM, ZN, ZN2]} fill={GRN} fo={0.25} />
          <Lab m={Z} p={mid(ZM, ZN)} dx={-36} color={VIO}>1</Lab>
          <Lab m={Z} p={mid(ZM, ZN2)} dx={36} color={VIO}>1</Lab>
          <Lab m={Z} p={mid(ZN, ZN2)} dy={42} color={GRN}>1</Lab>
        </W>
        <W a={L(scene, 1, 0.55)}>
          <Wedge m={Z} v={ZM} p={ZN} q={ZN2} r={80} fill={AMB} />
          <LabAt x={wedgeMid(Z, ZM, ZN, ZN2, 125)[0]} y={wedgeMid(Z, ZM, ZN, ZN2, 125)[1] - 6} color={AMB} size={50}>60°</LabAt>
        </W>
        <W a={L(scene, 2, 0.2)} b={L(scene, 3, 0.1)}>
          <Poly m={Z} p={[ZM, ...arcNN]} fill={VIO} fo={0.25} stroke={VIO} sw={4} />
        </W>
        <W a={L(scene, 3, 0.2)}>
          <Poly m={Z} p={arcNN} fill={RED} fo={0.55} stroke={RED} sw={5} />
        </W>
      </Svg>
      <Eq x={980} y={120} a={L(scene, 1, 0.1)} tex={T`MN=MN_2=NN_2=1`} size={52} color={VIO} />
      <Eq x={980} y={215} a={L(scene, 2, 0.2)} tex={T`60^\circ=\tfrac16\text{ of }360^\circ`} size={52} />
      <Eq x={980} y={330} a={L(scene, 2, 0.6)} tex={T`\dfrac16\cdot\pi\cdot1^2=\dfrac{\pi}{6}`} size={52} color={VIO} />
      <Eq x={980} y={490} a={L(scene, 3, 0.2)} tex={T`\text{cap}=\dfrac{\pi}{6}-\dfrac{\sqrt3}{4}`} size={52} color={RED} />
      <Eq x={980} y={650} a={L(scene, 4, 0.2)} tex={T`6\cdot\text{cap}=\pi-\dfrac{3\sqrt3}{2}`} size={52} color={OK} />
    </>
  );
};

// ============================================================ sol1-answer
export const Sol1Answer: SceneComponent = ({ scene }) => {
  const end1 = endOf(scene, 1);
  return (
    <>
      <Svg>
        <Base />
        <Hex />
        <W a={L(scene, 1, 0.5)}><Poly m={H} p={GOOD} stroke={OK} sw={9} /></W>
      </Svg>
      <Eq x={980} y={90} a={L(scene, 0, 0.2)} tex={T`\dfrac{3\sqrt3}{2}-\left(\pi-\dfrac{3\sqrt3}{2}\right)`} size={54} />
      <Eq x={980} y={295} a={L(scene, 0, 0.65)} tex={T`=\dfrac{3\sqrt3}{2}-\pi+\dfrac{3\sqrt3}{2}`} size={54} />
      <Eq x={980} y={450} a={L(scene, 1, 0.4)} tex={T`=3\sqrt3-\pi`} size={62} color={OK} />
      <Badge x={1400} y={450} a={end1 - 4} tex={T`B`} size={72} />
      <Eq x={980} y={575} a={L(scene, 2, 0.1)} tex={T`\text{good}\approx2.05`} size={54} color={OK} />
      <Eq x={980} y={665} a={L(scene, 2, 0.4)} tex={T`\text{whole}=6\cdot\sqrt3=6\sqrt3\approx10.39`} size={54} />
      <Note x={1410} y={742} a={L(scene, 2, 0.75)} color={VIO} size={56}>less than half!</Note>
    </>
  );
};

// ============================================================ sol2
const CAPL = arcBetween(SMID(5), ZA, ZN);
const CAPR = arcBetween(SMID(1), ZB, ZN2);
const PIECE: Pt[] = [O, ...capArc(0)];
export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const toZoom = L(scene, 1, 0);
  const toMain = L(scene, 6, 0);
  const arcNN = arcBetween(ZM, ZN, ZN2);
  return (
    <>
      <Svg>
        <W a={0} b={toZoom}>
          <Base />
          <Hex labels={false} />
          {[1, 2, 3, 4, 5].map((i) => (
            <W key={i} a={L(scene, 0, 0.2 + 0.12 * i)}><Poly m={H} p={[O, COR[i], COR[(i + 1) % 6]]} fill={C.bg} fo={0.88} /></W>
          ))}
          <Poly m={H} p={[O, COR[0], COR[1]]} stroke={VIO} sw={9} />
        </W>
        <W a={toZoom} b={toMain}>
          <g opacity={0.3}>
            <W a={L(scene, 2, 0.1)}><polygon points={[ZA, ZM, ZN].map((p) => Z(p[0], p[1]).join(',')).join(' ')} fill={RED} /><polygon points={[ZM, ZB, ZN2].map((p) => Z(p[0], p[1]).join(',')).join(' ')} fill={RED} /></W>
          </g>
          {Zbase}
          <W a={L(scene, 1, 0.1)}>
            <Seg m={Z} a={ZM} b={ZN} color={GRN} w={6} /><Seg m={Z} a={ZM} b={ZN2} color={GRN} w={6} />
            <Lab m={Z} p={mid(ZM, ZN)} dx={-36} color={GRN}>1</Lab>
            <Lab m={Z} p={mid(ZM, ZN2)} dx={36} color={GRN}>1</Lab>
            <Lab m={Z} p={mid(ZN, ZN2)} dy={42} color={GRN}>1</Lab>
          </W>
          <W a={L(scene, 2, 0.3)}>
            <Poly m={Z} p={CAPL} fill={RED} fo={0.5} stroke={RED} sw={4} />
            <Poly m={Z} p={CAPR} fill={RED} fo={0.5} stroke={RED} sw={4} />
          </W>
          <W a={L(scene, 3, 0.1)}>
            <Poly m={Z} p={[O, ZN, ZM, ZN2]} fill={GRN} fo={0.14} stroke={GRN} sw={9} />
          </W>
          <W a={L(scene, 4, 0.1)}>
            <Poly m={Z} p={[ZM, ...arcNN]} fill={RED} fo={0.4} stroke={RED} sw={5} />
          </W>
          <W a={L(scene, 5, 0.1)}>
            <Poly m={Z} p={PIECE} fill={OK} fo={0.55} stroke={OK} sw={6} />
          </W>
        </W>
        <W a={toMain}>
          <Hex labels={false} />
          {R6.map((i) => {
            const e = ease(f, L(scene, 6, 0.06 + 0.1 * i), 18);
            return (
              <W key={i} a={L(scene, 6, 0.06 + 0.1 * i)}>
                <Poly m={H} p={PIECE.map((p) => rot(p, 60 * i * e))} fill={OK} fo={0.45} stroke={OK} sw={5} />
              </W>
            );
          })}
        </W>
      </Svg>
      <Note x={1410} y={200} a={L(scene, 2, 0.2)} b={L(scene, 3, 0)} color={RED} size={44}>half-disk covers both corners</Note>
      <Eq x={980} y={150} a={L(scene, 3, 0.35)} b={toMain} tex={T`2\cdot\dfrac{\sqrt3}{4}=\dfrac{\sqrt3}{2}`} size={54} color={GRN} />
      <Eq x={980} y={310} a={L(scene, 4, 0.25)} b={toMain} tex={T`\text{slice}=\dfrac{\pi}{6}`} size={54} color={RED} />
      <Eq x={980} y={470} a={L(scene, 5, 0.25)} b={toMain} tex={T`\dfrac{\sqrt3}{2}-\dfrac{\pi}{6}`} size={54} color={OK} />
      <Eq x={960} y={130} a={L(scene, 6, 0.45)} tex={T`6\left(\dfrac{\sqrt3}{2}-\dfrac{\pi}{6}\right)=3\sqrt3-\pi`} size={52} color={OK} />
      <Badge x={980} y={340} a={endOf(scene, 6) - 4} tex={T`\checkmark\ B`} size={64} />
      <Note x={1410} y={520} a={L(scene, 7, 0.1)} color={VIO} size={44}>whole shape: caps</Note>
      <Note x={1410} y={640} a={L(scene, 7, 0.45)} color={GRN} size={44}>repeats around a center: one slice</Note>
    </>
  );
};

// ============================================================ traps
const Card: React.FC<{ y: number; a: number; letter: string; tex: string; note?: string; noteA?: number; noteColor?: string }> = ({ y, a, letter, tex, note, noteA = 0, noteColor = RED }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 950, top: y, width: 920, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '12px 26px', opacity: o, transform: `translateY(${(1 - o) * 24}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>
        <div style={{ width: 58, height: 58, borderRadius: '50%', background: RED, color: '#fff', fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{letter}</div>
        <Tex tex={tex} size={46} />
      </div>
      {note && <div style={{ fontSize: 42, fontWeight: 800, color: noteColor, marginLeft: 80, opacity: ease(f, noteA, 12) }}>{note}</div>}
    </div>
  );
};
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const capPulse = pulse(f, L(scene, 2, 0.1), L(scene, 3, 0));
  return (
    <>
      <Svg>
        <defs>
          {R6.map((i) => <clipPath key={i} id={`hxp-${i}`}><polygon points={halfDisk((i + 1) % 6).map((p) => H(p[0], p[1]).join(',')).join(' ')} /></clipPath>)}
        </defs>
        <W a={0} b={L(scene, 2, 0)}><Poly m={H} p={COR} fill={OK} fo={0.1} /></W>
        <W a={0} b={L(scene, 4, 0.05)}>
          <Bites fo={0.3} />
        </W>
        <W a={L(scene, 1, 0.1)} b={L(scene, 2, 0)}>
          {R6.map((i) => <polygon key={i} points={halfDisk(i).map((p) => H(p[0], p[1]).join(',')).join(' ')} clipPath={`url(#hxp-${i})`} fill={RED} fillOpacity={0.55 + 0.25 * pulse(f, L(scene, 1, 0.1), L(scene, 2, 0))} />)}
        </W>
        <W a={L(scene, 2, 0.05)}>
          <Poly m={H} p={SMALL} fill={GRN} fo={0.15} stroke={GRN} sw={8} />
          {R6.map((i) => <Poly key={i} m={H} p={capArc(i)} fill={f >= L(scene, 3, 0.1) ? AMB : RED} fo={0.5 + 0.25 * capPulse} stroke={f >= L(scene, 3, 0.1) ? AMB : RED} sw={4} />)}
        </W>
        <W a={L(scene, 4, 0.05)}>
          <Bites fo={0.4 + 0.15 * pulse(f, L(scene, 4, 0.1), L(scene, 5, 0))} />
        </W>
        <Hex />
      </Svg>
      <Card y={90} a={L(scene, 0, 0.45)} letter="A" tex={T`6\sqrt3-6\cdot\dfrac{\pi}{2}=6\sqrt3-3\pi`} note="petals taken away twice" noteA={L(scene, 1, 0.1)} />
      <Card y={280} a={L(scene, 2, 0.05)} letter="C" tex={T`\dfrac{3\sqrt3}{2}`} />
      <Card y={435} a={L(scene, 3, 0.05)} letter="D" tex={T`\dfrac{3\sqrt3}{2}+\bigl(\pi-\dfrac{3\sqrt3}{2}\bigr)=\pi`} />
      <Card y={640} a={L(scene, 4, 0.05)} letter="E" tex={T`6\sqrt3-(3\sqrt3-\pi)=3\sqrt3+\pi`} note="the red part: bad points" noteA={L(scene, 4, 0.55)} />
    </>
  );
};

// ============================================================ variant
const SQ: Pt[] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
const PV: Pt = [-0.3, 0.35];
const SQOFF: Pt[] = [[-48, 22], [48, 22], [50, -22], [-50, -22]];
const Square: React.FC<{ rays?: number }> = ({ rays }) => (
  <>
    <Poly m={V} p={SQ} stroke={INK} sw={8} />
    {SQ.map((c, i) => <Lab key={i} m={V} p={c} dx={SQOFF[i][0]} dy={SQOFF[i][1]}>{'ABCD'[i]}</Lab>)}
    {rays !== undefined && (
      <W a={rays}>
        <Wedge m={V} v={PV} p={SQ[0]} q={SQ[1]} r={80} fill={VIO} fo={0.3} />
        <Wedge m={V} v={PV} p={SQ[1]} q={SQ[2]} r={80} fill={AMB} fo={0.3} />
        <Rays m={V} p={PV} to={[SQ[0], SQ[1], SQ[2]]} w={5} />
      </W>
    )}
    <PDot m={V} p={PV} />
  </>
);
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <QPanel variant y={170} marks={[L(scene, 0, 0.5), L(scene, 1, 0.3), L(scene, 2, 0.1)]} />
    <Svg><Square rays={L(scene, 1, 0.25)} /></Svg>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QPanel variant y={90} size={42} />
    <Svg><Square /></Svg>
    <Ring scene={scene} x={1410} y={650} />
  </>
);
const HD1 = arcPts([0, -1], 1, 0, Math.PI, 50);
const HD2 = arcPts([1, 0], 1, Math.PI / 2, (3 * Math.PI) / 2, 50);
const CAP1 = arcBetween([0, -1], SQ[0], O);
const CAP2 = arcBetween([1, 0], O, SQ[2]);
const tp = (p: Pt[]) => p.map((q) => V(q[0], q[1]).join(',')).join(' ');
export const VariantSol: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <g opacity={0.3}>
        <W a={L(scene, 1, 0.05)}>
          <polygon points={tp([SQ[0], SQ[1], SQ[2]])} fill={RED} />
        </W>
      </g>
      <W a={L(scene, 1, 0.4)}>
        <Poly m={V} p={[SQ[0], SQ[2], SQ[3]]} fill={GRN} fo={0.22} />
      </W>
      <W a={L(scene, 1, 0.6)}>
        <Poly m={V} p={CAP1} fill={RED} fo={0.5} stroke={RED} sw={4} />
        <Poly m={V} p={CAP2} fill={RED} fo={0.5} stroke={RED} sw={4} />
      </W>
      <W a={L(scene, 2, 0.1)}>
        <Poly m={V} p={[[0, -1], ...CAP1]} fill={VIO} fo={0.22} stroke={VIO} sw={5} />
      </W>
      <Poly m={V} p={SQ} stroke={INK} sw={8} />
      {SQ.map((c, i) => <Lab key={i} m={V} p={c} dx={SQOFF[i][0]} dy={SQOFF[i][1]}>{'ABCD'[i]}</Lab>)}
      <W a={L(scene, 0, 0.1)}>
        <Poly m={V} p={HD1} closed={false} stroke={VIO} sw={8} />
        <Poly m={V} p={HD2} closed={false} stroke={BLU} sw={8} />
        <Dot m={V} p={[0, -1]} r={11} color={VIO} /><Dot m={V} p={[1, 0]} r={11} color={BLU} />
      </W>
      <W a={L(scene, 0, 0.5)}>
        <Seg m={V} a={[0, -1]} b={O} color={VIO} w={6} dash /><Seg m={V} a={[1, 0]} b={O} color={BLU} w={6} dash />
        <Dot m={V} p={O} r={12} />
        <Lab m={V} p={[0, -0.5]} dx={-34} color={VIO}>1</Lab>
        <Lab m={V} p={[0.5, 0]} dy={-34} color={BLU}>1</Lab>
      </W>
      <W a={L(scene, 1, 0.4)}>
        <Seg m={V} a={SQ[0]} b={SQ[2]} color={GRN} w={7} dash />
      </W>
    </Svg>
    <Eq x={980} y={90} a={L(scene, 1, 0.5)} b={L(scene, 3, 0)} tex={T`\dfrac12\cdot2\cdot2=2`} size={54} color={GRN} />
    <Eq x={980} y={250} a={L(scene, 2, 0.3)} b={L(scene, 3, 0)} tex={T`\text{cap}=\dfrac{\pi}{4}-\dfrac12`} size={54} color={RED} />
    <Eq x={980} y={130} a={L(scene, 3, 0.1)} tex={T`2-2\left(\dfrac{\pi}{4}-\dfrac12\right)`} size={54} />
    <Eq x={980} y={330} a={L(scene, 3, 0.4)} tex={T`=2-\dfrac{\pi}{2}+1`} size={54} />
    <Badge x={980} y={520} a={endOf(scene, 3) - 4} tex={T`3-\dfrac{\pi}{2}`} size={64} />
  </>
);

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const circ = arcPts(KM, 1, 0, Math.PI, 60);
  return (
    <>
      <Svg>
        <Poly m={K} p={circ} closed={false} stroke={VIO} sw={9} />
        <Seg m={K} a={KA} b={KB} w={10} />
        <Dot m={K} p={KA} r={13} /><Dot m={K} p={KB} r={13} />
        <Lab m={K} p={KA} dx={-44} dy={30}>A</Lab>
        <Lab m={K} p={KB} dx={44} dy={30}>B</Lab>
        <W a={L(scene, 1, 0.05)}>
          <Wedge m={K} v={Pin} p={KA} q={KB} r={85} fill={RED} fo={0.3} />
          <Seg m={K} a={Pin} b={KA} w={5} /><Seg m={K} a={Pin} b={KB} w={5} />
          <PDot m={K} p={Pin} />
          <LabAt x={wedgeMid(K, Pin, KA, KB, 130)[0]} y={wedgeMid(K, Pin, KA, KB, 130)[1]} color={RED} size={52}>{'> 90°'}</LabAt>
        </W>
        <W a={L(scene, 1, 0.55)}>
          <Wedge m={K} v={Pout} p={KA} q={KB} r={80} fill={OK} fo={0.4} />
          <Seg m={K} a={Pout} b={KA} w={5} /><Seg m={K} a={Pout} b={KB} w={5} />
          <PDot m={K} p={Pout} />
          <LabAt x={wedgeMid(K, Pout, KA, KB, 120)[0]} y={wedgeMid(K, Pout, KA, KB, 120)[1]} color={OK} size={52}>{'< 90°'}</LabAt>
        </W>
      </Svg>
      <Note x={1410} y={190} a={L(scene, 0, 0.4)} color={VIO}>the circle on the side</Note>
      <Note x={1410} y={330} a={L(scene, 1, 0.2)} color={RED}>inside: over 90°</Note>
      <Note x={1410} y={460} a={L(scene, 1, 0.65)} color={OK}>outside: under 90°</Note>
      <SignOff start={L(scene, 2, 0.4)} text="See you at the next one!" />
    </>
  );
};

export { P1 };
