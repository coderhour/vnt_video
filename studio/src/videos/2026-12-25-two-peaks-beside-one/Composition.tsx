import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, pop, range } from '../../lib/anim';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, Explainer, at } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Choices, Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-two-peaks-beside-one';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const L = (s: Scene, i: number, t = 0) => at(s, i, t);
const R = String.raw;
const NEVER = 1e9;
const PUR = C.violet, ORG = '#f97316', GRN = C.primary, RED = C.red;
// x purple, 1/x orange, t green (stacked fractions, never a slash)
const X = R`{\color{#7b61ff}x}`;
const IX = R`{\color{#f97316}\dfrac{1}{x}}`;
const TT = R`{\color{#0cc281}t}`;

const vis = (f: number, a: number, b = NEVER) => ease(f, a, 12) * (1 - ease(f, b, 10));

/** Anything absolutely placed: fades up at `from`, fades out at `to`. `c` centres it on x. */
const Show: React.FC<{ x: number; y: number; from: number; to?: number; c?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, from, to = NEVER, c, style, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, from, to);
  if (o < 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: c ? 'translateX(-50%)' : undefined, whiteSpace: 'nowrap', ...style }}>
      <div style={{ opacity: o, transform: `translateY(${(1 - ease(f, from, 12)) * 18}px)` }}>{children}</div>
    </div>
  );
};
const T: React.FC<{ x: number; y: number; from: number; to?: number; c?: boolean; tex: string; size?: number; color?: string }> = ({ tex, size = 52, color, ...p }) => (
  <Show {...p}><Tex tex={tex} size={size} color={color} /></Show>
);
/** A small caption in words (not maths). */
const Say: React.FC<{ x: number; y: number; from: number; to?: number; c?: boolean; color?: string; size?: number; children: React.ReactNode }> = ({ color = C.ink, size = 44, children, ...p }) => (
  <Show {...p} style={{ fontSize: size, fontWeight: 800, color }}>{children}</Show>
);

/** The question's fraction. top / bot = frame where that part lights up. */
const QFrac: React.FC<{ k?: number; size?: number; top?: number; bot?: number }> = ({ k = 11, size = 52, top = NEVER, bot = NEVER }) => {
  const f = useCurrentFrame();
  const hl = (a: number): React.CSSProperties => {
    const o = ease(f, a, 6) * (1 - ease(f, a + 55, 10));
    return { background: `rgba(12,194,129,${0.28 * o})`, borderRadius: 10, padding: '2px 12px' };
  };
  return (
    <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', verticalAlign: 'middle' }}>
      <div style={hl(top)}><Tex tex={R`x(x^2+1)`} size={size} /></div>
      <div style={{ height: 5, alignSelf: 'stretch', background: C.ink, margin: '4px 0', borderRadius: 3 }} />
      <div style={hl(bot)}><Tex tex={`x^4+${k}x^2+1`} size={size} /></div>
    </div>
  );
};

/** The question fraction in a card, top left of every solution scene. */
const QCard: React.FC<{ k?: number; top?: number; bot?: number; color?: string }> = ({ k = 11, top, bot, color = PUR }) => (
  <Show x={60} y={130} from={-99} style={{ width: 500 }}>
    <div style={{ background: C.card, borderRadius: 26, padding: '22px 20px', display: 'flex', justifyContent: 'center', border: `4px solid ${color}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      <QFrac k={k} size={50} top={top} bot={bot} />
    </div>
  </Show>
);

const Pillow: React.FC<{ x: number; y: number; from: number; to?: number; color: string; c?: boolean; children: React.ReactNode }> = ({ color, children, ...p }) => (
  <Show {...p} style={{ fontSize: 44, fontWeight: 800, color: '#fff' }}>
    <div style={{ background: color, borderRadius: 999, padding: '6px 28px' }}>{children}</div>
  </Show>
);

const Box: React.FC<{ x: number; y: number; w: number; h: number; from: number; to?: number; color?: string; fill?: string }> = ({ x, y, w, h, from, to, color = GRN, fill }) => (
  <Show x={x} y={y} from={from} to={to}>
    <div style={{ width: w, height: h, border: `6px solid ${color}`, borderRadius: 18, background: fill, boxSizing: 'border-box' }} />
  </Show>
);

/** Green answer chip "1/6 · E", pops at `start`, chime at the END of the line. */
const AnsChip: React.FC<{ x: number; y: number; start: number; chimeAt: number; tex?: string; label?: string; confetti?: boolean }> = ({ x, y, start, chimeAt, tex = R`\dfrac{1}{6}`, label = 'E', confetti }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={chimeAt} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${s})`, background: C.green, color: '#fff', borderRadius: 48, padding: '22px 48px', display: 'flex', alignItems: 'center', gap: 22, fontSize: 60, fontWeight: 900, boxShadow: '0 12px 30px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
          <Tex tex={tex} size={72} color="#fff" /> <span>· {label}</span>
        </div>
      )}
      {confetti && <Confetti x={x} y={y + 60} start={chimeAt} seed={11} />}
    </>
  );
};

const Tick: React.FC<{ x: number; y: number; from: number; to?: number }> = ({ x, y, from, to }) => (
  <Show x={x} y={y} from={from} to={to}>
    <svg width={64} height={64} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.green} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
  </Show>
);

