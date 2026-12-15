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

export const SLUG = '2026-12-15-random-arrow-loopers';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK2 = '#2e3445';
const ARW = '#5b6378';
const GREY = '#aab0c0';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth spoken token `word` (exact token, e.g. "one-number") in line i. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, fr] of ws) {
    if (w === word) {
      if (seen++ < nth) continue;
      return s.lines[i].from + fr + off;
    }
  }
  throw new Error(`word "${word}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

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
  x, y, parts, size = 56, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.85), fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; children: React.ReactNode }> = ({ x, y, start, end = INF, color, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', background: '#fff', border: `5px solid ${color}`, borderRadius: 22, padding: '4px 22px', fontSize: 52, fontWeight: 900, color, display: 'flex', gap: 12, alignItems: 'center' }}>{children}</div>
  );
};

// ---------- the arrow picture: round stones, curved arrows, self-loops ----------
type Pt = [number, number];
const R = 60;
const S4: Pt[] = [[0, -220], [220, 0], [0, 220], [-220, 0]];
const SF: Pt[] = [[0, -150], [220, 0], [0, 150], [-220, 0]];
const S3: Pt[] = [[0, -190], [190, 130], [-190, 130]];
const unit = (p: Pt): Pt => {
  const l = Math.hypot(p[0], p[1]) || 1;
  return [p[0] / l, p[1] / l];
};
/** Absolute px of stone i (plus an offset) for a picture centred at (cx, cy) with scale s. */
const ap = (cx: number, cy: number, s: number, P: Pt[], i: number, dx = 0, dy = 0): Pt => [cx + P[i][0] * s + dx, cy + P[i][1] * s + dy];

type Arr = { a: number; b: number; t?: number; g?: number; gEnd?: number; col?: string; dur?: number };
type St = { g?: number; grey?: number; show?: number; red?: number };
type Dot = { a: number; t: number; dur: number };

const geom = (a: number, b: number, P: Pt[]) => {
  const A = P[a];
  const B = P[b];
  if (a === b) {
    const o = unit(A);
    const cc: Pt = [A[0] + o[0] * (R + 36), A[1] + o[1] * (R + 36)];
    const tn: Pt = [-o[1], o[0]];
    const pts: Pt[] = [];
    for (let k = 0; k <= 30; k++) {
      const ph = ((-50 - (260 * k) / 30) * Math.PI) / 180;
      pts.push([cc[0] - o[0] * 46 * Math.cos(ph) + tn[0] * 46 * Math.sin(ph), cc[1] - o[1] * 46 * Math.cos(ph) + tn[1] * 46 * Math.sin(ph)]);
    }
    const last = pts[30];
    const prev = pts[29];
    const dir = unit([last[0] - prev[0], last[1] - prev[1]]);
    return { d: 'M' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L'), tip: [last[0] + dir[0] * 8, last[1] + dir[1] * 8] as Pt, dir, at: (u: number): Pt => pts[Math.min(30, Math.max(0, Math.round(u * 30)))] };
  }
  const u = unit([B[0] - A[0], B[1] - A[1]]);
  const n: Pt = [-u[1], u[0]];
  const P0: Pt = [A[0] + u[0] * (R + 6), A[1] + u[1] * (R + 6)];
  const P2: Pt = [B[0] - u[0] * (R + 12), B[1] - u[1] * (R + 12)];
  const Cc: Pt = [(P0[0] + P2[0]) / 2 + n[0] * 80, (P0[1] + P2[1]) / 2 + n[1] * 80];
  const dir = unit([P2[0] - Cc[0], P2[1] - Cc[1]]);
  return {
    d: `M${P0[0].toFixed(1)} ${P0[1].toFixed(1)} Q${Cc[0].toFixed(1)} ${Cc[1].toFixed(1)} ${P2[0].toFixed(1)} ${P2[1].toFixed(1)}`,
    tip: [P2[0] + dir[0] * 12, P2[1] + dir[1] * 12] as Pt,
    dir,
    at: (t: number): Pt => [(1 - t) * (1 - t) * P0[0] + 2 * (1 - t) * t * Cc[0] + t * t * P2[0], (1 - t) * (1 - t) * P0[1] + 2 * (1 - t) * t * Cc[1] + t * t * P2[1]],
  };
};

const PicG: React.FC<{ f: number; P: Pt[]; s: number; arrows: Arr[]; st?: Record<number, St>; dots?: Dot[]; labels?: boolean; sw?: number; hs?: number }> = ({
  f, P, s, arrows, st = {}, dots = [], labels = true, sw = 8, hs = 26,
}) => {
  const fs = Math.max(64, 48 / s);
  return (
    <g>
      {arrows.map((ar, k) => {
        const t = ar.t ?? -200;
        if (f < t) return null;
        const g = geom(ar.a, ar.b, P);
        const p = ease(f, t, ar.dur ?? 18);
        const lit = ar.g !== undefined && f >= ar.g && f < (ar.gEnd ?? INF);
        const col = ar.col ?? (lit ? OK : ARW);
        const hp = ease(f, t + (ar.dur ?? 18) - 4, 6);
        const px = [-g.dir[1], g.dir[0]];
        const base: Pt = [g.tip[0] - g.dir[0] * hs, g.tip[1] - g.dir[1] * hs];
        return (
          <g key={k} style={lit ? { filter: `drop-shadow(0 0 10px ${OK})` } : undefined}>
            <path d={g.d} pathLength={1} fill="none" stroke={col} strokeWidth={lit ? sw + 3 : sw} strokeDasharray="1 1" strokeDashoffset={1 - p} strokeLinecap="butt" strokeLinejoin="round" />
            <polygon points={`${g.tip[0]},${g.tip[1]} ${base[0] + px[0] * hs * 0.5},${base[1] + px[1] * hs * 0.5} ${base[0] - px[0] * hs * 0.5},${base[1] - px[1] * hs * 0.5}`} fill={col} opacity={hp} />
          </g>
        );
      })}
      {P.map((p, i) => {
        const o = st[i] ?? {};
        if (o.show !== undefined && f < o.show) return null;
        const green = o.g !== undefined && f >= o.g;
        const grey = o.grey !== undefined && f >= o.grey;
        const red = o.red !== undefined && f >= o.red;
        const sc = o.show !== undefined ? Math.min(1.1, pop(f, o.show)) : 1;
        return (
          <g key={i} transform={`translate(${p[0]} ${p[1]}) scale(${sc})`} style={green ? { filter: `drop-shadow(0 0 14px ${OK})` } : undefined}>
            <circle r={R} fill={green ? '#dff7e8' : grey ? '#e8eaf1' : '#fff'} stroke={green ? OK : red ? RED : grey ? GREY : INK2} strokeWidth={green ? 9 : 6} />
            {labels && (
              <text textAnchor="middle" dominantBaseline="central" y={4} fontSize={fs} fontWeight={900} fill={green ? '#14803a' : grey ? '#9aa1b3' : C.ink}>
                {i + 1}
              </text>
            )}
          </g>
        );
      })}
      {dots.map((d, k) => {
        if (f < d.t || f > d.t + d.dur + 10) return null;
        const ar = arrows.find((x) => x.a === d.a);
        if (!ar) return null;
        const g = geom(ar.a, ar.b, P);
        const [x, y] = g.at(ease(f, d.t, d.dur));
        return <circle key={k} cx={x} cy={y} r={17} fill={AMB} stroke="#fff" strokeWidth={5} opacity={1 - ease(f, d.t + d.dur, 10)} />;
      })}
    </g>
  );
};

const Pic: React.FC<{ cx: number; cy: number; s: number; P?: Pt[]; start?: number; end?: number; arrows?: Arr[]; st?: Record<number, St>; dots?: Dot[]; labels?: boolean; sw?: number; hs?: number }> = ({
  cx, cy, s, P = S4, start = 0, end = INF, arrows = [], st, dots, labels, sw, hs,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <g transform={`translate(${cx} ${cy}) scale(${s})`}>
        <PicG f={f} P={P} s={s} arrows={arrows} st={st} dots={dots} labels={labels} sw={sw} hs={hs} />
      </g>
    </svg>
  );
};

const SAMPLE: [number, number][] = [[0, 1], [1, 0], [2, 2], [3, 0]];
const sampleArrows = (ts: number[], extra: Partial<Arr>[] = []): Arr[] => SAMPLE.map(([a, b], i) => ({ a, b, t: ts[i], ...(extra[i] ?? {}) }));

// ---------- question card and the five choice chips ----------
const CHOICES = [T`\dfrac{195}{128}`, T`\dfrac{17}{8}`, T`\dfrac{71}{32}`, T`\dfrac{9}{4}`, T`\dfrac{5}{2}`];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const I: React.FC<{ children: React.ReactNode }> = ({ children }) => <i style={{ color: VIO, fontWeight: 900 }}>{children}</i>;
const QCard: React.FC<{ x: number; y: number; w: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.38, ...fadeUp(f, 0, 8) }}>
      {mk(m1, <>A function <I>f</I> sends each of the numbers 1, 2, 3, 4 to one of 1, 2, 3, 4, chosen independently and at random.</>)}{' '}
      {mk(m2, <>Call a number <I>x</I> looping if applying <I>f</I> to <I>x</I> over and over, at least once, brings you back to <I>x</I>.</>)}{' '}
      {mk(m3, <>What is the expected number of looping numbers?</>)}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 18px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.08 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} color={green ? '#fff' : C.ink} />
            {green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the probability tree ----------
const TX = [200, 560, 920, 1280, 1640];
type Br = { k: number; kind: 'home' | 'new' | 'stuck'; t: number; lab?: string; lt?: number; solid?: number; gl?: [number, number][]; tag?: boolean };
const Tree: React.FC<{ cy: number; dy: number; br: Br[]; pills?: boolean; r?: number; end?: number }> = ({ cy, dy, br, pills = true, r = 40, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const off = { home: -dy, new: 0, stuck: dy };
  const lo: Record<string, Pt> = { home: [-78, -8], new: [0, -78], stuck: [-78, 8] };
  const rootT = 0;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
        {br.map((b, i) => {
          if (f < b.t) return null;
          const x0 = TX[b.k - 1], y0 = cy, x1 = TX[b.k], y1 = cy + off[b.kind];
          const p = ease(f, b.t, 16);
          const faint = b.solid !== undefined && f < b.solid;
          const lit = (b.gl ?? []).some(([a, z]) => f >= a && f < z);
          const col = lit ? AMB : b.kind === 'home' ? OK : b.kind === 'stuck' ? RED : GRN;
          return (
            <g key={i} opacity={faint ? 0.35 : 1} style={lit ? { filter: `drop-shadow(0 0 10px ${AMB})` } : undefined}>
              <line x1={x0} y1={y0} x2={x0 + (x1 - x0) * p} y2={y0 + (y1 - y0) * p} stroke={col} strokeWidth={lit ? 13 : 8} strokeLinecap="round" strokeDasharray={faint ? '14 12' : undefined} />
            </g>
          );
        })}
        <circle cx={TX[0]} cy={cy} r={r + 8} fill="#fff" stroke={INK2} strokeWidth={6} opacity={ease(f, rootT, 8)} />
        {br.map((b, i) => {
          const nt = b.t + 14;
          if (f < nt) return null;
          const x1 = TX[b.k], y1 = cy + off[b.kind];
          const s = Math.min(1.1, pop(f, nt));
          if (b.kind === 'home') {
            return (
              <g key={i} transform={`translate(${x1} ${y1}) scale(${s})`}>
                <circle r={r} fill={OK} stroke="#fff" strokeWidth={4} />
                <text textAnchor="middle" dominantBaseline="central" y={3} fontSize={52} fontWeight={900} fill="#fff">1</text>
              </g>
            );
          }
          if (b.kind === 'stuck') {
            const q = r * 0.4;
            return (
              <g key={i} transform={`translate(${x1} ${y1}) scale(${s})`}>
                <circle r={r} fill="#fff" stroke={RED} strokeWidth={6} />
                <line x1={-q} y1={-q} x2={q} y2={q} stroke={RED} strokeWidth={8} strokeLinecap="round" />
                <line x1={q} y1={-q} x2={-q} y2={q} stroke={RED} strokeWidth={8} strokeLinecap="round" />
              </g>
            );
          }
          return pills ? (
            <g key={i} transform={`translate(${x1} ${y1}) scale(${s})`}>
              <rect x={-62} y={-34} width={124} height={68} rx={34} fill="#e8eaf1" stroke={GREY} strokeWidth={5} />
              <text textAnchor="middle" dominantBaseline="central" y={3} fontSize={48} fontWeight={900} fill="#6b7388">new</text>
            </g>
          ) : (
            <circle key={i} cx={x1} cy={y1} r={r * 0.6} fill="#e8eaf1" stroke={GREY} strokeWidth={5} transform={`scale(${s})`} style={{ transformOrigin: `${x1}px ${y1}px` }} />
          );
        })}
        <text x={TX[0]} y={cy + 2} textAnchor="middle" dominantBaseline="central" fontSize={56} fontWeight={900} fill={C.ink} opacity={ease(f, rootT, 8)}>1</text>
      </svg>
      {br.map((b, i) => {
        if (!b.lab || b.lt === undefined || f < b.lt) return null;
        const x0 = TX[b.k - 1], x1 = TX[b.k], y1 = cy + off[b.kind];
        const fr = b.kind === 'new' ? 0.68 : 0.42;
        const mx = x0 + (x1 - x0) * fr, my = cy + (y1 - cy) * fr - 62;
        return (
          <div key={i} style={{ position: 'absolute', left: mx, top: my, transform: `translateX(-50%) scale(${0.9 + 0.1 * ease(f, b.lt, 10)})`, opacity: ease(f, b.lt, 10) * (b.solid !== undefined && f < b.solid ? 0.5 : 1), background: 'rgba(246,247,251,0.96)', borderRadius: 14, padding: '0 8px' }}>
            <Tex tex={b.lab} size={56} color={b.kind === 'home' ? '#14803a' : b.kind === 'stuck' ? RED : C.ink} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const dots: Dot[] = [{ a: 0, t: 32, dur: 20 }, { a: 1, t: 54, dur: 20 }, { a: 2, t: 78, dur: 26 }, { a: 3, t: 112, dur: 18 }, { a: 0, t: 134, dur: 18 }];
  return (
    <>
      <Pic cx={960} cy={470} s={1} arrows={sampleArrows([-100, -100, -100, -100])} dots={dots} />
      <Label x={960} y={130} start={wd(scene, 0, "vince's")} size={52} color={VIO}>Vince's numbers</Label>
      <Chip x={1590} y={430} center start={wd(scene, 0, 'how')} color={VIO} size={56}>How many get back?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 20);
  const cx = 960 + (360 - 960) * k, cy = 470, s = 1 - 0.38 * k;
  const pulses = [wd(scene, 5, 'a'), wd(scene, 6, 'b'), wd(scene, 6, 'c'), wd(scene, 7, 'd'), wd(scene, 7, 'e')];
  return (
    <>
      <Pic cx={cx} cy={cy} s={s} arrows={sampleArrows([-100, -100, -100, -100])} />
      <QCard x={660} y={130} w={1220} m1={wd(scene, 2, 'sends')} m2={wd(scene, 3, 'looping')} m3={wd(scene, 4, 'expected')} />
      <ChoiceRow x={660} y={650} pulses={pulses} start={4} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const cx = 470, cy = 470, s = 0.85;
  const arr: Arr[] = [
    { a: 0, b: 1, t: wd(scene, 0, 'every'), g: wd(scene, 1, 'swap') },
    { a: 1, b: 0, t: wd(scene, 0, 'fires'), g: wd(scene, 1, 'swap') },
    { a: 3, b: 0, t: wd(scene, 0, 'target'), col: ARW },
    { a: 2, b: 2, t: wd(scene, 0, 'itself'), g: wd(scene, 1, 'itself') },
  ];
  const st = { 0: { g: wd(scene, 1, 'swap') }, 1: { g: wd(scene, 1, 'swap', 0, 6) }, 2: { g: wd(scene, 1, 'itself') }, 3: { grey: wd(scene, 1, 'never') } };
  const p3 = ap(cx, cy, s, S4, 2, 150, 60);
  const p4 = ap(cx, cy, s, S4, 3, 0, 95);
  return (
    <>
      <Pic cx={cx} cy={cy} s={s} arrows={arr} st={st} />
      <Label x={p3[0]} y={p3[1]} center={false} start={wd(scene, 0, 'allowed')} end={L1} color={OK} size={52}>counts!</Label>
      <Label x={p4[0]} y={p4[1]} start={wd(scene, 1, 'never')} end={L2 + 900} color={RED} size={48}>✗ never back</Label>
      <Label x={1380} y={150} start={0} size={60} weight={900}>What we know</Label>
      <Chip x={960} y={250} start={wd(scene, 0, 'fires')} color={GRN} soft size={48}>each number sends ONE arrow</Chip>
      <Chip x={960} y={350} start={wd(scene, 1, 'back', 0, 4)} color={OK} size={48}>3 loopers in this picture</Chip>
      <EqSplit x={960} y={470} parts={[[T`4 \times 4 \times 4 \times 4`, wd(scene, 2, 'four', 0, 0)], [T`= 256`, wd(scene, 2, 'fifty-six')], [W('pictures'), wd(scene, 2, 'pictures')]]} />
      <Label x={cx} y={150} start={wd(scene, 2, 'fifty-six')} size={48} color={C.muted}>one picture of 256</Label>
      <Label x={960} y={620} start={L3} center={false} w={900} size={52} color={VIO}>expected = the average count of loopers over all 256</Label>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={40} y={125} w={1250} />
    <ChoiceRow x={40} y={600} />
    <Pic cx={1190} cy={665} s={0.6} P={SF} arrows={sampleArrows([-100, -100, -100, -100])} />
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Walk: SceneComponent = ({ scene }) => {
  const E = (l: number, w: string, n = 0, o = 0) => wd(scene, l, w, n, o);
  const br: Br[] = [
    { k: 1, kind: 'home', t: E(0, 'points'), lab: T`\dfrac{1}{4}`, lt: E(0, 'over') },
    { k: 1, kind: 'new', t: E(0, 'already'), solid: E(1, 'three'), lab: T`\dfrac{3}{4}`, lt: E(1, 'over') },
    { k: 2, kind: 'home', t: E(2, 'goes'), lab: T`\dfrac{1}{4}`, lt: E(2, 'over') },
    { k: 2, kind: 'stuck', t: E(3, 'points'), lab: T`\dfrac{1}{4}`, lt: E(3, 'over') },
    { k: 2, kind: 'new', t: E(4, 'chance'), lab: T`\dfrac{2}{4}`, lt: E(4, 'over') },
  ];
  return (
    <>
      <Tree cy={480} dy={240} br={br} />
      <Label x={560} y={125} start={E(0, 'loop')} color={OK} size={52}>1 → 1: a loop!</Label>
      <Label x={400} y={745} start={E(2, 'fresh')} w={760} size={48} color={VIO}>a new arrow: still a fresh pick</Label>
      <Label x={920} y={765} start={E(3, 'itself')} color={RED} size={48}>stuck</Label>
    </>
  );
};

const Sum: SceneComponent = ({ scene }) => {
  const E = (l: number, w: string, n = 0, o = 0) => wd(scene, l, w, n, o);
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const gl = (...w: [number, number][]) => w;
  const br: Br[] = [
    { k: 1, kind: 'home', t: -100 },
    { k: 1, kind: 'new', t: -100, gl: gl([E(0, 'three'), L1], [E(1, 'three'), L3], [E(2, 'three'), L3]) },
    { k: 2, kind: 'home', t: -100, gl: gl([E(0, 'one', 0), L1]) },
    { k: 2, kind: 'stuck', t: -100 },
    { k: 2, kind: 'new', t: -100, gl: gl([E(1, 'two'), L3], [E(2, 'two'), L3]) },
    { k: 3, kind: 'home', t: L1, gl: gl([E(1, 'one', 0, 0), L2]) },
    { k: 3, kind: 'stuck', t: L1 },
    { k: 3, kind: 'new', t: L1, lab: T`\dfrac{1}{4}`, lt: E(2, 'over', 0), gl: gl([E(2, 'one', 0), L3]) },
    { k: 4, kind: 'home', t: L2, gl: gl([E(3, 'home'), L4]) },
    { k: 4, kind: 'stuck', t: L2 },
  ];
  const f = useCurrentFrame();
  const chosen = E(4, 'only');
  // one column of the "over 256" sum: the original chance on top, its value out of 256 below
  const col = (chip: string, term: string, color: string = C.ink) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
      <div style={{ height: 96, display: 'flex', alignItems: 'center' }}>{chip ? <Tex tex={chip} size={48} color={VIO} /> : null}</div>
      <Tex tex={term} size={56} color={color} />
    </div>
  );
  return (
    <>
      <Tree cy={250} dy={85} br={br} pills={false} r={34} />
      <Label x={1000} y={420} center={false} w={860} start={E(2, 'last')} end={L4} size={48} color={VIO}>only 1 number left unseen</Label>
      {/* L1 */}
      <EqSplit x={60} y={405} size={48} parts={[[T`\dfrac{3}{4}`, E(0, 'three')], [T`\times \dfrac{1}{4}`, E(0, 'times')], [T`= \dfrac{3}{16}`, E(0, "that's")]]} />
      {/* L2 */}
      <EqSplit x={60} y={540} size={48} parts={[[T`\dfrac{3}{4}`, E(1, 'three')], [T`\times \dfrac{2}{4}`, E(1, 'times')], [T`\times \dfrac{1}{4}`, E(1, 'times', 1)], [T`= \dfrac{6}{64}`, E(1, 'six')]]} />
      {/* L3 + L4 + L5 */}
      <EqSplit x={60} y={675} size={48} parts={[[T`\dfrac{3}{4}`, E(2, 'three')], [T`\times \dfrac{2}{4}`, E(2, 'two')], [T`\times \dfrac{1}{4}`, E(2, 'one')], [T`\times \dfrac{1}{4}`, E(3, 'one')], [T`= \dfrac{6}{256}`, E(4, 'six')]]} />
      <Win from={L4} to={L5 + 40}>
        <Label x={1000} y={410} center={false} start={L4} end={L5 + 40} size={52} color={VIO}>last arrow: 4 choices</Label>
        {[0, 1, 2, 3].map((k) => (
          <div key={k} style={{ position: 'absolute', left: 1010 + k * 84, top: 510, width: 60, height: 60, borderRadius: '50%', background: k === 0 && f >= chosen ? OK : '#e8eaf1', border: `5px solid ${k === 0 && f >= chosen ? OK : GREY}` }} />
        ))}
      </Win>
      {/* L6..L9: everything over 256 */}
      <Label x={1000} y={405} center={false} start={E(5, 'put')} size={52} color={VIO}>out of 256:</Label>
      <EqSplit
        x={1000}
        y={500}
        parts={[
          [col(T`\dfrac{1}{4}`, T`64`), E(6, 'one')],
          [col(T`\dfrac{3}{16}`, T`+ 48`), E(6, 'three')],
          [col(T`\dfrac{6}{64}`, T`+ 24`), E(7, 'six')],
          [col(T`\dfrac{6}{256}`, T`+ 6`), E(7, 'six', 1)],
          [col('', T`= 142`, OK), E(8, 'add')],
        ]}
      />
      <Label x={1000} y={705} center={false} w={860} start={E(9, 'loops')} size={52}>number 1 loops in 142 of the 256 pictures</Label>
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const E = (l: number, w: string, n = 0, o = 0) => wd(scene, l, w, n, o);
  const L2 = at(scene, 2);
  const end = lineEnd(scene, 2);
  const xs = [330, 710, 1090, 1470];
  const P: Pt[] = xs.map((x) => [x - 960, 0]);
  const st: Record<number, St> = {};
  [E(0, 'two'), E(0, 'three'), E(0, 'and'), E(0, 'four')].forEach((t, i) => { st[i] = { show: t }; });
  return (
    <>
      <Win from={0} to={L2}>
        <Pic cx={960} cy={270} s={1} P={P} arrows={[]} st={st} />
        {xs.map((x, i) => (
          <Label key={i} x={x} y={350} start={E(0, 'total')} size={48} color={VIO}>142</Label>
        ))}
        <EqSplit x={960} y={470} center parts={[[T`4 \times 142`, E(0, 'four', 1)], [W('loopers'), E(0, 'loopers')]]} size={64} />
        <Label x={190} y={640} center={false} start={E(1, 'average')} size={56}>average =</Label>
        <Eq x={470} y={600} start={E(1, 'over')} tex={T`\dfrac{4 \times 142}{256}`} size={64} />
      </Win>
      <Win from={L2} to={INF}>
        <div style={{ position: 'absolute', left: 560, top: 125, width: 800, height: 370, borderRadius: 36, background: '#fff', border: `8px solid ${OK}`, boxShadow: '0 12px 40px rgba(33,196,93,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.06, pop(useCurrentFrame(), L2))})` }}>
          <Tex tex={T`\dfrac{71}{32}`} size={120} color={OK} />
        </div>
        <Label x={960} y={515} start={E(3, 'little')} size={52}>a little more than 2 loopers per picture</Label>
        <ChoiceRow x={460} y={620} greenAt={L2 + 6} />
        <Confetti x={960} y={150} start={end} seed={4} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const TCX = [1010, 1130, 1400, 1670];
