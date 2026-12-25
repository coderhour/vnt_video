import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import {
  AMBER, AMBER_D, Brace, Card, Chip, Dt, FULL, Fig, FigSvg, G, GREEN, L, Ln, M, PURPLE, Poly, QUART, QuestionCard, RED, Reveal, Rt, Svg, TICK, Ticks, TexRow, Tx, V, VM, XY, lerp2, mid, win,
} from './parts';
import { nine } from './scenes1';

const BLUE = '#3c83f6';
const { a: A, b: B } = G;

// ---------------------------------------------------------------- the (a+b) square, split into a², b² and two a×b rectangles
const BigSq: React.FC<{ x0: number; y0: number; u: number; start: number; split: number; sqFade?: number; hi?: { r1?: string; r2?: string }; labels?: number; fadeAt?: number; fadeLL?: number; lsize?: number }> = ({ x0, y0, u, start, split, sqFade = 0, hi = {}, labels, fadeAt, fadeLL, lsize }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 22);
  const sp = ease(f, split, 22);
  const fade = fadeAt === undefined ? 0 : ease(f, fadeAt, 14);
  const n = 11 * u, au = A * u;
  const xs = x0 + au, ys = y0 + au;
  const fs = fade * 0.8;
  return (
    <g>
      <rect x={x0} y={y0} width={n} height={n} fill="#fff" fillOpacity={o} stroke={C.ink} strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - o} />
      <g opacity={sp}>
        <rect x={x0} y={y0} width={au} height={au} fill={BLUE} opacity={0.22 * (1 - fs)} />
        <rect x={xs} y={ys} width={B * u} height={B * u} fill={BLUE} opacity={0.22 * (1 - fs)} />
        <rect x={xs} y={y0} width={B * u} height={au} fill={AMBER} opacity={0.4} />
        <rect x={x0} y={ys} width={au} height={B * u} fill={AMBER} opacity={0.4} />
      </g>
      <path d={`M${xs},${y0} L${xs},${y0 + n} M${x0},${ys} L${x0 + n},${ys}`} stroke={C.ink} strokeWidth={5} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - sp} />
      {hi.r1 && <rect x={xs} y={y0} width={B * u} height={au} fill="none" stroke={hi.r1} strokeWidth={9} />}
      {hi.r2 && <rect x={x0} y={ys} width={au} height={B * u} fill="none" stroke={hi.r2} strokeWidth={9} />}
      {labels !== undefined && (
        <g fontWeight={900} textAnchor="middle" dominantBaseline="central" fontSize={lsize ?? Math.round(u * 1.1)} fill={C.ink} opacity={ease(f, labels, 10)}>
          <text x={x0 + au / 2} y={y0 + au / 2} opacity={1 - fs}>a²</text>
          <text x={xs + (B * u) / 2} y={y0 + au / 2} fontSize={lsize ?? Math.round(u * 0.95)}>ab</text>
          <text x={x0 + au / 2} y={ys + (B * u) / 2} fontSize={lsize ?? Math.round(u * 0.95)} opacity={1 - (fadeLL === undefined ? 0 : ease(f, fadeLL, 10))}>ab</text>
        </g>
      )}
    </g>
  );
};
const SM: M = { ox: 210, oy: 480, s: 14 };

