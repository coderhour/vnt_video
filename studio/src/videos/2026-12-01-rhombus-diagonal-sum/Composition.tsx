import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-rhombus-diagonal-sum';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const GREY = '#8a91a0';
const INK = C.ink;

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth occurrence of a spoken word in line i (words.json). */
const wd = (s: Scene, i: number, w: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let seen = 0;
  for (const [t, fr] of ws) {
    if (t === w) {
      if (seen++ === nth) return s.lines[i].from + fr + off;
    }
  }
  throw new Error(`word "${w}" #${nth} not in ${s.id}:${i}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const xx = vc('x');
const yy = vc('y');
const W = (t: string, color: string = INK) => <span style={{ fontSize: 52, fontWeight: 800, color }}>{t}</span>;
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; from?: number }> = ({
  x, y, parts, size = 60, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** One KaTeX row that swaps to the next step at each frame (steps share a layout via \phantom). */
const EqSteps: React.FC<{ x: number; y: number; steps: [string, number][]; size?: number; center?: boolean; color?: string; end?: number }> = ({
  x, y, steps, size = 60, center = false, color = INK, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < steps[0][1] || f >= end) return null;
  let cur = 0;
  steps.forEach(([, s], i) => { if (f >= s) cur = i; });
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'})`, ...fadeUp(f, steps[0][1], 10), opacity: ease(f, steps[0][1], 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={steps[cur][0]} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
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

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string; dim?: number; end?: number }> = ({ x, y, w, h, start, color = '#cfd4e2', dim = 1, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * dim * (1 - ease(f, end - 7, 7)) }} />;
};

// ---------- question card + choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A rhombus has {mk(m1, 'side length 25')}. The {mk(m2, 'sum of the lengths of its two diagonals is 62')}. What is the {mk(m3, 'area')} of the rhombus?
    </div>
  );
};
const CHOICES = [['A', '168'], ['B', '336'], ['C', '625'], ['D', '672'], ['E', '961']];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 14 }}>{l}</span>{v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the rhombus ----------
type Pt = [number, number];
const QRGBA = (k: number, a: number) => ['rgba(12,194,129,A)', 'rgba(123,97,255,A)', 'rgba(245,159,10,A)', 'rgba(60,131,246,A)'][k].replace('A', String(a));
/** Quadrant triangles of the rhombus: 0 = center-R-T, 1 = center-L-T, 2 = center-L-B, 3 = center-R-B. Soft colour fading in at `start`. */
const qc = (f: number, start: number, k: number, a = 0.4) => (f < start ? undefined : QRGBA(k, a * ease(f, start, 12)));

const Rh: React.FC<{
  cx: number; cy: number; hx: number; hy: number;
  diag?: 'none' | 'dashed' | 'solid'; fillOp?: number; pulse?: number; half?: number; right?: number; q?: number;
  tris?: (string | undefined)[]; hot?: number; hotW?: number; hotSide?: number; opacity?: number; sideTicks?: boolean; children?: React.ReactNode;
}> = ({ cx, cy, hx, hy, diag = 'none', fillOp = 0.16, pulse = INF, half = INF, right = INF, q = INF, tris = [], hot = INF, hotW = 9, hotSide = INF, opacity = 1, sideTicks = true, children }) => {
  const f = useCurrentFrame();
  const L: Pt = [cx - hx, cy], R: Pt = [cx + hx, cy], Tp: Pt = [cx, cy - hy], B: Pt = [cx, cy + hy], Cn: Pt = [cx, cy];
  const poly = (...p: Pt[]) => p.map((v) => v.join(',')).join(' ');
  const quads: Pt[][] = [[Cn, R, Tp], [Cn, L, Tp], [Cn, L, B], [Cn, R, B]];
  const sides: [Pt, Pt][] = [[L, Tp], [Tp, R], [R, B], [B, L]];
  const pl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 28)));
  const ra = Math.min(36, hy * 0.4);
  const rap = ease(f, right, 10);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity }}>
      <polygon points={poly(L, Tp, R, B)} fill={`rgba(12,194,129,${fillOp})`} />
      {quads.map((qd, k) => (tris[k] ? <polygon key={k} points={poly(...qd)} fill={tris[k]} /> : null))}
      {f >= hot && <polygon points={poly(...quads[0])} fill="none" stroke={AMB} strokeWidth={hotW} strokeLinejoin="round" opacity={ease(f, hot, 8)} />}
      {diag !== 'none' && (
        <>
          <line x1={L[0]} y1={L[1]} x2={R[0]} y2={R[1]} stroke={diag === 'solid' ? INK : GREY} strokeWidth={diag === 'solid' ? 5 : 5} strokeDasharray={diag === 'dashed' ? '16 12' : undefined} />
          <line x1={Tp[0]} y1={Tp[1]} x2={B[0]} y2={B[1]} stroke={diag === 'solid' ? INK : GREY} strokeWidth={5} strokeDasharray={diag === 'dashed' ? '16 12' : undefined} />
        </>
      )}
      <polygon points={poly(L, Tp, R, B)} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {f >= hotSide && <line x1={Tp[0]} y1={Tp[1]} x2={R[0]} y2={R[1]} stroke={VIO} strokeWidth={12} strokeLinecap="round" opacity={ease(f, hotSide, 8)} />}
      {sideTicks && sides.map(([a, b], i) => {
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        const dx = b[0] - a[0], dy = b[1] - a[1];
        const n = Math.hypot(dx, dy);
        const nx = -dy / n, ny = dx / n;
        const s = 15 + 10 * pl;
        return <line key={i} x1={mx - nx * s} y1={my - ny * s} x2={mx + nx * s} y2={my + ny * s} stroke={pl > 0.05 ? VIO : INK} strokeWidth={6 + 4 * pl} strokeLinecap="round" />;
      })}
      {f >= half && diag === 'solid' && (
        <g stroke={AMB} strokeWidth={7} strokeLinecap="round" opacity={ease(f, half, 10)}>
          {[[(L[0] + cx) / 2, cy], [(R[0] + cx) / 2, cy]].map(([mx, my], i) => <line key={`h${i}`} x1={mx} y1={my - 18} x2={mx} y2={my + 18} />)}
          {[[cx, (Tp[1] + cy) / 2], [cx, (B[1] + cy) / 2]].flatMap(([mx, my], i) => [-9, 9].map((o, j) => <line key={`v${i}${j}`} x1={mx - 18} y1={my + o} x2={mx + 18} y2={my + o} />))}
        </g>
      )}
      {f >= right && <polyline points={`${cx + ra * rap},${cy} ${cx + ra * rap},${cy - ra * rap} ${cx},${cy - ra * rap}`} fill="none" stroke={INK} strokeWidth={5} />}
      {f >= q && (
        <g fontSize={64} fontWeight={900} fill={VIO} textAnchor="middle" opacity={ease(f, q, 10)}>
          <text x={R[0] + 44} y={cy + 22}>?</text>
          <text x={cx} y={Tp[1] - 20}>?</text>
        </g>
      )}
      {children}
    </svg>
  );
};

