import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-15-sat-gym-fee-inequality';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- the maths (same formulas as verify.py) ----------
type Fn = (x: number) => number;
export const costA = (k: number): Fn => (n) => k + 30 * n;
export const costB: Fn = (n) => 45 * n;
export const GREEN = C.primary; // Gym A
export const VIO = C.violet; // Gym B
export const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
/** A coloured relation symbol that keeps its spacing. */
export const rel = (hex: string, s: string) => `\\mathrel{\\color{${hex}}${s}}`;

// ---------- small drawing helpers ----------
const Dumbbell: React.FC<{ size?: number; color: string }> = ({ size = 64, color }) => (
  <svg width={size} height={size * 0.6} viewBox="0 0 100 60">
    <rect x={0} y={18} width={12} height={24} rx={4} fill={color} />
    <rect x={12} y={6} width={14} height={48} rx={5} fill={color} />
    <rect x={26} y={26} width={48} height={8} rx={4} fill={color} />
    <rect x={74} y={6} width={14} height={48} rx={5} fill={color} />
    <rect x={88} y={18} width={12} height={24} rx={4} fill={color} />
  </svg>
);

/** A gym card: A = fee k + $30/month (green), B = $45/month, no fee (violet). */
export const GymCard: React.FC<{ who: 'A' | 'B'; x: number; y: number; w: number; s?: number; start: number; feeGlow?: number; o?: number }> = ({ who, x, y, w, s = 1, start, feeGlow = 0, o = 1 }) => {
  const f = useCurrentFrame();
  const col = who === 'A' ? GREEN : VIO;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 30, border: `7px solid ${col}`, padding: `${18 * s}px ${30 * s}px ${22 * s}px`, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: Math.min(1, p) * o, transform: `scale(${0.85 + 0.15 * Math.min(1, p)})`, transformOrigin: '50% 50%' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginBottom: 6 * s }}>
        <Dumbbell color={col} size={80 * s} />
        <div style={{ fontSize: 56 * s, fontWeight: 900, color: col }}>Gym {who}</div>
      </div>
      {who === 'A' ? (
        <>
          <div style={{ display: 'inline-block', borderRadius: 16, padding: '2px 16px', margin: '0 -16px', background: `rgba(245,159,10,${0.22 * feeGlow})`, boxShadow: `0 0 0 ${5 * feeGlow}px rgba(245,159,10,${feeGlow})` }}>
            <Tex tex={'\\text{fee } k'} size={60 * s} />
          </div>
          <div><Tex tex={'+\\$30\\text{ / month}'} size={58 * s} /></div>
        </>
      ) : (
        <>
          <div><Tex tex={'\\$45\\text{ / month}'} size={60 * s} /></div>
          <div style={{ fontSize: 50 * s, fontWeight: 800, color: C.muted, lineHeight: 1.5 }}>no fee</div>
        </>
      )}
    </div>
  );
};

type Mk = { m: number; color: string; o: number };
/** Month strip: 10 boxes numbered 1-10, some outlined. */
const MonthStrip: React.FC<{ x: number; y: number; box?: number; gap?: number; start: number; marks?: Mk[] }> = ({ x, y, box = 120, gap = 14, start, marks = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {range(10).map((i) => {
        const mk = marks.find((q) => q.m === i + 1);
        const o = mk ? mk.o : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 2, 10), width: box, height: box * 0.8, boxSizing: 'border-box', background: C.card, borderRadius: 18, border: `${7 * o}px solid ${mk ? mk.color : 'transparent'}`, boxShadow: o > 0 ? `0 6px 20px ${mk!.color}33` : '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, color: o > 0 ? mk!.color : C.muted }}>
            {i + 1}
          </div>
        );
      })}
    </div>
  );
};

