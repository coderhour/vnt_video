import { Audio, Easing, Sequence, interpolate, interpolateColors, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer, Choices, Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-slide-line-s-curve';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;
const INK = C.ink, VIO = C.violet, AMB = C.amber, RED = C.red, GRN = C.primary, OK = C.green, GREY = C.muted, BLU = C.blue;
const L = (s: Scene, i: number, t = 0) => at(s, i, t);
const kf = (f: number, a: number[], b: number[]) => interpolate(f, a, b, { ...clamp, easing: Easing.inOut(Easing.cubic) });

// ---------------------------------------------------------------- layout helpers
const Sh: React.FC<{ s?: number; e?: number; x: number; y: number; w?: number; c?: boolean; gap?: number; children: React.ReactNode }> = ({ s = -99, e, x, y, w = 900, c, gap = 20, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 10) * (e === undefined ? 1 : 1 - ease(f, e, 10));
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', top: y, left: c ? x - w / 2 : x, width: c ? w : undefined, display: 'flex', justifyContent: c ? 'center' : 'flex-start', alignItems: 'center', gap, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};
const Eq: React.FC<{ s?: number; e?: number; x?: number; y: number; tex: string; size?: number; color?: string }> = ({ s, e, x = 950, y, tex, size = 56, color }) => (
  <Sh s={s} e={e} x={x} y={y}><Tex tex={tex} size={size} color={color} /></Sh>
);
const Chip: React.FC<{ color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ color, size = 48, solid, children }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 14, border: `5px solid ${color}`, background: solid ? color : '#fff', color: solid ? '#fff' : color, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900 }}>{children}</div>
);
const Txt: React.FC<{ size?: number; color?: string; children: React.ReactNode }> = ({ size = 48, color = INK, children }) => <div style={{ fontSize: size, fontWeight: 800, color }}>{children}</div>;
const Tick: React.FC<{ size?: number }> = ({ size = 52 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={OK} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const Cross: React.FC<{ size?: number }> = ({ size = 52 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={RED} /><path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" /></svg>
);
const Card: React.FC<{ s?: number; e?: number; x: number; y: number; w: number; border?: string; children: React.ReactNode }> = ({ s, e, x, y, w, border, children }) => (
  <Sh s={s} e={e} x={x} y={y}>
    <div style={{ width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', border: border ? `6px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 10 }}>{children}</div>
  </Sh>
);
const Sv: React.FC<{ s?: number; e?: number; o?: number; children: React.ReactNode }> = ({ s = -99, e, o: oo = 1, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 10) * (e === undefined ? 1 : 1 - ease(f, e, 10)) * oo;
  if (o <= 0.001) return null;
  return <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080"><g opacity={o}>{children}</g></svg>;
};
const Tx: React.FC<{ x: number; y: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({ x, y, size = 44, color = INK, anchor = 'middle', children }) => (
  <text x={x} y={y} fontSize={size} fontWeight={900} fill={color} textAnchor={anchor} dominantBaseline="middle" stroke="#fff" strokeWidth={9} paintOrder="stroke" strokeLinejoin="round">{children}</text>
);

// ---------------------------------------------------------------- maths helpers
type V = { sx: number; sy: number; X: (x: number) => number; Y: (y: number) => number };
const mk = (sx: number, sy: number): V => ({ sx, sy, X: (x) => 500 + sx * x, Y: (y) => 450 - sy * y });
const VA = mk(130, 55);
const xb = (x: number) => x * Math.abs(x);
/** x-values where y = m x + c meets y = x|x| (right half x >= 0, left half x < 0). */
const hitsX = (m: number, c: number) => {
  const o: number[] = [];
  let d = m * m + 4 * c;
  if (d >= -1e-9) { const r = Math.sqrt(Math.max(d, 0)); for (const x of d < 1e-9 ? [m / 2] : [(m + r) / 2, (m - r) / 2]) if (x >= 0) o.push(x); }
  d = m * m - 4 * c;
  if (d >= -1e-9) { const r = Math.sqrt(Math.max(d, 0)); for (const x of d < 1e-9 ? [-m / 2] : [(-m + r) / 2, (-m - r) / 2]) if (x < 0) o.push(x); }
  return o.sort((a, b) => a - b);
};

const Plot: React.FC<{ v: V; xt: number[]; yt: number[]; yo?: number; o?: number; children?: React.ReactNode }> = ({ v, xt, yt, yo = 1, o = 1, children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080} viewBox="0 0 1920 1080">
    <defs><clipPath id="bx"><rect x={110} y={76} width={780} height={748} /></clipPath></defs>
    <rect x={110} y={76} width={780} height={748} rx={24} fill="#fff" stroke={C.line} strokeWidth={3} />
    <line x1={110} y1={450} x2={890} y2={450} stroke="#b9bfd3" strokeWidth={4} />
    <line x1={500} y1={76} x2={500} y2={824} stroke="#b9bfd3" strokeWidth={4} />
    {children}
    {xt.map((x) => <text key={x} x={v.X(x) + (v.sy !== 55 && Math.abs(x) >= 2 ? (x < 0 ? 22 : -22) : 0)} y={481} fontSize={38} fontWeight={800} fill={GREY} textAnchor="middle" dominantBaseline="middle" stroke="#fff" strokeWidth={9} paintOrder="stroke">{x < 0 ? `−${-x}` : x}</text>)}
    {yt.map((y) => <text key={y} x={484} y={v.Y(y)} fontSize={38} fontWeight={800} fill={GREY} textAnchor="end" dominantBaseline="middle" opacity={yo} stroke="#fff" strokeWidth={9} paintOrder="stroke">{y < 0 ? `−${-y}` : y}</text>)}
  </svg>
);
const pathOf = (v: V, fn: (x: number) => number, x0: number, x1: number, n = 240) => {
  let d = '';
  for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; d += `${i ? 'L' : 'M'}${v.X(x).toFixed(1)} ${v.Y(fn(x)).toFixed(1)}`; }
  return d;
};
const Curve: React.FC<{ v: V; fn?: (x: number) => number; x0: number; x1: number; p?: number; color?: string; w?: number; o?: number; dash?: string; rot?: number }> = ({ v, fn = xb, x0, x1, p = 1, color = GRN, w = 9, o = 1, dash, rot = 0 }) => {
  if (p <= 0 || o <= 0) return null;
  return (
    <g clipPath="url(#bx)">
      <path d={pathOf(v, fn, x0, x1)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} pathLength={1}
        strokeDasharray={dash ?? (p < 1 ? '1 1' : undefined)} strokeDashoffset={dash || p >= 1 ? undefined : 1 - p} transform={rot ? `rotate(${rot} 500 450)` : undefined} />
    </g>
  );
};
const Ln: React.FC<{ v: V; m: number; c: number; color?: string; w?: number; o?: number; p?: number; dash?: string }> = ({ v, m, c, color = VIO, w = 8, o = 1, p = 1, dash }) => {
  if (p <= 0 || o <= 0) return null;
  const R = 430 / v.sx;
  return (
    <g clipPath="url(#bx)">
      <line x1={v.X(-R)} y1={v.Y(-m * R + c)} x2={v.X(R)} y2={v.Y(m * R + c)} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} pathLength={1}
        strokeDasharray={dash ?? (p < 1 ? '1 1' : undefined)} strokeDashoffset={dash || p >= 1 ? undefined : 1 - p} />
    </g>
  );
};
/** Filled hit dot in maths coordinates; `s` = pop start frame. */
const Dt: React.FC<{ v: V; x: number; y: number; s?: number; color?: string; r?: number; o?: number }> = ({ v, x, y, s, color = AMB, r = 11, o = 1 }) => {
  const f = useCurrentFrame();
  const k = s === undefined ? 1 : Math.max(0, pop(f, s));
  if (k <= 0 || o <= 0) return null;
  return <circle cx={v.X(x)} cy={v.Y(y)} r={r * k} fill={color} stroke="#fff" strokeWidth={4} opacity={o} />;
};
const Ring: React.FC<{ v: V; x: number; y: number; s: number; e?: number; color?: string; r?: number }> = ({ v, x, y, s, e, color = BLU, r = 24 }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 8) * (e === undefined ? 1 : 1 - ease(f, e, 8));
  if (o <= 0.01) return null;
  return <circle cx={v.X(x)} cy={v.Y(y)} r={r} fill="none" stroke={color} strokeWidth={6} opacity={o} />;
};
const Pulse: React.FC<{ v: V; x: number; y: number; s: number }> = ({ v, x, y, s }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 28);
  if (f < s || p >= 0.999) return null;
  return <circle cx={v.X(x)} cy={v.Y(y)} r={14 + 46 * p} fill="none" stroke={AMB} strokeWidth={7} opacity={0.9 * (1 - p)} />;
};
const HitChip: React.FC<{ n: number; s: number; e?: number }> = ({ n, s, e }) => (
  <Sh s={s} e={e} x={1500} y={108}><Chip color={n === 3 ? OK : AMB} size={46} solid>{n} {n === 1 ? 'hit' : 'hits'}</Chip></Sh>
);
const Tag: React.FC<{ s: number; e?: number; y: number; color: string; children: React.ReactNode }> = ({ s, e, y, color, children }) => (
  <Sh s={s} e={e} x={950} y={y} gap={18}><div style={{ width: 22, height: 22, borderRadius: 11, background: color }} /><Txt size={50}>{children}</Txt></Sh>
);
/** The sliding line's label, upper-left of the plot (never shows a value of c). */
const LineLabel: React.FC<{ s: number }> = ({ s }) => <Sv s={s}><Tx x={130} y={200} anchor="start" color={VIO} size={46}>y = 2x + c</Tx></Sv>;

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 1, 0.05);
  const u = ease(f, a, 50);
  const col = interpolateColors(u, [0, 1], [GREY, GRN]);
  return (
    <>
      <Plot v={VA} xt={[]} yt={[]}>
        <Curve v={VA} fn={(x) => x * x} x0={0} x1={3} color={col} />
        <Curve v={VA} fn={(x) => x * x * (1 - 2 * u)} x0={-3} x1={0} color={col} />
        <Ln v={VA} m={1 + u} c={2 * (1 - u)} />
        <Dt v={VA} x={-1} y={1} o={1 - ease(f, a, 10)} />
        <Dt v={VA} x={2} y={4} o={1 - ease(f, a, 10)} />
        {[-2, 0, 2].map((x, i) => <Dt key={x} v={VA} x={x} y={2 * x} s={a + 62 + i * 8} />)}
      </Plot>
      <Sh s={L(scene, 0, 0.3)} e={a} x={1000} y={330}><Chip color={GREY} size={72}>at most 2 hits</Chip></Sh>
      <Sh s={a + 60} x={1000} y={330}><Chip color={OK} size={80} solid>3 hits!</Chip></Sh>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Plot v={VA} xt={[-2, -1, 1, 2]} yt={[-4, -2, 2, 4]}>
        <Curve v={VA} x0={-3} x1={3} />
        <Ln v={VA} m={2} c={0} o={ease(f, L(scene, 2, 0.1), 10)} />
      </Plot>
      <LineLabel s={L(scene, 2, 0.1)} />
      <Card x={950} y={140} w={930}>
        <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.7, whiteSpace: 'normal' }}>
          The line <Tex tex={T`y = 2x + c`} size={50} /> meets the graph of{' '}
          <Mark on={L(scene, 1, 0.5)}><Tex tex={T`y = x|x|`} size={50} /></Mark> at{' '}
          <Mark on={L(scene, 2, 0.4)}>exactly three points</Mark> exactly when{' '}
          <Mark on={L(scene, 2, 0.8)}><Tex tex={T`a < c < b`} size={50} /></Mark>. <span style={{ whiteSpace: 'nowrap' }}>What is{' '}
          <Mark on={L(scene, 3, 0.1)}><Tex tex={T`b - a`} size={50} /></Mark>?</span>
        </div>
      </Card>
      <Choices x={950} y={600} start={() => 0} items={[1, 2, 3, 4, 8].map((n) => <Tex key={n} tex={String(n)} size={50} />)} />
    </>
  );
};

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = 1.6 * Math.sin(f / 48);
  const b1 = L(scene, 1, 0.1);
  return (
    <>
      <Plot v={VA} xt={[-2, -1, 1, 2]} yt={[-4, -2, 2, 4]}>
        <Curve v={VA} x0={-3} x1={3} />
        <Ln v={VA} m={2} c={c} />
        <Dt v={VA} x={0} y={c} color={VIO} r={13} />
        <Tx x={455} y={VA.Y(c) - 34} anchor="end" color={VIO} size={52}>c</Tx>
      </Plot>
      <LineLabel s={0} />
      <Sh s={L(scene, 0, 0.1)} x={950} y={190}><Chip color={VIO} size={56} solid>slope 2: fixed</Chip></Sh>
      <Sh s={L(scene, 0, 0.45)} x={950} y={300} gap={18}><Txt size={80} color={VIO}>↕</Txt><Txt size={50}>only c changes</Txt></Sh>
      <Sv s={b1}>
        <rect x={1300} y={420} width={26} height={380} rx={13} fill={OK} opacity={0.35} />
        <circle cx={1313} cy={420} r={22} fill="#fff" stroke={OK} strokeWidth={8} />
        <circle cx={1313} cy={800} r={22} fill="#fff" stroke={OK} strokeWidth={8} />
        <Tx x={1360} y={420} anchor="start" size={52}>b = ?</Tx>
        <Tx x={1360} y={800} anchor="start" size={52}>a = ?</Tx>
        <Tx x={1360} y={610} anchor="start" size={44} color={GREY}>three hits here</Tx>
      </Sv>
    </>
  );
};

