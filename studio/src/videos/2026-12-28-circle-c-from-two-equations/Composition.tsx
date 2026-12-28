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

export const SLUG = '2026-12-28-circle-c-from-two-equations';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const BLU = C.blue;
const AMB = '#b97800';

const WD: Record<string, unknown> = WORDS;
const WCACHE: Record<string, [string, number][]> = {};
/** Spoken words of line i with frame (relative to the line's start); hyphenated words ("thirty-six") are split. */
const WS = (s: Scene, i: number): [string, number][] => {
  const key = `${s.id}:${i}`;
  if (!WCACHE[key]) {
    const raw = WD[key];
    if (!Array.isArray(raw)) throw new Error(`no words for ${key}`);
    WCACHE[key] = raw.flatMap(([w, f]: [string, number]) => w.split('-').map((p, k): [string, number] => [p, f + k * 4]));
  }
  return WCACHE[key];
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = word within the phrase, `nth` = which occurrence). Throws when absent. */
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
const hl = (s: string) => T`\textcolor{#b97800}{${s}}`;
const bump = (f: number, t: number, d = 34) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / d)));

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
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
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, w, children,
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

/** Dim wrapper: full opacity in [from, to), dimmed after `to`; gone before `from` / after `kill`. */
const Dim: React.FC<{ from: number; to?: number; kill?: number; children: React.ReactNode }> = ({ from, to = INF, kill = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= kill) return null;
  const o = ease(f, from, 10) * (1 - 0.62 * ease(f, to, 12)) * (1 - ease(f, kill - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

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

/** An equation in a white box with its circle's letter, e.g. A | x² + (y − 9)² = 81. Position by `x` or `right`. */
const EqBox: React.FC<{ x?: number; right?: number; y: number; start: number; color: string; name: string; tex: string }> = ({ x, right, y, start, color, name, tex }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, right, top: y, display: 'flex', alignItems: 'center', gap: 16, background: '#fff', border: `5px solid ${color}`, borderRadius: 26, padding: '6px 26px', boxShadow: '0 4px 14px rgba(30,40,80,0.10)', opacity: ease(f, start, 8), transform: `scale(${Math.min(1.05, p)})`, whiteSpace: 'nowrap' }}>
      <span style={{ fontSize: 60, fontWeight: 900, color }}>{name}</span>
      <Tex tex={tex} size={56} />
    </div>
  );
};

// ---------- the figure (SVG, in "figure px" = the brief's 1920x1080 coordinates) ----------
type Circ3 = [number, number, number]; // cx, cy, r
type Geo = { A: Circ3; B: Circ3; C: Circ3; axis: [number, number]; yTop: number };
const GA: Geo = { A: [560, 626, 174], B: [912, 622, 178], C: [735, 756, 44], axis: [370, 1150], yTop: 400 }; // off-scale: no ruler
const GB: Geo = { A: [560, 656, 144], B: [944, 544, 256], C: [724.6, 753, 47], axis: [380, 1200], yTop: 300 }; // true scale, 16 px per unit
const GV: Geo = { A: [600, 680, 120], B: [885.7, 630, 170], C: [730.4, 764.6, 35.4], axis: [465, 1130], yTop: 500 }; // variant, off-scale
const mixN = (a: number, b: number, t: number) => a + (b - a) * t;
const mix3 = (a: Circ3, b: Circ3, t: number): Circ3 => [mixN(a[0], b[0], t), mixN(a[1], b[1], t), mixN(a[2], b[2], t)];
const mixG = (a: Geo, b: Geo, t: number): Geo => ({
  A: mix3(a.A, b.A, t), B: mix3(a.B, b.B, t), C: mix3(a.C, b.C, t),
  axis: [mixN(a.axis[0], b.axis[0], t), mixN(a.axis[1], b.axis[1], t)], yTop: mixN(a.yTop, b.yTop, t),
});
type View = { s: number; tx: number; ty: number };
const mixV = (a: View, b: View, t: number): View => ({ s: mixN(a.s, b.s, t), tx: mixN(a.tx, b.tx, t), ty: mixN(a.ty, b.ty, t) });
const V_INTRO: View = { s: 1, tx: 200, ty: -40 };
const V_Q: View = { s: 0.8, tx: -252, ty: 120 };
const V_P: View = { s: 0.75, tx: -217, ty: 172 };
const V_P2: View = { s: 0.6, tx: -144, ty: 260 };
const V_B2: View = { s: 1, tx: -115, ty: -110 };
const V_RD: View = { s: 0.82, tx: 300, ty: 75 };
const V_L: View = { s: 1.25, tx: -260, ty: -260 };
const V_RT: View = { s: 1.25, tx: -446, ty: -260 };
const V_S: View = { s: 0.6, tx: -185, ty: 150 };
const V_VAR: View = { s: 0.9, tx: -372, ty: 40 };
const V_VA: View = { s: 0.9, tx: -372, ty: -40 };
const V_R: View = { s: 0.65, tx: 430, ty: 240 };
const GZ: Geo = { ...GB, yTop: 345 }; // zoomed views: the y-axis stays below the chapter pill
const LINE_Y = 800;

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
const FDot: React.FC<{ x: number; y: number; color?: string; start: number; end?: number }> = ({ x, y, color = AMB, start, end = INF }) => {
  const f = useCurrentFrame();
  const s = useS();
  return (
    <GS start={start} end={end} dur={4}>
      <circle cx={x} cy={y} r={(15 * Math.min(1.25, pop(f, start))) / s} fill={color} stroke="#fff" strokeWidth={4 / s} />
    </GS>
  );
};

