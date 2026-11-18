import { useCurrentFrame } from 'remotion';
import { pop } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ZH_FONT } from '../../lib/fonts';
import { Confetti } from '../../lib/ui';
import { E1_CUTS, F, GHOST, NEUTRAL, RectFig, SLATE, mix, type TileSet } from './fig';
import { AMB, BLU, CHIME, Chime, Chips, Eq, GRN, Mk, Say, TICK, Tag, TokRow, VIO, cl, rv, tA, tB, tG, tR, type ChipState, type Tok } from './parts';

// ---------------------------------------------------------------- Example 1: Figure E1 (1309 x 1001)
const EX = 200;
const EY = 260;
const EK = 0.45;
const ep = (u: number, v: number): [number, number] => [EX + u * EK, EY + v * EK];
const PX1 = 860;

const E1Q: React.FC = () => (
  <Say x={160} y={135} start={-20} size={56} weight={800} w={1600}>
    求 <span style={{ color: AMB }}>1001</span> 和 <span style={{ color: BLU }}>1309</span> 的<span style={{ color: GRN }}>最大公因数</span>和<span style={{ color: C.ink, fontWeight: 900 }}>最小公倍数</span>。
  </Say>
);

export const Ex1: SceneComponent = ({ scene }) => (
  <>
    <Say x={160} y={135} start={at(scene, 0, 0.05)} size={56} weight={800} w={1600}>
      求 <span style={{ color: AMB }}>1001</span> 和 <span style={{ color: BLU }}>1309</span> 的<span style={{ color: GRN }}>最大公因数</span>和<span style={{ color: C.ink, fontWeight: 900 }}>最小公倍数</span>。
    </Say>
    <Stage>
      <RectFig ox={EX} oy={EY} k={EK} w={1309} h={1001} cuts={E1_CUTS} cutAt={[1e9, 1e9, 1e9, 1e9]} wl={{ text: '1309', color: BLU }} hl={{ text: '1001', color: AMB }} labSize={52} />
    </Stage>
  </>
);

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cutAt = [at(scene, 1, 0.62), at(scene, 3, 0.15), at(scene, 3, 0.4), at(scene, 3, 0.62)];
  const labAt = [at(scene, 1, 0.72), 1e9, 1e9, at(scene, 4, 0.72)];
  const gcdAt = at(scene, 7, 0.55);
  const sets: TileSet[] = [{ tiles: [0, 1, 2, 3].map((i) => ({ x: 1001 + 77 * i, y: 924, s: 77, cut: -1 })), at: at(scene, 6, 0.1), step: 10 }];
  const outA = at(scene, 8, 0);
  const inset = F(f, at(scene, 6, 0.08), 12) * (1 - F(f, at(scene, 8, 0), 10));
  const SQ = 77 * EK * 3;
  const [bx0, by0] = ep(1001, 924);
  const [bx1, by1] = ep(1309, 1001);
  const IX = 225;
  const IY = 580;
  const row = (y: number, tex: string, start: number, size = 48) => <Eq key={y} x={PX1} y={y} start={start} out={outA} tex={tex} size={size} />;
  return (
    <>
      <E1Q />
      <Stage>
        <RectFig ox={EX} oy={EY} k={EK} w={1309} h={1001} cuts={E1_CUTS} cutAt={cutAt} labAt={labAt} lefts={[{ text: '308', color: VIO }, { text: '', color: VIO }, { text: '', color: VIO }, { text: '', color: VIO }]} glow={gcdAt} tileSets={sets} wl={{ text: '1309', color: BLU }} hl={{ text: '1001', color: AMB }} labSize={52} />
        <text x={bx1 + 8} y={(by0 + by1) / 2 + 2} dominantBaseline="central" fontFamily="inherit" fontWeight={900} fontSize={44} fill={mix(VIO, GRN, F(f, gcdAt, 12))} opacity={F(f, labAt[3], 8)}>77</text>
        {inset > 0 && (
          <g opacity={inset}>
            <rect x={bx0 - 3} y={by0 - 3} width={bx1 - bx0 + 6} height={by1 - by0 + 6} fill="none" stroke={GRN} strokeWidth={3} strokeDasharray="8 6" />
            <line x1={IX + 4 * SQ} y1={IY} x2={bx1 + 3} y2={by0 - 3} stroke={GRN} strokeWidth={2.5} strokeDasharray="6 6" />
            <line x1={IX + 4 * SQ} y1={IY + SQ} x2={bx1 + 3} y2={by1 + 3} stroke={GRN} strokeWidth={2.5} strokeDasharray="6 6" />
            <rect x={IX} y={IY} width={4 * SQ} height={SQ} fill={C.card} stroke={SLATE} strokeWidth={3} />
            {[0, 1, 2, 3].map((i) => {
              const a = F(f, at(scene, 6, 0.12 + i * 0.09), 8);
              return (
                <g key={i} opacity={a}>
                  <rect x={IX + i * SQ + 3} y={IY + 3} width={SQ - 6} height={SQ - 6} rx={8} fill="rgba(12,194,129,0.16)" stroke={GRN} strokeWidth={4} />
                  <text x={IX + i * SQ + SQ / 2} y={IY + SQ / 2 + 2} textAnchor="middle" dominantBaseline="central" fontWeight={900} fontSize={40} fill={GRN}>77</text>
                </g>
              );
            })}
            <text x={IX + 2 * SQ} y={IY - 28} textAnchor="middle" fontWeight={900} fontSize={36} fill={C.muted}>放大 ×3</text>
          </g>
        )}
      </Stage>
      <Eq x={PX1} y={230} start={at(scene, 0, 0.3)} out={at(scene, 7, 0)} tex={`${tG()}(${tA()}, ${tB()}) = ${tG()}(${tR('a - b')}, ${tB()})`} size={44} />
      {row(300, `1309 - 1001 = ${rv(f, at(scene, 1, 0.8), '#7b61ff', '308')}`, at(scene, 1, 0.5))}
      {row(366, `${tG()}(1309, 1001) = ${tG()}(1001, ${tR('308')})`, at(scene, 2, 0.4), 46)}
      {row(432, `3 \\times 308 = ${rv(f, at(scene, 3, 0.86), '#333', '924')}`, at(scene, 3, 0.3))}
      {row(498, `1001 - 924 = ${rv(f, at(scene, 4, 0.7), '#7b61ff', '77')}`, at(scene, 4, 0.3))}
      {row(564, `${tG()}(1001, ${tR('308')}) = ${tG()}(308, ${tR('77')})`, at(scene, 5, 0.5), 46)}
      {row(630, `4 \\times 77 = 308`, at(scene, 6, 0.25))}
      <Tag x={1330} y={634} start={at(scene, 6, 0.85)} out={outA} color={VIO} size={38}>余数 0</Tag>
      <Eq x={1470} y={205} start={gcdAt} tex={`${tG()} = ${tG('77')}`} size={64} bg />
      <Chime at={at(scene, 7, 0.97)} />
      <Eq x={PX1} y={235} start={at(scene, 8, 0.3)} tex={`${tG()} \\times \\operatorname{lcm} = ${tA()} \\times ${tB()}`} size={44} />
      <Eq x={PX1} y={300} start={at(scene, 8, 0.6)} tex={`1001 \\div 77 = ${rv(f, at(scene, 8, 0.85), '#333', '13')}`} size={56} />
      <Eq x={PX1} y={400} start={at(scene, 9, 0.05)} tex={`\\operatorname{lcm} = \\dfrac{1001 \\times 1309}{77}`} size={60} />
      <Eq x={PX1} y={585} start={at(scene, 9, 0.22)} tex={`= 13 \\times 1309`} size={60} />
      <Eq x={PX1} y={665} start={at(scene, 9, 0.78)} tex={`= \\mathbf{17017}`} size={72} bg />
      <Chime at={at(scene, 9, 0.97)} />
    </>
  );
};

