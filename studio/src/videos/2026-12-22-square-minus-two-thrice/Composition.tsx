import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-square-minus-two-thrice';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // the curves
const VIO = C.violet; // the line y = x
const OK = C.green;
const RED = C.red;
const MUT = C.muted;
const AMB = '#f59e0b'; // crossing dots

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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: fade(f, start, end), textAlign: center ? 'center' : 'left' }}>{children}</div>
  );
};

type Stages = [number, string][];
/** One equation. `stages` swap the TeX in place at the given frames. */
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

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string; w?: number; both?: boolean }> = ({ x1, y1, x2, y2, start, end = INF, color = MUT, w = 6, both = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const head = (px: number, py: number, a: number) => `${px - 22 * Math.cos(a + 0.5)},${py - 22 * Math.sin(a + 0.5)} ${px},${py} ${px - 22 * Math.cos(a - 0.5)},${py - 22 * Math.sin(a - 0.5)}`;
  return (
    <Ov>
      <g opacity={fade(f, start, end)} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <line x1={x1} y1={y1} x2={ex} y2={ey} />
        {p > 0.9 && <polyline points={head(ex, ey, ang)} />}
        {both && p > 0.9 && <polyline points={head(x1, y1, ang + Math.PI)} />}
      </g>
    </Ov>
  );
};

/** ✓ / ✗ disc, centred on (x, y). */
const MarkDisc: React.FC<{ x: number; y: number; ok: boolean; start: number; r?: number }> = ({ x, y, ok, start, r = 34 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, transform: `scale(${s})` }}>
      <svg width={2 * r} height={2 * r} viewBox="-30 -30 60 60">
        <circle r={29} fill={ok ? OK : RED} />
        {ok ? <path d="M-14 1 L-5 10 L14 -10" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M-12 -12 L12 12 M12 -12 L-12 12" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" />}
      </svg>
    </div>
  );
};

