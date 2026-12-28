import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Card, Chip, Chooser, Filled, GN, gn, Lbl, Mk, MiniLine, NEVER, PU, pu, rd, Ring, Strip, Svg, TexAt, TICK, TopEq, FL, win, keys, RD, wf } from './parts';

const L = at;
export const EQ7 = `x^2-8${FL}+7=0`;
export const VALS = ['3', '4', '5', '6', '7'];

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const roundAt = wf(scene, 0, 'round');
  const sw = ease(f, roundAt, 10); // middle x becomes the floor
  const flash = 1 - ease(f, roundAt + 4, 18);
  const q = ease(f, scene.frames - 24, 10); // the question card comes in before the cut
  const l1 = L(scene, 1, 0);
  if (q > 0) return <div style={{ position: 'absolute', inset: 0, opacity: q }}><QBox /></div>;
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 250, width: 1600, textAlign: 'center', opacity: 1 - sw }}>
        <Tex tex="x^2-8x+7=0" size={150} />
      </div>
      <div style={{ position: 'absolute', left: 160, top: 250, width: 1600, textAlign: 'center', opacity: sw, transform: `scale(${1 + 0.06 * flash})` }}>
        <Tex tex={`x^2-8${gn(FL)}+7=0`} size={150} />
      </div>
      <Chip x={760} y={500} color={PU} size={60} start={wf(scene, 0, 'two')} end={roundAt}>2 solutions</Chip>
      <Chip x={540} y={560} color={C.muted} size={72} start={l1}>more?</Chip>
      <Chip x={1060} y={560} color={C.muted} size={72} start={l1}>fewer?</Chip>
    </>
  );
};

// ============================================================ question
export const QBox: React.FC<{ marks?: number[]; size?: number; x?: number; y?: number; w?: number; chooseY?: number; chooseSize?: number }> = ({ marks = [NEVER, NEVER], size = 48, x = 300, y = 122, w = 1380, chooseY = 412, chooseSize = 56 }) => (
  <>
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div><Mark on={marks[0]}>How many real numbers x</Mark> satisfy</div>
      <div><Mark on={marks[1]}><Tex tex={EQ7} size={size + 24} /></Mark></div>
      <div style={{ color: C.muted }}>⌊x⌋ = greatest integer ≤ x</div>
    </div>
    <Chooser x={x} y={chooseY} w={w} vals={VALS} size={chooseSize} />
  </>
);

