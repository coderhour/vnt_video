import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import type { Scene, SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { Ball, E0, E0F, flat, front, pose, V0 } from './ball';
import { BF, crossOf, DIAG, GON, GC, HITS, type P2 } from './geo';
import { Big, bump, Card, type Ch, Chime, Chs, DARK, DKG, Dot, Eq, GREY, GRN, GRN_T, lerp, Ln, Match, path, PUR, RED, Stamp, Svg, T, TICK, To, vis, wordsOf, X } from './kit';

// ================================================================= EXAMPLE 1: the ball
/** Regular n-gon with side s. `a0` = angle of corner 0. */
const reg = (n: number, s: number, c: P2, a0: number): P2[] => { const r = s / (2 * Math.sin(Math.PI / n)); return range(n).map((i) => [c[0] + r * Math.cos(a0 + (2 * Math.PI * i) / n), c[1] + r * Math.sin(a0 + (2 * Math.PI * i) / n)]); };
// the tray: all 12 pentagons (2 rows of 6), all 20 hexagons (7 + 7 + 6), every side 38 px, so no two pieces touch
const TRAY: P2[] = BF.map((_, i) => (i < 12 ? [926 + 90 * (i % 6), 175 + 82 * Math.floor(i / 6)] : [926 + 90 * ((i - 12) % 7), 365 + 84 * Math.floor((i - 12) / 7)]));
const LOOSE = BF.map((q, i) => reg(q.length, 38, TRAY[i], q.length === 5 ? -Math.PI / 2 : 0));

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = wordsOf(scene);
  const [, L1, L2, L3, L4, L5, L6, L7, L8] = scene.lines.map((l) => l.from);
  const yaw = ((-7 + (14 * f) / scene.frames) * Math.PI) / 180;
  const fly = w(2, 'count on');
  const zoom = ease(f, L7 - 4, 30) * (1 - ease(f, L8 - 4, 24));
  const pair = vis(f, w(4, 'each seam') - 6, L5 - 4);
  const close = ease(f, w(4, 'uses up'), 18);
  const tw = [w(4, 'exactly'), w(4, 'two')];
  const vs = pose(yaw);
  const oneSeam = vis(f, w(1, 'seam'), w(1, 'and at')) + vis(f, w(2, 'shared'), w(2, 'lose'));
  const onePt = vis(f, w(1, 'points'), L2);
  const tC = [w(7, 'exactly'), w(7, 'three'), w(7, 'corners')];
  const wedge = BF.filter((q) => q.includes(V0));
  const gap = 38 * (1 - close);
  const S = 200;
  const a5 = S / (2 * Math.tan(Math.PI / 5)), a6 = S / (2 * Math.tan(Math.PI / 6));
  const P5 = reg(5, S, [460 - a5 - gap, 480], -Math.PI / 5), P6 = reg(6, S, [460 + a6 + gap, 480], -Math.PI / 6); // P5 side 0–1 and P6 side 3–4 meet at x = 460
  const lit = (i: number) => bump(f, tw[i], 26);
  const sideT = (i: number) => (i < 12 ? w(3, 'five') + i : w(3, 'six') + (i - 12) * 0.7);
  const corner = (i: number) => w(6, 'as many') + i * 0.8;
  const big = ease(f, w(8, 'how many'), 10);
  return (
    <>
      <Svg>
        <Ball yaw={yaw} zoom={zoom} o={1 - pair} seam={vis(f, w(5, 'ninety'), L6)}
          tint={(q) => {
            if (zoom > 0.5) return null;
            const t = E0F.includes(q) ? Math.max(bump(f, w(2, E0F[0] === q ? 'shared' : 'pieces'), 34), 0) : 0;
            return t > 0 ? [GRN, 0.75 * t] : null;
          }}>
          {(at, v) => (
            <>
              <Ln a={at(E0[0])} b={at(E0[1])} w={18} o={oneSeam * (1 - zoom)} />
              {/* losing track: seams light up here and there */}
              {f > w(2, 'on the ball') && f < fly + 6 && [7, 23, 41, 60, 12, 33].map((k, i) => { const q = BF.filter((r) => front(v, r)); const r = q[k % q.length]; return <Ln key={k} a={at(r[0])} b={at(r[1])} w={16} o={bump(f, w(2, 'on the ball') + 8 * i, 22)} />; })}
              {zoom > 0.9 && wedge.map((q, i) => {
                const j = q.indexOf(V0);
                const [p, a, b] = [at(V0), at(q[(j + 1) % q.length]), at(q[(j + q.length - 1) % q.length])];
                return <path key={i} d={path([p, lerp(p, a, 0.36), lerp(p, b, 0.36)])} fill={GRN} stroke={DKG} strokeWidth={5} strokeLinejoin="round" opacity={ease(f, tC[i], 8)} />;
              })}
              <Dot p={at(V0)} r={19 + 7 * bump(f, w(1, 'points'), 26) + 6 * zoom} col={PUR} o={Math.max(onePt, vis(f, L7, L8 - 4))} />
              {zoom === 0 && f > w(8, 'how many') && <Dot p={at(V0)} r={19} col={PUR} o={big} />}
              {zoom === 0 && f > w(8, 'how many') && <Ln a={at(E0[0])} b={at(E0[1])} w={18} o={big} />}
            </>
          )}
        </Ball>
        {zoom > 0.9 && <Stamp p={[310, 350]} n={3} t={w(7, 'meet')} r={48} />}
        {/* two loose sides close into one seam; the seam lights up once with each piece */}
        <g opacity={pair}>
          <path d={path(P5)} fill={DARK} stroke={GREY} strokeWidth={5} strokeLinejoin="round" />
          <path d={path(P6)} fill="#fff" stroke={GREY} strokeWidth={5} strokeLinejoin="round" />
          <path d={path(P5)} fill={GRN} opacity={0.6 * lit(0)} /><path d={path(P6)} fill={GRN} opacity={0.6 * lit(1)} />
          <Ln a={P5[0]} b={P5[1]} col={GRN} w={16} o={1 - ease(close, 0.9, 0.1)} /><Ln a={P6[3]} b={P6[4]} col={GRN} w={16} o={1 - ease(close, 0.9, 0.1)} />
          <Ln a={[460, 380]} b={[460, 580]} w={18 + 12 * (lit(0) + lit(1))} o={ease(close, 0.9, 0.1)} />
          <Stamp p={[460, 325]} n={2} t={tw[1] + 8} r={44} />
        </g>
        {/* the loose pieces: all 12 + 20 fly off the ball */}
        {f >= fly && BF.map((q, i) => {
          const p = ease(f, fly + (i % 12), 26);
          const from = q.map((v) => flat(vs[v], [460, 480]));
          const pts = LOOSE[i].map((e, j) => lerp(from[j], e, p));
          const s = ease(f, sideT(i), 14);
          return (
            <g key={i} opacity={front(vs, q) ? 1 : ease(p, 0.3, 0.5)}>
              <path d={path(pts)} fill={q.length === 5 ? DARK : '#fff'} stroke={GREY} strokeWidth={4} strokeLinejoin="round" />
              {s > 0 && <path d={path(pts)} fill="none" stroke={GRN} strokeWidth={8} strokeLinejoin="round" pathLength={1} strokeDasharray={s < 1 ? 1 : undefined} strokeDashoffset={1 - s} />}
              {f >= corner(i) && pts.map((c, j) => <circle key={j} cx={c[0] + (TRAY[i][0] - c[0]) * 0.1} cy={c[1] + (TRAY[i][1] - c[1]) * 0.1} r={7 * pop(f, corner(i) + j)} fill={PUR} stroke="#fff" strokeWidth={2} />)}
            </g>
          );
        })}
      </Svg>
      <T x={900} y={180} s={64} o={vis(f, w(0, 'twelve'), fly - 2)}>12 pentagons</T>
      <T x={900} y={280} s={64} o={vis(f, w(0, 'twenty'), fly - 2)}>20 hexagons</T>
      <T x={900} y={430} s={64} col={PUR} o={vis(f, w(1, 'how many'), fly - 2)}>seams = ?</T>
      <T x={900} y={530} s={64} col={PUR} o={vis(f, w(1, 'points'), fly - 2)}>points = ?</T>
      <T x={900} y={660} s={58} col={DKG} o={vis(f, w(2, 'shared'), fly - 2)}>shared pieces!</T>
      <Eq x={1500} y={184} s={48} ps={[['12', L3], ['\\times 5', w(3, 'five')], ['=60', w(3, 'sixty'), DKG]]} />
      <Eq x={1530} y={422} s={48} ps={[['20', w(3, 'twenty')], ['\\times 6', w(3, 'six')], ['=120', w(3, 'one hundred'), DKG]]} />
      <Eq x={890} y={588} s={60} ps={[['60+120', L4 + 2], ['=180', w(4, 'one hundred')], [<span key="a" style={{ color: DKG }}>sides</span>, w(4, 'sides')]]} out={w(6, 'every') - 8} />
      <T x={890} y={588} s={58} col={DKG} o={vis(f, w(6, 'every') + 2)}>180 sides<span style={{ opacity: vis(f, w(6, 'one hundred')) }}>, 180 corners</span></T>
      <Eq x={890} y={666} s={60} ps={[['180', L5], ['\\div{}', w(5, 'over')], [<Num key="n" n="2" at={w(8, 'different')} />, w(5, 'two')], ['=90', w(5, 'ninety')], [<span key="a" style={{ color: PUR }}>seams</span>, w(5, 'seams')]]} />
      <Eq x={890} y={744} s={60} ps={[['180', w(7, 'one hundred')], ['\\div{}', w(7, 'over')], [<Num key="n" n="3" at={w(8, 'divisor')} />, w(7, 'over three', 1)], ['=60', w(7, 'sixty')], [<span key="a" style={{ color: PUR }}>points</span>, w(7, 'sixty points', 1)]]} />
      <T x={1550} y={676} s={46} col={DKG} o={vis(f, w(8, 'how many'))}>2 sides each</T>
      <T x={1550} y={754} s={46} col={DKG} o={vis(f, w(8, 'was each'))}>3 corners each</T>
      <Chime at={w(5, 'seams') + 14} />
      <Chime at={w(7, 'sixty points', 1) + 14} />
    </>
  );
};
/** A divisor that pulses and gets a green box at `at`. */
const Num: React.FC<{ n: string; at: number }> = ({ n, at }) => {
  const f = useCurrentFrame();
  return <span style={{ display: 'inline-flex', alignItems: 'center', height: 64, padding: '0 8px', borderRadius: 14, background: f > at ? GRN_T : 'transparent', color: f > at ? DKG : undefined, transform: `scale(${1 + 0.35 * bump(f, at, 26)})` }}><Tex tex={n} size={60} /></span>;
};

