import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import {
  Arc, Base, Brace, Card, Chip, Corners, Dt, FigSvg, G, GREEN, L, Ln, M, ORANGE, Par, Pieces, Poly, PURPLE, Pulse, Reveal, RED, Rt, Svg, TexRow, Ticks, Tx, XY, ZOOM, FULL, lerpM, mid, pulse, P2, SLATE,
} from './parts';

const BLUE = '#3c83f6';
const PX = 720; // right panel x in the ZOOM scenes

// ============================================================ sol1-diameter
export const Sol1Diameter: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = ease(f, 0, 26);
  const m = lerpM(FULL, ZOOM, z);
  const cw = 1000 - 320 * z;
  const { A, X, D, T, C: Cn } = G;
  const pp = pulse(f, L(scene, 2, 0.5), 40);
  return (
    <>
      <FigSvg cw={cw}>
        <Base m={m} rt={0} />
        <Corners m={m} b={z < 0.5} />
        <Tx m={m} p={D} dy={52} start={0}>D</Tx>
        <Ln m={m} a={A} b={D} color={C.ink} w={7} start={0} />
        <Poly m={m} pts={[X, D, T]} fill={BLUE} op={0.3} start={L(scene, 2, 0.15)} />
        <Poly m={m} pts={[Cn, A, D]} fill={ORANGE} op={0.3} start={L(scene, 2, 0.25)} />
        <Ln m={m} a={D} b={T} color={BLUE} w={10} start={L(scene, 0, 0.3)} dur={20} />
        <Dt m={m} p={T} color={BLUE} start={L(scene, 0, 0.55)} r={12} />
        <Tx m={m} p={T} dx={38} dy={-30} start={L(scene, 0, 0.6)}>T</Tx>
        <Tx m={m} p={[2, 3]} dx={44} start={L(scene, 0, 0.7)} color={BLUE}>4</Tx>
        <Dt m={m} p={X} color={C.ink} start={L(scene, 1, 0.1)} />
        <Tx m={m} p={X} dx={-38} dy={-6} start={L(scene, 1, 0.1)}>X</Tx>
        <Ln m={m} a={T} b={X} color={C.ink} w={8} start={L(scene, 1, 0.15)} dur={16} />
        <Rt m={m} p={X} d1={[1.2, 0.4]} d2={[1.2, -3.6]} start={L(scene, 1, 0.5)} />
        <Rt m={m} p={Cn} d1={[1, 0]} d2={[0, 1]} start={0} />
        <Pulse m={m} p={X} color={RED} start={L(scene, 2, 0.5)} />
        <Pulse m={m} p={Cn} color={RED} start={L(scene, 2, 0.55)} />
        {void pp}
      </FigSvg>
      <Card x={PX} y={130} w={780} size={46} start={L(scene, 1, 0.6)} color={BLUE}>faces the diameter, so 90°</Card>
      <Chip x={PX} y={330} start={L(scene, 2, 0.15)} color={BLUE} size={52}>DXT: right angle at X</Chip>
      <Chip x={PX} y={440} start={L(scene, 2, 0.3)} color={ORANGE} size={52}>ACD: right angle at C</Chip>
    </>
  );
};

