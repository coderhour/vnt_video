import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { createContext, useContext } from 'react';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-exterior-half-lines';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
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


// ---------- geometry (px on the 1920x1080 frame; the figure is drawn OFF-SCALE on purpose: 52/58/70 for 40/60/80) ----------
type P = [number, number];
const O40: P = [479, 210], O60: P = [660, 581], O80: P = [316, 545];
const TL: P = [130, 210], TR: P = [920, 210], BT: P = [479, 840];
const E60: P = [726, 716], E80: P = [250, 680], E40: P = [523, 120];
const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const deg = (a: P, b: P) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
const polar = (c: P, r: number, d: number): P => [c[0] + r * Math.cos((d * Math.PI) / 180), c[1] + r * Math.sin((d * Math.PI) / 180)];
const norm = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;
/** Point at the middle of the arc a0 -> a1 (shortest way) at radius r. */
const lp = (c: P, a0: number, a1: number, r: number): P => polar(c, r, a0 + norm(a1 - a0) / 2);
const mid = (c: P, a0: number, a1: number) => a0 + norm(a1 - a0) / 2;

const A60s = deg(O60, O80), A60e = deg(O60, E60), A60h = deg(O60, BT);
const A80s = deg(O80, O60), A80e = deg(O80, E80), A80h = deg(O80, BT);
const A40s = deg(O40, O60), A40e = deg(O40, E40), A40h = 0;
// incenter of the original triangle (the INSIDE half lines of the E trap meet here)
const SA = Math.hypot(O60[0] - O80[0], O60[1] - O80[1]), SB = Math.hypot(O40[0] - O80[0], O40[1] - O80[1]), SC_ = Math.hypot(O40[0] - O60[0], O40[1] - O60[1]);
const INC: P = [(SA * O40[0] + SB * O60[0] + SC_ * O80[0]) / (SA + SB + SC_), (SA * O40[1] + SB * O60[1] + SC_ * O80[1]) / (SA + SB + SC_)];

const OLP: P[] = [[482, 339], [575, 525], [398, 510]]; // original-corner labels: 40, 60, 80
const CP: P[] = [[236, 268], [810, 272], [487, 745]]; // big-corner labels: TL, TR, BT
const INK = C.ink;
const HALO = '#fff';

const SC = createContext(1);

// ---------- SVG primitives ----------
const Tx: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; k?: number; halo?: string; children: React.ReactNode }> = ({
  x, y, start = -100, end = INF, size = 48, color = INK, anchor = 'middle', k = 1, halo = C.bg, children,
}) => {
  const f = useCurrentFrame();
  const sc = useContext(SC);
  if (f < start || f >= end) return null;
  const p = Math.min(1.12, pop(f, start));
  const o = ease(f, start, 6) * (1 - ease(f, end - 7, 7));
  return (
    <text transform={`translate(${x} ${y}) scale(${p * k})`} textAnchor={anchor} dominantBaseline="central" fontSize={size / sc} fontWeight={900} fill={color} stroke={halo} strokeWidth={12 / sc} strokeLinejoin="round" paintOrder="stroke" opacity={o}>
      {children}
    </text>
  );
};

