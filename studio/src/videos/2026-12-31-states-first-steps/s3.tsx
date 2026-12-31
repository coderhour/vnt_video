import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { AMB, Ans, BLU, Bead, Bug, Card, Ch, Chime, Choice, Chs, End, Eq, First, Flip, GREY, Go, Lb, Lines, Mk, OK, OK_D, type P, PNK, PUR, RED, Svg, T, W_CHAIN, W_PYR, Walk, type Way, beat, g, mapPos, mix, useOn, wordsOf } from './kit';
import { Timer } from './s2';

const CH3: [string, string][] = [['4', ''], ['16', ''], ['17', ''], ['18', ''], ['30', '']];
const DOTS = g.dots.pos;
const QDOTS = mapPos(DOTS, ([x, y]) => [200 + (x - 190) * 0.8, 408 + (y - 250) * 0.8]); // under the question card
const L_OF = g.dots.letter;
const far = (s: string) => 4 - Number(s[0]) - Number(s[1]); // steps from the goal
const START = '00', GOAL = '22';

const Flag: React.FC<{ at: P; o?: number }> = ({ at, o = 1 }) => (
  <g transform={`translate(${at[0]} ${at[1]})`} opacity={o}><path d="M 0 0 V -62" stroke={C.ink} strokeWidth={6} strokeLinecap="round" /><path d="M 3 -62 L 48 -46 L 3 -30 Z" fill={OK} /></g>
);
const Q3: React.FC<{ on?: [number, number, number, number] }> = ({ on = [1, 1, 1, 1] }) => (
  <Card x={90} y={118} w={1740} s={47}>
    Nine dots make a 3×3 grid. <span style={{ opacity: on[0] }}>A bug starts in one corner. </span><span style={{ opacity: on[1] }}>Each minute, it picks a line at its dot at random and walks to the next dot. </span>
    <span style={{ opacity: on[2] }}>What is the expected number of minutes until it first </span><span style={{ opacity: on[3] }}>reaches the opposite corner?</span>
  </Card>
);
const Clock: React.FC<{ x: number; y: number; r: number; turn: number; o?: number }> = ({ x, y, r, turn, o = 1 }) =>
  o <= 0 ? null : <g transform={`translate(${x} ${y})`} opacity={o}><circle r={r} fill="#fff" stroke="#5b6478" strokeWidth={r * 0.14} /><line x2={r * 0.62 * Math.sin(turn * 6.283)} y2={-r * 0.62 * Math.cos(turn * 6.283)} stroke={PUR} strokeWidth={r * 0.16} strokeLinecap="round" /></g>;

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const pk = wf(1, 'picks'), avg = ease(f, wf(3, 'average'), 24), many = wf(3, 'means') - 10;
  const hot = Math.max(on(pk, wf(1, 'walks')), 0);
  return (
    <>
      <Q3 on={[on(wf(1, 'a bug')), on(wf(1, 'each minute')), on(wf(2, "what's")), on(wf(2, 'reaches'))]} />
      <Svg>
        <Lines m={g.dots} pos={QDOTS} o={on(wf(0, 'joined'))} hot={(a, b) => (hot > 0.5 && (a === START || b === START) ? BLU : undefined)} />
        {Object.keys(QDOTS).map((k, i) => <circle key={k} cx={QDOTS[k][0]} cy={QDOTS[k][1]} r={17} fill="#5b6478" opacity={0.25 * on(4) + 0.75 * on(wf(0, 'nine dots') + i * 3)} />)}
        <circle cx={QDOTS[GOAL][0]} cy={QDOTS[GOAL][1]} r={24} fill={OK} opacity={on(wf(2, 'opposite'))} />
        <Flag at={QDOTS[GOAL]} o={on(wf(2, 'opposite'))} />
        <Walk pos={QDOTS} from={wf(1, 'a bug')} d={18} legs={[[wf(1, 'walks'), '00', '10'], [wf(1, 'next dot'), '10', '11'], [L[2] + 10, '11', '01'], [L[2] + 34, '01', '00'], [L[2] + 60, '00', '01'], [L[2] + 84, '01', '02'], [L[2] + 108, '02', '12'], [L[3] + 4, '12', '22']]}><Bug s={1.2} /></Walk>
        {range(6).map((i) => { const a: P = [1500 + (i % 3) * 130, 610 + Math.floor(i / 3) * 130]; const q = mix(a, [1630, 675], avg); return <Clock key={i} x={q[0]} y={q[1]} r={46 + (i === 5 ? 20 * avg : 0)} turn={[0.2, 0.55, 0.85, 0.35, 0.7, 0.1][i] * (1 - avg) + 0.45 * avg + f / 90 * (1 - avg)} o={on(many + i * 4) * (i === 5 ? 1 : 1 - ease(f, wf(3, 'average') + 18, 6))} />; })}
      </Svg>
      <T x={700} y={690} s={50} k="chip" col={BLU} o={on(wf(1, 'at random'), L[3])}>each line equally likely</T>
      <T x={700} y={760} s={54} o={on(L[3])}>expected = average</T>
      <Chs x={700} y={440} w={620} items={CH3} o={on(wf(2, 'expected'))} s={54} />
    </>
  );
};
export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Q3 />
    <Svg>
      <Lines m={g.dots} pos={QDOTS} />
      {Object.keys(QDOTS).map((k) => <circle key={k} cx={QDOTS[k][0]} cy={QDOTS[k][1]} r={k === GOAL ? 24 : 17} fill={k === GOAL ? OK : '#5b6478'} />)}
      <Flag at={QDOTS[GOAL]} /><g transform={`translate(${QDOTS[START].join(' ')})`}><Bug s={1.2} /></g>
    </Svg>
    <Chs x={700} y={440} w={620} items={CH3} s={54} />
    <Timer scene={scene} />
  </>
);