/** A red strike through a block (drawn left to right). */
const Strike: React.FC<{ x: number; y: number; w: number; start: number; color?: string }> = ({ x, y, w, start, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 9, borderRadius: 5, background: color, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
};

// ---------- maths (the same formulas as verify.py) ----------
const f1 = (t: number) => t * t - 2;
const f2 = (t: number) => f1(f1(t));
const f3 = (t: number) => f1(f1(f1(t)));
const SQ2 = Math.SQRT2;
const A3 = Math.sqrt(2 + SQ2);
const B3 = Math.sqrt(2 - SQ2);
const E1 = [-2, 0, 2];
const E2 = [-2, -SQ2, 0, SQ2, 2];
const E3 = [-2, -A3, -SQ2, -B3, 0, B3, SQ2, A3, 2];
/** One crossing with y = x per monotone piece (bisection); the last piece ends exactly on the corner (2, 2). */
const rootsOf = (fn: (t: number) => number, ends: number[]) => {
  const g = (t: number) => fn(t) - t;
  const out: number[] = [];
  for (let i = 0; i < ends.length - 1; i++) {
    let lo = ends[i];
    let hi = ends[i + 1];
    if (Math.abs(g(hi)) < 1e-9) { out.push(hi); continue; }
    const sl = Math.sign(g(lo));
    for (let k = 0; k < 70; k++) {
      const m = (lo + hi) / 2;
      if (Math.sign(g(m)) === sl) lo = m; else hi = m;
    }
    out.push((lo + hi) / 2);
  }
  return out;
};
const R1 = rootsOf(f1, E1);
const R2 = rootsOf(f2, E2);
const R3 = rootsOf(f3, E3);

// ---------- planes: maths coordinates (y up) -> pixels ----------
type Pl = { cx: number; cy: number; s: number; r: number };
const BIG: Pl = { cx: 600, cy: 460, s: 160, r: 2 }; // the box [-2,2]^2: x 280..920, y 140..780
const VPL: Pl = { cx: 600, cy: 460, s: 320, r: 1 }; // the variant box [-1,1]^2, same pixels
const MINI: Pl = { cx: 330, cy: 470, s: 75, r: 2 };
const TRP: Pl = { cx: 470, cy: 480, s: 105, r: 2 };
const px = (p: Pl, x: number) => p.cx + x * p.s;
const py = (p: Pl, y: number) => p.cy - y * p.s;
const lerpPl = (a: Pl, b: Pl, t: number): Pl => ({ cx: a.cx + (b.cx - a.cx) * t, cy: a.cy + (b.cy - a.cy) * t, s: a.s + (b.s - a.s) * t, r: a.r });

const PBox: React.FC<{ pl: Pl; ticks?: number[]; tsz?: number; op?: number; sw?: number }> = ({ pl, ticks = [-2, -1, 1, 2], tsz = 48, op = 1, sw = 4 }) => {
  const L = px(pl, -pl.r), R = px(pl, pl.r), Tp = py(pl, pl.r), B = py(pl, -pl.r);
  const lab = (t: number) => (t < 0 ? `−${-t}` : `${t}`);
  return (
    <g opacity={op}>
      <rect x={L} y={Tp} width={R - L} height={B - Tp} fill="#f5f7fa" stroke="#333" strokeWidth={sw} rx={4} />
      <line x1={L} x2={R} y1={py(pl, 0)} y2={py(pl, 0)} stroke="#b9bfcc" strokeWidth={2.5} />
      <line x1={px(pl, 0)} x2={px(pl, 0)} y1={Tp} y2={B} stroke="#b9bfcc" strokeWidth={2.5} />
      {tsz > 0 && ticks.map((t) => (
        <g key={t} fontSize={tsz} fontWeight={700} fill={MUT} fontFamily="Nunito, sans-serif">
          <text x={px(pl, t)} y={B + tsz + 4} textAnchor="middle">{lab(t)}</text>
          <text x={L - 14} y={py(pl, t) + tsz * 0.35} textAnchor="end">{lab(t)}</text>
        </g>
      ))}
    </g>
  );
};

/** The line y = x from corner to corner, drawn up to fraction p. */
const PLine: React.FC<{ pl: Pl; p?: number; op?: number; w?: number }> = ({ pl, p = 1, op = 1, w = 7 }) =>
  p <= 0 ? null : (
    <line x1={px(pl, -pl.r)} y1={py(pl, -pl.r)} x2={px(pl, -pl.r + 2 * pl.r * p)} y2={py(pl, -pl.r + 2 * pl.r * p)} stroke={VIO} strokeWidth={w} strokeLinecap="round" opacity={op} />
  );

/** y = fn(x) for x from x0 up to `upTo`, sampled densely (N samples over the whole x0..x1). */
const PCurve: React.FC<{ pl: Pl; fn: (t: number) => number; x0?: number; x1?: number; upTo?: number; N?: number; color?: string; w?: number; op?: number }> = ({
  pl, fn, x0 = -pl.r, x1 = pl.r, upTo = x1, N = 1500, color = GRN, w = 9, op = 1,
}) => {
  const span = upTo - x0;
  if (span <= 0 || op <= 0) return null;
  const n = Math.max(2, Math.ceil((N * span) / (x1 - x0)));
  let d = '';
  for (let i = 0; i <= n; i++) {
    const x = x0 + (span * i) / n;
    d += `${i ? 'L' : 'M'}${px(pl, x).toFixed(1)},${py(pl, fn(x)).toFixed(1)}`;
  }
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={op} />;
};

const PDot: React.FC<{ pl: Pl; x: number; y: number; k?: number; r?: number; color?: string }> = ({ pl, x, y, k = 1, r = 17, color = AMB }) =>
  k <= 0 ? null : (
    <g transform={`translate(${px(pl, x)},${py(pl, y)}) scale(${k})`}>
      <circle r={r} fill={color} stroke="#fff" strokeWidth={5} />
    </g>
  );

/** x reached by a piece-by-piece draw: piece k (between ends[k] and ends[k+1]) starts at starts[k]. */
const sweepX = (f: number, ends: number[], starts: number[], dur: number) => {
  let xm = ends[0];
  for (let k = 0; k < ends.length - 1; k++) if (f >= starts[k]) xm = ends[k] + (ends[k + 1] - ends[k]) * ease(f, starts[k], dur);
  return xm;
};
const popAt = (f: number, st: number) => (f >= st ? pop(f, st) : 0);
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Chip that sits in a flex row (not absolutely placed). */
const Pc: React.FC<{ start: number; color: string; soft?: boolean; size?: number; children: React.ReactNode }> = ({ start, color, soft = false, size = 48, children }) => {
  const f = useCurrentFrame();
  const p = popAt(f, start);
  return (
    <div style={{ transform: `scale(${p})`, opacity: p > 0 ? 1 : 0, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '2px 24px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const PcRow: React.FC<{ x: number; y: number; gap?: number; children: React.ReactNode }> = ({ x, y, gap = 16, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, alignItems: 'center' }}>{children}</div>
);

/** Big green answer badge with chime at `start` (the end of its line). */
const Badge: React.FC<{ x: number; y: number; r: number; start: number; size: number; children: React.ReactNode }> = ({ x, y, r, start, size, children }) => {
  const f = useCurrentFrame();
  const s = popAt(f, start);
  return (
    <>
      <Chime start={start} />
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
          {children}
        </div>
      )}
    </>
  );
};

/** Chip centre y -> top, so chips of different sizes share a baseline. */
const cyTop = (cy: number, size: number) => cy - (0.68 * size + 10);

// ---------- choices / question cards ----------
const ChoiceRow: React.FC<{ cx: number; y: number; show: (i: number) => number; hl?: (i: number) => number; size?: number; gap?: number }> = ({ cx, y, show, hl = () => INF, size = 64, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)', display: 'flex', gap }}>
      {['2', '4', '6', '7', '8'].map((c, i) => {
        const h = ease(f, hl(i), 12);
        return (
          <div key={i} style={{ ...fadeUp(f, show(i), 10), display: 'flex', alignItems: 'center', background: h > 0 ? `rgba(123,97,255,${0.1 * h})` : C.card, border: `4px solid rgba(123,97,255,${h})`, borderRadius: 18, padding: '6px 28px', fontWeight: 900, fontSize: size, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ color: MUT, fontSize: size * 0.62, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const FXX = T`f(x)=x^2-2`;
const F3EQ = T`f(f(f(x)))=x`;


// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const pulse = (a: number, b: number) => interpolate(f, [a, (a + b) / 2, b], [0, 1, 0], clamp);
  const hl1 = pulse(S(0, 0.5), S(0, 0.9));
  const hl2 = pulse(S(1, 0.0), S(1, 0.4));
  const card = (x: number, w: number, hl: number, children: React.ReactNode) => (
    <div style={{ position: 'absolute', left: x - w / 2, top: 150, width: w, height: 300, boxSizing: 'border-box', background: C.card, border: `7px solid rgba(123,97,255,${0.15 + 0.85 * hl})`, borderRadius: 32, transform: `scale(${1 + 0.05 * hl})`, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {children}
    </div>
  );
  return (
    <>
      {card(400, 640, hl1, <Tex tex={T`f(x)=x`} size={110} />)}
      <div style={{ position: 'absolute', left: 880, top: 215, transform: 'translateX(-50%)', fontSize: 150, fontWeight: 900, color: VIO }}>?</div>
      {card(1450, 820, hl2, <Tex tex={F3EQ} size={92} />)}
      <E x={960} y={520} tex={FXX} start={-10} size={76} center />
      <Chip x={960} y={680} start={S(1, 0.6)} color={VIO} size={80} center>Guess!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const h0 = ease(f, S(0, 0.2), 14);
  const h1 = ease(f, S(1, 0.35), 14);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 120, width: 1800, height: 720, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 8) }} />
      <div style={{ position: 'absolute', left: 960, top: 160, transform: 'translateX(-50%)' }}>
        <div style={{ borderRadius: 22, padding: '2px 34px', background: `rgba(123,97,255,${0.12 * h0})`, border: `5px solid rgba(123,97,255,${h0})`, ...fadeUp(f, 2, 8) }}>
          <Tex tex={FXX} size={88} />
        </div>
      </div>
      <Label x={960} y={320} start={4} size={56} center>How many real numbers <Tex tex="x" size={58} /> make</Label>
      <div style={{ position: 'absolute', left: 960, top: 410, transform: 'translateX(-50%)' }}>
        <div style={{ borderRadius: 22, padding: '2px 34px', background: `rgba(123,97,255,${0.12 * h1})`, border: `5px solid rgba(123,97,255,${h1})`, ...fadeUp(f, 6, 8) }}>
          <Tex tex={F3EQ} size={92} />
        </div>
      </div>
      <ChoiceRow cx={960} y={620} show={(i) => 10 + i * 3} hl={(i) => S(2, 0.08 + i * 0.17)} size={68} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const xs = [220, 540, 860, 1180, 1500];
  const cy = 330;
  const sz = 84;
  const figOp = ease(f, S(1, 0.02), 14);
  return (
    <>
      <Win from={0} to={S(1, 0.05)}>
        {xs.map((x, i) => (
          <Chip key={i} x={x} y={cyTop(cy, sz)} start={S(0, 0.05 + i * 0.13)} color={i === 4 ? VIO : i === 0 ? MUT : GRN} soft={i === 0 || i === 4} center size={sz}>
            {i === 0 || i === 4 ? <Tex tex="x" size={90} /> : <span style={{ fontStyle: 'italic' }}>f</span>}
          </Chip>
        ))}
        {[0, 1, 2, 3].map((i) => (
          <Arrow key={i} x1={xs[i] + 90} y1={cy} x2={xs[i + 1] - 90} y2={cy} start={S(0, 0.12 + i * 0.13)} color={i === 3 ? VIO : MUT} />
        ))}
        <Label x={1500} y={440} start={S(0, 0.75)} size={58} color={VIO} center>want <Tex tex="x" size={60} /> back</Label>
      </Win>
      <Ov>
        <g opacity={figOp}>
          <PBox pl={BIG} />
          <PLine pl={BIG} p={ease(f, S(1, 0.08), 26)} />
        </g>
      </Ov>
      <Label x={1010} y={250} start={S(1, 0.45)} size={66} w={860}>solution = the curve</Label>
      <Label x={1010} y={335} start={S(1, 0.45)} size={66} w={860}>meets the line</Label>
      <E x={1010} y={430} tex={T`y=x`} start={S(1, 0.5)} size={92} color={VIO} />
    </>
  );
};

// ---------- pause cards ----------
const Pause: React.FC<{ scene: Scene; children: React.ReactNode }> = ({ scene, children }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 120, width: 1180, height: 720, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
    {children}
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => (
  <Pause scene={scene}>
    <E x={650} y={160} tex={FXX} start={-30} size={72} center />
    <Label x={650} y={290} start={-30} size={48} center>How many real numbers <Tex tex="x" size={50} /> make</Label>
    <E x={650} y={370} tex={F3EQ} start={-30} size={76} center />
    <ChoiceRow cx={650} y={560} show={() => -30} size={52} gap={14} />
  </Pause>
);

// ---------- solution 1: the box ----------
const Sol1Box: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const chainY = 300;
  const NL = (v: number) => 960 + v * 190;
  return (
    <>
      <Chip x={960} y={128} start={S(0, 0.15)} color={VIO} size={56} center>Step 1: trap the solutions in a box</Chip>
      <Win from={0} to={S(5, 0)}>
        <Chip x={240} y={cyTop(chainY, 72)} start={S(1, 0.12)} color={GRN} soft size={72} center>3</Chip>
        <Arrow x1={330} y1={chainY} x2={520} y2={chainY} start={S(1, 0.3)} color={MUT} />
        <Label x={425} y={chainY - 82} start={S(1, 0.3)} size={48} color={GRN} center>f</Label>
        <Chip x={640} y={cyTop(chainY, 84)} start={S(1, 0.42)} color={GRN} soft size={84} center>7</Chip>
        <Arrow x1={730} y1={chainY} x2={940} y2={chainY} start={S(1, 0.6)} color={MUT} />
        <Label x={835} y={chainY - 82} start={S(1, 0.6)} size={48} color={GRN} center>f</Label>
        <Chip x={1100} y={cyTop(chainY, 100)} start={S(1, 0.72)} color={GRN} soft size={100} center>47</Chip>
        <E x={960} y={400} tex={T`\text{for }x>2:\quad x^2-2-x=(x-2)(x+1)`} start={S(2, 0.1)} size={60} center />
        <Chip x={250} y={510} start={S(3, 0.1)} color={OK} soft size={54} center><Tex tex={T`x-2>0`} size={56} color={OK} /> &#10003;</Chip>
        <Chip x={700} y={510} start={S(3, 0.25)} color={OK} soft size={54} center><Tex tex={T`x+1>0`} size={56} color={OK} /> &#10003;</Chip>
        <E x={950} y={512} tex={T`\Rightarrow`} start={S(3, 0.45)} size={60} center />
        <Chip x={1170} y={510} start={S(3, 0.55)} color={OK} size={54} center><Tex tex={T`f(x)>x`} size={56} color="#fff" /></Chip>
        <Chip x={1590} y={510} start={S(3, 0.75)} color={OK} size={54} center><Tex tex={T`f(x)>2`} size={56} color="#fff" /></Chip>
        <E x={760} y={650} tex={T`x<f(x)<f(f(x))<f(f(f(x)))`} start={S(4, 0.1)} size={60} center />
        <Label x={1330} y={652} start={S(4, 0.55)} size={60} color={RED}>never = x</Label>
        <MarkDisc x={1650} y={690} ok={false} start={S(4, 0.7)} r={36} />
      </Win>
      <Win from={S(5, 0)} to={INF}>
        <E x={960} y={225} tex={T`x<-2\;\Rightarrow\;f(x)=x^2-2>2`} start={S(5, 0.1)} size={62} center />
        <Chip x={500} y={cyTop(420, 72)} start={S(5, 0.3)} color={GRN} soft size={72} center>&minus;3</Chip>
        <Arrow x1={590} y1={420} x2={850} y2={420} start={S(5, 0.42)} color={MUT} />
        <Label x={720} y={338} start={S(5, 0.42)} size={48} color={GRN} center>f</Label>
        <Chip x={960} y={cyTop(420, 84)} start={S(5, 0.5)} color={GRN} soft size={84} center>7</Chip>
        <Arrow x1={1050} y1={420} x2={1310} y2={420} start={S(5, 0.62)} color={MUT} />
        <Label x={1180} y={338} start={S(5, 0.62)} size={48} color={GRN} center>f</Label>
        <Chip x={1420} y={cyTop(420, 100)} start={S(5, 0.72)} color={GRN} soft size={100} center>47</Chip>
        <MarkDisc x={1680} y={425} ok={false} start={S(5, 0.88)} r={36} />
        <Label x={960} y={555} start={S(6, 0.15)} size={56} color={OK} center>the box</Label>
        <Ov>
          <g strokeLinecap="round">
            <line x1={NL(-4)} y1={650} x2={NL(4)} y2={650} stroke="#b9bfcc" strokeWidth={8} />
            <line x1={NL(-2)} y1={650} x2={NL(-2) + (NL(2) - NL(-2)) * ease(f, S(6, 0.15), 18)} y2={650} stroke={OK} strokeWidth={26} />
            {f >= S(6, 0.5) && (
              <>
                <line x1={NL(-4)} y1={650} x2={NL(-2) - 16} y2={650} stroke={RED} strokeWidth={14} opacity={ease(f, S(6, 0.5), 12)} />
                <line x1={NL(2) + 16} y1={650} x2={NL(4)} y2={650} stroke={RED} strokeWidth={14} opacity={ease(f, S(6, 0.5), 12)} />
              </>
            )}
            {[-2, 0, 2].map((v) => <line key={v} x1={NL(v)} y1={630} x2={NL(v)} y2={670} stroke="#333" strokeWidth={6} />)}
          </g>
          <g fontSize={52} fontWeight={800} fill={C.ink} fontFamily="Nunito, sans-serif" textAnchor="middle">
            <text x={NL(-2)} y={738}>&minus;2</text>
            <text x={NL(0)} y={738}>0</text>
            <text x={NL(2)} y={738}>2</text>
          </g>
        </Ov>
        <Label x={NL(-3)} y={566} start={S(6, 0.55)} size={50} color={RED} center>no solutions</Label>
        <Label x={NL(3)} y={566} start={S(6, 0.55)} size={50} color={RED} center>no solutions</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: the sweeps ----------
const Sol1Sweeps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const p1 = interpolate(f, [S(1, 0.12), S(1, 0.8)], [0, 1], clamp);
  const p2 = interpolate(f, [S(2, 0.12), S(2, 0.65)], [0, 1], clamp);
  const pl = BIG;
  const tri = (x: number, y: number, up: boolean, start: number, color: string) =>
    f < start ? null : (
      <g transform={`translate(${px(pl, x)},${py(pl, y)}) scale(${pop(f, start)})`}>
        <path d={up ? 'M0 -20 L18 12 L-18 12 Z' : 'M0 20 L18 -12 L-18 -12 Z'} fill={color} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
      </g>
    );
  return (
    <>
      <Ov>
        <PBox pl={pl} op={ease(f, S(0, 0.1), 20)} />
        <PCurve pl={pl} fn={f1} x0={-2} x1={0} upTo={-2 + 2 * p1} N={700} />
        <PCurve pl={pl} fn={f1} x0={0} x1={2} upTo={2 * p2} N={700} />
        <PLine pl={pl} p={interpolate(f, [S(3, 0.1), S(3, 0.7)], [0, 1], clamp)} />
        {tri(-2, 2, true, S(4, 0.1), C.ink)}
        {tri(0, -2, false, S(4, 0.25), C.ink)}
        {tri(2, 2, true, S(4, 0.45), C.ink)}
        <PDot pl={pl} x={-1} y={-1} k={popAt(f, S(5, 0.3))} />
        <PDot pl={pl} x={2} y={2} k={popAt(f, S(5, 0.5))} />
      </Ov>
      <Chip x={430} y={170} start={S(2, 0.8)} color={GRN} soft size={44} center>sweep 1</Chip>
      <Chip x={700} y={170} start={S(2, 0.9)} color={GRN} soft size={44} center>sweep 2</Chip>
      <E x={1010} y={170} tex={T`\text{sweep 1: }2\to-2`} start={S(1, 0.3)} size={60} color={GRN} />
      <E x={1010} y={270} tex={T`\text{sweep 2: }-2\to2`} start={S(2, 0.25)} size={60} color={GRN} />
      <E x={1010} y={380} tex={T`\text{the line }y=x`} start={S(3, 0.3)} size={60} color={VIO} />
      <Label x={1010} y={490} start={S(4, 0.15)} size={50}>&#9650; top end: above or on the line</Label>
      <Label x={1010} y={555} start={S(4, 0.3)} size={50}>&#9660; bottom end: below the line</Label>
      <E x={1010} y={650} tex={T`x=-1:\ f(-1)=-1`} start={S(5, 0.35)} size={60} />
      <E x={1010} y={735} tex={T`x=2:\ f(2)=2`} start={S(5, 0.55)} size={60} />
    </>
  );
};

// ---------- solution 1: double ----------
const Sol1Double: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const pl = BIG;
  const t0 = interpolate(f, [S(0, 0.12), S(0, 0.82)], [0, 1], clamp);
  const mx = -2 + 2 * t0;
  const st2 = [0, 1, 2, 3].map((k) => S(1, 0.06 + k * 0.2));
  const x2 = sweepX(f, E2, st2, 24);
  const st3 = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => S(2, 0.4 + k * 0.065));
  const x3 = sweepX(f, E3, st3, 14);
  const n3 = st3.filter((s) => f >= s).length;
  const fOp = f < S(1, 0) ? 1 : f < S(2, 0.3) ? 0.2 : 0.2 * (1 - ease(f, S(2, 0.3), 10));
  const f2Op = 1 - ease(f, S(2, 0.32), 10);
  const pulseR = 26 + 14 * ((f - S(4, 0.15)) % 24) / 24;
  const gy = (v: number) => 450 - v * 125;
  return (
    <>
      <Ov>
        <PBox pl={pl} />
        <PLine pl={pl} />
        <PCurve pl={pl} fn={f1} op={fOp} />
        {f >= S(1, 0) && <PCurve pl={pl} fn={f2} upTo={x2} N={1500} op={f2Op} />}
        {f >= S(2, 0.38) && <PCurve pl={pl} fn={f3} upTo={x3} N={3000} />}
        {f < S(1, 0) && f >= S(0, 0.05) && <PDot pl={pl} x={mx} y={f1(mx)} r={19} color={GRN} />}
        {st2.map((s, k) => {
          const xm = (E2[k] + E2[k + 1]) / 2;
          const on = f >= s + 12 && f < S(2, 0.32);
          const o = on ? ease(f, s + 12, 8) * f2Op : 0;
          return o > 0 ? (
            <g key={k} transform={`translate(${px(pl, xm)},${py(pl, f2(xm))})`} opacity={o}>
              <circle r={30} fill="#fff" stroke={GRN} strokeWidth={6} />
              <text y={15} fontSize={42} fontWeight={900} textAnchor="middle" fill={C.ink} fontFamily="Nunito, sans-serif">{k + 1}</text>
            </g>
          ) : null;
        })}
        {R3.map((x, k) => <PDot key={k} pl={pl} x={x} y={x} k={popAt(f, S(3, 0.2 + k * 0.075))} />)}
        {E3.slice(1, 8).map((x, k) => {
          const s = popAt(f, S(4, 0.1 + k * 0.06));
          return s > 0 ? (
            <g key={k} transform={`translate(${px(pl, x)},${py(pl, k % 2 === 0 ? -2 : 2)}) scale(${s})`}>
              <circle r={12} fill={MUT} stroke="#fff" strokeWidth={4} />
            </g>
          ) : null;
        })}
        {f >= S(4, 0.15) && [-2, 2].map((c) => (
          <circle key={c} cx={px(pl, c)} cy={py(pl, c)} r={pulseR} fill="none" stroke={VIO} strokeWidth={6} opacity={0.9} />
        ))}
      </Ov>
      <Win from={0} to={S(1, 0)}>
        <Label x={1010} y={150} start={S(0, 0.05)} size={64} color={GRN}><Tex tex="f(x)" size={68} color={GRN} /> readout</Label>
        <Ov>
          <line x1={1560} y1={gy(2)} x2={1560} y2={gy(-2)} stroke="#b9bfcc" strokeWidth={10} strokeLinecap="round" />
          <circle cx={1560} cy={gy(f1(mx))} r={24} fill={GRN} stroke="#fff" strokeWidth={6} />
          <g fontSize={52} fontWeight={800} fill={MUT} fontFamily="Nunito, sans-serif">
            <text x={1610} y={gy(2) + 18}>2</text>
            <text x={1610} y={gy(-2) + 18}>&minus;2</text>
          </g>
        </Ov>
      </Win>
      <E x={1010} y={180} tex={T`2\times2=4\text{ sweeps}`} start={S(2, 0.06)} size={62} end={S(2, 0.85)} />
      {f >= S(2, 0.4) && (
        <div style={{ position: 'absolute', left: 1010, top: 330, fontSize: 66, fontWeight: 900, color: GRN, whiteSpace: 'nowrap' }}>
          sweeps: <span style={{ color: AMB }}>{n3}</span>
        </div>
      )}
      <E x={1010} y={440} tex={T`4\times2=8\text{ sweeps}`} start={S(2, 0.85)} size={62} />
      <E x={1010} y={560} tex={T`\ge8\text{ solutions}`} start={S(3, 0.8)} size={72} color={AMB} />
      <Label x={1010} y={700} start={S(4, 0.2)} size={52} w={860}>The piece ends sit on the top and bottom edges, away from the line.</Label>
    </>
  );
};

// ---------- solution 1: degree ----------
const Sol1Degree: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const pl = lerpPl(BIG, MINI, ease(f, S(0, 0.08), 26));
  const bigT = 1 - ease(f, S(0, 0.08), 26);
  const merge = ease(f, S(3, 0.1), 22);
  const merged = f >= S(3, 0.58);
  const end = at(scene, 3, 1);
  const wob = (v: number) => v;
  return (
    <>
      <Ov>
        <PBox pl={pl} tsz={bigT > 0.5 ? 48 : 0} sw={4} />
        <PLine pl={pl} w={bigT > 0.5 ? 7 : 5} />
        <PCurve pl={pl} fn={f3} N={3000} w={bigT > 0.5 ? 9 : 6} />
        {R3.map((x, k) => <PDot key={k} pl={pl} x={x} y={x} r={bigT > 0.5 ? 17 : 11} k={wob(1)} />)}
      </Ov>
      <Chip x={640} y={150} start={S(0, 0.45)} color={VIO} soft size={60}>&le; ? solutions</Chip>
      <E x={640} y={280} tex={T`f(f(f(x)))=((x^2-2)^2-2)^2-2`} start={S(1, 0.15)} size={56} />
      <E x={640} y={405} tex={T`=\,\textcolor{#7b61ff}{x^8}-\cdots`} start={S(2, 0.1)} size={64} />
      <E x={640} y={525} tex={T`\text{degree }8\;\Rightarrow\;\text{at most }8\text{ solutions}`} start={S(2, 0.55)} size={52} />
      {!merged && (
        <>
          <Chip x={interpolate(merge, [0, 1], [700, 880])} y={690} start={S(3, 0.08)} color={VIO} size={64}>&ge; 8</Chip>
          <Chip x={interpolate(merge, [0, 1], [1180, 1010])} y={690} start={S(3, 0.28)} color={MUT} size={64}>&le; 8</Chip>
        </>
      )}
      <Chip x={900} y={690} start={S(3, 0.58)} color={OK} size={72}>= 8</Chip>
      <Badge x={1700} y={690} r={140} start={end} size={92}>E &middot; 8</Badge>
      <Confetti x={1700} y={690} start={end} seed={22} />
    </>
  );
};

// ---------- solution 2: the angle trick ----------
const CX = 560, CY = 470, RR = 320;
const rad = (d: number) => (d * Math.PI) / 180;
const cpt = (d: number, r = RR): [number, number] => [CX + r * Math.cos(rad(d)), CY - r * Math.sin(rad(d))];
const arcPath = (d: number, r: number) => {
  const [x, y] = cpt(d, r);
  return `M${CX + r},${CY} A${r},${r} 0 0 0 ${x.toFixed(1)},${y.toFixed(1)}`;
};
const GREEN_A = [0, 360 / 7, 720 / 7, 1080 / 7];
const PURP_A = [0, 40, 80, 120, 160];
const ALL_A = [0, 40, 360 / 7, 80, 720 / 7, 120, 1080 / 7, 160];
const X_CHIPS = ['2', '1.53', '1.25', '0.35', '−0.45', '−1', '−1.80', '−1.88'];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const th = interpolate(f, [S(1, 0.12), S(1, 0.88)], [0, 180], clamp);
  const sweepOn = f >= S(1, 0.05) && f < S(2, 0.3);
  const sweepOp = ease(f, S(1, 0.05), 8) * (1 - ease(f, S(2, 0.2), 10));
  const demoOp = ease(f, S(3, 0.2), 12) * (1 - ease(f, S(4, 0.05), 10));
  const [sx, sy] = cpt(th);
  const pt = (d: number, color: string, k: number, r = 16) => {
    const [x, y] = cpt(d);
    return k > 0 ? (
      <g transform={`translate(${x},${y}) scale(${k})`}>
        <circle r={r} fill={color} stroke="#fff" strokeWidth={5} />
      </g>
    ) : null;
  };
  const iconCx = [380, 740];
  const iconCy = 665;
  const iconOp = ease(f, S(5, 0.1), 12) * (1 - ease(f, S(6, 0), 10));
  const sp = (c: number, d: number, r: number): [number, number] => [c + r * Math.cos(rad(d)), iconCy - r * Math.sin(rad(d))];
  return (
    <>
      <Chip x={960} y={128} start={S(0, 0.25)} color={VIO} size={50}>if you know cosine</Chip>
      <Ov>
        <path d={`M${CX - RR},${CY} A${RR},${RR} 0 0 1 ${CX + RR},${CY}`} fill="none" stroke="#9aa0ad" strokeWidth={7} strokeLinecap="round" />
        <line x1={CX - RR - 20} y1={CY} x2={CX + RR + 20} y2={CY} stroke="#333" strokeWidth={5} strokeLinecap="round" />
        <g fontSize={50} fontWeight={800} fill={MUT} fontFamily="Nunito, sans-serif" textAnchor="middle">
          <text x={CX - RR} y={CY + 60}>&minus;2</text>
          <text x={CX} y={CY + 60}>0</text>
          <text x={CX + RR} y={CY + 60}>2</text>
        </g>
        {sweepOn && (
          <g opacity={sweepOp}>
            <line x1={CX} y1={CY} x2={sx} y2={sy} stroke={GRN} strokeWidth={5} />
            <line x1={sx} y1={sy} x2={sx} y2={CY} stroke={MUT} strokeWidth={5} strokeDasharray="10 9" />
            <path d={arcPath(Math.max(th, 0.5), 70)} fill="none" stroke={GRN} strokeWidth={6} />
            <circle cx={sx} cy={CY} r={13} fill={AMB} stroke="#fff" strokeWidth={4} />
            <circle cx={sx} cy={sy} r={18} fill={GRN} stroke="#fff" strokeWidth={5} />
          </g>
        )}
        <g opacity={demoOp}>
          <line x1={CX} y1={CY} x2={cpt(30)[0]} y2={cpt(30)[1]} stroke={GRN} strokeWidth={5} />
          <line x1={CX} y1={CY} x2={cpt(60)[0]} y2={cpt(60)[1]} stroke={VIO} strokeWidth={5} />
          <path d={arcPath(30, 90)} fill="none" stroke={GRN} strokeWidth={7} />
          <path d={arcPath(60, 150)} fill="none" stroke={VIO} strokeWidth={7} />
          <circle cx={cpt(30)[0]} cy={cpt(30)[1]} r={17} fill={GRN} stroke="#fff" strokeWidth={5} />
          <circle cx={cpt(60)[0]} cy={cpt(60)[1]} r={17} fill={VIO} stroke="#fff" strokeWidth={5} />
        </g>
        {PURP_A.map((a, k) => pt(a, VIO, popAt(f, S(8, 0.15 + k * 0.14)), a === 0 ? 24 : 16))}
        {GREEN_A.map((a, k) => pt(a, GRN, popAt(f, S(6, 0.45 + k * 0.1)), a === 0 ? 14 : 16))}
        {ALL_A.map((a, k) => {
          const s = popAt(f, S(9, 0.3 + k * 0.04));
          const [x, y] = cpt(a);
          const col = a === 0 ? MUT : GREEN_A.includes(a) ? GRN : VIO;
          return s > 0 ? (
            <g key={k}>
              <line x1={x} y1={y} x2={x} y2={CY} stroke={col} strokeWidth={4} strokeDasharray="9 8" opacity={s} />
              <circle cx={x} cy={CY} r={11 * s} fill={AMB} stroke="#fff" strokeWidth={4} />
            </g>
          ) : null;
        })}
        <g opacity={iconOp}>
          {iconCx.map((c, i) => (
            <g key={i}>
              <circle cx={c} cy={iconCy} r={72} fill="#fff" stroke="#9aa0ad" strokeWidth={6} />
              <line x1={c - 72} y1={iconCy} x2={c + 72} y2={iconCy} stroke="#333" strokeWidth={3} />
            </g>
          ))}
          {/* match: two angles, same point */}
          <circle cx={sp(iconCx[0], 50, 72)[0]} cy={sp(iconCx[0], 50, 72)[1]} r={19} fill="none" stroke={VIO} strokeWidth={6} />
          <circle cx={sp(iconCx[0], 50, 72)[0]} cy={sp(iconCx[0], 50, 72)[1]} r={9} fill={GRN} />
          {/* mirror: a point and its reflection over the horizontal axis */}
          <circle cx={sp(iconCx[1], 50, 72)[0]} cy={sp(iconCx[1], 50, 72)[1]} r={12} fill={GRN} />
          <circle cx={sp(iconCx[1], -50, 72)[0]} cy={sp(iconCx[1], -50, 72)[1]} r={12} fill={VIO} />
          <line x1={sp(iconCx[1], 50, 72)[0]} y1={sp(iconCx[1], 50, 72)[1]} x2={sp(iconCx[1], -50, 72)[0]} y2={sp(iconCx[1], -50, 72)[1]} stroke={MUT} strokeWidth={4} strokeDasharray="7 7" />
        </g>
      </Ov>
      <Label x={CX + 160 + 120} y={CY - 245} start={S(3, 0.3)} end={S(4, 0.05)} size={48} color={VIO}><Tex tex={T`2\theta`} size={52} color={VIO} /></Label>
      <Label x={CX + 100} y={CY - 100} start={S(3, 0.3)} end={S(4, 0.05)} size={48} color={GRN}><Tex tex={T`\theta`} size={52} color={GRN} /></Label>
      <Label x={iconCx[0]} y={iconCy + 85} start={S(5, 0.15)} end={S(6, 0)} size={50} center>match</Label>
      <Label x={iconCx[1]} y={iconCy + 85} start={S(5, 0.3)} end={S(6, 0)} size={50} center>mirror</Label>

      <Win from={0} to={S(4, 0)}>
        <E x={960} y={225} tex={T`x=2\cos\theta`} start={S(1, 0.1)} size={64} />
        <E x={960} y={315} tex={T`0^\circ\le\theta\le180^\circ`} start={S(1, 0.25)} size={52} />
        <E x={960} y={425} tex={T`f(x)=4\cos^2\theta-2`} start={S(2, 0.15)} size={60} />
        <E x={960} y={620} tex={T`\cos2\theta=2\cos^2\theta-1`} start={S(3, 0.1)} size={52} color={MUT} />
        <E x={960} y={525} tex={T`=2\cos2\theta`} start={S(3, 0.5)} size={64} color={GRN} />
      </Win>
      <Win from={S(4, 0)} to={S(6, 0)}>
        <E x={960} y={225} tex={T`f(x)=2\cos2\theta`} start={S(4, 0.0)} size={60} />
        <E x={960} y={320} tex={T`f(f(f(x)))=2\cos8\theta`} start={S(4, 0.2)} size={60} />
        <E x={960} y={430} tex={T`\cos8\theta=\cos\theta`} start={S(4, 0.6)} size={66} color={VIO} />
        <E x={960} y={600} tex={T`\pm\ \text{full turns of }360^\circ`} start={S(5, 0.55)} size={54} />
      </Win>
      <Win from={S(6, 0)} to={S(9, 0)}>
        <E x={960} y={225} tex={T`7\theta=360^\circ k`} start={S(6, 0.1)} size={64} color={GRN} />
        <PcRow x={960} y={325}>
          {['0°', '51.4°', '102.9°', '154.3°'].map((t, i) => <Pc key={i} start={S(6, 0.45 + i * 0.1)} color={GRN} soft size={46}>{t}</Pc>)}
        </PcRow>
        <E x={960} y={450} tex={T`9\theta=360^\circ k`} start={S(7, 0.1)} size={64} color={VIO} />
        <E x={960} y={540} tex={T`\theta=40^\circ k`} start={S(7, 0.5)} size={60} color={VIO} />
        <PcRow x={960} y={650}>
          {['0°', '40°', '80°', '120°', '160°'].map((t, i) => <Pc key={i} start={S(8, 0.15 + i * 0.14)} color={VIO} soft size={46}>{t}</Pc>)}
        </PcRow>
      </Win>
      <Win from={S(9, 0)} to={INF}>
        <E x={960} y={225} tex={T`4+5-1=8`} start={S(9, 0.1)} size={76} />
        <PcRow x={960} y={350} gap={14}>
          {X_CHIPS.slice(0, 4).map((t, i) => <Pc key={i} start={S(9, 0.35 + i * 0.04)} color={AMB} soft size={48}>{t}</Pc>)}
        </PcRow>
        <PcRow x={960} y={445} gap={14}>
          {X_CHIPS.slice(4).map((t, i) => <Pc key={i} start={S(9, 0.51 + i * 0.04)} color={AMB} soft size={48}>{t}</Pc>)}
        </PcRow>
        <Chip x={960} y={600} start={S(10, 0.25)} color={VIO} soft size={52}><Tex tex={T`x=2\cos40^\circ\approx1.53`} size={56} color={VIO} /></Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const pl = TRP;
  const mini = (fn: (t: number) => number, roots: number[], dotStart: number, N = 1500) => (
    <Ov>
      <PBox pl={pl} tsz={0} />
      <PLine pl={pl} w={6} />
      <PCurve pl={pl} fn={fn} N={N} w={8} />
      {roots.map((x, k) => <PDot key={k} pl={pl} x={x} y={x} r={14} k={popAt(f, dotStart + k * 4)} />)}
    </Ov>
  );
  const xdot = (x: number, st: number, en: number) => {
    if (f < st || f >= en) return null;
    const s = pop(f, st) * (1 - ease(f, en - 8, 8));
    return (
      <g transform={`translate(${px(pl, x)},${py(pl, x)}) scale(${s})`}>
        <circle r={21} fill={RED} stroke="#fff" strokeWidth={4} />
        <path d="M-9 -9 L9 9 M9 -9 L-9 9" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
      </g>
    );
  };
  const head = (letter: string, n: string, st: number) => <Chip x={820} y={150} start={st} color={RED} size={64}>Choice {letter}: {n}</Chip>;
  return (
    <>
      <Win from={0} to={S(1, 0)}>
        {mini(f1, R1, S(0, 0.55))}
        {head('A', '2', S(0, 0.05))}
        <E x={820} y={290} tex={T`f(x)=x\ \text{only}`} start={S(0, 0.45)} size={64} />
        <Label x={820} y={390} start={S(0, 0.7)} size={52} color={MUT}>2 crossings: just the start</Label>
      </Win>
      <Win from={S(1, 0)} to={S(2, 0)}>
        {mini(f2, R2, S(1, 0.5))}
        {head('B', '4', S(1, 0.05))}
        <E x={820} y={290} tex={T`f(f(x))=x\ \text{only}`} start={S(1, 0.4)} size={64} />
        <Label x={820} y={390} start={S(1, 0.7)} size={52} color={MUT}>2 rounds, not 3</Label>
      </Win>
      <Win from={S(2, 0)} to={S(4, 0)}>
        <Ov>
          <PBox pl={pl} tsz={0} />
          <PLine pl={pl} w={6} />
          <PCurve pl={pl} fn={f3} N={3000} w={8} />
          {R3.map((x, k) => <PDot key={k} pl={pl} x={x} y={x} r={14} k={1} />)}
          {xdot(-1, S(2, 0.6), S(3, 0.5))}
          {xdot(2, S(2, 0.7), S(3, 0.5))}
        </Ov>
        {head('C', '6', S(2, 0.05))}
        <E x={820} y={290} tex={T`8-2=6`} start={S(2, 0.5)} size={76} color={RED} />
        <Strike x={812} y={335} w={380} start={S(3, 0.55)} />
        <E x={820} y={420} tex={T`f(x)=x\ \Rightarrow\ f(f(f(x)))=x`} start={S(3, 0.2)} size={58} color={OK} />
        <Label x={820} y={530} start={S(3, 0.6)} size={52} color={OK}>both dots count</Label>
      </Win>
      <Win from={S(4, 0)} to={INF}>
        <Ov>
          <PBox pl={pl} tsz={0} />
          <PLine pl={pl} w={6} />
          <PCurve pl={pl} fn={f3} N={3000} w={8} />
          {R3.map((x, k) => <PDot key={k} pl={pl} x={x} y={x} r={14} k={1} />)}
          {xdot(2, S(4, 0.6), S(5, 0.45))}
        </Ov>
        {head('D', '7', S(4, 0.05))}
        <E x={820} y={290} tex={T`8-1=7`} start={S(4, 0.5)} size={76} color={RED} />
        <Strike x={812} y={335} w={380} start={S(5, 0.5)} />
        <E x={820} y={420} tex={T`f(2)=2`} start={S(5, 0.15)} size={68} color={OK} />
        <Chip x={820} y={540} start={S(5, 0.6)} color={OK} size={52}>all 8 dots count</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const GX = T`g(x)=2x^2-1`;
const G4 = T`g(g(g(g(x))))=x`;
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 120, width: 1800, height: 720, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 8) }} />
      <E x={960} y={190} tex={GX} start={S(0, 0.15)} size={100} center />
      <E x={960} y={400} tex={G4} start={S(1, 0.1)} size={100} center />
      <Label x={960} y={600} start={S(1, 0.5)} size={58} center>How many real numbers <Tex tex="x" size={60} /> work?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <Pause scene={scene}>
    <E x={650} y={190} tex={GX} start={-30} size={84} center />
    <E x={650} y={370} tex={G4} start={-30} size={84} center />
    <Label x={650} y={560} start={-30} size={52} center>How many real numbers <Tex tex="x" size={54} /> work?</Label>
  </Pause>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const NL = (v: number) => 960 + v * 270;
  const pl = VPL;
  const chainY = 320;
  const sw1 = interpolate(f, [S(3, 0.04), S(3, 0.2)], [0, 1], clamp);
  const sw2 = interpolate(f, [S(3, 0.2), S(3, 0.36)], [0, 1], clamp);
  const gfn = (t: number) => 2 * t * t - 1;
  return (
    <>
      <Win from={0} to={S(3, 0)}>
        <E x={960} y={150} tex={T`2x^2-1-x=(2x+1)(x-1)>0\text{ for }x>1`} start={S(0, 0.15)} size={56} center />
        <Chip x={300} y={cyTop(chainY, 72)} start={S(1, 0.1)} color={GRN} soft size={72} center>2</Chip>
        <Arrow x1={390} y1={chainY} x2={600} y2={chainY} start={S(1, 0.2)} color={MUT} />
        <Label x={495} y={chainY - 82} start={S(1, 0.2)} size={48} color={GRN} center>g</Label>
        <Chip x={720} y={cyTop(chainY, 84)} start={S(1, 0.3)} color={GRN} soft size={84} center>7</Chip>
        <Arrow x1={810} y1={chainY} x2={1020} y2={chainY} start={S(1, 0.42)} color={MUT} />
        <Label x={915} y={chainY - 82} start={S(1, 0.42)} size={48} color={GRN} center>g</Label>
        <Chip x={1170} y={cyTop(chainY, 100)} start={S(1, 0.52)} color={GRN} soft size={100} center>97</Chip>
        <E x={960} y={430} tex={T`x<-1\;\Rightarrow\;g(x)>1`} start={S(1, 0.7)} size={60} center />
        <Label x={960} y={535} start={S(2, 0.15)} size={56} color={OK} center>the box</Label>
        <Ov>
          <g strokeLinecap="round">
            <line x1={NL(-3)} y1={640} x2={NL(3)} y2={640} stroke="#b9bfcc" strokeWidth={8} />
            <line x1={NL(-1)} y1={640} x2={NL(-1) + (NL(1) - NL(-1)) * ease(f, S(2, 0.15), 18)} y2={640} stroke={OK} strokeWidth={26} />
            {f >= S(2, 0.5) && (
              <>
                <line x1={NL(-3)} y1={640} x2={NL(-1) - 16} y2={640} stroke={RED} strokeWidth={14} opacity={ease(f, S(2, 0.5), 12)} />
                <line x1={NL(1) + 16} y1={640} x2={NL(3)} y2={640} stroke={RED} strokeWidth={14} opacity={ease(f, S(2, 0.5), 12)} />
              </>
            )}
            {[-1, 0, 1].map((v) => <line key={v} x1={NL(v)} y1={620} x2={NL(v)} y2={660} stroke="#333" strokeWidth={6} />)}
          </g>
          <g fontSize={52} fontWeight={800} fill={C.ink} fontFamily="Nunito, sans-serif" textAnchor="middle">
            <text x={NL(-1)} y={728}>&minus;1</text>
            <text x={NL(0)} y={728}>0</text>
            <text x={NL(1)} y={728}>1</text>
          </g>
        </Ov>
        <Label x={NL(-2)} y={560} start={S(2, 0.55)} size={50} color={RED} center>no solutions</Label>
        <Label x={NL(2)} y={560} start={S(2, 0.55)} size={50} color={RED} center>no solutions</Label>
      </Win>
      <Win from={S(3, 0)} to={INF}>
        <Ov>
          <PBox pl={pl} ticks={[-1, 1]} />
          <PLine pl={pl} />
          <PCurve pl={pl} fn={gfn} x0={-1} x1={0} upTo={-1 + sw1} N={900} />
          <PCurve pl={pl} fn={gfn} x0={0} x1={1} upTo={sw2} N={900} />
        </Ov>
        <Label x={1010} y={190} start={S(3, 0.25)} size={56}>g sweeps the box twice</Label>
        <Label x={1010} y={290} start={S(3, 0.5)} size={56}>sweeps:</Label>
        <PcRow x={1010} y={375} gap={10}>
          <Pc start={S(3, 0.58)} color={GRN} soft size={56}>2</Pc>
          <span style={{ fontSize: 64, fontWeight: 900, color: MUT, opacity: f >= S(3, 0.7) ? 1 : 0 }}>&rarr;</span>
          <Pc start={S(3, 0.7)} color={GRN} soft size={56}>4</Pc>
          <span style={{ fontSize: 64, fontWeight: 900, color: MUT, opacity: f >= S(3, 0.82) ? 1 : 0 }}>&rarr;</span>
          <Pc start={S(3, 0.82)} color={GRN} soft size={56}>8</Pc>
          <span style={{ fontSize: 64, fontWeight: 900, color: MUT, opacity: f >= S(3, 0.92) ? 1 : 0 }}>&rarr;</span>
          <Pc start={S(3, 0.92)} color={GRN} soft size={56}>16</Pc>
        </PcRow>
        <E x={1010} y={470} tex={T`\ge16\text{ solutions}`} start={S(4, 0.25)} size={64} color={AMB} />
        <E x={1010} y={580} tex={T`\text{degree }2^4=16`} start={S(5, 0.2)} size={60} />
        <E x={1010} y={665} tex={T`\Rightarrow\ \text{at most }16`} start={S(5, 0.45)} size={60} />
      </Win>
      <Badge x={1700} y={640} r={110} start={at(scene, 5, 1)} size={88}>16</Badge>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const lit = [S(0, 0.3), S(1, 0.1), S(1, 0.55)];
  const cards = [360, 960, 1560];
  const labels = ['trap in a box', 'count the sweeps', 'degree: no extras'];
  return (
    <>
      {cards.map((x, i) => {
        const h = ease(f, lit[i], 14);
        return (
          <div key={i} style={{ position: 'absolute', left: x - 230, top: 160, width: 460, height: 520, boxSizing: 'border-box', background: C.card, border: `7px solid rgba(123,97,255,${0.12 + 0.88 * h})`, borderRadius: 34, transform: `scale(${1 + 0.05 * h})`, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26, ...fadeUp(f, 4 + i * 5, 12) }}>
            <div style={{ height: 250, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {i === 0 && (
                <svg width={250} height={250} viewBox="0 0 250 250">
                  <rect x={75} y={75} width={100} height={100} rx={8} fill="#f5f7fa" stroke="#333" strokeWidth={6} />
                  {[[125, 12, 125, 62], [125, 238, 125, 188], [12, 125, 62, 125], [238, 125, 188, 125]].map(([a, b, c, d], k) => (
                    <g key={k} stroke={VIO} strokeWidth={9} strokeLinecap="round" fill="none">
                      <line x1={a} y1={b} x2={c} y2={d} />
                      <polyline points={`${c + (a === c ? -16 : (c - a > 0 ? -18 : 18))},${d + (b === d ? -16 : (d - b > 0 ? -18 : 18))} ${c},${d} ${c + (a === c ? 16 : (c - a > 0 ? -18 : 18))},${d + (b === d ? 16 : (d - b > 0 ? -18 : 18))}`} />
                    </g>
                  ))}
                </svg>
              )}
              {i === 1 && (
                <svg width={300} height={250} viewBox="0 0 300 250">
                  <rect x={10} y={30} width={280} height={190} rx={8} fill="#f5f7fa" stroke="#333" strokeWidth={6} />
                  <polyline points="10,30 45,220 80,30 115,220 150,30 185,220 220,30 255,220 290,30" fill="none" stroke={GRN} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
                </svg>
              )}
              {i === 2 && <Tex tex={T`\text{degree}`} size={78} color={VIO} />}
            </div>
            <div style={{ fontSize: 44, fontWeight: 900, color: C.ink, textAlign: 'center', lineHeight: 1.15 }}>{labels[i]}</div>
          </div>
        );
      })}
      <SignOff start={S(2, 0.1)} text="Try the variant without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-box': Sol1Box,
  'sol1-sweeps': Sol1Sweeps,
  'sol1-double': Sol1Double,
  'sol1-degree': Sol1Degree,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two boxes with the line y = x. Left: f with its 2 dots. Right: only a "?". Never f∘f∘f, never 8.
export const Thumb: React.FC = () => {
  const pl: Pl = { cx: 160, cy: 160, s: 70, r: 2 };
  const panel = (label: string, left: boolean) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <div style={{ whiteSpace: 'nowrap' }}><Tex tex={label} size={38} /></div>
      <svg width={320} height={320} viewBox="0 0 320 320">
        <PBox pl={pl} tsz={0} sw={5} />
        <PLine pl={pl} w={8} op={left ? 1 : 0.55} />
        {left ? (
          <>
            <PCurve pl={pl} fn={f1} w={10} N={500} />
            <PDot pl={pl} x={-1} y={-1} r={19} />
            <PDot pl={pl} x={2} y={2} r={19} />
          </>
        ) : (
          <text x={160} y={228} fontSize={230} fontWeight={900} fill={VIO} stroke="#fff" strokeWidth={10} paintOrder="stroke" textAnchor="middle" fontFamily="Nunito, sans-serif">?</text>
        )}
      </svg>
    </div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Which', 'Has More?']}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
        <div style={{ display: 'flex', gap: 24 }}>
          {panel(T`f(x)=x`, true)}
          {panel(F3EQ, false)}
        </div>
        <Tex tex={FXX} size={66} />
      </div>
    </ThumbFrame>
  );
};
void Sequence;
void Audio;