/** Pill label sitting on a line (white backing so the line does not run through the letter). */
const OnLine: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; italic?: boolean; end?: number; children: React.ReactNode }> = ({ x, y, start, size = 58, color = VIO, italic = false, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, background: C.bg, borderRadius: 14, padding: '0 14px', fontSize: size, lineHeight: 1.1, fontWeight: 900, color, fontStyle: italic ? 'italic' : 'normal', whiteSpace: 'nowrap' }}>{children}</div>
  );
};

/** Dimension bracket for a whole diagonal (horizontal: below; vertical: left) with its label. */
const Dim: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; label: string; lx: number; ly: number; color?: string }> = ({ x1, y1, x2, y2, start, label, lx, ly, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 12);
  const vertical = x1 === x2;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: p }}>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={6} />
        {vertical ? (
          <>
            <line x1={x1 - 14} y1={y1} x2={x1 + 14} y2={y1} stroke={color} strokeWidth={6} />
            <line x1={x2 - 14} y1={y2} x2={x2 + 14} y2={y2} stroke={color} strokeWidth={6} />
          </>
        ) : (
          <>
            <line x1={x1} y1={y1 - 14} x2={x1} y2={y1 + 14} stroke={color} strokeWidth={6} />
            <line x1={x2} y1={y2 - 14} x2={x2} y2={y2 + 14} stroke={color} strokeWidth={6} />
          </>
        )}
      </svg>
      <div style={{ position: 'absolute', left: lx, top: ly, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, fontSize: 60, fontWeight: 900, color }}>{label}</div>
    </>
  );
};

/** Enlarged right triangle (the highlighted quadrant pulled out): right angle at (px, py), legs sx (horizontal) and sy (vertical). */
const BigTri: React.FC<{ px: number; py: number; sx: number; sy: number; start: number; legs?: number; hyp?: number; vLab?: [string, number]; hLab?: [string, number]; yLab?: [string, number]; fillOp?: number; dim?: number }> = ({
  px, py, sx, sy, start, legs = INF, hyp = INF, vLab, hLab, yLab, fillOp = 0.4, dim = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 14) * dim;
  const n = Math.hypot(sx, sy);
  const mx = px + sx / 2, my = py - sy / 2;
  const nx = sy / n, ny = -sx / n; // outward normal of the hypotenuse
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
        <polygon points={`${px},${py} ${px + sx},${py} ${px},${py - sy}`} fill={QRGBA(0, fillOp)} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {f >= legs && (
          <g stroke={AMB} strokeWidth={14} strokeLinecap="round" opacity={ease(f, legs, 10)}>
            <line x1={px} y1={py} x2={px + sx} y2={py} />
            <line x1={px} y1={py} x2={px} y2={py - sy} />
          </g>
        )}
        {f >= hyp && <line x1={px} y1={py - sy} x2={px + sx} y2={py} stroke={VIO} strokeWidth={14} strokeLinecap="round" opacity={ease(f, hyp, 10)} />}
        <polyline points={`${px + 36},${py} ${px + 36},${py - 36} ${px},${py - 36}`} fill="none" stroke={INK} strokeWidth={5} />
      </svg>
      {vLab && f >= vLab[1] && <OnLine x={px - 60} y={py - sy / 2} start={vLab[1]} color={INK}>{vLab[0]}</OnLine>}
      {hLab && f >= hLab[1] && <OnLine x={px + sx / 2} y={py + 52} start={hLab[1]} color={INK}>{hLab[0]}</OnLine>}
      {yLab && f >= yLab[1] && <OnLine x={mx + nx * 62} y={my + ny * 62} start={yLab[1]} color={VIO}>{yLab[0]}</OnLine>}
    </>
  );
};

