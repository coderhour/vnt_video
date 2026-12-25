import { useCurrentFrame } from 'remotion';
import { range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { Arc, Bracket, Card, Chip, Head, Lbl, Mk, NEVER, px, seg, smallestState, largestState, Strip, Svg, Tally, TexAt, TICK, Toggles, win, type TS } from './parts';
import { COUNTS, X0 } from './scenes1';

const L = at;

// ============================================================ sol2
export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  // [frame, anchor (0 = none), frame the joiners light up]
  const sched: [number, number, number][] = [[l(1, 0.2), 10, l(2, 0.3)], [l(3, 0), 11, l(4, 0.35)], [l(5, 0.33), 2, 0], [l(5, 0.45), 3, 0], [l(5, 0.68), 4, 0], [l(5, 0.8), 5, 0], [l(6, 0.15), 6, 0], [l(6, 0.3), 7, 0], [l(6, 0.55), 8, 0], [l(6, 0.7), 9, 0], [l(7, 0), 1, 0], [l(7, 0.3), 12, l(7, 0.62)], [l(8, 0), 0, 0], [l(10, 0.1), 12, 0]];
  const k = seg(f, sched.map((s) => s[0]));
  const [, a, jf] = k >= 0 ? sched[k] : [0, 0, 0];
  const st = (n: number): TS => {
    if (a === 0) return 'idle';
    const s = largestState(a)(n);
    return s === 'join' && f < jf ? 'idle' : s;
  };
  const items: [number, number, number][] = [[10, 32, l(2, 0.8)], [11, 32, l(4, 0.75)], [2, 2, l(5, 0.38)], [3, 2, l(5, 0.5)], [4, 4, l(5, 0.73)], [5, 4, l(5, 0.86)], [6, 8, l(6, 0.22)], [7, 8, l(6, 0.37)], [8, 16, l(6, 0.62)], [9, 16, l(6, 0.77)], [1, 1, l(7, 0.2)], [12, 64, l(7, 0.45)]];
  const joiners: [number, string, number][] = [[2, '1', 0.4], [3, '2', 0.52], [4, '2, 3', 0.75], [5, '3, 4', 0.88]];
  return (
    <>
      <Svg>
        <Strip x0={X0} N={12} st={st} />
        <Arc x0={X0} a={10} b={5} label="half" start={l(1, 0.4)} end={l(3, 0)} dash={4.5} />
        <Arc x0={X0} a={11} b={5.5} label="half = 5½" start={l(3, 0.3)} end={l(5, 0)} dash={5.5} />
        <Toggles x0={X0} tiles={[5, 6, 7, 8, 9]} isIn={() => true} start={l(2, 0.45)} end={l(3, 0)} />
        <Tally x0={X0} N={12} show={l(1, 0.3)} items={items} />
        <Bracket x0={X0} from={10} to={11} start={l(4, 0.8)} />
        <Bracket x0={X0} from={2} to={3} start={l(5, 0.52)} />
        <Bracket x0={X0} from={4} to={5} start={l(5, 0.88)} />
        <Bracket x0={X0} from={6} to={7} start={l(6, 0.4)} />
        <Bracket x0={X0} from={8} to={9} start={l(6, 0.8)} />
      </Svg>
      <Head x0={X0} word="largest" val={a || undefined} start={l(0, 0.2)} />
      <TexAt x={960} y={660} size={72} start={l(2, 0.6)} end={l(3, 0)} tex={'2^5 = 32'} />
      <Lbl x={px(X0, 1) - 180} y={650} w={236} align="center" size={38} color={C.muted} start={l(5, 0.3)} end={l(6, 0)}>joiners</Lbl>
      {joiners.map(([c, t, fr]) => <Lbl key={c} x={px(X0, c)} y={650} w={120} align="center" size={40} start={l(5, fr)} end={l(6, 0)}>{t}</Lbl>)}
      <TexAt x={760} y={660} size={56} start={l(8, 0.45)} end={l(9, 0)} tex={'2+4+8+16+32=62'} />
      <TexAt x={760} y={745} size={56} start={l(8, 0.78)} end={l(9, 0)} tex={'2 \\times 62 = 124'} />
      <TexAt x={760} y={680} size={80} start={l(9, 0.3)} end={l(10, 0)} tex={'124 + 1 + 64 = 189'} w={1100} />
      <Mk x={1300} y={700} ok start={l(9, 0.45)} end={l(10, 0)} />
      <Chip x={1400} y={700} color={C.green} solid size={56} start={l(9, 0.55)} end={l(10, 0)}>E 189</Chip>
      <Chip x={480} y={700} color={C.primary} solid size={52} start={l(10, 0.3)}>largest first: no wall at 12</Chip>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const hl = (from: number, to: number, a: number, b?: number, col = C.red) => <HL key={`${from}${a}`} from={from} to={to} start={a} end={b} color={col} />;
  const rowCard = (letter: string, tex: string, y: number, a: number, b?: number) => (
    <Card x={160} y={y} w={1600} start={a} end={b} border={C.red} size={52}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}><span style={{ color: C.red, fontSize: 56 }}>{letter}</span><Tex tex={tex} size={56} /></div>
    </Card>
  );
  return (
    <>
      <Svg>
        {range(12).map((i) => <text key={i} x={px(X0, i + 1)} y={170} textAnchor="middle" fontSize={40} fontWeight={800} fill={C.muted}>{i + 1}</text>)}
        <text x={px(X0, 1) - 130} y={232} textAnchor="middle" fontSize={40} fontWeight={800} fill={C.muted}>sets</text>
      </Svg>
      {hl(7, 12, l(0, 0.35), l(1, 0))}
      {hl(1, 6, l(1, 0.35), l(3, 0))}
      <Svg>{range(12).map((i) => <text key={i} x={px(X0, i + 1)} y={232} textAnchor="middle" fontSize={52} fontWeight={900} fill={C.ink}>{COUNTS[i]}</text>)}</Svg>
      {rowCard('A', '32+16+8+4+2+1=63', 300, l(0, 0.3), l(3, 0))}
      {rowCard('B', '2+4+8+16+32+64=126', 460, l(1, 0.3), l(3, 0))}
      <TexAt x={960} y={650} size={64} start={l(2, 0.3)} end={l(3, 0)} tex={'\\text{part} + \\text{part} = \\text{total}'} />
      {rowCard('C', '189 - 12 = 177', 300, l(3, 0.3), l(5, 0))}
      {range(12).map((i) => <Chip key={i} x={60 + i * 150} y={450} color={C.violet} size={36} start={l(3, 0.5) + i * 3} end={l(5, 0)}>{`{${i + 1}}`}</Chip>)}
      <Chip x={60 + 4 * 150} y={450} color={C.violet} solid size={36} start={l(4, 0)} end={l(5, 0)}>{'{5}'}</Chip>
      <TexAt x={960} y={600} size={72} start={l(4, 0.5)} end={l(5, 0)} tex={'5 \\le 2 \\times 5 = 10'} />
      <Mk x={1330} y={612} ok start={l(4, 0.6)} end={l(5, 0)} />
      {rowCard('D', '189 - 1 = 188', 300, l(5, 0.2))}
      <Chip x={800} y={450} color={C.violet} solid size={48} start={l(5, 0.6)}>{'{12}'}</Chip>
      <TexAt x={960} y={600} size={72} start={l(6, 0.4)} tex={'12 \\le 24'} />
      <Mk x={1230} y={612} ok start={l(6, 0.5)} />
    </>
  );
};
const HL: React.FC<{ from: number; to: number; start: number; end?: number; color: string }> = ({ from, to, start, end, color }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: px(X0, from) - 58, top: 140, width: px(X0, to) - px(X0, from) + 116, height: 112, borderRadius: 18, background: 'rgba(239,67,67,0.12)', border: `4px solid ${color}`, opacity: o }} />;
};