// ============================================================ sol1-square
export const Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X0 = 560, Y0 = 230, U = 50;
  const { P, Q, C: Cn } = G;
  const fly = ease(f, L(scene, 7, 0.45), 32);
  const diag = ease(f, L(scene, 7, 0.1), 16);
  const xs = X0 + A * U, ys = Y0 + A * U;
  const fm: M = { ox: 0, oy: 0, s: 0 };
  // triangle corner C: small figure -> corner of the lower-left rectangle (top right of it)
  const cx0 = SM.ox + 10 * SM.s, cy0 = SM.oy - 10 * SM.s;
  const cx = cx0 + (xs - cx0) * fly, cy = cy0 + (ys - cy0) * fly, s = SM.s + (U - SM.s) * fly;
  const tri = `${cx - A * s},${cy} ${cx},${cy} ${cx},${cy + B * s}`;
  void fm; void P; void Q; void Cn;
  return (
    <>
      <Svg>
        <g>
          <Fig m={SM} tri={0.45} />
          <Tx m={SM} p={mid(G.P, G.C)} dy={-46} start={0} size={56}>a</Tx>
          <Tx m={SM} p={mid(G.Q, G.C)} dx={48} start={0} size={56}>b</Tx>
        </g>
        <BigSq x0={X0} y0={Y0} u={U} start={L(scene, 3, 0.2)} split={L(scene, 4, 0.3)} labels={L(scene, 4, 0.5)} fadeAt={L(scene, 5, 0.15)} fadeLL={L(scene, 7, 0.1)} />
        {/* side marks */}
        <g fontSize={52} fontWeight={900} textAnchor="middle" fill={C.ink} opacity={ease(f, L(scene, 3, 0.5), 10)}>
          <text x={X0 + (A * U) / 2} y={Y0 - 22}>a</text>
          <text x={xs + (B * U) / 2} y={Y0 - 22}>b</text>
        </g>
        {/* b² label outside with a leader */}
        <g opacity={ease(f, L(scene, 4, 0.55), 10) * (1 - 0.8 * ease(f, L(scene, 5, 0.15), 14))}>
          <path d={`M${xs + (B * U) / 2},${ys + B * U - 20} L${xs + (B * U) / 2},${Y0 + 11 * U + 12}`} stroke={C.ink} strokeWidth={4} fill="none" />
          <text x={xs + (B * U) / 2} y={Y0 + 11 * U + 62} fontSize={50} fontWeight={900} textAnchor="middle" fill={C.ink}>b²</text>
        </g>
        {/* diagonal and the flying triangle */}
        {diag > 0 && <line x1={X0} y1={ys} x2={X0 + (xs - X0) * diag} y2={ys + (B * U) * diag} stroke={C.ink} strokeWidth={6} />}
        {fly > 0 && <polygon points={tri} fill={AMBER} opacity={0.75} stroke={AMBER_D} strokeWidth={5} strokeLinejoin="round" />}
      </Svg>
      <TexRow x={1180} y={90} tex="a + b = 11" start={L(scene, 0, 0.2)} />
      <TexRow x={1180} y={180} tex="a^2 + b^2 = 9^2 = 81" start={L(scene, 1, 0.3)} />
      <Chip x={1180} y={285} start={L(scene, 2, 0.35)} end={L(scene, 3, 0.1)} color={C.muted} size={46}>a = ?</Chip>
      <Chip x={1400} y={285} start={L(scene, 2, 0.42)} end={L(scene, 3, 0.1)} color={C.muted} size={46}>b = ?</Chip>
      <TexRow x={1180} y={275} tex="(a+b)^2 = 11^2 = 121" start={L(scene, 3, 0.45)} />
      <TexRow x={1180} y={370} tex="(a+b)^2 = a^2 + b^2 + 2ab" size={48} start={L(scene, 4, 0.5)} end={L(scene, 7, 0.1)} />
      <TexRow x={1180} y={445} tex="121 - 81 = 40" start={L(scene, 5, 0.55)} end={L(scene, 7, 0.1)} />
      <TexRow x={1180} y={540} tex="2 \text{ rectangles} = 40" start={L(scene, 6, 0.1)} end={L(scene, 7, 0.1)} />
      <TexRow x={1180} y={635} tex="1 \text{ rectangle} = 20" start={L(scene, 6, 0.55)} end={L(scene, 7, 0.1)} />
      <TexRow x={1180} y={730} tex="a \times b = 20" start={L(scene, 6, 0.85)} end={L(scene, 7, 0.1)} />
      <TexRow x={1180} y={370} tex="a \times b = 20" start={L(scene, 7, 0.1)} />
      <TexRow x={1180} y={445} tex="20 \div 2 = 10" start={L(scene, 8, 0.15)} glow={L(scene, 8, 0.5)} />
      <Reveal x={1180} y={545} w={300} text="A · 10" size={72} start={L(scene, 8, 0.55)} chimeAt={at(scene, 8, 1) - 12} />
    </>
  );
};

