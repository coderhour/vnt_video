import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { Bracket, Card, CHIME, ChoiceRow, Chip, cxN, Door, KeyFrame, keyAt, KeysStrip, KEYCOL, Lbl, NEVER, Nums, QCard, Svg, TexAt, Tile, TICK, win } from './parts';

const L = at;
const TY = 330; // strip top for the simple scenes
const PY = 200; // strip top for pairs / triple

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const a = L(scene, 0, 0.42), b = L(scene, 0, 0.6), c = L(scene, 0, 0.78);
  return (
    <>
      <Svg>
        <Door lit={[a, b, c]} open={L(scene, 0, 0.9)} typed={[a, b - a]} q={L(scene, 1, 0.05)} scale={1.1} ox={140} oy={-25} />
      </Svg>
      <Chip x={1540} y={440} color={C.violet} solid size={56} start={L(scene, 1, 0.12)}>7 presses</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  return (
    <>
      <QCard x={100} y={110} w={1720} t={[0, L(scene, 1, 0.3), L(scene, 1, 0.65), L(scene, 2, 0.45)]} />
      <Svg>
        {range(7).map((i) => <Tile key={i} cx={cxN(i + 1)} y={330} kind="blank" t={L(scene, 1, 0.1) + i * 2} />)}
        <Nums y={330} t={L(scene, 1, 0.3)} />
      </Svg>
      <Svg>
        <KeyFrame y={330} sched={[[L(scene, 2, 0.2), 1]]} />
      </Svg>
      <Svg>
        {[0, 1, 2].map((i) => <Tile key={i} cx={cxN(i + 1)} y={330} ch={'ABA'[i]} kind="fix" t={L(scene, 2, 0.2)} />)}
      </Svg>
      <ChoiceRow x={100} y={640} show={(i) => [L(scene, 3, 0.3), L(scene, 3, 0.5), L(scene, 3, 0.8), L(scene, 4, 0.3), L(scene, 4, 0.75)][i]} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <KeysStrip keys={[2]} y={TY} t={L(scene, 0, 0.3)} t1={L(scene, 1, 0.0)} brackets={false} />
      <KeysStrip keys={[1, 4]} y={TY} t={L(scene, 1, 0.0)} />
      <Nums y={TY} t={4} />
    </Svg>
    <Chip x={960} y={140} align="center" color={C.primary} solid size={60} start={L(scene, 0, 0.15)} end={L(scene, 1, 0)}>key = ABA</Chip>
    <Chip x={960} y={140} align="center" color={C.violet} solid size={60} start={L(scene, 1, 0.25)}>{'2 keys in a string → still 1 string'}</Chip>
  </>
);

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={90} w={1200} size={46} t={[0, 0, 0, 0]} />
    <ChoiceRow x={100} y={440} w={1250} size={56} show={() => 0} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

// ============================================================ solution 1: starts
export const SolStarts: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sched: [number, number][] = [[L(scene, 0, 0.55), 1], [L(scene, 1, 0.3), 2], [L(scene, 1, 0.42), 3], [L(scene, 1, 0.56), 4], [L(scene, 1, 0.68), 5], [L(scene, 2, 0.12), 2]];
  const k = keyAt(f, sched);
  const rest = f >= L(scene, 2, 0.12);
  const tl = L(scene, 2, 0.3);
  return (
    <>
      <Svg>
        {range(7).map((i) => {
          const n = i + 1;
          const under = n >= k && n < k + 3;
          const dashed = rest && !under;
          return <Tile key={i} cx={cxN(n)} y={TY} ch={under ? 'ABA'[n - k] : undefined} kind={under ? 'fix' : dashed ? 'free' : 'blank'} t={L(scene, 0, 0.2)} />;
        })}
        <Nums y={TY} t={L(scene, 0, 0.2)} />
        <KeyFrame y={TY} sched={sched} />
      </Svg>
      <Lbl x={1560} y={TY - 10} w={340} size={56} color={C.primary} start={L(scene, 1, 0.3)} end={L(scene, 2, 0.1)}>start {k}</Lbl>
      <Lbl x={960} y={TY - 130} w={1400} align="center" size={48} color={C.muted} start={L(scene, 2, 0.4)}>lock the key, the other 4 spots are free</Lbl>
      <TexAt x={960} y={590} size={80} start={L(scene, 3, 0.3)} tex={'3\\cdot 3\\cdot 3\\cdot 3=81'} />
      <TexAt x={960} y={710} size={80} start={L(scene, 4, 0.55)} tex={'5\\times 81=405'} />
      <Chip x={1440} y={724} color={C.red} solid size={56} start={L(scene, 4, 0.85)}>wait!</Chip>
    </>
  );
};