const W_DOTS: Record<string, Way> = {
  '00>10': { side: 48 }, '00>01': { side: -40 },
  '10>00': { side: -50 }, '10>11': { side: 40 }, '10>20': { side: 50 },
  '02>01': { side: 40 }, '02>12': { side: 50 },
  '12>22': { side: 50 }, '12>02': { side: -50 }, '12>11': { side: 40 },
  '21>22': { side: 40 }, '21>11': { side: 50 }, '21>20': { side: -40 },
};
const CH = g.chain.pos;
const SLOT: Record<string, P> = { w: CH.w, x: CH.x, y: CH.y, z: CH.z };

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const tNum = [0, wf(1, 'or one', 1), wf(1, 'two'), wf(1, 'three'), wf(1, 'four')];
  const three: [string, number][] = [['11', wf(2, 'the center')], ['02', wf(2, 'two corners')], ['20', wf(2, 'two corners') + 6]];
  const tCl = wf(2, 'lead closer'), tBk = wf(2, 'lead back'), tTw = wf(3, 'twins'), tMi = wf(3, 'mirror');
  const land: Record<string, number> = { y: tTw, x: tMi, z: tMi + 6, w: wf(4, 'four letters') };
  const tl: Record<string, number> = { w: wf(4, 'w'), x: wf(4, 'x'), y: wf(4, 'y'), z: wf(4, 'z') };
  const gone = 1 - on(L[10] - 6); // the map leaves, the four equations take its place
  const sl = ease(f, L[10] - 2, 18);
  const ex = (x: number) => x - 850 * sl; // equations slide left
  // first steps: which arrows are up, on the map and on the chain
  const show = (a: number, b: number) => on(a, b - 6);
  const oW = show(L[5], L[6]), oX = show(L[6], L[8]), oY = show(L[8], L[9]), oZ = show(L[9], L[10]);
  const p = (t: number) => on(t, undefined, 14);
  const both = wf(5, 'both lines');
  const x1 = p(wf(6, 'one goes')), x2 = p(wf(6, 'two go'));
  const y1 = p(wf(8, 'half and half')), y2 = p(wf(8, 'and half', 1));
  const z1 = p(wf(9, 'one line')), z2 = p(wf(9, 'two go'));
  const hx = [beat(f, wf(7, 'one third')), beat(f, wf(7, 'two thirds'))], hy = [beat(f, wf(8, 'plus half of x')), beat(f, wf(8, 'plus half of z'))], hz = beat(f, wf(9, 'two thirds'));
  const o10 = 1 - on(L[11] - 6), o11 = 1 - on(L[13] - 6);
  const keep = ease(f, L[11] - 4, 14); // x = y + 2 moves up and stays
  const swap = wf(10, 'swap'), both2 = wf(11, 'swap both');
  const tD = wf(13, 'd'), t15 = wf(12, 'fifteen'), t17 = wf(13, 'seventeen'), t18 = wf(13, 'eighteen');
  const colOf = (k: string) => LCOL[L_OF[k]];
  return (
    <>
      <Svg>
        <g opacity={gone}>
          <Lines m={g.dots} hot={(a, b) => {
            const i = three.findIndex(([k, t]) => (a === k || b === k) && f >= t && f < L[3]);
            if (i < 0) return undefined;
            const k = three[i][0], other = a === k ? b : a;
            return far(other) === 1 ? (f >= tCl - 14 ? OK : undefined) : f >= tBk - 8 ? '#5b6478' : undefined;
          }} />
          <line x1={130} y1={790} x2={730} y2={190} stroke={PUR} strokeWidth={6} strokeDasharray="18 14" opacity={on(tMi, L[4])} />
          {oW > 0 && <First m={g.dots} s="00" p={[p(both), p(both + 6)]} ways={W_DOTS} o={oW} glow={[beat(f, wf(5, 'an x')), beat(f, wf(5, 'an x'))]} />}
          {oX > 0 && <First m={g.dots} s="10" p={[x1, x2, x2]} ways={W_DOTS} o={oX} glow={[hx[0], hx[1], hx[1]]} />}
          {oY > 0 && <First m={g.dots} s="02" p={[y1, y2]} ways={W_DOTS} o={oY} glow={hy} />}
          {oZ > 0 && <First m={g.dots} s="12" p={[z1, z2, z2]} ways={W_DOTS} o={oZ} glow={[0, hz, hz]} />}
          {Object.keys(L_OF).map((k) => {
            const d = far(k), n = tNum[d], q = f < tNum[4] - 4 && f >= wf(0, 'eight dots') + 4 ? '?' : f >= n ? String(d) : undefined;
            const amber = three.find(([a]) => a === k);
            const t = tl[L_OF[k]], lit = f >= t;
            const c = lit || f >= land[L_OF[k]] ? colOf(k) : amber && f >= amber[1] ? AMB : '#7b8496';
            return <Bead key={k} at={DOTS[k]} r={f < wf(0, 'eight dots') ? 24 : 38} col={c} l={lit ? L_OF[k] : q} glow={Math.max(beat(f, amber ? amber[1] : -99), beat(f, t, 1), beat(f, wf(0, 'eight dots'), 1))} />;
          })}
          <End at={DOTS[GOAL]} v={0} vo={on(wf(4, "it's zero", 1))} col={OK} r={36} glow={Math.max(beat(f, wf(0, 'the goal')), beat(f, wf(1, 'the goal')))} />
          {f < wf(4, "it's zero") && <Flag at={[DOTS[GOAL][0] + 6, DOTS[GOAL][1] - 34]} />}
          <Walk pos={DOTS} ways={W_DOTS} hide d={20} s={1.1} legs={[[wf(0, 'until'), '00', '01'], [both + 4, '00', '10'], [both + 28, '00', '01'], [wf(6, 'one goes') + 4, '10', '00'], [wf(6, 'two go'), '10', '11'], [wf(6, 'two go') + 22, '10', '20'], [wf(8, 'half and half'), '02', '01'], [wf(8, 'half and half') + 22, '02', '12'], [wf(9, 'one line') + 4, '12', '22'], [wf(9, 'two go'), '12', '11'], [wf(9, 'two go') + 22, '12', '02']]}><Bug /></Walk>
        </g>
        {/* the merge: copies of the twins slide into one bead on the chain */}
        {Object.keys(L_OF).map((k) => { const l = L_OF[k], u = ease(f, land[l], 24); return f >= land[l] && u < 1 ? <Bead key={k} at={mix(DOTS[k], SLOT[l], u)} r={38} col={colOf(k)} /> : null; })}
        <g opacity={on(L[4] - 6)}>
          {(['w', 'x', 'y', 'z'] as const).map((l, i) => <line key={l} x1={CH.w[0] + i * 190 + 50} x2={CH.w[0] + i * 190 + 140} y1={215} y2={215} stroke="#c3c9d6" strokeWidth={6} opacity={1 - Math.max(oW, oX, oY, oZ)} />)}
        </g>
        {oW > 0 && <First m={g.chain} s="w" p={[p(both)]} ways={W_CHAIN} o={oW} />}
        {oX > 0 && <First m={g.chain} s="x" p={[x1, x2]} ways={W_CHAIN} o={oX} glow={hx} />}
        {oY > 0 && <First m={g.chain} s="y" p={[y1, y2]} ways={W_CHAIN} o={oY} glow={hy} />}
        {oZ > 0 && <First m={g.chain} s="z" p={[z1, z2]} ways={W_CHAIN} o={oZ} glow={[0, hz]} />}
        {(['w', 'x', 'y', 'z'] as const).map((l) => <Bead key={l} at={SLOT[l]} r={40} col={LCOL[l]} l={f >= tl[l] ? l : undefined} t={land[l] + 22} glow={l === 'w' ? beat(f, tD, 3) : 0} />)}
        <End at={CH.G} v={0} vo={on(wf(4, "it's zero", 1))} col={OK} r={38} o={on(wf(4, 'the goal'))} />
        <Lb x={CH.y[0]} y={296} s={56} col={AMB} o={on(t15)}>15</Lb><Lb x={CH.x[0]} y={296} s={56} col={BLU} o={on(t17)}>17</Lb><Lb x={CH.w[0]} y={296} s={56} col={PUR} o={on(t18)}>18</Lb>
      </Svg>
      <T x={960} y={190} s={56} k="chip" col={C.primary} o={on(wf(0, 'until'), wf(1, 'merge') - 6)}>until</T>
      <T x={1180} y={190} s={56} k="chip" col={C.primary} o={on(wf(0, 'an average'), wf(1, 'merge') - 6)}>an average</T>
      <T x={960} y={330} s={64} o={on(wf(0, 'eight dots'), wf(1, 'merge') - 6)}>8 dots → <span style={{ color: RED, opacity: on(wf(0, 'eight letters')) }}>8 letters?</span></T>
      <T x={960} y={330} s={72} col={PUR} o={on(wf(1, 'merge'), L[2] - 6)}>Merge twins!</T>
      <T x={960} y={440} s={56} o={on(wf(1, 'how many'), L[2] - 6)}>number = steps to the goal</T>
      <T x={960} y={330} s={56} col={AMB} o={on(wf(2, 'three dots'), L[3] - 6)}>3 dots: 2 steps away</T>
      <T x={960} y={430} s={56} col={OK_D} o={on(tCl - 14, L[3] - 6)}>half the lines go closer</T>
      <T x={960} y={530} s={56} col="#5b6478" o={on(tBk - 8, L[3] - 6)}>half go back</T>
      <T x={960} y={330} s={56} col={AMB} o={on(tTw, L[4] - 6)}>all 3 are twins</T>
      <T x={960} y={430} s={56} col={PUR} o={on(tMi, L[4] - 6)}>2 pairs of mirror twins</T>
      <T x={960} y={330} s={60} o={on(wf(4, 'four letters'), L[5] - 6)}>4 letters</T>
      <T x={960} y={430} s={56} o={on(wf(4, 'the average'), L[5] - 6)}>= average minutes left</T>
      <T x={960} y={530} s={56} col={OK_D} o={on(wf(4, 'the goal'), L[5] - 6)}>at the goal<span style={{ opacity: on(wf(4, "it's zero", 1)) }}>: 0</span></T>
      <T x={1420} y={345} s={50} k="chip" col={RED} o={on(wf(5, 'costs'), L[6] - 6)}>+1 per move</T>
      <Eq x={ex(960)} y={376} ps={[['w=', on(wf(5, 'w is'))], ['1', on(wf(5, 'one plus')), beat(f, wf(5, 'one plus'), 1, 30)], ['+\\,x', on(wf(5, 'plus x')), beat(f, swap, 1, 50)]]} />
      <Eq x={ex(960)} y={484} ps={[['x=', on(wf(7, 'x'))], ['1', on(wf(7, 'one plus')), beat(f, wf(7, 'one plus'), 1, 20)], ['+\\,\\dfrac13\\,w', on(wf(7, 'one third')), hx[0]], ['+\\,\\dfrac23\\,y', on(wf(7, 'two thirds')), hx[1]]]} />
      <Eq x={ex(960)} y={619} ps={[['y=', on(wf(8, 'y is'))], ['1', on(wf(8, 'one plus')), beat(f, wf(8, 'one plus'), 1, 20)], ['+\\,\\dfrac12\\,x', on(wf(8, 'plus half of x')), hy[0]], ['+\\,\\dfrac12\\,z', on(wf(8, 'plus half of z')), hy[1]]]} />
      <Eq x={ex(960)} y={754} ps={[['z=', on(wf(9, 'z is'))], ['1', on(wf(9, 'one plus')), beat(f, wf(9, 'one plus'), 1, 20)], ['+\\,\\dfrac23\\,y', on(wf(9, 'two thirds')), hz]]} />
      {/* solving, on the right */}
      <Svg><line x1={820} x2={820} y1={330} y2={820} stroke={C.line} strokeWidth={6} opacity={sl} /></Svg>
      <Eq x={920} y={390} o={o10} ps={[['3x=3', on(wf(10, 'solve'))], ['+\\,w', on(wf(10, 'solve')), beat(f, swap, 1, 40)], ['+\\,2y', on(wf(10, 'solve'))]]} />
      <Eq x={920} y={490} o={o10} ps={[['3x=3', on(swap)], ['+\\,(1+x)', on(swap), on(swap, wf(10, 'shrinks'))], ['+\\,2y', on(swap)]]} />
      <Eq x={920} y={590} o={o10} ps={[['2x=4+2y', on(wf(10, 'the x equation'))]]} />
      <Eq x={920} y={690 - 300 * keep} o={o11} ps={[['x=y+2', on(wf(10, 'x equals')), beat(f, wf(10, 'y plus'), 1, 30)]]} />
      <Eq x={920} y={490} o={o11} ps={[['2y=2', on(wf(11, 'two y'))], ['+\\,x', on(wf(11, 'plus x')), beat(f, both2, 1, 30)], ['+\\,z', on(wf(11, 'plus z')), beat(f, both2, 1, 30)]]} />
      <Eq x={920} y={600} s={54} o={o11} ps={[['2y=2', on(both2)], ['+\\,(y+2)', on(both2), on(both2, wf(11, 'five'))], ['+\\left(1+\\dfrac23\\,y\\right)', on(both2 + 6), on(both2 + 6, wf(11, 'five'))]]} />
      <Eq x={1605} y={600} s={54} o={o11} ps={[['=5', on(wf(11, 'five'))], ['+\\,\\dfrac53\\,y', on(wf(11, 'five thirds'))]]} />
      <Eq x={920} y={745} s={54} o={o11} ps={[['\\dfrac63\\,y-\\dfrac53\\,y=5', on(wf(12, 'six thirds'))]]} />
      <Eq x={1370} y={745} s={54} o={o11} ps={[['\\dfrac13\\,y=5', on(wf(12, 'one third'))]]} />
      <Ans x={1610} y={745} s={56} t={t15} tex="y=15" o={o11} />
      <Eq x={960} y={420} s={68} ps={[['x=15+2', on(wf(13, 'x is'))], ['=17', on(t17)]]} />
      <Eq x={960} y={535} s={68} ps={[['w=1+17', on(wf(13, 'w is'))]]} />
      <Ans x={1300} y={535} s={68} t={t18} tex="=18" />
      <Chs x={920} y={690} items={CH3} o={on(wf(13, 'and w'))} right={tD} ri={3} s={56} />
      <T x={1530} y={495} s={60} col={OK_D} o={on(wf(13, 'eighteen minutes'))}>18 minutes</T>
      <Chime at={tD} v={0.4} /><Confetti x={1450} y={730} start={tD} seed={8} />
    </>
  );
};
const LCOL: Record<string, string> = { w: PUR, x: BLU, y: AMB, z: PNK };

