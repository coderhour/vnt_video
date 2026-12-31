import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { Confetti } from '../../lib/ui';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { type Ch, Chs } from './choices';
import { Arc, DKG, DKO, FIG, FRI, Mirror, type Move, Ov, type P, Pill, play, PUR, pulse, RED, row, Seg, span, Squares, T, Tags, type Who, YOU } from './kit';
import { Chime, EqRow, Mk, QCard, Say, sq, TICK, wf } from './parts';

const CH = ['0', '10', '14', '18', '20'];
const chs = (start: number | ((i: number) => number), extra: Partial<Ch>[] = []): Ch[] => CH.map((label, i) => ({ label, start: typeof start === 'number' ? start : start(i), ...extra[i] }));

// ================================================================= EXAMPLE 2, question and pause
const Layout: React.FC<{ scene: Scene; pause?: boolean }> = ({ scene, pause }) => {
  const f = useCurrentFrame();
  const w = (i: number, s: string, skip = 0) => (pause ? -30 : wf(scene, i, s, skip));
  const o = (t: number) => ease(f, t, 8);
  const len = pause ? 0 : f - w(2, 'any length');
  // the row shrinks to one square and grows to twenty, then is ten again
  const t1 = pause ? 0 : w(2, 'one') - w(2, 'any length');
  const t20 = pause ? 0 : w(2, 'twenty') - w(2, 'any length');
  const n = pause || len < 0 ? 10 : len < t1 ? Math.max(1, Math.round(10 - (9 * len) / t1)) : len < t20 + 6 ? Math.min(20, Math.max(1, Math.round(1 + (19 * (len - t1)) / (t20 - t1)))) : len < t20 + 40 ? 20 : 10;
  const mv: Move[] = pause ? [] : play(FIG.games.rules, [w(0, 'one square'), w(0, 'two squares')]);
  return (
    <>
      <QCard x={60} y={130} w={1220} size={50} pad="18px 36px" o={o(w(0, 'on your') - 6)}>
        <span style={{ opacity: o(w(0, 'on your')) }}>On your turn, cross out 1 square, <span style={{ opacity: o(w(0, 'or two')) }}>or 2 side by side. </span></span>
        <span style={{ opacity: o(w(1, 'whoever')) }}>The last move wins, </span><span style={{ opacity: o(w(1, 'and you')) }}>and you go first. </span>
        <span style={{ opacity: o(w(2, 'any length')) }}>The row can have any length from 1 to 20. </span>
        <span style={{ opacity: o(w(2, 'how many')), color: DKG }}>For how many lengths can you always win?</span>
      </QCard>
      <Ov>
        <Squares n={n} y={630} nums={0} />
        {!pause && <g opacity={1 - ease(f, w(1, 'whoever') - 6, 8)}><Squares y={630} moves={mv} nums={0} /></g>}
        {!pause && (
          <>
            <g opacity={span(f, w(0, 'side by'), w(1, 'crossed') - 6)}>
              {[0, 1, 2].map((i) => <g key={i}><rect x={1330 + 150 * i} y={220} width={130} height={130} rx={16} fill={i === 1 ? C.card : '#ececf1'} stroke={C.muted} strokeWidth={5} />{i !== 1 && <><Seg a={[1364 + 150 * i, 254]} b={[1426 + 150 * i, 316]} c={C.muted} w={11} /><Seg a={[1426 + 150 * i, 254]} b={[1364 + 150 * i, 316]} c={C.muted} w={11} /></>}</g>)}
            </g>
          </>
        )}
      </Ov>
      {!pause && (
        <>
          <Mk x={1788} y={250} ok={false} start={w(0, 'side by')} out={w(1, 'crossed') - 6} size={70} />
          <Say x={1550} y={400} w={560} align="center" start={w(0, 'side by')} out={w(1, 'crossed') - 6} size={50} weight={900}>not neighbors</Say>
          <Pill x={1320} y={150} w={530} t="crossed = gone" color={C.ink} size={50} o={ease(f, w(1, 'crossed'), 8)} />
          <Pill x={1320} y={260} w={530} t="last move wins" color={C.ink} size={50} o={ease(f, w(1, 'last'), 8)} />
          <Pill x={1320} y={370} w={530} t="you go first" color={DKG} size={50} o={ease(f, w(1, 'you go'), 8)} />
        </>
      )}
      <Chs x={552} y={745} items={chs(pause ? -30 : (i) => 60 + 5 * i)} size={58} gap={34} />
      {pause && <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.8)', transformOrigin: '1580px 330px' }}><Countdown scene={scene} seconds={5} x={1580} y={330} tick={TICK} /></div>}
    </>
  );
};
export const Ex2: SceneComponent = ({ scene }) => <Layout scene={scene} />;
export const Try2: SceneComponent = ({ scene }) => <Layout scene={scene} pause />;

