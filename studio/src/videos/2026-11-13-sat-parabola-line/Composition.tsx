import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-13-sat-parabola-line';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- the maths (same formulas as verify.py) ----------
type Fn = (x: number) => number;
export const par = (c: number): Fn => (x) => x * x - 4 * x + c; // y = x^2 - 4x + c
export const lin: Fn = (x) => 2 * x - 3; // y = 2x - 3
const roots = (c: number): number[] => {
  const d = 6 - c; // x^2 - 6x + (c+3) = 0  ->  x = 3 ± sqrt(6 - c)
  if (d < -1e-9) return [];
  if (d < 1e-9) return [3];
  return [3 - Math.sqrt(d), 3 + Math.sqrt(d)];
};
export const GREEN = C.primary;
export const VIO = C.violet;
export const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------- plot helper: maths coordinates (y up) -> pixels ----------
type Curve = { fn: Fn; color: string; w?: number; o?: number; p?: number };
type PlotProps = {
  ox: number; oy: number; kx: number; ky: number; xr: [number, number]; yr: [number, number]; id: string;
  curves: Curve[]; nums?: number; xt?: number[]; yt?: number[]; axisO?: number; size?: number; ylab?: string;
  children?: (m: (x: number, y: number) => Pt) => React.ReactNode;
};

export const Plot: React.FC<PlotProps> = ({ ox, oy, kx, ky, xr, yr, id, curves, nums = 0, xt = [], yt = [], axisO = 1, size = 40, ylab = 'y', children }) => {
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
        <clipPath id={id}>
          <rect x={x0} y={y1} width={x1 - x0} height={y0 - y1} />
        </clipPath>
      </defs>
      <rect x={x0} y={y1} width={x1 - x0} height={y0 - y1} rx={18} fill={C.card} opacity={axisO} />
      <g opacity={axisO} stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <line x1={x0 + 8} y1={ay} x2={x1 - 4} y2={ay} />
        <line x1={ax} y1={y0 - 8} x2={ax} y2={y1 + 4} />
        <path d={head(x1 - 4, ay, 1, 0)} />
        <path d={head(ax, y1 + 4, 0, -1)} />
        <text x={x1 - 14} y={ay + 40} fill={C.ink} stroke="none" fontFamily={NUNITO} fontWeight={800} fontSize={size} textAnchor="end">x</text>
        <text x={ylab === 'y' ? ax + 22 : ax - 14} y={y1 + 40} textAnchor={ylab === 'y' ? 'start' : 'end'} fill={C.ink} stroke="none" fontFamily={NUNITO} fontWeight={800} fontSize={size}>{ylab}</text>
      </g>
      {nums > 0 && (
        <g opacity={nums} fill={C.muted} fontFamily={NUNITO} fontWeight={800} fontSize={size - 4} textAnchor="middle">
          {xt.map((t) => <text key={`x${t}`} x={m(t, 0)[0]} y={ay + 24} dominantBaseline="central">{t}</text>)}
          {yt.map((t) => <text key={`y${t}`} x={ax - 30} y={m(0, t)[1]} dominantBaseline="central">{t}</text>)}
        </g>
      )}
      <g clipPath={`url(#${id})`}>
        {curves.map((c, i) => (c.o ?? 1) <= 0 || (c.p ?? 1) <= 0 ? null : (
          <path key={i} d={path(c.fn)} fill="none" stroke={c.color} strokeWidth={c.w ?? 8} strokeLinecap="round" strokeLinejoin="round" opacity={c.o ?? 1} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - (c.p ?? 1)} />
        ))}
      </g>
      {children?.(m)}
    </>
  );
};

export const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.card} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

export const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.amber, r = 13, o = 1 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke={C.card} strokeWidth={4} opacity={o} />;

const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 28 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />;

// Main graph window: x in [-0.5, 6.5], y in [-3.5, 10]; the origin sits at (165, 650).
const MAIN = { ox: 165, oy: 650, kx: 90, ky: 50, xr: [-0.8, 6.5] as [number, number], yr: [-3.5, 10] as [number, number] };
const NUMS = { xt: [1, 2, 3, 4, 5], yt: [2, 4, 6] };