// ============================================================ sol1-similar
export const Sol1Similar: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = ZOOM;
  const { A, X, D, T, C: Cn } = G;
  const t = ease(f, L(scene, 1, 0.1), 40);
  // right panel scale/positions
  const s2 = 50, oy2 = 540, oxB = 760, oxS = 1090;
  const px = (ox: number, v: XY): XY => [ox + v[0] * s2, oy2 - v[1] * s2];
  const lerpP = (a: XY, b: XY): XY => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const XD = (6 * Math.sqrt(10)) / 5, XT = Math.sqrt(16 - XD * XD);
  const big: XY[] = [Cn, A, D].map((p, i) => lerpP(P2(m, p), px(oxB, [[0, 0], [0, 6], [2, 0]][i] as XY)));
  const small: XY[] = [X, D, T].map((p, i) => lerpP(P2(m, p), px(oxS, [[0, 0], [0, XD], [XT, 0]][i] as XY)));
  const pts = (a: XY[]) => a.map((p) => p.join(',')).join(' ');
  const fo = ease(f, L(scene, 1, 0.1), 10);
  const lab = ease(f, L(scene, 1, 0.1) + 40, 12);
  const [bx, by] = px(oxB, [0, 0]);
  const [sx, sy] = px(oxS, [0, 0]);
  const tx = (x: number, y: number, s: string, size = 48, color: string = C.ink, anchor: 'start' | 'middle' | 'end' = 'middle') => (
    <text x={x} y={y} textAnchor={anchor} dominantBaseline="central" fontSize={size} fontWeight={900} fill={color} stroke="#fff" strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">{s}</text>
  );
  const rs = 18;
  return (
    <>
      <FigSvg cw={680}>
        <Base m={m} rt={0} />
        <Corners m={m} b={false} />
        <Tx m={m} p={D} dy={52} start={0}>D</Tx>
        <Ln m={m} a={A} b={D} color={C.ink} w={7} start={0} />
        <Poly m={m} pts={[X, D, T]} fill={BLUE} op={0.22} start={0} />
        <Poly m={m} pts={[Cn, A, D]} fill={ORANGE} op={0.22} start={0} />
        <Ln m={m} a={D} b={T} color={BLUE} w={8} start={0} />
        <Ln m={m} a={T} b={X} color={C.ink} w={7} start={0} />
        <Dt m={m} p={X} color={C.ink} start={0} />
        <Dt m={m} p={T} color={BLUE} start={0} r={11} />
        <Tx m={m} p={T} dx={38} dy={-30} start={0}>T</Tx>
        <Tx m={m} p={X} dx={-38} dy={-6} start={0}>X</Tx>
        <Par m={m} a={D} b={T} color="#d946ef" start={L(scene, 0, 0.2)} />
        <Par m={m} a={A} b={Cn} color="#d946ef" start={L(scene, 0, 0.25)} />
        <Arc m={m} c={D} r={140} a1={90} a2={108.43} color="#d946ef" start={L(scene, 0, 0.6)} />
        <Arc m={m} c={A} r={140} a1={-90} a2={-71.57} color="#d946ef" start={L(scene, 0, 0.7)} />
      </FigSvg>
      <Chip x={PX} y={130} start={L(scene, 0, 0.7)} end={L(scene, 1, 0.05)} color="#d946ef" size={52}>same angle</Chip>
      {fo > 0 && (
        <Svg o={fo}>
          <polygon points={pts(big)} fill={ORANGE} fillOpacity={0.28} stroke={ORANGE} strokeWidth={6} strokeLinejoin="round" />
          <polygon points={pts(small)} fill={BLUE} fillOpacity={0.28} stroke={BLUE} strokeWidth={6} strokeLinejoin="round" />
          <g opacity={lab}>
            <polyline points={`${bx},${by - rs} ${bx + rs},${by - rs} ${bx + rs},${by}`} fill="none" stroke={C.ink} strokeWidth={4} />
            <polyline points={`${sx},${sy - rs} ${sx + rs},${sy - rs} ${sx + rs},${sy}`} fill="none" stroke={C.ink} strokeWidth={4} />
            {tx(bx - 34, by - 3 * s2, '6')}
            {tx(bx + s2, by + 38, '2')}
            {tx(bx + 80, by - 3 * s2 - 10, '2√10', 48, C.ink, 'start')}
            {tx(sx - 64, sy - (XD / 2) * s2, 'XD')}
            {tx(sx + (XT * s2) / 2 + 70, sy - (XD * s2) / 2 - 12, '4', 48, C.ink, 'start')}
          </g>
        </Svg>
      )}
      <TexRow x={1290} y={80} tex="\dfrac{AC}{AD} = \dfrac{6}{2\sqrt{10}}" start={L(scene, 2, 0.5)} size={50} />
      <TexRow x={1290} y={230} tex="\dfrac{XD}{4} = \dfrac{6}{2\sqrt{10}}" start={L(scene, 3, 0.3)} size={50} />
      <TexRow x={1290} y={380} tex="XD = \dfrac{4 \cdot 6}{2\sqrt{10}}" start={L(scene, 3, 0.72)} size={50} />
      <TexRow x={1290} y={530} tex="= \dfrac{12}{\sqrt{10}} = \dfrac{12\sqrt{10}}{10}" start={L(scene, 4, 0.5)} size={50} />
      <TexRow x={1290} y={680} tex="= \dfrac{6\sqrt{10}}{5}" start={L(scene, 5, 0.3)} size={54} color="#16a34a" />
      <Reveal x={1660} y={700} w={150} text="C" size={72} start={L(scene, 5, 0.6)} chimeAt={at(scene, 5, 1) - 12} />
    </>
  );
};