const CHOICES = [R`\dfrac{1}{9}`, R`\dfrac{1}{8}`, R`\dfrac{1}{7}`, R`\dfrac{2}{13}`, R`\dfrac{1}{6}`];
const choiceItems = CHOICES.map((c) => <Tex key={c} tex={c} size={52} />);

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = ease(f, L(scene, 0, 0.05), 16);
  const slide = (a: number, dir: number) => (1 - ease(f, a, 14)) * 420 * dir;
  const a1 = L(scene, 0, 0.12), a2 = L(scene, 0, 0.38), w1 = L(scene, 0, 0.52), w2 = L(scene, 0, 0.6), rs = L(scene, 0, 0.76), eq = L(scene, 0, 0.9);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 360 - p * 255, display: 'flex', justifyContent: 'center', transform: `scale(${1.5 - p * 0.5})`, transformOrigin: 'top center' }}>
        <QFrac size={64} />
      </div>
      {[[480, a1, -1, R`x=2`, R`\dfrac{2\cdot 5}{16+44+1}`, w1], [1440, a2, 1, R`x=\dfrac{1}{2}`, R`\dfrac{5/8}{61/16}`, w2]].map(([cx, a, dir, tok, work, w], i) => (
        <div key={i}>
          <Show x={cx as number} y={255} from={a as number} c style={{ marginLeft: slide(a as number, dir as number) }}>
            <div style={{ background: C.card, borderRadius: 24, padding: '8px 36px', border: `4px solid ${PUR}` }}><Tex tex={tok as string} size={60} /></div>
          </Show>
          <T x={cx as number} y={435} from={w as number} c tex={work as string} size={56} />
          <Show x={cx as number} y={590} from={rs} c>
            <svg width={60} height={70} viewBox="0 0 60 70"><path d="M30 4 L30 52 M12 36 L30 56 L48 36" stroke={C.muted} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </Show>
          <T x={cx as number} y={655} from={rs} c tex={R`\dfrac{10}{61}`} size={68} color={GRN} />
        </div>
      ))}
      <T x={960} y={620} from={eq} c tex="=" size={140} color={GRN} />
      <Show x={960} y={380} from={L(scene, 1, 0.1)} c>
        <div style={{ background: C.card, borderRadius: 30, padding: '14px 40px', boxShadow: '0 8px 24px rgba(30,40,80,0.1)', border: `4px solid ${GRN}` }}><Tex tex={R`\text{largest value}=\,?`} size={56} /></div>
      </Show>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => (
  <>
    <Show x={200} y={140} from={-99} style={{ width: 1520 }}>
      <div style={{ background: C.card, borderRadius: 30, padding: '30px 46px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px 22px', fontSize: 56, fontWeight: 700, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: `4px solid ${PUR}` }}>
        <span>What is the <Mark on={L(scene, 2, 0.1)}>largest value</Mark> of</span>
        <QFrac size={56} top={L(scene, 0, 0.05)} bot={L(scene, 1, 0.05)} />
        <span>over <Mark on={L(scene, 2, 0.5)}>all real numbers</Mark> x?</span>
      </div>
    </Show>
    <Choices x={300} y={620} start={(i) => [L(scene, 3, 0.2), L(scene, 3, 0.36), L(scene, 3, 0.52), L(scene, 3, 0.7), L(scene, 3, 0.85)][i]} items={choiceItems} />
  </>
);

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const toks = [[970, '2', 0.1, 0.5, R`\dfrac{10}{61}`], [430, '-2', 0.25, 0.64, R`-\dfrac{10}{61}`], [700, '0', 0.4, 0.78, '0']] as const;
  const glow = ease(f, l1, 12);
  return (
    <>
      <svg width={1920} height={800} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={330} y1={580} x2={1070} y2={580} stroke={C.muted} strokeWidth={8} strokeLinecap="round" />
        {[430, 700, 970].map((x) => <line key={x} x1={x} y1={566} x2={x} y2={594} stroke={C.muted} strokeWidth={8} />)}
        <rect x={1230} y={340} width={470} height={320} rx={34} fill={C.card} stroke={PUR} strokeWidth={8} />
        <rect x={1270} y={470} width={140} height={100} rx={20} fill={C.bg} stroke={C.muted} strokeWidth={6} opacity={1 - glow * 0.65} />
        <rect x={1520} y={470} width={140} height={100} rx={20} fill={`rgba(12,194,129,${0.12 + glow * 0.25})`} stroke={GRN} strokeWidth={6 + glow * 6} />
        <path d="M1425 520 L1500 520 M1484 504 L1504 520 L1484 536" stroke={C.muted} strokeWidth={6} fill="none" strokeLinecap="round" />
      </svg>
      <Say x={1465} y={360} from={-99} c size={44}>fraction machine</Say>
      <Say x={1340} y={585} from={-99} c size={36} color={C.muted}>in</Say>
      <Say x={1590} y={585} from={-99} c size={36} color={C.muted}>out</Say>
      {[430, 700, 970].map((x, i) => <T key={x} x={x} y={600} from={-99} c tex={['-2', '0', '2'][i]} size={44} color={C.muted} />)}
      {toks.map(([, , , b, res], i) => {
        const st = L(scene, 0, b) + 14, en = i < 2 ? L(scene, 0, toks[i + 1][3]) + 12 : L(scene, 1, 0);
        return <T key={i} x={1590} y={478} from={st} to={en} c tex={res} size={44} color={GRN} />;
      })}
      {toks.map(([x, tex, a, b]) => {
        const drop = ease(f, L(scene, 0, a), 12), go = ease(f, L(scene, 0, b), 14);
        const o = drop * (1 - ease(f, L(scene, 0, b) + 12, 4));
        return (
          <div key={tex} style={{ position: 'absolute', left: x + (1340 - x) * go, top: 470 - 120 * (1 - drop) + 10 * go, transform: 'translateX(-50%)', opacity: o, background: C.card, borderRadius: 20, padding: '4px 26px', border: `4px solid ${PUR}`, whiteSpace: 'nowrap' }}>
            <Tex tex={tex} size={60} />
          </div>
        );
      })}
      <T x={1590} y={690} from={l1} c tex={R`\text{biggest value}=\,?`} size={50} color={GRN} />
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Show x={100} y={150} from={-99} style={{ width: 1060 }}>
      <div style={{ background: C.card, borderRadius: 30, padding: '30px 36px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px 18px', fontSize: 50, fontWeight: 700, border: `4px solid ${PUR}` }}>
        <span>What is the largest value of</span><QFrac size={52} /><span>over all real numbers x?</span>
      </div>
    </Show>
    <Choices x={100} y={560} start={() => -99} items={choiceItems} />
    <Countdown scene={scene} seconds={5} x={1530} y={600} tick={TICK} />
  </>
);

