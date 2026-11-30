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

export const SLUG = '2026-11-29-circle-in-the-gap';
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
type Geo = { L: Circ3; R: Circ3; S: Circ3; line: [number, number] };
const GA: Geo = { L: [560, 630, 170], R: [909.9, 620, 180], S: [732.4, 756.3, 43.7], line: [340, 1130] }; // off-scale (looks right, no ruler)
const GB: Geo = { L: [560, 680, 120], R: [920, 530, 270], S: [704, 756.8, 43.2], line: [380, 1196] }; // true scale, unit 30 px
const GV: Geo = { L: [600, 680, 120], R: [885.7, 630, 170], S: [730.4, 764.6, 35.4], line: [340, 1130] }; // variant 1 and 4, off-scale
const mixN = (a: number, b: number, t: number) => a + (b - a) * t;
const mixG = (a: Geo, b: Geo, t: number): Geo => ({
  L: a.L.map((v, i) => mixN(v, b.L[i], t)) as Circ3,
  R: a.R.map((v, i) => mixN(v, b.R[i], t)) as Circ3,
  S: a.S.map((v, i) => mixN(v, b.S[i], t)) as Circ3,
  line: [mixN(a.line[0], b.line[0], t), mixN(a.line[1], b.line[1], t)],
});
type View = { s: number; tx: number; ty: number };
const mixV = (a: View, b: View, t: number): View => ({ s: mixN(a.s, b.s, t), tx: mixN(a.tx, b.tx, t), ty: mixN(a.ty, b.ty, t) });
const V_INTRO: View = { s: 1, tx: 220, ty: -60 };
const V_Q: View = { s: 0.8, tx: -252, ty: 120 };
const V_P: View = { s: 0.45, tx: -95, ty: 400 };
const V_B: View = { s: 1, tx: 0, ty: -80 };
const V_VAR: View = { s: 0.9, tx: -372, ty: 40 };
const V_VP: View = { s: 0.5, tx: -160, ty: 400 };

const VCtx = React.createContext(1);
const useS = () => React.useContext(VCtx);
const LINE_Y = 800;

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
  g: Geo; v: View; dimL?: number; dimR?: number; hiL?: boolean; hiR?: boolean; hiS?: boolean; marble?: number; pulse?: number;
  tag?: boolean; tagDx?: number; sShade?: boolean; children?: React.ReactNode;
};
const Fig: React.FC<FigProps> = ({ g, v, dimL = 1, dimR = 1, hiL = false, hiR = false, hiS = false, marble, pulse = 0, tag = false, tagDx = 0, sShade = true, children }) => {
  const { s, tx, ty } = v;
  const [lx, ly, lr] = g.L, [rx, ry, rr] = g.R, [sx0, sy0, sr0] = g.S;
  const m = marble ?? 1;
  const roll = (1 - m) * 700;
  const sx = sx0 - roll;
  const sr = sr0 * (1 + 0.18 * pulse);
  const sy = sy0 - (sr - sr0);
  const isMarble = marble !== undefined;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      <VCtx.Provider value={s}>
        <defs>
          <radialGradient id="marble" cx="35%" cy="32%" r="75%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="35%" stopColor="#b7a9ff" />
            <stop offset="100%" stopColor="#6a4fe8" />
          </radialGradient>
        </defs>
        <g transform={`translate(${tx} ${ty}) scale(${s})`}>
          <line x1={g.line[0]} y1={LINE_Y} x2={g.line[1]} y2={LINE_Y} stroke={C.ink} strokeWidth={7 / s} strokeLinecap="round" />
          <g opacity={dimL}>
            <circle cx={lx} cy={ly} r={lr} fill="rgba(12, 194, 129, 0.16)" stroke={GRN} strokeWidth={(hiL ? 11 : 6) / s} />
          </g>
          <g opacity={dimR}>
            <circle cx={rx} cy={ry} r={rr} fill="rgba(60, 131, 246, 0.14)" stroke={BLU} strokeWidth={(hiR ? 11 : 6) / s} />
          </g>
          {isMarble ? (
            <g>
              <circle cx={sx} cy={sy} r={sr} fill="url(#marble)" stroke={VIO} strokeWidth={5 / s} />
              <circle cx={sx + Math.cos(roll / sr0) * sr * 0.55} cy={sy + Math.sin(roll / sr0) * sr * 0.55} r={sr * 0.16} fill="#fff" opacity={0.85} />
            </g>
          ) : (
            <circle cx={sx} cy={sy} r={sr} fill={sShade ? VT : 'rgba(123, 97, 255, 0.07)'} stroke={VIO} strokeWidth={(hiS ? 10 : 6) / s} />
          )}
          <circle cx={lx} cy={ly} r={8 / s} fill={GRN} opacity={dimL} />
          <circle cx={rx} cy={ry} r={8 / s} fill={BLU} opacity={dimR} />
          {tag && (
            <text x={g.line[1] - 10 + tagDx} y={LINE_Y + 50 / s * 1.0 + 8 / s} fontSize={48 / s} fontWeight={800} fill={C.muted} textAnchor="end">not to scale</text>
          )}
          {children}
        </g>
      </VCtx.Provider>
    </svg>
  );
};

