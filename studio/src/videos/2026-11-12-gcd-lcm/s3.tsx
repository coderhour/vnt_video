import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti, Mark } from '../../lib/ui';
import { AMB, BLU, Chime, Chips, Eq, GRN, Mk, SRow, Say, Tag, TICK, VIO, mkT, pulse, tA, tB, tG, tL, tR, type ChipState } from './parts';
import { Card, VGroup, VennBase, VennCards } from './venn';

const F = (f: number, a: number, d = 12) => ease(f, a, d);

// =====================================================================================
// Figure E1: the floor
// =====================================================================================
const FX = 260;
const FY = 250;
const U = 5; // px per cm
const FW = 120 * U;
const FH = 84 * U;
const TILE = 12 * U;

const Floor: React.FC<{ draw: number; labelsO?: number }> = ({ draw, labelsO = 1 }) => (
  <g>
    <rect x={FX} y={FY} width={FW} height={FH} fill="#fff" fillOpacity={0.9 * Math.min(1, draw * 2)} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
    <text x={FX + FW / 2} y={FY + FH + 52} fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={AMB} textAnchor="middle" dominantBaseline="central" opacity={labelsO * Math.min(1, draw * 2)}>
      120 cm
    </text>
    <text x={FX - 22} y={FY + FH / 2} fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={BLU} textAnchor="end" dominantBaseline="central" opacity={labelsO * Math.min(1, draw * 2)}>
      84 cm
    </text>
  </g>
);