// ============================================================ sol1-positive
const SolPositive: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const rows = [
    { y: 150, from: L(scene, 1, 0.12), tex: R`x<0\;\Rightarrow\;x(x^2+1)<0\;\Rightarrow\;\text{value}<0`, c: RED },
    { y: 280, from: L(scene, 1, 0.6), tex: R`x=0\;\Rightarrow\;\text{value}=0`, c: C.ink },
  ];
  return (
    <>
      <QCard bot={L(scene, 0, 0.3)} top={L(scene, 1, 0.05)} />
      <T x={720} y={150} from={L(scene, 0, 0.3)} to={l1} tex={R`x^4\ge 0`} />
      <T x={720} y={260} from={L(scene, 0, 0.5)} to={l1} tex={R`11x^2\ge 0`} />
      <T x={720} y={380} from={L(scene, 0, 0.75)} to={l1} tex={R`x^4+11x^2+1\ge 1`} color={GRN} />
      {rows.map((r, i) => (
        <T key={i} x={720} y={r.y} from={r.from} tex={r.tex} color={r.c} />
      ))}
      <Say x={720} y={225} from={L(scene, 1, 0.3)} color={ORG} size={42}>x² + 1 is always positive</Say>
      <T x={720} y={430} from={l2} tex={R`x>0\;\Rightarrow\;\text{value}>0`} color={GRN} size={60} />
      <Box x={700} y={410} w={760} h={110} from={l2 + 10} />
    </>
  );
};

// ============================================================ sol1-divide
const SolDivide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0);
  const glow = ease(f, L(scene, 0, 0.2), 10);
  const swap = ease(f, L(scene, 3, 0.15), 40), arc = Math.sin(swap * Math.PI);
  return (
    <>
      <QCard />
      {/* line 0: the powers, the middle one glows */}
      {[[760, R`x^4`], [960, R`x^2`], [1150, '1']].map(([x, t], i) => (
        <T key={t as string} x={x as number} y={150} from={L(scene, 0, 0.05 + i * 0.07)} to={l1} tex={t as string} size={64} />
      ))}
      <Box x={925} y={140} w={150} h={100} from={L(scene, 0, 0.2)} to={l1} color={PUR} fill={`rgba(123,97,255,${0.12 * glow})`} />
      <Pillow x={575} y={150} from={L(scene, 0, 0.4)} to={l1} color={PUR}>÷ x²</Pillow>
      <Pillow x={575} y={250} from={L(scene, 0, 0.5)} to={l1} color={PUR}>÷ x²</Pillow>
      <T x={760} y={330} from={L(scene, 0, 0.75)} to={l1} tex={R`x>0,\ \text{so } x\ne 0`} />
      {/* line 1 */}
      <T x={720} y={150} from={l1 + 4} to={l2} tex={R`x(x^2+1)=x^3+x`} />
      <T x={720} y={280} from={L(scene, 1, 0.45)} to={l2} tex={`(x^3+x)\\div x^2=${X}+${IX}`} />
      {/* line 2 */}
      <T x={720} y={140} from={l2} to={l3} tex={R`x^4\div x^2=x^2`} size={50} />
      <T x={1090} y={140} from={L(scene, 2, 0.12)} to={l3} tex={R`11x^2\div x^2=11`} size={50} />
      <T x={1540} y={140} from={L(scene, 2, 0.24)} to={l3} tex={R`1\div x^2=\dfrac{1}{x^2}`} size={50} />
      <T x={720} y={290} from={L(scene, 2, 0.4)} to={l3} tex={R`x^2+11+\dfrac{1}{x^2}`} />
      {/* new fraction */}
      {f < l3 + 2 && <T x={1440} y={300} from={L(scene, 2, 0.6)} to={l3} c tex={`\\dfrac{${X}+${IX}}{x^2+11+\\dfrac{1}{x^2}}`} size={60} />}
      {/* line 3: the terms trade places along separate arcs */}
      <Show x={1440} y={300} from={l3} c style={{ width: 0, height: 0 }}>
        {[[-120, 240, 1, 0, X], [120, -240, -1, 0, IX]].map(([x0, dx, s, , tex], i) => (
          <div key={i} style={{ position: 'absolute', top: 0, left: (x0 as number) + (dx as number) * swap, transform: `translate(-50%, ${(s as number) * arc * -34}px)` }}>
            <Tex tex={tex as string} size={62} />
          </div>
        ))}
        <div style={{ position: 'absolute', top: 6, left: 0, transform: 'translateX(-50%)' }}><Tex tex="+" size={62} /></div>
        <div style={{ position: 'absolute', top: 174, left: -260, width: 520, height: 6, background: C.ink, borderRadius: 3 }} />
        {[[-210, 420, 1, R`x^2`], [210, -420, -1, R`\dfrac{1}{x^2}`]].map(([x0, dx, s, tex], i) => (
          <div key={i} style={{ position: 'absolute', top: 199, left: (x0 as number) + (dx as number) * swap, transform: `translate(-50%, ${(s as number) * arc * -34}px)` }}>
            <Tex tex={tex as string} size={62} />
          </div>
        ))}
        <div style={{ position: 'absolute', top: 199, left: 0, transform: 'translateX(-50%)' }}><Tex tex="+\,11\,+" size={62} /></div>
      </Show>
      <T x={1180} y={690} from={L(scene, 3, 0.55)} c tex={R`x=2\ \text{and}\ x=\dfrac{1}{2}\;\to\;\dfrac{10}{61}`} size={50} color={GRN} />
    </>
  );
};