// ================================================================= the solution
const X10 = row(10).x;
const top = (k: number): P => [X10(k), 422];
/** Number tiles 1–20 in two rows. */
const Tiles: React.FC<{ y: number; on: (k: number) => number; x?: (k: number) => number; o?: number }> = ({ y, on, x: ex, o = 1 }) => o <= 0 ? null : (
  <g opacity={o}>
    {range(20).map((i) => {
      const [x, yy] = [330 + 140 * (i % 10), y + (i > 9 ? 126 : 0)];
      const p = on(i + 1);
      const q = ex ? ex(i + 1) : 0;
      return (
        <g key={i}>
          <rect x={x - 60} y={yy - 52} width={120} height={104} rx={18} fill={p > 0.5 ? '#c9f1e1' : C.card} stroke={p > 0.5 ? YOU : '#c9cedb'} strokeWidth={5} />
          <T x={x} y={yy + 3} s={56} halo="none" c={p > 0.5 ? DKG : C.ink}>{i + 1}</T>
          <Seg a={[x - 44, yy + 36]} b={[x + 44, yy - 36]} p={q} c={RED} w={9} />
        </g>
      );
    })}
  </g>
);

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, s: string, skip = 0, off = 0, nth = 0) => wf(scene, i, s, skip, off, nth);
  const ts = [w(1, 'cross out'), w(2, 'crosses out'), w(2, 'you cross'), w(5, 'so you') - 6, w(5, 'an answer'), w(5, 'squares run'), w(5, 'out')];
  const mv = play(FIG.games.solve, ts, [2, 4, 6]);
  const ten = 1 - ease(f, L(6) - 6, 8);
  const e1 = w(7, 'one');
  const ele = span(f, L(6), e1 - 8); // the copied move stays up a little longer
  const small = span(f, e1 - 2, L(8) - 6);
  const fin = ease(f, L(8), 8);
  const win = w(5, 'you win');
  const tStuck = w(5, 'stuck');
  const on: Who | undefined = f < L(1) ? undefined : f < ts[0] + 18 ? 'you' : f < ts[2] - 4 ? (f > w(2, 'whatever') - 6 ? 'friend' : undefined) : f < ts[2] + 34 ? 'you' : f < L(4) ? undefined : f < ts[4] - 4 ? 'friend' : f < ts[5] - 6 ? 'you' : f < ts[6] - 4 ? 'friend' : f < ts[6] + 24 ? 'you' : f < win - 4 ? 'friend' : 'you';
  const half = w(0, 'matching');
  const hl = (k: number) => Math.max(0.8 * pulse(f, half + (k > 5 ? 12 : 0), 40), (k < 5 || k > 6) ? 0.8 * pulse(f, w(3, 'match'), 34) : 0);
  const tFree = w(3, 'free squares');
  // the two-square move that cannot reach both sides: it drops at 4–5, bounces off, then at 6–7
  const [d1, d2] = [w(4, 'touch'), w(4, 'one move') - 4];
  const hop = (t: number) => (f < t || f > t + 34 ? 0 : Math.sin((Math.PI * (f - t)) / 34));
  const dx = X10(4.5) + (X10(6.5) - X10(4.5)) * ease(f, d1 + 26, 12);
  const dy = 304 + 98 * (hop(d1) + hop(d2 + 6));
  const dom = span(f, w(4, 'your friend'), L(5) - 6);
  const gap = pulse(f, w(4, 'the gap'), 44);
  const t11 = [w(6, 'cross out'), w(6, 'the one'), w(6, 'square')];
  const e2 = w(7, 'two');
  const clr = w(7, 'clear');
  const tAll = w(8, 'all');
  return (
    <>
      {ten > 0 && (
        <div style={{ opacity: ten }}>
          <Tags on={on} y={140} stuck={ease(f, tStuck, 6)} o={ease(f, L(1), 8)} />
          <Say x={960} y={150} w={1700} align="center" start={w(0, 'signal')} out={L(1) - 6} size={68} weight={900}>Signal: 2 players<span style={{ opacity: ease(f, w(0, 'two matching'), 8), color: PUR }}>, 2 matching halves</span></Say>
          <Ov>
            <Squares moves={mv} hl={hl} />
            <Mirror t={w(0, 'two matching')} y0={390} y1={610} glow={gap} />
            {/* free squares and their mirror partners */}
            {[1, 4].map((k, i) => <Arc key={k} a={top(k)} b={top(11 - k)} h={k === 1 ? 105 : 48} p={ease(f, tFree + 12 * i, 16)} o={1 - ease(f, L(4) - 4, 8)} two />)}
            {[1, 4, 10, 7].map((k) => <circle key={k} cx={X10(k)} cy={500} r={44 * pulse(f, tFree + (k === 4 || k === 7 ? 12 : 0), 50)} fill={PUR} opacity={0.4} />)}
            {dom > 0 && <g opacity={dom}><rect x={dx - 146} y={dy - 58} width={292} height={116} rx={18} fill={FRI} opacity={0.35} /><rect x={dx - 146} y={dy - 58} width={292} height={116} rx={18} fill="none" stroke={FRI} strokeWidth={8} /><Seg a={[dx, dy - 58]} b={[dx, dy + 58]} c={FRI} w={5} /></g>}
            <Seg a={[X10(4.5), 640]} b={[X10(6.5), 640]} c={PUR} w={12} o={ease(f, w(4, 'the gap'), 8) * dom} />
          </Ov>
          <Say x={960} y={640} w={900} align="center" start={w(1, 'ten')} out={ts[0] - 6} size={76} weight={900}>10 squares</Say>
          <Say x={X10(2.5)} y={620} w={500} align="center" start={w(1, 'four on')} out={L(2) + 26} size={96} weight={900} color={PUR}>4</Say>
          <Say x={X10(8.5)} y={620} w={500} align="center" start={w(1, 'four on', 0, 0, 1)} out={L(2) + 26} size={96} weight={900} color={PUR}>4</Say>
          <Say x={960} y={650} w={900} align="center" start={w(2, 'copy')} out={L(3)} size={100} weight={900} color={PUR}>Copy!</Say>
          <Say x={960} y={640} w={1200} align="center" start={L(3)} out={w(3, 'before') - 6} size={76} weight={900}>Is the copy free?<span style={{ color: DKG, opacity: ease(f, w(3, 'yes'), 8) }}> Yes!</span></Say>
          <Say x={960} y={640} w={1500} align="center" start={w(3, 'before')} out={L(4) - 2} size={64} weight={900} color={PUR}>before each friend move: sides match</Say>
          <Say x={960} y={665} w={1200} align="center" start={w(4, 'the gap')} out={L(5) - 6} size={64} weight={900} color={PUR}>the gap keeps the sides apart</Say>
          <Mk x={dx + 170} y={258} ok={false} start={d1 + 14} out={L(5) - 8} size={64} />
          <Say x={960} y={650} w={1200} align="center" start={win} size={120} weight={900} color={DKG}>You win!</Say>
          <Confetti x={960} y={430} start={win} seed={7} />
          <Chime at={win} />
        </div>
      )}
      {ele > 0 && (
        <div style={{ opacity: ele }}>
          <Say x={960} y={180} w={1200} align="center" start={w(6, 'odd')} size={76} weight={900}>odd length<span style={{ opacity: ease(f, w(6, 'eleven'), 8) }}>: 11</span></Say>
          <Ov>
            <Squares n={11} moves={play(FIG.games.eleven, t11, [2])} hl={(k) => (k === 6 ? pulse(f, w(6, 'odd'), 60) : 0)} />
            <Mirror t={w(6, 'the one') - 6} y0={390} y1={568} />
          </Ov>
          <Say x={960} y={650} w={1200} align="center" start={w(6, 'the one')} size={68} weight={900} color={PUR}>1 in the middle<span style={{ opacity: ease(f, w(6, 'copy'), 8) }}>, then copy</span></Say>
        </div>
      )}
      {small > 0 && (
        <div style={{ opacity: small }}>
          <Ov>
            <g transform="translate(-440 0)" opacity={ease(f, e1, 8)}><Squares n={1} y={430} nums={0} moves={[{ s: [1], who: 'you', t: clr }]} /></g>
            <g transform="translate(400 0)" opacity={ease(f, e2, 8)}><Squares n={2} y={430} nums={0} moves={[{ s: [1, 2], who: 'you', t: clr + 6 }]} quiet /></g>
          </Ov>
          <Say x={520} y={250} w={500} align="center" start={e1} size={64} weight={900}>length 1</Say>
          <Say x={1360} y={250} w={500} align="center" start={e2} size={64} weight={900}>length 2</Say>
          <Say x={960} y={610} w={1200} align="center" start={w(7, 'win')} size={84} weight={900} color={DKG}>one move, you win!</Say>
        </div>
      )}
      {fin > 0 && (
        <>
          <Say x={960} y={150} w={1500} align="center" start={w(8, 'every')} size={76} weight={900}>every length works</Say>
          <Ov><Tiles y={340} on={(k) => ease(f, w(8, 'every') + 2 * k, 4)} o={fin} /></Ov>
          <Say x={960} y={550} w={1200} align="center" start={tAll} size={84} weight={900} color={DKG}>all 20!</Say>
          <Chs x={539} y={710} size={64} gap={30} items={chs(L(8), CH.map((_, i) => (i < 4 ? { dim: w(8, 'e') } : { right: w(8, 'e') })))} />
          <Chime at={w(8, 'e')} />
        </>
      )}
    </>
  );
};