const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string }> = ({ x, y, tex, start, size = 56, color }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; color: string; start: number; children: React.ReactNode; size?: number }> = ({ x, y, color, start, children, size = 44 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: color, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

/** Number line with a closed dot, an open dot and a shaded segment. Positions are in units of `lo`..`hi`. */
const NumLine: React.FC<{ x0: number; y: number; lo: number; hi: number; u: number; ticks: number[]; start: number; closed: number; open: number; dotsO: number; segO: number; pulse?: number; labs?: { v: number; text: string; color: string; o: number }[]; goal?: number; goalO?: number }> = ({ x0, y, lo, hi, u, ticks, start, closed, open, dotsO, segO, pulse = 0, labs = [], goal, goalO = 0 }) => {
  const f = useCurrentFrame();
  const px = (v: number) => x0 + (v - lo) * u;
  const pr = 1 + 0.28 * pulse;
  return (
    <Stage>
      <g opacity={ease(f, start, 12)}>
        <line x1={px(lo)} y1={y} x2={px(hi)} y2={y} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        {ticks.map((t) => (
          <g key={t}>
            <line x1={px(t)} y1={y - 12} x2={px(t)} y2={y + 12} stroke={C.ink} strokeWidth={4} />
            <text x={px(t)} y={y + 52} textAnchor="middle" fill={C.muted} fontFamily={NUNITO} fontWeight={800} fontSize={44}>{t}</text>
          </g>
        ))}
      </g>
      <line x1={px(closed)} y1={y} x2={px(closed) + (px(open) - px(closed)) * segO} y2={y} stroke={C.primary} strokeWidth={18} strokeLinecap="butt" opacity={0.55} />
      <circle cx={px(closed)} cy={y} r={20 * pr} fill={C.green} stroke={C.card} strokeWidth={4} opacity={dotsO} />
      <circle cx={px(open)} cy={y} r={20} fill={C.card} stroke={C.red} strokeWidth={8} opacity={dotsO} />
      {goal !== undefined && goalO > 0 && <circle cx={px(goal)} cy={y} r={14} fill={C.amber} stroke={C.card} strokeWidth={4} opacity={goalO} />}
      {labs.map((l) => (
        <text key={l.text} x={px(l.v)} y={y - 46} textAnchor="middle" fill={l.color} opacity={l.o} fontFamily={NUNITO} fontWeight={900} fontSize={52}>{l.text}</text>
      ))}
    </Stage>
  );
};

// ---------- plot helper (maths coordinates, y up) ----------
type Curve = { fn: Fn; color: string; w?: number; o?: number; p?: number };
type PlotProps = { ox: number; oy: number; kx: number; ky: number; xr: [number, number]; yr: [number, number]; id: string; curves: Curve[]; xt?: number[]; yt?: number[]; size?: number; children?: (m: (x: number, y: number) => Pt) => React.ReactNode };
const Plot: React.FC<PlotProps> = ({ ox, oy, kx, ky, xr, yr, id, curves, xt = [], yt = [], size = 40, children }) => {
  const m = (x: number, y: number): Pt => [ox + x * kx, oy - y * ky];
  const [x0, y1] = m(xr[0], yr[1]);
  const [x1, y0] = m(xr[1], yr[0]);
  const path = (fn: Fn) => {
    const pts: string[] = [];
    for (let x = xr[0]; x <= xr[1] + 1e-9; x += 0.05) pts.push(m(x, fn(x)).join(' '));
    return `M ${pts.join(' L ')}`;
  };
  const [ax, ay] = m(0, 0);
  const head = (x: number, y: number, dx: number, dy: number) => `M ${x - 14 * dx - 9 * dy} ${y - 14 * dy + 9 * dx} L ${x} ${y} L ${x - 14 * dx + 9 * dy} ${y - 14 * dy - 9 * dx}`;
  return (
    <>
      <defs>
        <clipPath id={id}><rect x={x0} y={y1} width={x1 - x0} height={y0 - y1} /></clipPath>
      </defs>
      <rect x={x0} y={y1} width={x1 - x0} height={y0 - y1} rx={18} fill={C.card} />
      <g stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <line x1={x0 + 8} y1={ay} x2={x1 - 4} y2={ay} />
        <line x1={ax} y1={y0 - 8} x2={ax} y2={y1 + 4} />
        <path d={head(x1 - 4, ay, 1, 0)} />
        <path d={head(ax, y1 + 4, 0, -1)} />
      </g>
      <g fill={C.muted} fontFamily={NUNITO} fontWeight={800} fontSize={size - 4} textAnchor="middle">
        {xt.map((t) => <text key={`x${t}`} x={m(t, 0)[0]} y={ay + 24} dominantBaseline="central">{t}</text>)}
        {yt.map((t) => <text key={`y${t}`} x={ax - 14} y={m(0, t)[1]} textAnchor="end" dominantBaseline="central">{t}</text>)}
      </g>
      <g clipPath={`url(#${id})`}>
        {curves.map((c, i) => (c.o ?? 1) <= 0 || (c.p ?? 1) <= 0 ? null : (
          <path key={i} d={path(c.fn)} fill="none" stroke={c.color} strokeWidth={c.w ?? 8} strokeLinecap="round" opacity={c.o ?? 1} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - (c.p ?? 1)} />
        ))}
      </g>
      {children?.(m)}
    </>
  );
};

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.card} strokeWidth={9} strokeLinejoin="round">{text}</text>
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.amber, r = 13, o = 1 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke={C.card} strokeWidth={4} opacity={o} />;