// ---------------------------------------------------------------- questions with choices (Examples 2 and 3)
const QCard: React.FC<{ parts: { n: React.ReactNode; s: number }[] }> = ({ parts }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 70, top: 120, width: 920, boxSizing: 'border-box', padding: '24px 34px', background: C.card, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 700, lineHeight: 1.45 }}>
      {parts.map((p, i) => (
        <span key={i} style={{ opacity: F(f, p.s, 10) }}>{p.n} </span>
      ))}
    </div>
  );
};
const PAUSE = <span style={{ fontFamily: ZH_FONT }}>暂停，试一试<span style={{ color: C.primary }}>！</span></span>;
const T = (s: string) => <span style={{ whiteSpace: 'nowrap' }}><Tex tex={s} size={50} /></span>;
const q2 = (scene: Scene) => [
  { n: <>最小的正整数 {T('n')} 是多少，</>, s: at(scene, 0, 0.35) },
  { n: <>能让 {T('n + 6')} 和 {T('4n + 1')} 有一个大于 {T('1')} 的公因数？</>, s: at(scene, 1, 0.0) },
];
const q3 = (scene: Scene) => [
  { n: <>{T('n')} 取遍所有的正整数，</>, s: at(scene, 0, 0.3) },
  { n: <>{T('n^2 + 10')} 与 {T('2n + 5')} 的<span style={{ color: GRN, fontWeight: 900 }}>最大公因数</span>最大可能是多少？</>, s: at(scene, 1, 0.0) },
];
const CY = 590;
const chips = (labels: string[], start: (i: number) => number, st: Partial<ChipState>[] = []): ChipState[] => labels.map((label, i) => ({ label, start: start(i), ...(st[i] ?? {}) }));
const L2 = ['5', '11', '17', '23', '29'];
const L3 = ['5', '13', '65', '130', '260'];