const ROWY = [170, 305, 440, 575];
const Sol2: SceneComponent = ({ scene }) => {
  const E = (l: number, w: string, n = 0, o = 0) => wd(scene, l, w, n, o);
  const L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7);
  const gal: Pt[] = S4;
  const gcx = [170, 410, 170, 410], gcy = [290, 290, 570, 570];
  const loops: [number, number][][] = [[[0, 0]], [[0, 1], [1, 0]], [[0, 1], [1, 2], [2, 0]], [[0, 1], [1, 2], [2, 3], [3, 0]]];
  const gt = [E(0, 'one'), E(0, 'two'), E(0, 'three'), E(0, 'four')];
  const pairs = ['{1,2}', '{1,3}', '{1,4}', '{2,3}', '{2,4}', '{3,4}'];
  const triples = ['{1,2,3}', '{1,2,4}', '{1,3,4}', '{2,3,4}'];
  const orders = ['2-3-4', '2-4-3', '3-2-4', '3-4-2', '4-2-3', '4-3-2'];
  const cell = (r: number, c: number, tex: string, start: number, color?: string) => <Eq x={TCX[c]} y={ROWY[r]} start={start} tex={tex} size={48} color={color} />;
  const num = (r: number, c: number, text: string, start: number, color?: string) => <Label x={TCX[c]} y={ROWY[r] + 25} center={false} start={start} size={48} color={color ?? C.ink} weight={900}>{text}</Label>;
  const exA: Arr[] = [{ a: 0, b: 1, t: L5 + 6, g: L5 + 6 }, { a: 1, b: 0, t: L5 + 12, g: L5 + 6 }, { a: 2, b: 2, t: L5 + 18, g: L5 + 6 }, { a: 3, b: 2, t: L5 + 24 }];
  return (
    <>
      {/* gallery */}
      <Win from={0} to={L5}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i}>
            <Pic cx={gcx[i]} cy={gcy[i]} s={0.36} P={gal} labels={false} sw={16} hs={44} start={gt[i]} arrows={loops[i].map(([a, b], k) => ({ a, b, t: gt[i] + 4 + k * 6, g: gt[i] + 4 }))} st={Object.fromEntries(loops[i].map(([a]) => [a, { g: gt[i] + 4 }]))} />
            <Label x={gcx[i]} y={gcy[i] + 108} start={gt[i]} size={48} color={VIO}>size {i + 1}</Label>
          </div>
        ))}
      </Win>
      {/* table */}
      <Label x={TCX[0]} y={115} center={false} start={E(0, 'loops')} size={48} color={C.muted}>size</Label>
      <Label x={TCX[1] - 10} y={115} center={false} start={E(0, 'loops')} size={48} color={C.muted}>how many</Label>
      <Label x={TCX[2]} y={115} center={false} start={E(0, 'loops')} size={48} color={C.muted}>chance</Label>
      <Label x={TCX[3]} y={115} center={false} start={E(0, 'loops')} size={48} color={C.muted}>adds</Label>
      {[0, 1, 2, 3].map((r) => num(r, 0, String(r + 1), E(r + 1, r === 0 ? 'one-number' : r === 1 ? 'two-number' : r === 2 ? 'three-number' : 'four-number'), VIO))}
      {num(0, 1, '4', E(1, 'four'))}
      {cell(0, 2, T`\dfrac{1}{4}`, E(1, 'over', 0, -14))}
      {num(1, 1, '6', E(2, 'ways'))}
      {cell(1, 2, T`\dfrac{1}{16}`, E(2, 'one', 0, 0))}
      {num(2, 1, '8', E(3, 'eight'))}
      {cell(2, 2, T`\dfrac{1}{64}`, E(3, 'over', 0, -14))}
      {num(3, 1, '6', E(4, 'ways'))}
      {cell(3, 2, T`\dfrac{1}{256}`, E(4, 'over', 0, -14))}
      {/* chips */}
      <Win from={at(scene, 2)} to={at(scene, 3)}>
        {pairs.map((c, i) => (
          <Chip key={c} x={560 + (i % 2) * 190} y={190 + Math.floor(i / 2) * 90} start={E(2, 'pair', 0, i * 4)} color={VIO} soft size={48}>{c}</Chip>
        ))}
      </Win>
      <Win from={at(scene, 3)} to={at(scene, 4)}>
        {triples.map((c, i) => (
          <Chip key={c} x={560} y={190 + i * 85} start={E(3, 'choose', 0, i * 5)} color={VIO} soft size={48}>{c}</Chip>
        ))}
        <Eq x={570} y={545} start={E(3, 'two')} tex={T`1 \to 2 \to 3 \to 1`} size={52} color={OK} />
        <Eq x={570} y={615} start={E(3, 'around')} tex={T`1 \to 3 \to 2 \to 1`} size={52} color={OK} />
        <Eq x={570} y={700} start={E(3, 'eight', 0, -8)} tex={T`4 \times 2 = 8`} size={56} />
      </Win>
      <Win from={at(scene, 4)} to={L5}>
        <Label x={560} y={190} center={false} start={E(4, 'one', 1)} size={52} color={VIO}>1 first, then:</Label>
        {orders.map((c, i) => (
          <Chip key={c} x={560 + (i % 2) * 190} y={270 + Math.floor(i / 2) * 90} start={E(4, 'order', 0, i * 5)} color={VIO} soft size={48}>{c}</Chip>
        ))}
      </Win>
      {/* example picture */}
      <Win from={L5} to={L6}>
        <Pic cx={330} cy={470} s={0.7} arrows={exA} st={{ 0: { g: L5 + 6 }, 1: { g: L5 + 6 }, 2: { g: L5 + 6 }, 3: { grey: L5 + 6 } }} />
        <Label x={640} y={400} center={false} w={330} start={E(5, 'each')} size={48} color={OK}>each looper is on ONE loop</Label>
      </Win>
      {/* adds */}
      <Label x={60} y={200} center={false} w={880} start={L6} size={52} color={VIO}>adds = how many × chance × size</Label>
      {num(0, 3, '1', E(6, 'one'), OK)}
      {cell(1, 3, T`\dfrac{3}{4}`, E(6, 'three', 0))}
      {cell(2, 3, T`\dfrac{3}{8}`, E(6, 'three', 1))}
      {cell(3, 3, T`\dfrac{3}{32}`, E(6, 'three', 2))}
      <EqSplit x={1010} y={715} size={48} end={L7 + 40} parts={[[T`1`, E(6, 'one')], [T`+ \dfrac{3}{4}`, E(6, 'plus', 0)], [T`+ \dfrac{3}{8}`, E(6, 'plus', 1)], [T`+ \dfrac{3}{32}`, E(6, 'plus', 2)]]} />
      <Eq x={1010} y={715} start={L7 + 40} tex={T`\dfrac{32 + 24 + 12 + 3}{32} = \dfrac{71}{32} \checkmark`} size={48} color={C.ink} />
      <Label x={60} y={760} center={false} w={900} start={E(7, 'quick')} size={52} color={OK}>quick when loops are easy to list</Label>
    </>
  );
};

