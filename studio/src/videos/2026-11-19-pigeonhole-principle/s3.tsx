import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { AMB, Arrow, BLU, BLU_D, Chime, ChoiceRow, Cross, Eq, EqSplit, F, FORMULA_TEX, FigBoxes, GRN, GRN_D, Kid, QCard, Say, TICK, Tag, VIO, Mk, cl, pulse, slotPos, tK, tM, win, type Choice } from './parts';

// ---------- tiles ----------
const Tile: React.FC<{ x: number; y: number; n: number; fill?: string; stroke?: string; ink?: string; o?: number; ring?: string }> = ({ x, y, n, fill = '#fff', stroke = C.line, ink = C.ink, o = 1, ring }) => (
  <g opacity={o}>
    {ring && <rect x={x - 43} y={y - 43} width={86} height={86} rx={16} fill="none" stroke={ring} strokeWidth={6} />}
    <rect x={x - 38} y={y - 38} width={76} height={76} rx={13} fill={fill} stroke={stroke} strokeWidth={4} />
    <text x={x} y={y + 2} fontFamily={NUNITO} fontWeight={800} fontSize={42} fill={ink} textAnchor="middle" dominantBaseline="central">
      {n}
    </text>
  </g>
);

const STRIP_Y = 680;
const stripC = (n: number): [number, number] => [105 + 86 * (n - 1) + 38, STRIP_Y + 38];
const CH3 = ['11', '13', '14', '15', '16'];
const Q3 = 'Different whole numbers are chosen from 1 to 20. What is the fewest numbers that must be chosen to be sure that one of them is exactly twice another?';

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const items: Choice[] = CH3.map((c, i) => ({ label: c, start: at(scene, 2, 0.3 + 0.13 * i) }));
  return (
    <>
      <QCard x={160} y={190} w={1600} size={52} pad="30px 44px" o={F(f, at(scene, 0, 0.15), 12)}>{Q3}</QCard>
      <ChoiceRow x={160} y={490} items={items} size={56} />
      <Stage>
        {range(20).map((i) => {
          const [x, y] = stripC(i + 1);
          return <Tile key={i} x={x} y={y} n={i + 1} o={F(f, at(scene, 1, 0.3 + 0.02 * i), 8)} />;
        })}
      </Stage>
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={150} w={1200} size={44} pad="26px 36px">{Q3}</QCard>
    <ChoiceRow x={100} y={500} items={CH3.map((c) => ({ label: c, start: 0 }))} size={50} gap={14} />
    <Countdown scene={scene} seconds={5} x={1560} y={390} tick={TICK} />
    <Stage>
      {range(20).map((i) => {
        const [x, y] = stripC(i + 1);
        return <Tile key={i} x={x} y={y} n={i + 1} />;
      })}
    </Stage>
  </>
);

