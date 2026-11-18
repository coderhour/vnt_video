import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { GreenPop } from './s1';
import {
  AMB, BLU, Braces, Chime, ChipRow, ChipTag, Eq, GRN, Pieces, Say, Spots, Star, T, Tag, TexChip, TICK, VIO,
  ats, piecesOf, seg, shimScene, tB, tK, tN, type ChipSt, type Lay, type Pc,
} from './parts';

const QCard: React.FC<{ x?: number; y?: number; w?: number; children: React.ReactNode }> = ({ x = 140, y = 150, w = 1040, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '22px 36px', fontSize: 52, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- Example 1: ice cream

const FL: [string, string][] = [['Vanilla', '#f6e7b4'], ['Choc', '#a9714b'], ['Mint', '#7fd9b5'], ['Berry', '#e0679c'], ['Mango', '#ff8a3d'], ['Lemon', '#f3df4f']];
const NAME_I = (n: string) => FL.findIndex((q) => q[0] === n);
const tubX = (i: number) => 960 + (i - 2.5) * 270;

const Tubs: React.FC<{ start: (i: number) => number; o?: number; blueAt?: number }> = ({ start, o = 1, blueAt }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      <g opacity={o}>
        {FL.map(([n, col], i) => {
          const p = ease(f, start(i), 10);
          const q = blueAt === undefined ? 0 : ease(f, blueAt + i * 3, 22);
          return (
            <g key={n} opacity={p} transform={`translate(0 ${(1 - p) * 20})`}>
              <rect x={tubX(i) - 110} y={200} width={220} height={140} rx={30} fill={col} fillOpacity={0.4 * (1 - q)} stroke={BLU} strokeWidth={7} />
              <rect x={tubX(i) - 110} y={200} width={220} height={140} rx={30} fill="rgba(60,131,246,0.16)" opacity={q} stroke={BLU} strokeWidth={7} />
              <T x={tubX(i)} y={270} size={46} color={C.ink}>{n}</T>
            </g>
          );
        })}
      </g>
    </Stage>
  );
};

/** A cup: four scoop circles in a row above a trapezoid. */
const CupFig: React.FC<{ cx: number; y: number; scoops?: (string | null)[]; o?: number; dashed?: boolean; sh?: (i: number) => number }> = ({ cx, y, scoops = [null, null, null, null], o = 1, dashed, sh }) => (
  <g opacity={o}>
    <path d={`M ${cx - 190} ${y + 60} L ${cx + 190} ${y + 60} L ${cx + 140} ${y + 190} L ${cx - 140} ${y + 190} Z`} fill="#fff" stroke={C.muted} strokeWidth={6} strokeLinejoin="round" />
    {scoops.map((col, i) => {
      const a = sh ? sh(i) : 1;
      return col ? (
        <circle key={i} cx={cx - 135 + i * 90} cy={y} r={40} fill={col} stroke={C.ink} strokeWidth={3} opacity={a} />
      ) : (
        <circle key={i} cx={cx - 135 + i * 90} cy={y} r={40} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray={dashed ? '10 8' : undefined} opacity={a} />
      );
    })}
  </g>
);

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 1, 0);
  const cup1Out = 1 - ease(f, l2, 8);
  const cA = ['Mint', 'Mint', 'Choc', 'Lemon'];
  const cB = ['Choc', 'Mint', 'Lemon', 'Mint'];
  const col = (n: string) => FL[NAME_I(n)][1];
  const cupIn = (t: number) => ease(f, t, 10);
  return (
    <>
      <Tubs start={(i) => at(scene, 0, 0.22 + 0.05 * i)} />
      <Say x={960} y={128} w={600} align="center" start={at(scene, 0, 0.3)} size={44} color={BLU}>6 flavors</Say>
      <Stage>
        <CupFig cx={960} y={470} o={cup1Out} dashed sh={(i) => ease(f, at(scene, 0, 0.72 + 0.04 * i), 8)} />
        <g opacity={cupIn(at(scene, 1, 0.2))}>
          <CupFig cx={560} y={470} scoops={cA.map(col)} />
        </g>
        <g opacity={cupIn(at(scene, 1, 0.45))}>
          <CupFig cx={1360} y={470} scoops={cB.map(col)} />
        </g>
        <T x={960} y={500} size={130} color={C.ink} o={ease(f, at(scene, 1, 0.7), 10)}>=</T>
      </Stage>
      <div style={{ opacity: cup1Out }}>
        <Say x={1160} y={470} w={400} start={at(scene, 0, 0.8)} size={48} color={AMB}>4 scoops</Say>
      </div>
      <Say x={560} y={700} w={560} align="center" start={at(scene, 1, 0.22)} size={44} color={C.ink}>Mint, Mint, Choc, Lemon</Say>
      <Say x={1360} y={700} w={560} align="center" start={at(scene, 1, 0.47)} size={44} color={C.ink}>Choc, Mint, Lemon, Mint</Say>
      <Tag x={0} center y={590} start={at(scene, 1, 0.76)} color={GRN} size={40}>same cup</Tag>
      <Tag x={1640} y={440} start={at(scene, 2, 0.4)} color={VIO} size={90}>?</Tag>
    </>
  );
};