export const Ex3Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const t = [wf(0, 'four'), wf(1, 'sixteen'), wf(0, 'seventeen'), wf(2, 'thirty')];
  const path: [string, string][] = [['00', '01'], ['01', '02'], ['02', '12'], ['12', '22']];
  const tz = wf(1, 'but from'), t2 = wf(2, 'only one');
  const p0 = 1 - on(wf(0, 'seventeen') - 6);
  const rows: [number, string, number][] = [[0, 'shortest walk, no steps back', wf(0, 'the shortest')], [1, 'at z:', wf(1, 'half and half')], [2, 'from x: first minute missing', wf(0, 'it forgets')], [4, 'at x:', wf(2, 'swaps')]];
  const fr = (x: number, y: number, v: string, txt: string, o: number, ok: boolean, cut: number) => (
    <g opacity={o}><Ch x={x} y={y} v={v} col={ok ? OK_D : RED} s={36} /><Lb x={x + 34} y={y} s={48} a="start" col={ok ? OK_D : RED}>{txt}</Lb>{cut > 0 && <line x1={x - 26} y1={y} x2={x - 26 + 190 * cut} y2={y} stroke={RED} strokeWidth={8} />}</g>
  );
  const Y = (i: number) => 125 + i * 180;
  return (
    <>
      <Svg>
        <Lines m={g.dots} />
        {path.map(([a, b], i) => <Go key={a} a={DOTS[a]} b={DOTS[b]} p={on(wf(0, 'the shortest') + i * 14, undefined, 14)} col={OK_D} o={p0} ra={46} rb={50} />)}
        {f >= wf(0, 'the very') - 4 && f < L[1] && <First m={g.dots} s="00" p={[on(wf(0, 'the very')), on(wf(0, 'the very'))]} ways={W_DOTS} glow={[beat(f, wf(0, 'first minute'), 2), beat(f, wf(0, 'first minute'), 2)]} />}
        {f >= tz && f < L[2] && <First m={g.dots} s="12" p={[on(tz + 4), on(wf(1, 'two lines'), undefined, 14), on(wf(1, 'two lines'), undefined, 14)]} ways={W_DOTS} glow={[0, beat(f, wf(1, 'lead back'), 2), beat(f, wf(1, 'lead back'), 2)]} />}
        {f >= L[2] && <First m={g.dots} s="10" p={[on(t2, undefined, 14), on(wf(2, 'at x')), on(wf(2, 'at x'))]} ways={W_DOTS} glow={[beat(f, wf(2, 'leads back'), 3), 0, 0]} />}
        {Object.keys(L_OF).map((k) => <Bead key={k} at={DOTS[k]} r={38} l={L_OF[k]} glow={L_OF[k] === 'x' ? Math.max(beat(f, wf(0, 'x'), 2), beat(f, wf(1, 'x'), 1), beat(f, wf(2, 'at x'), 1)) : L_OF[k] === 'z' ? beat(f, wf(1, 'z'), 1) : L_OF[k] === 'y' ? beat(f, wf(1, 'y'), 1) : 0} />)}
        <End at={DOTS[GOAL]} v={0} col={OK} r={36} />
        <Walk pos={DOTS} hide d={14} s={1.1} legs={[...path.map(([a, b], i): [number, string, string] => [wf(0, 'the shortest') + 6 + i * 16, a, b]), [wf(0, 'first minute'), '00', '10'], [wf(1, 'lead back'), '12', '11'], [wf(1, 'lead back') + 16, '12', '02'], [wf(2, 'leads back'), '10', '00']]} ways={W_DOTS}><Bug /></Walk>
      </Svg>
      {rows.map(([ci, why, tw], i) => {
        const p = on(t[i]);
        return (
          <div key={ci}>
            <Card x={890} y={Y(i)} w={950} h={166} o={0.35 + 0.65 * p} />
            <div style={{ position: 'absolute', left: 912, top: Y(i) + 34 }}><Choice i={ci} n={CH3[ci][0]} d="" s={56} state={p > 0.5 ? 'red' : undefined} /></div>
            <T x={1112} y={Y(i) + 52} s={48} col={RED} o={on(tw)}>{why}</T>
          </div>
        );
      })}
      <Svg>
        {fr(1270, Y(1) + 83, '1/2', 'back', on(wf(1, 'half and half')), false, on(wf(1, 'two lines')))}
        {fr(1540, Y(1) + 83, '2/3', 'back', on(wf(1, 'two lines') + 8), true, 0)}
        {fr(1270, Y(3) + 83, '2/3', 'back', on(wf(2, 'swaps') + 4), false, on(t2))}
        {fr(1540, Y(3) + 83, '1/3', 'back', on(t2 + 8), true, 0)}
      </Svg>
    </>
  );
};

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const o1 = 1 - on(L[1] - 6), o2 = on(L[1], L[2] - 6), o3 = on(L[2], L[4] - 6), o4 = on(L[4], L[5] - 6), o5 = on(L[5]);
  const pos = mapPos(g.pyr.pos, ([x, y]) => [x + 60, 225 + (y - 280) * 1.0]);
  const mv = ease(f, wf(2, 'wants b'), 20), tSn = wf(3, "can't share"), tAC = wf(3, 'a and c');
  const goal = mix(pos.C, pos.B, mv);
  const chance = wf(0, "chances don't");
  const head = (n: number, s: React.ReactNode, o: number, t: number) => <T x={130} y={135} s={52} k="solid" col={RED} o={o}>Trap {n}{on(t) > 0 && <span style={{ opacity: on(t) }}>: {s}</span>}</T>;
  const hop = (i: number) => wf(5, 'exactly') + i * 13;
  const cell = (x: number, y: number, t: number, v: number, col: string) => <Svg><End at={[x, y]} v={v} col={col} r={52} o={on(t)} glow={beat(f, t, 2)} /></Svg>;
  return (
    <>
      <Card y={122} h={716} bar={f < L[4] - 4 ? RED : C.primary} />
      <div style={{ opacity: o1 }}>
        {head(1, 'the plus one', 1, wf(0, 'the plus'))}
        <T x={240} y={325} s={60} o={on(wf(0, 'average steps'))}>average steps:</T>
        <Eq x={760} y={362} s={80} ps={[['w=', on(wf(0, 'average steps'))], ['1', on(wf(0, 'average steps')), on(wf(0, 'need it'))], ['+\\,x', on(wf(0, 'average steps'))]]} />
        <Mk x={1200} y={326} s={74} ok o={on(wf(0, 'need it'))} />
        <T x={760} y={450} s={52} col={OK_D} o={on(wf(0, 'each move'))}>each move costs 1 step</T>
        <T x={240} y={625} s={60} o={on(wf(0, 'chances'))}>chances:</T>
        <Eq x={760} y={662} s={80} ps={[['x=', on(wf(0, 'chances'))], [f >= chance + 8 ? '\\cancel{1+}' : '1+', on(wf(0, 'chances')), 0], ['\\dfrac23\\,y', on(wf(0, 'chances'))]]} />
        <T x={1200} y={625} s={56} col={RED} o={on(chance + 8)}>no + 1</T>
      </div>
      <div style={{ opacity: o2 }}>
        {head(2, 'mixing up the ends', 1, wf(1, 'mixing'))}
        <T x={300} y={345} s={64} o={on(wf(1, 'a chance'))}>for a chance:</T><T x={880} y={345} s={64} o={on(wf(1, 'the goal'))}>goal =</T>{cell(1200, 385, wf(1, 'worth one'), 1, OK)}
        <T x={300} y={585} s={64} o={on(wf(1, 'steps left'))}>for steps left:</T><T x={880} y={585} s={64} o={on(wf(1, "it's worth"))}>goal =</T>{cell(1200, 625, wf(1, 'worth zero'), 0, OK)}
      </div>
      <div style={{ opacity: o3 }}>
        <Svg>
          <g transform="translate(120 70)">
            <Lines m={g.pyr} pos={pos} /><line x1={pos.C[0]} y1={pos.C[1]} x2={pos.T[0]} y2={pos.T[1]} stroke="#c3c9d6" strokeWidth={7} />
            {/* the old link B–D breaks */}
            {f < tSn + 14 && <line x1={pos.B[0]} y1={pos.B[1]} x2={pos.D[0]} y2={pos.D[1]} stroke={f >= wf(3, 'so they') ? RED : AMB} strokeWidth={10} opacity={on(wf(2, 'states')) * (1 - ease(f, tSn, 14))} strokeDasharray={f >= tSn ? '30 40' : undefined} />}
            <line x1={pos.D[0] - 60} y1={pos.D[1] - 60} x2={pos.B[0] + 60} y2={pos.B[1] + 60} stroke={PUR} strokeWidth={6} strokeDasharray="18 14" opacity={on(wf(3, 'this time'))} />
            <line x1={pos.A[0]} y1={pos.A[1]} x2={pos.C[0]} y2={pos.C[1]} stroke={AMB} strokeWidth={9} opacity={0.7 * on(tAC)} />
            <Bead at={pos.A} col={f >= tAC ? AMB : '#7b8496'} glow={beat(f, tAC, 3)} />
            <Bead at={pos.D} col={f >= tSn ? '#7b8496' : AMB} glow={beat(f, wf(3, 'd'), 1)} />
            {mv < 1 && <Bead at={pos.B} col={AMB} />}
            {mv > 0 && <Bead at={pos.C} col={f >= tAC ? AMB : '#7b8496'} glow={beat(f, tAC, 3)} />}
            <End at={goal} v={1} col={OK} glow={beat(f, wf(3, 'an end'), 2)} />
            <End at={pos.T} v={0} col={RED} />
            {(['A', 'B', 'C', 'D'] as const).map((k) => <Lb key={k} x={pos[k][0] + (k === 'A' || k === 'D' ? -72 : 72)} y={pos[k][1]}>{k}</Lb>)}
          </g>
        </Svg>
        {head(3, 'merging states that aren’t twins', 1, wf(2, 'merging'))}
        <T x={1010} y={320} s={56} o={on(wf(2, 'wants'))}>now the goal is <span style={{ color: OK_D }}>B</span></T>
        <T x={1010} y={420} s={56} o={on(wf(3, 'b is'))}>B: an end</T>
        <T x={1010} y={500} s={56} o={on(wf(3, "d isn't"))}>D: not an end</T>
        <T x={1010} y={600} s={56} col={RED} o={on(tSn)}>B and D: not twins</T>
        <T x={1010} y={700} s={56} col={AMB} o={on(tAC)}>A and C: twins <span style={{ color: OK_D }}>✓</span></T>
      </div>
      <div style={{ opacity: o4 }}>
        <T x={960} y={190} s={64} c o={on(wf(4, 'when not'))}>When NOT to use it</T>
        <T x={960} y={350} s={76} k="dash" col={C.muted} c o={on(wf(4, 'how many'))}>“How many ways…?”</T>
        <T x={960} y={510} s={60} c o={on(wf(4, "you're counting"))}>you’re counting ↓</T>
        <T x={960} y={640} s={60} k="solid" col={C.primary} c o={on(wf(4, 'use recursion'))}>Core Formula: Recursion</T>
      </div>
      <div style={{ opacity: o5 }}>
        <T x={960} y={190} s={64} c o={on(wf(5, 'the number'))}>number of moves is fixed</T>
        <T x={960} y={310} s={64} k="dash" col={C.muted} c o={on(wf(5, 'exactly'))}>exactly 3 moves</T>
        <Svg>
          {range(4).map((i) => <circle key={i} cx={510 + i * 300} cy={540} r={i === 3 ? 0 : 24} fill="#7b8496" opacity={on(L[5] + 6)} />)}
          {range(3).map((i) => <Go key={i} a={[510 + i * 300, 540]} b={[810 + i * 300, 540]} p={on(hop(i), undefined, 12)} col={BLU} ra={34} rb={i === 2 ? 74 : 38} />)}
          <g transform="translate(1410 540)" opacity={on(wf(5, 'nothing'))}><polygon points={range(8).map((i) => `${66 * Math.cos((i + 0.5) * Math.PI / 4)},${66 * Math.sin((i + 0.5) * Math.PI / 4)}`).join(' ')} fill={RED} stroke="#fff" strokeWidth={5} /><Lb x={0} y={0} s={40} col="#fff">STOP</Lb></g>
          <Walk pos={Object.fromEntries(range(4).map((i) => [String(i), [510 + i * 300 - (i === 3 ? 90 : 0), 540] as P]))} d={13} legs={range(3).map((i): [number, string, string] => [wf(5, 'follow') + i * 15, String(i), String(i + 1)])}><Bug s={1.2} /></Walk>
        </Svg>
        <T x={960} y={690} s={64} k="solid" col={C.primary} c o={on(wf(5, 'follow'))}>just follow the moves</T>
      </div>
    </>
  );
};

