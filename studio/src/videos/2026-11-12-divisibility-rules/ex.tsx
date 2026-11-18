import { useCurrentFrame } from 'remotion';
import { fadeUp, pop } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { AMBER, F, GREEN, Tiles, VIOLET, tAm, tG, tR, tVi, type TileSpec } from './blocks';
import { Chime, Eq, Say, TICK, Tag } from './parts';
import { ChoiceChips, Strip, TestBox, type Chip } from './ui2';

const pulse = (f: number) => 0.5 + 0.5 * Math.sin(f / 5);

// ======================================================================== Example 1
export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = F(f, at(scene, 1, 0.1), 8);
  const tiles: TileSpec[] = [{ ch: '4' }, { ch: '7' }, { ch: q > 0.5 ? '?' : null, kind: 'box', glow: q > 0.5 ? pulse(f) * 0.8 : 0, ring: AMBER }, { ch: '2' }];
  return (
    <>
      <Tiles x={717} y={250} s={1.25} tiles={tiles} start={2} />
      <Tag x={860} y={500} start={at(scene, 0, 0.6)} color={VIOLET} size={68}>÷ 9</Tag>
    </>
  );
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sc: Scene = scene;
  const g = F(f, at(sc, 0, 0.55), 8);
  const fillT = at(sc, 2, 0.86);
  const filled = f >= fillT;
  const tiles: TileSpec[] = [
    { ch: '4', glow: g },
    { ch: '7', glow: g },
    filled ? { ch: '5', fill: 'rgba(33,196,93,0.28)', ring: C.green } : { ch: '?', kind: 'box', ring: AMBER },
    { ch: '2', glow: g },
  ];
  const BX = (n: number) => 200 + (n - 13) * 160;
  const BYY = 650;
  const bandO = F(f, at(sc, 1, 0.3), 10);
  const t22 = F(f, at(sc, 1, 0.62), 8);
  const m18 = pop(f, at(sc, 2, 0.34));
  return (
    <>
      <Tiles x={100} y={140} s={0.9} tiles={tiles} />
      <div style={{ position: 'absolute', left: 560, top: 150, display: 'flex', alignItems: 'center', gap: 20, background: C.card, borderRadius: 999, padding: '10px 36px', fontSize: 50, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', ...fadeUp(f, at(sc, 0, 0.04)) }}>
        Which rule? →
        <Tex tex="3 \cdot 9" size={56} color={VIOLET} />
        <span style={{ color: AMBER }}>digit sum</span>
      </div>
      <Eq x={100} y={300} start={at(sc, 0, 0.6)} tex={`4 + 7 + 2 = ${tAm('13')}`} size={76} />
      <Eq x={100} y={405} start={at(sc, 1, 0.08)} tex={`${tAm('13')} + \\square`} size={68} />
      <Eq x={100} y={510} start={at(sc, 2, 0.44)} tex={`18 - 13 = ${filled || f >= at(sc, 2, 0.62) ? tG('5') : '{\\color{transparent}5}'}`} size={76} />
      <Stage>
        <g opacity={bandO}>
          <rect x={BX(13)} y={BYY - 12} width={BX(22) - BX(13)} height={24} fill="rgba(245,159,10,0.35)" rx={12} />
          <line x1={BX(13) - 40} x2={BX(22) + 40} y1={BYY} y2={BYY} stroke="#9aa5b8" strokeWidth={4} />
          {Array.from({ length: 10 }, (_, k) => (
            <line key={k} x1={BX(13 + k)} x2={BX(13 + k)} y1={BYY - 22} y2={BYY + 22} stroke="#9aa5b8" strokeWidth={4} opacity={k === 9 ? t22 : 1} />
          ))}
          <text x={BX(13)} y={BYY + 70} fontSize={56} fontWeight={900} fill={AMBER} textAnchor="middle">13</text>
          <text x={BX(22)} y={BYY + 70} fontSize={56} fontWeight={900} fill={AMBER} textAnchor="middle" opacity={t22}>22</text>
        </g>
        {m18 > 0 && (
          <g transform={`translate(${BX(18)} ${BYY}) scale(${m18})`}>
            <circle r={30} fill={C.green} />
            <text y={-70} fontSize={64} fontWeight={900} fill={C.green} textAnchor="middle">18</text>
          </g>
        )}
      </Stage>
      <Chime at={at(sc, 2, 0.97)} />
    </>
  );
};

// ======================================================================== Example 2
const CH2 = ['1', '2', '3', '4', '6'];
const chips2 = (starts: (i: number) => number, over: Record<number, Partial<Chip>> = {}): Chip[] => CH2.map((label, i) => ({ label, start: starts(i), ...(over[i] ?? {}) }));
const Q2: React.FC<{ x: number; y: number; start: number; size?: number; center?: boolean }> = ({ x, y, start, size = 64, center }) => (
  <Say x={x} y={y} start={start} size={size} weight={900} w={1300} align={center ? 'center' : 'left'}>
    How many choices of <span style={{ color: VIOLET }}>A</span> and <span style={{ color: VIOLET }}>B</span>?
  </Say>
);
const t2 = (glow?: number): TileSpec[] => [{ ch: '3' }, { ch: 'A', kind: 'letter' }, { ch: '7', glow }, { ch: 'B', kind: 'letter', glow }];

export const Ex2: SceneComponent = ({ scene }) => (
  <>
    <Tiles x={717} y={170} s={1.25} tiles={t2()} start={2} />
    <Tag x={860} y={380} start={at(scene, 0, 0.8)} color={VIOLET} size={68}>÷ 36</Tag>
    <Q2 x={960} y={520} start={at(scene, 1, 0.3)} center />
    <ChoiceChips x={435} y={640} items={chips2((i) => at(scene, 2, 0.35 + i * 0.12))} gap={90} />
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Tiles x={100} y={140} s={0.8} tiles={t2()} />
    <Tag x={450} y={160} start={0} color={VIOLET} size={52}>÷ 36</Tag>
    <Q2 x={100} y={300} start={0} size={52} />
    <ChoiceChips x={100} y={430} items={chips2(() => 0)} gap={34} size={52} />
    <Countdown scene={scene} seconds={5} x={1420} y={650} tick={TICK} />
  </>
);

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sc: Scene = scene;
  const glow = F(f, at(sc, 2, 0.2), 8);
  const boxesOut = at(sc, 6, 0.0);
  const bx = 100;
  const rx = 970;
  const ro = F(f, at(sc, 6, 0.0), 10);
  const hit = at(sc, 6, 0.86);
  const countO = pop(f, at(sc, 6, 0.85));
  return (
    <>
      <Tiles x={100} y={130} s={0.8} tiles={t2(glow)} />
      <Eq x={470} y={135} start={at(sc, 0, 0.1)} tex={`36 = ${tVi('4')} \\times ${tVi('9')}`} size={72} />
      <Tag x={880} y={150} start={at(sc, 0, 0.55)} color={VIOLET} size={46}>share no factor except 1</Tag>

      <TestBox x={bx} y={290} w={850} h={540} title="÷ 4" start={at(sc, 1, 0.2)} out={boxesOut}>
        <Strip x={22} y={140} from={70} to={79} lit={[72, 76]} start={at(sc, 2, 0.35)} litStart={at(sc, 2, 0.6)} out={boxesOut} />
        <Eq x={26} y={260} start={at(sc, 2, 0.78)} tex={`${tVi('B')} = 2 \\text{ or } ${tVi('B')} = 6`} size={64} out={boxesOut} />
      </TestBox>
      <TestBox x={rx} y={290} w={850} h={540} title="÷ 9" start={at(sc, 1, 0.3)} out={boxesOut}>
        <Eq x={26} y={110} start={at(sc, 3, 0.35)} tex={`3 + ${tVi('A')} + 7 + ${tVi('B')} = ${tAm('10')} + ${tVi('A')} + ${tVi('B')}`} size={50} out={boxesOut} />
        <Eq x={26} y={190} start={at(sc, 4, 0.1)} out={at(sc, 5, 0.0)} tex={`${tVi('B')} = 2: \\quad ${tAm('12')} + ${tVi('A')}`} size={56} />
        <Strip x={22} y={290} from={12} to={21} lit={[18]} start={at(sc, 4, 0.3)} litStart={at(sc, 4, 0.55)} out={at(sc, 5, 0.0)} />
        <Eq x={26} y={400} start={at(sc, 4, 0.75)} out={at(sc, 5, 0.0)} tex={`${tVi('A')} = 6`} size={68} />
        <Eq x={26} y={190} start={at(sc, 5, 0.1)} out={boxesOut} tex={`${tVi('B')} = 6: \\quad ${tAm('16')} + ${tVi('A')}`} size={56} />
        <Strip x={22} y={290} from={16} to={25} lit={[18]} start={at(sc, 5, 0.3)} litStart={at(sc, 5, 0.55)} out={boxesOut} />
        <Eq x={26} y={400} start={at(sc, 5, 0.75)} out={boxesOut} tex={`${tVi('A')} = 2`} size={68} />
      </TestBox>

      <div style={{ opacity: ro }}>
        <Tiles x={300} y={300} start={at(sc, 6, 0.1)} tiles={[{ ch: '3' }, { ch: '6', fill: 'rgba(12,194,129,0.2)' }, { ch: '7' }, { ch: '2', fill: 'rgba(12,194,129,0.2)' }]} />
        <Tiles x={1230} y={300} start={at(sc, 6, 0.4)} tiles={[{ ch: '3' }, { ch: '2', fill: 'rgba(12,194,129,0.2)' }, { ch: '7' }, { ch: '6', fill: 'rgba(12,194,129,0.2)' }]} />
      </div>
      {countO > 0 && (
        <div style={{ position: 'absolute', left: 960 - 80, top: 290, width: 160, height: 160, borderRadius: '50%', background: C.green, color: '#fff', fontSize: 110, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${countO})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>2</div>
      )}
      <ChoiceChips
        x={435}
        y={600}
        gap={90}
        items={chips2((i) => at(sc, 6, 0.3 + i * 0.05), { 1: { right: hit }, 0: { dim: at(sc, 7, 0.15) }, 3: { dim: at(sc, 7, 0.55) }, 4: { dim: at(sc, 8, 0.15) }, 2: { dim: at(sc, 8, 0.6) } })}
        out={undefined}
        tags={{
          0: { text: 'stopped early', start: at(sc, 7, 0.2) },
          3: { text: '÷ 4 on B alone', start: at(sc, 7, 0.6), dy: 46 },
          4: { text: 'only "B even"', start: at(sc, 8, 0.2) },
          2: { text: '1 A per B', start: at(sc, 8, 0.65) },
        }}
      />
      <Chime at={at(sc, 6, 0.97)} />
      <Confetti x={960} y={420} start={hit + 4} seed={5} />
    </>
  );
};

// ======================================================================== Example 3
const CH3 = ['9', '11', '18', '22', '99'];
const chips3 = (starts: (i: number) => number, over: Record<number, Partial<Chip>> = {}): Chip[] => CH3.map((label, i) => ({ label, start: starts(i), ...(over[i] ?? {}) }));
const ones = (n: number, o: (i: number) => number = () => 1): TileSpec[] => Array.from({ length: n }, (_, i) => ({ ch: '1', o: o(i) }));

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ghostO = F(f, at(scene, 0, 0.7), 14);
  const tiles: TileSpec[] = Array.from({ length: 16 }, (_, i) => ({ ch: '1', o: i < 4 ? 1 : ghostO * Math.max(0.15, 0.6 - (i - 4) * 0.04) }));
  return (
    <>
      <Tiles x={100} y={170} tiles={tiles} start={2} />
      <div style={{ position: 'absolute', left: 1740, top: 190, fontSize: 80, fontWeight: 900, color: C.muted, opacity: ghostO }}>…</div>
      <Tag x={100} y={360} start={at(scene, 0, 0.82)} color={VIOLET} size={68}>÷ 99</Tag>
      <Say x={960} y={360} start={at(scene, 1, 0.55)} size={76} weight={900} w={800}>
        ones: <span style={{ color: AMBER }}>?</span>
      </Say>
      <ChoiceChips x={255} y={580} items={chips3((i) => at(scene, 2, 0.35 + i * 0.12))} gap={190} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Tiles x={100} y={140} s={0.8} tiles={ones(16, (i) => (i < 4 ? 1 : Math.max(0.15, 0.6 - (i - 4) * 0.04)))} />
    <Tag x={100} y={270} start={0} color={VIOLET} size={52}>÷ 99</Tag>
    <Say x={420} y={262} start={0} size={52} weight={900} w={900}>fewest ones: <span style={{ color: AMBER }}>?</span></Say>
    <ChoiceChips x={100} y={430} items={chips3(() => 0)} gap={34} size={52} />
    <Countdown scene={scene} seconds={5} x={1420} y={650} tick={TICK} />
  </>
);

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sc: Scene = scene;
  const out6 = at(sc, 6, 0.0);
  const ro = 1 - F(f, out6, 10);
  // right box tiles: x0 = 1000, pitch 70
  const TX = 1000;
  const TY = 410;
  const P = 70;
  const L8 = at(sc, 3, 0.2);
  const to6 = F(f, at(sc, 4, 0.0), 8);
  const to7 = F(f, at(sc, 5, 0.0), 8);
  // tiles are right-aligned: position p = 7 is the ones tile (sign +), signs alternate going left
  const s4 = at(sc, 4, 0.0);
  const s5 = at(sc, 5, 0.0);
  const tileO = (p: number) => {
    const base = F(f, L8 + (7 - p) * 3, 8);
    if (f < s4) return base;
    if (f < s5) return p >= 2 ? 1 : 1 - to6;
    return p >= 2 ? 1 : p === 1 ? to7 : 0;
  };
  const popPair = (k: number, line: number) => F(f, at(sc, line, 0.5 + k * 0.1), 8);
  const pairs = [0, 1, 2].map((k) => (f >= s5 ? popPair(k, 5) : popPair(k, 4)));
  const pairOf = (p: number) => (p >= 2 ? pairs[Math.floor((7 - p) / 2)] : 0);
  const tilesRow: TileSpec[] = Array.from({ length: 8 }, (_, p) => {
    const last = p === 1 && f >= s5;
    return { ch: '1', o: tileO(p) * (1 - pairOf(p)), glow: last ? 0.6 + 0.4 * pulse(f) : 0 };
  });
  const sgn = (p: number) => ((7 - p) % 2 === 0 ? '+' : '−');
  const rowTex = f >= s5 ? tR('1 - 1 + 1 - 1 + 1 - 1 + 1 = 1') : f >= s4 ? '-1 + 1 - 1 + 1 - 1 + 1 = 0' : '\\dots - 1 + 1 - 1 + 1';
  const rowStart = f >= s5 ? at(sc, 5, 0.05) : f >= s4 ? at(sc, 4, 0.05) : at(sc, 3, 0.5);
  const hit = at(sc, 6, 0.95);
  const m18 = pop(f, at(sc, 6, 0.8));
  const show18 = f >= at(sc, 6, 0.8);
  const NL = (n: number) => 300 + (n / 9) * 420;
  return (
    <>
      <Eq x={100} y={135} start={at(sc, 0, 0.1)} out={out6} tex={`99 = ${tVi('9')} \\times ${tVi('11')}`} size={72} />
      <Tag x={720} y={152} start={at(sc, 0, 0.55)} out={out6} color={VIOLET} size={46}>share no factor except 1</Tag>
      <div style={{ opacity: ro }}>
        <TestBox x={100} y={290} w={850} h={540} title="÷ 9" start={at(sc, 0, 0.7)}>
          <Eq x={30} y={130} start={at(sc, 1, 0.3)} tex="\text{digit sum} = \text{number of ones}" size={50} />
          <Eq x={30} y={230} start={at(sc, 2, 0.15)} tex={`\\text{must be a multiple of } ${tVi('9')}`} size={54} />
        </TestBox>
        <TestBox x={970} y={290} w={850} h={540} title="÷ 11" start={at(sc, 0, 0.8)}>
          <div style={{ position: 'absolute', left: 0, top: 0 }}>
            <Tiles x={100} y={120} s={0.7} gap={12} tiles={tilesRow} />
            <div style={{ position: 'absolute', left: 48, top: 125, fontSize: 56, fontWeight: 900, color: C.muted, opacity: F(f, L8 + 20, 8) * (1 - to6) }}>…</div>
            {Array.from({ length: 8 }, (_, p) => (
              <div key={p} style={{ position: 'absolute', left: 100 + p * P, top: 205, width: 62, textAlign: 'center', fontSize: 64, fontWeight: 900, color: AMBER, opacity: F(f, at(sc, 3, 0.55) + (7 - p) * 4, 8) * tileO(p) * (1 - pairOf(p)) }}>
                {sgn(p)}
              </div>
            ))}
            {[0, 1, 2].map((k) => {
              const t = f >= s5 ? at(sc, 5, 0.3 + k * 0.1) : at(sc, 4, 0.3 + k * 0.1);
              return (
                <div key={`b${k}`} style={{ position: 'absolute', left: 100 + (6 - 2 * k) * P + 2, top: 200, width: 62 + P - 4, height: 14, border: `5px solid ${AMBER}`, borderTop: 'none', borderRadius: '0 0 14px 14px', opacity: F(f, t, 6) * (1 - pairs[k]) * (f >= s4 ? 1 : 0) }} />
              );
            })}
            {[0, 1, 2].map((k) => (
              <div key={k} style={{ position: 'absolute', left: 100 + (6 - 2 * k) * P, top: 120, width: 62 + P, textAlign: 'center', fontSize: 70, fontWeight: 900, color: AMBER, opacity: pairs[k], transform: `scale(${0.6 + 0.4 * pairs[k]})` }}>
                0
              </div>
            ))}
          </div>
          <Eq x={30} y={300} start={rowStart} tex={rowTex} size={50} />
          <Tag x={30} y={400} start={at(sc, 4, 0.78)} out={at(sc, 5, 0.0)} color={GREEN} size={40}>0 is a multiple of 11 ✓</Tag>
          <Tag x={30} y={400} start={at(sc, 5, 0.72)} color={VIOLET} size={40}>even number of ones</Tag>
        </TestBox>
      </div>
      <div style={{ opacity: 1 - ro }}>
        <Eq x={330} y={150} start={at(sc, 6, 0.1)} tex={`${tVi('\\text{multiple of } 9')} \\text{ and } ${tAm('\\text{even}')} \\Rightarrow ${show18 ? tG('18') : '{\\color{transparent}18}'}`} size={72} />
        <Stage>
          <g opacity={F(f, at(sc, 6, 0.1), 10)}>
            <line x1={NL(0)} x2={NL(27)} y1={430} y2={430} stroke="#9aa5b8" strokeWidth={5} />
            {[0, 9, 18, 27].map((n) => (
              <line key={n} x1={NL(n)} x2={NL(n)} y1={410} y2={450} stroke="#9aa5b8" strokeWidth={5} />
            ))}
            <circle cx={NL(9)} cy={430} r={22} fill="#c9ced9" />
            <text x={NL(9)} y={510} fontSize={56} fontWeight={900} fill="#8a91a0" textAnchor="middle">9</text>
            <text x={NL(9)} y={365} fontSize={44} fontWeight={800} fill={C.muted} textAnchor="middle" opacity={F(f, at(sc, 6, 0.3), 8)}>odd</text>
          </g>
          {m18 > 0 && (
            <g transform={`translate(${NL(18)} 430) scale(${m18})`}>
              <circle r={32} fill={C.green} />
              <text y={80} fontSize={64} fontWeight={900} fill={C.green} textAnchor="middle">18</text>
              <text y={-70} fontSize={44} fontWeight={800} fill={C.green} textAnchor="middle">even</text>
            </g>
          )}
        </Stage>
      </div>
      <ChoiceChips
        x={255}
        y={650}
        gap={190}
        size={52}
        items={chips3((i) => at(sc, 6, 0.3 + i * 0.05), { 2: { right: hit }, 0: { dim: at(sc, 7, 0.2) }, 1: { dim: at(sc, 8, 0.2) }, 3: { dim: at(sc, 8, 0.6) }, 4: { wrong: at(sc, 9, 0.3) } })}
        tags={{
          0: { text: '÷9 ✓  ÷11 ✗ (odd)', start: at(sc, 7, 0.25) },
          1: { text: '÷9 ✗  ÷11 ✗', start: at(sc, 8, 0.25) },
          3: { text: '÷11 ✓  ÷9 ✗', start: at(sc, 8, 0.65) },
          4: { text: 'odd → ÷11 ✗', start: at(sc, 9, 0.35), color: C.red },
        }}
      />
      <Tag x={1180} y={560} start={at(sc, 9, 0.6)} color={C.red} size={44}>not a multiple of 99!</Tag>
      <Chime at={hit + 8} />
      <Confetti x={800} y={430} start={hit + 4} seed={7} />
    </>
  );
};

void tG;
void Stage;
void Chime;