// ============================================================ sol1-t
const SolT: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l4 = L(scene, 4, 0);
  const big = ease(f, l4 + 8, 22);
  return (
    <>
      <QCard />
      <T x={1000} y={140} from={-99} to={l1} c tex={`\\dfrac{${X}+${IX}}{x^2+11+\\dfrac{1}{x^2}}`} size={54} />
      <T x={1000} y={140} from={l4} to={l4 + 34} c tex={`\\dfrac{${X}+${IX}}{x^2+11+\\dfrac{1}{x^2}}`} size={54} />
      <Show x={850} y={122} from={L(scene, 0, 0.1)} to={l1}><div style={{ width: 300, height: 76, borderRadius: 18, background: 'rgba(12,194,129,0.22)' }} /></Show>
      <T x={1330} y={150} from={L(scene, 0, 0.3)} to={l4} tex={`${TT}=${X}+${IX}`} size={60} />
      <T x={720} y={290} from={l1 + 4} to={l4} tex={`${TT}^2=x^2+2\\cdot ${X}\\cdot ${IX}+\\dfrac{1}{x^2}`} size={50} />
      <Show x={1560} y={390} from={L(scene, 1, 0.5)} to={l4}>
        <div style={{ background: C.card, borderRadius: 20, padding: '6px 22px', border: `4px solid ${ORG}` }}><Tex tex={`${X}\\cdot ${IX}=1`} size={50} /></div>
      </Show>
      <T x={720} y={425} from={L(scene, 1, 0.7)} to={l4} tex={`${TT}^2=x^2+2+\\dfrac{1}{x^2}`} size={50} />
      <T x={720} y={560} from={L(scene, 2, 0.1)} to={l4} tex={`x^2+\\dfrac{1}{x^2}=${TT}^2-2`} size={54} />
      <T x={720} y={705} from={L(scene, 3, 0.1)} to={l4} tex={`x^2+\\dfrac{1}{x^2}+11=${TT}^2-2+11=${TT}^2+9`} size={52} />
      <Show x={1280} y={150} from={l4 + 6} c style={{ transform: `translate(-50%, ${big * 190}px) scale(${1 + big * 0.6})` }}>
        <Tex tex={`\\dfrac{${TT}}{${TT}^2+9}`} size={100} />
      </Show>
    </>
  );
};

// ============================================================ sol1-limit
const SolLimit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = L(scene, 3, 0);
  const barA = L(scene, 3, 0.05), barB = L(scene, 3, 0.2);
  const seg = 170, x0 = 720;
  return (
    <>
      <QCard />
      <T x={720} y={140} from={L(scene, 0, 0.1)} to={l3} tex={R`9=3^2`} />
      <T x={1010} y={140} from={L(scene, 0, 0.55)} to={l3} tex={`(${TT}-3)^2`} />
      <T x={720} y={260} from={L(scene, 1, 0.05)} to={l3} tex={`(${TT}-3)^2=${TT}^2-6${TT}+9\\ge 0`} />
      <T x={720} y={365} from={L(scene, 1, 0.55)} to={l3} tex={`-6${TT}=2\\cdot ${TT}\\cdot(-3)`} size={48} color={C.muted} />
      <T x={720} y={470} from={L(scene, 2, 0.35)} tex={`${TT}^2+9\\ge 6${TT}`} color={GRN} />
      <Say x={1230} y={485} from={L(scene, 2, 0.1)} color={ORG} size={42}>+6t on both sides</Say>
      <Show x={x0} y={150} from={barA}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{ width: seg - 6, height: 44, borderRadius: 10, background: GRN, opacity: ease(f, barA, 10) }} />
          <Tex tex={`\\text{top}=${TT}`} size={48} />
        </div>
      </Show>
      <Show x={x0} y={215} from={barB}>
        <div style={{ display: 'flex' }}>
          {range(6).map((i) => <div key={i} style={{ width: seg - 6, marginRight: 6, height: 44, borderRadius: 10, background: GRN, opacity: ease(f, barB + i * 4, 8) }} />)}
          <div style={{ width: 70, height: 44, borderRadius: 10, background: `linear-gradient(90deg, ${GRN}, ${PUR})`, opacity: ease(f, barB + 28, 8) }} />
        </div>
      </Show>
      <Say x={x0} y={275} from={L(scene, 3, 0.4)} size={44} color={C.muted}>bottom ≥ six copies of the top</Say>
      <T x={720} y={600} from={L(scene, 3, 0.6)} tex={`\\dfrac{${TT}}{${TT}^2+9}\\le\\dfrac{${TT}}{6${TT}}=\\dfrac{1}{6}`} size={56} />
      <Box x={700} y={578} w={700} h={175} from={L(scene, 3, 0.85)} />
    </>
  );
};

