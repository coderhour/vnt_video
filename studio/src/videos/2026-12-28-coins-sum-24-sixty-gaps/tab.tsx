import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { SFX, Sfx } from '../../lib/Short';
import { C } from '../../lib/theme';
import { AMB, Arc, BLU, Built, Cell, Chime, Coin, GAPS, GX, GY, Head, Lin, Tag, Txt, VIO, cue, gc, lineEnd, tA, tB, tG } from './kit';

const ac = (n: number): [number, number] => [GX(n % 5) + 100, GY(Math.floor(n / 5)) + 14];
const OPENER_OF = [0, 21, 7, 28, 14]; // column -> opener amount
const vArrow = (c: number, r: number): [[number, number], [number, number]] => [
  [GX(c) + 114, GY(r) + 24],
  [GX(c) + 114, GY(r + 1) + 62],
];

// Figure G for the pair 5 and 7, built row by row; every cell is white until it is turned green (made).
export const Columns: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, o: { end?: boolean; last?: boolean; shift?: number } = {}) => cue(scene, i, p, o);
  const tRows = t(0, 'write the amounts');
  const popT = (n: number) => tRows + Math.floor(n / 5) * 9 + (n % 5) * 2;
  const A7 = t(5, 'a single seven');
  const A14 = t(6, 'two sevens');
  const A21 = t(6, 'three sevens');
  const A28 = t(7, 'four sevens');
  const L = 35;
  const open: Record<number, [number, number]> = {
    0: [t(3, 'zero can be made'), t(3, 'so the whole')],
    7: [A7 + L, Math.max(t(5, 'seven and'), A7 + L + 8)],
    14: [A14 + L, A14 + L + 10],
    21: [A21 + L, A21 + L + 10],
    28: [A28 + L, A28 + L + 10],
  };
  const green = (n: number) => {
    const m = OPENER_OF[n % 5];
    if (n < m) return undefined;
    const [tm, tf] = open[m];
    return n === m ? tm : tf + 5 * ((n - m) / 5 - 1);
  };
  const tL6 = A7;
  const tMini = t(2, 'so once');
  const t4 = scene.lines[3].from;
  const miniY = [200, 310, 420, 530];
  const end = scene.frames;
  const arcs: [number, number, number, number][] = [
    [0, 7, A7, A14 + 12],
    [7, 14, A14, A21 + 12],
    [14, 21, A21, A28 + 12],
    [21, 28, A28, end],
  ];
  const tal = [
    [7, '1 × 7 → column 2', A7 + L],
    [14, '2 × 7 → column 4', A14 + L],
    [21, '3 × 7 → column 1', A21 + L],
    [28, '4 × 7 → column 3', A28 + L],
  ] as const;
  return (
    <>
      {[A7, A14, A21, A28].map((a) => (
        <Sfx key={a} at={a + L - 6} src={SFX.click} volume={0.25} />
      ))}
      {range(5).map((c) => {
        const m = OPENER_OF[c];
        return <Head key={c} cx={GX(c) + 64} y={106} label={String(c)} start={t(1, 'each column')} check={open[m][0] + 22} glow={c === 3 ? [t(7, 'the last column'), end] : undefined} />;
      })}
      <Txt x={815} y={110} start={t(1, 'each column')} color={C.muted}>← remainder</Txt>
      {range(35).map((n) => {
        const m = OPENER_OF[n % 5];
        return <Cell key={n} x={GX(n % 5)} y={GY(Math.floor(n / 5))} w={128} h={86} n={n} show={popT(n)} g={green(n)} open={n > 0 && n === m ? open[m][0] : undefined} />;
      })}
      <div style={{ position: 'absolute', inset: 0, zIndex: 6, pointerEvents: 'none' }}>
        <Stage>
          <Lin a={vArrow(1, 0)[0]} b={vArrow(1, 0)[1]} start={t(1, 'going down')} color={BLU} coin="5" cr={36} out={tMini} w={7} />
          <Lin a={vArrow(1, 1)[0]} b={vArrow(1, 1)[1]} start={t(1, 'going down') + 26} color={BLU} coin="5" cr={36} out={tMini} w={7} />
          <Lin a={vArrow(0, 1)[0]} b={vArrow(0, 1)[1]} start={t(4, 'fives never')} color={BLU} coin="5" cr={36} out={tL6} w={7} />
          {arcs.map(([a, b, s, o]) => (
            <Arc key={b} a={a === 14 ? [GX(4) + 20, GY(2) + 78] : ac(a)} b={ac(b)} bend={a === 14 ? [-135, -59] : [0, -90]} start={s} dur={L} color={VIO} coin="7" out={o} />
          ))}
          {[0, 1, 2].map((k) => (
            <Lin key={k} a={[1075, miniY[k] + 66]} b={[1075, miniY[k + 1] - 2]} start={tMini + 30 + k * 12} color={BLU} out={t4} w={6} />
          ))}
        </Stage>
      </div>
      <Coin x={72} y={GY(0) + 43} r={32} color={VIO} label="7" size={48} start={t(4, 'to reach')} out={tL6 + 2} />
      {/* the test pair */}
      <Tag x={880} y={200} start={t(0, 'small pair')} out={scene.lines[1].from} color={C.violet} light>test pair: 5 and 7</Tag>
      <Coin x={1560} y={250} r={64} color={BLU} label="5" size={64} start={t(0, 'five')} />
      <Coin x={1730} y={250} r={64} color={VIO} label="7" size={64} start={t(0, 'seven')} />
      {/* L1-L2 */}
      <Tag x={880} y={200} start={t(1, 'going down')} out={tMini} color={BLU} light>+5 = one row down</Tag>
      {['N', 'N+5', 'N+10', 'N+15'].map((lab, k) => (
        <Cell key={k} x={1000} y={miniY[k]} w={170} h={66} n={lab} size={48} show={tMini + k * 6} g={k === 0 ? tMini + 20 : tMini + 30 + k * 12 + 8} out={t4} />
      ))}
      <Tag x={880} y={625} start={tMini + 60} out={t4} color={C.primary} light>works ⇒ all below work</Tag>
      <Txt x={1210} y={331} start={tMini + 42} out={t4} color={BLU}>+5</Txt>
      {/* L3-L4 */}
      <Tag x={880} y={200} start={open[0][0]} out={tL6} color={C.primary} light>no coins</Tag>
      <Tag x={880} y={290} start={t(4, 'fives never')} out={tL6} color={BLU} light>fives: same column</Tag>
      <Tag x={880} y={380} start={t(4, 'to reach')} out={tL6} color={VIO} light>sevens: new column</Tag>
      {/* L5-L7 */}
      {tal.map(([n, label, s], k) => (
        <Tag key={n} x={880} y={200 + 90 * k} start={s} color={VIO} light>{label}</Tag>
      ))}
    </>
  );
};

