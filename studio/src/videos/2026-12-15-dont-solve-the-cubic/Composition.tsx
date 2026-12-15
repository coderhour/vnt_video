import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-dont-solve-the-cubic';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet; // sum of squares
const AMB = C.amber; // the sum of roots
const BLU = C.blue; // the bottom quadratic
const GRN = C.primary;
const OK = C.green;
const RED = C.red;
const MUT = C.muted;
const cl = (hex: string, s: string) => T`{\textcolor{${hex}}{${s}}}`;

// ---------- building blocks ----------
const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const fade = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: fade(f, from, to) }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: fade(f, start, end) }}>{children}</div>
  );
};

type Stages = [number, string][];
/** One equation. `stages` swap the TeX in place (same spot, no fade) at the given frames. */
const E: React.FC<{ x: number; y: number; start?: number; end?: number; tex?: string; stages?: Stages; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, stages, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  const s0 = start ?? (stages ? stages[0][0] : 0);
  if (f < s0 || f >= end) return null;
  let cur = tex ?? '';
  if (stages) for (const [st, t] of stages) if (f >= st) cur = t;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, s0, 12)) * 16}px)`, opacity: fade(f, s0, end) }}>
      <Tex tex={cur} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, soft = false, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: fade(f, start, end), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; width?: number; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff', width = 6, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `${width}px solid ${color}`, borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Chime: React.FC<{ start: number; volume?: number }> = ({ start, volume = 0.3 }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number; color?: string }> = ({ x, y, value, start, r = 110, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * 0.8, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)', whiteSpace: 'nowrap' }}>{value}</div>
  );
};

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string; w?: number }> = ({ x1, y1, x2, y2, start, end = INF, color = MUT, w = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hx = (a: number) => ex - 22 * Math.cos(ang + a), hy = (a: number) => ey - 22 * Math.sin(ang + a);
  return (
    <Ov>
      <g opacity={fade(f, start, end)} stroke={color} strokeWidth={w} strokeLinecap="round" fill="none">
        <line x1={x1} y1={y1} x2={ex} y2={ey} />
        {p > 0.9 && <polyline points={`${hx(0.5)},${hy(0.5)} ${ex},${ey} ${hx(-0.5)},${hy(-0.5)}`} />}
      </g>
    </Ov>
  );
};

// ---------- the cubic's graph (same formula as verify.py) ----------
const FX = (x: number) => x ** 3 - 6 * x ** 2 + 8 * x - 2;
const X0 = -0.2, X1 = 4.6, YM = 5.5;
const ROOTS = [0.3249, 1.4608, 4.2143];

const Graph: React.FC<{ x: number; y: number; w: number; h: number; start?: number; dur?: number; label?: number; stroke?: number; still?: boolean }> = ({ x, y, w, h, start = 0, dur = 50, label = 52, stroke = 8, still = false }) => {
  const f = useCurrentFrame();
  const px = (v: number) => ((v - X0) / (X1 - X0)) * w;
  const py = (v: number) => ((YM - v) / (2 * YM)) * h;
  const pts = Array.from({ length: 161 }, (_, i) => X0 + ((X1 - X0) * i) / 160);
  const d = pts.map((v, i) => `${i ? 'L' : 'M'}${px(v).toFixed(1)},${py(FX(v)).toFixed(1)}`).join(' ');
  const p = still ? 1 : ease(f, start, dur);
  const names = ['r', 's', 't'];
  const dx = [-34, 34, -34];
  return (
    <svg style={{ position: 'absolute', left: x, top: y, overflow: 'visible' }} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <line x1={0} y1={py(0)} x2={w} y2={py(0)} stroke={MUT} strokeWidth={4} />
      <path d={d} fill="none" stroke={VIO} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      {ROOTS.map((r, i) => {
        const at0 = ((r - X0) / (X1 - X0)) * dur + start;
        const s = still ? 1 : f >= at0 ? pop(f, at0) : 0;
        if (s <= 0) return null;
        return (
          <g key={i} transform={`translate(${px(r)} ${py(0)}) scale(${s})`}>
            <circle r={stroke * 1.5} fill={OK} stroke="#fff" strokeWidth={3} />
            <text x={dx[i]} y={-stroke * 1.5 - label * 0.45} fontSize={label} fontWeight={900} fill={C.ink} fontFamily="Nunito, sans-serif" textAnchor="middle" fontStyle="italic" paintOrder="stroke" stroke={C.bg} strokeWidth={8}>{names[i]}</text>
          </g>
        );
      })}
    </svg>
  );
};

// ---------- maths strings ----------
const FR = (v: string) => T`\dfrac{1}{(${v}^2-5${v}+3)^2}`;
const CUBIC = T`x^3-6x^2+8x-2`;
const QUAD = T`x^2-5x+3`;
const ROW_R = FR('r');
const ROW_S = T`+\,${FR('s')}`;
const ROW_T = T`+\,${FR('t')}`;

const Guess: React.FC<{ x: number; y: number; start: number; lit?: number }> = ({ x, y, start, lit = INF }) => {
  const f = useCurrentFrame();
  const l = ease(f, lit, 10);
  const btn = (label: string, small: boolean) => {
    const on = small ? l : 0;
    return (
      <div style={{ width: 280, height: 96, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, border: `6px solid ${on > 0 ? OK : MUT}`, background: on > 0 ? OK : '#fff', color: on > 0 ? '#fff' : MUT, transform: `scale(${1 + on * 0.06})` }}>{label}</div>
    );
  };
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)' }}><div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, ...fadeUp(f, start, 12) }}>
      <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap' }}>bigger than 20?</div>
      <div style={{ display: 'flex', gap: 40 }}>{btn('BIGGER', false)}{btn('SMALLER', true)}</div>
    </div></div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Graph x={90} y={150} w={820} h={640} start={0} dur={50} label={56} />
      <E x={1000} y={115} tex={T`\phantom{+\,}${ROW_R}`} start={4} size={48} />
      <E x={1000} y={255} tex={ROW_S} start={14} size={48} />
      <E x={1000} y={395} tex={ROW_T} start={24} size={48} />
      <E x={1000} y={520} tex={T`=\;?`} start={36} size={70} color={VIO} />
      <Guess x={1440} y={650} start={S(1, 0.05)} />
    </>
  );
};

// ---------- question ----------
const CH_TEX = ['8', '11', '19', '20', '35'];
const ChoiceRow: React.FC<{ x: number; y: number; show: (i: number) => number; lit?: number; size?: number }> = ({ x, y, show, lit = -1, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH_TEX.map((c, i) => {
        const on = i === lit;
        return (
          <div key={i} style={{ ...fadeUp(f, show(i), 10), display: 'flex', alignItems: 'center', background: on ? VIO : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '8px 24px', fontWeight: 900, fontSize: size, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ color: on ? '#fff' : MUT, fontSize: size * 0.75, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const Frac: React.FC<{ tex: string; size: number; hl: number; ghost?: number }> = ({ tex, size, hl, ghost = INF }) => {
  const f = useCurrentFrame();
  const h = ease(f, hl, 16);
  const g = ease(f, ghost, 16) * (1 - h);
  const a = Math.max(h, g * 0.5);
  return (
    <div style={{ padding: '6px 22px', borderRadius: 24, border: `5px solid rgba(123,97,255,${a})`, background: `rgba(123,97,255,${0.1 * a})` }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const hc = ease(f, S(2, 0.1), 16);
  const rd = (i: number) => S(4, [0.04, 0.24, 0.44, 0.62, 0.8][i]);
  const lit = [0, 1, 2, 3, 4].filter((i) => f >= rd(i) && f < (i < 4 ? rd(i + 1) : at(scene, 4, 1)))[0] ?? -1;
  const ts = (i: number) => S(1, 0.0) + i;
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 110, width: 1800, height: 730, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 12) }} />
      <div style={{ position: 'absolute', left: 100, top: 132, width: 1720, fontSize: 48, fontWeight: 700, lineHeight: 1.5, ...fadeUp(f, 4, 12) }}>
        Let <i>r</i>, <i>s</i> and <i>t</i> be the three real roots of{' '}
        <span style={{ backgroundImage: `linear-gradient(${C.violetSoft}, ${C.violetSoft})`, backgroundSize: `${hc * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 10, padding: '2px 8px' }}>
          <Tex tex={T`x^3-6x^2+8x-2=0`} size={50} />
        </span>
        . What is
      </div>
      <div style={{ position: 'absolute', left: 960, top: 320, transform: 'translateX(-50%)' }}><div style={{ display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap', ...fadeUp(f, 8, 12) }}>
        <Frac tex={ROW_R} size={48} hl={S(3, 0.0)} />
        <Frac tex={ROW_S} size={48} hl={INF} ghost={S(3, 0.55)} />
        <Frac tex={ROW_T} size={48} hl={INF} ghost={S(3, 0.7)} />
        <Tex tex={T`=\;?`} size={54} />
      </div></div>
      <ChoiceRow x={150} y={620} show={(i) => S(4, 0.01) + i * 3} lit={lit} />
      <span style={{ display: 'none' }}>{ts(0)}</span>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const lanes = [
    { v: 'r', y: 190 },
    { v: 's', y: 380 },
    { v: 't', y: 570 },
  ];
  const col = (x: number, y: number, w: number, h: number, start: number, node: React.ReactNode, color = MUT) => (
    <Box key={`${x}-${y}`} x={x} y={y} w={w} h={h} start={start} color={color} width={5}>
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>{node}</div>
    </Box>
  );
  return (
    <>
      {lanes.map(({ v, y }, i) => (
        <div key={v}>
          {/* root chip -> quadratic box */}
          <Chip x={120} y={y + 6} start={S(0, 0.04 + i * 0.1)} color={OK} size={56} center>{v}</Chip>
          <Arrow x1={170} y1={y + 45} x2={250} y2={y + 45} start={S(0, 0.2 + i * 0.1)} />
          {col(260, y - 10, 400, 110, S(0, 0.3 + i * 0.1), <Tex tex={`${v}^2-5${v}+3`} size={56} color={BLU} />, BLU)}
          {/* flip */}
          <Arrow x1={670} y1={y + 45} x2={770} y2={y + 45} start={S(1, 0.02 + i * 0.05)} />
          <Label x={720} y={y - 36} start={S(1, 0.02 + i * 0.05)} size={40} color={MUT} center>flip</Label>
          {col(780, y - 10, 150, 110, S(1, 0.08 + i * 0.05), <Tex tex={T`\dfrac{1}{\square}`} size={46} />)}
          {/* square */}
          <Arrow x1={940} y1={y + 45} x2={1050} y2={y + 45} start={S(1, 0.3 + i * 0.05)} />
          <Label x={995} y={y - 36} start={S(1, 0.3 + i * 0.05)} size={40} color={MUT} center>square</Label>
          {col(1060, y - 10, 150, 110, S(1, 0.36 + i * 0.05), <Tex tex={T`\square^2`} size={56} />, VIO)}
          {/* join */}
          <Arrow x1={1220} y1={y + 45} x2={1330} y2={380 + 45} start={S(1, 0.62)} color={VIO} />
        </div>
      ))}
      {f > 0 && col(1340, 340, 440, 140, S(1, 0.72), <Tex tex={T`\text{total}=\,?`} size={64} color={VIO} />, VIO)}
    </>
  );
};

// ---------- pause cards ----------
const Pause: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; intro: React.ReactNode; cubic: string; choices?: boolean }> = ({ scene, intro, cubic, choices }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 110, width: 1100, height: 730, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
    <div style={{ position: 'absolute', left: 100, top: 128, width: 1020, fontSize: 44, fontWeight: 700, lineHeight: 1.35 }}>{intro}</div>
    <E x={100} y={205} tex={cubic} start={-30} size={56} />
    <E x={100} y={292} tex={T`\phantom{+\,}${ROW_R}`} start={-30} size={48} />
    <E x={100} y={427} tex={ROW_S} start={-30} size={48} />
    <E x={100} y={562} tex={ROW_T} start={-30} size={48} />
    <E x={820} y={440} tex={T`=\;?`} start={-30} size={64} color={VIO} />
    {choices && <ChoiceRow x={100} y={738} show={() => -30} size={48} />}
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const Pause1: SceneComponent = ({ scene }) => (
  <Pause scene={scene} cubic={T`x^3-6x^2+8x-2=0`} choices intro={<>Let <i>r</i>, <i>s</i>, <i>t</i> be the three real roots of</>} />
);

// ---------- solution 1: divide ----------
const IDENT = T`x^3-6x^2+8x-2=(x-1)(x^2-5x+3)+1`;
const IdentBox: React.FC<{ start: number }> = ({ start }) => (
  <>
    <Box x={110} y={112} w={1700} h={118} start={start} color={OK} width={7} fill="#f2fff7" />
    <E x={960} y={128} tex={IDENT} start={start} size={56} center />
  </>
);

const Sol1Idea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const stamp = ease(f, S(0, 0.5), 10) * (1 - ease(f, S(1, 0), 10));
  return (
    <>
      <Win from={0} to={S(1, 0) + 8}>
        <E x={960} y={230} tex={T`x^3-6x^2+8x-2=0`} start={4} size={84} center />
        {stamp > 0.01 && (
          <div style={{ position: 'absolute', left: 960, top: 460, transform: `translateX(-50%) rotate(-5deg) scale(${1.4 - 0.4 * stamp})`, opacity: stamp, border: `8px solid ${RED}`, color: RED, borderRadius: 24, padding: '8px 36px', fontSize: 80, fontWeight: 900, whiteSpace: 'nowrap', background: '#fff' }}>solve for r? ✗</div>
        )}
      </Win>
      <Win from={S(1, 0)} to={S(2, 0) + 8}>
        <E x={960} y={220} tex={T`r^3-6r^2+8r-2=0`} start={S(1, 0.05)} size={96} center color={OK} />
        <Label x={960} y={420} start={S(1, 0.5)} size={56} color={MUT} center>each root makes the cubic zero</Label>
      </Win>
      <Win from={S(2, 0)}>
        <E x={960} y={140} tex={T`\textcolor{${BLU}}{x^2-5x+3}\ \overline{)\ x^3-6x^2+8x-2}`} start={S(2, 0.02)} size={84} center />
        <Label x={960} y={380} start={S(2, 0.4)} size={52} color={BLU} center>the bottom of the fraction</Label>
        <Label x={960} y={500} start={S(2, 0.65)} size={52} color={MUT} center>divide the cubic by it</Label>
      </Win>
    </>
  );
};

