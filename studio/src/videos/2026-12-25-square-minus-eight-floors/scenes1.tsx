import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Card, Chip, Chooser, Filled, GN, gn, Lbl, Mk, NEVER, PU, pu, rd, Ring, Strip, Svg, TexAt, TICK, TopEq, FL, win, keys, RD } from './parts';

const L = at;
export const EQ7 = `x^2-8${FL}+7=0`;
const VALS = ['98', '108', '116', '124', '132'];

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = ease(f, L(scene, 0, 0.55), 10); // middle x becomes the floor
  const flash = 1 - ease(f, L(scene, 0, 0.55) + 4, 18);
  const l1 = L(scene, 1, 0);
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 250, width: 1600, textAlign: 'center', opacity: 1 - sw }}>
        <Tex tex="x^2-8x+7=0" size={150} />
      </div>
      <div style={{ position: 'absolute', left: 160, top: 250, width: 1600, textAlign: 'center', opacity: sw, transform: `scale(${1 + 0.06 * flash})` }}>
        <Tex tex={`x^2-8${gn(FL)}+7=0`} size={150} />
      </div>
      <Chip x={760} y={500} color={PU} size={60} start={L(scene, 0, 0.1)} end={L(scene, 0, 0.55)}>2 solutions</Chip>
      <Chip x={540} y={560} color={C.muted} size={72} start={l1}>more?</Chip>
      <Chip x={1060} y={560} color={C.muted} size={72} start={l1}>fewer?</Chip>
    </>
  );
};