// ---------- the prompt card ----------
/** Highlights its text while line `i` of the scene is being read. */
const Sn: React.FC<{ scene: Scene; i: number; f: number; children: React.ReactNode }> = ({ scene, i, f, children }) => {
  const on = f >= at(scene, i, 0) && f < at(scene, i + 1, 0);
  return <span style={{ background: on ? C.primarySoft : 'transparent', borderRadius: 10, padding: '0 6px', margin: '0 -6px', boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{children}</span>;
};

const PromptCard: React.FC<{ x: number; y: number; w: number; f: number; scene: Scene; size?: number; hi?: boolean; mark?: number }> = ({ x, y, w, f, scene, size = 42, hi = true, mark }) => {
  const sn = (i: number, c: React.ReactNode) => (hi ? <Sn scene={scene} i={i} f={f}>{c}</Sn> : c);
  const t = (s: string) => <Tex tex={s} size={size + 6} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 42px', fontSize: size, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
      {sn(1, <>Gym A charges a one-time fee of {t('k')} dollars, plus {t('\\$30')} each month.</>)}{' '}
      {sn(2, <>Gym B charges {t('\\$45')} each month, and no fee.</>)}{' '}
      {sn(3, <>For {t('9')} months, Gym A costs less in total than Gym B.</>)}{' '}
      {sn(4, <>For {t('8')} months, Gym A {mark === undefined ? 'does not cost less' : <Mark on={mark}><span style={{ color: C.red }}>does not cost less</span></Mark>} in total than Gym B.</>)}{' '}
      {sn(5, <>If {t('k')} is a whole number, what is the <b>least</b> possible value of {t('k')}?</>)}
    </div>
  );
};

const CHOICES = ['120', '121', '134', '135'];
const ChoiceRow: React.FC<{ x: number; y: number; f: number; start: (i: number) => number; hot?: (i: number) => number; size?: number }> = ({ x, y, f, start, hot = () => 0, size = 52 }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
    {CHOICES.map((c, i) => (
      <div key={c} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 20, padding: '10px 28px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', border: `${6 * hot(i)}px solid ${C.primary}`, display: 'flex', alignItems: 'center', gap: 14 }}>
        <span style={{ color: C.muted, fontSize: 40, fontWeight: 900 }}>{'ABCD'[i]}</span>
        <Tex tex={c} size={size} />
      </div>
    ))}
  </div>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chip = at(scene, 1, 0.55);
  const slip = chip + 4;
  const wob = f > slip ? Math.sin((f - slip) * 0.7) * 5 * Math.max(0, 1 - (f - slip) / 90) : 0;
  const glow = ease(f, at(scene, 0, 0.3), 10) * fadeTo(f, at(scene, 1, 0), 0, 12);
  return (
    <>
      <GymCard who="A" x={180} y={110} w={700} start={4} feeGlow={glow} />
      <GymCard who="B" x={1040} y={110} w={700} start={9} />
      <MonthStrip x={297} y={500} start={14} />
      <div style={{ position: 'absolute', left: 297, top: 625, fontSize: 40, fontWeight: 800, color: C.muted, ...fadeUp(f, 30) }}>months</div>
      <div style={{ position: 'absolute', left: 960 - 330, top: 710, width: 660, boxSizing: 'border-box', textAlign: 'center', transform: `rotate(${wob}deg)`, background: C.card, border: `6px solid ${C.red}`, borderRadius: 26, padding: '12px 0', fontSize: 62, fontWeight: 900, color: C.red, whiteSpace: 'nowrap', boxShadow: '0 8px 30px rgba(239,67,67,0.18)', ...fadeUp(f, chip) }}>
        does not cost less
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const vant = at(scene, 8, 0.1);
  const hot = (i: number) => {
    const a = i < 2 ? at(scene, 6, 0) : at(scene, 7, 0);
    const b = i < 2 ? at(scene, 7, 0) : at(scene, 8, 0);
    return f >= a && f < b ? 1 : 0;
  };
  return (
    <>
      <GymCard who="A" x={60} y={120} w={600} s={0.85} start={2} />
      <GymCard who="B" x={60} y={390} w={600} s={0.85} start={4} />
      <Pill x={720} y={95} color={VIO} style={fadeUp(f, 0)}>SAT-style · Level 5</Pill>
      <PromptCard x={720} y={175} w={1140} f={f} scene={scene} />
      <ChoiceRow x={720} y={700} f={f} start={(i) => 10 + i * 3} hot={hot} />
      <div style={{ position: 'absolute', left: 80, top: 690, ...fadeUp(f, vant) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 84, color: VIO }}>Vantee</span>
        <span style={{ fontSize: 38, fontWeight: 700, color: C.muted, marginLeft: 20 }}>your math tutor</span>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g9 = ease(f, at(scene, 0, 0.25), 10);
  const r8 = ease(f, at(scene, 0, 0.65), 10);
  return (
    <>
      <GymCard who="A" x={230} y={100} w={640} s={0.7} start={0} />
      <GymCard who="B" x={1050} y={100} w={640} s={0.7} start={0} />
      <MonthStrip x={297} y={350} start={0} marks={[{ m: 9, color: C.green, o: g9 }, { m: 8, color: C.red, o: r8 }]} />
      <div style={{ position: 'absolute', left: 297 + 7 * 134 + 60 - 200, top: 460, width: 400, textAlign: 'center', fontSize: 44, fontWeight: 900, color: C.red, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 0, 0.7)) }}>A NOT cheaper</div>
      <div style={{ position: 'absolute', left: 297 + 8 * 134 + 60 - 200, top: 515, width: 400, textAlign: 'center', fontSize: 44, fontWeight: 900, color: C.green, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 0, 0.3)) }}>A cheaper</div>
      <div style={{ position: 'absolute', left: 230, top: 590, width: 1500, fontSize: 48, fontWeight: 700, lineHeight: 1.5, ...fadeUp(f, at(scene, 0, 0.1)) }}>
        9 months: Gym A costs less. 8 months: Gym A <Mark on={at(scene, 0, 0.7)}><span style={{ color: C.red }}>does not cost less</span></Mark>.
      </div>
      <div style={{ position: 'absolute', left: 230, top: 705, whiteSpace: 'nowrap', background: C.card, border: `6px solid ${C.primary}`, borderRadius: 28, padding: '8px 40px', boxShadow: '0 8px 24px rgba(12,194,129,0.18)', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, at(scene, 1, 0.3)) }}>
        <Mark on={at(scene, 1, 0.45)}>least</Mark> <Mark on={at(scene, 1, 0.55)}>whole</Mark> number <Tex tex="k = \,?" size={60} />
      </div>
    </>
  );
};