type FigProps = {
  g: Geo; v: View; dimA?: number; dimB?: number; dimC?: number; hiA?: boolean; hiB?: boolean; hiC?: boolean;
  pA?: number; pB?: number; pC?: number; tag?: boolean; tagDx?: number; roll?: number; lsz?: number; letC?: boolean; children?: React.ReactNode;
};
const Fig: React.FC<FigProps> = ({ g, v, dimA = 1, dimB = 1, dimC = 1, hiA = false, hiB = false, hiC = false, pA = 0, pB = 0, pC = 0, tag = false, tagDx = 0, roll = 1, letC = true, lsz = 60, children }) => {
  const { s, tx, ty } = v;
  const [ax, ay, ar] = g.A, [bx, by, br] = g.B, [cx0, cy, cr] = g.C;
  const cx = cx0 - (1 - roll) * 700;
  const co = Math.min(1, roll * 4) * dimC;
  const rot = ((1 - roll) * 700) / cr;
  const lt = (x: number, y: number, t: string, color: string, o: number) => (
    <text x={x} y={y} fontSize={lsz / s} fontWeight={900} textAnchor="middle" fill={color} stroke={C.bg} strokeWidth={12 / s} paintOrder="stroke" strokeLinejoin="round" opacity={o}>{t}</text>
  );
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      <VCtx.Provider value={s}>
        <g transform={`translate(${tx} ${ty}) scale(${s})`}>
          <line x1={g.axis[0]} y1={LINE_Y} x2={g.axis[1]} y2={LINE_Y} stroke={C.ink} strokeWidth={7 / s} strokeLinecap="round" />
          <line x1={ax} y1={g.yTop} x2={ax} y2={LINE_Y + 30} stroke={C.ink} strokeWidth={5 / s} strokeLinecap="round" />
          <text x={g.axis[1] + 34} y={LINE_Y + 18 / s} fontSize={56 / s} fontWeight={800} fontStyle="italic" fill={C.ink}>x</text>
          <text x={ax + 30} y={g.yTop + 26 / s} fontSize={56 / s} fontWeight={800} fontStyle="italic" fill={C.ink}>y</text>
          <g opacity={dimA}>
            <circle cx={ax} cy={ay} r={ar} fill={`rgba(12, 194, 129, ${0.16 + 0.2 * pA})`} stroke={GRN} strokeWidth={(hiA ? 11 : 6 + 8 * pA) / s} />
          </g>
          <g opacity={dimB}>
            <circle cx={bx} cy={by} r={br} fill={`rgba(60, 131, 246, ${0.14 + 0.2 * pB})`} stroke={BLU} strokeWidth={(hiB ? 11 : 6 + 8 * pB) / s} />
          </g>
          <g opacity={co}>
            <circle cx={cx} cy={cy} r={cr} fill={`rgba(123, 97, 255, ${0.2 + 0.25 * pC})`} stroke={VIO} strokeWidth={(hiC ? 10 : 6 + 8 * pC) / s} />
            {roll < 1 && <circle cx={cx + Math.cos(rot) * cr * 0.6} cy={cy + Math.sin(rot) * cr * 0.6} r={cr * 0.16} fill="#fff" opacity={0.9} />}
          </g>
          <circle cx={ax} cy={ay} r={8 / s} fill={GRN} opacity={dimA} />
          <circle cx={bx} cy={by} r={8 / s} fill={BLU} opacity={dimB} />
          {lt(ax - 0.5 * ar, ay - 0.42 * ar, 'A', GRN, dimA)}
          {lt(bx + 0.5 * br, by - 0.42 * br, 'B', BLU, dimB)}
          {letC && roll >= 1 && lt(cx, cy - cr - 26 / s, 'C', VIO, dimC)}
          {tag && (
            <text x={g.axis[1] - 10 + tagDx} y={LINE_Y + 58 / s} fontSize={48 / s} fontWeight={800} fill={C.muted} textAnchor="end">not to scale</text>
          )}
          {children}
        </g>
      </VCtx.Provider>
    </svg>
  );
};

