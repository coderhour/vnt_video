import { useCurrentFrame } from 'remotion';
import type { SceneComponent } from '../../lib/Explainer';
import { BLUE, Bag, C, Chime, Chip, Choices, Fly, Lbl, Marble, Mk, PURPLE, RED, Svg, TableG, TexRow, TexSeq, Tex, Tray, bagAbs, ease, lineEnd, lineStart, slotXY, tG, wf, win, type TRow } from './parts';

// ============================================================ sol2
const BX = 360, BY = 520, BS = 0.85;
const TRX = 1560, TRY = 240, TRG = 120;
export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, p: string, s = 0, o = 0, n = 0) => wf(scene, i, p, s, o, n);
  const L = (i: number) => lineStart(scene, i);
  // L1: four reds fly in at the numerators
  const redIdx = [0, 2, 5, 8];
  const tR = [a(1, 'four over nine'), a(1, 'three over eight'), a(1, 'two over seven'), a(1, 'one over six')];
  // L3: the blue first (idx 1), then three reds
  const tB = [a(3, 'blue comes'), a(3, 'four over eight'), a(3, 'three over seven'), a(3, 'two over six')];
  const idx3 = [1, 0, 2, 5];
  const gone = (i: number) => {
    const k1 = redIdx.indexOf(i);
    if (k1 >= 0 && f >= tR[k1] && f < L(3)) return true;
    const k3 = idx3.indexOf(i);
    return k3 >= 0 && f >= tB[k3];
  };
  // L5: the blue slides through the slots
  const hop = [a(5, 'second'), a(5, 'third'), a(5, 'fourth')].map((t) => ease(f, t, 14));
  const blueAt = hop[0] + hop[1] + hop[2]; // slot position 0..3; red k swaps from slot k + 1 to slot k as the blue passes over it
  const inL1 = f < L(3), inL3 = f >= L(3) && f < L(5), inL5 = f >= L(5);
  const hand = inL1 ? 'RRRR' : inL3 ? 'BRRR' : '    ';
  const tT = inL1 ? tR.map((t) => t + 16) : [tB[0] + 16, tB[1] + 16, tB[2] + 16, tB[3] + 16];
  const trayShown = f >= a(0, 'draw one marble');
  const row = (parts: [string, number][], y: number, end: number) => <TexSeq x={640} y={y} size={72} end={end} parts={parts} />;
  return (
    <>
      <Svg>
        <Bag cx={BX} cy={BY} sc={BS} st={(i) => ({ hide: gone(i) })} />
        {trayShown && (inL1 ? <Tray cx={TRX} cy={TRY} gap={TRG} r={40} hand={hand} t={tT} op={ease(f, a(0, 'draw one marble'), 10)} /> : <Tray cx={TRX} cy={TRY} gap={TRG} r={40} hand={hand} t={inL3 ? tT : undefined}/>)}
        {inL5 && hop.map((p, k) => <Marble key={k} cx={slotXY(k + 1 - p, TRX, TRY, TRG)[0]} cy={TRY} r={40} c="R" label="R" fs={48} />)}
        {inL5 && <Marble cx={slotXY(blueAt, TRX, TRY, TRG)[0]} cy={TRY - 84 * Math.abs(Math.sin(blueAt * Math.PI))} r={40} c="B" label="B" fs={48} ring={C.amber} />}
        {/* L0: one slot at a time */}
        {[0, 1, 2, 3].map((k) => <circle key={k} cx={slotXY(k, TRX, TRY, TRG)[0]} cy={TRY} r={52} fill="none" stroke={C.amber} strokeWidth={8} opacity={win(f, a(0, 'draw one marble') + k * 12, a(0, 'draw one marble') + k * 12 + 12) * (f < L(1) ? 1 : 0)} />)}
        {redIdx.map((bi, k) => <Fly key={k} from={bagAbs(bi, BX, BY, BS)} to={slotXY(k, TRX, TRY, TRG)} t0={tR[k]} c="R" r0={30} r1={40} />)}
        {idx3.map((bi, k) => <Fly key={k} from={bagAbs(bi, BX, BY, BS)} to={slotXY(k, TRX, TRY, TRG)} t0={tB[k]} c={k === 0 ? 'B' : 'R'} r0={30} r1={40} />)}
      </Svg>
      {/* L1 */}
      {row([['\\dfrac{4}{9}', a(1, 'four over nine', 2)], ['\\times \\dfrac{3}{8}', a(1, 'three over eight', 2)], ['\\times \\dfrac{2}{7}', a(1, 'two over seven', 2)], ['\\times \\dfrac{1}{6}', a(1, 'one over six', 2)]], 200, L(3))}
      {/* L2 */}
      {row([['\\dfrac{24}{3024}', a(2, 'three thousand')], ['= \\dfrac{1}{126}', a(2, 'one over one hundred twenty six', 2)]], 440, L(3))}
      {/* L3 */}
      {row([['\\dfrac{5}{9}', a(3, 'five over nine', 2)], ['\\times \\dfrac{4}{8}', a(3, 'four over eight', 2)], ['\\times \\dfrac{3}{7}', a(3, 'three over seven', 2)], ['\\times \\dfrac{2}{6}', a(3, 'two over six', 2)]], 200, L(5))}
      {/* L4 */}
      {row([['\\dfrac{120}{3024}', a(4, 'three thousand')], ['= \\dfrac{5}{126}', a(4, 'one hundred twenty six')]], 440, L(5))}
      {/* L5 */}
      <TexSeq x={640} y={200} size={72} end={L(6)} parts={[['\\dfrac{5}{126}', L(5)], ['\\times 4', a(5, 'multiply by four', 2)]]} />
      {/* L6 */}
      <TexSeq x={640} y={200} size={64} parts={[['4', a(6, 'four times five')], ['\\times \\dfrac{5}{126}', a(6, 'times five', 1)], ['= \\dfrac{20}{126}', a(6, 'twenty')]]} />
      <TexSeq x={640} y={465} size={64} parts={[['\\dfrac{20}{126}', a(6, 'plus one')], ['+ \\dfrac{1}{126}', a(6, 'plus one', 1)], ['= \\dfrac{21}{126}', a(6, 'twenty one')], [`= ${tG('\\dfrac{1}{6}')}`, a(6, 'one over six', 1)]]} />
      <Choices x={110} y={728} start={L(6)} flat size={56} gap={24} green={2} greenT={a(6, 'one over six', 2)} />
      <Chime at={lineEnd(scene, 6)} />
      {/* L7 */}
      <Chip x={TRX} y={320} center start={a(7, 'four spots')} color={PURPLE} solid size={56}>4 spots for the blue</Chip>
    </>
  );
};
void [Lbl, Mk, RED, TableG, TexRow, Tex];