const Sol1Divide: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const hot = (s: string) => cl(RED, s);
  return (
    <>
      {/* the cubic, with -6x^2 marked on line 1, then the finished identity on line 5 */}
      <Win from={0} to={S(5, 0) + 6}>
        <E x={110} y={125} stages={[[0, T`\text{cubic: }\ x^3-6x^2+8x-2`], [S(1, 0.2), T`\text{cubic: }\ x^3${hot('-6x^2')}+8x-2`], [S(2, 0.0), T`\text{cubic: }\ x^3-6x^2+8x-2`]]} size={56} />
      </Win>
      <Win from={0} to={S(4, 0) + 6}>
        <E x={110} y={210} stages={[[S(0, 0.05), T`\text{quotient: }\ x`], [S(2, 0.05), T`\text{quotient: }\ x-1`]]} size={56} color={VIO} />
      </Win>
      <Win from={0} to={S(4, 0) + 6}>
        <E x={110} y={320} stages={[[S(0, 0.2), T`x\cdot(x^2-5x+3)=x^3-5x^2+3x`], [S(1, 0.2), T`x\cdot(x^2-5x+3)=x^3${hot('-5x^2')}+3x`], [S(2, 0.0), T`x\cdot(x^2-5x+3)=x^3-5x^2+3x`]]} size={56} />
        <Chip x={1180} y={316} start={S(1, 0.3)} end={S(2, 0)} color={RED} size={46}>need −x² more</Chip>
        <E x={110} y={425} tex={T`-1\cdot(x^2-5x+3)=-x^2+5x-3`} start={S(2, 0.25)} size={56} />
        <E x={110} y={545} tex={T`(x-1)(x^2-5x+3)=x^3-6x^2+8x-3`} start={S(3, 0.1)} size={56} color={C.ink} />
        <Chip x={110} y={660} start={S(3, 0.5)} color={GRN} size={44} soft>−5x² − x² = −6x²</Chip>
        <Chip x={780} y={660} start={S(3, 0.68)} color={GRN} size={44} soft>3x + 5x = 8x</Chip>
      </Win>
      <Win from={S(4, 0)} to={S(5, 0) + 6}>
        <E x={960} y={330}
          tex={T`\begin{array}{rcccc}
            & ${cl(OK, T`\checkmark`)} & ${cl(OK, T`\checkmark`)} & ${cl(OK, T`\checkmark`)} & \\
            \text{cubic} & x^3 & -6x^2 & +8x & ${cl(RED, T`\boxed{-2}`)} \\
            \text{product} & x^3 & -6x^2 & +8x & ${cl(RED, T`\boxed{-3}`)}
          \end{array}`}
          start={S(4, 0.05)} size={64} center />
        <Label x={960} y={650} start={S(4, 0.5)} size={52} color={RED} center>−3 vs −2: off by one</Label>
      </Win>
      <Win from={S(5, 0)}>
        <IdentBox start={S(5, 0.05)} />
        <Label x={960} y={320} start={S(5, 0.4)} size={56} color={MUT} center>a plain +1 is left over</Label>
      </Win>
    </>
  );
};