/** A tex row on the right panel. */
const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string }> = ({ x, y, tex, start, size = 56, color }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Eq1 = 'y = x^2 - 4x + c';
const Eq2 = 'y = 2x - 3';

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slip = at(scene, 0, 0.6);
  const wob = f > slip ? Math.sin((f - slip) * 0.7) * 6 * Math.max(0, 1 - (f - slip) / 100) : 0;
  const hot = ease(f, at(scene, 0, 0.6), 10);
  return (
    <>
      <Stage>
        <Plot {...MAIN} id="p-intro" curves={[
          { fn: par(3), color: GREEN, p: ease(f, 2, 30) },
          { fn: lin, color: VIO, p: ease(f, 10, 26) },
        ]} />
      </Stage>
      <PromptCard x={780} y={160} w={1060} f={f} scene={scene} marks={false} start={6} />
      <div style={{ position: 'absolute', left: 780, top: 585, display: 'flex', gap: 22 }}>
        {['-2', '4', '6', '12'].map((v, i) => (
          <div key={v} style={{ ...fadeUp(f, 12 + i * 3, 10), width: 150, boxSizing: 'border-box', textAlign: 'center', background: C.card, borderRadius: 18, padding: '12px 0', fontSize: 50, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: i === 1 ? `${6 * hot}px solid ${C.red}` : '0 solid transparent' }}>
            <span style={{ color: C.muted, fontSize: 32, marginRight: 12 }}>{'ABCD'[i]}</span>
            <Tex tex={v} size={50} color={i === 1 && hot > 0.5 ? C.red : undefined} />
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 1062, top: 545, fontSize: 90, fontWeight: 900, color: C.red, lineHeight: 1, ...fadeUp(f, at(scene, 1, 0.05)) }}>✗</div>
      <div style={{ position: 'absolute', left: 860, top: 710, transform: `rotate(${wob}deg)`, background: C.card, border: `6px solid ${C.red}`, borderRadius: 26, padding: '14px 36px', fontSize: 56, fontWeight: 900, color: C.red, whiteSpace: 'nowrap', boxShadow: '0 8px 30px rgba(239,67,67,0.18)', ...fadeUp(f, at(scene, 0, 0.6)) }}>
        One tempting answer: 4
      </div>
    </>
  );
};

const PromptCard: React.FC<{ x: number; y: number; w: number; f: number; scene: Scene; marks?: boolean; start?: number }> = ({ x, y, w, f, scene, marks = true, start = 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '34px 44px', fontSize: 46, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
    In the <Tex tex="xy" size={46} />-plane, the graphs of <span style={{ color: GREEN, whiteSpace: 'nowrap' }}><Tex tex={Eq1} size={50} /></span> and <span style={{ color: VIO, whiteSpace: 'nowrap' }}><Tex tex={Eq2} size={50} /></span>, where <Tex tex="c" size={50} /> is a constant,{' '}
    {marks ? <Mark on={at(scene, 1, 0.8)}>meet at exactly one point</Mark> : 'meet at exactly one point'}. What is the value of <Tex tex="c" size={50} />?
  </div>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = { ...MAIN, ox: 120, oy: 520, kx: 55, ky: 30 };
  return (
    <>
      <Pill x={780} y={130} color={VIO} style={fadeUp(f, 0)}>SAT-style · Level 5</Pill>
      <PromptCard x={780} y={205} w={1060} f={f} scene={scene} />
      <Choices x={780} y={615} start={(i) => 8 + i * 3} items={['-2', '4', '6', '12'].map((v) => <Tex key={v} tex={v} size={50} />)} />
      <Stage>
        <Plot {...m} id="p-q" curves={[{ fn: par(3), color: GREEN, w: 6 }, { fn: lin, color: VIO, w: 6 }]} />
      </Stage>
      <div style={{ position: 'absolute', left: 780, top: 730, ...fadeUp(f, at(scene, 4, 0.05)) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 84, color: VIO }}>Vantee</span>
        <span style={{ fontSize: 38, fontWeight: 700, color: C.muted, marginLeft: 20 }}>your math tutor</span>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // L1: c slides 1 -> 4 -> 1 (always two crossings, never near touching). Starts and ends at 3.
  const a = at(scene, 1, 0.05);
  const b = at(scene, 1, 0.95);
  const t = interpolate(f, [a, b], [0, 1], clamp);
  const c = 2.5 + 1.5 * Math.sin(2 * Math.PI * t + Math.asin(1 / 3));
  const live = f >= a && f <= b + 10;
  const cc = live ? c : 3;
  return (
    <>
      <Stage>
        <Plot {...MAIN} id="p-asked" curves={[{ fn: par(cc), color: GREEN }, { fn: lin, color: VIO }]}>
          {(m) => (
            <>
              <Lbl p={m(5.3, 6.4)} text="parabola" color={GREEN} size={46} o={ease(f, at(scene, 0, 0.25), 10)} />
              <Lbl p={m(0.3, -1.5)} text="line" color={VIO} size={46} o={ease(f, at(scene, 0, 0.7), 10)} anchor="start" />
            </>
          )}
        </Plot>
      </Stage>
      <div style={{ position: 'absolute', left: 860, top: 190, display: 'flex', flexDirection: 'column', gap: 30 }}>
        <div style={fadeUp(f, at(scene, 0, 0.2))}><Tex tex={Eq1} size={62} color={GREEN} /></div>
        <div style={fadeUp(f, at(scene, 0, 0.6))}><Tex tex={Eq2} size={62} color={VIO} /></div>
      </div>
      <div style={{ position: 'absolute', left: 860, top: 430, whiteSpace: 'nowrap', fontSize: 62, fontWeight: 900, ...fadeUp(f, at(scene, 1, 0)) }}>
        <Tex tex="c" size={66} color={GREEN} /> = <span style={{ display: 'inline-block', width: 130, color: GREEN }}>{cc.toFixed(1)}</span>
        <span style={{ fontSize: 40, color: C.muted, fontWeight: 700 }}> the U slides up and down</span>
      </div>
      <div style={{ position: 'absolute', left: 860, top: 580, width: 900, fontSize: 56, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, at(scene, 2, 0)) }}>
        We want them to meet <Mark on={at(scene, 2, 0.4)}>exactly one point</Mark>.
      </div>
    </>
  );
};

const makePause = (seconds: number, tex: string[], showChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 200, width: 920, background: C.card, borderRadius: 32, padding: '40px 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        <div style={{ fontSize: 44, fontWeight: 700, marginBottom: 20 }}>Meet at exactly one point.</div>
        {tex.map((t, i) => <div key={i} style={{ marginBottom: 12 }}><Tex tex={t} size={58} color={i === 0 ? GREEN : VIO} /></div>)}
        <div style={{ fontSize: 50, fontWeight: 900, marginTop: 16 }}>{showChoices ? <>What is <Tex tex="c" size={54} />?</> : <>What is <Tex tex="k" size={54} />?</>}</div>
      </div>
      {showChoices && <Choices x={100} y={690} start={() => 10} items={['-2', '4', '6', '12'].map((v) => <Tex key={v} tex={v} size={50} />)} />}
      <Countdown scene={scene} seconds={seconds} x={1440} y={480} tick={TICK} />
    </>
  );
};

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rts = roots(3);
  const ring = ease(f, at(scene, 3, 0.35), 12);
  const X = 860;
  return (
    <>
      <Stage>
        <Plot {...MAIN} id="p-s1" curves={[{ fn: par(3), color: GREEN }, { fn: lin, color: VIO }]}>
          {(m) => rts.map((r, i) => (
            <g key={i}>
              <Ring p={m(r, lin(r))} color={C.amber} o={ring} />
              <Dot p={m(r, lin(r))} o={ring} />
            </g>
          ))}
        </Plot>
      </Stage>
      <TexRow x={X} y={170} start={at(scene, 0, 0.55)} tex="x^2 - 4x + c = 2x - 3" />
      <TexRow x={X} y={300} start={at(scene, 1, 0.3)} tex={`x^2 - 4x + c ${cl(C.amber, '- 2x + 3')} = 0`} />
      <div style={{ position: 'absolute', left: X, top: 395, display: 'flex', gap: 24, ...fadeUp(f, at(scene, 1, 0.5)) }}>
        <div style={{ background: C.amber, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 40, fontWeight: 900 }}>subtract 2x</div>
        <div style={{ background: C.amber, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 40, fontWeight: 900 }}>add 3</div>
      </div>
      <TexRow x={X} y={500} start={at(scene, 2, 0.4)} tex="x^2 - 6x + (c + 3) = 0" />
      <div style={{ position: 'absolute', left: X, top: 640, fontSize: 52, fontWeight: 800, ...fadeUp(f, at(scene, 3, 0.2)) }}>
        each meeting point <span style={{ color: C.amber }}>= a solution</span>
        <div style={{ marginTop: 12, ...fadeUp(f, at(scene, 3, 0.5)) }}><span style={{ color: C.amber }}>2 solutions → 2 points</span></div>
      </div>
    </>
  );
};