// ============================================================ sol1-reach
const SolReach: SceneComponent = ({ scene }) => {
  const l3 = L(scene, 3, 0);
  return (
    <>
      <QCard />
      <T x={720} y={140} from={L(scene, 0, 0.1)} tex={`(${TT}-3)^2=0\\;\\Rightarrow\\;${TT}=3`} />
      <T x={720} y={260} from={L(scene, 1, 0.08)} to={l3} tex={`${X}+${IX}=3`} />
      <Pillow x={1100} y={280} from={L(scene, 1, 0.3)} to={l3} color={PUR}>× x</Pillow>
      <T x={720} y={405} from={L(scene, 1, 0.4)} to={l3} tex={R`x^2+1=3x`} />
      <T x={720} y={505} from={L(scene, 1, 0.65)} to={l3} tex={R`x^2-3x+1=0`} color={GRN} />
      <T x={720} y={615} from={L(scene, 2, 0.1)} to={l3} tex={R`x=\dfrac{3\pm\sqrt{{\color{#f97316}9-4}}}{2}`} />
      <Say x={1250} y={640} from={L(scene, 2, 0.55)} to={l3} size={46} color={ORG}>9 − 4 = 5</Say>
      <T x={1250} y={705} from={L(scene, 2, 0.7)} to={l3} tex={R`5>0\;\Rightarrow\;\text{a real }x\text{ works}`} size={50} color={GRN} />
      <T x={1130} y={310} from={l3 + 4} c tex={R`\dfrac{3}{3^2+9}=\dfrac{3}{18}=\dfrac{1}{6}`} size={72} />
      <AnsChip x={1130} y={560} start={L(scene, 3, 0.62)} chimeAt={L(scene, 3, 0.94)} confetti />
    </>
  );
};