export const Ex2: SceneComponent = ({ scene }) => (
  <>
    <QCard parts={q2(scene)} />
    <Chips x={100} y={CY} items={chips(L2, (i) => at(scene, 2, 0.2 + i * 0.15))} />
  </>
);
export const Ex3: SceneComponent = ({ scene }) => (
  <>
    <QCard parts={q3(scene)} />
    <Chips x={100} y={CY} items={chips(L3, (i) => at(scene, 2, 0.2 + i * 0.15))} />
  </>
);

const Pause: React.FC<{ scene: Scene; q: React.ReactNode; labels: string[] }> = ({ scene, q, labels }) => (
  <>
    {q}
    <Chips x={100} y={CY} items={chips(labels, () => -20)} />
    <Countdown scene={scene} seconds={5} x={1440} y={540} tick={TICK} label={PAUSE} />
  </>
);
export const Try2: SceneComponent = ({ scene }) => <Pause scene={scene} labels={L2} q={<QCard parts={q2(scene).map((p) => ({ ...p, s: -20 }))} />} />;
export const Try3: SceneComponent = ({ scene }) => <Pause scene={scene} labels={L3} q={<QCard parts={q3(scene).map((p) => ({ ...p, s: -20 }))} />} />;

// ---------------------------------------------------------------- Example 2 solution
const PX2 = 1010;
const G = (s: string) => `{\\color{#0cc281}${s}}`;
export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const stageB = at(scene, 4, 0);
  const outAll = at(scene, 10, 0);
  const d = G('d');
  const strike = F(f, at(scene, 3, 0.4), 12);
  const sh = (t: number) => F(f, at(scene, 3, t), 10);
  const toks: Tok[] = [
    { tex: '(', show: sh(0.1) },
    { tex: '4n', strike, show: sh(0.12) },
    { tex: '+\\,24)', show: sh(0.15) },
    { tex: '-', show: sh(0.2) },
    { tex: '(', show: sh(0.25) },
    { tex: '4n', strike, show: sh(0.27) },
    { tex: '+\\,1)', show: sh(0.3) },
  ];
  const rev = at(scene, 7, 0.82);
  const colA = [at(scene, 10, 0.2), at(scene, 10, 0.32), at(scene, 10, 0.44)];
  const colB = [at(scene, 10, 0.6), at(scene, 10, 0.72), at(scene, 10, 0.86)];
  const cx = [1330, 1530, 1730];
  return (
    <>
      <QCard parts={q2(scene).map((p) => ({ ...p, s: -20 }))} />
      <Chips
        x={100}
        y={CY}
        items={chips(L2, () => -20, [{ wrong: at(scene, 11, 0.3) }, { wrong: at(scene, 11, 0.45) }, { right: rev }, { dim: at(scene, 9, 0.5) }, { wrong: at(scene, 11, 0.6) }])}
        tags={{ 3: { text: '这是 n + 6', start: at(scene, 9, 0.55) } }}
      />
      <Eq x={PX2} y={150} start={at(scene, 0, 0.25)} out={outAll} tex={`${d} = \\text{公因数}`} size={56} />
      <Tag x={PX2} y={235} start={at(scene, 0, 0.7)} out={outAll} color={VIO} size={42}>让含 n 的项抵消</Tag>
      <Eq x={PX2} y={330} start={at(scene, 1, 0.12)} out={stageB} tex={`${d}\\text{ 整除 }n + 6`} size={50} />
      <Eq x={PX2} y={400} start={at(scene, 1, 0.45)} out={stageB} tex={`\\Rightarrow ${d}\\text{ 整除 }4(n + 6) = ${rv(f, at(scene, 1, 0.8), '#333', '4n + 24')}`} size={50} />
      <Eq x={PX2} y={470} start={at(scene, 2, 0.4)} out={stageB} tex={`${d}\\text{ 整除 }4n + 1`} size={50} />
      <TokRow x={PX2} y={540} toks={toks} size={52} out={stageB} />
      <Eq x={PX2} y={610} start={at(scene, 3, 0.55)} out={stageB} tex={`= 24 - 1 = ${rv(f, at(scene, 3, 0.86), '#7b61ff', '23')}`} size={52} />
      <Eq x={PX2} y={330} start={at(scene, 4, 0.0)} out={at(scene, 5, 0.0)} tex={`${d}\\text{ 整除 }23`} size={50} />
      <Tag x={PX2} y={410} start={at(scene, 4, 0.55)} out={at(scene, 5, 0.0)} color={VIO} size={44}>23 是质数</Tag>
      <Eq x={PX2} y={410} start={at(scene, 5, 0.2)} out={outAll} tex={`${d} = ${rv(f, at(scene, 5, 0.42), '#7b61ff', '23')}`} size={52} />
      <Eq x={PX2} y={490} start={at(scene, 5, 0.65)} out={outAll} tex={`23\\text{ 整除 }n + 6`} size={50} />
      <Eq x={PX2} y={570} start={at(scene, 6, 0.5)} out={outAll} tex={`n + 6\\text{ 是 }23\\text{ 的倍数}`} size={50} />
      <Eq x={PX2} y={650} start={at(scene, 7, 0.3)} out={outAll} tex={`n + 6 = 23 \\Rightarrow n = ${rv(f, rev, '#21c45d', '17')}`} size={56} />
      <Eq x={PX2} y={740} start={at(scene, 8, 0.1)} out={outAll} tex={`4 \\times 17 + 1 = ${rv(f, at(scene, 8, 0.5), '#333', '69')} = ${rv(f, at(scene, 8, 0.78), '#333', '3 \\times 23')}`} size={50} />
      <Mk x={PX2 + 700} y={752} ok start={at(scene, 8, 0.92)} out={outAll} />
      <Chime at={at(scene, 7, 0.97)} />
      <Eq x={PX2} y={340} start={at(scene, 10, 0.05)} tex={`n`} size={56} />
      <Eq x={PX2} y={440} start={at(scene, 10, 0.05)} tex={`n + 6`} size={56} />
      {['5', '11', '29'].map((v, i) => (
        <Say key={v} x={cx[i] - 60} y={335} w={120} align="center" start={colA[i]} size={56} weight={900}>{v}</Say>
      ))}
      {['11', '17', '35'].map((v, i) => (
        <Say key={v} x={cx[i] - 60} y={435} w={120} align="center" start={colB[i]} size={56} weight={900} color={VIO}>{v}</Say>
      ))}
      {cx.map((x, i) => <Mk key={x} x={x - 27} y={530} ok={false} start={at(scene, 11, 0.3 + i * 0.15)} />)}
      <Tag x={PX2} y={640} start={at(scene, 11, 0.25)} color={C.red} size={42}>不是 23 的倍数</Tag>
    </>
  );
};

