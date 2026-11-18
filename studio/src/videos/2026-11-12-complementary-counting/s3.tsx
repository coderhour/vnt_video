import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { EMPTY, GridP, GOODS } from './figP';
import { mscene, BLU, Brace, Chime, Chips2, GOLD, GRN, Mk, Say, Tag, TICK, TokRow, VIO, type Chip2, type Tok } from './parts';
import { BoardGrid, Coin, QTEXT1, ctr, Cross, DigitBoxes1, Digits, EX, BAD_S, drop } from './s2';
import { QCard } from './s1';

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const RX = 720;

// =====================================================================================
// Figure R: 6 x 6 grid, cells 80, top-left (160, 180). x lines 0..6 left to right, y lines 0..6 bottom to top.
const GX = 160;
const GY = 180;
const GU = 80;
const px = (x: number) => GX + x * GU;
const py = (y: number) => GY + 6 * GU - y * GU;

const RGrid: React.FC<{ f: number; start: number; vflash?: (i: number) => number; glow?: number; green?: number }> = ({ f, start, vflash, glow = 0, green = 0 }) => (
  <g>
    {glow > 0 && <rect x={GX - 8} y={GY - 8} width={6 * GU + 16} height={6 * GU + 16} rx={10} fill="none" stroke={GRN} strokeWidth={14 * glow} opacity={0.4 * glow} />}
    {green > 0 && <rect x={GX} y={GY} width={6 * GU} height={6 * GU} fill={GRN} opacity={0.22 * green} />}
    {range(7).map((i) => {
      const p = ease(f, start + i * 3, 12);
      return (
        <g key={i}>
          <line x1={px(0)} y1={py(i)} x2={px(0) + 6 * GU * p} y2={py(i)} stroke={i === 0 || i === 6 ? C.ink : '#9aa3b5'} strokeWidth={i === 0 || i === 6 ? 5 : 3} />
          <line x1={px(i)} y1={py(0)} x2={px(i)} y2={py(0) - 6 * GU * p} stroke={i === 0 || i === 6 ? C.ink : '#9aa3b5'} strokeWidth={i === 0 || i === 6 ? 5 : 3} />
          {vflash && vflash(i) > 0 && <line x1={px(i)} y1={py(0)} x2={px(i)} y2={py(6)} stroke={BLU} strokeWidth={10} opacity={vflash(i)} strokeLinecap="round" />}
          <text x={px(i)} y={py(0) + 36} fontFamily={NUNITO} fontWeight={800} fontSize={36} fill={C.muted} textAnchor="middle" opacity={p}>{i}</text>
          <text x={px(0) - 34} y={py(i) + 2} fontFamily={NUNITO} fontWeight={800} fontSize={36} fill={C.muted} textAnchor="middle" dominantBaseline="central" opacity={p}>{i}</text>
        </g>
      );
    })}
  </g>
);

const SampleRect: React.FC<{ o: number; x0?: number; x1?: number; y0?: number; y1?: number; glow?: number; q?: boolean }> = ({ o, x0 = 1, x1 = 4, y0 = 1, y1 = 3, glow = 0, q = false }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <rect x={px(x0)} y={py(y1)} width={(x1 - x0) * GU} height={(y1 - y0) * GU} fill="rgba(60,131,246,0.14)" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      {glow > 0 && (
        <>
          <line x1={px(x0)} y1={py(0)} x2={px(x0)} y2={py(6)} stroke={BLU} strokeWidth={10} opacity={glow} />
          <line x1={px(x1)} y1={py(0)} x2={px(x1)} y2={py(6)} stroke={BLU} strokeWidth={10} opacity={glow} />
        </>
      )}
      {q && (
        <text x={(px(x0) + px(x1)) / 2} y={(py(y0) + py(y1)) / 2 + 2} fontFamily={NUNITO} fontWeight={900} fontSize={46} fill={C.ink} textAnchor="middle" dominantBaseline="central">area = ?</text>
      )}
    </g>
  );

const CH3 = ['25', '105', '185', '210', '256'];
const QR1 = 'A 6 × 6 grid of unit squares.';
const QR2 = "How many rectangles along its lines have an area that's a multiple of 3? Squares count too.";