const makePause = (seconds: number, variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {variant ? <VariantCard x={80} y={150} w={1100} f={f} size={40} /> : (
        <>
          <PromptCard x={80} y={130} w={1100} f={f} scene={scene} size={40} hi={false} />
          <ChoiceRow x={80} y={620} f={f} start={() => 10} size={50} />
        </>
      )}
      <Countdown scene={scene} seconds={seconds} x={1530} y={480} tick={TICK} />
    </>
  );
};

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 800;
  const ltHot = ease(f, at(scene, 2, 0.75), 10);
  return (
    <>
      <GymCard who="A" x={60} y={140} w={640} s={0.9} start={0} />
      <GymCard who="B" x={60} y={430} w={640} s={0.9} start={0} />
      <TexRow x={X} y={140} start={at(scene, 0, 0.4)} tex={`A:\\; k + 30n`} color={GREEN} />
      <TexRow x={X + 470} y={140} start={at(scene, 0, 0.7)} tex="B:\; 45n" color={VIO} />
      <div style={{ position: 'absolute', left: X, top: 235, display: 'flex', alignItems: 'center', gap: 16, fontSize: 42, fontWeight: 800, color: C.muted, ...fadeUp(f, at(scene, 0, 0.8)) }}>
        <Tex tex="n" size={48} color={C.muted} /> = months
      </div>
      <TexRow x={X} y={340} start={at(scene, 1, 0.1)} tex={`30 \\cdot 9 = 270`} />
      <TexRow x={X + 520} y={340} start={at(scene, 1, 0.55)} tex={`45 \\cdot 9 = 405`} />
      <div style={{ position: 'absolute', left: X, top: 450, whiteSpace: 'nowrap', borderRadius: 18, boxShadow: `0 0 0 ${5 * ltHot}px ${C.amber}`, padding: '0 12px', margin: '0 -12px', ...fadeUp(f, at(scene, 2, 0.4)) }}>
        <Tex tex={`k + 270 ${rel(ltHot > 0.5 ? C.amber : C.ink, '<')} 405`} size={60} />
      </div>
      <Tag x={X} y={575} color={C.amber} start={at(scene, 3, 0.1)}>−270 on both sides</Tag>
      <TexRow x={X} y={665} start={at(scene, 3, 0.55)} tex={`k < 135`} size={72} />
    </>
  );
};