// ============================================================ sol2
export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = QUART;
  const { P, Q, S, T, R, O, C: Cn } = G;
  const gl = (a: number) => 0.45 + 0.35 * Math.sin(Math.min(1, Math.max(0, (f - a) / 40)) * Math.PI);
  const last = 1 - ease(f, L(scene, 8, 0.45), 16);
  const rowEnd = L(scene, 9, 0.05);
  return (
    <>
      <FigSvg>
        <Poly m={m} pts={[O, T, Cn, R]} fill={BLUE} op={0.14} start={L(scene, 1, 0.4)} />
        <Poly m={m} pts={[O, T, P, Q, R]} fill="#8a91a0" op={0.28 * last} start={L(scene, 2, 0.45)} />
        <Fig m={m} tri={0.55} />
        <Ln m={m} a={O} b={T} color={C.ink} w={7} start={L(scene, 1, 0.15)} />
        <Ln m={m} a={O} b={R} color={C.ink} w={7} start={L(scene, 1, 0.25)} />
        <Dt m={m} p={O} color={C.ink} start={L(scene, 1, 0.1)} />
        <Poly m={m} pts={[O, T, P]} fill={GREEN} op={0.6 * last * (gl(L(scene, 7, 0.1)) + 0.4)} start={L(scene, 3, 0.45)} />
        <Poly m={m} pts={[O, S, P]} fill={GREEN} op={0.35 * last} start={L(scene, 3, 0.5)} />
        <Poly m={m} pts={[O, S, Q]} fill={PURPLE} op={0.35 * last} start={L(scene, 3, 0.7)} />
        <Poly m={m} pts={[O, R, Q]} fill={PURPLE} op={0.55 * last * (gl(L(scene, 7, 0.1)) + 0.4)} start={L(scene, 3, 0.75)} />
        <Ln m={m} a={O} b={P} color={C.ink} w={5} start={L(scene, 3, 0.25)} />
        <Ln m={m} a={O} b={S} color={C.ink} w={5} start={L(scene, 3, 0.35)} op={0.9} />
        <Ln m={m} a={O} b={Q} color={C.ink} w={5} start={L(scene, 3, 0.45)} />
        <Ticks m={m} a={P} b={T} n={1} color={GREEN} start={L(scene, 3, 0.8)} />
        <Ticks m={m} a={P} b={S} n={1} color={GREEN} start={L(scene, 3, 0.82)} />
        <Ticks m={m} a={Q} b={S} n={2} color={PURPLE} start={L(scene, 3, 0.85)} />
        <Ticks m={m} a={Q} b={R} n={2} color={PURPLE} start={L(scene, 3, 0.87)} />
        <Poly m={m} pts={[O, P, Q]} fill="none" op={1} stroke={C.ink} w={6} start={L(scene, 4, 0.1)} end={L(scene, 7, 0.1)} />
        <Ln m={m} a={P} b={Q} color={C.violet} w={14} start={L(scene, 4, 0.3)} end={L(scene, 7, 0.1)} />
        <Tx m={m} p={[mid(P, Q)[0] + 0.5, mid(P, Q)[1] + 0.5]} start={L(scene, 4, 0.4)} size={48}>9</Tx>
        <Ln m={m} a={O} b={S} color={RED} w={12} start={L(scene, 5, 0.2)} end={L(scene, 7, 0.1)} />
        <Rt m={m} p={S} d1={[-G.b, -G.a]} d2={[P[0] - S[0], P[1] - S[1]]} start={L(scene, 5, 0.6)} />
        <Tx m={m} p={mid(O, S)} dx={50} dy={10} start={L(scene, 5, 0.4)} end={L(scene, 7, 0.1)} size={52} color={RED}>10</Tx>
        <Tx m={m} p={[mid(T, Cn)[0], 10.35]} dy={-60} start={L(scene, 1, 0.5)} size={52}>10</Tx>
        <Tx m={m} p={[10.3, 5]} dx={50} start={L(scene, 1, 0.55)} size={52}>10</Tx>
        <Tx m={m} p={[mid(P, Cn)[0], 10]} dy={34} start={L(scene, 2, 0.2)} end={L(scene, 3, 0.2)} color={RED} size={56}>?</Tx>
      </FigSvg>
      <Chip x={940} y={80} start={L(scene, 0, 0.3)} color={C.violet} solid size={54}>No Pythagoras</Chip>
      <TexRow x={940} y={190} tex="10 \times 10 = 100" start={L(scene, 1, 0.55)} end={rowEnd} />
      <TexRow x={940} y={290} tex="\text{rest} = ?" start={L(scene, 2, 0.5)} end={rowEnd} />
      <TexRow x={940} y={390} tex="9 \times 10 \div 2 = 45" start={L(scene, 6, 0.3)} end={rowEnd} />
      <TexRow x={940} y={520} tex="45 + 45 = 90" start={L(scene, 7, 0.3)} end={rowEnd} />
      <TexRow x={940} y={620} tex="100 - 90 = 10" start={L(scene, 8, 0.2)} end={rowEnd} glow={L(scene, 8, 0.4)} />
      <Chip x={1450} y={620} start={L(scene, 8, 0.5)} end={rowEnd} color={C.green} solid size={52}>✓</Chip>
      <Card x={940} y={260} w={940} size={46} start={rowEnd + 4}>
        Know the legs' sum: use the <span style={{ color: '#d97706' }}>rectangles</span>.
        <br />
        Know the radius: use the <span style={{ color: GREEN }}>slices</span>.
      </Card>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X0 = 120, Y0 = 190, U = 52, au = A * U;
  const w = (i: number, j: number) => win(f, L(scene, i, 0), L(scene, j, 0) - 2);
  const tick = (i: number, j: number, color: string, text: string, y: number, extra = 0) => (
    <Chip x={800} y={y} start={L(scene, i, 0)} end={L(scene, j, 0) - 2 + extra} color={color} solid size={56}>{text}</Chip>
  );
  const cs = 'A';
  void cs;
  const xs = X0 + au;
  return (
    <>
      <Svg>
        <BigSq x0={X0} y0={Y0} u={U} start={0} split={0} labels={0} hi={{ r1: w(0, 1) > 0.5 || w(1, 2) > 0.5 ? RED : undefined, r2: w(1, 2) > 0.5 ? RED : undefined }} />
        <g opacity={w(0, 1)}>
          <polygon points={`${xs},${Y0} ${xs + B * U},${Y0 + au} ${xs},${Y0 + au}`} fill={GREEN} opacity={0.5} />
        </g>
        <g fontSize={48} fontWeight={900} textAnchor="middle" fill={C.ink}>
          <text x={X0 + au / 2} y={Y0 - 18}>a</text>
          <text x={xs + (B * U) / 2} y={Y0 - 18}>b</text>
        </g>
      </Svg>
      {tick(0, 1, RED, 'C · 20', 150)}
      <TexRow x={800} y={265} tex="a \times b = 20" start={L(scene, 0, 0.35)} end={L(scene, 1, 0) - 2} />
      <TexRow x={800} y={375} tex="20 \div 2 = 10" color="#16a34a" start={L(scene, 0, 0.7)} end={L(scene, 1, 0) - 2} />

      {tick(1, 2, RED, 'E · 40', 150)}
      <TexRow x={800} y={265} tex="2ab = 40" start={L(scene, 1, 0.35)} end={L(scene, 2, 0) - 2} />
      <TexRow x={800} y={375} tex="40 \div 4 = 10" color="#16a34a" start={L(scene, 1, 0.7)} end={L(scene, 2, 0) - 2} />

      {tick(2, 4, RED, 'B · 15', 150)}
      <TexRow x={800} y={265} tex="4 \times 15 = 60" start={L(scene, 2, 0.5)} end={L(scene, 4, 0) - 2} />
      <TexRow x={800} y={375} tex="121 - 60 = 61 \neq 81" start={L(scene, 3, 0.3)} end={L(scene, 4, 0) - 2} />
      <Chip x={1450} y={375} start={L(scene, 3, 0.7)} end={L(scene, 4, 0) - 2} color={RED} solid size={52}>✗</Chip>

      {tick(4, 99, RED, 'D · 30', 150, 1e5)}
      <TexRow x={800} y={265} tex="4 \times 30 = 120" start={L(scene, 4, 0.4)} />
      <TexRow x={800} y={375} tex="121 - 120 = 1 \neq 81" start={L(scene, 4, 0.7)} />
      <Chip x={1460} y={375} start={L(scene, 4, 0.9)} color={RED} solid size={52}>✗</Chip>
    </>
  );
};

