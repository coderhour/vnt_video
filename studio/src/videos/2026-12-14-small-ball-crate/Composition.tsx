import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-small-ball-crate';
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
const ACR = '#3c83f6'; // across
const UPC = '#f59f0a'; // up
const SLT = '#0e7490'; // slanted

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth spoken `word` of line i (from words.json), plus an offset. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let c = 0;
  for (const [t, fr] of ws) {
    if (t === word && c++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const col = (c: string, s: string | number) => T`\textcolor{${c}}{${s}}`;
const vc = (s: string | number) => col(VIO, s);
const rc = (s: string | number) => col(RED, s);
const R_ = vc('r');
const W = (t: string) => <span>{t}</span>;
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- geometry (units -> px) ----------
type G = { W: number; H: number; R: number; r: number; s: number; ox: number; oy: number; sh: number };
const mkg = (Wd: number, R: number, r: number, s: number, ox: number, oy: number, sh = 0): G => ({ W: Wd, H: 2 * R, R, r, s, ox, oy, sh });
const BC = (g: G) => ({ x: g.ox + g.R * g.s, y: g.oy + g.R * g.s });
const SC = (g: G) => ({ x: g.ox + (g.W - g.r - g.sh) * g.s, y: g.oy + (g.H - g.r) * g.s });
const FL = (g: G) => g.oy + g.H * g.s;
const RT = (g: G) => g.ox + g.W * g.s;
const unit = (g: G) => {
  const b = BC(g);
  const s = SC(g);
  const d = Math.hypot(s.x - b.x, s.y - b.y);
  return { b, s, d, ux: (s.x - b.x) / d, uy: (s.y - b.y) / d };
};
const TP = (g: G) => {
  const { b, ux, uy } = unit(g);
  return { x: b.x + ux * g.R * g.s, y: b.y + uy * g.R * g.s };
};
const OFF = (s: number, ox: number, oy: number) => mkg(30.8, 9, 6.5, s, ox, oy);
const TRU = (s: number, ox: number, oy: number) => mkg(25, 9, 4, s, ox, oy);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- building blocks ----------
const Sv: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** SVG text (>= 48 px), fades in at `start`; `pulse` = frame of a one-off swell. */
const St: React.FC<{ x: number; y: number; size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; start?: number; end?: number; italic?: boolean; weight?: number; pulse?: number; rot?: number; children: React.ReactNode }> = ({
  x, y, size = 52, fill = C.ink, anchor = 'middle', start = 0, end = INF, italic = false, weight = 900, pulse, rot = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 6, 6));
  const p = pulse === undefined ? 1 : 1 + 0.22 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 24)));
  return (
    <text x={x} y={y} fontSize={size} fontWeight={weight} fill={fill} textAnchor={anchor} fontStyle={italic ? 'italic' : 'normal'} opacity={o}
      stroke="#ffffff" strokeWidth={9} strokeLinejoin="round" style={{ paintOrder: 'stroke' }}
      transform={`rotate(${rot} ${x} ${y}) translate(${x} ${y}) scale(${p}) translate(${-x} ${-y})`}>
      {children}
    </text>
  );
};

const Ln: React.FC<{ x1: number; y1: number; x2: number; y2: number; start?: number; end?: number; color?: string; w?: number; dash?: string; dur?: number; cap?: number }> = ({
  x1, y1, x2, y2, start = 0, end = INF, color = C.ink, w = 5, dash, dur = 14, cap = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  const dx = x2 - x1;
  const dy = y2 - y1;
  const d = Math.hypot(dx, dy) || 1;
  const nx = (-dy / d) * cap;
  const ny = (dx / d) * cap;
  return (
    <g opacity={1 - ease(f, end - 6, 6)}>
      <line x1={x1} y1={y1} x2={x1 + dx * p} y2={y1 + dy * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" />
      {cap > 0 && p > 0.02 && <line x1={x1 - nx} y1={y1 - ny} x2={x1 + nx} y2={y1 + ny} stroke={color} strokeWidth={w} strokeLinecap="round" />}
      {cap > 0 && p > 0.98 && <line x1={x2 - nx} y1={y2 - ny} x2={x2 + nx} y2={y2 + ny} stroke={color} strokeWidth={w} strokeLinecap="round" />}
    </g>
  );
};

const Dot: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; r?: number; ring?: boolean; fill?: string }> = ({ x, y, start, end = INF, color = AMB, r = 14, ring = false, fill }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  const k = Math.min(1, (f - start) / 26);
  return (
    <g opacity={1 - ease(f, end - 6, 6)}>
      {ring && <circle cx={x} cy={y} r={r + 34 * k} fill="none" stroke={color} strokeWidth={5} opacity={1 - k} />}
      <circle cx={x} cy={y} r={r * Math.min(1.1, p)} fill={fill ?? color} stroke={fill ? color : '#fff'} strokeWidth={4} />
    </g>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, end = INF,
}) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p[1]));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.8), fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}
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
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the figure ----------
const Base: React.FC<{ g: G; from?: number; to?: number; glow?: number; hideSmall?: boolean }> = ({ g, from = -12, to = INF, glow, hideSmall = false }) => {
  const f = useCurrentFrame();
  const b = BC(g);
  const s = SC(g);
  const gl = glow === undefined ? 0 : ease(f, glow, 10) * (0.55 + 0.45 * Math.sin(f / 4));
  return (
    <Win from={from} to={to}>
      <Sv>
        <rect x={g.ox} y={g.oy} width={g.W * g.s} height={g.H * g.s} fill="#fff" stroke="#333" strokeWidth={5} />
        <circle cx={b.x} cy={b.y} r={g.R * g.s} fill="#eef0f7" stroke="#333" strokeWidth={5} />
        {!hideSmall && gl > 0 && <circle cx={s.x} cy={s.y} r={g.r * g.s + 14} fill="none" stroke={AMB} strokeWidth={10} opacity={gl} />}
        {!hideSmall && <circle cx={s.x} cy={s.y} r={g.r * g.s} fill="rgba(12,194,129,0.20)" stroke={GRN} strokeWidth={6} />}
      </Sv>
    </Win>
  );
};