const Sol1b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 120;
  const geHot = ease(f, at(scene, 2, 0.7), 10);
  const dots = ease(f, at(scene, 4, 0.55), 12);
  const seg = ease(f, at(scene, 4, 0.6), 22);
  const reveal = at(scene, 5, 0.88);
  const pulse = f >= reveal ? Math.abs(Math.sin((f - reveal) * 0.22)) * ease(f, reveal, 6) * fadeTo(f, reveal + 70, 0, 10) : 0;
  const lo = 115;
  const u = 52;
  return (
    <>
      <TexRow x={X} y={110} start={at(scene, 0, 0.25)} tex="30 \cdot 8 = 240" />
      <TexRow x={X + 560} y={110} start={at(scene, 0, 0.5)} tex="45 \cdot 8 = 360" />
      <TexRow x={X} y={200} start={at(scene, 0, 0.8)} tex={`${cl(GREEN, 'k + 240')} \\;?\\; ${cl(VIO, '360')}`} />
      <div style={{ position: 'absolute', left: X, top: 305, whiteSpace: 'nowrap', background: C.card, border: `5px solid ${C.red}`, borderRadius: 24, padding: '8px 34px', display: 'flex', alignItems: 'center', gap: 22, fontSize: 48, fontWeight: 900, boxShadow: '0 6px 20px rgba(239,67,67,0.14)', ...fadeUp(f, at(scene, 1, 0.25)) }}>
        <span style={{ color: C.red }}>does not cost less</span> <Tex tex="=" size={52} /> <span>costs the same or more</span> <Tex tex="=" size={52} /> <Tex tex={`${cl(C.green, '\\ge')}`} size={72} />
        <span style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 40, ...fadeUp(f, at(scene, 1, 0.75)) }}>tie ✓</span>
      </div>
      <div style={{ position: 'absolute', left: X, top: 430, whiteSpace: 'nowrap', borderRadius: 18, boxShadow: `0 0 0 ${5 * geHot}px ${C.green}`, padding: '0 12px', margin: '0 -12px', ...fadeUp(f, at(scene, 2, 0.5)) }}>
        <Tex tex={`k + 240 ${rel(geHot > 0.5 ? C.green : C.ink, '\\ge')} 360`} size={60} />
      </div>
      <Tag x={X + 620} y={440} color={C.amber} start={at(scene, 3, 0.05)}>−240 on both sides</Tag>
      <TexRow x={X + 1180} y={430} start={at(scene, 3, 0.55)} tex="k \ge 120" size={64} />
      <NumLine x0={160} y={660} lo={lo} hi={140} u={u} ticks={[115, 120, 125, 130, 135, 140]} start={at(scene, 4, 0.1)} closed={120} open={135} dotsO={dots} segO={seg} pulse={pulse}
        labs={[{ v: 120, text: 'k ≥ 120', color: C.green, o: ease(f, at(scene, 4, 0.2), 10) }, { v: 135, text: 'k < 135', color: C.red, o: ease(f, at(scene, 4, 0.45), 10) }]} />
      <div style={{ position: 'absolute', left: 1500, top: 545, whiteSpace: 'nowrap', background: C.green, color: '#fff', borderRadius: 24, padding: '8px 30px', boxShadow: '0 12px 30px rgba(33,196,93,0.3)', opacity: ease(f, reveal, 8), transform: `scale(${pop(f, reveal)})` }}>
        <Tex tex="k = 120" size={64} color="#fff" />
      </div>
      <Sequence from={reveal} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Confetti x={1640} y={585} start={reveal} seed={13} />
      <TexRow x={X} y={760} start={at(scene, 6, 0.2)} tex="120 + 240 = 360 = 45 \cdot 8" />
      <div style={{ position: 'absolute', left: X + 1010, top: 765, whiteSpace: 'nowrap', background: C.card, border: `5px solid ${C.green}`, borderRadius: 24, padding: '4px 26px', fontSize: 44, fontWeight: 900, color: C.green, ...fadeUp(f, at(scene, 6, 0.6)) }}>
        tie → A not cheaper ✓
      </div>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const BW = 150; // one month's savings = a block of 15
  const bx = 120;
  const viz = fadeTo(f, at(scene, 5, 0.05), 0, 10);
  const blockOn = (i: number) => {
    if (i < 8) return ease(f, at(scene, 2, 0.12 + (0.7 * i) / 8), 8);
    return ease(f, at(scene, 4, 0.1), 10);
  };
  const dots = ease(f, at(scene, 5, 0.5), 12);
  const seg = ease(f, at(scene, 5, 0.55), 22);
  const reveal = at(scene, 5, 0.85);
  const pulse = f >= reveal ? Math.abs(Math.sin((f - reveal) * 0.22)) * ease(f, reveal, 6) * fadeTo(f, reveal + 70, 0, 10) : 0;
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 120, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 24, ...fadeUp(f, at(scene, 0, 0.35)) }}>
        <Tex tex="45 - 30 = 15" size={64} />
        <span style={{ fontSize: 48, fontWeight: 800, color: C.green }}>saved per month</span>
      </div>
      <div style={{ opacity: viz }}>
        <div style={{ position: 'absolute', left: bx, top: 250, width: 8.5 * BW, height: 90, boxSizing: 'border-box', background: 'rgba(239,67,67,0.14)', border: `5px solid ${C.red}`, borderRadius: 20, display: 'flex', alignItems: 'center', paddingLeft: 30, gap: 20, ...fadeUp(f, at(scene, 1, 0.1)) }}>
          <span style={{ fontSize: 48, fontWeight: 900, color: C.red }}>Gym A starts behind: fee</span> <Tex tex="k" size={60} color={C.red} />
        </div>
        {range(9).map((i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: bx + i * BW, top: 370, width: BW - 10, height: 100, boxSizing: 'border-box', background: C.green, borderRadius: 16, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: blockOn(i), transform: `translateY(${(1 - blockOn(i)) * -30}px)` }}>15</div>
            <div style={{ position: 'absolute', left: bx + i * BW, top: 472, width: BW - 10, textAlign: 'center', fontSize: 42, fontWeight: 800, color: C.muted, opacity: blockOn(i) }}>{i + 1}</div>
          </div>
        ))}
      </div>
      <TexRow x={120} y={545} start={at(scene, 2, 0.8)} tex="15 \cdot 8 = 120" />
      <TexRow x={1000} y={545} start={at(scene, 4, 0.2)} tex="15 \cdot 9 = 135" />
      <div style={{ position: 'absolute', left: 120, top: 635, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 22, ...fadeUp(f, at(scene, 3, 0.4)) }}>
        <span style={{ fontSize: 44, fontWeight: 800, color: C.red }}>not cheaper yet</span> <Tex tex="\Rightarrow\; k \ge 120" size={60} />
      </div>
      <div style={{ position: 'absolute', left: 1000, top: 635, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 22, ...fadeUp(f, at(scene, 4, 0.55)) }}>
        <span style={{ fontSize: 44, fontWeight: 800, color: C.green }}>cheaper now</span> <Tex tex="\Rightarrow\; k < 135" size={60} />
      </div>
      <NumLine x0={160} y={400} lo={115} hi={140} u={52} ticks={[115, 120, 125, 130, 135, 140]} start={at(scene, 5, 0.3)} closed={120} open={135} dotsO={dots} segO={seg} pulse={pulse}
        labs={[{ v: 120, text: 'k ≥ 120', color: C.green, o: ease(f, at(scene, 5, 0.4), 10) }, { v: 135, text: 'k < 135', color: C.red, o: ease(f, at(scene, 5, 0.5), 10) }]} />
      <div style={{ position: 'absolute', left: 1560, top: 340, whiteSpace: 'nowrap', background: C.green, color: '#fff', borderRadius: 24, padding: '8px 30px', boxShadow: '0 12px 30px rgba(33,196,93,0.3)', opacity: ease(f, reveal, 8), transform: `scale(${pop(f, reveal)})` }}>
        <Tex tex="k = 120" size={64} color="#fff" />
      </div>
      <Tag x={120} y={745} color={VIO} start={at(scene, 6, 0.55)}>inequalities: always works</Tag>
      <Tag x={900} y={745} color={C.primary} start={at(scene, 6, 0.75)}>savings: faster</Tag>
    </>
  );
};