const Sol1Root: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const G = (s: string) => cl(GRN, s);
  const aha = ease(f, S(3, 0.05), 14);
  return (
    <>
      <IdentBox start={-30} />
      <Win from={0} to={S(3, 0.42)}>
        <E x={110} y={290} stages={[[S(0, 0.05), T`${cl(MUT, CUBIC)}=(r-1)(r^2-5r+3)+1`], [S(0, 0.4), T`0=(r-1)(r^2-5r+3)+1`]]} size={60} />
        <E x={110} y={410} stages={[[S(1, 0.1), T`(r-1)\,\textcolor{${BLU}}{(r^2-5r+3)}=-1`]]} size={60} />
        <E x={110} y={530} tex={T`\dfrac{1}{r^2-5r+3}=-(r-1)=${G('1-r')}`} start={S(2, 0.1)} size={60} />
        <Label x={110} y={705} start={S(2, 0.45)} size={44} color={MUT} w={1500}>Two numbers multiply to −1, so each is −1 over the other.</Label>
      </Win>
      <Win from={S(3, 0.4)}>
        <E x={960} y={290} stages={[[S(3, 0.45), T`${FR('r')}+${FR('s')}+${FR('t')}`], [S(3, 0.78), T`(r-1)^2+(s-1)^2+(t-1)^2`]]} size={64} center />
      </Win>
      {f >= S(3, 0.05) && (
        <div style={{ position: 'absolute', left: 960, top: f < S(3, 0.4) ? 690 : 560, transform: `translateX(-50%) scale(${0.85 + 0.15 * pop(f, S(3, 0.05))})`, opacity: aha, whiteSpace: 'nowrap', background: '#f2fff7', border: `7px solid ${OK}`, borderRadius: 26, padding: '6px 34px', boxShadow: '0 12px 32px rgba(33,196,93,0.28)' }}>
          <Tex tex={T`${FR('r')}=(1-r)^2=(r-1)^2`} size={64} />
        </div>
      )}
    </>
  );
};