/** Side labels: bottom, right and a radius line (big centre to the left wall) with its number. */
const Dims: React.FC<{ g: G; bottom?: [string, number]; right?: [string, number]; rad?: [string, number]; by?: number; to?: number; pulseB?: number; pulseR?: number }> = ({ g, bottom, right, rad, by = 60, to = INF, pulseB, pulseR }) => {
  const b = BC(g);
  return (
    <Win from={-12} to={to}>
      <Sv>
        {bottom && <St x={g.ox + (g.W * g.s) / 2} y={FL(g) + by} start={bottom[1]} pulse={pulseB}>{bottom[0]}</St>}
        {right && <St x={RT(g) + 24} y={g.oy + (g.H * g.s) / 2 + 18} anchor="start" start={right[1]} pulse={pulseR}>{right[0]}</St>}
        {rad && (
          <>
            <Ln x1={b.x} y1={b.y} x2={g.ox + 3} y2={b.y} start={rad[1]} w={4} color={C.ink} />
            <Dot x={b.x} y={b.y} start={rad[1]} color={C.ink} r={9} />
            <St x={g.ox + (g.R * g.s) / 2 + 6} y={b.y - 16} start={rad[1] + 6}>{rad[0]}</St>
          </>
        )}
      </Sv>
    </Win>
  );
};

/** The small radius: centre to the floor, with a label (`?` or r). */
const SmallR: React.FC<{ g: G; start: number; end?: number; label: 'r' | '?' }> = ({ g, start, end = INF, label }) => {
  const s = SC(g);
  return (
    <Win from={start} to={end}>
      <Sv>
        <Ln x1={s.x} y1={s.y} x2={s.x} y2={FL(g) - 3} start={start} color={VIO} w={6} />
        <Dot x={s.x} y={s.y} start={start} color={VIO} r={10} />
        <St x={s.x + 16} y={(s.y + FL(g)) / 2 + 20} anchor="start" fill={VIO} italic={label === 'r'} size={60} start={start + 8}>{label}</St>
      </Sv>
    </Win>
  );
};

/** B and S dots, the line joining them (grows from `line`), the touching point, an optional 9 | r split. */
const Cent: React.FC<{ g: G; dots: number; line: number; touch?: number; split?: number; letters?: number; to?: number }> = ({ g, dots, line, touch, split, letters, to = INF }) => {
  const f = useCurrentFrame();
  const { b, s } = unit(g);
  const t = TP(g);
  const p = ease(f, line, 18);
  const sp = split !== undefined && f >= split;
  return (
    <Win from={dots} to={to}>
      <Sv>
        {!sp && <line x1={b.x} y1={b.y} x2={b.x + (s.x - b.x) * p} y2={b.y + (s.y - b.y) * p} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />}
        {sp && <line x1={b.x} y1={b.y} x2={t.x} y2={t.y} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />}
        {sp && <line x1={t.x} y1={t.y} x2={s.x} y2={s.y} stroke={VIO} strokeWidth={9} strokeLinecap="round" />}
        <circle cx={b.x} cy={b.y} r={12} fill={C.ink} stroke="#fff" strokeWidth={3} />
        <circle cx={s.x} cy={s.y} r={12} fill={C.ink} stroke="#fff" strokeWidth={3} />
        {touch !== undefined && f >= touch && <circle cx={t.x} cy={t.y} r={10 * Math.min(1.1, pop(f, touch))} fill="#fff" stroke={C.ink} strokeWidth={5} />}
        {letters !== undefined && <St x={b.x + 16} y={b.y - 22} anchor="start" start={letters} size={52}>B</St>}
        {letters !== undefined && <St x={s.x - 18} y={s.y + 62} anchor="end" start={letters + 4} size={52}>S</St>}
      </Sv>
    </Win>
  );
};

/** A dimension segment with end caps and a label. */
const Dim: React.FC<{ a: [number, number]; b: [number, number]; start: number; color?: string; lx: number; ly: number; anchor?: 'start' | 'middle' | 'end'; label: React.ReactNode; italic?: boolean; to?: number }> = ({ a, b, start, color = C.ink, lx, ly, anchor = 'middle', label, italic = false, to = INF }) => (
  <>
    <Ln x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} start={start} end={to} color={color} w={6} cap={12} />
    <St x={lx} y={ly} anchor={anchor} fill={color} italic={italic} start={start + 8} end={to}>{label}</St>
  </>
);

/** The right triangle B-P-S (P level with B, above S), with optional side labels. */
const Tri: React.FC<{ g: G; from: number; to?: number; tint?: number; labs?: { across?: [string, number]; up?: [string, number]; slant?: [string, number] } }> = ({ g, from, to = INF, tint, labs }) => {
  const f = useCurrentFrame();
  const { b, s } = unit(g);
  const p = { x: s.x, y: b.y };
  const q = 28;
  return (
    <Win from={from} to={to}>
      <Sv>
        {tint !== undefined && <polygon points={`${b.x},${b.y} ${p.x},${p.y} ${s.x},${s.y}`} fill="rgba(123,97,255,0.16)" opacity={ease(f, tint, 12)} />}
        <Ln x1={b.x} y1={b.y} x2={p.x} y2={p.y} start={from} color={ACR} w={7} dash="14 10" />
        <Ln x1={p.x} y1={p.y} x2={s.x} y2={s.y} start={from + 10} color={UPC} w={7} dash="14 10" />
        {f > from + 24 && <path d={`M ${p.x - q} ${p.y} L ${p.x - q} ${p.y + q} L ${p.x} ${p.y + q}`} fill="none" stroke={C.ink} strokeWidth={5} />}
        {labs?.across && <St x={(b.x + p.x) / 2} y={b.y - 20} fill={ACR} start={labs.across[1]}>{labs.across[0]}</St>}
        {labs?.up && <St x={p.x + 20} y={(p.y + s.y) / 2 + 20} anchor="start" fill={UPC} start={labs.up[1]}>{labs.up[0]}</St>}
        {labs?.slant && <St x={(b.x + s.x) / 2 - 8} y={(b.y + s.y) / 2 + 66} fill={SLT} start={labs.slant[1]}>{labs.slant[0]}</St>}
      </Sv>
    </Win>
  );
};

/** Test overlay: a red dashed gap or a red lens where the two circles overlap. */
const GapLens: React.FC<{ g: G; kind: 'gap' | 'lens'; from: number; to: number; id: string }> = ({ g, kind, from, to, id }) => {
  const { b, s, d, ux, uy } = unit(g);
  const R = g.R * g.s;
  const r = g.r * g.s;
  return (
    <Win from={from} to={to}>
      <Sv>
        {kind === 'gap' && d > R + r && <line x1={b.x + ux * R} y1={b.y + uy * R} x2={s.x - ux * r} y2={s.y - uy * r} stroke={RED} strokeWidth={10} strokeDasharray="16 12" strokeLinecap="round" />}
        {kind === 'lens' && (
          <>
            <clipPath id={id}><circle cx={b.x} cy={b.y} r={R} /></clipPath>
            <circle cx={s.x} cy={s.y} r={r} fill={RED} opacity={0.6} clipPath={`url(#${id})`} />
          </>
        )}
      </Sv>
    </Win>
  );
};