// ============================================================ pause cards
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Plot v={VA} xt={[-2, -1, 1, 2]} yt={[-4, -2, 2, 4]}>
      <Curve v={VA} x0={-3} x1={3} />
      <Ln v={VA} m={2} c={0} />
    </Plot>
    <LineLabel s={0} />
    <Eq s={0} y={120} tex={T`y = 2x + c \text{ meets } y = x|x|`} size={48} />
    <Eq s={0} y={196} tex={T`\text{3 hits} \iff a < c < b,\quad b - a = \,?`} size={48} />
    <Countdown scene={scene} seconds={5} x={1400} y={610} tick={TICK} />
  </>
);

// ============================================================ solution 1
const Curve1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dim = 1 - 0.55 * ease(f, L(scene, 1, 0), 20);
  return (
    <>
      <Plot v={VA} xt={[-2, -1, 1, 2]} yt={[-4, -2, 2, 4]}>
        <rect x={110} y={76} width={390} height={748} fill={VIO} opacity={0.12 * ease(f, L(scene, 0, 0.55), 14) * dim} />
        <rect x={500} y={76} width={390} height={748} fill={GRN} opacity={0.16 * ease(f, L(scene, 0, 0.55), 14) * dim} />
        <Curve v={VA} x0={0} x1={3} p={ease(f, L(scene, 1, 0.3), 110)} />
        <Curve v={VA} x0={0} x1={-3} p={ease(f, L(scene, 2, 0.3), 110)} />
        <Dt v={VA} x={-2} y={-4} s={L(scene, 3, 0.55)} color={RED} />
      </Plot>
      <Sv s={L(scene, 0, 0.55)}>
        <Tx x={300} y={782} size={46} color={VIO}>x &lt; 0</Tx>
        <Tx x={700} y={782} size={46} color={GRN}>x ≥ 0</Tx>
        <line x1={500} y1={76} x2={500} y2={824} stroke={INK} strokeWidth={5} strokeDasharray="14 12" />
      </Sv>
      <Eq s={L(scene, 1, 0.45)} y={170} tex={T`x \ge 0:\;\; y = x \cdot x = x^2`} />
      <Eq s={L(scene, 2, 0.45)} y={310} tex={T`x < 0:\;\; y = x \cdot (-x) = -x^2`} />
      <Eq s={L(scene, 3, 0.15)} y={460} tex={T`(-2)\cdot|-2| = (-2)\cdot 2 = -4`} />
      <Sv s={L(scene, 3, 0.6)}><Tx x={292} y={700} anchor="start" size={44} color={RED}>(−2, −4)</Tx></Sv>
    </>
  );
};