const QBox: React.FC<{ x: number; y: number; w: number; size?: number; children: React.ReactNode }> = ({ x, y, w, size = 46, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '24px 36px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {children}
    </div>
  );
};

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const draw = F(f, at(scene, 0, 0.25), 30);
  const q = F(f, at(scene, 1, 0.15), 10);
  return (
    <>
      <Stage>
        <Floor draw={draw} />
        {q > 0 && (
          <g opacity={q}>
            <rect x={FX} y={FY} width={90} height={90} fill="rgba(12,194,129,0.1)" stroke={GRN} strokeWidth={6} strokeDasharray="14 10" strokeLinejoin="round" />
            <text x={FX + 45} y={FY + 48} fontFamily={NUNITO} fontWeight={900} fontSize={64} fill={GRN} textAnchor="middle" dominantBaseline="central">?</text>
          </g>
        )}
      </Stage>
      <QBox x={980} y={150} w={880}>
        <Mark on={at(scene, 0, 0.3)}>
          A floor is <b style={{ color: BLU }}>84 cm</b> by <b style={{ color: AMB }}>120 cm</b>.
        </Mark>{' '}
        It is covered with <Mark on={at(scene, 1, 0.3)}>equal square tiles, as large as possible</Mark>, with whole-number sides. <Mark on={at(scene, 1, 0.8)}>How many tiles?</Mark>
      </QBox>
      <Tag x={980} y={560} start={at(scene, 1, 0.35)} color={GRN} size={44}>largest equal squares</Tag>
    </>
  );
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = mkT(scene, { 2: 0.5 });
  const strip = F(f, T(0, 0.1), 12) * (1 - F(f, T(1, 0.0), 10));
  const gapO = F(f, T(0, 0.5), 10) * (1 - F(f, T(1, 0.0), 10));
  const vennOn = F(f, T(2, 0.55), 12) * (1 - F(f, T(4, 0.0), 10));
  const cardsIn = (i: number) => F(f, T(2, 0.72 + i * 0.04), 8);
  const tileDrop = F(f, T(3, 0.76), 14);
  const lab12 = F(f, T(3, 0.86), 10) * (1 - F(f, T(4, 0.0), 8));
  // line 4: counting tiles
  const colT = (k: number) => T(4, 0.03 + 0.025 * k); // left column (84 edge), k = 0..6
  const rowT = (c: number) => T(4, 0.33 + 0.025 * (c - 1)); // top row (120 edge), c = 1..9
  const fillT = (c: number) => T(4, 0.64 + 0.02 * (c - 1)); // the rest, per column c = 1..9
  let counter = 0;
  let counterCol: string = BLU;
  for (let k = 0; k < 7; k++) if (f >= colT(k)) { counter = k + 1; counterCol = BLU; }
  for (let c = 1; c < 10; c++) if (f >= rowT(c)) { counter = c + 1; counterCol = AMB; }
  const counterO = F(f, T(4, 0.0), 8) * (1 - F(f, T(4, 0.62), 8));
  const tiles: React.ReactNode[] = [];
  const tile = (c: number, r: number, t: number, key: string) => {
    const s = F(f, t, 6);
    if (s <= 0) return null;
    return <rect key={key} x={FX + c * TILE + 2} y={FY + r * TILE + 2} width={TILE - 4} height={TILE - 4} rx={6} fill="rgba(12,194,129,0.22)" stroke={GRN} strokeWidth={3} opacity={s} />;
  };
  for (let k = 0; k < 7; k++) tiles.push(tile(0, k, colT(k), `a${k}`));
  for (let c = 1; c < 10; c++) tiles.push(tile(c, 0, rowT(c), `b${c}`));
  for (let c = 1; c < 10; c++) for (let r = 1; r < 7; r++) tiles.push(tile(c, r, fillT(c) + (r - 1) * 2, `c${c}-${r}`));
  const hit = T(4, 0.9);
  const chipScale = F(f, hit, 10);
  const rowsOut = 1 - F(f, T(4, 0.0), 10);
  return (
    <>
      <Stage>
        <Floor draw={1} />
        {/* wrong-size strip */}
        <g opacity={strip}>
          {[0, 1, 2].map((k) => (
            <rect key={k} x={FX + 4} y={FY + k * 110 + 4} width={102} height={102} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="12 9" rx={6} />
          ))}
        </g>
        <rect x={FX + 4} y={FY + 330} width={102} height={FH - 330 - 4} fill={C.red} opacity={0.5 * gapO} />
        {tiles}
        {tileDrop > 0 && <rect x={FX + 2} y={FY - 90 * (1 - tileDrop) + 2} width={TILE - 4} height={TILE - 4} rx={6} fill="rgba(12,194,129,0.22)" stroke={GRN} strokeWidth={4} opacity={tileDrop * (1 - F(f, T(4, 0.0), 6))} />}
        <VGroup cx={1470} cy={665} s={0.62} o={vennOn}>
          <VennBase labels={['84', '120']} labelSize={80} />
          {f >= T(2, 0.7) && (
            <>
              {[0, 1, 2].map((i) => <Card key={`m${i}`} x={730} y={[360, 470, 580][i]} t={['2', '2', '3'][i]} kind="M" o={cardsIn(i)} />)}
              <Card x={430} y={470} t="7" kind="L" o={cardsIn(3)} />
              <Card x={1030} y={400} t="2" kind="R" o={cardsIn(4)} />
              <Card x={1030} y={540} t="5" kind="R" o={cardsIn(5)} />
            </>
          )}
        </VGroup>
      </Stage>
      <Mk x={885} y={500} ok={false} start={T(0, 0.55)} out={T(1, 0.0)} />
      <div style={{ position: 'absolute', left: FX + 2, top: 128, fontSize: 70, fontWeight: 900, color: GRN, opacity: lab12 }}>12</div>
      <Eq x={980} y={175} start={T(0, 0.3)} out={T(1, 0.0)} tex={`\\text{side divides } ${tA('84')} \\text{ and } ${tB('120')}`} size={52} />
      <Eq x={980} y={165} start={T(1, 0.35)} out={T(2, 0.0)} tex={`${tG('\\text{GCD}')}`} size={110} />
      <Eq x={980} y={200} start={T(2, 0.1)} out={T(4, 0.0)} tex={`${tA('84')} = 2^2 \\times 3 \\times 7`} size={56} />
      <Eq x={980} y={285} start={T(2, 0.5)} out={T(4, 0.0)} tex={`${tB('120')} = 2^3 \\times 3 \\times 5`} size={56} />
      <SRow x={980} y={370} size={56} out={T(4, 0.0)} parts={[[`${tG('\\text{GCD}')} = 2^2 \\times 3 =`, T(3, 0.12)], [tG('12'), T(3, 0.84)]]} />
      <div style={{ position: 'absolute', left: FX + 4, top: 138, width: 140, height: 88, borderRadius: 44, background: C.card, boxShadow: '0 6px 20px rgba(30,40,80,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: counterCol, opacity: counterO }}>{counter}</div>
      <div style={{ opacity: 1 }}>
        <SRow x={980} y={175} size={64} parts={[[`${tA('84')} \\div 12 =`, T(4, 0.02)], [tA('7'), T(4, 0.22)]]} />
        <SRow x={980} y={275} size={64} parts={[[`${tB('120')} \\div 12 =`, T(4, 0.32)], [tB('10'), T(4, 0.58)]]} />
        <SRow x={980} y={375} size={72} parts={[['7 \\times 10 =', T(4, 0.66)], [tG('70'), hit]]} />
      </div>
      {chipScale > 0 && (
        <div style={{ position: 'absolute', left: 980, top: 520, transform: `scale(${chipScale})`, transformOrigin: 'left center', background: C.green, color: '#fff', borderRadius: 40, padding: '6px 44px', fontSize: 100, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>70</div>
      )}
      <Confetti x={1100} y={560} start={hit + 4} seed={12} />
      <Chime at={T(4, 0.97)} />
      <Say x={1330} y={520} w={560} start={T(5, 0.12)} size={38} color={C.muted}>tile size, not the count</Say>
      <div style={{ position: 'absolute', left: 1330, top: 590, opacity: F(f, T(5, 0.15), 8) }}>
        <div style={{ background: '#d9dce4', color: '#9aa0ad', borderRadius: 40, padding: '2px 40px', fontSize: 70, fontWeight: 900, display: 'inline-block' }}>12</div>
      </div>
      <div style={{ display: 'none' }}>{rowsOut}</div>
    </>
  );
};

// =====================================================================================
// Figure E2: the mystery number
// =====================================================================================
const Q2: React.FC<{ scene: Scene; ring?: boolean }> = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 110, top: 170, width: 1180, background: C.card, borderRadius: 34, padding: '28px 44px', fontSize: 62, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      <div style={{ opacity: scene.id === 'ex2' ? F(f, at(scene, 0, 0.3), 10) : 1 }}>
        <span style={{ color: AMB, fontWeight: 900 }}>b</span> is a positive whole number.
      </div>
      <div style={{ opacity: scene.id === 'ex2' ? F(f, at(scene, 1, 0.15), 10) : 1 }}>
        <Tex tex={`${tG('\\text{GCD}')}(${tA('10')}, ${tB('b')}) + ${tL('\\text{LCM}')}(${tA('10')}, ${tB('b')}) = 35`} size={62} />
      </div>
      <div style={{ opacity: scene.id === 'ex2' ? F(f, at(scene, 1, 0.85), 10) : 1 }}>
        What is <span style={{ color: AMB, fontWeight: 900 }}>b</span>?
      </div>
    </div>
  );
};
const CH2 = ['5', '15', '25', '30', '35'];

export const Ex2: SceneComponent = ({ scene }) => (
  <>
    <Q2 scene={scene} />
    <Chips x={110} y={640} items={CH2.map((label, i): ChipState => ({ label, start: at(scene, 2, 0.2 + i * 0.13) }))} />
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Q2 scene={scene} />
    <Chips x={110} y={640} items={CH2.map((label): ChipState => ({ label, start: -20 }))} />
    <Countdown scene={scene} seconds={5} x={1620} y={540} tick={TICK} />
  </>
);

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t: number) => at(scene, i, t);
  const rev = T(4, 0.9);
  const lcmVals = [34, 33, 30, 25];
  const gs = [1, 2, 5, 10];
  const rowY = (r: number) => 370 + r * 78;
  const rowIn = (r: number) => F(f, T(2, [0.4, 0.54, 0.68, 0.86][r]), 10);
  const mk = [T(3, 0.06), T(3, 0.12), T(3, 0.2), T(3, 0.28)];
  const col2 = F(f, T(3, 0.02), 8);
  const hiT = F(f, T(3, 0.24), 10);
  const rightOut = 1 - F(f, T(5, 0.0), 12);
  const venn = F(f, T(5, 0.2), 12) * (1 - F(f, T(6, 0.0), 10));
  const v6 = 1 - F(f, T(6, 0.0), 10);
  return (
    <>
      <Chips
        x={110}
        y={122}
        items={CH2.map((label, i): ChipState => ({
          label,
          start: -20,
          dim: [T(6, 0.1), undefined, T(7, 0.1), T(6, 0.45), T(6, 0.8)][i],
          right: i === 1 ? rev : undefined,
        }))}
        tags={{ 0: { text: 'GCD', start: T(6, 0.15) }, 3: { text: 'LCM', start: T(6, 0.5) }, 4: { text: 'the sum', start: T(6, 0.85) } }}
      />
      <div style={{ position: 'absolute', left: 930, top: 130, whiteSpace: 'nowrap' }}>
        <Tex tex={`${tG('\\text{GCD}')}(${tA('10')}, ${tB('b')}) + ${tL('\\text{LCM}')}(${tA('10')}, ${tB('b')}) = 35`} size={46} />
      </div>
      <Eq x={110} y={275} start={T(0, 0.08)} tex={`${tG('g')} = ${tG('\\text{GCD}')}`} size={60} />
      <Tag x={500} y={286} start={T(0, 0.4)} color={GRN} size={40}>g divides 10</Tag>
      {gs.map((g, i) => {
        const s = F(f, T(0, 0.6 + i * 0.1), 8);
        return (
          <div key={g} style={{ position: 'absolute', left: 110 + i * 130, top: 365, width: 110, height: 90, borderRadius: 20, background: 'rgba(12,194,129,0.15)', border: `4px solid ${GRN}`, color: GRN, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: s, transform: `scale(${0.7 + 0.3 * s})` }}>
            {g}
          </div>
        );
      })}
      <Eq x={110} y={475} start={T(1, 0.3)} tex={`${tL('\\text{LCM}')} = 35 - ${tG('g')}`} size={60} />
      <Tag x={110} y={560} start={T(1, 0.68)} color={VIO} size={40}>LCM is a multiple of 10</Tag>
      <SRow x={110} y={640} size={56} parts={[[`${tA('10')} \\times ${tB('b')} =`, T(4, 0.15)], [`${tG('5')} \\times ${tL('30')} =`, T(4, 0.36)], ['150', T(4, 0.6)]]} />
      <Eq x={110} y={715} start={T(4, 0.9)} tex={`${tB('b')} = ${tG('15')}`} size={64} />
      <Chime at={T(4, 0.97)} />
      {/* table */}
      <div style={{ opacity: rightOut }}>
        <div style={{ position: 'absolute', left: 1040, top: 275, opacity: F(f, T(2, 0.12), 10) }}>
          <Tex tex={tG('g')} size={52} />
        </div>
        <div style={{ position: 'absolute', left: 1180, top: 275, opacity: F(f, T(2, 0.12), 10) }}>
          <Tex tex={`${tL('\\text{LCM}')} = 35 - ${tG('g')}`} size={48} />
        </div>
        <div style={{ position: 'absolute', left: 1610, top: 285, fontSize: 36, fontWeight: 800, color: C.muted, opacity: col2 }}>multiple of 10?</div>
        <Stage>
          <rect x={1030} y={rowY(2) - 36} width={820} height={72} rx={18} fill={GRN} opacity={0.17 * hiT} />
          <line x1={1030} x2={1850} y1={332} y2={332} stroke={C.line} strokeWidth={4} opacity={F(f, T(2, 0.12), 10)} />
          {gs.map((g, r) => (
            <g key={g} opacity={rowIn(r)}>
              <text x={1075} y={rowY(r)} fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={GRN} textAnchor="middle" dominantBaseline="central">{g}</text>
              <text x={1380} y={rowY(r)} fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={VIO} textAnchor="middle" dominantBaseline="central">{lcmVals[r]}</text>
            </g>
          ))}
        </Stage>
        {mk.map((t, r) => <Mk key={r} x={1675} y={rowY(r) - 27} ok={r === 2} start={t} />)}
        <Eq x={1040} y={680} start={T(3, 0.6)} tex={`${tG('\\text{GCD} = 5')}`} size={56} />
        <Eq x={1400} y={680} start={T(3, 0.88)} tex={`${tL('\\text{LCM} = 30')}`} size={56} />
      </div>
      {/* check */}
      <Stage>
        <VGroup cx={1450} cy={460} s={0.6} o={venn}>
          <VennBase labels={['10', '15']} labelSize={80} />
          <Card x={730} y={470} t="5" kind="M" o={F(f, T(5, 0.3), 10)} />
        </VGroup>
      </Stage>
      <div style={{ opacity: v6 }}>
        <Eq x={1080} y={650} start={T(5, 0.55)} tex={`${tL('\\text{LCM}')} = 30`} size={56} />
        <Eq x={1080} y={725} start={T(5, 0.85)} tex={`${tG('5')} + ${tL('30')} = 35`} size={56} />
        <Mk x={1560} y={740} ok start={T(5, 0.95)} out={T(6, 0.0)} />
      </div>
      <Eq x={1040} y={290} start={T(7, 0.3)} tex={`${tL('\\text{LCM}')}(${tA('10')}, 25) = 50`} size={60} />
      <Eq x={1040} y={400} start={T(7, 0.66)} tex={`${tG('5')} + 50 = 55 \\ne 35`} size={60} />
      <Mk x={1720} y={414} ok={false} start={T(7, 0.9)} />
    </>
  );
};

void [pulse, tR, VennCards];