const LAY9: Lay = { L: 9, p: 130, cx: 960, cy: 400 };
const ROW1 = '*||**|||*';
const FLAV = ['Vanilla', 'Choc', 'Mint', 'Berry', 'Mango', 'Lemon'];

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = LAY9;
  const scoopX = (i: number) => 960 - 135 + i * 90;
  const cols = ['Mint', 'Mint', 'Choc', 'Lemon'].map((n) => FL[NAME_I(n)][1]);
  const tM = (i: number) => at(scene, 1, 0.5) + i * 4;
  const stars: Pc[] = [0, 3, 4, 8].map((slot, i) => ({
    k: 's', s0: slot, px0: [scoopX(i), 520], at: -999, morph: [at(scene, 0, 0.5) + i * 5, at(scene, 0, 0.5) + i * 5 + 14], circ: cols[i], mv: [{ t: tM(i), d: 26, to: slot }],
  }));
  const bars: Pc[] = [1, 2, 5, 6, 7].map((slot, i) => ({ k: 'b', s0: slot, at: at(scene, 1, 0.8 + 0.04 * i), drop: 40 }));
  const cupOut = 1 - ease(f, at(scene, 1, 0.58), 10);
  const tubsOut = 1 - ease(f, at(scene, 2, 0.0) + 2, 10); // the six boxes stay until the braced row takes over
  const l2 = at(scene, 2, 0);
  const specs = range(6).map((i) => ({ b: ease(f, l2 + 4 + i * 3, 8), n: ease(f, l2 + 4 + i * 3, 8), c: ease(f, l2 + 8 + i * 3, 8) }));
  const chipsOut = at(scene, 2, 0);
  const starSlots = [0, 3, 4, 8];
  const hl = (i: number) => {
    if (starSlots.includes(i)) {
      const a = ease(f, at(scene, 2, 0.46), 8) * (1 - ease(f, at(scene, 2, 0.62), 10));
      return a > 0 ? { c: AMB, a } : undefined;
    }
    const a = ease(f, at(scene, 2, 0.62), 8) * (1 - ease(f, at(scene, 2, 0.78), 10));
    return a > 0 ? { c: VIO, a } : undefined;
  };
  const rowFadeOut = at(scene, 3, 0);
  return (
    <>
      <Tubs start={() => -999} o={tubsOut} blueAt={ats(scene, 1, 0.9)} />
      <Stage>
        <CupFig cx={960} y={520} scoops={cols} o={cupOut} sh={(i) => 1 - ease(f, at(scene, 0, 0.5) + i * 5, 6)} />
      </Stage>
      <Tag x={0} center y={760} start={at(scene, 0, 0.72)} out={at(scene, 1, 0.3)} color={BLU} size={44}>how many of each</Tag>
      <Stage>
        <Spots lay={L} o={ease(f, at(scene, 2, 0.4), 8)} hl={hl} />
        <Pieces lay={L} pcs={[...stars, ...bars]} />
        <Braces row={ROW1} lay={L} specs={specs} names={FLAV} nameSize={38} countSize={60} />
      </Stage>
      {/* chips */}
      <TexChip x={380} y={108} start={at(scene, 1, 0.38)} out={chipsOut} size={56} tex={`${tN('n')} = ${tN('4')}`} />
      <TexChip x={800} y={108} start={at(scene, 1, 0.62)} out={chipsOut} size={56} tex={`${tK('k')} = ${tK('6')}`} />
      <TexChip x={1220} y={108} start={at(scene, 1, 0.82)} out={chipsOut} size={56} tex={`${tB('k - 1')} = ${tB('5')} \\text{ bars}`} />
      <TexChip center y={205} start={at(scene, 2, 0.04)} out={at(scene, 3, 0)} size={72} tex={`${tN('4')} + ${tB('5')} = ${seg(f, at(scene, 2, 0.26), '#333333', '9')} \\text{ spots}`} />
      <Eq y={662} x={560} size={48} start={ats(scene, 2, 7.9)} out={rowFadeOut} tex={`\\dbinom{9}{${tN('4')}}`} />
      <Eq y={655} x={230} size={52} start={at(scene, 3, 0.06)} tex={`\\dbinom{9}{4} = \\dfrac{9 \\times 8 \\times 7 \\times 6}{4 \\times 3 \\times 2 \\times 1} ${seg(f, at(scene, 4, 0.02), '#333333', '= \\dfrac{3024}{24}')} ${seg(f, at(scene, 4, 0.5), '#333333', '=')}${seg(f, at(scene, 4, 0.62), '#0cc281', '126')}`} />
      <Chime at={at(scene, 4, 0.97)} />
    </>
  );
};