/** The radius segments with their numbers ("4", "9") of the off-scale figures; `fade` goes 1 -> 0 as the figure turns to scale. */
const RadLabels: React.FC<{ g: Geo; a: string; b: string; start?: number; sa?: number; sb?: number; fade?: number }> = ({ g, a, b, start = 0, sa, sb, fade = 1 }) => {
  const f = useCurrentFrame();
  const s = useS();
  const sta = sa ?? start, stb = sb ?? start;
  return (
    <g opacity={fade}>
      <GS start={sta}>
        <line x1={g.L[0]} y1={g.L[1]} x2={g.L[0] - g.L[2]} y2={g.L[1]} stroke={GRN} strokeWidth={6 / s} />
        <text x={g.L[0] - g.L[2] / 2} y={g.L[1] - 14 / s} fontSize={64 / s} fontWeight={900} textAnchor="middle" fill={GRN} stroke={C.bg} strokeWidth={10 / s} paintOrder="stroke" opacity={ease(f, sta, 8)}>{a}</text>
      </GS>
      <GS start={stb}>
        <line x1={g.R[0]} y1={g.R[1]} x2={g.R[0] + g.R[2]} y2={g.R[1]} stroke={BLU} strokeWidth={6 / s} />
        <text x={g.R[0] + g.R[2] / 2} y={g.R[1] - 14 / s} fontSize={64 / s} fontWeight={900} textAnchor="middle" fill={BLU} stroke={C.bg} strokeWidth={10 / s} paintOrder="stroke" opacity={ease(f, stb, 8)}>{b}</text>
      </GS>
    </g>
  );
};

