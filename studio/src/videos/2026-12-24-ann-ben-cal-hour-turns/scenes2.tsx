import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Answer, Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Blocks, CHIME, Chip, Lbl, TexAt, WHO, Wall } from './base';
import { hourBlocks, tilesOf } from './scenes1';

const L = at;
const WX = 130, WY = 150, T = 100, BY = 690;
const BLK = (items: ReturnType<typeof hourBlocks>) => <Blocks x={WX} y={BY} w={100} items={items} />;

// ============================================================ sol1-parts
export const SolParts: SceneComponent = ({ scene }) => {
  const rows = [['Ann', '24 \\div 6', '= 4 an hour', 0], ['Ben', '24 \\div 8', '= 3 an hour', 1], ['Cal', '24 \\div 12', '= 2 an hour', 2]] as const;
  return (
    <>
      <Wall x={WX} y={WY} T={T} lines={L(scene, 0, 0.3)} />
      <Lbl x={820} y={150} size={64} color={C.violet} start={L(scene, 0, 0.5)}>24 pieces</Lbl>
      {rows.map(([n, tex, res, i]) => (
        <div key={n}>
          <Lbl x={820} y={290 + i * 110} size={56} color={WHO[i]} start={L(scene, 1, 0.3 + 0.2 * i)}>{n}</Lbl>
          <TexAt x={1000} y={280 + i * 110} size={62} tex={tex} start={L(scene, 1, 0.3 + 0.2 * i)} />
          <Lbl x={1380} y={292 + i * 110} size={52} color={WHO[i]} start={i === 0 ? L(scene, 2, 0.45) : L(scene, 3, i === 1 ? 0.3 : 0.75)}>{res}</Lbl>
        </div>
      ))}
    </>
  );
};

// ============================================================ sol1-rounds
export const SolRounds: SceneComponent = ({ scene }) => {
  const l3 = L(scene, 3, 0);
  const tiles = [...tilesOf(0, 9, (k) => L(scene, 0, 0.55 + 0.04 * k)), ...tilesOf(9, 18, (k) => L(scene, 1, 0.1 + 0.04 * k)), ...tilesOf(18, 22, (k) => L(scene, 3, 0.35 + 0.05 * k))];
  const blocks = hourBlocks(7, (k) => (k < 3 ? L(scene, 0, 0.5 + 0.12 * k) : k < 6 ? L(scene, 1, 0.1 + 0.1 * (k - 3)) : L(scene, 3, 0.3)));
  return (
    <>
      <Wall x={WX} y={WY} T={T} lines={0} tiles={tiles} ghost={[22, 23]} ghostAt={L(scene, 3, 0.7)} />
      {BLK(blocks)}
      <TexAt x={820} y={150} size={66} tex={'4 + 3 + 2 = 9'} start={L(scene, 0, 0.2)} end={l3} />
      <Lbl x={820} y={250} size={56} start={L(scene, 0, 0.55)} end={l3}>3 hours</Lbl>
      <Lbl x={820} y={340} size={56} start={L(scene, 1, 0.1)} end={l3}>18 pieces, 6 hours</Lbl>
      <Lbl x={820} y={430} size={56} color={C.violet} start={L(scene, 1, 0.65)} end={l3}>6 left</Lbl>
      <TexAt x={820} y={520} size={66} color={C.red} tex={'9 > 6'} start={L(scene, 2, 0.3)} end={l3} />
      <Chip x={1100} y={530} color={C.red} solid start={L(scene, 2, 0.5)} end={l3}>too many</Chip>
      <Lbl x={820} y={250} size={64} start={L(scene, 3, 0.6)}>7 hours</Lbl>
      <Lbl x={820} y={350} size={64} color={C.violet} start={L(scene, 3, 0.8)}>2 left</Lbl>
    </>
  );
};