// =====================================================================================
export const PAIRS: [number, number][] = [[1, 2], [3, 6], [4, 8], [5, 10], [7, 14], [9, 18]];
export const SINGLES = [11, 12, 13, 15, 16, 17, 19, 20];
const PB = (i: number) => ({ l: 115 + 290 * i, t: 250 });
const pairSlot = (i: number, s: number): [number, number] => [PB(i).l + 70 + 100 * s, PB(i).t + 80];
const SB = (j: number) => ({ l: 220 + 190 * j, t: 440 });
const singleSlot = (j: number): [number, number] => [SB(j).l + 75, SB(j).t + 70];
const SAFE = [1, 3, 4, 5, 7, 9];

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tChk = L(10, 0);
  // box draw times
  const pbT = [L(1, 0.02), L(1, 0.14), L(1, 0.26), L(2, 0.0), L(2, 0.05), L(2, 0.1)];
  const pairT = [L(1, 0.42), L(1, 0.6), L(1, 0.78), L(2, 0.14), L(2, 0.42), L(2, 0.66)];
  const sbT = (j: number) => L(3, 0.0 + 0.012 * j);
  const singleT = (j: number) => L(3, 0.14 + 0.1 * j);
  const FL = 24;
  // tile destinations
  const dest = (n: number): { to: [number, number]; t: number } => {
    const p = PAIRS.findIndex((pr) => pr.includes(n));
    if (p >= 0) return { to: pairSlot(p, PAIRS[p][0] === n ? 0 : 1), t: pairT[p] };
    const j = SINGLES.indexOf(n);
    return { to: singleSlot(j), t: singleT(j) };
  };
  // worst case: picks
  const pickT = (n: number): number => {
    const si = SAFE.indexOf(n);
    if (si >= 0) return L(8, 0.1 + 0.07 * si);
    const j = SINGLES.indexOf(n);
    return L(8, 0.55 + 0.045 * j);
  };
  const isPick = (n: number) => SAFE.includes(n) || SINGLES.includes(n);
  const picks = range(20).map((i) => i + 1).filter(isPick).filter((n) => f >= pickT(n)).length;
  const tDim = L(8, 0.52);
  const t15 = L(9, 0.45);
  const lit6 = F(f, t15, 8);
  const stripO = 1;
  void stripO;
  const tRing = L(6, 0.7);
  const ring = win(f, tRing, L(7, 0.0));
  const items: Choice[] = CH3.map((c, i) => ({ label: c, start: 0, right: i === 3 ? L(9, 0.84) : undefined, dim: i < 3 ? L(10, 0.1) : i === 4 ? L(13, 0.1) : undefined }));
  const fadeRows = 1 - F(f, tChk, 10);
  return (
    <>
      <QCard x={100} y={112} w={940} size={38} pad="8px 26px">Fewest picks to be sure one number is exactly twice another?</QCard>
      <ChoiceRow x={1090} y={120} items={items} size={42} gap={12} />
      <Stage>
        {/* pair boxes */}
        {PAIRS.map((_, i) => {
          const o = F(f, pbT[i], 10);
          if (o <= 0) return null;
          const { l, t } = PB(i);
          const rg = i === 0 ? ring : 0;
          return (
            <g key={i} opacity={o}>
              <rect x={l} y={t} width={240} height={140} rx={16} fill={C.violetSoft} stroke={VIO} strokeWidth={4} />
              <text x={l + 120} y={t + 22} fontFamily={NUNITO} fontWeight={900} fontSize={30} fill={VIO} textAnchor="middle" dominantBaseline="central">×2</text>
              {rg > 0 && <rect x={l - 8} y={t - 8} width={256} height={156} rx={22} fill="none" stroke={BLU} strokeWidth={8} opacity={rg} />}
            </g>
          );
        })}
        {SINGLES.map((_, j) => {
          const o = F(f, sbT(j), 10);
          if (o <= 0) return null;
          const { l, t } = SB(j);
          return <rect key={j} x={l} y={t} width={150} height={140} rx={16} fill={C.violetSoft} opacity={o} stroke={VIO} strokeWidth={4} />;
        })}
        {/* the 1..20 tiles */}
        {range(20).map((i) => {
          const n = i + 1;
          const [sx, sy] = stripC(n);
          const d = dest(n);
          const p = ease(f, d.t, FL);
          const x = sx + (d.to[0] - sx) * p;
          const y = sy + (d.to[1] - sy) * p;
          const moving = f >= d.t && f < d.t + FL;
          const leftover = SINGLES.includes(n) ? win(f, L(3, 0.0), d.t + 4) : 0;
          const picked = isPick(n) ? F(f, pickT(n), 8) : 0;
          const dimmed = isPick(n) ? 0 : F(f, tDim, 12);
          const is6 = n === 6;
          const lit = is6 ? lit6 : 0;
          const lit12 = (n === 1 || n === 2) && ring > 0;
          let fill = '#fff';
          let stroke = moving ? AMB : C.line;
          let ink = C.ink;
          if (picked > 0.5) {
            fill = GRN;
            stroke = GRN_D;
            ink = '#fff';
          }
          if (lit > 0.5) {
            fill = BLU;
            stroke = BLU_D;
            ink = '#fff';
          }
          if (leftover > 0.3) stroke = AMB;
          if (lit12) stroke = BLU;
          const o = 1 - 0.7 * dimmed * (lit > 0 ? 0 : 1);
          return <Tile key={n} x={x} y={y} n={n} fill={fill} stroke={stroke} ink={ink} o={o} ring={moving ? AMB : undefined} />;
        })}
        {/* L5 notes: halves are taken */}
        {[
          [1, 1],
          [4, 2],
          [7, 3],
        ].map(([j, p], k) => {
          const o = 0.55 * F(f, L(4, 0.55 + 0.1 * k), 10) * (1 - F(f, L(5, 0.0), 10) * 0.6);
          return <Arrow key={k} a={[singleSlot(j)[0], 436]} b={[pairSlot(p, 1)[0], 398]} color={AMB} o={o} w={5} />;
        })}
      </Stage>
      <Say x={960} y={330} w={1300} align="center" start={L(0, 0.35)} out={L(1, 0.0)} size={50} color={VIO} weight={900}>two in one box ⇒ a number and its double</Say>
      <Eq x={900} y={592} start={L(4, 0.2)} out={L(5, 0.4)} size={52} tex="\times 2 > 20" />
      <Tag x={1480} y={596} start={L(2, 0.88)} out={L(5, 0.3)} color={VIO} size={44}>6 pairs</Tag>
      <div style={{ opacity: fadeRows }}>
        <Eq x={120} y={596} start={L(5, 0.4)} size={60} tex={`6+8=14`} />
        <Tag x={520} y={606} start={L(5, 0.58)} color={VIO} size={46}>k = 14</Tag>
        <Tag x={760} y={606} start={L(5, 0.9)} color={AMB} size={46}>m = 2</Tag>
        <Eq x={120} y={690} start={L(6, 0.42)} size={60} tex={`${tK('14')}\\cdot 1${cl(BLU, '+1')}=15`} />
        <Eq x={800} y={690} start={tRing} out={L(7, 0.0)} size={56} tex="2=2\times 1" />
        <div style={{ opacity: F(f, L(7, 0.0), 6) * (1 - fadeRows) * 0 }} />
        <Tag x={800} y={694} start={L(7, 0.0)} out={L(9, 0.0)} color={GRN} size={40} outline>worst case: one per box</Tag>
        <Tag x={1300} y={606} start={L(8, 0.1)} color={GRN} size={46}>{picks} picks</Tag>
        <Eq x={800} y={680} start={L(9, 0.12)} size={56} tex="\text{no }x\text{ and }2x" />
        <Mk x={1230} y={692} ok start={L(9, 0.3)} />
        <Eq x={800} y={748} start={L(9, 0.58)} size={56} tex={`${cl(BLU, '6')}=2\\times 3`} />
        <Tag x={1450} y={700} start={L(9, 0.86)} color={C.green} size={60}>D  15</Tag>
      </div>
      <Chime at={L(9, 0.93)} />
      <Confetti x={1450} y={760} start={L(9, 0.9)} seed={11} />
      {/* checks */}
      <Eq x={120} y={596} start={L(10, 0.2)} size={56} tex="11,\ 13,\ 14<15" />
      <Eq x={120} y={680} start={L(11, 0.2)} size={52} tex="16>15" />
    </>
  );
};