// ================================================================= EXAMPLE 2: the 9-gon
const CH2 = ['126', '216', '252', '351', '378'];
const Gon: React.FC<{ dim?: number; diag?: number }> = ({ dim = 1, diag = 1 }) => (
  <g>
    <path d={path(GON)} fill="#fff" />
    {DIAG.map(([a, b], i) => <Ln key={i} a={GON[a]} b={GON[b]} w={4} o={dim} p={Math.max(0, Math.min(1, diag * DIAG.length * 0.5 - i * 0.48))} />)}
    <path d={path(GON)} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
  </g>
);
const D: React.FC<{ d: number[]; o: number; p?: number; col?: string; w?: number }> = ({ d, o, p, col, w = 11 }) => <Ln a={GON[d[0]]} b={GON[d[1]]} o={o} p={p} col={col} w={w} />;

const Ex2Layout: React.FC<{ scene: Scene; pause?: boolean }> = ({ scene, pause }) => {
  const f = useCurrentFrame();
  const w = pause ? () => -99 : wordsOf(scene); // paused: everything is already there
  const t = (i: number, s: string, k = 0) => (pause ? -99 : w(i, s, k));
  const o = (i: number, s: string, k = 0) => vis(f, t(i, s, k));
  const dent = pause ? 0 : vis(f, w(1, 'no corner'), w(1, 'three diagonals') - 6);
  const thr = pause ? 0 : vis(f, w(1, 'three diagonals'), w(2, 'how') + 40);
  const tw = t(2, 'crossing');
  return (
    <>
      <Card x={1020} y={124} w={840} s={48} pad="16px 34px" o={o(0, 'a convex')}>
        <span style={{ opacity: o(0, 'a convex') }}>A convex polygon has 9 sides. </span>
        <span style={{ opacity: o(0, 'we draw') }}>All its diagonals are drawn. </span>
        <span style={{ opacity: o(1, 'no three') }}>No 3 meet at one point inside. </span>
        <span style={{ opacity: o(2, 'how'), color: PUR }}>How many crossings are inside?</span>
      </Card>
      <Svg>
        <Gon diag={pause ? 1 : ease(f, w(0, 'draw'), 40)} dim={0.75} />
        {!pause && range(9).map((i) => <Ln key={i} a={GON[i]} b={GON[(i + 1) % 9]} col={GRN} w={16} o={bump(f, w(0, 'nine') - 10 + 4 * i, 20)} />)}
        {/* a few crossings blink, one by one: a dot on every one could be counted */}
        {[20, 67, 114].map((h, i) => <Dot key={h} p={HITS[h].p} r={19 * bump(pause ? f % 84 : f, (pause ? 0 : tw) + 24 * i, 34)} col={PUR} />)}
        <g opacity={dent}>
          <path d="M 1430 470 L 1600 560 L 1780 470 L 1800 740 L 1410 740 Z" fill="#fff" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <Dot p={[1600, 560]} r={16 * (1 + 0.5 * bump(f, w(1, 'dents'), 26))} col={RED} />
          <X p={[1795, 480]} r={40} o={dent * vis(f, w(1, 'dents'))} />
        </g>
        <g opacity={thr}>
          {[0, 1, 2].map((i) => { const a = 0.5 + (i * Math.PI) / 3; return <Ln key={i} a={[1605 - 170 * Math.cos(a), 600 - 130 * Math.sin(a)]} b={[1605 + 170 * Math.cos(a), 600 + 130 * Math.sin(a)]} p={ease(f, w(1, 'three diagonals') + 7 * i, 10)} w={9} />; })}
          <Dot p={[1605, 600]} r={17} col={RED} o={thr * vis(f, w(1, 'one point'))} />
          <X p={[1795, 500]} r={40} o={thr * vis(f, w(1, 'one point'))} />
        </g>
      </Svg>
      <T x={1605} y={755} s={50} c col={RED} o={dent}>not convex</T>
      <T x={1605} y={755} s={50} c col={RED} o={thr}>never happens</T>
      <Chs x={1050} y={462} pitch={76} s={48} items={CH2.map((n, i) => ({ n, start: pause ? -20 : 150 + 5 * i }))} />
      {pause && <Countdown scene={scene} seconds={5} x={1590} y={680} tick={TICK} />}
    </>
  );
};
export const Ex2: SceneComponent = ({ scene }) => <Ex2Layout scene={scene} />;
export const Try2: SceneComponent = ({ scene }) => <Ex2Layout scene={scene} pause />;

