import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Choices, Confetti, Mark, Pill } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-15-sat-lines-quadrant';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- the maths (same formulas as verify.py) ----------
type Fn = (x: number) => number;
export const kline = (k: number): Fn => (x) => k * x + 3; // y = kx + 3
export const fixed: Fn = (x) => 2 * x - 5; // y = 2x - 5
export const meetX = (k: number) => 8 / (2 - k); // x = 8 / (2 - k)
export const GREEN = C.primary;
export const VIO = C.violet;
export const GOLD = C.amber;
export const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------- plot helper: maths coordinates (y up) -> pixels ----------
type Curve = { fn: Fn; color: string; w?: number; o?: number; p?: number };
type PlotProps = {
  ox: number; oy: number; kx: number; ky: number; xr: [number, number]; yr: [number, number]; id: string;
  curves: Curve[]; quad?: number; size?: number;
  children?: (m: (x: number, y: number) => Pt) => React.ReactNode;
};

export const Plot: React.FC<PlotProps> = ({ ox, oy, kx, ky, xr, yr, id, curves, quad = 0, size = 40, children }) => {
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
      <rect x={x0} y={y1} width={x1 - x0} height={y0 - y1} rx={18} fill={C.card} />
      {quad > 0 && <rect x={ax} y={ay} width={x1 - ax} height={y0 - ay} fill={C.green} opacity={0.16 * quad} clipPath={`url(#${id})`} />}
      <g stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <line x1={x0 + 8} y1={ay} x2={x1 - 4} y2={ay} />
        <line x1={ax} y1={y0 - 8} x2={ax} y2={y1 + 4} />
        <path d={head(x1 - 4, ay, 1, 0)} />
        <path d={head(ax, y1 + 4, 0, -1)} />
        <text x={x1 - 14} y={ay + 40} fill={C.ink} stroke="none" fontFamily={NUNITO} fontWeight={800} fontSize={size} textAnchor="end">x</text>
        <text x={ax + 22} y={y1 + 40} textAnchor="start" fill={C.ink} stroke="none" fontFamily={NUNITO} fontWeight={800} fontSize={size}>y</text>
      </g>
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

/** Hollow end dot: this endpoint does not count. */
const Hollow: React.FC<{ p: Pt; o?: number; r?: number }> = ({ p, o = 1, r = 15 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={C.card} stroke={GOLD} strokeWidth={8} opacity={o} />;

const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 28 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />;

/** KaTeX label placed at pixel coordinates (so fractions stay real fractions). */
export const TexLbl: React.FC<{ p: Pt; tex: string; size?: number; color?: string; o?: number; anchor?: 'mid' | 'left' | 'right' }> = ({ p, tex, size = 52, color, o = 1, anchor = 'mid' }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: `translate(${anchor === 'mid' ? '-50%' : anchor === 'left' ? '0' : '-100%'}, -50%)`, whiteSpace: 'nowrap', opacity: o, background: 'rgba(255,255,255,0.88)', borderRadius: 14, padding: '2px 10px' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

/** The bottom-right piece of y = 2x - 5, from (0, -5) to (5/2, 0), with hollow ends. */
export const Piece: React.FC<{ m: (x: number, y: number) => Pt; p?: number; glow?: number; ends?: number; w?: number }> = ({ m, p = 1, glow = 0, ends = 0, w = 16 }) => {
  if (p <= 0) return null;
  const a = m(0, -5);
  const b = m(2.5, 0);
  const e: Pt = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  return (
    <>
      {glow > 0 && <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={GOLD} strokeWidth={w + 22 * glow} strokeLinecap="round" opacity={0.28 * glow} />}
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={GOLD} strokeWidth={w} strokeLinecap="round" />
      <Hollow p={a} o={ends} />
      <Hollow p={b} o={ends} />
    </>
  );
};

// Main graph window: x in [-2, 6], y in [-7, 6]; the origin sits at (260, 459).
const MAIN = { ox: 260, oy: 459, kx: 95, ky: 54, xr: [-2, 6] as [number, number], yr: [-7, 6] as [number, number] };
const MX = 900; // right panel left edge

const Eq1 = 'y = kx + 3';
const Eq2 = 'y = 2x - 5';

/** A tex row on the right panel; `out` fades it away from that frame on. */
const TexRow: React.FC<{ x?: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number }> = ({ x = MX, y, tex, start, size = 56, color, out }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 14) * (out === undefined ? 1 : fadeTo(f, out, 0, 10)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; color: string; start: number; children: React.ReactNode; size?: number; out?: number }> = ({ x, y, color, start, children, size = 42, out }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: color, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, ...fadeUp(f, start), opacity: ease(f, start, 14) * (out === undefined ? 1 : fadeTo(f, out, 0, 10)) }}>
      {children}
    </div>
  );
};

const Boxed: React.FC<{ x?: number; y: number; start: number; tex: string; color?: string; size?: number; out?: number }> = ({ x = MX, y, start, tex, color = C.green, size = 62, out }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: C.card, border: `5px solid ${color}`, borderRadius: 22, padding: '4px 30px', boxShadow: `0 6px 20px ${color}30`, ...fadeUp(f, start), opacity: ease(f, start, 14) * (out === undefined ? 1 : fadeTo(f, out, 0, 10)) }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

/** Answer chip with the chime at its start (place `start` at the END of the line). */
const AnswerChip: React.FC<{ x: number; y: number; text: string; start: number; seed: number }> = ({ x, y, text, start, seed }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, background: C.green, color: '#fff', borderRadius: 999, padding: '10px 54px', fontSize: 96, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          {text}
        </div>
      )}
      <Confetti x={x} y={y} start={start} seed={seed} />
    </>
  );
};

