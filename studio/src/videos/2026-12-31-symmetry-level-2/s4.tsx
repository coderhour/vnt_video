import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { type Ch, Chs } from './choices';
import { Arc, BLU, Bracket, Card, CX, DKG, FIG, gaps, Ov, Pill, PUR, PUR_T, pulse, RED, REDC, reds, Seg, span, T } from './kit';
import { Chime, EqRow, QCard, Say, sq, TICK, wf } from './parts';

const SHOW = FIG.cards.show;
const SWAP = FIG.cards.swap;
const CH: React.ReactNode[] = ['3', '4', '6', '7', <Tex key="e" tex="\frac{15}{2}" size={50} />];
const chs = (start: number | ((i: number) => number), extra: Partial<Ch>[] = []): Ch[] => CH.map((label, i) => ({ label, start: typeof start === 'number' ? start : start(i), ...extra[i] }));
const STOP = reds(SHOW)[1]; // index of the second red

// ================================================================= EXAMPLE 3, question and pause
const Layout: React.FC<{ scene: Scene; pause?: boolean }> = ({ scene, pause }) => {
  const f = useCurrentFrame();
  const w = (i: number, s: string, skip = 0, off = 0) => (pause ? -40 : wf(scene, i, s, skip, off));
  const o = (t: number) => ease(f, t, 8);
  const y = 415;
  const [sh, lay] = [w(0, 'shuffle'), w(0, 'fourteen')];
  // cards 1 … 5 turn over one at a time, up to the second red
  const t0 = w(0, 'flip them');
  const tS = w(1, 'second red');
  const turn = range(STOP + 1).map((i) => (pause ? 9999 : t0 + ((tS - t0) * i) / STOP));
  const count = turn.filter((t) => f >= t + 5).length;
  // line 2: more shuffles, one every 20 frames
  const tm = pause ? 9999 : w(2, 'many') - 24;
  const k = Math.min(FIG.cards.shuffles.length - 1, Math.floor((f - tm) / 20));
  const more = f >= tm && !pause;
  const cards = more ? FIG.cards.shuffles[k] : SHOW;
  const stop = reds(cards)[1];
  return (
    <>
      <QCard x={60} y={128} w={1800} size={50} pad="14px 36px" o={o(sh - 6)}>
        Shuffle <span style={{ opacity: o(w(0, 'four red')) }}>4 red </span><span style={{ opacity: o(w(0, 'and ten')) }}>and 10 blue cards. </span><span style={{ opacity: o(w(0, 'flip them')) }}>Flip them one at a time. </span>
        <span style={{ opacity: o(w(1, 'on average')), color: DKG }}>On average, how many flips until the second red card, counting it?</span>
      </QCard>
      <Ov>
        {[...cards].map((c, i) => {
          const p = pause ? 1 : ease(f, lay + 2 * i, 16);
          const jig = f < lay + 2 * i ? Math.sin(f / 3 + i * 2) * 60 * ease(f, sh, 6) : 0;
          const up = more ? ease(f, tm + k * 20 + i, 5) * (i <= stop ? 1 : 0) : i <= STOP ? ease(f, turn[i] ?? 9999, 10) : 0;
          return <Card key={i} x={960 + (CX(i) - 960) * p + jig * (1 - p) + (1 - p) * (i - 6.5) * 9} y={y} c={c} up={up} ring={(more ? i === stop && f > tm + k * 20 + i + 3 : !pause && i === STOP && f > tS + 8) ? 1 : 0} />;
        })}
      </Ov>
      {!pause && (
        <>
          <Pill x={400} y={520} w={340} t="4 red" color={REDC} size={56} o={o(w(0, 'four red'))} />
          <Pill x={790} y={520} w={340} t="10 blue" color={BLU} size={56} o={o(w(0, 'ten blue'))} />
          {count > 0 && !more && <Say x={1210} y={520} w={680} start={t0} size={56} weight={900}>flipped: {count}<span style={{ color: PUR, opacity: ease(f, w(1, 'counting'), 8) }}> (this time)</span></Say>}
          {more && <Say x={1210} y={520} w={600} start={tm} size={64} weight={900} color={PUR}>average = ?</Say>}
        </>
      )}
      <Chs x={pause ? 130 : 596} y={pause ? 640 : 690} items={chs(pause ? -40 : (i) => 70 + 5 * i)} size={62} gap={34} />
      {pause && <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.76)', transformOrigin: '1530px 690px' }}><Countdown scene={scene} seconds={5} x={1530} y={700} tick={TICK} /></div>}
    </>
  );
};
export const Ex3: SceneComponent = ({ scene }) => <Layout scene={scene} />;
export const Try3: SceneComponent = ({ scene }) => <Layout scene={scene} pause />;