const Sol3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const step = at(scene, 4, 0.2);
  const k = f >= step ? 119 : 120;
  const flash = ease(f, step, 6) * fadeTo(f, step + 10, 0, 14);
  const pO = ease(f, at(scene, 0, 0.3), 14);
  const ox = 960;
  const sx = 10 + ((k - 110) / 20) * 500;
  const lineP = ease(f, at(scene, 2, 0.05), 30);
  const tieO = ease(f, at(scene, 2, 0.7), 10);
  const v9 = ease(f, at(scene, 3, 0.15), 12);
  const v8 = ease(f, at(scene, 4, 0.3), 10);
  const showEq1 = f >= at(scene, 4, 0.0) ? 1 : 0;
  void showEq1;
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 120, width: 760, height: 700, boxSizing: 'border-box', background: C.card, borderRadius: 26, border: `4px solid ${C.line}`, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 0, 0.2)) }}>
        <div style={{ height: 64, borderBottom: `4px solid ${C.line}`, padding: '8px 28px', fontSize: 38, fontWeight: 800, color: C.muted }}>graphing calculator</div>
        <div style={{ padding: '14px 28px', borderBottom: `3px solid ${C.line}`, display: 'flex', gap: 24, alignItems: 'center', opacity: ease(f, at(scene, 1, 0.25), 10) }}>
          <div style={{ width: 20, height: 20, borderRadius: 10, background: VIO }} />
          <Tex tex="y = 45x" size={52} />
        </div>
        <div style={{ padding: '14px 28px', borderBottom: `3px solid ${C.line}`, display: 'flex', gap: 24, alignItems: 'center', opacity: ease(f, at(scene, 1, 0.5), 10) }}>
          <div style={{ width: 20, height: 20, borderRadius: 10, background: GREEN }} />
          <Tex tex="y = k + 30x" size={52} />
        </div>
        <div style={{ padding: '12px 28px 0', opacity: ease(f, at(scene, 1, 0.75), 10) }}>
          <div style={{ display: 'flex', gap: 24, alignItems: 'center', marginBottom: 6 }}>
            <div style={{ width: 20, height: 20, borderRadius: 10, background: C.amber }} />
            <Tex tex={`k = ${k}`} size={56} color={flash > 0.01 ? C.red : undefined} />
          </div>
          <svg width={640} height={46} style={{ marginLeft: 44 }}>
            <line x1={10} y1={23} x2={530} y2={23} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
            <line x1={10} y1={23} x2={sx} y2={23} stroke={C.amber} strokeWidth={8} strokeLinecap="round" />
            <circle cx={sx} cy={23} r={18 + 6 * flash} fill={C.amber} />
          </svg>
        </div>
        <div style={{ position: 'absolute', left: 28, top: 420, width: 700, opacity: ease(f, at(scene, 3, 0.2), 10) * fadeTo(f, at(scene, 4, 0.1), 0, 8) }}>
          <div><Tex tex="x = 9" size={52} /></div>
          <div style={{ marginTop: 6 }}><Tex tex="A = 390,\;\; B = 405" size={52} /></div>
          <div style={{ marginTop: 6, opacity: ease(f, at(scene, 3, 0.55), 10) }}><Tex tex={`390 < 405 \\;\\;${cl(C.green, '\\checkmark')}`} size={56} /></div>
        </div>
        <div style={{ position: 'absolute', left: 28, top: 420, width: 700, opacity: ease(f, at(scene, 4, 0.35), 10) }}>
          <div><Tex tex="x = 8" size={52} /></div>
          <div style={{ marginTop: 6 }}><Tex tex="A = 359,\;\; B = 360" size={52} /></div>
          <div style={{ marginTop: 6, opacity: ease(f, at(scene, 4, 0.6), 10) }}><Tex tex={`359 < 360`} size={56} /></div>
          <div style={{ marginTop: 6, fontSize: 42, fontWeight: 900, color: C.red, whiteSpace: 'nowrap', opacity: ease(f, at(scene, 4, 0.8), 10) }}>k = 119: too small ✗</div>
        </div>
      </div>
      <Stage>
        <g opacity={pO}>
          <Plot ox={ox} oy={780} kx={78} ky={1.24} xr={[0, 11]} yr={[0, 500]} id="p-s3" size={44} xt={range(10).map((i) => i + 1)} yt={[100, 200, 300, 400, 500]}
            curves={[{ fn: costB, color: VIO, w: 9, p: lineP }, { fn: costA(k), color: GREEN, w: 9, p: lineP }]}>
            {(m) => (
              <>
                {k === 120 && <Dot p={m(8, 360)} r={17} o={tieO} />}
                {k === 120 && <Lbl p={[m(8, 360)[0] - 26, m(8, 360)[1] - 56]} text="(8, 360) tie" size={46} anchor="end" o={tieO} />}
                {k === 120 && <line x1={m(9, 0)[0]} y1={m(9, 0)[1]} x2={m(9, 405)[0]} y2={m(9, 405)[1]} stroke={C.amber} strokeWidth={5} strokeDasharray="12 10" opacity={v9} />}
                {k === 120 && <><Dot p={m(9, 390)} r={11} color={GREEN} o={v9} /><Dot p={m(9, 405)} r={11} color={VIO} o={v9} /></>}
                {k === 119 && <line x1={m(8, 0)[0]} y1={m(8, 0)[1]} x2={m(8, 360)[0]} y2={m(8, 360)[1]} stroke={C.red} strokeWidth={5} strokeDasharray="12 10" opacity={v8} />}
                {k === 119 && <><Dot p={m(8, 359)} r={10} color={GREEN} o={v8} /><Dot p={m(8, 360)} r={10} color={VIO} o={v8} /></>}
              </>
            )}
          </Plot>
        </g>
      </Stage>
    </>
  );
};