// ---------- question card + choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      A box is {mk(m1, '25 wide and 18 tall')}. A circle with {mk(m2, 'radius 9 touches the left, top and bottom sides')}. A smaller circle {mk(m3, 'touches the bottom side, the right side and the big circle')}, as shown. {mk(m4, 'What is the radius of the smaller circle?')}
    </div>
  );
};

const CW = 190;
const CG = 12;
const CHO = ['2', '3', '4', '6', '7'];
const cxOf = (x: number, i: number) => x + i * (CW + CG);
const ChoiceRow: React.FC<{ x: number; y: number; from?: number; to?: number; pulses?: number[]; glow?: Record<number, [number, number]>; red?: Record<number, number>; green?: number }> = ({
  x, y, from = 0, to = INF, pulses = [], glow = {}, red = {}, green = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= to) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: CG, opacity: 1 - ease(f, to - 7, 7), ...fadeUp(f, from, 8) }}>
      {CHO.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const gl = glow[i] && f >= glow[i][0] && f < glow[i][1];
        const isRed = red[i] !== undefined && f >= red[i];
        const isGreen = i === 2 && f >= green;
        const gp = isGreen ? Math.max(1, Math.min(1.12, pop(f, green))) : 1;
        const border = isGreen ? OK : isRed ? RED : gl ? AMB : p > 0.05 ? VIO : 'transparent';
        return (
          <div key={i} style={{ width: CW, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', background: isGreen ? OK : isRed ? '#fdeaea' : C.card, color: isGreen ? '#fff' : isRed ? RED : C.ink, border: `5px solid ${border}`, borderRadius: 18, padding: '6px 0', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            <span style={{ color: isGreen ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            {isGreen ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const Pause: React.FC<{ scene: Scene }> = ({ scene }) => {
  const g = OFF(12, 940, 330);
  return (
    <>
      <QCard w={860} />
      <ChoiceRow x={60} y={760} />
      <Base g={g} />
      <Dims g={g} bottom={['25', 0]} right={['18', 0]} />
      <Countdown scene={scene} seconds={5} x={1650} y={590} tick={TICK} />
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const g = OFF(30, 498, 210);
  return (
    <>
      <Base g={g} />
      <Dims g={g} bottom={['25', -12]} right={['18', -12]} rad={['9', -12]} />
      <SmallR g={g} start={-12} label="?" />
      <Chip x={498} y={104} start={wd(scene, 0, 'wolf', 0, 4)} color={AMB} soft>Wolf's crate</Chip>
    </>
  );
};

// ---------- question ----------
const QG = (f: number) => {
  const k = ease(f, 0, 26);
  return OFF(lerp(30, 19.5, k), lerp(498, 70, k), lerp(210, 330, k));
};
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = QG(f);
  const fin = QG(999);
  const B = BC(fin);
  const S = SC(fin);
  const T_ = TP(fin);
  const pulses = [wd(scene, 4, 'two'), wd(scene, 4, 'three'), wd(scene, 4, 'four'), wd(scene, 4, 'six'), wd(scene, 4, 'seven')];
  return (
    <>
      <Base g={g} />
      <Dims g={g} bottom={['25', -12]} right={['18', -12]} rad={['9', -12]} pulseB={wd(scene, 1, 'twenty-five')} pulseR={wd(scene, 1, 'eighteen')} />
      <SmallR g={g} start={-12} label="?" />
      <Win from={wd(scene, 2, 'touches') - 4}>
        <Sv>
          <Dot x={fin.ox} y={B.y} start={wd(scene, 2, 'left')} ring />
          <Dot x={B.x} y={fin.oy} start={wd(scene, 2, 'top')} ring />
          <Dot x={B.x} y={FL(fin)} start={wd(scene, 2, 'bottom')} ring />
          <Dot x={S.x} y={FL(fin)} start={wd(scene, 3, 'bottom')} ring color={GRN} />
          <Dot x={RT(fin)} y={S.y} start={wd(scene, 3, 'right')} ring color={GRN} />
          <Dot x={T_.x} y={T_.y} start={wd(scene, 3, 'big')} ring color={GRN} />
        </Sv>
      </Win>
      <QCard x={790} w={1080} m1={wd(scene, 1, 'twenty-five', 0, -6)} m2={wd(scene, 2, 'radius')} m3={wd(scene, 3, 'smaller')} m4={wd(scene, 4, 'radius')} />
      <ChoiceRow x={790} y={650} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const g = QG(999);
  const b = BC(g);
  const a0 = wd(scene, 0, 'fills');
  return (
    <>
      <Base g={g} glow={wd(scene, 0, 'small')} />
      <Dims g={g} bottom={['25', -12]} right={['18', -12]} rad={['9', -12]} />
      <SmallR g={g} start={-12} end={at(scene, 1)} label="?" />
      <SmallR g={g} start={wd(scene, 1, 'radius')} label="r" />
      <Win from={a0}>
        <Sv>
          <Ln x1={b.x} y1={g.oy + 22} x2={b.x} y2={FL(g) - 22} start={a0} color={AMB} w={7} dash="16 10" dur={22} />
          <polygon points={`${b.x},${g.oy + 6} ${b.x - 16},${g.oy + 34} ${b.x + 16},${g.oy + 34}`} fill={AMB} />
          <polygon points={`${b.x},${FL(g) - 6} ${b.x - 16},${FL(g) - 34} ${b.x + 16},${FL(g) - 34}`} fill={AMB} />
        </Sv>
      </Win>
      <QCard x={790} w={1080} />
      <ChoiceRow x={790} y={650} />
      <EqSplit x={790} y={770} parts={[[W('Find'), wd(scene, 1, 'we')], [R_, wd(scene, 1, 'radius')]]} size={72} />
    </>
  );
};

// ---------- solution 1 ----------
const SG = OFF(22, 60, 230);
const PX = 860;

const Centers: SceneComponent = ({ scene }) => {
  const g = SG;
  const b = BC(g);
  const s = SC(g);
  const fl = FL(g);
  const rt = RT(g);
  const t = TP(g);
  void t;
  const n0 = wd(scene, 2, 'nine', 0);
  const n1 = wd(scene, 2, 'nine', 1);
  const r0 = wd(scene, 2, 'r', 0);
  const r1 = wd(scene, 2, 'r', 1);
  return (
    <>
      <Base g={g} />
      <Dims g={g} bottom={['25', -12]} right={['18', -12]} />
      <Cent g={g} dots={wd(scene, 0, 'join', 0, -8)} line={wd(scene, 0, 'join')} touch={wd(scene, 1, 'touching')} split={wd(scene, 1, 'nine')} letters={wd(scene, 0, 'centers')} />
      <Win from={n0 - 4}>
        <Sv>
          <Dim a={[b.x, b.y]} b={[g.ox + 3, b.y]} start={n0} lx={(b.x + g.ox) / 2} ly={b.y - 20} label="9" />
          <Dim a={[b.x, b.y]} b={[b.x, fl - 3]} start={n1} lx={b.x + 22} ly={(b.y + fl) / 2 + 20} anchor="start" label="9" />
          <Dim a={[s.x, s.y]} b={[rt - 3, s.y]} start={r0} color={VIO} lx={(s.x + rt) / 2} ly={s.y - 20} label="r" italic />
          <Dim a={[s.x, s.y]} b={[s.x, fl - 3]} start={r1} color={VIO} lx={s.x + 22} ly={(s.y + fl) / 2 + 20} anchor="start" label="r" italic />
        </Sv>
      </Win>
      <Label x={PX} y={210} start={wd(scene, 0, 'join')} center={false} size={60} weight={900} color={GRN}>Join the two centers</Label>
      <EqSplit x={PX} y={310} size={72} parts={[[T`BS =`, wd(scene, 1, 'length')], [T`9 +`, wd(scene, 1, 'nine')], [R_, wd(scene, 1, 'r')]]} />
      <EqSplit x={PX} y={470} size={64} parts={[[W('big center:'), wd(scene, 2, 'big')], [T`9`, n0], [W('in,'), wd(scene, 2, 'in')], [T`9`, n1], [W('up'), wd(scene, 2, 'up')]]} />
      <EqSplit x={PX} y={570} size={64} parts={[[W('small center:'), wd(scene, 2, 'small')], [R_, r0], [W('in,'), wd(scene, 2, 'in', 1)], [R_, r1], [W('up'), wd(scene, 2, 'up', 1)]]} />
    </>
  );
};

const Triangle: SceneComponent = ({ scene }) => {
  const g = SG;
  const s = SC(g);
  const b = BC(g);
  const fl = FL(g);
  const rt = RT(g);
  const a0 = wd(scene, 0, 'across');
  const w = (i: number, wo: string, n = 0) => wd(scene, i, wo, n);
  const xs = [g.ox, b.x, s.x, rt];
  return (
    <>
      <Base g={g} />
      <Dims g={g} bottom={['25', 0]} right={['18', -12]} by={152} />
      <Cent g={g} dots={-12} line={-12} touch={-12} split={-12} />
      <Tri g={g} from={w(0, 'triangle')} tint={w(0, 'under')} />
      <Win from={a0 - 2}>
        <Sv>
          <Ln x1={g.ox} y1={fl + 92} x2={rt} y2={fl + 92} start={a0} w={5} color={MET} />
          {[0, 1, 2, 3].map((k) => <Ln key={k} x1={xs[k]} y1={fl + 20} x2={xs[k]} y2={fl + 104} start={a0 + 2 * k} w={5} color={MET} />)}
          <Ln x1={g.ox} y1={fl + 20} x2={rt} y2={fl + 20} start={a0} w={5} color={MET} />
          <St x={(g.ox + b.x) / 2} y={fl + 78} start={a0 + 10}>9</St>
          <St x={(b.x + s.x) / 2} y={fl + 78} start={a0 + 10} fill={ACR}>across</St>
          <St x={(s.x + rt) / 2} y={fl + 78} start={a0 + 10} fill={VIO} italic>r</St>
        </Sv>
      </Win>
      <EqSplit x={PX} y={200} parts={[[col(ACR, T`\text{across}`) + ' =', w(0, 'across')], [T`25 -`, w(0, 'twenty-five')], [T`9 -`, w(0, 'nine')], [R_, w(0, 'r')]]} />
      <EqSplit x={PX} y={290} parts={[[col(ACR, T`\text{across}`) + ' =', w(1, "that's")], [T`16 -`, w(1, 'sixteen')], [R_, w(1, 'r')]]} />
      <EqSplit x={PX} y={380} parts={[[col(UPC, T`\text{up}`) + ' =', w(1, 'up')], [T`9 -`, w(1, 'nine')], [R_, w(1, 'r', 1)]]} />
      <Label x={PX} y={480} start={w(2, 'pythagoras')} center={false} size={52} color={C.muted}>Pythagoras</Label>
      <EqSplit x={PX} y={560} size={56} parts={[
        [col(ACR, T`(16 -`) + vc('r') + col(ACR, T`)^2`) + ' +', w(2, 'across')],
        [col(UPC, T`(9 -`) + vc('r') + col(UPC, T`)^2`) + ' =', w(2, 'up')],
        [col(SLT, T`(9 +`) + vc('r') + col(SLT, T`)^2`), w(2, 'slanted')],
      ]} />
    </>
  );
};

const Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a0 = wd(scene, 0, 'try', 0, -6);
  const b0 = at(scene, 3) + 2;
  const c0 = wd(scene, 4, 'so', 1, -8);
  const m0 = at(scene, 5) + 2;
  const m1 = m0 + 20;
  const rr = interpolate(f, [0, a0, a0 + 16, b0, b0 + 16, m0, m1], [6.5, 6.5, 3, 3, 6, 6, 4], clamp);
  const Wd = interpolate(f, [0, a0, a0 + 16, b0, b0 + 16, m0, m1], [30.8, 30.8, 25.8, 25.8, 27.8, 27.8, 25], clamp);
  const g = mkg(Wd, 9, rr, 22, 60, 230, 0);
  const fin = TRU(22, 60, 230);
  const A = b0;
  const Bn = at(scene, 5);
  const w = (i: number, wo: string, n = 0, off = 0) => wd(scene, i, wo, n, off);
  const ans = w(5, 'four');
  const end = lineEnd(scene, 5);
  const sideTxt = (name: string, c: string, v: number) => (<><span style={{ color: c }}>{name}</span> {v}</>);
  return (
    <>
      <Base g={g} />
      <Dims g={g} bottom={['25', -12]} right={['18', -12]} />
      <GapLens g={g} kind="gap" from={w(2, 'gap')} to={A} id="gap1" />
      <GapLens g={g} kind="lens" from={w(4, 'overlap')} to={m0} id="lens1" />
      <ChoiceRow x={PX} y={170} glow={{ 1: [w(0, 'three'), A], 3: [w(3, 'six'), c0 + 12] }} green={ans} red={{}} />
      <Win from={w(4, 'only')} to={Bn}>
        <Sv>
          <path d={`M ${cxOf(PX, 1)} 164 L ${cxOf(PX, 1)} 148 L ${cxOf(PX, 3) + CW} 148 L ${cxOf(PX, 3) + CW} 164`} fill="none" stroke={VIO} strokeWidth={7} strokeLinejoin="round" />
        </Sv>
      </Win>
      <Chip x={cxOf(PX, 1) + CW / 2} y={268} center start={w(2, 'small')} end={Bn} color={RED} soft>too small</Chip>
      <Chip x={cxOf(PX, 3) + CW / 2} y={268} center start={w(4, 'big')} end={Bn} color={RED} soft>too big</Chip>
      {/* r = 3 */}
      <Chip x={PX} y={370} start={w(0, 'three', 0, -6)} end={A} color={VIO} soft><Tex tex={T`${R_} = 3`} size={56} /></Chip>
      <Label x={PX} y={488} start={w(0, 'thirteen')} end={A} center={false} size={52}>{sideTxt('across', ACR, 13)}</Label>
      <Label x={PX + 330} y={488} start={w(0, 'six')} end={A} center={false} size={52}>{sideTxt('up', UPC, 6)}</Label>
      <Label x={PX + 540} y={488} start={w(0, 'twelve')} end={A} center={false} size={52}>{sideTxt('slanted', SLT, 12)}</Label>
      <EqSplit x={PX} y={550} end={A} parts={[[T`13^2 +`, w(1, 'thirteen')], [T`6^2 =`, w(1, 'six')], [T`205`, w(1, 'five')]]} />
      <EqSplit x={PX} y={630} end={A} parts={[[T`12^2 =`, w(1, 'twelve')], [T`144`, w(1, 'forty-four')]]} />
      <EqSplit x={PX} y={720} end={A} parts={[[T`205 > 144`, w(2, 'gap')]]} />
      <Chip x={PX + 420} y={716} start={w(2, 'gap', 0, 8)} end={A} color={RED} soft>gap: too small</Chip>
      {/* r = 6 */}
      <Chip x={PX} y={370} start={w(3, 'six', 0, -6)} end={Bn} color={VIO} soft><Tex tex={T`${R_} = 6`} size={56} /></Chip>
      <Label x={PX} y={488} start={w(3, 'ten')} end={Bn} center={false} size={52}>{sideTxt('across', ACR, 10)}</Label>
      <Label x={PX + 330} y={488} start={w(3, 'three')} end={Bn} center={false} size={52}>{sideTxt('up', UPC, 3)}</Label>
      <Label x={PX + 540} y={488} start={w(3, 'fifteen')} end={Bn} center={false} size={52}>{sideTxt('slanted', SLT, 15)}</Label>
      <EqSplit x={PX} y={550} end={Bn} parts={[[T`10^2 + 3^2 =`, w(3, 'one')], [T`109`, w(3, 'nine')]]} />
      <EqSplit x={PX} y={630} end={Bn} parts={[[T`15^2 =`, w(3, 'two')], [T`225`, w(3, 'twenty-five')]]} />
      <EqSplit x={PX} y={720} end={Bn} parts={[[T`109 < 225`, w(4, 'overlap')]]} />
      <Chip x={PX + 420} y={716} start={w(4, 'overlap', 0, 8)} end={Bn} color={RED} soft>overlap: too big</Chip>
      {/* the answer, then the check */}
      <Badge x={1640} y={640} value="4" start={ans} />
      <Confetti x={1640} y={640} start={end} seed={4} />
      <Chime start={end} />
      <Cent g={fin} dots={w(6, 'check')} line={w(6, 'check')} touch={w(6, 'check', 0, 14)} />
      <Tri g={fin} from={w(6, 'across')} labs={{ across: ['12', w(6, 'twelve')], up: ['5', w(6, 'five')], slant: ['13', w(6, 'thirteen')] }} />
      <EqSplit x={PX} y={360} parts={[[T`144 +`, w(7, 'forty-four')], [T`25 =`, w(7, 'twenty-five')], [T`169`, w(7, 'sixty-nine')]]} />
      <EqSplit x={PX} y={460} parts={[[T`13^2 =`, w(7, 'thirteen')], [T`169`, w(7, 'squared')]]} />
    </>
  );
};

// ---------- the frame picture (a square with a square cut out, cut into 4 strips) ----------
const STRIP_COL = ['rgba(123,97,255,0.50)', 'rgba(60,131,246,0.50)', 'rgba(245,159,10,0.55)', 'rgba(12,194,129,0.50)'];
const FramePic: React.FC<{ ox: number; oy: number; s: number; a: number; b: number; outer: React.ReactNode; inner: React.ReactNode; strip: React.ReactNode; t: { outer: number; outerLab: number; inner: number; innerLab: number; cut: number; lab: number; slide?: number }; row?: { x: number; y: number }; to?: number }> = ({
  ox, oy, s, a, b, outer, inner, strip, t, row, to = INF,
}) => {
  const f = useCurrentFrame();
  const o = (a + b) * s;
  const i = (a - b) * s;
  const lw = a * s;
  const lh = b * s;
  const c0: [number, number, number][] = [
    [ox + lw / 2, oy + lh / 2, 0],
    [ox + o - lh / 2, oy + lw / 2, 90],
    [ox + o - lw / 2, oy + o - lh / 2, 0],
    [ox + lh / 2, oy + o - lw / 2, 90],
  ];
  const p = t.slide === undefined ? 0 : ease(f, t.slide, 26);
  return (
    <Win from={t.outer} to={to}>
      <Sv>
        <rect x={ox} y={oy} width={o} height={o} fill="rgba(123,97,255,0.16)" stroke={VIO} strokeWidth={5} />
        <St x={ox + o / 2} y={oy - 18} start={t.outerLab}>{outer}</St>
        {f >= t.inner && <rect x={ox + (o - i) / 2} y={oy + (o - i) / 2} width={i} height={i} fill="#fff" stroke={VIO} strokeWidth={5} opacity={ease(f, t.inner, 10)} />}
        <St x={ox + o / 2} y={oy + o / 2 + 18} size={50} start={t.innerLab}>{inner}</St>
        {f >= t.cut && c0.map(([cx, cy, ang], k) => {
          const tx = row ? row.x + k * (lw + 30) + lw / 2 : cx;
          const ty = row ? row.y : cy;
          const x = lerp(cx, tx, p);
          const y = lerp(cy, ty, p);
          const rot = lerp(ang, 0, p);
          return (
            <g key={k} transform={`translate(${x} ${y}) rotate(${rot})`} opacity={ease(f, t.cut, 10)}>
              <rect x={-lw / 2} y={-lh / 2} width={lw} height={lh} fill={STRIP_COL[k]} stroke="#fff" strokeWidth={4} rx={6} />
              {f >= t.lab && <text x={0} y={17} fontSize={50} fontWeight={900} textAnchor="middle" fill={C.ink} opacity={ease(f, t.lab, 8)}>{strip}</text>}
            </g>
          );
        })}
      </Sv>
    </Win>
  );
};
const tsp = (a: string) => (<>{a}<tspan fill={VIO} fontStyle="italic"> r</tspan></>);

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, wo: string, n = 0, off = 0) => wd(scene, i, wo, n, off);
  const g = TRU(16, 60, 150);
  const L2 = at(scene, 1);
  const L4 = at(scene, 3);
  const L5 = at(scene, 4);
  const L8 = at(scene, 7);
  const rows: [number, number, string][] = [[2, 72, 'seventy-two'], [3, 108, 'eight'], [4, 144, 'forty-four'], [6, 216, 'sixteen'], [7, 252, 'fifty-two']];
  const only = w(6, 'only');
  return (
    <>
      <Base g={g} to={L4} />
      {/* L1 */}
      <Win from={w(0, 'slanted') - 6} to={L2}>
        <EqSplit x={540} y={420} size={72} parts={[
          [col(SLT, T`\text{slanted}^2`) + ' -', w(0, 'slanted')],
          [col(UPC, T`\text{up}^2`) + ' =', w(0, 'up')],
          [col(ACR, T`\text{across}^2`), w(0, 'across')],
        ]} />
      </Win>
      {/* L2-L3 */}
      <FramePic ox={520} oy={210} s={30} a={9} b={4} to={L4}
        outer={<>9 + <tspan fill={VIO} fontStyle="italic">r</tspan></>} inner={<>9 − <tspan fill={VIO} fontStyle="italic">r</tspan></>} strip={<>9 × <tspan fill={VIO} fontStyle="italic">r</tspan></>}
        t={{ outer: w(1, 'picture'), outerLab: w(1, 'plus'), inner: w(1, 'square', 1), innerLab: w(1, 'minus'), cut: w(2, 'cuts'), lab: w(2, 'nine'), slide: w(2, 'r', 0, 4) }} row={{ x: 520, y: 705 }} />
      <EqSplit x={960} y={210} end={L4} size={56} parts={[[T`(9 + ${R_})^2 - (9 - ${R_})^2 =`, w(2, 'frame')], [T`\text{frame}`, w(2, 'frame', 0, 6)]]} />
      <EqSplit x={960} y={320} end={L4} size={56} parts={[[T`\text{frame} = 4 \times`, w(2, 'four')], [T`9${R_}`, w(2, 'nine')]]} />
      <EqSplit x={960} y={430} end={L4} size={56} parts={[[T`4 \times 9${R_} =`, w(2, "that's")], [T`36${R_}`, w(2, 'thirty-six')]]} />
      {/* L4-L5 */}
      <Win from={L4} to={L8}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 130, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', gap: 50 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Tex tex={T`(16 - ${R_})^2`} size={84} />
            <div style={{ fontSize: 50, fontWeight: 800, color: ACR, marginTop: 16, opacity: ease(f, w(4, 'whole-number'), 10) }}>↑ whole number squared</div>
          </div>
          <div style={{ opacity: ease(f, w(3, 'equals'), 8) }}><Tex tex="=" size={84} /></div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ opacity: ease(f, w(3, 'thirty-six'), 8) }}><Tex tex={T`36${R_}`} size={84} /></div>
            <div style={{ fontSize: 50, fontWeight: 800, color: GRN, marginTop: 16, opacity: ease(f, w(4, 'thirty-six'), 10) }}>↑ perfect square too</div>
          </div>
        </div>
      </Win>
      {/* L6-L7 */}
      {rows.map(([n, p, word], k) => {
        const hot = k === 2;
        const dim = f >= only && !hot;
        const c = hot && f >= w(6, 'forty-four') ? OK : dim ? MET : C.ink;
        return (
          <Win key={k} from={L5 + 100} to={L8}>
            <EqSplit x={220} y={372 + k * 82} size={64} color={c}
              parts={[[T`36 \times ${n} =`, w(5, word, 0, -14)], [`${p}`, w(5, word)], ...(hot ? [[T`= 12^2`, w(6, 'twelve')] as Part] : [])]} />
          </Win>
        );
      })}
      <EqSplit x={1130} y={540} end={L8} size={72} parts={[[T`16 -`, w(6, 'sixteen')], [T`4 =`, w(6, 'four')], [T`12`, w(6, 'twelve', 1)]]} />
      {/* L8 */}
      <Win from={L8}>
        <div style={{ position: 'absolute', left: 150, top: 330, width: 1620, boxSizing: 'border-box', textAlign: 'center', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 30, padding: '30px 40px', fontSize: 60, fontWeight: 900, lineHeight: 1.25, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, w(7, 'pick'), 10) }}>
          Both circles on the same floor? <span style={{ color: GRN }}>Use the frame.</span>
        </div>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, wo: string, n = 0, off = 0) => wd(scene, i, wo, n, off);
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const L4 = at(scene, 3);
  const L5 = at(scene, 4);
  const gA = mkg(30.8 - 5, 9, 2, 20, 80, 300);
  const gB = mkg(30.8 - 3, 9, 7, 20, 80, 300);
  const gT = TRU(26, 80, 330);
  const fl = FL(gT);
  const sT = SC(gT);
  const x18 = gT.ox + 18 * gT.s;
  const rt = RT(gT);
  return (
    <>
      <ChoiceRow x={60} y={130} red={{ 0: w(0, 'two'), 4: w(1, 'seven') }} />
      {/* L1 */}
      <Base g={gA} from={w(0, 'two', 0, -4)} to={L2} />
      <GapLens g={gA} kind="gap" from={w(0, 'gap')} to={L2} id="gap2" />
      <Box x={900} y={330} w={960} h={190} start={w(0, 'two')} end={L2} />
      <Label x={940} y={360} start={w(0, 'two')} end={L2} center={false} size={56} w={880} color={RED}>2 is even smaller than 3: the gap is even wider</Label>
      {/* L2 */}
      <Base g={gB} from={L2 - 2} to={L3} />
      <GapLens g={gB} kind="lens" from={w(1, 'overlap')} to={L3} id="lens2" />
      <Box x={900} y={330} w={960} h={190} start={w(1, 'seven')} end={L3} />
      <Label x={940} y={360} start={w(1, 'seven')} end={L3} center={false} size={56} w={880} color={RED}>7 is bigger than 6: the overlap only gets worse</Label>
      {/* L3-L4 */}
      <Base g={gT} from={L3 - 2} to={L5} />
      <Win from={w(2, 'leftover')} to={L5}>
        <Sv>
          <rect x={x18} y={gT.oy} width={rt - x18} height={gT.H * gT.s} fill="rgba(239,67,67,0.22)" />
          <rect x={x18} y={gT.oy} width={rt - x18} height={gT.H * gT.s} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="14 10" />
        </Sv>
      </Win>
      <Win from={w(2, 'twenty-five')} to={L4}>
        <Sv>
          <Ln x1={gT.ox} y1={gT.oy - 24} x2={rt} y2={gT.oy - 24} start={w(2, 'twenty-five')} color={C.ink} w={6} cap={12} />
          <Ln x1={x18} y1={gT.oy - 24} x2={rt} y2={gT.oy - 24} start={w(2, 'eighteen')} color={RED} w={8} cap={14} />
          <St x={(gT.ox + rt) / 2} y={gT.oy - 44} start={w(2, 'twenty-five')}>25</St>
        </Sv>
      </Win>
      <EqSplit x={960} y={380} end={L4} size={72} parts={[[T`25 -`, w(2, 'twenty-five')], [T`18 =`, w(2, 'eighteen')], [rc('7'), w(2, 'eighteen', 0, 6)]]} />
      <Win from={w(3, 'tucks')} to={L5}>
        <Sv>
          <Ln x1={x18} y1={gT.oy - 6} x2={x18} y2={fl + 24} start={w(3, 'tucks')} color={C.ink} w={5} dash="12 10" />
          <clipPath id="poke"><rect x={0} y={0} width={x18} height={1080} /></clipPath>
          <circle cx={sT.x} cy={sT.y} r={gT.r * gT.s} fill={AMB} opacity={0.9} clipPath="url(#poke)" />
          <circle cx={sT.x} cy={sT.y} r={gT.r * gT.s} fill="none" stroke={GRN} strokeWidth={6} />
          <circle cx={x18 - 6} cy={sT.y} r={44} fill="none" stroke={AMB} strokeWidth={7} />
        </Sv>
      </Win>
      <Label x={960} y={380} start={w(3, 'tucks')} end={L5} center={false} size={56} w={880} color={C.ink}>The small circle <span style={{ color: AMB }}>pokes out</span> of the strip</Label>
      {/* L5 */}
      <EqSplit x={170} y={430} size={80} parts={[[T`\text{across} = 16`, w(4, 'sixteen')]]} />
      <Strike x={150} y={492} w={500} start={w(4, 'forgetting')} />
      <EqSplit x={840} y={430} size={80} parts={[[col(OK, T`\text{across} = 16 -`) + vc('r'), w(4, 'subtract')]]} />
    </>
  );
};