/** Choice chips A-D with one lit green (from `lit`), the rest greyed. */
const LitChoices: React.FC<{ x: number; y: number; items: string[]; start: number; lit: number; at: number }> = ({ x, y, items, start, lit, at: litAt }) => {
  const f = useCurrentFrame();
  const l = ease(f, litAt, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {items.map((v, i) => {
        const on = i === lit;
        return (
          <div key={v} style={{ ...fadeUp(f, start + i * 3, 10), opacity: ease(f, start + i * 3, 10) * (on ? 1 : 1 - 0.65 * l), background: on && l > 0.5 ? C.green : C.card, borderRadius: 18, padding: '10px 24px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: on ? `${5 * l}px solid ${C.green}` : '0 solid transparent', whiteSpace: 'nowrap' }}>
            <span style={{ color: on && l > 0.5 ? '#fff' : C.muted, fontSize: 32, fontWeight: 800, marginRight: 10 }}>{'ABCD'[i]}</span>
            <Tex tex={v} size={50} color={on && l > 0.5 ? '#fff' : undefined} />
          </div>
        );
      })}
    </div>
  );
};

const CH = ['-2', '-1', '1', '3'];

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hot = ease(f, at(scene, 0, 0.5), 10);
  const pulse = 1 + 0.35 * Math.sin(Math.max(0, f - at(scene, 0, 0.5)) * 0.35) * (1 - ease(f, at(scene, 1, 0.1), 20));
  const z = ease(f, at(scene, 1, 0.3), 14);
  const dotP = (m: (x: number, y: number) => Pt) => m(8 / 3, 1 / 3);
  // magnifier: the dot is 18 px above the axis; zoom 5x around it
  const Z = 5;
  const cx = 1250;
  const cy = 690;
  const R = 150;
  return (
    <>
      <Stage>
        <Plot {...MAIN} id="p-intro" quad={ease(f, 0, 20)} curves={[
          { fn: fixed, color: VIO, p: ease(f, 2, 26) },
          { fn: kline(-1), color: GREEN, p: ease(f, 8, 26) },
        ]}>
          {(m) => (
            <>
              <Dot p={m(0, 3)} color={GREEN} r={11} o={ease(f, 20, 8)} />
              <Dot p={dotP(m)} r={13 * pulse} o={ease(f, 30, 8)} />
              <Lbl p={m(5.9, -6.2)} text="Quadrant IV" size={48} color={C.green} anchor="end" o={ease(f, 24, 14)} />
            </>
          )}
        </Plot>
        {z > 0 && (
          <g opacity={z}>
            <defs><clipPath id="mag"><circle cx={cx} cy={cy} r={R} /></clipPath></defs>
            <circle cx={cx} cy={cy} r={R + 6} fill={C.card} stroke={C.red} strokeWidth={8} />
            <g clipPath="url(#mag)">
              <rect x={cx - R} y={cy + 90} width={2 * R} height={R} fill={C.green} opacity={0.16} />
              <line x1={cx - R} y1={cy + 90} x2={cx + R} y2={cy + 90} stroke={C.ink} strokeWidth={6} />
              <line x1={cx - 200} y1={cy + 200 * 1.137} x2={cx + 200} y2={cy - 200 * 1.137} stroke={VIO} strokeWidth={10} strokeLinecap="round" />
              <line x1={cx - 200} y1={cy - 200 * 0.568} x2={cx + 200} y2={cy + 200 * 0.568} stroke={GREEN} strokeWidth={10} strokeLinecap="round" />
              <circle cx={cx} cy={cy} r={16} fill={GOLD} stroke={C.card} strokeWidth={4} />
            </g>
          </g>
        )}
      </Stage>
      <TexRow y={170} start={at(scene, 0, 0.1)} tex={Eq1} size={64} color={GREEN} />
      <TexRow y={275} start={at(scene, 0, 0.2)} tex={Eq2} size={64} color={VIO} />
      <div style={{ position: 'absolute', left: MX, top: 405, whiteSpace: 'nowrap', background: C.card, border: `6px solid ${C.red}`, borderRadius: 26, padding: '10px 34px', fontSize: 56, fontWeight: 900, color: C.red, boxShadow: '0 8px 30px rgba(239,67,67,0.18)', ...fadeUp(f, at(scene, 0, 0.05)) }}>
        Tempting: <Tex tex="k = -1" size={58} color={C.red} />
      </div>
      <div style={{ position: 'absolute', left: 560, top: 300, whiteSpace: 'nowrap', background: C.green, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: 50, fontWeight: 900, opacity: hot, transform: `translateY(${(1 - hot) * 14}px)` }}>
        <Tex tex="x > 0" size={50} color="#fff" /> ✓
      </div>
      <div style={{ position: 'absolute', left: 1560, top: 530, fontSize: 170, fontWeight: 900, color: C.red, lineHeight: 1, transform: `scale(${pop(f, at(scene, 1, 0.3))})`, opacity: z }}>✗</div>
      <div style={{ position: 'absolute', left: 1500, top: 700, width: 380, fontSize: 48, fontWeight: 800, color: C.red, lineHeight: 1.2, ...fadeUp(f, at(scene, 1, 0.45)) }}>
        just above the x-axis
      </div>
    </>
  );
};

const PromptCard: React.FC<{ x: number; y: number; w: number; f: number; start?: number; marks?: { x: number; y: number } }> = ({ x, y, w, f, start = 0, marks }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 44, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
    In the <Tex tex="xy" size={46} />-plane, the lines <span style={{ color: GREEN, whiteSpace: 'nowrap' }}><Tex tex={Eq1} size={50} /></span> and <span style={{ color: VIO, whiteSpace: 'nowrap' }}><Tex tex={Eq2} size={50} /></span>, where <Tex tex="k" size={50} /> is a constant, meet at a point where{' '}
    {marks ? <Mark on={marks.x}><Tex tex="x" size={48} /> is positive</Mark> : <><Tex tex="x" size={48} /> is positive</>} and{' '}
    {marks ? <Mark on={marks.y}><Tex tex="y" size={48} /> is negative</Mark> : <><Tex tex="y" size={48} /> is negative</>}.
    Which of the following could be the value of <Tex tex="k" size={50} />?
  </div>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = { ox: 164, oy: 395, kx: 52, ky: 30, xr: [-2, 6] as [number, number], yr: [-7, 6] as [number, number] };
  return (
    <>
      <Pill x={780} y={120} color={VIO} style={fadeUp(f, 0)}>SAT-style · Level 5</Pill>
      <PromptCard x={780} y={190} w={1080} f={f} />
      <Choices x={780} y={640} start={(i) => 8 + i * 3} items={CH.map((v) => <Tex key={v} tex={v} size={50} />)} />
      <Stage>
        <Plot {...m} id="p-q" quad={1} size={30} curves={[{ fn: fixed, color: VIO, w: 6 }, { fn: kline(-1), color: GREEN, w: 6 }]}>
          {(mm) => <Dot p={mm(8 / 3, 1 / 3)} r={9} />}
        </Plot>
      </Stage>
      <div style={{ position: 'absolute', left: 780, top: 780, ...fadeUp(f, at(scene, 5, 0.05)) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 84, color: VIO }}>Vantee</span>
        <span style={{ fontSize: 38, fontWeight: 700, color: C.muted, marginLeft: 20 }}>your math tutor</span>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // L1: the line through (0, 3) spins over k in [-1, 1/2] only (the meeting point stays above the x-axis). No readout.
  const a = at(scene, 0, 0.1);
  const b = at(scene, 0, 0.98);
  const t = interpolate(f, [a, b], [0, 1], clamp);
  const k = -0.25 - 0.75 * Math.cos(2 * Math.PI * t);
  const xm = meetX(k);
  const dotO = ease(f, a, 10);
  return (
    <>
      <Stage>
        <Plot {...MAIN} id="p-asked" quad={1} curves={[{ fn: fixed, color: VIO }, { fn: kline(k), color: GREEN }]}>
          {(m) => (
            <>
              <Dot p={m(0, 3)} color={GREEN} r={11} />
              <Dot p={m(xm, fixed(xm))} o={dotO} />
              <Lbl p={m(1.9, -4)} text="x > 0, y < 0" size={48} color={C.green} o={ease(f, at(scene, 1, 0.45), 12)} />
            </>
          )}
        </Plot>
      </Stage>
      <div style={{ position: 'absolute', left: MX, top: 160, display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div style={fadeUp(f, at(scene, 0, 0.05))}><Tex tex={Eq1} size={64} color={GREEN} /></div>
        <div style={fadeUp(f, at(scene, 0, 0.05))}><Tex tex={Eq2} size={64} color={VIO} /></div>
      </div>
      <div style={{ position: 'absolute', left: MX, top: 410, width: 940, fontSize: 52, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, at(scene, 0, 0.3)) }}>
        Different <Tex tex="k" size={54} color={GREEN} />, different line, different meeting point.
      </div>
      <div style={{ position: 'absolute', left: MX, top: 600, width: 940, background: C.card, borderRadius: 28, padding: '22px 36px', fontSize: 52, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 1, 0.05)) }}>
        They meet where <Mark on={at(scene, 1, 0.3)}><Tex tex="x" size={52} /> is positive</Mark> and <Mark on={at(scene, 1, 0.55)}><Tex tex="y" size={52} /> is negative</Mark>.
      </div>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 170, width: 960, background: C.card, borderRadius: 32, padding: '36px 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        <div style={{ fontSize: 44, fontWeight: 700, marginBottom: 14 }}>The lines meet where <Tex tex="x > 0" size={48} /> and <Tex tex="y < 0" size={48} />.</div>
        <div style={{ marginBottom: 10 }}><Tex tex={Eq1} size={62} color={GREEN} /></div>
        <div style={{ marginBottom: 14 }}><Tex tex={Eq2} size={62} color={VIO} /></div>
        <div style={{ fontSize: 50, fontWeight: 900 }}>What could <Tex tex="k" size={54} /> be?</div>
      </div>
      <Choices x={100} y={660} start={() => 10} items={CH.map((v) => <Tex key={v} tex={v} size={50} />)} />
      <Countdown scene={scene} seconds={5} x={1440} y={480} tick={TICK} />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 170, width: 960, background: C.card, borderRadius: 32, padding: '36px 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        <div style={{ fontSize: 44, fontWeight: 700, marginBottom: 14 }}>They meet where <Tex tex="x > 0" size={48} /> and <Tex tex="y < 0" size={48} />.</div>
        <div style={{ marginBottom: 10 }}><Tex tex="y = kx + 2" size={62} color={GREEN} /></div>
        <div style={{ marginBottom: 14 }}><Tex tex="y = 3x - 6" size={62} color={VIO} /></div>
        <div style={{ fontSize: 50, fontWeight: 900 }}>What could <Tex tex="k" size={54} /> be?</div>
      </div>
      <Choices x={100} y={660} start={() => 10} items={['-3', '-1', '0', '4'].map((v) => <Tex key={v} tex={v} size={50} />)} />
      <Countdown scene={scene} seconds={5} x={1440} y={480} tick={TICK} />
    </>
  );
};

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hot = ease(f, at(scene, 1, 0.3), 12);
  return (
    <>
      <Stage>
        <Plot {...MAIN} id="p-s1" quad={1} curves={[{ fn: fixed, color: VIO }, { fn: kline(-1), color: GREEN }]}>
          {(m) => <Dot p={m(0, 3)} color={GREEN} r={11} />}
        </Plot>
      </Stage>
      <TexRow y={150} start={at(scene, 0, 0.55)} tex="kx + 3 = 2x - 5" />
      <TexRow y={245} start={at(scene, 1, 0.35)} tex={`kx + 3 ${cl(GOLD, '\\,- kx + 5')} = 2x - 5 ${cl(GOLD, '\\,- kx + 5')}`} size={50} />
      <div style={{ position: 'absolute', left: MX, top: 330, display: 'flex', gap: 24, opacity: hot }}>
        <div style={{ background: GOLD, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 40, fontWeight: 900 }}>subtract kx</div>
        <div style={{ background: GOLD, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 40, fontWeight: 900 }}>add 5</div>
      </div>
      <TexRow y={425} start={at(scene, 2, 0.3)} tex="8 = 2x - kx" />
      <TexRow y={520} start={at(scene, 2, 0.8)} tex="8 = x(2 - k)" />
      <Boxed y={625} start={at(scene, 3, 0.55)} tex={'x = \\dfrac{8}{2 - k}'} size={68} />
    </>
  );
};