// ---------- area model: square of side x + y ----------
const XW = 130, YW = 200, SD = XW + YW;
const AreaModel: React.FC<{ ox: number; oy: number; t: [number, number, number]; redAt?: number; greenAt?: number; sideLabels?: number }> = ({ ox, oy, t, redAt = INF, greenAt = INF, sideLabels = INF }) => {
  const f = useCurrentFrame();
  const pieces: { x: number; y: number; w: number; h: number; tex: string; k: number; red: boolean }[] = [
    { x: 0, y: 0, w: YW, h: YW, tex: T`y^2`, k: 1, red: true },
    { x: YW, y: 0, w: XW, h: YW, tex: T`xy`, k: 2, red: false },
    { x: 0, y: YW, w: YW, h: XW, tex: T`xy`, k: 2, red: false },
    { x: YW, y: YW, w: XW, h: XW, tex: T`x^2`, k: 0, red: true },
  ];
  const tt = [t[1], t[2], t[2], t[0]];
  return (
    <>
      <div style={{ position: 'absolute', left: ox, top: oy, width: SD, height: SD, border: `6px solid ${INK}`, boxSizing: 'content-box', marginLeft: -6, marginTop: -6, borderRadius: 4, opacity: ease(f, Math.min(...t, sideLabels) - 6, 10) }} />
      {pieces.map((p, i) => {
        if (f < tt[i]) return null;
        const red = p.red && f >= redAt;
        const green = !p.red && f >= greenAt;
        const bg = red ? 'rgba(239,67,67,0.25)' : green ? 'rgba(33,196,93,0.32)' : p.red ? 'rgba(245,159,10,0.22)' : 'rgba(123,97,255,0.22)';
        const col = red ? RED : green ? OK : p.red ? '#b8760a' : VIO;
        return (
          <div key={i} style={{ position: 'absolute', left: ox + p.x, top: oy + p.y, width: p.w, height: p.h, boxSizing: 'border-box', border: `3px solid ${INK}`, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, tt[i], 10), transform: `scale(${0.85 + 0.15 * ease(f, tt[i], 12)})` }}>
            <Tex tex={p.tex} size={56} color={col} />
          </div>
        );
      })}
      {f >= sideLabels && (
        <div style={{ opacity: ease(f, sideLabels, 10) }}>
          <div style={{ position: 'absolute', left: ox, top: oy - 76, width: YW, textAlign: 'center' }}><Tex tex={T`y`} size={56} color={VIO} /></div>
          <div style={{ position: 'absolute', left: ox + YW, top: oy - 76, width: XW, textAlign: 'center' }}><Tex tex={T`x`} size={56} color={VIO} /></div>
          <div style={{ position: 'absolute', left: ox - 70, top: oy + YW / 2 - 40, width: 50, textAlign: 'center' }}><Tex tex={T`y`} size={56} color={VIO} /></div>
          <div style={{ position: 'absolute', left: ox - 70, top: oy + YW + XW / 2 - 40, width: 50, textAlign: 'center' }}><Tex tex={T`x`} size={56} color={VIO} /></div>
        </div>
      )}
    </>
  );
};

