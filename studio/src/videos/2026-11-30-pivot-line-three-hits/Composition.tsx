import { Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage, Step, XMark, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark, Text } from '../../lib/ui';

export const SLUG = '2026-11-30-pivot-line-three-hits';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- colours ----------
const RAMP = '#0cc281';
const ROD = '#7b61ff';
const HIT = '#f5a524';
const GHOST = '#9aa0a6';
const TRAP = '#ef4343';
const OK = '#21c45d';
const WALL = '#3c83f6';

// ---------- maths (same piecewise formula as verify.py) ----------
/** x-values where |x² − k x| = m x + 1 (distinct, ascending). */
export const hitsX = (m: number, k = 4): number[] => {
  const EPS = 1e-7;
  const quad = (b: number, c: number) => {
    const d = b * b - 4 * c;
    if (d < -1e-12) return [] as number[];
    const s = Math.sqrt(Math.max(d, 0));
    return [(-b - s) / 2, (-b + s) / 2];
  };
  const xs: number[] = [];
  for (const x of quad(-(k + m), -1)) if (x <= EPS || x >= k - EPS) xs.push(x); // walls: x² − (k+m)x − 1 = 0
  for (const x of quad(m - k, 1)) if (x >= -EPS && x <= k + EPS) xs.push(x); // arch: x² + (m−k)x + 1 = 0
  xs.sort((a, b) => a - b);
  const out: number[] = [];
  for (const x of xs) if (!out.length || x - out[out.length - 1] > 2e-3) out.push(x);
  return out;
};
const ramp = (k: number) => (x: number) => Math.abs(x * x - k * x);
const ghostFn = (x: number) => -x * x + 4 * x;

// ---------- plot plumbing ----------
type View = { ox: number; oy: number; u: number };
const VA: View = { ox: 380, oy: 690, u: 90 }; // brief had oy 640; moved down 50 px so the m=1 wall hit (5.19, 6.19) stays inside the plot
const VR: View = { ox: 380, oy: 540, u: 64 }; // taller window for the ramp rebuild (dip fits)
const VB: View = { ox: 420, oy: 520, u: 60 }; // zoomed out for the ghost
const VV: View = { ox: 330, oy: 640, u: 55 }; // variant
const CLIP = { x0: 235, y0: 112, x1: 890, y1: 840 };

const P = (v: View, x: number, y: number): Pt => [v.ox + v.u * x, v.oy - v.u * y];
const lerpV = (a: View, b: View, t: number): View => ({ ox: a.ox + (b.ox - a.ox) * t, oy: a.oy + (b.oy - a.oy) * t, u: a.u + (b.u - a.u) * t });
const xr = (v: View): [number, number] => [(CLIP.x0 - v.ox) / v.u, (CLIP.x1 - v.ox) / v.u];

const PlotBase: React.FC<{ v: View; ticks?: boolean }> = ({ v, ticks = true }) => {
  const [xa, xb] = xr(v);
  const ys = [];
  for (let i = Math.ceil(xa); i <= Math.floor(xb); i++) ys.push(i);
  return (
    <>
      <defs>
        <clipPath id="pc">
          <rect x={CLIP.x0} y={CLIP.y0} width={CLIP.x1 - CLIP.x0} height={CLIP.y1 - CLIP.y0} rx={26} />
        </clipPath>
      </defs>
      <rect x={CLIP.x0} y={CLIP.y0} width={CLIP.x1 - CLIP.x0} height={CLIP.y1 - CLIP.y0} rx={26} fill="#fff" stroke={C.line} strokeWidth={3} />
      <g clipPath="url(#pc)" stroke="#c4c9d6" strokeWidth={3}>
        <line x1={CLIP.x0} y1={v.oy} x2={CLIP.x1} y2={v.oy} />
        <line x1={v.ox} y1={CLIP.y0} x2={v.ox} y2={CLIP.y1} />
        {ticks &&
          ys.map((i) => (
            <line key={i} x1={v.ox + v.u * i} y1={v.oy - 7} x2={v.ox + v.u * i} y2={v.oy + 7} />
          ))}
      </g>
    </>
  );
};
const Clip: React.FC<{ children: React.ReactNode }> = ({ children }) => <g clipPath="url(#pc)">{children}</g>;

const pathOf = (v: View, fn: (x: number) => number, a: number, b: number, extras: number[] = []) => {
  const n = 200;
  const xs: number[] = [];
  for (let i = 0; i <= n; i++) xs.push(a + ((b - a) * i) / n);
  for (const e of extras) if (e > a && e < b) xs.push(e);
  xs.sort((p, q) => p - q);
  return 'M ' + xs.map((x) => { const [px, py] = P(v, x, fn(x)); return `${px.toFixed(1)} ${py.toFixed(1)}`; }).join(' L ');
};

const Curve: React.FC<{ v: View; fn: (x: number) => number; a?: number; b?: number; color: string; width?: number; dashed?: boolean; progress?: number; opacity?: number; extras?: number[] }> = ({
  v, fn, a, b, color, width = 6, dashed = false, progress = 1, opacity = 1, extras = [],
}) => {
  const [xa, xb] = xr(v);
  if (opacity <= 0 || progress <= 0) return null;
  const d = pathOf(v, fn, a ?? xa, b ?? xb, extras);
  return dashed ? (
    <path d={d} fill="none" stroke={color} strokeWidth={width} strokeDasharray="14 10" strokeLinecap="round" opacity={opacity * progress} />
  ) : (
    <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress} opacity={opacity} />
  );
};

/** The ramp |x² − kx|. */
const Ramp: React.FC<{ v: View; k?: number; progress?: number; opacity?: number; width?: number }> = ({ v, k = 4, progress = 1, opacity = 1, width = 6 }) => (
  <Curve v={v} fn={ramp(k)} color={RAMP} width={width} progress={progress} opacity={opacity} extras={[0, k]} />
);

const Rod: React.FC<{ v: View; ang?: number; m?: number; color?: string; width?: number; opacity?: number; dashed?: boolean }> = ({ v, ang, m = 0, color = ROD, width = 5, opacity = 1, dashed }) => {
  if (opacity <= 0) return null;
  const a = ang ?? Math.atan(m);
  const L = 3000 / v.u;
  const [x0, y0] = P(v, -L * Math.cos(a), 1 - L * Math.sin(a));
  const [x1, y1] = P(v, L * Math.cos(a), 1 + L * Math.sin(a));
  return <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={color} strokeWidth={width} strokeLinecap="round" opacity={opacity} strokeDasharray={dashed ? '16 10' : undefined} />;
};

const Pin: React.FC<{ v: View; pulse?: number }> = ({ v, pulse = 0 }) => {
  const [x, y] = P(v, 0, 1);
  return (
    <g>
      {pulse > 0 && <circle cx={x} cy={y} r={14 + 30 * pulse} fill="none" stroke={ROD} strokeWidth={5} opacity={1 - pulse} />}
      <circle cx={x} cy={y} r={17} fill="#fff" />
      <circle cx={x} cy={y} r={11} fill={C.ink} />
    </g>
  );
};