// ============================================================ variant
const nv = (k = 4): XY => {
  const m = mid(V.P, V.Q);
  return [m[0] - (8 / 17) * k, m[1] - (15 / 17) * k];
};
const VFig: React.FC<{ legs?: number }> = ({ legs }) => (
  <FigSvg>
    <Fig m={VM} R={20} P={V.P} Q={V.Q} Cn={V.C} tri={0.45} />
    <Tx m={VM} p={[0, -20]} dy={38} start={0}>40</Tx>
    <Tx m={VM} p={nv(4.2)} start={0} size={56}>17</Tx>
    {legs !== undefined && (
      <>
        <Tx m={VM} p={mid(V.P, V.C)} dy={-46} start={legs} color={RED}>15</Tx>
        <Tx m={VM} p={mid(V.Q, V.C)} dx={50} start={legs + 8} color={RED}>8</Tx>
      </>
    )}
  </FigSvg>
);
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={900} y={100} w={980} size={40} variant />
    <VFig />
    <Chip x={940} y={520} start={L(scene, 1, 0.55)} color={C.violet} solid size={58}>Area = ?</Chip>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={760} y={100} w={1110} size={38} variant />
    <VFig />
    <Countdown scene={scene} seconds={5} x={1310} y={625} tick={TICK} />
  </>
);
export const VariantSol: SceneComponent = ({ scene }) => {
  const m = VM;
  const { T, C: Cn, R, P, Q } = V;
  const end = L(scene, 4, 0.02);
  return (
    <>
      <FigSvg>
        <Fig m={m} R={20} P={P} Q={Q} Cn={Cn} tri={0.45} />
        <Ln m={m} a={P} b={T} color={GREEN} w={10} start={L(scene, 0, 0.3)} />
        <Ln m={m} a={Q} b={R} color={PURPLE} w={10} start={L(scene, 0, 0.4)} />
        <Brace m={m} a={T} b={Cn} off={[0, -34]} color={C.ink} start={L(scene, 0, 0.45)} end={end} />
        <Brace m={m} a={Cn} b={R} off={[34, 0]} color={C.ink} start={L(scene, 0, 0.5)} end={end} />
        <Tx m={m} p={mid(T, Cn)} dy={-80} start={L(scene, 0, 0.5)} end={end}>20</Tx>
        <Tx m={m} p={mid(Cn, R)} dx={80} start={L(scene, 0, 0.55)} end={end}>20</Tx>
        <Tx m={m} p={[0, -20]} dy={38} start={0}>40</Tx>
        <Tx m={m} p={nv(4.2)} start={0} size={56}>17</Tx>
        <Tx m={m} p={mid(P, Cn)} dy={-46} start={L(scene, 4, 0.1)} color={RED}>15</Tx>
        <Tx m={m} p={mid(Q, Cn)} dx={50} start={L(scene, 4, 0.2)} color={RED}>8</Tx>
      </FigSvg>
      <TexRow x={940} y={100} tex="40 \div 2 = 20" start={L(scene, 0, 0.1)} end={end} />
      <TexRow x={940} y={190} tex="\text{perimeter} = 20 + 20 = 40" start={L(scene, 0, 0.6)} end={end} />
      <TexRow x={940} y={290} tex="40 - 17 = 23" start={L(scene, 1, 0.3)} end={end} />
      <TexRow x={940} y={390} tex="23^2 = 529" start={L(scene, 2, 0.15)} end={end} />
      <TexRow x={1400} y={390} tex="17^2 = 289" start={L(scene, 2, 0.5)} end={end} />
      <TexRow x={940} y={490} tex="529 - 289 = 240" start={L(scene, 3, 0.1)} end={end} />
      <TexRow x={940} y={590} tex="240 \div 4 = 60" start={L(scene, 3, 0.82)} end={end} />
      <Reveal x={1500} y={585} w={240} text="60" size={72} start={L(scene, 3, 0.88)} chimeAt={at(scene, 3, 1) - 12} />
      <TexRow x={940} y={150} tex="8 + 15 = 23" start={L(scene, 4, 0.3)} />
      <TexRow x={940} y={260} tex="8 \times 15 \div 2 = 60" start={L(scene, 4, 0.7)} />
      <Chip x={1490} y={260} start={L(scene, 4, 0.9)} color={C.green} solid size={52}>✓</Chip>
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = QUART;
  const { P, Q, S, T, R, C: Cn } = G;
  const ang = (p: XY, q: XY) => Math.atan2(q[1] - p[1], q[0] - p[0]);
  const lenG = Math.hypot(S[0] - P[0], S[1] - P[1]);
  const lenP = Math.hypot(S[0] - Q[0], S[1] - Q[1]);
  const t = ease(f, L(scene, 0, 0.2), Math.round((L(scene, 0, 0.8) - L(scene, 0, 0.2)) * 0.8));
  const g0 = ang(P, S), ga = g0 + (-Math.PI - g0) * t;
  const p0 = ang(Q, S), pa = p0 + (1.5 * Math.PI - p0) * t;
  const gEnd: XY = [P[0] + lenG * Math.cos(ga), P[1] + lenG * Math.sin(ga)];
  const pEnd: XY = [Q[0] + lenP * Math.cos(pa), Q[1] + lenP * Math.sin(pa)];
  const o1 = 1 - ease(f, L(scene, 1, 0.02), 12);
  const px = (p: XY) => `${m.ox + p[0] * m.s}`;
  const py = (p: XY) => `${m.oy - p[1] * m.s}`;
  return (
    <>
      <FigSvg o={o1}>
        <Fig m={m} tri={0.35} />
        <Ln m={m} a={S} b={P} color={GREEN} w={10} start={0} op={1 - 0.65 * t} />
        <Ln m={m} a={S} b={Q} color={PURPLE} w={10} start={0} op={1 - 0.65 * t} />
        <line x1={px(P)} y1={py(P)} x2={px(gEnd)} y2={py(gEnd)} stroke={GREEN} strokeWidth={12} strokeLinecap="round" />
        <line x1={px(Q)} y1={py(Q)} x2={px(pEnd)} y2={py(pEnd)} stroke={PURPLE} strokeWidth={12} strokeLinecap="round" />
        <Brace m={m} a={T} b={Cn} off={[0, -34]} color={C.ink} start={L(scene, 0, 0.82)} />
        <Brace m={m} a={Cn} b={R} off={[34, 0]} color={C.ink} start={L(scene, 0, 0.85)} />
      </FigSvg>
      <Svg o={1 - o1}>
        <Fig m={SM} tri={0.45} />
        <Tx m={SM} p={mid(P, Cn)} dy={-46} start={0} size={52}>a</Tx>
        <Tx m={SM} p={mid(Q, Cn)} dx={46} start={0} size={52}>b</Tx>
        <Tx m={SM} p={[mid(P, Q)[0] - 0.8, mid(P, Q)[1] - 1.6]} start={L(scene, 1, 0.3)} size={52} color="#d97706">c</Tx>
        <BigSq x0={560} y0={200} u={32} start={0} split={0} labels={0} lsize={48} />
      </Svg>
      <TexRow x={940} y={330} tex="(a+b)^2 - c^2 = 4 \times \text{area}" size={56} start={L(scene, 1, 0.3)} />
      <TexRow x={940} y={450} tex="121 - 81 = 40 = 4 \times 10" size={52} start={L(scene, 1, 0.6)} />
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

void lerp2; void FULL;