// ---------------------------------------------------------------- Example 3 solution
export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = G('d');
  const rev = at(scene, 7, 0.8);
  const out5 = at(scene, 5, 0);
  const out4 = out5;
  const outAll = at(scene, 7, 0);
  const st1 = F(f, at(scene, 4, 0.35), 12);
  const sh = (t: number) => F(f, at(scene, 4, t), 10);
  const toks: Tok[] = [
    { tex: '(', show: sh(0.12) },
    { tex: '4n^2', strike: st1, show: sh(0.15) },
    { tex: '+\\,40)', show: sh(0.2) },
    { tex: '-', show: sh(0.25) },
    { tex: '(', show: sh(0.3) },
    { tex: '4n^2', strike: st1, show: sh(0.32) },
    { tex: '-\\,25)', show: sh(0.36) },
  ];
  const beat = pop(f, rev, 30);
  const glow = F(f, rev, 10) * (1 - F(f, rev + 40, 20));
  return (
    <>
      <QCard parts={q3(scene).map((p) => ({ ...p, s: -20 }))} />
      <Chips
        x={100}
        y={CY}
        items={chips(L3, () => -20, [{ dim: at(scene, 8, 0.3) }, { dim: at(scene, 8, 0.45) }, { right: rev }, { wrong: at(scene, 10, 0.35) }, { wrong: at(scene, 10, 0.7) }])}
        tags={{ 3: { text: '偶数', start: at(scene, 10, 0.4) }, 4: { text: '偶数', start: at(scene, 10, 0.75) } }}
      />
      <Eq x={PX2} y={150} start={at(scene, 0, 0.25)} out={out5} tex={`${d} = \\gcd`} size={56} />
      <Tag x={PX2} y={235} start={at(scene, 0, 0.7)} out={out5} color={VIO} size={42}>让含 n 的项抵消</Tag>
      <Eq x={PX2} y={320} start={at(scene, 1, 0.12)} out={out4} tex={`${d}\\text{ 整除 }n^2 + 10`} size={50} />
      <Eq x={PX2} y={390} start={at(scene, 1, 0.5)} out={out5} tex={`4(n^2 + 10) = ${rv(f, at(scene, 1, 0.75), '#333', '4n^2 + 40')}`} size={50} />
      <Eq x={PX2} y={460} start={at(scene, 2, 0.15)} out={out4} tex={`${d}\\text{ 整除 }2n + 5`} size={50} />
      <Eq x={PX2} y={530} start={at(scene, 2, 0.6)} out={out4} tex={`(2n + 5)(2n - 5)`} size={50} />
      <Eq x={PX2} y={600} start={at(scene, 3, 0.6)} out={out5} tex={`= ${rv(f, at(scene, 3, 0.62), '#333', '4n^2 - 25')}`} size={50} />
      <TokRow x={PX2} y={680} toks={toks} size={50} out={out5} />
      <Eq x={PX2} y={750} start={at(scene, 4, 0.55)} out={out5} tex={`= 40 - (-25) = ${rv(f, at(scene, 4, 0.78), '#7b61ff', '65')}`} size={50} />
      <Tag x={PX2 + 560} y={756} start={at(scene, 4, 0.9)} out={out5} color={GRN} size={36}>d 整除 65</Tag>
      <Eq x={PX2} y={320} start={at(scene, 5, 0.4)} out={outAll} tex={`2n + 5 = 65 \\Rightarrow n = ${rv(f, at(scene, 5, 0.85), '#333', '30')}`} size={54} />
      <Eq x={PX2} y={410} start={at(scene, 6, 0.1)} out={outAll} tex={`30^2 + 10 = ${rv(f, at(scene, 6, 0.4), '#333', '910')} ${rv(f, at(scene, 6, 0.65), '#333', '\\;= 14 \\times 65')}`} size={52} />
      <Eq x={PX2} y={500} start={at(scene, 7, 0.1)} tex={`910\\text{ 和 }65\\text{ 都是 }65\\text{ 的倍数}`} size={46} />
      <Mk x={PX2 + 800} y={510} ok start={at(scene, 7, 0.45)} />
      {beat > 0 && (
        <div style={{ position: 'absolute', left: 1650 - 130, top: 290 - 130, width: 260, height: 260, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${beat})`, boxShadow: `0 16px 40px rgba(33,196,93,0.35), 0 0 ${60 * glow}px ${20 * glow}px rgba(33,196,93,0.6)` }}>
          65
        </div>
      )}
      <Confetti x={1650} y={290} start={rev + 2} seed={7} />
      <Chime at={at(scene, 7, 0.97)} />
      <Tag x={PX2} y={640} start={at(scene, 8, 0.4)} out={at(scene, 9, 0.3)} color={GRN} size={42}>能整除 65，但不是最大的</Tag>
      <Tag x={PX2} y={640} start={at(scene, 9, 0.35)} out={at(scene, 10, 0)} color={VIO} size={42}>2n + 5 是奇数，所以最大公因数也是奇数</Tag>
    </>
  );
};
void [GHOST, NEUTRAL, CHIME, cl];