// ============================================================ sol2-rule
const Fig2: React.FC<{ s: ((m: M) => React.ReactNode); six?: [number, number] | false }> = ({ s, six = [0, 1e9] }) => (
  <FigSvg cw={680}>
    <Base m={ZOOM} rt={0} />
    <Corners m={ZOOM} b={false} />
    <Tx m={ZOOM} p={G.D} dy={44} start={0}>D</Tx>
    {six && <Tx m={ZOOM} p={[0, 4]} dx={-50} start={six[0]} end={six[1]} size={60}>6</Tx>}
    <Pieces m={ZOOM} start={0} />
    <Dt m={ZOOM} p={G.X} color={C.ink} start={0} />
    <Tx m={ZOOM} p={G.X} dx={-38} dy={-6} start={0}>X</Tx>
    {s(ZOOM)}
  </FigSvg>
);
export const Sol2Rule: SceneComponent = ({ scene }) => {
  const { A, X, D, P, O, M: Mm } = G;
  return (
    <>
      <Fig2
        six={[0, L(scene, 0, 0.3)]}
        s={(m) => (
          <>
            <Tx m={m} p={[0, 4]} dx={-50} start={L(scene, 0, 0.85)} color={ORANGE} size={60}>4</Tx>
            <Ln m={m} a={A} b={P} color={ORANGE} w={16} start={L(scene, 0, 0.3)} />
            <Dt m={m} p={P} color={ORANGE} start={L(scene, 0, 0.35)} r={12} />
            <Tx m={m} p={P} dx={-50} start={L(scene, 0, 0.4)} color={ORANGE}>P</Tx>
            <Dt m={m} p={O} color={C.ink} start={L(scene, 2, 0.3)} r={10} />
            <Tx m={m} p={O} dx={40} dy={-8} start={L(scene, 2, 0.3)}>O</Tx>
            <Ln m={m} a={O} b={X} color={SLATE} w={5} start={L(scene, 2, 0.45)} />
            <Ln m={m} a={O} b={D} color={SLATE} w={5} start={L(scene, 2, 0.5)} />
            <Ln m={m} a={O} b={Mm} color={C.ink} w={9} start={L(scene, 2, 0.6)} />
            <Rt m={m} p={Mm} d1={[0.6, 0.2]} d2={[0.6, -1.8]} start={L(scene, 2, 0.75)} size={20} />
            <Ticks m={m} a={X} b={Mm} n={1} color={BLUE} start={L(scene, 2, 0.8)} />
            <Ticks m={m} a={Mm} b={D} n={1} color={BLUE} start={L(scene, 2, 0.82)} />
            <Dt m={m} p={Mm} color={C.ink} start={L(scene, 2, 0.7)} r={9} />
            <Tx m={m} p={Mm} dx={30} dy={44} start={L(scene, 2, 0.7)}>M</Tx>
          </>
        )}
      />
      <TexRow x={PX} y={100} tex="AP = 6 - 2 = 4" start={L(scene, 0, 0.5)} color={ORANGE} />
      <Card x={PX} y={200} w={560} size={60} start={L(scene, 1, 0.3)} color={C.violet}><span style={{ whiteSpace: 'nowrap' }}>AX · AD = AP²</span></Card>
      <Card x={PX} y={340} w={800} size={44} start={L(scene, 2, 0.8)}>OX = OD, so M is the middle</Card>
      <TexRow x={PX} y={450} tex="AX = AM - MD" start={L(scene, 3, 0.3)} />
      <TexRow x={PX} y={550} tex="AD = AM + MD" start={L(scene, 3, 0.6)} />
      <TexRow x={PX} y={670} tex="AX \cdot AD = AM^2 - MD^2" start={L(scene, 4, 0.35)} />
    </>
  );
};