// ---------------------------------------------------------------- Example 2: minimums first

const Q2Body: React.FC<{ scene: Scene; countdown?: boolean }> = ({ scene, countdown }) => {
  const t = (i: number, p: number) => (countdown ? -999 : at(scene, i, p));
  return (
    <>
      <QCard>
        <div>How many ordered triples of integers</div>
        <div style={{ textAlign: 'center' }}>
          <Tex tex={`${tK('x')} + ${tK('y')} + ${tK('z')} = 20`} size={84} />
        </div>
      </QCard>
      <TexChip x={140} y={500} start={t(1, 0.25)} size={64} tex={`${tK('x')} \\ge 3`} />
      <TexChip x={470} y={500} start={t(1, 0.52)} size={64} tex={`${tK('y')} \\ge 1`} />
      <TexChip x={800} y={500} start={t(1, 0.8)} size={64} tex={`${tK('z')} \\ge 0`} />
      <ChipRow x={140} y={660} items={['120', '153', '171', '210', '231'].map((l, i) => ({ label: l, start: t(2, 0.12 + 0.17 * i) }))} />
      {countdown && <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />}
    </>
  );
};

export const Ex2: SceneComponent = ({ scene }) => <Q2Body scene={scene} />;
export const Try2: SceneComponent = ({ scene }) => <Q2Body scene={scene} countdown />;

