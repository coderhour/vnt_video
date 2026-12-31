import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import { HArrow, Lab, OR, Q, RED, Row, Tex, Tile, VIO } from './kit';
import { Eq, Mk, Say, TICK, Tag, wordsOf } from './parts';

// ================================================================= EXAMPLE 1
export const CH1 = ['50', '62', '73', '85', '97'];
const LIST = '3, 8, 13, 18, 23, 28, 33, 38, 43, 48, 53, 58, …';

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = wordsOf(scene);
  const unroll = ease(f, w(2, "don't write"), 40);
  const listO = 1 - ease(f, L(3, 0), 8);
  const tiles: [string, number][] = [['3', w(3, 'three to')], ['8', w(3, 'to eight', 1)], ['3', w(3, 'back to three', 2)], ['8', w(3, 'every number')]];
  const tOut = 1 - ease(f, L(6, 0), 8);
  const out = (nth: number) => w(4, 'out', 0, 0, nth);
  return (
    <>
      <Q start={L(0, 0.15)}>
        List: 3, 8, 13, 18, … (each number is 5 more). <Mark on={w(2, 'which of these')}><span style={{ fontWeight: 800 }}>Which of these</span></Mark> numbers is in the list?
      </Q>
      <Row
        y={325}
        items={CH1.map((v, i) => ({
          v,
          show: L(0, 0.75) + 3 * i,
          cross: [out(0), out(1), undefined, out(2), out(3)][i],
          green: i === 2 ? w(5, 'is c', 1) : undefined,
          tags: [[{ t: 'ends in 0', at: w(4, 'zero') }], [{ t: 'ends in 2', at: w(4, 'in two', 1) }], [], [{ t: 'ends in 5', at: w(4, 'in five', 1) }], [{ t: 'ends in 7', at: w(4, 'in seven', 1) }]][i],
        }))}
      />
      {unroll > 0 && listO > 0 && (
        <div style={{ position: 'absolute', left: 350, top: 560, width: 1240 * unroll, height: 80, overflow: 'hidden', fontSize: 60, fontWeight: 800, whiteSpace: 'nowrap', opacity: listO }}>{LIST}</div>
      )}
      <Tag x={960} y={690} center start={w(2, 'find a rule')} out={L(3, 0)} color={RED} size={52}>don't write it all out</Tag>
      <div style={{ opacity: tOut }}>
        <Lab x={150} y={608} w={300} start={w(3, 'last digit')} color={C.muted}>last digit:</Lab>
        {tiles.map(([v, t], i) => (
          <div key={i}>
            <Tile x={480 + i * 330} y={575} w={130} h={130} v={v} size={80} color={i % 2 ? OR : VIO} o={ease(f, t, 8)} />
            {i > 0 && <HArrow x={480 + i * 330 - 190} y={615} w={180} color={C.muted} o={ease(f, t - 8, 8)} />}
            {i > 0 && <Lab x={480 + i * 330 - 190} y={556} w={180} start={t - 8} color={C.muted}>+5</Lab>}
          </div>
        ))}
      </div>
      <Tag x={960} y={730} center start={w(3, 'ends in three')} color={VIO} size={56}>ends in 3 or 8</Tag>
      <Eq x={650} y={590} start={w(6, 'three plus')} size={72} tex="73=3+5\times14" />
      <Mk x={1290} y={602} ok start={w(6, 'really is')} size={64} />
    </>
  );
};

