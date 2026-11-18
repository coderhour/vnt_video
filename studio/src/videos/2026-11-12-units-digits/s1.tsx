import { useCurrentFrame } from 'remotion';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { AMB, BLU, Chip, Eq, F, FRow, Fly, GRN, Mk, Ring, Say, Tag, Tick, VIO, Wheel, fcx, pulse, tB, tE, tR, type FT, type Hop } from './parts';

const WC: [number, number] = [1340, 440];
const RC: [number, number] = [1380, 430];

// =====================================================================================
export const Intro: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Wheel cx={WC[0]} cy={WC[1]} hops={[{ t: -5, spot: 0 }]} />
    </Stage>
    <Eq x={90} y={440} start={-40} size={62} tex={`\\text{Monday} + ${tE('100')}\\text{ days} = \\;?`} />
    <Say x={90} y={120} start={at(scene, 1, 0.0)} size={96} weight={900} w={800}>
      Units Digits
      <br />
      <span style={{ color: GRN }}>&amp; Cycles</span>
    </Say>
  </>
);

// =====================================================================================
const rowSize = 72;
const rowToks = (i: number): FT[] => {
  const v = 7 ** (i + 1);
  const s = String(v);
  return [
    { tex: '7', color: VIO },
    { tex: String(i + 1), color: AMB, sz: 0.62, dy: -rowSize * 0.28, w: rowSize * 0.32 },
    { tex: '=', w: rowSize * 1.2 },
    { tex: '\\;', n: 5 - s.length },
    ...(s.length > 1 ? [{ tex: s.slice(0, -1), n: s.length - 1, color: C.muted } as FT] : []),
    { tex: s.slice(-1), color: GRN, box: GRN },
  ];
};
const RY = (i: number) => 200 + i * 90;
const RX = 200;
const boxC = (i: number): [number, number] => {
  const t = rowToks(i);
  return [fcx(RX, rowSize, t, t.length - 1), RY(i) + (rowSize * 1.35) / 2];
};