const Start1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Plot v={VA} xt={[-2, -1, 1, 2]} yt={[-4, -2, 2, 4]}>
        <Curve v={VA} x0={-3} x1={3} />
        <Ln v={VA} m={2} c={0} p={ease(f, 8, 60)} />
        {[-2, 0, 2].map((x, i) => <Dt key={x} v={VA} x={x} y={2 * x} s={L(scene, 1, [0.27, 0.45, 0.62][i])} />)}
      </Plot>
      <LineLabel s={30} />
      <Eq s={L(scene, 0, 0.5)} y={200} tex={T`c = 0:\;\; y = 2x`} size={64} />
      <Sh s={L(scene, 1, 0.75)} x={950} y={360} gap={16}><Chip color={OK} size={56} solid>3 hits ✓</Chip></Sh>
    </>
  );
};

const Up1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t3 = L(scene, 3, 0);
  const c = kf(f, [0, 95, t3, t3 + 110], [0, 0.5, 0.5, 1]);
  const hs = hitsX(2, c);
  const n = hs.length;
  const sm = L(scene, 3, 0) + 110;
  const k = 3.5, cx = 1520, cy = 700, R = 125;
  const TP = { x: VA.X(-1), y: VA.Y(-1) };
  const zo = ease(f, t3 + 70, 14);
  return (
    <>
      <Plot v={VA} xt={[-2, -1, 1, 2]} yt={[-4, -2, 2, 4]}>
        <Curve v={VA} x0={-3} x1={3} />
        <Ln v={VA} m={2} c={c} />
        {hs.map((x, i) => <Dt key={i} v={VA} x={x} y={2 * x + c} />)}
        <Ring v={VA} x={2.2247} y={2 * 2.2247 + 0.5} s={L(scene, 1, 0.2)} e={L(scene, 2, 0)} />
        <Ring v={VA} x={-1.7071} y={2 * -1.7071 + 0.5} s={L(scene, 2, 0.2)} e={t3 + 30} />
        <Ring v={VA} x={-0.2929} y={2 * -0.2929 + 0.5} s={L(scene, 2, 0.2)} e={t3 + 30} />
        <Pulse v={VA} x={-1} y={-1} s={sm} />
        {f >= L(scene, 0, 0.4) && f < L(scene, 1, 0) && <line x1={500} y1={450} x2={500} y2={VA.Y(c) + 8} stroke={VIO} strokeWidth={6} />}
      </Plot>
      {f >= L(scene, 0, 0.4) && f < L(scene, 1, 0) && <Sv><polygon points={`${500},${VA.Y(c) - 2} ${490},${VA.Y(c) + 14} ${510},${VA.Y(c) + 14}`} fill={VIO} /></Sv>}
      <LineLabel s={0} />
      <HitChip n={n} s={L(scene, 1, 0.1)} />
      <Tag s={L(scene, 0, 0.5)} y={210} color={VIO}>line above curve</Tag>
      <Tag s={L(scene, 1, 0.3)} y={300} color={BLU}>right: 1 hit</Tag>
      <Tag s={L(scene, 2, 0.3)} y={390} color={BLU}>left: 2 hits</Tag>
      <Tag s={L(scene, 3, 0.55)} y={480} color={AMB}>two hits melt into one</Tag>
      {/* zoom inset around the touch point */}
      {zo > 0.01 && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: zo }} width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs><clipPath id="zoomc"><circle cx={cx} cy={cy} r={R} /></clipPath></defs>
          <circle cx={cx} cy={cy} r={R + 8} fill="#fff" stroke={VIO} strokeWidth={8} />
          <g clipPath="url(#zoomc)">
            <g transform={`translate(${cx} ${cy}) scale(${k}) translate(${-TP.x} ${-TP.y})`}>
              <path d={pathOf(VA, xb, -2, 0, 120)} fill="none" stroke={GRN} strokeWidth={8 / k} />
              <line x1={VA.X(-2)} y1={VA.Y(-4 + c)} x2={VA.X(0)} y2={VA.Y(c)} stroke={VIO} strokeWidth={7 / k} />
              {hs.filter((x) => x < 0).map((x, i) => <circle key={i} cx={VA.X(x)} cy={VA.Y(2 * x + c)} r={11 / k} fill={AMB} stroke="#fff" strokeWidth={4 / k} />)}
            </g>
          </g>
        </svg>
      )}
    </>
  );
};