// ================================================================= EXAMPLE 2
export const CH2 = ['8', '11', '15', '22', '46'];
const Q2 = 'A farmer sells eggs to 3 buyers. Each buyer takes half of her eggs, plus 1 more egg. After the third buyer, she has 1 egg left. How many eggs did she start with?';

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = wordsOf(scene);
  const ts = [0, 1, 2, 3].map((i) => w(0, 'three buyers') + 6 * i);
  const one = f >= w(1, 'one egg left');
  return (
    <>
      <Q start={L(0, 0.1)}>{Q2}</Q>
      <Row y={372} items={CH2.map((v, i) => ({ v, show: L(0, 0.8) + 3 * i }))} sound={false} />
      {[0, 1, 2, 3].map((i) => (
        <div key={i}>
          <Tile x={205 + i * 460} y={595} w={130} h={130} v={i === 3 && one ? '1' : '?'} size={84} color={i === 3 && one ? C.green : VIO} o={ease(f, ts[i], 8)} />
          {i < 3 && <HArrow x={205 + 130 + i * 460 + 10} y={635} w={310} color={C.muted} o={ease(f, ts[i], 8)} />}
          {i < 3 && <Lab x={205 + 130 + i * 460} y={570} w={330} start={ts[i]}>buyer {i + 1}</Lab>}
          {i < 3 && <Lab x={205 + 130 + i * 460} y={690} w={330} start={w(1, 'half of') + 6 * i} color={OR}>half + 1</Lab>}
        </div>
      ))}
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Q x={100} w={1200}>{Q2}</Q>
    <Row y={460} x0={100} w={200} gap={14} h={130} size={72} items={CH2.map((v) => ({ v }))} sound={false} />
    <Countdown scene={scene} seconds={5} x={1560} y={390} tick={TICK} />
  </>
);

// ----------------------------------------------------------------- ex2-solve
const TY = 262;
const TX = (i: number) => 210 + i * 450;
/** one sum under the arrow it belongs to */
const Under: React.FC<{ i: number; row: 0 | 1; tex: string; start: number; out: number }> = ({ i, row, tex, start, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (1 - ease(f, out, 8));
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: TX(i) + 100, top: TY + 232 + row * 76, width: 400, textAlign: 'center', whiteSpace: 'nowrap', opacity: o }}>
      <Tex tex={tex} size={58} />
    </div>
  );
};
export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = wordsOf(scene);
  const flip = ease(f, w(1, 'flip each'), 14) * (1 - ease(f, w(5, 'forward'), 14)); // back again for the forward check
  const undo = f >= w(1, 'add the one') && f < w(5, 'forward');
  const back = [w(3, 'double twenty-two', 1), w(3, 'double ten', 1), w(2, 'double four', 1)]; // tile i is found
  const fin = f >= w(4, 'twenty-two');
  const rowOut = L(5, 0);
  const chkOut = L(7, 0);
  // [arrow, row, tex, start, out]: backward sums, then the forward check
  const sums: [number, 0 | 1, string, number, number][] = [
    [2, 0, '1+1=2', w(2, 'two'), rowOut], [2, 1, '2\\times2=4', back[2], rowOut],
    [1, 0, '4+1=5', w(3, 'five'), rowOut], [1, 1, '5\\times2=10', back[1], rowOut],
    [0, 0, '10+1=11', w(3, 'eleven'), rowOut], [0, 1, '11\\times2=22', back[0], rowOut],
    [0, 0, '11+1=12', w(5, 'one twelve', 1), chkOut], [0, 1, '22-12=10', w(5, 'ten are left'), chkOut],
    [1, 0, '5+1=6', w(6, 'one six', 1), chkOut], [1, 1, '10-6=4', w(6, 'four are left'), chkOut],
    [2, 0, '2+1=3', w(6, 'one three', 1), chkOut], [2, 1, '4-3=1', w(6, 'one is left'), chkOut],
  ];
  const tiles = ['22', '10', '4', '1'];
  const out = w(7, 'both are out');
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 118, textAlign: 'center', fontSize: 56, fontWeight: 900, color: OR, opacity: 1 - ease(f, rowOut, 8) }}>
        <span style={{ opacity: ease(f, w(0, 'we know the end'), 8) }}>we know the end</span>
        <span style={{ opacity: ease(f, w(0, 'work backward'), 8) }}> → work backward</span>
      </div>
      {tiles.map((v, i) => {
        const known = i === 3 || f >= back[i];
        const win = i === 0 && fin;
        return (
          <div key={i}>
            <Tile x={TX(i)} y={TY} w={150} h={150} v={known ? v : '?'} size={84} color={win || i === 3 ? C.green : known ? OR : VIO} fill={win ? C.green : '#fff'} ink={win ? '#fff' : C.ink} />
            {i < 3 && <HArrow x={TX(i) + 160} y={TY + 50} w={280} color={flip > 0.5 ? OR : C.muted} flip={flip} />}
            {i < 3 && <Lab x={TX(i) + 150} y={TY - 40} w={300} start={0}>buyer {i + 1}</Lab>}
            {i < 3 && (
              <div style={{ position: 'absolute', left: TX(i) + 150, top: TY + 112, width: 300, textAlign: 'center', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', color: undo ? OR : C.muted }}>
                {undo ? '+1, then ×2' : 'half + 1'}
              </div>
            )}
          </div>
        );
      })}
      <Lab x={TX(3) - 75} y={TY + 156} w={300} start={w(0, 'one egg')} color={C.green}>1 left</Lab>
      {sums.map(([i, row, tex, s, o], k) => <Under key={k} i={i} row={row} tex={tex} start={s} out={o} />)}
      <Mk x={TX(3) + 40} y={TY + 246} ok start={w(6, 'it works')} out={chkOut} size={70} />
      <Say x={960} y={520} w={1700} align="center" start={w(7, "isn't a whole egg")} size={56} color={RED} weight={900}>half of an odd number isn't a whole egg</Say>
      <Row
        y={695} h={120} size={72} tagPos="above"
        items={CH2.map((v, i) => ({
          v,
          green: i === 3 ? w(4, 'is d', 1) : undefined,
          cross: i === 1 ? out : i === 2 ? out + 8 : undefined,
          tags: i === 1 || i === 2 ? [{ t: 'odd', at: i === 1 ? w(7, 'eleven') : w(7, 'fifteen') }] : undefined,
        }))}
      />
    </>
  );
};