const Sol1b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 860;
  const reveal = at(scene, 6, 0.85);
  const morph = ease(f, reveal, 24);
  const c = 3 + 3 * morph;
  const numsO = ease(f, reveal + 8, 14);
  const last = f >= at(scene, 2, 0.1);
  const qd = last ? `x^2 - 6x + ${cl(C.amber, '(c + 3)')} = 0` : 'x^2 - 6x + (c + 3) = 0';
  return (
    <>
      <Stage>
        <Plot {...MAIN} id="p-s1b" nums={numsO} {...NUMS} curves={[{ fn: par(c), color: GREEN }, { fn: lin, color: VIO }]}>
          {(m) => (
            <>
              <Ring p={m(3, 3)} color={C.green} o={ease(f, at(scene, 7, 0.4), 12)} r={30} />
              <Dot p={m(3, 3)} o={ease(f, at(scene, 7, 0.4), 12)} />
              <Lbl p={m(3.45, 4.9)} text="(3, 3)" size={48} color={C.ink} o={ease(f, at(scene, 7, 0.5), 12)} />
            </>
          )}
        </Plot>
      </Stage>
      <div style={{ position: 'absolute', left: X, top: 150, fontSize: 52, fontWeight: 900, ...fadeUp(f, at(scene, 0, 0.3)) }}>
        1 solution <Tex tex="\Longleftrightarrow" size={56} /> <Mark on={at(scene, 0, 0.7)}>discriminant = 0</Mark>
      </div>
      <TexRow x={X} y={235} start={at(scene, 0, 0.5)} tex={qd} size={52} />
      <div style={{ position: 'absolute', left: X + 610, top: 246, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 1, 0.3)) }}><Tex tex="a = 1,\; b = -6" size={44} color={C.muted} /></div>
      <TexRow x={X} y={325} start={at(scene, 1, 0.4)} tex={`\\text{disc} = b^2 - 4a \\cdot ${cl(C.amber, '(\\text{last term})')}`} size={52} />
      <div style={{ position: 'absolute', left: X, top: 415, background: C.card, border: `5px solid ${C.amber}`, borderRadius: 22, padding: '6px 28px', whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(245,159,10,0.15)', ...fadeUp(f, at(scene, 2, 0.35)) }}>
        <Tex tex={`\\text{last term} = ${cl(C.amber, 'c + 3')}`} size={52} />
      </div>
      <TexRow x={X} y={525} start={at(scene, 3, 0.45)} tex={`(-6)^2 - 4\\,\\bigl(c + 3\\bigr) = 0`} />
      <TexRow x={X} y={620} start={at(scene, 4, 0.35)} tex="36 - 4c - 12 = 0" />
      <TexRow x={X} y={715} start={at(scene, 4, 0.8)} tex="24 = 4c" />
      <div style={{ position: 'absolute', left: X + 330, top: 722, whiteSpace: 'nowrap', opacity: ease(f, at(scene, 5, 0.3), 12) * fadeTo(f, at(scene, 6, 0.0), 0, 6) }}><Tex tex="\div 4 \text{ on both sides}" size={46} color={C.muted} /></div>
      <div style={{ position: 'absolute', left: X + 330, top: 715, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 6, 0.6)) }}>
        <Tex tex={`\\Rightarrow\\; c = ${cl(C.green, '6')}`} size={64} />
      </div>
      <Answer x={1700} y={620} value="6" start={at(scene, 6, 0.88)} chime={CHIME} />
      <Confetti x={1700} y={620} start={at(scene, 6, 0.88)} seed={13} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 900;
  // gap function (x-3)^2 + d, d = c - 6: L4 shows it with d = 2, L6 above, L7 below, L8 touching.
  const d = f < at(scene, 7, 0)
    ? interpolate(f, [at(scene, 6, 0), at(scene, 6, 0.4)], [2, 2], clamp)
    : f < at(scene, 8, 0)
      ? interpolate(f, [at(scene, 7, 0), at(scene, 7, 0.4)], [2, -2], clamp)
      : interpolate(f, [at(scene, 8, 0), at(scene, 8, 0.5)], [-2, 0], clamp);
  const gapO = ease(f, at(scene, 4, 0.5), 14);
  const zr = d < -0.05 ? [3 - Math.sqrt(-d), 3 + Math.sqrt(-d)] : Math.abs(d) <= 0.05 ? [3] : [];
  const zeroO = ease(f, at(scene, 7, 0.5), 10) * (f < at(scene, 8, 0) ? 1 : 0) + ease(f, at(scene, 8, 0.5), 10);
  const cases = [
    { l: 6, tex: `${cl(C.red, 'c - 6 > 0')}`, note: 'floats above: no meeting', col: C.red },
    { l: 7, tex: `${cl(C.amber, 'c - 6 < 0')}`, note: 'crosses twice: 2 points', col: C.amber },
    { l: 8, tex: `${cl(C.green, 'c - 6 = 0')}`, note: 'touches once: 1 point', col: C.green },
  ];
  const cur = f >= at(scene, 8, 0) ? 2 : f >= at(scene, 7, 0) ? 1 : f >= at(scene, 6, 0) ? 0 : -1;
  return (
    <>
      <Stage>
        <g opacity={ease(f, at(scene, 1, 0.2), 14) * fadeTo(f, at(scene, 4, 0.4), 0, 12)}>
          <Plot ox={190} oy={560} kx={78} ky={46} xr={[-0.5, 6.5]} yr={[-3.5, 6]} id="p-s2a" size={36}
            curves={[{ fn: par(3), color: GREEN, w: 7 }, { fn: lin, color: VIO, w: 7 }]}>
            {(m) => (
              <>
                <line x1={m(3, 0)[0]} y1={m(3, 0)[1]} x2={m(3, 3)[0]} y2={m(3, 3)[1]} stroke={C.amber} strokeWidth={9} strokeLinecap="round" />
                <line x1={m(3, 0)[0] - 14} y1={m(3, 0)[1]} x2={m(3, 0)[0] + 14} y2={m(3, 0)[1]} stroke={C.amber} strokeWidth={7} strokeLinecap="round" />
                <line x1={m(3, 3)[0] - 14} y1={m(3, 3)[1]} x2={m(3, 3)[0] + 14} y2={m(3, 3)[1]} stroke={C.amber} strokeWidth={7} strokeLinecap="round" />
                <Lbl p={[m(3, 1.5)[0] + 70, m(3, 1.5)[1] + 10]} text="gap" color={C.amber} size={48} />
              </>
            )}
          </Plot>
        </g>
        <Plot ox={190} oy={560} kx={78} ky={46} xr={[-0.5, 6.5]} yr={[-3.5, 6]} id="p-s2" axisO={gapO} size={36} ylab="gap"
          curves={[{ fn: (x) => (x - 3) ** 2 + d, color: GREEN, o: gapO }]}>
          {(m) => (
            <>
              {zr.map((r, i) => <g key={i}><Ring p={m(r, 0)} color={C.amber} o={zeroO} r={24} /><Dot p={m(r, 0)} o={zeroO} r={11} /></g>)}
              <Lbl p={[m(3, 0)[0], m(3, d)[1] + 50]} text="x = 3" size={40} color={C.muted} o={gapO} />
              <Lbl p={[m(6.4, 0)[0], m(0, 0)[1] + 34]} text="gap = 0" size={38} color={C.muted} o={gapO} anchor="end" />
            </>
          )}
        </Plot>
      </Stage>
      <div style={{ position: 'absolute', left: 120, top: 150, fontSize: 40, fontWeight: 800, color: C.muted, ...fadeUp(f, at(scene, 4, 0.5)) }}>the gap, drawn</div>
      <div style={{ position: 'absolute', left: 120, top: 150, fontSize: 40, fontWeight: 800, color: C.muted, opacity: ease(f, at(scene, 1, 0.2), 14) * fadeTo(f, at(scene, 4, 0.4), 0, 12) }}>how far apart are they?</div>
      <div style={{ position: 'absolute', left: X, top: 150, fontSize: 56, fontWeight: 900, color: C.primary, ...fadeUp(f, 4), opacity: ease(f, 4, 14) * fadeTo(f, at(scene, 1, 0.5), 0, 10) }}>No formula to remember</div>
      <TexRow x={X} y={150} start={at(scene, 1, 0.55)} tex={'\\text{gap} = (x^2 - 4x + c) - (2x - 3)'} size={50} />
      <TexRow x={X} y={235} start={at(scene, 2, 0.5)} tex={'\\phantom{\\text{gap}}= x^2 - 6x + (c + 3)'} size={52} />
      <TexRow x={X} y={325} start={at(scene, 3, 0.45)} tex={`x^2 - 6x + ${cl(C.amber, '9')} = (x - 3)^2`} size={52} />
      <TexRow x={X} y={415} start={at(scene, 4, 0.5)} tex={`\\text{gap} = (x - 3)^2 + ${cl(C.amber, '(c - 6)')}`} size={54} />
      <TexRow x={X} y={510} start={at(scene, 5, 0.3)} tex={'(x - 3)^2 \\ge 0, \\;\\; \\text{zero only at } x = 3'} size={48} />
      {cur >= 0 && (
        <div key={cur} style={{ position: 'absolute', left: X, top: 610, whiteSpace: 'nowrap', ...fadeUp(f, cases[cur].l === 6 ? at(scene, 6, 0.1) : cases[cur].l === 7 ? at(scene, 7, 0.1) : at(scene, 8, 0.1)) }}>
          <Tex tex={cases[cur].tex} size={60} />
          <div style={{ fontSize: 48, fontWeight: 800, color: cases[cur].col, marginTop: 4 }}>{cases[cur].note}</div>
        </div>
      )}
      <div style={{ position: 'absolute', left: X, top: 770, display: 'flex', gap: 24, ...fadeUp(f, at(scene, 9, 0.1)) }}>
        <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 42, fontWeight: 900 }}>fast: discriminant</div>
        <div style={{ background: C.primary, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 42, fontWeight: 900 }}>why: square</div>
      </div>
    </>
  );
};