const Algebra1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a5 = L(scene, 5, 0.5);
  const c = kf(f, [0, a5, a5 + 45], [1, 1, 1.5]);
  const hs = hitsX(2, c);
  return (
    <>
      <Plot v={VA} xt={[-2, -1, 1, 2]} yt={[-4, -2, 2, 4]}>
        <Curve v={VA} x0={-3} x1={3} />
        <Ln v={VA} m={2} c={c} />
        {hs.map((x, i) => <Dt key={i} v={VA} x={x} y={2 * x + c} />)}
        <Ring v={VA} x={-1} y={-1} s={L(scene, 4, 0.2)} e={a5} color={AMB} />
      </Plot>
      <Sv s={L(scene, 4, 0.3)} e={a5}><Tx x={395} y={516} anchor="start" size={40} color={AMB}>(−1, −1)</Tx></Sv>
      <Eq s={L(scene, 0, 0.55)} y={125} tex={T`-x^2 = 2x + c`} />
      <Eq s={L(scene, 1, 0.55)} y={205} tex={T`0 = x^2 + 2x + c`} />
      <Eq s={L(scene, 2, 0.3)} y={285} tex={T`x^2 + 2x + 1 = 1 - c`} />
      <Eq s={L(scene, 2, 0.7)} y={365} tex={T`(x + 1)^2 = 1 - c`} color={VIO} />
      <Eq s={L(scene, 3, 0.35)} y={470} tex={T`1 - c > 0 \;\to\; 2 \text{ answers}`} size={52} />
      <Eq s={L(scene, 3, 0.65)} y={545} tex={T`1 - c = 0 \;\to\; 1 \text{ answer}`} size={52} />
      <Eq s={L(scene, 4, 0.3)} y={735} tex={T`1 - c = 0 \;\Rightarrow\; c = 1,\; x = -1`} color={OK} />
      <HitChip n={hs.length} s={L(scene, 5, 0.05)} />
    </>
  );
};