// pre-pause (deliberately off-scale) rhombus and the true-scale one
const PRE = { hx: 440, hy: 70 };

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dg = wd(scene, 0, 'diagonals');
  const tot = wd(scene, 0, 'total');
  const s62 = wd(scene, 0, 'sixty-two');
  const ar = wd(scene, 0, 'area');
  return (
    <>
      <Rh cx={960} cy={350} hx={PRE.hx} hy={PRE.hy} diag={f >= dg ? 'dashed' : 'none'} q={dg + 6} />
      <EqSplit x={960} y={510} center size={76} parts={[[T`? + ? =`, tot], [T`62`, s62]]} />
      <Chip x={960} y={680} center start={ar} color={VIO} size={84}>Area = ?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wd(scene, 3, 'one'), wd(scene, 3, 'three'), wd(scene, 3, 'six'), wd(scene, 3, 'six', 1), wd(scene, 3, 'nine')];
  const sd = wd(scene, 1, 'side');
  return (
    <>
      <Rh cx={960} cy={350 - 135 * k} hx={PRE.hx - 132 * k} hy={PRE.hy - 21 * k} diag="dashed" q={0} pulse={sd + 4} />
      <QCard y={320} w={1800} sz={50} m1={sd} m2={wd(scene, 2, 'diagonals')} m3={wd(scene, 2, 'area')} />
      <ChoiceRow x={120} y={560} size={56} pulses={pulses} />
      <Chip x={960} y={730} center start={wd(scene, 2, 'add')} color={VIO} soft size={52}>diagonals: ? + ? = 62</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sp = wd(scene, 1, 'space');
  return (
    <>
      <Rh cx={470} cy={340} hx={330} hy={52} diag="dashed" q={0} fillOp={0.16 + 0.26 * ease(f, sp, 24)} />
      <Label x={940} y={140} center={false} start={0} size={58} weight={900} color={GRN}>What we know</Label>
      <EqSplit x={940} y={240} parts={[[W('all'), wd(scene, 0, 'all')], [W('4'), wd(scene, 0, 'four')], [W('sides ='), wd(scene, 0, 'sides')], [W('25'), wd(scene, 0, 'twenty-five')]]} />
      <EqSplit x={940} y={340} parts={[[W('diagonal + diagonal ='), wd(scene, 0, 'diagonals')], [W('62'), wd(scene, 0, 'sixty-two')]]} />
      <EqSplit x={940} y={460} parts={[[W('each diagonal alone:', VIO), wd(scene, 1, 'either')], [W('?', VIO), wd(scene, 1, 'own')]]} />
      <EqSplit x={940} y={560} parts={[[W('Goal: the area', GRN), wd(scene, 1, 'we', 1)]]} />
      <ChoiceRow x={100} y={740} size={52} />
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={48} y={150} />
    <ChoiceRow x={60} y={350} size={48} />
    <Rh cx={520} cy={600} hx={330} hy={52} diag="dashed" q={0} />
    <Chip x={140} y={720} start={0} color={VIO} soft size={50}>diagonals: ? + ? = 62</Chip>
    <Countdown scene={scene} seconds={5} x={1560} y={640} tick={TICK} />
  </>
);

// ---------- solution 1: the hidden triangle ----------
const Cut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = ease(f, 10, 26);
  const cx = 520 + 100 * m, cy = 600 - 190 * m, hx = 330 + 30 * m, hy = 52 + 53 * m;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const dg = wd(scene, 0, 'draw');
  const tq = [wd(scene, 1, 'splits'), wd(scene, 1, 'into'), wd(scene, 1, 'four'), wd(scene, 1, 'matching')];
  const hotAt = wd(scene, 2, 'each');
  const legsAt = wd(scene, 2, 'leg');
  const s25 = wd(scene, 3, 'twenty-five');
  const hypAt = wd(scene, 3, 'long');
  return (
    <>
      <Rh cx={cx} cy={cy} hx={hx} hy={hy} diag={f >= dg ? 'solid' : 'dashed'} q={f < 10 ? 0 : INF} half={wd(scene, 0, 'cut')} right={wd(scene, 1, 'right')}
        tris={[qc(f, tq[0], 0), qc(f, tq[1], 1), qc(f, tq[2], 2), qc(f, tq[3], 3)]} hot={hotAt} hotSide={hypAt} hotW={12} />
      <OnLine x={cx + hx / 2 + 40} y={cy - hy / 2 - 40} start={s25} size={56} color={VIO}>25</OnLine>
      <BigTri px={1250} py={650} sx={576} sy={168} start={legsAt} legs={legsAt + 4} hyp={hypAt} yLab={['25', s25]} />
      <EqSplit x={100} y={600} end={L4 + 400} parts={[[T`62 \div 2 =`, wd(scene, 2, 'sixty-two')], [T`31`, wd(scene, 2, 'thirty-one')]]} />
      <EqSplit x={100} y={700} end={L4 + 400} parts={[[T`\text{leg} + \text{leg} =`, wd(scene, 2, 'legs')], [T`31`, wd(scene, 2, 'thirty-one', 1)]]} />
    </>
  );
};

const Triple: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const c1 = wd(scene, 1, 'fifteen'), c2 = wd(scene, 1, 'seven');
  const tooMuch = wd(scene, 2, 'too');
  const snap = wd(scene, 3, 'thirty-one');
  const ok6 = wd(scene, 5, 'works');
  const f = useCurrentFrame();
  return (
    <>
      <BigTri px={1250} py={650} sx={576} sy={168} start={0} legs={0} yLab={['25', 0]}
        vLab={['7', wd(scene, 3, 'seven')]} hLab={['24', wd(scene, 3, 'twenty-four')]} />
      <Chip x={60} y={130} start={0} color={VIO} size={54}>Try nice numbers first</Chip>
      <EqSplit x={60} y={230} parts={[[W('whole-number right triangles, long side'), wd(scene, 0, 'whole')], [W('25'), wd(scene, 0, 'twenty-five')]]} />
      {/* L2: the two cards */}
      <Box x={60} y={320} w={540} h={130} start={c1} dim={f >= tooMuch ? 0.45 : 1} />
      <EqSplit x={330} y={340} center parts={[[T`15,`, c1], [T`20,`, wd(scene, 1, 'twenty')], [T`25`, wd(scene, 1, 'twenty-five')]]} size={64} />
      <Box x={640} y={320} w={540} h={130} start={c2} color={f >= snap ? OK : '#cfd4e2'} />
      <EqSplit x={910} y={340} center parts={[[T`7,`, c2], [T`24,`, wd(scene, 1, 'twenty-four')], [T`25`, wd(scene, 1, 'twenty-five', 1)]]} size={64} />
      {/* L3: 15 + 20 */}
      <EqSplit x={60} y={475} end={INF} parts={[[T`15 + 20 =`, wd(scene, 2, 'fifteen')], [T`35`, wd(scene, 2, 'thirty-five')]]} color={f >= tooMuch ? GREY : INK} />
      <Chip x={60} y={565} start={tooMuch} color={RED} size={50}>≠ 31, too much</Chip>
      {/* L4: 7 + 24 */}
      <EqSplit x={640} y={475} parts={[[T`7 + 24 =`, wd(scene, 3, 'seven')], [gc(31), wd(scene, 3, 'thirty-one')]]} lastColor={OK} />
      <Chip x={640} y={565} start={wd(scene, 3, 'that\'s')} color={OK} size={50}>our triangle!</Chip>
      {/* L5 */}
      <EqSplit x={60} y={655} parts={[[T`7^2 =`, wd(scene, 4, 'seven')], [T`49`, wd(scene, 4, 'forty-nine')]]} />
      <EqSplit x={640} y={655} parts={[[T`24^2 =`, wd(scene, 4, 'twenty-four')], [T`576`, wd(scene, 4, 'seventy-six')]]} />
      {/* L6 */}
      <EqSplit x={60} y={755} parts={[[T`49 + 576 =`, wd(scene, 5, 'together')], [T`625`, wd(scene, 5, 'twenty-five')]]} />
      <EqSplit x={640} y={755} parts={[[T`25^2 =`, wd(scene, 5, 'squared')], [T`625`, wd(scene, 5, 'squared', 0, 6)]]} />
      <Chip x={1010} y={745} start={ok6} color={OK} size={56}>✓</Chip>
    </>
  );
};

