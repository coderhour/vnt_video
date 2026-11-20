import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-11-19-robot-returns-start';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = C.violet;
const RED = C.red;
const OK = C.green;
const MUTED = C.muted;
const BLU = C.blue;

type Pt = [number, number];
const rad = (a: number) => (a * Math.PI) / 180;

// ---------- timing ----------
const lineText = (scene: Scene, i: number) => scene.lines[i].text.replace(/<[^>]*>/g, '').toLowerCase();
/** Frames of successive phrases in line i, found left to right in the spoken text (about when the voice says them). */
const cues = (scene: Scene, i: number, phrases: string[], off = 6): number[] => {
  const t = lineText(scene, i);
  let from = 0;
  return phrases.map((p) => {
    const k = t.indexOf(p.toLowerCase(), from);
    if (k >= 0) from = k + 1;
    const frac = (k < 0 ? 0.5 : k) / t.length;
    return at(scene, i, Math.min(0.95, 0.02 + frac * 0.93)) + off;
  });
};
const cue = (scene: Scene, i: number, phrase: string, off = 6) => cues(scene, i, [phrase], off)[0];
/** n frames spread between fractions a and b of line i. */
const spread = (scene: Scene, i: number, n: number, a = 0.06, b = 0.55): number[] =>
  Array.from({ length: n }, (_, k) => at(scene, i, a + ((b - a) * k) / Math.max(1, n)));

// ---------- the walk geometry ----------
/** Corner k of the walk (maths coords, y up): the robot starts at (0,0) facing +x, walks 1, turns x left, repeats. */
const corners = (x: number, n: number): Pt[] => {
  const out: Pt[] = [[0, 0]];
  let p: Pt = [0, 0];
  for (let k = 0; k < n; k++) {
    p = [p[0] + Math.cos(rad(k * x)), p[1] + Math.sin(rad(k * x))];
    out.push(p);
  }
  return out;
};
type Box = { cx: number; cy: number; w: number; h: number };
type Geom = { x: number; u: number; P: Pt[]; m: (p: Pt) => Pt };
/** Fit corners 0..nBox into the box (uniform scale, y flipped to the screen). */
const geom = (x: number, nBox: number, box: Box, uMax = 1e9): Geom => {
  const pts = corners(x, nBox);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const u = Math.min(uMax, box.w / Math.max(0.001, x1 - x0), box.h / Math.max(0.001, y1 - y0));
  const mx = (x0 + x1) / 2;
  const my = (y0 + y1) / 2;
  const m = (p: Pt): Pt => [box.cx + (p[0] - mx) * u, box.cy - (p[1] - my) * u];
  return { x, u, P: corners(x, 12).map(m), m };
};

const arcPath = (c: Pt, r: number, a0: number, a1: number) => {
  // maths angles (degrees, counter-clockwise from +x); screen y is flipped
  const p0: Pt = [c[0] + r * Math.cos(rad(a0)), c[1] - r * Math.sin(rad(a0))];
  const p1: Pt = [c[0] + r * Math.cos(rad(a1)), c[1] - r * Math.sin(rad(a1))];
  return `M ${p0[0]} ${p0[1]} A ${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} 0 ${p1[0]} ${p1[1]}`;
};

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 50, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">
      {text}
    </text>
  );

const Flag: React.FC<{ p: Pt; s: number; o?: number }> = ({ p, s, o = 1 }) => (
  <g opacity={o}>
    <line x1={p[0]} y1={p[1]} x2={p[0]} y2={p[1] - s} stroke={C.ink} strokeWidth={Math.max(4, s * 0.07)} strokeLinecap="round" />
    <polygon points={`${p[0]},${p[1] - s} ${p[0] + s * 0.62},${p[1] - s * 0.76} ${p[0]},${p[1] - s * 0.52}`} fill={OK} />
    <circle cx={p[0]} cy={p[1]} r={Math.max(5, s * 0.09)} fill={C.ink} />
  </g>
);

/** Small robot: rounded box with an arrow nose, heading `h` degrees (maths, counter-clockwise from +x). */
const Robot: React.FC<{ p: Pt; h: number; s: number; o?: number }> = ({ p, h, s, o = 1 }) => (
  <g transform={`translate(${p[0]} ${p[1]}) rotate(${-h})`} opacity={o}>
    <polygon points={`${s * 0.5},0 ${s * 0.26},${-s * 0.3} ${s * 0.26},${s * 0.3}`} fill={VIO} />
    <rect x={-s * 0.42} y={-s * 0.34} width={s * 0.72} height={s * 0.68} rx={s * 0.2} fill={C.card} stroke={C.ink} strokeWidth={Math.max(4, s * 0.07)} />
    <circle cx={s * 0.08} cy={-s * 0.12} r={s * 0.06} fill={C.ink} />
    <circle cx={s * 0.08} cy={s * 0.12} r={s * 0.06} fill={C.ink} />
  </g>
);