// ----------------------------------------------------------------- ex2-solve
const Q1 = [0, 2, 4, 7], Q2 = [1, 3, 5, 8];
/** Small copy of the 9-gon with a group of four corners in green. */
export const Mini: React.FC<{ c: P2; k: number; q: number[]; quad?: boolean; pairs?: number[][]; o?: number; col?: string }> = ({ c, k, q, quad, pairs, o = 1, col = PUR }) => {
  const m = (i: number): P2 => [c[0] + (GON[i][0] - GC[0]) * k, c[1] + (GON[i][1] - GC[1]) * k];
  return o <= 0 ? null : (
    <g opacity={o}>
      <path d={path(range(9).map(m))} fill="#fff" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      {quad && <path d={path(q.map(m))} fill={GRN_T} stroke={GRN} strokeWidth={5} strokeLinejoin="round" />}
      {pairs?.map(([a, b]) => <Ln key={`${a}${b}`} a={m(a)} b={m(b)} w={7} col={col} />)}
      {q.map((i) => <Dot key={i} p={m(i)} r={13} />)}
    </g>
  );
};
/** "n × … " with the terms not yet said kept as phantoms. */
const say = (terms: string[], ts: number[], f: number) => terms.map((t, i) => (f >= ts[i] ? t : `\\phantom{${t}}`)).join('');
const chs2 = (right: number, start?: number): Ch[] => CH2.map((n, i) => ({ n, start, ...(i ? { dim: right } : { right }) }));

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = wordsOf(scene);
  const [, L1, L2, L3, L4, L5, L6, L7] = scene.lines.map((l) => l.from);
  const [p1, p2] = [crossOf(Q1), crossOf(Q2)];
  const tLook = w(0, 'look');
  const tB = w(4, 'it belongs');
  const A = Math.max(vis(f, L1, L2 - 4), vis(f, L4, tB - 4)); // first pair of diagonals
  const B = Math.max(vis(f, w(3, 'two diagonals'), L4 - 4), vis(f, w(4, 'it belongs'), L5 - 4));
  const ends = (j: number) => Math.max(vis(f, w(1, 'four different') + 7 * j, L2 - 4), vis(f, L4 + 4 * j, tB - 4));
  const four = [w(2, 'any'), w(2, 'any') + 5, w(2, 'four corners'), w(2, 'corners')];
  const all = w(7, 'one hundred');
  const cyc = f >= L5 && f < all ? HITS[(Math.floor((f - L5) / 16) * 47 + 20) % 126] : null; // 47 and 126 share no factor
  const num = say(['9', '\\times 8', '\\times 7', '\\times 6'], ['nine', 'eight', 'seven', 'six'].map((x) => w(6, x)), f);
  const den = say(['4', '\\times 3', '\\times 2', '\\times 1'], [w(6, 'four'), w(6, 'three'), w(6, 'two'), w(6, 'times one', 1)], f);
  const R = w(7, 'is a', 1);
  const m4 = L4 + 6;
  return (
    <>
      <Svg>
        <Gon dim={0.75 - 0.57 * ease(f, w(0, 'something'), 16)} />
        <path d={path(Q2.map((i) => GON[i]))} fill={GRN} opacity={0.16 * vis(f, w(2, 'four sided', 1), L4 - 4)} />
        {Q2.map((c, j) => <Ln key={c} a={GON[c]} b={GON[Q2[(j + 1) % 4]]} col={GRN} w={10 + 9 * bump(f, w(3, 'its sides') + 5 * j, 24)} p={ease(f, w(2, 'they make') + 7 * j, 8)} o={vis(f, w(2, 'they make'), L4 - 4)} />)}
        <D d={[0, 4]} o={A} p={f < L4 ? ease(f, L1, 12) : 1} /><D d={[2, 7]} o={A} p={f < L4 ? ease(f, w(1, 'diagonals'), 12) : 1} />
        <D d={[1, 5]} o={B} p={f < L4 ? ease(f, w(3, 'two diagonals'), 12) : 1} /><D d={[3, 8]} o={B} p={f < L4 ? ease(f, w(3, 'diagonals'), 12) : 1} />
        <Dot p={p1} r={17 + 12 * bump(f, w(0, 'one crossing'), 26) + 10 * bump(f, w(0, 'what made'), 26)} col={PUR} o={Math.max(vis(f, tLook, L2 - 4), vis(f, L4, tB - 4))} />
        <Dot p={p2} r={17 + 12 * bump(f, w(3, 'cross'), 24) + 10 * bump(f, w(3, 'one crossing'), 26)} col={PUR} o={Math.max(vis(f, w(3, 'cross'), L4 - 4), vis(f, w(4, 'it belongs'), L5 - 4))} />
        {Q1.map((c, j) => <Dot key={c} p={GON[c]} r={24 * (1 + 0.35 * bump(f, w(1, 'four corners') + 4 * j, 20))} o={ends(j)} />)}
        {Q2.map((c, j) => <Dot key={c} p={GON[c]} r={24 * (1 + 0.35 * bump(f, w(3, 'so four') + 4 * j, 20))} o={Math.max(vis(f, four[j], L4 - 4), vis(f, w(4, 'it belongs'), L5 - 4))} />)}
        {/* the match, twice: a crossing and its own four corners */}
        {[{ q: Q1, d: [[0, 4], [2, 7]], y: 275, t: m4 }, { q: Q2, d: [[1, 5], [3, 8]], y: 555, t: w(4, 'it belongs') }].map(({ q, d, y, t }, i) => (
          <g key={i} opacity={vis(f, t, L5 - 4)}>
            <Mini c={[1190, y]} k={0.36} q={[]} pairs={d} />
            <Dot p={[1190 + (crossOf(q)[0] - GC[0]) * 0.36, y + (crossOf(q)[1] - GC[1]) * 0.36]} r={17} col={PUR} />
            <Mini c={[1700, y]} k={0.36} q={q} quad o={vis(f, t + 12)} />
            <Match a={[1330, y]} b={[1560, y]} go={t + 6} back={[w(4, 'each crossing'), w(4, 'just one')][i]} badge={w(4, 'a perfect') + 6 * i} />
          </g>
        ))}
        {/* one group of four after another, each with its own crossing; then all of them */}
        {cyc && <g><path d={path(cyc.c.map((i) => GON[i]))} fill={GRN} fillOpacity={0.14} stroke={GRN} strokeWidth={7} strokeLinejoin="round" /><D d={[cyc.c[0], cyc.c[2]]} o={1} w={8} /><D d={[cyc.c[1], cyc.c[3]]} o={1} w={8} />{cyc.c.map((i) => <Dot key={i} p={GON[i]} r={22} />)}<Dot p={cyc.p} r={17} col={PUR} /></g>}
        {f >= all && HITS.map(({ p }, i) => <Dot key={i} p={p} r={9 * ease(f, all + (i * 31) % 24, 8)} col={PUR} ring="none" />)}
      </Svg>
      <T x={1030} y={150} s={60} o={vis(f, w(0, 'something'), L4 - 4)}>What decides one <span style={{ color: PUR }}>crossing</span>?</T>
      <T x={1030} y={260} s={56} o={vis(f, L1, L4 - 4)}>2 diagonals<span style={{ opacity: vis(f, w(1, 'four different')) }}> <To /> 4 ends</span></T>
      <T x={1030} y={345} s={56} col={DKG} o={vis(f, w(1, 'four corners'), L4 - 4)}>= 4 corners</T>
      <T x={1030} y={465} s={60} o={vis(f, w(2, 'check'), L4 - 4)}>And the other way?</T>
      <T x={1030} y={570} s={56} col={DKG} o={vis(f, w(2, 'any'), L4 - 4)}>any 4 corners</T>
      <T x={1030} y={650} s={56} o={vis(f, w(3, 'exactly'), L4 - 4)}><To /> exactly <span style={{ color: PUR }}>1 crossing</span></T>
      <T x={1010} y={130} s={56} o={vis(f, w(5, 'count'))}><span style={{ color: PUR }}>crossings</span> = <span style={{ color: DKG }}>groups of 4 corners</span></T>
      <Eq x={1010} y={208} s={56} ps={[['=\\dbinom{9}{4}', w(5, 'nine choose')], [<span key="a" style={{ fontSize: 52, color: C.muted }}>“9 choose 4”</span>, w(5, 'choose')]]} />
      {f >= L6 - 2 && <Eq x={1010} y={378} s={56} ps={[[`=\\dfrac{${num}}{${den}}`, L6 - 2]]} />}
      <Eq x={1010} y={555} s={56} ps={[[`=\\dfrac{3024}{${f >= w(7, 'over twenty', 1) ? '24' : '\\phantom{24}'}}`, L7], ['=126', all, DKG]]} />
      <Chs x={1010} y={762} s={45} gap={9} items={chs2(R, L5 + 10)} />
      <Chime at={R + 12} />
      <Confetti x={1090} y={760} start={R + 4} seed={7} />
    </>
  );
};