// ================================================================= why not A–D
const Stone: React.FC<{ x: number; y: number; o?: number }> = ({ x, y, o = 1 }) => <ellipse cx={x} cy={y} rx={42} ry={32} fill="#8d95a8" stroke={C.ink} strokeWidth={5} opacity={o} />;
/** One pile of eight stones; `p` takes the top one away. */
export const Pile: React.FC<{ x: number; y: number; p?: number; two?: boolean }> = ({ x, y, p = 0, two }) => {
  const pts: P[] = [[-126, 0], [-42, 0], [42, 0], [126, 0], [-84, -56], [0, -56], [84, -56], [42, -112]];
  return <g>{pts.map(([a, b], i) => { const go = i === 7 || (two && i === 6); return <Stone key={i} x={x + a + (go ? 190 * p : 0)} y={y + b - (go ? 60 * p : 0)} o={go ? 1 - 0.65 * p : 1} />; })}</g>;
};
export const Ex2Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, s: string, skip = 0, off = 0, nth = 0) => wf(scene, i, s, skip, off, nth);
  const o = [0, 1, 2, 3].map((i) => span(f, i ? L(i) : -10, i < 3 ? L(i + 1) - 6 : 99999));
  const red = [L(0), L(1), L(2), L(3)];
  const tOne = w(2, "that's");
  const list = 1 - ease(f, tOne - 8, 8);
  const [, sp] = sq(scene, 2, 'here split');
  const n12 = [w(3, 'one'), w(3, 'two')];
  const back = ease(f, w(0, 'has no'), 8);
  return (
    <>
      <Chs x={545} y={130} size={60} gap={34} items={chs(-30, red.map((r, i) => ({ red: r, dim: L(i + 1) })))} />
      {o[0] > 0 && (
        <div style={{ opacity: o[0] }}>
          <Ov>
            <Squares y={500} moves={[{ s: [5, 6], who: 'you', t: w(0, 'you took') }]} />
            <Mirror t={w(0, 'copying') } y0={390} y1={610} />
            <Arc a={[X10(5), 422]} b={[X10(6), 422]} h={50} p={ease(f, w(0, 'the middle', 0, 0, 1), 14)} two />
          </Ov>
          <Say x={960} y={260} w={1300} align="center" start={w(0, 'your friend')} out={w(0, 'but') - 4} size={64} weight={900} color={DKO}>friend: “I copy you!”</Say>
          <Say x={960} y={650} w={1400} align="center" start={w(0, 'has no')} size={72} weight={900} color={PUR}>the middle is its own mirror image</Say>
          {back > 0 && <Say x={960} y={740} w={1200} align="center" start={w(0, 'no copy')} size={64} weight={900} color={RED}>no copy</Say>}
        </div>
      )}
      {o[1] > 0 && (
        <div style={{ opacity: o[1] }}>
          <Ov>
            {([[7, 'odd', 380], [8, 'even', 640]] as [number, string, number][]).map(([n, k, y]) => {
              const t = w(1, k);
              const m = (n + 1) / 2;
              return <g key={n} opacity={ease(f, t - 6, 8)} transform={`translate(180 0) translate(960 ${y}) scale(0.82) translate(-960 ${-y})`}><Squares n={n} y={y} nums={0} hl={(j) => (Math.abs(j - m) < 0.6 ? ease(f, k === 'odd' ? w(1, 'lengths') : w(1, 'a middle'), 10) : 0)} /></g>;
            })}
          </Ov>
          <Say x={110} y={340} w={500} start={w(1, 'odd') - 6} size={64} weight={900}>odd: <span style={{ color: PUR }}>1 middle</span></Say>
          <Say x={110} y={600} w={500} start={w(1, 'even') - 6} size={64} weight={900}>even: <span style={{ color: PUR, opacity: ease(f, w(1, 'a pair'), 8) }}>a pair</span></Say>
          <Mk x={1770} y={350} ok start={w(1, 'lengths')} size={66} />
          <Mk x={1770} y={610} ok start={w(1, 'a pair')} size={66} />
        </div>
      )}
      {o[2] > 0 && (
        <div style={{ opacity: o[2] }}>
          <div style={{ opacity: list }}>
            <Ov><Tiles y={350} on={() => 0} x={(k) => (k % 3 ? 0 : ease(f, w(2, 'multiples') + k, 8))} /></Ov>
            <EqRow x={720} y={620} size={80} plain ps={['20', '-6', '=14']} ts={[w(2, 'c'), w(2, 'multiples') + 10, w(2, 'three')]} />
          </div>
          <Ov>
            <g opacity={ease(f, tOne, 8)}><Pile x={440} y={645} p={ease(f, w(2, 'pile'), 24)} /></g>
            <g opacity={ease(f, w(2, 'but'), 8)} transform="translate(1340 560) scale(0.62) translate(-960 -560)"><Squares y={560} nums={0} moves={[{ s: [4], who: 'you', t: w(2, 'moves') }]} />
              <Seg a={[X10(1) - 70, 660]} b={[X10(3) + 70, 660]} c={PUR} w={16} p={ease(f, sp, 12)} /><Seg a={[X10(5) - 70, 660]} b={[X10(10) + 70, 660]} c={PUR} w={16} p={ease(f, sp + 6, 12)} />
            </g>
          </Ov>
          <Say x={440} y={330} w={700} align="center" start={tOne} size={64} weight={900}>a pile: stays 1 pile</Say>
          <Say x={1340} y={330} w={900} align="center" start={w(2, 'but')} size={64} weight={900}>our row:<span style={{ color: PUR, opacity: ease(f, sp, 8) }}> splits in 2</span></Say>
        </div>
      )}
      {o[3] > 0 && (
        <div style={{ opacity: o[3] }}>
          <EqRow x={720} y={270} size={80} plain ps={['20', '-2', '=18']} ts={[w(3, 'eighteen'), w(3, 'forgets'), w(3, 'lengths')]} />
          <Ov>
            <g transform="translate(-440 0)" opacity={ease(f, n12[0], 8)}><Squares n={1} y={600} nums={0} moves={[{ s: [1], who: 'you', t: w(3, 'first move') }]} /></g>
            <g transform="translate(400 0)" opacity={ease(f, n12[1], 8)}><Squares n={2} y={600} nums={0} moves={[{ s: [1, 2], who: 'you', t: w(3, 'first move') + 6 }]} quiet /></g>
          </Ov>
          <Say x={520} y={430} w={500} align="center" start={n12[0]} size={64} weight={900}>length 1</Say>
          <Say x={1360} y={430} w={500} align="center" start={n12[1]} size={64} weight={900}>length 2</Say>
          <Say x={960} y={730} w={1200} align="center" start={w(3, 'ends')} size={72} weight={900} color={DKG}>one move, done</Say>
        </div>
      )}
    </>
  );
};