// ============================================================ sol2-why
export const Sol2Why: SceneComponent = ({ scene }) => {
  const { A, X, D, P, O, M: Mm } = G;
  const cancel = L(scene, 2, 0.2);
  return (
    <>
      <Fig2
        six={false}
        s={(m) => (
          <>
            <Tx m={m} p={[0, 4]} dx={-50} start={0} color={ORANGE} size={60}>4</Tx>
            <Ln m={m} a={A} b={P} color={ORANGE} w={12} start={0} />
            <Dt m={m} p={P} color={ORANGE} start={0} r={11} />
            <Tx m={m} p={P} dx={-50} start={0} color={ORANGE}>P</Tx>
            <Poly m={m} pts={[A, Mm, O]} fill={BLUE} op={0.25} start={L(scene, 0, 0.3)} end={L(scene, 1, 0.1)} />
            <Poly m={m} pts={[D, Mm, O]} fill={GREEN} op={0.3} start={L(scene, 1, 0.3)} end={L(scene, 3, 0.05)} />
            <Poly m={m} pts={[A, P, O]} fill={ORANGE} op={0.28} start={L(scene, 3, 0.2)} />
            <Ln m={m} a={A} b={O} color={SLATE} w={6} start={L(scene, 0, 0.35)} />
            <Ln m={m} a={O} b={P} color={SLATE} w={6} start={L(scene, 3, 0.25)} />
            <Ln m={m} a={O} b={D} color={SLATE} w={6} start={0} />
            <Ln m={m} a={O} b={Mm} color={C.ink} w={9} start={0} />
            <Rt m={m} p={Mm} d1={[0.6, 0.2]} d2={[0.6, -1.8]} start={0} size={20} />
            <Rt m={m} p={P} d1={[0, 1]} d2={[1, 0]} start={L(scene, 3, 0.35)} size={18} />
            <Dt m={m} p={O} color={C.ink} start={0} r={10} />
            <Tx m={m} p={O} dx={40} dy={-8} start={0}>O</Tx>
            <Dt m={m} p={Mm} color={C.ink} start={0} r={9} />
            <Tx m={m} p={Mm} dx={30} dy={44} start={0}>M</Tx>
            <Tx m={m} p={mid(O, D)} dx={34} dy={40} start={L(scene, 1, 0.5)} size={48} anchor="start">radius</Tx>
          </>
        )}
      />
      <TexRow x={PX} y={90} tex="AM^2 = AO^2 - OM^2" start={L(scene, 0, 0.35)} end={cancel} />
      <TexRow x={PX} y={90} tex="AM^2 = AO^2 - \cancel{OM^2}" start={cancel} />
      <TexRow x={PX} y={190} tex="MD^2 = OD^2 - OM^2" start={L(scene, 1, 0.45)} end={cancel} />
      <TexRow x={PX} y={190} tex="MD^2 = OD^2 - \cancel{OM^2}" start={cancel} />
      <TexRow x={PX} y={310} tex="AM^2 - MD^2 = AO^2 - OD^2" start={L(scene, 2, 0.6)} />
      <TexRow x={PX} y={420} tex="OD = OP" start={L(scene, 3, 0.1)} />
      <TexRow x={PX} y={520} tex="AO^2 - OP^2 = AP^2" start={L(scene, 3, 0.45)} />
      <Card x={PX} y={650} w={560} size={60} start={0} color={C.violet}><span style={{ whiteSpace: 'nowrap' }}>AX · AD = AP²</span></Card>
      <Chip x={PX + 590} y={655} start={L(scene, 3, 0.8)} color={C.green} solid size={56}>✓</Chip>
      {void X}
    </>
  );
};