// Trap cards
const CARD_X = [60, 675, 1290];
const CARD_W = 570;
const CARD_TOP = 110;
const TCard: React.FC<{ i: number; start: number; head: string; noteStart: number; note: string; children: React.ReactNode }> = ({ i, start, head, noteStart, note, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: CARD_X[i], top: CARD_TOP, width: CARD_W, height: 610, background: C.card, borderRadius: 28, border: `5px solid ${C.red}`, boxShadow: '0 8px 30px rgba(239,67,67,0.1)', ...fadeUp(f, start) }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 92, background: C.red, borderRadius: '20px 20px 0 0', color: '#fff', fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', paddingLeft: 30, gap: 22 }}>
        <span style={{ opacity: 0.8, fontSize: 48 }}>{head.split(' ')[0]}</span>{head.split(' ')[1]}
      </div>
      <div style={{ position: 'absolute', left: 30, top: 108, fontSize: 38, fontWeight: 800, color: C.red, whiteSpace: 'nowrap', ...fadeUp(f, noteStart) }}>{note}</div>
      {children}
    </div>
  );
};
const CRow: React.FC<{ top: number; start: number; tex: string; size?: number }> = ({ top, start, tex, size = 52 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 30, top, whiteSpace: 'nowrap', ...fadeUp(f, start) }}><Tex tex={tex} size={size} /></div>;
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // mini number line 120..134 inside card 2 (card-local px)
  const nx0 = 70;
  const nu = 400 / 14;
  const nl = (v: number) => nx0 + (v - 120) * nu;
  const ringO = ease(f, at(scene, 3, 0.25), 10);
  return (
    <>
      <TCard i={0} start={at(scene, 0, 0.3)} head="B 121" noteStart={at(scene, 1, 0.5)} note="read it as “costs more”">
        <CRow top={190} start={at(scene, 2, 0.05)} tex={`k + 240 ${rel(C.red, '>')} 360`} size={60} />
        <div style={{ position: 'absolute', left: 30, top: 285, fontSize: 40, fontWeight: 800, color: C.red, ...fadeUp(f, at(scene, 2, 0.15)) }}>the tie is lost</div>
        <CRow top={375} start={at(scene, 2, 0.5)} tex={`k + 240 ${rel(C.green, '\\ge')} 360`} size={60} />
        <div style={{ position: 'absolute', left: 30, top: 470, fontSize: 42, fontWeight: 800, color: C.green, ...fadeUp(f, at(scene, 2, 0.6)) }}>tie allowed at 120</div>
      </TCard>
      <TCard i={1} start={at(scene, 0, 0.55)} head="C 134" noteStart={at(scene, 3, 0.1)} note="that is the greatest k">
        <svg width={CARD_W} height={400} style={{ position: 'absolute', left: 0, top: 190 }}>
          <g opacity={ease(f, at(scene, 3, 0.1), 10)}>
            <line x1={nl(120)} y1={130} x2={nl(134)} y2={130} stroke={C.primary} strokeWidth={16} opacity={0.55} />
            <line x1={nl(119)} y1={130} x2={nl(135)} y2={130} stroke={C.ink} strokeWidth={4} />
            <circle cx={nl(120)} cy={130} r={16} fill={C.green} />
            <circle cx={nl(134)} cy={130} r={16} fill={C.green} />
            <text x={nl(120)} y={218} textAnchor="middle" fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={50}>120</text>
            <text x={nl(134)} y={218} textAnchor="middle" fill={C.red} fontFamily={NUNITO} fontWeight={900} fontSize={50}>134</text>
          </g>
          <circle cx={nl(134)} cy={130} r={34} fill="none" stroke={C.red} strokeWidth={8} opacity={ringO} />
          <text x={CARD_W / 2} y={320} textAnchor="middle" fill={C.red} fontFamily={NUNITO} fontWeight={900} fontSize={50} opacity={ease(f, at(scene, 3, 0.55), 10)}>greatest, not least</text>
        </svg>
      </TCard>
      <TCard i={2} start={at(scene, 0, 0.8)} head="D 135" noteStart={at(scene, 4, 0.5)} note="solved with “=” not “<”">
        <CRow top={190} start={at(scene, 4, 0.3)} tex={`k + 270 ${rel(C.red, '=')} 405`} size={60} />
        <CRow top={300} start={at(scene, 5, 0.1)} tex="135 + 270 = 405" size={56} />
        <CRow top={385} start={at(scene, 5, 0.3)} tex="405 = 45 \cdot 9" size={56} />
        <div style={{ position: 'absolute', left: 30, top: 480, fontSize: 40, fontWeight: 900, color: C.red, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 5, 0.55)) }}>tie → A not cheaper ✗</div>
      </TCard>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 752, display: 'flex', justifyContent: 'center' }}><div style={{ position: 'relative', whiteSpace: 'nowrap', background: C.card, border: `5px solid ${C.primary}`, borderRadius: 999, padding: '4px 40px', fontSize: 46, fontWeight: 900, boxShadow: '0 6px 20px rgba(12,194,129,0.18)', display: 'flex', alignItems: 'center', gap: 16, ...fadeUp(f, at(scene, 6, 0.1)) }}>
        <span>less than</span><Tex tex="(<)" size={52} /><span style={{ color: C.muted }}>vs</span><span style={{ color: C.primary }}>not less than</span><Tex tex={`(${cl(C.primary, '\\ge')})`} size={52} />
      </div></div>
    </>
  );
};

