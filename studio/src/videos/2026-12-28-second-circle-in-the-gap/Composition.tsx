import React from 'react';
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

export const SLUG = '2026-12-28-second-circle-in-the-gap';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.2)';
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WCACHE: Record<string, [string, number][]> = {};
/** Spoken words of line i with frame (relative to the line's start); hyphenated words ("thirty-six") are split. */
const WS = (s: Scene, i: number) => {
  const key = `${s.id}:${i}`;
  if (!WCACHE[key]) {
    const raw = (WORDS as unknown as Words)[key];
    WCACHE[key] = raw.flatMap(([w, f]) => w.split('-').map((p, k) => [p, f + k * 4] as [string, number]));
  }
  return WCACHE[key];
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = word within the phrase, `nth` = which occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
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
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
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

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Dim wrapper: full opacity in [from, to), dimmed after `to`; gone before `from` / after `kill`. */
const Dim: React.FC<{ from: number; to?: number; kill?: number; children: React.ReactNode }> = ({ from, to = INF, kill = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= kill) return null;
  const o = ease(f, from, 10) * (1 - 0.62 * ease(f, to, 12)) * (1 - ease(f, kill - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};


// ---------- the figure (SVG, in "figure px" = the brief's 1920x1080 coordinates) ----------
type Circ3 = [number, number, number]; // cx, cy, r
type Geo = Circ3[]; // [16-circle, 9-circle, omega 1, omega 2] (variant: [36, 9, first, second])
const PNK = '#e0559a';
const STK = [BLU, PNK, VIO, GRN];
const FIL = ['rgba(60, 131, 246, 0.14)', 'rgba(224, 85, 154, 0.14)', VT, 'rgba(12, 194, 129, 0.22)'];
const GA: Geo = [[420, 540, 260], [934, 546, 254], [678.5, 735.8, 64.2], [764, 771.6, 28.4]]; // off scale (no ruler)
const GB: Geo = [[330, 512, 288], [762, 638, 162], [576.9, 747.1, 52.9], [644.2, 778.6, 21.4]]; // true scale, 18 px per unit
const GC: Geo = [[-293.7, 224, 576], [570.3, 476, 324], [200, 694.2, 105.8], [334.7, 757.2, 42.8]]; // zoom, 36 px per unit
const GD: Geo = [[500, 570, 230], [895.5, 630, 170], [712.7, 750.8, 49.2], [645.4, 777, 23]]; // variant, off scale
const GE: Geo = [[400, 440, 360], [760, 710, 90], [640, 760, 40], [580, 777.5, 22.5]]; // variant answer, true scale
const GH1: Circ3 = [502.8, 774.1, 25.9]; // trap ghosts, in GB
const GH2: Circ3 = [462.9, 784.7, 15.3];
const mixN = (a: number, b: number, t: number) => a + (b - a) * t;
const mixG = (a: Geo, b: Geo, t: number): Geo => a.map((c, i) => c.map((v, k) => mixN(v, b[i][k], t)) as Circ3);
type View = { s: number; tx: number; ty: number };
const mixV = (a: View, b: View, t: number): View => ({ s: mixN(a.s, b.s, t), tx: mixN(a.tx, b.tx, t), ty: mixN(a.ty, b.ty, t) });
const V_INTRO: View = { s: 1, tx: 300, ty: -15 };
const V_Q: View = { s: 0.46, tx: -4, ty: 404 };
const V_B: View = { s: 0.9, tx: 10, ty: -30 };
const V_C: View = { s: 0.86, tx: 40, ty: 10 };
const V_S: View = { s: 0.6, tx: 22, ty: 200 };
const V_VAR: View = { s: 0.8, tx: -134, ty: 110 };
const V_VP: View = { s: 0.6, tx: -90, ty: 280 };
const V_E: View = { s: 0.85, tx: 25, ty: 90 };
const LINE_Y = 800;
const grow = (c: Circ3, k: number): Circ3 => [c[0], LINE_Y - c[2] * k, c[2] * k]; // a circle sitting on the line, scaled by k

const VCtx = React.createContext(1);
const useS = () => React.useContext(VCtx);

/** A group that fades in at `start` (SVG). */
const GS: React.FC<{ start: number; end?: number; dur?: number; children: React.ReactNode }> = ({ start, end = INF, dur = 10, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <g opacity={ease(f, start, dur) * (1 - ease(f, end - 7, 7))}>{children}</g>;
};
const FSeg: React.FC<{ x1: number; y1: number; x2: number; y2: number; color?: string; w?: number; dash?: boolean; start: number; end?: number; dur?: number }> = ({
  x1, y1, x2, y2, color = C.ink, w = 6, dash = false, start, end = INF, dur = 16,
}) => {
  const f = useCurrentFrame();
  const s = useS();
  const p = ease(f, start, dur);
  return (
    <GS start={start} end={end} dur={2}>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w / s} strokeLinecap="round" strokeDasharray={dash ? `${14 / s} ${12 / s}` : undefined} />
    </GS>
  );
};
const FLab: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; end?: number; anchor?: 'middle' | 'start' | 'end' }> = ({
  x, y, parts, size = 56, color = C.ink, end = INF, anchor = 'middle',
}) => {
  const f = useCurrentFrame();
  const s = useS();
  return (
    <GS start={parts[0][1]} end={end} dur={2}>
      <text x={x} y={y} fontSize={size / s} fontWeight={900} textAnchor={anchor} fill={color} stroke={C.bg} strokeWidth={14 / s} paintOrder="stroke" strokeLinejoin="round">
        {parts.map(([t, st], i) => (
          <tspan key={i} fillOpacity={ease(f, st, 8)} strokeOpacity={ease(f, st, 8)}>{t}</tspan>
        ))}
      </text>
    </GS>
  );
};
const FBr: React.FC<{ x1: number; x2: number; y: number; label: string; color: string; start: number; end?: number; size?: number; below?: boolean }> = ({ x1, x2, y, label, color, start, end = INF, size = 56, below = false }) => {
  const f = useCurrentFrame();
  const s = useS();
  const p = ease(f, start, 16);
  return (
    <GS start={start} end={end} dur={4}>
      <path d={`M${x1} ${y - 12} V${y} H${x1 + (x2 - x1) * p} ${p >= 1 ? `V${y - 12}` : ''}`} fill="none" stroke={color} strokeWidth={7 / s} strokeLinecap="round" strokeLinejoin="round" />
      <text x={(x1 + x2) / 2} y={y + (below ? 52 / s : (size / s) * 0.35)} fontSize={size / s} fontWeight={900} textAnchor="middle" fill={color} stroke={C.bg} strokeWidth={14 / s} paintOrder="stroke" strokeLinejoin="round" opacity={ease(f, start + 8, 8)}>{label}</text>
    </GS>
  );
};
const FRight: React.FC<{ x: number; y: number; dx: number; dy: number; start: number; end?: number; color?: string }> = ({ x, y, dx, dy, start, end = INF, color = C.ink }) => {
  const s = useS();
  const k = 26;
  return (
    <GS start={start} end={end}>
      <path d={`M${x + dx * k} ${y} L${x + dx * k} ${y + dy * k} L${x} ${y + dy * k}`} fill="none" stroke={color} strokeWidth={5 / s} />
    </GS>
  );
};
const FPoly: React.FC<{ pts: [number, number][]; fill: string; start: number; end?: number }> = ({ pts, fill, start, end = INF }) => (
  <GS start={start} end={end} dur={14}>
    <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} />
  </GS>
);
const FCirc: React.FC<{ c: Circ3; fill?: string; stroke: string; start: number; end?: number; dash?: boolean; w?: number }> = ({ c, fill = 'none', stroke, start, end = INF, dash = false, w = 6 }) => {
  const s = useS();
  return (
    <GS start={start} end={end} dur={14}>
      <circle cx={c[0]} cy={c[1]} r={c[2]} fill={fill} stroke={stroke} strokeWidth={w / s} strokeDasharray={dash ? `${18 / s} ${14 / s}` : undefined} />
    </GS>
  );
};

type FigProps = {
  g: Geo; v: View; line: [number, number]; op?: number[]; hi?: boolean[]; pu?: number[]; tag?: boolean; clip?: boolean; children?: React.ReactNode;
};
const Fig: React.FC<FigProps> = ({ g, v, line, op = [1, 1, 1, 1], hi = [], pu = [], tag = false, clip = false, children }) => {
  const { s, tx, ty } = v;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      <VCtx.Provider value={s}>
        <defs>
          <clipPath id="figclip"><rect x={-2000} y={(150 - ty) / s} width={5000} height={3000} /></clipPath>
        </defs>
        <g transform={`translate(${tx} ${ty}) scale(${s})`}>
          <line x1={line[0]} y1={LINE_Y} x2={line[1]} y2={LINE_Y} stroke={C.ink} strokeWidth={7 / s} strokeLinecap="round" />
          {g.map(([cx, cy, r], i) => {
            const o = op[i] ?? 1;
            if (o <= 0.001) return null;
            const rr = r * (1 + 0.18 * (pu[i] ?? 0));
            const faint = clip && i === 0;
            return (
              <g key={i} opacity={o * (faint ? 0.35 : 1)} clipPath={faint ? 'url(#figclip)' : undefined}>
                <circle cx={cx} cy={cy - (rr - r)} r={rr} fill={FIL[i]} stroke={STK[i]} strokeWidth={(hi[i] ? 11 : 6) / s} />
                {i < 2 && !faint && <circle cx={cx} cy={cy} r={8 / s} fill={STK[i]} />}
              </g>
            );
          })}
          {tag && (
            <text x={Math.max(g[0][0] + g[0][2], g[1][0] + g[1][2]) + 24} y={LINE_Y - 14 / s} fontSize={48 / s} fontWeight={800} fill={C.muted}>not to scale</text>
          )}
          {children}
        </g>
      </VCtx.Provider>
    </svg>
  );
};

