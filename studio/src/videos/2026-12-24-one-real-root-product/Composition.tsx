import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';

export const SLUG = '2026-12-24-one-real-root-product';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet; // the bracket
const TOP = C.primary; // x + 2, the tops
const BOT = '#ff7a1a'; // x - 3, the bottoms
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: fade(f, start, end) }}>{children}</div>
  );
};

type Stages = [number, string][];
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

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; width?: number; dashed?: boolean; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff', width = 6, dashed = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `${width}px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 26, boxShadow: dashed ? 'none' : '0 6px 24px rgba(30,40,80,0.08)', opacity: fade(f, start, end) }}>{children}</div>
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
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * 0.62, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)', whiteSpace: 'nowrap' }}>{value}</div>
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

const Ring: React.FC<{ cx: number; cy: number; rx: number; ry: number; start: number; end?: number; color?: string }> = ({ cx, cy, rx, ry, start, end = INF, color = BOT }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <Ov><ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={color} strokeWidth={6} opacity={fade(f, start, end)} /></Ov>;
};

// ---------- maths strings ----------
const BR = T`x^2-2x+5`;
const BRV = (v: string) => T`${v}^2-2${v}+5`;
const brp = cl(VIO, BR); // purple bracket
const CUBIC = T`x^3-5x^2+10x-17`;
const PROD = T`(${BRV('r')})(${BRV('s')})(${BRV('t')})`;
const TOPS = T`(r+2)(s+2)(t+2)`;
const BOTS = T`(r-3)(s-3)(t-3)`;
const BIGFRAC = T`\dfrac{${cl(TOP, TOPS)}}{${cl(BOT, BOTS)}}`;

// ---------- the cubic's graph (same formula as verify.py) ----------
const FX = (x: number) => x ** 3 - 5 * x ** 2 + 10 * x - 17;
const XR = (() => { let a = 3, b = 4; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (FX(m) > 0) b = m; else a = m; } return (a + b) / 2; })();
const YT = 34;

const Graph: React.FC<{ x: number; y: number; sx: number; sy: number; start?: number; dur?: number; dotAt?: number; ticks?: boolean; rootLabel?: string; sub?: string; stroke?: number; axis?: number; fs?: number; still?: boolean }> = ({
  x, y, sx, sy, start = 0, dur = 50, dotAt = 40, ticks = true, rootLabel, sub, stroke = 8, axis = 4, fs = 44, still = false,
}) => {
  const f = useCurrentFrame();
  const px = (v: number) => v * sx;
  const py = (v: number) => (YT - v) * sy;
  const pts = Array.from({ length: 101 }, (_, i) => (5 * i) / 100);
  const d = pts.map((v, i) => `${i ? 'L' : 'M'}${px(v).toFixed(1)},${py(FX(v)).toFixed(1)}`).join(' ');
  const p = still ? 1 : ease(f, start, dur);
  const s = still ? 1 : f >= dotAt ? pop(f, dotAt) : 0;
  const w = 5 * sx, h = 52 * sy;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, overflow: 'visible' }} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <line x1={0} y1={py(0)} x2={w + 20} y2={py(0)} stroke={MUT} strokeWidth={axis} />
      {!still && <line x1={0} y1={0} x2={0} y2={h} stroke={MUT} strokeWidth={3} />}
      {ticks && [1, 2, 3, 4, 5].map((t) => (
        <text key={t} x={px(t)} y={t <= 3 ? py(0) - 16 : py(0) + 44} fontSize={36} fontWeight={800} fill={MUT} fontFamily="Nunito, sans-serif" textAnchor="middle">{t}</text>
      ))}
      <path d={d} fill="none" stroke={VIO} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      {s > 0 && (
        <g transform={`translate(${px(XR)} ${py(0)}) scale(${s})`}>
          <circle r={stroke * 1.9} fill={TOP} stroke="#fff" strokeWidth={4} />
          {rootLabel && <text x={-20} y={96} fontSize={fs} fontWeight={900} fill={C.ink} fontFamily="Nunito, sans-serif" paintOrder="stroke" stroke={C.bg} strokeWidth={8}>{rootLabel}</text>}
          {sub && <text x={-20} y={96 + fs * 1.05} fontSize={fs * 0.85} fontWeight={800} fill={MUT} fontFamily="Nunito, sans-serif">{sub}</text>}
        </g>
      )}
    </svg>
  );
};