// ---------- variant ----------
const VariantCard: React.FC<{ x: number; y: number; w: number; f: number; size?: number; mark?: number }> = ({ x, y, w, f, size = 46, mark }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
    <span style={{ color: GREEN, fontWeight: 800 }}>Plan A</span>: a fee of <Tex tex="k" size={size + 6} /> dollars, plus <Tex tex="\$20" size={size + 6} /> a month. <span style={{ color: VIO, fontWeight: 800 }}>Plan B</span>: <Tex tex="\$32" size={size + 6} /> a month.
    {' '}For <Tex tex="10" size={size + 6} /> months, Plan A costs less. For <Tex tex="9" size={size + 6} /> months, Plan A does not cost less.
    {' '}If <Tex tex="k" size={size + 6} /> is a whole number, what is the{' '}
    {mark === undefined ? <b>greatest</b> : <Mark on={mark}>greatest</Mark>} possible value of <Tex tex="k" size={size + 6} />?
  </div>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VariantCard x={120} y={110} w={1680} f={f} mark={at(scene, 3, 0.5)} />
      <MonthStrip x={297} y={450} start={at(scene, 2, 0.1)} marks={[{ m: 10, color: C.green, o: ease(f, at(scene, 2, 0.15), 10) }, { m: 9, color: C.red, o: ease(f, at(scene, 2, 0.6), 10) }]} />
      <div style={{ position: 'absolute', left: 297 + 8 * 134 + 60 - 200, top: 560, width: 400, textAlign: 'center', fontSize: 44, fontWeight: 900, color: C.red, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 2, 0.65)) }}>A not cheaper</div>
      <div style={{ position: 'absolute', left: 297 + 9 * 134 + 60 - 200, top: 615, width: 400, textAlign: 'center', fontSize: 44, fontWeight: 900, color: C.green, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 2, 0.2)) }}>A cheaper</div>
      <div style={{ position: 'absolute', left: 297, top: 705, whiteSpace: 'nowrap', background: C.card, border: `6px solid ${C.primary}`, borderRadius: 28, padding: '8px 40px', fontSize: 52, fontWeight: 900, boxShadow: '0 8px 24px rgba(12,194,129,0.18)', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, at(scene, 3, 0.3)) }}>
        greatest whole number <Tex tex="k = \,?" size={60} />
      </div>
    </>
  );
};

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 120;
  const reveal = at(scene, 3, 0.88);
  const dots = ease(f, at(scene, 3, 0.3), 12);
  const seg = ease(f, at(scene, 3, 0.35), 22);
  const goal = ease(f, reveal, 8);
  return (
    <>
      <TexRow x={X} y={110} start={at(scene, 0, 0.3)} tex="32 - 20 = 12" />
      <div style={{ position: 'absolute', left: X + 520, top: 130, fontSize: 46, fontWeight: 800, color: C.green, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 0, 0.5)) }}>saved per month</div>
      <TexRow x={X} y={225} start={at(scene, 1, 0.2)} tex="12 \cdot 9 = 108" />
      <TexRow x={X + 780} y={225} start={at(scene, 1, 0.6)} tex={`k \\ge 108`} color={C.green} />
      <TexRow x={X} y={335} start={at(scene, 2, 0.2)} tex="12 \cdot 10 = 120" />
      <TexRow x={X + 780} y={335} start={at(scene, 2, 0.6)} tex={`k < 120`} color={C.red} />
      <NumLine x0={170} y={600} lo={105} hi={122} u={75} ticks={[105, 110, 115, 120]} start={at(scene, 3, 0.1)} closed={108} open={120} dotsO={dots} segO={seg} goal={119} goalO={goal}
        labs={[{ v: 108, text: 'k ≥ 108', color: C.green, o: ease(f, at(scene, 3, 0.35), 10) }, { v: 120, text: 'k < 120', color: C.red, o: ease(f, at(scene, 3, 0.5), 10) }]} />
      <Answer x={1690} y={520} value="119" start={reveal} chime={CHIME} />
      <Confetti x={1690} y={520} start={reveal} seed={7} />
      <TexRow x={X} y={735} start={at(scene, 4, 0.25)} tex={`120 + 200 = 320 = 32 \\cdot 10`} size={52} />
      <div style={{ position: 'absolute', left: X + 920, top: 742, whiteSpace: 'nowrap', fontSize: 42, fontWeight: 900, color: C.red, ...fadeUp(f, at(scene, 4, 0.55)) }}>tie at 10 months ✗</div>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows: { label: string; tex: string; color: string }[] = [
    { label: 'sentence → inequality', tex: `\\text{costs less} \\;\\to\\; <`, color: GREEN },
    { label: 'does not cost less → tie counts', tex: `\\ge`, color: VIO },
    { label: 'fit both, pick the end asked', tex: `\\text{least or greatest}`, color: C.amber },
  ];
  return (
    <>
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 160, top: 170 + i * 200, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '26px 44px', borderLeft: `14px solid ${r.color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', ...fadeUp(f, at(scene, i, 0.15)) }}>
          <div style={{ fontSize: 46, fontWeight: 800, color: r.color === C.amber ? '#b97300' : r.color, whiteSpace: 'nowrap' }}>{r.label}</div>
          <Tex tex={r.tex} size={62} />
        </div>
      ))}
      <SignOff start={at(scene, 3, 0.1)} text="Watch the small words!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, false),
  sol1: Sol1,
  sol1b: Sol1b,
  sol2: Sol2,
  sol3: Sol3,
  traps: Traps,
  variant: Variant,
  try2: makePause(5, true),
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="SAT-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the two gym cards, no totals, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="SAT Math Practice" lines={['Does a tie', <span key="c" style={{ color: VIO }}>count?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      {[{ y: 30, col: GREEN, t: 'Gym A', l1: '$k + $30', l2: '/mo' }, { y: 340, col: VIO, t: 'Gym B', l1: '$45', l2: '/mo' }].map((c) => (
        <g key={c.t}>
          <rect x={20} y={c.y} width={640} height={270} rx={34} fill={C.card} stroke={c.col} strokeWidth={10} />
          <g transform={`translate(54 ${c.y + 36})`} fill={c.col}>
            <rect x={0} y={20} width={14} height={30} rx={5} /><rect x={14} y={6} width={16} height={58} rx={6} /><rect x={30} y={30} width={60} height={10} rx={5} /><rect x={90} y={6} width={16} height={58} rx={6} /><rect x={106} y={20} width={14} height={30} rx={5} />
          </g>
          <text x={190} y={c.y + 88} fill={c.col} fontFamily={NUNITO} fontWeight={900} fontSize={72}>{c.t}</text>
          <text x={54} y={c.y + 210} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={104}>{c.l1}<tspan fontSize={60} fill={C.muted}>{c.l2}</tspan></text>
        </g>
      ))}
    </svg>
  </ThumbFrame>
);

export type { Scene };