const Sol3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = interpolate(f, [at(scene, 1, 0.5), at(scene, 2, 0.15), at(scene, 3, 0.1), at(scene, 3, 0.6), at(scene, 4, 0.1), at(scene, 4, 0.5)], [3, 5, 5, 7, 7, 6], clamp);
  const snap = f >= at(scene, 4, 0.5) ? 6 : f >= at(scene, 3, 0.6) && f < at(scene, 4, 0.1) ? 7 : f >= at(scene, 2, 0.15) && f < at(scene, 3, 0.1) ? 5 : c;
  const cc = snap;
  const rts = roots(cc);
  const ox = 1000;
  const pO = ease(f, at(scene, 0, 0.3), 14);
  const sx0 = 190;
  const sx1 = 700;
  const sl = sx0 + ((sx1 - sx0) * cc) / 12;
  return (
    <>
      {/* our own calculator-style panel */}
      <div style={{ position: 'absolute', left: 100, top: 150, width: 700, height: 650, background: C.card, borderRadius: 26, border: `4px solid ${C.line}`, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 0, 0.2)) }}>
        <div style={{ height: 70, borderBottom: `4px solid ${C.line}`, padding: '10px 28px', fontSize: 38, fontWeight: 800, color: C.muted }}>graphing calculator</div>
        <div style={{ padding: '24px 28px', borderBottom: `3px solid ${C.line}`, display: 'flex', gap: 24, alignItems: 'center', opacity: ease(f, at(scene, 1, 0.1), 10) }}>
          <div style={{ width: 20, height: 20, borderRadius: 10, background: GREEN }} />
          <Tex tex={Eq1} size={50} />
        </div>
        <div style={{ padding: '24px 28px', borderBottom: `3px solid ${C.line}`, display: 'flex', gap: 24, alignItems: 'center', opacity: ease(f, at(scene, 1, 0.35), 10) }}>
          <div style={{ width: 20, height: 20, borderRadius: 10, background: VIO }} />
          <Tex tex={Eq2} size={50} />
        </div>
        <div style={{ padding: '24px 28px', opacity: ease(f, at(scene, 1, 0.6), 10) }}>
          <div style={{ display: 'flex', gap: 24, alignItems: 'center', marginBottom: 20 }}>
            <div style={{ width: 20, height: 20, borderRadius: 10, background: C.amber }} />
            <Tex tex={`c = ${cc.toFixed(1)}`} size={54} />
          </div>
          <svg width={600} height={50} style={{ marginLeft: 44 }}>
            <line x1={10} y1={25} x2={510} y2={25} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
            <line x1={10} y1={25} x2={sl - 180} y2={25} stroke={C.amber} strokeWidth={8} strokeLinecap="round" />
            <circle cx={sl - 180} cy={25} r={18} fill={C.amber} />
          </svg>
        </div>
        <div style={{ margin: '14px 28px 0', fontSize: 40, fontWeight: 800, color: C.green, ...fadeUp(f, at(scene, 5, 0.2)) }}>
          5.99 looks the same: use algebra
        </div>
      </div>
      <Stage>
        <g opacity={pO}>
          <Plot ox={ox} oy={650} kx={90} ky={50} xr={[-0.8, 6.5]} yr={[-3.5, 10]} id="p-s3" nums={1} {...NUMS} curves={[{ fn: par(cc), color: GREEN }, { fn: lin, color: VIO }]}>
            {(m) => (
              <>
                {f >= at(scene, 2, 0.2) && rts.map((r, i) => <Dot key={i} p={m(r, lin(r))} o={ease(f, at(scene, 2, 0.5), 8)} />)}
                {rts.length === 2 && cc === 5 && (
                  <>
                    <Lbl p={[m(2, 1)[0] + 95, m(2, 1)[1] + 22]} text="(2, 1)" size={44} o={ease(f, at(scene, 2, 0.6), 10)} />
                    <Lbl p={[m(4, 5)[0] + 90, m(4, 5)[1] + 24]} text="(4, 5)" size={44} o={ease(f, at(scene, 2, 0.8), 10)} />
                  </>
                )}
                {cc === 6 && <Lbl p={[m(3, 3)[0] + 100, m(3, 3)[1] + 20]} text="(3, 3)" size={48} o={ease(f, at(scene, 4, 0.5), 10)} />}
                {cc === 7 && <Lbl p={m(5.2, 3)} text="no meeting" size={46} color={C.red} o={ease(f, at(scene, 3, 0.7), 10)} />}
              </>
            )}
          </Plot>
        </g>
      </Stage>
    </>
  );
};