// =====================================================================================
const SMALL = (tx: number, ty: number, k = 0.6) => `translate(${tx},${ty}) scale(${k}) translate(-120,-170)`;

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const T1 = win(f, 0, L(2, 0.0));
  const T3 = win(f, L(2, 0.0), undefined);
  // socks
  const SOCK: { c: string; n: number; y: number; lab: string }[] = [
    { c: '#e8607e', n: 7, y: 250, lab: '7 red' },
    { c: BLU, n: 5, y: 320, lab: '5 blue' },
    { c: GRN, n: 3, y: 390, lab: '3 green' },
  ];
  const sockO = F(f, L(2, 0.5), 12);
  const handT = [L(4, 0.35), L(4, 0.6)]; // red group, green group
  const blueT = L(5, 0.4);
  const handPos = (i: number): [number, number] => [170 + 56 * i, 560];
  const sockPos = (g: number, i: number): [number, number] => [170 + 60 * i, SOCK[g].y];
  const slide = (t: number, a: [number, number], b: [number, number]): [number, number] => {
    const p = ease(f, t, 24);
    return [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  };
  return (
    <>
      {/* ---------- trap 1 ---------- */}
      <div style={{ opacity: T1 }}>
        <Say x={120} y={124} w={1500} start={0} size={46} color={C.red} weight={900}>Trap 1: stopping at the worst case</Say>
        <Stage>
          <g transform={SMALL(120, 200, 0.78)}>
            <FigBoxes />
            {range(12).map((m) => (
              <Kid key={m} x={slotPos(m, 0)[0]} y={slotPos(m, 0)[1]} o={F(f, L(0, 0.35 + 0.025 * m), 8)} />
            ))}
          </g>
        </Stage>
        <Eq x={1040} y={240} start={L(0, 0.55)} size={52} tex="12\text{ kids}\to\text{all different}" />
        <Eq x={1040} y={300} start={L(1, 0.1)} size={46} tex="12=\text{worst case}\Rightarrow\text{one short}" />
        <Mk x={1790} y={310} ok={false} start={L(1, 0.3)} />
        <Tag x={1040} y={400} start={L(1, 0.65)} color={C.green} size={46}>worst case + 1</Tag>
      </div>
      {/* ---------- trap 2 ---------- */}
      <div style={{ opacity: T3 }}>
        <Say x={120} y={124} w={1500} start={L(2, 0)} size={46} color={C.red} weight={900}>Trap 2: wanting one particular hole</Say>
        <Stage>
          <g opacity={sockO}>
            <rect x={110} y={196} width={860} height={250} rx={26} fill="#fff" stroke={C.line} strokeWidth={5} />
          </g>
          {SOCK.map((g, gi) =>
            range(g.n).map((i) => {
              // hand copies: red + green slide, blue slide later
              const idxHand = gi === 0 ? i : gi === 2 ? 7 + i : 10 + i;
              const t = gi === 0 ? handT[0] : gi === 2 ? handT[1] : blueT;
              const hand = handPos(idxHand);
              const [x, y] = gi === 1 && i >= 2 ? sockPos(gi, i) : slide(t + i * 3, sockPos(gi, i), hand);
              const ghost = gi === 1 && i >= 2 ? 1 : 1;
              return <Kid key={`${gi}-${i}`} x={x} y={y} r={22} color={g.c} o={sockO * ghost} />;
            }),
          )}
          <g opacity={F(f, L(4, 0.2), 10)}>
            <rect x={110} y={500} width={860} height={120} rx={22} fill="none" stroke={C.muted} strokeWidth={4} strokeDasharray="14 10" />
          </g>
        </Stage>
        {SOCK.map((g) => (
          <Say key={g.lab} x={640} y={g.y - 26} w={320} start={L(2, 0.55)} size={40} color={C.ink}>{g.lab}</Say>
        ))}
        <Say x={140} y={636} w={300} start={L(4, 0.2)} size={36} color={C.muted}>hand</Say>
        <div style={{ position: 'relative' }}>
          <EqSplit x={1040} y={210} start={L(3, 0.62)} start2={L(3, 0.84)} size={62} left="3+1" right="=4" />
          <div style={{ position: 'absolute', left: 1284, top: 250, width: 62, height: 9, background: C.red, borderRadius: 4, opacity: F(f, L(5, 0.8), 8), transform: 'rotate(-38deg)' }} />
          <Mk x={1040} y={310} ok start={L(3, 0.86)} />
          <Say x={1110} y={314} w={600} start={L(3, 0.86)} size={44} color={C.green}>some color: any pair</Say>
          <Tag x={1040} y={440} start={L(4, 0.1)} color={AMB} size={44} outline>worst case</Tag>
          <Eq x={1040} y={540} start={L(5, 0.15)} size={62} tex="7+3=10" />
          <Eq x={1040} y={625} start={L(5, 0.6)} size={62} tex="10+2=12" />
        </div>
      </div>
    </>
  );
};

