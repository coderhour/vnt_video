import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Chart, Chip, Choices5, Lbl, Mk, NEVER, QCard, Svg, TexAt, TICK, win, zeros } from './parts';

const L = at;

// ============================================================ intro: the printer
const DAYS: [string, string][] = [['Day 1', '1'], ['Day 2', '2'], ['Day 3', '6'], ['Day 4', '24'], ['Day 5', '120']];
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const glow = ease(f, l1 + 8, 12);
  return (
    <>
      <Svg>
        {/* printer */}
        <rect x={150} y={470} width={480} height={250} rx={36} fill="#fff" stroke={C.muted} strokeWidth={6} />
        <rect x={190} y={440} width={400} height={44} rx={14} fill={C.line} />
        <rect x={210} y={590} width={240} height={14} rx={7} fill={C.line} />
        <circle cx={540} cy={600} r={18} fill={C.primary} />
        <rect x={630} y={560} width={180} height={34} fill="#fff" stroke={C.line} strokeWidth={4} />
        {/* paper strip */}
        <rect x={800} y={120} width={820} height={700} rx={10} fill="#fff" stroke={C.line} strokeWidth={5} />
      </Svg>
      {DAYS.map(([d, v], i) => {
        const a = ease(f, i * 28 + 8, 12);
        const y = 150 + i * 104;
        return (
          <div key={d} style={{ position: 'absolute', left: 850, top: y, width: 720, display: 'flex', alignItems: 'center', gap: 30, fontSize: 60, fontWeight: 900, opacity: a, transform: `translateY(${(1 - a) * 20}px)` }}>
            <span style={{ width: 230, color: C.muted, fontSize: 52 }}>{d}</span>
            <span style={{ position: 'relative', display: 'inline-flex' }}>
              {v.split('').map((ch, j) => {
                const last = i === 4 && j === v.length - 1;
                return (
                  <span key={j} style={{ width: 44, textAlign: 'center', borderRadius: 12, background: last ? `rgba(12,194,129,${0.3 * glow})` : undefined, color: last && glow > 0.5 ? '#0a9a66' : C.ink, outline: last && glow > 0 ? `${5 * glow}px solid ${C.primary}` : undefined }}>{ch}</span>
                );
              })}
            </span>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 850, top: 150 + 5 * 104, width: 720, fontSize: 52, fontWeight: 900, color: C.muted, opacity: 0.4 * ease(f, 150, 14) }}>⋮</div>
      <div style={{ position: 'absolute', left: 850, top: 150 + 5 * 104 + 56, width: 720, display: 'flex', gap: 30, alignItems: 'center', fontSize: 52, fontWeight: 900, color: C.muted, opacity: 0.25 * ease(f, 150, 14) }}>
        <span style={{ width: 230 }}>Day 125</span><Tex tex="125!" size={52} color={C.muted} />
      </div>
      <Chip x={170} y={250} color={C.primary} solid size={52} start={l1 + 4}>odd number of zeros?</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={160} y={150} w={1600} size={58} marks={[L(scene, 1, 0.55)]} />
    <Choices5 x={160} y={520} size={64} w={1600} gap={24} show={(i) => L(scene, 2, 0.08 + i * 0.16)} />
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  return (
    <>
      <TexAt x={960} y={140} w={1500} size={76} start={0} tex={'n!=1\\times2\\times3\\times\\cdots\\times n'} />
      <TexAt x={560} y={340} w={900} size={80} start={l1 + 20} tex={'5!=12\\textcolor{#0cc281}{0}'} />
      <Lbl x={160} y={470} w={800} size={52} color={C.primary} start={l1 + 60}>1 zero: odd</Lbl>
      <Mk x={160} y={570} ok start={l1 + 100} />
      <Lbl x={240} y={566} w={600} size={50} start={l1 + 100}>n = 5 counts</Lbl>
      <TexAt x={1340} y={340} w={1000} size={80} start={l2 + 20} tex={'10!=3{,}628{,}8\\textcolor{#0cc281}{0}\\textcolor{#0cc281}{0}'} />
      <Lbl x={1000} y={470} w={800} size={52} color={C.muted} start={l2 + 60}>2 zeros: even</Lbl>
      <Mk x={1000} y={570} ok={false} col={C.muted} start={l2 + 100} />
      <Lbl x={1080} y={566} w={700} size={50} start={l2 + 100}>n = 10 does not count</Lbl>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={120} y={150} w={1000} size={44} />
    <Choices5 x={120} y={470} size={52} w={1000} />
    <Countdown scene={scene} seconds={5} x={1500} y={520} tick={TICK} />
  </>
);

// ============================================================ shared: the step chart, with its notes
/** Frame each dot appears in sol1-fives. */
const fivesAppear = (scene: Parameters<SceneComponent>[0]['scene']) => (n: number) => {
  if (n <= 4) return L(scene, 2, 0.35 + 0.08 * (n - 1));
  if (n === 5) return L(scene, 3, 0.55);
  if (n <= 9) return L(scene, 4, 0.2 + 0.1 * (n - 6));
  if (n <= 24) return L(scene, 5, 0.12 + 0.045 * (n - 10));
  return NEVER;
};

// ============================================================ sol1-fives
export const SolFives: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const chart = win(f, l2, undefined);
  const twos: [number, number][] = [[2, 1], [4, 2], [6, 1], [8, 3], [10, 1]];
  const fives: [number, number][] = [[5, 1], [10, 1]];
  const tile = (x: number, y: number, n: number, k: number, col: string, a: number, dim = 1) => (
    <div key={`${y}${x}`} style={{ position: 'absolute', left: x, top: y, width: 150, textAlign: 'center', opacity: a * dim }}>
      <div style={{ fontSize: 60, fontWeight: 900, color: C.ink, background: '#fff', border: `5px solid ${col}`, borderRadius: 18, height: 84, lineHeight: '74px' }}>{n}</div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
        {range(k).map((i) => <span key={i} style={{ width: 28, height: 28, borderRadius: 14, background: col }} />)}
      </div>
    </div>
  );
  const pairs = ease(f, l1 + 0.62 * scene.lines[1].frames, 14);
  const l1Out = 1 - ease(f, l2 - 6, 8);
  return (
    <>
      <TexAt x={960} y={120} w={1200} size={84} start={0} end={l1} tex={'10=2\\times5'} />
      {f >= l1 - 10 && l1Out > 0 && (
        <div style={{ opacity: l1Out }}>
          <TexAt x={960} y={100} w={1400} size={72} start={l1} tex={'10!=1\\cdot2\\cdot3\\cdots10'} />
          <Lbl x={140} y={320} w={260} size={52} color={C.blue} start={l1 + 20}>twos</Lbl>
          <Lbl x={140} y={520} w={260} size={52} color={C.violet} start={l1 + 20}>fives</Lbl>
          {twos.map(([n, k], i) => tile(430 + 190 * i, 290, n, k, C.blue, ease(f, l1 + 30 + i * 12, 10), 1 - 0.65 * pairs))}
          {fives.map(([n, k], i) => tile(430 + 190 * i, 490, n, k, C.violet, ease(f, l1 + 50 + i * 12, 10)))}
          <Lbl x={1440} y={320} w={400} size={52} color={C.blue} start={l1 + 80}>8 twos</Lbl>
          <Lbl x={1440} y={520} w={400} size={52} color={C.violet} start={l1 + 90}>2 fives</Lbl>
          <Chip x={430} y={680} color={C.violet} solid size={52} start={l1 + 0.62 * scene.lines[1].frames}>2 pairs = 2 tens</Chip>
        </div>
      )}
      <div style={{ opacity: chart }}>
        <Chart appear={fivesAppear(scene)} />
        <Lbl x={120} y={130} w={300} size={42} color={C.muted} start={l2}>zeros</Lbl>
      </div>
      <Lbl x={170} y={590} w={360} size={40} color={C.muted} start={L(scene, 2, 0.6)} end={L(scene, 3, 0.4)}>0 zeros: even</Lbl>
      <Lbl x={300} y={560} w={300} size={42} color={C.violet} start={L(scene, 3, 0.62)} end={L(scene, 4, 0.5)}>+1 five</Lbl>
      {[10, 15, 20].map((n, i) => (
        <Lbl key={n} x={160 + 50 * n - 60} y={760 - 80 * (n / 5) - 90} w={240} size={40} color={C.violet} start={L(scene, 5, 0.12 + 0.045 * (n - 10) + 0.03)} end={NEVER}>+1 five</Lbl>
      ))}
      <Brace start={L(scene, 5, 0.75)} />
    </>
  );
};

const Brace: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const a = ease(f, start, 12);
  if (a <= 0) return null;
  const x1 = 160 + 50 * 10 - 14, x2 = 160 + 50 * 14 + 14, y = 600 + 36;
  return (
    <>
      <Svg><path d={`M${x1} ${y} v14 h${x2 - x1} v-14`} fill="none" stroke={C.violet} strokeWidth={6} strokeLinejoin="round" opacity={a} /></Svg>
      <Lbl x={(x1 + x2) / 2} y={y + 22} w={300} align="center" size={40} color={C.violet} start={start}>5 numbers</Lbl>
    </>
  );
};

// ============================================================ sol1-jump
export const SolJump: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0);
  const appear = (n: number) => {
    if (n <= 24) return 0;
    if (n <= 29) return L(scene, 2, 0.28 + 0.04 * (n - 25));
    return L(scene, 2, 0.6 + 0.05 * (n - 30));
  };
  const stepX = (c: number) => (c === 0 ? [1, 4] : [5 * c, 5 * c + 4]);
  const pulse = (c: number) => { const s = L(scene, 0, 0.1 + 0.15 * c); return Math.max(0, 1 - Math.abs(f - s - 14) / 14); };
  const xs = 160 + 50 * 25, xe = 160 + 50 * 29, y5 = 760 - 80 * 5;
  const strike = ease(f, L(scene, 2, 0.15), 10);
  const list: [string, number][] = [['50=2\\times5\\times5', 130], ['75=3\\times5\\times5', 230], ['100=4\\times5\\times5', 330]];
  return (
    <>
      <Chart appear={appear} />
      <Lbl x={120} y={130} w={300} size={42} color={C.muted} start={0} end={l3}>zeros</Lbl>
      <Svg>
        {range(5).map((c) => pulse(c) > 0 && <line key={c} x1={160 + 50 * stepX(c)[0]} x2={160 + 50 * stepX(c)[1]} y1={760 - 80 * c} y2={760 - 80 * c} stroke={C.amber} strokeWidth={10 + 14 * pulse(c)} strokeLinecap="round" opacity={pulse(c)} />)}
        <g opacity={ease(f, L(scene, 0, 0.7), 10) * (1 - ease(f, L(scene, 2, 0.5), 10))}>
          <line x1={xs} x2={xe} y1={y5} y2={y5} stroke={C.red} strokeWidth={12} strokeDasharray="22 16" strokeLinecap="round" />
          {strike > 0 && <path d={`M${xs + 30} ${y5 - 36} L${xe - 30} ${y5 + 36} M${xe - 30} ${y5 - 36} L${xs + 30} ${y5 + 36}`} stroke={C.red} strokeWidth={10} strokeLinecap="round" opacity={strike} />}
        </g>
      </Svg>
      <Lbl x={(xs + xe) / 2} y={y5 - 80} w={200} align="center" size={64} color={C.red} start={L(scene, 0, 0.7)} end={L(scene, 2, 0.5)}>5?</Lbl>
      <TexAt x={560} y={130} w={700} size={76} start={l1 + 10} end={l3} tex={'25=5\\times5'} />
      <Chip x={420} y={250} color={C.violet} solid size={56} start={l1 + 60} end={l3}>5</Chip>
      <Chip x={520} y={250} color={C.violet} solid size={56} start={l1 + 80} end={l3}>5</Chip>
      <Lbl x={640} y={256} w={400} size={44} color={C.violet} start={l1 + 90} end={l3}>two fives</Lbl>
      {list.map(([t, y], i) => (
        <div key={t}>
          <TexAt x={320} y={y - 10} w={700} size={60} align="left" start={l3 + 10 + i * 28} tex={t} />
          <Chip x={960} y={y} color={C.violet} size={44} start={l3 + 18 + i * 28}>+2</Chip>
        </div>
      ))}
    </>
  );
};