// Mini graph + wrong row for the trap cards.
const CARD_X = [15, 655, 1295];
const CARD_W = 610;
const CARD_TOP = 120;
const MiniCard: React.FC<{ i: number; start: number; answer: string; note: string; noteStart: number; children: React.ReactNode }> = ({ i, start, answer, note, noteStart, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: CARD_X[i], top: CARD_TOP, width: CARD_W, height: 615, background: C.card, borderRadius: 28, border: `5px solid ${C.red}`, boxShadow: '0 8px 30px rgba(239,67,67,0.1)', ...fadeUp(f, start) }}>
      <div style={{ position: 'absolute', left: 24, top: 6, fontSize: 70, fontWeight: 900, color: C.red }}>{answer}</div>
      <div style={{ position: 'absolute', left: 150, top: 30, fontSize: 36, fontWeight: 800, color: C.red, whiteSpace: 'nowrap', ...fadeUp(f, noteStart) }}>{note}</div>
      {children}
    </div>
  );
};

const CRow: React.FC<{ top: number; start: number; tex: string }> = ({ top, start, tex }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 24, top, whiteSpace: 'nowrap', ...fadeUp(f, start) }}><Tex tex={tex} size={48} /></div>;
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mini = (i: number) => ({ ox: CARD_X[i] + 155, oy: 587, kx: 50, ky: 11.4, xr: [-0.5, 6.5] as [number, number], yr: [-9, 16] as [number, number] });
  // card 1: x^2-4x+4 (touches the x-axis), card 2: c=-2, card 3: c=12
  const l1 = ease(f, at(scene, 2, 0.2), 12);
  const lab = (i: number) => CARD_X[i] + CARD_W / 2;
  return (
    <>
      <MiniCard i={0} start={at(scene, 0, 0.3)} answer="4" note="parabola alone" noteStart={at(scene, 1, 0.55)}>
        <CRow top={88} start={at(scene, 1, 0.3)} tex="16 - 4c = 0" />
        <CRow top={150} start={at(scene, 1, 0.7)} tex={"\\Rightarrow c = 4"} />
      </MiniCard>
      <MiniCard i={1} start={at(scene, 0, 0.55)} answer="-2" note="added 2x, not subtracted" noteStart={at(scene, 3, 0.55)}>
        <CRow top={88} start={at(scene, 3, 0.3)} tex={`x^2 ${cl(C.red, '- 2x')} + (c + 3) = 0`} />
        <CRow top={150} start={at(scene, 4, 0.2)} tex="4 - 4(c + 3) = 0" />
        <CRow top={212} start={at(scene, 4, 0.65)} tex={"\\Rightarrow c = -2"} />
      </MiniCard>
      <MiniCard i={2} start={at(scene, 0, 0.8)} answer="12" note="sign kept: c − 3" noteStart={at(scene, 6, 0.55)}>
        <CRow top={88} start={at(scene, 6, 0.3)} tex={`x^2 - 6x + (c ${cl(C.red, '- 3')}) = 0`} />
        <CRow top={150} start={at(scene, 7, 0.2)} tex="36 - 4(c - 3) = 0" />
        <CRow top={212} start={at(scene, 7, 0.65)} tex={"\\Rightarrow c = 12"} />
      </MiniCard>
      <Stage>
        {/* card 1 */}
        <Plot {...mini(0)} id="p-t1" size={34} axisO={ease(f, at(scene, 1, 0.5), 10)} curves={[
          { fn: par(4), color: GREEN, w: 7, p: ease(f, at(scene, 1, 0.6), 16) },
          { fn: lin, color: VIO, w: 7, o: l1 },
        ]}>
          {(m) => (
            <>
              <Ring p={m(2, 0)} color={C.red} o={ease(f, at(scene, 2, 0.0), 10)} r={26} />
              <Lbl p={[m(2, 0)[0] + 10, m(2, 0)[1] + 54]} text="x-axis" size={36} color={C.red} o={ease(f, at(scene, 2, 0.0), 10)} />
              {[3 - Math.SQRT2, 3 + Math.SQRT2].map((r, i) => <Dot key={i} p={m(r, lin(r))} r={11} o={l1} />)}
              <Lbl p={[lab(0), 715]} text="crosses the line twice" size={38} color={C.red} o={ease(f, at(scene, 2, 0.5), 10)} />
            </>
          )}
        </Plot>
        {/* card 2 */}
        <Plot {...mini(1)} id="p-t2" size={34} axisO={ease(f, at(scene, 5, 0.0), 10)} curves={[
          { fn: par(-2), color: GREEN, w: 7, p: ease(f, at(scene, 5, 0.05), 16) },
          { fn: lin, color: VIO, w: 7, o: ease(f, at(scene, 5, 0.05), 10) },
        ]}>
          {(m) => (
            <>
              {roots(-2).map((r, i) => <Dot key={i} p={m(r, lin(r))} r={11} o={ease(f, at(scene, 5, 0.55), 10)} />)}
              <Lbl p={[lab(1), 715]} text="dips low: crosses twice" size={38} color={C.red} o={ease(f, at(scene, 5, 0.55), 10)} />
            </>
          )}
        </Plot>
        {/* card 3 */}
        <Plot {...mini(2)} id="p-t3" size={34} axisO={ease(f, at(scene, 8, 0.0), 10)} curves={[
          { fn: par(12), color: GREEN, w: 7, p: ease(f, at(scene, 8, 0.05), 16) },
          { fn: lin, color: VIO, w: 7, o: ease(f, at(scene, 8, 0.05), 10) },
        ]}>
          {() => <Lbl p={[lab(2), 715]} text="floats above: never meets" size={38} color={C.red} o={ease(f, at(scene, 8, 0.55), 10)} />}
        </Plot>
      </Stage>
      <div style={{ position: 'absolute', left: 400, top: 752, whiteSpace: 'nowrap', background: C.card, border: `5px solid ${C.primary}`, borderRadius: 999, padding: '4px 44px', fontSize: 46, fontWeight: 900, boxShadow: '0 6px 20px rgba(12,194,129,0.18)', ...fadeUp(f, at(scene, 9, 0.1)) }}>
        moves to the other side → <span style={{ color: C.primary }}>flip its sign</span>
      </div>
    </>
  );
};