const Sol1b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const reveal = at(scene, 7, 0.85);
  const morph = ease(f, reveal, 24);
  const kk = -1 - 1 * morph; // -1 until the reveal line, then slides to -2
  const f5 = at(scene, 5, 0);
  const f6 = at(scene, 6, 0);
  const f7 = at(scene, 7, 0);
  // number line (idx6): shaded k < -6/5, ticks at -6/5 and -1 (and -2 from the reveal line)
  const NL = { x0: 960, y: 570, per: 400, lo: -2.4 };
  const nx = (v: number) => NL.x0 + (v - NL.lo) * NL.per;
  const nlO = ease(f, at(scene, 6, 0.5), 12);
  return (
    <>
      <Stage>
        <Plot {...MAIN} id="p-s1b" quad={1} curves={[{ fn: fixed, color: VIO }, { fn: kline(kk), color: GREEN }]}>
          {(m) => (
            <>
              <Dot p={m(0, 3)} color={GREEN} r={11} />
              <Dot p={m(2.5, 0)} o={ease(f, at(scene, 1, 0.6), 12)} />
              <Ring p={m(2.5, 0)} color={GOLD} o={ease(f, at(scene, 1, 0.6), 12)} />
              <line x1={m(2.5, 0)[0]} y1={m(2.5, 0)[1]} x2={m(4.55, 0.75)[0] - 100} y2={m(4.55, 0.75)[1] + 22} stroke={C.muted} strokeWidth={4} opacity={ease(f, at(scene, 1, 0.6), 12)} />
              <Ring p={m(2, -1)} color={C.green} o={ease(f, at(scene, 8, 0.4), 12)} r={30} />
              <Dot p={m(2, -1)} o={ease(f, at(scene, 8, 0.4), 12)} />
            </>
          )}
        </Plot>
      </Stage>
      <TexLbl p={[260 + 4.55 * 95, 459 - 0.75 * 54]} tex={'\\left(\\dfrac{5}{2},\\, 0\\right)'} size={50} o={ease(f, at(scene, 1, 0.6), 12)} />
      <TexLbl p={[260 + 2 * 95 + 40, 459 + 54 + 6]} tex={'(2,\\, -1)'} size={52} anchor="left" o={ease(f, at(scene, 8, 0.5), 12)} />
      {/* pinned from sol1 */}
      <Boxed y={95} start={4} tex={'x = \\dfrac{8}{2 - k}'} size={54} />
      {/* y condition */}
      <TexRow y={240} start={at(scene, 0, 0.35)} tex={'y = 2x - 5'} size={54} color={VIO} out={at(scene, 1, 0.3)} />
      <Tag x={MX + 400} y={250} color={VIO} start={at(scene, 0, 0.65)} out={at(scene, 1, 0.3)}>no k</Tag>
      <TexRow y={225} start={at(scene, 1, 0.4)} tex={'2x - 5 < 0 \\;\\Rightarrow\\; x < \\dfrac{5}{2}'} size={50} out={f6} />
      {/* condition 1 */}
      <TexRow y={365} start={at(scene, 2, 0.4)} tex={'\\dfrac{8}{2-k} > 0 \\;\\Rightarrow\\; 2 - k > 0'} size={50} out={f6} />
      <Tag x={MX + 700} y={395} color={C.green} start={at(scene, 2, 0.6)} out={f6}>8 &gt; 0</Tag>
      {/* condition 2 */}
      <TexRow y={505} start={at(scene, 3, 0.4)} tex={'\\dfrac{8}{2-k} < \\dfrac{5}{2}'} size={52} out={f6} />
      <TexRow y={650} start={at(scene, 4, 0.35)} tex={'\\times\\, 2(2-k)'} size={54} color={GOLD} out={f6} />
      <Tag x={MX + 330} y={660} color={C.green} start={at(scene, 4, 0.65)} out={f6} size={38}>positive → sign stays</Tag>
      <TexRow y={735} start={at(scene, 5, 0.25)} tex={'16 < 5(2-k) = 10 - 5k'} size={48} out={f6} />
      <TexRow y={735} x={MX + 625} start={at(scene, 5, 0.65)} tex={'\\Rightarrow\\; 5k < -6'} size={48} out={f6} />
      {/* result + number line */}
      <TexRow y={285} start={at(scene, 6, 0.2)} tex={'k < -\\dfrac{6}{5}'} size={66} color={C.green} />
      <Stage>
        <g opacity={nlO}>
          <rect x={NL.x0 - 40} y={NL.y - 12} width={nx(-1.2) - NL.x0 + 40} height={24} rx={12} fill={C.green} opacity={0.35} />
          <line x1={NL.x0 - 40} y1={NL.y} x2={nx(-0.7)} y2={NL.y} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <circle cx={nx(-1.2)} cy={NL.y} r={14} fill={C.card} stroke={C.green} strokeWidth={8} />
          <circle cx={nx(-1)} cy={NL.y} r={11} fill={C.ink} />
        </g>
        <circle cx={nx(-2)} cy={NL.y} r={17} fill={C.green} opacity={ease(f, f7 + 4, 10)} />
      </Stage>
      <div style={{ opacity: nlO }}>
        <TexLbl p={[nx(-1.2), NL.y - 84]} tex={'-\\dfrac{6}{5}'} size={52} />
        <TexLbl p={[nx(-1) + 14, NL.y + 52]} tex={'-1'} size={52} />
      </div>
      <TexLbl p={[nx(-2), NL.y + 52]} tex={'-2'} size={52} color={C.green} o={ease(f, f7 + 4, 10)} />
      {/* choices + answer */}
      <LitChoices x={MX} y={700} items={CH} start={f7 + 2} lit={0} at={at(scene, 7, 0.8)} />
      <AnswerChip x={1620} y={235} text="A: −2" start={at(scene, 7, 0.8)} seed={21} />
      <Tag x={MX} y={790} color={C.green} start={at(scene, 8, 0.5)} size={52}>✓ bottom right</Tag>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  // L2: spin through any k. k(t): 0.5 -> -4 -> 2 -> -1 over line 1, then rest at -1.
  const spinT = interpolate(f, [L(1, 0.05), L(1, 0.95)], [0, 1], clamp);
  const kSpin = interpolate(spinT, [0, 0.35, 0.7, 1], [-1, 1.5, -3, -1]);
  // L5 aim: k = -6/5
  const aimP = ease(f, L(4, 0.1), 30);
  let k = kSpin;
  if (f >= L(4, 0)) k = -1 + (-6 / 5 + 1) * aimP;
  const fan = f >= L(5, 0);
  const fanKs = [-2, -4, -10];
  const missKs = [-1, -0.5, 1];
  const f6 = L(6, 0);
  const miss = f >= f6;
  const hl = ease(f, L(6, 0.85), 12);
  const kMain = fan ? -1 : k;
  const fanO = (i: number) => ease(f, L(5, 0.12 + i * 0.22), 12);
  const missO = (i: number) => ease(f, f6 + 6 + i * 22, 12);
  const showMain = !fan;
  const kDot = (kv: number) => { const xx = meetX(kv); return [xx, fixed(xx)] as [number, number]; };
  return (
    <>
      <Stage>
        <Plot {...MAIN} id="p-s2" quad={1} curves={[
          { fn: fixed, color: VIO },
          ...(showMain ? [{ fn: kline(kMain), color: GREEN }] : []),
          ...fanKs.map((kv, i) => ({ fn: kline(kv), color: C.green, w: 7, o: fanO(i) * (miss ? 1 - 0.7 * ease(f, f6, 10) * (kv === -2 ? 0 : 1) : 1) * (hl > 0 && kv !== -2 ? 1 - 0.6 * hl : 1) })),
          ...missKs.map((kv, i) => ({ fn: kline(kv), color: C.red, w: 7, o: missO(i) * (1 - 0.65 * hl) })),
        ]}>
          {(m) => (
            <>
              <Piece m={m} p={ease(f, L(2, 0.25), 24)} glow={ease(f, L(2, 0.6), 12) * (1 - ease(f, L(3, 0.2), 10))} ends={ease(f, L(3, 0.15), 10)} />
              <Dot p={m(0, 3)} color={GREEN} r={12} />
              <Lbl p={m(0.85, 3.45)} text="(0, 3)" size={48} anchor="start" o={ease(f, L(0, 0.55), 10)} />
              {/* rise / run triangle for the aimed line */}
              {f >= L(4, 0.35) && f < L(5, 0) && (
                <>
                  <line x1={m(0, 3)[0]} y1={m(0, 3)[1]} x2={m(0, 0)[0]} y2={m(0, 0)[1]} stroke={GOLD} strokeWidth={8} opacity={ease(f, L(4, 0.35), 10)} />
                  <line x1={m(0, 0)[0]} y1={m(0, 0)[1]} x2={m(2.5, 0)[0]} y2={m(2.5, 0)[1]} stroke={GOLD} strokeWidth={8} opacity={ease(f, L(4, 0.5), 10)} />
                  <Lbl p={[m(0, 1.5)[0] - 12, m(0, 1.5)[1]]} text="down 3" size={48} color={GOLD} anchor="end" o={ease(f, L(4, 0.38), 10)} />
                </>
              )}
              {f >= L(1, 0.99) && <Dot p={m(2.5, 0)} o={ease(f, L(3, 0.55), 10)} r={0.01} />}
              {fan && fanKs.map((kv, i) => <Dot key={kv} p={m(...kDot(kv))} color={C.green} r={16} o={ease(f, L(5, 0.3 + i * 0.22), 10)} />)}
              {miss && missKs.slice(0, 2).map((kv, i) => <Dot key={kv} p={m(...kDot(kv))} color={C.red} r={15} o={missO(i) * (1 - 0.65 * hl)} />)}
              {miss && <Lbl p={m(5.6, 5.5)} text="↗" size={64} color={C.red} o={missO(2) * (1 - 0.65 * hl)} />}
              {hl > 0 && <Ring p={m(2, -1)} color={C.green} o={hl} r={28} />}
            </>
          )}
        </Plot>
      </Stage>
      <TexLbl p={[260 + 0.1 * 95 + 40, 459 + 5 * 54 + 50]} tex={'(0,\\, -5)'} size={50} anchor="left" o={ease(f, L(2, 0.55), 12)} />
      <TexLbl p={[260 + 2.5 * 95 + 40, 459 - 54 * 0.9]} tex={'\\left(\\dfrac{5}{2},\\, 0\\right)'} size={50} anchor="left" o={ease(f, L(2, 0.6), 12)} />
      <TexLbl p={[260 + 1.25 * 95, 459 + 40]} tex={'\\text{run } \\dfrac{5}{2}'} size={50} color={GOLD} o={ease(f, L(4, 0.5), 10) * (f < L(5, 0) ? 1 : 0)} />
      {/* panel A (idx0-1) */}
      <TexRow y={150} start={L(0, 0.15)} tex={'y = kx + 3'} size={60} color={GREEN} out={L(5, 0)} />
      <div style={{ position: 'absolute', left: MX, top: 245, fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', opacity: ease(f, L(0, 0.4), 12) * fadeTo(f, L(5, 0), 0, 10) }}>always passes through <Tex tex="(0,\, 3)" size={50} /></div>
      <Tag x={MX} y={335} color={GREEN} start={L(1, 0.3)} out={L(5, 0)}>k = slope: the line spins</Tag>
      {/* panel B (idx2-3) */}
      <div style={{ position: 'absolute', left: MX, top: 450, width: 940, fontSize: 48, fontWeight: 800, lineHeight: 1.3, opacity: ease(f, L(2, 0.2), 12) * fadeTo(f, L(5, 0), 0, 10) }}>
        the piece of <Tex tex="y = 2x - 5" size={50} color={VIO} /> in the bottom right
      </div>
      <Tag x={MX} y={600} color={GOLD} start={L(3, 0.35)} out={L(5, 0)}>ends don't count</Tag>
      {/* aim */}
      <TexRow y={690} start={L(4, 0.62)} tex={'-3 \\div \\dfrac{5}{2} = -\\dfrac{6}{5}'} size={60} out={L(5, 0)} />
      {/* fan + miss */}
      <Tag x={MX} y={170} color={C.green} start={L(5, 0.1)} size={44}>falls faster → hits the piece</Tag>
      <Tag x={MX} y={285} color={C.red} start={L(6, 0.05)} size={44}>less negative → misses</Tag>
      <TexRow y={400} start={L(6, 0.6)} tex={'k < -\\dfrac{6}{5}'} size={72} color={C.green} />
      <div style={{ position: 'absolute', left: MX, top: 600, ...fadeUp(f, L(6, 0.9)) }}>
        <Tex tex="k = -2" size={64} color={C.green} />
      </div>
      <Tag x={MX} y={740} color={VIO} start={L(7, 0.15)}>exact: algebra</Tag>
      <Tag x={MX + 400} y={740} color={C.primary} start={L(7, 0.4)}>why: picture</Tag>
    </>
  );
};

const Sol3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  // slider value (integers only, snapped): 0 -> -2 (idx2) -> -1 -> 1 -> 3 -> -2 (idx3)
  const d3 = scene.lines[3]?.frames ?? 150;
  const s0 = L(3, 0);
  const step = (i: number) => s0 + Math.round((d3 * (i + 0.5)) / 5);
  let kk = 0;
  if (f >= L(2, 0.05)) kk = -2;
  if (f >= step(0)) kk = -1;
  if (f >= step(1)) kk = 1;
  if (f >= step(2)) kk = 3;
  if (f >= step(3)) kk = -2;
  const handle = interpolate(f, [L(1, 0.5), L(2, 0.05), L(2, 0.25), step(0), step(0) + 8, step(1), step(1) + 8, step(2), step(2) + 8, step(3), step(3) + 8], [0, 0, -2, -2, -1, -1, 1, 1, 3, 3, -2], clamp);
  const sl = 60 + ((handle + 4) / 8) * 480;
  const ok = kk === -2;
  const pO = ease(f, L(0, 0.3), 14);
  const ox = 1140;
  const mp = (m: (x: number, y: number) => Pt) => m(meetX(kk), fixed(meetX(kk)));
  const inWin = meetX(kk) <= 6 && meetX(kk) >= -2 && fixed(meetX(kk)) >= -7 && fixed(meetX(kk)) <= 6;
  const slideO = ease(f, L(1, 0.4), 12);
  const status = kk === -2 ? '✓ bottom right' : kk === -1 ? '✗ y is above zero' : kk === 1 ? '✗ y is above zero' : '✗ x is negative';
  return (
    <>
      {/* our own calculator-style panel */}
      <div style={{ position: 'absolute', left: 100, top: 130, width: 700, height: 690, background: C.card, borderRadius: 26, border: `4px solid ${C.line}`, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, L(0, 0.2)) }}>
        <div style={{ height: 70, borderBottom: `4px solid ${C.line}`, padding: '10px 28px', fontSize: 38, fontWeight: 800, color: C.muted }}>graphing calculator</div>
        <div style={{ padding: '24px 28px', borderBottom: `3px solid ${C.line}`, display: 'flex', gap: 24, alignItems: 'center', opacity: ease(f, L(1, 0.05), 10) }}>
          <div style={{ width: 20, height: 20, borderRadius: 10, background: GREEN }} />
          <Tex tex={Eq1} size={50} />
        </div>
        <div style={{ padding: '24px 28px', borderBottom: `3px solid ${C.line}`, display: 'flex', gap: 24, alignItems: 'center', opacity: ease(f, L(1, 0.2), 10) }}>
          <div style={{ width: 20, height: 20, borderRadius: 10, background: VIO }} />
          <Tex tex={Eq2} size={50} />
        </div>
        <div style={{ padding: '24px 28px', opacity: slideO }}>
          <div style={{ display: 'flex', gap: 24, alignItems: 'center', marginBottom: 14 }}>
            <div style={{ width: 20, height: 20, borderRadius: 10, background: GOLD }} />
            <Tex tex={`k = ${kk}`} size={54} />
          </div>
          <svg width={620} height={50} style={{ marginLeft: 20 }}>
            <line x1={60} y1={25} x2={540} y2={25} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
            <line x1={60} y1={25} x2={sl} y2={25} stroke={GOLD} strokeWidth={8} strokeLinecap="round" />
            <circle cx={sl} cy={25} r={18} fill={GOLD} />
          </svg>
        </div>
        <div style={{ margin: '4px 28px 0', fontSize: 44, fontWeight: 900, color: ok ? C.green : C.red, opacity: ease(f, L(2, 0.45), 10) }}>{status}</div>
        <div style={{ margin: '14px 28px 0', fontSize: 42, fontWeight: 800, color: C.violet, ...fadeUp(f, L(3, 0.25)) }}>plug in each choice</div>
      </div>
      <Stage>
        <g opacity={pO}>
          <Plot ox={ox} oy={459} kx={120} ky={54} xr={[-2, 6]} yr={[-7, 6]} id="p-s3" quad={1} curves={[
            { fn: fixed, color: VIO },
            { fn: kline(kk), color: GREEN, o: ease(f, L(1, 0.5), 10) },
          ]}>
            {(m) => (
              <>
                <Dot p={m(0, 3)} color={GREEN} r={11} />
                {f >= L(2, 0.2) && inWin && <Ring p={mp(m)} color={ok ? C.green : C.red} o={ease(f, L(2, 0.35), 10)} r={30} />}
                {f >= L(2, 0.2) && inWin && <Dot p={mp(m)} o={ease(f, L(2, 0.35), 10)} />}
                {f >= L(2, 0.2) && !inWin && <Lbl p={m(5.0, 5.2)} text="off-screen" size={48} color={C.red} />}
              </>
            )}
          </Plot>
        </g>
      </Stage>
      {ok && f >= L(2, 0.35) && <TexLbl p={[ox + 2 * 120 + 42, 459 + 54 + 4]} tex={'(2,\\, -1)'} size={52} anchor="left" o={ease(f, L(2, 0.5), 10)} />}
      {kk === -1 && <TexLbl p={[ox + (8 / 3) * 120 + 40, 459 - 70]} tex={'\\left(\\dfrac{8}{3},\\, \\dfrac{1}{3}\\right)'} size={50} anchor="left" />}
    </>
  );
};