const Down1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0);
  const c = kf(f, [0, 28, t1 + 40, t1 + 125], [1.5, 0, -0.5, -1]);
  const hs = hitsX(2, c);
  const rot = 180 * ease(f, 8, L(scene, 0, 0.8) - 8);
  const gone = ease(f, t1 + 4, 10);
  const nl = (y: number) => 420 - 190 * y;
  return (
    <>
      <Plot v={VA} xt={[-2, -1, 1, 2]} yt={[-4, -2, 2, 4]}>
        <Curve v={VA} x0={-3} x1={3} />
        <Curve v={VA} x0={-3} x1={3} rot={rot} color={AMB} w={7} dash="0.012 0.012" o={0.9 * (1 - gone)} />
        <Ln v={VA} m={2} c={c} />
        {hs.map((x, i) => <Dt key={i} v={VA} x={x} y={2 * x + c} />)}
        <Pulse v={VA} x={1} y={1} s={t1 + 125} />
      </Plot>
      <Sv s={t1 + 110}><Tx x={665} y={522} anchor="start" size={46} color={AMB}>c = −1</Tx></Sv>
      <Sh s={L(scene, 0, 0.15)} e={t1} x={950} y={200} gap={16}><Txt size={60} color={AMB}>half turn ⟲</Txt></Sh>
      <Sh s={L(scene, 0, 0.8)} e={t1} x={950} y={290}><Txt size={46}>the curve lands on itself</Txt></Sh>
      <Eq s={L(scene, 0, 0.9)} e={t1} y={390} tex={T`y = 2x + c \;\to\; y = 2x - c`} size={52} />
      <HitChip n={hs.length} s={t1 + 8} e={L(scene, 2, 0)} />
      <Sv s={L(scene, 2, 0.1)}>
        <line x1={1400} y1={nl(1.5)} x2={1400} y2={nl(-1.5)} stroke="#b9bfd3" strokeWidth={6} strokeLinecap="round" />
        <line x1={1400} y1={nl(1)} x2={1400} y2={nl(-1)} stroke={OK} strokeWidth={22} strokeLinecap="round" opacity={0.85} />
        <circle cx={1400} cy={nl(1)} r={22} fill="#fff" stroke={OK} strokeWidth={8} />
        <circle cx={1400} cy={nl(-1)} r={22} fill="#fff" stroke={OK} strokeWidth={8} />
        <circle cx={1400} cy={nl(0)} r={7} fill={GREY} />
        <Tx x={1450} y={nl(1)} anchor="start" size={50}>c = 1</Tx>
        <Tx x={1450} y={nl(-1)} anchor="start" size={50}>c = −1</Tx>
        <Tx x={1450} y={nl(0)} anchor="start" size={40} color={GREY}>c = 0</Tx>
      </Sv>
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => (
  <>
    <Plot v={VA} xt={[-2, -1, 1, 2]} yt={[-4, -2, 2, 4]}>
      <Curve v={VA} x0={-3} x1={3} />
      <Ln v={VA} m={2} c={1} dash="0.02 0.016" o={0.6} />
      <Ln v={VA} m={2} c={-1} dash="0.02 0.016" o={0.6} />
      <Dt v={VA} x={-1} y={-1} color={AMB} />
      <Dt v={VA} x={1} y={1} color={AMB} />
    </Plot>
    <Eq s={L(scene, 0, 0.12)} y={250} tex={T`b - a = 1 - (-1)`} size={76} />
    <Eq s={L(scene, 0, 0.6)} y={360} tex={T`= 2`} size={76} color={OK} />
    <Answer x={1450} y={640} value="B" start={L(scene, 0, 0.8)} chime={CHIME} />
  </>
);

// ============================================================ solution 2
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l7 = L(scene, 7, 0), l8 = L(scene, 8, 0);
  const t = kf(f, [l1 + 25, l1 + 150], [0, 1]);
  const sy = kf(f, [l2 + 15, l2 + 105], [55, 110]);
  const v = mk(130, sy);
  const sweep = f >= l7;
  const c = sweep ? kf(f, [l7 + 10, L(scene, 7, 1), l8, l8 + 30], [-1.7, 1.7, 1.7, 0.5]) : 0.5;
  const hs = hitsX(2, c);
  const slope = sweep ? 0 : 2 - 2 * t;
  const yv = (x: number) => slope * x + c;
  const g = (x: number) => xb(x) - 2 * t * x;
  const lit = ease(f, L(scene, 4, 0.1), 12);
  const sample = [-1.7071, -0.2929, 2.2247];
  const vo = ease(f, l2 + 14, 14) * (1 - ease(f, l7, 10));
  return (
    <>
      <Plot v={v} xt={[-2, -1, 1, 2]} yt={[-4, -2, 2, 4]} yo={1 - ease(f, l1 + 25, 10)}>
        <Curve v={v} fn={g} x0={-3} x1={3} o={1 - 0.45 * lit} />
        <Curve v={v} fn={g} x0={0} x1={3} w={13} color={GRN} o={lit} />
        <Ln v={v} m={slope} c={c} />
        {sample.map((x) => <line key={x} x1={v.X(x)} y1={450} x2={v.X(x)} y2={v.Y(yv(x))} stroke={GREY} strokeWidth={4} strokeDasharray="10 8" opacity={vo} />)}
        {sweep && [-1, 1].map((y) => <line key={y} x1={110} y1={v.Y(y)} x2={890} y2={v.Y(y)} stroke={GREY} strokeWidth={4} strokeDasharray="10 8" opacity={ease(f, l7 + 4, 10) * (1 - ease(f, l8, 10))} />)}
        {hs.map((x, i) => <Dt key={i} v={v} x={x} y={yv(x)} />)}
        <Dt v={v} x={1} y={-1} s={L(scene, 5, 0.55)} color={RED} r={14} />
        <Dt v={v} x={-1} y={1} s={L(scene, 6, 0.55)} color={RED} r={14} />
        {f >= L(scene, 6, 0.1) && f < l7 && (
          <g opacity={ease(f, L(scene, 6, 0.1), 8)}>
            <path d="M410 450 A90 90 0 0 1 590 450" fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" />
            <polygon points="590,478 570,448 610,448" fill={VIO} />
          </g>
        )}
        {f >= l8 && <rect x={110} y={v.Y(1)} width={780} height={v.Y(-1) - v.Y(1)} fill={OK} opacity={0.2 * ease(f, l8 + 4, 12)} />}
      </Plot>
      <Sv s={l1 + 100} e={l7}><Tx x={130} y={v.Y(c) - 36} anchor="start" color={VIO} size={46}>y = c</Tx></Sv>
      <Sv s={L(scene, 3, 0.3)} e={l7}>
        <Tx x={v.X(-1)} y={v.Y(1) - 50} size={46} color={AMB}>hill</Tx>
        <Tx x={v.X(1)} y={v.Y(-1) + 56} size={46} color={AMB}>valley</Tx>
      </Sv>
      <Sv s={L(scene, 5, 0.55)} e={l7}><Tx x={v.X(1) + 28} y={v.Y(-1) + 8} anchor="start" size={42} color={RED}>(1, −1)</Tx></Sv>
      <Sv s={L(scene, 6, 0.55)} e={l7}><Tx x={v.X(-1) - 28} y={v.Y(1) - 6} anchor="end" size={42} color={RED}>(−1, 1)</Tx></Sv>
      <HitChip n={hs.length} s={L(scene, 0, 0.5)} />
      <Eq s={L(scene, 1, 0.1)} y={130} tex={T`x|x| = 2x + c`} />
      <Eq s={L(scene, 1, 0.6)} y={210} tex={T`x|x| - 2x = c`} color={VIO} />
      <Eq s={L(scene, 4, 0.4)} y={330} tex={T`x^2 - 2x = (x - 1)^2 - 1`} size={54} />
      <Eq s={L(scene, 5, 0.1)} y={410} tex={T`(x - 1)^2 \ge 0`} size={54} />
      <Eq s={L(scene, 5, 0.3)} y={485} tex={T`\text{lowest: } -1 \text{ at } x = 1`} size={54} />
      <Eq s={l8 + 40} y={560} tex={T`1 - (-1) = 2 \;\checkmark`} size={64} color={OK} />
      <Sh s={L(scene, 9, 0.1)} x={950} y={650}><Chip color={VIO} size={44} solid>see the hits move → slide</Chip></Sh>
      <Sh s={L(scene, 9, 0.5)} x={950} y={735}><Chip color={GRN} size={44} solid>want the ends fast → flatten</Chip></Sh>
    </>
  );
};