type WalkProps = {
  g: Geom;
  n: number; // segments to draw
  times: number[]; // start frame of each segment
  dur?: number;
  color?: string;
  lw?: number;
  arcs?: 'first' | 'all' | 'none';
  arcR?: number;
  xLabel?: number; // font size of the "x°" label at the first corner (0 = none)
  mLabel?: number; // font size of the "1 m" labels (0 = none)
  mSide?: number[]; // +1 right of the walk, -1 left (inside), per segment
  robot?: number;
  flag?: number;
  dots?: { times: number[]; r: number };
  o?: number;
  noRobotAtEnd?: boolean;
};
/** One walk, drawn a segment at a time (straight segments only, the robot sits at the tip). Renders inside an SVG. */
const Walk: React.FC<WalkProps> = ({ g, n, times, dur = 12, color = VIO, lw = 9, arcs = 'none', arcR = 50, xLabel = 0, mLabel = 0, mSide = [], robot = 0, flag = 0, dots, o = 1, noRobotAtEnd }) => {
  const f = useCurrentFrame();
  const prog = Array.from({ length: n }, (_, k) => ease(f, times[k], dur));
  let last = -1;
  prog.forEach((p, k) => {
    if (p > 0) last = k;
  });
  const els: React.ReactNode[] = [];
  for (let k = 0; k < n; k++) {
    const p = prog[k];
    if (p <= 0) continue;
    const a = g.P[k];
    const b = g.P[k + 1];
    const tip: Pt = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
    els.push(<line key={`s${k}`} x1={a[0]} y1={a[1]} x2={tip[0]} y2={tip[1]} stroke={color} strokeWidth={lw} strokeLinecap="round" />);
    const th = k * g.x;
    if (mLabel && p > 0.6) {
      const sd = (mSide[k] ?? 1) * mLabel * 1.45;
      const mid: Pt = [(a[0] + b[0]) / 2 + Math.sin(rad(th)) * sd, (a[1] + b[1]) / 2 + Math.cos(rad(th)) * sd];
      els.push(<Lbl key={`m${k}`} p={mid} text="1 m" size={mLabel} color={MUTED} o={ease(f, times[k] + dur * 0.6, 8)} />);
    }
    if (k >= 1 && (arcs === 'all' || (arcs === 'first' && k === 1)) && k < n) {
      const prev = (k - 1) * g.x;
      const fade = ease(f, times[k] - 2, 8);
      els.push(<path key={`a${k}`} d={arcPath(a, arcR, prev, th)} fill="none" stroke={RED} strokeWidth={Math.max(5, lw * 0.7)} strokeLinecap="round" opacity={fade} />);
      if (arcs === 'first' && k === 1) {
        els.push(<line key={`e${k}`} x1={a[0]} y1={a[1]} x2={a[0] + arcR * 2.1 * Math.cos(rad(prev))} y2={a[1] - arcR * 2.1 * Math.sin(rad(prev))} stroke={MUTED} strokeWidth={5} strokeDasharray="10 9" opacity={fade} />);
        if (xLabel) {
          const mid = prev + g.x / 2;
          els.push(<Lbl key="xl" p={[a[0] + (arcR + xLabel * 0.85) * Math.cos(rad(mid)), a[1] - (arcR + xLabel * 0.85) * Math.sin(rad(mid))]} text="x°" size={xLabel} color={RED} o={fade} />);
        }
      }
    }
  }
  const dotEls = dots
    ? Array.from({ length: n }, (_, k) => {
        const q = pop(f, dots.times[k] ?? 1e9);
        return q > 0 ? <circle key={`d${k}`} cx={g.P[k][0]} cy={g.P[k][1]} r={dots.r * q} fill={OK} stroke="#fff" strokeWidth={4} /> : null;
      })
    : null;
  let rp: Pt = g.P[0];
  let rh = 0;
  if (last >= 0) {
    const a = g.P[last];
    const b = g.P[last + 1];
    rp = [a[0] + (b[0] - a[0]) * prog[last], a[1] + (b[1] - a[1]) * prog[last]];
    rh = last * g.x;
  }
  const atEnd = last === n - 1 && prog[last] >= 1;
  return (
    <g opacity={o}>
      {els}
      {dotEls}
      {robot > 0 && !(noRobotAtEnd && atEnd) && <Robot p={rp} h={rh} s={robot} />}
      {flag > 0 && <Flag p={g.P[0]} s={flag} />}
    </g>
  );
};