export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const o1 = 1 - on(L[2] - 6), o2 = on(L[2]);
  const t5 = wf(1, 'five sevenths'), t2 = wf(1, 'two sevenths'), t1 = wf(1, "it's one");
  const pos = mapPos(g.pyr.pos, ([x, y]) => [x, y + 40]);
  const W = 1000;
  const flips: ('H' | 'T')[] = ['T', 'H', 'T', 'H', 'H'];
  const fl = (i: number) => wf(2, 'to remember') - 40 + i * 14;
  const last = wf(2, 'the last');
  return (
    <>
      <div style={{ opacity: o1 }}>
        <T x={960} y={130} s={64} c o={on(2, wf(0, 'check') - 6)}>2 quick tips</T>
        <T x={960} y={130} s={64} c o={on(wf(0, 'check'))}>Check: all the ends add up to 1</T>
        <Svg>
          <g opacity={on(wf(0, 'a chance'))}>
            <Lines m={g.pyr} pos={pos} /><line x1={pos.C[0]} y1={pos.C[1]} x2={pos.T[0]} y2={pos.T[1]} stroke="#c3c9d6" strokeWidth={7} />
            {(['A', 'B', 'D'] as const).map((k) => <circle key={k} cx={pos[k][0]} cy={pos[k][1]} r={20} fill="#7b8496" />)}
            <End at={pos.C} col={OK} glow={Math.max(beat(f, wf(0, 'the ends'), 2), beat(f, t2, 2))} /><End at={pos.T} col={RED} glow={Math.max(beat(f, wf(0, 'the ends'), 2), beat(f, wf(1, 'the top'), 2))} />
            <Lb x={pos.C[0] + 76} y={pos.C[1]} s={48} col={OK_D} a="start">C</Lb><Lb x={pos.T[0]} y={pos.T[1] + 72} s={48} col={RED}>top</Lb>
            <Walk pos={pos} d={16} legs={[[L[1] + 4, 'A', 'B'], [L[1] + 24, 'B', 'A'], [wf(1, 'reaches'), 'A', 'T']]}><Bug s={1.2} /></Walk>
          </g>
          {/* one bar = 1, cut to scale at 5/7 */}
          <rect x={860} y={420} width={W} height={130} rx={14} fill="#e9ebf1" opacity={on(wf(0, 'add up'))} />
          <rect x={860} y={420} width={(W * 5 / 7) * ease(f, t5, 16)} height={130} rx={14} fill={RED} />
          <rect x={860 + (W * 5) / 7} y={420} width={(W * 2 / 7) * ease(f, t2, 16)} height={130} rx={14} fill={OK} />
          <path d={`M 860 585 v 22 H ${860 + W} v -22`} fill="none" stroke={C.ink} strokeWidth={6} opacity={on(Math.min(t1, wf(0, 'to one')))} />
        </Svg>
        <T x={860 + (W * 5) / 14} y={452} s={54} col="#fff" c o={on(t5 + 6)}>top</T><T x={860 + (W * 6) / 7} y={452} s={54} col="#fff" c o={on(t2 + 6)}>C</T>
        <Eq x={860 + (W * 5) / 14} y={334} s={62} c ps={[['\\dfrac57', on(t5)]]} />
        <Eq x={860 + (W * 6) / 7} y={334} s={62} c ps={[['+\\,\\dfrac27', on(t2)]]} />
        <T x={860 + W / 2} y={620} s={72} c o={on(wf(0, 'to one'))}>1<span style={{ color: OK_D, opacity: on(t1) }}> ✓</span></T>
      </div>
      <div style={{ opacity: o2 }}>
        <T x={960} y={130} s={64} c o={on(L[2] + 4, wf(2, 'ask') - 6)}>How do I find the states?</T>
        <T x={960} y={130} s={64} c o={on(wf(2, 'ask'))}>What do I need to <span style={{ color: PUR }}>remember</span>?</T>
        <T x={960} y={235} s={56} col={C.muted} c o={on(wf(2, 'two heads'))}>goal: H H in a row</T>
        <Svg>
          {flips.map((c, i) => {
            const dim = f >= last && i !== 3;
            return i === 4 ? <circle key={i} cx={560 + i * 200} cy={430} r={74} fill="none" stroke={GREY} strokeWidth={6} strokeDasharray="16 12" opacity={on(last)} /> : <g key={i} opacity={dim ? 0.25 : 1}><Flip x={560 + i * 200} y={430} r={74} face={c} turn={ease(f, fl(i), 14) % 1} o={on(fl(i), undefined, 5)} /></g>;
          })}
          <Lb x={1360} y={430} s={64} col={C.muted} o={on(last)}>?</Lb>
          <circle cx={1160} cy={430} r={92} fill="none" stroke={PUR} strokeWidth={9} opacity={on(last)} />
          <Bead at={[480, 690]} col="#7b8496" t={last + 6} /><Bead at={[1080, 690]} col={PUR} t={last + 12} glow={beat(f, last + 20, 2)} />
        </Svg>
        <T x={545} y={655} s={56} o={on(last + 6)}>last flip: not H</T><T x={1160} y={655} s={56} col={PUR} o={on(last + 12)}>last flip: H</T>
      </div>
    </>
  );
};