// Variant: y = x^2 + 2x + 5 and y = 4x + k, one meeting point.
const vpar: Fn = (x) => x * x + 2 * x + 5;
const vlin = (k: number): Fn => (x) => 4 * x + k;
const VMAIN = { ox: 330, oy: 700, kx: 100, ky: 25, xr: [-3, 3.5] as [number, number], yr: [-1.5, 22] as [number, number] };

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 860, top: 180, width: 960, background: C.card, borderRadius: 32, padding: '36px 46px', fontSize: 46, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 0, 0.3)) }}>
        The graphs of <span style={{ color: GREEN }}><Tex tex="y = x^2 + 2x + 5" size={52} /></span> and <span style={{ color: VIO }}><Tex tex="y = 4x + k" size={52} /></span> meet at exactly one point.
        <div style={{ marginTop: 10, fontWeight: 900 }}>What is the value of <Mark on={at(scene, 2, 0.4)}><Tex tex="k" size={54} /></Mark>?</div>
      </div>
      <Pill x={860} y={560} color={VIO} style={fadeUp(f, at(scene, 0, 0.2))}>the unknown is in the line</Pill>
      <Stage>
        <Plot {...VMAIN} id="p-v" curves={[{ fn: vpar, color: GREEN, p: ease(f, 4, 26) }, { fn: vlin(6), color: VIO, p: ease(f, 14, 20) }]} />
      </Stage>
    </>
  );
};

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 900;
  const reveal = at(scene, 5, 0.85);
  const morph = ease(f, reveal, 24);
  const k = 6 - 2 * morph;
  const slip = f >= at(scene, 2, 0.35);
  const numsO = ease(f, reveal + 8, 14);
  return (
    <>
      <Stage>
        <Plot {...VMAIN} id="p-vs" nums={numsO} xt={[-2, -1, 1, 2, 3]} yt={[4, 8, 12, 16, 20]} curves={[{ fn: vpar, color: GREEN }, { fn: vlin(k), color: VIO }]}>
          {(m) => (
            <>
              <Ring p={m(1, 8)} color={C.green} o={ease(f, at(scene, 6, 0.1), 12)} r={30} />
              <Dot p={m(1, 8)} o={ease(f, at(scene, 6, 0.1), 12)} />
              <Lbl p={[m(1, 8)[0] + 150, m(1, 8)[1] + 10]} text="(1, 8)" size={48} o={ease(f, at(scene, 6, 0.1), 12)} />
            </>
          )}
        </Plot>
      </Stage>
      <TexRow x={X} y={160} start={at(scene, 0, 0.4)} tex="x^2 + 2x + 5 = 4x + k" />
      <TexRow x={X} y={265} start={at(scene, 1, 0.4)} tex={`x^2 - 2x + (5 ${slip ? cl(C.red, '- k') : '- k'}) = 0`} />
      {slip && (
        <div style={{ position: 'absolute', left: X, top: 360, fontSize: 40, fontWeight: 800, color: C.red, ...fadeUp(f, at(scene, 2, 0.35)) }}>
          k on the right → −k on the left
        </div>
      )}
      <TexRow x={X} y={440} start={at(scene, 3, 0.45)} tex="4 - 4(5 - k) = 0" />
      <TexRow x={X} y={545} start={at(scene, 4, 0.2)} tex="5 - k = 1" />
      <div style={{ position: 'absolute', left: X, top: 650, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 5, 0.6)) }}>
        <Tex tex={`k = ${cl(C.green, '4')}`} size={72} />
      </div>
      <Answer x={1620} y={640} value="4" start={at(scene, 5, 0.88)} chime={CHIME} />
      <Confetti x={1620} y={640} start={at(scene, 5, 0.88)} seed={7} />
      <div style={{ position: 'absolute', left: X, top: 790, fontSize: 40, fontWeight: 800, color: C.red, ...fadeUp(f, at(scene, 6, 0.55)) }}>
        got −4? check the sign slip
      </div>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows: { tex: string; label: React.ReactNode; color: string }[] = [
    { tex: 'x^2 - 4x + c = 2x - 3', label: 'set equal → one quadratic', color: GREEN },
    { tex: '\\text{discriminant} = 0', label: 'exactly one meeting point', color: VIO },
    { tex: '', label: 'a term changes sides', color: C.amber },
  ];
  return (
    <>
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 220, top: 200 + i * 190, width: 1480, background: C.card, borderRadius: 28, padding: '24px 40px', borderLeft: `14px solid ${r.color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', ...fadeUp(f, at(scene, i, 0.15)) }}>
          <div style={{ fontSize: 42, fontWeight: 800, color: r.color, width: 700, whiteSpace: 'nowrap' }}>{r.label}</div>
          {r.tex ? <Tex tex={r.tex} size={54} /> : <div style={{ fontSize: 50, fontWeight: 800, whiteSpace: 'nowrap' }}>flip its sign</div>}
        </div>
      ))}
      <SignOff start={at(scene, 3, 0.1)} text="Now try the variant again!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, [Eq1, Eq2], true),
  sol1: Sol1,
  sol1b: Sol1b,
  sol2: Sol2,
  sol3: Sol3,
  traps: Traps,
  variant: Variant,
  try2: makePause(5, ['y = x^2 + 2x + 5', 'y = 4x + k'], false),
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="SAT-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): parabola and line touching once, no axis numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="SAT Math Practice" lines={['Touch only', <span style={{ color: VIO }}>once?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Plot ox={110} oy={470} kx={85} ky={42} xr={[-0.8, 6.5]} yr={[-4, 11]} id="p-thumb" size={44}
        curves={[{ fn: par(6), color: GREEN, w: 14 }, { fn: lin, color: VIO, w: 14 }]}>
        {(m) => <Dot p={m(3, 3)} r={22} />}
      </Plot>
    </svg>
  </ThumbFrame>
);

export type { Scene };
void fadeTo;