const Area1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cx = 640, cy = 330, hx = 432, hy = 126;
  const L1 = wd(scene, 0, 'fourteen'), L1b = wd(scene, 0, 'forty-eight');
  const tri = wd(scene, 1, 'triangle');
  const e84 = wd(scene, 1, 'eighty-four');
  const t4 = wd(scene, 2, 'four');
  const copy = [wd(scene, 2, 'these'), wd(scene, 2, 'triangles'), wd(scene, 2, 'fill')];
  const rev = at(scene, 3) + 24;
  const end = lineEnd(scene, 3);
  const cen: Pt[] = [[cx + 144, cy - 42], [cx - 144, cy - 42], [cx - 144, cy + 42], [cx + 144, cy + 42]];
  const tris = [qc(f, tri, 0), qc(f, copy[0], 0), qc(f, copy[1], 0), qc(f, copy[2], 0)];
  return (
    <>
      <Rh cx={cx} cy={cy} hx={hx} hy={hy} diag="solid" half={0} right={0} tris={tris} sideTicks={false} />
      <Dim x1={cx - hx} y1={cy + hy + 40} x2={cx + hx} y2={cy + hy + 40} start={L1b} label="48" lx={cx} ly={cy + hy + 100} />
      <Dim x1={cx - hx - 46} y1={cy - hy} x2={cx - hx - 46} y2={cy + hy} start={L1} label="14" lx={cx - hx - 100} ly={cy} />
      {cen.map(([x, y], i) => {
        const s = i === 0 ? e84 : copy[i - 1];
        return <OnLine key={i} x={x} y={y} start={s} size={52} color={INK}>84</OnLine>;
      })}
      <EqSplit x={1140} y={190} parts={[[T`14 + 48 =`, wd(scene, 0, 'fourteen', 1)], [T`62`, wd(scene, 0, 'sixty-two')], [W('✓', OK), wd(scene, 0, 'sixty-two', 0, 10)]]} />
      <EqSteps x={1140} y={310} steps={[
        [T`\dfrac{7 \times \phantom{24}}{\phantom{2}}\phantom{\, = 84}`, wd(scene, 1, 'seven')],
        [T`\dfrac{7 \times 24}{\phantom{2}}\phantom{\, = 84}`, wd(scene, 1, 'twenty-four')],
        [T`\dfrac{7 \times 24}{2}\phantom{\, = 84}`, wd(scene, 1, 'two')],
        [T`\dfrac{7 \times 24}{2} = 84`, e84],
      ]} />
      <EqSteps x={1140} y={490} steps={[
        [T`4 \times 84 = \;?`, t4],
        [T`4 \times 84 = ${gc(336)}`, rev],
      ]} size={68} />
      <ChoiceRow x={60} y={700} size={56} greenAt={rev} />
      <Confetti x={1500} y={560} start={rev} seed={3} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const cx = 420, cy = 330, hx = 288, hy = 84;
  const xAt = wd(scene, 0, 'x'), yAt = wd(scene, 0, 'y');
  const shade1 = wd(scene, 2, 'triangle\'s'), shadeAll = wd(scene, 2, 'four');
  const tris = [qc(f, shade1, 0), qc(f, shadeAll, 0), qc(f, shadeAll, 0), qc(f, shadeAll, 0)];
  const end = lineEnd(scene, 5);
  return (
    <>
      <Rh cx={cx} cy={cy} hx={hx} hy={hy} diag="solid" half={0} right={0} tris={tris} />
      <OnLine x={cx - 40} y={cy - hy / 2} start={xAt} italic>x</OnLine>
      <OnLine x={cx + hx / 2} y={cy + 40} start={yAt} italic>y</OnLine>
      <Chip x={960} y={170} start={0} end={L4} color={VIO} size={58}>No nice triangle?</Chip>
      {/* L2 */}
      <EqSplit x={60} y={440} parts={[[T`${xx} + ${yy} =`, wd(scene, 1, 'x')], [T`31`, wd(scene, 1, 'thirty-one')]]} />
      <EqSplit x={60} y={540} parts={[[T`${xx}^2 + ${yy}^2 =`, wd(scene, 1, 'x', 1)], [T`625`, wd(scene, 1, 'six')]]} />
      {/* L3 */}
      <EqSplit x={730} y={270} end={INF} parts={[[T`\dfrac{${xx}${yy}}{2}`, shade1]]} />
      <EqSplit x={60} y={640} parts={[[T`4 \times \dfrac{${xx}${yy}}{2}`, shadeAll], [T`= 2${xx}${yy}`, wd(scene, 2, 'two')], [T`= ${gc('\\text{area}')}`, wd(scene, 2, 'area', 1)]]} />
      {/* L4: area model */}
      <AreaModel ox={1010} oy={210} sideLabels={wd(scene, 3, 'square', 1)} t={[wd(scene, 3, 'x', 1), wd(scene, 3, 'y', 1), wd(scene, 3, 'two')]} />
      <Win from={L4} to={L5}>
        <EqSplit x={960} y={600} parts={[[T`(${xx} + ${yy})^2 =`, wd(scene, 3, 'square', 1)], [T`${xx}^2 +`, wd(scene, 3, 'squared')], [T`${yy}^2 +`, wd(scene, 3, 'squared', 1)], [T`2${xx}${yy}`, wd(scene, 3, 'two')]]} size={56} />
      </Win>
      {/* L5 */}
      <Win from={L5} to={L6}>
        <EqSplit x={960} y={600} parts={[[T`31^2 =`, wd(scene, 4, 'thirty-one')], [T`961`, wd(scene, 4, 'nine')]]} />
        <EqSplit x={960} y={700} parts={[[T`961 =`, wd(scene, 4, 'nine', 1)], [T`625`, wd(scene, 4, 'six')], [T`+ \;\text{area}`, wd(scene, 4, 'plus')]]} />
      </Win>
      {/* L6 */}
      <Win from={L6} to={L7}>
        <EqSplit x={960} y={600} parts={[[T`961 - 625 =`, wd(scene, 5, 'take')], [gc(336), wd(scene, 5, 'three')]]} />
        <Chip x={960} y={710} start={wd(scene, 5, 'area')} color={OK} size={64}>area = 336</Chip>
      </Win>
      {/* L7 */}
      <Chip x={960} y={600} start={wd(scene, 6, 'when')} color={VIO} size={58}>When to use it</Chip>
      <Label x={960} y={700} center={false} start={wd(scene, 6, 'numbers')} size={52}>the numbers aren't nice,</Label>
      <Label x={960} y={780} center={false} start={wd(scene, 6, 'or')} size={52}>or you want the area in one step</Label>
      <Chime start={end} />
    </>
  );
};