// ============================================================ variant
const V0 = 540;
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Svg><Strip x0={V0} N={8} st={() => 'idle'} /></Svg>
    <Card x={260} y={440} w={1400} start={L(scene, 0, 0.1)} border={C.violet} size={56}>Use the numbers 1 through 8.</Card>
    <TexAt x={960} y={620} size={68} start={L(scene, 1, 0.45)} tex={'\\text{largest} \\le 3 \\times \\text{smallest}'} />
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={160} y={140} w={1600} start={0} border={C.violet} size={48}>Numbers 1 through 8: largest at most 3 times the smallest.</Card>
    <Countdown scene={scene} seconds={5} x={960} y={620} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const T = [l(0, 0), l(1, 0), l(2, 0), l(3, 0.28), l(3, 0.45), l(3, 0.6), l(3, 0.74), l(3, 0.86), l(4, 0)];
  const k = seg(f, T);
  const s = k < 0 ? 1 : Math.min(k + 1, 8);
  const idle = k >= 8;
  const VC = [4, 16, 32, 16, 8, 4, 2, 1];
  const items: [number, number, number][] = [[1, 4, l(0, 0.8)], [2, 16, l(1, 0.85)], [3, 32, l(2, 0.85)], [4, 16, T[3] + 12], [5, 8, T[4] + 12], [6, 4, T[5] + 12], [7, 2, T[6] + 12], [8, 1, T[7] + 12]];
  const end4 = scene.lines[4].from + scene.lines[4].frames - 8;
  const arcA = k < 3 ? [[1, 3, 3.5], [2, 6, 6.5]][Math.max(0, k)] : null;
  void VC;
  return (
    <>
      <Svg>
        <Strip x0={V0} N={8} st={idle ? () => 'idle' : smallestState(s, 3, 8)} />
        {arcA && <Arc key={k} x0={V0} a={arcA[0]} b={arcA[1]} label="×3" start={T[Math.max(0, k)] + 6} dash={arcA[2]} />}
        {k === 2 && <Arc key="g" x0={V0} a={3} b={9} label="×3" start={T[2] + 6} ghost={{ n: 9, text: '9' }} wall={8.5} />}
        {k >= 3 && !idle && <line x1={px(V0, 8.5)} x2={px(V0, 8.5)} y1={200} y2={400} stroke={C.ink} strokeWidth={12} strokeLinecap="round" />}
        <Tally x0={V0} N={8} show={0} items={items} />
      </Svg>
      <Head x0={V0} word="smallest" val={idle ? undefined : s} start={0} />
      <TexAt x={880} y={660} w={1500} size={56} start={l(4, 0.05)} tex={'4+16+32+16+8+4+2+1=\\phantom{83}'} />
      <TexAt x={880} y={660} w={1500} size={56} start={l(4, 0.65)} tex={'\\phantom{4+16+32+16+8+4+2+1=}83'} />
      <Answer x={1650} y={720} value="83" start={end4} chime={CHIME_} />
    </>
  );
};
import { CHIME as CHIME_ } from './parts';

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Strip x0={X0} N={12} st={smallestState(4)} />
      <Toggles x0={X0} tiles={[5, 6, 7, 8]} isIn={() => true} start={L(scene, 0, 0.3)} />
      <line x1={px(X0, 12.5)} x2={px(X0, 12.5)} y1={200} y2={400} stroke={C.ink} strokeWidth={12} strokeLinecap="round" opacity={0} />
    </Svg>
    <Head x0={X0} word="smallest" val={4} start={L(scene, 0, 0.1)} />
    <WallBit start={L(scene, 1, 0.1)} />
    <Chip x={px(X0, 10)} y={480} color={C.violet} solid size={56} start={L(scene, 1, 0.55)}>{'{12}'}</Chip>
    <SignOff start={L(scene, 2, 0.1)} text="See you at the next one!" />
  </>
);
const WallBit: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: px(X0, 12.5) - 6, top: 200, width: 12, height: 200, borderRadius: 6, background: C.ink, opacity: o }} />;
};
void [NEVER, Bracket];