// ============================================================ solution 1: pairs
const COLS = [160, 600, 900, 1340];
const COLW = [440, 300, 440, 300];
const RY = [504, 570, 636];
const Cell: React.FC<{ r: number; c: number; t: number; color?: string; children: React.ReactNode }> = ({ r, c, t, color = C.ink, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 10);
  return <div style={{ position: 'absolute', left: COLS[c], top: RY[r], width: COLW[c], height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, color, opacity: o, whiteSpace: 'nowrap' }}>{children}</div>;
};

export const SolPairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = L(scene, 2, 0.45);
  const tbl = ease(f, t2, 12);
  const s = (i: number, a: number, b: number) => [L(scene, i, a), L(scene, i, b)] as const;
  const [p1a, p1b] = s(4, 0.1, 0.4), [p2a, p2b] = s(4, 0.4, 0.7), [p3a] = s(4, 0.7, 1);
  const [q1a, q1b] = s(6, 0.1, 0.4), [q2a, q2b] = s(6, 0.4, 0.68), [q3a] = s(6, 0.68, 1);
  const pairLbl = (txt: string, a: number, b?: number) => <Lbl x={1470} y={PY + 20} w={420} size={56} color={C.violet} start={a} end={b}>{txt}</Lbl>;
  return (
    <>
      <Svg>
        {/* L0-L2: the first string ABABACC */}
        {range(7).map((i) => {
          const ch = 'ABABACC'[i];
          const split = i === 2 && f >= L(scene, 1, 0.3);
          return <Tile key={i} cx={cxN(i + 1)} y={PY} ch={ch} kind={split ? 'split' : i < 5 ? 'fix' : 'fix'} col={i < 3 ? C.primary : i < 5 ? C.violet : C.muted} t={L(scene, 0, 0.05) + i * 3} t1={L(scene, 3, 0.05)} pulse={L(scene, 1, 0.3)} />;
        })}
        <Nums y={PY} t={L(scene, 0, 0.05)} />
        <Bracket a={1} b={3} y={PY} up col={KEYCOL[0]} t={L(scene, 0, 0.5)} t1={L(scene, 3, 0.05)} />
        <Bracket a={3} b={5} y={PY} up={false} col={KEYCOL[1]} t={L(scene, 0, 0.82)} t1={L(scene, 3, 0.05)} />
        {/* L3: the clash */}
        {[1, 2, 3, 4].map((n) => <Tile key={`c${n}`} cx={cxN(n)} y={PY} ch={n === 1 ? 'A' : n === 4 ? 'A' : undefined} kind={n === 2 || n === 3 ? 'red' : 'fix'} col={n === 1 ? KEYCOL[0] : KEYCOL[1]} t={L(scene, 3, 0.1)} t1={L(scene, 4, 0.05)} />)}
        <Bracket a={1} b={3} y={PY} up col={KEYCOL[0]} t={L(scene, 3, 0.2)} t1={L(scene, 4, 0.05)} />
        <Bracket a={2} b={4} y={PY} up={false} col={KEYCOL[1]} t={L(scene, 3, 0.35)} t1={L(scene, 4, 0.05)} />
        {/* L4-L5: pairs two steps apart */}
        <KeysStrip keys={[1, 3]} y={PY} t={p1a} t1={p1b} free={f >= L(scene, 5, 0.2)} />
        <KeysStrip keys={[2, 4]} y={PY} t={p2a} t1={p2b} />
        <KeysStrip keys={[3, 5]} y={PY} t={p3a} t1={L(scene, 5, 0.0)} />
        <KeysStrip keys={[1, 3]} y={PY} t={L(scene, 5, 0.0)} t1={L(scene, 6, 0.05)} free />
        {/* L6-L7: three or four steps apart */}
        <KeysStrip keys={[1, 4]} y={PY} t={q1a} t1={q1b} />
        <KeysStrip keys={[2, 5]} y={PY} t={q2a} t1={q2b} />
        <KeysStrip keys={[1, 5]} y={PY} t={q3a} t1={L(scene, 7, 0.0)} />
        <KeysStrip keys={[1, 4]} y={PY} t={L(scene, 7, 0.0)} free />
        <Nums y={PY} t={L(scene, 4, 0.05)} />
      </Svg>
      <Chip x={1470} y={PY + 20} color={C.red} size={56} start={L(scene, 1, 0.55)} end={t2}>counted ×2</Chip>
      <TexAt x={1470} y={PY} w={420} align="left" size={72} start={t2} end={L(scene, 3, 0.0)} tex={'2-1=1'} />
      <Chip x={756} y={72} align="center" color={C.red} solid size={56} start={L(scene, 3, 0.25)} end={L(scene, 4, 0.05)}>B or A?</Chip>
      {pairLbl('(1, 3)', p1a, p1b)}{pairLbl('(2, 4)', p2a, p2b)}{pairLbl('(3, 5)', p3a, L(scene, 5, 0.0))}
      <Chip x={60} y={PY - 10} color={C.primary} size={56} start={L(scene, 5, 0.2)} end={L(scene, 6, 0.05)}>5 locked</Chip>
      <Chip x={60} y={PY + 80} color={C.violet} size={56} start={L(scene, 5, 0.3)} end={L(scene, 6, 0.05)}>2 free</Chip>
      {pairLbl('(1, 4) 3 steps', q1a, q1b)}{pairLbl('(2, 5) 3 steps', q2a, q2b)}{pairLbl('(1, 5) 4 steps', q3a, L(scene, 7, 0.0))}
      <Chip x={60} y={PY - 10} color={C.primary} size={56} start={L(scene, 7, 0.2)} end={L(scene, 8, 0.05)}>6 locked</Chip>
      <Chip x={60} y={PY + 80} color={C.violet} size={56} start={L(scene, 7, 0.3)} end={L(scene, 8, 0.05)}>1 free</Chip>
      <TexAt x={1470} y={PY + 60} w={420} align="left" size={60} start={L(scene, 5, 0.45)} end={L(scene, 6, 0.05)} tex={'3\\cdot 3=9'} />
      <TexAt x={1470} y={PY + 130} w={420} align="left" size={60} start={L(scene, 5, 0.75)} end={L(scene, 6, 0.05)} tex={'3\\times 9=27'} />
      <TexAt x={1470} y={PY + 60} w={420} align="left" size={60} start={L(scene, 7, 0.55)} end={L(scene, 8, 0.05)} tex={'3\\times 3=9'} />
      {/* the table */}
      <div style={{ opacity: tbl }}>
        {['steps apart', 'pairs', 'strings each', 'total'].map((h, c) => (
          <div key={c} style={{ position: 'absolute', left: COLS[c], top: 440, width: COLW[c], height: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: C.violet }}>{h}</div>
        ))}
        {range(3).map((r) => <div key={r} style={{ position: 'absolute', left: COLS[0], top: RY[r], width: COLS[3] + COLW[3] - COLS[0], height: 64, borderRadius: 10, background: r % 2 ? '#fff' : '#f0f2f8', zIndex: -1 }} />)}
      </div>
      <Cell r={0} c={0} t={L(scene, 3, 0.5)}>1 step</Cell>
      <Cell r={0} c={1} t={L(scene, 3, 0.65)} color={C.red}>impossible</Cell>
      <Cell r={0} c={3} t={L(scene, 3, 0.8)} color={C.red}>0</Cell>
      <Cell r={1} c={0} t={L(scene, 4, 0.2)}>2 steps</Cell>
      <Cell r={1} c={1} t={L(scene, 4, 0.85)}>3 pairs</Cell>
      <Cell r={1} c={2} t={L(scene, 5, 0.5)}>9 each</Cell>
      <Cell r={1} c={3} t={L(scene, 5, 0.85)} color={C.primary}>27</Cell>
      <Cell r={2} c={0} t={L(scene, 6, 0.1)}>3 or 4 steps</Cell>
      <Cell r={2} c={1} t={L(scene, 6, 0.85)}>3 pairs</Cell>
      <Cell r={2} c={2} t={L(scene, 7, 0.6)}>3 each</Cell>
      <Cell r={2} c={3} t={L(scene, 7, 0.85)} color={C.primary}>9</Cell>
      <TexAt x={600} y={730} w={520} size={68} start={L(scene, 8, 0.15)} tex={'27+9=36'} />
      <TexAt x={1320} y={730} w={700} size={68} start={L(scene, 8, 0.55)} tex={'405-36=369'} />
    </>
  );
};

