import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { F, mix, R_CUTS, R_H, R_LEFTS, R_TILES2, R_TILES3, R_W, RectFig, type TileSet } from './fig';
import { AMB, BLU, CEq, Eq, GRN, Mk, Say, Tag, VIO, rv, tA, tB, tG, tL, tR } from './parts';

const NEVER = [1e9, 1e9, 1e9, 1e9];
const DONE = [-1000, -1000, -1000, -1000];
const G = (s: string) => <span style={{ color: GRN }}>{s}</span>;

/** Centred row of separately timed tokens. */
type Tk = { tex: string; show: number };
const CTok: React.FC<{ y: number; toks: Tk[]; size: number }> = ({ y, toks, size }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', gap: 6, whiteSpace: 'nowrap' }}>
      {toks.map((t, i) => {
        const p = F(f, t.show, 10);
        return (
          <span key={i} style={{ display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
            <Tex tex={t.tex} size={size} />
          </span>
        );
      })}
    </div>
  );
};

// =====================================================================================
export const Intro: SceneComponent = ({ scene }) => {
  const cutAt = [at(scene, 0, 0.36), at(scene, 0, 0.5), at(scene, 0, 0.62), at(scene, 0, 0.82)];
  return (
    <>
      <Stage>
        <RectFig ox={120} oy={320} k={40} w={21} h={6} cuts={R_CUTS} cutAt={cutAt} lift={40} glow={at(scene, 1, 0.15)} wl={R_W} hl={R_H} hlFade={cutAt[3]} lefts={R_LEFTS} />
      </Stage>
      <Say x={120} y={125} start={at(scene, 2, 0.15)} size={96} weight={900} w={1500}>
        {G('GCD')} by cutting squares
      </Say>
      <Eq x={1060} y={430} start={at(scene, 1, 0.35)} tex={`${tG()}(21, 6) = ${tG('3')}`} size={92} />
    </>
  );
};

// =====================================================================================
export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh = F(f, 0, 24);
  const k = 40 - 16 * sh;
  const oy = 320 + 70 * sh;
  const out3 = at(scene, 3, 0);
  const leaf = (x: number, y: number, o: number) => (
    <g key={`${x}-${y}`} opacity={o}>
      <circle cx={x} cy={y} r={42} fill={C.card} stroke={C.line} strokeWidth={5} />
      <text x={x} y={y + 2} textAnchor="middle" dominantBaseline="central" fontSize={52} fontWeight={900} fill={C.muted}>?</text>
    </g>
  );
  const l1 = F(f, at(scene, 3, 0.1), 10);
  const l2 = F(f, at(scene, 3, 0.2), 10);
  const l3 = F(f, at(scene, 3, 0.3), 10);
  const edge = (x1: number, y1: number, x2: number, y2: number, o: number) => <line key={`${x1}${y1}${x2}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.line} strokeWidth={5} opacity={o} />;
  return (
    <>
      <Stage>
        <RectFig ox={120} oy={oy} k={k} w={21} h={6} cuts={R_CUTS} cutAt={NEVER} wl={{ ...R_W }} hl={R_H} lefts={R_LEFTS} labSize={44} />
        {edge(1450, 250, 1330, 380, l1)}
        {edge(1450, 250, 1570, 380, l1)}
        {edge(1330, 380, 1260, 510, l2)}
        {edge(1330, 380, 1400, 510, l2)}
        {edge(1570, 380, 1520, 510, l2)}
        {edge(1570, 380, 1640, 510, l2)}
        {leaf(1450, 250, F(f, out3, 12))}
        {[1330, 1570].map((x) => leaf(x, 380, l1))}
        {[1260, 1400, 1520, 1640].map((x) => leaf(x, 510, l2))}
      </Stage>
      <Say x={120} y={160} start={at(scene, 0, 0.3)} out={out3} size={60} weight={900} w={1500}>
        {G('GCD')} = greatest common divisor
      </Say>
      <Say x={120} y={250} start={at(scene, 0, 0.62)} out={out3} size={46} weight={700} w={1500} color={C.muted}>
        the biggest number dividing both
      </Say>
      <Tag x={1250} y={160} start={at(scene, 1, 0.55)} out={out3} color={VIO} size={44}>shows up on the AMC 10</Tag>
      <Eq x={760} y={400} start={at(scene, 2, 0.3)} out={out3} tex={`${tG()} \\times ${tL()} = ${tA()} \\times ${tB()}`} size={76} />
      <Tag x={760} y={520} start={at(scene, 2, 0.55)} out={out3} color={VIO} size={44}>partner rule</Tag>
      <Tag x={1230} y={620} start={at(scene, 3, 0.15)} color={C.muted} size={46}>primes: slow</Tag>
      <Tag x={1180} y={730} start={at(scene, 3, 0.6)} color={GRN} size={46}>Euclid: subtract!</Tag>
    </>
  );
};

// =====================================================================================
export const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const toks: Tk[] = [
    { tex: `${tG()}(`, show: at(scene, 0, 0.3) },
    { tex: tA(), show: at(scene, 0, 0.4) },
    { tex: ',', show: at(scene, 0, 0.45) },
    { tex: tB(), show: at(scene, 0, 0.5) },
    { tex: ')', show: at(scene, 0, 0.55) },
    { tex: '=', show: at(scene, 0, 0.6) },
    { tex: `${tG()}(`, show: at(scene, 0, 0.66) },
    { tex: tR('a - b'), show: at(scene, 0, 0.78) },
    { tex: ',', show: at(scene, 0, 0.88) },
    { tex: tB(), show: at(scene, 0, 0.92) },
    { tex: ')', show: at(scene, 0, 0.96) },
  ];
  void f;
  return (
    <>
      <CTok y={230} toks={toks} size={104} />
      <Tag x={760} y={392} start={at(scene, 0, 0.04)} color={BLU} size={44}>a bigger than b</Tag>
      <CEq y={480} start={at(scene, 1, 0.3)} tex={`${tG()}(21, 6) = ${rv(f, at(scene, 1, 0.8), '#0cc281', '3')}`} size={72} />
      <CEq y={562} start={at(scene, 2, 0.1)} tex={`21 - 6 = ${rv(f, at(scene, 2, 0.28), '#7b61ff', '15')}`} size={72} />
      <CEq y={644} start={at(scene, 2, 0.45)} tex={`${tG()}(${tR('15')}, 6) = ${rv(f, at(scene, 2, 0.8), '#0cc281', '3')}`} size={72} />
      <Mk x={1300} y={658} ok start={at(scene, 2, 0.85)} />
      <Tag x={430} y={745} start={at(scene, 3, 0.3)} color={VIO} size={44}>positive whole numbers · bigger − smaller</Tag>
    </>
  );
};

// =====================================================================================
const OX = 120;
const OY = 320;
const KK = 40;
const PX = 1020;
const PXC = 1075;
const px = (u: number, v: number): [number, number] => [OX + u * KK, OY + v * KK];

export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t3a = at(scene, 1, 0.05);
  const out3a = at(scene, 2, 0);
  const t2 = at(scene, 2, 0.04);
  const t3b = at(scene, 3, 0.0);
  const cut1 = at(scene, 3, 0.5);
  const sets: TileSet[] = [
    { tiles: R_TILES3, at: t3a, step: 3, out: out3a },
    { tiles: R_TILES2.slice(0, 10), at: t2, step: 5, dashed: true, slide: true, out: t3b },
    { tiles: R_TILES2.slice(10), at: at(scene, 2, 0.4), step: 1, dashed: true, out: t3b },
    { tiles: R_TILES3, at: t3b, step: 2, pulse: [at(scene, 4, 0.3), at(scene, 4, 0.9)] },
  ];
  const strip = F(f, at(scene, 2, 0.62), 8) * (1 - F(f, t3b, 10));
  const flash = 0.5 + 0.5 * Math.sin(((f - at(scene, 2, 0.62)) / 30) * Math.PI * 4);
  const outA = at(scene, 3, 0.0);
  const outB = 1e9;
  const d = tG('d');
  return (
    <>
      <Stage>
        <RectFig ox={OX} oy={OY} k={KK} w={21} h={6} cuts={R_CUTS} cutAt={[cut1, 1e9, 1e9, 1e9]} lift={40} tileSets={sets} wl={R_W} hl={R_H} lefts={R_LEFTS} />
        {strip > 0 && <rect x={px(20, 0)[0]} y={OY} width={KK} height={6 * KK} fill={`rgba(239,67,67,${0.25 + 0.3 * flash})`} stroke={C.red} strokeWidth={4} opacity={strip} />}
      </Stage>
      <Eq x={PX} y={300} start={at(scene, 0, 0.3)} out={outA} tex={`${d} \\times ${d}\\text{ tiles fill it exactly}`} size={50} />
      <Eq x={PX} y={375} start={at(scene, 0, 0.62)} out={outA} tex={`\\Longleftrightarrow ${d}\\text{ divides both sides}`} size={50} />
      <Eq x={PX} y={500} start={at(scene, 1, 0.45)} out={outA} tex={`21 \\div ${tG('3')} = ${tG('7')}`} size={56} />
      <Eq x={PX} y={590} start={at(scene, 1, 0.78)} out={outA} tex={`6 \\div 3 = ${tG('2')}`} size={56} />
      <Tag x={PX} y={700} start={at(scene, 2, 0.62)} out={outA} color={C.red} size={44}>21 is odd ✗</Tag>
      {/* 6 x 6 square tag */}
      <Say x={OX} y={205} start={cut1 + 10} out={at(scene, 5, 0)} size={44} weight={900} w={240} align="left" color={VIO}>6 × 6</Say>
      <Eq x={PX} y={300} start={at(scene, 5, 0.1)} out={outB} tex={`${d}\\text{ divides }21\\text{ and }6`} size={50} />
      <Eq x={PX} y={375} start={at(scene, 5, 0.5)} out={outB} tex={`\\Rightarrow ${d}\\text{ divides }21 - 6 = ${rv(f, at(scene, 5, 0.9), '#7b61ff', '15')}`} size={50} />
      <Eq x={PX} y={470} start={at(scene, 6, 0.1)} tex={`${d}\\text{ divides }15\\text{ and }6`} size={50} />
      <Eq x={PX} y={545} start={at(scene, 6, 0.45)} tex={`\\Rightarrow ${d}\\text{ divides }15 + 6 = ${rv(f, at(scene, 6, 0.85), '#3c83f6', '21')}`} size={50} />
      <Eq x={PX} y={650} start={at(scene, 7, 0.15)} tex={`${tG()}(21, 6) = ${tG()}(${tR('15')}, 6)`} size={52} bg />
      <Tag x={PX} y={760} start={at(scene, 7, 0.45)} color={GRN} size={34}>same common divisors → same greatest</Tag>
    </>
  );
};

// =====================================================================================
const CH = [300, 365, 430, 495, 560];
export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c2 = at(scene, 0, 0.5);
  const c3 = at(scene, 0, 0.82);
  const c4 = at(scene, 1, 0.62);
  const glow = at(scene, 3, 0.0);
  const green = F(f, at(scene, 3, 0.65), 14);
  const dim = F(f, at(scene, 4, 0.0), 12);
  const dimO = 1 - 0.65 * dim;
  const ink = mix(C.ink, '#0cc281', green);
  const rst = at(scene, 7, 0.0);
  const outAll = at(scene, 6, 0.0);
  const bd = (i: number, cx: number) => {
    const a = F(f, at(scene, 4, 0.2 + i * 0.17), 8);
    if (a <= 0) return null;
    return (
      <g key={i} opacity={a * (1 - F(f, at(scene, 5, 0.0), 10))}>
        <circle cx={cx} cy={300} r={32} fill={VIO} />
        <text x={cx} y={302} textAnchor="middle" dominantBaseline="central" fontSize={42} fontWeight={900} fill="#fff">{i + 1}</text>
      </g>
    );
  };
  const arc = F(f, at(scene, 5, 0.3), 16);
  const rowOut = (o: number) => o * (1 - F(f, outAll, 10));
  const sets: TileSet[] = [{ tiles: R_TILES3, at: at(scene, 7, 0.18), step: 3 }];
  return (
    <>
      <Stage>
        <RectFig ox={OX} oy={OY} k={KK} w={21} h={6} cuts={R_CUTS} cutAt={[-1000, c2, c3, c4]} lift={40} glow={glow} restoreAt={rst} tileSets={sets} wl={R_W} hl={R_H} hlFade={c4} lefts={R_LEFTS} />
        {bd(0, 240)}
        {bd(1, 480)}
        {bd(2, 720)}
        {arc > 0 && (
          <g opacity={arc * (1 - F(f, outAll, 10))} fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
            <path d="M 1770 345 C 1900 380, 1900 620, 1840 745" strokeDasharray="1200" strokeDashoffset={1200 * (1 - arc)} />
            <path d="M 1884 706 L 1840 748 L 1822 690" opacity={F(f, at(scene, 5, 0.3) + 14, 4)} />
          </g>
        )}
        <g opacity={F(f, at(scene, 1, 0.1), 10) * (1 - F(f, at(scene, 2, 0.3), 10))}>
          <line x1={980} y1={320} x2={980} y2={560} stroke={AMB} strokeWidth={6} strokeLinecap="round" />
          <text x={1004} y={440} fontSize={56} fontWeight={900} fill={AMB} dominantBaseline="central">6</text>
        </g>
      </Stage>
      <Eq x={PXC} y={CH[0]} start={-100} out={outAll} color={ink} tex={`${tG()}(21, 6) = ${tG()}(15, 6)`} size={48} />
      <div style={{ opacity: rowOut(dimO) }}>
        <Eq x={PXC} y={CH[1]} start={at(scene, 0, 0.5)} color={ink} tex={`= ${tG()}(9, 6)`} size={48} />
        <Eq x={PXC} y={CH[2]} start={at(scene, 0, 0.85)} color={ink} tex={`= ${tG()}(3, 6)`} size={48} />
        <Eq x={PXC} y={CH[3]} start={at(scene, 2, 0.15)} color={ink} tex={`= ${tG()}(3, 3)`} size={48} />
        <Eq x={PXC} y={CH[4]} start={at(scene, 3, 0.45)} color={ink} tex={`= ${tG('3')}`} size={52} />
      </div>
      <Tag x={PXC} y={650} start={at(scene, 1, 0.1)} out={at(scene, 2, 0)} color={AMB} size={44}>6 is the long side</Tag>
      <Eq x={PXC} y={650} start={at(scene, 4, 0.55)} out={outAll} tex={`21 = 3 \\times 6 + ${rv(f, at(scene, 4, 0.9), '#7b61ff', '3')}`} size={56} />
      <Eq x={PXC} y={740} start={at(scene, 5, 0.5)} out={outAll} tex={`${tG()}(21, 6) = ${tG()}(6, ${tR('3')})`} size={56} />
      <Say x={PXC} y={330} start={at(scene, 6, 0.1)} size={80} weight={900} w={860} color={GRN}>Euclidean algorithm</Say>
      <Say x={PXC} y={470} start={at(scene, 7, 0.3)} size={50} weight={900} w={860} color={GRN}>cutting squares never changes</Say>
      <Say x={PXC} y={540} start={at(scene, 7, 0.5)} size={50} weight={900} w={860} color={GRN}>which tiles fit</Say>
    </>
  );
};
void [ease];