// ============================================================ sol2-use
export const Sol2Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gone = L(scene, 4, 0);
  const p2 = L(scene, 2, 0);
  const glow = pulse(f, L(scene, 4, 0.45), 60);
  const U = 64, bx = PX, by = 740;
  const o = ease(f, L(scene, 4, 0.1), 12);
  return (
    <>
      <Fig2 s={(m) => <Pieces m={m} start={0} glowD={f > L(scene, 4, 0.4) ? glow : 0} />} />
      <TexRow x={PX} y={90} tex="AX \cdot 2\sqrt{10} = 4^2 = 16" start={L(scene, 0, 0.35)} end={p2} size={54} />
      <TexRow x={PX} y={190} tex="AX = \dfrac{16}{2\sqrt{10}} = \dfrac{8}{\sqrt{10}}" start={L(scene, 1, 0.2)} end={p2} size={54} />
      <TexRow x={PX} y={355} tex="= \dfrac{8\sqrt{10}}{10} = \dfrac{4\sqrt{10}}{5}" start={L(scene, 1, 0.6)} end={p2} size={54} />
      <TexRow x={PX} y={100} tex="AX = \dfrac{4\sqrt{10}}{5}" start={p2} end={gone} size={54} />
      <TexRow x={PX} y={265} tex="AD = 2\sqrt{10} = \dfrac{10\sqrt{10}}{5}" start={L(scene, 2, 0.45)} end={gone} size={54} />
      <TexRow x={PX} y={430} tex="XD = \dfrac{10\sqrt{10}}{5} - \dfrac{4\sqrt{10}}{5} = \dfrac{6\sqrt{10}}{5}" start={L(scene, 3, 0.3)} size={54} color="#16a34a" />
      <Reveal x={1650} y={470} w={150} text="✓" size={72} start={L(scene, 3, 0.85)} chimeAt={at(scene, 3, 1) - 12} />
      {o > 0 && (
        <Svg o={o}>
          <rect x={bx} y={by} width={4 * U} height={60} rx={14} fill={PURPLE} />
          <rect x={bx + 4 * U + 6} y={by} width={6 * U} height={60} rx={14} fill={GREEN} stroke={GREEN} strokeWidth={6 * glow} />
          <text x={bx + 2 * U} y={by + 32} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill="#fff">AX</text>
          <text x={bx + 4 * U + 6 + 3 * U} y={by + 32} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill="#fff">XD</text>
          <text x={bx + 10 * U + 40} y={by + 32} dominantBaseline="central" fontSize={52} fontWeight={900} fill={C.ink}>4 : 6</text>
        </Svg>
      )}
      <Chip x={PX} y={110} start={L(scene, 5, 0.25)} color={C.violet} solid size={50}>tangent + line from the same point</Chip>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, j: number) => ease(f, L(scene, i, 0), 8) * (1 - ease(f, L(scene, j, 0) - 6, 8));
  const e = (i: number) => L(scene, i + 1, 0) - 4;
  const e3 = 1e9;
  const gA = w(0, 1), gE = w(1, 2), gB = w(2, 3), gD = f >= L(scene, 3, 0) ? 1 : 0;
  void gD;
  const mm: XY = [1, 3];
  return (
    <>
      <FigSvg cw={680}>
        <Base m={ZOOM} rt={0} />
        <Corners m={ZOOM} b={false} />
        <Tx m={ZOOM} p={G.D} dy={44} start={0}>D</Tx>
        <Ln m={ZOOM} a={G.A} b={G.X} color={RED} w={30} start={0} op={0.35 * gA + 0.35 * gE} />
        <Ln m={ZOOM} a={G.X} b={G.D} color={RED} w={30} start={0} op={0.35 * gE} />
        <Pieces m={ZOOM} start={0} />
        <Dt m={ZOOM} p={G.X} color={C.ink} start={0} />
        <Tx m={ZOOM} p={G.X} dx={-38} dy={-6} start={0}>X</Tx>
        <Dt m={ZOOM} p={mm} color={RED} start={L(scene, 2, 0.45)} r={11} />
        <Tx m={ZOOM} p={mm} dx={26} dy={-8} start={L(scene, 2, 0.5)} color={RED} anchor="start" size={48}>middle</Tx>
      </FigSvg>
      <Chip x={PX} y={90} start={L(scene, 0, 0)} end={e(0)} color={RED} solid size={56}>A · AX</Chip>
      <TexRow x={PX} y={210} tex="\dfrac{4\sqrt{10}}{5} = AX" start={L(scene, 0, 0.45)} end={e(0)} />
      <Chip x={PX} y={90} start={L(scene, 1, 0)} end={e(1)} color={RED} solid size={56}>E · the whole AD</Chip>
      <TexRow x={PX} y={210} tex="2\sqrt{10} = AD" start={L(scene, 1, 0.45)} end={e(1)} />
      <Chip x={PX} y={90} start={L(scene, 2, 0)} end={e(2)} color={RED} solid size={56}>B · half of AD</Chip>
      <TexRow x={PX} y={210} tex="\dfrac{1}{2} \cdot 2\sqrt{10} = \sqrt{10}" start={L(scene, 2, 0.3)} end={e(2)} />
      <Chip x={PX} y={380} start={L(scene, 2, 0.65)} end={e(2)} color={RED} size={52}>X is not the midpoint</Chip>
      <Chip x={PX} y={90} start={L(scene, 3, 0)} end={e3} color={RED} solid size={56}>D · lost the 2</Chip>
      <TexRow x={PX} y={210} tex="\dfrac{16}{\sqrt{10}} = \dfrac{8\sqrt{10}}{5}" start={L(scene, 3, 0.45)} end={e3} />
      <TexRow x={PX} y={410} tex="\text{should be } \dfrac{16}{\color{#ef4343}{2}\sqrt{10}}" start={L(scene, 3, 0.7)} end={e3} />
    </>
  );
};