// ============================================================ sol1-last
export const SolLast: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const BX = WX + 7 * 108;
  const reveal = L(scene, 3, 0.7);
  const tiles = [...tilesOf(0, 22, () => 0), ...tilesOf(22, 24, () => reveal)];
  return (
    <>
      <Wall x={WX} y={WY} T={T} lines={0} tiles={tiles} />
      {BLK(hourBlocks(7, () => 0))}
      <div style={{ position: 'absolute', left: BX, top: BY, display: 'flex', opacity: ease(f, L(scene, 0, 0.3), 10) }}>
        {[0, 1, 2].map((k) => <div key={k} style={{ width: 33, height: 90, boxSizing: 'border-box', background: k < 2 && f >= L(scene, 1, 0.2 + 0.2 * k) ? WHO[1] : C.violetSoft, border: `3px solid ${WHO[1]}`, borderRadius: k === 0 ? '14px 0 0 14px' : k === 2 ? '0 14px 14px 0' : 0 }} />)}
      </div>
      <Lbl x={BX + 50} y={BY + 100} w={300} align="center" size={48} color={C.violet} start={L(scene, 0, 0.7)} end={L(scene, 1, 0.1)}>20 min each</Lbl>
      <Lbl x={BX + 50} y={BY + 100} w={300} align="center" size={48} color={C.violet} start={L(scene, 1, 0.5)}>40 min</Lbl>
      <TexAt x={820} y={150} size={66} tex={'60 \\div 3 = 20'} start={L(scene, 0, 0.6)} end={L(scene, 2, 0)} />
      <TexAt x={820} y={270} size={66} tex={'2 \\times 20 = 40'} start={L(scene, 1, 0.4)} end={L(scene, 2, 0)} />
      <TexAt x={820} y={150} size={66} tex={'7 \\times 60 = 420'} start={L(scene, 2, 0.35)} />
      <TexAt x={820} y={270} size={66} tex={'420 + 40 = ?'} start={L(scene, 2, 0.75)} end={reveal} />
      <TexAt x={820} y={270} size={66} color={C.green} tex={'420 + 40 = 460'} start={reveal} />
      <Answer x={1600} y={440} value="460" start={reveal} chime={CHIME} />
      <Confetti x={1600} y={440} start={reveal} seed={460} />
    </>
  );
};

// ============================================================ sol2
export const Sol2: SceneComponent = ({ scene }) => {
  const e1 = L(scene, 1, 0.2), cut = L(scene, 2, 0.4), back = L(scene, 4, 0.6);
  const tiles = [
    ...tilesOf(0, 24, () => 0),
    { i: 24, who: 1, at: e1, end: back }, { i: 25, who: 2, at: e1 + 6, end: cut }, { i: 26, who: 2, at: e1 + 12, end: cut },
  ];
  const blocks = hourBlocks(9, (k) => (k < 8 ? 0 : L(scene, 1, 0.3)));
  blocks[7] = { ...blocks[7], at: e1, end: back }; // Ben's full hour; only 2/3 of it before e1 and after `back`
  blocks[8] = { ...blocks[8], end: cut };
  const l2 = L(scene, 2, 0), l4 = L(scene, 4, 0);
  return (
    <>
      <Wall x={WX} y={WY} T={T} lines={0} tiles={tiles} hot={[{ i: 24, at: L(scene, 3, 0.2), end: back }]} />
      {BLK(blocks)}
      <Blocks x={WX + 7 * 108} y={BY} w={100} items={[{ label: '', who: 1, at: 0, end: e1, frac: 0.67 }]} />
      <Blocks x={WX + 7 * 108} y={BY} w={100} items={[{ label: '', who: 1, at: back, frac: 0.67 }]} />
      <Lbl x={820} y={150} size={60} color={C.violet} start={L(scene, 0, 0.1)} end={l4}>Go too far, then step back</Lbl>
      <Lbl x={820} y={250} size={60} start={L(scene, 1, 0.55)} end={l2}>27 pieces</Lbl>
      <Lbl x={820} y={340} size={60} start={L(scene, 1, 0.55)} end={l2}>9 hours</Lbl>
      <Chip x={820} y={440} color={C.red} solid start={L(scene, 1, 0.8)} end={l2}>3 too many</Chip>
      <Lbl x={820} y={250} size={60} start={L(scene, 2, 0.7)} end={l4}>25 pieces</Lbl>
      <Lbl x={820} y={340} size={60} start={L(scene, 2, 0.7)} end={l4}>8 hours</Lbl>
      <Chip x={820} y={440} color={C.red} solid start={L(scene, 3, 0.1)} end={l4}>1 too many</Chip>
      <Lbl x={820} y={540} size={56} color={C.violet} start={L(scene, 3, 0.5)} end={l4}>Ben's piece: 20 min</Lbl>
      <TexAt x={820} y={250} size={66} tex={'8 \\times 60 = 480'} start={L(scene, 4, 0.2)} />
      <TexAt x={820} y={370} size={70} color={C.green} tex={'480 - 20 = 460'} start={L(scene, 4, 0.6)} />
      <Lbl x={820} y={540} w={900} size={56} color={C.violet} start={L(scene, 5, 0.1)}>Pick this when full rounds</Lbl>
      <Lbl x={820} y={620} w={900} size={56} color={C.violet} start={L(scene, 5, 0.1)}>end just past the finish</Lbl>
    </>
  );
};