/** A tiny static closed walk (for thumbnails inside cards). */
const Mini: React.FC<{ x: number; n: number; size: number; color?: string; x0?: number; y0?: number }> = ({ x, n, size, color = RED, x0 = 0, y0 = 0 }) => {
  const g = geom(x, n, { cx: size / 2, cy: size / 2, w: size - 12, h: size - 12 });
  const pts = g.P.slice(0, n + 1).map((p) => `${p[0]},${p[1]}`).join(' ');
  return (
    <svg width={size} height={size} style={{ position: 'absolute', left: x0, top: y0 }}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
};

// ---------- HTML pieces ----------
const FB: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; align?: 'left' | 'center'; wrap?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, end, w, align = 'left', wrap, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' && w ? x - w / 2 : x, top: y, width: w, textAlign: align, whiteSpace: wrap ? 'normal' : 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 18}px)`, ...style }}>
      {children}
    </div>
  );
};
const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ x, y, tex, start, end, size = 58, color }) => (
  <FB x={x} y={y} start={start} end={end}>
    <Tex tex={tex} size={size} color={color} />
  </FB>
);
const Txt: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; align?: 'left' | 'center'; wrap?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, weight = 800, w, align, wrap, children }) => (
  <FB x={x} y={y} start={start} end={end} w={w} align={align} wrap={wrap}>
    <span style={{ fontSize: size, fontWeight: weight, color }}>{children}</span>
  </FB>
);
/** Rounded chip; `cx` centres it on x. */
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; solid?: boolean; size?: number; cx?: boolean; strike?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, solid = false, size = 52, cx = false, strike, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.001) return null;
  const sk = strike !== undefined ? ease(f, strike, 10) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o * (1 - sk * 0.45), transform: cx ? 'translateX(-50%)' : undefined, ...style }}>
      <div style={{ position: 'relative', transform: `scale(${pop(f, start)})`, background: solid ? color : C.card, border: `5px solid ${sk > 0 ? RED : color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: '4px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
        {children}
        {sk > 0 && <div style={{ position: 'absolute', left: -8, top: '50%', height: 7, width: `calc(${sk * 100}% + 16px)`, marginTop: -3, background: RED, borderRadius: 4 }} />}
      </div>
    </div>
  );
};
const Cross: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end }) => (
  <FB x={x} y={y} start={start} end={end}>
    <svg width={64} height={64} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={RED} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
    </svg>
  </FB>
);
const Tick: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end }) => (
  <FB x={x} y={y} start={start} end={end}>
    <svg width={64} height={64} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={OK} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </FB>
);
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const pulse = (f: number, start: number, dur = 22) => {
  const p = (f - start) / dur;
  return p < 0 || p > 1 ? 1 : 1 + 0.07 * Math.sin(p * Math.PI);
};

// ---------- the question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; m?: number[] }> = ({ x, y, w, size = 40, start = -30, m = [] }) => {
  const f = useCurrentFrame();
  const M = (i: number, children: React.ReactNode) => <Mark on={m[i] ?? -9999}>{children}</Mark>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      A robot walks {M(0, '1 meter forward')}, then turns {M(1, 'x° to the left')}. Then it {M(2, 'repeats')} those two moves, over and over. Here {M(3, 'x is a whole number from 1 to 179')}. For how many values of x does the robot {M(4, 'first')} get back to its start after {M(5, 'exactly 10 meters')}?
    </div>
  );
};
const CHOICES = ['1', '2', '3', '4', '5'];
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; pulseAt?: number; size?: number }> = ({ x, y, start = -20, pulseAt, size = 44 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, transform: pulseAt !== undefined ? `scale(${pulse(f, pulseAt)})` : undefined, transformOrigin: 'left center', ...fadeUp(f, start, 10) }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ background: C.card, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: MUTED, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

// ---------- the 50-degree partial walk (before the pause: drawn off-scale on purpose) ----------
const FigBox: Box = { cx: 450, cy: 495, w: 700, h: 470 };
const Fig50: React.FC<{ g: Geom; times: number[]; qAt: number; big?: boolean; o?: number }> = ({ g, times, qAt, big = true, o = 1 }) => {
  const f = useCurrentFrame();
  const q = ease(f, qAt, 14);
  const a = g.P[3];
  const z = g.P[0];
  const ctl: Pt = [Math.min(a[0], z[0]) - (big ? 130 : 60), (a[1] + z[1]) / 2];
  const mid: Pt = [0.25 * a[0] + 0.5 * ctl[0] + 0.25 * z[0], 0.25 * a[1] + 0.5 * ctl[1] + 0.25 * z[1]];
  return (
    <>
      <Walk g={g} n={3} times={times} dur={20} arcs="first" arcR={big ? 62 : 36} xLabel={big ? 56 : 40} mLabel={big ? 46 : 34} mSide={[1, -1, 1]} robot={big ? 74 : 46} flag={big ? 96 : 60} o={o} lw={big ? 10 : 7} />
      <g opacity={q * o}>
        <path d={`M ${a[0]} ${a[1]} Q ${ctl[0]} ${ctl[1]} ${z[0]} ${z[1]}`} fill="none" stroke={MUTED} strokeWidth={6} strokeDasharray="14 12" strokeLinecap="round" />
        <Lbl p={[mid[0] - (big ? 8 : 4), mid[1]]} text="?" size={big ? 80 : 50} color={RED} />
      </g>
    </>
  );
};

// =========================================================== scenes
const G50 = geom(50, 3, FigBox, 285);

// ---- intro: the hook, the 50-degree partial walk ----
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines[0].frames;
  const cardIn = Math.round(L * 0.84);
  const t = [14, 44, 74];
  return (
    <>
      <Stage>
        <Fig50 g={G50} times={t} qAt={cue(scene, 0, 'home', 0)} />
      </Stage>
      <Txt x={900} y={330} w={960} start={cue(scene, 0, 'home', 0)} end={cardIn} size={86} color={VIO} wrap>
        Home after exactly 10 m?
      </Txt>
      <QCard x={900} y={130} w={960} start={cardIn} m={[]} />
      <ChoiceRow x={900} y={620} start={cardIn + 6} />
      {f < 0 && null}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const m = [cue(scene, 0, 'a meter', 4), cue(scene, 0, 'x degrees', 4), cue(scene, 1, 'repeats', 4), cue(scene, 2, 'whole number', 4), cue(scene, 3, 'first', 0), cue(scene, 3, 'exactly', 0)];
  return (
    <>
      <Stage>
        <Fig50 g={G50} times={[-99, -99, -99]} qAt={-99} />
      </Stage>
      <QCard x={900} y={130} w={960} m={m} />
      <ChoiceRow x={900} y={620} pulseAt={at(scene, 4, 0.1)} />
    </>
  );
};

// ---- what are we asked ----
const Asked: SceneComponent = ({ scene }) => {
  const c0 = cues(scene, 0, ['each meter', 'back home'], 4);
  const first = cue(scene, 1, 'first', 0);
  const walk = at(scene, 2, 0.02);
  return (
    <>
      <QCard x={100} y={140} w={1720} size={42} m={[-99, -99, -99, -99, first, c0[0]]} />
      <Chip x={100} y={470} start={c0[0]} color={BLU} size={54}>
        10 m = 10 steps
      </Chip>
      <Chip x={100} y={600} start={c0[1]} color={OK} size={54}>
        home = same spot, any facing
      </Chip>
      <Txt x={1380} y={470} w={900} align="center" start={first} size={170} color={VIO} weight={900}>
        FIRST
      </Txt>
      <Txt x={1380} y={690} w={900} align="center" start={walk} size={48} color={MUTED}>
        home sooner doesn't count
      </Txt>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const g = geom(50, 3, { cx: 960, cy: 640, w: 300, h: 230 }, 140);
  return (
    <>
      <QCard x={60} y={140} w={1060} size={40} m={[-99, -99, -99, -99, -99, -99]} />
      <ChoiceRow x={60} y={560} start={-20} />
      <Stage>
        <Fig50 g={g} times={[-99, -99, -99]} qAt={-99} big={false} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
    </>
  );
};

// ---- Solution 1: follow the turns ----
const SQ = geom(90, 4, { cx: 470, cy: 500, w: 420, h: 420 }, 300);
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = spread(scene, 0, 4, 0.1, 0.38);
  const l1 = cues(scene, 0, ['four turns', 'one full turn', 'home after'], 2);
  const s1 = at(scene, 1, 0);
  const s2 = at(scene, 2, 0);
  const s3 = at(scene, 3, 0);
  const c = SQ.m([0.5, 0.5]);
  const R = 0.7071 * SQ.u;
  const circ = ease(f, cue(scene, 1, 'one circle', -8), 20);
  const r1 = ease(f, cue(scene, 2, 'each step', 2), 10);
  const r2 = ease(f, cue(scene, 2, 'clock hand', 0), 12);
  const lab: Pt = [c[0] + 78 * Math.cos(rad(-45 + 90 * 0)) , c[1] - 78 * Math.sin(rad(45))];
  void lab;
  // radii to corners P0 (bottom-left) and P1 (bottom-right), then P2 (top-right)
  const [p0, p1, p2] = [SQ.P[0], SQ.P[1], SQ.P[2]];
  const ang = (p: Pt) => (Math.atan2(c[1] - p[1], p[0] - c[0]) * 180) / Math.PI; // maths angle from centre to p
  const a0 = ang(p0);
  const a1 = ang(p1);
  const a2 = ang(p2);
  return (
    <>
      <Stage>
        {circ > 0 && <circle cx={c[0]} cy={c[1]} r={R} fill="none" stroke={BLU} strokeWidth={7} strokeDasharray="16 12" opacity={circ} transform={`rotate(0 ${c[0]} ${c[1]})`} />}
        <Walk g={SQ} n={4} times={t0} dur={14} arcs="all" arcR={46} robot={64} flag={92} lw={10} />
        {r1 > 0 && (
          <g opacity={r1 * fadeTo(f, s3, 0.35, 10)}>
            <line x1={c[0]} y1={c[1]} x2={p0[0]} y2={p0[1]} stroke={RED} strokeWidth={7} strokeLinecap="round" />
            <line x1={c[0]} y1={c[1]} x2={p1[0]} y2={p1[1]} stroke={RED} strokeWidth={7} strokeLinecap="round" />
            <path d={arcPath(c, 62, a0, a1)} fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" />
            <Lbl p={[c[0], c[1] + 110]} text="x°" size={56} color={RED} />
            <circle cx={c[0]} cy={c[1]} r={9} fill={C.ink} />
          </g>
        )}
        {r2 > 0 && (
          <g opacity={r2 * fadeTo(f, s3, 0.35, 10)}>
            <line x1={c[0]} y1={c[1]} x2={p2[0]} y2={p2[1]} stroke={RED} strokeWidth={7} strokeLinecap="round" strokeDasharray="4 12" />
            <path d={arcPath(c, 84, a1, a2)} fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" strokeDasharray="2 14" />
          </g>
        )}
      </Stage>
      <Txt x={960} y={190} start={t0[0]} end={s1} size={68} color={VIO} weight={900}>
        x = 90°
      </Txt>
      <TexRow x={960} y={320} tex="4 \times 90^\circ = 360^\circ = 1\text{ full turn}" start={l1[0]} end={s1} size={58} />
      <Chip x={960} y={470} start={l1[2]} end={s1} color={OK} size={56}>
        home after 4 m
      </Chip>
      <Txt x={960} y={250} w={880} start={s1 + 8} end={s2} size={58} color={BLU} wrap>
        Equal steps and equal turns: every corner is on one circle
      </Txt>
      <Txt x={960} y={250} w={880} start={s2 + 8} end={s3} size={58} color={RED} wrap>
        Each step moves x° further around, like a clock hand ticking forward
      </Txt>
      <div style={{ position: 'absolute', left: 960, top: 260, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '26px 40px', borderLeft: `14px solid ${C.primary}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 58, fontWeight: 900, color: C.primary, lineHeight: 1.25, ...fadeUp(f, s3 + 6) }}>
        Home exactly when the total turning is a whole number of full turns
      </div>
    </>
  );
};

