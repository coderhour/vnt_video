import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-triangle-tips-around-square';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const F_SQ = 'rgba(141, 154, 179, 0.55)'; // square corner wedge
const F_TRI = 'rgba(123, 97, 255, 0.55)'; // triangle corner wedge
const F_OPEN = 'rgba(12, 194, 129, 0.40)'; // open space (the swing)
const F_AMB = 'rgba(245, 159, 10, 0.45)';
const DEG = '^\\circ';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry (world coordinates = the brief's 1920x1080 frame, y down; clockwise on screen = positive angle) ----------
type P = [number, number];
const rotP = (p: P, c: P, deg: number): P => {
  const a = (deg * Math.PI) / 180;
  const dx = p[0] - c[0], dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)];
};
const polar = (c: P, r: number, deg: number): P => [c[0] + r * Math.cos((deg * Math.PI) / 180), c[1] + r * Math.sin((deg * Math.PI) / 180)];
const poly = (pts: P[]) => pts.map((p) => `${p[0]},${p[1]}`).join(' ');
const R3 = Math.sqrt(3);

const TL: P = [850, 410], TR: P = [1070, 410], BR: P = [1070, 630], BL: P = [850, 630];
const APX: P = [960, 410 - 110 * R3];
const CEN: P = [960, 410 - (110 * R3) / 3];
const PIV: P[] = [TR, BR, BL, TL];
const TRI0: P[] = [TL, TR, APX, CEN, APX]; // triangle corners, then the painted arrow's tail and head

/** Pose of a rigid shape after `prog` tips (a number; its integer part = finished tips, the rest = the tip in progress). */
const makePose = (base: P[], pivots: P[], ang: number) => (prog: number): P[] => {
  const n = pivots.length;
  const k = Math.max(0, Math.min(Math.floor(prog + 1e-9), n - 1));
  const t = prog >= n ? 1 : prog - k;
  let pts = base;
  for (let i = 0; i < k; i++) pts = pts.map((p) => rotP(p, pivots[i], ang));
  return pts.map((p) => rotP(p, pivots[k], ang * t));
};
const triPose = makePose(TRI0, PIV, 210);

// hexagon (side 160) + the square that tips around it
const HV: P[] = [[1040, 361.4], [1120, 500], [1040, 638.6], [880, 638.6], [800, 500], [880, 361.4]];
const HEXC: P = [960, 500];
const SQ0: P[] = [[880, 361.4], [1040, 361.4], [1040, 201.4], [880, 201.4], [960, 281.4], [960, 211.4]];
const sqPose = makePose(SQ0, HV, 150);

/** Smooth 0..1 over x in [0, 1]; exactly 0 and 1 outside, so a tip snaps flat. */
const te = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 0.5 - 0.5 * Math.cos(Math.PI * x));
/** Progress after the listed tips ([start frame, end frame] each), beginning at k0 finished tips. */
const rp = (f: number, tips: [number, number][], k0 = 0) => tips.reduce((a, [s, e]) => a + te((f - s) / (e - s)), k0);

type Cam = { s: number; tx: number; ty: number; ox: number; oy: number };
const sc = (c: Cam, p: P): P => [c.tx + c.s * (p[0] - c.ox), c.ty + c.s * (p[1] - c.oy)];
const lerpCam = (a: Cam, b: Cam, t: number): Cam => ({ s: a.s + (b.s - a.s) * t, tx: a.tx + (b.tx - a.tx) * t, ty: a.ty + (b.ty - a.ty) * t, ox: a.ox + (b.ox - a.ox) * t, oy: a.oy + (b.oy - a.oy) * t });
const CAM_I: Cam = { s: 1.0, tx: 960, ty: 495, ox: 960, oy: 520 };
const CAM_Q: Cam = { s: 0.8, tx: 300, ty: 540, ox: 960, oy: 520 };
const CAM_W: Cam = { s: 0.85, tx: 960, ty: 480, ox: 960, oy: 520 };
const CAM_Z: Cam = { s: 1.5, tx: 1200, ty: 420, ox: 1070, oy: 410 };
const CAM_T: Cam = { s: 0.85, tx: 430, ty: 420, ox: 960, oy: 520 };
const CAM_TRAP: Cam = { s: 1.2, tx: 560, ty: 520, ox: 1070, oy: 410 };
const CAM_V: Cam = { s: 0.75, tx: 450, ty: 520, ox: 960, oy: 500 };
const CAM_V1: Cam = { s: 1.35, tx: 560, ty: 580, ox: 960, oy: 500 };
const CAM_V2: Cam = { s: 0.85, tx: 500, ty: 500, ox: 960, oy: 500 };

