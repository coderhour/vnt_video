import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { Arc, Box, Brace, CHIME, Card, Chip, Lbl, Mk, QCard, Strip, Svg, TexAt, TICK, Tile, tc, tx, win, type Geo, type TileSpec } from './parts';

const L = at;

// ============================================================ traps
const Head: React.FC<{ ch: string; val: string; start: number; end?: number; sub: string }> = ({ ch, val, start, end, sub }) => (
  <>
    <Card x={60} y={130} w={760} start={start} end={end} border={C.red} size={54}>
      <span style={{ color: C.red }}>Choice {ch}</span> · {val}
    </Card>
    <Lbl x={860} y={150} w={1000} size={46} color={C.red} start={start + 6} end={end}>{sub}</Lbl>
  </>
);

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const mg: Geo = { x: 110, y: 470, w: 100, gap: 12, h: 90 };
  const lg: Geo = { x: 110, y: 700, w: 100, gap: 12, h: 90 };
  const miniNum: TileSpec[] = [1, 2, 3, 4, 5, 6, 7].map((n) => ({ v: n, show: l(1, 0.1), size: 46, ...(n === 7 ? { hit: l(1, 0.3) } : {}) }));
  const miniList: TileSpec[] = Array.from({ length: 14 }, (_, i) => ({ v: i + 1, show: l(1, 0.5), size: 44, ...([4, 9, 14].includes(i + 1) ? { hit: l(1, 0.65 + 0.06 * [4, 9, 14].indexOf(i + 1)) } : {}) }));
  const bg: Geo = { x: 80, y: 440, w: 170, gap: 22, h: 100 };
  const bTiles: TileSpec[] = [['4', 0], ['10', 1], ['16', 2], ['…', 3], ['2026', 4]].map(([v, i], k) => ({ v, k: 'red' as const, show: l(2, 0.3 + 0.08 * (i as number)), size: 54, spot: undefined, ...(k === 3 ? { box: C.muted } : {}) }));
  const rem: TileSpec[] = ['1', '2', '3', '0', '1', '1', '2', '3', '0', '1'].map((v, i) => ({ v, k: 'rem' as const, show: l(3, 0.05), size: 52, ...(v === '0' ? { hit: l(3, 0.1) } : {}), ...(i === 4 || i === 5 ? { box: C.amber } : {}) }));
  const rg: Geo = { x: 110, y: 470, w: 150, gap: 20, h: 100 };
  const cg: Geo = { x: 110, y: 480, w: 150, gap: 20, h: 100 };
  const cTiles: TileSpec[] = [['4', 0], ['9', 1], ['14', 2], ['19', 3], ['…', 4], ['2024', 5]].map(([v, i], k) => ({ v, show: l(4, 0.1), size: 52, ...(k === 0 ? { dim: 0.35, box: C.red } : k === 4 ? {} : { hit: l(4, 0.3 + 0.06 * (k as number)) }) }));
  const eg: Geo = { x: 1050, y: 560, w: 200, gap: 20, h: 110 };
  return (
    <>
      {/* A */}
      <Head ch="A" val="289" start={l(0, 0.02)} end={l(2, 0)} sub="1 in every 7?" />
      <TexAt x={60} y={290} w={1000} align="left" size={68} start={l(0, 0.4)} end={l(2, 0)} tex={'2026 \\div 7 = 289.4\\ldots'} />
      <Strip g={mg} tiles={miniNum} end={l(2, 0)} />
      <Strip g={lg} tiles={miniList} end={l(2, 0)} />
      <Lbl x={110} y={400} w={900} size={44} color={C.muted} start={l(1, 0.1)} end={l(2, 0)}>counting numbers: every 7</Lbl>
      <Lbl x={110} y={630} w={900} size={44} color={C.green} start={l(1, 0.5)} end={l(2, 0)}>this list: every 5</Lbl>
      {/* B */}
      <Head ch="B" val="338" start={l(2, 0.02)} end={l(4, 0)} sub="loop of 6?" />
      <Strip g={bg} tiles={bTiles} end={l(3, 0)} />
      <Lbl x={80} y={590} w={1200} size={46} color={C.red} start={l(2, 0.6)} end={l(3, 0)}>spots 4, 10, 16, … 2026: that is 338 spots</Lbl>
      <Strip g={rg} tiles={rem} end={l(4, 0)} />
      <Svg>
        <line x1={tx(rg, 5) - 10} y1={rg.y - 40} x2={tx(rg, 5) - 10} y2={rg.y + 115} stroke={C.ink} strokeWidth={9} strokeLinecap="round" opacity={win(f, l(3, 0.4), l(4, 0))} />
      </Svg>
      <Lbl x={tx(rg, 5) - 30} y={rg.y + 130} w={300} align="right" size={42} color={C.amber} start={l(3, 0.5)} end={l(4, 0)}>ends a block</Lbl>
      <Lbl x={tx(rg, 5) + 10} y={rg.y + 130} w={400} align="left" size={42} color={C.amber} start={l(3, 0.65)} end={l(4, 0)}>starts the next</Lbl>
      {/* C */}
      <Head ch="C" val="404" start={l(4, 0.02)} end={l(5, 0)} sub="forgot the first hit" />
      <Strip g={cg} tiles={cTiles} end={l(5, 0)} />
      <Lbl x={tc(cg, 0)} y={cg.y + 125} w={260} align="center" size={42} color={C.red} start={l(4, 0.45)} end={l(5, 0)}>forgot me!</Lbl>
      <TexAt x={110} y={680} w={1000} align="left" size={68} color={C.red} start={l(4, 0.6)} end={l(5, 0)} tex={'404 + 1'} />
      {/* E */}
      <Head ch="E" val="406" start={l(5, 0.02)} sub="the leftover counted as a hit" />
      <TexAt x={60} y={290} w={1000} align="left" size={72} color={C.red} start={l(5, 0.2)} tex={'405 + 1 = 406'} />
      <Tile g={eg} i={0} t={{ v: '1', k: 'rem', show: l(5, 0.3), size: 60, spot: 'spot 2026' }} />
      <Mk ok={false} x={1250} y={535} start={l(5, 0.7)} />
      <Lbl x={1150} y={700} w={300} align="center" size={42} color={C.red} start={l(5, 0.6)}>remainder 1</Lbl>
    </>
  );
};

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => (
  <QCard x={180} y={200} w={1560} size={60} helper={false} ask="a_1,\ \ldots,\ a_{100}" divisor="5" marks={[at(scene, 0, 0.3), at(scene, 0, 0.4), at(scene, 0, 0.5), at(scene, 1, 0.5)]} />
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1060} size={42} helper={false} ask="a_1,\ \ldots,\ a_{100}" divisor="5" />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const g: Geo = { x: 150, y: 270, w: 160, gap: 20 };
  const tiles: TileSpec[] = [
    { v: '1', k: 'rem', spot: 1, show: 0, fill: l(0, 0.5) },
    { v: '2', k: 'rem', spot: 2, show: 0, fill: l(0, 0.7) },
    { v: '3', k: 'rem', spot: 3, show: 0, fill: l(0, 0.9) },
    { v: '2', k: 'rem', spot: 4, show: 0, fill: l(1, 0.7) },
    { v: '2', k: 'rem', spot: 5, show: 0, fill: l(2, 0.6) },
    { v: '0', k: 'rem', spot: 6, show: 0, fill: l(3, 0.5), hit: l(3, 0.6) },
    { v: '1', k: 'rem', spot: 7, show: 0, fill: l(4, 0.25) },
    { v: '1', k: 'rem', spot: 8, show: 0, fill: l(4, 0.5) },
    { v: '2', k: 'rem', spot: 9, show: 0, fill: l(4, 0.75) },
  ];
  const by = g.y - 8;
  const w2 = (a: number, b: number) => ({ x: tx(g, a) - 10, w: tx(g, b) + g.w + 10 - (tx(g, a) - 10) });
  return (
    <>
      <Strip g={g} tiles={tiles} />
      <Svg>
        <Box {...w2(0, 1)} y={by} h={126} start={l(4, 0.85)} end={l(5, 0.5)} color={C.violet} />
        <Box {...w2(7, 8)} y={by} h={126} start={l(4, 0.85)} end={l(5, 0.5)} color={C.violet} />
        <Arc x1={tc(g, 1)} y1={g.y + 122} x2={tc(g, 7)} y2={g.y + 122} start={l(4, 0.9)} end={l(5, 0.5)} bulge={50} w={6} />
        <Brace x1={tx(g, 0)} x2={tx(g, 6) + g.w} y={g.y + 150} start={l(5, 0.3)} color={C.green} />
      </Svg>
      <TexAt x={960} y={520} w={1500} size={66} start={l(1, 0.05)} end={l(2, 0)} tex={'2 \\times 3 + 1 = 7 = 5 + 2'} />
      <TexAt x={960} y={520} w={1500} size={66} start={l(2, 0.05)} end={l(3, 0)} tex={'3 \\times 2 + 1 = 7 = 5 + 2'} />
      <TexAt x={960} y={520} w={1500} size={66} start={l(3, 0.05)} end={l(4, 0)} tex={'2 \\times 2 + 1 = 5 = 5 + 0'} />
      <Lbl x={960} y={620} w={1200} size={52} color={C.green} align="center" start={l(3, 0.5)} end={l(4, 0)}>remainder 0: a hit!</Lbl>
      <Lbl x={tx(g, 0)} y={g.y + 168} w={1200} size={48} color={C.green} start={l(5, 0.45)}>loop of 7: 1, 2, 3, 2, 2, 0, 1</Lbl>
      <TexAt x={150} y={600} w={1000} align="left" size={68} start={l(5, 0.6)} end={l(6, 0.05)} tex={'7 \\times 14 = 98'} />
      <TexAt x={150} y={600} w={1000} align="left" size={68} start={l(6, 0.1)} tex={'100 - 98 = 2 \\text{ left over}'} />
      <Tile g={{ x: 1000, y: 590, w: 150, gap: 20 }} i={0} t={{ v: '1', k: 'rem', show: l(6, 0.2) }} />
      <Tile g={{ x: 1000, y: 590, w: 150, gap: 20 }} i={1} t={{ v: '2', k: 'rem', show: l(6, 0.3) }} />
      <Lbl x={1085} y={710} w={320} align="center" size={44} color={C.red} start={l(6, 0.4)}>no hit</Lbl>
      <TexAt x={150} y={700} w={1000} align="left" size={72} color={C.green} start={l(6, 0.85)} tex={'14 \\times 1 = 14'} />
      <Answer x={1650} y={720} value="14" start={l(6, 1)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const step = (i: number, label: string, x: number) => <Chip key={i} x={x} y={640} start={l(1, 0.1 + 0.28 * i)} color={C.violet} size={46} solid={i === 0}>{label}</Chip>;
  return (
    <>
      <TexAt x={960} y={170} w={1700} size={78} start={l(0, 0.1)} tex={'22 \\times 155 + 1 = 3411 = 3409 + 2'} />
      <TexAt x={960} y={420} w={1700} size={78} start={l(0, 0.45)} tex={'1 \\times 1 + 1 = 2'} />
      <Svg>
        <path d="M600 330 L600 400 M575 378 L600 404 L625 378" stroke={C.violet} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={win(useCurrentFrame(), l(0, 0.4))} />
      </Svg>
      <Lbl x={660} y={338} w={900} size={48} color={C.violet} start={l(0, 0.4)}>same remainder by 7: 2</Lbl>
      <Lbl x={1200} y={262} w={600} size={40} color={C.muted} start={l(0, 0.6)}>3409 = 7 × 487</Lbl>
      {step(0, 'find the loop', 120)}
      <Lbl x={560} y={650} w={80} size={52} color={C.muted} start={l(1, 0.35)}>→</Lbl>
      {step(1, 'hits per loop', 670)}
      <Lbl x={1130} y={650} w={80} size={52} color={C.muted} start={l(1, 0.65)}>→</Lbl>
      {step(2, 'check the leftovers', 1250)}
      <SignOff start={l(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};
void ease;
