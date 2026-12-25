import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at as L, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Answer, Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { AX, Board, Card, CHIME, Choices5, Chord, Chip, CLab, col, d2, Dot, Lbl, MAIN, Mk, OTH, Pin, PLab, Pt, PTS, QCard, SMALL, sc, Stick, Svg, TexAt, TICK, Tx, V, VAR, VPTS, whole, win, OR } from './parts';

const GREY = '#aeb4c2';
const BLUE = '#8ec5ff';
const HOOK: [Pt, Pt] = [[5, 0], [0, 5]];
const Dots: React.FC<{ v: V; pts: Pt[]; r?: number; start?: number }> = ({ v, pts, r = 11, start = 0 }) => <>{pts.map((p, i) => <Dot key={i} v={v} p={p} r={r} start={start} />)}</>;
const rt = (q: number) => Math.round(Math.sqrt(q));
// the chord families of the circle x^2+y^2=25
const UPR: [Pt, Pt][] = [4, 3, 0, -3, -4].map((x) => { const y = rt(25 - x * x); return [[x, -y], [x, y]] as [Pt, Pt]; });
const FLT: [Pt, Pt][] = [4, 3, 0, -3, -4].map((y) => { const x = rt(25 - y * y); return [[-x, y], [x, y]] as [Pt, Pt]; });
const DIAM: [Pt, Pt][] = PTS.filter((p) => p[1] > 0 || (p[1] === 0 && p[0] > 0)).map((p) => [p, [-p[0], -p[1]]] as [Pt, Pt]);
const SLANT = DIAM.filter(([a]) => a[0] !== 0 && a[1] !== 0);
const lenCol = (a: Pt, b: Pt, n: [number, number, number]) => { const l = Math.round(Math.sqrt(d2(a, b))); return l === n[0] ? C.violet : l === n[1] ? C.blue : C.primary; };

// ============================================================ sol2-grid
export const Sol2Grid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => L(scene, i, x);
  return (
    <>
      <Svg>
        <Board v={MAIN} r2={25} />
        <Chord v={MAIN} a={[-3, 4]} b={[4, 3]} start={t(0, 0.5)} end={t(1, 0)} color={C.violet} w={8} />
        {UPR.map(([a, b], i) => <Chord key={'u' + i} v={MAIN} a={a} b={b} start={i === 0 ? t(0, 0.3) : t(2, 0.12 + 0.07 * i)} color={C.green} w={7} />)}
        {FLT.map(([a, b], i) => <Chord key={'f' + i} v={MAIN} a={a} b={b} start={t(2, 0.5 + 0.07 * i)} color={C.violet} w={7} o={0.9} />)}
        {range(7).map((i) => { const [x, y] = sc(MAIN, [4, -3 + i]); return <circle key={i} cx={x} cy={y} r={7} fill="#fff" stroke={C.green} strokeWidth={4} opacity={win(f, t(1, 0.15 + 0.09 * i), t(2, 0))} />; })}
        {range(6).map((i) => { const [x, y] = sc(MAIN, [4, -2.5 + i]); return <Tx key={i} x={x - 44} y={y + 17} start={t(1, 0.2 + 0.09 * i)} end={t(2, 0)} color={C.green} size={48}>{String(i + 1)}</Tx>; })}
        <Dots v={MAIN} pts={PTS} />
      </Svg>
      <Card x={900} y={120} w={420} start={t(0, 0.2)} border={C.green} size={44}>along a grid line</Card>
      <Card x={1360} y={120} w={420} start={t(0, 0.4)} border={C.violet} size={44}>slanted</Card>
      <TexAt x={900} y={280} start={t(1, 0.5)} end={t(2, 0)} size={60} tex={`\\text{count: }${col(C.green, '6')}\\ \\text{steps}`} />
      <Lbl x={900} y={370} start={t(1, 0.6)} end={t(2, 0)} size={48} color={C.muted} w={900}>grid point to grid point: whole!</Lbl>
      <TexAt x={900} y={280} start={t(2, 0.7)} size={72} tex={`${col(C.green, '5')}+${col(C.violet, '5')}=10`} />
      <Lbl x={900} y={390} start={t(2, 0.75)} size={48} color={C.primary} w={900}>chords along grid lines</Lbl>
      <Card x={900} y={500} w={900} start={t(2, 0.85)} size={44} border={C.muted}>x = 5 and x = −5 have only one dot each</Card>
    </>
  );
};