const Dot: React.FC<{ p: Pt; s?: number; color?: string; hollow?: boolean }> = ({ p, s = 1, color = HIT, hollow }) =>
  s <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={12 * s} fill={hollow ? '#fff' : color} stroke={hollow ? color : '#fff'} strokeWidth={hollow ? 5 : 3} />;

const Hits: React.FC<{ v: View; m: number; k?: number; s?: number }> = ({ v, m, k = 4, s = 1 }) => (
  <Clip>
    {hitsX(m, k).map((x, i) => (
      <Dot key={i} p={P(v, x, m * x + 1)} s={s} />
    ))}
  </Clip>
);

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 48, opacity = 1, anchor = 'middle' }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke="#fff" strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const RingPop: React.FC<{ p: Pt; start: number; color?: string }> = ({ p, start, color = HIT }) => {
  const f = useCurrentFrame();
  const t = (f - start) / 24;
  if (t < 0 || t > 1) return null;
  return <circle cx={p[0]} cy={p[1]} r={16 + 38 * t} fill="none" stroke={color} strokeWidth={7 * (1 - t) + 1} opacity={1 - t} />;
};

/** Repeating flash rings (draw attention to a point). */
const Flash: React.FC<{ p: Pt; start: number; color?: string; dur?: number }> = ({ p, start, color = TRAP, dur = 70 }) => {
  const f = useCurrentFrame();
  const t = f - start;
  if (t < 0 || t > dur) return null;
  const ph = (t % 24) / 24;
  return <circle cx={p[0]} cy={p[1]} r={16 + 30 * ph} fill="none" stroke={color} strokeWidth={6} opacity={1 - ph} />;
};

const Spot: React.FC<{ p: Pt; color?: string; r?: number; opacity?: number }> = ({ p, color = C.ink, r = 10, opacity = 1 }) =>
  opacity <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={opacity} />;

// ---------- right-panel helpers ----------
const PX = 980;
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, tex, start, x = PX, size = 56, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  if ((s.opacity as number) * opacity <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; opacity?: number; size?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, color, opacity = 1, size = 48, style, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: C.card, border: `5px solid ${color}`, borderRadius: 22, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 16, ...s, opacity: (s.opacity as number) * opacity, ...style }}>
      {children}
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; w?: number; start: number; size?: number; color?: string; opacity?: number; weight?: number; children: React.ReactNode }> = ({ x, y, w = 880, start, size = 48, color = C.ink, opacity = 1, weight = 800, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <Text x={x} y={y} w={w} size={size} weight={weight} color={color} style={{ ...s, opacity: (s.opacity as number) * opacity }}>
      {children}
    </Text>
  );
};

const CHOICES = ['-\\dfrac14', '\\dfrac74', '2', '\\dfrac{31}{4}', '8'];