// =====================================================================================
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const p24 = F(f, L(1, 0.5), 10);
  return (
    <>
      <Stage>
        <g transform={SMALL(120, 200, 0.78)}>
          <FigBoxes amber={(m) => (m === 8 ? pulse(f, L(0, 0.3), 70) * (1 - p24) : 0)} />
          {range(12).map((m) => (
            <g key={m}>
              <Kid x={slotPos(m, 0)[0]} y={slotPos(m, 0)[1]} />
              <Kid x={slotPos(m, 1)[0]} y={slotPos(m, 1)[1]} />
            </g>
          ))}
          <Kid x={slotPos(8, 2)[0]} y={slotPos(8, 2)[1]} color={BLU} o={1 - p24} />
        </g>
      </Stage>
      <EqSplit x={1060} y={150} start={L(0, 0.5)} start2={L(0, 0.78)} size={72} left="\dfrac{25}{12}" right="=2\,\dfrac{1}{12}" />
      <Eq x={1060} y={395} start={L(1, 0.32)} size={72} tex={`\\lceil 2\\,\\dfrac{1}{12}\\rceil=${cl(AMB, '3')}`} />
      <Tag x={1620} y={430} start={L(1, 0.32)} color={AMB} size={40}>round UP</Tag>
      <Eq x={1060} y={620} start={L(1, 0.5)} size={64} tex="\dfrac{24}{12}=2" />
      <Tag x={1400} y={660} start={L(1, 0.8)} color={GRN} size={40}>promise: 2</Tag>
    </>
  );
};