// ---- Solution 1, part 2: find the candidates ----
const PW = 860;
const PH = 335;
const panelXY = (i: number): Pt => [50 + (i % 2) * (PW + 60), 140 + Math.floor(i / 2) * (PH + 20)];
const Panel: React.FC<{ i: number; o?: number; glow?: number; start?: number }> = ({ i, o = 1, glow = 0, start = -99 }) => {
  const f = useCurrentFrame();
  const [x0, y0] = panelXY(i);
  return (
    <div style={{ position: 'absolute', left: x0, top: y0, width: PW, height: PH, boxSizing: 'border-box', background: C.card, borderRadius: 30, border: `${glow > 0 ? 8 : 4}px solid ${glow > 0 ? OK : C.line}`, boxShadow: glow > 0 ? `0 0 ${50 * glow}px rgba(33,196,93,${0.55 * glow})` : '0 6px 20px rgba(30,40,80,0.06)', opacity: o * ease(f, start, 10) }} />
  );
};
const CHIP_X = [300, 560, 820, 1080];
const Sol1Find: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = cues(scene, 2, ['below', 'thirty-six,', 'seventy-two', 'one hundred eight', 'one hundred forty-four'], 2);
  const s3 = at(scene, 3, 0);
  const first = cue(scene, 3, 'first', 0);
  const fly = at(scene, 3, 0.55);
  const sP = ease(f, fly, 16);
  const vals = [36, 72, 108, 144];
  return (
    <>
      <TexRow x={140} y={150} tex="10 \times x = \text{multiple of } 360^\circ" start={at(scene, 0, 0.05)} end={s3} size={66} />
      <TexRow x={140} y={310} tex="360 \div 10 = 36" start={cue(scene, 1, 'three hundred', 0)} end={s3} size={66} />
      <TexRow x={140} y={430} tex="x = \text{multiple of } 36" start={cue(scene, 1, 'so x', 0)} end={s3} size={66} />
      {vals.map((v, i) => {
        const [x0, y0] = panelXY(i);
        const tx = x0 + 330 + 70;
        const ty = y0 + 14 + 8;
        const x = CHIP_X[i] + (tx - CHIP_X[i]) * sP;
        const y = 600 + (ty - 600) * sP;
        return (
          <Chip key={v} x={x} y={y} start={l3[i + 1]} end={fly + 40} cx color={VIO} solid size={64}>
            {v}
          </Chip>
        );
      })}
      <Txt x={1300} y={615} start={l3[0] - 6} end={s3} size={50} color={MUTED}>
        below 180
      </Txt>
      {[0, 1, 2, 3].map((i) => (
        <Panel key={i} i={i} start={fly - 4} />
      ))}
      <Txt x={960} y={330} w={1200} align="center" start={first} end={fly} size={190} color={VIO} weight={900}>
        FIRST
      </Txt>
      {f < 0 && null}
    </>
  );
};