const ST = { vectorEffect: 'non-scaling-stroke' } as const;
const Svg: React.FC<{ cam: Cam; children: React.ReactNode }> = ({ cam, children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
    <g transform={`translate(${cam.tx} ${cam.ty}) scale(${cam.s}) translate(${-cam.ox} ${-cam.oy})`}>{children}</g>
  </svg>
);
/** An svg group visible between frames `from` and `to` (fades). */
const G: React.FC<{ from?: number; to?: number; fade?: number; children: React.ReactNode }> = ({ from = 0, to = INF, fade = 8, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <g opacity={ease(f, from, fade) * (1 - ease(f, to - fade, fade))}>{children}</g>;
};

const Wedge: React.FC<{ c: P; r: number; a0: number; a1: number; fill?: string; stroke?: string; dash?: string; sw?: number }> = ({ c, r, a0, a1, fill = 'none', stroke, dash, sw = 4 }) => {
  if (a1 - a0 < 0.5) return null;
  const p0 = polar(c, r, a0), p1 = polar(c, r, a1);
  const d = `M ${c[0]} ${c[1]} L ${p0[0]} ${p0[1]} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${p1[0]} ${p1[1]} Z`;
  return <path d={d} fill={fill} stroke={stroke ?? 'none'} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" {...ST} />;
};
/** Clockwise arc (screen) with an arrowhead at its end; sizes in screen px via `s` (world scale). */
const ArcArrow: React.FC<{ c: P; r: number; a0: number; a1: number; s: number; color: string; dash?: string; w?: number }> = ({ c, r, a0, a1, s, color, dash, w = 7 }) => {
  if (a1 - a0 < 1) return null;
  const p0 = polar(c, r, a0), p1 = polar(c, r, a1);
  const d = `M ${p0[0]} ${p0[1]} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${p1[0]} ${p1[1]}`;
  const tan = ((a1 + 90) * Math.PI) / 180; // clockwise tangent at the end
  const dir: P = [Math.cos(tan), Math.sin(tan)];
  const nrm: P = [-dir[1], dir[0]];
  const L = 30 / s, Wd = 17 / s;
  const base: P = [p1[0] - dir[0] * L, p1[1] - dir[1] * L];
  return (
    <>
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" {...ST} />
      <polygon points={poly([[p1[0] + (dir[0] * 4) / s, p1[1] + (dir[1] * 4) / s], [base[0] + nrm[0] * Wd, base[1] + nrm[1] * Wd], [base[0] - nrm[0] * Wd, base[1] - nrm[1] * Wd]])} fill={color} />
    </>
  );
};
const Arrow: React.FC<{ tail: P; head: P; s: number; color?: string; dash?: string; w?: number; glow?: boolean; o?: number }> = ({ tail, head, s, color = VIO, dash, w = 9, glow = false, o = 1 }) => {
  const dx = head[0] - tail[0], dy = head[1] - tail[1];
  const len = Math.hypot(dx, dy) || 1;
  const dir: P = [dx / len, dy / len];
  const nrm: P = [-dir[1], dir[0]];
  const L = 34 / s, Wd = 19 / s;
  const tip: P = [head[0] - (dir[0] * 5) / s, head[1] - (dir[1] * 5) / s];
  const base: P = [tip[0] - dir[0] * L, tip[1] - dir[1] * L];
  return (
    <g opacity={o} style={glow ? { filter: 'drop-shadow(0 0 10px rgba(123,97,255,0.95))' } : undefined}>
      <line x1={tail[0]} y1={tail[1]} x2={base[0]} y2={base[1]} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" {...ST} />
      <polygon points={poly([tip, [base[0] + nrm[0] * Wd, base[1] + nrm[1] * Wd], [base[0] - nrm[0] * Wd, base[1] - nrm[1] * Wd]])} fill={color} />
    </g>
  );
};
const Dot: React.FC<{ p: P; s: number; r?: number; color?: string; o?: number }> = ({ p, s, r = 15, color = AMB, o = 1 }) => (
  <circle cx={p[0]} cy={p[1]} r={r / s} fill={color} stroke="#fff" strokeWidth={3} {...ST} opacity={o} />
);

/** The square, the triangle at `prog` tips and its painted arrow. `under` / `over` are world-space svg layers. */
const FigT: React.FC<{ cam: Cam; prog: number; arrow?: boolean; glow?: boolean; wob?: number; triOp?: number; under?: React.ReactNode; over?: React.ReactNode; tri?: boolean }> = ({ cam, prog, arrow = true, glow = false, wob = 0, under, over, tri = true, triOp = 1 }) => {
  let pts = triPose(prog);
  if (wob) pts = pts.map((p) => rotP(p, TR, wob));
  return (
    <Svg cam={cam}>
      {under}
      <polygon points={poly([TL, TR, BR, BL])} fill={NEU} stroke={MET} strokeWidth={5} strokeLinejoin="round" {...ST} />
      {tri && <polygon points={poly(pts.slice(0, 3))} fill="rgba(123, 97, 255, 0.20)" stroke={VIO} strokeWidth={5} strokeLinejoin="round" opacity={triOp} {...ST} />}
      {over}
      {tri && arrow && <Arrow tail={pts[3]} head={pts[4]} s={cam.s} glow={glow} o={triOp} />}
    </Svg>
  );
};

// ---------- html building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
/** A number label centred on a screen point (text-shadowed so it reads over a wedge). */
const Lab: React.FC<{ p: P; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ p, start, end = INF, color = C.ink, size = 48, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const q = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: `translate(-50%, -50%) scale(${Math.min(1, q)})`, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, textShadow: '0 0 8px #fff, 0 0 8px #fff, 0 0 3px #fff', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Pivots: React.FC<{ cam: Cam; start: number }> = ({ cam, start }) => {
  const f = useCurrentFrame();
  return (
    <>
      {PIV.map((p, k) => (f >= start + k * 16 ? <Dot key={k} p={p} s={cam.s} r={16 * Math.min(1, pop(f, start + k * 16))} /> : null))}
    </>
  );
};

// ---------- the question card and the choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m?: number[] }> = ({ x = 60, y = 130, w, sz = 48, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      An {mk(g(0), 'equilateral triangle')} and a square have the {mk(g(1), 'same side length')}. The triangle sits on top of the square, with one side on the square's top side. It {mk(g(2), 'rolls clockwise around the outside')} of the
      square, {mk(g(3), 'each time turning about a corner of the square until one of its sides lies flat on the next side of the square')}. Through {mk(g(5), 'how many degrees')} has the triangle turned
      when it {mk(g(4), 'first gets back to the top side')}?
    </div>
  );
};
const CHOICES = ['480', '600', '840', '1080', '1200'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A square tips clockwise around a {mk(m1, 'regular hexagon')} with the {mk(m3, 'same side length')}. {mk(m2, 'How many degrees')} has the square turned when it first gets back to the top side?
    </div>
  );
};