// ---- traps ----
const CARD_X = [15, 655, 1295];
const CARD_W = 610;
const CARD_TOP = 110;
const MiniCard: React.FC<{ i: number; start: number; answer: string; children: React.ReactNode }> = ({ i, start, answer, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: CARD_X[i], top: CARD_TOP, width: CARD_W, height: 640, background: C.card, borderRadius: 28, border: `5px solid ${C.red}`, boxShadow: '0 8px 30px rgba(239,67,67,0.1)', ...fadeUp(f, start) }}>
      <div style={{ position: 'absolute', left: 24, top: 8, fontSize: 62, fontWeight: 900, color: C.red, whiteSpace: 'nowrap' }}>{answer}</div>
      {children}
    </div>
  );
};

const CRow: React.FC<{ top: number; start: number; tex: string; left?: number }> = ({ top, start, tex, left = 24 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left, top, whiteSpace: 'nowrap', ...fadeUp(f, start) }}><Tex tex={tex} size={48} /></div>;
};

const CTag: React.FC<{ top: number; start: number; ok: boolean; left?: number; children: React.ReactNode }> = ({ top, start, ok, left = 24, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left, top, whiteSpace: 'nowrap', background: ok ? C.green : C.red, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 40, fontWeight: 900, ...fadeUp(f, start) }}>{children}</div>;
};