// ---- Solution 1, part 3: draw each walk ----
const PG = (x: number, n: number, i: number, nBox = n): Geom => {
  const [x0, y0] = panelXY(i);
  return geom(x, nBox, { cx: x0 + 180, cy: y0 + PH / 2, w: 262, h: 250 }, 240);
};
const PTitle: React.FC<{ i: number; text: string; o?: number }> = ({ i, text, o = 1 }) => {
  const [x0, y0] = panelXY(i);
  return (
    <FB x={x0 + 350} y={y0 + 16} start={-9} style={{ opacity: o }}>
      <span style={{ fontSize: 60, fontWeight: 900, color: VIO }}>{text}</span>
    </FB>
  );
};
const Counter: React.FC<{ i: number; times: number[]; end: number }> = ({ i, times, end }) => {
  const f = useCurrentFrame();
  const [x0, y0] = panelXY(i);
  let k = 0;
  times.forEach((t) => {
    if (f >= t) k++;
  });
  if (k === 0) return null;
  return (
    <div style={{ position: 'absolute', left: x0 + 350, top: y0 + 245, fontSize: 48, fontWeight: 800, color: MUTED, opacity: fadeTo(f, end, 0, 8) }}>
      {k} m
    </div>
  );
};
const Verdict: React.FC<{ i: number; text: string; ok: boolean; start: number }> = ({ i, text, ok, start }) => {
  const [x0, y0] = panelXY(i);
  return (
    <>
      <Chip x={x0 + 350} y={y0 + 252} start={start} color={ok ? OK : RED} solid size={48}>
        {text}
      </Chip>
      {ok ? <Tick x={x0 + 780} y={y0 + 22} start={start + 4} /> : <Cross x={x0 + 780} y={y0 + 22} start={start + 4} />}
    </>
  );
};

const Sol1Draw: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const g0 = PG(36, 10, 0);
  const g1 = PG(72, 5, 1);
  const g2 = PG(108, 10, 2);
  const g3 = PG(144, 5, 3);
  const t0 = spread(scene, 0, 10, 0.1, 0.48);
  const t1 = spread(scene, 1, 5, 0.1, 0.38);
  const t2 = spread(scene, 2, 10, 0.08, 0.45);
  const t3 = spread(scene, 3, 10, 0.12, 0.7);
  const t4 = spread(scene, 4, 5, 0.1, 0.4);
  const v0 = cue(scene, 0, 'home', 0);
  const v1 = cue(scene, 1, 'home after', 0);
  const v4 = cue(scene, 4, 'home after', 0);
  const rowTex = (i: number, tex1: string, tex2: string | null, start: number, color = C.ink) => {
    const [x0, y0] = panelXY(i);
    return (
      <>
        <TexRow x={x0 + 350} y={y0 + 100} tex={tex1} start={start} size={52} color={color} />
        {tex2 && <TexRow x={x0 + 350} y={y0 + 168} tex={tex2} start={start + 8} size={52} color={color} />}
      </>
    );
  };
  const end = s(5, 1);
  const dim = fadeTo(f, s(5, 0.0), 0.12, 14) * fadeTo(f, end - 22, 0, 8);
  const glow = ease(f, s(5, 0.05), 14);
  return (
    <>
      <Panel i={0} glow={glow} />
      <Panel i={1} o={dim} />
      <Panel i={2} glow={glow} />
      <Panel i={3} o={dim} />
      <Stage>
        <Walk g={g0} n={10} times={t0} dur={8} arcs="none" robot={46} flag={64} lw={8} />
        <g opacity={dim}>
          <Walk g={g1} n={5} times={t1} dur={10} robot={46} flag={64} lw={8} />
        </g>
        <Walk g={g2} n={10} times={t2} dur={8} robot={40} flag={64} lw={7} o={f >= t3[0] - 6 ? fadeTo(f, t3[0] - 6, 0.22, 8) : 1} noRobotAtEnd />
        {f >= t3[0] - 6 && <Walk g={g2} n={10} times={t3} dur={10} robot={44} flag={64} lw={8} dots={{ times: t3.map((t) => t + 5), r: 13 }} />}
        <g opacity={dim}>
          <Walk g={g3} n={5} times={t4} dur={10} robot={46} flag={64} lw={8} />
        </g>
      </Stage>
      <PTitle i={0} text="x = 36°" />
      <PTitle i={1} text="x = 72°" o={dim} />
      <PTitle i={2} text="x = 108°" />
      <PTitle i={3} text="x = 144°" o={dim} />
      <Counter i={0} times={t0} end={v0} />
      <Counter i={1} times={t1} end={v1} />
      <Counter i={2} times={t2} end={s(3, 0)} />
      <Counter i={3} times={t4} end={v4} />
      <Verdict i={0} text="home after 10 m" ok start={v0} />
      <FB x={0} y={0} start={-9} end={s(5, 0)}>
        <div style={{ opacity: 0 }} />
      </FB>
      <div style={{ opacity: dim }}>{rowTex(1, '5 \\times 72^\\circ = 360^\\circ', null, cue(scene, 1, 'five turns', 0))}</div>
      <div style={{ opacity: dim }}>
        <Verdict i={1} text="home after 5 m" ok={false} start={v1} />
      </div>
      {rowTex(2, '10 \\times 108^\\circ = 1080^\\circ', '= 3\\text{ full turns}', cue(scene, 2, 'ten turns', 0))}
      <Verdict i={2} text="home after 10 m" ok start={s(3, 0.8)} />
      <div style={{ opacity: dim }}>{rowTex(3, '5 \\times 144^\\circ = 720^\\circ', '= 2\\text{ full turns}', cue(scene, 4, 'five turns', 0))}</div>
      <div style={{ opacity: dim }}>
        <Verdict i={3} text="home after 5 m" ok={false} start={v4} />
      </div>
      <Confetti x={1400} y={470} start={end - 8} seed={19} />
      <Answer x={1400} y={450} value="2" start={end - 8} chime={CHIME} />
      <Txt x={1400} y={600} w={500} align="center" start={end - 2} size={64} color={OK} weight={900}>
        Choice B
      </Txt>
    </>
  );
};