const Sol1Vieta: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const sq = (s: string) => cl(VIO, s);
  const sm = (s: string) => cl(AMB, s);
  const k = (s: string) => cl(MUT, s);
  const SQ = T`r^2+s^2+t^2`;
  const showEleven = f >= S(7, 0.78);
  return (
    <>
      <E x={100} y={120} tex={T`(r-1)^2+(s-1)^2+(t-1)^2`} start={S(0, 0.15)} size={56} />
      <E x={100} y={215} tex={T`(r-1)^2=r^2-2r+1`} start={S(1, 0.2)} size={56} />
      <E x={100} y={310} tex={T`=${sq(`(${SQ})`)}\,${sm('-2(r+s+t)')}\,${k('+3')}`} start={S(2, 0.3)} size={56} />
      {/* Vieta card */}
      <Box x={1290} y={112} w={580} h={470} start={S(3, 0.0)} color={C.line} width={5} />
      <Label x={1320} y={126} start={S(3, 0.02)} size={40} color={VIO}>Vieta reads the cubic</Label>
      <E x={1320} y={190} stages={[[S(3, 0.02), T`x^3\,\textcolor{${AMB}}{-6x^2}+8x-2`], [S(4, 0.02), T`x^3-6x^2\,\textcolor{${VIO}}{+8x}-2`]]} size={52} />
      <E x={1320} y={300} tex={T`r+s+t=${sm('6')}`} start={S(3, 0.45)} size={60} />
      <Label x={1325} y={378} start={S(3, 0.55)} size={44} color={AMB}>(flip the sign of −6)</Label>
      <E x={1320} y={448} tex={T`rs+st+tr=${sq('8')}`} start={S(4, 0.45)} size={60} />
      <E x={100} y={410} tex={T`(r+s+t)^2=${SQ}+2(rs+st+tr)`} start={S(5, 0.05)} size={48} />
      <E x={100} y={500} tex={T`36=${sq(SQ)}+2\cdot 8`} start={S(5, 0.55)} size={56} />
      <E x={100} y={595} tex={T`${sq(SQ)}=36-16=${sq('20')}`} start={S(6, 0.35)} size={56} />
      <E x={100} y={705} stages={[[S(7, 0.05), T`${sq('20')}\,${sm('-2\\cdot6')}\,${k('+3')}=${sq('20')}\,${sm('-12')}\,${k('+3')}`], [S(7, 0.78), T`${sq('20')}\,${sm('-2\\cdot6')}\,${k('+3')}=${sq('20')}\,${sm('-12')}\,${k('+3')}=11`]]} size={56} />
      {showEleven && <Badge x={1560} y={720} value="B 11" start={S(7, 0.88)} r={115} />}
      <Chime start={S(7, 1) + 3} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const H = '#f6f7fb'; // hidden (background colour)
  const hid = (s: string) => cl(H, s);
  const arr = (sumsVisible: boolean) => {
    const v = (s: string) => (sumsVisible ? s : hid(s));
    return T`\begin{array}{r|rrrr}
      (y+1)^3= & y^3 & +3y^2 & +3y & +1 \\
      -6(y+1)^2= & & -6y^2 & -12y & -6 \\
      8(y+1)= & & & +8y & +8 \\
      -2 & & & & -2 \\ \hline
      ${v(T`\text{add up}`)} & ${v(T`y^3`)} & ${v(T`-3y^2`)} & ${v(T`-y`)} & ${v(T`+1`)} \\
      ${v(T`\text{column sums}`)} & & ${v(T`3-6`)} & ${v(T`3-12+8`)} & ${v(T`1-6+8-2`)}
    \end{array}`;
  };
  const NL0 = 330, UNIT = 200, NY = 480;
  const nx = (v: number) => NL0 + (v + 1) * UNIT;
  const shift = ease(f, S(1, 0.5), 40);
  const names = [T`r`, T`s`, T`t`];
  return (
    <>
      {/* [0] glow + shift */}
      <Win from={0} to={S(1, 0) + 6}>
        <E x={960} y={220} tex={T`(r-1)^2+(s-1)^2+(t-1)^2`} start={4} size={84} center />
        <Chip x={960} y={440} start={S(0, 0.55)} color={VIO} size={60} center>shift by 1</Chip>
        <Arrow x1={960} y1={400} x2={960} y2={340} start={S(0, 0.55)} color={VIO} />
      </Win>
      {/* [1] y = x - 1 and the number line */}
      <Win from={S(1, 0)} to={S(2, 0) + 6}>
        <E x={960} y={130} tex={T`y=x-1\qquad x=y+1`} start={S(1, 0.05)} size={72} center />
        <Ov>
          <g stroke={C.ink} strokeWidth={6} strokeLinecap="round">
            <line x1={nx(-1)} y1={NY} x2={nx(5) + 40} y2={NY} />
            {[-1, 0, 1, 2, 3, 4, 5].map((v) => <line key={v} x1={nx(v)} y1={NY - 14} x2={nx(v)} y2={NY + 14} />)}
          </g>
          {ROOTS.map((r, i) => <circle key={i} cx={nx(r - shift)} cy={NY} r={16} fill={OK} stroke="#fff" strokeWidth={4} />)}
        </Ov>
        {[-1, 0, 1, 2, 3, 4, 5].map((v) => <Label key={v} x={nx(v)} y={NY + 26} start={S(1, 0.1)} size={44} color={MUT} center>{v}</Label>)}
        {ROOTS.map((r, i) => (
          <div key={i} style={{ position: 'absolute', left: nx(r - shift), top: NY - 110, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
            <Tex tex={shift < 0.5 ? names[i] : `${names[i]}-1`} size={56} color={OK} />
          </div>
        ))}
        <Label x={nx(2)} y={650} start={S(1, 0.5)} size={46} color={MUT} center>every root steps left by 1</Label>
      </Win>
      {/* [2]-[3] expansion rows and column sums */}
      <Win from={S(2, 0)} to={S(4, 0) + 6}>
        <E x={960} y={150} stages={[[S(2, 0.05), arr(false)], [S(3, 0.3), arr(true)]]} size={52} center />
      </Win>
      <Win from={S(3, 0.75)} to={S(4, 0) + 6}>
        <E x={960} y={700} tex={T`y^3-3y^2-y+1=0`} start={S(3, 0.75)} size={64} center color={VIO} />
      </Win>
      {/* [4]-[6] the quadratic and the factoring */}
      <Win from={S(4, 0)}>
        <E x={110} y={125} stages={[[S(4, 0.0), T`y^3-3y^2-y+1=0`], [S(5, 0.1), T`${cl(OK, T`y^3-3y^2-y`)}+1=0`]]} size={60} />
        <E x={110} y={225} tex={T`(y+1)^2-5(y+1)+3=y^2+2y+1-5y-5+3`} start={S(4, 0.05)} size={56} />
        <E x={110} y={325} tex={T`=\textcolor{${BLU}}{y^2-3y-1}`} start={S(4, 0.5)} size={56} />
        <E x={110} y={445} tex={T`${cl(OK, T`y^3-3y^2-y`)}=y\,(\textcolor{${BLU}}{y^2-3y-1})`} start={S(5, 0.25)} size={56} />
        <E x={110} y={565} tex={T`y\,(\textcolor{${BLU}}{y^2-3y-1})+1=0`} start={S(6, 0.05)} size={56} />
        <E x={110} y={665} tex={T`\dfrac{1}{y^2-3y-1}=-y\ \ \Rightarrow\ \ \dfrac{1}{(y^2-3y-1)^2}=y^2`} start={S(6, 0.4)} size={56} />
      </Win>
    </>
  );
};

const Sol2Vieta: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <Win from={0} to={S(3, 0) + 6}>
        <Label x={110} y={125} start={4} size={46} color={MUT}>new roots</Label>
        {['r-1', 's-1', 't-1'].map((t, i) => (
          <Chip key={t} x={420 + i * 280} y={115} start={S(0, 0.15 + i * 0.2)} color={OK} size={56}><Tex tex={t} size={56} color="#fff" /></Chip>
        ))}
        <E x={110} y={240} tex={T`\text{new cubic: }\ y^3\textcolor{${AMB}}{-3y^2}\textcolor{${VIO}}{-y}+1=0`} start={S(1, 0.0)} size={56} />
        <E x={110} y={350} tex={T`(r-1)+(s-1)+(t-1)=${cl(AMB, '3')}`} start={S(1, 0.2)} size={56} />
        <E x={110} y={450} tex={T`\text{pair products}=${cl(VIO, '-1')}`} start={S(1, 0.55)} size={56} />
        <E x={110} y={585} stages={[[S(2, 0.1), T`3^2-2\cdot(-1)`], [S(2, 0.45), T`3^2-2\cdot(-1)=9+2`], [S(2, 0.9), T`3^2-2\cdot(-1)=9+2=11`]]} size={72} color={OK} />
        {f >= S(2, 0.9) && <Badge x={1500} y={620} value="11" start={S(2, 0.92)} r={90} />}
      </Win>
      <Chime start={S(2, 1) + 3} volume={0.15} />
      <Win from={S(3, 0)}>
        <Box x={260} y={170} w={1400} h={540} start={S(3, 0.02)} color={VIO} width={7} />
        <Label x={960} y={205} start={S(3, 0.05)} size={64} color={VIO} center weight={900}>When to pick it</Label>
        <Label x={960} y={320} start={S(3, 0.3)} size={54} center w={1240}>A root keeps showing up as <i>r</i> minus the same number?</Label>
        <E x={960} y={500} tex={T`\text{shift: }\ y=x-\text{(that number)}`} start={S(3, 0.65)} size={64} center color={OK} />
      </Win>
    </>
  );
};