/** The radius segments with their numbers of the off-scale figures; `fade` goes 1 -> 0 as the figure turns to scale. */
const RadLabels: React.FC<{ g: Geo; a: string; b: string; start?: number; sa?: number; sb?: number; fade?: number }> = ({ g, a, b, start = 0, sa, sb, fade = 1 }) => {
  const f = useCurrentFrame();
  const s = useS();
  const sta = sa ?? start, stb = sb ?? start;
  return (
    <g opacity={fade}>
      <GS start={sta}>
        <line x1={g[0][0]} y1={g[0][1]} x2={g[0][0] - g[0][2]} y2={g[0][1]} stroke={BLU} strokeWidth={6 / s} />
        <text x={g[0][0] - g[0][2] / 2} y={g[0][1] - 14 / s} fontSize={64 / s} fontWeight={900} textAnchor="middle" fill={BLU} stroke={C.bg} strokeWidth={10 / s} paintOrder="stroke" opacity={ease(f, sta, 8)}>{a}</text>
      </GS>
      <GS start={stb}>
        <line x1={g[1][0]} y1={g[1][1]} x2={g[1][0] + g[1][2]} y2={g[1][1]} stroke={PNK} strokeWidth={6 / s} />
        <text x={g[1][0] + g[1][2] / 2} y={g[1][1] - 14 / s} fontSize={64 / s} fontWeight={900} textAnchor="middle" fill={PNK} stroke={C.bg} strokeWidth={10 / s} paintOrder="stroke" opacity={ease(f, stb, 8)}>{b}</text>
      </GS>
    </g>
  );
};

// ---------- question card and choices ----------
const CHOICES = [T`\dfrac{144}{169}`, T`\dfrac{144}{121}`, T`\dfrac{36}{25}`, T`\dfrac{12}{7}`, T`\dfrac{144}{49}`];
const LET = ['A', 'B', 'C', 'D', 'E'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '8px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.24, ...fadeUp(f, 0, 8) }}>
      Circles with {mk(m1, 'radii 16 and 9')} are externally tangent, and both are tangent to line ℓ on the same side. {mk(m2, 'Circle ω₁ sits in the gap between them, tangent to both and to ℓ.')} {mk(m3, 'Circle ω₂ sits in the gap between ω₁ and the circle of radius 9, tangent to both and to ℓ.')} {mk(m4, 'What is the radius of ω₂?')}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; start?: number; gap?: number }> = ({ x, y, size, pulses = [], start = 0, gap = 24 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ background: C.card, color: C.ink, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ fontSize: size, fontWeight: 900, color: VIO }}>{LET[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; start: number }> = ({ x, y, w, sz, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, start, 8) }}>
      Circles with radii 36 and 9 rest on a line and touch. One circle fills the gap. A second circle fits between that one and the circle of radius 36. What is its radius?
    </div>
  );
};

/** One KaTeX row whose text changes at given frames (cancellations): items = [tex, from]. */
const Seq: React.FC<{ x: number; y: number; items: [string, number][]; size?: number }> = ({ x, y, items, size = 56 }) => {
  const f = useCurrentFrame();
  if (f < items[0][1]) return null;
  let cur = items[0][0];
  for (const [t, s] of items) if (f >= s) cur = t;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, items[0][1], 10), transform: `translateY(${(1 - ease(f, items[0][1], 12)) * 16}px)` }}>
      <Tex tex={cur} size={size} />
    </div>
  );
};

