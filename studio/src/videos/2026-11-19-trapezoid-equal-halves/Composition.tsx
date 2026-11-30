import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Easing } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Stage } from '../../lib/grid';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import SEGS from './segs.json';

export const SLUG = '2026-11-19-trapezoid-equal-halves';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const VIO = C.violet;
const BLU = C.blue;
const AMB = C.amber;
const RED = C.red;
const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const gc = (s: string) => T`\textcolor{#0cc281}{${s}}`;
const rc = (s: string) => T`\textcolor{#ef4343}{${s}}`;


// ---------- timing from the WAVs: voiced segments per line (segs.json), phrase position by character share ----------
const SG = SEGS as unknown as Record<string, [number, number][]>;
const clean = (t: string) => t.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').toLowerCase();
/** Scene-relative frame where `phrase` starts being spoken in line i (estimate, slightly late on purpose). */
const wf = (s: Scene, i: number, phrase: string, off = 4) => {
  const t = clean(s.lines[i].text);
  const k = t.indexOf(phrase.toLowerCase());
  if (k < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  const segs = SG[`${s.id}:${i}`];
  const V = segs.reduce((a, [x, y]) => a + (y - x), 0);
  let target = (k / t.length) * V;
  for (const [a, b] of segs) {
    if (target <= b - a) return s.lines[i].from + a + target + off;
    target -= b - a;
  }
  return s.lines[i].from + segs[segs.length - 1][1];
};
/** Start of the k-th voiced segment of line i (use after a <short pause>). */
const segStart = (s: Scene, i: number, k: number, off = 3) => s.lines[i].from + SG[`${s.id}:${i}`][k][0] + off;
/** Frame just after the last voiced sound of line i (chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const segs = SG[`${s.id}:${i}`];
  return s.lines[i].from + segs[segs.length - 1][1] + 2;
};


// ---------- small building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 62, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A row built piece by piece: each part appears at its own frame. */
const Build: React.FC<{ x: number; y: number; parts: [string, number][]; end?: number; size?: number; gap?: number; color?: string }> = ({ x, y, parts, end = INF, size = 64, gap = 22, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f >= end || f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([tex, st], i) => (
        <div key={i} style={{ opacity: ease(f, st, 8), transform: `translateY(${(1 - ease(f, st, 10)) * 14}px)` }}>
          <Tex tex={tex} size={size} color={color} />
        </div>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; rot?: number; pulse?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, rot = 0, pulse, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const bump = pulse === undefined ? 0 : Math.max(0, Math.sin(((f - pulse) / 26) * Math.PI)) * (f >= pulse && f < pulse + 26 ? 1 : 0);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) rotate(${rot}deg) scale(${1 + 0.28 * bump})`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.25, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; size?: number; color?: string; border?: string; children: React.ReactNode }> = ({ x, y, w, start, end = INF, size = 48, color = C.ink, border, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '20px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.28, color, border: border ? `5px solid ${border}` : 'none', boxShadow: '0 6px 22px rgba(30,40,80,0.09)', ...fadeUp(f, start), opacity: ease(f, start, 12) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 9, borderRadius: 5, background: RED }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; end?: number }> = ({ x, y, value, start, end = INF }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CheckMark: React.FC<{ x: number; y: number; start: number; color?: string; size?: number }> = ({ x, y, start, color = C.green, size = 70 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={color} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const bumpAt = (f: number, p: number) => (f >= p && f < p + 26 ? Math.max(0, Math.sin(((f - p) / 26) * Math.PI)) : 0);
const oo = (f: number, start: number, end: number) => ease(f, start, 10) * (1 - ease(f, end - 7, 7));

// ---------- trapezoid geometry (isosceles; corners A bottom-left, B bottom-right, C top-right, D top-left) ----------
type FP = { cx: number; yb: number; wb: number; wt: number; h: number; ct: number };
type Pt = [number, number];
const geo = (p: FP) => {
  const yt = p.yb - p.h;
  const cy = yt + p.ct;
  const cw = p.wt + ((p.wb - p.wt) * p.ct) / p.h;
  const ey = yt - (p.wt * p.h) / (p.wb - p.wt);
  return {
    yt, cy, cw, ey,
    D: [p.cx - p.wt / 2, yt] as Pt, C: [p.cx + p.wt / 2, yt] as Pt,
    A: [p.cx - p.wb / 2, p.yb] as Pt, B: [p.cx + p.wb / 2, p.yb] as Pt,
    P: [p.cx - cw / 2, cy] as Pt, Q: [p.cx + cw / 2, cy] as Pt, E: [p.cx, ey] as Pt,
  };
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpFP = (a: FP, b: FP, t: number): FP => ({ cx: lerp(a.cx, b.cx, t), yb: lerp(a.yb, b.yb, t), wb: lerp(a.wb, b.wb, t), wt: lerp(a.wt, b.wt, t), h: lerp(a.h, b.h, t), ct: lerp(a.ct, b.ct, t) });
// OFF-SCALE figures (proportions from the brief: top 140, bottom 260, cut 175 at 44.6 of 153 -> reads 8.75 / 11.44 / ...)
const off = (k: number, cx: number, yb: number): FP => ({ cx, yb, wb: 260 * k, wt: 140 * k, h: 153 * k, ct: 44.6 * k });
const offV = (k: number, cx: number, yb: number): FP => ({ cx, yb, wb: 260 * k, wt: 150 * k, h: 153 * k, ct: 125.2 * k });
// TRUE-scale figures (apex E at (cx, ey), u px per unit)
const tru = (u: number, cx: number, ey: number): FP => ({ cx, yb: ey + 17 * u, wb: 17 * u, wt: 7 * u, h: 10 * u, ct: 6 * u });
const truV = (u: number, cx: number, ey: number): FP => ({ cx, yb: ey + 11 * u, wb: 11 * u, wt: 5 * u, h: 6 * u, ct: 2 * u });
const pts = (a: Pt[]) => a.map((p) => `${p[0]},${p[1]}`).join(' ');

const TOPF = 'rgba(12, 194, 129, 0.22)';
const BOTF = 'rgba(245, 159, 10, 0.22)';

/** The trapezoid: two tinted pieces, outline, optional cut line. */
const Trap: React.FC<{ fp: FP; top?: string; bot?: string; stroke?: string; sw?: number; cut?: string | null; cutW?: number; dash?: string; op?: number; cutOp?: number }> = ({
  fp, top, bot, stroke = '#3b4256', sw = 6, cut = '#3b4256', cutW = 6, dash = '16 11', op = 1, cutOp = 1,
}) => {
  const g = geo(fp);
  return (
    <Stage>
      <g opacity={op}>
        {top && <polygon points={pts([g.D, g.C, g.Q, g.P])} fill={top} />}
        {bot && <polygon points={pts([g.P, g.Q, g.B, g.A])} fill={bot} />}
        <polygon points={pts([g.D, g.C, g.B, g.A])} fill="none" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
        {cut && <line x1={g.P[0]} y1={g.P[1]} x2={g.Q[0]} y2={g.Q[1]} stroke={cut} strokeWidth={cutW} strokeDasharray={dash} strokeLinecap="round" opacity={cutOp} />}
      </g>
    </Stage>
  );
};

/** Vertex letters A B C D outside the corners. */
const Corners: React.FC<{ fp: FP; start?: number; end?: number; size?: number }> = ({ fp, start = 0, end = INF, size = 46 }) => {
  const g = geo(fp);
  const L = (t: string, x: number, y: number) => <Label x={x} y={y} start={start} end={end} size={size} color={C.muted} weight={900}>{t}</Label>;
  return (
    <>
      {L('A', g.A[0] - 34, g.A[1] - 30)}
      {L('B', g.B[0] + 34, g.B[1] - 30)}
      {L('C', g.C[0] + 34, g.C[1] - 56)}
      {L('D', g.D[0] - 34, g.D[1] - 56)}
    </>
  );
};

type LabSpec = { s: number; pulse?: number; text?: string; color?: string };
/** Side labels. 'top': 7 above DC, 17 below AB, x above the cut (inside the top piece). 'right': outside the right end of each segment. */
const FLabels: React.FC<{ fp: FP; mode: 'top' | 'right'; t?: LabSpec; b?: LabSpec; x?: LabSpec; size?: number; end?: number; xs?: number }> = ({ fp, mode, t, b, x, size = 52, end = INF, xs }) => {
  const g = geo(fp);
  const h = size * 1.25;
  const xsz = xs ?? size;
  const one = (k: string, s: LabSpec | undefined, def: string, col: string, px: number, py: number, sz: number) =>
    s ? (
      <Label key={k} x={px} y={py} start={s.s} end={end} size={sz} color={s.color ?? col} weight={900} pulse={s.pulse} center={mode === 'top'}>{s.text ?? def}</Label>
    ) : null;
  if (mode === 'top') {
    return (
      <>
        {one('t', t, '7', GRN, fp.cx, g.yt - h - 8, size)}
        {one('b', b, '17', BLU, fp.cx, fp.yb + 10, size)}
        {one('x', x, 'x', AMB, fp.cx, g.cy - xsz * 1.25 - 6, xsz)}
      </>
    );
  }
  return (
    <>
      {one('t', t, '7', GRN, g.C[0] + 26, g.yt - h / 2, size)}
      {one('b', b, '17', BLU, g.B[0] + 26, fp.yb - h / 2, size)}
      {one('x', x, 'x', AMB, g.Q[0] + 26, g.cy - h / 2, xsz)}
    </>
  );
};

// ---------- triangle tile grid (apex E at (cx, ey), u px per tile, N rows) ----------
const Band: React.FC<{ cx: number; ey: number; u: number; y1: number; y2: number; fill: string; start: number; end?: number; op?: number; dur?: number }> = ({ cx, ey, u, y1, y2, fill, start, end = INF, op = 1, dur = 14 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, dur) * (1 - ease(f, end - 8, 8)) * op;
  return (
    <Stage>
      <polygon points={pts([[cx - (y1 * u) / 2, ey + y1 * u], [cx + (y1 * u) / 2, ey + y1 * u], [cx + (y2 * u) / 2, ey + y2 * u], [cx - (y2 * u) / 2, ey + y2 * u]])} fill={fill} opacity={o} />
    </Stage>
  );
};
const TGrid: React.FC<{ cx: number; ey: number; u: number; N: number; start: number; end?: number; op?: number; dur?: number; color?: string; w?: number }> = ({ cx, ey, u, N, start, end = INF, op = 1, dur = 40, color = '#8a93a8', w = 2 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur) * (1 - ease(f, end - 8, 8)) * op;
  const X = (i: number) => cx + i * u;
  const Y = (y: number) => ey + y * u;
  return (
    <Stage>
      <g opacity={p} stroke={color} strokeWidth={w} strokeLinecap="round">
        {range(N).map((k) => {
          const y = k + 1;
          return <line key={`h${k}`} x1={X(-y / 2)} y1={Y(y)} x2={X(y / 2)} y2={Y(y)} />;
        })}
        {range(N + 1).map((i) => (
          <g key={`d${i}`}>
            <line x1={X(-N / 2 + i)} y1={Y(N)} x2={X(i / 2)} y2={Y(i)} />
            <line x1={X(-N / 2 + i)} y1={Y(N)} x2={X(-(N - i) / 2)} y2={Y(N - i)} />
          </g>
        ))}
      </g>
    </Stage>
  );
};
const Tri: React.FC<{ a: Pt; b: Pt; c: Pt; color: string; w?: number; start: number; end?: number; dash?: string }> = ({ a, b, c, color, w = 9, start, end = INF, dash }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <Stage>
      <polygon points={pts([a, b, c])} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash} opacity={ease(f, start, 12) * (1 - ease(f, end - 7, 7))} />
    </Stage>
  );
};
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; start: number; end?: number; dash?: string; dur?: number }> = ({ a, b, color, w = 6, start, end = INF, dash, dur = 18 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return (
    <Stage>
      <line x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], p)} y2={lerp(a[1], b[1], p)} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={1 - ease(f, end - 7, 7)} />
    </Stage>
  );
};
/** Two small chevrons: "these are parallel". */
const Par: React.FC<{ x: number; y: number; start: number; end?: number; color?: string }> = ({ x, y, start, end = INF, color = '#3b4256' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <Stage>
      <g opacity={ease(f, start, 10) * (1 - ease(f, end - 7, 7))} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={`M${x - 14},${y - 14} L${x - 2},${y} L${x - 14},${y + 14}`} />
        <path d={`M${x + 4},${y - 14} L${x + 16},${y} L${x + 4},${y + 14}`} />
      </g>
    </Stage>
  );
};

/** Base-n triangle of n*n unit tiles; tile numbers pop one by one from `count`. */
const MiniTri: React.FC<{ x: number; yb: number; s: number; n: number; start: number; end?: number; count?: number; gap?: number; color: string; fill: string }> = ({ x, yb, s, n, start, end = INF, count = INF, gap = 7, color, fill }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 12) * (1 - ease(f, end - 8, 8));
  const top = yb - n * s;
  const tiles: { poly: Pt[]; c: Pt }[] = [];
  for (let k = 1; k <= n; k++) {
    for (let j = 0; j < k; j++) {
      const ax = x + (j - (k - 1) / 2) * s;
      tiles.push({ poly: [[ax, top + (k - 1) * s], [ax - s / 2, top + k * s], [ax + s / 2, top + k * s]], c: [ax, top + ((3 * k - 1) * s) / 3] });
      if (j < k - 1) {
        const dx = x + (j + 1 - (k - 1) / 2 - 0.5) * s;
        tiles.push({ poly: [[dx - s / 2, top + (k - 1) * s], [dx + s / 2, top + (k - 1) * s], [dx, top + k * s]], c: [dx, top + ((3 * k - 2) * s) / 3] });
      }
    }
  }
  return (
    <>
      <Stage>
        <g opacity={o}>
          {tiles.map((t, i) => (
            <polygon key={i} points={pts(t.poly)} fill={f >= count + i * gap ? fill : '#fff'} stroke={color} strokeWidth={4} strokeLinejoin="round" />
          ))}
        </g>
      </Stage>
      {tiles.map((t, i) => {
        const st = count + i * gap;
        if (f < st) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: t.c[0] - 30, top: t.c[1] - 26, width: 60, textAlign: 'center', fontSize: 44, fontWeight: 900, color, transform: `scale(${0.6 + 0.4 * Math.min(pop(f, st), 1.15)})`, opacity: o }}>
            {i + 1}
          </div>
        );
      })}
    </>
  );
};

// ---------- question card, choices ----------
const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number }> = ({ x = 70, y = 150, w = 1000, size = 42 }) => (
  <Card x={x} y={y} w={w} start={0} size={size} color={C.ink}>
    <span style={{ fontWeight: 600 }}>
      In trapezoid <b>ABCD</b>, <b style={{ whiteSpace: 'nowrap' }}>AB = 17</b> is parallel to <b style={{ whiteSpace: 'nowrap' }}>DC = 7</b>. A segment of length <b>x</b>, parallel to <b>AB</b>, cuts the trapezoid into two parts of equal area. What is <b>x</b>?
    </span>
  </Card>
);
const CH = ['10', '12', '13', '14', '15'];
const ChoiceRow: React.FC<{ x: number; y: number; lit?: number[]; red?: Record<number, number>; win?: number; winAt?: number; size?: number; gap?: number; showAt?: number }> = ({ x, y, lit = [], red = {}, win, winAt = INF, size = 48, gap = 18, showAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: ease(f, showAt, 10) }}>
      {CH.map((c, i) => {
        const b = lit[i] !== undefined ? bumpAt(f, lit[i]) : 0;
        const w = win === i && f >= winAt;
        const r = red[i] !== undefined && f >= red[i];
        return (
          <div key={i} style={{ background: w ? C.green : r ? RED : C.card, color: w || r ? '#fff' : C.ink, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: w ? '0 8px 26px rgba(33,196,93,0.45)' : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.16 * b})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: w || r ? '#fff' : C.muted, fontSize: size * 0.68, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** Pause-card countdown shrunk to fit beside the figure. */
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={880} size={40} />
    <ChoiceRow x={70} y={440} />
    <Trap fp={off(1.5, 1170, 650)} top={TOPF} bot={BOTF} />
    <Corners fp={off(1.5, 1170, 650)} size={40} />
    <FLabels fp={off(1.5, 1170, 650)} mode="top" t={{ s: 0 }} b={{ s: 0 }} x={{ s: 0 }} size={46} xs={40} />
    <Countdown scene={scene} seconds={5} x={1650} y={480} tick={TICK} />
  </>
);

// ---------- row positions for the right-hand panels ----------
const PX = 1000;
const ROWS = [180, 262, 344, 426, 508, 590, 672];
const SOFT_G = 'rgba(12, 194, 129, 0.34)';
const SOFT_V = 'rgba(123, 97, 255, 0.30)';
const SOFT_A = 'rgba(245, 159, 10, 0.30)';
const SOFT_B = 'rgba(60, 131, 246, 0.20)';
const SOFT_R = 'rgba(239, 67, 67, 0.26)';

// ---------- Intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sA = wf(scene, 0, 'stretch', 0), sB = wf(scene, 0, 'or squash', 0), sC = wf(scene, 0, 'the equal', 0);
  const io = Easing.inOut(Easing.quad);
  const s = interpolate(f, [0, sA, sB, sC, sC + 34], [1, 1, 1.7, 0.65, 1], { ...cl, easing: io });
  const k = 2.2, cx = 760, yb = 735;
  const fp: FP = { cx, yb, wb: 260 * k, wt: 140 * k, h: 153 * k * s, ct: 44.6 * k * s };
  const g = geo(fp);
  const t1 = wf(scene, 0, 'keeps the', 0);
  return (
    <>
      <Trap fp={fp} top={TOPF} bot={BOTF} />
      <Corners fp={fp} />
      <FLabels fp={fp} mode="top" t={{ s: 0 }} b={{ s: 0 }} x={{ s: 0 }} size={54} />
      <Stage>
        <g opacity={ease(f, t1 - 10, 10)} stroke={C.violet} strokeWidth={6} strokeDasharray="4 12" strokeLinecap="round">
          <line x1={g.Q[0] + 8} y1={g.Q[1]} x2={cx + 340} y2={g.Q[1]} />
        </g>
      </Stage>
      <Chip x={cx + 345} y={g.cy - 36} start={t1 - 8} color={VIO} soft size={50}>same length</Chip>
    </>
  );
};

// ---------- Question ----------
const QFP = off(2.0, 1500, 560);
const Question: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const f = useCurrentFrame();
  const tint = ease(f, w(1, 'cuts the'), 20);
  return (
    <>
      <QCard w={1000} size={42} />
      <ChoiceRow x={70} y={470} lit={['ten,', 'twelve,', 'thirteen,', 'fourteen,', 'fifteen'].map((p) => w(2, p, 0))} />
      <Trap fp={QFP} top={`rgba(12, 194, 129, ${0.22 * tint})`} bot={`rgba(245, 159, 10, ${0.22 * tint})`} />
      <Corners fp={QFP} />
      <FLabels fp={QFP} mode="top" t={{ s: 0, pulse: w(0, 'which is seven', 0) }} b={{ s: 0, pulse: w(0, 'seventeen', 0) }} x={{ s: 0, pulse: w(1, 'a segment', 0) }} size={52} />
      {/* dashed cut pulse */}
      <Stage>
        <line x1={geo(QFP).P[0]} y1={geo(QFP).P[1]} x2={geo(QFP).Q[0]} y2={geo(QFP).Q[1]} stroke={VIO} strokeWidth={10} strokeLinecap="round" strokeDasharray="16 11" opacity={bumpAt(f, w(1, 'a segment', 0))} />
      </Stage>
    </>
  );
};

// ---------- Asked ----------
const AFP = off(2.3, 620, 700);
const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  return (
    <>
      <Trap fp={AFP} top={TOPF} bot={BOTF} />
      <Corners fp={AFP} />
      <FLabels fp={AFP} mode="top" t={{ s: 0 }} b={{ s: 0 }} x={{ s: 0 }} size={54} />
      <Chip x={1030} y={260} start={w(1, 'both pieces')} color={GRN} soft size={54}>Top area = Bottom area</Chip>
      <Chip x={1030} y={390} start={w(1, 'we want x')} color={AMB} soft size={54}>x = ?</Chip>
      <Chip x={1030} y={520} start={w(1, 'careful')} color={RED} size={54}>NOT to scale</Chip>
    </>
  );
};

// ---------- Sol 1: extend to E ----------
const FT = tru(32, 560, 215);
const gT = geo(FT);
const FP_PAUSE = off(1.5, 1170, 650);
const Sol1Extend: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, o = 4) => wf(scene, i, p, o);
  const m0 = w(0, 'redrawn', 0);
  const fp = lerpFP(FP_PAUSE, FT, ease(f, m0, 36));
  const g = geo(fp);
  const tE = w(1, 'stretch', 0);
  const tEl = w(1, 'call that point', 0);
  const [tA, tB, tC] = [w(2, 'seven,', 0), w(2, 'x,', 0), w(2, 'seventeen', 0)];
  const tP = w(2, 'parallel', 0);
  return (
    <>
      <Trap fp={fp} top={TOPF} bot={BOTF} />
      <Corners fp={fp} size={42} end={tE} />
      <FLabels fp={fp} mode="top" t={{ s: 0 }} b={{ s: 0 }} x={{ s: 0 }} size={50} end={tE} />
      <FLabels fp={fp} mode="right" t={{ s: tE }} b={{ s: tE }} x={{ s: tE }} size={50} />
      <Seg a={gT.D} b={gT.E} color="#6b7385" w={6} dash="12 10" start={tE} dur={40} />
      <Seg a={gT.C} b={gT.E} color="#6b7385" w={6} dash="12 10" start={tE} dur={40} />
      <Label x={gT.E[0]} y={gT.E[1] - 76} start={tEl} size={56} color={C.ink} weight={900} pulse={w(2, 'from e', 0)}>E</Label>
      <Tri a={gT.E} b={gT.D} c={gT.C} color={GRN} start={tA} />
      <Tri a={gT.E} b={gT.P} c={gT.Q} color={VIO} start={tB} />
      <Tri a={gT.E} b={gT.A} c={gT.B} color={BLU} start={tC} />
      <Par x={FT.cx} y={gT.yt} start={tP} />
      <Par x={FT.cx} y={gT.cy} start={tP} />
      <Par x={FT.cx} y={FT.yb} start={tP} />
      <Card x={1000} y={200} w={820} start={w(2, 'from e', 0)} size={52}>3 triangles, same shape</Card>
      <Chip x={1000} y={340} start={tA} color={GRN} soft size={52}>base 7</Chip>
      <Chip x={1000} y={440} start={tB} color={VIO} soft size={52}>base x</Chip>
      <Chip x={1000} y={540} start={tC} color={BLU} soft size={52}>base 17</Chip>
    </>
  );
};

// ---------- Sol 1: count tiles ----------
const GU = 32;
const bandsAfter = (start: number) => (
  <>
    <Band cx={FT.cx} ey={gT.E[1]} u={GU} y1={0} y2={7} fill={SOFT_G} start={start} />
    <Band cx={FT.cx} ey={gT.E[1]} u={GU} y1={7} y2={13} fill={SOFT_V} start={start} />
    <Band cx={FT.cx} ey={gT.E[1]} u={GU} y1={13} y2={17} fill={SOFT_A} start={start} />
  </>
);
/** The triangle EAB with the dark outline + DC line + cut line (to scale). */
const BigFig: React.FC<{ start?: number; cutColor?: string; cutW?: number; xlab?: LabSpec; trapStart?: number }> = ({ start = 0, cutColor = '#3b4256', cutW = 6, xlab = { s: 0 } }) => (
  <>
    <Tri a={gT.E} b={gT.A} c={gT.B} color="#3b4256" w={6} start={start} />
    <Seg a={gT.D} b={gT.C} color="#3b4256" w={7} start={start} dur={1} />
    <Seg a={gT.P} b={gT.Q} color={cutColor} w={cutW} dash="14 9" start={start} dur={1} />
    <FLabels fp={FT} mode="right" t={{ s: 0 }} b={{ s: 0 }} x={xlab} size={50} />
  </>
);
const Sol1Tiles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, o = 4) => wf(scene, i, p, o);
  const rr = (k: number) => ROWS[k];
  const tg = w(0, 'cut the big', 0);
  const t1 = w(1, 'a triangle', 0);
  const c2 = w(1, 'holds four', 6);
  const c3 = w(1, 'holds nine', 6);
  const tBase = w(2, 'base times base', 0);
  const tTiles = w(2, 'two hundred', 0);
  const tTri = w(3, 'the little', 0);
  const tTrap = w(4, 'so the', 0);
  const tHalf = w(5, 'each part', 0);
  const tTags = w(5, 'one hundred', 0);
  const e0 = GU * 0.5;
  return (
    <>
      <TGrid cx={FT.cx} ey={gT.E[1]} u={GU} N={17} start={tg} dur={50} />
      <BigFig />
      <Label x={gT.E[0]} y={gT.E[1] - 76} start={0} size={56} color={C.ink} weight={900}>E</Label>
      {/* one tile at E glows */}
      <Stage>
        <polygon points={pts([gT.E, [gT.E[0] - e0, gT.E[1] + GU], [gT.E[0] + e0, gT.E[1] + GU]])} fill={AMB} stroke={AMB} strokeWidth={5} opacity={ease(f, w(0, 'with base one', 0), 10) * (1 - 0.5 * ease(f, tBase, 20)) * (0.75 + 0.25 * Math.sin(f / 5))} />
      </Stage>
      <Label x={gT.E[0] + 90} y={gT.E[1] - 12} start={w(0, 'with base one', 0)} end={tBase} size={50} color={AMB} weight={900} center={false}>base 1</Label>
      {/* L1: tile counting panel */}
      <MiniTri x={1130} yb={600} s={96} n={2} start={t1} end={tBase} count={c2} color={VIO} fill="rgba(123,97,255,0.18)" />
      <MiniTri x={1500} yb={600} s={96} n={3} start={w(1, 'base three', 0)} end={tBase} count={c3} gap={6} color={BLU} fill="rgba(60,131,246,0.18)" />
      <Label x={1130} y={620} start={t1} end={tBase} size={52} color={VIO} weight={900}>base 2</Label>
      <Label x={1500} y={620} start={w(1, 'base three', 0)} end={tBase} size={52} color={BLU} weight={900}>base 3</Label>
      <Label x={1130} y={700} start={c2 + 30} end={tBase} size={58} color={VIO} weight={900}>4 tiles</Label>
      <Label x={1500} y={700} start={c3 + 56} end={tBase} size={58} color={BLU} weight={900}>9 tiles</Label>
      {/* rows */}
      <Build x={PX} y={rr(0)} parts={[[T`2\times 2`, tBase], [T`=\ 4`, tBase + 8]]} />
      <Build x={PX} y={rr(1)} parts={[[T`3\times 3`, tBase + 10], [T`=\ 9`, tBase + 18]]} />
      <Build x={PX} y={rr(2)} parts={[[T`17\times 17`, w(2, 'seventeen times', 0)], [T`=\ 289`, tTiles]]} />
      <Band cx={FT.cx} ey={gT.E[1]} u={GU} y1={0} y2={17} fill={SOFT_B} start={tTiles} end={tTiles + 70} />
      <Band cx={FT.cx} ey={gT.E[1]} u={GU} y1={0} y2={7} fill={SOFT_G} start={tTri} />
      <Build x={PX} y={rr(3)} color={GRN} parts={[[T`7\times 7`, w(3, 'seven times', 0)], [T`=\ 49`, w(3, 'forty-nine', 0)]]} />
      <Band cx={FT.cx} ey={gT.E[1]} u={GU} y1={7} y2={17} fill={SOFT_B} start={tTrap} end={tHalf + 4} />
      <Build x={PX} y={rr(4)} parts={[[T`289-49`, w(4, 'two hundred eighty', 0)], [T`=\ 240`, w(4, "that's two", 0)]]} />
      <Band cx={FT.cx} ey={gT.E[1]} u={GU} y1={7} y2={13} fill={SOFT_V} start={tHalf} />
      <Band cx={FT.cx} ey={gT.E[1]} u={GU} y1={13} y2={17} fill={SOFT_A} start={tHalf} />
      <Build x={PX} y={rr(5)} parts={[[T`240\div 2`, tHalf], [T`=\ 120`, tTags]]} />
      <Chip x={FT.cx} y={gT.E[1] + 10 * GU - 34} center start={tTags} color={VIO} soft size={50}>120</Chip>
      <Chip x={FT.cx} y={gT.E[1] + 15.5 * GU - 34} center start={tTags + 6} color={AMB} soft size={50}>120</Chip>
    </>
  );
};

// ---------- Sol 1: solve ----------
const Sol1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, o = 4) => wf(scene, i, p, o);
  const tRev = segStart(scene, 2, 0);
  const tC = segStart(scene, 2, 2, 0);
  const tAdd = w(0, 'plus', 0);
  const t169 = w(0, 'one hundred sixty', 0);
  const tBot = w(3, 'check the bottom', 0);
  const tEq = w(3, 'is one hundred twenty', 0);
  const won = f >= tRev;
  return (
    <>
      <TGrid cx={FT.cx} ey={gT.E[1]} u={GU} N={17} start={0} dur={1} />
      <Band cx={FT.cx} ey={gT.E[1]} u={GU} y1={0} y2={7} fill={SOFT_G} start={0} dur={1} />
      <Band cx={FT.cx} ey={gT.E[1]} u={GU} y1={13} y2={17} fill="rgba(245, 159, 10, 0.12)" start={0} dur={1} end={tBot} />
      <Band cx={FT.cx} ey={gT.E[1]} u={GU} y1={7} y2={13} fill="rgba(123, 97, 255, 0.12)" start={0} dur={1} />
      <Band cx={FT.cx} ey={gT.E[1]} u={GU} y1={7} y2={13} fill="rgba(123, 97, 255, 0.34)" start={tAdd - 6} />
      <Band cx={FT.cx} ey={gT.E[1]} u={GU} y1={13} y2={17} fill="rgba(245, 159, 10, 0.42)" start={tBot} />
      <BigFig cutColor={won ? C.green : '#3b4256'} cutW={won ? 9 : 6} xlab={{ s: 0, text: won ? '13' : 'x', color: won ? C.green : AMB }} />
      <Chip x={FT.cx} y={gT.E[1] + 3.5 * GU - 34} center start={w(0, 'the triangle', 0)} color={GRN} soft size={50}>49</Chip>
      <Chip x={FT.cx} y={gT.E[1] + 10 * GU - 34} center start={tAdd} color={VIO} soft size={50}>120</Chip>
      <Chip x={FT.cx} y={gT.E[1] + 15.5 * GU - 34} center start={tEq} color={AMB} soft size={50}>120</Chip>
      <Build x={PX} y={ROWS[0]} parts={[[T`49`, w(0, 'the triangle', 0)], [T`+\ 120`, tAdd], [T`=\ 169`, t169]]} />
      <Build x={PX} y={ROWS[1]} parts={[[T`x\times x`, w(1, 'so which', 0)], [T`=\ 169`, w(1, 'makes', 0)]]} />
      <Eq x={PX} y={ROWS[2]} start={w(1, 'makes', 0)} end={tRev} tex={T`x=\ ?`} color={AMB} />
      <Eq x={PX} y={ROWS[2]} start={tRev} tex={T`x=13`} color={C.green} size={70} />
      <Build x={PX} y={ROWS[3]} color={GRN} parts={[[T`13\times 13`, tRev + 10], [T`=\ 169`, tRev + 22]]} />
      <Confetti x={1700} y={330} start={tRev - 4} seed={19} />
      <Badge x={1700} y={330} value="13" start={tRev + 4} />
      <Build x={PX} y={ROWS[4] + 10} parts={[[T`289-169`, tBot + 10], [T`=\ 120`, tEq]]} />
      <Build x={PX} y={ROWS[5] + 10} parts={[[T`120=120`, tEq + 14]]} color={C.green} />
      <CheckMark x={1400} y={ROWS[5] + 14} start={tEq + 26} size={64} />
      <ChoiceRow x={PX} y={730} win={2} winAt={tC} showAt={tC - 4} />
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---------- Solution 2: heights and widths ----------
const Sw: React.FC<{ x: number; y: number; stages: [number, string][]; size?: number; color?: string; end?: number }> = ({ x, y, stages, size = 54, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < stages[0][0] || f >= end) return null;
  let tex = stages[0][1];
  for (const [s, t] of stages) if (f >= s) tex = t;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, stages[0][0], 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, stages[0][0], 12)) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const F2 = tru(27, 300, 221);
const g2 = geo(F2);
const PX2 = 1100;
const RED_X = (s: string) => T`\textcolor{#ef4343}{\cancel{${s}}}`;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, o = 4) => wf(scene, i, p, o);
  const BX = 575;
  const tH = w(1, 'so each', 0);
  const tNo = w(7, 'no height', 0);
  const tClear = w(7, 'look', 0) - 2;
  const tM = w(4, 'multiply out', 0);
  const L3 = (gc_: boolean, hc: boolean) => {
    const g = gc_ ? RED_X('g') : 'g';
    const h = hc ? RED_X('2') : '2';
    return T`\begin{aligned}&\dfrac{7+x}{${h}}\cdot ${g}(x-7)\\ =\ &\dfrac{x+17}{${h}}\cdot ${g}(17-x)\end{aligned}`;
  };
  const L4a = T`\begin{aligned}&x^2-7x+7x-49\\ =\ &289-17x+17x-x^2\end{aligned}`;
  const L4c = T`\begin{aligned}&x^2${RED_X('-7x')}${RED_X('+7x')}-49\\ =\ &289${RED_X('-17x')}${RED_X('+17x')}-x^2\end{aligned}`;
  const bracket = (y1: number, y2: number, start: number, color: string) => (
    <Stage>
      <g opacity={ease(f, start, 10) * (1 - ease(f, tNo + 10, 14))} stroke={color} strokeWidth={7} strokeLinecap="round" fill="none">
        <path d={`M${BX - 14},${y1 + 3} L${BX},${y1 + 3} L${BX},${y2 - 3} L${BX - 14},${y2 - 3}`} />
      </g>
    </Stage>
  );
  return (
    <>
      <Trap fp={F2} top={TOPF} bot={BOTF} />
      <FLabels fp={F2} mode="top" t={{ s: w(0, 'from seven', 0) }} b={{ s: w(0, 'to seventeen', 0) }} size={50} />
      <Label x={F2.cx + g2.cw / 2 + 36} y={g2.cy - 31} start={w(0, 'to x,', 0)} size={50} color={AMB} weight={900} center={false}>x</Label>
      <Label x={F2.cx} y={g2.yt + 12} start={w(0, 'then from', 0)} size={48} color={GRN} weight={900} w={300}>x − 7</Label>
      <Label x={F2.cx} y={g2.cy + 22} start={w(0, 'to seventeen', 0)} size={48} color="#c47f00" weight={900} w={300}>17 − x</Label>
      {bracket(g2.yt, g2.cy, tH, GRN)}
      {bracket(g2.cy, F2.yb, tH + 12, '#c47f00')}
      <Eq x={BX + 22} y={(g2.yt + g2.cy) / 2 - 36} start={tH} end={tNo + 24} tex={T`h_{\text{top}}=g(x-7)`} size={48} color={GRN} />
      <Eq x={BX + 22} y={(g2.cy + F2.yb) / 2 - 36} start={tH + 14} end={tNo + 24} tex={T`h_{\text{bottom}}=g(17-x)`} size={48} color="#c47f00" />
      {/* right column */}
      <Card x={PX2} y={150} w={780} start={w(2, 'and a trapezoid', 0)} end={tM} size={50}>
        <Tex tex={T`\text{Area}=\dfrac{a+b}{2}\times h`} size={52} />
      </Card>
      <Sw x={PX2} y={348} end={tM} size={54} stages={[[w(3, 'set the', 0), L3(false, false)], [w(3, 'the g and', 0), L3(true, false)], [w(3, 'the halves', 0), L3(true, true)]]} />
      <Sw x={PX2} y={190} end={tClear} size={54} stages={[[w(4, 'multiply out', 0), L4a], [w(4, 'the middle terms', 0), L4c]]} />
      <Eq x={PX2} y={380} start={w(4, 'leaving', 0)} end={tClear} tex={T`x^2-49=289-x^2`} size={60} />
      <Eq x={PX2} y={470} start={w(5, 'add x squared', 0)} end={tClear} tex={T`+\,x^2\ \ +\,49\ \text{ on both sides}`} size={50} color={VIO} />
      <Build x={PX2} y={550} end={tClear} parts={[[T`2x^2=338`, w(5, 'two x squared', 0)], [T`(289+49)`, w(5, 'three hundred', 0)]]} gap={40} size={58} />
      <Build x={PX2} y={640} end={tClear} parts={[[T`x^2=169`, w(6, 'so x squared', 0)], [gc(T`x=13`), w(6, 'and x is', 0)]]} gap={50} size={62} />
      <Card x={PX2} y={230} w={780} start={tClear + 6} size={50} border={GRN}>
        <Tex tex={T`169=\dfrac{49+289}{2}`} size={60} />
        <div style={{ height: 22 }} />
        <Tex tex={T`=\dfrac{7^2+17^2}{2}`} size={50} />
        <div style={{ height: 14 }} />
      </Card>
      <Chip x={PX2} y={680} start={w(8, 'when you want', 0)} color={VIO} size={50}>One equation, any trapezoid</Chip>
    </>
  );
};

// ---------- Traps ----------
const cutXY = (c: number) => ({ y: gT.E[1] + c * GU, x1: FT.cx - (c * GU) / 2, x2: FT.cx + (c * GU) / 2 });
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, o = 4) => wf(scene, i, p, o);
  const tA = w(4, 'that cut', 0);
  const tS = w(5, 'both cuts', 0);
  const t14 = at(scene, 6, 0);
  const tF = w(8, 'fifteen squared', 0);
  const c = interpolate(f, [0, tA - 1, tA + 8, tS, tS + 44, tF, tF + 14], [12, 12, 10, 10, 14, 14, 15], { ...cl, easing: Easing.inOut(Easing.quad) });
  const cy = cutXY(c);
  const win = (a: number, b: number) => f >= a && f < b;
  const lab = (txt: string, a: number, b: number) => (
    <Label x={cy.x2 + 26} y={cy.y - 32} start={a} end={b} size={52} color={RED} weight={900} center={false}>{txt}</Label>
  );
  const tag = (txt: string, mid: number, col: string, a: number, b = INF) => (
    <Chip x={FT.cx} y={gT.E[1] + mid * GU - 34} center start={a} end={b} color={col} soft size={50}>{txt}</Chip>
  );
  const tB1 = w(1, 'minus', 0);
  return (
    <>
      <TGrid cx={FT.cx} ey={gT.E[1]} u={GU} N={17} start={0} dur={1} />
      {/* bands per trap */}
      <Band cx={FT.cx} ey={gT.E[1]} u={GU} y1={0} y2={7} fill={SOFT_G} start={tB1} end={tA} />
      <Band cx={FT.cx} ey={gT.E[1]} u={GU} y1={7} y2={12} fill={SOFT_R} start={tB1 + 6} end={tA} />
      <Band cx={FT.cx} ey={gT.E[1]} u={GU} y1={12} y2={17} fill={SOFT_A} start={w(2, 'the bottom', 0)} end={tA} />
      <Band cx={FT.cx} ey={gT.E[1]} u={GU} y1={0} y2={7} fill={SOFT_G} start={t14} />
      <Band cx={FT.cx} ey={gT.E[1]} u={GU} y1={7} y2={14} fill={SOFT_R} start={t14 + 6} end={tF} />
      <Band cx={FT.cx} ey={gT.E[1]} u={GU} y1={14} y2={17} fill={SOFT_A} start={w(7, 'the bottom', 0)} end={tF} />
      <Band cx={FT.cx} ey={gT.E[1]} u={GU} y1={7} y2={15} fill={SOFT_R} start={tF} />
      <Band cx={FT.cx} ey={gT.E[1]} u={GU} y1={15} y2={17} fill={SOFT_A} start={w(8, 'and the bottom', 0)} />
      <Tri a={gT.E} b={gT.A} c={gT.B} color="#3b4256" w={6} start={0} />
      <Seg a={gT.D} b={gT.C} color="#3b4256" w={7} start={0} dur={1} />
      <FLabels fp={FT} mode="right" t={{ s: 0 }} b={{ s: 0 }} size={50} />
      {/* ghost 12-line while talking about ten */}
      <Seg a={[cutXY(12).x1, cutXY(12).y]} b={[cutXY(12).x2, cutXY(12).y]} color="#aab2c3" w={5} dash="14 9" start={tA} end={tS + 6} dur={1} />
      {/* the red cut */}
      <Stage>
        <line x1={cy.x1} y1={cy.y} x2={cy.x2} y2={cy.y} stroke={RED} strokeWidth={8} strokeDasharray="14 9" strokeLinecap="round" opacity={ease(f, w(0, 'the middle', 0), 8)} />
      </Stage>
      {lab('12', w(0, 'the middle', 0), tA)}
      {lab('10', tA + 10, tS)}
      {lab('14', t14, tF)}
      {lab('15', tF + 14, INF)}
      {/* trap B */}
      <Build x={PX} y={ROWS[0]} end={tA} parts={[[T`(7+17)\div 2`, w(0, 'seven plus', 0)], [T`=\ 12`, w(0, 'over two', 0)]]} />
      <Build x={PX} y={ROWS[1]} end={tA} parts={[[T`12\times 12`, w(1, 'twelve times', 0)], [T`=\ 144`, w(1, 'one hundred forty-four', 0)]]} />
      <Build x={PX} y={ROWS[2]} end={tA} parts={[[T`144-49`, tB1], [T`=\ 95`, w(1, 'leaves', 0)]]} />
      {tag('95', 9.5, RED, w(1, 'leaves', 0), tA)}
      <Build x={PX} y={ROWS[3]} end={tA} parts={[[T`289-144`, w(2, 'the bottom', 0)], [T`=\ 145`, w(2, 'forty-five', 0)]]} />
      {tag('145', 14.5, AMB, w(2, 'forty-five', 0), tA)}
      <Eq x={PX} y={ROWS[4]} start={w(2, 'not fair', 0)} end={tA} tex={rc(T`95\neq 145`)} />
      <Stage>
        <g opacity={ease(f, w(3, 'the fair cut', 0), 10) * (f < tA ? 1 : 0)} stroke={VIO} strokeWidth={9} strokeLinecap="round" fill="none">
          <path d={`M${FT.cx + 12 * 16 + 130},${cutXY(12).y - 10} V${cutXY(12).y + 110} M${FT.cx + 12 * 16 + 130 - 20},${cutXY(12).y + 88} L${FT.cx + 12 * 16 + 130},${cutXY(12).y + 112} L${FT.cx + 12 * 16 + 130 + 20},${cutXY(12).y + 88}`} />
        </g>
      </Stage>
      <Chip x={PX} y={ROWS[5] + 10} start={w(3, 'the fair cut', 0)} end={tA} color={VIO} soft size={46}>fair cut: lower, longer than 12</Chip>
      {/* trap A */}
      <Build x={PX} y={ROWS[0]} end={tS} parts={[[T`17-7`, w(4, 'seventeen minus', 0)], [T`=\ 10`, w(4, 'that cut', 0)]]} color={RED} />
      {/* traps D, E */}
      <Chip x={PX} y={ROWS[0]} start={tS} end={t14} color={RED} soft size={50}>pushed down too far</Chip>
      <Build x={PX} y={ROWS[0]} parts={[[T`14\times 14`, w(6, 'one hundred ninety', 0)], [T`=\ 196`, w(6, 'minus', 0)]]} />
      <Build x={PX} y={ROWS[1]} parts={[[T`196-49`, w(6, 'minus', 0)], [T`=\ 147`, w(6, 'forty-seven', 0)]]} />
      {tag('147', 10.5, RED, w(6, 'forty-seven', 0), tF)}
      <Build x={PX} y={ROWS[2]} parts={[[T`289-196`, w(7, 'the bottom', 0)], [T`=\ 93`, w(7, 'only', 0)]]} />
      {tag('93', 15.5, AMB, w(7, 'only', 0), tF)}
      <Build x={PX} y={ROWS[3]} parts={[[T`15^2`, tF], [T`=\ 225`, tF + 12]]} />
      <Build x={PX} y={ROWS[4]} parts={[[T`225-49`, w(8, 'the top gets', 0)], [T`=\ 176`, w(8, 'seventy-six', 0)]]} />
      {tag('176', 11, RED, w(8, 'seventy-six', 0))}
      <Build x={PX} y={ROWS[5]} parts={[[T`289-225`, w(8, 'and the bottom', 0)], [T`=\ 64`, w(8, 'sixty-four', 0)]]} />
      {tag('64', 16, AMB, w(8, 'sixty-four', 0))}
      <ChoiceRow x={PX} y={742} red={{ 1: w(0, 'choice b', 0), 0: w(4, 'choice a', 0), 3: w(5, 'fourteen', 0), 4: w(5, 'or fifteen', 0) }} />
    </>
  );
};

// ---------- Variant ----------
const VP1 = offV(2.2, 640, 720);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const tq = w(1, 'one quarter');
  return (
    <>
      <Trap fp={VP1} top={`rgba(12, 194, 129, ${0.22 * ease(f, tq, 20)})`} cut={VIO} cutOp={ease(f, w(1, 'a parallel cut'), 12)} />
      <Corners fp={VP1} />
      <FLabels fp={VP1} mode="top" t={{ s: w(0, 'five'), text: '5' }} b={{ s: w(0, 'eleven'), text: '11' }} x={{ s: w(1, 'how long'), text: '?' }} size={54} />
      <Chip x={1090} y={300} start={tq} color={GRN} soft size={52}>
        ¼ of the area
      </Chip>
    </>
  );
};
const VP2 = offV(1.9, 400, 680);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Trap fp={VP2} top="rgba(12, 194, 129, 0.22)" cut={VIO} />
    <Corners fp={VP2} />
    <FLabels fp={VP2} mode="top" t={{ s: 0, text: '5' }} b={{ s: 0, text: '11' }} x={{ s: 0, text: '?' }} size={50} />
    <Chip x={720} y={290} start={0} color={BLU} soft size={44}>parallel sides 5 and 11</Chip>
    <Chip x={720} y={390} start={0} color={GRN} soft size={44}>top part: ¼ of the area</Chip>
    <Chip x={720} y={490} start={0} color={AMB} soft size={44}>cut = ?</Chip>
    <Countdown scene={scene} seconds={5} x={1660} y={560} tick={TICK} />
  </>
);