const Seg: React.FC<{ a: P; b: P; start?: number; end?: number; dur?: number; color: string; w?: number; dash?: string; op?: number }> = ({
  a, b, start = -100, end = INF, dur = 24, color, w = 6, dash, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const q = lerp(a, b, ease(f, start, dur));
  return <line x1={a[0]} y1={a[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={op * (1 - ease(f, end - 7, 7))} />;
};

const Arc: React.FC<{ c: P; a0: number; a1: number; r: number; start?: number; end?: number; dur?: number; color?: string; fill?: string; w?: number }> = ({
  c, a0, a1, r, start = -100, end = INF, dur = 20, color = VIO, fill = VT, w = 7,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const d = norm(a1 - a0);
  const p = ease(f, start, dur);
  if (p < 0.02) return null;
  const e = a0 + d * p;
  const P0 = polar(c, r, a0), P1 = polar(c, r, e);
  const arc = `A ${r} ${r} 0 ${Math.abs(d * p) > 180 ? 1 : 0} ${d > 0 ? 1 : 0} ${P1[0]} ${P1[1]}`;
  return (
    <g opacity={1 - ease(f, end - 7, 7)}>
      <path d={`M ${c[0]} ${c[1]} L ${P0[0]} ${P0[1]} ${arc} Z`} fill={fill} stroke="none" />
      <path d={`M ${P0[0]} ${P0[1]} ${arc}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
    </g>
  );
};

const Poly: React.FC<{ pts: P[]; start?: number; end?: number; fill: string; stroke?: string }> = ({ pts, start = -100, end = INF, fill, stroke }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} stroke={stroke} strokeWidth={stroke ? 6 : 0} opacity={ease(f, start, 12) * (1 - ease(f, end - 7, 7))} />;
};

const Ring: React.FC<{ c: P; r: number; start: number; end?: number; color?: string }> = ({ c, r, start, end = INF, color = AMB }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = 1 + 0.12 * Math.sin((f - start) / 4);
  return <circle cx={c[0]} cy={c[1]} r={r * s} fill="none" stroke={color} strokeWidth={9} opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />;
};

const Dot: React.FC<{ c: P; r?: number; start?: number; end?: number; color?: string }> = ({ c, r = 9, start = -100, end = INF, color = GRN }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={c[0]} cy={c[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={ease(f, start, 8)} />;
};

const Arrow: React.FC<{ a: P; b: P; ctrl?: P; start: number; end?: number; color?: string }> = ({ a, b, ctrl, start, end = INF, color = AMB }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const from = ctrl ?? a;
  const ang = Math.atan2(b[1] - from[1], b[0] - from[0]);
  const h1: P = [b[0] - 30 * Math.cos(ang - 0.45), b[1] - 30 * Math.sin(ang - 0.45)];
  const h2: P = [b[0] - 30 * Math.cos(ang + 0.45), b[1] - 30 * Math.sin(ang + 0.45)];
  const d = ctrl ? `M ${a[0]} ${a[1]} Q ${ctrl[0]} ${ctrl[1]} ${b[0]} ${b[1]}` : `M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}`;
  return (
    <g opacity={ease(f, start, 12) * (1 - ease(f, end - 7, 7))}>
      <path d={d} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" />
      <polygon points={`${b[0]},${b[1]} ${h1[0]},${h1[1]} ${h2[0]},${h2[1]}`} fill={color} />
    </g>
  );
};

// ---------- the figure ----------
type Qm = { t: string; s: number; e?: number; c?: string; k?: number; dx?: number; dy?: number };
const Q0 = (s = -100, gap = 0): Qm[][] => [[{ t: '?', s, c: VIO }], [{ t: '?', s: s + gap, c: VIO }], [{ t: '?', s: s + 2 * gap, c: VIO }]];
const FIN = (s = -100): Qm[][] => [[{ t: '60°', s }], [{ t: '50°', s }], [{ t: '70°', s, c: OK }]];
const OL0: Qm[][] = [[{ t: '40°', s: -100 }], [{ t: '60°', s: -100 }], [{ t: '80°', s: -100 }]];

type FigProps = {
  bigStarts?: [number, number, number]; bigDur?: number; fillStart?: number; bigOp?: number; linePulse?: number;
  qs?: Qm[][]; ol?: Qm[][]; pulse?: [number, number, number]; dimAt?: number; children?: React.ReactNode; under?: React.ReactNode;
};
const FigBody: React.FC<FigProps> = ({ bigStarts = [-100, -100, -100], bigDur = 24, fillStart = -100, bigOp = 1, linePulse = INF, qs = Q0(), ol = OL0, pulse = [INF, INF, INF], dimAt = INF, children, under }) => {
  const f = useCurrentFrame();
  const dim = 1 - 0.65 * ease(f, dimAt, 10);
  const lw = 7 + 6 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - linePulse) / 30)));
  const sides: [P, P, P][] = [[O40, TL, TR], [O60, TR, BT], [O80, TL, BT]];
  return (
    <>
      <Poly pts={[TL, TR, BT]} start={fillStart} fill={`rgba(12,194,129,${0.1 * dim + 0.03})`} />
      {sides.map(([o, a, b], i) => (
        <g key={i}>
          <Seg a={o} b={a} start={bigStarts[i]} dur={bigDur} color={GRN} w={lw} op={bigOp} />
          <Seg a={o} b={b} start={bigStarts[i]} dur={bigDur} color={GRN} w={lw} op={bigOp} />
        </g>
      ))}
      <g opacity={dim}>
        <polygon points={[O40, O60, O80].map((p) => p.join(',')).join(' ')} fill="rgba(255,255,255,0.92)" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      </g>
      {under}
      {[O40, O60, O80].map((p, i) => <Dot key={i} c={p} start={bigStarts[i]} />)}
      <g opacity={dim}>
        {ol.map((evs, i) => evs.map((e, j) => {
          const pl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse[i]) / 26)));
          return <Tx key={`${i}-${j}`} x={OLP[i][0] + (e.dx ?? 0)} y={OLP[i][1] + (e.dy ?? 0)} start={e.s} end={e.e} color={e.c ?? INK} halo={HALO} k={(e.k ?? 1) * (1 + 0.3 * pl)}>{e.t}</Tx>;
        }))}
      </g>
      {qs.map((evs, i) => evs.map((e, j) => <Tx key={`q${i}-${j}`} x={CP[i][0]} y={CP[i][1]} start={e.s} end={e.e} size={e.t === '?' ? 64 : 52} color={e.c ?? INK} k={e.k ?? 1}>{e.t}</Tx>))}
      {children}
    </>
  );
};
const Fig: React.FC<FigProps & { tx?: number; ty?: number; s?: number }> = ({ tx = 0, ty = 0, s = 1, ...p }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
    <SC.Provider value={s}>
      <g transform={`translate(${tx} ${ty}) scale(${s})`}>
        <FigBody {...p} />
      </g>
    </SC.Provider>
  </svg>
);

// ---------- the variant triangle (drawn 36/52/92 for 30/50/100) ----------
const V30: P = [130, 690], V50: P = [730, 690], V100: P = [512.8, 411.9];
const VE50: P = polar(V50, 110, deg(V30, V50)); // extension of the base (30 -> 50) past the 50 corner
const VE100: P = polar(V100, 110, deg(V30, V100)); // extension of (30 -> 100) past the 100 corner
const VA50 = [deg(V50, VE50), deg(V50, V100)] as const; // exterior angle at 50: base extension -> side 50-100
const VA100 = [deg(V100, VE100), deg(V100, V50)] as const;
const vbis = (a0: number, a1: number) => mid([0, 0], a0, a1);
const VB50 = vbis(VA50[0], VA50[1]); // direction of the half line at 50 (points away from the triangle)
const VB100 = vbis(VA100[0], VA100[1]);
const VX: P = (() => {
  // V50 + t*dir50 = V100 + s*dir100 (dir50 now points up into the small triangle)
  const d1: P = [Math.cos((VB50 * Math.PI) / 180), Math.sin((VB50 * Math.PI) / 180)];
  const d2: P = [Math.cos((VB100 * Math.PI) / 180), Math.sin((VB100 * Math.PI) / 180)];
  const den = d1[0] * -d2[1] - d1[1] * -d2[0];
  const rx = V100[0] - V50[0], ry = V100[1] - V50[1];
  const t = (rx * -d2[1] - ry * -d2[0]) / den;
  return [V50[0] + d1[0] * t, V50[1] + d1[1] * t] as P;
})();
const VLP: P[] = [[268, 651], [616, 651], [490, 492]]; // labels 30, 50, 100

type VProps = { labels?: boolean; pulse?: number; lab?: [number, number, number]; children?: React.ReactNode };
const VBody: React.FC<VProps> = ({ labels = true, pulse = INF, lab = [-100, -100, -100], children }) => {
  const f = useCurrentFrame();
  const pl = 1 + 0.3 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 26)));
  return (
    <>
      <polygon points={[V30, V50, V100].map((p) => p.join(',')).join(' ')} fill="rgba(255,255,255,0.92)" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {labels && <Tx x={VLP[0][0]} y={VLP[0][1]} halo={HALO} start={lab[0]} k={pl}>30°</Tx>}
      {labels && <Tx x={VLP[1][0]} y={VLP[1][1]} halo={HALO} start={lab[1]}>50°</Tx>}
      {labels && <Tx x={VLP[2][0]} y={VLP[2][1]} halo={HALO} start={lab[2]}>100°</Tx>}
      {children}
    </>
  );
};
const VFig: React.FC<VProps & { tx?: number; ty?: number; s?: number }> = ({ tx = 0, ty = 0, s = 1, ...p }) => {
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
      <SC.Provider value={s}>
        <g transform={`translate(${tx} ${ty}) scale(${s})`}>
          <VBody {...p} />
        </g>
      </SC.Provider>
    </svg>
  );
};

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 1000, y = 130, w, sz = 48, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 28px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      A triangle has angles {mk(m1, '40°, 60° and 80°')}. At each corner, draw the line that {mk(m2, 'cuts the exterior angle in half')}. These three lines form a {mk(m3, 'larger triangle')}. How many degrees is the largest angle of the larger triangle?
    </div>
  );
};
const VCard: React.FC<{ w: number }> = ({ w }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 130, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 28px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      A triangle has angles 30°, 50° and 100°. Halve each exterior angle. How many degrees is the largest angle of the bigger triangle?
    </div>
  );
};
const CH = ['60', '70', '80', '100', '110'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; col?: boolean; dim?: number[] }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, col = false, dim = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: col ? 'column' : 'row', alignItems: 'flex-start', gap: 10, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 14px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: dim.includes(i) ? 0.4 : 1, transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const RX = 1020;
const Row: React.FC<{ y: number; parts: Part[]; size?: number; end?: number; lastColor?: string; x?: number }> = ({ y, parts, size = 60, end = INF, lastColor, x = RX }) => (
  <EqSplit x={x} y={y} parts={parts} size={size} end={end} lastColor={lastColor} />
);
const sp = (c: string, t: string) => <span style={{ color: c }}>{t}</span>;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const b0 = wf(scene, 0, 'lines');
  const q0 = wf(scene, 0, 'guess');
  return (
    <>
      <Fig bigStarts={[b0, b0 + 24, b0 + 48]} bigDur={36} fillStart={wf(scene, 0, 'bigger')} qs={Q0(q0, 7)} />
      <Chip x={1440} y={430} center start={q0} color={VIO} size={80}>Guess first!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pl: [number, number, number] = [wf(scene, 1, 'forty'), wf(scene, 1, 'sixty'), wf(scene, 1, 'eighty')];
  const pulses = [wf(scene, 3, 'sixty'), wf(scene, 3, 'seventy'), wf(scene, 3, 'eighty'), wf(scene, 3, 'one hundred'), wf(scene, 3, 'one hundred', 0, 0, 1)];
  return (
    <>
      <Fig pulse={pl} linePulse={wf(scene, 2, 'three')} />
      <QCard w={880} m1={wf(scene, 1, 'forty')} m2={wf(scene, 2, 'cuts')} m3={wf(scene, 2, 'larger')} />
      <ChoiceRow x={1000} y={650} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const ext = wf(scene, 0, 'outside');
  const arc = wf(scene, 0, 'between');
  const A60o = deg(O60, O40);
  const inside = wf(scene, 1, 'inside');
  const L3 = at(scene, 2);
  return (
    <>
      <Fig qs={Q0()}>
        <Seg a={O60} b={E60} start={ext} dur={30} color="#b8bfce" w={6} dash="14 12" />
        <Arc c={O60} a0={A60e} a1={A60s} r={95} start={arc} dur={30} />
        <Tx x={866} y={680} start={arc + 14} color={VIO} size={52}>exterior</Tx>
        <Tx x={866} y={735} start={arc + 14} color={VIO} size={52}>angle</Tx>
        <Arc c={O60} a0={A60o} a1={A60s} r={60} start={inside} dur={20} color="#0a9a66" fill="rgba(12,194,129,0.25)" />
        <Seg a={O40} b={E60} start={wf(scene, 1, 'straight')} dur={18} color={AMB} w={10} op={0.55} end={L3} />
      </Fig>
      <Row y={300} parts={[[sp(GRN, 'inside'), inside], [sp(VIO, '+ exterior'), wf(scene, 1, 'makes')], [T`= 180^\circ`, wf(scene, 1, 'one hundred eighty')]]} />
      <ChoiceRow x={1020} y={740} />
      <Chip x={RX} y={500} start={wf(scene, 2, 'all three')} color={GRN} soft size={52}>Find all 3 corners</Chip>
      <Chip x={RX} y={600} start={wf(scene, 2, 'then')} color={VIO} soft size={52}>pick the largest</Chip>
    </>
  );
};

// ---------- pause cards ----------
const PauseCtd: React.FC<{ scene: Scene; x: number; y: number; scale: number }> = ({ scene, x, y, scale }) => (
  <div style={{ position: 'absolute', inset: 0, transform: `scale(${scale})`, transformOrigin: `${x}px ${y - 260}px` }}>
    <Countdown scene={scene} seconds={5} x={x} y={y} tick={TICK} />
  </div>
);
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Fig tx={0} ty={255} s={0.62} qs={Q0()} />
    <QCard x={60} y={130} w={1800} />
    <ChoiceRow x={640} y={385} col />
    <PauseCtd scene={scene} x={1500} y={645} scale={0.78} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VFig tx={-17} ty={20} s={0.9} />
    <VCard w={1800} />
    <PauseCtd scene={scene} x={1500} y={640} scale={0.78} />
  </>
);

// ---------- solution 1: outside angles ----------
const Outside: SceneComponent = ({ scene }) => {
  const e60 = wf(scene, 0, 'sixty'), e80 = wf(scene, 0, 'eighty');
  const L3 = at(scene, 2);
  const hs = wf(scene, 2, 'half');
  const l120 = wf(scene, 1, 'is one hundred twenty');
  const l100 = wf(scene, 1, 'is one hundred', 0, 0, 1);
  return (
    <>
      <Fig qs={Q0()}>
        <Seg a={O60} b={E60} start={e60} dur={26} color="#b8bfce" w={6} dash="14 12" />
        <Seg a={O80} b={E80} start={e80} dur={26} color="#b8bfce" w={6} dash="14 12" />
        <Arc c={O60} a0={A60e} a1={A60s} r={95} start={e60 + 10} end={L3} color={VIO} />
        <Arc c={O80} a0={A80e} a1={A80s} r={95} start={e80 + 10} end={L3} color={VIO} />
        <Tx x={lp(O60, A60e, A60s, 150)[0]} y={lp(O60, A60e, A60s, 150)[1]} start={l120} end={L3} color={VIO}>120°</Tx>
        <Tx x={lp(O80, A80e, A80s, 150)[0]} y={lp(O80, A80e, A80s, 150)[1]} start={l100} end={L3} color={VIO}>100°</Tx>
        {/* L3: each arc splits along the half line; the half toward the bottom corner is highlighted */}
        <Arc c={O60} a0={A60e} a1={A60h} r={95} start={hs} dur={14} color={VIO} />
        <Arc c={O60} a0={A60h} a1={A60s} r={95} start={hs} dur={14} color={OK} fill="rgba(33,196,93,0.25)" />
        <Arc c={O80} a0={A80e} a1={A80h} r={95} start={hs} dur={14} color={VIO} />
        <Arc c={O80} a0={A80s} a1={A80h} r={95} start={hs} dur={14} color={OK} fill="rgba(33,196,93,0.25)" />
        <Tx x={lp(O60, A60h, A60s, 125)[0]} y={lp(O60, A60h, A60s, 125)[1]} start={wf(scene, 2, 'sixty')} color={OK}>60°</Tx>
        <Tx x={lp(O80, A80s, A80h, 125)[0]} y={lp(O80, A80s, A80h, 125)[1]} start={wf(scene, 2, 'fifty')} color={OK}>50°</Tx>
      </Fig>
      <Row y={230} parts={[[T`180\,{-}`, wf(scene, 1, 'one hundred eighty')], [T`60`, wf(scene, 1, 'sixty')], [T`= 120`, l120]]} />
      <Row y={320} parts={[[T`180\,{-}`, wf(scene, 1, 'one hundred eighty', 0, 0, 1)], [T`80`, wf(scene, 1, 'minus eighty', 1)], [T`= 100`, l100]]} />
      <Row y={470} parts={[[T`120 \div 2 =`, wf(scene, 2, 'cut')], [T`60`, wf(scene, 2, 'sixty')]]} lastColor={OK} />
      <Row y={560} parts={[[T`100 \div 2 =`, wf(scene, 2, 'and')], [T`50`, wf(scene, 2, 'fifty')]]} lastColor={OK} />
    </>
  );
};

// ---------- solution 1: the bottom corner ----------
const Corner: SceneComponent = ({ scene }) => {
  const sev = wf(scene, 4, 'seventy');
  const L2 = at(scene, 1);
  const two = wf(scene, 1, 'two lines');
  const L4 = at(scene, 3);
  const sixt = wf(scene, 2, 'sixty degrees');
  const fif = wf(scene, 2, 'fifty');
  const l3 = [wf(scene, 3, 'add to'), wf(scene, 3, 'one hundred eighty'), wf(scene, 3, 'one hundred eighty', 0, 0, 1), wf(scene, 3, 'minus sixty', 1), wf(scene, 3, 'minus fifty', 1), wf(scene, 3, 'gives')];
  return (
    <>
      <Fig pulse={[wf(scene, 0, 'forty'), INF, INF]} dimAt={two}
        qs={[[{ t: '?', s: -100, c: VIO }], [{ t: '?', s: -100, c: VIO }], [{ t: '?', s: -100, e: sev, c: VIO }, { t: '70°', s: sev, c: OK, k: 1.25 }]]}>
        <Ring c={[479, 800]} r={45} start={wf(scene, 0, 'big corner')} end={two} />
        <Poly pts={[O60, O80, BT]} start={wf(scene, 1, 'small')} fill="rgba(123,97,255,0.2)" />
        <Seg a={O80} b={O60} start={wf(scene, 1, 'side joining')} dur={14} color={AMB} w={13} />
        <Seg a={BT} b={O60} start={two} dur={16} color={GRN} w={13} />
        <Seg a={BT} b={O80} start={two} dur={16} color={GRN} w={13} />
        <Arc c={O60} a0={A60h} a1={A60s} r={70} start={wf(scene, 2, 'half line')} dur={14} color={OK} fill="rgba(33,196,93,0.25)" />
        <Tx x={lp(O60, A60h, A60s, 125)[0]} y={lp(O60, A60h, A60s, 125)[1]} start={sixt} color={OK}>60°</Tx>
        <Arc c={O80} a0={A80s} a1={A80h} r={70} start={wf(scene, 2, 'eighty')} dur={14} color={OK} fill="rgba(33,196,93,0.25)" />
        <Tx x={lp(O80, A80s, A80h, 125)[0]} y={lp(O80, A80s, A80h, 125)[1]} start={fif} color={OK}>50°</Tx>
      </Fig>
      <Row y={300} parts={[[T`60 + 50 + ?`, l3[0]], [T`= 180`, l3[1]]]} />
      <Row y={400} parts={[[T`180`, l3[2]], [T`{-}\,60`, l3[3]], [T`{-}\,50`, l3[4]], [T`=`, l3[5]], [T`70`, sev]]} lastColor={OK} />
    </>
  );
};
void Corner;

// ---------- solution 1: the other corners ----------
const Others: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L4 = at(scene, 4);
  const f40 = wf(scene, 0, 'forty');
  const ex = wf(scene, 0, 'exterior angle');
  const hv = wf(scene, 1, 'half');
  const sv = wf(scene, 1, 'seventy');
  const t1 = wf(scene, 3, 'across');
  const t2 = wf(scene, 3, 'across', 0, 0, 1);
  const s70 = wf(scene, 3, 'seventy');
  const s60 = wf(scene, 3, 'sixty');
  const s50 = wf(scene, 3, 'leave fifty', 1);
  const u70 = wf(scene, 3, 'seventy', 0, 0, 1);
  const hl = wf(scene, 2, 'half line');
  const os = wf(scene, 2, 'other side');
  const c60 = os, c80 = os + 12, c40 = os + 24;
  const u50 = wf(scene, 3, 'fifty', 0, 0, 1);
  const u60 = wf(scene, 3, 'leave sixty', 1);
  const ch = wf(scene, 6, 'b');
  const big = wf(scene, 6, 'seventy');
  const a1 = A40s; // lower half arc 0 -> A40s
  const m60 = [deg(O60, O40), deg(O60, TR)] as const;
  const m80 = [deg(O80, O40), deg(O80, TL)] as const;
  const v40 = [deg(O40, O80), deg(O40, TL)] as const;
  return (
    <>
      <Fig qs={[[{ t: '?', s: -100, e: u60, c: VIO }, { t: '60°', s: u60 }], [{ t: '?', s: -100, e: s50, c: VIO }, { t: '50°', s: s50 }], [{ t: '70°', s: -100, c: OK }]]}>
        <Poly pts={[TR, O40, O60]} start={t1} end={L4} fill="rgba(123,97,255,0.16)" />
        <Poly pts={[TL, O40, O80]} start={t2} end={L4} fill="rgba(123,97,255,0.16)" />
        <Seg a={O40} b={E40} start={f40} dur={22} color="#b8bfce" w={6} dash="14 12" />
        <Arc c={O40} a0={A40e} a1={A40s} r={95} start={ex} end={L2} />
        <Arc c={O40} a0={A40e} a1={A40h} r={95} start={hv} dur={12} />
        <Arc c={O40} a0={A40h} a1={a1} r={95} start={hv} dur={12} />
        <Tx x={lp(O40, A40e, A40h, 128)[0]} y={lp(O40, A40e, A40h, 128)[1]} start={sv} color={VIO}>70°</Tx>
        <Tx x={lp(O40, A40h, a1, 128)[0]} y={lp(O40, A40h, a1, 128)[1]} start={sv} color={VIO}>70°</Tx>
        <Arc c={O60} a0={A60h} a1={A60s} r={70} start={hl} end={L4} dur={14} color={OK} fill="rgba(33,196,93,0.25)" />
        <Tx x={lp(O60, A60h, A60s, 125)[0]} y={lp(O60, A60h, A60s, 125)[1]} start={hl + 8} end={L4} color={OK}>60°</Tx>
        <Arc c={O80} a0={A80s} a1={A80h} r={70} start={hl} end={L4} dur={14} color={OK} fill="rgba(33,196,93,0.25)" />
        <Tx x={lp(O80, A80s, A80h, 125)[0]} y={lp(O80, A80s, A80h, 125)[1]} start={hl + 8} end={L4} color={OK}>50°</Tx>
        <Arc c={O60} a0={m60[0]} a1={m60[1]} r={70} start={c60} dur={12} color={VIO} />
        <Tx x={lp(O60, m60[0], m60[1], 112)[0]} y={lp(O60, m60[0], m60[1], 112)[1]} start={c60 + 8} color={VIO}>60°</Tx>
        <Arc c={O40} a0={v40[0]} a1={v40[1]} r={70} start={c40} dur={12} color={VIO} />
        <Tx x={lp(O40, v40[0], v40[1], 112)[0]} y={lp(O40, v40[0], v40[1], 112)[1]} start={c40 + 8} color={VIO}>70°</Tx>
        <Arc c={O80} a0={m80[0]} a1={m80[1]} r={70} start={c80} dur={12} color={VIO} />
        <Tx x={lp(O80, m80[0], m80[1], 112)[0]} y={lp(O80, m80[0], m80[1], 112)[1]} start={c80 + 8} color={VIO}>50°</Tx>
        <Ring c={CP[2]} r={62} start={big} end={ch + 40} color={OK} />
      </Fig>
      <Chip x={RX} y={130} start={wf(scene, 0, 'largest')} color={AMB} size={52}>Largest?</Chip>
      <Row y={215} parts={[[T`180\,{-}`, wf(scene, 0, 'forty')], [T`40`, f40 + 2], [T`= 140`, wf(scene, 0, 'one hundred forty')]]} />
      <Row y={300} parts={[[T`140 \div 2 =`, wf(scene, 1, 'half')], [T`70`, sv]]} lastColor={VIO} />
      <Row y={395} parts={[[T`180 - 70`, s70], [T`{-}\,60`, s60], [T`= 50`, s50]]} />
      <Row y={475} parts={[[T`180 - 70`, u70], [T`{-}\,50`, u50], [T`= 60`, u60]]} />
      <Row y={560} parts={[[T`50`, wf(scene, 4, 'fifty')], [T`{+}\,60`, wf(scene, 4, 'sixty')], [T`{+}\,70`, wf(scene, 4, 'seventy')], [T`= 180`, wf(scene, 4, 'one hundred eighty')], [T`\checkmark`, wf(scene, 4, 'checks')]]} lastColor={OK} />
      {[['50°', 0], ['60°', 1], ['70°', 2]].map(([t, i], k) => (
        <Chip key={k} x={RX + (i as number) * 190} y={645} start={wf(scene, 5, 'largest') + (i as number) * 6} end={(i as number) === 2 ? big : INF} color={(i as number) === 2 ? OK : MET} size={52}>{t}</Chip>
      ))}
      <Chip x={RX + 2 * 190 - 14} y={632} start={big} color={OK} size={68}>70°</Chip>
      <ChoiceRow x={1000} y={735} start={wf(scene, 5, 'so')} greenAt={ch} />
      <Chime start={ch} />
    </>
  );
};
void Others;

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const cx = wf(scene, 2, 'cancel');
  const row3 = T`180 - (90 - 30) - (90 - 40)`;
  const row3c = T`\textcolor{#ef4343}{\cancel{180}} - (\textcolor{#ef4343}{\cancel{90}} - 30) - (\textcolor{#ef4343}{\cancel{90}} - 40)`;
  return (
    <>
      <Fig qs={FIN()}>
        <Arrow a={[482, 372]} b={[487, 695]} start={wf(scene, 5, 'smallest')} />
        <Ring c={OLP[0]} r={62} start={wf(scene, 5, 'smallest')} />
        <Tx x={600} y={339} anchor="start" start={wf(scene, 5, 'smallest')} color={AMB}>smallest</Tx>
        <Tx x={570} y={795} anchor="start" start={wf(scene, 5, 'largest')} color={OK}>largest</Tx>
      </Fig>
      {/* L1 rule */}
      <Card x={1000} y={130} w={880} h={150} start={wf(scene, 0, 'each')} end={L5} color={GRN} />
      <Label x={1030} y={145} w={820} center={false} size={52} color={GRN} start={wf(scene, 0, 'each')} end={L5}>half exterior = 90° − half the inside angle</Label>
      {/* L2 */}
      <Row x={1170} size={52} y={310} parts={[[T`(180 - 60) \div 2`, wf(scene, 1, 'half')], [T`= 90\,{-}`, wf(scene, 1, 'ninety')], [T`30`, wf(scene, 1, 'thirty')]]} end={L4 - 4} />
      <Chip x={1020} y={314} start={wf(scene, 1, 'sixty')} end={L4 - 4} color={VIO} soft size={48}>60°</Chip>
      <Row x={1170} size={52} y={395} parts={[[T`(180 - 80) \div 2`, wf(scene, 1, 'eighty')], [T`= 90\,{-}`, wf(scene, 1, 'ninety', 0, 0, 1)], [T`40`, wf(scene, 1, 'forty')]]} end={L4 - 4} />
      <Chip x={1020} y={399} start={wf(scene, 1, 'eighty')} end={L4 - 4} color={VIO} soft size={48}>80°</Chip>
      {/* L3 */}
      <Eq x={RX} y={490} start={wf(scene, 2, 'one hundred eighty')} end={cx} tex={row3} size={56} />
      <Eq x={RX} y={490} start={cx} end={L5} tex={row3c} size={56} />
      <Row y={570} parts={[[T`=`, wf(scene, 2, 'the corner')], [T`30`, wf(scene, 2, 'thirty')], [T`{+}\,40`, wf(scene, 2, 'forty')]]} end={L5} />
      {/* L4 */}
      <Row y={660} parts={[[T`30 + 40`, wf(scene, 3, 'thirty')], [T`= 140 \div 2`, wf(scene, 3, 'half')]]} end={L5} />
      <Row y={745} parts={[[T`140 =`, wf(scene, 3, 'one hundred forty', 0, 0, 1)], [T`180 - 40`, wf(scene, 3, 'one hundred eighty')]]} end={L5} />
      {/* L5 */}
      <Card x={1000} y={130} w={880} h={185} start={wf(scene, 4, 'each')} color={GRN} />
      <Label x={1030} y={145} w={820} center={false} size={52} color={GRN} start={wf(scene, 4, 'each')}>big corner = 90° − half the angle across from it</Label>
      <Row y={400} parts={[[T`90\,{-}`, wf(scene, 4, 'ninety', 0, 0, 1)], [T`40 \div 2`, wf(scene, 4, 'forty')], [T`= 70`, wf(scene, 4, 'seventy')]]} lastColor={OK} />
      {/* L7 */}
      <Label x={RX} y={560} center={false} size={56} color={C.muted} start={wf(scene, 6, 'when')}>When to use it</Label>
      <Chip x={RX} y={640} start={wf(scene, 6, 'need')} color={VIO} soft size={56}>need all 3 corners fast</Chip>
    </>
  );
};
void Sol2;

// ---------- traps ----------
const TCard: React.FC<{ y: number; h: number; start: number; act1: number; fade?: number; late?: number; children: React.ReactNode }> = ({ y, h, start, act1, fade = INF, late = 0.45, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 10) * (f < act1 ? 1 : late) * (1 - ease(f, fade, 10));
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: 1000, top: y, width: 880, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
      {children}
    </div>
  );
};
const Hdr: React.FC<{ l: string; v: string; strike?: number }> = ({ l, v, strike = INF }) => (
  <>
    <div style={{ position: 'absolute', left: 24, top: 6, fontSize: 56, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}><span style={{ color: C.muted }}>{l}</span> {v}</div>
    <Strike x={14} y={42} w={v.length > 2 ? 190 : 150} start={strike} />
  </>
);

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const noEighty = wf(scene, 1, 'no');
  const nd = wf(scene, 3, 'not');
  const hH = wf(scene, 5, 'thirty');
  const hF = wf(scene, 5, 'forty', 0, 0, 0);
  const inside = wf(scene, 4, 'inside');
  const iEnd = wf(scene, 5, 'is one hundred ten', 2);
  const a0 = wf(scene, 3, 'whole');
  return (
    <>
      <Fig qs={[[{ t: '60°', s: wf(scene, 1, 'sixty'), c: INK }], [{ t: '50°', s: wf(scene, 1, 'fifty') }], [{ t: '70°', s: wf(scene, 1, 'seventy'), c: OK }]]}
        ol={[[{ t: '40°', s: -100 }], [{ t: '60°', s: -100, e: hH }, { t: '30°', s: hH, c: RED, dx: 30, dy: 18 }], [{ t: '80°', s: -100, e: L(1), c: RED }, { t: '80°', s: L(1), e: hF }, { t: '40°', s: hF, c: RED, dx: -30, dy: 16 }]]}
        pulse={[INF, INF, 0]}
        under={<>
          <Seg a={O60} b={INC} start={inside} dur={20} color={RED} w={7} dash="14 10" />
          <Seg a={O80} b={INC} start={inside} dur={20} color={RED} w={7} dash="14 10" />
        </>}>
        <Tx x={150} y={470} start={wf(scene, 0, 'original')} end={L(1)} color={RED} size={52}>old</Tx>
        <Tx x={150} y={525} start={wf(scene, 0, 'original')} end={L(1)} color={RED} size={52}>triangle</Tx>
        <Ring c={CP[0]} r={62} start={wf(scene, 2, 'middle')} end={L(3)} color={RED} />
        <Tx x={330} y={150} start={wf(scene, 2, 'middle')} end={L(3)} color={RED} size={52}>middle one</Tx>
        <Arrow a={[205, 320]} b={[400, 735]} ctrl={[170, 640]} start={wf(scene, 2, 'but')} end={L(3)} color={RED} />
        <Tx x={570} y={745} anchor="start" start={wf(scene, 2, 'but')} end={L(3)} color={OK} size={52}>largest</Tx>
        <Arc c={O80} a0={A80e} a1={A80s} r={95} start={a0} dur={18} end={L(4)} color={RED} fill="rgba(239,67,67,0.18)" />
        <Seg a={O80} b={E80} start={a0} dur={18} end={L(4)} color="#b8bfce" w={6} dash="14 12" />
        <Tx x={lp(O80, A80e, A80s, 140)[0]} y={lp(O80, A80e, A80s, 140)[1]} start={wf(scene, 3, 'eighty')} end={L(4)} color={RED} size={52}>100°</Tx>
        <Tx x={200} y={745} start={nd} end={L(4)} color={RED} size={52}>not halved</Tx>
        <Dot c={INC} r={12} start={inside + 18} color={RED} />
        <Arc c={INC} a0={deg(INC, O60)} a1={deg(INC, O80)} r={34} start={wf(scene, 5, 'ten', 0, 0, 0) - 8} dur={12} color={RED} fill="rgba(239,67,67,0.18)" />
        <Tx x={INC[0]} y={INC[1] + 55} start={wf(scene, 5, 'ten', 0, 0, 0)} color={RED} halo={HALO}>110°</Tx>
      </Fig>
      {/* C 80 */}
      <TCard y={130} h={150} start={0} act1={L(2)} fade={L(6)}>
        <Hdr l="C" v="80" strike={noEighty} />
        <Label x={24} y={86} center={false} size={48} color={RED} start={wf(scene, 0, 'original')} end={L(1)}>the OLD triangle&apos;s angle</Label>
        <Label x={24} y={86} center={false} size={48} color={RED} start={wf(scene, 1, 'fifty')}>corners 50° · 60° · 70°</Label>
      </TCard>
      {/* A 60 */}
      <TCard y={295} h={150} start={L(2)} act1={L(3)} fade={L(6)}>
        <Hdr l="A" v="60" />
        <Label x={24} y={86} center={false} size={48} color={RED} start={wf(scene, 2, 'middle')}>the middle corner</Label>
      </TCard>
      {/* D 100 */}
      <TCard y={460} h={170} start={L(3)} act1={L(4)}>
        <Hdr l="D" v="100" strike={nd + 6} />
        <EqSplit x={240} y={8} size={56} parts={[[T`180 - 80`, wf(scene, 3, 'whole')], [T`= 100`, wf(scene, 3, 'eighty')]]} color={RED} lastColor={RED} />
        <Label x={24} y={100} center={false} size={48} color={RED} start={nd}>not halved</Label>
      </TCard>
      {/* E 110 */}
      <TCard y={645} h={195} start={L(4)} act1={L(6)}>
        <Hdr l="E" v="110" strike={iEnd} />
        <EqSplit x={240} y={8} size={56} parts={[[T`180 - 30 - 40`, wf(scene, 5, 'one hundred eighty')], [T`= 110`, wf(scene, 5, 'is one hundred ten', 2)]]} color={RED} lastColor={RED} />
        <Label x={24} y={110} center={false} size={48} color={RED} start={inside}>INSIDE angles halved</Label>
      </TCard>
      {/* L7 */}
      <Card x={1000} y={130} w={880} h={235} start={L(6)} color={GRN} />
      <Eq x={1040} y={148} start={wf(scene, 6, 'each')} tex={T`\text{big corner} = 90^\circ - \text{something}`} size={50} />
      <Eq x={1040} y={240} start={wf(scene, 6, 'less')} tex={T`\text{so big corner} < 90^\circ`} size={60} color={GRN} />
    </>
  );
};
void Traps;

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VFig lab={[wf(scene, 0, 'thirty'), wf(scene, 0, 'fifty'), wf(scene, 0, 'one hundred')]} />
    <Label x={RX} y={300} w={860} center={false} size={64} weight={900} color={GRN} start={wf(scene, 1, 'halve')}>Halve each exterior angle</Label>
    <Label x={RX} y={440} w={860} center={false} size={60} weight={800} start={wf(scene, 1, 'largest')}>Largest angle of the bigger triangle?</Label>
  </>
);

// ---------- variant: the answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const e = wf(scene, 1, 'exterior');
  const hv = wf(scene, 2, 'half');
  const b30 = wf(scene, 0, 'thirty');
  const a65 = wf(scene, 2, 'sixty-five');
  const a40 = wf(scene, 2, 'forty');
  const sf = wf(scene, 4, 'seventy-five');
  const tail = 90;
  const tail50: P = polar(V50, tail, VB50 + 180);
  const tail100: P = polar(V100, tail, VB100 + 180);
  return (
    <>
      <VFig pulse={b30}>
        <Ring c={VLP[0]} r={70} start={b30} end={L2} />
        <Arrow a={[345, 640]} b={[VX[0] - 55, VX[1] + 28]} start={wf(scene, 0, 'largest')} end={L3} />
        <Tx x={VX[0]} y={VX[1]} start={wf(scene, 0, 'largest')} end={L3} color={VIO} size={72}>?</Tx>
        <Tx x={VX[0] - 45} y={VX[1] - 75} start={wf(scene, 0, 'largest')} end={L3} color={AMB} size={52}>largest corner</Tx>
        <Seg a={V50} b={VE50} start={e} dur={20} color="#b8bfce" w={6} dash="14 12" />
        <Seg a={V100} b={VE100} start={wf(scene, 1, 'one hundred')} dur={20} color="#b8bfce" w={6} dash="14 12" />
        <Arc c={V50} a0={VA50[0]} a1={VA50[1]} r={85} start={wf(scene, 1, 'fifty')} end={hv} dur={16} />
        <Arc c={V100} a0={VA100[0]} a1={VA100[1]} r={85} start={wf(scene, 1, 'one hundred')} end={hv} dur={16} />
        <Arc c={V50} a0={VA50[0]} a1={VB50} r={85} start={hv} dur={12} />
        <Arc c={V50} a0={VB50} a1={VA50[1]} r={85} start={hv} dur={12} />
        <Arc c={V100} a0={VA100[0]} a1={VB100} r={85} start={hv} dur={12} />
        <Arc c={V100} a0={VB100} a1={VA100[1]} r={85} start={hv} dur={12} />
        <Tx x={lp(V50, VA50[0], VA50[1], 135)[0]} y={lp(V50, VA50[0], VA50[1], 135)[1]} start={wf(scene, 1, 'one hundred thirty')} end={hv} color={VIO}>130°</Tx>
        <Tx x={lp(V100, VA100[0], VA100[1], 135)[0]} y={lp(V100, VA100[0], VA100[1], 135)[1]} start={wf(scene, 1, 'and eighty', 1)} end={hv} color={VIO}>80°</Tx>
        <Seg a={V50} b={VX} start={hv + 4} dur={18} color={GRN} w={8} />
        <Seg a={V50} b={tail50} start={hv + 4} dur={10} color={GRN} w={8} />
        <Seg a={V100} b={VX} start={hv + 4} dur={18} color={GRN} w={8} />
        <Seg a={V100} b={tail100} start={hv + 4} dur={10} color={GRN} w={8} />
        <Tx x={lp(V50, VB50, VA50[1], 135)[0]} y={lp(V50, VB50, VA50[1], 135)[1]} start={a65} color={VIO}>65°</Tx>
        <Tx x={lp(V100, VB100, VA100[1], 135)[0]} y={lp(V100, VB100, VA100[1], 135)[1]} start={a40} color={VIO}>40°</Tx>
        <Dot c={VX} r={12} start={hv + 20} color={GRN} />
      </VFig>
      <Row y={230} parts={[[T`180\,{-}`, e], [T`50`, wf(scene, 1, 'fifty')], [T`= 130`, wf(scene, 1, 'one hundred thirty')]]} end={L4} />
      <Row y={315} parts={[[T`180\,{-}`, wf(scene, 1, 'one hundred')], [T`100`, wf(scene, 1, 'one hundred')], [T`= 80`, wf(scene, 1, 'and eighty', 1)]]} end={L4} />
      <Row y={430} parts={[[T`180\,{-}`, wf(scene, 2, 'one hundred eighty')], [T`65`, wf(scene, 2, 'minus sixty-five', 1)], [T`{-}\,40`, wf(scene, 2, 'minus forty', 1)], [T`=`, wf(scene, 2, 'minus forty', 1, 6)], [T`75`, sf]]} lastColor={OK} />
      <Row y={540} parts={[[T`90\,{-}`, wf(scene, 3, 'ninety')], [T`30 \div 2`, wf(scene, 3, 'half')], [T`= 90\,{-}`, wf(scene, 3, 'ninety', 0, 0, 1)], [T`15`, wf(scene, 3, 'fifteen')], [T`=`, wf(scene, 3, 'both')], [T`75`, sf]]} lastColor={OK} />
      <Badge x={VX[0] + 30} y={VX[1] - 10} value="75°" start={sf} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};
void VarAnswer;

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Fig qs={FIN()} />
    <Card x={1000} y={150} w={880} h={170} start={wf(scene, 0, 'each')} color={GRN} />
    <Label x={1030} y={170} w={820} center={false} size={52} color={C.ink} start={wf(scene, 0, 'each')}>Each new corner = 180° − the two half exterior angles beside it</Label>
    <Card x={1000} y={360} w={880} h={265} start={wf(scene, 1, 'shortcut')} color={VIO} />
    <Label x={1030} y={380} w={820} center={false} size={52} color={C.ink} start={wf(scene, 1, 'shortcut')}>Shortcut: 90° − half the angle across from it.</Label>
    <Label x={1030} y={520} w={820} center={false} size={52} color={VIO} start={wf(scene, 1, 'the smallest')}>Smallest angle → largest corner</Label>
    <SignOff start={at(scene, 2, 0.1)} text="Keep chasing angles!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-outside': Outside,
  'sol1-corner': Corner,
  'sol1-others': Others,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the off-scale figure with "?" at the big corners. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', 'Corner', <span key="u" style={{ color: RED }}>Wins?</span>]}>
    <svg width={660} height={580} viewBox="95 170 870 700">
      <SC.Provider value={0.62}>
        <FigBody qs={Q0()} ol={[[{ t: '40°', s: -100 }], [{ t: '60°', s: -100, dx: -8, dy: -7 }], [{ t: '80°', s: -100, dx: 8, dy: -6 }]]} />
      </SC.Provider>
    </svg>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
void Badge;
void gc;