export const Question: SceneComponent = ({ scene }) => {
  const d = L(scene, 2, 0);
  const marks = [L(scene, 1, 0.1), 12];
  return (
    <>
      <QBox marks={marks} />
      <Card x={140} y={530} w={960} start={d} size={48}>
        <div><Tex tex={`${gn(FL)}`} size={56} /> = greatest whole number <Tex tex="\le x" size={56} /></div>
        <div style={{ marginTop: 10 }}><Tex tex={`${gn('\\lfloor 2\\dfrac12 \\rfloor')}=2`} size={56} /></div>
      </Card>
      <MiniLine y={680} start={d} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const steps = ['find every x', 'count them'];
  const a = L(scene, 1, 0.05);
  return (
    <>
      <QBox />
      {steps.map((s, i) => {
        const st = L(scene, 0, 0.05 + 0.4 * i);
        return (
          <div key={s}>
            <Chip x={[420, 1080][i]} y={530} color={i === 1 ? PU : GN} size={56} solid start={st}>{i + 1}. {s}</Chip>
            {i === 0 && <Lbl x={950} y={536} w={80} size={56} color={C.muted} start={st + 6}>→</Lbl>}
          </div>
        );
      })}
      <Lbl x={140} y={655} w={1000} size={56} color={C.ink} start={a}>x: any real number</Lbl>
      <Lbl x={140} y={740} w={1100} size={56} start={wf(scene, 1, 'only')}><Tex tex={gn(FL)} size={56} />: a whole number</Lbl>
      <MiniLine y={740} start={wf(scene, 1, 'only')} />
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QBox size={52} x={80} y={200} w={1180} chooseY={530} chooseSize={64} />
    <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
  </>
);

// ============================================================ sol1-name
export const SolName: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const rowY = keys(f, [[l2 - 10, 470], [l2 + 10, 124]]);
  const r1 = win(f, l1, l2 - 4);
  return (
    <>
      <TexAt x={1000} y={170} w={1200} size={110} start={0} end={l1 + 10} tex={`${gn(FL)}=${gn('n')}`} />
      <Lbl x={1000} y={330} w={900} align="center" size={56} color={GN} start={L(scene, 0, 0.4)} end={l1 + 10}>n is a whole number</Lbl>
      <div style={{ position: 'absolute', left: 150, top: 150, width: 1700, textAlign: 'center', opacity: win(f, l1 + 10) * (1 - ease(f, l2 - 10, 8)) }}>
        <Tex tex={`x^2-8${gn('n')}+7=0`} size={80} />
      </div>
      <div style={{ position: 'absolute', left: 150, top: rowY, width: 1700, textAlign: 'center', opacity: win(f, L(scene, 1, 0.55)) }}>
        <Tex tex={`\\boxed{x^2=${pu(`8${gn('n')}-7`)}}`} size={r1 > 0 ? 80 - 16 * ease(f, l2 - 10, 20) : 80} />
      </div>
      <TexAt x={1000} y={340} w={1500} size={80} start={l2} tex={`x^2\\ge 0\\;\\Rightarrow\\;8n\\ge 7\\;\\Rightarrow\\;${gn('n\\ge 1')}`} />
      <Lbl x={1000} y={510} w={1300} align="center" size={48} color={C.muted} start={L(scene, 2, 0.6)}><Tex tex="\dfrac78" size={52} /> is below 1, so the first whole number is 1</Lbl>
    </>
  );
};

// ============================================================ sol1-window
export const SolWindow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 520, x1 = 1480, y = 300;
  const d0 = L(scene, 0, 0.45);
  const l3 = L(scene, 3, 0);
  return (
    <>
      <TopEq />
      <Svg>
        <g opacity={ease(f, d0, 10)}>
          <line x1={x0 - 120} y1={y} x2={x1 + 120} y2={y} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
          <line x1={x0} y1={y} x2={x1} y2={y} stroke={GN} strokeWidth={14} strokeLinecap="round" opacity={ease(f, d0 + 8, 18)} />
        </g>
        <Filled cx={x0} cy={y} r={20} o={ease(f, d0, 10)} />
        <Ring cx={x1} cy={y} r={20} o={ease(f, d0 + 20, 10)} />
      </Svg>
      <Lbl x={x0} y={y + 36} w={200} align="center" size={64} color={GN} start={d0}>n</Lbl>
      <Lbl x={x1} y={y + 36} w={300} align="center" size={64} color={GN} start={d0 + 20}>n + 1</Lbl>
      <TexAt x={1000} y={400} w={1200} size={72} start={L(scene, 0, 0.7)} tex={`${gn('n\\le x < n+1')}`} />
      <Chip x={668} y={520} color={C.primary} size={48} start={L(scene, 1, 0.1)} end={L(scene, 2, 0)}>n ≥ 1, so x is positive too</Chip>
      <TexAt x={1000} y={490} w={1500} size={72} start={L(scene, 2, 0.3)} tex={`${gn('n^2\\le x^2<(n+1)^2')}`} />
      <TexAt x={1000} y={585} w={1500} size={72} start={l3 + 14} tex={`${gn('n^2\\le')}${pu('8n-7')}${gn('<(n+1)^2')}`} />
      <Chip x={1500} y={594} color={PU} size={48} solid start={l3 + 40}>window</Chip>
      <div style={{ position: 'absolute', left: 505, top: 715, display: 'flex', gap: 100, fontSize: 52, fontWeight: 900, opacity: ease(f, l3 + 60, 14), transform: `translateX(${(1 - ease(f, l3 + 60, 14)) * 120}px)` }}>
        <span style={{ color: GN }}>n</span><Tex tex={pu('8n-7')} size={56} /><span style={{ color: GN }}>window</span><span style={{ color: C.muted }}>✓ / ✗</span>
      </div>
    </>
  );
};

// ============================================================ table (sol1-low, sol1-high, variant-solve)
export type Row = { n: number; val: number; lo: number; hi: number; ok: boolean };
export const mkRows = (c: number, ns: number[]): Row[] => ns.map((n) => ({ n, val: 8 * n - c, lo: n * n, hi: (n + 1) * (n + 1), ok: 8 * n - c >= n * n && 8 * n - c < (n + 1) * (n + 1) }));
const TY = 335, PITCH = 58;
/** Frames of one row: n, 8n - c, window, verdict (each on its word). */
export type Cue = [number, number, number, number];
export const SHOWN: Cue = [-100, -100, -100, -100];
export const Table: React.FC<{ rows: Row[]; cues: Cue[] }> = ({ rows, cues }) => (
  <>
    {rows.map((r, i) => {
      const y = TY + PITCH * i;
      const [cn, cv, cw, ck] = cues[i];
      return (
        <div key={r.n}>
          <Lbl x={240} y={y} w={120} align="center" size={48} color={GN} start={cn}>{r.n}</Lbl>
          <Lbl x={400} y={y} w={140} align="center" size={48} color={PU} start={cv}>{r.val}</Lbl>
          <Lbl x={640} y={y} w={300} align="center" size={48} color={GN} start={cw}>{r.lo} to {r.hi}</Lbl>
          <Mk x={850} y={y + 2} ok={r.ok} start={ck} />
        </div>
      );
    })}
  </>
);
export const Head: React.FC<{ c: number; start?: number }> = ({ c, start = -50 }) => (
  <>
    <Lbl x={240} y={268} w={120} align="center" size={48} color={GN} start={start}>n</Lbl>
    <TexAt x={400} y={256} w={200} size={52} start={start} tex={pu(`8n-${c}`)} />
    <Lbl x={640} y={268} w={300} align="center" size={48} color={GN} start={start}>window</Lbl>
    <div style={{ position: 'absolute', left: 170, top: 326, width: 800, height: 4, background: C.line }} />
  </>
);
export const WinLine: React.FC<{ c: number; y?: number; x?: number }> = ({ c, y = 190, x = 1000 }) => (
  <TexAt x={x} y={y} w={1000} size={56} start={-50} tex={`${gn('n^2\\le')}${pu(`8n-${c}`)}${gn('<(n+1)^2')}`} />
);