const LINE_A: [number, number] = [100, 1260];
const LINE_B: [number, number] = [34, 935];
const LINE_C: [number, number] = [0, 930];
const LINE_D: [number, number] = [220, 1110];
const LINE_E: [number, number] = [20, 880];
const pls = (f: number, t: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / 34)));

/** Names of the two gap circles, under the line. */
const Names: React.FC<{ end?: number }> = ({ end = INF }) => (
  <>
    <FLab x={630} y={LINE_Y + 100} parts={[['ω₁', 0]]} color={VIO} size={48} end={end} />
    <FLab x={815} y={LINE_Y + 100} parts={[['ω₂', 0]]} color={GRN} size={48} end={end} />
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wf(scene, 0, 'circle');
  const m1 = ease(f, t1, 30);
  const t2 = wf(scene, 0, 'smaller one');
  const g: Geo = [GA[0], GA[1], [GA[2][0], GA[2][1] - (1 - m1) * 500, GA[2][2]], grow(GA[3], ease(f, t2, 14))];
  return (
    <>
      <Fig g={g} v={V_INTRO} line={LINE_A} op={[1, 1, m1, f >= t2 ? 1 : 0]} tag>
        <RadLabels g={GA} a="16" b="9" />
      </Fig>
      <Chip x={960} y={104} center start={t2} color={VIO} size={76}>How tiny?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 4, 'forty four over', 0, 0, 0), wf(scene, 4, 'forty four over', 0, 0, 1), wf(scene, 4, 'thirty six over'), wf(scene, 4, 'twelve over'), wf(scene, 4, 'forty four over', 0, 0, 2)];
  const p1 = pls(f, wf(scene, 2, 'omega one'));
  const p2 = pls(f, wf(scene, 3, 'omega two'));
  return (
    <>
      <Fig g={GA} v={mixV(V_INTRO, V_Q, k)} line={LINE_A} pu={[0, 0, p1, p2]} tag>
        <RadLabels g={GA} a="16" b="9" />
        <Names />
      </Fig>
      <QCard x={40} y={122} w={1840} sz={48} m1={wf(scene, 1, 'radii sixteen')} m2={wf(scene, 2, 'omega one')} m3={wf(scene, 3, 'omega two')} m4={wf(scene, 4, 'what is')} />
      <ChoiceRow x={40} y={388} size={48} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const tr = wf(scene, 0, 'omega one');
  const tt = wf(scene, 0, 'omega two');
  return (
    <>
      <QCard x={40} y={122} w={1840} sz={48} />
      <ChoiceRow x={40} y={388} size={48} />
      <Fig g={GA} v={V_Q} line={LINE_A} tag>
        <RadLabels g={GA} a="16" b="9" />
        <Names />
      </Fig>
      <Chip x={860} y={560} start={tr} color={VIO} soft size={56}>radius of ω₁ = r</Chip>
      <Chip x={860} y={680} start={tt} color={GRN} soft size={56}>radius of ω₂ = t</Chip>
      <Chip x={1460} y={610} start={wf(scene, 0, 'we want')} color={GRN} size={72}>find t</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={40} y={122} w={1840} sz={48} />
    <ChoiceRow x={40} y={388} size={48} />
    <Fig g={GA} v={V_Q} line={LINE_A} tag>
      <RadLabels g={GA} a="16" b="9" />
      <Names />
    </Fig>
    <Countdown scene={scene} seconds={5} x={1620} y={625} tick={TICK} />
  </>
);

// ---------- solution 1: the big circles ----------
const SolBig: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tm = wf(scene, 0, 'draw it to scale');
  const m = ease(f, tm, 40);
  const fade = 1 - ease(f, tm, 14);
  const tJoin = Math.max(wf(scene, 0, 'join their centers'), tm + 42);
  const t2 = wf(scene, 2, 'sixteen and nine');
  const tDiff = wf(scene, 2, 'difference');
  const tTri = wf(scene, 3, 'right triangle');
  const [lc, rc2] = [GB[0], GB[1]];
  return (
    <>
      <Fig g={mixG(GA, GB, m)} v={mixV(V_Q, V_B, m)} line={m < 0.5 ? LINE_A : LINE_B} op={[1, 1, fade, fade]} tag={m < 0.5}>
        <RadLabels g={mixG(GA, GB, m)} a="16" b="9" fade={1 - ease(f, tm, 14)} />
        <FSeg x1={lc[0]} y1={lc[1]} x2={rc2[0]} y2={rc2[1]} color="#b97800" w={8} start={tJoin} />
        <FLab x={500} y={480} parts={[['16 + 9 =', wf(scene, 1, 'sixteen plus nine')], [' 25', wf(scene, 1, 'twenty five')]]} color="#b97800" />
        <FSeg x1={lc[0]} y1={lc[1]} x2={lc[0]} y2={LINE_Y} color={BLU} dash start={t2} />
        <FSeg x1={rc2[0]} y1={rc2[1]} x2={rc2[0]} y2={LINE_Y} color={PNK} dash start={t2} />
        <FLab x={lc[0] + 22} y={730} parts={[['16', t2 + 8]]} color={BLU} anchor="start" size={64} />
        <FLab x={rc2[0] - 22} y={730} parts={[['9', t2 + 8]]} color={PNK} anchor="end" size={64} />
        <FSeg x1={lc[0]} y1={rc2[1]} x2={rc2[0]} y2={rc2[1]} color={C.ink} dash start={tDiff} />
        <FSeg x1={lc[0]} y1={lc[1]} x2={lc[0]} y2={rc2[1]} color={RED} w={9} start={tDiff + 6} />
        <FLab size={48} x={lc[0] - 18} y={590} parts={[['16 − 9 =', tDiff], [' 7', wf(scene, 2, 'seven')]]} color={RED} anchor="end" />
        <FPoly pts={[[lc[0], lc[1]], [rc2[0], rc2[1]], [lc[0], rc2[1]]]} fill="rgba(245, 159, 10, 0.2)" start={tTri} />
        <FRight x={lc[0]} y={rc2[1]} dx={1} dy={-1} start={tTri + 6} />
        <FBr x1={lc[0]} x2={rc2[0]} y={845} label="24" color={OK} start={wf(scene, 5, 'twenty four', 0, 0, 1)} />
      </Fig>
      <Chip x={1000} y={170} start={wf(scene, 3, 'pythagorean')} color={VIO} size={52}>Pythagorean theorem</Chip>
      <Eq x={1000} y={310} start={wf(scene, 4, 'twenty five squared')} tex={T`25^2 - 7^2`} />
      <EqSplit x={1000} y={395} parts={[[T`= 625 - 49 =`, wf(scene, 4, 'six hundred')], [T`576`, wf(scene, 4, 'five hundred')]]} />
      <EqSplit x={1000} y={520} parts={[[T`\sqrt{576} =`, wf(scene, 5, 'square root')], [T`24`, wf(scene, 5, 'twenty four')]]} lastColor={OK} />
    </>
  );
};