const CNote: React.FC<{ top: number; start: number; children: React.ReactNode }> = ({ top, start, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 24, top, whiteSpace: 'nowrap', fontSize: 42, fontWeight: 800, color: C.red, ...fadeUp(f, start) }}>{children}</div>;
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const mini = (i: number) => ({ ox: CARD_X[i] + 162, oy: 600, kx: 66, ky: 24, xr: [-2, 6] as [number, number], yr: [-6, 5] as [number, number] });
  const lab = (i: number) => CARD_X[i] + CARD_W / 2;
  const cardY = CARD_TOP + 640 + 14;
  return (
    <>
      <MiniCard i={0} start={L(0, 0.3)} answer="B  −1">
        <CRow top={88} start={L(1, 0.45)} tex={'x = \\dfrac{8}{3}'} />
        <CTag top={108} left={250} start={L(1, 0.75)} ok>x &gt; 0 ✓</CTag>
        <CRow top={200} start={L(2, 0.25)} tex={'y = 2 \\cdot \\dfrac{8}{3} - 5 = \\dfrac{1}{3}'} />
        <CTag top={312} start={L(2, 0.7)} ok={false}>y &lt; 0 ✗</CTag>
      </MiniCard>
      <MiniCard i={1} start={L(0, 0.55)} answer="C  1">
        <CRow top={80} start={L(3, 0.35)} tex={'(8,\\, 11)'} />
        <CTag top={165} left={24} start={L(3, 0.6)} ok={false}>x ✓ · y ✗</CTag>
        <CNote top={245} start={L(3, 0.75)}>meets far off the top ↗</CNote>
      </MiniCard>
      <MiniCard i={2} start={L(0, 0.8)} answer="D  3">
        <CRow top={80} start={L(4, 0.35)} tex={'(-8,\\, -21)'} />
        <CTag top={165} left={24} start={L(4, 0.6)} ok={false}>y ✓ · x ✗</CTag>
        <CNote top={245} start={L(4, 0.75)}>meets far off the corner ↙</CNote>
      </MiniCard>
      <Stage>
        <Plot {...mini(0)} id="p-t1" quad={1} size={32} curves={[
          { fn: fixed, color: VIO, w: 7, p: ease(f, L(1, 0.2), 16) },
          { fn: kline(-1), color: GREEN, w: 7, p: ease(f, L(1, 0.3), 16) },
        ]}>
          {(m) => (
            <>
              <Ring p={m(8 / 3, 1 / 3)} color={C.red} o={ease(f, L(2, 0.8), 10)} r={22} />
              <Dot p={m(8 / 3, 1 / 3)} r={9} o={ease(f, L(1, 0.5), 10)} />
            </>
          )}
        </Plot>
        <Plot {...mini(1)} id="p-t2" quad={1} size={32} curves={[
          { fn: fixed, color: VIO, w: 7, p: ease(f, L(3, 0.1), 16) },
          { fn: kline(1), color: GREEN, w: 7, p: ease(f, L(3, 0.2), 16) },
        ]}>
          {() => null}
        </Plot>
        <Plot {...mini(2)} id="p-t3" quad={1} size={32} curves={[
          { fn: fixed, color: VIO, w: 7, p: ease(f, L(4, 0.1), 16) },
          { fn: kline(3), color: GREEN, w: 7, p: ease(f, L(4, 0.2), 16) },
        ]}>
          {() => null}
        </Plot>
      </Stage>
      <div style={{ position: 'absolute', left: 330, top: cardY, whiteSpace: 'nowrap', background: C.card, border: `5px solid ${C.primary}`, borderRadius: 999, padding: '2px 40px', fontSize: 46, fontWeight: 900, boxShadow: '0 6px 20px rgba(12,194,129,0.18)', ...fadeUp(f, L(5, 0.3)), opacity: ease(f, L(5, 0.3), 14) * fadeTo(f, L(6, 0.05), 0, 10) }}>
        Check <span style={{ color: C.primary }}>BOTH</span>: <Tex tex="x > 0" size={48} /> and <Tex tex="y < 0" size={48} />
      </div>
      <div style={{ position: 'absolute', left: 330, top: cardY, whiteSpace: 'nowrap', background: C.card, border: `5px solid ${GOLD}`, borderRadius: 999, padding: '2px 40px', fontSize: 46, fontWeight: 900, boxShadow: '0 6px 20px rgba(245,159,10,0.18)', ...fadeUp(f, L(6, 0.15)) }}>
        0 is <span style={{ color: GOLD }}>neither</span> positive nor negative
      </div>
      <div style={{ display: 'none' }}>{lab(0)}</div>
    </>
  );
};