const LAY18: Lay = { L: 18, p: 90, cx: 960, cy: 330 };
const ROW2 = '*****|******|*****';
const BX = [780, 1100, 1420];

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = LAY18;
  const tDrop = ats(scene, 1, 2.65); // x's three stars ("three stars to x")
  const tDropY = ats(scene, 1, 4.25); // y's one star ("one star to y")
  const tRes = at(scene, 2, 0.5);
  const l3 = at(scene, 3, 0);
  const small = 1 - ease(f, l3, 10);
  const dropY = (t: number) => 90 * (1 - ease(f, t, 16));
  const hit = ats(scene, 4, 3.5); // "one hundred fifty-three"
  const starSlots = ROW2.split('').map((c, i) => (c === '*' ? i : -1)).filter((i) => i >= 0);
  const pcs: Pc[] = piecesOf(ROW2, (i) => (ROW2[i] === '*' ? at(scene, 3, 0.04) + starSlots.indexOf(i) * 2 : at(scene, 3, 0.4 + (i > 8 ? 0.08 : 0))), (k) => (k === 'b' ? { drop: 200 } : {}));
  const redA = ease(f, at(scene, 7, 0.12), 10) * (1 - ease(f, at(scene, 8, 0), 10));
  const figOut = 1 - ease(f, at(scene, 8, 0), 10);
  const pileLabel = f < tDrop ? '20' : f < tRes ? '?' : '16';
  const chips: ChipSt[] = [
    { label: '120', start: at(scene, 0, 0.0), dim: at(scene, 7, 0.62), tag: { node: <ChipTag tex="\dbinom{16}{2}" words="only the 16 stars" />, start: at(scene, 7, 0.45) } },
    { label: '153', start: at(scene, 0, 0.0), right: hit },
    { label: '171', start: at(scene, 0, 0.0), dim: at(scene, 6, 0.85), tag: { node: <ChipTag tex="\dbinom{19}{2}" words="forgot y ≥ 1" />, start: at(scene, 6, 0.62) } },
    { label: '210', start: at(scene, 0, 0.0), dim: at(scene, 6, 0.3), tag: { node: <ChipTag tex="\dbinom{21}{2}" words="forgot x ≥ 3" />, start: at(scene, 6, 0.14) } },
    { label: '231', start: at(scene, 0, 0.0), dim: at(scene, 5, 0.7), tag: { node: <ChipTag tex="\dbinom{22}{2}" words="no minimums" />, start: at(scene, 5, 0.42) } },
  ];
  const bx = (i: number) => ({ x: BX[i], y: 250 });
  const mini = ease(f, at(scene, 8, 0.1), 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: 122, opacity: ease(f, 0, 10) * (1 - ease(f, at(scene, 3, 0), 8)) }}>
        <Tex tex={`${tK('x')} \\ge 3 \\quad ${tK('y')} \\ge 1 \\quad ${tK('z')} \\ge 0`} size={52} />
      </div>
      <ChipRow x={150} y={600} pitch={300} w={200} items={chips} />

      {/* L1-L3: twenty stars, three boxes */}
      <div style={{ opacity: small }}>
        <Stage>
          {BX.map((x, i) => {
            const a = ease(f, ats(scene, 0, [3.4, 4.1, 4.7][i]), 10); // on "x, y and z"
            const locked = (i === 0 && f >= tDrop + 14) || (i === 1 && f >= tDropY + 14);
            return (
              <g key={i} opacity={a}>
                <rect x={x - 140} y={bx(i).y} width={280} height={150} rx={28} fill="rgba(60,131,246,0.12)" stroke={BLU} strokeWidth={locked ? 11 : 7} />
                <T x={x} y={bx(i).y - 36} size={72} color={BLU}>{['x', 'y', 'z'][i]}</T>
              </g>
            );
          })}
          {range(3).map((j) => (
            <Star key={`x${j}`} x={BX[0] - 80 + j * 80} y={325 - dropY(tDrop + j * 4)} R={34} o={ease(f, tDrop + j * 4, 5)} hl={f < tDrop + j * 4 + 18} />
          ))}
          <Star x={BX[1]} y={325 - dropY(tDropY)} R={34} o={ease(f, tDropY, 5)} hl={f < tDropY + 18} />
          {range(8).map((j) => (
            <Star key={`p${j}`} x={250 + (j % 4) * 55} y={335 + Math.floor(j / 4) * 55} R={24} o={ease(f, at(scene, 0, 0.1 + 0.02 * j), 6)} />
          ))}
        </Stage>
        <Say x={340} y={205} w={340} align="center" start={at(scene, 0, 0.05)} size={110} weight={900} color={AMB}>{pileLabel}</Say>
        {f >= tDrop && f < tRes && (
          <Say x={340} y={420} w={420} align="center" start={tDrop} size={34} weight={800} color={C.muted}>(was 20)</Say>
        )}
        <Say x={BX[0] - 100} y={405} w={200} align="center" start={tDrop + 14} size={64} weight={900} color={AMB}>3</Say>
        <Say x={BX[1] - 100} y={405} w={200} align="center" start={tDropY + 14} size={64} weight={900} color={AMB}>1</Say>
        <Eq y={485} x={470} size={68} start={at(scene, 2, 0.1)} out={l3} tex={`20 - 3 - 1 = ${seg(f, tRes, '#f59f0a', '16')}`} />
        <Tag x={1180} y={495} start={at(scene, 2, 0.7)} out={l3} color={GRN} size={40}>now any box may be 0</Tag>
      </div>

      {/* L4+: sixteen stars, two bars */}
      <div style={{ opacity: figOut }}>
        <Stage>
          <Spots lay={L} o={redA} only={starSlots} hl={() => ({ c: C.red, a: redA })} />
          <Pieces lay={L} pcs={pcs} />
        </Stage>
        <TexChip center y={150} start={at(scene, 3, 0.5)} out={at(scene, 8, 0)} size={64} tex={`${tN('16')} + ${tB('2')} = ${seg(f, at(scene, 3, 0.74), '#333333', '18')} \\text{ spots}`} />
        <Eq y={395} x={420} size={64} start={at(scene, 3, 0.8)} tex={`\\dbinom{18}{2} ${seg(f, at(scene, 4, 0.02), '#333333', '= \\dfrac{18 \\times 17}{2}')} ${seg(f, hit - 8, '#333333', '=')}${seg(f, hit, '#0cc281', '153')}`} />
      </div>
      <Chime at={at(scene, 4, 0.97)} />

      {/* L9 */}
      <Stage>
        {BX.map((x, i) => (
          <g key={i} opacity={mini}>
            <rect x={x - 100} y={290} width={200} height={110} rx={22} fill="rgba(60,131,246,0.12)" stroke={BLU} strokeWidth={7} />
            <Star x={x} y={345} R={32} />
            <T x={x} y={255} size={48} color={BLU}>{['x', 'y', 'z'][i]}</T>
          </g>
        ))}
      </Stage>
      <Tag x={0} center y={440} start={at(scene, 8, 0.2)} color={VIO} size={42}>at least 1 in every box? Hand out 1 star each first</Tag>
    </>
  );
};