// ---------- table of columns (long division) ----------
const COLX = [850, 1090, 1330, 1570];
const LABX = 90;
const EQX = 740;
const TRow: React.FC<{ y: number; start: number; label: string; cells: string[]; color?: string; size?: number; gap?: number }> = ({ y, start, label, cells, color, size = 56, gap = 3 }) => (
  <>
    <E x={LABX} y={y} tex={label} start={start} size={size} color={color} />
    <E x={EQX} y={y} tex="=" start={start} size={size} color={color} />
    {cells.map((c, i) => c ? <E key={i} x={COLX[i]} y={y} tex={c} start={start + i * gap} size={size} color={color} center /> : null)}
  </>
);

// ---------- choices ----------
const CH_TEX = ['9', '11', '13', '15', '17'];
const ChoiceRow: React.FC<{ x: number; y: number; show: (i: number) => number; lit?: number; size?: number; green?: number }> = ({ x, y, show, lit = -1, size = 52, green = -1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH_TEX.map((c, i) => {
        const on = i === lit, gr = i === green;
        return (
          <div key={i} style={{ ...fadeUp(f, show(i), 10), display: 'flex', alignItems: 'center', background: gr ? OK : on ? VIO : C.card, color: on || gr ? '#fff' : C.ink, borderRadius: 18, padding: '8px 24px', fontWeight: 900, fontSize: size, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ color: on || gr ? '#fff' : MUT, fontSize: size * 0.75, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const BrBox: React.FC<{ tex: string; size: number; hl: number }> = ({ tex, size, hl }) => {
  const f = useCurrentFrame();
  const h = ease(f, hl, 16);
  return (
    <div style={{ padding: '6px 22px', borderRadius: 24, border: `5px solid rgba(123,97,255,${0.35 + 0.65 * h})`, background: `rgba(123,97,255,${0.06 + 0.1 * h})` }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const card = (y: number, solid: boolean, start: number) => (
    <>
      <Box x={1020} y={y} w={800} h={130} start={0} color={solid ? TOP : MUT} fill={solid ? '#f2fff7' : '#fff'} dashed={!solid} width={solid ? 7 : 5}>
        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 34px', fontSize: 56, fontWeight: 900, color: solid ? C.ink : MUT }}>
          <span>root</span>
          {f >= start && <span style={{ fontSize: 46, color: solid ? TOP : RED, opacity: ease(f, start, 10) }}>{solid ? 'real' : 'not real'}</span>}
        </div>
      </Box>
    </>
  );
  return (
    <>
      <Graph x={110} y={130} sx={130} sy={11} start={0} dur={45} dotAt={S(0, 0.15)} rootLabel="the only real root" />
      {card(130, true, S(0, 0.4))}
      {card(290, false, S(0, 0.55))}
      {card(450, false, S(0, 0.7))}
      <E x={1420} y={650} tex={T`(\ \ \ )(\ \ \ )(\ \ \ )`} start={S(1, 0.0)} size={64} color={VIO} center />
      <Label x={1420} y={750} start={S(1, 0.5)} size={60} color={TOP} center weight={900}>= whole number</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const hc = ease(f, S(1, 0.15), 16);
  const rd = (i: number) => S(3, [0.06, 0.28, 0.5, 0.68, 0.84][i]);
  const lit = [0, 1, 2, 3, 4].filter((i) => f >= rd(i) && f < (i < 4 ? rd(i + 1) : S(4, 0)))[0] ?? -1;
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 110, width: 1800, height: 730, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 12) }} />
      <div style={{ position: 'absolute', left: 100, top: 132, width: 1720, fontSize: 48, fontWeight: 700, lineHeight: 1.5, ...fadeUp(f, 2, 12) }}>
        Let <i>r</i>, <i>s</i> and <i>t</i> be the three roots of{' '}
        <span style={{ backgroundImage: `linear-gradient(${C.violetSoft}, ${C.violetSoft})`, backgroundSize: `${hc * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 10, padding: '2px 8px' }}>
          <Tex tex={CUBIC} size={50} />
        </span>
        . What is
      </div>
      <div style={{ position: 'absolute', left: 960, top: 320, transform: 'translateX(-50%)' }}><div style={{ display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap', ...fadeUp(f, 4, 12) }}>
        <BrBox tex={`(${BRV('r')})`} size={52} hl={S(2, 0.1)} />
        <BrBox tex={`(${BRV('s')})`} size={52} hl={S(2, 0.4)} />
        <BrBox tex={`(${BRV('t')})`} size={52} hl={S(2, 0.7)} />
        <Tex tex={T`=\;?`} size={56} />
      </div></div>
      <ChoiceRow x={290} y={560} show={() => 6} lit={lit} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const rt = (v: string) => T`${v}^3-5${v}^2+10${v}-17=0`;
  const strike = ease(f, S(2, 0.5), 12);
  return (
    <>
      <Label x={90} y={120} start={S(0, 0.05)} size={44} color={MUT}>a root makes the cubic 0</Label>
      <E x={90} y={185} tex={T`\text{root: }\ ${cl(TOP, rt('r'))}`} start={S(0, 0.2)} size={60} />
      <E x={1150} y={125} tex={rt('s')} start={S(0, 0.6)} size={48} color={MUT} />
      <E x={1150} y={200} tex={rt('t')} start={S(0, 0.8)} size={48} color={MUT} />
      <Win from={S(1, 0)}>
        <Graph x={110} y={310} sx={100} sy={8} start={S(1, 0.0)} dur={40} dotAt={S(1, 0.35)} rootLabel="the real root" sub="messy decimal" fs={44} />
        <Box x={1020} y={470} w={780} h={230} start={S(1, 0.55)} color={MUT} fill="#fff" dashed width={5}>
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <span style={{ fontSize: 60, fontWeight: 900, color: C.ink }}>2 complex roots</span>
            <span style={{ fontSize: 44, fontWeight: 800, color: MUT }}>off the number line</span>
          </div>
        </Box>
      </Win>
      <Win from={S(2, 0)}>
        <Chip x={1410} y={740} start={S(2, 0.05)} color={VIO} size={48} center>same algebra for all three</Chip>
      </Win>
      <E x={1150} y={300} tex={T`r=?\quad s=?\quad t=?`} start={S(2, 0.3)} size={56} />
      {f >= S(2, 0.5) && <Ov><line x1={1140} y1={343} x2={1140 + 560 * strike} y2={343} stroke={RED} strokeWidth={8} strokeLinecap="round" /></Ov>}
      <Chip x={1410} y={385} start={S(2, 0.7)} color={RED} size={44} soft center>not needed</Chip>
    </>
  );
};

// ---------- pause cards ----------
const Pause: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; children: React.ReactNode }> = ({ scene, children }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 110, width: 1200, height: 730, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
    {children}
    <Countdown scene={scene} seconds={5} x={1590} y={560} tick={TICK} />
  </>
);

const Pause1: SceneComponent = ({ scene }) => (
  <Pause scene={scene}>
    <div style={{ position: 'absolute', left: 100, top: 128, width: 1020, fontSize: 44, fontWeight: 700, lineHeight: 1.35 }}>Let <i>r</i>, <i>s</i>, <i>t</i> be the three roots of</div>
    <E x={100} y={205} tex={CUBIC} start={-30} size={56} />
    <E x={100} y={320} tex={T`${PROD}=\,?`} start={-30} size={48} color={VIO} />
    <ChoiceRow x={100} y={600} show={() => -30} size={48} />
  </Pause>
);

// ---------- solution 1: divide ----------
const Sol1Divide: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const Y = { head: 120, a: 215, b: 310, sum: 415, rem: 510 };
  const cy = (y: number) => y + 38;
  return (
    <>
      <Win from={0} to={S(1, 0) + 8}>
        <E x={960} y={300} tex={T`r^3-5r^2+10r-17=0`} start={S(0, 0.3)} size={84} center />
      </Win>
      <TRow y={Y.head} start={S(1, 0.1)} label={T`P(x)`} cells={[T`x^3`, T`-5x^2`, T`+10x`, T`-17`]} />
      <Box x={740} y={Y.a - 10} w={560} h={110} start={S(1, 0.45)} end={S(2, 0.3)} color={VIO} width={6} fill="#f6f3ff">
        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Tex tex={BR} size={56} color={VIO} /></div>
      </Box>
      <Label x={1330} y={Y.a + 10} start={S(1, 0.6)} end={S(2, 0.3)} size={46} color={MUT}>fits how many times?</Label>
      <TRow y={Y.a} start={S(2, 0.35)} label={T`x\cdot(${brp})`} cells={[T`x^3`, T`-2x^2`, T`+5x`, '']} />
      <TRow y={Y.b} start={S(3, 0.5)} label={T`-3\cdot(${brp})`} cells={['', T`-3x^2`, T`+6x`, T`-15`]} />
      <Ring cx={COLX[1]} cy={cy(Y.head)} rx={120} ry={50} start={S(3, 0.1)} end={S(4, 0)} />
      <Ring cx={COLX[1]} cy={cy(Y.a)} rx={120} ry={50} start={S(3, 0.1)} end={S(4, 0)} />
      <Label x={960} y={770} start={S(3, 0.2)} end={S(4, 0)} size={46} color={BOT} center>−2x² needs 3 more −x²: take away 3 brackets</Label>
      <Ov><line x1={720} y1={Y.sum - 8} x2={1700} y2={Y.sum - 8} stroke={MUT} strokeWidth={4} opacity={ease(useCurrentFrame(), S(4, 0.4), 10)} /></Ov>
      <TRow y={Y.sum} start={S(4, 0.5)} label={T`(x-3)(${brp})`} cells={[T`x^3`, T`-5x^2`, T`+11x`, T`-15`]} />
      <Ring cx={COLX[2]} cy={cy(Y.head)} rx={120} ry={50} start={S(5, 0.05)} end={S(6, 0.2)} />
      <Ring cx={COLX[2]} cy={cy(Y.sum)} rx={120} ry={50} start={S(5, 0.05)} end={S(6, 0.2)} />
      <Ring cx={COLX[3]} cy={cy(Y.head)} rx={120} ry={50} start={S(5, 0.5)} end={S(6, 0.2)} />
      <Ring cx={COLX[3]} cy={cy(Y.sum)} rx={120} ry={50} start={S(5, 0.5)} end={S(6, 0.2)} />
      <Label x={960} y={770} start={S(5, 0.1)} end={S(6, 0.2)} size={46} color={BOT} center>10x vs 11x, and −17 vs −15</Label>
      <TRow y={Y.rem} start={S(6, 0.3)} label={T`-(x+2)`} cells={['', '', T`-x`, T`-2`]} color={TOP} />
      <Box x={110} y={620} w={1700} h={118} start={S(6, 0.65)} color={OK} width={7} fill="#f2fff7" />
      <E x={960} y={636} tex={T`P(x)=(x-3)(${brp})-(${cl(TOP, 'x+2')})`} start={S(6, 0.65)} size={64} center />
    </>
  );
};

// ---------- solution 1: root ----------
const Sol1Root: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const flip = pop(f, S(3, 0.3));
  return (
    <>
      <Win from={0} to={S(4, 0) + 8}>
        <E x={110} y={125} tex={T`0=(r-3)(${cl(VIO, BRV('r'))})-(r+2)`} start={S(0, 0.3)} size={60} />
        <E x={110} y={225} tex={T`(r-3)(${cl(VIO, BRV('r'))})=r+2`} start={S(1, 0.3)} size={60} />
        <E x={110} y={330} tex={T`P(3)=27-45+30-17=-5\neq0`} start={S(2, 0.35)} size={60} />
        <Chip x={1420} y={330} start={S(2, 0.7)} color={OK} size={52}>r ≠ 3 ✓</Chip>
        <Box x={190} y={470} w={1540} h={290} start={S(3, 0.25)} color={VIO} width={7} fill="#f6f3ff" />
        <div style={{ position: 'absolute', left: 960, top: 500, transform: `translateX(-50%) scale(${f >= S(3, 0.3) ? 0.85 + 0.15 * flip : 0})`, opacity: f >= S(3, 0.3) ? 1 : 0, whiteSpace: 'nowrap' }}>
          <Tex tex={T`${cl(VIO, BRV('r'))}=\dfrac{${cl(TOP, 'r+2')}}{${cl(BOT, 'r-3')}}`} size={92} />
        </div>
      </Win>
      <Win from={S(4, 0)}>
        <E x={960} y={140} tex={cl(VIO, PROD)} start={S(4, 0.05)} size={56} center />
        <E x={960} y={260} tex={T`=\dfrac{${cl(TOP, 'r+2')}}{${cl(BOT, 'r-3')}}\cdot\dfrac{${cl(TOP, 's+2')}}{${cl(BOT, 's-3')}}\cdot\dfrac{${cl(TOP, 't+2')}}{${cl(BOT, 't-3')}}`} start={S(4, 0.3)} size={64} center />
        <E x={960} y={520} tex={T`=${BIGFRAC}`} start={S(4, 0.6)} size={76} center />
      </Win>
    </>
  );
};

// ---------- solution 1: factor ----------
const Sol1Factor: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <E x={1300} y={120} tex={T`\dfrac{${cl(TOP, TOPS)}}{${cl(BOT, BOTS)}}`} size={48} start={0} />
      <E x={90} y={135} tex={T`P(x)=(x-r)(x-s)(x-t)`} start={S(0, 0.3)} size={60} />
      <Chip x={90} y={235} start={S(0, 0.65)} color={MUT} size={44} soft>roots r, s, t, starts with x³</Chip>
      <Win from={S(1, 0)} to={S(4, 0) + 8}>
        <E x={90} y={320} tex={T`P(-2)=(-2-r)(-2-s)(-2-t)`} start={S(1, 0.15)} size={60} />
        <E x={90} y={410} tex={T`-2-r=-(r+2)`} start={S(1, 0.6)} size={56} color={TOP} />
        <E x={90} y={500} tex={T`-2-r=-(r+2),\ -2-s=-(s+2),\ -2-t=-(t+2)`} start={S(2, 0.1)} size={48} color={TOP} />
        <E x={90} y={585} tex={T`(-1)(-1)(-1)=-1`} start={S(2, 0.5)} size={56} />
      </Win>
      <Box x={70} y={690} w={1220} h={120} start={S(3, 0.2)} color={TOP} width={7} fill="#f2fff7" />
      <E x={90} y={708} tex={T`${cl(TOP, TOPS)}=-P(-2)`} start={S(3, 0.2)} size={64} />
      <Win from={S(4, 0)}>
        <E x={90} y={320} tex={T`P(3)=(3-r)(3-s)(3-t)`} start={S(4, 0.15)} size={60} />
        <E x={90} y={410} tex={T`3-r=-(r-3)`} start={S(4, 0.5)} size={56} color={BOT} />
        <Box x={70} y={530} w={1220} h={120} start={S(4, 0.8)} color={BOT} width={7} fill="#fff6ee" />
        <E x={90} y={548} tex={T`${cl(BOT, BOTS)}=-P(3)`} start={S(4, 0.8)} size={64} />
      </Win>
    </>
  );
};

// ---------- solution 1: finish ----------
const Sol1Finish: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const rowB = (s: string) => T`=${s}`;
  return (
    <>
      <E x={110} y={125} tex={T`P(-2)=(-2)^3-5(-2)^2+10(-2)-17`} start={S(0, 0.05)} size={60} />
      <E x={110} y={225} stages={[
        [S(0, 0.2), rowB('-8')],
        [S(0, 0.35), rowB('-8-20')],
        [S(0, 0.5), rowB('-8-20-20')],
        [S(0, 0.62), rowB('-8-20-20-17')],
        [S(0, 0.82), T`=-8-20-20-17=${cl(TOP, '-65')}`],
      ]} size={64} />
      <Chip x={320} y={330} start={S(0, 0.38)} color={MUT} size={46} soft>20 = 5 × 4</Chip>
      <Chip x={720} y={330} start={S(0, 0.52)} color={MUT} size={46} soft>20 = 10 × 2</Chip>
      <E x={110} y={410} tex={T`\text{top}=-(-65)=${cl(TOP, '65')}`} start={S(1, 0.3)} size={64} />
      <E x={110} y={500} tex={T`P(3)=-5,\quad \text{bottom}=-(-5)=${cl(BOT, '5')}`} start={S(2, 0.3)} size={64} />
      <E x={400} y={615} stages={[[S(3, 0.05), T`\dfrac{${cl(TOP, '65')}}{${cl(BOT, '5')}}`], [S(3, 0.53), T`\dfrac{${cl(TOP, '65')}}{${cl(BOT, '5')}}=13`]]} size={84} />
      {f >= S(3, 0.75) && <Chip x={1380} y={640} start={S(3, 0.75)} color={OK} size={80}>13 · C</Chip>}
      <Confetti x={1560} y={680} start={S(3, 0.78)} seed={7} />
      <Chime start={at(scene, 3, 1) - 4} />
    </>
  );
};

// ---------- solution 2: build ----------
const Sol2Build: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const Y = [125, 225, 325, 425];
  const Yt = 545;
  const dots = ['r', 's', 't'];
  return (
    <>
      <Win from={0} to={S(1, 0) + 8}>
        <E x={960} y={170} tex={T`u^3+\cdots=0`} start={S(0, 0.2)} size={96} center />
        <Label x={960} y={320} start={S(0, 0.45)} size={52} color={MUT} center>roots: the three brackets</Label>
        {dots.map((v, i) => (
          <Chip key={v} x={540 + i * 420} y={440} start={S(0, 0.55 + i * 0.1)} color={VIO} size={48} center>bracket for {v}</Chip>
        ))}
      </Win>
      <Win from={S(1, 0)} to={S(3, 0) + 8}>
        <E x={960} y={130} tex={T`${BR}=(x^2-2x+1)+4=(x-1)^2+4`} start={S(1, 0.3)} size={60} center color={VIO} />
        <E x={960} y={280} tex={T`y=x-1,\ \text{so}\ x=y+1`} start={S(2, 0.25)} size={68} center />
        <Box x={460} y={420} w={1000} h={130} start={S(2, 0.6)} color={VIO} width={7} fill="#f6f3ff" />
        <E x={960} y={440} tex={T`${BR}=${cl(VIO, 'y^2+4')}`} start={S(2, 0.6)} size={72} center />
      </Win>
      <Win from={S(3, 0)} to={S(4, 0) + 8}>
        <TRow y={Y[0]} start={S(3, 0.0)} label={T`(y+1)^3`} cells={[T`y^3`, T`+3y^2`, T`+3y`, T`+1`]} gap={2} />
        <TRow y={Y[1]} start={S(3, 0.1)} label={T`-5(y+1)^2`} cells={['', T`-5y^2`, T`-10y`, T`-5`]} gap={2} />
        <TRow y={Y[2]} start={S(3, 0.2)} label={T`10(y+1)`} cells={['', '', T`+10y`, T`+10`]} gap={2} />
        <TRow y={Y[3]} start={S(3, 0.3)} label={T`-17`} cells={['', '', '', T`-17`]} gap={2} />
        <Ov><line x1={720} y1={Yt - 12} x2={1700} y2={Yt - 12} stroke={MUT} strokeWidth={4} opacity={ease(f, S(3, 0.5), 10)} /></Ov>
        <TRow y={Yt} start={S(3, 0.55)} label={T`\text{total}`} cells={[T`y^3`, T`-2y^2`, T`+3y`, T`-11`]} color={VIO} />
      </Win>
      <Win from={S(4, 0)}>
        <E x={110} y={130} tex={T`y^3-2y^2+3y-11=0`} start={S(4, 0.1)} size={64} />
        <E x={110} y={260} stages={[[S(4, 0.4), T`y^3+3y=2y^2+11`], [S(4, 0.75), T`y(y^2+3)=2y^2+11`]]} size={64} />
        <E x={110} y={420} tex={T`y^2\,(y^2+3)^2=(2y^2+11)^2`.replace(/y\^2/g, cl(C.amber, 'y^2')).replace(/\\,/g, '\\,')} start={S(5, 0.2)} size={68} />
        <Label x={110} y={540} start={S(5, 0.45)} size={46} color={MUT}>every y is now y²</Label>
      </Win>
    </>
  );
};

// ---------- solution 2: finish ----------
const Sol2Finish: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={S(2, 0) + 8}>
        <E x={110} y={125} tex={T`u=y^2+4\ \Rightarrow\ y^2=u-4`} start={S(0, 0.2)} size={60} color={VIO} />
        <E x={110} y={215} tex={T`y^2+3=u-1`} start={S(0, 0.55)} size={60} />
        <E x={110} y={305} tex={T`2y^2+11=2(u-4)+11=2u+3`} start={S(0, 0.75)} size={60} />
        <E x={110} y={445} tex={T`(u-4)(u-1)^2=(2u+3)^2`} start={S(1, 0.15)} size={64} />
        <E x={110} y={555} tex={T`(u-4)(u-1)^2-(2u+3)^2=0`} start={S(1, 0.5)} size={64} />
        <Chip x={1240} y={555} start={S(1, 0.75)} color={VIO} size={46} soft>starts with u³</Chip>
      </Win>
      <Win from={S(2, 0)} to={S(5, 0) + 8}>
        <E x={110} y={125} tex={T`(u-4)(u-1)^2-(2u+3)^2=(u-u_1)(u-u_2)(u-u_3)`} start={S(2, 0.1)} size={52} />
        {['r', 's', 't'].map((v, i) => (
          <Box key={v} x={150 + i * 540} y={225} w={500} h={90} start={S(2, 0.3 + i * 0.1)} color={VIO} width={6} fill="#f6f3ff">
            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 900, color: VIO }}>{['u₁','u₂','u₃'][i]} = bracket for {v}</div>
          </Box>
        ))}
        <Label x={960} y={335} start={S(2, 0.55)} size={44} color={MUT} center>three different brackets, so these are all the roots</Label>
        <E x={110} y={420} tex={T`\text{plug in }u=0`} start={S(2, 0.75)} size={60} />
        <E x={110} y={510} stages={[[S(3, 0.1), T`(0-4)(0-1)^2-(2\cdot0+3)^2`], [S(3, 0.5), T`(0-4)(0-1)^2-(2\cdot0+3)^2=(-4)(1)-9=-13`]]} size={60} />
        <E x={110} y={610} tex={T`(-u_1)(-u_2)(-u_3)=-(u_1u_2u_3)=-13`} start={S(4, 0.1)} size={60} />
        <E x={110} y={705} tex={T`u_1u_2u_3=13`} start={S(4, 0.55)} size={68} color={OK} />
        {/* chime at the END of the line */}
        <Chip x={1180} y={700} start={S(4, 0.75)} color={OK} size={72}>13 · C</Chip>
      </Win>
      <Chime start={at(scene, 4, 1) - 4} />
      <Box x={310} y={290} w={1300} h={330} start={S(5, 0.1)} color={VIO} width={7} fill="#f6f3ff" />
      <E x={960} y={330} tex={T`(x-1)^2+4`} start={S(5, 0.3)} size={96} center color={VIO} />
      <Label x={960} y={470} start={S(5, 0.55)} size={52} center>even x term: no fractions</Label>
      <Label x={960} y={540} start={S(5, 0.75)} size={52} color={OK} center>build the new cubic</Label>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ start: number; end: number; letter: string; value: string; rows: { tex: string; at: number; color?: string }[]; note?: { at: number; text: string }; extra?: React.ReactNode }> = ({ start, end, letter, value, rows, note, extra }) => (
  <>
    <Box x={140} y={250} w={1640} h={570} start={start} end={end} color={RED} width={7} />
    <Chip x={190} y={275} start={start + 2} end={end} color={RED} size={64}>{letter} {value}  ✗</Chip>
    {rows.map((r, i) => <E key={i} x={190} y={400 + i * 100} tex={r.tex} start={r.at} end={end} size={60} color={r.color} />)}
    {note && <Label x={190} y={730} start={note.at} end={end} size={46} color={OK}>✓ {note.text}</Label>}
    {extra}
  </>
);

const Traps: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <ChoiceRow x={290} y={125} show={() => -30} green={2} />
      <TrapCard start={S(0, 0)} end={S(1, 0) - 2} letter="E" value="17"
        rows={[{ tex: T`r\cdot s\cdot t=-P(0)=17`, at: S(0, 0.35) }]}
        note={{ at: S(0, 0.65), text: 'We need the brackets multiplied, not the roots.' }} />
      <TrapCard start={S(1, 0)} end={S(2, 0) - 2} letter="D" value="15"
        rows={[{ tex: T`(x-3)(${brp})=x^3-5x^2+11x-15`, at: S(1, 0.2) }, { tex: T`3\times5=15`, at: S(1, 0.45), color: RED }]}
        note={{ at: S(1, 0.7), text: 'The leftover −(x + 2) was skipped.' }}
        extra={<>
          <Box x={170} y={585} w={560} h={110} start={S(1, 0.65)} end={S(2, 0) - 2} color={RED} width={6} dashed fill="transparent" />
          <E x={200} y={600} tex={T`-(x+2)`} start={S(1, 0.65)} end={S(2, 0) - 2} size={56} color={TOP} />
          <Label x={480} y={612} start={S(1, 0.7)} end={S(2, 0) - 2} size={44} color={RED}>skipped</Label>
        </>} />
      <TrapCard start={S(2, 0)} end={S(3, 0) - 2} letter="B" value="11"
        rows={[{ tex: T`y^3-2y^2+3y-11=0`, at: S(2, 0.2) }, { tex: T`y_1\cdot y_2\cdot y_3=11`, at: S(2, 0.5), color: RED }]}
        note={{ at: S(2, 0.7), text: 'The bracket is y² + 4, not y.' }} />
      <TrapCard start={S(3, 0)} end={INF} letter="A" value="9"
        rows={[{ tex: T`8+20+17=45,\quad 45\div5=9`, at: S(3, 0.2), color: RED }, { tex: T`8+20+${cl(OK, '20')}+17=65`, at: S(3, 0.5) }]}
        note={{ at: S(3, 0.75), text: 'One 20 was lost.' }}
        extra={<>
          <Chip x={190} y={610} start={S(3, 0.55)} color={MUT} size={44} soft>20 = 5 × 4</Chip>
          <Chip x={520} y={610} start={S(3, 0.65)} color={MUT} size={44} soft>20 = 10 × 2</Chip>
        </>} />
    </>
  );
};

// ---------- variant ----------
const VCUBIC = T`x^3-3x^2+5x-9`;
const VBR = (v: string) => T`${v}^2-${v}+4`;
const VPROD = T`(${VBR('r')})(${VBR('s')})(${VBR('t')})`;
const Variant: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Box x={110} y={120} w={1700} h={720} start={0} color={VIO} width={7} />
      <Label x={960} y={145} start={4} size={60} color={VIO} center weight={900}>Your turn</Label>
      <Label x={960} y={240} start={S(0, 0.05)} size={48} center>r, s and t are the roots of</Label>
      <E x={960} y={320} tex={VCUBIC} start={S(0, 0.5)} size={84} center />
      <E x={960} y={510} tex={T`${VPROD}=\,?`} start={S(1, 0.3)} size={60} center color={VIO} />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <Pause scene={scene}>
    <div style={{ position: 'absolute', left: 100, top: 128, width: 1020, fontSize: 44, fontWeight: 700, lineHeight: 1.35 }}>Your turn: <i>r</i>, <i>s</i>, <i>t</i> are the roots of</div>
    <E x={100} y={225} tex={VCUBIC} start={-30} size={68} />
    <E x={100} y={400} tex={T`${VPROD}=\,?`} start={-30} size={48} color={VIO} />
  </Pause>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const vb = cl(VIO, T`x^2-x+4`);
  return (
    <>
      <E x={110} y={125} tex={T`(x-2)(${vb})=x^3-3x^2+6x-8`} start={S(0, 0.3)} size={60} />
      <Box x={90} y={225} w={1720} h={100} start={S(1, 0.2)} color={OK} width={6} fill="#f2fff7" />
      <E x={110} y={238} tex={T`P(x)=x^3-3x^2+5x-9=(x-2)(${vb})-(${cl(TOP, 'x+1')})`} start={S(1, 0.2)} size={52} />
      <E x={110} y={345} tex={T`${cl(VIO, VBR('r'))}=\dfrac{${cl(TOP, 'r+1')}}{${cl(BOT, 'r-2')}}`} start={S(2, 0.2)} size={72} />
      <Chip x={1180} y={385} start={S(2, 0.65)} color={VIO} size={50}>plug in −1 and 2</Chip>
      <E x={110} y={535} tex={T`P(-1)=-1-3-5-9=-18`} start={S(3, 0.1)} size={60} color={TOP} />
      <E x={110} y={615} tex={T`P(2)=8-12+10-9=-3`} start={S(3, 0.45)} size={60} color={BOT} />
      <Label x={110} y={700} start={S(3, 0.75)} size={46} color={MUT}>flip both signs: 18 and 3</Label>
      <E x={1180} y={560} stages={[[S(4, 0.05), T`\dfrac{18}{3}`], [S(4, 0.68), T`\dfrac{18}{3}=6`]]} size={72} />
      <Badge x={1660} y={640} value="6" start={S(4, 0.68)} r={85} />
      <Chime start={at(scene, 4, 1) - 4} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const cut = ease(f, S(1, 0.6), 12);
  return (
    <>
      <Win from={0} to={S(2, 0) + 4}>
        <E x={960} y={140} tex={T`P(x)=(x-3)(${brp})-(x+2)`} start={S(0, 0.1)} size={68} center />
        <Box x={430} y={270} w={1060} h={260} start={S(0, 0.55)} color={VIO} width={7} fill="#f6f3ff" />
        <E x={960} y={298} tex={T`${cl(VIO, '\\text{bracket}')}=\dfrac{${cl(TOP, 'r+2')}}{${cl(BOT, 'r-3')}}`} start={S(0, 0.55)} size={80} center />
        <Chip x={470} y={620} start={S(1, 0.1)} color={TOP} size={50} center>top: plug in −2</Chip>
        <Chip x={1450} y={620} start={S(1, 0.25)} color={BOT} size={50} center>bottom: plug in 3</Chip>
        <E x={960} y={560} tex={T`\dfrac{${cl(TOP, '65')}}{${cl(BOT, '5')}}=13`} start={S(1, 0.35)} size={80} center />
        <E x={1560} y={745} tex={T`r,s,t=?`} start={S(1, 0.5)} size={60} color={MUT} center />
        {f >= S(1, 0.6) && <Ov><line x1={1400} y1={793} x2={1400 + 320 * cut} y2={793} stroke={RED} strokeWidth={8} strokeLinecap="round" /></Ov>}
      </Win>
      {f >= 0 && <SignOff start={S(2, 0.1)} text="Happy solving!" />}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-divide': Sol1Divide,
  'sol1-root': Sol1Root,
  'sol1-factor': Sol1Factor,
  'sol1-finish': Sol1Finish,
  'sol2-build': Sol2Build,
  'sol2-finish': Sol2Finish,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the climbing cubic crossing the axis once, two dashed "?" off the axis. No numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="u">It&apos;s <span style={{ color: RED }}>17?</span></span>]}>
    <div style={{ position: 'relative', width: 620, height: 560 }}>
      <Graph x={20} y={40} sx={112} sy={9.6} ticks={false} stroke={16} axis={12} still />
      {[[130, 60], [300, 20]].map(([cx, cy], i) => (
        <div key={i} style={{ position: 'absolute', left: cx, top: cy, width: 110, height: 110, boxSizing: 'border-box', borderRadius: '50%', border: `7px dashed ${MUT}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900, color: MUT }}>?</div>
      ))}
    </div>
  </ThumbFrame>
);