// ---- variant: y = kx + 2 and y = 3x - 6, x > 0 and y < 0; answer -3 ----
const vk = (k: number): Fn => (x) => k * x + 2;
const vfix: Fn = (x) => 3 * x - 6;
const VMAIN = { ox: 290, oy: 405, kx: 110, ky: 54, xr: [-2, 5] as [number, number], yr: [-8, 5] as [number, number] };

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 900, top: 170, width: 960, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 44, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 0, 0.3)) }}>
        The lines <span style={{ color: GREEN, whiteSpace: 'nowrap' }}><Tex tex="y = kx + 2" size={50} /></span> and <span style={{ color: VIO, whiteSpace: 'nowrap' }}><Tex tex="y = 3x - 6" size={50} /></span> meet where <Mark on={at(scene, 1, 0.6)}><Tex tex="x" size={48} /> is positive</Mark> and <Mark on={at(scene, 1, 0.8)}><Tex tex="y" size={48} /> is negative</Mark>.
      </div>
      <Choices x={900} y={560} start={(i) => at(scene, 2, 0.15 + i * 0.12)} items={['-3', '-1', '0', '4'].map((v) => <Tex key={v} tex={v} size={50} />)} />
      <Pill x={900} y={700} color={VIO} style={fadeUp(f, at(scene, 0, 0.2))}>same idea, new lines</Pill>
      <Stage>
        <Plot {...VMAIN} id="p-v" quad={1} curves={[{ fn: vfix, color: VIO, p: ease(f, 6, 24) }]} />
      </Stage>
    </>
  );
};

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const reveal = L(5, 0.85);
  const f5 = L(5, 0);
  const o3 = ease(f, reveal, 14); // k = -3 line fades in at the reveal
  const k1 = ease(f, L(6, 0.3), 14);
  return (
    <>
      <Stage>
        <Plot {...VMAIN} id="p-vs" quad={1} curves={[
          { fn: vfix, color: VIO },
          { fn: vk(-3), color: GREEN, o: o3 * (1 - ease(f, L(6, 0.15), 10)) },
          { fn: vk(-1), color: C.red, o: k1 },
        ]}>
          {(m) => (
            <>
              <Dot p={m(0, 2)} color={GREEN} r={11} o={Math.max(o3, k1)} />
              <Ring p={m(4 / 3, -2)} color={C.green} o={o3 * (1 - ease(f, L(6, 0.15), 10))} r={30} />
              <Dot p={m(4 / 3, -2)} o={o3 * (1 - ease(f, L(6, 0.15), 10))} />
              <Ring p={m(2, 0)} color={C.red} o={k1} r={28} />
              <Dot p={m(2, 0)} o={k1} r={11} />
            </>
          )}
        </Plot>
      </Stage>
      <TexLbl p={[290 + (4 / 3) * 110 + 40, 405 + 2 * 54 + 8]} tex={'\\left(\\dfrac{4}{3},\\, -2\\right)'} size={50} anchor="left" o={o3 * (1 - ease(f, L(6, 0.15), 10))} />
      <TexLbl p={[290 + 2 * 110 + 38, 405 - 60]} tex={'(2,\\, 0)'} size={52} anchor="left" o={k1} />
      <TexRow y={115} start={L(0, 0.3)} tex={'kx + 2 = 3x - 6'} size={54} out={L(1, 0.05)} />
      <TexRow y={195} start={L(0, 0.7)} tex={'8 = x(3 - k)'} size={54} out={L(1, 0.05)} />
      <Boxed y={285 - 170 * ease(f, L(1, 0.05), 14)} start={L(0, 0.85)} tex={'x = \\dfrac{8}{3 - k}'} size={52} />
      <TexRow y={285} start={L(1, 0.35)} tex={'3x - 6 < 0 \\;\\Rightarrow\\; x < 2'} size={54} />
      <TexRow y={372} start={L(2, 0.2)} tex={'3 - k > 0'} size={54} />
      <TexRow y={460} start={L(2, 0.6)} tex={'\\dfrac{8}{3-k} < 2'} size={54} />
      <TexRow y={602} start={L(3, 0.4)} tex={'8 < 2(3 - k) = 6 - 2k'} size={54} />
      <TexRow y={692} start={L(4, 0.3)} tex={'2k < -2 \\;\\Rightarrow\\; k < -1'} size={54} />
      <LitChoices x={900} y={775} items={['-3', '-1', '0', '4']} start={f5 + 2} lit={0} at={L(5, 0.8)} />
      <AnswerChip x={1630} y={330} text="A: −3" start={L(5, 0.8)} seed={31} />
      <div style={{ position: 'absolute', left: 1420, top: 610, whiteSpace: 'nowrap', fontSize: 50, fontWeight: 900, color: C.red, ...fadeUp(f, L(6, 0.55)) }}>
        B: <Tex tex="y = 0" size={48} color={C.red} /> ✗
      </div>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows: { tex: string; label: string; color: string }[] = [
    { label: 'Solve for the meeting point in terms of k', tex: 'x = \\dfrac{8}{2 - k}', color: GREEN },
    { label: 'Every condition → an inequality, all at once', tex: 'x > 0 \\;\\text{ and }\\; y < 0', color: VIO },
    { label: 'One condition only = trap', tex: '', color: C.red },
  ];
  return (
    <>
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 120, top: 150 + i * 200, width: 1680, background: C.card, borderRadius: 28, padding: '24px 40px', borderLeft: `14px solid ${r.color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', ...fadeUp(f, at(scene, i, 0.15)) }}>
          <div style={{ fontSize: 42, fontWeight: 800, color: r.color, width: 980 }}>{r.label}</div>
          {r.tex ? <Tex tex={r.tex} size={58} /> : <div style={{ fontSize: 50, fontWeight: 800, whiteSpace: 'nowrap', color: C.red }}>pass one test, fail the other</div>}
        </div>
      ))}
      <SignOff start={at(scene, 3, 0.1)} text="Good luck on test day!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  sol1: Sol1,
  sol1b: Sol1b,
  sol2: Sol2,
  sol3: Sol3,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="SAT-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the trap line k = -1 meets just above the x-axis,
// next to the shaded quadrant IV. No axis numbers, no -2, no choice row.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="SAT Math Practice" lines={['Think it’s', <span style={{ color: C.red }}>−1?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Plot ox={190} oy={290} kx={64} ky={40} xr={[-2.5, 6.5]} yr={[-7, 6.2]} id="p-thumb" size={44} quad={1}
        curves={[{ fn: fixed, color: VIO, w: 14 }, { fn: kline(-1), color: GREEN, w: 14 }]}>
        {(m) => <Dot p={m(8 / 3, 1 / 3)} r={22} />}
      </Plot>
    </svg>
  </ThumbFrame>
);

export type { Scene };