// ---------- question card and choices ----------
const EQA = T`x^2 + (y - 9)^2 = 81`;
const EQB = T`(x - 24)^2 + (y - 16)^2 = 256`;
const CHOICES = [T`\dfrac{12}{7}`, T`\dfrac{144}{49}`, T`\dfrac{49}{12}`, T`\dfrac{144}{25}`, T`\dfrac{25}{4}`];
const LET = ['A', 'B', 'C', 'D', 'E'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const cardStyle = (f: number, x: number, y: number, w: number, sz: number, start = 0): React.CSSProperties => ({
  position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8),
});
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={cardStyle(f, x, y, w, sz)}>
      {mk(m1, <>Circle A is <Tex tex={EQA} size={sz + 6} /></>)} and {mk(m2, <>circle B is <span style={{ whiteSpace: 'nowrap' }}><Tex tex={EQB} size={sz + 6} />.</span></>)} {mk(m3, 'Circle C lies between them and touches the x-axis, circle A and circle B, as shown.')} What is the radius of circle C?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; gap?: number; w?: number }> = ({ x, y, size, pulses = [], gap = 20, w }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: w ? 'wrap' : 'nowrap', gap, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : bump(f, pulses[i], 26);
        return (
          <div key={i} style={{ background: C.card, color: C.ink, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ fontSize: size, fontWeight: 900, color: VIO }}>{LET[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={cardStyle(f, x, y, w, sz)}>
      {mk(m1, <>Circle A is <Tex tex={T`x^2 + (y - 1)^2 = 1`} size={sz + 6} /></>)} and {mk(m2, <>circle B is <span style={{ whiteSpace: 'nowrap' }}><Tex tex={T`(x - 6)^2 + (y - 9)^2 = 81`} size={sz + 6} />.</span></>)} {mk(m3, 'Circle C lies between them and touches the x-axis and both circles.')} What is its radius?
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const roll = ease(f, wf(scene, 0, 'third one'), 45);
  return (
    <>
      <Fig g={GA} v={V_INTRO} roll={roll} tag />
      <EqBox x={50} y={290} start={wf(scene, 0, 'two equations', 1)} color={GRN} name="A" tex={EQA} />
      <EqBox right={50} y={290} start={wf(scene, 0, 'two circles')} color={BLU} name="B" tex={EQB} />
      <Chip x={960} y={130} center start={wf(scene, 0, 'how big')} color={VIO} size={76}>How big?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const tA = wf(scene, 1, 'circle a is'), tB = wf(scene, 2, 'circle b is'), tC = wf(scene, 3, 'circle c lies');
  const pulses = [wf(scene, 4, 'twelve over seven'), wf(scene, 4, 'one hundred forty'), wf(scene, 4, 'forty nine over twelve'), wf(scene, 4, 'one hundred forty', 0, 0, 1), wf(scene, 4, 'twenty five over four')];
  return (
    <>
      <Fig g={GA} v={mixV(V_INTRO, V_Q, k)} pA={bump(f, tA)} pB={bump(f, tB)} pC={bump(f, tC)} tag />
      <QCard x={700} y={120} w={1180} sz={50} m1={tA} m2={tB} m3={tC} />
      <ChoiceRow x={700} y={548} size={52} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wf(scene, 0, 'center');
  const t2 = wf(scene, 0, 'how big');
  const L1 = at(scene, 1);
  const tr = wf(scene, 1, 'exactly one radius');
  return (
    <>
      <Fig g={GA} v={V_Q} tag>
        <FSeg x1={735} y1={756} x2={735} y2={LINE_Y} color={VIO} w={8} dash start={tr} />
        <FLab x={735} y={880} parts={[['r', wf(scene, 1, 'call that radius')]]} color={VIO} size={72} />
      </Fig>
      <QCard x={700} y={120} w={1180} sz={50} />
      <ChoiceRow x={700} y={548} size={52} />
      <Win from={0} to={L1}>
        <EqBox x={760} y={725} start={wf(scene, 0, 'each equation')} color={GRN} name="A" tex={EQA} />
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <defs>
            <marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill={C.ink} />
            </marker>
          </defs>
          <path d="M1432 770 L1497 740" stroke={C.ink} strokeWidth={6} strokeLinecap="round" fill="none" markerEnd="url(#ah)" opacity={ease(f, t1, 8)} />
          <path d="M1432 780 L1497 805" stroke={C.ink} strokeWidth={6} strokeLinecap="round" fill="none" markerEnd="url(#ah)" opacity={ease(f, t2, 8)} />
        </svg>
        <Label x={1512} y={705} center={false} size={52} weight={900} color={GRN} start={t1}>center</Label>
        <Label x={1512} y={768} center={false} size={52} weight={900} color={BLU} start={t2}>how big</Label>
      </Win>
      <Win from={L1}>
        <Chip x={760} y={730} start={tr} color={VIO} soft size={50}>center is r above the x-axis</Chip>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={125} w={1300} sz={48} />
    <ChoiceRow x={740} y={480} w={620} size={48} gap={16} />
    <Fig g={GA} v={V_P} tag lsz={48}>
      <FSeg x1={735} y1={756} x2={735} y2={LINE_Y} color={VIO} w={8} dash start={0} />
      <FLab x={735} y={880} parts={[['r', 0]]} color={VIO} size={72} />
    </Fig>
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: read the equations ----------
const eqA = (a: boolean, b: boolean) => T`x^2 + (${a ? hl('y - 9') : 'y - 9'})^2 = ${b ? hl('81') : '81'}`;
const eqB = (a: boolean, b: boolean, c: boolean) => T`(${a ? hl('x - 24') : 'x - 24'})^2 + (${b ? hl('y - 16') : 'y - 16'})^2 = ${c ? hl('256') : '256'}`;
const PX = 1190;
const SolRead: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tm = wf(scene, 0, 'draw it to scale');
  const m = ease(f, tm, 40);
  const tEq = wf(scene, 0, 'read the equations');
  const tAy = wf(scene, 1, 'y minus nine'), tA81 = wf(scene, 1, 'eighty one');
  const tBx = wf(scene, 3, 'x minus twenty four'), tBy = wf(scene, 3, 'y minus sixteen'), tB256 = wf(scene, 4, 'two hundred fifty');
  return (
    <>
      <Fig g={mixG(GA, GB, m)} v={mixV(V_Q, V_RD, m)} tag={m < 0.5}>
        <FDot x={560} y={656} start={wf(scene, 1, 'its center')} />
        <FSeg x1={560} y1={656} x2={560} y2={LINE_Y} color={GRN} w={7} dash start={wf(scene, 1, 'nine up')} />
        <FLab x={538} y={742} parts={[['9', wf(scene, 1, 'nine up')]]} color={GRN} anchor="end" size={64} />
        <FDot x={560} y={LINE_Y} color={GRN} start={wf(scene, 2, 'at zero')} />
        <FLab x={560} y={880} parts={[['0', wf(scene, 2, 'at zero')]]} color={GRN} size={64} />
        <FDot x={944} y={544} start={wf(scene, 3, 'its center')} />
        <FSeg x1={560} y1={544} x2={944} y2={544} color={C.ink} w={6} dash start={wf(scene, 3, 'twenty four across')} />
        <FLab x={752} y={566} parts={[['24', wf(scene, 3, 'twenty four across')]]} color={C.ink} size={60} />
        <FSeg x1={944} y1={LINE_Y} x2={944} y2={544} color={BLU} w={7} dash start={wf(scene, 3, 'sixteen up')} />
        <FLab x={966} y={690} parts={[['16', wf(scene, 3, 'sixteen up')]]} color={BLU} anchor="start" size={64} />
        <FSeg x1={944} y1={544} x2={944} y2={LINE_Y} color={BLU} w={11} start={wf(scene, 4, 'its radius')} />
        <FDot x={944} y={LINE_Y} color={BLU} start={wf(scene, 4, 'at twenty four')} />
        <FLab x={944} y={880} parts={[['24', wf(scene, 4, 'at twenty four')]]} color={BLU} size={64} />
        <FBr x1={560} x2={944} y={908} label="24" color={OK} start={wf(scene, 5, 'twenty four apart', 0, -8)} />
      </Fig>
      <Label x={50} y={130} center={false} size={64} weight={900} color={GRN} start={tEq}>A</Label>
      <Seq x={120} y={132} items={[[eqA(false, false), tEq], [eqA(true, false), tAy], [eqA(true, true), tA81]]} />
      <EqSplit x={720} y={132} parts={[[T`81 = 9^2`, wf(scene, 1, 'nine squared')]]} />
      <Label x={50} y={226} center={false} size={64} weight={900} color={BLU} start={tEq}>B</Label>
      <Seq x={120} y={228} items={[[eqB(false, false, false), tEq], [eqB(true, false, false), tBx], [eqB(true, true, false), tBy], [eqB(true, true, true), tB256]]} />
      <EqSplit x={1040} y={228} parts={[[T`256 = 16^2`, wf(scene, 4, 'sixteen squared')]]} />
    </>
  );
};

// ---------- solution 1: the left piece ----------
const PXL = 1290;
const SolLeft: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tj = wf(scene, 0, 'join the centers');
  const dim = 1 - 0.82 * ease(f, tj, 12);
  const tFlat = wf(scene, 2, 'flat side');
  const tMul = wf(scene, 3, 'multiply'), t81 = wf(scene, 3, 'eighty ones'), tr2 = wf(scene, 3, 'squareds');
  const tSix = wf(scene, 4, 'six times root');
  return (
    <>
      <Fig g={GZ} v={V_L} dimB={dim} hiA={f >= tj} hiC={f >= tj}>
        <FSeg x1={560} y1={656} x2={724.6} y2={753} color={AMB} w={8} start={tj} />
        <FLab x={640} y={652} parts={[['9 + r', wf(scene, 0, 'nine plus r')]]} color={AMB} />
        <FSeg x1={560} y1={656} x2={395} y2={656} color={GRN} w={4} dash start={wf(scene, 1, 'nine up')} />
        <FSeg x1={395} y1={656} x2={395} y2={LINE_Y} color={GRN} w={8} start={wf(scene, 1, 'nine up')} />
        <FLab x={378} y={744} parts={[['9', wf(scene, 1, 'nine up')]]} color={GRN} anchor="end" />
        <FSeg x1={724.6} y1={753} x2={724.6} y2={LINE_Y} color={VIO} w={6} dash start={wf(scene, 1, 'r up')} />
        <FLab x={734} y={787} parts={[['r', wf(scene, 1, 'r up')]]} color={VIO} anchor="start" />
        <FSeg x1={560} y1={656} x2={560} y2={753} color={RED} w={10} start={wf(scene, 1, 'heights differ')} />
        <FLab x={538} y={718} parts={[['9 − r', wf(scene, 1, 'nine minus r')]]} color={RED} anchor="end" />
        <FSeg x1={560} y1={753} x2={724.6} y2={753} color={C.ink} w={8} start={tFlat - 10} />
        <FRight x={560} y={753} dx={1} dy={-1} start={tFlat - 4} />
        <FLab x={625} y={743} parts={[['?', tFlat]]} color={C.ink} size={56} />
        <FBr x1={560} x2={724.6} y={832} label="6√r" color={GRN} start={tSix - 8} />
      </Fig>
      <EqSplit x={PXL} y={150} parts={[[T`?^2 =`, tFlat], [T`(9 + r)^2`, wf(scene, 2, 'nine plus r')]]} />
      <EqSplit x={PXL} y={235} parts={[[T`\phantom{?^2 =}\,-\,(9 - r)^2`, wf(scene, 2, 'minus nine minus r')]]} />
      <Seq x={PXL} y={340} items={[[T`\phantom{-\,}(81 + 18r + r^2)`, tMul], [T`\phantom{-\,}(\cancel{81} + 18r + r^2)`, t81], [T`\phantom{-\,}(\cancel{81} + 18r + \cancel{r^2})`, tr2]]} />
      <Seq x={PXL} y={425} items={[[T`-\,(81 - 18r + r^2)`, tMul], [T`-\,(\cancel{81} - 18r + r^2)`, t81], [T`-\,(\cancel{81} - 18r + \cancel{r^2})`, tr2]]} />
      <EqSplit x={PXL} y={515} parts={[[T`= 18r + 18r`, wf(scene, 3, 'eighteen r plus')], [T`= 36r`, wf(scene, 3, 'leaves thirty')]]} />
      <EqSplit x={PXL} y={610} parts={[[T`? = \sqrt{36r}`, wf(scene, 4, 'square root of thirty')], [T`= 6\sqrt{r}`, tSix]]} />
    </>
  );
};

// ---------- solution 1: the right piece ----------
const SolRight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tj = wf(scene, 0, 'circle b works');
  const dim = 1 - 0.82 * ease(f, tj, 12);
  const tHyp = wf(scene, 0, 'sixteen plus r');
  const tLeg = wf(scene, 0, 'minus sixteen minus r');
  const tEight = wf(scene, 1, 'eight times root');
  return (
    <>
      <Fig g={GZ} v={V_RT} dimA={dim} hiB={f >= tj} hiC={f >= tj}>
        <FBr x1={560} x2={724.6} y={832} label="6√r" color={GRN} start={0} />
        <FSeg x1={944} y1={544} x2={724.6} y2={753} color={AMB} w={8} start={tHyp} />
        <FLab x={776} y={582} parts={[['16 + r', tHyp + 6]]} color={AMB} />
        <FSeg x1={944} y1={544} x2={944} y2={753} color={RED} w={10} start={tLeg} />
        <FLab x={962} y={660} parts={[['16 − r', tLeg + 6]]} color={RED} anchor="start" />
        <FSeg x1={724.6} y1={753} x2={944} y2={753} color={C.ink} w={8} start={tLeg + 16} />
        <FRight x={944} y={753} dx={-1} dy={-1} start={tLeg + 22} />
        <FLab x={850} y={741} parts={[['?', tLeg + 26]]} color={C.ink} size={56} />
        <FBr x1={724.6} x2={944} y={832} label="8√r" color={BLU} start={tEight - 8} />
      </Fig>
      <EqSplit x={PXL} y={190} parts={[[T`?^2 =`, tHyp], [T`(16 + r)^2`, tHyp]]} />
      <EqSplit x={PXL} y={275} parts={[[T`\phantom{?^2 =}\,-\,(16 - r)^2`, tLeg]]} />
      <EqSplit x={PXL} y={390} parts={[[T`= 32r + 32r`, wf(scene, 1, 'thirty two r plus')], [T`= 64r`, wf(scene, 1, 'sixty four r')]]} />
      <EqSplit x={PXL} y={500} parts={[[T`? = \sqrt{64r}`, wf(scene, 1, 'the right piece')], [T`= 8\sqrt{r}`, tEight]]} />
    </>
  );
};

// ---------- solution 1: put the pieces together ----------
const SolSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tBox = wf(scene, 3, 'one hundred');
  const tc = wf(scene, 4, 'choice b');
  const boxGreen = f >= tBox;
  const gp = boxGreen ? pop(f, tBox) : 1;
  return (
    <>
      <Fig g={GB} v={V_B2}>
        <FBr x1={560} x2={724.6} y={832} label="6√r" color={GRN} start={0} />
        <FBr x1={724.6} x2={944} y={832} label="8√r" color={BLU} start={0} />
        <FBr x1={560} x2={944} y={925} label="24" color={OK} start={wf(scene, 0, 'twenty four')} />
      </Fig>
      <EqSplit x={PX} y={190} parts={[[T`6\sqrt{r} + 8\sqrt{r} =`, wf(scene, 0, 'six root r')], [T`24`, wf(scene, 0, 'equals twenty four')]]} />
      <EqSplit x={PX} y={290} parts={[[T`14\sqrt{r} =`, wf(scene, 1, 'fourteen root r')], [T`24`, wf(scene, 1, 'equals twenty four', 1)]]} />
      <EqSplit x={PX} y={390} parts={[[T`\sqrt{r} =`, wf(scene, 1, 'so root r')], [T`\dfrac{24}{14}`, wf(scene, 1, 'twenty four over fourteen')], [T`= \dfrac{12}{7}`, wf(scene, 1, 'twelve over seven')]]} />
      <EqSplit x={PX} y={545} parts={[[T`r = \left(\dfrac{12}{7}\right)^2 =`, wf(scene, 2, 'square it')]]} />
      <Win from={wf(scene, 2, 'circle c is')}>
        <div style={{ position: 'absolute', left: 1650, top: 557, width: 200, height: 175, boxSizing: 'border-box', borderRadius: 22, border: `6px dashed ${boxGreen ? OK : VIO}`, background: boxGreen ? 'rgba(33,196,93,0.16)' : '#fff', transform: `scale(${Math.min(1.12, gp)})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {boxGreen && <Tex tex={T`\dfrac{144}{49}`} size={56} color={OK} />}
        </div>
      </Win>
      <Confetti x={1750} y={645} start={tBox} seed={4} />
      <Chime start={lineEnd(scene, 3)} />
      <Win from={tc}>
        {CHOICES.map((c, i) => {
          const g = i === 1 && f >= tc + 14;
          return (
            <div key={i} style={{ position: 'absolute', left: 30, top: 130 + i * 140, display: 'flex', alignItems: 'center', gap: 12, background: g ? OK : C.card, color: g ? '#fff' : C.ink, borderRadius: 18, padding: '6px 20px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${g ? Math.min(1.12, pop(f, tc + 14)) : 1})`, transformOrigin: '0 50%' }}>
              <span style={{ fontSize: 50, fontWeight: 900, color: g ? '#fff' : VIO }}>{LET[i]}</span>
              <Tex tex={c} size={50} color={g ? '#fff' : C.ink} />
              {g && <span style={{ fontSize: 56, fontWeight: 900 }}>✓</span>}
            </div>
          );
        })}
      </Win>
      <Chip x={PX} y={765} start={wf(scene, 4, 'a little less')} color={GRN} soft size={52}>a little less than 3</Chip>
    </>
  );
};

