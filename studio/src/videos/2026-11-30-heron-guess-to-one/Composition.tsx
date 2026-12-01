import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { NUNITO } from '../../lib/fonts';

export const SLUG = '2026-11-30-heron-guess-to-one';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // hops
const OK = C.green;
const VIO = C.violet; // the big number k
const RED = C.red;
const GAPC = '#e8590c'; // gap brackets (red-orange)
const MET = '#8d9ab3';
const tN = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
const tOK = T`\;\textcolor{#21c45d}{\checkmark}`;
const tNO = T`\;\textcolor{#ef4343}{\times}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, end = INF, gap = 14,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translate(${center ? '-50%' : '0'}, -50%)`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Lab: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 10}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Pillx: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; r?: number }> = ({ x, y, w, h, start, end = INF, color = C.line, fill = '#fff', r = 28 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: r, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 4;

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};

// ---------- SVG bits ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080" fontFamily={NUNITO}>{children}</svg>
);

/** A hop: arc above the line from x1 to x2 (any direction), ending in a down arrowhead. */
const Hop: React.FC<{ x1: number; x2: number; y: number; start: number; h?: number; color?: string; end?: number; w?: number }> = ({ x1, x2, y, start, h, color = GRN, end = INF, w = 9 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const hh = h ?? Math.max(30, Math.min(180, Math.abs(x2 - x1) * 0.22));
  const p = ease(f, start, 22);
  const d = `M ${x1} ${y} C ${x1} ${y - hh * 1.33}, ${x2} ${y - hh * 1.33}, ${x2} ${y}`;
  return (
    <g opacity={1 - ease(f, end - 7, 7)}>
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      {p > 0.92 && <polygon points={`${x2},${y - 4} ${x2 - 12},${y - 26} ${x2 + 12},${y - 26}`} fill={color} />}
    </g>
  );
};

const Dot: React.FC<{ x: number; y: number; start: number; color?: string; r?: number; end?: number }> = ({ x, y, start, color = GRN, r = 16, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={x} cy={y} r={r * pop(f, start)} fill={color} stroke="#fff" strokeWidth={4} opacity={1 - ease(f, end - 7, 7)} />;
};

/** Axis with ticks. ticks: x positions. */
const Axis: React.FC<{ x0: number; x1: number; y: number; ticks: number[]; start?: number; end?: number }> = ({ x0, x1, y, ticks, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 20);
  return (
    <g opacity={1 - ease(f, end - 7, 7)}>
      <line x1={x0} x2={x0 + (x1 - x0) * p} y1={y} y2={y} stroke={MET} strokeWidth={8} strokeLinecap="round" />
      {ticks.map((t) => <line key={t} x1={t} x2={t} y1={y - 16} y2={y + 16} stroke={MET} strokeWidth={5} strokeLinecap="round" opacity={t <= x0 + (x1 - x0) * p ? 1 : 0} />)}
    </g>
  );
};

/** Gap bracket under the line from x1 to x2 at depth d. */
const Brace: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string }> = ({ x1, x2, y, start, end = INF, color = GAPC }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  const xm = x1 + (x2 - x1) * p;
  return (
    <g opacity={1 - ease(f, end - 7, 7)}>
      <path d={`M ${x1} ${y} v 18 H ${xm} v -18`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

// ---------- the question card ----------
const RULE = T`a_{n+1}=\dfrac{a_n^2+1}{2a_n}`;
const GOAL = T`a_n<1+10^{-10}`;
const CH: [string, string][] = [['A', '5'], ['B', '6'], ['C', '7'], ['D', '22'], ['E', '35']];

const Chips: React.FC<{ x: number; y: number; size: number; w: number; gap: number; cues?: number[]; glowEnd?: number; pick?: number; pickAt?: number; start?: number }> = ({ x, y, size, w, gap, cues = [], glowEnd = INF, pick = -1, pickAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, start, 10) }}>
      {CH.map(([l, v], i) => {
        const nxt = i + 1 < cues.length ? cues[i + 1] : glowEnd;
        const on = cues[i] !== undefined && f >= cues[i] && f < nxt ? 1 : 0;
        const p = cues[i] === undefined ? 0 : pop(f, cues[i]);
        const win = i === pick && f >= pickAt;
        return (
          <div key={l} style={{ width: w, boxSizing: 'border-box', textAlign: 'center', background: win ? OK : '#fff', color: win ? '#fff' : C.ink, border: `5px solid ${win ? OK : on ? VIO : C.line}`, borderRadius: 22, padding: '8px 0', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${on ? 1 + 0.08 * Math.min(1, p) : win ? 1.08 : 1})`, boxShadow: on ? `0 0 28px ${VIO}66` : '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ fontSize: size * 0.62, marginRight: 14, opacity: 0.7 }}>{l}</span>{v}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; ruleAt?: number; goalMark?: number; start?: number }> = ({ x = 60, y, w, sz, goalMark = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', gap: 6, ...fadeUp(f, start, 8) }}>
      <div style={{ whiteSpace: 'nowrap' }}><Tex tex={T`a_1=2,\qquad ${RULE}`} size={sz} /></div>
      <div style={{ whiteSpace: 'nowrap', fontSize: sz * 0.74, fontWeight: 700 }}>
        smallest <i>n</i> with{' '}
        {goalMark >= INF ? <Tex tex={GOAL} size={sz * 0.84} /> : <Mark on={goalMark}><Tex tex={GOAL} size={sz * 0.84} /></Mark>}
        <span style={{ fontWeight: 900 }}> ?</span>
      </div>
    </div>
  );
};

// ---------- 0.5 -> 2 scale line (intro + asked) ----------
const X5 = (v: number) => 150 + (v - 0.5) * 600;
const FR: React.FC<{ s: string; size?: number; color?: string }> = ({ s, size = 54, color }) => <span style={{ fontSize: size, fontWeight: 800, color }}>{s}</span>;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L1 = 86; // frames into the single hook line ("...averages guesses." ends about here)
  const y = 500;
  return (
    <>
      <Svg>
        <Axis x0={100} x1={1450} y={y} ticks={[X5(0.5), X5(1), X5(2)]} start={0} />
        <Dot x={X5(2)} y={y} start={14} />
        <Hop x1={X5(2)} x2={X5(1.25)} y={y} start={L1} h={170} />
        <Dot x={X5(1.25)} y={y} start={L1 + 16} />
        <Hop x1={X5(1.25)} x2={X5(1.025)} y={y} start={L1 + 34} h={60} />
        <Dot x={X5(1.025)} y={y} start={L1 + 50} />
      </Svg>
      <Lab x={X5(0.5)} y={y + 30} start={10}><FR s="1/2" /></Lab>
      <Lab x={X5(1)} y={y + 30} start={10}><FR s="1" size={58} /></Lab>
      <Lab x={X5(2)} y={y + 30} start={20}><FR s="2" size={58} /></Lab>
      <Lab x={X5(1.25) + 40} y={y + 30} start={L1 + 20} color={GRN}><FR s="5/4" /></Lab>
      <Lab x={X5(1.025) + 60} y={y + 100} start={L1 + 54} color={GRN}><FR s="41/40" /></Lab>
      <Lab x={X5(2)} y={y + 100} start={22} size={50} color={C.muted}>Heron, ~2000 years ago</Lab>
      <Pillx x={960} y={240} start={60} color={GRN} size={58}>average your guesses</Pillx>
      <Pillx x={330} y={y + 190} start={L1 + 62} color={VIO} size={62}>how fast?</Pillx>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const a3 = at(scene, 3);
  const cues = [a3 + 0, a3 + 82, a3 + 117, a3 + 177, a3 + 303];
  return (
    <>
      <QCard y={150} w={1800} sz={92} goalMark={at(scene, 2, 0.5)} />
      <Chips x={150} y={680} size={80} w={300} gap={30} cues={cues} glowEnd={a3 + 361} start={2} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const y = 560;
  return (
    <>
      <Eq x={960} y={190} center size={80} parts={[[T`\dfrac{a^2+1}{2a}`, 0], [T`=\dfrac{a+\frac{1}{a}}{2}`, at(scene, 0, 0.62)]]} gap={6} />
      <Svg>
        <Axis x0={100} x1={1450} y={y} ticks={[X5(0.5), X5(1), X5(2)]} start={L1 - 4} />
        <Dot x={X5(2)} y={y} start={L1 + 8} color={MET} />
        <Dot x={X5(0.5)} y={y} start={L1 + 14} color={MET} />
        <Dot x={X5(1.25)} y={y} start={at(scene, 1, 0.5)} />
        <Brace x1={X5(1)} x2={X5(1.25)} y={y + 100} start={L2 + 6} />
      </Svg>
      <Lab x={X5(0.5)} y={y + 30} start={L1}><FR s="1/2" /></Lab>
      <Lab x={X5(1)} y={y + 30} start={L1}><FR s="1" size={58} /></Lab>
      <Lab x={X5(2)} y={y + 30} start={L1 + 6}><FR s="2" size={58} /></Lab>
      <Lab x={X5(1.25) + 40} y={y + 30} start={at(scene, 1, 0.5)} color={GRN}><FR s="5/4" /></Lab>
      <Pillx x={X5(1.25) + 160} y={y - 130} start={at(scene, 1, 0.45)} color={GRN} size={52} soft>average = midpoint</Pillx>
      <Lab x={X5(1.12)} y={y + 135} start={L2 + 14} size={52} color={GAPC}>gap</Lab>
      <Eq x={960} y={795} center size={64} parts={[[T`\text{gap}<10^{-10}`, L2 + 30]]} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={150} w={1240} sz={72} />
    <Chips x={80} y={560} size={56} w={220} gap={20} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: list ----------
const RY = [190, 365, 540, 715];
const List: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const rows: [number, string, number, string, number][] = [
    [RY[0], T`a_1=2`, L(0, 0.55), T`=\dfrac{${tN('3')}+1}{${tN('3')}-1}`, L(6, 0.8)],
    [RY[1], T`a_2=\dfrac54`, L(1, 0.5), T`=\dfrac{10}{8}=\dfrac{${tN('9')}+1}{${tN('9')}-1}`, L(4, 0.35)],
    [RY[2], T`a_3=\dfrac{41}{40}`, L(1, 0.85), T`=\dfrac{82}{80}=\dfrac{${tN('81')}+1}{${tN('81')}-1}`, L(4, 0.8)],
    [RY[3], T`a_4=\dfrac{3281}{3280}`, L(2, 0.2), T`=\dfrac{6562}{6560}=\dfrac{${tN('6561')}+1}{${tN('6561')}-1}`, L(5, 0.6)],
  ];
  return (
    <>
      {rows.map(([y, base, bs, ext, es], i) => (
        <Eq key={i} x={170} y={y} size={52} parts={[[base, bs], [ext, es]]} gap={4} />
      ))}
      <Pillx x={1500} y={440} start={L(3, 0.35)} color="#f59f0a" size={52}>double top and bottom</Pillx>
      <Pillx x={1500} y={280} start={L(3, 0)} color={C.muted} size={52} soft>these look random</Pillx>
    </>
  );
};

// ---------- solution 1: pattern ----------
const NX = [250, 650, 1050, 1450];
const Pattern: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const L2 = L(2), L3 = L(3), L4 = L(4);
  const vals = ['3', '9', '81', '6561'];
  return (
    <>
      <Win from={0} to={L2}>
        {vals.map((v, k) => {
          const s = L(0, 0.35 + 0.16 * k);
          return (
            <div key={v} style={{ position: 'absolute', left: NX[k], top: 250, minWidth: 170, height: 130, padding: '0 36px', boxSizing: 'border-box', borderRadius: 26, background: 'rgba(123,97,255,0.14)', border: `6px solid ${VIO}`, color: VIO, fontSize: 76, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s, 8), transform: `translateX(-50%) scale(${Math.min(1.05, pop(f, s))})` }}>{v}</div>
          );
        })}
        {[0, 1, 2].map((k) => {
          const s = L(1, 0.05 + 0.17 * k);
          return (
            <div key={k}>
              <Lab x={(NX[k] + NX[k + 1]) / 2} y={262} start={s} size={90} color={VIO}>→</Lab>
              <Lab x={(NX[k] + NX[k + 1]) / 2} y={196} start={s + 4} size={60} color={VIO} weight={900}><Tex tex={T`{}^{2}`} size={84} color={VIO} /></Lab>
            </div>
          );
        })}
        <Pillx x={960} y={470} start={L(1, 0.5)} color={VIO} size={64}>k = the big number</Pillx>
      </Win>
      <Win from={L2} to={L3}>
        <Eq x={960} y={400} center size={130} parts={[[T`a=\dfrac{${tN('k')}+1}{${tN('k')}-1}`, L2 + 6]]} />
      </Win>
      <Win from={L3} to={L4}>
        <Eq x={960} y={130} center size={50} parts={[[T`a=\dfrac{${tN('k')}+1}{${tN('k')}-1}`, L3]]} />
        <Eq x={960} y={290} center size={50} parts={[[T`a^2+1=\dfrac{(${tN('k')}+1)^2+(${tN('k')}-1)^2}{(${tN('k')}-1)^2}`, L3 + 8]]} />
        <Eq x={960} y={450} center size={50} parts={[[T`=\dfrac{2${tN('k')}^2+2}{(${tN('k')}-1)^2}=\dfrac{2(${tN('k')}^2+1)}{(${tN('k')}-1)^2}`, L3 + 55]]} />
        <Eq x={960} y={595} center size={50} parts={[[T`2a=\dfrac{2(${tN('k')}+1)}{${tN('k')}-1}`, L3 + 100]]} />
        <Eq x={960} y={750} center size={58} parts={[[T`\dfrac{a^2+1}{2a}=\dfrac{${tN('k')}^2+1}{${tN('k')}^2-1}`, L3 + 140]]} />
      </Win>
      <Win from={L4} to={INF}>
        <Eq x={960} y={190} center size={100} parts={[[T`${tN('k')}\to${tN('k')}^2`, L4 + 4]]} />
        <Eq x={960} y={420} center size={60} parts={[[T`a-1=\dfrac{${tN('k')}+1}{${tN('k')}-1}-\dfrac{${tN('k')}-1}{${tN('k')}-1}`, L4 + 70]]} />
        <Eq x={960} y={660} center size={86} parts={[[T`=\dfrac{2}{${tN('k')}-1}`, L4 + 120]]} />
      </Win>
    </>
  );
};

// ---------- solution 1: count (log ladder) ----------
const LOGN = [Math.log10(3), Math.log10(9), Math.log10(81), Math.log10(6561), 16 * Math.log10(3), 32 * Math.log10(3)];
const BASE = 790, PERDEC = 40, BX = (k: number) => 1050 + 130 * k, BW = 100;
const Count: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const thr = BASE - Math.log10(2e10) * PERDEC;
  const starts = [L(1, 0.0), L(1, 0.1), L(1, 0.2), L(1, 0.3), L(1, 0.45), L(2, 0.1)];
  const nums = [0, 1, 2, 3, 4, 5].map((k) => L(3, 0.05 + 0.15 * k));
  const labs = ['3', '9', '81', '6561', T`3^{16}`, T`3^{32}`];
  const end = lineEnd(scene, 5);
  return (
    <>
      <Eq x={60} y={200} size={54} parts={[[T`\dfrac{2}{${tN('k')}-1}<\dfrac{1}{10^{10}}`, 0]]} />
      <Eq x={60} y={350} size={54} parts={[[T`${tN('k')}-1>2\times10^{10}`, L(0, 0.55)]]} />
      <Eq x={60} y={450} size={54} parts={[[T`3^{16}\approx 43\text{ million}`, L(1, 0.4)], [tNO, L(1, 0.6)]]} />
      <Eq x={60} y={550} size={54} parts={[[T`3^{32}\approx 1.85\times10^{15}`, L(2, 0.35)], [tOK, L(2, 0.7)]]} />
      <Svg>
        <line x1={1030} x2={1860} y1={BASE} y2={BASE} stroke={MET} strokeWidth={6} strokeLinecap="round" />
        {LOGN.map((lg, k) => {
          const p = ease(f, starts[k], 18);
          const h = lg * PERDEC * p;
          const col = k === 4 && f >= L(1, 0.6) ? RED : k === 5 && f >= L(2, 0.7) ? OK : VIO;
          return <rect key={k} x={BX(k)} y={BASE - h} width={BW} height={h} rx={10} fill={col} opacity={0.88} />;
        })}
        {f >= L(0, 0.6) && (
          <g opacity={ease(f, L(0, 0.6), 12)}>
            <line x1={1030} x2={1860} y1={thr} y2={thr} stroke={GAPC} strokeWidth={6} strokeDasharray="18 12" />
          </g>
        )}
      </Svg>
      <Lab x={1190} y={thr - 66} start={L(0, 0.6)} size={48} color={GAPC}>20 billion</Lab>
      {labs.map((t, k) => (
        <Lab key={k} x={BX(k) + BW / 2} y={BASE - LOGN[k] * PERDEC - 62} start={starts[k] + 14} size={48} color={VIO}><Tex tex={t} size={48} /></Lab>
      ))}
      {nums.map((s, k) => (
        <Lab key={k} x={BX(k) + BW / 2} y={BASE + 18} start={s} size={52} color={k === 5 && f >= L(4) ? OK : C.ink}>{k + 1}</Lab>
      ))}
      <Win from={L(5)} to={INF}>
        <Badge x={640} y={700} value="6" start={L(5)} />
        <Confetti x={640} y={700} start={L(5)} seed={6} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: rule ----------
const Rule2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={960} y={150} center size={60} parts={[[T`\text{gap}=a-1`, L(0, 0.3)]]} />
      <Eq x={960} y={320} center size={58} parts={[[T`a_{n+1}-1=\dfrac{a^2+1}{2a}-1=\dfrac{a^2+1-2a}{2a}`, L(1, 0.2)]]} />
      <Eq x={560} y={510} center size={64} parts={[[T`=\dfrac{(a-1)^2}{2a}`, L(2, 0.15)]]} />
      <Eq x={1340} y={510} center size={54} parts={[[T`\text{new gap}=\dfrac{(\text{old gap})^2}{2a}`, L(2, 0.65)]]} />
      <Eq x={960} y={740} center size={54} parts={[[T`a>1\ \Rightarrow\ \text{new gap}<\dfrac{(\text{old gap})^2}{2}`, L(3, 0.2)]]} />
    </>
  );
};

// ---------- solution 2: gaps ----------
const X1 = (v: number) => 200 + (v - 1) * 900;
const LCX = 380, LCY = 590, LR = 170, LHALF = 130;
const Gaps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const y = 300;
  const W = f < L(1) ? 0.05 : f < L(2, 0.35) ? 0.0005 : 0.0000001;
  const wLab = W === 0.05 ? T`1\to1.05` : W === 0.0005 ? T`1\to1.0005` : T`1\to1+10^{-7}`;
  const lx = (v: number) => LCX - LHALF + ((v - 1) / W) * 2 * LHALF;
  const a3 = 1 + 1 / 40, a4 = 1 + 1 / 3280, a5 = 1 + 1 / 21523360;
  const inWin = (v: number) => (v - 1) / W <= 1.02;
  const lensAt = L(0, 0.55);
  const lp = ease(f, lensAt, 14);
  return (
    <>
      <Svg>
        <Axis x0={120} x1={1180} y={y} ticks={[X1(1), X1(2)]} start={0} />
        <Dot x={X1(2)} y={y} start={10} />
        <Hop x1={X1(2)} x2={X1(1.25)} y={y} start={L(0, 0.35)} h={150} />
        <Dot x={X1(1.25)} y={y} start={L(0, 0.35) + 16} />
        <Hop x1={X1(1.25)} x2={X1(a3)} y={y} start={L(0, 0.55)} h={60} />
        <Dot x={X1(a3)} y={y} start={L(0, 0.55) + 16} />
        <Dot x={X1(a4)} y={y} start={L(0, 0.78)} r={11} />
        <Brace x1={X1(1)} x2={X1(1.25)} y={y + 90} start={L(0, 0.35) + 18} end={L(0, 0.55)} />
        <Brace x1={X1(1)} x2={X1(a3)} y={y + 90} start={L(0, 0.55) + 18} end={L(0, 0.78)} />
        {f >= lensAt && (
          <g opacity={lp}>
            <line x1={X1(1)} y1={y + 20} x2={LCX - LR * 0.55} y2={LCY - LR * 0.84} stroke={MET} strokeWidth={4} strokeDasharray="8 8" />
            <circle cx={LCX} cy={LCY} r={LR} fill="#fff" stroke={VIO} strokeWidth={9} />
            <line x1={LCX - LHALF} x2={LCX + LHALF + 20} y1={LCY} y2={LCY} stroke={MET} strokeWidth={6} strokeLinecap="round" />
            <line x1={LCX - LHALF} x2={LCX - LHALF} y1={LCY - 20} y2={LCY + 20} stroke={MET} strokeWidth={6} />
            {inWin(a3) && <circle cx={lx(a3)} cy={LCY} r={13} fill={GRN} />}
            {inWin(a4) && f >= L(0, 0.78) && <circle cx={lx(a4)} cy={LCY} r={13} fill={GRN} />}
            {inWin(a5) && f >= L(2, 0.35) && <circle cx={lx(a5)} cy={LCY} r={13} fill={RED} />}
          </g>
        )}
      </Svg>
      <Lab x={X1(1)} y={y + 24} start={4}><FR s="1" size={52} /></Lab>
      <Lab x={X1(2)} y={y + 24} start={10}><FR s="2" size={52} /></Lab>
      <Lab x={X1(1.25)} y={y + 24} start={L(0, 0.4)} color={GRN}><FR s="5/4" size={48} /></Lab>
      <Lab x={X1(a3) - 20} y={y - 150} start={L(0, 0.6)} color={GRN}><FR s="41/40" size={48} /></Lab>
      <Lab x={X1(1.12)} y={y + 124} start={L(0, 0.4)} end={L(0, 0.55)} size={46} color={GAPC}>gap</Lab>
      <Lab x={LCX + 190} y={LCY - LR - 50} start={lensAt + 8} size={48} color={VIO}>zoom lens</Lab>
      {f >= lensAt && (
        <div key={wLab} style={{ position: 'absolute', left: LCX, top: LCY + LR + 12, transform: 'translateX(-50%)', opacity: ease(f, lensAt + 8, 8), whiteSpace: 'nowrap' }}>
          <Tex tex={wLab} size={48} color={VIO} />
        </div>
      )}
      {f >= L(0, 0.78) && W === 0.05 && (
        <Lab x={LCX} y={LCY + 22} start={L(0, 0.78)} color={C.muted}><FR s="3281/3280" size={48} color={C.muted} /></Lab>
      )}
      <Win from={L(0, 0.05)} to={L(1)}>
        {[T`\text{gap}_1=1`, T`\text{gap}_2=\dfrac14`, T`\text{gap}_3=\dfrac1{40}`, T`\text{gap}_4=\dfrac1{3280}`].map((t, k) => (
          <Eq key={k} x={1280} y={190 + 165 * k} size={56} parts={[[t, L(0, 0.15 + 0.2 * k)]]} />
        ))}
      </Win>
      <Win from={L(1)} to={L(3)}>
        <Eq x={1240} y={180} size={48} parts={[[T`\text{gap}_5=\dfrac{(1/3280)^2}{2a_4}`, L(1, 0.1)]]} />
        <Eq x={1240} y={295} size={48} parts={[[T`a_4=3281/3280`, L(1, 0.5)]]} />
        <Eq x={1240} y={415} size={48} parts={[[T`\text{gap}_5=\dfrac{1}{21{,}523{,}360}`, L(2, 0.1)]]} />
        <Eq x={1240} y={540} size={48} parts={[[T`\approx\dfrac{1}{21\text{ million}}`, L(2, 0.3)]]} />
        <Eq x={1240} y={675} size={52} parts={[[T`>10^{-10}${tNO}`, L(2, 0.55)]]} />
        <Pillx x={1620} y={740} start={L(2, 0.7)} color={RED} size={54}>term 5 fails</Pillx>
      </Win>
      <Win from={L(3)} to={L(5)}>
        <Eq x={1240} y={190} size={48} parts={[[T`\text{gap}_5<\dfrac{1}{20{,}000{,}000}`, L(3, 0.1)]]} />
        <Eq x={1240} y={390} size={46} parts={[[T`\text{gap}_6<\dfrac{(1/20{,}000{,}000)^2}{2}`, L(4, 0.1)]]} />
        <Eq x={1240} y={600} size={48} parts={[[T`=\dfrac{1}{800\text{ trillion}}${tOK}`, L(4, 0.55)]]} />
      </Win>
      <Win from={L(5)} to={L(6)}>
        <Eq x={1560} y={190} center size={60} parts={[[T`\text{gap}_6<10^{-10}`, L(5, 0.05)]]} />
        <Badge x={1560} y={470} value="6" start={lineEnd(scene, 5) - 4} />
      </Win>
      <Win from={L(6)} to={INF}>
        <Box x={1240} y={170} w={620} h={440} start={L(6)} color={VIO} />
        <Lab x={1550} y={210} start={L(6, 0.1)} size={54} color={VIO}>Pick this one when</Lab>
        <Lab x={1550} y={310} start={L(6, 0.3)} size={50}>you only care how</Lab>
        <Lab x={1550} y={380} start={L(6, 0.3)} size={50}>close you are,</Lab>
        <Lab x={1550} y={450} start={L(6, 0.5)} size={50}>not the exact fractions</Lab>
      </Win>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ from: number; to: number; title: React.ReactNode; children: React.ReactNode }> = ({ from, to, title, children }) => (
  <Win from={from} to={to}>
    <Box x={110} y={135} w={1700} h={690} start={from} color={RED} />
    <Lab x={960} y={160} start={from + 4} size={58} color={RED} weight={900}>{title}</Lab>
    {children}
  </Win>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const lad = ['9', '81', '6561', T`3^{16}`, T`3^{32}`];
  const lx = (k: number) => 260 + k * 350;
  const gs = [T`\dfrac14`, T`\dfrac1{16}`, T`\dfrac1{256}`, T`\dfrac1{65536}`];
  const hv = [2, 1.5, 1.25, 1.125, 1.0625];
  const hx = (q: number) => 300 + (q - 1) * 1200;
  return (
    <>
      <TrapCard from={0} to={L(1)} title={<>Choice <b>A</b> · start k = 9 instead of 3</>}>
        {lad.map((t, k) => (
          <div key={k}>
            <Box x={lx(k) - 100} y={320} w={200} h={120} start={L(0, 0.15 + 0.12 * k)} color={VIO} fill="rgba(123,97,255,0.14)" r={24} />
            <Eq x={lx(k)} y={380} center size={60} color={VIO} parts={[[t, L(0, 0.17 + 0.12 * k)]]} />
            <Lab x={lx(k)} y={460} start={L(0, 0.2 + 0.12 * k)} size={52} color={C.muted}>term {k + 1}</Lab>
            {k < 4 && <Lab x={lx(k) + 175} y={335} start={L(0, 0.2 + 0.12 * k)} size={64} color={VIO}>→</Lab>}
          </div>
        ))}
        <Pillx x={960} y={600} start={L(0, 0.8)} color={RED} size={56}>one term short: off by one</Pillx>
      </TrapCard>
      <TrapCard from={L(1)} to={L(4)} title={<>Choice <b>C</b> · square the gap, no ÷ 2a</>}>
        {gs.map((t, k) => (
          <div key={k}>
            <Eq x={lx(k) + 80} y={335} center size={64} parts={[[t, L(2, 0.1 + 0.2 * k)]]} />
            <Lab x={lx(k) + 80} y={440} start={L(2, 0.12 + 0.2 * k)} size={50} color={C.muted}>term {k + 2}</Lab>
            {k < 3 && <Lab x={lx(k) + 255} y={310} start={L(2, 0.2 + 0.2 * k)} size={60} color={RED}>→</Lab>}
          </div>
        ))}
        <Lab x={960} y={420} start={L(1, 0.2)} end={L(2)} size={60} color={C.muted}>gap² only</Lab>
        <Eq x={960} y={575} center size={54} parts={[[T`\text{term 6: }\approx\dfrac{1}{4{,}294{,}967{,}296}>10^{-10}${tNO}`, L(3, 0.25)]]} />
        <Pillx x={960} y={690} start={L(3, 0.7)} color={RED} size={54}>so you would say term 7</Pillx>
      </TrapCard>
      <TrapCard from={L(4)} to={L(5)} title={<>Choice <b>D</b> · k tripled each step</>}>
        <Eq x={960} y={290} center size={80} parts={[[T`${tN('k')}=3^n`, L(4, 0.2)]]} />
        <Eq x={960} y={440} center size={64} parts={[[T`3^{21}\approx1.05\times10^{10}`, L(4, 0.45)], [T`<2\times10^{10}${tNO}`, L(4, 0.55)]]} />
        <Eq x={960} y={550} center size={64} parts={[[T`3^{22}\approx3.1\times10^{10}${tOK}`, L(4, 0.7)]]} />
        <Pillx x={960} y={660} start={L(4, 0.82)} color={RED} size={54}>so you would say 22</Pillx>
      </TrapCard>
      <TrapCard from={L(5)} to={INF} title={<>Choice <b>E</b> · gap halved each step</>}>
        <Svg>
          <Axis x0={200} x1={1700} y={480} ticks={[300, 1500]} start={L(5, 0.05)} />
          {hv.map((v, k) => (
            <g key={k}>
              <Dot x={hx(v)} y={480} start={L(5, 0.12 + 0.14 * k)} r={13} />
              {k < 4 && <Hop x1={hx(v)} x2={hx(hv[k + 1])} y={480} start={L(5, 0.14 + 0.14 * k)} h={Math.max(24, (v - hv[k + 1]) * 1200 * 0.2)} color={RED} w={7} />}
            </g>
          ))}
        </Svg>
        <Eq x={960} y={270} center size={60} parts={[[T`\text{gaps: }1,\ \dfrac12,\ \dfrac14,\ \dfrac18,\ \dots`, L(5, 0.1)]]} />
        <Eq x={960} y={590} center size={64} parts={[[T`2^{34}\approx1.7\times10^{10}`, L(5, 0.55)], [T`\Rightarrow\text{ term }35`, L(5, 0.7)]]} />
        <Pillx x={960} y={680} start={L(5, 0.8)} color={RED} size={54}>far too slow</Pillx>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ y: number; w: number; sz: number; goalMark?: number }> = ({ y, w, sz, goalMark = INF }) => {
  const f = useCurrentFrame();
  const g = <Tex tex={T`a_n<1+\dfrac{1}{1000}`} size={sz * 0.84} />;
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', gap: 6, ...fadeUp(f, 0, 8) }}>
      <div style={{ whiteSpace: 'nowrap' }}><Tex tex={T`a_1=3,\qquad ${RULE}`} size={sz} /></div>
      <div style={{ whiteSpace: 'nowrap', fontSize: sz * 0.74, fontWeight: 700 }}>
        smallest <i>n</i> with{' '}
        {goalMark >= INF ? g : <Mark on={goalMark}>{g}</Mark>}
        <span style={{ fontWeight: 900 }}> ?</span>
      </div>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Pillx x={260} y={140} start={0} color={GRN} size={60}>Your turn!</Pillx>
    <VCard y={250} w={1800} sz={80} goalMark={at(scene, 1, 0.5)} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Pillx x={260} y={140} start={0} color={GRN} size={56}>Your turn!</Pillx>
    <VCard y={250} w={1240} sz={60} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const vals = ['2', '4', '16', '256', '65536'];
  const cx = (k: number) => [280, 590, 910, 1250, 1650][k];
  const bw = (k: number) => [200, 200, 220, 240, 300][k];
  const mid = (k: number) => (cx(k) + bw(k) / 2 + cx(k + 1) - bw(k + 1) / 2) / 2;
  const end = lineEnd(scene, 5);
  return (
    <>
      <Eq x={960} y={170} center size={58} parts={[[T`3=\dfrac{${tN('2')}+1}{${tN('2')}-1}`, L(0, 0.3)], [T`\Rightarrow\ ${tN('k')}\text{ starts at }${tN('2')}`, L(0, 0.7)]]} />
      {vals.map((v, k) => {
        const s = L(1, 0.12 + 0.15 * k);
        const bad = k === 3 && f >= L(3, 0.3), good = k === 4 && f >= L(3, 0.7);
        const col = bad ? RED : good ? OK : VIO;
        return (
          <div key={v}>
            <Box x={cx(k) - bw(k) / 2} y={330} w={bw(k)} h={110} start={s} color={col} fill={bad ? 'rgba(239,67,67,0.10)' : good ? 'rgba(33,196,93,0.12)' : 'rgba(123,97,255,0.14)'} r={24} />
            <Lab x={cx(k)} y={350} start={s + 2} size={60} color={col} weight={900}>{v}</Lab>
            {k < 4 && <Lab x={mid(k)} y={334} start={s + 6} size={64} color={VIO}>→</Lab>}
            {k < 4 && <Lab x={mid(k)} y={262} start={s + 8} size={48} color={VIO} weight={900}><Tex tex={T`{}^{2}`} size={80} color={VIO} /></Lab>}
            <Lab x={cx(k)} y={262} start={L(4, 0.1 + 0.14 * k)} size={46} color={C.muted}>{k + 1}</Lab>
          </div>
        );
      })}
      {[3, 4].map((k) => (
        <Lab key={k} x={cx(k)} y={455} start={L(3, k === 3 ? 0.2 : 0.6)} size={48} color={C.muted}>k − 1</Lab>
      ))}
      <Eq x={cx(3)} y={540} center size={56} parts={[[T`255${tNO}`, L(3, 0.3)]]} />
      <Eq x={cx(4)} y={540} center size={56} parts={[[T`65535${tOK}`, L(3, 0.7)]]} />
      <Eq x={900} y={680} center size={56} parts={[[T`\dfrac{2}{${tN('k')}-1}<\dfrac{1}{1000}\ \Rightarrow\ ${tN('k')}-1>2000`, L(2, 0.2)]]} />
      <Win from={L(5)} to={INF}>
        <Badge x={1620} y={740} value="5" start={end - 2} />
        <Confetti x={1620} y={740} start={end - 2} seed={5} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Box x={460} y={130} w={1000} h={380} start={4} color={VIO} />
      <Eq x={960} y={320} center size={110} parts={[[T`a=\dfrac{${tN('k')}+1}{${tN('k')}-1}`, L(0, 0.2)]]} />
      <Eq x={960} y={595} center size={90} parts={[[T`${tN('k')}\to${tN('k')}^2`, L(1, 0.1)]]} />
      <Eq x={960} y={740} center size={50} parts={[[T`\text{gap above 1: }1,\ \dfrac14,\ \dfrac1{40},\ \dfrac1{3280},\ \dots`, L(1, 0.5)]]} />
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-list': List,
  'sol1-pattern': Pattern,
  'sol1-count': Count,
  'sol2-rule': Rule2,
  'sol2-gaps': Gaps,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hops crowding into 1. No answer, no choices.
export const Thumb: React.FC = () => {
  const px = (v: number) => 50 + (v - 1) * 570;
  const y = 400;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="s">It&apos;s <span style={{ color: RED }}>7</span>?</span>]}>
      <div style={{ position: 'relative', width: 670, height: 580 }}>
        <div style={{ position: 'absolute', left: 0, top: 20, width: 670, textAlign: 'center' }}><Tex tex={RULE} size={64} /></div>
        <svg width={670} height={580} viewBox="0 0 670 580" style={{ position: 'absolute', left: 0, top: 0 }} fontFamily={NUNITO}>
          <line x1={20} x2={650} y1={y} y2={y} stroke={MET} strokeWidth={9} strokeLinecap="round" />
          <line x1={px(1)} x2={px(1)} y1={y - 20} y2={y + 20} stroke={MET} strokeWidth={6} />
          <line x1={px(2)} x2={px(2)} y1={y - 20} y2={y + 20} stroke={MET} strokeWidth={6} />
          <path d={`M ${px(2)} ${y} C ${px(2)} ${y - 190}, ${px(1.25)} ${y - 190}, ${px(1.25)} ${y}`} fill="none" stroke={GRN} strokeWidth={12} strokeLinecap="round" />
          <polygon points={`${px(1.25)},${y - 4} ${px(1.25) - 15},${y - 32} ${px(1.25) + 15},${y - 32}`} fill={GRN} />
          <path d={`M ${px(1.25)} ${y} C ${px(1.25)} ${y - 100}, ${px(1.025)} ${y - 100}, ${px(1.025)} ${y}`} fill="none" stroke={GRN} strokeWidth={12} strokeLinecap="round" />
          <polygon points={`${px(1.025)},${y - 4} ${px(1.025) - 14},${y - 30} ${px(1.025) + 14},${y - 30}`} fill={GRN} />
          {[2, 1.25, 1.025].map((v) => <circle key={v} cx={px(v)} cy={y} r={17} fill={GRN} stroke="#fff" strokeWidth={5} />)}
          <text x={px(2)} y={y + 70} textAnchor="middle" fontSize={56} fontWeight={800} fill={C.ink}>2</text>
          <text x={px(1)} y={y + 70} textAnchor="middle" fontSize={56} fontWeight={800} fill={C.ink}>1</text>
        </svg>
        <div style={{ position: 'absolute', left: 20, top: 495, whiteSpace: 'nowrap' }}><Tex tex={T`<1+10^{-10}\ ?`} size={58} color={VIO} /></div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