// ---------- variant ----------
const VG = mkg(38.9, 12, 7.7, 20, 80, 200);
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, wo: string, n = 0, off = 0) => wd(scene, i, wo, n, off);
  return (
    <>
      <Base g={VG} />
      <Dims g={VG} bottom={['27', w(0, 'twenty-seven')]} right={['24', w(0, 'twenty-four')]} rad={['12', w(1, 'twelve')]} />
      <SmallR g={VG} start={w(2, 'radius')} label="?" />
      <Chip x={1000} y={230} start={w(0, 'box')} color={GRN} soft>Box: 27 wide, 24 tall</Chip>
      <Chip x={1000} y={340} start={w(1, 'circle')} color={C.ink} soft>big circle: radius 12</Chip>
      <Chip x={1000} y={450} start={w(2, 'smaller')} color={VIO} soft>small circle: radius <V>?</V></Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const g = mkg(38.9, 12, 7.7, 15, 640, 250);
  return (
    <>
      <Chip x={60} y={200} start={0} color={GRN} soft>Box: 27 wide, 24 tall</Chip>
      <Chip x={60} y={310} start={0} color={C.ink} soft>big circle: radius 12</Chip>
      <Chip x={60} y={420} start={0} color={VIO} soft>small circle: radius <V>?</V></Chip>
      <Base g={g} />
      <Dims g={g} bottom={['27', 0]} right={['24', 0]} rad={['12', 0]} />
      <SmallR g={g} start={0} label="?" />
      <Countdown scene={scene} seconds={5} x={1650} y={590} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, wo: string, n = 0, off = 0) => wd(scene, i, wo, n, off);
  const L4 = at(scene, 3);
  const m0 = w(3, 'three', 0, -2);
  const m1 = m0 + 22;
  const r = interpolate(f, [m0, m1], [7.7, 3], clamp);
  const g = mkg(f < m0 ? 38.9 : 12 + r + 2 * Math.sqrt(12 * r), 12, r, 20, 80, 200);
  const end = lineEnd(scene, 3);
  return (
    <>
      <Win from={0} to={L4}>
        <EqSplit x={100} y={200} parts={[[col(ACR, T`\text{across}`) + ' =', w(0, 'across')], [T`27 -`, w(0, 'twenty-seven')], [T`12 -`, w(0, 'twelve')], [R_, w(0, 'r')]]} />
        <EqSplit x={100} y={300} parts={[[col(ACR, T`\text{across}`) + ' =', w(0, "that's")], [T`15 -`, w(0, 'fifteen')], [R_, w(0, 'r', 1)]]} />
      </Win>
      <FramePic ox={780} oy={200} s={26} a={12} b={4.5} to={L4}
        outer={<>12 + <tspan fill={VIO} fontStyle="italic">r</tspan></>} inner={<>12 − <tspan fill={VIO} fontStyle="italic">r</tspan></>} strip={<>12 × <tspan fill={VIO} fontStyle="italic">r</tspan></>}
        t={{ outer: w(1, 'frame'), outerLab: w(1, 'frame', 0, 6), inner: w(1, 'frame', 0, 12), innerLab: w(1, 'frame', 0, 16), cut: w(1, 'four'), lab: w(1, 'twelve') }} />
      <EqSplit x={1260} y={260} end={L4} size={56} parts={[[T`4 \times`, w(1, 'four')], [T`12${R_} =`, w(1, 'twelve')], [T`48${R_}`, w(1, 'forty-eight')]]} />
      <EqSplit x={1260} y={360} end={L4} size={56} parts={[[T`(15 - ${R_})^2 =`, w(1, 'across')], [T`48${R_}`, w(1, 'forty-eight')]]} />
      <Label x={100} y={640} start={w(2, 'if')} end={L4} center={false} size={52}>Whole <V>r</V>? Then 48<V>r</V> is a perfect square.</Label>
      <Label x={100} y={720} start={w(2, 'test')} end={L4} center={false} size={52} color={GRN}>Test the first one that works.</Label>
      <Win from={L4 - 2}>
        <Base g={g} from={L4 - 2} />
        <Dims g={g} bottom={['27', -12]} right={['24', -12]} rad={['12', -12]} />
        <SmallR g={g} start={-12} label="r" />
      </Win>
      <Badge x={1620} y={640} value="3" start={w(3, 'three')} />
      <Confetti x={1620} y={640} start={end} seed={3} />
      <Chime start={end} />
      <EqSplit x={1000} y={200} parts={[[T`15 -`, w(4, 'fifteen')], [T`3 =`, w(4, 'three')], [T`12`, w(4, 'twelve')]]} />
      <EqSplit x={1000} y={300} parts={[[T`12^2 =`, w(4, 'twelve', 1)], [T`144`, w(4, 'forty-four')]]} />
      <EqSplit x={1000} y={400} parts={[[T`48 \times`, w(4, 'forty-eight')], [T`3 =`, w(4, 'three', 1)], [T`144`, w(4, 'forty-four')]]} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const g = TRU(26, 100, 200);
  const { b, s } = unit(g);
  const t = TP(g);
  const w = (i: number, wo: string, n = 0, off = 0) => wd(scene, i, wo, n, off);
  const nx = 0.385;
  const ny = -0.923;
  const L3 = at(scene, 2);
  return (
    <>
      <Base g={g} to={L3} />
      <Dims g={g} bottom={['25', -12]} right={['18', -12]} to={L3} />
      <Cent g={g} dots={w(0, 'join', 0, -6)} line={w(0, 'join')} touch={w(0, 'join', 0, 20)} split={w(0, 'radii')} to={L3} />
      <Win from={w(0, 'radii')} to={at(scene, 1)}>
        <Sv>
          <St x={(b.x + t.x) / 2 + nx * 44} y={(b.y + t.y) / 2 + ny * 44 + 16}>9</St>
          <St x={(t.x + s.x) / 2 + nx * 44} y={(t.y + s.y) / 2 + ny * 44 + 16} fill={VIO} italic>r</St>
        </Sv>
      </Win>
      <Tri g={g} from={w(1, 'right')} to={L3} tint={w(1, 'right', 0, 10)} labs={{ across: ['across', w(1, 'across')], up: ['up', w(1, 'up')], slant: ['slanted', w(1, 'gaps')] }} />
      <Box x={900} y={230} w={960} h={200} start={w(0, 'join')} end={L3} color={GRN} />
      <Label x={940} y={254} start={w(0, 'join')} end={L3} center={false} size={56} w={880}>Touching circles: centers are the radii <span style={{ color: GRN }}>added</span> apart</Label>
      <Box x={900} y={490} w={960} h={140} start={w(1, 'pythagoras')} end={L3} color={VIO} />
      <Label x={940} y={520} start={w(1, 'pythagoras')} end={L3} center={false} size={60} w={880} color={VIO}>Pythagoras finishes it</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Next time two circles squeeze into a box, connect their centers. Happy packing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-centers': Centers,
  'sol1-triangle': Triangle,
  'sol1-test': Test,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale figure with a purple "?" radius. No answer, no choices.
export const Thumb: React.FC = () => {
  const s = 16;
  const ox = 20;
  const oy = 90;
  const g = mkg(30.8, 9, 6.5, s, ox, oy);
  const b = BC(g);
  const sm = SC(g);
  const fl = FL(g);
  const lab = { fontFamily: 'inherit', fontWeight: 900, stroke: '#fff', strokeWidth: 10, paintOrder: 'stroke' } as const;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Fits Just', <span key="u" style={{ color: RED }}>Right?</span>]}>
      <svg width={660} height={520} viewBox="0 0 660 520">
        <rect x={ox} y={oy} width={g.W * s} height={g.H * s} fill="#fff" stroke="#333" strokeWidth={7} />
        <circle cx={b.x} cy={b.y} r={g.R * s} fill="#eef0f7" stroke="#333" strokeWidth={7} />
        <circle cx={sm.x} cy={sm.y} r={g.r * s} fill="rgba(12,194,129,0.25)" stroke={GRN} strokeWidth={8} />
        <line x1={sm.x} y1={sm.y} x2={sm.x} y2={fl - 3} stroke={VIO} strokeWidth={8} strokeLinecap="round" />
        <circle cx={sm.x} cy={sm.y} r={9} fill={VIO} />
        <text x={sm.x + 16} y={(sm.y + fl) / 2 + 28} fontSize={84} fill={VIO} textAnchor="start" style={lab}>?</text>
        <line x1={b.x} y1={b.y} x2={ox + 3} y2={b.y} stroke="#333" strokeWidth={6} strokeLinecap="round" />
        <text x={ox + (g.R * s) / 2 + 4} y={b.y - 14} fontSize={64} fill={C.ink} textAnchor="middle" style={lab}>9</text>
        <text x={ox + (g.W * s) / 2} y={fl + 76} fontSize={76} fill={C.ink} textAnchor="middle" style={lab}>25</text>
        <text x={ox + g.W * s + 14} y={oy + (g.H * s) / 2 + 26} fontSize={76} fill={C.ink} textAnchor="start" style={lab}>18</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void ease;