// ---------- solution 1: omega 1 and the 16 ----------
const SolLeft: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'omega one');
  const dim = 1 - 0.8 * ease(f, t0, 12);
  const [A, W] = [GB[0], GB[2]];
  const tHyp = wf(scene, 0, 'sixteen plus r');
  const tLeg = wf(scene, 0, 'sixteen minus r');
  const tFlat = wf(scene, 1, 'flat side');
  const tMul = wf(scene, 2, 'multiply');
  const t16 = wf(scene, 2, 'cancel');
  return (
    <>
      <Fig g={GB} v={V_B} line={LINE_B} op={[1, dim, ease(f, t0, 12), 0]} hi={[true, false, f >= t0]}>
        <FPoly pts={[[A[0], A[1]], [W[0], W[1]], [A[0], W[1]]]} fill="rgba(245, 159, 10, 0.2)" start={wf(scene, 0, 'centers')} />
        <FSeg x1={A[0]} y1={A[1]} x2={W[0]} y2={W[1]} color="#b97800" w={8} start={tHyp - 10} />
        <FLab x={480} y={600} parts={[['16 + r', tHyp]]} color="#b97800" anchor="start" />
        <FSeg x1={A[0]} y1={A[1]} x2={A[0]} y2={W[1]} color={RED} w={9} start={tLeg - 10} />
        <FLab x={A[0] - 22} y={640} parts={[['16 − r', tLeg]]} color={RED} anchor="end" />
        <FSeg x1={A[0]} y1={W[1]} x2={W[0]} y2={W[1]} color={C.ink} w={8} start={tFlat - 10} />
        <FRight x={A[0]} y={W[1]} dx={1} dy={-1} start={tFlat - 4} />
        <FLab x={450} y={722} parts={[['?', tFlat]]} color={C.ink} size={72} />
        <FBr x1={A[0]} x2={W[0]} y={845} label="8√r" color={BLU} start={wf(scene, 3, 'eight times')} />
      </Fig>
      <EqSplit x={1000} y={190} parts={[[T`?^2 =`, tFlat], [T`(16 + r)^2`, wf(scene, 1, 'sixteen plus r')]]} />
      <EqSplit x={1000} y={275} parts={[[T`\phantom{?^2 =}\,-\,(16 - r)^2`, wf(scene, 1, 'minus sixteen')]]} />
      <Seq x={1000} y={390} items={[[T`\phantom{-\,}(256 + 32r + r^2)`, tMul], [T`\phantom{-\,}(\cancel{256} + 32r + \cancel{r^2})`, t16]]} />
      <Seq x={1000} y={475} items={[[T`-\,(256 - 32r + r^2)`, tMul], [T`-\,(\cancel{256} - 32r + \cancel{r^2})`, t16]]} />
      <EqSplit x={1000} y={570} parts={[[T`= 32r + 32r`, wf(scene, 2, 'thirty two r plus')], [T`= 64r`, wf(scene, 2, 'sixty four')]]} />
      <EqSplit x={1000} y={670} parts={[[T`? = \sqrt{64r}`, wf(scene, 3, 'square root')], [T`= 8\sqrt{r}`, wf(scene, 3, 'eight times')]]} />
    </>
  );
};

// ---------- solution 1: omega 1 and the 9 ----------
const SolRight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'circle of radius nine');
  const dim = 1 - 0.8 * ease(f, t0, 12);
  const [B, W] = [GB[1], GB[2]];
  const th = wf(scene, 0, 'nine plus r');
  const tLeg = wf(scene, 0, 'minus nine');
  return (
    <>
      <Fig g={GB} v={V_B} line={LINE_B} op={[dim, 1, 1, 0]} hi={[false, f >= t0, true]}>
        <FBr x1={GB[0][0]} x2={W[0]} y={845} label="8√r" color={BLU} start={0} />
        <FPoly pts={[[B[0], B[1]], [W[0], W[1]], [B[0], W[1]]]} fill="rgba(245, 159, 10, 0.2)" start={t0} />
        <FSeg x1={B[0]} y1={B[1]} x2={W[0]} y2={W[1]} color="#b97800" w={8} start={th - 10} />
        <FLab x={640} y={650} parts={[['9 + r', th]]} color="#b97800" anchor="end" />
        <FSeg x1={B[0]} y1={B[1]} x2={B[0]} y2={W[1]} color={RED} w={9} start={tLeg - 6} />
        <FLab x={B[0] + 24} y={700} parts={[['9 − r', tLeg]]} color={RED} anchor="start" size={48} />
        <FSeg x1={W[0]} y1={W[1]} x2={B[0]} y2={W[1]} color={C.ink} w={8} start={tLeg + 16} />
        <FRight x={B[0]} y={W[1]} dx={-1} dy={-1} start={tLeg + 22} />
        <FLab x={669} y={738} parts={[['?', tLeg + 26]]} color={C.ink} size={64} />
        <FBr x1={W[0]} x2={B[0]} y={845} label="6√r" color={PNK} start={wf(scene, 1, 'six times')} />
      </Fig>
      <EqSplit x={1000} y={190} parts={[[T`?^2 =`, th], [T`(9 + r)^2`, th + 6]]} />
      <EqSplit x={1000} y={275} parts={[[T`\phantom{?^2 =}\,-\,(9 - r)^2`, tLeg]]} />
      <EqSplit x={1000} y={390} parts={[[T`= 36r`, wf(scene, 1, 'thirty six')]]} />
      <EqSplit x={1000} y={490} parts={[[T`? = \sqrt{36r}`, wf(scene, 1, 'so the right')], [T`= 6\sqrt{r}`, wf(scene, 1, 'six times')]]} />
    </>
  );
};