const ChoiceGrid: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; check?: { i: number; start: number } }> = ({ x, y, start, pulse, check }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, display: 'flex', gap: 14 }}>
      {CHOICES.map((c, i) => {
        const pt = pulse ? (f - pulse(i)) / 30 : -1;
        const inten = pt >= 0 && pt <= 1 ? Math.sin(Math.PI * pt) : 0;
        const checked = check && check.i === i ? ease(f, check.start, 10) : 0;
        return (
          <div
            key={i}
            style={{
              ...fadeUp(f, start(i), 10),
              position: 'relative',
              background: C.card,
              borderRadius: 20,
              padding: '8px 18px',
              fontSize: 44,
              fontWeight: 800,
              border: `5px solid ${checked > 0 ? OK : inten > 0 ? `rgba(123,97,255,${inten})` : 'transparent'}`,
              boxShadow: '0 4px 14px rgba(30,40,80,0.07)',
              transform: `scale(${1 + 0.08 * inten})`,
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <span style={{ color: C.muted, fontSize: 36, marginRight: 10 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={50} />
            {checked > 0 && (
              <svg width={52} height={52} viewBox="0 0 54 54" style={{ position: 'absolute', right: -30, top: -34, transform: `scale(${checked})` }}>
                <circle cx={27} cy={27} r={27} fill={OK} />
                <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; start: number; marks?: [number, number, number] }> = ({ x, y, start, marks }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 16);
  const mk = (i: 0 | 1 | 2, ch: React.ReactNode) => (marks ? <Mark on={marks[i]}>{ch}</Mark> : <span>{ch}</span>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, background: C.card, borderRadius: 30, padding: '30px 40px', fontSize: 42, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: s, transform: `translateX(${(1 - s) * 80}px)` }}>
      Let <Tex tex="S" size={46} /> be the set of all real numbers <Tex tex="m" size={46} /> for which the equation{' '}
      {mk(0, <Tex tex="|x^2-4x|=mx+1" size={48} />)} has {mk(1, 'exactly three different real solutions')}. What is the {mk(2, 'sum')} of the numbers in <Tex tex="S" size={46} />?
    </div>
  );
};

const Box: React.FC<{ tex: string; start: number; w?: number; size?: number }> = ({ tex, start, w = 200, size = 80 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return (
    <div style={{ width: w, height: 170, border: `6px solid ${OK}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', background: p > 0 ? 'rgba(33,196,93,0.12)' : C.card }}>
      {p > 0 && <span style={{ opacity: p, transform: `scale(${0.85 + 0.15 * p})` }}><Tex tex={tex} size={size} /></span>}
    </div>
  );
};

const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames;
const Chime: React.FC<{ at: number }> = ({ at: fr }) => (
  <Sequence from={fr} durationInFrames={70} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const seg = (f: number, a: number, b: number, from: number, to: number) => interpolate(f, [a, b], [from, to], { ...clamp, easing: Easing.inOut(Easing.cubic) });

// ============================ scenes ============================

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const frz = at(scene, 1, 0);
  const damp = 1 - ease(f, frz, 24);
  const a3 = Math.atan(-0.25);
  const ang = a3 + (Math.atan(1) - a3 + (Math.PI / 6) * Math.sin(f / 22)) * damp;
  const d = 5.0;
  const lp = P(VA, d * Math.cos(ang), 1 + d * Math.sin(ang));
  const dots = ease(f, at(scene, 1, 0.3), 8);
  const pulse = 1 + 0.25 * Math.sin((f - at(scene, 1, 0.3)) / 5);
  return (
    <>
      <Stage>
        <PlotBase v={VA} ticks={false} />
        <Clip>
          <Ramp v={VA} />
          <Rod v={VA} ang={ang} />
        </Clip>
        <Lbl p={[560, 236 + 50]} text="ramp" color={RAMP} opacity={ease(f, 8, 12)} />
        <Lbl p={[lp[0] - 20, lp[1] - 50]} text="rod" color={ROD} opacity={ease(f, 8, 12)} />
        <Pin v={VA} />
        {dots > 0 && <Hits v={VA} m={-0.25} s={dots * pulse} />}
      </Stage>
      <Chip x={1180} y={200} start={6} color={RAMP}>
        <span style={{ color: RAMP }}>ramp</span> <span style={{ color: C.muted }}>W-shaped</span>
      </Chip>
      <Chip x={1180} y={310} start={14} color={ROD}>
        <span style={{ color: ROD }}>rod</span> <span style={{ color: C.muted }}>spins on a pin</span>
      </Chip>
      <div style={{ position: 'absolute', left: 1130, top: 500, ...fadeUp(f, at(scene, 1, 0.5)), transform: `scale(${pop(f, at(scene, 1, 0.5))})` }}>
        <div style={{ background: C.card, border: `7px solid ${HIT}`, borderRadius: 40, padding: '14px 54px', fontSize: 112, fontWeight: 900, boxShadow: '0 12px 36px rgba(245,165,36,0.28)' }}>
          3 hits<span style={{ color: HIT }}>?</span>
        </div>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <PlotBase v={VA} ticks={false} />
        <Clip>
          <Ramp v={VA} />
          <Rod v={VA} m={1} opacity={0.9} />
        </Clip>
        <Pin v={VA} />
      </Stage>
      <QCard x={PX} y={130} start={0} marks={[at(scene, 1, 0.45), at(scene, 2, 0.1), at(scene, 2, 0.75)]} />
      <ChoiceGrid
        x={PX}
        y={610}
        start={() => 14}
        pulse={(i) => (i < 3 ? at(scene, 3, 0.08 + i * 0.3) : at(scene, 4, 0.05 + (i - 3) * 0.5))}
      />
      <div style={{ opacity: ease(f, 2, 4) }} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const spin = seg(f, at(scene, 2, 0.05), at(scene, 2, 0.8), 0, Math.PI);
  const ang = Math.atan(1) + spin;
  const glowR = ease(f, at(scene, 0, 0.1), 10) * (1 - ease(f, at(scene, 0, 0.55), 10));
  const glowD = ease(f, at(scene, 0, 0.55), 10) * (1 - ease(f, at(scene, 1, 0), 10));
  const pinPulse = interpolate((f - at(scene, 1, 0.45)) % 40, [0, 40], [0, 1], clamp) * (f > at(scene, 1, 0.45) && f < at(scene, 1, 0.45) + 80 ? 1 : 0);
  const u1 = ease(f, at(scene, 0, 0.12), 16);
  const u2 = ease(f, at(scene, 0, 0.6), 16);
  return (
    <>
      <Stage>
        <PlotBase v={VA} ticks={false} />
        <Clip>
          <Curve v={VA} fn={ramp(4)} color={RAMP} width={18} opacity={0.3 * glowR} extras={[0, 4]} />
          <Ramp v={VA} />
          <Rod v={VA} ang={ang} width={5 + 9 * glowD * 0.6} />
        </Clip>
        <Pin v={VA} pulse={pinPulse} />
        <Lbl p={[330, 562]} text="pin" color={C.ink} opacity={ease(f, at(scene, 1, 0.5), 10)} />
      </Stage>
      <div style={{ position: 'absolute', left: PX, top: 150, display: 'flex', alignItems: 'center', gap: 20, fontSize: 84, ...fadeUp(f, 0) }}>
        <div style={{ position: 'relative' }}>
          <Tex tex="|x^2-4x|" size={88} color={RAMP} />
          <div style={{ position: 'absolute', left: 0, bottom: -10, width: `${u1 * 100}%`, height: 10, borderRadius: 5, background: RAMP }} />
          <div style={{ position: 'absolute', left: 0, top: 150, fontSize: 44, fontWeight: 900, color: RAMP, opacity: u1 }}>ramp</div>
        </div>
        <Tex tex="=" size={88} />
        <div style={{ position: 'relative' }}>
          <Tex tex="mx+1" size={88} color={ROD} />
          <div style={{ position: 'absolute', left: 0, bottom: -10, width: `${u2 * 100}%`, height: 10, borderRadius: 5, background: ROD }} />
          <div style={{ position: 'absolute', left: 0, top: 150, fontSize: 44, fontWeight: 900, color: ROD, opacity: u2 }}>rod</div>
        </div>
      </div>
      <Eq y={380} tex="x=0\;\Rightarrow\;m\cdot 0+1=1" start={at(scene, 1, 0.05)} size={62} />
      <Chip x={PX} y={510} start={at(scene, 1, 0.5)} color={C.ink} size={52}>
        <Tex tex="(0,\,1)" size={56} /> <span style={{ color: C.muted }}>= the pin</span>
      </Chip>
      <Note x={PX} y={680} start={at(scene, 2, 0.25)} size={46}>
        want: exactly <span style={{ color: HIT }}>3</span> meeting spots, then add those <Tex tex="m" size={50} /> values
      </Note>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <PlotBase v={VA} ticks={false} />
        <Clip>
          <Ramp v={VA} />
          <Rod v={VA} m={1} opacity={0.9} />
        </Clip>
        <Pin v={VA} />
      </Stage>
      <div style={{ position: 'absolute', left: PX, top: 120, width: 880, textAlign: 'center', ...fadeUp(f, 6) }}>
        <Tex tex="|x^2-4x|=mx+1" size={74} />
        <div style={{ fontSize: 46, fontWeight: 800, marginTop: 10 }}>exactly 3 solutions: sum of <Tex tex="m" size={50} />?</div>
      </div>
      <Countdown scene={scene} seconds={5} x={1420} y={600} tick={TICK} />
    </>
  );
};

const Sol1Ramp: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const back = ease(f, at(scene, 3, 0.45), scene.frames - at(scene, 3, 0.45));
  const v = lerpV(VR, VA, back);
  const para = (x: number) => x * x - 4 * x;
  const flipT = ease(f, at(scene, 2, 0.12), 36);
  const factor = 1 - 2 * flipT;
  const dip = (x: number) => para(x) * factor;
  const [xa, xb] = xr(v);
  const zeros = ease(f, at(scene, 0, 0.55), 10);
  const dashedOp = ease(f, at(scene, 0, 0.1), 16) * (1 - ease(f, at(scene, 2, 0), 10));
  const dipOp = ease(f, at(scene, 1, 0.05), 12);
  const wallsOp = ease(f, at(scene, 2, 0), 14);
  const vertex = P(v, 2, -4 * factor);
  const showV1 = f >= at(scene, 1, 0.5) && flipT === 0;
  const showV2 = flipT >= 0.99;
  const wallsHi = ease(f, at(scene, 3, 0.05), 12) * (1 - ease(f, at(scene, 3, 0.6), 14));
  const arrow = ease(f, at(scene, 3, 0.2), 10) * (1 - ease(f, at(scene, 3, 0.65), 12));
  return (
    <>
      <Stage>
        <PlotBase v={v} ticks={false} />
        <Clip>
          <Curve v={v} fn={para} color={RAMP} width={5} dashed opacity={dashedOp} />
          <Curve v={v} fn={ramp(4)} a={xa} b={0} color={RAMP} width={16} opacity={0.28 * wallsHi} />
          <Curve v={v} fn={ramp(4)} a={4} b={xb} color={RAMP} width={16} opacity={0.28 * wallsHi} />
          <Curve v={v} fn={para} a={xa} b={0} color={RAMP} width={6} opacity={wallsOp} />
          <Curve v={v} fn={para} a={4} b={xb} color={RAMP} width={6} opacity={wallsOp} />
          <Curve v={v} fn={dip} a={0} b={4} color={RAMP} width={8} opacity={dipOp} extras={[2]} />
        </Clip>
        <Spot p={P(v, 0, 0)} opacity={zeros} />
        <Spot p={P(v, 4, 0)} opacity={zeros} />
        <Lbl p={[P(v, 0, 0)[0] - 28, P(v, 0, 0)[1] + 46]} text="0" opacity={zeros} />
        <Lbl p={[P(v, 4, 0)[0], P(v, 4, 0)[1] + 46]} text="4" opacity={zeros} />
        <Spot p={vertex} color={HIT} r={13} opacity={dipOp} />
        {showV1 && <Lbl p={[vertex[0] + 28, vertex[1] + 4]} text="(2, −4)" anchor="start" color={C.ink} opacity={ease(f, at(scene, 1, 0.5), 8)} />}
        {showV2 && <Lbl p={[vertex[0] + 30, vertex[1] - 28]} text="(2, 4)" anchor="start" color={C.ink} opacity={ease(f, at(scene, 2, 0.75), 8)} />}
        <Step a={P(v, -1.45, 2.4)} b={P(v, -1.45, 4.3)} label="" color={RAMP} opacity={arrow} />
        <Step a={P(v, 5.55, 2.4)} b={P(v, 5.55, 4.3)} label="" color={RAMP} opacity={arrow} />
      </Stage>
      <Eq y={150} tex="y=x^2-4x" start={at(scene, 0, 0.1)} size={70} color={RAMP} opacity={1 - ease(f, at(scene, 2, 0), 10)} />
      <Eq y={150} tex="y=|x^2-4x|" start={at(scene, 2, 0.15)} size={70} color={RAMP} opacity={ease(f, at(scene, 2, 0.15), 10)} />
      <Note x={PX} y={290} start={at(scene, 1, 0.3)} size={50} color={C.muted} opacity={1 - ease(f, at(scene, 2, 0), 10)}>
        the dip goes below zero
      </Note>
      <Note x={PX} y={290} start={at(scene, 2, 0.3)} size={50} color={RAMP} opacity={1 - ease(f, at(scene, 3, 0), 10)}>
        flipped up: an arch
      </Note>
      <Note x={PX} y={290} start={at(scene, 3, 0.1)} size={50} color={WALL}>
        walls keep climbing
      </Note>
    </>
  );
};

const sweepM = (f: number, sc: Scene) => {
  let m = -2;
  const segs: [number, number, number, number][] = [
    [at(sc, 2, 0.05), at(sc, 2, 0.7), -2, -0.25],
    [at(sc, 4, 0.05), at(sc, 4, 0.45), -0.25, 0],
    [at(sc, 5, 0.05), at(sc, 5, 0.85), 0, 1],
    [at(sc, 6, 0.0), at(sc, 6, 0.5), 1, 2],
    [at(sc, 7, 0.05), at(sc, 7, 0.5), 2, 4],
  ];
  for (const [a, b, p, q] of segs) if (f >= a) m = seg(f, a, b, p, q);
  return m;
};

const Sol1Sweep: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = sweepM(f, scene);
  const roots = hitsX(m);
  const n = roots.length;
  const showHits = f >= at(scene, 1, 0.1);
  const dotS = ease(f, at(scene, 1, 0.1), 8);
  const cornerGhost = ease(f, at(scene, 3, 0), 12);
  const touchGhost = ease(f, at(scene, 6, 0.5), 12);
  const hi = ease(f, at(scene, 8, 0), 14);
  const rodOp = 1 - hi * 0.85;
  const rodVis = ease(f, 6, 10);
  const tri = ease(f, at(scene, 3, 0.05), 12) * (1 - ease(f, at(scene, 4, 0), 10));
  const o = P(VA, 0, 0);
  const pin = P(VA, 0, 1);
  const c4 = P(VA, 4, 0);
  const ringO = ease(f, at(scene, 9, 0.2), 10);
  return (
    <>
      <Stage>
        <PlotBase v={VA} ticks={false} />
        <Clip>
          <Ramp v={VA} />
          <Rod v={VA} m={-0.25} opacity={0.35 * cornerGhost + 0.6 * hi * cornerGhost} width={5 + 3 * hi} />
          <Rod v={VA} m={2} opacity={0.35 * touchGhost + 0.6 * hi * touchGhost} width={5 + 3 * hi} />
          <Rod v={VA} m={m} opacity={rodVis * rodOp} />
        </Clip>
        <Pin v={VA} />
        {showHits && <Hits v={VA} m={m} s={dotS} />}
        <RingPop p={c4} start={at(scene, 2, 0.7)} />
        <RingPop p={P(VA, 1, 3)} start={at(scene, 6, 0.5)} />
        <Step a={[pin[0], pin[1] + 6]} b={[o[0], o[1] - 8]} label="" color={HIT} opacity={tri} />
        <Step a={[o[0] + 8, o[1]]} b={[c4[0] - 8, c4[1]]} label="" color={HIT} opacity={tri} />
        <Lbl p={[o[0] - 12, (o[1] + pin[1]) / 2]} text="down 1" color={HIT} anchor="end" opacity={ease(f, at(scene, 3, 0.2), 8) * tri} />
        <Lbl p={[(o[0] + c4[0]) / 2, o[1] + 52]} text="across 4" color={HIT} opacity={ease(f, at(scene, 3, 0.35), 8) * tri} />
        <circle cx={o[0]} cy={o[1]} r={34} fill="none" stroke={TRAP} strokeWidth={6} opacity={ringO} />
      </Stage>
      {showHits && (
        <div style={{ position: 'absolute', left: PX, top: 120, background: C.card, borderRadius: 28, padding: '10px 40px', fontSize: 64, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 1, 0.1)) }}>
          hits: <span style={{ color: HIT, fontSize: 96, display: 'inline-block', minWidth: 60 }}>{n}</span>
        </div>
      )}
      <Eq y={290} tex="\text{slope}=-\dfrac14" start={at(scene, 3, 0.55)} size={64} opacity={1 - ease(f, at(scene, 8, 0), 10)} />
      <Chip x={PX} y={470} start={at(scene, 3, 0.7)} color={ROD} opacity={0.8}>
        <span style={{ width: 54, height: 6, background: ROD, opacity: 0.5, borderRadius: 3, display: 'inline-block' }} /> corner line
      </Chip>
      <Chip x={PX} y={575} start={at(scene, 6, 0.55)} color={ROD} opacity={0.8}>
        <span style={{ width: 54, height: 6, background: ROD, opacity: 0.5, borderRadius: 3, display: 'inline-block' }} /> touching line
      </Chip>
      <Note x={PX} y={690} start={at(scene, 8, 0.15)} size={50} opacity={1 - ease(f, at(scene, 9, 0), 10)}>
        count jumps only at:<br />
        <span style={{ color: ROD }}>a corner</span> • <span style={{ color: ROD }}>a touch</span>
      </Note>
      <div style={{ position: 'absolute', left: PX, top: 700, width: 900, fontSize: 46, fontWeight: 800, color: TRAP, ...fadeUp(f, at(scene, 9, 0.35)) }}>
        pin is above it → never reached
      </div>
    </>
  );
};

const Sol1Touch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z1 = ease(f, at(scene, 4, 0.02), 30);
  const z2 = ease(f, at(scene, 5, 0.82), Math.max(10, scene.frames - at(scene, 5, 0.82)));
  const v = lerpV(lerpV(VA, VB, z1), VA, z2);
  const [xa, xb] = xr(v);
  const archGlow = ease(f, at(scene, 0, 0.45), 12) * (1 - ease(f, at(scene, 1, 0.3), 12));
  const rod2 = ease(f, at(scene, 3, 0.55), 12);
  const rod6 = ease(f, at(scene, 4, 0.2), 12) * (1 - ease(f, at(scene, 5, 0.95), 8));
  const ghostOn = ease(f, at(scene, 4, 0.12), 14) * (1 - z2);
  const gp = P(v, -1, -5);
  const wp = P(v, -1, 5);
  const wallOn = ease(f, at(scene, 5, 0.25), 10) * (1 - z2);
  const cross = ease(f, at(scene, 5, 0.6), 8);
  return (
    <>
      <Stage>
        <PlotBase v={v} ticks={false} />
        <Clip>
          <Curve v={v} fn={ghostFn} a={0} b={4} color={RAMP} width={18} opacity={0.3 * archGlow} />
          <Curve v={v} fn={ghostFn} a={xa} b={0} color={GHOST} width={4} dashed opacity={ghostOn} />
          <Curve v={v} fn={ghostFn} a={4} b={xb} color={GHOST} width={4} dashed opacity={ghostOn} />
          <line x1={P(v, -1, 0)[0]} y1={CLIP.y0} x2={P(v, -1, 0)[0]} y2={CLIP.y1} stroke={GHOST} strokeWidth={3} strokeDasharray="4 8" opacity={ghostOn} />
          <Ramp v={v} />
          <Rod v={v} m={2} opacity={0.9 * rod2} />
          <Rod v={v} m={6} opacity={rod6} />
        </Clip>
        <Pin v={v} />
        <Dot p={P(v, 1, 3)} s={rod2} />
        <Dot p={gp} s={ease(f, at(scene, 4, 0.55), 10) * (1 - z2)} color={GHOST} hollow />
        <Dot p={wp} s={wallOn} color={OK} />
        <Clip>
          <Lbl p={[gp[0] - 14, gp[1] - 70]} text="ghost" color={GHOST} size={42} anchor="end" opacity={ghostOn} />
          <Lbl p={[wp[0] + 24, wp[1] + 22]} text="real ramp" color={RAMP} anchor="start" opacity={wallOn} />
        </Clip>
      </Stage>
      <Eq y={130} tex="\text{arch: }y=-x^2+4x" start={at(scene, 0, 0.1)} size={58} color={RAMP} />
      <Eq y={235} tex="-x^2+4x=mx+1" start={at(scene, 1, 0.1)} size={58} />
      <Eq y={340} tex="x^2+(m-4)x+1=0" start={at(scene, 1, 0.6)} size={58} />
      <Eq y={445} tex="(m-4)^2-4=0" start={at(scene, 2, 0.5)} size={58} />
      <Note x={1530} y={470} w={350} start={at(scene, 2, 0.55)} size={36} color={C.muted}>
        double solution
      </Note>
      <Eq y={550} tex="m-4=\pm 2" start={at(scene, 3, 0.1)} size={58} />
      <Chip x={PX} y={650} start={at(scene, 3, 0.65)} color={ROD} size={52}>
        <Tex tex="m=6" size={56} />
        {cross > 0 && <div style={{ position: 'absolute', left: 10, right: 10, top: '50%', height: 8, borderRadius: 4, background: TRAP, transform: `scaleX(${cross})`, transformOrigin: 'left' }} />}
      </Chip>
      <Chip x={1500} y={650} start={at(scene, 3, 0.75)} color={OK} size={52}>
        <Tex tex="m=2" size={56} />
      </Chip>
      <Note x={PX} y={785} w={880} start={at(scene, 4, 0.3)} size={48} color={C.ink}>
        m = 6 touches the ghost at <Tex tex="x=-1" size={52} />
      </Note>
      {cross > 0 && (
        <div style={{ position: 'absolute', left: 1245, top: 658, fontSize: 46, fontWeight: 900, color: TRAP, transform: `rotate(-12deg) scale(${pop(f, at(scene, 5, 0.65))})`, border: `5px solid ${TRAP}`, borderRadius: 14, padding: '0 16px', background: 'rgba(255,255,255,0.9)' }}>
          ghost
        </div>
      )}
    </>
  );
};

const Sol1Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <PlotBase v={VA} ticks={false} />
        <Clip>
          <Ramp v={VA} />
          <Rod v={VA} m={-0.25} opacity={0.75} />
          <Rod v={VA} m={2} opacity={0.75} />
        </Clip>
        <Pin v={VA} />
        <Hits v={VA} m={-0.25} />
        <Hits v={VA} m={2} />
      </Stage>
      <Chip x={PX} y={130} start={at(scene, 0, 0.1)} color={ROD}>
        <Tex tex="-\dfrac14" size={50} /> <span style={{ color: C.muted, fontSize: 38 }}>corner line</span>
      </Chip>
      <Chip x={1450} y={130} start={at(scene, 0, 0.3)} color={ROD}>
        <Tex tex="2" size={50} /> <span style={{ color: C.muted, fontSize: 38 }}>touching line</span>
      </Chip>
      <div style={{ position: 'absolute', left: PX, top: 310, display: 'flex', alignItems: 'center', gap: 22, ...fadeUp(f, at(scene, 0, 0.55)) }}>
        <Tex tex="-\dfrac14+2=" size={66} />
        <Box tex="\dfrac74" start={at(scene, 1, 0.3)} w={170} size={56} />
      </div>
      <ChoiceGrid x={PX} y={560} start={() => 0} check={{ i: 1, start: at(scene, 1, 0.55) }} />
      <Chime at={endOf(scene, 1) - 10} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g1 = 1 - ease(f, at(scene, 4, 0), 10);
  const g3 = 1 - ease(f, at(scene, 7, 0), 10);
  const g2 = 1 - ease(f, at(scene, 7, 0), 10);
  const arch = ease(f, at(scene, 1, 0.1), 12) * (1 - ease(f, at(scene, 2, 0), 12));
  const wallsHi = ease(f, at(scene, 6, 0.3), 12) * (1 - ease(f, at(scene, 7, 0), 10));
  const rod2 = ease(f, at(scene, 4, 0.15), 12) * (1 - ease(f, at(scene, 5, 0.1), 12) * 0.7);
  const rodC = ease(f, at(scene, 5, 0.3), 12) * g3;
  const touchP = ease(f, at(scene, 3, 0.55), 10);
  const tri = ease(f, at(scene, 4, 0.35), 12);
  const p10 = P(VA, 0, 1);
  const p11 = P(VA, 1, 1);
  const p13 = P(VA, 1, 3);
  const c4 = P(VA, 4, 0);
  return (
    <>
      <Stage>
        <PlotBase v={VA} ticks={false} />
        <Clip>
          <Curve v={VA} fn={ramp(4)} a={0} b={4} color={RAMP} width={18} opacity={0.28 * arch} extras={[2]} />
          <Curve v={VA} fn={ramp(4)} width={16} color={RAMP} opacity={0.22 * wallsHi} extras={[0, 4]} />
          <Ramp v={VA} />
          <Rod v={VA} m={2} opacity={rod2} />
          <Rod v={VA} m={-0.25} opacity={rodC * 0.9} />
        </Clip>
        <Pin v={VA} />
        <Dot p={p13} s={touchP} />
        <Dot p={c4} s={ease(f, at(scene, 5, 0.3), 10) * g3} />
        <Flash p={c4} start={at(scene, 5, 0.35)} color={HIT} />
        <Step a={[p10[0] + 4, p10[1] + 4]} b={[p11[0] - 4, p11[1] + 4]} label="" color={HIT} opacity={tri * g2} />
        <Step a={[p11[0] + 5, p11[1] - 4]} b={[p13[0] + 5, p13[1] + 8]} label="" color={HIT} opacity={tri * g2} />
        <Lbl p={[(p10[0] + p11[0]) / 2 - 2, p10[1] + 46]} text="across 1" color={HIT} opacity={ease(f, at(scene, 4, 0.5), 8) * g2} />
        <Lbl p={[p11[0] + 24, (p11[1] + p13[1]) / 2]} text="up 2" color={HIT} anchor="start" opacity={ease(f, at(scene, 4, 0.45), 8) * g2} />
      </Stage>
      <Chip x={PX} y={115} start={at(scene, 0, 0.15)} color={ROD} size={50} opacity={g1 * g3}>
        product shortcut
      </Chip>
      <Eq y={225} tex="x^2+(m-4)x+\textcolor{#f5a524}{1}=0" start={at(scene, 1, 0.1)} size={56} opacity={g1} />
      <Eq y={335} tex="r_1\cdot r_2=1" start={at(scene, 1, 0.6)} size={56} opacity={g1} />
      <Eq y={445} tex="r\cdot r=1\Rightarrow r=1\text{ or }r=-1" start={at(scene, 2, 0.2)} size={54} opacity={g1} />
      <Chip x={PX} y={570} start={at(scene, 3, 0.1)} color={TRAP} size={46} opacity={g1}>
        <span style={{ position: 'relative' }}><Tex tex="r=-1" size={52} /></span> <span style={{ color: TRAP }}>outside 0 to 4</span>
      </Chip>
      <Eq y={690} tex="|1-4|=3" start={at(scene, 3, 0.45)} size={58} opacity={g1} />
      <Eq y={190} tex="\text{up }2,\ \text{across }1\Rightarrow m=2" start={at(scene, 4, 0.3)} size={56} opacity={g3} />
      <Eq y={330} tex="0=4m+1\Rightarrow m=-\dfrac14" start={at(scene, 5, 0.4)} size={58} opacity={g3} />
      <Eq y={480} tex="x^2-(m+4)x-1=0" start={at(scene, 6, 0.1)} size={56} opacity={g3} />
      <Eq y={585} tex="r_1\cdot r_2=-1" start={at(scene, 6, 0.4)} size={56} opacity={g3} />
      <Note x={PX} y={700} start={at(scene, 6, 0.6)} size={42} color={WALL} opacity={g3}>
        one negative, one positive: never merge
      </Note>
      <Chip x={PX} y={250} start={at(scene, 7, 0.1)} color={RAMP} size={50}>
        corner: plug in the point
      </Chip>
      <Chip x={PX} y={400} start={at(scene, 7, 0.45)} color={ROD} size={50}>
        touch: product trick
      </Chip>
    </>
  );
};

const TrapCard: React.FC<{ y: number; start: number; letter: string; tex: string; note?: string; size?: number }> = ({ y, start, letter, tex, note, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX, top: y, width: 880, height: 140, boxSizing: 'border-box', background: C.card, border: `5px solid ${TRAP}`, borderRadius: 24, display: 'flex', alignItems: 'center', gap: 26, padding: '0 28px', whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(239,67,67,0.14)', ...fadeUp(f, start) }}>
      <div style={{ width: 62, height: 62, borderRadius: '50%', background: TRAP, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{letter}</div>
      <Tex tex={tex} size={size} />
      {note && <span style={{ fontSize: 38, fontWeight: 800, color: C.muted }}>{note}</span>}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = ease(f, at(scene, 3, 0.02), 26);
  const v = lerpV(VA, VB, z);
  const [xa, xb] = xr(v);
  const l1 = ease(f, at(scene, 0, 0.05), 10); // C: touching line only
  const l2 = ease(f, at(scene, 1, 0.05), 10); // A: corner line only
  const bigGhost = ease(f, at(scene, 3, 0.1), 14);
  const gp = P(v, -1, -5);
  const wp = P(v, -1, 5);
  const gap = ease(f, at(scene, 4, 0.2), 14);
  const rod6 = ease(f, at(scene, 2, 0.4), 12);
  const forgotE = ease(f, at(scene, 2, 0.3), 10) * (1 - ease(f, at(scene, 3, 0), 10));
  const forgotC = ease(f, at(scene, 0, 0.45), 10) * (1 - ease(f, at(scene, 1, 0), 10));
  const forgotA = ease(f, at(scene, 1, 0.45), 10) * (1 - ease(f, at(scene, 2, 0), 10));
  const pa = P(v, 1, 3);
  const pc = P(v, 4, 0);
  return (
    <>
      <Stage>
        <PlotBase v={v} ticks={false} />
        <Clip>
          <Curve v={v} fn={ghostFn} a={xa} b={0} color={GHOST} width={4} dashed opacity={bigGhost} />
          <Curve v={v} fn={ghostFn} a={4} b={xb} color={GHOST} width={4} dashed opacity={bigGhost} />
          <Ramp v={v} />
          <Rod v={v} m={-0.25} color={TRAP} opacity={0.35 * l1 * (1 - l2) + (0.9 * l2) * (1 - bigGhost * 0.75)} />
          <Rod v={v} m={2} opacity={0.9 * l1 * (1 - bigGhost * 0.75)} />
          <Rod v={v} m={6} opacity={rod6} />
        </Clip>
        <Pin v={v} />
        <Hits v={v} m={2} s={l1 * (1 - bigGhost)} />
        <Hits v={v} m={-0.25} s={l2 * (1 - bigGhost)} />
        <XMark at={pc} opacity={forgotC} size={46} />
        <Lbl p={[pc[0] - 10, pc[1] + 60]} text="forgot" color={TRAP} opacity={forgotC} />
        <XMark at={pa} opacity={forgotA} size={46} />
        <Lbl p={[pa[0] + 20, pa[1] + 64]} text="forgot" color={TRAP} opacity={forgotA} anchor="start" />
        <XMark at={pc} opacity={forgotE} size={46} />
        <Lbl p={[pc[0] - 10, pc[1] + 60]} text="forgot" color={TRAP} opacity={forgotE} />
        <Dot p={gp} s={ease(f, at(scene, 3, 0.7), 10)} color={GHOST} hollow />
        <Dot p={wp} s={ease(f, at(scene, 3, 0.9), 10)} color={OK} />
        <Lbl p={[wp[0] + 26, wp[1] - 4]} text="(−1, 5)" color={RAMP} anchor="start" opacity={ease(f, at(scene, 3, 0.9), 10)} />
        <Lbl p={[gp[0] + 34, gp[1] - 2]} text="(−1, −5)" color={GHOST} anchor="start" opacity={ease(f, at(scene, 4, 0.1), 10)} />
        <Step a={[wp[0] - 34, wp[1] + 36]} b={[gp[0] - 34, gp[1] - 40]} label="" color={TRAP} opacity={gap} />
        <Lbl p={[wp[0] + 18, 520 + 130]} text="no meeting" color={TRAP} anchor="start" opacity={gap} />
      </Stage>
      <TrapCard y={105} start={at(scene, 0, 0.1)} letter="C" tex="2" note="touching line only" />
      <TrapCard y={255} start={at(scene, 1, 0.1)} letter="A" tex="-\dfrac14" note="corner line only" />
      <TrapCard y={405} start={at(scene, 2, 0.35)} letter="E" tex="2+6=8" note="no corner" />
      <TrapCard y={555} start={at(scene, 5, 0.45)} letter="D" tex="2+6+\left(-\dfrac14\right)=\dfrac{31}{4}" size={48} />
      <div style={{ position: 'absolute', left: PX, top: 725, width: 880, boxSizing: 'border-box', background: TRAP, color: '#fff', borderRadius: 24, padding: '12px 20px', fontSize: 40, fontWeight: 900, textAlign: 'center', whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 6, 0.35)) }}>
        Check the touching point is on its piece!
      </div>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <PlotBase v={VV} ticks={false} />
        <Clip>
          <Ramp v={VV} k={6} />
          <Rod v={VV} m={0.8} opacity={0.9} />
        </Clip>
        <Pin v={VV} />
      </Stage>
      <div style={{ position: 'absolute', left: PX, top: 170, ...fadeUp(f, at(scene, 0, 0.5)) }}>
        <Tex tex="|x^2-6x|=mx+1" size={86} />
      </div>
      <Note x={PX} y={400} start={at(scene, 1, 0.1)} size={54}>
        exactly <span style={{ color: HIT }}>3</span> solutions → sum of <Tex tex="m" size={56} />?
      </Note>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <PlotBase v={VV} ticks={false} />
        <Clip>
          <Ramp v={VV} k={6} />
          <Rod v={VV} m={0.8} opacity={0.9} />
        </Clip>
        <Pin v={VV} />
      </Stage>
      <div style={{ position: 'absolute', left: PX, top: 120, width: 880, textAlign: 'center', ...fadeUp(f, 6) }}>
        <Tex tex="|x^2-6x|=mx+1" size={74} />
        <div style={{ fontSize: 46, fontWeight: 800, marginTop: 10 }}>exactly 3 solutions: sum of <Tex tex="m" size={50} />?</div>
      </div>
      <Countdown scene={scene} seconds={5} x={1420} y={600} tick={TICK} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = 1 - ease(f, at(scene, 3, 0), 10);
  const corner = ease(f, at(scene, 0, 0.35), 12);
  const touch = ease(f, at(scene, 1, 0.55), 12);
  const t5 = ease(f, at(scene, 2, 0.1), 12);
  const rod4 = ease(f, at(scene, 2, 0.5), 12);
  const c6 = P(VV, 6, 0);
  const p10 = P(VV, 0, 1);
  const p11 = P(VV, 1, 1);
  const p15 = P(VV, 1, 5);
  const upRod = rod4 * (1 - ease(f, at(scene, 3, 0.1), 10) * 0.6);
  return (
    <>
      <Stage>
        <PlotBase v={VV} ticks={false} />
        <Clip>
          <Ramp v={VV} k={6} />
          <Rod v={VV} m={-1 / 6} opacity={corner * 0.9} />
          <Rod v={VV} m={4} opacity={upRod} />
        </Clip>
        <Pin v={VV} />
        <Dot p={c6} s={corner} />
        <Flash p={c6} start={at(scene, 0, 0.3)} color={HIT} />
        <Dot p={P(VV, 1, 5)} s={ease(f, at(scene, 2, 0.05), 10)} />
        <Step a={[p10[0] + 4, p10[1] + 4]} b={[p11[0] - 4, p11[1] + 4]} label="" color={HIT} opacity={rod4 * g} />
        <Step a={[p11[0] + 5, p11[1] - 4]} b={[p15[0] + 5, p15[1] + 8]} label="" color={HIT} opacity={rod4 * g} />
        <Lbl p={[(p10[0] + p11[0]) / 2 - 2, p10[1] + 46]} text="across 1" color={HIT} opacity={ease(f, at(scene, 2, 0.7), 8) * g} />
        <Lbl p={[p11[0] + 24, (p11[1] + p15[1]) / 2]} text="up 4" color={HIT} anchor="start" opacity={ease(f, at(scene, 2, 0.75), 8) * g} />
        {touch > 0 && <Dot p={P(VV, 1, 5)} s={touch} />}
      </Stage>
      <Eq y={130} tex="0=6m+1\Rightarrow m=-\dfrac16" start={at(scene, 0, 0.45)} size={58} opacity={g} />
      <Eq y={290} tex="x^2+(m-6)x+1=0" start={at(scene, 1, 0.1)} size={56} opacity={g} />
      <Eq y={400} tex="r_1\cdot r_2=1\Rightarrow x=1" start={at(scene, 1, 0.5)} size={56} opacity={g} />
      <Eq y={515} tex="|1-6|=5" start={at(scene, 2, 0.1)} size={58} opacity={g} />
      <Eq y={625} tex="\text{up }4,\ \text{across }1\Rightarrow m=4" start={at(scene, 2, 0.55)} size={56} opacity={g} />
      <Chip x={PX} y={130} start={at(scene, 3, 0.05)} color={ROD} size={52}> 
        <Tex tex="m=-\dfrac16" size={56} />
      </Chip>
      <Chip x={1380} y={130} start={at(scene, 3, 0.1)} color={ROD} size={52}>
        <Tex tex="m=4" size={56} />
      </Chip>
      <div style={{ position: 'absolute', left: PX, top: 330, display: 'flex', alignItems: 'center', gap: 22, ...fadeUp(f, at(scene, 3, 0.35)) }}>
        <Tex tex="4+\left(-\dfrac16\right)=" size={66} />
        <Box tex="\dfrac{23}{6}" start={at(scene, 4, 0.35)} w={210} size={56} />
      </div>
      <Chime at={endOf(scene, 4) - 10} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = ease(f, at(scene, 1, 0.02), 26);
  const v = lerpV(VA, VB, z);
  const [xa, xb] = xr(v);
  const pieces = ease(f, at(scene, 0, 0.3), 14) * (1 - ease(f, at(scene, 1, 0.05), 10));
  const lines = ease(f, at(scene, 1, 0.3), 14);
  const ghostOn = ease(f, at(scene, 1, 0.7), 14);
  const gp = P(v, -1, -5);
  return (
    <>
      <Stage>
        <PlotBase v={v} ticks={false} />
        <Clip>
          <Curve v={v} fn={ghostFn} a={xa} b={0} color={GHOST} width={4} dashed opacity={ghostOn} />
          <Curve v={v} fn={ghostFn} a={4} b={xb} color={GHOST} width={4} dashed opacity={ghostOn} />
          <Curve v={v} fn={ramp(4)} a={xa} b={0} color={WALL} width={7} />
          <Curve v={v} fn={ramp(4)} a={0} b={4} color={RAMP} width={7} extras={[2]} />
          <Curve v={v} fn={ramp(4)} a={4} b={xb} color={WALL} width={7} />
          <Rod v={v} m={-0.25} opacity={0.85 * lines} />
          <Rod v={v} m={2} opacity={0.85 * lines} />
          <Rod v={v} m={6} color={GHOST} opacity={0.45 * ghostOn} dashed />
        </Clip>
        <Pin v={v} />
        <Hits v={v} m={-0.25} s={lines} />
        <Hits v={v} m={2} s={lines} />
        <Lbl p={P(v, -1.0, 3.3)} text="wall" color={WALL} opacity={pieces} anchor="end" />
        <Lbl p={P(v, 2, 4.75)} text="arch" color={RAMP} opacity={pieces} />
        <Lbl p={P(v, 4.9, 3.3)} text="wall" color={WALL} opacity={pieces} anchor="start" />
        <Dot p={gp} s={ghostOn} color={GHOST} hollow />
        <XMark at={gp} size={44} opacity={ghostOn} />
      </Stage>
      <Chip x={PX} y={130} start={at(scene, 0, 0.2)} color={WALL} size={46} opacity={1 - ease(f, at(scene, 1, 0), 10)}>
        wall <Tex tex="x\le 0" size={52} />
      </Chip>
      <Chip x={PX} y={250} start={at(scene, 0, 0.4)} color={RAMP} size={46} opacity={1 - ease(f, at(scene, 1, 0), 10)}>
        arch <Tex tex="0\le x\le 4" size={52} />
      </Chip>
      <Chip x={PX} y={370} start={at(scene, 0, 0.6)} color={WALL} size={46} opacity={1 - ease(f, at(scene, 1, 0), 10)}>
        wall <Tex tex="x\ge 4" size={52} />
      </Chip>
      <Chip x={PX} y={150} start={at(scene, 1, 0.25)} color={ROD} size={50}>
        corner line
      </Chip>
      <Chip x={PX} y={265} start={at(scene, 1, 0.4)} color={ROD} size={50}>
        touching line
      </Chip>
      <Chip x={PX} y={380} start={at(scene, 1, 0.7)} color={TRAP} size={50}>
        <span style={{ textDecoration: 'line-through', textDecorationThickness: 6, color: C.muted }}>ghost</span> <span style={{ color: TRAP }}>toss it!</span>
      </Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={11} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-ramp': Sol1Ramp,
  'sol1-sweep': Sol1Sweep,
  'sol1-touch': Sol1Touch,
  'sol1-sum': Sol1Sum,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: the big ramp with the pin, three faint rod positions (none special), a spin arrow and "3 hits?". No answer.
export const Thumb: React.FC = () => {
  const v: View = { ox: 130, oy: 560, u: 96 };
  const pin = P(v, 0, 1);
  const r = 78;
  const a0 = (-150 * Math.PI) / 180;
  const a1 = (-20 * Math.PI) / 180;
  const arc = `M ${pin[0] + r * Math.cos(a0)} ${pin[1] + r * Math.sin(a0)} A ${r} ${r} 0 0 1 ${pin[0] + r * Math.cos(a1)} ${pin[1] + r * Math.sin(a1)}`;
  const tip: Pt = [pin[0] + r * Math.cos(a1), pin[1] + r * Math.sin(a1)];
  const d = ramp(4);
  const path = (() => {
    const xs: number[] = [];
    for (let i = 0; i <= 160; i++) xs.push(-1.3 + (6.6 * i) / 160);
    xs.push(0, 4);
    xs.sort((p, q) => p - q);
    return 'M ' + xs.map((x) => P(v, x, d(x)).map((n) => n.toFixed(1)).join(' ')).join(' L ');
  })();
  const L = 9;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Spin the', <span key="l" style={{ color: ROD }}>Line</span>]}>
      <svg viewBox="0 0 660 640" style={{ width: '100%', height: '100%' }}>
        <defs>
          <clipPath id="tc">
            <rect x={0} y={0} width={660} height={640} rx={28} />
          </clipPath>
        </defs>
        <g clipPath="url(#tc)">
          {[-1, 0.6, 3].map((m) => {
            const a = Math.atan(m);
            const p0 = P(v, -L * Math.cos(a), 1 - L * Math.sin(a));
            const p1 = P(v, L * Math.cos(a), 1 + L * Math.sin(a));
            return <line key={m} x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} stroke={ROD} strokeWidth={9} strokeLinecap="round" opacity={0.42} />;
          })}
          <path d={path} fill="none" stroke={RAMP} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={pin[0]} cy={pin[1]} r={22} fill="#fff" />
          <circle cx={pin[0]} cy={pin[1]} r={15} fill={C.ink} />
          <path d={arc} fill="none" stroke={ROD} strokeWidth={11} strokeLinecap="round" />
          <path d={`M ${tip[0] - 26} ${tip[1] - 22} L ${tip[0] + 6} ${tip[1] + 4} L ${tip[0] - 30} ${tip[1] + 18}`} fill="none" stroke={ROD} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <g transform="translate(330 28) rotate(-5)">
          <rect x={0} y={0} width={290} height={104} rx={34} fill="#fff" stroke={HIT} strokeWidth={8} />
          <text x={145} y={56} textAnchor="middle" dominantBaseline="middle" fontFamily={NUNITO} fontWeight={900} fontSize={68} fill={C.ink}>
            3 hits<tspan fill={HIT}>?</tspan>
          </text>
        </g>
      </svg>
    </ThumbFrame>
  );
};