export const Summary: SceneComponent = ({ scene }) => {
  const on = useOn();
  const wf = wordsOf(scene);
  const sig: [string, number][] = [['“until”', wf(0, 'until')], ['random moves, a few situations', wf(0, 'random')], ['a chance or an average', wf(0, 'a chance')]];
  const stp: [string, number][] = [['List the states', wf(1, 'list')], ['Merge the twins', wf(1, 'merge')], ['One step from each', wf(1, 'take one')], ['Solve', wf(1, 'solve')]];
  const list = (x: number, head: string, col: string, items: [string, number][], num: boolean, t: number) => (
    <div style={{ position: 'absolute', left: x, top: 245, opacity: on(t) }}>
      <div style={{ fontSize: 46, fontWeight: 900, letterSpacing: 3, color: col }}>{head}</div>
      {items.map(([s, tt], i) => <div key={s} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.36, whiteSpace: 'nowrap', opacity: on(tt) }}><span style={{ color: col, fontWeight: 900 }}>{num ? `${i + 1}. ` : '● '}</span>{s}</div>)}
    </div>
  );
  return (
    <>
      <Card x={80} y={122} w={1760} h={716} o={on(0)} />
      <T x={130} y={140} s={74} col={PUR} o={on(4)}>States and first steps</T>
      {list(130, 'SIGNALS', C.primary, sig, false, wf(0, 'the signals'))}
      {list(1080, 'STEPS', PUR, stp, true, wf(1, 'the steps'))}
      <T x={130} y={535} s={48} o={on(wf(1, 'the steps'))}>chance: goal = 1</T>
      <T x={130} y={600} s={48} o={on(wf(1, 'the steps') + 6)}>steps: goal = 0, + 1 per move</T>
      <T x={130} y={680} s={48} col="#565d6d" o={on(wf(1, 'and solve'))}>tokens <b style={{ color: OK_D }}>4/7</b> &nbsp;·&nbsp; pyramid <b style={{ color: OK_D }}>2/7</b> &nbsp;·&nbsp; 3×3 dots <b style={{ color: OK_D }}>18</b></T>
      <T x={130} y={752} s={58} o={on(wf(2, 'no last'))}>No last turn? <span style={{ color: PUR, opacity: on(wf(2, 'the first')) }}>Take the first one.</span></T>
      <SignOff start={wf(2, 'happy solving')} text="Happy solving!" />
    </>
  );
};