// ----------------------------------------------------------------- ex2-check
const CHK: { i: number; v: string; tex: string; tag: string }[] = [
  { i: 0, v: '8', tex: '1\\times2\\times2\\times2=8', tag: 'forgot the +1' },
  { i: 2, v: '15', tex: '1\\to3\\to7\\to15', tag: 'wrong order' },
  { i: 1, v: '11', tex: '10+1=11', tag: 'forgot ×2' },
  { i: 4, v: '46', tex: '(22+1)\\times2=46', tag: '4 buyers, not 3' },
];
export const Ex2Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = wordsOf(scene);
  const eq = [w(0, 'one doubled'), w(1, 'one three'), w(2, 'adds the one'), w(3, 'twenty-two plus')];
  const why = [w(0, 'forgets'), w(1, 'wrong order'), w(2, 'forgets to double'), w(3, 'four buyers')];
  return (
    <>
      {CHK.map((c, k) => {
        const x = 100 + (k % 2) * 890;
        const y = 130 + Math.floor(k / 2) * 290;
        const s = at(scene, k);
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: x, top: y, width: 830, height: 250, boxSizing: 'border-box', background: C.card, borderRadius: 28, borderLeft: `16px solid ${RED}`, boxShadow: '0 6px 22px rgba(30,40,80,0.1)', ...fadeUp(f, s, 12) }} />
            <Row y={y + 55} x0={x + 40} w={210} h={140} items={[{ v: c.v, show: s, red: s + 6 }]} li={[c.i]} sound={false} />
            <Eq x={x + 275} y={y + 40} start={eq[k]} size={56} tex={c.tex} />
            <Say x={x + 275} y={y + 140} w={520} start={why[k]} size={52} color={RED} weight={900}>{c.tag}</Say>
          </div>
        );
      })}
    </>
  );
};