// ============================================================ question
export const QBox: React.FC<{ marks?: number[]; size?: number; y?: number; chooseY?: number }> = ({ marks = [NEVER, NEVER, NEVER], size = 46, y = 110, chooseY = 440 }) => (
  <>
    <div style={{ position: 'absolute', left: 300, top: y, width: 1380, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.45, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div>What is the <Mark on={marks[0]}>sum of the squares</Mark> of</div>
      <div><Mark on={marks[1]}>all real solutions</Mark> to the equation</div>
      <div><Mark on={marks[2]}><Tex tex={EQ7} size={size + 26} /></Mark></div>
    </div>
    <Chooser x={310} y={chooseY} w={1360} vals={VALS} />
  </>
);

export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const marks = [L(scene, 1, 0.4), L(scene, 1, 0.65), 12];
  const d = L(scene, 2, 0);
  const defI = ease(f, d, 10);
  const x0 = 1220, x1 = 1760, y = 740;
  const px = (v: number) => x0 + ((x1 - x0) * (v - 2)) / 1;
  return (
    <>
      <QBox marks={marks} chooseY={440} />
      <Card x={140} y={570} w={960} start={d} size={46}>
        <div><Tex tex={`${gn(FL)}`} size={56} /> = greatest whole number <Tex tex="\le x" size={52} /></div>
        <div style={{ marginTop: 10 }}><Tex tex={`${gn('\\lfloor 2\\tfrac12 \\rfloor')}=2`} size={56} /></div>
      </Card>
      <Svg>
        <g opacity={defI}>
          <line x1={x0 - 30} y1={y} x2={x1 + 30} y2={y} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
          <line x1={px(2)} y1={y - 12} x2={px(2)} y2={y + 12} stroke={C.muted} strokeWidth={5} />
          <line x1={px(3)} y1={y - 12} x2={px(3)} y2={y + 12} stroke={C.muted} strokeWidth={5} />
          <Filled cx={px(2)} cy={y} r={14} />
          <circle cx={px(2.5)} cy={y} r={14} fill={PU} stroke="#fff" strokeWidth={3} />
          <path d={`M${px(2.5) - 18} ${y - 52} Q${(px(2) + px(2.5)) / 2} ${y - 100} ${px(2) + 18} ${y - 52}`} stroke={GN} strokeWidth={6} fill="none" />
          <path d={`M${px(2) + 30} ${y - 62} l-18 12 l22 8`} stroke={GN} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Svg>
      <Lbl x={px(2)} y={y + 28} w={100} align="center" size={48} color={GN} start={d}>2</Lbl>
      <Lbl x={px(3)} y={y + 28} w={100} align="center" size={48} start={d}>3</Lbl>
      <Lbl x={px(2.5)} y={y - 150} w={260} align="center" size={44} color={PU} start={d}>2½</Lbl>
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const steps = ['find every x', 'square each', 'add'];
  const a = L(scene, 1, 0.1);
  return (
    <>
      {steps.map((s, i) => {
        const st = L(scene, 0, 0.05 + 0.3 * i);
        const xs = [250, 800, 1330][i];
        return (
          <div key={s}>
            <Chip x={xs} y={170} color={i === 1 ? PU : GN} size={56} solid start={st}>{i + 1}. {s}</Chip>
            {i < 2 && <Lbl x={i === 0 ? 712 : 1262} y={172} w={80} size={56} color={C.muted} start={st + 6}>→</Lbl>}
          </div>
        );
      })}
      <TexAt x={960} y={380} w={1500} size={120} start={a - 10} tex={`\\fcolorbox{${PU}}{white}{$x^2$}-8${FL}+7=0`} />
      <Lbl x={960} y={600} w={1300} align="center" size={64} color={PU} start={a}>need x², not x</Lbl>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QBox size={32} y={96} chooseY={318} />
    <Countdown scene={scene} seconds={5} x={1600} y={580} tick={TICK} />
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
      <TexAt x={1000} y={300} w={1500} size={80} start={l2} tex={`x^2\\ge 0\\;\\Rightarrow\\;8n\\ge 7\\;\\Rightarrow\\;${gn('n\\ge 1')}`} />
      <Lbl x={1000} y={450} w={1300} align="center" size={48} color={C.muted} start={L(scene, 2, 0.6)}><Tex tex="\dfrac78" size={52} /> is below 1, so the first whole number is 1</Lbl>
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
      <TexAt x={1000} y={410} w={1200} size={72} start={L(scene, 0, 0.7)} tex={`${gn('n\\le x < n+1')}`} />
      <Chip x={1290} y={424} color={C.primary} size={40} start={L(scene, 1, 0.1)} end={L(scene, 2, 0)}>n ≥ 1, so x is positive too</Chip>
      <TexAt x={1000} y={520} w={1500} size={72} start={L(scene, 2, 0.3)} tex={`${gn('n^2\\le x^2<(n+1)^2')}`} />
      <TexAt x={1000} y={640} w={1500} size={72} start={l3 + 14} tex={`${gn('n^2\\le')}${pu('8n-7')}${gn('<(n+1)^2')}`} />
      <Chip x={1570} y={650} color={PU} size={44} solid start={l3 + 40}>window</Chip>
      <div style={{ position: 'absolute', left: 280, top: 770, display: 'flex', gap: 100, fontSize: 52, fontWeight: 900, opacity: ease(f, l3 + 60, 14), transform: `translateX(${(1 - ease(f, l3 + 60, 14)) * 120}px)` }}>
        <span style={{ color: GN }}>n</span><Tex tex={pu('8n-7')} size={56} /><span style={{ color: GN }}>window</span><span style={{ color: C.muted }}>✓ / ✗</span>
      </div>
    </>
  );
};

// ============================================================ table (sol1-low, sol1-high, variant-solve)
export type Row = { n: number; val: number; lo: number; hi: number; ok: boolean };
export const mkRows = (c: number, ns: number[]): Row[] => ns.map((n) => ({ n, val: 8 * n - c, lo: n * n, hi: (n + 1) * (n + 1), ok: 8 * n - c >= n * n && 8 * n - c < (n + 1) * (n + 1) }));
const TY = 335, PITCH = 58;
export const Table: React.FC<{ rows: Row[]; cues: number[] }> = ({ rows, cues }) => (
  <>
    {rows.map((r, i) => {
      const y = TY + PITCH * i;
      const c0 = cues[i];
      return (
        <div key={r.n}>
          <Lbl x={240} y={y} w={120} align="center" size={48} color={GN} start={c0}>{r.n}</Lbl>
          <Lbl x={400} y={y} w={140} align="center" size={48} color={PU} start={c0 + 4}>{r.val}</Lbl>
          <Lbl x={640} y={y} w={300} align="center" size={48} color={GN} start={c0 + 14}>{r.lo} to {r.hi}</Lbl>
          <Mk x={850} y={y + 2} ok={r.ok} start={c0 + 26} />
        </div>
      );
    })}
  </>
);
export const Head: React.FC<{ c: number; start?: number }> = ({ c, start = -50 }) => (
  <>
    <Lbl x={240} y={268} w={120} align="center" size={48} color={GN} start={start}>n</Lbl>
    <TexAt x={400} y={266} w={200} size={52} start={start} tex={pu(`8n-${c}`)} />
    <Lbl x={640} y={268} w={300} align="center" size={48} color={GN} start={start}>window</Lbl>
    <div style={{ position: 'absolute', left: 170, top: 326, width: 800, height: 4, background: C.line }} />
  </>
);
export const WinLine: React.FC<{ c: number; y?: number; x?: number }> = ({ c, y = 190, x = 1000 }) => (
  <TexAt x={x} y={y} w={1000} size={56} start={-50} tex={`${gn('n^2\\le')}${pu(`8n-${c}`)}${gn('<(n+1)^2')}`} />
);

export const SolLow: SceneComponent = ({ scene }) => {
  const rows = mkRows(7, [1, 2, 3, 4]);
  const cues = [0, 1, 3, 4].map((i) => L(scene, i, 0.05));
  const ends = [L(scene, 1, 0), L(scene, 3, 0), L(scene, 4, 0), NEVER];
  const SY = 440;
  return (
    <>
      <TopEq x={700} y={132} />
      <WinLine c={7} x={1480} y={138} />
      <Head c={7} />
      <Table rows={rows} cues={cues} />
      {rows.map((r, i) => (
        <Strip key={r.n} x={1330} y={SY} lo={r.lo} hi={r.hi} val={r.val} start={cues[i]} end={ends[i]} markAt={cues[i] + 14} valLabel={`8n − 7 = ${r.val}`} />
      ))}
      <TexAt x={1500} y={600} w={700} size={64} start={L(scene, 0, 0.1)} end={L(scene, 1, 0)} tex="8-7=1" />
      <Card x={1130} y={565} w={760} start={L(scene, 2, 0.1)} end={L(scene, 3, 0)} size={44}>
        <div><Tex tex={`x^2=9\\Rightarrow x=3`} size={56} /></div>
        <div style={{ marginTop: 6 }}><Tex tex={`\\lfloor 3\\rfloor = 3,\\ ${rd('\\text{not }2')}`} size={56} /></div>
        <div style={{ fontSize: 40, color: C.muted, marginTop: 6 }}>x = −3 is out, since n ≥ 1</div>
      </Card>
    </>
  );
};

export const SolHigh: SceneComponent = ({ scene }) => {
  const rows = mkRows(7, [1, 2, 3, 4, 5, 6, 7, 8]);
  const cues = [-100, -100, -100, -100, ...[0, 1, 2, 3].map((i) => L(scene, i, 0.05))];
  const ends = [L(scene, 1, 0), L(scene, 2, 0), L(scene, 3, 0), NEVER];
  const SY = 440;
  return (
    <>
      <TopEq x={700} y={132} />
      <WinLine c={7} x={1480} y={138} />
      <Head c={7} />
      <Table rows={rows} cues={cues} />
      {rows.slice(4).map((r, i) => (
        <Strip key={r.n} x={1330} y={SY} lo={r.lo} hi={r.hi} val={r.val} start={cues[i + 4]} end={ends[i]} markAt={cues[i + 4] + 14} valLabel={`8n − 7 = ${r.val}`} />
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
      <Chip x={720} y={690} color={PU} size={48} start={L(scene, 1, 0.45)}>+17</Chip>
      <Chip x={1010} y={690} color={PU} size={48} start={L(scene, 1, 0.6)}>+19</Chip>
      <Chip x={1330} y={690} color={RD} size={52} solid start={L(scene, 1, 0.75)}>no more matches</Chip>
    </>
  );
};