// =====================================================================================
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 180, width: 1080, height: 250, background: C.card, borderRadius: 34, boxShadow: '0 10px 34px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: F(f, 4, 14) }}>
        <Tex tex={FORMULA_TEX} size={90} />
      </div>
      <Say x={120} y={452} w={1100} start={L(0, 0.5)} size={46} color={C.ink} weight={800}>fill every hole to <span style={{ color: AMB }}>m − 1</span>, then add <span style={{ color: BLU }}>one</span></Say>
      <Stage>
        <g transform={SMALL(1240, 200, 0.55)} opacity={F(f, 10, 12)}>
          <FigBoxes />
          {range(12).map((m) => (
            <Kid key={m} x={slotPos(m, 0)[0]} y={slotPos(m, 0)[1]} />
          ))}
          <Kid x={slotPos(2, 1)[0]} y={slotPos(2, 1)[1]} color={BLU} />
        </g>
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={150} cy={598 + 84 * i} r={20} fill={C.muted} opacity={F(f, L(1, 0.1 + 0.3 * i), 8)} />
        ))}
      </Stage>
      <Eq x={190} y={566} start={L(1, 0.1)} size={54} tex="\text{ones digits: }10\cdot 1+1=11" />
      <Eq x={190} y={650} start={L(1, 0.4)} size={54} tex="\text{dice sums: }11\cdot 2+1=23" />
      <Eq x={190} y={734} start={L(1, 0.7)} size={54} tex="\text{doubles: }14\text{ boxes}\to 15" />
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

void [AMB, tM, Cross, Chime];