export const SolLow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = mkRows(7, [1, 2, 3, 4]);
  const cue = (i: number, n: string, v: string, w: string, k: string): Cue => [wf(scene, i, n), wf(scene, i, v), wf(scene, i, w), wf(scene, i, k)];
  const cues = [cue(0, 'one', 'is one', 'the window', 'one fits'), cue(1, 'two', 'nine', 'this window', 'before nine'), cue(3, 'three', 'seventeen', 'the window', 'too big'), cue(4, 'four', 'twenty five', 'the window', 'out again')];
  const xsq = wf(scene, 2, 'if x squared'), three = wf(scene, 2, 'three'), itsFloor = wf(scene, 2, 'its floor');
  const ends = [L(scene, 1, 0), L(scene, 3, 0), L(scene, 4, 0), NEVER];
  const SY = 440;
  return (
    <>
      <TopEq x={700} y={132} />
      <WinLine c={7} x={1480} y={138} />
      <Head c={7} />
      <Table rows={rows} cues={cues} />
      {rows.map((r, i) => (
        <Strip key={r.n} x={1330} y={SY} lo={r.lo} hi={r.hi} val={r.val} start={cues[i][2]} end={ends[i]} markAt={cues[i][2] + 16} valLabel={`8n − 7 = ${r.val}`} />
      ))}
      <TexAt x={1500} y={600} w={700} size={64} start={wf(scene, 0, 'is one')} end={L(scene, 1, 0)} tex="8-7=1" />
      <Card x={1120} y={555} w={750} start={xsq} end={L(scene, 3, 0)} size={44}>
        <div><Tex tex="x^2=9" size={56} /><span style={{ opacity: ease(f, three, 8) }}><Tex tex="\;\Rightarrow\; x=3" size={56} /></span></div>
        <div style={{ marginTop: 6, opacity: ease(f, itsFloor, 8) }}><Tex tex={`\\lfloor 3\\rfloor = 3,\\ ${rd('\\text{not }2')}`} size={56} /></div>
        <div style={{ fontSize: 48, color: C.muted, marginTop: 6, opacity: ease(f, three + 10, 8) }}>x = −3 is out, since n ≥ 1</div>
      </Card>
    </>
  );
};

export const SolHigh: SceneComponent = ({ scene }) => {
  const rows = mkRows(7, [1, 2, 3, 4, 5, 6, 7, 8]);
  const cue = (i: number, n: string, v: string, w: string, k: string): Cue => [wf(scene, i, n), wf(scene, i, v), wf(scene, i, w), wf(scene, i, k)];
  const cues = [SHOWN, SHOWN, SHOWN, SHOWN, cue(0, 'five', 'thirty three', 'between', 'back in'), cue(1, 'six', 'forty one', 'between', 'it fits'), cue(2, 'seven', 'forty nine', 'the window', 'it fits'), cue(3, 'eight', 'fifty seven', 'the window', 'too small')];
  const ends = [L(scene, 1, 0), L(scene, 2, 0), L(scene, 3, 0), NEVER];
  const SY = 440;
  return (
    <>
      <TopEq x={700} y={132} />
      <WinLine c={7} x={1480} y={138} />
      <Head c={7} />
      <Table rows={rows} cues={cues} />
      {rows.slice(4).map((r, i) => (
        <Strip key={r.n} x={1330} y={SY} lo={r.lo} hi={r.hi} val={r.val} start={cues[i + 4][2]} end={ends[i]} markAt={cues[i + 4][2] + 16} valLabel={`8n − 7 = ${r.val}`} />
      ))}
    </>
  );
};

// ============================================================ sol1-stop
export const SolStop: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0);
  return (
    <>
      <TopEq />
      <Lbl x={1000} y={266} w={1400} align="center" size={56} color={PU} start={0}>n → n + 1: 8n − 7 grows by 8</Lbl>
      <TexAt x={1000} y={350} w={1500} size={80} start={L(scene, 0, 0.4)} tex={`${pu('57')}\\to ${pu('65')}\\to ${pu('73')}`} />
      <Lbl x={1000} y={500} w={1400} align="center" size={56} color={GN} start={l1}>the window start jumps</Lbl>
      <TexAt x={1000} y={580} w={1500} size={80} start={l1 + 10} tex={`${gn('64')}\\to ${gn('81')}\\to ${gn('100')}`} />
      <Chip x={778} y={700} color={GN} size={48} start={wf(scene, 1, 'seventeen')}>+17</Chip>
      <Chip x={1026} y={700} color={GN} size={48} start={wf(scene, 1, 'even more')}>+19</Chip>
      <Chip x={1330} y={698} color={RD} size={52} solid start={wf(scene, 1, 'we never')}>no more matches</Chip>
    </>
  );
};