// ---------- solution 1: sqrt r ----------
const SolR: SceneComponent = ({ scene }) => {
  const [A, B, W] = [GB[0], GB[1], GB[2]];
  return (
    <>
      <Fig g={GB} v={V_B} line={LINE_B} op={[1, 1, 1, 0]} hi={[false, false, true]}>
        <FBr x1={A[0]} x2={W[0]} y={845} label="8√r" color={BLU} start={0} />
        <FBr x1={W[0]} x2={B[0]} y={845} label="6√r" color={PNK} start={0} />
        <FBr x1={A[0]} x2={B[0]} y={925} label="24" color={OK} start={wf(scene, 0, 'twenty four')} />
      </Fig>
      <EqSplit x={1000} y={190} parts={[[T`8\sqrt{r} + 6\sqrt{r} =`, wf(scene, 0, 'eight root r')], [T`24`, wf(scene, 0, 'twenty four', 0, 0, 1)]]} lastColor={OK} />
      <EqSplit x={1000} y={290} parts={[[T`14\sqrt{r} =`, wf(scene, 1, 'fourteen root r')], [T`24`, wf(scene, 1, 'twenty four')]]} />
      <EqSplit x={1000} y={390} parts={[[T`\sqrt{r} =`, wf(scene, 1, 'so root')], [T`\dfrac{24}{14}`, wf(scene, 1, 'twenty four over')], [T`= \dfrac{12}{7}`, wf(scene, 1, 'twelve over seven')]]} />
    </>
  );
};

// ---------- solution 1: omega 2 ----------
const SolSecond: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = ease(f, 0, 40);
  const t1 = wf(scene, 1, 'omega two');
  const L2 = at(scene, 2), L3 = at(scene, 3);
  const [W1, W2, R] = [GC[2], GC[3], GC[1]];
  const tEx = wf(scene, 2, 'all squared', 0, 0, 1);
  const tCan = wf(scene, 2, "that's");
  return (
    <>
      <Fig g={mixG(GB, GC, m)} v={mixV(V_B, V_C, m)} line={m < 0.5 ? LINE_B : LINE_C} op={[1 - 0.65 * m, 1, 1, ease(f, t1, 12)]} hi={[false, false, true, f >= t1]} clip={m > 0.5}>
        <FBr x1={W1[0]} x2={R[0]} y={935} size={48} label="6√r" color={PNK} start={wf(scene, 0, 'six root r')} />
        <FBr below x1={W2[0]} x2={R[0]} y={835} label="6√t" color={PNK} start={wf(scene, 1, 'six times')} size={48} />
        <FBr below x1={W1[0]} x2={W2[0]} y={835} label="?" color={C.ink} start={L2 + 20} end={wf(scene, 3, 'twenty four over seven')} size={48} />
        <FSeg x1={W1[0]} y1={W2[1]} x2={W2[0]} y2={W2[1]} color={C.ink} start={L2 + 14} />
        <FPoly pts={[[W1[0], W1[1]], [W2[0], W2[1]], [W1[0], W2[1]]]} fill="rgba(245, 159, 10, 0.25)" start={L2} />
        <FSeg x1={W1[0]} y1={W1[1]} x2={W2[0]} y2={W2[1]} color="#b97800" w={8} start={L2} />
        <FLab x={285} y={690} parts={[['r + t', wf(scene, 2, 'r plus t')]]} color="#b97800" anchor="start" size={48} />
        <FSeg x1={W1[0]} y1={W1[1]} x2={W1[0]} y2={W2[1]} color={RED} w={9} start={L2 + 10} />
        <FLab x={W1[0] - 18} y={745} parts={[['r − t', wf(scene, 2, 'minus r')]]} color={RED} anchor="end" size={48} />
        <FRight x={W1[0]} y={W2[1]} dx={1} dy={-1} start={L2 + 16} />
        <FBr below x1={W1[0]} x2={W2[0]} y={835} label="(24/7)√t" color={BLU} start={wf(scene, 3, 'twenty four over seven')} size={48} />
      </Fig>
      <EqSplit x={960} y={150} size={56} parts={[[T`6\sqrt{r} = 6 \times \dfrac{12}{7} =`, wf(scene, 0, 'six root r')], [T`\dfrac{72}{7}`, wf(scene, 0, 'over seven')]]} lastColor={OK} />
      <Win from={L2} to={L3}>
        <EqSplit x={960} y={330} parts={[[T`?^2 =`, wf(scene, 2, 'piece')], [T`(r + t)^2`, wf(scene, 2, 'r plus t')]]} />
        <EqSplit x={960} y={410} parts={[[T`\phantom{?^2 =}\,-\,(r - t)^2`, wf(scene, 2, 'minus r')]]} />
        <Seq x={960} y={500} items={[[T`\phantom{-\,}(r^2 + 2rt + t^2)`, tEx], [T`\phantom{-\,}(\cancel{r^2} + 2rt + \cancel{t^2})`, tCan]]} />
        <Seq x={960} y={580} items={[[T`-\,(r^2 - 2rt + t^2)`, tEx], [T`-\,(\cancel{r^2} - 2rt + \cancel{t^2})`, tCan]]} />
        <EqSplit x={960} y={680} parts={[[T`= 4rt`, wf(scene, 2, 'four times')]]} />
      </Win>
      <Win from={L3}>
        <EqSplit x={960} y={330} parts={[[T`? = \sqrt{4rt}`, wf(scene, 3, 'square root')], [T`= 2\sqrt{r}\sqrt{t}`, wf(scene, 3, 'two times')]]} />
        <EqSplit x={960} y={435} parts={[[T`= 2 \times \dfrac{12}{7} \times \sqrt{t}`, wf(scene, 3, 'root r is')]]} />
        <EqSplit x={960} y={610} parts={[[T`= \dfrac{24}{7}\sqrt{t}`, wf(scene, 3, 'twenty four over seven')]]} lastColor={BLU} />
      </Win>
    </>
  );
};