// ============================================================ traps
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const figO = f >= L(scene, 3, 0) ? 1 : 0.3;
  const hk = L(scene, 3, 0.3), ek = L(scene, 4, 0.3);
  const nx = (c: number) => 1400 + 200 * c;
  return (
    <>
      <Plot v={VA} xt={[-2, -1, 1, 2]} yt={[-4, -2, 2, 4]} o={figO}>
        <Curve v={VA} x0={-3} x1={3} />
        <Ln v={VA} m={2} c={0} />
        {[-2, 0, 2].map((x) => <Dt key={x} v={VA} x={x} y={2 * x} color={f >= L(scene, 3, 0) ? RED : AMB} />)}
        {f >= L(scene, 3, 0) && f < L(scene, 4, 0) && (
          <g opacity={ease(f, hk, 10)}>
            <line x1={VA.X(-2)} y1={VA.Y(-4)} x2={VA.X(-2)} y2={760} stroke={GREY} strokeWidth={4} strokeDasharray="10 8" />
            <line x1={VA.X(2)} y1={VA.Y(4)} x2={VA.X(2)} y2={760} stroke={GREY} strokeWidth={4} strokeDasharray="10 8" />
            <path d={`M${VA.X(-2)} 740 V780 M${VA.X(-2)} 760 H${VA.X(2)} M${VA.X(2)} 740 V780`} stroke={RED} strokeWidth={8} fill="none" strokeLinecap="round" />
            <Tx x={500} y={800} size={50} color={RED}>4</Tx>
          </g>
        )}
        {f >= L(scene, 4, 0) && (
          <g opacity={ease(f, ek, 10)}>
            <line x1={VA.X(-2)} y1={VA.Y(-4)} x2={850} y2={VA.Y(-4)} stroke={GREY} strokeWidth={4} strokeDasharray="10 8" />
            <line x1={VA.X(2)} y1={VA.Y(4)} x2={850} y2={VA.Y(4)} stroke={GREY} strokeWidth={4} strokeDasharray="10 8" />
            <path d={`M830 ${VA.Y(4)} H870 M850 ${VA.Y(4)} V${VA.Y(-4)} M830 ${VA.Y(-4)} H870`} stroke={RED} strokeWidth={8} fill="none" strokeLinecap="round" />
            <Tx x={810} y={450} size={50} color={RED}>8</Tx>
          </g>
        )}
      </Plot>
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, L(scene, 1, 0), 10) }}>
        <Choices x={950} y={180} start={(i) => L(scene, 0, 0.45 + i * 0.07)} items={[1, 2, 3, 4, 8].map((n) => <Tex key={n} tex={String(n)} size={50} />)} />
      </div>
      <Card s={L(scene, 1, 0.05)} e={L(scene, 2, 0)} x={950} y={150} w={930} border={RED}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}><Cross /><Txt size={52} color={RED}>Choice A: 1</Txt></div>
      </Card>
      <Eq s={L(scene, 1, 0.3)} e={L(scene, 2, 0)} y={340} tex={T`b = 1`} />
      <Eq s={L(scene, 1, 0.65)} e={L(scene, 2, 0)} y={430} tex={T`b - a = 1 \;\textcolor{#21c45d}{-\,(-1)}`} />
      <Sh s={L(scene, 1, 0.8)} e={L(scene, 2, 0)} x={950} y={540}><Txt size={44} color={GREY}>the part we still need</Txt></Sh>
      <Card s={L(scene, 2, 0.05)} e={L(scene, 3, 0)} x={950} y={150} w={930} border={RED}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}><Cross /><Txt size={52} color={RED}>Choice C: 3</Txt></div>
      </Card>
      <Sv s={L(scene, 2, 0.15)} e={L(scene, 3, 0)}>
        <line x1={nx(-1.5)} y1={420} x2={nx(1.5)} y2={420} stroke="#b9bfd3" strokeWidth={6} strokeLinecap="round" />
        {[-1, 0, 1].map((c) => <g key={c}><circle cx={nx(c)} cy={420} r={16} fill={RED} /><Tx x={nx(c)} y={480} size={46}>{c < 0 ? `−${-c}` : c}</Tx></g>)}
        <Tx x={nx(0)} y={340} size={52} color={RED}>count 3</Tx>
      </Sv>
      <Sv s={L(scene, 2, 0.7)} e={L(scene, 3, 0)}>
        <rect x={nx(-1)} y={560} width={nx(1) - nx(-1)} height={26} rx={13} fill={OK} />
        <Tx x={nx(0)} y={640} size={52} color={OK}>length 2</Tx>
      </Sv>
      <Card s={L(scene, 3, 0.05)} e={L(scene, 4, 0)} x={950} y={150} w={930} border={RED}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}><Cross /><Txt size={52} color={RED}>Choice D: 4</Txt></div>
      </Card>
      <Eq s={L(scene, 3, 0.5)} e={L(scene, 4, 0)} y={340} tex={T`2 - (-2) = 4`} />
      <Sh s={L(scene, 3, 0.7)} e={L(scene, 4, 0)} x={950} y={440}><Txt size={44} color={GREY}>these are hits, not values of c</Txt></Sh>
      <Card s={L(scene, 4, 0.05)} x={950} y={150} w={930} border={RED}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}><Cross /><Txt size={52} color={RED}>Choice E: 8</Txt></div>
      </Card>
      <Eq s={L(scene, 4, 0.5)} y={340} tex={T`4 - (-4) = 8`} />
      <Sh s={L(scene, 4, 0.7)} x={950} y={440}><Txt size={44} color={GREY}>a height, not a range of c</Txt></Sh>
    </>
  );
};