// ============================================================ traps
const Trap: React.FC<{ x: number; y: number; letter: string; tex: string; note: string; start: number; tNote: number; on: [number, number] }> = ({ x, y, letter, tex, note, start, tNote, on }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  const bright = f >= on[0] && f < on[1];
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: 430, height: 280, boxSizing: 'border-box', background: bright ? 'rgba(239,67,67,0.10)' : 'rgba(239,67,67,0.04)', border: `5px solid ${RED}`, borderRadius: 24, opacity: o * (bright ? 1 : 0.4), transform: `translateY(${(1 - o) * 18}px)` }}>
        <div style={{ position: 'absolute', left: 20, top: 20, width: 70, height: 70, borderRadius: 14, background: RED, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
        <div style={{ position: 'absolute', left: 120, top: 18 }}><Tex tex={tex} size={60} /></div>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 16, textAlign: 'center', fontSize: 48, fontWeight: 800, color: RED, whiteSpace: 'nowrap', opacity: ease(f, tNote, 10) }}>{note}</div>
      </div>
      <Mk x={x + 340} y={y + 24} ok={false} start={tNote} size={64} />
    </>
  );
};

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, p: string, s = 0, o = 0, n = 0) => wf(scene, i, p, s, o, n);
  const L = (i: number) => lineStart(scene, i);
  const tAll = a(0, 'all red'), t60 = a(1, 'sixty'), t21 = a(5, 'twenty one'), t20 = a(6, 'three reds');
  const full = L(5);
  const g = (t: number) => (f >= t ? C.green : PURPLE);
  const ks = [0, 1, 2, 3, 4].map((k) => full + k * 6);
  const rows: TRow[] = [
    { lab: '4 : 0', tL: 0, val: '1', tV: tAll, hot: [tAll, tAll + 30], color: g(t21) },
    { lab: '3 : 1', tL: 0, val: '20', tV: ks[1], hot: [t20, t20 + 40], color: g(t21) },
    { lab: '2 : 2', tL: 0, val: '60', tV: t60, hot: [t60, t60 + 30] },
    { lab: '1 : 3', tL: 0, val: '40', tV: ks[3] },
    { lab: '0 : 4', tL: 0, val: '5', tV: ks[4] },
  ];
  const bar = (w: number, c: string, y: number) => <div style={{ position: 'absolute', left: 1000, top: y, width: w, height: 60, borderRadius: 14, background: c }} />;
  const b15 = a(6, 'fifteen groups'), b20 = a(6, 'three reds'); // the 20 is already in the table
  return (
    <>
      <Trap x={90} y={130} letter="A" tex="\dfrac{1}{126}" note="all red only" start={a(0, 'one over one hundred twenty six')} tNote={tAll} on={[0, L(1)]} />
      <Trap x={540} y={130} letter="D" tex="\dfrac{10}{21}" note="that's a tie" start={a(1, 'ten over')} tNote={a(1, 'a tie')} on={[L(1), L(4)]} />
      <Trap x={90} y={430} letter="E" tex="\dfrac{1}{2}" note="half the time" start={a(4, 'one over two')} tNote={a(4, 'half the time')} on={[L(4), L(5)]} />
      <Trap x={540} y={430} letter="B" tex="\dfrac{5}{42}" note="only 15 groups" start={a(6, 'five over')} tNote={a(6, 'only fifteen groups', 1)} on={[L(6), 1e9]} />
      <TableG x={1000} y={130} rows={rows} tH={a(0, 'choice')} rh={76} />
      {/* L3 and L4: counting the pairs */}
      <TexSeq x={1000} y={650} size={60} end={L(3)} parts={[['4', a(2, 'four times three')], ['\\times 3', a(2, 'times three', 1)], ['= 12', a(2, 'twelve')]]} />
      <TexSeq x={1000} y={745} size={60} end={L(3)} parts={[['12', a(2, 'counts each')], ['\\div 2', a(2, 'twice')], ['= 6', a(2, 'six')]]} />
      <TexSeq x={1000} y={650} size={60} end={full} parts={[['5', a(3, 'five times four')], ['\\times 4', a(3, 'times four', 1)], ['\\div 2', a(3, 'halved')], ['= 10', a(3, 'ten')]]} />
      <TexSeq x={1000} y={745} size={60} end={full} parts={[['6', a(3, 'six times ten')], ['\\times 10', a(3, 'times ten', 1)], ['= 60', a(3, 'sixty')]]} />
      <Lbl x={1480} y={752} w={390} size={52} color={RED} start={a(2, 'six red pairs')} end={full}>6 red pairs</Lbl>
      <Lbl x={1480} y={657} w={390} size={52} color={BLUE} start={a(3, 'ten blue pairs')} end={full}>10 blue pairs</Lbl>
      {/* L6 and L7: the whole table, 21 of 126 */}
      <TexRow x={1000} y={650} tex="1 + 20 + 60 + 40 + 5 = 126" size={56} start={a(5, 'one hundred twenty six')} end={b15 - 14} />
      <Lbl x={1000} y={745} w={860} size={52} color={C.green} start={t21} end={b15 - 14}>21 groups with more red</Lbl>
      {/* L7: fifteen against twenty */}
      {f >= b15 - 6 && bar(210 * ease(f, b15, 14), RED, 650)}
      {f >= b20 - 6 && bar(280 * ease(f, b20, 14), C.green, 745)}
      <Lbl x={1240} y={645} w={600} size={56} color={RED} start={b15}>15 (choice B)</Lbl>
      <Lbl x={1310} y={740} w={560} size={56} color={C.green} start={b20}>20 (3 red, 1 blue)</Lbl>
    </>
  );
};