// ============================================================ sol2-slant
const Tri: React.FC<{ x: number; y: number; a: number; b: number; s: number; o?: number; hyp?: string; c?: string; legs?: boolean }> = ({ x, y, a, b, s, o = 1, hyp, c = C.ink, legs }) => (
  <g opacity={o}>
    <polygon points={`${x},${y} ${x + a * s},${y} ${x + a * s},${y - b * s}`} fill="rgba(123,97,255,0.1)" />
    <line x1={x} y1={y} x2={x + a * s} y2={y} stroke={C.violet} strokeWidth={6} />
    <line x1={x + a * s} y1={y} x2={x + a * s} y2={y - b * s} stroke={C.green} strokeWidth={6} />
    <line x1={x} y1={y} x2={x + a * s} y2={y - b * s} stroke={c} strokeWidth={7} />
    {hyp && <text x={x + (a * s) / 2 - 24} y={y - (b * s) / 2 - 12} textAnchor="end" fontSize={48} fontWeight={900} fill={c}>{hyp}</text>}
    {legs && <text x={x + (a * s) / 2} y={y + 48} textAnchor="middle" fontSize={48} fontWeight={900} fill={C.violet}>{a}</text>}
    {legs && <text x={x + a * s + 14} y={y - (b * s) / 2 + 17} fontSize={48} fontWeight={900} fill={C.green}>{b}</text>}
  </g>
);
const WALK: Pt[] = [[4, 3], [3, 3], [2, 3], [1, 3], [1, 2], [1, 1], [1, 0], [1, -1]];
export const Sol2Slant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => L(scene, i, x);
  const cb = win(f, t(2, 0.3), t(5, 0.6));
  const grid = range(13).flatMap((i) => range(13).map((j) => [i - 6, j - 6] as Pt));
  const orange = f >= t(3, 0.2);
  const end8 = t(8, 0);
  return (
    <>
      <Svg>
        <Board v={MAIN} r2={25} />
        {/* checkerboard */}
        <g opacity={cb}>{grid.map(([x, y], i) => { const [px, py] = sc(MAIN, [x, y]); return <circle key={i} cx={px} cy={py} r={7} fill={(x + y) % 2 !== 0 ? OR : BLUE} />; })}</g>
        {/* line 0: slanted chord and its triangle */}
        <Chord v={MAIN} a={[-3, 4]} b={[4, 4]} start={t(0, 0.2)} end={t(1, 0)} color={C.violet} w={6} dash="12 8" />
        <Chord v={MAIN} a={[4, 4]} b={[4, 3]} start={t(0, 0.3)} end={t(1, 0)} color={C.green} w={6} dash="12 8" />
        <Chord v={MAIN} a={[-3, 4]} b={[4, 3]} start={t(0, 0.1)} end={t(1, 0)} color={C.ink} w={9} />
        <Tx x={470} y={300} start={t(0, 0.35)} end={t(1, 0)} color={C.violet} size={52}>7</Tx>
        <Tx x={728} y={240} start={t(0, 0.45)} end={t(1, 0)} color={C.green} size={52}>1</Tx>
        <Dots v={MAIN} pts={PTS} />
        {PTS.map((p, i) => { const [x, y] = sc(MAIN, p); return <circle key={i} cx={x} cy={y} r={15} fill={OR} stroke={C.ink} strokeWidth={4} opacity={win(f, t(3, 0.2), t(5, 0.6))} />; })}
        {/* line 4: the walk */}
        {WALK.slice(0, -1).map((p, i) => <Chord key={i} v={MAIN} a={p} b={WALK[i + 1]} start={t(4, 0.1 + 0.11 * i)} dur={8} color={C.violet} w={7} end={t(5, 0.2)} />)}
        {WALK.map((p, i) => { const [x, y] = sc(MAIN, p); const o = win(f, t(4, 0.06 + 0.11 * i), t(5, 0.2)); return <circle key={i} cx={x} cy={y} r={14} fill={i % 2 === 0 ? OR : BLUE} stroke={C.ink} strokeWidth={3} opacity={o} />; })}
        {/* line 6: diameters, line 7: all */}
        {FLT.concat(UPR).map(([a, b], i) => <Chord key={'g' + i} v={MAIN} a={a} b={b} start={t(7, 0.1)} color={C.green} w={4} o={0.45} end={end8} />)}
        {SLANT.map(([a, b], i) => <Chord key={'s' + i} v={MAIN} a={a} b={b} start={t(6, 0.35 + 0.12 * i)} color={C.primary} w={8} end={end8} />)}
        {/* triangles */}
        <Tri x={1640} y={340} a={4} b={3} s={44} hyp="5" legs o={win(f, t(1, 0.4), t(2, 0))} />
        <Tri x={1460} y={740} a={8} b={6} s={44} hyp="10" legs o={win(f, t(1, 0.5), t(2, 0))} />
        <Tri x={1640} y={340} a={4} b={3} s={44} hyp="5" o={f >= t(2, 0) ? win(f, t(2, 0), t(6, 0)) : 0} c={f >= t(5, 0.2) ? C.red : C.ink} />
        <Tri x={1640} y={670} a={8} b={6} s={22} hyp="10" o={win(f, t(5, 0.3), t(6, 0))} c={C.green} />
        {/* line 4: the colour counter */}
        {range(7).map((i) => { const x = 930 + i * 110; const o = win(f, t(4, 0.12 + 0.11 * i), t(5, 0.2)); return <g key={i} opacity={o}><circle cx={x} cy={520} r={42} fill={i % 2 === 0 ? BLUE : OR} stroke={C.ink} strokeWidth={4} /><text x={x} y={536} textAnchor="middle" fontSize={50} fontWeight={900} fill={C.ink}>{i + 1}</text></g>; })}
      </Svg>
      {/* right panel */}
      <TexAt x={880} y={130} start={t(0, 0.4)} end={t(2, 0)} size={58} tex={`\\text{legs }${col(C.violet, '7')}\\text{ and }${col(C.green, '1')}`} />
      <Lbl x={880} y={215} start={t(0, 0.6)} end={t(1, 0)} size={46} color={C.muted} w={900}>the chord is the longest side</Lbl>
      <TexAt x={880} y={215} start={t(1, 0.1)} end={t(2, 0)} size={58} tex={'\\text{diameter}=2\\times5=10'} />
      <Lbl x={880} y={310} start={t(1, 0.3)} end={t(2, 0)} size={50} w={950}>a² + b² = a square ≤ 100</Lbl>
      <TexAt x={880} y={400} start={t(1, 0.45)} end={t(2, 0)} size={54} tex={`9+16=25=5^2`} />
      <TexAt x={880} y={490} start={t(1, 0.6)} end={t(2, 0)} size={54} tex={`36+64=100=10^2`} />
      <Lbl x={880} y={565} start={t(1, 0.75)} end={t(2, 0)} size={44} color={C.muted} w={500}>checked every pair</Lbl>
      <Chip x={1594} y={358} color={C.violet} start={t(2, 0.55)} end={t(5, 0)}>length 5?</Chip>
      <TexAt x={880} y={130} start={t(3, 0.3)} end={t(4, 0)} size={50} tex={'x+y\\ \\text{at each dot:}'} />
      <TexAt x={880} y={215} start={t(3, 0.4)} end={t(4, 0)} size={54} tex={'5+0=5'} />
      <TexAt x={880} y={295} start={t(3, 0.5)} end={t(4, 0)} size={54} tex={'4+3=7'} />
      <TexAt x={880} y={375} start={t(3, 0.6)} end={t(4, 0)} size={54} tex={'4-3=1'} />
      <TexAt x={880} y={455} start={t(3, 0.72)} end={t(4, 0)} size={48} tex={'\\text{negatives: }-5,\\ -7,\\ -1'} />
      <Lbl x={880} y={545} start={t(3, 0.85)} end={t(4, 0)} size={56} color={OR} w={800}>all odd: all orange</Lbl>
      <TexAt x={880} y={130} start={t(4, 0.1)} end={t(5, 0)} size={56} tex={'3+4=7\\ \\text{steps}'} />
      <Lbl x={880} y={610} start={t(4, 0.75)} end={t(5, 0)} size={50} color={C.red} w={900}>(1, −1) is light blue ✗</Lbl>
      <TexAt x={880} y={130} start={t(5, 0.1)} end={end8} size={60} tex={'\\text{3-4-5}'} />
      <div style={{ position: 'absolute', left: 870, top: 168, width: 210 * ease(f, t(5, 0.2), 10), opacity: win(f, t(5, 0.2), end8), height: 8, background: C.red, borderRadius: 4 }} />
      <Card x={880} y={230} w={560} start={t(5, 0.3)} border={C.green} bg="rgba(33,196,93,0.12)" size={54} end={end8}>6-8-10 fits!</Card>
      <Lbl x={880} y={360} start={t(5, 0.6)} end={end8} size={52} color={C.primary} w={800}>length 10 = the diameter</Lbl>
      <TexAt x={880} y={470} start={t(6, 0.3)} end={end8} size={60} tex={'8\\div2=4\\ \\text{diameters}'} />
      <TexAt x={880} y={580} start={t(7, 0.2)} end={end8} size={72} tex={`${col(C.green, '10')}+${col(C.primary, '4')}=14`} />
      {f < end8 && <Mk x={1480} y={585} ok start={t(7, 0.6)} size={64} />}
      <Card x={880} y={190} w={900} start={t(8, 0.15)} border={C.violet} size={50}>Symmetric picture: stand on a dot</Card>
      <Card x={880} y={400} w={900} start={t(8, 0.5)} border={C.green} size={50}>Fewer lengths to check: sort the chords</Card>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const V5 = SMALL;
  const t = (i: number, x = 0) => L(scene, i, x);
  const grp = (list: [Pt, Pt][], s: number, e: number, color: (a: Pt, b: Pt) => string, dash?: string, w = 6) =>
    list.map(([a, b], i) => <Chord key={i} v={V5} a={a} b={b} start={s + i * 4} color={color(a, b)} w={w} dash={dash} end={e} />);
  const SIX = whole(PTS).filter(([a, b]) => Math.round(Math.sqrt(d2(a, b))) !== 10);
  const [ex, ey] = sc(V5, [5, 0]);
  const [lx, ly] = sc(V5, [-5, 0]);
  return (
    <>
      <Svg>
        <Board v={V5} r2={25} sw={5} />
        {/* E: one chord, counted from both ends */}
        <Chord v={V5} a={[5, 0]} b={[-5, 0]} start={t(0, 0.35)} end={t(1, 0)} color={C.green} w={7} />
        <Tx x={ex + 6} y={ey - 24} start={t(0, 0.45)} end={t(1, 0)} color={C.red} size={52} anchor="start">1</Tx>
        <Tx x={lx - 6} y={ly - 24} start={t(0, 0.65)} end={t(1, 0)} color={C.red} size={52} anchor="end">2</Tx>
        {/* A: 6 diameters */}
        {grp(DIAM, t(1, 0.2), t(2, 0), () => C.green)}
        {/* B: 4 sixes + 4 eights, then dashed diameters */}
        {grp(SIX, t(2, 0.15), t(3, 0), (a, b) => lenCol(a, b, [6, 8, 10]))}
        {grp(DIAM, t(2, 0.55), t(3, 0), () => C.red, '10 8', 5)}
        {/* C: 5 + 5 grid chords, slanted diameters pulse */}
        {grp(UPR, t(3, 0.1), NEVER9, () => C.green, undefined, 6)}
        {grp(FLT, t(3, 0.3), NEVER9, () => C.violet, undefined, 6)}
        {SLANT.map(([a, b], i) => <Chord key={'p' + i} v={V5} a={a} b={b} start={t(3, 0.6)} color={C.red} w={9 + 5 * Math.abs(Math.sin(f / 6))} dash="12 8" />)}
        <Dots v={V5} pts={PTS} r={9} />
      </Svg>
      <Choices5 x={100} y={135} w={1720} size={62} gap={26} show={() => 0} green={0} red={(i) => (i === 4 ? t(0, 0.1) : i === 0 ? t(1, 0.1) : i === 1 ? t(2, 0.1) : i === 2 ? t(3, 0.1) : NEVER9)} />
      <TexAt x={700} y={290} start={t(0, 0.2)} end={t(1, 0)} size={64} tex={`4\\times1+8\\times3=${col(C.red, '28')}`} />
      <Lbl x={700} y={390} start={t(0, 0.5)} end={t(1, 0)} size={50} color={C.red} w={1100}>every chord counted from both ends</Lbl>
      <TexAt x={700} y={290} start={t(1, 0.3)} end={t(2, 0)} size={64} tex={`6\\ \\text{diameters}\\ \\to\\ ${col(C.red, '6')}`} />
      <TexAt x={700} y={290} start={t(2, 0.25)} end={t(3, 0)} size={64} tex={`4+4=${col(C.red, '8')}`} />
      <TexAt x={700} y={390} start={t(2, 0.65)} end={t(3, 0)} size={64} tex={`14-6=${col(C.red, '8')}`} />
      <TexAt x={700} y={290} start={t(3, 0.2)} size={64} tex={`5+5=${col(C.red, '10')}`} />
      <Lbl x={700} y={390} start={t(3, 0.6)} size={50} color={C.red} w={1100}>the 4 slanted diameters are missing</Lbl>
    </>
  );
};
const NEVER9 = 1e9;