// ============================================================ variant
const VV = mk(60, 9);
const VarPlot: React.FC = () => (
  <Plot v={VV} xt={[-6, 6]} yt={[-36, 36]}>
    <Curve v={VV} x0={-6.5} x1={6.5} />
    <Ln v={VV} m={6} c={0} />
    {[-6, 0, 6].map((x) => <Dt key={x} v={VV} x={x} y={6 * x} />)}
  </Plot>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VarPlot />
    <Sh s={L(scene, 0, 0.3)} x={950} y={150}><Tex tex={T`y = 6x + c`} size={60} color={VIO} /><Txt size={50}>meets</Txt><Tex tex={T`y = x|x|`} size={56} /></Sh>
    <Sh s={L(scene, 1, 0.05)} x={950} y={270}><Txt size={50}>at exactly three points exactly when</Txt></Sh>
    <Eq s={L(scene, 1, 0.35)} y={360} tex={T`a < c < b`} size={64} />
    <Eq s={L(scene, 1, 0.8)} y={470} tex={T`b - a = \,?`} size={64} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VarPlot />
    <Eq s={0} y={120} tex={T`y = 6x + c \text{ meets } y = x|x|`} size={48} />
    <Eq s={0} y={196} tex={T`\text{3 hits} \iff a < c < b,\quad b - a = \,?`} size={48} />
    <Countdown scene={scene} seconds={5} x={1400} y={610} tick={TICK} />
  </>
);
const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = kf(f, [10, L(scene, 0, 0.85)], [0, 1]);
  const sy = kf(f, [50, L(scene, 0, 0.95) + 20], [9, 28]);
  const v = mk(60, sy);
  const g = (x: number) => xb(x) - 6 * t * x;
  return (
    <>
      <Plot v={v} xt={[-6, -3, 3, 6]} yt={[]}>
        <Curve v={v} fn={g} x0={-6.5} x1={6.5} />
        <Ln v={v} m={6 - 6 * t} c={0} />
        {[-6, 0, 6].map((x) => <Dt key={x} v={v} x={x} y={(6 - 6 * t) * x} />)}
        <Dt v={v} x={3} y={-9} s={L(scene, 1, 0.6)} color={RED} r={14} />
        <Dt v={v} x={-3} y={9} s={L(scene, 2, 0.4)} color={RED} r={14} />
      </Plot>
      <Sv s={L(scene, 1, 0.6)}><Tx x={v.X(3) + 22} y={v.Y(-9) + 6} anchor="start" size={42} color={RED}>(3, −9)</Tx></Sv>
      <Sv s={L(scene, 2, 0.4)}><Tx x={v.X(-3) - 22} y={v.Y(9) - 6} anchor="end" size={42} color={RED}>(−3, 9)</Tx></Sv>
      <Eq s={L(scene, 0, 0.6)} y={150} tex={T`x \ge 0:\;\; x^2 - 6x`} />
      <Eq s={L(scene, 1, 0.3)} y={260} tex={T`(x - 3)^2 - 9`} color={VIO} />
      <Eq s={L(scene, 3, 0.1)} y={400} tex={T`9 - (-9)`} size={72} />
      <Eq s={L(scene, 3, 0.7)} y={500} tex={T`= 18`} size={72} color={OK} />
      <Answer x={1450} y={680} value="18" start={L(scene, 3, 1)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R = 430 / 130;
  const band = `${VA.X(-R)},${VA.Y(-2 * R + 1)} ${VA.X(R)},${VA.Y(2 * R + 1)} ${VA.X(R)},${VA.Y(2 * R - 1)} ${VA.X(-R)},${VA.Y(-2 * R - 1)}`;
  return (
    <>
      <Plot v={VA} xt={[-2, -1, 1, 2]} yt={[-4, -2, 2, 4]}>
        <polygon points={band} fill={OK} opacity={0.18 * ease(f, 0, 14)} clipPath="url(#bx)" />
        <Curve v={VA} x0={-3} x1={3} />
        <Ln v={VA} m={2} c={1} />
        <Ln v={VA} m={2} c={-1} />
        <Dt v={VA} x={-1} y={-1} />
        <Dt v={VA} x={1} y={1} />
        <Pulse v={VA} x={-1} y={-1} s={L(scene, 1, 0.3)} />
        <Pulse v={VA} x={1} y={1} s={L(scene, 1, 0.3)} />
        <line x1={500} y1={76} x2={500} y2={824} stroke={INK} strokeWidth={5} strokeDasharray="14 12" opacity={ease(f, L(scene, 0, 0.5), 10)} />
      </Plot>
      <Card s={L(scene, 0, 0.3)} x={950} y={190} w={880}><Txt size={44}>1. Split where the inside is zero</Txt></Card>
      <Card s={L(scene, 1, 0.1)} x={950} y={320} w={880}><Txt size={44}>2. Slide the line: two hits melt into one</Txt></Card>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-curve': Curve1,
  'sol1-start': Start1,
  'sol1-up': Up1,
  'sol1-algebra': Algebra1,
  'sol1-down': Down1,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: the S-shaped curve, the line y = 2x with three hits, and the parabola arm x² would draw on the left. No numbers, no answer. */
export const Thumb: React.FC = () => {
  const v: V = { sx: 100, sy: 32, X: (x) => 330 + 100 * x, Y: (y) => 235 - 32 * y };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How Far Can', <span key="b">It <span style={{ color: RED }}>Slide</span>?</span>]}>
      <svg width={660} height={480} viewBox="0 0 660 470">
        <line x1={20} y1={235} x2={640} y2={235} stroke="#b9bfd3" strokeWidth={5} />
        <line x1={330} y1={10} x2={330} y2={460} stroke="#b9bfd3" strokeWidth={5} />
        <path d={pathOf(v, xb, -2.4, 2.4, 160)} fill="none" stroke={GRN} strokeWidth={15} strokeLinecap="round" />
        <line x1={v.X(-2.5)} y1={v.Y(-5)} x2={v.X(2.5)} y2={v.Y(5)} stroke={VIO} strokeWidth={11} strokeLinecap="round" />
        {[-2, 0, 2].map((x) => <circle key={x} cx={v.X(x)} cy={v.Y(2 * x)} r={19} fill={AMB} stroke="#fff" strokeWidth={6} />)}
      </svg>
    </ThumbFrame>
  );
};