// ---------------------------------------------------------------- Example 3: digit sums

const DX = (i: number) => 160 + i * 140;
const DY = 210;
const DigitBoxes: React.FC<{ start: number; glow?: number; locked?: number; hlBox0?: number }> = ({ start, glow = 0, locked = 0, hlBox0 = 0 }) => {
  const f = useCurrentFrame();
  const labels = ['1st', '2nd', '3rd', '4th'];
  return (
    <Stage>
      {range(4).map((i) => {
        const a = ease(f, start + i * 4, 10);
        return (
          <g key={i} opacity={a}>
            <rect x={DX(i)} y={DY} width={120} height={120} rx={20} fill={`rgba(60,131,246,${0.12 + 0.2 * glow})`} stroke={BLU} strokeWidth={i === 0 && locked > 0 ? 11 : 7} />
            {i === 0 && hlBox0 > 0 && <rect x={DX(0) - 8} y={DY - 8} width={136} height={136} rx={26} fill="none" stroke={AMB} strokeWidth={8} opacity={hlBox0} />}
            <T x={DX(i) + 60} y={DY + 150} size={40} color={C.muted}>{labels[i]}</T>
          </g>
        );
      })}
    </Stage>
  );
};

const Q3Body: React.FC<{ scene: Scene; countdown?: boolean }> = ({ scene, countdown }) => {
  const t = (i: number, p: number) => (countdown ? -999 : at(scene, i, p));
  return (
    <>
      <DigitBoxes start={countdown ? -999 : at(scene, 0, 0.3)} />
      <Eq y={225} x={800} size={64} start={t(0, 0.8)} tex="\text{digit sum} = 10" />
      <QCard x={160} y={430} w={1060}>How many four-digit numbers have digits that add up to 10?</QCard>
      <ChipRow x={160} y={640} items={['84', '219', '220', '282', '286'].map((l, i) => ({ label: l, start: t(1, 0.14 + 0.17 * i) }))} />
      {countdown && <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />}
    </>
  );
};
export const Ex3: SceneComponent = ({ scene }) => <Q3Body scene={scene} />;
export const Try3: SceneComponent = ({ scene }) => <Q3Body scene={scene} countdown />;