// ============================================================ solution 1: triple
export const SolTriple: SceneComponent = ({ scene }) => {
  const t4 = L(scene, 4, 0.0);
  return (
    <>
      <Svg>
        <KeysStrip keys={[1, 3, 5]} y={PY} t={L(scene, 0, 0.1)} />
        <Nums y={PY} t={L(scene, 0, 0.1)} />
      </Svg>
      <TexAt x={960} y={470} size={64} start={L(scene, 1, 0.12)} tex={'+3\\quad(\\text{starts }1,3,5)'} />
      <TexAt x={960} y={560} size={64} start={L(scene, 1, 0.55)} tex={'-3\\quad(1,3)\\;(3,5)\\;(1,5)'} />
      <TexAt x={640} y={650} w={600} size={72} start={L(scene, 2, 0.1)} tex={'3-3=0'} />
      <TexAt x={1200} y={650} w={400} size={72} start={L(scene, 2, 0.6)} tex={'+1'} color={C.primary} />
      <TexAt x={760} y={750} w={900} size={80} start={L(scene, 3, 0.3)} end={t4} tex={'369+1=\\,?'} />
      <TexAt x={760} y={750} w={900} size={80} start={t4 + 4} tex={'369+1=370'} />
      <Answer x={1560} y={700} value="C" start={L(scene, 4, 0.95)} chime={CHIME} />
    </>
  );
};
void [Card, Tex, win, NEVER];