export const Ex3: SceneComponent = ({ scene: sc0 }) => {
  const scene = mscene(sc0);
  const f = useCurrentFrame();
  const items: Chip2[] = CH3.map((c, i) => ({ label: c, start: at(scene, 2, 0.28 + i * 0.12) }));
  return (
    <>
      <Stage>
        <RGrid f={f} start={at(scene, 0, 0.2)} />
        <SampleRect o={F(f, at(scene, 1, 0.45), 10)} q />
      </Stage>
      <Say x={RX} y={230} w={1100} start={at(scene, 0, 0.35)} size={48}>{QR1}</Say>
      <Say x={RX} y={330} w={1100} start={at(scene, 1, 0.0)} size={48}>{QR2}</Say>
      <Chips2 x={RX} y={560} items={items} fw={190} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => {
  const items: Chip2[] = CH3.map((c) => ({ label: c, start: 0 }));
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <RGrid f={f} start={-40} />
        <SampleRect o={1} />
      </Stage>
      <Say x={690} y={230} w={500} start={0} size={42} weight={700}>{QR1} {QR2}</Say>
      <Chips2 x={RX} y={720} items={items} fw={190} />
      <Countdown scene={scene} seconds={5} x={1560} y={440} tick={TICK} />
    </>
  );
};

export const Ex3Solve: SceneComponent = ({ scene: sc0 }) => {
  const scene = mscene(sc0);
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = (i: number, t: number, d = 10) => F(f, L(i, t), d);
  const vt = (i: number) => {
    const t = L(3, 0.18 + i * 0.07);
    return F(f, t, 4) * (1 - F(f, t + 8, 6));
  };
  const nLines = Math.min(7, Math.max(0, Math.floor((f - L(3, 0.18)) / Math.max(1, Math.round(scene.lines[3].frames * 0.07))) + 1));
  const lgl = g(3, 0.72, 8);
  const hit = L(8, 0.82);
  const pp = pop(f, hit);
  const gGlow = F(f, hit, 8) * (1 - F(f, hit + 50, 20));
  // bars (widths)
  const bt = [0.22, 0.34, 0.46, 0.58].map((t) => L(5, t));
  const spot = f < bt[1] ? 0 : f < bt[2] ? 1 : f < bt[3] ? 2 : 3;
  const bp = (k: number) => ease(f, bt[k], 12);
  const barX = f < bt[0] ? 0 : px(0) + GU * (bp(1) * (spot >= 1 ? 1 : 0) + (spot >= 2 ? bp(2) : 0) + (spot >= 3 ? bp(3) : 0));
  void barX;
  const barPos = px(0) + GU * (spot === 0 ? 0 : spot === 1 ? bp(1) : spot === 2 ? 1 + bp(2) : 2 + bp(3));
  const nSpots = f < bt[0] ? 0 : spot + 1;
  const bar3O = g(5, 0.2, 6) * (1 - g(5, 0.68, 6));
  const bar6O = g(5, 0.7, 8) * (1 - g(7, 0, 10));
  const ghosts = [0, 1, 2].filter((k) => f >= bt[k + 1] + 12);
  const items: Chip2[] = [
    { label: '25', start: L(8, 0.02), dim: L(9, 0.4), sub: { text: '5 × 5: both', start: L(9, 0.4) } },
    { label: '105', start: L(8, 0.04), dim: L(10, 0.5), sub: { text: '5 × 21: width', start: L(10, 0.5) } },
    { label: '185', start: L(8, 0.06), right: hit },
    { label: '210', start: L(8, 0.08), dim: L(11, 0.5) },
    { label: '256', start: L(8, 0.1), dim: L(9, 0.05), sub: { text: 'bad', start: L(9, 0.05), color: VIO } },
  ];
  const t8 = (i: number, t: number) => g(i, t);
  void t8;
  return (
    <>
      <Stage>
        <RGrid f={f} start={-40} vflash={vt} glow={gGlow} green={gGlow} />
        <SampleRect o={1} glow={lgl * (1 - g(4, 0.0, 8))} />
        {/* w and h */}
        <Brace a={[px(1), py(1) + 8]} b={[px(4), py(1) + 8]} out={22} color={C.ink} o={g(0, 0.35)} />
        <Brace a={[px(1) - 8, py(3)]} b={[px(1) - 8, py(1)]} out={-22} color={C.ink} o={g(0, 0.5)} />
        <text x={(px(1) + px(4)) / 2} y={py(1) + 62} fontFamily={NUNITO} fontWeight={900} fontSize={54} fill={C.ink} textAnchor="middle" opacity={g(0, 0.35)} paintOrder="stroke" stroke={C.bg} strokeWidth={8}>w</text>
        <text x={px(1) - 66} y={(py(1) + py(3)) / 2 + 2} fontFamily={NUNITO} fontWeight={900} fontSize={54} fill={C.ink} textAnchor="middle" dominantBaseline="central" opacity={g(0, 0.5)} paintOrder="stroke" stroke={C.bg} strokeWidth={8}>h</text>
        {/* L8: left edge flashes (heights) */}
        <line x1={px(0)} y1={py(0)} x2={px(0)} y2={py(6)} stroke={VIO} strokeWidth={12} opacity={g(7, 0.1, 6) * (1 - g(7, 0.5, 10))} strokeLinecap="round" />
        {/* bars */}
        <g opacity={bar3O}>
          {ghosts.map((k) => <rect key={k} x={px(k)} y={py(0) + 56} width={3 * GU} height={34} rx={8} fill="none" stroke={GRN} strokeWidth={4} opacity={0.3} />)}
          <rect x={barPos} y={py(0) + 56} width={3 * GU} height={34} rx={8} fill="rgba(12,194,129,0.3)" stroke={GRN} strokeWidth={5} />
        </g>
        <rect x={px(0)} y={py(0) + 56} width={6 * GU} height={34} rx={8} fill="rgba(12,194,129,0.3)" stroke={GRN} strokeWidth={5} opacity={bar6O} />
      </Stage>
      <Tag x={RX} y={py(0) + 52} start={L(5, 0.3)} out={L(5, 0.68)} color={GRN} size={40}>{nSpots} spot{nSpots === 1 ? '' : 's'}</Tag>
      <Tag x={RX} y={py(0) + 52} start={L(5, 0.72)} out={L(6, 0)} color={GRN} size={40}>1 spot</Tag>
      {/* right panel */}
      <TokRow x={RX} y={160} toks={[{ tex: '\\text{area} = w \\times h', show: g(0, 0.7) }]} size={64} out={L(3, 0)} />
      <Tag x={RX} y={265} start={L(1, 0.05)} out={L(3, 0)} color="#4b5563" size={44}>3 is prime</Tag>
      <TokRow x={RX} y={335} toks={[{ tex: '3 \\text{ divides } w \\times h \\text{ only when}', show: g(1, 0.45) }]} size={52} out={L(3, 0)} />
      <TokRow x={RX} y={410} toks={[{ tex: '3 \\text{ divides } w \\text{ or } h', show: g(1, 0.7) }]} size={52} out={L(3, 0)} />
      <TokRow x={RX} y={495} toks={[{ tex: '\\text{bad: neither } w \\text{ nor } h', color: VIO, show: g(2, 0.5) }]} size={60} out={L(7, 0)} />
      <Say x={RX} y={160} w={900} start={L(3, 0.2)} out={L(4, 0)} size={84} weight={900} color={BLU}>{nLines} lines</Say>
      <TokRow x={RX} y={130} toks={[{ tex: '\\dfrac{7 \\times 6}{2} =', show: g(4, 0.05) }, { tex: '21', color: BLU, show: g(4, 0.3) }]} size={64} out={L(7, 0)} />
      <TokRow x={RX} y={350} toks={[{ tex: '21 \\times 21 =', show: g(4, 0.55) }, { tex: '441', color: BLU, show: g(4, 0.92) }]} size={64} out={L(9, 0)} />
      <TokRow x={RX} y={585} toks={[{ tex: '4 + 1 =', show: g(5, 0.78) }, { tex: '5', color: GRN, show: g(5, 0.93) }]} size={64} out={L(7, 0)} />
      <TokRow x={RX} y={650} toks={[{ tex: '21 - 5 =', show: g(6, 0.12) }, { tex: '16', color: VIO, show: g(6, 0.4) }]} size={64} out={L(7, 0)} />
      <Tag x={RX} y={560} start={L(7, 0.12)} out={L(8, 0)} color={VIO} size={44}>16 heights</Tag>
      <TokRow x={RX} y={440} toks={[{ tex: '16 \\times 16 =', show: g(7, 0.45) }, { tex: '256', color: VIO, show: g(7, 0.9) }]} size={64} out={L(9, 0)} />
      <TokRow x={RX} y={560} toks={[{ tex: '441 - 256 =', show: g(8, 0.05) }, { tex: '185', color: GRN, show: F(f, hit, 8) }]} size={64} out={L(9, 0)} />
      {pp > 0 && (
        <div style={{ position: 'absolute', left: 1560 - 120, top: 540 - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${pp * (1 - F(f, L(9, 0), 10))})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>185</div>
      )}
      <Confetti x={1560} y={540} start={hit + 3} seed={11} />
      <Chime at={L(8, 0.97)} />
      <Chips2 x={RX} y={712} items={items} fw={190} />
      {/* L10-12 */}
      <TokRow x={RX} y={330} toks={[{ tex: '5 \\times 5 = 25', show: g(9, 0.62) }]} size={60} out={L(10, 0)} />
      <Say x={RX + 400} y={348} w={700} start={L(9, 0.7)} out={L(10, 0)} size={44} weight={800} color={C.muted}>5 widths × 5 heights</Say>
      <TokRow x={RX} y={330} toks={[{ tex: '5 \\times 21 =', show: g(10, 0.5) }, { tex: '105', show: g(10, 0.85) }]} size={60} out={L(11, 0)} />
      <TokRow x={RX} y={450} toks={[{ tex: '5 \\times 21 + 21 \\times 5 =', color: C.red, show: g(11, 0.2) }, { tex: '210', color: C.red, show: g(11, 0.55) }]} size={60} />
      <Mk x={RX + 880} y={462} ok={false} start={L(11, 0.7)} />
      <Tag x={RX} y={570} start={L(11, 0.62)} color={C.red} size={44}>25 counted twice</Tag>
    </>
  );
};

// =====================================================================================
export const Tips: SceneComponent = ({ scene: sc0 }) => {
  const scene = mscene(sc0);
  const f = useCurrentFrame();
  const g = (t: number) => F(f, at(scene, 0, t), 10);
  return (
    <>
      <Stage>
        <RGrid f={f} start={-40} />
        <SampleRect o={g(0.1)} x0={1} x1={3} y0={1} y1={3} />
        <Brace a={[px(1), py(1) + 8]} b={[px(3), py(1) + 8]} out={22} color={C.ink} o={g(0.35)} />
        <Brace a={[px(1) - 8, py(3)]} b={[px(1) - 8, py(1)]} out={-22} color={C.ink} o={g(0.35)} />
        <text x={(px(1) + px(3)) / 2} y={py(1) + 62} fontFamily={NUNITO} fontWeight={900} fontSize={54} fill={C.ink} textAnchor="middle" opacity={g(0.35)}>2</text>
        <text x={px(1) - 66} y={(py(1) + py(3)) / 2 + 2} fontFamily={NUNITO} fontWeight={900} fontSize={54} fill={C.ink} textAnchor="middle" dominantBaseline="central" opacity={g(0.35)}>2</text>
      </Stage>
      <TokRow x={RX} y={220} toks={[{ tex: '2 \\times 2 = 4', show: g(0.45) }]} size={84} />
      <Tag x={RX} y={380} start={at(scene, 0, 0.7)} color={C.red} size={44}>width 2: not a multiple of 4</Tag>
      <Tag x={RX} y={480} start={at(scene, 0, 0.82)} color={C.red} size={44}>height 2: not a multiple of 4</Tag>
      <Mk x={RX + 760} y={390} ok={false} start={at(scene, 0, 0.78)} />
      <Mk x={RX + 780} y={490} ok={false} start={at(scene, 0, 0.9)} />
    </>
  );
};

// =====================================================================================
export const Traps: SceneComponent = ({ scene: sc0 }) => {
  const scene = mscene(sc0);
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = (i: number, t: number, d = 10) => F(f, L(i, t), d);
  const first = f < L(3, 0);
  const sOut = 1 - g(3, 0, 10);
  const strike = g(1, 0.4);
  // sample 042 typed into the boxes
  const typed = [g(1, 0.82, 6), g(1, 0.86, 6), g(1, 0.9, 6)];
  const sampleDigits = ['0', '4', '2'];
  // trap 2: coins
  const RED_S: [number, number][] = [[0, 0], [0, 1], [0, 3]];
  const coinT = [0.1, 0.2, 0.3].map((t) => L(4, t));
  const move = (k: number) => ease(f, L(5, 0.05 + k * 0.1), 22);
  const from = RED_S;
  const to: [number, number][] = [BAD_S[0], BAD_S[1], BAD_S[2]];
  const toBad = (k: number): [number, number] => {
    const a = ctr(from[k]);
    const b = ctr(to[k]);
    const p = move(k);
    return [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p - Math.sin(p * Math.PI) * 24];
  };
  const crO = g(5, 0.45, 8);
  return (
    <>
      {first && (
        <div style={{ opacity: sOut }}>
          <Tag x={RX + 100} y={140} start={L(0, 0.1)} color={C.red} size={46}>Trap 1: counting bad on the wrong set</Tag>
          <Stage>
            <DigitBoxes1 />
            <Digits col={0} from={0} show={g(1, 0.05)} strike={strike} />
            <Digits col={1} from={0} show={g(1, 0.05)} strike={strike} />
            <Digits col={2} from={0} show={g(1, 0.05)} strike={strike} />
            {sampleDigits.map((d, i) => (
              <text key={i} x={EX.x + i * (EX.w + EX.gap) + EX.w / 2} y={EX.y + EX.h / 2 + 4} fontFamily={NUNITO} fontWeight={900} fontSize={92} fill={C.ink} textAnchor="middle" dominantBaseline="central" opacity={typed[i]}>{d}</text>
            ))}
          </Stage>
          <TokRow x={820} y={260} toks={[{ tex: '9 \\times 9 \\times 9', show: g(1, 0.25) }, { tex: '= 729', color: C.red, show: g(2, 0.2) }]} size={72} />
          <TokRow x={820} y={380} toks={[{ tex: '900 - 729 = ', color: C.red, show: g(2, 0.35) }, { tex: '171', color: C.red, show: g(2, 0.55) }]} size={72} />
          <Mk x={820 + 650} y={398} ok={false} start={L(2, 0.62)} />
          <div style={{ position: 'absolute', left: 120, top: 398, transform: `rotate(-6deg) scale(${pop(f, L(2, 0.8))})`, border: `8px solid ${C.red}`, color: C.red, borderRadius: 16, padding: '2px 26px', fontSize: 48, fontWeight: 900, background: 'rgba(255,255,255,0.9)', opacity: g(2, 0.8, 4) }}>not 3-digit</div>
        </div>
      )}
      {!first && (
        <>
          <Tag x={RX} y={140} start={L(3, 0.1)} color={C.red} size={46}>Trap 2: the wrong opposite</Tag>
          <Stage>
            <BoardGrid outline={g(3, 0.05, 16)} />
            {/* trap: three coins in row 0 */}
            {f < L(5, 0) + 2 && RED_S.map((rc, i) => {
              const [x, y, p] = drop(f, coinT[i], ctr(rc));
              return <Coin key={i} cx={x} cy={y} o={p} ring={C.red} />;
            })}
            {f < L(5, 0) && (
              <g opacity={g(4, 0.62, 8)}>
                <circle cx={ctr([0, 2])[0]} cy={ctr([0, 2])[1]} r={14} fill={C.red} />
              </g>
            )}
            {f >= L(5, 0) + 2 && (
              <>
                <Cross rc={BAD_S[0]} o={crO} />
                <Cross rc={BAD_S[1]} o={crO} />
                <Cross rc={BAD_S[2]} o={crO} />
                {[0, 1, 2].map((k) => <Coin key={k} cx={toBad(k)[0]} cy={toBad(k)[1]} ring={VIO} />)}
              </>
            )}
          </Stage>
          <Tag x={RX} y={250} start={L(4, 0.34)} out={L(5, 0)} color={C.red} size={44}>4 rows</Tag>
          <Tag x={RX} y={350} start={L(4, 0.66)} out={L(5, 0)} color={C.red} size={44}>1 of 4 squares left empty</Tag>
          <TokRow x={RX} y={470} toks={[{ tex: '4 \\times 4 =', color: C.red, show: g(4, 0.8) }, { tex: '16', color: C.red, show: g(4, 0.92) }]} size={72} out={L(5, 0)} />
          <Mk x={RX + 500} y={490} ok={false} start={L(4, 0.95)} out={L(5, 0)} />
          <Tag x={RX} y={250} start={L(5, 0.4)} color={VIO} size={46}>rows all different</Tag>
          <Tag x={RX} y={350} start={L(5, 0.5)} color={VIO} size={46}>columns all different</Tag>
          <div style={{ position: 'absolute', left: RX, top: 480, opacity: g(5, 0.78), display: 'flex', alignItems: 'center', gap: 18, background: '#4b5563', color: '#fff', borderRadius: 999, padding: '10px 36px', fontSize: 56, fontWeight: 900 }}>
            <span style={{ textDecoration: 'line-through', textDecorationThickness: 7, textDecorationColor: C.red }}>or</span>
            <span>→</span>
            <span>and</span>
          </div>
        </>
      )}
    </>
  );
};

// =====================================================================================
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const toks: Tok[] = [
    { tex: '\\text{good}', color: GRN, show: g(0, 0.12) },
    { tex: '=', show: g(0, 0.24) },
    { tex: '\\text{all}', color: BLU, show: g(0, 0.34) },
    { tex: '-', show: g(0, 0.46) },
    { tex: '\\text{bad}', color: VIO, show: g(0, 0.56) },
  ];
  const cards: [string, string][] = [
    ['Sevens: 900 − 648', GRN],
    ['Coins: own row AND column', VIO],
    ['Rectangles: neither side', BLU],
  ];
  const U = 62;
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 130, width: 1800, height: 690, background: C.card, borderRadius: 40, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <Stage>
        <GridP ox={110} oy={180} u={96} outline={g(0, 0)} />
        {/* the two piles */}
        {GOODS.map(([r, c], k) => (
          <rect key={`g${r}${c}`} x={700 + (k % 7) * (U + 4)} y={370 + Math.floor(k / 7) * (U + 4)} width={U} height={U} rx={6} fill={GRN} opacity={0.85 * g(0, 0.6)} />
        ))}
        {EMPTY.map((_, j) => (
          <rect key={`b${j}`} x={1290 + j * (U + 4)} y={370} width={U} height={U} rx={6} fill="#fff" stroke={VIO} strokeWidth={4} opacity={g(0, 0.6)} />
        ))}
      </Stage>
      <TokRow x={700} y={180} toks={toks} size={108} />
      <Say x={700} y={590} w={460} start={at(scene, 0, 0.62)} size={52} color={GRN} weight={900}>good: 21</Say>
      <Say x={1290} y={450} w={300} start={at(scene, 0, 0.62)} size={52} color={VIO} weight={900}>bad: 4</Say>
      <Say x={700} y={650} w={1100} start={at(scene, 0, 0.75)} size={54}>Each item in exactly one pile.</Say>
      {cards.map(([t, c], i) => (
        <Tag key={t} x={[90, 540, 1160][i]} y={715} start={at(scene, 1, 0.2 + i * 0.25)} color={c} size={40}>
          {t}
        </Tag>
      ))}
      <SignOff start={at(scene, 2, 0.6)} text="See you at the next one!" />
    </>
  );
};

void [QCard, QTEXT1, Tex, GOLD, BLU, Chime, Mk, Brace];