// ---------- traps ----------
const TrapTag: React.FC<{ x: number; y: number; start: number; end?: number; letter: string; tex: string }> = ({ x, y, start, end = INF, letter, tex }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 12, background: '#fff', border: `5px solid ${RED}`, borderRadius: 20, padding: '4px 22px', fontSize: 48, fontWeight: 900, color: RED, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap' }}>
      <span>{letter}</span>
      <Tex tex={tex} size={48} color={C.ink} />
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const E = (l: number, w: string, n = 0, o = 0) => wd(scene, l, w, n, o);
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const CX = 60, CW = 1800, CY = 140, CH = 700;
  const ya = [345, 345, 495, 495];
  const xa = [150, 700, 150, 700];
  return (
    <>
      {/* A */}
      <Card x={CX} y={CY} w={CW} h={CH} start={0} end={L2} />
      <TrapTag x={110} y={170} start={E(0, 'a')} end={L2} letter="A" tex={T`\dfrac{195}{128}`} />
      <Label x={560} y={190} center={false} start={E(0, 'counts')} end={L2} color={RED} size={52}>counts loops, not loopers</Label>
      {[T`4 \times \dfrac{1}{4}`, T`6 \times \dfrac{1}{16}`, T`8 \times \dfrac{1}{64}`, T`6 \times \dfrac{1}{256}`].map((t, i) => (
        <Eq key={i} x={xa[i]} y={ya[i] - 30} start={E(0, 'counts', 0, 8 + i * 6)} end={L1} tex={t} />
      ))}
      <Label x={1250} y={380} center={false} start={E(0, 'not')} end={L1} size={56} color={RED}>× size</Label>
      <Strike x={1235} y={415} w={170} start={E(0, 'not', 0, 6)} end={L1} />
      <EqSplit x={150} y={380} end={L2} parts={[[T`1`, E(1, 'one')], [T`+ \dfrac{3}{8}`, E(1, 'plus', 0)], [T`+ \dfrac{1}{8}`, E(1, 'plus', 1)], [T`+ \dfrac{3}{128}`, E(1, 'plus', 2)], [T`= \dfrac{195}{128}`, E(1, "that's")]]} />
      <Label x={150} y={620} center={false} w={1500} start={L1 + 30} end={L2} size={48} color={RED}>this sum is true, but it counts loops, not numbers</Label>
      {/* B */}
      <Card x={CX} y={CY} w={CW} h={CH} start={L2} end={L3} />
      <TrapTag x={110} y={170} start={L2} end={L3} letter="B" tex={T`\dfrac{17}{8}`} />
      <EqSplit x={150} y={340} end={L3} parts={[[T`1 + \dfrac{3}{4} + \dfrac{3}{8}`, E(2, 'seventeen', 0, -40)], [T`= \dfrac{17}{8}`, E(2, 'seventeen')]]} />
      <Eq x={150} y={520} start={E(2, 'three')} end={L3} tex={T`\dfrac{3}{32}`} color={RED} />
      <Label x={380} y={540} center={false} start={E(2, 'four-number')} end={L3} size={52} color={RED}>4-number loops left out</Label>
      {/* E */}
      <Card x={CX} y={CY} w={CW} h={CH} start={L3} end={L4} />
      <TrapTag x={110} y={170} start={L3} end={L4} letter="E" tex={T`\dfrac{5}{2}`} />
      <Label x={150} y={320} center={false} w={1500} start={E(3, 'if')} end={L4} size={52} color={RED}>if the last arrow always went home</Label>
      <EqSplit x={150} y={410} end={L4} parts={[[T`4 \times \Bigl( \dfrac{1}{4} + \dfrac{3}{16} + \dfrac{6}{64} +`, E(3, 'five')], [T`${rc('\\dfrac{6}{64}')} \Bigr)`, E(3, 'always')], [T`= \dfrac{5}{2}`, E(3, 'always', 0, 20)]]} />
      <Label x={150} y={640} center={false} start={E(3, 'not')} end={L4} size={52}>really: 1 of 4 choices</Label>
      {[0, 1, 2, 3].map((k) => (
        <Win key={k} from={E(3, 'not')} to={L4}>
          <div style={{ position: 'absolute', left: 760 + k * 84, top: 650, width: 60, height: 60, borderRadius: '50%', background: k === 0 ? OK : '#e8eaf1', border: `5px solid ${k === 0 ? OK : GREY}` }} />
        </Win>
      ))}
      {/* D */}
      <Card x={CX} y={CY} w={CW} h={CH} start={L4} />
      <TrapTag x={110} y={170} start={L4} letter="D" tex={T`\dfrac{9}{4}`} />
      <EqSplit x={150} y={340} parts={[[T`\dfrac{9}{4}`, E(4, 'nine')], [T`= \dfrac{72}{32}`, E(5, 'seventy-two')], [W('vs'), E(5, 'our')], [T`\dfrac{71}{32}`, E(5, 'our')]]} lastColor={OK} />
      <Label x={150} y={510} center={false} start={E(4, 'eight')} size={52} color={RED}>counted 8 four-number loops, not 6</Label>
      <Label x={150} y={620} center={false} start={E(5, 'thirty-second')} size={56} color={RED}><Tex tex={T`\dfrac{1}{32}`} size={56} color={RED} /> too big</Label>
    </>
  );
};