const FV = truV(48, 560, 200);
const gV = geo(FV);
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, o = 4) => wf(scene, i, p, o);
  const m0 = w(0, 'count tiles', 0);
  const fp = lerpFP(VP2, FV, ease(f, m0, 36));
  const tG = m0 + 34;
  const tRev = segStart(scene, 4, 0);
  const won = f >= tRev;
  const BU = 48;
  const band = (y1: number, y2: number, fill: string, start: number, end = INF) => <Band cx={FV.cx} ey={gV.E[1]} u={BU} y1={y1} y2={y2} fill={fill} start={start} end={end} />;
  return (
    <>
      <Trap fp={fp} top={won ? 'rgba(12, 194, 129, 0.22)' : 'rgba(12, 194, 129, 0.22)'} cut={won ? C.green : VIO} cutW={won ? 9 : 6} />
      <Seg a={gV.D} b={gV.E} color="#6b7385" w={6} dash="12 10" start={tG} dur={30} />
      <Seg a={gV.C} b={gV.E} color="#6b7385" w={6} dash="12 10" start={tG} dur={30} />
      <TGrid cx={FV.cx} ey={gV.E[1]} u={BU} N={11} start={tG + 20} dur={40} />
      <Label x={gV.E[0]} y={gV.E[1] - 76} start={tG + 10} size={52} color={C.ink} weight={900}>E</Label>
      <FLabels fp={fp} mode="right" t={{ s: 0, text: '5' }} b={{ s: 0, text: '11' }} x={{ s: 0, text: won ? '7' : '?', color: won ? C.green : AMB }} size={50} />
      {band(0, 5, SOFT_G, w(0, 'base five', 0))}
      {band(5, 11, SOFT_B, w(1, 'so the trapezoid', 0), w(2, 'the triangle', 0))}
      {band(5, 7, SOFT_V, w(2, 'the triangle', 0))}
      <Build x={PX} y={ROWS[0]} parts={[[T`11\times 11`, w(0, 'base eleven', 0)], [T`=\ 121`, w(0, 'one hundred twenty', 0)]]} />
      <Build x={PX} y={ROWS[1]} color={GRN} parts={[[T`5\times 5`, w(0, 'base five', 0)], [T`=\ 25`, w(0, 'twenty-five', 0)]]} />
      <Build x={PX} y={ROWS[2]} parts={[[T`121-25`, w(1, 'so the trapezoid', 0)], [T`=\ 96`, w(1, 'ninety-six', 0)]]} />
      <Build x={PX} y={ROWS[3]} parts={[[T`96\div 4`, w(1, 'one quarter', 0)], [T`=\ 24`, w(1, 'twenty-four', 0)]]} />
      <Build x={PX} y={ROWS[4]} color={VIO} parts={[[T`25+24`, w(2, 'twenty-five plus', 0)], [T`=\ 49`, w(2, 'forty-nine', 0)]]} />
      <Build x={PX} y={ROWS[5]} parts={[[T`x\times x`, w(3, 'which base', 0)], [T`=\ 49`, w(3, 'makes', 0)]]} />
      <Eq x={PX} y={ROWS[6]} start={w(3, 'makes', 0)} end={tRev} tex={T`x=\ ?`} color={AMB} />
      <Eq x={PX} y={ROWS[6]} start={tRev} tex={T`x=7`} color={C.green} size={70} />
      <Build x={PX} y={ROWS[6] + 78} color={GRN} parts={[[T`7\times 7`, tRev + 10], [T`=\ 49`, tRev + 22]]} />
      <Confetti x={1700} y={330} start={tRev - 4} seed={23} />
      <Badge x={1700} y={330} value="7" start={tRev + 4} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- Recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const t1 = at(scene, 1, 0);
  return (
    <>
      <TGrid cx={FT.cx} ey={gT.E[1]} u={GU} N={17} start={0} dur={20} />
      <Band cx={FT.cx} ey={gT.E[1]} u={GU} y1={0} y2={7} fill={SOFT_G} start={w(0, 'stretch')} />
      <Band cx={FT.cx} ey={gT.E[1]} u={GU} y1={7} y2={13} fill={SOFT_V} start={w(0, 'stretch') + 8} />
      <Band cx={FT.cx} ey={gT.E[1]} u={GU} y1={13} y2={17} fill={SOFT_A} start={w(0, 'stretch') + 16} />
      <Tri a={gT.E} b={gT.A} c={gT.B} color="#3b4256" w={6} start={0} />
      <Label x={gT.E[0]} y={gT.E[1] - 76} start={0} size={56} color={C.ink} weight={900}>E</Label>
      <Card x={1000} y={260} w={820} start={w(0, 'the big idea')} end={t1} size={54}>Stretch the sides into one triangle. Count area in tiles.</Card>
      <Eq x={1030} y={200} start={w(1, 'three times')} end={at(scene, 2)} tex={T`3\times\text{base}\ \to\ 9\times\text{area}`} size={64} />
      <MiniTri x={1130} yb={620} s={96} n={1} start={w(1, 'grow by')} end={at(scene, 2)} color={VIO} fill="rgba(123,97,255,0.22)" />
      <MiniTri x={1500} yb={620} s={96} n={3} start={w(1, 'three times')} end={at(scene, 2)} color={BLU} fill="rgba(60,131,246,0.22)" />
      <Label x={1130} y={640} start={w(1, 'grow by')} end={at(scene, 2)} size={50} color={VIO} weight={900}>base 1</Label>
      <Label x={1500} y={640} start={w(1, 'three times')} end={at(scene, 2)} size={50} color={BLU} weight={900}>base 3</Label>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next slice!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-extend': Sol1Extend,
  'sol1-tiles': Sol1Tiles,
  'sol1-solve': Sol1Solve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail: the OFF-scale trapezoid, two tinted pieces with "=" on the cut, 7 and 17, "x = ?". No answer, no tiles, no choices.
export const Thumb: React.FC = () => {
  const fp = off(1.9, 330, 400);
  const g = geo(fp);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Equal', 'Halves.', <span key="t" style={{ fontSize: 92 }}>How Long?</span>]}>
      <svg width={660} height={500} viewBox="0 0 660 500">
        <polygon points={pts([g.D, g.C, g.Q, g.P])} fill="rgba(12,194,129,0.35)" />
        <polygon points={pts([g.P, g.Q, g.B, g.A])} fill="rgba(245,159,10,0.32)" />
        <polygon points={pts([g.D, g.C, g.B, g.A])} fill="none" stroke="#3b4256" strokeWidth={9} strokeLinejoin="round" />
        <line x1={g.P[0]} y1={g.P[1]} x2={g.Q[0]} y2={g.Q[1]} stroke={VIO} strokeWidth={9} strokeDasharray="20 12" strokeLinecap="round" />
        <circle cx={fp.cx} cy={g.cy} r={34} fill="#fff" stroke={VIO} strokeWidth={6} />
        <text x={fp.cx} y={g.cy + 2} textAnchor="middle" dominantBaseline="central" fontSize={52} fontWeight={900} fill={VIO}>=</text>
        <text x={fp.cx} y={g.yt - 16} textAnchor="middle" fontSize={58} fontWeight={900} fill={GRN}>7</text>
        <text x={fp.cx} y={fp.yb + 62} textAnchor="middle" fontSize={58} fontWeight={900} fill={BLU}>17</text>
        <text x={fp.cx} y={g.cy + 100} textAnchor="middle" fontSize={64} fontWeight={900} fill={AMB}>x = ?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