// ================================================================= the solution
const [G0, G1] = [gaps(SHOW), gaps(SWAP)];
const SH = SHOW.length;
/** Where card i of SHOW stands after the first and last gap traded places. */
const after = (i: number) => { const [a, z] = [G0[0].n, G0[4].n]; return i < a ? SH - a + i : i >= SH - z ? i - (SH - z) : i - a + z; };
if ([...SHOW].some((c, i) => SWAP[after(i)] !== c)) throw new Error('cards: the traded row is not the swap row');

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, s: string, skip = 0, off = 0, nth = 0) => wf(scene, i, s, skip, off, nth);
  const y = 480;
  const lay = w(0, 'lay all');
  const tr = w(3, 'last gap') + 10;
  const p = ease(f, tr, 40);
  const done = p >= 1;
  const rise = 60 * ease(f, w(1, 'four red'), 16);
  const num = w(1, 'five');
  const [bf, bb, ba] = [w(1, 'before'), w(1, 'between'), w(1, 'after')];
  const br = (i: number) => Math.max(i === 0 ? pulse(f, bf, 30) : i === 4 ? pulse(f, ba, 34) : pulse(f, bb, 30), i === 1 ? pulse(f, w(2, 'empty'), 50) : 0, i === 0 ? pulse(f, w(3, 'first gap'), 34) : 0, i === 4 ? pulse(f, w(3, 'last gap'), 34) : 0, pulse(f, w(5, 'five'), 50), i === 0 ? span(f, w(7, 'two gaps'), 99999) : i === 1 ? span(f, w(7, 'gaps'), 99999) : 0);
  const G = done ? G1 : G0;
  const bo = done ? ease(f, tr + 40, 8) : 1 - ease(f, tr, 8);
  const old = span(f, w(4, 'so the'), L(5) - 4);
  const others: [number, number, number][] = [[0, 2, 40], [1, 3, 58], [2, 4, 76]];
  const tAny = w(5, 'that works');
  const avg = range(5).map((i) => w(6, 'per gap') + 4 * i);
  const r7 = [w(7, 'two gaps'), w(7, 'two reds') - 6, w(7, 'gaps'), w(7, 'reds')];
  const blk = ease(f, L(7), 8);
  const dimAll = ease(f, L(7), 12);
  const lit = (i: number) => (i <= reds(SWAP)[1] ? 1 : 1 - 0.7 * dimAll);
  const tC = w(8, 'is c', 1);
  const rd = reds(SWAP);
  return (
    <>
      <Say x={960} y={150} w={1700} align="center" start={w(0, 'signal')} out={L(1) - 4} size={68} weight={900}>Signal: <span style={{ color: PUR }}>random order</span><span style={{ opacity: ease(f, w(0, 'no spot'), 8) }}>, no spot is special</span></Say>
      <Ov>
        {/* the first gap is drawn last, so it passes over the reds */}
        {range(SH).map((k) => {
          const i = (k + G0[0].n) % SH;
          const c = SHOW[i];
          const j = after(i);
          const a = i < G0[0].n;
          const z = i >= SH - G0[4].n;
          const q = ease(f, lay + 3 * i, 14);
          const x = CX(i) + (CX(j) - CX(i)) * p;
          const yy = y - (c === 'R' ? rise : 0) - (a ? 150 : z ? -170 : 0) * Math.sin(Math.PI * p);
          const red = c === 'R';
          const ring = Math.max(red ? pulse(f, w(1, 'four red') + 14, 34) : 0, red ? pulse(f, w(4, 'four reds'), 34) : pulse(f, w(4, 'ten blues'), 34), !red ? pulse(f, w(6, 'ten blue'), 34) : 0, red && (i === 3 || i === 4) ? pulse(f, w(2, 'two reds'), 50) : 0, j === rd[0] ? span(f, r7[1], 99999) : 0, j === rd[1] ? span(f, r7[3], 99999) : 0);
          return <Card key={i} x={x} y={yy} c={c} up={f < lay ? 0 : q} o={(0.35 + 0.65 * Math.max(q, f < lay ? 1 : 0)) * lit(j)} ring={ring} rc={red ? C.ink : PUR} />;
        })}
        {G.map((g, i) => (
          <g key={i} opacity={bo * (i > 1 ? 1 - 0.7 * dimAll : 1)}>
            <Bracket g={g} p={ease(f, num - 6 + 3 * i, 12)} w={7 + 6 * br(i)} />
            <T x={g.x} y={632} s={52 + 12 * br(i)} c={PUR} o={ease(f, num + 3 * i, 8) * (1 - ease(f, w(6, 'per gap') - 8, 8))}>{i + 1}</T>
            <T x={g.x} y={632} s={52} c={PUR} o={ease(f, avg[i], 8)}>avg 2</T>
          </g>
        ))}
        {others.map(([a, b, h], i) => <Arc key={i} a={[G1[a].x, 335]} b={[G1[b].x, 335]} h={h} p={ease(f, tAny + 14 * i, 14)} o={1 - ease(f, L(6) - 8, 8)} two />)}
        <g opacity={old}>
          {[...SHOW].map((c, i) => <Card key={i} x={960 + (CX(i) - 960) * 0.62} y={225} c={c} k={0.56} />)}
        </g>
      </Ov>
      <Say x={1560} y={190} w={320} start={w(4, 'so the')} out={L(5) - 4} size={56} weight={900} color={C.muted}>old row</Say>
      <Say x={960} y={700} w={900} align="center" start={w(1, 'five gaps')} out={L(2) - 4} size={72} weight={900} color={PUR}>5 gaps</Say>
      <Say x={960} y={700} w={900} align="center" start={w(2, 'even')} out={L(3) - 4} size={68} weight={900}>gap 2 has <span style={{ color: PUR }}>0 blue cards</span></Say>
      <Say x={960} y={150} w={1200} align="center" start={w(3, 'find a swap')} out={L(4) - 4} size={68} weight={900} color={PUR}>swap: first gap ↔ last gap</Say>
      <Say x={960} y={700} w={1400} align="center" start={w(4, 'four reds')} out={L(5) - 4} size={64} weight={900}><span style={{ color: REDC }}>4 red</span><span style={{ opacity: ease(f, w(4, 'ten'), 8) }}>, <span style={{ color: BLU }}>10 blue</span></span><span style={{ color: PUR, opacity: ease(f, w(4, 'just'), 8) }}>: just as likely</span></Say>
      <Say x={960} y={700} w={1500} align="center" start={w(5, 'no gap')} out={L(6) - 4} size={64} weight={900}>no gap is special<span style={{ color: PUR, opacity: ease(f, w(5, 'same'), 8) }}> = same average</span></Say>
      <EqRow x={730} y={715} size={84} plain ps={['10', '\\div 5', '=2']} ts={[w(6, 'ten'), w(6, 'five'), w(6, 'two')]} out={L(7) - 4} />
      {blk > 0 && (
        <Ov>
          {['gap 1', 'R', 'gap 2', 'R'].map((t, i) => {
            const x = [190, 385, 580, 775][i];
            const g = i % 2 === 0;
            const at7 = r7[i];
            return (
              <g key={i} opacity={ease(f, at7, 8)}>
                <rect x={x - (g ? 100 : 52)} y={688} width={g ? 200 : 104} height={82} rx={16} fill={g ? PUR_T : REDC} stroke={g ? PUR : '#fff'} strokeWidth={4} />
                <T x={x} y={731} s={52} c={g ? PUR : '#fff'} halo="none">{t}</T>
                <T x={x} y={810} s={56}>{g ? '2' : '1'}</T>
                {i < 3 && <T x={(x + [190, 385, 580, 775][i + 1]) / 2} y={810} s={56} c={C.muted} o={ease(f, at7 + 6, 8)}>+</T>}
              </g>
            );
          })}
        </Ov>
      )}
      <EqRow x={920} y={700} size={80} ps={['2\\times2', '+2', '=6']} ts={[w(8, 'two gaps'), w(8, 'plus'), w(8, 'six')]} />
      {f >= L(8) - 10 && <Chs x={596} y={140} size={62} gap={34} items={chs(L(8) - 8, CH.map((_, i) => (i === 2 ? { right: tC } : { dim: tC })))} />}
      <Chime at={tC} />
    </>
  );
};