// ---------- solution 1: solve ----------
const SolSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [W1, W2, R] = [GC[2], GC[3], GC[1]];
  const tBox = wf(scene, 4, 'forty four');
  const tc = wf(scene, 4, 'choice');
  const boxGreen = f >= tBox;
  const gp = boxGreen ? pop(f, tBox) : 1;
  return (
    <>
      <Fig g={GC} v={V_C} line={LINE_C} op={[0.35, 1, 1, 1]} hi={[false, false, true, true]} clip>
        <FBr x1={W1[0]} x2={R[0]} y={935} size={48} label="72/7" color={OK} start={0} />
        <FBr below x1={W2[0]} x2={R[0]} y={835} label="6√t" color={PNK} start={0} size={48} />
        <FBr below x1={W1[0]} x2={W2[0]} y={835} label="(24/7)√t" color={BLU} start={0} size={48} />
      </Fig>
      <Win from={0} to={tc}>
        <EqSplit x={960} y={115} parts={[[T`6\sqrt{t}`, wf(scene, 0, 'six root t')], [T`+ \dfrac{24}{7}\sqrt{t}`, wf(scene, 0, 'twenty four over seven')], [T`= \dfrac{72}{7}`, wf(scene, 0, 'equals seventy')]]} />
        <Chip x={1600} y={145} start={wf(scene, 1, 'multiply')} color={VIO} soft size={56}>× 7</Chip>
        <EqSplit x={960} y={290} parts={[[T`42\sqrt{t} + 24\sqrt{t} =`, wf(scene, 1, 'forty two root t')], [T`72`, wf(scene, 1, 'equals seventy')]]} />
        <EqSplit x={960} y={380} parts={[[T`66\sqrt{t} = 72`, wf(scene, 2, 'sixty six root t')]]} />
        <EqSplit x={960} y={470} parts={[[T`\sqrt{t} = \dfrac{72}{66} =`, wf(scene, 2, 'divide')], [T`\dfrac{12}{11}`, wf(scene, 2, 'twelve over eleven')]]} lastColor={OK} />
      </Win>
      <EqSplit x={960} y={640} parts={[[T`t = \left(\dfrac{12}{11}\right)^2 =`, wf(scene, 3, 'square it')]]} />
      <Win from={wf(scene, 3, 'radius of')}>
        <div style={{ position: 'absolute', left: 1430, top: 645, width: 260, height: 170, boxSizing: 'border-box', borderRadius: 22, border: `6px dashed ${boxGreen ? OK : VIO}`, background: boxGreen ? 'rgba(33,196,93,0.16)' : '#fff', transform: `scale(${Math.min(1.12, gp)})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {boxGreen && <Tex tex={T`\dfrac{144}{121}`} size={56} color={OK} />}
        </div>
      </Win>
      <Confetti x={1560} y={730} start={tBox} seed={4} />
      <Chime start={lineEnd(scene, 4)} />
      <Win from={tc}>
        <div style={{ position: 'absolute', left: 940, top: 440, display: 'flex', gap: 10 }}>
          {CHOICES.map((c, i) => {
            const g = i === 1 && f >= tc + 14;
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, background: g ? OK : C.card, color: g ? '#fff' : C.ink, borderRadius: 18, padding: '4px 14px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${g ? Math.min(1.12, pop(f, tc + 14)) : 1})`, transformOrigin: '50% 50%' }}>
                <span style={{ fontSize: 48, fontWeight: 900, color: g ? '#fff' : VIO }}>{LET[i]}</span>
                <Tex tex={c} size={48} color={g ? '#fff' : C.ink} />
                {g && <span style={{ fontSize: 48, fontWeight: 900 }}>✓</span>}
              </div>
            );
          })}
        </div>
      </Win>
    </>
  );
};