// ---------- question card and choices ----------
const CHOICES = [T`\dfrac{25}{36}`, T`\dfrac{6}{5}`, T`\dfrac{36}{25}`, T`\dfrac{36}{13}`, T`\dfrac{144}{25}`];
const LET = ['A', 'B', 'C', 'D', 'E'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Two circles with {mk(m1, 'radii 4 and 9')} {mk(m2, 'rest on a straight line')} and {mk(m3, 'touch each other')}. {mk(m4, 'A small circle fits in the gap between them')}: it rests on the same line and touches both circles, as shown. What is the radius of the small circle?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; start?: number; gap?: number }> = ({ x, y, size, pulses = [], start = 0, gap = 20 }) => {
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
      Two circles with radii 1 and 4 rest on a line and touch. A small circle sits in the gap, on the line, touching both. What is its radius?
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

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = ease(f, 0, 30);
  return (
    <>
      <Fig g={GA} v={V_INTRO} marble={m} tag>
        <RadLabels g={GA} a="4" b="9" />
      </Fig>
      <Chip x={960} y={190} center start={wf(scene, 0, 'how big')} color={VIO} size={76}>How big?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'twenty five over'), wf(scene, 3, 'six over five'), wf(scene, 3, 'thirty six over twenty five'), wf(scene, 3, 'thirty six over thirteen'), wf(scene, 3, 'one hundred forty')];
  const pc = wf(scene, 2, 'a small circle');
  const pulse = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pc) / 34)));
  return (
    <>
      <Fig g={GA} v={mixV(V_INTRO, V_Q, k)} pulse={pulse} tag>
        <RadLabels g={GA} a="4" b="9" />
      </Fig>
      <QCard x={700} y={130} w={1180} sz={50} m1={wf(scene, 1, 'radii four')} m2={wf(scene, 1, 'rest on a straight')} m3={wf(scene, 1, 'touch')} m4={wf(scene, 2, 'a small circle')} />
      <ChoiceRow x={700} y={560} size={52} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wf(scene, 0, 'one radius');
  const t2 = wf(scene, 1, 'one radius plus');
  const tr = wf(scene, 1, 'small radius r', 2);
  return (
    <>
      <Fig g={GA} v={V_Q} tag tagDx={240}>
        <RadLabels g={GA} a="4" b="9" fade={1 - ease(f, t2, 10)} />
        <FSeg x1={560} y1={630} x2={560} y2={LINE_Y} color={GRN} dash start={t1} />
        <FSeg x1={909.9} y1={620} x2={909.9} y2={LINE_Y} color={BLU} dash start={t1} />
        <FSeg x1={732.4} y1={756.3} x2={732.4} y2={LINE_Y} color={VIO} dash start={t1} />
        <FLab x={585} y={745} parts={[['4', t1 + 8]]} color={GRN} anchor="start" size={64} />
        <FLab x={934} y={745} parts={[['9', t1 + 8]]} color={BLU} anchor="start" size={64} />
        <FSeg x1={560} y1={630} x2={909.9} y2={620} color={AMB} w={8} dash start={t2} />
        <FLab x={735} y={585} parts={[['radius + radius', t2 + 6]]} color="#b97800" size={56} />
        <FLab x={732.4} y={880} parts={[['r', tr]]} color={VIO} size={72} />
      </Fig>
      <Label x={700} y={170} center={false} size={58} weight={900} color={GRN} start={4}>What we know</Label>
      <Chip x={700} y={290} start={t1} color={GRN} soft size={52}>center = 1 radius above the line</Chip>
      <Chip x={700} y={420} start={wf(scene, 1, 'touching circles')} color={VIO} soft size={52}>touching → centers are radius + radius apart</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={110} w={1440} sz={48} />
    <ChoiceRow x={60} y={440} size={48} gap={16} />
    <Fig g={GA} v={V_P} tag tagDx={240}>
      <RadLabels g={GA} a="4" b="9" />
      <FLab x={732.4} y={880} parts={[['r', 0]]} color={VIO} size={72} />
    </Fig>
    <Countdown scene={scene} seconds={5} x={1620} y={630} tick={TICK} />
  </>
);

// ---------- solution 1: the big circles ----------
const SolBig: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tm = wf(scene, 0, 'draw it to scale');
  const m = ease(f, tm, 40);
  const tJoin = Math.max(wf(scene, 0, 'join their centers'), tm + 42);
  const t2 = wf(scene, 2, 'four and nine');
  const tDiff = wf(scene, 2, 'difference');
  const tTri = wf(scene, 3, 'right triangle');
  return (
    <>
      <Fig g={mixG(GA, GB, m)} v={mixV(V_Q, V_B, m)} tag={m < 0.5}>
        <RadLabels g={mixG(GA, GB, m)} a="4" b="9" fade={1 - ease(f, tm, 14)} />
        <FSeg x1={560} y1={680} x2={920} y2={530} color="#b97800" w={8} start={tJoin} />
        <FLab x={690} y={566} parts={[['4 + 9 =', wf(scene, 1, 'four plus nine')], [' 13', wf(scene, 1, 'thirteen')]]} color="#b97800" />
        <FSeg x1={560} y1={680} x2={560} y2={LINE_Y} color={GRN} dash start={t2} />
        <FSeg x1={920} y1={530} x2={920} y2={LINE_Y} color={BLU} dash start={t2} />
        <FLab x={584} y={770} parts={[['4', t2 + 8]]} color={GRN} anchor="start" size={64} />
        <FLab x={896} y={770} parts={[['9', t2 + 8]]} color={BLU} anchor="end" size={64} />
        <FSeg x1={560} y1={680} x2={920} y2={680} color={C.ink} dash start={tDiff} />
        <FSeg x1={920} y1={680} x2={920} y2={530} color={RED} w={9} start={tDiff + 6} />
        <FLab size={50} x={938} y={622} parts={[['9 − 4 =', tDiff], [' 5', wf(scene, 2, 'five')]]} color={RED} anchor="start" />
        <FPoly pts={[[560, 680], [920, 680], [920, 530]]} fill="rgba(245, 159, 10, 0.2)" start={tTri} />
        <FRight x={920} y={680} dx={-1} dy={-1} start={tTri + 6} />
        <FBr x1={560} x2={920} y={832} label="12" color={OK} start={wf(scene, 5, 'twelve', 0, 0, 1)} />
      </Fig>
      <Chip x={1240} y={190} start={wf(scene, 3, 'pythagorean')} color={VIO} size={52}>Pythagorean theorem</Chip>
      <Eq x={1240} y={310} start={wf(scene, 4, 'thirteen squared')} tex={T`13^2 - 5^2`} />
      <EqSplit x={1240} y={395} parts={[[T`= 169 - 25 =`, wf(scene, 4, 'one hundred sixty')], [T`144`, wf(scene, 4, 'one hundred forty')]]} />
      <EqSplit x={1240} y={520} parts={[[T`\sqrt{144} =`, wf(scene, 5, 'square root')], [T`12`, wf(scene, 5, 'is twelve', 1)]]} lastColor={OK} />
    </>
  );
};