// ----------------------------------------------------------------- ex2-check
export const Ex2Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = wordsOf(scene);
  const [, L1, L2, L3] = scene.lines.map((l) => l.from);
  const tNo = w(0, 'many pairs'), tSt = w(1, 'some of');
  const tEv = w(0, 'every');
  const pairs = [[[0, 3], [2, 6]], [[1, 4], [1, 7]], [[3, 7], [5, 8]], [[0, 5], [0, 3]]];
  const cur = f >= tEv && f < tNo - 4 ? pairs[Math.floor((f - tEv) / 20) % 4] : null;
  const apart = Math.max(vis(f, tNo, L1 - 4), vis(f, tSt, L2 - 4));
  const share = vis(f, w(1, 'pairs'), tSt - 4);
  const once = [w(2, 'twice'), w(2, 'each diagonal')];
  const c2 = vis(f, L2, L3 - 4);
  const p1 = crossOf(Q1);
  const t3 = [w(3, 'all'), w(3, 'three'), w(3, 'to pair')];
  const three = [[[1, 5], [3, 8]], [[1, 3], [5, 8]], [[1, 8], [3, 5]]];
  const act = t3.filter((t) => f >= t).length - 1;
  const one = w(3, 'only one');
  const show3 = f >= one ? 0 : act;
  const st = (i: number) => (i === 0 ? L1 : i === 1 ? L2 : i === 2 ? L3 : undefined);
  const block = (i: number, a: number) => vis(f, a, st(i) === undefined ? undefined : st(i)! - 4);
  return (
    <>
      <Svg>
        <Gon dim={0.18} />
        {cur && cur.map((d, i) => <D key={i} d={d} o={1} />)}
        <D d={[0, 2]} o={apart} col={RED} /><D d={[4, 6]} o={apart} col={RED} />
        <D d={[0, 3]} o={share} /><D d={[0, 5]} o={share} /><Dot p={GON[0]} r={24 * (1 + 0.4 * bump(f, w(1, 'corner'), 24))} col={PUR} o={share} />
        <X p={[700, 100]} r={32} o={share * vis(f, w(1, 'corner'))} />
        <g opacity={c2}>
          <D d={[0, 4]} o={0.35} /><D d={[2, 7]} o={0.35} />
          <D d={[0, 4]} o={vis(f, once[0], once[1] - 4)} w={15} /><D d={[2, 7]} o={vis(f, once[1])} w={15} />
          <Dot p={p1} r={18 + 14 * bump(f, once[0] + 6, 24) + 14 * bump(f, once[1] + 6, 24)} col={PUR} />
        </g>
        {f >= L3 && <g opacity={vis(f, L3)}>
          {show3 >= 0 && three[show3].map((d, i) => <D key={i} d={d} o={1} col={f >= one ? PUR : C.ink} />)}
          {Q2.map((i) => <Dot key={i} p={GON[i]} r={24} />)}
          <Dot p={crossOf(Q2)} r={20 + 10 * bump(f, w(3, 'crosses'), 26)} col={PUR} o={vis(f, one)} />
          {three.map((d, i) => <Mini key={i} c={[1160 + 280 * i, 500]} k={0.35} q={Q2} pairs={d} col={C.ink} o={vis(f, t3[i])} />)}
          {three.map((_, i) => <X key={i} p={[1160 + 280 * i, 675]} r={32} ok={i === 0} o={vis(f, one + (i ? 8 : 0))} />)}
        </g>}
      </Svg>
      <Big x={1040} y={140} i={3} n="351" o={block(0, 0)} />
      <T x={1040} y={290} s={56} o={block(0, w(0, 'every'))}>every pair of 27 diagonals</T>
      <Eq x={1040} y={390} s={64} out={L1 - 4} ps={[['27\\times 26\\div 2', w(0, 'twenty seven')], ['=351', w(0, 'diagonals')]]} />
      <T x={1040} y={530} s={56} col={RED} o={block(0, w(0, 'pairs'))}>this pair never crosses</T>
      <Big x={1040} y={140} i={1} n="216" o={block(1, L1)} />
      <T x={1040} y={290} s={56} o={block(1, w(1, 'takes'))}>“no shared corner” pairs</T>
      <Eq x={1040} y={390} s={64} out={L2 - 4} ps={[['351', w(1, 'takes')], ['-135', w(1, 'share')], ['=216', w(1, 'corner')]]} />
      <T x={1040} y={530} s={56} col={RED} o={block(1, tSt)}>still counts this pair</T>
      <Big x={1040} y={140} i={2} n="252" o={block(2, L2)} />
      <T x={1040} y={290} s={56} o={block(2, once[0])}>1 crossing, counted…</T>
      <T x={1040} y={385} s={56} col={RED} o={block(2, once[0] + 8)}>once here<span style={{ opacity: vis(f, once[1]) }}>, and once here</span></T>
      <Eq x={1040} y={510} s={64} out={L3 - 4} ps={[['2\\times 126=252', once[1] + 10]]} />
      <Big x={1040} y={140} i={4} n="378" o={vis(f, L3)} />
      <T x={1040} y={270} s={56} o={vis(f, t3[0])}>4 corners, paired up 3 ways</T>
      <Eq x={1040} y={735} s={64} ps={[['3\\times 126=378', w(3, 'only') - 14]]} />
    </>
  );
};