// ---------- solution 2: the flip rule ----------
const PS = 620;
const SolFlip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3), L4 = at(scene, 4), L6 = at(scene, 6), L9 = at(scene, 9);
  const D = T`2 \cdot 3 \cdot 4 \cdot \sqrt{r}`;
  const t6 = wf(scene, 6, 'divide every');
  const tc = wf(scene, 6, 'times root r') + 10;
  const frac = (n: string) => T`\dfrac{${n}}{${D}}`;
  const plain = T`${frac(T`2 \cdot 3 \cdot \sqrt{r}`)} + ${frac(T`2 \cdot 4 \cdot \sqrt{r}`)} = ${frac(T`2 \cdot 3 \cdot 4`)}`;
  const canc = T`\dfrac{\cancel{2} \cdot \cancel{3} \cdot \cancel{\sqrt{r}}}{\cancel{2} \cdot \cancel{3} \cdot 4 \cdot \cancel{\sqrt{r}}} + \dfrac{\cancel{2} \cdot \cancel{4} \cdot \cancel{\sqrt{r}}}{\cancel{2} \cdot 3 \cdot \cancel{4} \cdot \cancel{\sqrt{r}}} = \dfrac{\cancel{2} \cdot \cancel{3} \cdot \cancel{4}}{\cancel{2} \cdot \cancel{3} \cdot \cancel{4} \cdot \sqrt{r}}`;
  return (
    <>
      <Fig g={GB} v={V_S} dimC={f < L3 ? 0.25 : 1} letC={f >= L3}>
        <GS start={wf(scene, 0, 'do circle a')} end={at(scene, 1)} dur={8}>
          <circle cx={698} cy={616} r={30} fill="none" stroke={RED} strokeWidth={8 / V_S.s} />
        </GS>
        <FPoly pts={[[560, 656], [944, 656], [944, 544]]} fill="rgba(245, 159, 10, 0.2)" start={wf(scene, 1, 'their centers')} end={L3} />
        <FSeg x1={560} y1={656} x2={944} y2={656} color={C.ink} w={8} start={wf(scene, 1, 'twenty four across')} end={L3} />
        <FLab x={840} y={733} parts={[['24', wf(scene, 1, 'twenty four across')]]} color={C.ink} end={L3} />
        <FSeg x1={944} y1={656} x2={944} y2={544} color={RED} w={9} start={wf(scene, 1, 'seven up')} end={L3} />
        <FLab x={968} y={612} parts={[['7', wf(scene, 1, 'seven up')]]} color={RED} anchor="start" end={L3} />
        <FRight x={944} y={656} dx={-1} dy={-1} start={wf(scene, 1, 'seven up', 0, 10)} end={L3} />
        <FSeg x1={560} y1={656} x2={944} y2={544} color={AMB} w={8} start={wf(scene, 2, 'square root')} end={L3} />
        <FLab x={800} y={530} parts={[['25', wf(scene, 2, 'is twenty five')]]} color={AMB} end={L3} />
        <FBr x1={560} x2={724.6} y={835} label="6√r" color={GRN} start={wf(scene, 3, 'each gap')} below />
        <FBr x1={724.6} x2={944} y={835} label="8√r" color={BLU} start={wf(scene, 3, 'each gap')} below />
        <FBr x1={560} x2={944} y={1010} label="24" color={OK} start={wf(scene, 3, 'each gap')} />
      </Fig>
      <Win from={0} to={at(scene, 1)}>
        <Chip x={PS} y={150} start={wf(scene, 0, 'do circle a')} color={RED} soft size={56}>do A and B touch?</Chip>
      </Win>
      <Win from={at(scene, 1)} to={L3}>
        <EqSplit x={PS} y={150} parts={[[T`24^2 + 7^2`, wf(scene, 1, 'seven up')], [T`= 576 + 49`, wf(scene, 1, 'five hundred seventy')], [T`= 625`, wf(scene, 1, 'six hundred twenty')]]} />
        <EqSplit x={PS} y={290} parts={[[T`\sqrt{625} =`, wf(scene, 2, 'square root')], [T`25`, wf(scene, 2, 'is twenty five')]]} />
        <EqSplit x={PS} y={410} parts={[[T`9 + 16 =`, wf(scene, 2, 'nine plus sixteen')], [T`25`, wf(scene, 2, 'is twenty five', 0, 0, 1)]]} />
        <Chip x={PS} y={560} start={wf(scene, 2, 'so yes')} color={OK} size={56}>✓ they touch!</Chip>
      </Win>
      <Win from={L3} to={L6}>
        <Card x={PS} y={140} w={1260} h={104} start={L3} color={GRN} />
        <EqSplit x={PS + 30} y={156} size={56} parts={[[T`\text{gap} = 2`, wf(scene, 3, 'two times')], [T`\times \sqrt{\text{one radius}}`, wf(scene, 3, 'root of one')], [T`\times \sqrt{\text{the other}}`, wf(scene, 3, 'of the other')]]} />
        <EqSplit x={PS} y={285} parts={[[T`\text{gap}^2 = (9 + r)^2 - (9 - r)^2`, wf(scene, 4, 'canceling')], [T`= 4 \cdot 9 \cdot r`, wf(scene, 4, 'four times nine')]]} />
        <EqSplit x={PS} y={400} parts={[[T`24 = 2 \cdot 3 \cdot 4`, wf(scene, 5, 'twenty four is')]]} />
        <EqSplit x={PS} y={485} parts={[[T`6\sqrt{r} = 2 \cdot 3 \cdot \sqrt{r}`, wf(scene, 5, 'six root r')]]} />
        <EqSplit x={PS} y={570} parts={[[T`8\sqrt{r} = 2 \cdot 4 \cdot \sqrt{r}`, wf(scene, 5, 'eight root r')]]} />
      </Win>
      <Win from={L6} to={L9}>
        <EqSplit x={PS} y={140} parts={[[T`6\sqrt{r} + 8\sqrt{r} = 24`, t6]]} />
        <Seq x={PS} y={250} items={[[plain, t6 + 12], [canc, tc]]} size={56} />
        <EqSplit x={PS} y={435} parts={[[T`\dfrac{1}{4} + \dfrac{1}{3}`, wf(scene, 7, 'one fourth')], [T`= \dfrac{1}{\sqrt{r}}`, wf(scene, 7, 'equals one over')], [T`= \dfrac{7}{12}`, wf(scene, 7, 'seven twelfths')]]} lastColor={GRN} />
        <Chip x={1270} y={470} start={wf(scene, 8, 'flip it')} color={VIO} size={52}>⇅ flip</Chip>
        <EqSplit x={1530} y={435} parts={[[T`\sqrt{r} =`, wf(scene, 8, 'flip it')], [T`\dfrac{12}{7}`, wf(scene, 8, 'twelve over seven')]]} />
        <EqSplit x={PS} y={640} parts={[[T`r = \left(\dfrac{12}{7}\right)^2 =`, wf(scene, 8, 'square it')], [T`\dfrac{144}{49}`, wf(scene, 8, 'one hundred forty')]]} lastColor={OK} />
      </Win>
      <Win from={L9}>
        <Chip x={PS} y={300} start={L9 + 4} color={VIO} size={64}>When to use it</Chip>
        <Label x={PS} y={430} center={false} w={1180} size={56} weight={800} start={wf(scene, 9, 'for any')}>a circle wedged under two touching circles on a line</Label>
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
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const L5 = L[5];
  const CW = 900;
  return (
    <>
      {/* A 12/7 */}
      <TCard x={40} y={115} w={CW} h={365} from={L[0]} to={L[1]} kill={L5} title={<>A · 12/7</>} titleAt={wf(scene, 0, 'twelve over seven')}>
        <EqSplit x={80} y={205} parts={[[T`\sqrt{r} = \dfrac{12}{7}`, wf(scene, 0, 'root r')]]} />
        <EqSplit x={430} y={205} parts={[[T`\rightarrow\; r = \Bigl(\dfrac{12}{7}\Bigr)^2`, wf(scene, 0, 'square it')]]} />
        <Chip x={80} y={372} start={wf(scene, 0, 'forgot')} color={RED} soft size={48}>still need to square!</Chip>
        <Strike x={74} y={169} w={250} start={wf(scene, 0, 'square it', 0, 6)} />
      </TCard>
      {/* C 49/12 */}
      <TCard x={980} y={115} w={CW} h={365} from={L[1]} to={L[2]} kill={L5} title={<>C · 49/12</>} titleAt={wf(scene, 1, 'forty nine over twelve')}>
        <EqSplit x={1020} y={200} parts={[[T`\dfrac{1}{\sqrt{r}} = \dfrac{7}{12}`, wf(scene, 1, 'you\'d get')]]} />
        <EqSplit x={1400} y={200} parts={[[T`\dfrac{7^2}{12}`, wf(scene, 1, 'squared only')], [rc(T`= \dfrac{49}{12}`), wf(scene, 1, 'squared only', 0, 14)]]} />
        <Chip x={1020} y={372} start={wf(scene, 1, 'forgot to flip')} color={GRN} soft size={48}>square both, then flip</Chip>
        <Strike x={1014} y={169} w={330} start={wf(scene, 1, 'forgot to flip', 0, 6)} />
      </TCard>
      {/* D 144/25 */}
      <TCard x={40} y={490} w={CW} h={355} from={L[2]} to={L[4]} kill={L5} title={<>D · 144/25</>} titleAt={wf(scene, 2, 'one hundred forty')}>
        <Chip x={440} y={508} start={wf(scene, 2, 'flip rule')} color={RED} soft size={48}>flip rule, no roots</Chip>
        <EqSplit x={80} y={625} size={56} parts={[[T`\dfrac{1}{9} + \dfrac{1}{16}`, wf(scene, 3, 'one over nine')], [T`= \dfrac{25}{144}`, wf(scene, 3, 'twenty five over one')]]} />
        <EqSplit x={560} y={625} size={56} end={wf(scene, 3, 'root nine', 0, -4)} parts={[[T`\rightarrow\; ${rc(T`\dfrac{144}{25}`)}`, wf(scene, 3, 'you get one')]]} />
        <Strike x={560} y={697} w={290} start={wf(scene, 3, 'but the rule')} end={wf(scene, 3, 'root nine', 0, -4)} />
        <Strike x={74} y={544} w={330} start={wf(scene, 3, 'but the rule')} />
        <EqSplit x={560} y={625} size={56} parts={[[T`${gc(T`\dfrac{1}{\sqrt{9}} + \dfrac{1}{\sqrt{16}}`)}`, wf(scene, 3, 'root nine')]]} />
      </TCard>
      {/* E 25/4 */}
      <TCard x={980} y={490} w={CW} h={355} from={L[4]} to={L5} kill={L5} title={<>E · 25/4</>} titleAt={wf(scene, 4, 'twenty five over four')}>
        <EqSplit x={1020} y={584} size={56} parts={[[T`\dfrac{9 + 16}{4}`, wf(scene, 4, 'added the two')], [T`= \dfrac{25}{4}`, wf(scene, 4, 'divided by four')]]} />
        <Chip x={1020} y={742} start={wf(scene, 4, 'divided by')} color={RED} soft size={48}>no reason to add radii</Chip>
        <Strike x={1014} y={544} w={260} start={wf(scene, 4, 'added the two', 0, 10)} />
      </TCard>
      {/* L5: the test */}
      <Win from={L5}>
        <EqSplit x={80} y={190} parts={[[T`\sqrt{r} = \dfrac{5}{2}`, wf(scene, 5, 'root r would be')]]} />
        <EqSplit x={480} y={190} parts={[[T`14 \times \dfrac{5}{2}`, wf(scene, 5, 'fourteen times')], [T`= 35`, wf(scene, 5, 'thirty five')]]} lastColor={RED} />
        <Label x={80} y={420} center={false} size={50} color={RED} start={wf(scene, 5, 'thirty five')}>the pieces would add up to</Label>
        <div style={{ position: 'absolute', left: 80, top: 480, width: 35 * 20 * ease(f, wf(scene, 5, 'thirty five'), 16), height: 70, borderRadius: 16, background: RED }} />
        <Label x={80 + 700 + 24} y={482} center={false} size={56} weight={900} color={RED} start={wf(scene, 5, 'thirty five', 0, 14)}>35</Label>
        <Label x={80} y={580} center={false} size={50} color={GRN} start={wf(scene, 5, 'gap is only')}>but the gap is only</Label>
        <div style={{ position: 'absolute', left: 80, top: 640, width: 24 * 20 * ease(f, wf(scene, 5, 'twenty four'), 16), height: 70, borderRadius: 16, background: OK }} />
        <Label x={80 + 480 + 24} y={642} center={false} size={56} weight={900} color={OK} start={wf(scene, 5, 'twenty four')}>24</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tA = wf(scene, 0, 'circle a is'), tB = wf(scene, 1, 'circle b is'), tC = wf(scene, 2, 'circle c lies');
  return (
    <>
      <Fig g={GV} v={V_VAR} tag pA={bump(f, tA)} pB={bump(f, tB)} pC={bump(f, tC)} />
      <VCard x={700} y={140} w={1180} sz={50} m1={tA} m2={tB} m3={tC} />
      <Chip x={1100} y={640} center start={wf(scene, 2, 'what is its radius')} color={VIO} size={84}>r = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={125} w={1300} sz={48} />
    <Fig g={GV} v={V_P2} tag tagDx={300} lsz={48}>
      <FSeg x1={730.4} y1={764.6} x2={730.4} y2={LINE_Y} color={VIO} w={8} dash start={0} />
      <FLab x={730.4} y={880} parts={[['r', 0]]} color={VIO} size={72} />
    </Fig>
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tBox = wf(scene, 4, 'nine over');
  const green = f >= tBox;
  const gp = green ? pop(f, tBox) : 1;
  const end = lineEnd(scene, 4);
  const L1 = at(scene, 1);
  const PV = 760;
  return (
    <>
      <Label x={60} y={300} center={false} size={48} color={C.muted} start={0}>not to scale</Label>
      <Fig g={GV} v={V_VA}>
        <FSeg x1={600} y1={680} x2={480} y2={680} color={GRN} w={7} start={wf(scene, 0, 'radii are one')} />
        <FLab x={540} y={735} parts={[['1', wf(scene, 0, 'radii are one')]]} color={GRN} size={64} />
        <FSeg x1={885.7} y1={630} x2={1055.7} y2={630} color={BLU} w={7} start={wf(scene, 0, 'and nine')} />
        <FLab x={970} y={695} parts={[['9', wf(scene, 0, 'and nine')]]} color={BLU} size={64} />
        <FDot x={600} y={LINE_Y} color={GRN} start={wf(scene, 0, 'at zero')} end={L1} />
        <FLab x={600} y={880} parts={[['0', wf(scene, 0, 'at zero')]]} color={GRN} size={64} end={L1} />
        <FDot x={885.7} y={LINE_Y} color={BLU} start={wf(scene, 0, 'and six', 1)} end={L1} />
        <FLab x={885.7} y={880} parts={[['6', wf(scene, 0, 'and six', 1)]]} color={BLU} size={64} end={L1} />
        <FBr x1={600} x2={730.4} y={832} label="2√r" color={GRN} start={wf(scene, 1, 'two root r', 0, -8)} below />
        <FBr x1={730.4} x2={885.7} y={832} label="6√r" color={BLU} start={wf(scene, 1, 'six root r', 0, -8)} below />
        <FBr x1={600} x2={885.7} y={952} label="6" color={OK} start={wf(scene, 1, 'fill the six')} />
      </Fig>
      <EqSplit x={PV} y={170} size={64} parts={[[T`2\sqrt{r}`, wf(scene, 1, 'two root r')], [T`+ 6\sqrt{r}`, wf(scene, 1, 'six root r')], [T`= 6`, wf(scene, 1, 'fill the six', 2)]]} />
      <EqSplit x={PV} y={310} size={64} parts={[[T`8\sqrt{r} = 6`, wf(scene, 2, 'eight root r')]]} />
      <EqSplit x={PV} y={440} size={64} parts={[[T`\sqrt{r} =`, wf(scene, 2, 'root r is')], [T`\dfrac{6}{8}`, wf(scene, 2, 'six over eight')], [T`= \dfrac{3}{4}`, wf(scene, 2, 'three over four')]]} />
      <EqSplit x={PV} y={620} size={64} parts={[[T`r = \left(\dfrac{3}{4}\right)^2 =`, wf(scene, 3, 'square it')]]} />
      <Win from={wf(scene, 3, 'radius is')}>
        <div style={{ position: 'absolute', left: 1230, top: 622, width: 200, height: 205, boxSizing: 'border-box', borderRadius: 24, border: `6px dashed ${green ? OK : VIO}`, background: green ? 'rgba(33,196,93,0.16)' : '#fff', transform: `scale(${Math.min(1.12, gp)})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {green && <Tex tex={T`\dfrac{9}{16}`} size={64} color={OK} />}
        </div>
      </Win>
      <Confetti x={1650} y={725} start={end} seed={11} />
      <Badge x={1650} y={725} value="9/16" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const tr = wf(scene, 0, 'right triangles');
  return (
    <>
      <Fig g={GB} v={V_R}>
        <FPoly pts={[[560, 656], [560, 753], [724.6, 753]]} fill="rgba(245, 159, 10, 0.22)" start={tr} />
        <FSeg x1={560} y1={656} x2={724.6} y2={753} color={AMB} w={8} start={tr} />
        <FPoly pts={[[944, 544], [944, 753], [724.6, 753]]} fill="rgba(245, 159, 10, 0.22)" start={tr + 10} />
        <FSeg x1={944} y1={544} x2={724.6} y2={753} color={AMB} w={8} start={tr + 10} />
      </Fig>
      <Win from={0} to={L1}>
        <Label x={80} y={150} center={false} w={1760} size={62} weight={900} start={wf(scene, 0, 'big idea')}>Read each center and radius, then find right triangles between the centers</Label>
      </Win>
      <Win from={L1} to={L2 + 400}>
        <Label x={80} y={140} center={false} size={56} weight={800} color={GRN} start={wf(scene, 1, 'when circles')}>When circles on a line touch:</Label>
        <EqSplit x={80} y={240} parts={[[T`\text{gap} = 2 \times \sqrt{\text{one radius}} \times \sqrt{\text{the other}}`, wf(scene, 1, 'their gap')]]} />
        <Label x={80} y={370} center={false} size={56} weight={800} color={GRN} start={wf(scene, 1, 'gaps add up')}>and the gaps add up</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-read': SolRead,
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale figure with letters. No radii, no 24, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['How Big', <span key="u" style={{ color: RED }}>Is C?</span>]}>
    <svg width={680} height={420} viewBox="360 440 780 400" style={{ overflow: 'visible' }}>
      <line x1={370} y1={800} x2={1120} y2={800} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
      <line x1={560} y1={450} x2={560} y2={830} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
      <circle cx={560} cy={626} r={174} fill="rgba(12, 194, 129, 0.2)" stroke={GRN} strokeWidth={9} />
      <circle cx={912} cy={622} r={178} fill="rgba(60, 131, 246, 0.18)" stroke={BLU} strokeWidth={9} />
      <circle cx={735} cy={756} r={44} fill={VIO} stroke={VIO} strokeWidth={6} />
      <text x={470} y={560} fontSize={110} fontWeight={900} textAnchor="middle" fill={GRN} stroke="#f6f7fb" strokeWidth={12} paintOrder="stroke">A</text>
      <text x={1010} y={550} fontSize={110} fontWeight={900} textAnchor="middle" fill={BLU} stroke="#f6f7fb" strokeWidth={12} paintOrder="stroke">B</text>
      <text x={735} y={786} fontSize={72} fontWeight={900} textAnchor="middle" fill="#fff">C</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