export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = F(f, at(scene, 3, 0.5), 24);
  const wcx = WC[0] + (1700 - WC[0]) * s;
  const wcy = WC[1] + (215 - WC[1]) * s;
  const wk = 1 - 0.6 * s;
  const gone = at(scene, 3, 0.55);
  // wheel glow: L1 once round; L8 again together with the ring
  const wg = Array.from({ length: 7 }, (_, i) => {
    const a = at(scene, 0, 0.14 + i * 0.1);
    const b = at(scene, 7, 0.25 + i * 0.1);
    return Math.max(pulse(f, a, a + 12), pulse(f, b, b + 12));
  });
  const lap = at(scene, 2, 0.06);
  const wh: Hop[] = [{ t: -10, spot: 0 }, ...[1, 2, 3, 4, 5, 6, 0].map((sp, i) => ({ t: lap + i * 2, spot: sp })), { t: at(scene, 2, 0.62), spot: 1 }, { t: at(scene, 2, 0.8), spot: 2 }];
  const done = F(f, at(scene, 2, 0.8), 8);
  const ringO = F(f, at(scene, 5, 0.0), 10);
  const rg = [0, 1, 2, 3].map((i) => pulse(f, at(scene, 7, 0.3 + i * 0.12), at(scene, 7, 0.3 + i * 0.12) + 14));
  const flyT = [0.5, 0.62, 0.74, 0.86].map((t) => at(scene, 5, t));
  const shows = [0, 1, 2, 3].map((i) => F(f, flyT[i] + 20, 8));
  const a5 = at(scene, 6, 0.72);
  const show = [Math.max(shows[0], F(f, a5 + 20, 8)), shows[1], shows[2], shows[3]];
  const flash = pulse(f, a5 + 20, a5 + 40);
  const rowT = [0.15, 0.38, 0.55, 0.78].map((t) => at(scene, 4, t));
  const pz = pulse(f, at(scene, 3, 0.05), at(scene, 3, 0.35));
  const sz = 62;
  const dv = (w: number): number => w * sz;
  const divToks: FT[] = [
    { tex: '100', n: 3, color: AMB },
    { tex: '\\div', w: dv(1.5) },
    { tex: '7', color: BLU },
    { tex: '=', w: dv(1.5) },
    { tex: '14', n: 2 },
    { tex: '\\text{ R }', w: dv(1.9) },
    { tex: '2', color: BLU, box: pz > 0.3 ? BLU : undefined },
  ].map((t) => ({ ...t, show: F(f, at(scene, 1, 0.5), 10) }));
  return (
    <>
      <Tick at={at(scene, 2, 0.62)} />
      <Tick at={at(scene, 2, 0.8)} />
      <Stage>
        <Wheel cx={wcx} cy={wcy} k={wk} hops={wh} glow={wg} done={done} today={1 - s} />
        <Ring cx={RC[0]} cy={RC[1]} digits={[7, 9, 3, 1]} show={show} o={ringO} glow={rg} flash={flash} />
        {[0, 1, 2, 3].map((i) => {
          const b = boxC(i);
          const p = pulse(f, flyT[i] - 6, flyT[i] + 10);
          return p > 0.01 ? <rect key={i} x={b[0] - 30} y={b[1] - 40} width={60} height={80} rx={14} fill="none" stroke={GRN} strokeWidth={4 + 10 * p} opacity={p} /> : null;
        })}
      </Stage>
      {/* left, L1-L3: the question row from the intro, the title, then the division */}
      <Eq x={90} y={440} start={-40} out={gone} size={62} tex={`\\text{Monday} + ${tE('100')}\\text{ days} = \\;?`} />
      <Say x={90} y={120} start={-40} out={gone} size={96} weight={900} w={800}>
        Units Digits
        <br />
        <span style={{ color: GRN }}>&amp; Cycles</span>
      </Say>
      <FRow x={90} y={570} size={sz} toks={divToks} out={gone} />
      <Chip x={wcx} y={wcy} start={at(scene, 0, 0.1)} out={at(scene, 2, 0.0)} color={BLU} size={56}>
        7 days
      </Chip>
      <Chip x={wcx} y={wcy} start={at(scene, 2, 0.0)} out={gone} color={C.ink} size={64}>
        ×14
      </Chip>
      <Say x={1453} y={560} w={420} start={at(scene, 2, 0.84)} out={gone} size={54} color={GRN} weight={900}>
        Wednesday!
      </Say>
      {/* L4: the pill, then Figure P */}
      <Tag x={90} y={118} start={at(scene, 3, 0.55)} out={at(scene, 4, 0.0)} color={C.ink} size={42}>
        shows up again and again on the AMC 8
      </Tag>
      <>
        {[0, 1, 2, 3, 4].map((i) => (
          <FRow key={i} x={RX} y={RY(i)} size={rowSize} toks={rowToks(i).map((t) => ({ ...t, show: F(f, i < 4 ? rowT[i] : at(scene, 6, 0.3), 10) }))} />
        ))}
      </>
      {flyT.map((t, i) => (
        <Fly key={i} from={boxC(i)} to={[ringXY(i)[0], ringXY(i)[1]]} t0={t} d={20} text={String([7, 9, 3, 1][i])} size={80} />
      ))}
      <Fly from={boxC(4)} to={[ringXY(0)[0], ringXY(0)[1]]} t0={a5} d={20} text="7" size={80} />
      <Chip x={RC[0]} y={RC[1]} start={a5 + 22} out={at(scene, 7, 0.0)} color={GRN} size={50}>
        again!
      </Chip>
    </>
  );
};
const ringXY = (i: number): [number, number] => [RC[0] + 210 * Math.sin((i * Math.PI) / 2), RC[1] - 210 * Math.cos((i * Math.PI) / 2)];