// ---------- traps ----------
const FORMULA = T`${cl(VIO, T`(r^2+s^2+t^2)`)}\ ${cl(AMB, T`-2(r+s+t)`)}\ ${cl(MUT, T`+3`)}`;
const TrapCard: React.FC<{ start: number; end: number; letter: string; value: string; rows: { tex: string; at: number; color?: string }[]; note?: { at: number; text: string } }> = ({ start, end, letter, value, rows, note }) => (
  <>
    <Box x={260} y={250} w={1400} h={540} start={start} end={end} color={RED} width={7} />
    <Chip x={310} y={275} start={start + 2} end={end} color={RED} size={64}>{letter} {value}  ✗</Chip>
    {rows.map((r, i) => <E key={i} x={310} y={410 + i * 120} tex={r.tex} start={r.at} end={end} size={64} color={r.color} />)}
    {note && <Label x={310} y={680} start={note.at} end={end} size={46} color={RED}>{note.text}</Label>}
  </>
);

const Traps: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const X0b = 260, U = 62;
  const x1 = X0b + 10.33 * U, x2 = x1 + 0.21 * U, x3 = x2 + 0.46 * U;
  const g = (a: number, b: number) => ease(f, S(6, a), Math.round(scene.lines[6].frames * (b - a)));
  const seg = [g(0.12, 0.35), g(0.38, 0.46), g(0.5, 0.58)];
  return (
    <>
      <Win from={S(0, 0.3)} to={S(6, 0) + 6}>
        <E x={960} y={118} tex={FORMULA} start={S(0, 0.3)} size={60} center />
      </Win>
      <TrapCard start={S(1, 0.0)} end={S(2, 0) - 2} letter="D" value="20"
        rows={[{ tex: T`${cl(VIO, T`r^2+s^2+t^2=20`)}\ \ \text{stop!}`, at: S(1, 0.35) }, { tex: T`20\ \cancel{-2(r+s+t)+3}`, at: S(1, 0.6) }]}
        note={{ at: S(1, 0.7), text: 'Two steps are skipped.' }} />
      <TrapCard start={S(2, 0.0)} end={S(4, 0) - 2} letter="C" value="19"
        rows={[{ tex: T`36-8=28\ \ \textcolor{${RED}}{\times}`, at: S(2, 0.3) }, { tex: T`28-12+3=19`, at: S(3, 0.2) }]}
        note={{ at: S(2, 0.6), text: 'It needs 36 − 2·8, not 36 − 8.' }} />
      <TrapCard start={S(4, 0.0)} end={S(5, 0) - 2} letter="A" value="8"
        rows={[{ tex: T`20-12\ \cancel{+3}=8`, at: S(4, 0.4) }]}
        note={{ at: S(4, 0.6), text: 'The three ones were dropped.' }} />
      <TrapCard start={S(5, 0.0)} end={S(6, 0) - 2} letter="E" value="35"
        rows={[{ tex: T`20\ \textcolor{${RED}}{+12}\ +3=35`, at: S(5, 0.4) }]}
        note={{ at: S(5, 0.6), text: '+12 instead of −12.' }} />
      {/* [6] the opening guess */}
      <Win from={S(6, 0)}>
        <Ov>
          <rect x={X0b} y={300} width={x1 - X0b} height={90} fill={VIO} opacity={seg[0]} transform={`scale(1 1)`} />
          <rect x={x1} y={300} width={(x2 - x1) * seg[1]} height={90} fill={AMB} />
          <rect x={x2} y={300} width={(x3 - x2) * seg[2]} height={90} fill={BLU} />
          <line x1={X0b + 20 * U} y1={250} x2={X0b + 20 * U} y2={420} stroke={RED} strokeWidth={6} strokeDasharray="14 10" />
          <line x1={X0b} y1={290} x2={X0b} y2={400} stroke={C.ink} strokeWidth={5} />
        </Ov>
        <Label x={X0b + 20 * U} y={180} start={S(6, 0.0)} size={64} color={RED} center weight={900}>20</Label>
        <Label x={X0b} y={410} start={S(6, 0.0)} size={44} color={MUT} center>0</Label>
        <Chip x={560} y={470} start={S(6, 0.14)} color={VIO} size={56} center>≈ 10.33</Chip>
        <Chip x={800} y={470} start={S(6, 0.4)} color={AMB} size={56} center>≈ 0.21</Chip>
        <Chip x={1050} y={470} start={S(6, 0.52)} color={BLU} size={56} center>≈ 0.46</Chip>
        <Ov>
          <g stroke={MUT} strokeWidth={4} fill="none">
            {seg[0] > 0.9 && <line x1={560} y1={466} x2={(X0b + x1) / 2} y2={396} />}
            {seg[1] > 0.9 && <line x1={800} y1={466} x2={(x1 + x2) / 2} y2={396} />}
            {seg[2] > 0.9 && <line x1={1050} y1={466} x2={(x2 + x3) / 2} y2={396} />}
          </g>
        </Ov>
        <Guess x={960} y={620} start={S(6, 0.62)} lit={S(6, 0.84)} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Box x={110} y={120} w={1700} h={720} start={0} color={VIO} width={7} />
      <Label x={960} y={145} start={4} size={60} color={VIO} center weight={900}>Your turn</Label>
      <E x={960} y={250} tex={T`\text{same bottom: }\ \textcolor{${BLU}}{r^2-5r+3}`} start={S(0, 0.2)} size={64} center />
      <E x={960} y={380} tex={T`x^3-7x^2+13x-5=0`} start={S(1, 0.1)} size={72} center />
      <E x={960} y={520} tex={T`${FR('r')}+${FR('s')}+${FR('t')}=\,?`} start={S(1, 0.45)} size={60} center />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <Pause scene={scene} cubic={T`x^3-7x^2+13x-5=0`} intro={<>Same bottom, new cubic. Now <i>r</i>, <i>s</i>, <i>t</i> are its roots.</>} />
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const sq = (s: string) => cl(VIO, s);
  const sm = (s: string) => cl(AMB, s);
  const k = (s: string) => cl(MUT, s);
  return (
    <>
      <E x={110} y={118} tex={T`(x-2)(x^2-5x+3)=x^3-7x^2+13x-6`} start={S(0, 0.1)} size={56} />
      <Box x={90} y={205} w={1500} h={100} start={S(0, 0.55)} color={OK} width={6} fill="#f2fff7" />
      <E x={110} y={218} tex={T`x^3-7x^2+13x-5=(x-2)(x^2-5x+3)+1`} start={S(0, 0.55)} size={56} />
      <E x={110} y={325} tex={T`(r-2)(r^2-5r+3)=-1`} start={S(1, 0.1)} size={56} />
      <E x={110} y={425} tex={T`${FR('r')}=(r-2)^2`} start={S(1, 0.45)} size={56} color={OK} />
      <E x={110} y={575} tex={T`r+s+t=7,\quad rs+st+tr=13`} start={S(2, 0.05)} size={56} />
      <E x={110} y={655} tex={T`${sq('r^2+s^2+t^2')}=7^2-2\cdot13=${sq('23')}`} start={S(2, 0.5)} size={56} />
      <E x={1130} y={660} tex={T`(r-2)^2=r^2-4r+4`} start={S(3, 0.0)} size={48} color={MUT} />
      <E x={110} y={745} stages={[[S(3, 0.05), T`${sq('23')}\,${sm('-4\\cdot7')}\,${k('+3\\cdot4')}=${sq('23')}\,${sm('-28')}\,${k('+12')}`], [S(3, 0.8), T`${sq('23')}\,${sm('-4\\cdot7')}\,${k('+3\\cdot4')}=${sq('23')}\,${sm('-28')}\,${k('+12')}=7`]]} size={56} />
      {f >= S(3, 0.85) && <Badge x={1620} y={430} value="7" start={S(3, 0.86)} r={110} />}
      <Chime start={S(3, 1) + 3} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <Box x={170} y={130} w={1580} h={290} start={S(0, 0.05)} color={VIO} width={7} />
      <Label x={960} y={165} start={S(0, 0.1)} size={64} color={VIO} center weight={900}>Fraction of a root?</Label>
      <Label x={960} y={290} start={S(0, 0.5)} size={60} center>Divide the polynomial by the bottom.</Label>
      <E x={960} y={480} tex={T`P(x)=(\text{linear})\cdot(\text{bottom})+\text{number}\ (\neq 0)`} start={S(1, 0.1)} size={64} center />
      <Chip x={600} y={640} start={S(1, 0.45)} color={GRN} size={52} center>simple fraction</Chip>
      <Chip x={1180} y={640} start={S(1, 0.7)} color={VIO} size={52} center>Vieta</Chip>
      <Arrow x1={830} y1={680} x2={980} y2={680} start={S(1, 0.6)} />
      {f >= 0 && <SignOff start={S(2, 0.1)} text="You have got this!" />}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-idea': Sol1Idea,
  'sol1-divide': Sol1Divide,
  'sol1-root': Sol1Root,
  'sol1-vieta': Sol1Vieta,
  sol2: Sol2,
  'sol2-vieta': Sol2Vieta,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the cubic's graph with r, s, t and the sum. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Bigger', 'Than', <span key="u" style={{ color: RED }}>20?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
      <div style={{ position: 'relative', width: 640, height: 330 }}>
        <Graph x={10} y={0} w={620} h={330} label={56} stroke={9} still />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
        <div style={{ whiteSpace: 'nowrap' }}><Tex tex={T`${FR('r')}+${FR('s')}`} size={40} /></div>
        <div style={{ whiteSpace: 'nowrap' }}><Tex tex={T`+\,${FR('t')}=\,?`} size={40} color={VIO} /></div>
      </div>
    </div>
  </ThumbFrame>
);