// ============================================================ variant-q / try2
export const VariantQ: SceneComponent = () => (
  <>
    <Svg><Board v={VAR} r2={10} lim={4} /></Svg>
    <QCard x={860} y={120} w={1000} size={46} r2={10} />
    <Chip x={880} y={560} color={C.violet} start={20} size={46}>same question, new circle</Chip>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={120} w={1200} size={46} r2={10} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

// ============================================================ variant-a
export const VariantA: SceneComponent = ({ scene }) => {
  const t = (i: number, x = 0) => L(scene, i, x);
  const P: Pt = [3, 1];
  const W = whole(VPTS);
  const ansT = t(4, 1);
  return (
    <>
      <Svg>
        <Board v={VAR} r2={10} lim={4} />
        {VPTS.map((p, i) => <Dot key={i} v={VAR} p={p} r={12} start={t(0, 0.3 + 0.08 * i)} />)}
        {([[1, 3], [-1, 3], [1, -3], [-1, -3]] as Pt[]).map((p, i) => <Chord key={i} v={VAR} a={P} b={p} start={t(2, 0.12 + 0.2 * i)} end={t(4, 0)} color={GREY} w={5} />)}
        <Chord v={VAR} a={P} b={[-3, -1]} start={t(3, 0.1)} end={t(4, 0)} color={GREY} w={5} />
        <Chord v={VAR} a={P} b={[3, -1]} start={t(1, 0.2)} color={C.green} w={8} />
        <Chord v={VAR} a={P} b={[-3, 1]} start={t(1, 0.45)} color={C.green} w={8} />
        <CLab v={VAR} a={P} b={[3, -1]} start={t(1, 0.4)} end={t(4, 0)} text="2" dx={36} />
        <CLab v={VAR} a={P} b={[-3, 1]} start={t(1, 0.65)} text="6" dy={-34} />
        {W.map(([a, b], i) => <Chord key={'w' + i} v={VAR} a={a} b={b} start={t(4, 0.05 + 0.06 * i)} color={lenCol(a, b, [2, 99, 6])} w={7} />)}
        <Dots v={VAR} pts={VPTS} r={12} start={0} />
        <Pin v={VAR} p={P} start={t(1, 0)} />
        <Tx x={740} y={345} start={t(1, 0.05)} color={C.violet} size={48} anchor="start">(3, 1)</Tx>
      </Svg>
      <TexAt x={880} y={130} start={t(0, 0.3)} end={t(2, 0)} size={64} tex={'1+9=10'} />
      <Lbl x={880} y={220} start={t(0, 0.65)} end={t(2, 0)} size={46} color={C.muted} w={900}>0 + 10 ✗     4 + 6 ✗</Lbl>
      <TexAt x={880} y={330} start={t(1, 0.3)} end={t(2, 0)} size={56} tex={`\\text{down }${col(C.green, '2')},\\ \\text{across }${col(C.green, '6')}`} />
      {['2^2+2^2=8', '4^2+2^2=20', '2^2+4^2=20', '4^2+4^2=32'].map((r, i) => <TexAt key={i} x={880} y={130 + 90 * i} start={t(2, 0.15 + 0.2 * i)} end={t(3, 0)} size={54} tex={r} />)}
      <TexAt x={880} y={130} start={t(3, 0.3)} end={t(4, 0)} size={60} tex={'6^2+2^2=40'} />
      <TexAt x={880} y={225} start={t(3, 0.55)} end={t(4, 0)} size={60} tex={'36<40<49\\ \\ \\times'} />
      <Chip x={880} y={330} color={C.red} start={t(3, 0.75)} end={t(4, 0)}>diameter, not whole</Chip>
      <TexAt x={880} y={130} start={t(4, 0.1)} size={64} tex={'8\\times2=16\\ \\text{ends}'} />
      <TexAt x={880} y={225} start={t(4, 0.45)} size={64} tex={'16\\div2=8'} />
      <Lbl x={880} y={340} start={t(4, 0.55)} size={46} color={C.violet} w={600}>4 chords of length 2</Lbl>
      <Lbl x={880} y={405} start={t(4, 0.65)} size={46} color={C.green} w={600}>4 chords of length 6</Lbl>
      <Answer x={1620} y={420} value="8" start={ansT} chime={CHIME} />
      <Confetti x={1620} y={400} start={ansT} seed={11} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => L(scene, i, x);
  const badge = (p: Pt, n: number, c: string, s: number) => {
    const [x, y] = sc(MAIN, p); const m = Math.hypot(p[0], p[1]);
    const o = win(f, s, t(1, 0));
    return <g opacity={o}><circle cx={x + (p[0] / m) * 62} cy={y - (p[1] / m) * 62} r={30} fill={c} /><text x={x + (p[0] / m) * 62} y={y - (p[1] / m) * 62 + 17} textAnchor="middle" fontSize={48} fontWeight={900} fill="#fff">{n}</text></g>;
  };
  const slide = 1;
  return (
    <>
      <Svg>
        <Board v={MAIN} r2={25} />
        <Dots v={MAIN} pts={PTS} />
        <Pin v={MAIN} p={[5, 0]} start={t(0, 0.15)} end={t(1, 0)} />
        <Pin v={MAIN} p={[4, 3]} start={t(0, 0.25)} end={t(1, 0)} />
        {badge([5, 0], 1, C.violet, t(0, 0.35))}
        {badge([4, 3], 3, OR, t(0, 0.45))}
        <Chord v={MAIN} a={HOOK[0]} b={HOOK[1]} start={t(1, 0.1)} color={C.ink} w={8} />
        <g opacity={win(f, t(1, 0.2))}><Stick x1={772} y1={408} x2={772 - 297 * slide} y2={408 - 297 * slide} /></g>
      </Svg>
      <TexAt x={880} y={170} start={t(0, 0.55)} end={t(1, 0)} size={72} tex={`\\text{ends}\\div2`} />
      <Card x={880} y={300} w={900} start={t(0, 0.35)} end={t(1, 0)} border={C.violet} size={48}>one dot of each kind</Card>
      <TexAt x={880} y={200} start={t(1, 0.4)} size={80} tex={`\\sqrt{50}\\neq7`} />
      <SignOff start={t(2, 0.1)} text="Keep exploring!" />
    </>
  );
};
void [AX, OTH, PLab, ease];