/** The stepped total chip: shows `vals[k][1]` from frame `vals[k][0]` on (it jumps, never tweens). */
const TotalChip: React.FC<{ x: number; y: number; vals: [number, string, string?][]; label?: string }> = ({ x, y, vals, label = 'Total turn' }) => {
  const f = useCurrentFrame();
  let cur = -1;
  vals.forEach(([s], i) => { if (f >= s) cur = i; });
  if (cur < 0) return null;
  const [s, v, col] = vals[cur];
  const q = pop(f, s);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 600, boxSizing: 'border-box', background: C.card, border: `5px solid ${col ?? C.line}`, borderRadius: 28, padding: '10px 36px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>{label}</span>
      <span style={{ fontSize: 100, fontWeight: 900, color: col ?? C.ink, display: 'inline-block', transform: `scale(${0.85 + 0.15 * Math.min(1.1, q)})` }}>{v}</span>
    </div>
  );
};

const IDC: Cam = { s: 1, tx: 0, ty: 0, ox: 0, oy: 0 };
type Wf = (i: number, p: string, sk?: number, off?: number, nth?: number) => number;
const mkw = (scene: Scene): Wf => (i, p, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
const Ring: React.FC<{ c: P; r: number; a0: number; a1: number; color?: string }> = ({ c, r, a0, a1, color = MET }) => {
  const p0 = polar(c, r, a0), p1 = polar(c, r, a1);
  return <path d={`M ${p0[0]} ${p0[1]} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${p1[0]} ${p1[1]}`} fill="none" stroke={color} strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" {...ST} />;
};
/** The three wedges at one square corner of the lap (k = 0: top right), r in world units. */
const Trio: React.FC<{ c: P; r: number; k?: number }> = ({ c, r, k = 0 }) => (
  <>
    <Wedge c={c} r={r} a0={90 + 90 * k} a1={180 + 90 * k} fill={F_SQ} />
    <Wedge c={c} r={r} a0={180 + 90 * k} a1={240 + 90 * k} fill={F_TRI} />
    <Wedge c={c} r={r} a0={240 + 90 * k} a1={450 + 90 * k} fill={F_OPEN} />
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkw(scene);
  const a0 = w(0, 'around');
  const wob = 3.5 * Math.sin(f / 10) ** 2;
  return (
    <FigT cam={CAM_I} prog={0} wob={wob} over={<ArcArrow c={[960, 520]} r={340} a0={200} a1={200 + 260 * ease(f, a0, 60)} s={CAM_I.s} color={GRN} dash="26 18" />} />
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkw(scene);
  const cam = lerpCam(CAM_I, CAM_Q, ease(f, 0, 26));
  const s0 = w(3, 'tips over', 0, -4);
  const r0 = scene.lines[3].from + 150;
  const prog = te((f - s0) / 36);
  const q = te((f - r0) / 12); // cross-fade back to the start instead of rolling backwards
  const pulses = [w(5, 'four hundred eighty'), w(5, 'six hundred'), w(5, 'eight hundred forty'), w(5, 'one thousand eighty'), w(5, 'one thousand two hundred')];
  return (
    <>
      {q > 0 && <FigT cam={cam} prog={0} triOp={q} />}
      <FigT cam={cam} prog={prog} triOp={1 - q} over={<G to={26}><ArcArrow c={[960, 520]} r={340} a0={200} a1={460} s={CAM_I.s} color={GRN} dash="26 18" /></G>} />
      <QCard x={600} y={130} w={1280} m={[w(1, 'equilateral triangle'), w(1, 'the same length'), w(2, 'rolls clockwise'), w(3, 'tips over'), w(4, 'first gets back'), w(4, 'how many degrees')]} />
      <ChoiceRow x={600} y={750} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkw(scene);
  const glow = wf(scene, 1, 'picture an arrow');
  return (
    <>
      <FigT cam={CAM_Q} prog={0} glow={false} over={<Pivots cam={CAM_Q} start={w(0, 'around one corner')} />} />
      <Label x={640} y={150} center={false} size={56} weight={900} color={GRN} start={0}>What we know</Label>
      <Chip x={640} y={250} start={w(0, 'swings')} color={GRN} soft size={48}>Tips around one corner at a time → back on top</Chip>
      <Chip x={640} y={370} start={w(1, 'total turning')} color={VIO} size={52}>Goal: TOTAL turning</Chip>
      <Win from={glow} to={INF}>
        <Svg cam={IDC}>
          <ArcArrow c={[760, 590]} r={62} a0={-90} a1={-90 + 335 * ease(f, glow, 50)} s={1} color={VIO} w={9} />
          <Arrow tail={[760, 590]} head={[760, 545]} s={1} />
        </Svg>
        <Label x={860} y={555} center={false} size={56} weight={900} color={VIO} start={w(1, 'three hundred sixty')}>one full spin: 360°</Label>
      </Win>
      <ChoiceRow x={640} y={720} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1280} />
    <ChoiceRow x={60} y={750} />
    <FigT cam={{ s: 0.45, tx: 1600, ty: 235, ox: 960, oy: 425 }} prog={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: one corner ----------
const Corner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkw(scene);
  const cam = lerpCam(CAM_W, CAM_Z, ease(f, 0, 36));
  const s = CAM_Z.s;
  const rs = w(4, 'swings', 0, -8);
  const re = Math.max(w(4, 'right side', 0, 6), rs + 50);
  const p1 = te((f - rs) / (re - rs));
  const th = 210 * p1;
  const L6 = at(scene, 5);
  const R = 120;
  const pu = w(0, 'top right', 0, -4);
  const ring = (t0: number) => {
    const q = ease(f, t0, 30);
    return f >= t0 && f < t0 + 32 ? <circle cx={TR[0]} cy={TR[1]} r={(24 + 60 * q) / s} fill="none" stroke={AMB} strokeWidth={8} opacity={1 - q} {...ST} /> : null;
  };
  const c1 = triPose(1)[3];
  const arcEnd = 270 + 210 * ease(f, L6 + 4, 40);
  const lab = (r: number, a: number) => sc(CAM_Z, polar(TR, r, a));
  const wedges = (
    <>
      <G from={w(2, 'ninety')} to={L6}><Wedge c={TR} r={R} a0={90} a1={180} fill={F_SQ} /></G>
      <G from={w(2, 'sixty')} to={L6}><Wedge c={TR} r={R} a0={180 + th} a1={240 + th} fill={F_TRI} /></G>
      <G from={w(3, 'leaves')} to={L6}><Wedge c={TR} r={R} a0={240 + th} a1={450} fill={F_OPEN} /></G>
      <G from={w(1, 'full turn')} to={w(3, 'leaves')}><circle cx={TR[0]} cy={TR[1]} r={R + 22} fill="none" stroke={MET} strokeWidth={6} strokeDasharray="16 12" {...ST} /></G>
      {ring(pu)}
      {ring(pu + 24)}
      <G from={L6}>
        <Arrow tail={c1} head={polar(c1, 127, 270)} s={s} dash="10 8" color="#b9aef7" w={7} />
        <ArcArrow c={c1} r={44} a0={270} a1={arcEnd} s={s} color={VIO} w={8} />
      </G>
    </>
  );
  return (
    <>
      <FigT cam={cam} prog={p1} over={wedges} />
      <EqSplit x={70} y={175} size={62} parts={[[<span key="a">Full turn</span>, w(1, 'full turn')], [T`=360${DEG}`, w(1, 'three hundred sixty')]]} />
      <EqSplit x={70} y={300} size={60} lastColor={GRN} parts={[[T`360${DEG}`, w(3, 'three hundred sixty')], [T`-\,90${DEG}`, w(3, 'minus')], [T`-\,60${DEG}`, w(3, 'minus', 0, 0, 1)], [T`=\,210${DEG}`, w(3, 'two hundred ten')]]} />
      <Lab p={lab(72, 135)} start={w(2, 'ninety')} end={L6}>90°</Lab>
      <Lab p={lab(88, 210)} start={w(2, 'sixty')} end={rs + 8} color={VIO}>60°</Lab>
      <Lab p={lab(92, 345)} start={w(3, 'two hundred ten')} end={rs} color="#0a8f60">210°</Lab>
      <Chip x={70} y={440} start={w(5, 'two hundred ten')} color={GRN} size={56}>1st tip: 210°</Chip>
    </>
  );
};

// ---------- solution 1: all four tips ----------
const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkw(scene);
  const cam = lerpCam(CAM_Z, CAM_T, ease(f, 0, 36));
  const t2 = w(2, 'four hundred twenty', 0, -8);
  const t3 = w(2, 'six hundred thirty', 0, -8);
  const t4 = w(2, 'one more tip', 0, -4);
  const prog = rp(f, [[t2, t2 + 26], [t3, t3 + 26], [t4, t4 + 34]], 1);
  const L4 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const flashes = [1, 2, 3].map((k) => {
    const t0 = w(0, 'same', 0, 0, k);
    return (
      <G key={k} from={t0} to={t0 + 56}>
        <Trio c={PIV[k]} r={80} k={k} />
      </G>
    );
  });
  const arrowT = w(4, 'arrow');
  const over = (
    <>
      {flashes}
      <G from={arrowT}><Arrow tail={CEN} head={APX} s={CAM_T.s} dash="10 8" color="#b9aef7" w={7} /></G>
    </>
  );
  return (
    <>
      <FigT cam={cam} prog={prog} over={over} />
      <Label x={900} y={140} center={false} size={60} weight={900} start={w(1, 'two hundred ten')}>Every tip: 210°</Label>
      <Label x={900} y={222} center={false} size={56} weight={800} color={C.muted} start={w(1, 'four tips')}>4 tips → back on top</Label>
      <TotalChip x={900} y={295} vals={[[w(2, 'two hundred ten'), '210°'], [w(2, 'four hundred twenty'), '420°'], [w(2, 'six hundred thirty'), '630°'], [t4 + 10, '?'], [w(3, 'eight hundred forty'), '840°', OK]]} />
      <Confetti x={1500} y={400} start={end} seed={4} />
      <EqSplit x={900} y={462} size={62} lastColor={OK} parts={[[T`4\times 210${DEG}=`, w(3, 'eight hundred forty')], [T`840${DEG}`, w(3, 'eight hundred forty', 0, 4)]]} />
      <EqSplit x={900} y={550} size={62} parts={[[T`2`, w(4, 'two full')], [<span key="s">full spins</span>, w(4, 'spins')], [T`+\,120${DEG}`, w(4, 'one hundred twenty')]]} />
      <Chip x={900} y={635} start={w(4, 'choice c')} color={OK} size={50}>Choice C</Chip>
      <Label x={330} y={150} size={48} color="#8a7be0" start={arrowT}>start</Label>
      <Label x={sc(CAM_T, [1175, 385])[0]} y={sc(CAM_T, [1175, 385])[1] - 30} size={48} color={VIO} start={arrowT + 12}>now</Label>
      <ChoiceRow x={640} y={735} greenAt={w(3, 'eight hundred forty')} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: flat floor plus one turn ----------
const FA: P = [200, 700], FB: P = [420, 700], FP: P = [310, 700 - 110 * R3];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkw(scene);
  const s0 = w(0, 'tip', 0, -6);
  const prog = te((f - s0) / 40) - te((f - (scene.lines[0].from + 128)) / 34);
  const tri = [FA, FB, FP].map((p) => rotP(p, FB, 120 * prog));
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L7 = at(scene, 6);
  const landed: P[] = [FB, [640, 700], [530, 700 - 110 * R3]];
  const TR2: P = [1350, 330];
  const R = 170;
  const lab = (c: P, r: number, a: number) => polar(c, r, a);
  return (
    <>
      <Win from={0} to={L5}>
        <Svg cam={IDC}>
          <line x1={90} y1={700} x2={900} y2={700} stroke={MET} strokeWidth={8} strokeLinecap="round" />
          <polygon points={poly(tri)} fill="rgba(123, 97, 255, 0.20)" stroke={VIO} strokeWidth={5} strokeLinejoin="round" />
          <G from={L2}>
            <polygon points={poly(landed)} fill="none" stroke={VIO} strokeWidth={4} strokeDasharray="12 10" />
            <Wedge c={FB} r={R} a0={180} a1={360} fill="rgba(141,154,179,0.18)" />
          </G>
          <G from={w(1, 'straight')}><Ring c={FB} r={R + 24} a0={180} a1={360} /></G>
          <G from={w(1, "triangle's")}><Wedge c={FB} r={R} a0={180} a1={240} fill={F_TRI} /></G>
          <G from={w(1, 'one hundred twenty')}><Wedge c={FB} r={R} a0={240} a1={360} fill={F_AMB} /></G>
          <G from={w(2, 'square')} to={L5}>
            <polygon points={poly([[1150, 330], TR2, [1350, 530], [1150, 530]])} fill={NEU} stroke={MET} strokeWidth={5} strokeLinejoin="round" />
            <line x1={TR2[0]} y1={TR2[1]} x2={1620} y2={TR2[1]} stroke={MET} strokeWidth={5} strokeDasharray="12 10" />
          </G>
          <G from={w(2, 'bends')}><Wedge c={TR2} r={150} a0={0} a1={90} fill={F_AMB} /></G>
        </Svg>
        <Lab p={lab(FB, R + 62, 270)} start={w(1, 'straight')} color={MET}>180°</Lab>
        <Lab p={lab(FB, 118, 210)} start={w(1, "triangle's")} color={VIO}>60°</Lab>
        <Lab p={lab(FB, 100, 300)} start={w(1, 'one hundred twenty')} color="#c47d00">120°</Lab>
        <Lab p={lab(TR2, 100, 45)} start={w(2, 'ninety')} color="#c47d00">+90°</Lab>
        <EqSplit x={70} y={175} size={60} lastColor="#c47d00" parts={[[T`180${DEG}`, w(1, 'one hundred eighty')], [T`-\,60${DEG}`, w(1, 'take away')], [T`=\,120${DEG}`, w(1, 'one hundred twenty')]]} end={L3} />
        <Label x={900} y={150} center={false} size={48} color={C.muted} start={w(2, 'corner of the square')}>square corner: the path bends</Label>
        <EqSplit x={960} y={745} size={62} center lastColor={OK} parts={[[T`120${DEG}`, w(3, 'one hundred twenty')], [T`+\,90${DEG}`, w(3, 'plus')], [T`=\,210${DEG}`, w(3, 'two hundred ten')]]} />
        <Chip x={1450} y={730} start={w(3, 'again')} color={OK} size={52}>same!</Chip>
      </Win>
      <Win from={L5} to={L7}>
        <EqSplit x={200} y={230} size={62} parts={[[T`4\times 120${DEG}=`, w(4, 'four flat')], [T`480${DEG}`, w(4, 'four hundred eighty')]]} />
        <Label x={1000} y={240} center={false} size={50} color="#c47d00" start={w(4, 'flat tips')}>flat tips</Label>
        <EqSplit x={200} y={370} size={62} parts={[[T`4\times 90${DEG}=`, w(4, 'bends')], [T`360${DEG}`, w(4, 'three hundred sixty')]]} />
        <Label x={1000} y={380} center={false} size={50} color="#c47d00" start={w(4, 'bends')}>bends</Label>
        <Svg cam={IDC}>
          <ArcArrow c={[1560, 330]} r={70} a0={-90} a1={-90 + 330 * ease(f, w(4, 'one full turn'), 40)} s={1} color={GRN} w={9} />
        </Svg>
        <Label x={1560} y={425} size={50} weight={900} color={GRN} start={w(4, 'one full turn')}>one full turn</Label>
        <EqSplit x={200} y={540} size={64} lastColor={OK} parts={[[T`480${DEG}`, w(5, 'four hundred eighty')], [T`+\,360${DEG}`, w(5, 'three hundred sixty')], [T`=\,840${DEG}`, w(5, 'eight hundred forty')]]} />
        <Chip x={1100} y={535} start={w(5, 'matches')} color={OK} size={56}>✓ it matches</Chip>
      </Win>
      <Win from={L7}>
        <Chip x={960} y={200} center start={w(6, 'when')} color={GRN} size={64}>When to use it</Chip>
        <Label x={960} y={330} w={1500} size={58} start={w(7, 'the shape')}>
          <div style={{ textAlign: 'center' }}>The shape goes all the way around<br />a polygon</div>
        </Label>
        <Chip x={960} y={560} center start={w(7, 'count')} color={VIO} soft size={60}>flat tips + one full turn</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapFig: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Svg cam={CAM_TRAP}>
    <polygon points={poly([TL, TR, BR, BL])} fill={NEU} stroke={MET} strokeWidth={5} strokeLinejoin="round" {...ST} />
    <polygon points={poly([TL, TR, APX])} fill="rgba(123, 97, 255, 0.20)" stroke={VIO} strokeWidth={5} strokeLinejoin="round" {...ST} />
    {children}
  </Svg>
);
const RW = 130;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkw(scene);
  const L = (i: number) => at(scene, i);
  const active = f < L(2) ? 0 : f < L(4) ? 1 : f < L(6) ? 2 : 3;
  const heads: [string, string, number, number][] = [
    ['A', '480', w(0, 'four hundred eighty'), 470],
    ['D', '1080', w(2, 'one thousand eighty'), 720],
    ['E', '1200', w(4, 'one thousand two hundred'), 1010],
    ['B', '600', w(6, 'six hundred'), 1300],
  ];
  const lab = (r: number, a: number) => sc(CAM_TRAP, polar(TR, r, a));
  const RX = 900;
  return (
    <>
      {heads.map(([l, v, s, x], k) =>
        f >= s ? (
          <div key={k} style={{ position: 'absolute', left: x, top: 128, transform: `scale(${Math.min(1.05, pop(f, s))})`, opacity: active === k ? 1 : 0.35, background: active === k ? RED : '#fff', color: active === k ? '#fff' : RED, border: `4px solid ${RED}`, borderRadius: 999, padding: '4px 26px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>
            {l} {v}
          </div>
        ) : null,
      )}
      <div style={{ position: 'absolute', left: 60, top: 215, width: 1800, height: 620, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, 0, 8) }} />
      {/* A 480 */}
      <Win from={L(0)} to={L(2)}>
        <TrapFig>
          <G from={w(0, 'one hundred twenty')}><Wedge c={TR} r={RW} a0={240} a1={360} fill={F_AMB} /></G>
          <G from={w(1, 'ninety')}><Wedge c={TR} r={RW} a0={0} a1={90} fill={F_AMB} stroke={RED} dash="10 8" sw={5} /></G>
        </TrapFig>
        <Lab p={lab(88, 300)} start={w(0, 'one hundred twenty')} end={L(1)} color="#c47d00">120°</Lab>
        <Lab p={lab(80, 45)} start={w(1, 'ninety')} color="#c47d00">+90°</Lab>
        <EqSplit x={RX} y={300} size={64} parts={[[T`4\times`, w(0, 'four flat')], [T`120${DEG}=`, w(0, 'one hundred twenty')], [T`480${DEG}`, w(0, 'each', 0, 6)]]} />
        <Chip x={RX} y={440} start={w(1, 'forgets')} color={RED} soft size={52}>forgotten: the +90° bend</Chip>
      </Win>
      {/* D 1080 */}
      <Win from={L(2)} to={L(4)}>
        <TrapFig>
          <G from={w(2, 'ninety')}><Wedge c={TR} r={RW} a0={90} a1={180} fill={F_SQ} /></G>
          <G from={w(2, 'two hundred seventy')}><Wedge c={TR} r={RW + 10} a0={180} a1={450} stroke={RED} dash="12 9" sw={5} /></G>
          <G from={w(3, 'sixty')}><Wedge c={TR} r={RW} a0={180} a1={240} fill={F_TRI} /></G>
        </TrapFig>
        <Lab p={lab(72, 0)} start={w(2, 'two hundred seventy')} end={L(3)} color={RED}>270°</Lab>
        <Lab p={lab(100, 210)} start={w(3, 'sixty')} color={VIO}>60°</Lab>
        <EqSplit x={RX} y={300} size={64} parts={[[T`360${DEG}`, w(2, 'take away')], [T`-\,90${DEG}`, w(2, 'ninety')], [T`=\,270${DEG}`, w(2, 'two hundred seventy')]]} />
        <EqSplit x={RX} y={400} size={64} parts={[[T`270${DEG}\times 4=`, w(2, 'times')], [T`1080${DEG}`, w(2, 'times', 0, 12)]]} />
        <Chip x={RX} y={540} start={w(3, 'fills')} color={RED} soft size={52}>the triangle fills this</Chip>
      </Win>
      {/* E 1200 */}
      <Win from={L(4)} to={L(6)}>
        <TrapFig>
          <G from={w(4, 'sixty')}><Wedge c={TR} r={RW} a0={180} a1={240} fill={F_TRI} /></G>
          <G from={w(4, 'three hundred')}><Wedge c={TR} r={RW + 10} a0={240} a1={540} stroke={RED} dash="12 9" sw={5} /></G>
          <G from={w(5, 'ninety')}><Wedge c={TR} r={RW} a0={90} a1={180} fill={F_SQ} stroke={RED} sw={6} /></G>
        </TrapFig>
        <Lab p={lab(72, 15)} start={w(4, 'three hundred')} end={L(5)} color={RED}>300°</Lab>
        <Lab p={lab(72, 135)} start={w(5, 'ninety')} color={C.ink}>90°</Lab>
        <EqSplit x={RX} y={300} size={64} parts={[[T`360${DEG}`, w(4, 'take away')], [T`-\,60${DEG}`, w(4, 'sixty')], [T`=\,300${DEG}`, w(4, 'three hundred')]]} />
        <EqSplit x={RX} y={400} size={64} parts={[[T`300${DEG}\times 4=`, w(4, 'times')], [T`1200${DEG}`, w(4, 'times', 0, 12)]]} />
        <Chip x={800} y={540} start={w(5, "can't")} color={RED} soft size={52}>solid square: can't swing through</Chip>
      </Win>
      {/* B 600 */}
      <Win from={L(6)} to={INF}>
        <TrapFig>
          <G from={w(6, 'taking')}><Wedge c={TR} r={RW} a0={90} a1={180} fill={F_SQ} /></G>
          <G from={w(6, 'one hundred twenty')}><Wedge c={TR} r={RW + 10} a0={180} a1={300} fill={F_AMB} stroke={RED} dash="12 9" sw={5} /></G>
          <G from={w(6, 'one hundred fifty')}><Wedge c={TR} r={RW} a0={300} a1={450} fill={F_OPEN} /></G>
          <G from={w(7, 'sixty')}><Wedge c={TR} r={RW} a0={180} a1={240} fill={F_TRI} /></G>
        </TrapFig>
        <Lab p={lab(100, 15)} start={w(6, 'one hundred fifty')} color="#0a8f60">150°</Lab>
        <Lab p={lab(95, 255)} start={w(6, 'one hundred twenty')} end={L(7)} color="#c47d00">120°</Lab>
        <Lab p={lab(100, 210)} start={w(7, 'sixty')} color={VIO}>60°</Lab>
        <EqSplit x={RX} y={300} size={64} parts={[[T`360${DEG}-\,90${DEG}`, w(6, 'taking')], [T`-\,${rc(`120${DEG}`)}`, w(6, 'one hundred twenty')], [T`=\,150${DEG}`, w(6, 'one hundred fifty')]]} />
        <EqSplit x={RX} y={400} size={64} parts={[[T`150${DEG}\times 4=`, w(6, 'times')], [T`600${DEG}`, w(6, 'times', 0, 12)]]} />
        <Chip x={RX} y={520} start={w(7, 'sixty')} color={VIO} soft size={52}>its corner is 60°</Chip>
        <Chip x={RX} y={620} start={w(7, 'one hundred twenty')} color={AMB} soft size={52}>120° = the flat floor tip</Chip>
      </Win>
    </>
  );
};
const rc = (s: string) => T`\textcolor{#ef4343}{${s}}`;

// ---------- variant: a square around a hexagon ----------
const FigH: React.FC<{ cam: Cam; prog: number; arc?: number; mid?: React.ReactNode; over?: React.ReactNode }> = ({ cam, prog, arc = 0, mid, over }) => {
  const pts = sqPose(prog);
  return (
    <Svg cam={cam}>
      <polygon points={poly(HV)} fill={NEU} stroke={MET} strokeWidth={5} strokeLinejoin="round" {...ST} />
      {mid}
      <polygon points={poly(pts.slice(0, 4))} fill="rgba(123, 97, 255, 0.20)" stroke={VIO} strokeWidth={5} strokeLinejoin="round" {...ST} />
      {over}
      <Arrow tail={pts[4]} head={pts[5]} s={cam.s} />
      {arc > 0 && <ArcArrow c={HEXC} r={340} a0={200} a1={200 + 260 * arc} s={cam.s} color={GRN} dash="26 18" />}
    </Svg>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkw(scene);
  return (
    <>
      <FigH cam={CAM_V} prog={0} arc={ease(f, w(0, 'clockwise'), 50)} />
      <VCard x={800} y={170} w={1060} m1={w(0, 'regular hexagon')} m3={w(0, 'same side length')} m2={w(1, 'how many degrees')} />
    </>
  );
};
const CAM_V3: Cam = { s: 0.6, tx: 430, ty: 610, ox: 960, oy: 420 };
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <FigH cam={CAM_V3} prog={0} />
    <VCard x={60} y={150} w={1240} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = mkw(scene);
  const L = (i: number) => at(scene, i);
  const cam = lerpCam(CAM_V1, CAM_V2, ease(f, L(3) - 26, 26));
  const end = lineEnd(scene, 3);
  const t0 = L(3) + 12;
  const prog = rp(f, [0, 1, 2, 3, 4, 5].map((k) => [t0 + 10 * k, t0 + 10 * k + 10] as [number, number]));
  const V0 = HV[0];
  const hl = (r: number, a: number) => sc(CAM_V1, polar(V0, r, a));
  const c120 = w(0, 'one hundred twenty');
  const FB2: P = [460, 620];
  const FL = (r: number, a: number) => polar(FB2, r, a);
  const tints = ['rgba(60,131,246,0.22)', 'rgba(12,194,129,0.22)', 'rgba(245,159,10,0.22)', 'rgba(123,97,255,0.22)'];
  const mid = (
    <>
      <G from={w(0, 'four')} to={L(1)}>
        {[[1, 2], [2, 3], [3, 4], [4, 5]].map(([a, b], k) => (
          <polygon key={k} points={poly([HV[0], HV[a], HV[b]])} fill={tints[k]} />
        ))}
      </G>
      <G from={w(0, 'split')} to={L(1)}>
        {[2, 3, 4].map((v, k) => (
          <line key={v} x1={HV[0][0]} y1={HV[0][1]} x2={HV[v][0]} y2={HV[v][1]} stroke={MET} strokeWidth={4} opacity={ease(f, w(0, 'split') + k * 14, 12)} {...ST} />
        ))}
      </G>
      <G from={L(1)} to={L(3) - 28}>
        <Wedge c={V0} r={100} a0={60} a1={180} fill={F_SQ} />
        <Wedge c={V0} r={100} a0={180} a1={270} fill={F_TRI} />
      </G>
      <G from={w(2, 'one hundred fifty')} to={L(3) - 28}><Wedge c={V0} r={100} a0={270} a1={420} fill={F_OPEN} /></G>
    </>
  );
  const angs = [300, 0, 60, 120, 180, 240];
  return (
    <>
      <Win from={0} to={L(4)}>
        <FigH cam={cam} prog={prog} mid={mid} />
        {angs.map((a, k) => (
          <Lab key={k} p={sc(CAM_V1, polar(HEXC, 98, a))} start={w(0, 'six equal') + 4 * k} end={L(1)} color={C.ink}>120°</Lab>
        ))}
        <EqSplit x={900} y={190} size={62} end={L(1)} parts={[[T`4\times 180${DEG}=`, w(0, 'four times')], [T`720${DEG}`, w(0, 'seven hundred twenty')]]} />
        <EqSplit x={900} y={290} size={62} end={L(1)} lastColor={GRN} parts={[[T`720${DEG}`, w(0, 'seven hundred twenty')], [T`\div 6`, w(0, 'six equal')], [T`=\,120${DEG}`, c120], [<span key="e">each corner</span>, c120 - 4]]} />
        <Lab p={hl(70, 120)} start={L(1)} end={L(3) - 28} color={C.ink}>120°</Lab>
        <Lab p={hl(70, 225)} start={w(1, 'ninety')} end={L(3) - 28} color={VIO}>90°</Lab>
        <Lab p={hl(86, 345)} start={w(2, 'one hundred fifty')} end={L(3) - 28} color="#0a8f60">150°</Lab>
        <EqSplit x={900} y={190} size={62} lastColor={GRN} end={L(4)} parts={[[T`360${DEG}`, w(1, 'three hundred sixty')], [T`-\,120${DEG}`, w(1, 'minus')], [T`-\,90${DEG}`, w(1, 'minus', 0, 0, 1)], [T`=\,150${DEG}`, w(2, 'one hundred fifty')]]} />
        <EqSplit x={900} y={290} size={62} end={L(4)} parts={[[T`6\times 150${DEG}`, w(2, 'six times')]]} />
        <Win from={w(3, 'nine hundred') - 1} to={INF}>
          <div style={{ position: 'absolute', left: 1280, top: 400, width: 340, height: 340, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, w(3, 'nine hundred')))})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>900°</div>
          <Confetti x={1450} y={570} start={w(3, 'nine hundred')} seed={7} />
        </Win>
      </Win>
      <Win from={L(4)} to={INF}>
        <Svg cam={IDC}>
          <line x1={100} y1={620} x2={760} y2={620} stroke={MET} strokeWidth={8} strokeLinecap="round" />
          <polygon points={poly([[300, 620], FB2, [460, 460], [300, 460]])} fill="rgba(123, 97, 255, 0.20)" stroke={VIO} strokeWidth={5} strokeLinejoin="round" />
          <polygon points={poly([FB2, [620, 620], [620, 460], [460, 460]])} fill="none" stroke={VIO} strokeWidth={4} strokeDasharray="12 10" />
          <Wedge c={FB2} r={130} a0={180} a1={360} fill="rgba(141,154,179,0.18)" />
          <G from={w(4, 'flat tip')}><Ring c={FB2} r={152} a0={180} a1={360} /></G>
          <G from={w(4, 'square')}><Wedge c={FB2} r={130} a0={180} a1={270} fill={F_TRI} /></G>
          <G from={w(4, 'just ninety')}><Wedge c={FB2} r={130} a0={270} a1={360} fill={F_AMB} /></G>
        </Svg>
        <Lab p={FL(194, 270)} start={w(4, 'one hundred eighty')} color={MET}>180°</Lab>
        <Lab p={FL(70, 225)} start={w(4, 'square')} color={VIO}>90°</Lab>
        <Lab p={FL(82, 315)} start={w(4, 'just ninety')} color="#c47d00">90°</Lab>
        <EqSplit x={840} y={300} size={64} lastColor="#c47d00" parts={[[T`180${DEG}`, w(4, 'one hundred eighty')], [T`-\,90${DEG}`, w(4, 'minus')], [T`=\,90${DEG}`, w(4, 'just ninety')]]} />
        <EqSplit x={840} y={420} size={64} parts={[[T`6\times 90${DEG}=`, w(5, 'six flat')], [T`540${DEG}`, w(5, 'five hundred forty')]]} />
        <EqSplit x={840} y={540} size={64} lastColor={OK} parts={[[T`540${DEG}`, w(5, 'add')], [T`+\,360${DEG}`, w(5, 'three hundred sixty')], [T`=\,900${DEG}`, w(5, 'it matches')]]} />
        <Chip x={1660} y={535} start={w(5, 'matches')} color={OK} size={56}>✓</Chip>
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = mkw(scene);
  return (
    <>
      <Label x={960} y={230} start={w(0, 'at each corner')} end={L2} size={72} weight={900}>At each corner</Label>
      <EqSplit x={960} y={350} center size={72} end={L2} lastColor={GRN} parts={[[<span key="s">swing</span>, w(0, 'swings')], [T`=\,360${DEG}`, w(0, 'a full turn')], [T`-\,(\text{both corners})`, w(0, 'minus')]]} />
      <Chip x={960} y={520} center start={w(0, 'both')} end={L2} color={VIO} soft size={60}>both shapes' corners</Chip>
      <Label x={960} y={240} start={w(1, 'add up')} end={L3 + 400} size={74} weight={900} color={GRN}>Add the swings</Label>
      <Chip x={960} y={400} center start={w(1, 'compared')} end={L3 + 400} color={VIO} soft size={62}>a lap vs. a flat floor:</Chip>
      <Chip x={960} y={520} center start={w(1, 'one extra')} end={L3 + 400} color={GRN} size={66}>one extra full turn</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Enjoy the tumble!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-corner': Corner,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the square with the triangle on top, faint ghosts on the other sides. No numbers.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Many', <span key="u" style={{ color: RED }}>Degrees?</span>]}>
    <svg width={640} height={620} viewBox="600 170 720 700">
      <g opacity={0.3}>
        {[1, 2, 3].map((k) => (
          <polygon key={k} points={poly(triPose(k).slice(0, 3))} fill="rgba(123, 97, 255, 0.25)" stroke={VIO} strokeWidth={4} strokeLinejoin="round" />
        ))}
      </g>
      <polygon points={poly([TL, TR, BR, BL])} fill={NEU} stroke={MET} strokeWidth={6} strokeLinejoin="round" />
      <polygon points={poly([TL, TR, APX])} fill="rgba(123, 97, 255, 0.28)" stroke={VIO} strokeWidth={7} strokeLinejoin="round" />
      <Arrow tail={CEN} head={APX} s={0.9} w={12} />
      <ArcArrow c={[960, 520]} r={330} a0={205} a1={440} s={0.9} color={GRN} dash="30 20" w={11} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
void clamp;