// ---------- traps ----------
const TC = [['D', '672'], ['A', '168'], ['C', '625'], ['E', '961']];
const TrapCard: React.FC<{ k: number; start: number; active: [number, number]; strike?: number }> = ({ k, start, active, strike = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const x = 60 + k * 450;
  const dim = f >= active[0] && f < active[1] ? 1 : 0.35;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: 124, width: 420, height: 90, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 24, display: 'flex', alignItems: 'center', gap: 22, padding: '0 28px', fontSize: 56, fontWeight: 900, opacity: ease(f, start, 8) * dim, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
        <span style={{ color: VIO }}>{TC[k][0]}</span>
        <span style={{ color: RED }}>{TC[k][1]}</span>
      </div>
      <div style={{ opacity: dim }}><Strike x={x + 84} y={166} w={150} start={strike} /></div>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = [0, 2, 4, 6, 8].map((i) => at(scene, i));
  const cx = 1250, cy = 590, hx = 336, hy = 98;
  const s0 = wd(scene, 1, 'halve');
  // pair 3: square -> sheared rhombus
  const shear = ease(f, wd(scene, 5, 'push'), 34);
  const sq0 = 1000, sqy = 620, S = 300;
  const dx = 215 * shear;
  const hgt = Math.sqrt(S * S - dx * dx);
  const sqPts = `${sq0},${sqy} ${sq0 + S},${sqy} ${sq0 + S + dx},${sqy - hgt} ${sq0 + dx},${sqy - hgt}`;
  const areaSz = 76 - 24 * shear;
  const e6 = wd(scene, 4, 'squared');
  return (
    <>
      <TrapCard k={0} start={P[0]} active={[P[0], P[1]]} strike={s0} />
      <TrapCard k={1} start={P[1]} active={[P[1], P[2]]} strike={wd(scene, 3, 'half')} />
      <TrapCard k={2} start={P[2]} active={[P[2], P[3]]} strike={wd(scene, 5, 'shrinks')} />
      <TrapCard k={3} start={P[3]} active={[P[3], P[4]]} strike={wd(scene, 7, 'only')} />
      {/* pair 1: D 672 */}
      <Win from={P[0]} to={P[1]}>
        <EqSplit x={100} y={270} parts={[[T`14 \times`, wd(scene, 0, 'fourteen')], [T`48 =`, wd(scene, 0, 'forty-eight')], [T`672`, wd(scene, 0, 'forty-eight', 0, 4)]]} lastColor={RED} />
        <Rh cx={cx} cy={cy} hx={hx} hy={hy} diag="none" tris={[]} sideTicks={false} >
          <rect x={cx - hx} y={cy - hy} width={2 * hx} height={2 * hy} fill="none" stroke={GREY} strokeWidth={6} strokeDasharray="16 12" opacity={ease(f, wd(scene, 1, 'box'), 10)} />
          {[[[cx - hx, cy - hy], [cx - hx, cy], [cx, cy - hy]], [[cx + hx, cy - hy], [cx, cy - hy], [cx + hx, cy]], [[cx + hx, cy + hy], [cx + hx, cy], [cx, cy + hy]], [[cx - hx, cy + hy], [cx, cy + hy], [cx - hx, cy]]].map((tr, i) => (
            <polygon key={i} points={tr.map((p) => p.join(',')).join(' ')} fill="rgba(138,145,160,0.45)" opacity={ease(f, wd(scene, 1, 'half'), 14)} />
          ))}
          <polygon points={`${cx - hx},${cy} ${cx},${cy - hy} ${cx + hx},${cy} ${cx},${cy + hy}`} fill="none" stroke={INK} strokeWidth={6} />
        </Rh>
        <EqSplit x={100} y={370} parts={[[T`672 \div 2 =`, s0], [gc(336), wd(scene, 1, 'three')]]} lastColor={OK} />
      </Win>
      {/* pair 2: A 168 */}
      <Win from={P[1]} to={P[2]}>
        <EqSplit x={100} y={270} parts={[[T`336 \div 2 =`, wd(scene, 2, 'halved')], [T`168`, wd(scene, 2, 'halved', 0, 4)]]} lastColor={RED} />
        <EqSplit x={100} y={370} parts={[[T`7 \times 24 =`, wd(scene, 3, 'twenty-four')], [T`168`, wd(scene, 3, 'makes')]]} lastColor={RED} />
        <Rh cx={cx} cy={cy} hx={hx} hy={hy} diag="solid" tris={[qc(f, wd(scene, 3, 'two'), 0), undefined, qc(f, wd(scene, 3, 'two'), 0), undefined]} sideTicks={false} />
        <Label x={cx} y={cy + hy + 40} start={wd(scene, 3, 'half')} size={52} color={RED}>only half the rhombus</Label>
      </Win>
      {/* pair 3: C 625 */}
      <Win from={P[2]} to={P[3]}>
        <EqSplit x={100} y={270} parts={[[T`25^2 =`, e6], [T`625`, e6 + 4]]} lastColor={RED} />
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <polygon points={sqPts} fill="rgba(239,67,67,0.14)" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        </svg>
        <Label x={sq0 + S / 2} y={sqy + 24} start={e6} size={56}>25</Label>
        <Label x={sq0 + dx / 2 - 95} y={sqy - hgt / 2 - 30} start={e6} size={56}>25</Label>
        <Label x={sq0 + S / 2 + dx / 2} y={sqy - hgt / 2 - areaSz / 2 - 6} start={e6} size={areaSz} color={RED} weight={900}>area</Label>
      </Win>
      {/* pair 4: E 961 */}
      <Win from={P[3]} to={INF}>
        <EqSplit x={100} y={270} parts={[[T`31^2 =`, wd(scene, 6, 'thirty-one')], [T`961`, wd(scene, 6, 'thirty-one', 0, 4)]]} lastColor={RED} />
        <AreaModel ox={1150} oy={330} t={[at(scene, 7), at(scene, 7), at(scene, 7)]} redAt={wd(scene, 7, 'x')} greenAt={wd(scene, 7, 'two')} />
        <Label x={100} y={380} center={false} start={wd(scene, 7, 'x')} size={52} color={RED}>x² + y² is not area</Label>
        <EqSplit x={100} y={470} parts={[[T`2${xx}${yy} =`, wd(scene, 7, 'two')], [T`${gc('\\text{area}')}`, wd(scene, 7, 'is')]]} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const VAR = { hx: 400, hy: 80 };
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Rh cx={960} cy={430} hx={VAR.hx} hy={VAR.hy} diag="dashed" q={wd(scene, 0, 'diagonals')} />
      <Chip x={960} y={165} center start={wd(scene, 0, 'seventeen')} color={VIO} soft size={56}>side 17</Chip>
      <EqSplit x={960} y={590} center size={72} parts={[[T`? + ? =`, wd(scene, 0, 'add')], [T`46`, wd(scene, 0, 'forty-six')]]} />
      <Chip x={960} y={720} center start={wd(scene, 1, 'area')} color={VIO} size={80}>Area = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={52}>Your turn!</Chip>
    <Rh cx={600} cy={420} hx={360} hy={72} diag="dashed" q={0} />
    <Chip x={600} y={180} center start={0} color={VIO} soft size={54}>side 17</Chip>
    <Chip x={600} y={570} center start={0} color={VIO} soft size={54}>diagonals: ? + ? = 46</Chip>
    <Countdown scene={scene} seconds={5} x={1540} y={600} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3);
  const m = ease(f, L4 + 2, 28);
  const cx = 1450, cy = 380;
  const hx = 320 - 20 * m, hy = 64 + 96 * m;
  const rev = at(scene, 2) + 22;
  const end = lineEnd(scene, 2);
  return (
    <>
      <Rh cx={cx} cy={cy} hx={hx} hy={hy} diag={f >= L4 ? 'solid' : 'dashed'} right={L4 + 20} half={INF}
        tris={[f >= L4 + 14 ? QRGBA(0, 0.4 * ease(f, L4 + 14, 12)) : undefined, undefined, undefined, undefined]} />
      {/* L1, L2, L3 rows on the left */}
      <EqSplit x={100} y={190} parts={[[T`46 \div 2 =`, wd(scene, 0, 'half')], [T`23`, wd(scene, 0, 'twenty-three')]]} />
      <EqSplit x={100} y={290} parts={[[T`23^2 =`, wd(scene, 0, 'twenty-three', 1)], [T`529`, wd(scene, 0, 'five')]]} />
      <EqSplit x={100} y={400} parts={[[T`17^2 =`, wd(scene, 1, 'seventeen')], [T`289`, wd(scene, 1, 'two')]]} />
      <EqSteps x={100} y={500} steps={[[T`529 - 289 = \;?`, wd(scene, 1, 'take')], [T`529 - 289 = ${gc(240)}`, rev]]} />
      <Chip x={100} y={640} start={rev} color={OK} size={90}>Area = 240</Chip>
      <Confetti x={520} y={700} start={rev} seed={5} />
      <Chime start={end} />
      {/* L4: true-scale check */}
      <Dim x1={cx - 300} y1={cy + 160 + 44} x2={cx + 300} y2={cy + 160 + 44} start={wd(scene, 3, 'thirty')} label="30" lx={cx} ly={cy + 160 + 104} />
      <Dim x1={cx - 300 - 46} y1={cy - 160} x2={cx - 300 - 46} y2={cy + 160} start={wd(scene, 3, 'sixteen')} label="16" lx={cx - 300 - 104} ly={cy} />
      <OnLine x={cx + 30 + 0} y={cy - 80 + 0} start={wd(scene, 3, 'eight')} color={INK} end={INF}>8</OnLine>
      <OnLine x={cx + 150} y={cy} start={wd(scene, 3, 'fifteen')} color={INK}>15</OnLine>
      <OnLine x={cx + 190} y={cy - 110} start={wd(scene, 3, 'seventeen')} color={VIO}>17</OnLine>
      <EqSteps x={900} y={690} steps={[[T`\dfrac{16 \times 30}{2} = ${gc(240)} \; \checkmark`, wd(scene, 4, 'sixteen')]]} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Rh cx={960} cy={600} hx={432} hy={126} diag="solid" half={0} right={0} tris={[]} />
      <Win from={0} to={L2}>
        <div style={{ position: 'absolute', left: 260, top: 170, width: 1400, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', fontSize: 58, fontWeight: 800, lineHeight: 1.3, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          A rhombus's diagonals cross at <V>right angles</V> and cut each other <V>in half</V>
        </div>
      </Win>
      <Win from={L2} to={INF}>
        <div style={{ position: 'absolute', left: 160, top: 190, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', fontSize: 66, fontWeight: 900, lineHeight: 1.3, textAlign: 'center', color: GRN, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          Area = (half the diagonal total)² − side²
        </div>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy sketching!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-cut': Cut,
  'sol1-triple': Triple,
  'sol1-area': Area1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale rhombus with "?" diagonals. No answer, no choices.
export const Thumb: React.FC = () => {
  const cx = 300, cy = 140, hx = 280, hy = 46;
  const sides: [Pt, Pt][] = [[[cx - hx, cy], [cx, cy - hy]], [[cx, cy - hy], [cx + hx, cy]], [[cx + hx, cy], [cx, cy + hy]], [[cx, cy + hy], [cx - hx, cy]]];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How Much', <span key="u" style={{ color: RED }}>Space?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 30 }}>
        <svg width={660} height={260} viewBox="0 0 660 260">
          <polygon points={`${cx - hx},${cy} ${cx},${cy - hy} ${cx + hx},${cy} ${cx},${cy + hy}`} fill="rgba(12,194,129,0.28)" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          <line x1={cx - hx} y1={cy} x2={cx + hx} y2={cy} stroke={GREY} strokeWidth={7} strokeDasharray="18 12" />
          <line x1={cx} y1={cy - hy} x2={cx} y2={cy + hy} stroke={GREY} strokeWidth={7} strokeDasharray="18 12" />
          {sides.map(([a, b], i) => {
            const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
            const dx = b[0] - a[0], dy = b[1] - a[1];
            const n = Math.hypot(dx, dy);
            return <line key={i} x1={mx + (dy / n) * 18} y1={my - (dx / n) * 18} x2={mx - (dy / n) * 18} y2={my + (dx / n) * 18} stroke={INK} strokeWidth={8} strokeLinecap="round" />;
          })}
          <text x={cx + hx + 36} y={cy + 24} fontSize={72} fontWeight={900} fill={VIO} textAnchor="middle">?</text>
          <text x={cx} y={cy - hy - 18} fontSize={72} fontWeight={900} fill={VIO} textAnchor="middle">?</text>
        </svg>
        <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 84, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-3deg)' }}>? + ? = 62</div>
        <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '4px 34px', fontSize: 58, fontWeight: 900 }}>side 25</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void BLU;