// ---------- solution 2: the flip rule ----------
const SolFlip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [A, B, W] = GB;
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7);
  const tGet = wf(scene, 3, 'we get');
  const D = T`2 \cdot 4 \cdot 3 \cdot \sqrt{r}`;
  const hi = [false, false, f >= L4 && f < L5, f >= L5];
  return (
    <>
      <Fig g={GB} v={V_S} line={LINE_B} hi={hi}>
        <FBr x1={A[0]} x2={B[0]} y={1010} label="24" color={OK} start={wf(scene, 0, 'twenty four')} />
        <FBr x1={A[0]} x2={W[0]} y={835} label="8√r" color={BLU} start={wf(scene, 0, 'eight root r')} below />
        <FBr x1={W[0]} x2={B[0]} y={835} label="6√r" color={PNK} start={wf(scene, 0, 'six root r')} below />
        <FLab x={A[0]} y={A[1]} parts={[['1/4', L4]]} color={BLU} size={48} />
        <FLab x={B[0]} y={B[1]} parts={[['1/3', L4 + 8]]} color={PNK} size={48} />
      </Fig>
      <Win from={L1} to={L7}>
        <Card x={640} y={130} w={960} h={104} start={L1} color={C.primary} />
        <EqSplit x={670} y={146} size={56} parts={[[T`\text{length} = 2`, wf(scene, 1, 'each one')], [T`\times \sqrt{\text{radius}}`, wf(scene, 1, 'root of one')], [T`\times \sqrt{\text{other}}`, wf(scene, 1, 'of the other')]]} />
      </Win>
      <Win from={L2} to={L3}>
        <EqSplit x={650} y={290} parts={[[T`24 = 2 \times 4 \times 3`, wf(scene, 2, 'twenty four')]]} />
        <EqSplit x={1250} y={290} parts={[[T`${T`\textcolor{#3c83f6}{4 = \sqrt{16}}`},\ ${T`\textcolor{#e0559a}{3 = \sqrt{9}}`}`, wf(scene, 2, 'two times four')]]} />
        <EqSplit x={650} y={390} parts={[[T`8\sqrt{r} = 2 \times 4 \times \sqrt{r}`, wf(scene, 2, 'eight root r')]]} />
        <EqSplit x={650} y={490} parts={[[T`6\sqrt{r} = 2 \times 3 \times \sqrt{r}`, wf(scene, 2, 'six root r')]]} />
      </Win>
      <Win from={L3} to={tGet}>
        <EqSplit x={650} y={265} parts={[[T`2 \cdot 4 \cdot \sqrt{r} + 2 \cdot 3 \cdot \sqrt{r} = 2 \cdot 4 \cdot 3`, L3]]} />
        <EqSplit x={650} y={360} parts={[[T`\dfrac{2 \cdot 4 \cdot \sqrt{r}}{${D}} + \dfrac{2 \cdot 3 \cdot \sqrt{r}}{${D}}`, wf(scene, 3, 'divide every')]]} />
        <EqSplit x={650} y={565} parts={[[T`= \dfrac{2 \cdot 4 \cdot 3}{${D}}`, wf(scene, 3, 'divide every', 0, 22)]]} />
      </Win>
      <Win from={tGet} to={L4}>
        <EqSplit x={650} y={330} parts={[[T`\dfrac{1}{3} + \dfrac{1}{4}`, wf(scene, 3, 'one third')], [T`= \dfrac{1}{\sqrt{r}}`, wf(scene, 3, 'equals one over')]]} />
      </Win>
      <Win from={L4} to={L7}>
        <EqSplit x={650} y={280} parts={[[T`\dfrac{1}{4} + \dfrac{1}{3}`, wf(scene, 4, 'flip the roots')], [T`= \dfrac{4}{12} + \dfrac{3}{12}`, wf(scene, 4, 'add')], [T`= \dfrac{7}{12}`, wf(scene, 4, 'seven twelfths')]]} lastColor={VIO} />
        <Chip x={1560} y={300} start={wf(scene, 4, 'flip rule')} color={VIO} size={52}>flip rule</Chip>
        <EqSplit x={650} y={465} parts={[[T`\dfrac{7}{12} + \dfrac{1}{3}`, wf(scene, 5, 'neighbors')], [T`= \dfrac{7}{12} + \dfrac{4}{12}`, wf(scene, 5, 'seven twelfths')], [T`= \dfrac{11}{12}`, wf(scene, 5, 'eleven twelfths')]]} lastColor={GRN} />
        <EqSplit x={650} y={650} parts={[[T`\sqrt{t} =`, wf(scene, 6, 'flip it')], [T`\dfrac{12}{11}`, wf(scene, 6, 'twelve over eleven')]]} />
        <Chip x={1000} y={670} start={wf(scene, 6, 'flip it')} color={VIO} size={52}>⇅ flip</Chip>
        <EqSplit x={1330} y={650} parts={[[T`t =`, wf(scene, 6, 'square it')], [T`\dfrac{144}{121}`, wf(scene, 6, 'forty four')]]} lastColor={OK} />
      </Win>
      <Win from={L7}>
        <Chip x={650} y={300} start={L7 + 4} color={VIO} size={64}>When to use it</Chip>
        <Label x={650} y={430} center={false} w={1180} size={56} weight={800} start={wf(scene, 7, 'gap circles')}>gap circles in a chain</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; w: number; h: number; from: number; to?: number; title: React.ReactNode; titleAt: number; ty?: number; children?: React.ReactNode }> = ({ x, y, w, h, from, to = INF, title, titleAt, ty = 14, children }) => {
  const f = useCurrentFrame();
  return (
    <Dim from={from} to={to}>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: x + 34, top: y + ty, fontSize: 60, fontWeight: 900, color: RED, whiteSpace: 'nowrap', opacity: ease(f, titleAt, 8) }}>{title}</div>
      {children}
    </Dim>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const CW = 625;
  const X1 = 600, X2 = 1250;
  const Y1 = 115, Y2 = 402;
  return (
    <>
      <Fig g={GB} v={V_S} line={LINE_B} op={[1, 1, 1, 0]} hi={[false, false, f >= L[0] && f < L[2], false]}>
        <FCirc c={GH1} fill="rgba(239, 67, 67, 0.08)" stroke={RED} dash w={7} start={wf(scene, 2, 'wrong side')} />
        <FCirc c={GH2} fill="rgba(239, 67, 67, 0.08)" stroke={RED} dash w={7} start={wf(scene, 4, 'one more circle')} />
      </Fig>
      {/* E 144/49 */}
      <TCard x={X1} y={Y1} w={CW} h={275} ty={42} from={L[0]} to={L[1]} title="E · 144/49" titleAt={wf(scene, 0, 'forty nine')}>
        <EqSplit x={X1 + 365} y={Y1 + 14} size={56} parts={[[T`r = \dfrac{144}{49}`, wf(scene, 0, 'radius of omega one')]]} />
        <Chip x={X1 + 34} y={Y1 + 170} start={wf(scene, 0, 'we want')} color={RED} soft size={48}>that is ω₁, not ω₂</Chip>
        <Strike x={X1 + 30} y={Y1 + 82} w={300} start={wf(scene, 0, 'we want', 0, 6)} />
      </TCard>
      {/* D 12/7 */}
      <TCard x={X2} y={Y1} w={CW} h={275} ty={42} from={L[1]} to={L[2]} title="D · 12/7" titleAt={wf(scene, 1, 'twelve over seven')}>
        <EqSplit x={X2 + 330} y={Y1 + 14} size={56} parts={[[T`\sqrt{r} = \dfrac{12}{7}`, wf(scene, 1, 'root r')]]} />
        <Chip x={X2 + 34} y={Y1 + 170} start={wf(scene, 1, 'still omega')} color={RED} soft size={48}>ω₁, and not squared</Chip>
        <Strike x={X2 + 30} y={Y1 + 82} w={240} start={wf(scene, 1, 'not squared', 0, 6)} />
      </TCard>
      {/* C 36/25 */}
      <TCard x={X1} y={Y2} w={CW} h={445} from={L[2]} to={L[4]} title="C · 36/25" titleAt={wf(scene, 2, 'thirty six over twenty five')}>
        <Label x={X1 + 34} y={Y2 + 130} center={false} w={560} size={56} start={wf(scene, 2, 'wrong side')} end={L[3]}>uses ω₁ and the 16, not ω₁ and the 9</Label>
        <EqSplit x={X1 + 34} y={Y2 + 100} size={56} parts={[[T`\dfrac{7}{12} + \dfrac{1}{4} = \dfrac{5}{6}`, wf(scene, 3, 'seven twelfths')]]} />
        <EqSplit x={X1 + 34} y={Y2 + 265} size={56} parts={[[T`\dfrac{6^2}{5^2} = \dfrac{36}{25}`, wf(scene, 3, 'flip it')]]} />
        <Strike x={X1 + 30} y={Y2 + 54} w={270} start={wf(scene, 3, 'you get', 0, 12)} />
      </TCard>
      {/* A 144/169 */}
      <TCard x={X2} y={Y2} w={CW} h={445} from={L[4]} title="A · 144/169" titleAt={wf(scene, 4, 'sixty nine')}>
        <EqSplit x={X2 + 34} y={Y2 + 100} size={56} parts={[[T`\dfrac{5}{6} + \dfrac{1}{4} = \dfrac{13}{12}`, wf(scene, 4, 'thirteen over twelve')]]} />
        <EqSplit x={X2 + 34} y={Y2 + 265} size={56} parts={[[T`\dfrac{12^2}{13^2} = \dfrac{144}{169}`, wf(scene, 4, 'flipped and')]]} />
        <Strike x={X2 + 30} y={Y2 + 54} w={345} start={wf(scene, 4, 'flipped and squared', 2, 8)} />
      </TCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wf(scene, 0, 'radii thirty six');
  const t2 = wf(scene, 1, 'second circle');
  const tr = wf(scene, 1, 'what is');
  return (
    <>
      <Fig g={GD} v={V_VAR} line={LINE_D} op={[1, 1, ease(f, 0, 10), ease(f, t2, 12)]} hi={[false, false, false, f >= t2]} tag>
        <RadLabels g={GD} a="36" b="9" sa={t1} sb={t1 + 14} />
      </Fig>
      <VCard x={720} y={140} w={1160} sz={50} start={wf(scene, 0, 'your turn')} />
      <Chip x={1300} y={600} center start={tr} color={VIO} size={84}>radius = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={120} w={1500} sz={54} start={0} />
    <Fig g={GD} v={V_VP} line={LINE_D} tag>
      <RadLabels g={GD} a="36" b="9" />
    </Fig>
    <Countdown scene={scene} seconds={5} x={1620} y={625} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = ease(f, 0, 40);
  const tBox = wf(scene, 3, 'nine');
  const green = f >= tBox;
  const gp = green ? pop(f, tBox) : 1;
  const end = lineEnd(scene, 3);
  const t1 = wf(scene, 0, 'one sixth'), t2 = wf(scene, 1, 'one half');
  return (
    <>
      <Fig g={mixG(GD, GE, m)} v={mixV(V_VAR, V_E, m)} line={m < 0.5 ? LINE_D : LINE_E} pu={[0, 0, pls(f, t1), pls(f, t2)]} tag={m < 0.5}>
        <RadLabels g={mixG(GD, GE, m)} a="36" b="9" fade={1 - ease(f, 0, 20)} />
      </Fig>
      <EqSplit x={880} y={115} size={56} parts={[[T`\dfrac{1}{\sqrt{36}} + \dfrac{1}{\sqrt{9}}`, wf(scene, 0, 'flip rule')], [T`= \dfrac{1}{6} + \dfrac{1}{3}`, t1], [T`= \dfrac{1}{2}`, wf(scene, 0, 'one half')]]} lastColor={VIO} />
      <EqSplit x={880} y={290} size={56} parts={[[T`\dfrac{1}{2} + \dfrac{1}{6}`, t2], [T`= \dfrac{2}{3}`, wf(scene, 1, 'two thirds')]]} lastColor={GRN} />
      <EqSplit x={880} y={450} size={56} parts={[[T`\sqrt{t} =`, wf(scene, 2, 'flip it')], [T`\dfrac{3}{2}`, wf(scene, 2, 'three over two')]]} />
      <Chip x={1180} y={480} start={wf(scene, 2, 'flip it')} color={VIO} size={52}>⇅ flip</Chip>
      <EqSplit x={880} y={620} size={56} parts={[[T`t = \left(\dfrac{3}{2}\right)^2 =`, wf(scene, 2, 'square it')]]} />
      <Win from={wf(scene, 2, 'radius is')}>
        <div style={{ position: 'absolute', left: 1290, top: 610, width: 220, height: 180, boxSizing: 'border-box', borderRadius: 24, border: `6px dashed ${green ? OK : VIO}`, background: green ? 'rgba(33,196,93,0.16)' : '#fff', transform: `scale(${Math.min(1.12, gp)})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {green && <Tex tex={T`\dfrac{9}{4}`} size={56} color={OK} />}
        </div>
      </Win>
      <Confetti x={1660} y={400} start={end} seed={11} />
      <Badge x={1660} y={400} value="9/4" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [A, B, W, W2] = GB;
  const t1 = wf(scene, 0, 'take gap circles');
  const t2 = wf(scene, 0, 'each new');
  const chips: [string, string][] = [['flip the roots', 'flip the roots'], ['add', 'add'], ['flip back', 'flip back'], ['square', 'square']];
  const xs = [640, 1070, 1260, 1570];
  return (
    <>
      <Fig g={GB} v={V_S} line={LINE_B} pu={[0, 0, pls(f, t1), pls(f, t2)]} hi={[false, false, f >= t1, f >= t2]}>
        <FSeg x1={W[0]} y1={W[1]} x2={A[0]} y2={A[1]} color={VIO} w={7} start={t1 + 8} />
        <FSeg x1={W[0]} y1={W[1]} x2={B[0]} y2={B[1]} color={VIO} w={7} start={t1 + 14} />
        <FSeg x1={W2[0]} y1={W2[1]} x2={W[0]} y2={W[1]} color={GRN} w={7} start={t2 + 8} />
        <FSeg x1={W2[0]} y1={W2[1]} x2={B[0]} y2={B[1]} color={GRN} w={7} start={t2 + 14} />
      </Fig>
      <Label x={640} y={150} center={false} w={1240} size={60} weight={900} start={t1}>Take gap circles one at a time</Label>
      <Label x={640} y={240} center={false} w={1240} size={56} weight={800} color={VIO} start={t2}>each new circle needs only its two neighbors</Label>
      {chips.map(([txt, ph], i) => (
        <Chip key={txt} x={xs[i]} y={400} start={wf(scene, 1, ph)} color={i % 2 ? GRN : VIO} size={52}>{txt}</Chip>
      ))}
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-big': SolBig,
  'sol1-left': SolLeft,
  'sol1-right': SolRight,
  'sol1-r': SolR,
  'sol1-second': SolSecond,
  'sol1-solve': SolSolve,
  sol2: SolFlip,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale figure with a "?" on a leader to the tiny green circle. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['How', <span key="u" style={{ color: RED }}>Tiny?</span>]}>
    <svg width={700} height={360} viewBox="140 260 1070 550" style={{ overflow: 'visible' }}>
      <line x1={150} y1={800} x2={1200} y2={800} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
      <circle cx={420} cy={540} r={260} fill={FIL[0]} stroke={BLU} strokeWidth={9} />
      <circle cx={934} cy={546} r={254} fill={FIL[1]} stroke={PNK} strokeWidth={9} />
      <circle cx={678.5} cy={735.8} r={64.2} fill={VT} stroke={VIO} strokeWidth={8} />
      <circle cx={764} cy={771.6} r={28.4} fill={GRN} stroke={GRN} strokeWidth={6} />
      <line x1={776} y1={745} x2={870} y2={650} stroke={GRN} strokeWidth={8} strokeLinecap="round" />
      <text x={895} y={650} fontSize={130} fontWeight={900} textAnchor="middle" fill={GRN} stroke="#f6f7fb" strokeWidth={14} paintOrder="stroke">?</text>
      <line x1={420} y1={540} x2={160} y2={540} stroke={BLU} strokeWidth={8} />
      <line x1={934} y1={546} x2={1188} y2={546} stroke={PNK} strokeWidth={8} />
      <text x={290} y={520} fontSize={118} fontWeight={900} textAnchor="middle" fill={BLU} stroke="#f6f7fb" strokeWidth={12} paintOrder="stroke">16</text>
      <text x={1062} y={526} fontSize={118} fontWeight={900} textAnchor="middle" fill={PNK} stroke="#f6f7fb" strokeWidth={12} paintOrder="stroke">9</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