// The same figure with its final colours: every cell above a column's first green is a gap.
export const Last: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, o: { end?: boolean; last?: boolean; shift?: number } = {}) => cue(scene, i, p, o);
  const tAmb = t(1, 'above each');
  const pulse0 = t(0, 'four sevens');
  const pul: Record<number, number> = { 7: pulse0, 14: pulse0 + 20, 21: pulse0 + 40, 28: pulse0 + 60 };
  const t23 = t(2, 'twenty three', { last: true });
  const tGen = t(3, 'in general');
  const tFour = t(4, 'the last gap');
  return (
    <>
      {range(5).map((c) => (
        <Head key={c} cx={GX(c) + 64} y={106} label={String(c)} start={-100} check={-100} />
      ))}
      <Txt x={815} y={110} start={-100} color={C.muted}>← remainder</Txt>
      {range(35).map((n) => {
        const m = OPENER_OF[n % 5];
        const made = n >= m;
        return (
          <Cell
            key={n}
            x={GX(n % 5)}
            y={GY(Math.floor(n / 5))}
            w={128}
            h={86}
            n={n}
            g={made ? -100 : undefined}
            a={made ? undefined : tAmb}
            open={n > 0 && n === m ? -100 : undefined}
            pulses={pul[n] !== undefined ? [pul[n]] : undefined}
            big={n === 23 ? t23 - 12 : undefined}
          />
        );
      })}
      <div style={{ position: 'absolute', inset: 0, zIndex: 6, pointerEvents: 'none' }}>
        <Stage>
          <Lin a={[GX(3) + 114, GY(5) + 20]} b={[GX(3) + 114, GY(4) + 62]} start={t(2, 'minus five')} color={BLU} out={tGen} w={8} />
        </Stage>
      </div>
      <Tag x={880} y={200} start={t(0, 'share no factor')} out={scene.lines[2].from} color={C.primary} size={48}>no common factor</Tag>
      <Tag x={880} y={290} start={t(0, 'four different columns')} out={scene.lines[2].from} color={C.primary} size={48}>→ 4 different columns</Tag>
      <Built x={880} y={225} anchor="l" size={64} parts={[`28 - ${tA('5')}`, `= ${tG('23')}`]} starts={[t(2, 'minus five'), t23 - 8]} out={tGen} />
      <Built x={880} y={330} anchor="l" size={56} parts={[`${tA('4')} \\cdot ${tB('7')} \\to (${tA('a')}-1)${tB('b')}`]} starts={[t(3, 'a minus one')]} />
      <Built x={880} y={430} anchor="l" size={56} parts={[`(${tA('a')}-1)${tB('b')}`, `- ${tA('a')}`]} starts={[t(3, 'one row up'), t(3, 'take away')]} out={tFour} />
      <Built x={880} y={530} anchor="l" size={56} parts={[`(${tA('a')}-1)${tB('b')} - ${tA('a')}`, `= ${tA('a')}${tB('b')}`, `- ${tB('b')}`, `- ${tA('a')}`]} starts={[tFour, t(4, 'a times b'), t(4, 'minus b'), t(4, 'minus a')]} />
      <Chime at={lineEnd(scene, 4)} />
    </>
  );
};