// ============================================================ sol2-test
const Sol2Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 2, 0), l3 = L(scene, 3, 0);
  const g = ease(f, L(scene, 0, 0.4), 12);
  const tokens: [string, number, number, number][] = [ // tex, x in row 1, x in row 2, order
    [R`x^4`, 800, 800, 0], [R`+11x^2`, 880, 1040, 1], [R`+1`, 1075, 1380, 2], [R`-6x^3`, 1160, 880, 3], [R`-6x`, 1325, 1240, 4],
  ];
  const mv = L(scene, 3, 0.5);
  return (
    <>
      <QCard bot={L(scene, 1, 0.2)} top={L(scene, 1, 0.55)} />
      {CHOICES.map((c, i) => (
        <Show key={i} x={720 + i * 200} y={140} from={L(scene, 0, 0.1 + i * 0.05)} to={l2}>
          <div style={{ background: i === 4 ? `rgba(33,196,93,${0.18 * g})` : C.card, border: `4px solid ${i === 4 && g > 0.5 ? C.green : C.line}`, borderRadius: 18, padding: '8px 22px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 32, fontWeight: 800, color: C.muted }}>{'ABCDE'[i]}</span><Tex tex={c} size={50} />
          </div>
        </Show>
      ))}
      <Say x={1520} y={290} from={L(scene, 0, 0.45)} to={l2} color={C.green} size={44}>biggest: test it</Say>
      <T x={720} y={330} from={L(scene, 0, 0.75)} to={l2} tex={R`\dfrac{x(x^2+1)}{x^4+11x^2+1}\le\dfrac{1}{6}\ ?`} size={54} />
      <T x={720} y={540} from={L(scene, 1, 0.15)} to={l2} tex={R`\text{bottom}\ge 1>0`} size={52} />
      <T x={720} y={650} from={L(scene, 1, 0.6)} to={l2} tex={R`\text{fraction}\le\dfrac{1}{6}\iff\text{bottom}\ge 6\times\text{top}`} size={50} />
      <T x={720} y={150} from={l2} tex={R`6\cdot(x^3+x)=6x^3+6x`} />
      <T x={720} y={290} from={L(scene, 3, 0.05)} tex={R`\text{bottom}-6\times\text{top}`} size={52} />
      <T x={720} y={425} from={L(scene, 3, 0.2)} to={mv + 10} tex="=" size={50} />
      <T x={720} y={615} from={mv + 20} tex="=" size={50} />
      {tokens.map(([tex, a, b, k]) => {
        const p = ease(f, mv + k * 4, 22), arc = Math.sin(p * Math.PI) * (k % 2 ? -40 : 40);
        return (
          <div key={tex} style={{ position: 'absolute', left: a + (b - a) * p, top: 420 + 190 * p + arc, opacity: ease(f, L(scene, 3, 0.2), 10), whiteSpace: 'nowrap' }}><Tex tex={tex} size={50} /></div>
        );
      })}
    </>
  );
};

// ============================================================ sol2-square
const Sol2Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = L(scene, 3, 0), l6 = L(scene, 6, 0), l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const coef = ['1', '-6', '11', '-6', '1'];
  const cx = 780, cy = 160, cw = 215, ch = 105;
  const cells = [[R`x^4`, R`-3x^3`, R`x^2`], [R`-3x^3`, R`9x^2`, R`-3x`], [R`x^2`, R`-3x`, '1']];
  return (
    <>
      <QCard />
      {/* line 0: coefficient tiles */}
      {coef.map((c, i) => (
        <Show key={i} x={720 + i * 190} y={140} from={L(scene, 0, 0.08 + i * 0.13)} to={l1}>
          <div style={{ width: 150, height: 100, borderRadius: 18, background: i === 2 ? PUR : C.card, color: i === 2 ? '#fff' : C.ink, border: `4px solid ${PUR}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Tex tex={c} size={60} /></div>
        </Show>
      ))}
      <Show x={720 + 2 * 190 + 75} y={110} from={L(scene, 0, 0.78)} to={l1} c>
        <svg width={10} height={190}><line x1={5} y1={0} x2={5} y2={190} stroke={RED} strokeWidth={6} strokeDasharray="14 10" /></svg>
      </Show>
      <T x={1180} y={300} from={L(scene, 0, 0.88)} to={l1} c tex={R`(\ ?\ )^2`} size={80} />
      {/* line 1-2: the multiplication box */}
      <Show x={cx - 10} y={cy - 20} from={l1} to={L(scene, 3, 0)} style={{ width: 0 }}>
        <div style={{ position: 'absolute', left: 0, top: 0 }}>
          {['x^2', '-3x', '1'].map((h, i) => (
            <div key={h} style={{ position: 'absolute', left: 110 + i * cw + cw / 2, top: 0, transform: 'translateX(-50%)' }}><Tex tex={h} size={52} color={PUR} /></div>
          ))}
          {['x^2', '-3x', '1'].map((h, i) => (
            <div key={h} style={{ position: 'absolute', left: 50, top: 80 + i * ch + 25, transform: 'translateX(-50%)' }}><Tex tex={h} size={52} color={ORG} /></div>
          ))}
          {cells.map((row, r) => row.map((tex, c) => {
            const a1 = ([[0, 0], [0, 1], [1, 0], [2, 2]].some(([i, j]) => i === r && j === c) ? 1 : 0) * ease(f, L(scene, 1, 0.2), 8);
            const a2 = ([[0, 2], [1, 1], [2, 0]].some(([i, j]) => i === r && j === c) ? 1 : 0) * ease(f, L(scene, 2, 0.1), 8);
            const a3 = ([[1, 2], [2, 1]].some(([i, j]) => i === r && j === c) ? 1 : 0) * ease(f, L(scene, 2, 0.55), 8);
            const lightCol = a2 > a1 && a2 > a3 ? 'rgba(12,194,129,0.28)' : a3 > a1 ? 'rgba(249,115,22,0.25)' : 'rgba(123,97,255,0.2)';
            const o = Math.max(a1, a2, a3);
            return (
              <div key={`${r}${c}`} style={{ position: 'absolute', left: 110 + c * cw, top: 80 + r * ch, width: cw - 8, height: ch - 8, borderRadius: 14, border: `3px solid ${C.line}`, background: o > 0 ? lightCol : C.card, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Tex tex={tex} size={52} />
              </div>
            );
          }))}
        </div>
      </Show>
      <T x={770} y={580} from={L(scene, 1, 0.55)} to={l2} tex={R`-3x^3+(-3x^3)=-6x^3`} size={50} />
      <T x={770} y={580} from={L(scene, 2, 0.15)} to={l3} tex={R`1x^2+9x^2+1x^2=11x^2`} size={50} color={GRN} />
      <T x={770} y={690} from={L(scene, 2, 0.6)} to={l3} tex={R`-3x-3x=-6x`} size={50} />
      <Tick x={1240} y={695} from={L(scene, 2, 0.75)} to={l3} />
      <T x={1330} y={690} from={L(scene, 2, 0.82)} to={l3} tex={R`(x^2-3x+1)^2`} size={54} color={PUR} />
      {/* line 3-6 */}
      <T x={720} y={150} from={l3} to={l6} tex={R`\text{bottom}-6\times\text{top}=(x^2-3x+1)^2\ge 0`} size={52} />
      <T x={720} y={260} from={L(scene, 3, 0.55)} to={l6} tex={R`\text{bottom}\ge 6\times\text{top}`} size={56} color={GRN} />
      <T x={720} y={400} from={L(scene, 4, 0.15)} to={l6} tex={R`x^2-3x+1=0`} size={56} />
      <Say x={1200} y={410} from={L(scene, 4, 0.55)} to={l6} size={44} color={GRN}>same as Solution 1: 5 &gt; 0</Say>
      <AnsChip x={1100} y={560} start={L(scene, 5, 0.55)} chimeAt={L(scene, 5, 0.92)} />
      <Tick x={1500} y={575} from={L(scene, 5, 0.7)} />
      {[[L(scene, 6, 0.1), 'answer choices', 'test the biggest', 150], [L(scene, 6, 0.55), 'no choices', R`\text{pair }x\text{ with }\dfrac{1}{x}`, 350]].map(([a, h, b, y], i) => (
        <Show key={i} x={720} y={y as number} from={a as number} style={{ width: 1100 }}>
          <div style={{ background: C.card, borderRadius: 26, padding: '16px 36px', border: `4px solid ${i ? ORG : PUR}`, display: 'flex', alignItems: 'center', gap: 24, fontSize: 52, fontWeight: 800 }}>
            <span style={{ color: i ? ORG : PUR }}>{h as string}</span><span>→</span>
            {i ? <Tex tex={b as string} size={56} /> : <span>{b as string}</span>}
          </div>
        </Show>
      ))}
    </>
  );
};

// ============================================================ traps
const FX = (x: number, k = 11) => (x * (x * x + 1)) / (x ** 4 + k * x * x + 1);
const GX = (x: number) => 800 + 200 * x;
const GY = (v: number) => 780 - (v - 0.12) * 10000;
const CURVE = (() => {
  const pts: string[] = [];
  for (let x = 0.145; x <= 4.5001; x += 0.02) pts.push(`${pts.length ? 'L' : 'M'}${GX(x).toFixed(1)} ${GY(FX(x)).toFixed(1)}`);
  return pts.join(' ');
})();

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const strike = ease(f, L(scene, 0, 0.88), 8); // fades the Choice D card
  const draw = ease(f, L(scene, 1, 0.08), 90);
  return (
    <>
      <Show x={60} y={135} from={-99} style={{ width: 660 }}>
        <div style={{ background: C.card, borderRadius: 26, border: `4px solid ${RED}`, width: 660, height: 300, boxSizing: 'border-box', opacity: 1 - 0.35 * strike }} />
      </Show>
      <Say x={90} y={145} from={L(scene, 0, 0.05)} color={RED} size={44}>Choice D</Say>
      <T x={90} y={205} from={L(scene, 0, 0.3)} tex={R`x=1:\ \dfrac{1\cdot(1+1)}{1+11+1}=\dfrac{2}{13}`} size={46} />
      <T x={90} y={335} from={L(scene, 0, 0.55)} tex={R`1\leftrightarrow 1/1=1`} size={50} />
      <T x={90} y={460} from={l2} to={l3} tex={R`x^2-2x+1=(x-1)^2\ge 0`} size={46} />
      <T x={90} y={445} from={l3} to={l4} tex={`x-2+${IX}\\ge 0`} size={52} />
      <T x={90} y={572} from={L(scene, 3, 0.3)} to={l4} tex={`${TT}=${X}+${IX}\\ge 2`} size={52} />
      <T x={90} y={697} from={L(scene, 3, 0.55)} to={l4} tex={`x=1\\Rightarrow ${TT}=2`} size={52} color={RED} />
      <T x={90} y={767} from={L(scene, 3, 0.8)} to={l4} tex={`\\text{peak: }${TT}=3`} size={52} color={GRN} />
      <T x={90} y={522} from={l4} tex={R`\dfrac{1}{7}=\dfrac{2}{14}<\dfrac{2}{13}`} size={56} />
      <T x={90} y={690} from={L(scene, 4, 0.4)} tex={R`\dfrac{1}{9}<\dfrac{1}{8}<\dfrac{1}{7}`} size={56} />
      <Say x={90} y={448} from={L(scene, 4, 0.05)} color={RED} size={44}>Choices A, B, C</Say>
      {/* graph, from line 1 */}
      <Show x={0} y={0} from={l1}>
        <svg width={1920} height={880} style={{ position: 'absolute', left: 0, top: 0 }}>
          <defs><clipPath id="gclip"><rect x={795} y={250} width={1000} height={535} /></clipPath></defs>
          <line x1={800} y1={780} x2={1730} y2={780} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <line x1={800} y1={270} x2={800} y2={780} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <path d="M785 735 L815 725 L785 715 L815 705" stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" />
          {[1, 2, 3, 4].map((t) => <line key={t} x1={GX(t)} y1={772} x2={GX(t)} y2={788} stroke={C.ink} strokeWidth={5} />)}
          <line x1={800} y1={GY(1 / 6)} x2={1710} y2={GY(1 / 6)} stroke={GRN} strokeWidth={5} strokeDasharray="16 12" opacity={ease(f, L(scene, 1, 0.7), 10)} />
          <g clipPath="url(#gclip)"><path d={CURVE} fill="none" stroke={PUR} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} /></g>
          <circle cx={GX(1)} cy={GY(2 / 13)} r={15} fill={RED} opacity={ease(f, L(scene, 1, 0.6), 8)} />
        </svg>
        {[1, 2, 3, 4].map((t) => <div key={t} style={{ position: 'absolute', left: GX(t) - 15, top: 790, fontSize: 48, fontWeight: 800 }}>{t}</div>)}
        <Say x={1300} y={175} from={-99} size={42} color={C.muted}>zoomed in</Say>
      </Show>
      <T x={GX(1)} y={GY(2 / 13) + 28} from={L(scene, 1, 0.6)} c tex="x=1" size={52} color={RED} />
      <T x={1735} y={GY(1 / 6) - 45} from={L(scene, 1, 0.7)} tex={R`\dfrac{1}{6}`} size={52} color={GRN} />
    </>
  );
};

// ============================================================ variant
const VQ = (
  <>What is the largest value of </>
);
const VariantQ: SceneComponent = ({ scene }) => (
  <Show x={200} y={150} from={-99} style={{ width: 1520 }}>
    <div style={{ background: C.card, borderRadius: 30, padding: '30px 46px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px 22px', fontSize: 56, fontWeight: 700, border: `4px solid ${ORG}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <span>{VQ}</span>
      <QFrac k={18} size={56} top={L(scene, 0, 0.05)} bot={L(scene, 1, 0.05)} />
      <span>over <Mark on={L(scene, 2, 0.4)}>all real numbers</Mark> x?</span>
    </div>
  </Show>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Show x={100} y={190} from={-99} style={{ width: 1060 }}>
      <div style={{ background: C.card, borderRadius: 30, padding: '30px 36px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px 18px', fontSize: 50, fontWeight: 700, border: `4px solid ${ORG}` }}>
        <span>What is the largest value of</span><QFrac k={18} size={52} /><span>over all real numbers x?</span>
      </div>
    </Show>
    <Countdown scene={scene} seconds={5} x={1530} y={600} tick={TICK} />
  </>
);

const VariantA: SceneComponent = ({ scene }) => {
  const l4 = L(scene, 4, 0), l5 = L(scene, 5, 0);
  return (
    <>
      <QCard k={18} color={ORG} />
      <T x={720} y={150} from={L(scene, 0, 0.1)} to={l4} tex={R`x>0`} />
      <Pillow x={930} y={160} from={L(scene, 0, 0.35)} to={l4} color={PUR}>÷ x²</Pillow>
      <T x={1230} y={140} from={L(scene, 0, 0.65)} to={l4} tex={`${X}+${IX}=${TT}`} />
      <T x={720} y={290} from={L(scene, 1, 0.1)} to={l4} tex={`x^2+18+\\dfrac{1}{x^2}=${TT}^2-2+18=${TT}^2+16`} size={52} />
      <T x={720} y={430} from={L(scene, 2, 0.1)} to={l4} tex={R`16=4^2`} />
      <T x={1000} y={430} from={L(scene, 2, 0.45)} to={l4} tex={`(${TT}-4)^2=${TT}^2-8${TT}+16\\ge 0`} size={52} />
      <T x={720} y={560} from={L(scene, 3, 0.1)} to={l4} tex={`${TT}^2+16\\ge 8${TT}`} color={GRN} />
      <T x={1150} y={540} from={L(scene, 3, 0.55)} to={l4} tex={`\\dfrac{${TT}}{${TT}^2+16}\\le\\dfrac{1}{8}`} size={56} />
      <T x={720} y={150} from={l4} tex={`${TT}=4\\;\\Rightarrow\\;x^2-4x+1=0`} />
      <T x={720} y={280} from={L(scene, 4, 0.5)} tex={R`x=\dfrac{4\pm\sqrt{{\color{#f97316}16-4}}}{2}`} />
      <Say x={1230} y={310} from={L(scene, 4, 0.7)} size={46} color={ORG}>16 − 4 = 12</Say>
      <T x={720} y={440} from={l5 + 4} tex={R`12>0\;\Rightarrow\;\text{a real }x\text{ works}`} color={GRN} />
      <AnsChip x={1500} y={540} start={L(scene, 5, 0.65)} chimeAt={L(scene, 5, 0.94)} tex={R`\dfrac{1}{8}`} label="max" />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  return (
    <>
      <T x={960} y={190} from={L(scene, 0, 0.1)} to={l1} c tex={R`x\;\leftrightarrow\;\dfrac{1}{x}`} size={90} />
      <T x={960} y={470} from={L(scene, 0, 0.55)} to={l1} c tex={`${TT}=${X}+${IX}`} size={84} />
      <Show x={500} y={180} from={L(scene, 1, 0.1)} to={l2}>
        <div style={{ background: C.card, borderRadius: 26, padding: '14px 40px', border: `4px solid ${PUR}`, fontSize: 52, fontWeight: 800, display: 'flex', gap: 22, alignItems: 'center' }}>
          <span>1. limit:</span><Tex tex={`(${TT}-3)^2\\ge 0`} size={56} />
        </div>
      </Show>
      <Show x={500} y={360} from={L(scene, 1, 0.5)} to={l2}>
        <div style={{ background: C.card, borderRadius: 26, padding: '14px 40px', border: `4px solid ${GRN}`, fontSize: 52, fontWeight: 800, display: 'flex', gap: 22, alignItems: 'center' }}>
          <span>2. reached? a real x with</span><Tex tex={`${TT}=3`} size={56} />
        </div>
      </Show>
      <SignOff start={L(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-positive': SolPositive, 'sol1-divide': SolDivide, 'sol1-t': SolT,
  'sol1-limit': SolLimit, 'sol1-reach': SolReach, 'sol2-test': Sol2Test, 'sol2-square': Sol2Square, traps: Traps, 'variant-q': VariantQ,
  try2: Try2, 'variant-a': VariantA, recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: the question fraction over empty axes with a dashed "ceiling" and a red ?. No curve, no peak, no choices, no t. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Where&apos;s</span>, <span key="b">the <span style={{ color: RED }}>peak?</span></span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
      <QFrac size={72} />
      <svg width={640} height={300} viewBox="0 0 640 300">
        <line x1={20} y1={278} x2={630} y2={278} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
        <line x1={20} y1={30} x2={20} y2={278} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
        <line x1={20} y1={110} x2={630} y2={110} stroke={GRN} strokeWidth={8} strokeDasharray="22 16" strokeLinecap="round" />
        <text x={325} y={88} fontSize={96} fontWeight={900} fill={RED} textAnchor="middle">?</text>
      </svg>
    </div>
  </ThumbFrame>
);
void clamp;