// ---- Solution 2: fractions of a turn ----
const Pie: React.FC<{ cx: number; cy: number; r: number; wedges: number[]; o?: number }> = ({ cx, cy, r, wedges, o = 1 }) => {
  const f = useCurrentFrame();
  const cols = [VIO, BLU, C.primary, '#f59f0a'];
  return (
    <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: o }} viewBox="0 0 1920 1080">
      <circle cx={cx} cy={cy} r={r} fill={C.card} stroke={C.line} strokeWidth={8} />
      {wedges.map((t, k) => {
        const p = ease(f, t, 12);
        if (p <= 0) return null;
        const a0 = -90 + k * 90;
        const a1 = a0 + 90 * p;
        const q0: Pt = [cx + r * Math.cos(rad(a0)), cy + r * Math.sin(rad(a0))];
        const q1: Pt = [cx + r * Math.cos(rad(a1)), cy + r * Math.sin(rad(a1))];
        return <path key={k} d={`M ${cx} ${cy} L ${q0[0]} ${q0[1]} A ${r} ${r} 0 0 1 ${q1[0]} ${q1[1]} Z`} fill={cols[k]} opacity={0.75} stroke="#fff" strokeWidth={4} />;
      })}
    </svg>
  );
};
const FRX = [270, 640, 1010, 1380];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const l1 = cues(scene, 1, ['ninety', 'four steps']);
  const pie = ease(f, l1[0] - 6, 10) * fadeTo(f, s(3, 0), 0, 10);
  const l4 = cues(scene, 3, ['so we need', 'and x under'], 2);
  const l6 = cues(scene, 5, ['two over ten is', 'four over ten is'], 2);
  const l7 = cues(scene, 6, ['only one over ten', 'times three hundred sixty', 'thirty-six'], 2);
  const fr = ['\\dfrac{1}{10}', '\\dfrac{2}{10}', '\\dfrac{3}{10}', '\\dfrac{4}{10}'];
  const cards = cues(scene, 4, ['one over ten', 'two over ten', 'three over ten', 'four over ten'], 2);
  return (
    <>
      <Pie cx={1500} cy={400} r={150} wedges={[l1[0], l1[1] + 4, l1[1] + 14, l1[1] + 24]} o={pie} />
      <TexRow x={140} y={140} tex="\text{turn} = \dfrac{x}{360}\text{ of a full turn}" start={at(scene, 0, 0.15)} end={s(3, 0)} size={56} />
      <TexRow x={140} y={290} tex="\dfrac{90}{360} = \dfrac{1}{4}" start={l1[0]} end={s(3, 0)} size={56} />
      <TexRow x={140} y={440} tex="4 \times \dfrac{1}{4} = \dfrac{4}{4} = 1\text{ turn}" start={l1[1]} end={s(3, 0)} size={56} />
      <div style={{ position: 'absolute', left: 140, top: 650, width: 1640, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 44px', borderLeft: `14px solid ${C.primary}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 54, fontWeight: 900, color: C.primary, lineHeight: 1.25, transform: fadeUp(f, s(2, 0.15)).transform, opacity: ease(f, s(2, 0.15), 14) * fadeTo(f, s(3, 0), 0, 10) }}>
        In lowest terms, the bottom number = steps until the first return home
      </div>
      <TexRow x={140} y={140} tex="\dfrac{?}{10}\text{ in lowest terms}" start={l4[0]} size={56} />
      <TexRow x={140} y={290} tex="x < 180:\ \dfrac{x}{360} < \dfrac{1}{2}" start={l4[1]} size={56} />
      {fr.map((t, i) => {
        const red = i === 1 || i === 3;
        const rt = l6[i === 1 ? 0 : 1];
        const green = ease(f, l7[0], 10);
        return (
          <FB key={i} x={FRX[i] - 110} y={470} start={cards[i]} w={220} align="center">
            <div style={{ background: C.card, borderRadius: 26, padding: '6px 0', border: `6px solid ${red ? (f >= rt ? RED : C.line) : green > 0.5 ? OK : C.line}`, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', opacity: red && f >= rt ? 0.55 : 1 }}>
              <Tex tex={t} size={56} />
            </div>
          </FB>
        );
      })}
      <TexRow x={FRX[1] - 150} y={640} tex="\dfrac{2}{10} = \dfrac{1}{5}" start={l6[0]} end={l7[0] - 6} size={52} color={RED} />
      <Txt x={FRX[1] - 150} y={765} start={l6[0] + 18} end={l7[0] - 6} size={50} color={RED}>
        5 steps
      </Txt>
      <TexRow x={FRX[3] - 150} y={640} tex="\dfrac{4}{10} = \dfrac{2}{5}" start={l6[1]} end={l7[0] - 6} size={52} color={RED} />
      <Txt x={FRX[3] - 150} y={765} start={l6[1] + 18} end={l7[0] - 6} size={50} color={RED}>
        5 steps
      </Txt>
      <TexRow x={FRX[0] - 120} y={640} tex="\dfrac{1}{10}\times 360^\circ = 36^\circ" start={l7[1]} end={s(7, 0)} size={52} color={OK} />
      <TexRow x={FRX[2] - 120} y={640} tex="\dfrac{3}{10}\times 360^\circ = 108^\circ" start={l7[2] + 16} end={s(7, 0)} size={52} color={OK} />
      <Chip x={1450} y={150} start={at(scene, 7, 0.1)} solid color={OK} size={56} cx>
        2 values
      </Chip>
      <Txt x={900} y={650} start={cue(scene, 8, 'long', 0)} size={50} color={VIO}>
        Pick it when the walk is long
      </Txt>
    </>
  );
};

// ---- common traps ----
const slotY = (k: number) => 140 + k * 172;
const TCard: React.FC<{ k: number; letter: string; value: string; start: number; end?: number; children?: React.ReactNode }> = ({ k, letter, value, start, end, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  return (
    <div style={{ position: 'absolute', left: 100, top: slotY(k), width: 1720, height: 160, opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)`, boxSizing: 'border-box', background: C.card, borderRadius: 26, border: `5px solid ${RED}`, boxShadow: '0 8px 26px rgba(239,67,67,0.12)' }}>
      <div style={{ position: 'absolute', left: 28, top: 8, fontSize: 40, fontWeight: 800, color: MUTED }}>{letter}</div>
      <div style={{ position: 'absolute', left: 90, top: 14, fontSize: 96, fontWeight: 900, color: RED, lineHeight: 1.1 }}>{value}</div>
      {children}
    </div>
  );
};
const NChip: React.FC<{ x: number; text: string; start: number; strike?: number; color?: string; tag?: string; tagAt?: number; thumb?: React.ReactNode; thumbAt?: number }> = ({ x, text, start, strike, color = VIO, tag, tagAt, thumb, thumbAt }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={x} y={18} start={start} strike={strike} color={color} solid={strike === undefined || f < strike} size={54}>
        {text}
      </Chip>
      {tag && tagAt !== undefined && (
        <FB x={x - 6} y={100} start={tagAt}>
          <span style={{ fontSize: 36, fontWeight: 800, color: RED }}>{tag}</span>
        </FB>
      )}
      {thumb && thumbAt !== undefined && (
        <div style={{ opacity: ease(f, thumbAt, 10) }}>{thumb}</div>
      )}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const d = cues(scene, 0, ['thirty-six,', 'seventy-two,', 'one hundred eight,', 'one hundred forty-four'], 2);
  const l1 = cues(scene, 1, ['seventy-two', 'one hundred forty-four', 'five meters'], 2);
  const l2 = cue(scene, 2, 'one hundred eight', 2);
  const l3 = cues(scene, 3, ['seventy-two', 'one hundred forty-four'], 2);
  const l5 = cues(scene, 5, ['seventy-nine', 'one hundred eighty', 'two meters'], 2);
  const l4 = cues(scene, 4, ['one hundred eighty'], 2);
  const E = (k: number) => 300 + k * 330;
  const f = useCurrentFrame();
  return (
    <>
      <TCard k={0} letter="D" value="4" start={s(0, 0.04)}>
        <NChip x={300} text="36" start={d[0]} />
        <NChip x={630} text="72" start={d[1]} strike={l1[0]} tag="home at 5 m" tagAt={l1[2]} thumb={<Mini x={72} n={5} size={84} x0={500} y0={30} />} thumbAt={l1[0]} />
        <NChip x={960} text="108" start={d[2]} />
        <NChip x={1290} text="144" start={d[3]} strike={l1[1]} tag="home at 5 m" tagAt={l1[2]} thumb={<Mini x={144} n={5} size={84} x0={1190} y0={30} />} thumbAt={l1[1]} />
      </TCard>
      <TCard k={1} letter="A" value="1" start={s(2, 0.04)}>
        <NChip x={300} text="36" start={cue(scene, 2, 'ten-sided', 0)} />
        <NChip x={630} text="108" start={l2} color={OK} tag="counts too" tagAt={l2 + 10} />
      </TCard>
      <TCard k={2} letter="C" value="3" start={s(3, 0.04)}>
        <NChip x={300} text="36" start={s(3, 0.08)} />
        <NChip x={960} text="108" start={s(3, 0.12)} />
        <NChip x={630} text="72" start={l3[0] - 8} strike={l3[0] + 6} tag="pentagon" tagAt={l3[0] + 6} />
        <NChip x={1200} text="144" start={l3[1] - 8} color={RED} tag="home at 5 m, counted anyway" tagAt={l3[1] + 4} />
      </TCard>
      <TCard k={3} letter="E" value="5" start={s(4, 0.04)}>
        {[36, 72, 108, 144].map((v, k) => (
          <NChip key={v} x={300 + k * 170} text={String(v)} start={s(4, 0.08 + 0.06 * k)} />
        ))}
        <NChip x={980} text="180" start={l4[0]} strike={l5[1]} color={VIO} />
        <FB x={900} y={100} start={l5[0] - 4}>
          <span style={{ fontSize: 36, fontWeight: 800, color: RED }}>x stops at 179</span>
        </FB>
        {/* forward 1 m, back 1 m: home after 2 m */}
        <svg width={340} height={130} style={{ position: 'absolute', left: 1350, top: 6, opacity: ease(f, l5[2] - 20, 10) }}>
          <polygon points="30,24 30,0 52,12" fill={OK} transform="translate(0 20)" />
          <line x1={30} y1={20} x2={30} y2={55} stroke={C.ink} strokeWidth={5} />
          <line x1={34} y1={62} x2={230} y2={62} stroke={VIO} strokeWidth={8} strokeLinecap="round" />
          <polygon points="236,62 214,50 214,74" fill={VIO} />
          <line x1={226} y1={86} x2={34} y2={86} stroke={RED} strokeWidth={8} strokeLinecap="round" strokeDasharray="14 10" />
          <polygon points="28,86 50,74 50,98" fill={RED} />
        </svg>
        <FB x={1350} y={100} start={l5[2] - 20}>
          <span style={{ fontSize: 38, fontWeight: 800, color: RED }}>home after 2 m</span>
        </FB>
      </TCard>
      {void E}
    </>
  );
};

// ---- variant ----
const VCard: React.FC<{ x: number; y: number; w: number; start: number; l2: number }> = ({ x, y, w, start, l2 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '30px 46px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <div style={{ fontSize: 50, fontWeight: 700, lineHeight: 1.4 }}>Same robot, same moves. x is a whole number from 1 to 179.</div>
      <div style={{ fontSize: 58, fontWeight: 900, lineHeight: 1.35, marginTop: 20, color: VIO, opacity: ease(f, l2, 12) }}>
        It must first get home after exactly 9 m. How many values of x?
      </div>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <VCard x={200} y={200} w={1520} start={at(scene, 0, 0.05)} l2={at(scene, 1, 0.05)} />
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={100} y={200} w={1100} start={-30} l2={-30} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ---- variant answer ----
const VCOL = [260, 560, 860, 1160];
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const chips = cues(scene, 1, ['forty,', 'eighty,', 'one hundred twenty', 'one hundred sixty'], 2);
  const frs = cues(scene, 2, ['one over nine', 'two over nine', 'three over nine', 'four over nine'], 2);
  const tri = geom(120, 3, { cx: VCOL[2], cy: 530, w: 140, h: 110 }, 100);
  const tt = spread(scene, 3, 3, 0.06, 0.3);
  const l3 = cue(scene, 3, 'the other three', 2);
  const l3a = cue(scene, 3, 'one over three', 2);
  const end = s(4, 1) - 10;
  const FR = ['\\dfrac{1}{9}', '\\dfrac{2}{9}', '\\dfrac{3}{9}', '\\dfrac{4}{9}'];
  return (
    <>
      <TexRow x={140} y={150} tex="9 \times x = \text{multiple of } 360^\circ" start={at(scene, 0, 0.05)} end={s(1, 0)} size={64} />
      <TexRow x={140} y={290} tex="360 \div 9 = 40" start={cue(scene, 0, 'three hundred', 0)} end={s(1, 0)} size={64} />
      <TexRow x={140} y={420} tex="x = \text{multiple of } 40" start={cue(scene, 0, 'so x', 0)} end={s(1, 0)} size={64} />
      {[40, 80, 120, 160].map((v, i) => (
        <Chip key={v} x={VCOL[i]} y={150} start={chips[i]} cx color={VIO} solid size={60}>
          {v}
        </Chip>
      ))}
      {FR.map((t, i) => (
        <FB key={i} x={VCOL[i] - (i === 2 ? 150 : 100)} y={280} w={i === 2 ? 300 : 200} align="center" start={frs[i]}>
          <Tex tex={i === 2 && f >= l3a ? '\\dfrac{3}{9} = \\dfrac{1}{3}' : t} size={64} color={i === 2 && f >= l3a ? RED : C.ink} />
        </FB>
      ))}
      <Stage>
        <Walk g={tri} n={3} times={tt} dur={12} robot={0} flag={0} color={RED} lw={9} />
      </Stage>
      <Txt x={VCOL[2]} y={595} w={420} align="center" start={cue(scene, 3, 'home after', 0)} size={46} color={RED}>
        home after 3 m
      </Txt>
      {[0, 1, 3].map((i) => (
        <Txt key={i} x={VCOL[i]} y={470} w={290} align="center" start={l3} size={44} color={OK}>
          9 on bottom
        </Txt>
      ))}
      <Confetti x={1620} y={330} start={end} seed={23} />
      <Answer x={1620} y={330} value="3" start={end} chime={CHIME} />
      <TexRow x={140} y={665} tex="\dfrac{2}{9}" start={cue(scene, 4, 'two over nine', 0)} size={60} />
      <Txt x={280} y={691} start={cue(scene, 4, 'two over nine', 0)} size={46} color={MUTED}>
        can't be simplified
      </Txt>
      <TexRow x={960} y={665} tex="\dfrac{2}{10} = \dfrac{1}{5}" start={cue(scene, 4, 'two over ten', 0)} size={60} />
      <Txt x={1300} y={691} start={cue(scene, 4, 'two over ten', 0) + 8} size={46} color={MUTED}>
        simplifies
      </Txt>
    </>
  );
};

// ---- recap ----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 140, top: 170, width: 1640, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '28px 50px', borderLeft: `14px solid ${C.primary}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 56, fontWeight: 900, color: C.primary, lineHeight: 1.3, ...fadeUp(f, at(scene, 0, 0.12)) }}>
        Turn as a fraction of a full turn, in lowest terms: the bottom number is the steps until home
      </div>
      <div style={{ position: 'absolute', left: 140, top: 480, width: 1640, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '28px 50px', borderLeft: `14px solid ${VIO}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 56, fontWeight: 900, color: VIO, lineHeight: 1.3, ...fadeUp(f, at(scene, 2, 0.1)) }}>
        FIRST: a shape that closes early doesn't count
      </div>
      <SignOff start={at(scene, 3, 0.1)} text="Happy turning!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-find': Sol1Find,
  'sol1-draw': Sol1Draw,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the robot, the flag and the 50° partial walk with a "?" back home. No shapes, no answer.
export const Thumb: React.FC = () => {
  const g = geom(50, 3, { cx: 330, cy: 300, w: 540, h: 470 }, 300);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Home', 'After 10', 'Meters?']}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Fig50 g={g} times={[-99, -99, -99]} qAt={-99} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