// ---------- solution 1: the left circle ----------
const SolLeft: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'small circle');
  const dim = 1 - 0.8 * ease(f, t0, 12);
  const th = wf(scene, 0, 'same trick');
  const tLeg = wf(scene, 1, 'heights differ');
  const tFlat = wf(scene, 2, 'flat side');
  const tMul = wf(scene, 3, 'multiply');
  const t16 = wf(scene, 3, 'sixteens');
  const tr2 = wf(scene, 3, 'squareds');
  return (
    <>
      <Fig g={GB} v={V_B} dimR={dim} hiL={f >= t0} hiS={f >= t0}>
        <FSeg x1={560} y1={680} x2={704} y2={756.8} color="#b97800" w={8} start={th} />
        <FLab x={620} y={778} parts={[['4 + r', wf(scene, 1, 'four plus r')]]} color="#b97800" anchor="end" />
        <FSeg x1={704} y1={680} x2={704} y2={756.8} color={RED} w={9} start={tLeg} />
        <FLab x={726} y={706} parts={[['4 − r', wf(scene, 1, 'four minus r')]]} color={RED} anchor="start" />
        <FSeg x1={560} y1={680} x2={704} y2={680} color={C.ink} w={8} start={tFlat - 10} />
        <FRight x={704} y={680} dx={-1} dy={1} start={tFlat - 4} />
        <FLab x={632} y={655} parts={[['?', tFlat]]} color={C.ink} size={72} />
        <FBr x1={560} x2={704} y={832} label="4√r" color={GRN} start={wf(scene, 4, 'left piece')} />
      </Fig>
      <EqSplit x={1210} y={190} parts={[[T`?^2 =`, tFlat], [T`(4 + r)^2`, wf(scene, 2, 'four plus r')]]} />
      <EqSplit x={1210} y={275} parts={[[T`\phantom{?^2 =}\,-\,(4 - r)^2`, wf(scene, 2, 'minus four minus r')]]} />
      <Seq x={1210} y={390} items={[[T`\phantom{-\,}(16 + 8r + r^2)`, tMul], [T`\phantom{-\,}(\cancel{16} + 8r + r^2)`, t16], [T`\phantom{-\,}(\cancel{16} + 8r + \cancel{r^2})`, tr2]]} />
      <Seq x={1210} y={475} items={[[T`-\,(16 - 8r + r^2)`, tMul], [T`-\,(\cancel{16} - 8r + r^2)`, t16], [T`-\,(\cancel{16} - 8r + \cancel{r^2})`, tr2]]} />
      <EqSplit x={1210} y={570} parts={[[T`= 8r + 8r`, wf(scene, 3, 'eight r plus eight r')], [T`= 16r`, wf(scene, 3, 'leaves sixteen')]]} />
      <EqSplit x={1210} y={670} parts={[[T`? = \sqrt{16r}`, wf(scene, 4, 'square root of sixteen')], [T`= 4\sqrt{r}`, wf(scene, 4, 'four times root')]]} />
    </>
  );
};

// ---------- solution 1: the right circle ----------
const SolRight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'circle of radius nine');
  const dim = 1 - 0.8 * ease(f, t0, 12);
  const th = wf(scene, 0, 'works the same');
  const tLeg = wf(scene, 0, 'minus nine minus r');
  return (
    <>
      <Fig g={GB} v={V_B} dimL={dim} hiR={f >= t0} hiS={f >= t0}>
        <FBr x1={560} x2={704} y={832} label="4√r" color={GRN} start={0} />
        <FSeg x1={920} y1={530} x2={704} y2={756.8} color="#b97800" w={8} start={th} />
        <FLab x={838} y={700} parts={[['9 + r', wf(scene, 0, 'nine plus r')]]} color="#b97800" anchor="start" />
        <FSeg x1={704} y1={530} x2={704} y2={756.8} color={RED} w={9} start={tLeg} />
        <FLab x={678} y={640} parts={[['9 − r', tLeg + 6]]} color={RED} anchor="end" />
        <FSeg x1={704} y1={530} x2={920} y2={530} color={C.ink} w={8} start={tLeg + 16} />
        <FRight x={704} y={530} dx={1} dy={1} start={tLeg + 22} />
        <FLab x={812} y={510} parts={[['?', tLeg + 26]]} color={C.ink} size={72} />
        <FBr x1={704} x2={920} y={832} label="6√r" color={BLU} start={wf(scene, 1, 'right piece')} />
      </Fig>
      <EqSplit x={1210} y={190} parts={[[T`?^2 =`, th], [T`(9 + r)^2`, wf(scene, 0, 'nine plus r')]]} />
      <EqSplit x={1210} y={275} parts={[[T`\phantom{?^2 =}\,-\,(9 - r)^2`, tLeg]]} />
      <EqSplit x={1210} y={390} parts={[[T`= 36r`, wf(scene, 1, 'thirty six')]]} />
      <EqSplit x={1210} y={490} parts={[[T`? = \sqrt{36r}`, wf(scene, 1, 'so the right')], [T`= 6\sqrt{r}`, wf(scene, 1, 'six times root')]]} />
    </>
  );
};