// =====================================================================================
export const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rt = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const glow = [0, 1, 2, 3].map((i) => pulse(f, at(scene, 0, 0.62 + i * 0.08), at(scene, 0, 0.62 + i * 0.08) + 14));
  const tags = [
    { text: 'R 1', o: rt(2, 0.15) },
    { text: 'R 2', o: rt(2, 0.4) },
    { text: 'R 3', o: rt(2, 0.62) },
    { text: 'R 0', o: rt(3, 0.12), red: true },
  ];
  const l7 = at(scene, 5, 0.0);
  const hop: Hop[] | undefined = f < l7 ? [{ t: at(scene, 4, 0.45), spot: 0 }] : undefined;
  const lastTok: FT[] = [
    { tex: '7', color: VIO },
    { tex: '5', color: AMB, sz: 0.62, dy: -64 * 0.28, w: 64 * 0.32 },
    { tex: '=', w: 64 * 1.2 },
    { tex: '1680', n: 4, color: C.muted },
    { tex: '7', color: GRN, box: GRN },
  ];
  const x7 = fcx(80, 64, lastTok, 4);
  const cyc = [2, 4, 8, 6];
  return (
    <>
      <Stage>
        <Ring cx={RC[0]} cy={RC[1]} digits={[7, 9, 3, 1]} lab={1} tags={tags} glow={glow} hops={hop} />
        {/* ghost arrow 4th -> 1st, struck */}
        {rt(3, 0.5) > 0.01 && (
          <g opacity={rt(3, 0.5)}>
            <path d="M 1183 358 A 210 210 0 0 1 1308 233" fill="none" stroke={C.red} strokeWidth={6} strokeDasharray="12 9" strokeLinecap="round" />
            <g stroke={C.red} strokeWidth={10} strokeLinecap="round">
              <line x1={1214} y1={264} x2={1250} y2={300} />
              <line x1={1250} y1={264} x2={1214} y2={300} />
            </g>
          </g>
        )}
        {/* L7: two's cycle inset */}
        {cyc.map((d, i) => (
          <g key={i} opacity={rt(5, 0.4 + i * 0.03)}>
            <circle cx={355 + i * 110} cy={662} r={45} fill="#fff" stroke={GRN} strokeWidth={4} />
            <text x={355 + i * 110} y={662} fontSize={56} fontWeight={900} fill={GRN} textAnchor="middle" dominantBaseline="central">
              {d}
            </text>
          </g>
        ))}
      </Stage>
      <Eq x={80} y={150} start={at(scene, 0, 0.12)} size={70} tex={`\\text{units digit of } ${tB('a')}^{${tE('n')} + 4}`} />
      <Eq x={80} y={250} start={at(scene, 0, 0.3)} size={70} tex={`= \\text{units digit of } ${tB('a')}^{${tE('n')}}`} />
      <Chip x={RC[0]} y={RC[1]} start={at(scene, 0, 0.62)} out={at(scene, 1, 0.0)} color={GRN} size={64}>
        +4
      </Chip>
      <Tag x={80} y={370} start={at(scene, 0, 0.55)} color={VIO} size={46}>
        every whole number base
      </Tag>
      <Eq x={80} y={470} start={at(scene, 1, 0.35)} out={l7} size={56} tex={`${tE('n')} \\div ${tR('4')} \\to \\text{remainder } ${tR('r')} \\to \\text{spot}`} />
      <Say x={1005} y={205} w={230} start={at(scene, 3, 0.5)} size={40} color={C.red} weight={900}>
        not 1st
      </Say>
      <Eq x={80} y={590} start={at(scene, 4, 0.2)} out={l7} size={64} tex={`${tE('5')} \\div ${tR('4')} \\to \\text{R } ${tR('1')}`} />
      <FRow x={80} y={700} size={64} out={l7} toks={lastTok.map((t) => ({ ...t, show: rt(4, 0.55) }))} />
      <Mk x={x7 + 120} y={716} ok start={at(scene, 4, 0.8)} out={l7} />
      <Tag x={80} y={545} start={at(scene, 5, 0.1)} color={AMB} size={46}>
        n = 1, 2, 3, …
      </Tag>
      <Say x={80} y={640} w={250} start={at(scene, 5, 0.4)} size={44} color={C.muted}>
        2&apos;s cycle
      </Say>
      <Eq x={80} y={725} start={at(scene, 5, 0.5)} size={60} tex={`${tB('2')}^{${tE('0')}} = 1`} />
      <Mk x={420} y={743} ok={false} start={at(scene, 5, 0.8)} />
    </>
  );
};
void [Chip];