// ================================================================= why not A, B, D, E
export const Ex3Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, s: string, skip = 0, off = 0, nth = 0) => wf(scene, i, s, skip, off, nth);
  const tB = w(0, 'b four');
  const oA = span(f, -10, tB - 6);
  const oB = span(f, tB, L(1) - 6);
  const oD = span(f, L(1), L(2) - 6);
  const oE = span(f, L(2), 99999);
  const r = reds(SHOW);
  const stop1 = w(0, 'the first');
  const lit = (i: number) => {
    const a = i > r[0] ? 0.7 * ease(f, stop1, 8) * oA : 0;
    const b = i > r[1] ? 0.7 * oB : 0;
    return 1 - a - b;
  };
  const [after2, tMid] = [w(2, 'two reds'), w(2, 'middle')];
  const [sF] = sq(scene, 1, 'forgets');
  return (
    <>
      <Chs x={596} y={140} size={62} gap={34} items={chs(-30, [{ red: 0, dim: tB }, { red: tB, dim: L(1) }, {}, { red: L(1), dim: L(2) }, { red: L(2) }])} />
      <Ov>
        {[...SHOW].map((c, i) => (
          <Card key={i} x={CX(i)} y={480} c={c} o={lit(i)} rc={c === 'R' ? C.ink : RED}
            ring={Math.max(i === r[0] ? oA * ease(f, w(0, 'first'), 8) : 0, i === r[0] || i === r[1] ? oB * pulse(f, w(0, 'two reds'), 50) : 0, c === 'R' ? oD * pulse(f, w(1, 'a red') + 5 * r.indexOf(i), 24) : 0, i > r[3] ? oD * (0.5 + 0.5 * Math.sin((f - sF) / 5)) * ease(f, sF, 6) : 0, i === r[1] ? oE : 0, i === r[2] || i === r[3] ? oE * ease(f, after2, 8) : 0)} />
        ))}
        {gaps(SHOW).map((g, i) => <g key={i} opacity={i === 0 ? Math.max(oA, oB) : i === 1 ? oB : i === 4 ? oD * ease(f, sF, 8) : 0}><Bracket g={g} c={i === 4 ? RED : PUR} /></g>)}
        <g opacity={oE * ease(f, tMid, 8)}><Seg a={[960, 330]} b={[960, 385]} c={RED} w={9} /><path d="M 938 372 L 960 398 L 982 372" fill="none" stroke={RED} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /><Seg a={[960, 400]} b={[960, 562]} c={RED} dash /></g>
        <T x={960} y={294} s={60} c={RED} o={oE * ease(f, tMid, 8)}>7.5</T>
        <T x={CX(r[1])} y={600} s={56} o={oE * ease(f, L(2), 8)}>stop</T>
      </Ov>
      <EqRow x={820} y={650} size={88} plain ps={['2', '+1', '=3']} ts={[w(0, 'a'), w(0, 'a') + 4, w(0, 'three')]} out={tB - 6} />
      <EqRow x={820} y={650} size={88} plain ps={['2', '+2', '=4']} ts={[tB, tB + 5, w(0, 'four')]} out={L(1) - 6} />
      <Say x={960} y={760} w={900} align="center" start={w(0, 'the two reds')} out={L(1) - 6} size={60} weight={900} color={RED}>+ 2 reds missing</Say>
      <EqRow x={430} y={650} size={80} plain ps={['14\\div4', '=3.5']} ts={[w(1, 'a red'), w(1, 'three')]} out={L(2) - 6} />
      <EqRow x={1060} y={650} size={80} plain ps={['2\\times3.5', '=7']} ts={[w(1, 'three') + 8, w(1, 'half')]} out={L(2) - 6} />
      <Say x={1560} y={760} w={600} align="center" start={sF} out={L(2) - 6} size={60} weight={900} color={RED}>last gap forgotten</Say>
      <Say x={1440} y={600} w={900} align="center" start={after2} size={60} weight={900}>2 reds still to come</Say>
      <Say x={960} y={720} w={1200} align="center" start={w(2, 'so we')} size={72} weight={900} color={DKG}>we stop sooner than the middle</Say>
    </>
  );
};