// ---------- solution 1: put the pieces together ----------
const SolSolve: SceneComponent = ({ scene }) => {
  const tBox = wf(scene, 3, 'thirty six');
  const tc = wf(scene, 4, 'choice');
  const f = useCurrentFrame();
  const boxGreen = f >= tBox;
  const gp = boxGreen ? pop(f, tBox) : 1;
  return (
    <>
      <Fig g={GB} v={V_B}>
        <FBr x1={560} x2={704} y={832} label="4√r" color={GRN} start={0} />
        <FBr x1={704} x2={920} y={832} label="6√r" color={BLU} start={0} />
        <FBr x1={560} x2={920} y={905} label="12" color={OK} start={wf(scene, 0, 'twelve')} />
      </Fig>
      <EqSplit x={1230} y={190} parts={[[T`4\sqrt{r} + 6\sqrt{r} =`, wf(scene, 0, 'four root r')], [T`12`, wf(scene, 0, 'twelve', 0, 0, 1)]]} />
      <EqSplit x={1230} y={290} parts={[[T`10\sqrt{r} =`, wf(scene, 1, 'ten root r')], [T`12`, wf(scene, 1, 'equals twelve', 1)]]} />
      <EqSplit x={1230} y={390} parts={[[T`\sqrt{r} =`, wf(scene, 1, 'so root')], [T`\dfrac{12}{10}`, wf(scene, 1, 'twelve over ten')], [T`= \dfrac{6}{5}`, wf(scene, 1, 'six over five')]]} />
      <EqSplit x={1230} y={545} parts={[[T`r = \left(\dfrac{6}{5}\right)^2 =`, wf(scene, 2, 'square it')]]} />
      <Win from={wf(scene, 2, 'circle is')}>
        <div style={{ position: 'absolute', left: 1650, top: 515, width: 190, height: 175, boxSizing: 'border-box', borderRadius: 22, border: `6px dashed ${boxGreen ? OK : VIO}`, background: boxGreen ? 'rgba(33,196,93,0.16)' : '#fff', transform: `scale(${Math.min(1.12, gp)})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {boxGreen && <Tex tex={T`\dfrac{36}{25}`} size={56} color={OK} />}
        </div>
      </Win>
      <Confetti x={1745} y={605} start={tBox} seed={4} />
      <Chime start={lineEnd(scene, 3)} />
      <Win from={tc}>
        {CHOICES.map((c, i) => {
          const g = i === 2 && f >= tc + 14;
          return (
            <div key={i} style={{ position: 'absolute', left: 40, top: 150 + i * 140, display: 'flex', alignItems: 'center', gap: 12, background: g ? OK : C.card, color: g ? '#fff' : C.ink, borderRadius: 18, padding: '6px 20px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${g ? Math.min(1.12, pop(f, tc + 14)) : 1})`, transformOrigin: '0 50%' }}>
              <span style={{ fontSize: 50, fontWeight: 900, color: g ? '#fff' : VIO }}>{LET[i]}</span>
              <Tex tex={c} size={50} color={g ? '#fff' : C.ink} />
              {g && <span style={{ fontSize: 56, fontWeight: 900 }}>✓</span>}
            </div>
          );
        })}
      </Win>
      <Chip x={1230} y={720} start={wf(scene, 4, 'a bit less')} color={GRN} soft size={52}>a bit less than 1½</Chip>
    </>
  );
};