const LAY12B: Lay = { L: 12, p: 125, cx: 960, cy: 500 };
const ROW3 = '**|***|*|***';
const ROW3B = '*********|||';

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = LAY12B;
  const A = (i: number, p: number) => at(scene, i, p);
  const tDrop = A(1, 0.42);
  const lockQ = ease(f, tDrop + 14, 6);
  // row pieces: ROW3 appears in L2, then re-forms into ROW3B in L5
  const tMove = A(5, 0.02);
  const s3 = ROW3.split('').map((c, i) => (c === '*' ? i : -1)).filter((i) => i >= 0);
  const b3 = ROW3.split('').map((c, i) => (c === '|' ? i : -1)).filter((i) => i >= 0);
  const flash = f >= A(5, 0.36) && f < A(5, 0.66);
  const pcs: Pc[] = [
    ...s3.map((slot, i) => ({ k: 's', s0: slot, at: A(2, 0.05) + i * 4, mv: [{ t: tMove + i * 2, d: 24, to: i }], hold: flash } as Pc)),
    ...b3.map((slot, i) => ({ k: 'b', s0: slot, at: A(2, 0.3) + i * 5, drop: 200, mv: [{ t: tMove + 10 + i * 3, d: 24, to: 9 + i }] } as Pc)),
  ];
  const figOut = 1 - ease(f, A(6, 0.45), 10);
  const specs = [0, 1, 2, 3].map((j) => ({ b: ease(f, A(5, 0.62), 8), n: 0, c: ease(f, A(5, [0.72, 0.8, 0.86, 0.92][j]), 8), cv: j === 0 ? '10' : '0', col: j === 0 ? C.red : C.ink }));
  const strike = ease(f, A(6, 0.1), 10);
  const hit = ats(scene, 6, 4.8); // "two hundred nineteen"
  const chips: ChipSt[] = [
    { label: '84', start: A(6, 0.5), dim: A(9, 0.62), tag: { node: <ChipTag tex="\dbinom{9}{3}" words="no zeros at all" />, start: A(9, 0.38) } },
    { label: '219', start: A(6, 0.5), right: hit },
    { label: '220', start: A(6, 0.5), dim: A(7, 0.14), tag: { node: <div style={{ fontSize: 34, fontWeight: 800, color: C.red, whiteSpace: 'nowrap' }}>kept 10, 0, 0, 0</div>, start: A(7, 0.0) } },
    { label: '282', start: A(6, 0.5), dim: A(8, 0.6), tag: { node: (
      <div>
        <ChipTag tex="286 - 4" words="still a 0 in front" />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 6px', marginTop: 6, fontSize: 32, fontWeight: 800, color: C.red, whiteSpace: 'nowrap' }}>
          {['10,0,0,0', '0,10,0,0', '0,0,10,0', '0,0,0,10'].map((r, i) => (
            <div key={r} style={{ opacity: ease(f, ats(scene, 8, 1.7 + 0.35 * i), 8) }}>{r}</div>
          ))}
        </div>
      </div>
    ), start: ats(scene, 8, 1.2) } },
    { label: '286', start: A(6, 0.5), dim: A(7, 0.8), tag: { node: <ChipTag tex="\dbinom{13}{3}" words="1st digit 0 allowed" />, start: A(7, 0.5) } },
  ];
  const l3Out = A(5, 0.0);
  const upTag = (i: number) => (
    <div key={i} style={{ position: 'absolute', left: DX(i) - 4, top: 150, opacity: ease(f, A(4, 0.62 + 0.05 * i), 8) * (1 - ease(f, A(5, 0.0), 10)) }}>
      <div style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '2px 16px', fontSize: 48, fontWeight: 900 }}>≤ 9</div>
    </div>
  );
  return (
    <>
      <DigitBoxes start={-999} glow={ease(f, A(0, 0.3), 10) * (1 - ease(f, A(1, 0), 10))} locked={lockQ} hlBox0={flash ? 1 : 0} />
      <Stage>
        <Star x={DX(0) + 60} y={DY + 60 - 100 * (1 - ease(f, tDrop, 16))} R={40} o={ease(f, tDrop, 5)} hl={f < tDrop + 18} />
        
      </Stage>
      {[1, 2, 3].map(upTag)}
      <div style={{ position: 'absolute', left: DX(0) + 24, top: 150, opacity: ease(f, A(4, 0.7), 8) * (1 - ease(f, A(5, 0.0), 10)) }}>
        <div style={{ background: C.red, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 44, fontWeight: 900 }}>?</div>
      </div>
      {/* chips to the right of the boxes */}
      <Tag x={800} y={215} start={A(0, 0.45)} out={A(1, 0.08)} color={AMB} size={56}>10 stars</Tag>
      <Tag x={800} y={215} start={A(1, 0.12)} out={A(2, 0.0)} color={C.red} size={56}>1st ≠ 0</Tag>
      <TexChip x={800} y={205} start={A(2, 0.5)} out={A(4, 0.0)} size={64} tex={`${tN('9')} + ${tB('3')} = ${seg(f, A(2, 0.74), '#333333', '12')} \\text{ spots}`} />
      <Tag x={800} y={215} start={A(4, 0.3)} out={A(6, 0.0)} color={AMB} size={56}>9 stars left</Tag>
      <Eq y={620} x={300} size={72} start={A(1, 0.55)} out={A(2, 0.0)} tex={`10 - 1 = ${seg(f, A(1, 0.74), '#f59f0a', '9')}`} />

      <div style={{ opacity: figOut }}>
        <Stage>
          <Spots lay={L} o={ease(f, A(2, 0.0), 6) * (1 - ease(f, A(5, 0.0), 6))} />
          <Pieces lay={L} pcs={pcs} />
          <Braces row={ROW3B} lay={L} specs={specs} names={['', '', '', '']} nameSize={0} countSize={72} countColor={C.ink} dy={92} cdy={70} />
          <g opacity={strike}>
            <line x1={700} x2={1760} y1={662} y2={662} stroke={C.red} strokeWidth={10} strokeLinecap="round" />
          </g>
        </Stage>
        <Tag x={0} center y={745} start={A(6, 0.14)} out={A(6, 0.45)} color={C.red} size={44}>not a 4-digit number</Tag>
        <Eq y={620} x={300} size={72} start={A(2, 0.82)} out={A(3, 0)} tex={`\\dbinom{12}{3}`} />
        <Eq y={620} x={170} size={50} start={A(3, 0.04)} out={l3Out} tex={`12 \\times 11 \\times 10 = ${seg(f, A(3, 0.3), '#333333', '1320')} \\;\\;\\; ${seg(f, A(3, 0.42), '#333333', '3 \\times 2 \\times 1')} ${seg(f, A(3, 0.6), '#333333', '=')}${seg(f, A(3, 0.66), '#333333', '6')} \\;\\;\\; ${seg(f, A(3, 0.72), '#333333', '1320 \\div 6')} ${seg(f, A(3, 0.86), '#333333', '=')}${seg(f, A(3, 0.92), '#333333', '220')}`} />
      </div>
      <Eq y={380} center size={100} start={A(6, 0.46)} tex={`220 - 1 = ${seg(f, hit, '#21c45d', '219')}`} />
      <GreenPop start={hit} x={1540} y={385} text="219" size={96} />
      <Confetti x={1540} y={440} start={hit + 4} seed={5} />
      <ChipRow x={150} y={560} pitch={340} w={200} items={chips} />
      <Chime at={A(6, 0.97)} />
    </>
  );
};

void [Braces, GRN];

export const Ex2Wrong: SceneComponent = ({ scene }) => <Ex2Solve scene={shimScene(scene, 5)} />;
export const Ex3Wrong: SceneComponent = ({ scene }) => <Ex3Solve scene={shimScene(scene, 7)} />;