// ---------- variant ----------
const TRI_ARR = (t: number[]): Arr[] => [{ a: 0, b: 1, t: t[0] }, { a: 1, b: 2, t: t[1] }, { a: 2, b: 0, t: t[2] }];
const Variant: SceneComponent = ({ scene }) => {
  const E = (l: number, w: string, n = 0, o = 0) => wd(scene, l, w, n, o);
  const f = useCurrentFrame();
  const cx = 960, cy = 650, s = 0.85;
  const st: Record<number, St> = { 0: { show: E(0, 'one') }, 1: { show: E(0, 'two') }, 2: { show: E(0, 'three', 1) } };
  return (
    <>
      <Chip x={60} y={135} start={0} color={GRN} size={56}>Your turn!</Chip>
      <div style={{ position: 'absolute', left: 60, top: 225, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.3, opacity: ease(f, E(0, 'now'), 8) }}>
        Now 3 numbers, 1, 2 and 3, point at random. What is the expected number of loopers?
      </div>
      <Pic cx={cx} cy={cy} s={s} P={S3} st={st} arrows={[]} />
      {[0, 1, 2].map((i) => {
        const p = ap(cx, cy, s, S3, i, 95, 0);
        return <Label key={i} x={p[0]} y={p[1] - 29} start={E(0, ['one', 'two', 'three'][i], i === 2 ? 1 : 0, 10)} size={56} color={VIO} weight={900}>?</Label>;
      })}
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={40} y={125} start={0} color={GRN} size={52}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 40, top: 225, width: 1250, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.3 }}>
      Now 3 numbers, 1, 2 and 3, point at random. What is the expected number of loopers?
    </div>
    <Pic cx={640} cy={650} s={0.9} P={S3} arrows={[]} />
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const E = (l: number, w: string, n = 0, o = 0) => wd(scene, l, w, n, o);
  const L3 = at(scene, 3), L4 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const VX = [160, 420, 700, 1040];
  const VY = [215, 355, 495];
  const num = (r: number, c: number, text: string, start: number, color?: string) => <Label x={VX[c]} y={VY[r] + 25} center={false} start={start} size={48} color={color ?? C.ink} weight={900}>{text}</Label>;
  const cell = (r: number, c: number, tex: string, start: number) => <Eq x={VX[c]} y={VY[r]} start={start} tex={tex} size={48} />;
  return (
    <>
      {['size', 'how many', 'chance', 'adds'].map((h, c) => (
        <Label key={h} x={VX[c]} y={150} center={false} start={E(0, 'loops')} size={48} color={C.muted}>{h}</Label>
      ))}
      {num(0, 0, '1', E(0, 'one-number'), VIO)}
      {num(0, 1, '3', E(0, 'three'))}
      {cell(0, 2, T`\dfrac{1}{3}`, E(0, 'over'))}
      {num(0, 3, '1', E(0, 'adds'), OK)}
      {num(1, 0, '2', E(1, 'two-number'), VIO)}
      {num(1, 1, '3', E(1, 'three'))}
      {cell(1, 2, T`\dfrac{1}{9}`, E(1, 'over', 0, -8))}
      {cell(1, 3, T`\dfrac{2}{3}`, E(1, 'two', 1))}
      {num(2, 0, '3', E(2, 'three-number'), VIO)}
      {num(2, 1, '2', E(2, 'two'))}
      {cell(2, 2, T`\dfrac{1}{27}`, E(2, 'twenty-seven', 0, -10))}
      {cell(2, 3, T`\dfrac{2}{9}`, E(2, 'two', 1))}
      <Eq x={1300} y={540} start={E(2, 'two')} end={L3} tex={T`1 \to 2 \to 3 \to 1`} size={52} color={OK} />
      <Eq x={1300} y={610} start={E(2, 'two', 0, 18)} end={L3} tex={T`1 \to 3 \to 2 \to 1`} size={52} color={OK} />
      <Eq x={160} y={650} start={E(3, 'over')} tex={T`\dfrac{9 + 6 + 2}{9}`} size={56} />
      <Win from={L4} to={INF}>
        <div style={{ position: 'absolute', left: 1240, top: 150, width: 620, height: 340, borderRadius: 36, background: '#fff', border: `8px solid ${OK}`, boxShadow: '0 12px 40px rgba(33,196,93,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.06, pop(useCurrentFrame(), L4))})` }}>
          <Tex tex={T`\dfrac{17}{9}`} size={110} color={OK} />
        </div>
        <Confetti x={1550} y={320} start={end} seed={7} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const E = (l: number, w: string, n = 0, o = 0) => wd(scene, l, w, n, o);
  const L2 = at(scene, 1);
  return (
    <>
      <Win from={0} to={L2}>
        <div style={{ position: 'absolute', left: 160, top: 200, width: 1600, height: 330, boxSizing: 'border-box', borderRadius: 36, background: '#fff', border: `7px solid ${GRN}`, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }} />
        <Label x={960} y={225} start={E(0, 'average')} size={68} weight={900}>average count of loopers</Label>
        <EqSplit x={960} y={330} center parts={[[W('= one number\'s chance'), E(0, 'chance')], [T`\times`, E(0, 'add')], [W('how many numbers'), E(0, 'every')]]} size={60} />
        <Label x={960} y={450} start={E(0, 'add')} size={52} color={VIO}>or: loops × chance × size</Label>
      </Win>
      <SignOff start={at(scene, 1, 0.1)} text="Until the next loop!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-walk': Walk,
  'sol1-sum': Sum,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the four-stone diamond, uncoloured, a "?" over stone 4.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Who Comes', <span key="u" style={{ color: RED }}>Home?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 640 }}>
      <svg width={640} height={640} viewBox="0 0 640 640">
        <g transform="translate(320 320) scale(0.74)">
          <PicG f={0} P={S4} s={0.74} arrows={SAMPLE.map(([a, b]) => ({ a, b, t: -100 }))} sw={11} hs={34} />
        </g>
        <text x={158} y={262} textAnchor="middle" fontSize={110} fontWeight={900} fill={RED}>?</text>
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