// ---------- solution 2: the flip rule ----------
const V_S: View = { s: 0.7, tx: -268, ty: 80 };
const SolFlip: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L6 = at(scene, 6);
  const D = T`2 \cdot 2 \cdot 3 \cdot \sqrt{r}`;
  return (
    <>
      <Fig g={GB} v={V_S}>
        <FBr x1={560} x2={920} y={1010} label="12" color={OK} start={wf(scene, 0, 'twelve')} size={56} />
        <FBr x1={560} x2={704} y={835} label="4√r" color={GRN} start={wf(scene, 0, 'four root r')} below />
        <FBr x1={704} x2={920} y={835} label="6√r" color={BLU} start={wf(scene, 0, 'six root r')} below />
      </Fig>
      <Win from={L1} to={L6}>
        <Card x={620} y={150} w={1260} h={104} start={L1} color={GRN} />
        <EqSplit x={650} y={168} size={56} parts={[[T`\text{gap} = 2`, wf(scene, 1, 'each one is two', 3)], [T`\times \sqrt{\text{radius}}`, wf(scene, 1, 'root of one radius')], [T`\times \sqrt{\text{other radius}}`, wf(scene, 1, 'of the other')]]} />
      </Win>
      <Win from={L2} to={L3}>
        <EqSplit x={650} y={285} parts={[[T`12 = 2 \times \sqrt{4} \times \sqrt{9}`, wf(scene, 2, 'twelve')], [T`= 2 \times 2 \times 3`, wf(scene, 2, 'two times two times three')]]} />
        <EqSplit x={650} y={370} parts={[[T`4\sqrt{r} = 2 \times \sqrt{4} \times \sqrt{r}`, wf(scene, 2, 'four root r')], [T`= 2 \times 2 \times \sqrt{r}`, wf(scene, 2, 'two times two times root r')]]} />
        <EqSplit x={650} y={455} parts={[[T`6\sqrt{r} = 2 \times \sqrt{9} \times \sqrt{r}`, wf(scene, 2, 'six root r')], [T`= 2 \times 3 \times \sqrt{r}`, wf(scene, 2, 'two times three times root r')]]} />
        <EqSplit x={650} y={560} parts={[[T`2 \cdot 2 \cdot \sqrt{r} + 2 \cdot 3 \cdot \sqrt{r} = 2 \cdot 2 \cdot 3`, at(scene, 2, 0.84)]]} />
      </Win>
      <Win from={L3} to={L4}>
        <EqSplit x={650} y={290} parts={[[T`2 \cdot 2 \cdot \sqrt{r} + 2 \cdot 3 \cdot \sqrt{r} = 2 \cdot 2 \cdot 3`, L3]]} />
        <EqSplit x={650} y={400} parts={[[T`\dfrac{2 \cdot 2 \cdot \sqrt{r}}{${D}} + \dfrac{2 \cdot 3 \cdot \sqrt{r}}{${D}}`, wf(scene, 3, 'divide every')]]} />
        <EqSplit x={650} y={600} parts={[[T`= \dfrac{2 \cdot 2 \cdot 3}{${D}}`, wf(scene, 3, 'divide every', 0, 22)]]} />
      </Win>
      <Win from={L4} to={L6}>
        <EqSplit x={650} y={290} parts={[[T`\dfrac{1}{3} + \dfrac{1}{2}`, wf(scene, 4, 'one third')], [T`= \dfrac{1}{\sqrt{r}}`, wf(scene, 4, 'equals one over')]]} />
        <EqSplit x={650} y={440} parts={[[T`= \dfrac{5}{6}`, wf(scene, 4, 'five sixths')]]} lastColor={GRN} />
        <EqSplit x={1330} y={290} parts={[[T`\sqrt{r} =`, wf(scene, 5, 'flip it')], [T`\dfrac{6}{5}`, wf(scene, 5, 'six over five')]]} />
        <Chip x={1330} y={450} start={wf(scene, 5, 'flip it')} color={VIO} size={52}>⇅ flip</Chip>
        <EqSplit x={1330} y={560} parts={[[T`r =`, wf(scene, 5, 'square it')], [T`\dfrac{36}{25}`, wf(scene, 5, 'thirty six over')]]} lastColor={OK} />
      </Win>
      <Win from={L6}>
        <Chip x={650} y={300} start={L6 + 4} color={VIO} size={64}>When to use it</Chip>
        <Label x={650} y={430} center={false} w={1180} size={56} weight={800} start={wf(scene, 6, 'for any')}>a circle wedged under two touching circles on a line</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; w: number; h: number; from: number; to?: number; kill?: number; title: React.ReactNode; titleAt: number; children?: React.ReactNode }> = ({ x, y, w, h, from, to = INF, kill = INF, title, titleAt, children }) => {
  const f = useCurrentFrame();
  return (
    <Dim from={from} to={to} kill={kill}>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: x + 34, top: y + 14, fontSize: 60, fontWeight: 900, color: RED, whiteSpace: 'nowrap', opacity: ease(f, titleAt, 8) }}>{title}</div>
      {children}
    </Dim>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const L7 = L[6];
  const gh = 172.8;
  const CW = 900;
  return (
    <>
      {/* B 6/5 */}
      <TCard x={40} y={115} w={CW} h={340} from={L[0]} to={L[1]} kill={L7} title={<>B · 6/5</>} titleAt={wf(scene, 0, 'six over five')}>
        <EqSplit x={80} y={205} parts={[[T`\sqrt{r} = \dfrac{6}{5}`, wf(scene, 0, 'root r')]]} />
        <EqSplit x={400} y={215} parts={[[T`\rightarrow\; r = \Bigl(\dfrac{6}{5}\Bigr)^2`, wf(scene, 0, 'square it')]]} />
        <Chip x={80} y={360} start={wf(scene, 0, 'forgot')} color={RED} soft size={48}>still need to square!</Chip>
        <Strike x={74} y={169} w={250} start={wf(scene, 0, 'square it', 0, 6)} />
      </TCard>
      {/* A 25/36 */}
      <TCard x={980} y={115} w={CW} h={340} from={L[1]} to={L[2]} kill={L7} title={<>A · 25/36</>} titleAt={wf(scene, 1, 'twenty five over')}>
        <EqSplit x={1020} y={225} parts={[[T`\dfrac{1}{r} = \dfrac{25}{36}`, wf(scene, 1, 'one over r')]]} />
        <Chip x={1330} y={255} start={wf(scene, 1, 'upside down')} color={VIO} size={50}>⇅ flip</Chip>
        <EqSplit x={1550} y={225} parts={[[T`r = \dfrac{36}{25}`, wf(scene, 1, 'upside down', 0, 8)]]} lastColor={OK} />
        <Strike x={1014} y={169} w={330} start={wf(scene, 1, 'not r')} />
      </TCard>
      {/* D 36/13 */}
      <TCard x={40} y={470} w={CW} h={380} from={L[2]} to={L[4]} kill={L7} title={<>D · 36/13</>} titleAt={wf(scene, 2, 'thirty six over thirteen')}>
        <Chip x={440} y={485} start={wf(scene, 2, 'flip rule')} color={RED} soft size={48}>flip rule, no roots</Chip>
        <EqSplit x={80} y={600} size={56} parts={[[T`\dfrac{1}{4} + \dfrac{1}{9}`, wf(scene, 3, 'one over four')], [T`= \dfrac{13}{36}`, wf(scene, 3, 'is thirteen over')]]} />
        <EqSplit x={540} y={600} size={56} end={wf(scene, 3, 'root four', 0, -4)} parts={[[T`\rightarrow\; ${rc(T`\dfrac{36}{13}`)}`, wf(scene, 3, 'you get thirty six')]]} />
        <Strike x={540} y={672} w={280} start={wf(scene, 3, 'but the rule')} end={wf(scene, 3, 'root four', 0, -4)} />
        <EqSplit x={540} y={600} size={56} parts={[[T`${gc(T`\dfrac{1}{\sqrt{4}} + \dfrac{1}{\sqrt{9}}`)}`, wf(scene, 3, 'root four')]]} />
      </TCard>
      {/* E 144/25 */}
      <TCard x={980} y={470} w={CW} h={380} from={L[4]} to={L7} kill={L7} title={<>E · 144/25</>} titleAt={wf(scene, 4, 'one hundred forty')}>
        <Chip x={1440} y={485} start={wf(scene, 4, 'left out')} color={RED} soft size={50}>dropped the 2</Chip>
        <EqSplit x={1020} y={575} size={56} parts={[[T`2\sqrt{r} + 3\sqrt{r}`, wf(scene, 5, 'two root r')], [T`= 5\sqrt{r}`, wf(scene, 5, 'five root r')], [T`= 12`, wf(scene, 5, 'equals twelve')]]} />
        <EqSplit x={1020} y={665} size={56} parts={[[T`\sqrt{r} =`, wf(scene, 5, 'root r is twelve', 0, 0, 0)], [T`\dfrac{12}{5}`, wf(scene, 5, 'twelve over five')]]} />
        <EqSplit x={1420} y={665} size={56} parts={[[T`r =`, wf(scene, 5, 'squaring gives')], [rc(T`\dfrac{144}{25}`), wf(scene, 5, 'one hundred forty')]]} />
        <Strike x={1010} y={611} w={640} start={wf(scene, 5, 'squaring gives', 0, 20)} />
        <Strike x={1010} y={737} w={330} start={wf(scene, 5, 'squaring gives', 0, 24)} />
        <Strike x={1410} y={737} w={420} start={wf(scene, 5, 'squaring gives', 0, 28)} />
      </TCard>
      {/* L7: the ghost circle */}
      <Win from={L7} to={INF}>
        <Fig g={GB} v={V_B}>
          <FCirc c={[704, 800 - gh, gh]} fill="rgba(239, 67, 67, 0.08)" stroke={RED} dash w={7} start={wf(scene, 6, 'bigger')} />
        </Fig>
        <EqSplit x={1240} y={300} parts={[[T`\dfrac{144}{25}`, wf(scene, 6, 'bigger')], [T`> 4`, wf(scene, 6, 'than four')]]} color={RED} />
        <Label x={1240} y={480} center={false} size={50} weight={800} color={RED} start={wf(scene, 6, 'than four', 0, 10)} w={620}>too big for the gap</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tr = wf(scene, 1, 'what is its radius');
  const t1 = wf(scene, 0, 'one and four');
  return (
    <>
      <Fig g={GV} v={V_VAR} tag sShade={f >= tr}>
        <RadLabels g={GV} a="1" b="4" sa={t1} sb={t1 + 14} />
      </Fig>
      <VCard x={700} y={140} w={1180} sz={50} start={wf(scene, 0, 'two circles')} />
      <Chip x={1100} y={560} center start={tr} color={VIO} size={84}>r = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={160} w={1260} sz={54} start={0} />
    <Fig g={GV} v={V_VP} tag>
      <RadLabels g={GV} a="1" b="4" />
    </Fig>
    <Countdown scene={scene} seconds={5} x={1620} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tBox = wf(scene, 3, 'four over nine');
  const green = f >= tBox;
  const gp = green ? pop(f, tBox) : 1;
  const end = lineEnd(scene, 3);
  return (
    <>
      <EqSplit x={150} y={200} size={64} parts={[[T`\dfrac{1}{\sqrt{r}}`, wf(scene, 0, 'one over root r')], [T`= \dfrac{1}{\sqrt{1}}`, wf(scene, 0, 'root one')], [T`+ \dfrac{1}{\sqrt{4}}`, wf(scene, 0, 'root four')]]} />
      <EqSplit x={150} y={420} size={64} parts={[[T`= 1 + \dfrac{1}{2}`, wf(scene, 1, 'one plus')], [T`= \dfrac{3}{2}`, wf(scene, 1, 'three over two')]]} />
      <EqSplit x={840} y={420} size={64} parts={[[T`\sqrt{r} =`, wf(scene, 1, 'flip it')], [T`\dfrac{2}{3}`, wf(scene, 1, 'two thirds')]]} />
      <EqSplit x={150} y={640} size={64} parts={[[T`r = \left(\dfrac{2}{3}\right)^2 =`, wf(scene, 2, 'square it')]]} />
      <Chip x={600} y={470} start={wf(scene, 1, 'flip it')} color={VIO} size={52}>⇅ flip</Chip>
      <Win from={wf(scene, 2, 'radius is')}>
        <div style={{ position: 'absolute', left: 640, top: 625, width: 230, height: 200, boxSizing: 'border-box', borderRadius: 24, border: `6px dashed ${green ? OK : VIO}`, background: green ? 'rgba(33,196,93,0.16)' : '#fff', transform: `scale(${Math.min(1.12, gp)})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {green && <Tex tex={T`\dfrac{4}{9}`} size={64} color={OK} />}
        </div>
      </Win>
      <Confetti x={1400} y={700} start={end} seed={11} />
      <Badge x={1400} y={700} value="4/9" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const V_R: View = { s: 0.65, tx: 430, ty: 240 };
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Fig g={GB} v={V_R}>
        <FPoly pts={[[560, 680], [920, 680], [920, 530]]} fill="rgba(245, 159, 10, 0.22)" start={wf(scene, 0, 'right triangles')} />
        <FSeg x1={560} y1={680} x2={920} y2={530} color="#b97800" w={8} start={wf(scene, 0, 'right triangles')} />
      </Fig>
      <Win from={0} to={L2}>
        <Label x={80} y={150} center={false} w={1760} size={62} weight={900} start={wf(scene, 0, 'big idea')}>Touching circles on a line hide right triangles between their centers</Label>
      </Win>
      <Win from={L2} to={L3 + 400}>
        <Eq x={80} y={150} start={L2 + 4} tex={T`\text{gap} = 2 \times \sqrt{\text{one radius}} \times \sqrt{\text{the other}}`} />
        <Label x={80} y={250} center={false} size={54} weight={800} color={GRN} start={wf(scene, 1, 'then the pieces')}>then the pieces add up</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="See you in the next gap!" />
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
  'sol1-solve': SolSolve,
  sol2: SolFlip,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale figure with a "?" in the small circle. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Squeeze', <span key="u" style={{ color: VIO }}>It In?</span>]}>
    <svg width={680} height={400} viewBox="370 410 740 435" style={{ overflow: 'visible' }}>
      <line x1={380} y1={800} x2={1100} y2={800} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
      <circle cx={560} cy={630} r={170} fill="rgba(12, 194, 129, 0.2)" stroke={GRN} strokeWidth={9} />
      <circle cx={909.9} cy={620} r={180} fill="rgba(60, 131, 246, 0.18)" stroke={BLU} strokeWidth={9} />
      <circle cx={732.4} cy={756.3} r={43.7} fill={VIO} stroke={VIO} strokeWidth={6} />
      <text x={732.4} y={782} fontSize={78} fontWeight={900} textAnchor="middle" fill="#fff">?</text>
      <line x1={560} y1={630} x2={390} y2={630} stroke={GRN} strokeWidth={8} />
      <line x1={909.9} y1={620} x2={1089.9} y2={620} stroke={BLU} strokeWidth={8} />
      <text x={475} y={612} fontSize={118} fontWeight={900} textAnchor="middle" fill={GRN} stroke="#f6f7fb" strokeWidth={12} paintOrder="stroke">4</text>
      <text x={1000} y={602} fontSize={118} fontWeight={900} textAnchor="middle" fill={BLU} stroke="#f6f7fb" strokeWidth={12} paintOrder="stroke">9</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
