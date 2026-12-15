import { Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-triangle-laps-square';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = '#0cc281';
const PUR = '#7b61ff';
const ORG = '#f59e0b';
const BLU = '#3b82f6';
const OK = C.green;
const RED = C.red;
const COL = [GRN, PUR, ORG];
const CNAME = ['green', 'purple', 'orange'];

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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- geometry ----------
type Pt = [number, number];
const SIDE = 240;
const HT = (SIDE * Math.sqrt(3)) / 2;
const SQP: Pt[] = [[840, 350], [1080, 350], [1080, 590], [840, 590]]; // TL TR BR BL
const CORNER = ['TL', 'TR', 'BR', 'BL'];
const TRI0: Pt[] = [[840, 350], [1080, 350], [960, 350 - HT]]; // green, purple, orange(apex)
const rotp = (p: Pt, c: Pt, deg: number): Pt => {
  const a = (deg * Math.PI) / 180;
  const dx = p[0] - c[0], dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)];
};
type Path = { pos: Pt[][]; piv: Pt[] };
/** Rolls a polygon 210 degrees clockwise (on screen) about the pivots in turn: pos[n] = the polygon after n rolls. */
const mkPath = (mover: Pt[], piv: Pt[], n: number): Path => {
  const pos = [mover];
  for (let k = 0; k < n; k++) pos.push(pos[k].map((p) => rotp(p, piv[k % piv.length], 210)));
  return { pos, piv };
};
/** The polygon at continuous roll count r (r = 2.4 is 40% through the third roll). */
const atR = (P: Path, r: number): Pt[] => {
  const last = P.pos.length - 1;
  const n = Math.min(Math.floor(r + 1e-9), last);
  const t = Math.min(1, r - n);
  if (n >= last || t < 1e-6) return P.pos[n];
  return P.pos[n].map((p) => rotp(p, P.piv[n % P.piv.length], 210 * t));
};
const P1 = mkPath(TRI0, [SQP[1], SQP[2], SQP[3], SQP[0]], 24); // pivots TR, BR, BL, TL
// variant: a square rolls around an equilateral triangle that points down
const TRV: Pt[] = [[840, 380], [1080, 380], [960, 380 + HT]];
const SQV: Pt[] = [[840, 140], [1080, 140], [1080, 380], [840, 380]]; // TL TR BR BL
const COLV = [BLU, ORG, PUR, GRN];
const P2 = mkPath(SQV, [TRV[1], TRV[2], TRV[0]], 12);

const eio = (t: number) => interpolate(t, [0, 1], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
/** Continuous roll count: each start frame adds one eased roll of D frames. */
const rolls = (f: number, starts: number[], D: number) => starts.reduce((a, s) => a + eio((f - s) / D), 0);
const steps = (a: number, pitch: number, n: number) => Array.from({ length: n }, (_, k) => a + k * pitch);
const poly = (p: Pt[]) => p.map((q) => `${q[0]},${q[1]}`).join(' ');
const wedgeD = (v: Pt, a: Pt, b: Pt, R: number) => {
  const n1 = Math.hypot(a[0] - v[0], a[1] - v[1]), n2 = Math.hypot(b[0] - v[0], b[1] - v[1]);
  const u1: Pt = [(a[0] - v[0]) / n1, (a[1] - v[1]) / n1], u2: Pt = [(b[0] - v[0]) / n2, (b[1] - v[1]) / n2];
  const sweep = u1[0] * u2[1] - u1[1] * u2[0] > 0 ? 1 : 0;
  return `M${v[0]},${v[1]} L${v[0] + u1[0] * R},${v[1] + u1[1] * R} A${R},${R} 0 0 ${sweep} ${v[0] + u2[0] * R},${v[1] + u2[1] * R} Z`;
};
const mapper = (cx: number, cy: number, s: number, ax = 960, ay = 470) => (x: number, y: number): Pt => [cx + (x - ax) * s, cy + (y - ay) * s];

const Fig: React.FC<{ cx: number; cy: number; s: number; ax?: number; ay?: number; op?: number; children: React.ReactNode }> = ({ cx, cy, s, ax = 960, ay = 470, op = 1, children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: op }}>
    <g transform={`translate(${cx} ${cy}) scale(${s}) translate(${-ax} ${-ay})`}>{children}</g>
  </svg>
);

const Shape: React.FC<{ p: Pt[]; cols?: string[]; fill?: string; dash?: boolean; op?: number; dr?: number | number[]; wr?: number; sw?: number }> = ({
  p, cols, fill = 'rgba(255,255,255,0.94)', dash = false, op = 1, dr = 16, wr = 0, sw = 5,
}) => {
  const n = p.length;
  return (
    <g opacity={op}>
      <polygon points={poly(p)} fill={fill} stroke="#333" strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash ? '16 11' : undefined} />
      {cols && wr > 0 && p.map((v, i) => <path key={`w${i}`} d={wedgeD(v, p[(i + n - 1) % n], p[(i + 1) % n], wr)} fill={cols[i]} opacity={0.34} />)}
      {cols && p.map((v, i) => {
        const r = Array.isArray(dr) ? dr[i] : dr;
        return r > 0 ? <circle key={i} cx={v[0]} cy={v[1]} r={r} fill={cols[i]} stroke="#fff" strokeWidth={3} /> : null;
      })}
    </g>
  );
};
const SquareShape: React.FC<{ p?: Pt[]; cols?: string[]; op?: number; dr?: number | number[]; dash?: boolean }> = ({ p = SQP, cols, op = 1, dr = 16, dash }) => (
  <Shape p={p} cols={cols} fill="#f1f3f5" op={op} dr={dr} dash={dash} />
);

const Tick: React.FC<{ a: Pt; b: Pt; op?: number }> = ({ a, b, op = 1 }) => {
  const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const d: Pt = [b[0] - a[0], b[1] - a[1]];
  const L = Math.hypot(d[0], d[1]);
  const nn: Pt = [-d[1] / L, d[0] / L];
  return <line x1={m[0] - nn[0] * 22} y1={m[1] - nn[1] * 22} x2={m[0] + nn[0] * 22} y2={m[1] + nn[1] * 22} stroke={PUR} strokeWidth={9} strokeLinecap="round" opacity={op} />;
};

/** A clockwise (on screen) curved arrow around (c), angles in degrees (0 = right, 90 = down), drawn up to `prog`. */
const CwArrow: React.FC<{ c: Pt; r: number; a0: number; a1: number; prog?: number; color?: string; op?: number; w?: number }> = ({ c, r, a0, a1, prog = 1, color = PUR, op = 1, w = 11 }) => {
  if (prog < 0.04) return null;
  const e = a0 + (a1 - a0) * prog;
  const pt = (a: number): Pt => [c[0] + r * Math.cos((a * Math.PI) / 180), c[1] + r * Math.sin((a * Math.PI) / 180)];
  const s = pt(a0), t = pt(e);
  const tg: Pt = [-Math.sin((e * Math.PI) / 180), Math.cos((e * Math.PI) / 180)];
  const nn: Pt = [Math.cos((e * Math.PI) / 180), Math.sin((e * Math.PI) / 180)];
  const h = 34;
  const tip: Pt = [t[0] + tg[0] * h, t[1] + tg[1] * h];
  return (
    <g opacity={op}>
      <path d={`M${s[0]},${s[1]} A${r},${r} 0 ${e - a0 > 180 ? 1 : 0} 1 ${t[0]},${t[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${tip[0]},${tip[1]} ${t[0] + nn[0] * 24},${t[1] + nn[1] * 24} ${t[0] - nn[0] * 24},${t[1] - nn[1] * 24}`} fill={color} />
    </g>
  );
};

/** Latest colour to land on each square corner: events [corner, colour index, frame]. */
const BADGE_AT: Pt[] = [[806, 316], [1114, 316], [1114, 624], [806, 624]];
const Badges: React.FC<{ ev: [number, number, number][]; r?: number }> = ({ ev, r = 24 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[0, 1, 2, 3].map((c) => {
        const e = ev.filter((q) => q[0] === c && q[2] <= f).sort((a, b) => b[2] - a[2])[0];
        if (!e) return null;
        const s = pop(f, e[2]);
        return <circle key={c} cx={BADGE_AT[c][0]} cy={BADGE_AT[c][1]} r={r * s} fill={COL[e[1]]} stroke="#333" strokeWidth={3} />;
      })}
    </>
  );
};

// ---------- text blocks ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; m?: number[] }> = ({ x = 40, y = 118, w, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => (m[i] === undefined ? INF : m[i]);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.27, ...fadeUp(f, 0, 8) }}>
      An equilateral triangle and a square have the {mk(g(0), 'same side length')}. The triangle starts on top of the square, with one side on the square's top side. It {mk(g(1), 'rolls clockwise')} around the outside of the square, each time {mk(g(2), 'turning about a corner')} of the square until one of its sides lies flat on the next side of the square. How many {mk(g(3), 'full trips')} around the square does it make before {mk(g(4), 'every corner of the triangle is back where it started')}?
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; m?: number[] }> = ({ x, y, w, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => (m[i] === undefined ? INF : m[i]);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.27, ...fadeUp(f, 0, 8) }}>
      A square rolls clockwise around an equilateral triangle with the {mk(g(0), 'same side length')}. How many {mk(g(1), 'full trips')} until {mk(g(2), 'every corner of the square is back where it started')}?
    </div>
  );
};
const CHOICES = ['2', '3', '4', '6', '12'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; tick?: number; start?: number }> = ({ x, y, pulses = [], tick = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const ok = i === 1 && f >= tick;
        const sc = ok ? pop(f, tick) : 1 + 0.12 * p;
        return (
          <div key={i} style={{ transform: `scale(${sc})`, display: 'flex', alignItems: 'center', gap: 10, background: ok ? OK : p > 0.02 ? 'rgba(123,97,255,0.16)' : C.card, color: ok ? '#fff' : C.ink, border: `4px solid ${ok ? OK : p > 0.02 ? PUR : C.line}`, borderRadius: 18, padding: '4px 20px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: ok ? '#fff' : C.muted, fontSize: 48 }}>{'ABCDE'[i]}</span>
            {c}
            {ok && <span>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

const Dot: React.FC<{ x: number; y: number; color: string; start: number; end?: number; d?: number; ring?: boolean }> = ({ x, y, color, start, end = INF, d = 56, ring = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', boxSizing: 'border-box', background: ring ? 'transparent' : color, border: ring ? `7px solid ${color}` : '4px solid #fff', boxShadow: ring ? 'none' : '0 0 0 3px #333', transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }} />;
};

/** KaTeX-free text row with number pills: [text, color?] parts. */
const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 14, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)` }}>{children}</div>;
};
const NumPill: React.FC<{ color: string; children: React.ReactNode }> = ({ color, children }) => (
  <span style={{ background: color, color: '#fff', borderRadius: 999, padding: '0 22px', fontSize: 52, fontWeight: 900 }}>{children}</span>
);

// ---------- dials and wedges (turning) ----------
const arcD = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const pt = (a: number): Pt => [cx + r * Math.sin((a * Math.PI) / 180), cy - r * Math.cos((a * Math.PI) / 180)];
  const s = pt(a0), e = pt(a1);
  return `M${s[0]},${s[1]} A${r},${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${e[0]},${e[1]}`;
};
type Seg = [number, number, number, number, string]; // [start frame, duration, from deg, to deg, colour]
/** Concentric lap rings (outer = first lap): each segment fills clockwise from the top, wrapping to the next ring every 360. */
const Dial: React.FC<{ cx: number; cy: number; R: number; laps: number; segs: Seg[]; sw?: number; flash?: number }> = ({ cx, cy, R, laps, segs, sw = 34, flash = INF }) => {
  const f = useCurrentFrame();
  const fl = flash < INF ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - flash) / 30))) : 0;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      {Array.from({ length: laps }, (_, k) => <circle key={k} cx={cx} cy={cy} r={R - k * (sw + 8)} fill="none" stroke="#e3e6ee" strokeWidth={sw} />)}
      {segs.map(([st, du, a0, a1, color], si) => {
        const cur = a0 + (a1 - a0) * ease(f, st, du);
        if (cur <= a0 + 0.01) return null;
        return (
          <g key={si}>
            {Array.from({ length: laps }, (_, k) => {
              const lo = Math.max(a0, 360 * k), hi = Math.min(cur, 360 * (k + 1));
              if (hi <= lo + 0.01) return null;
              const r = R - k * (sw + 8);
              const A = lo - 360 * k, B = hi - 360 * k;
              return B - A >= 359.9
                ? <circle key={k} cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={sw} />
                : <path key={k} d={arcD(cx, cy, r, A, B)} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="butt" />;
            })}
          </g>
        );
      })}
      {fl > 0 && <circle cx={cx} cy={cy} r={R + 14} fill="none" stroke={OK} strokeWidth={16} opacity={fl} />}
    </svg>
  );
};

const sector = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const p0: Pt = [cx + r * Math.cos((a0 * Math.PI) / 180), cy + r * Math.sin((a0 * Math.PI) / 180)];
  const p1: Pt = [cx + r * Math.cos((a1 * Math.PI) / 180), cy + r * Math.sin((a1 * Math.PI) / 180)];
  return `M${cx},${cy} L${p0[0]},${p0[1]} A${r},${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${p1[0]},${p1[1]} Z`;
};
type Wedge = { a0: number; a1: number; color: string; at: number; la: number; label: string; lr: number };
/** The corner zoom: a circle around the point (c), the arms of the two shapes, and wedges (screen angles, 0 = right, 90 = down). */
const Zoom: React.FC<{ c: Pt; R: number; arms: { a: number; color: string }[]; wedges: Wedge[]; ringAt: number; rlf: number; ringLabel: string; ringLabelAt: Pt; endAt?: number }> = ({ c, R, arms, wedges, ringAt, rlf, ringLabel, ringLabelAt, endAt = INF }) => {
  const f = useCurrentFrame();
  if (f >= endAt) return null;
  const o = 1 - ease(f, endAt - 8, 8);
  const rp = ease(f, ringAt, 24);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <circle cx={c[0]} cy={c[1]} r={R} fill="none" stroke="#b9bfce" strokeWidth={8} strokeDasharray={`${2 * Math.PI * R * rp} ${2 * Math.PI * R}`} transform={`rotate(-90 ${c[0]} ${c[1]})`} />
        {wedges.map((w, i) => {
          const p = ease(f, w.at, 22);
          return p > 0 ? <path key={i} d={sector(c[0], c[1], R, w.a0, w.a0 + (w.a1 - w.a0) * p)} fill={w.color} opacity={0.5} stroke={w.color} strokeWidth={4} /> : null;
        })}
        {arms.map((a, i) => <line key={i} x1={c[0]} y1={c[1]} x2={c[0] + (R + 50) * Math.cos((a.a * Math.PI) / 180)} y2={c[1] + (R + 50) * Math.sin((a.a * Math.PI) / 180)} stroke={a.color} strokeWidth={10} strokeLinecap="round" />)}
        <circle cx={c[0]} cy={c[1]} r={13} fill="#333" />
      </svg>
      <Label x={ringLabelAt[0]} y={ringLabelAt[1]} start={rlf} size={56} weight={900} color="#6b7280">{ringLabel}</Label>
      {wedges.map((w, i) => {
        const m = (((w.a0 + w.a1) / 2) * Math.PI) / 180;
        return <Label key={i} x={c[0] + w.lr * Math.cos(m)} y={c[1] + w.lr * Math.sin(m) - 30} start={w.la} size={56} weight={900} color={C.ink}>{w.label}</Label>;
      })}
    </div>
  );
};

/** A full-turn icon: a ring with an arrowhead. */
const SpinIcon: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; r?: number }> = ({ x, y, start, end = INF, color = PUR, r = 62 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a = (330 * Math.PI) / 180;
  const ex = x + r * Math.sin(a), ey = y - r * Math.cos(a);
  const tg: Pt = [Math.cos(a), Math.sin(a)], nn: Pt = [Math.sin(a), -Math.cos(a)];
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${0.85 + 0.15 * pop(f, start)})`, transformOrigin: `${x}px ${y}px` }}>
      <path d={arcD(x, y, r, 0, 330)} fill="none" stroke={color} strokeWidth={14} strokeLinecap="round" />
      <polygon points={`${ex + tg[0] * 38},${ey + tg[1] * 38} ${ex + nn[0] * 26},${ey + nn[1] * 26} ${ex - nn[0] * 26},${ey - nn[1] * 26}`} fill={color} />
    </svg>
  );
};

const Ghosts: React.FC<{ P: Path; r: number; upTo: number; cols: string[]; dr?: number; sq?: boolean }> = ({ P, r, upTo, cols, dr = 12, sq = false }) => (
  <>
    {Array.from({ length: upTo }, (_, i) => i + 1).map((n) => {
      const o = 0.15 * Math.min(1, Math.max(0, (r - n) * 8 + 0.5));
      return o > 0.001 ? (sq ? <SquareShape key={n} p={P.pos[n]} cols={cols} dr={dr} op={o} /> : <Shape key={n} p={P.pos[n]} cols={cols} dr={dr} op={o} />) : null;
    })}
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r = rolls(f, [8, 34, 60, 86], 24);
  const pill = wf(scene, 0, "isn't");
  return (
    <>
      <Fig cx={960} cy={470} s={1.1}>
        <SquareShape />
        <Ghosts P={P1} r={r} upTo={3} cols={COL} />
        <Shape p={TRI0} cols={COL} dr={12} dash fill="none" op={0.55} />
        <Shape p={atR(P1, r)} cols={COL} wr={52} />
      </Fig>
      <Chip x={560} y={215} center start={0} color={PUR} soft size={48}>Pilar's triangle</Chip>
      <Chip x={1130} y={190} start={pill} color={RED} soft size={64}>Not home yet!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulses = [wf(scene, 4, 'two'), wf(scene, 4, 'three'), wf(scene, 4, 'four'), wf(scene, 4, 'six'), wf(scene, 4, 'twelve')];
  const m = [wf(scene, 1, 'same length'), wf(scene, 2, 'rolls clockwise'), wf(scene, 2, 'tipping'), wf(scene, 3, 'full trips'), wf(scene, 3, 'every corner')];
  const demo = m[2] - 6;
  const r = eio((f - demo) / 36);
  const rf = ease(f, at(scene, 3, 0) - 14, 12);
  const arrowP = ease(f, m[1], 40) * (1 - ease(f, at(scene, 3, 0) - 12, 10));
  return (
    <>
      <QCard w={1300} m={m} />
      <ChoiceRow x={40} y={665} pulses={pulses} />
      <Fig cx={1612} cy={470} s={0.72}>
        <SquareShape />
        {f >= demo && <Shape p={TRI0} cols={COL} dr={12} dash fill="none" op={0.5 * (1 - rf)} />}
        <Shape p={atR(P1, r)} cols={COL} dr={22} wr={52} op={1 - rf} />
        <Shape p={TRI0} cols={COL} dr={22} wr={52} op={rf} />
        <CwArrow c={[960, 470]} r={372} a0={-170} a1={100} prog={arrowP} op={arrowP > 0 ? 0.85 : 0} />
        <Tick a={SQP[3]} b={SQP[0]} op={ease(f, m[0], 8) * (1 - ease(f, at(scene, 2, 0), 10))} />
        <Tick a={TRI0[0]} b={TRI0[2]} op={ease(f, m[0], 8) * (1 - ease(f, at(scene, 2, 0), 10))} />
      </Fig>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mp = mapper(560, 475, 1.0);
  const tg = wf(scene, 0, 'green'), tp = wf(scene, 0, 'purple'), to = wf(scene, 0, 'orange');
  const dr = [16 + 10 * ease(f, tg, 12), 16 + 10 * ease(f, tp, 12), 16 + 10 * ease(f, to, 12)];
  const g2 = wf(scene, 0, 'green', 0, 0, 1), p2 = wf(scene, 0, 'purple', 0, 0, 1);
  const tl = mp(840, 350), tr = mp(1080, 350);
  const c1 = wf(scene, 1, 'every color'), c2 = wf(scene, 1, 'at the end');
  return (
    <>
      <Fig cx={560} cy={475} s={1.0}>
        <SquareShape />
        <Shape p={TRI0} cols={COL} dr={dr} wr={52} />
      </Fig>
      <Label x={tl[0] - 120} y={tl[1] - 34} start={tg} size={52} color={GRN}>green</Label>
      <Label x={tr[0] + 125} y={tr[1] - 34} start={tp} size={52} color={PUR}>purple</Label>
      <Label x={mp(960, 142)[0] + 140} y={mp(960, 142)[1] - 34} start={to} size={52} color={ORG}>orange</Label>
      <Dot x={tl[0]} y={tl[1]} color={GRN} start={g2} d={78} ring />
      <Dot x={tr[0]} y={tr[1]} color={PUR} start={p2} d={78} ring />
      <Say x={960} y={190} start={g2 + 8}><span>○ = where it starts</span></Say>
      <Chip x={960} y={330} start={wf(scene, 1, 'home')} color={GRN} size={56}>home means</Chip>
      <Say x={960} y={450} start={c1}><span style={{ width: 52, height: 52, border: `6px solid ${GRN}`, borderRadius: 12, boxSizing: 'border-box' }} />every color in its start spot</Say>
      <Say x={960} y={570} start={c2}><span style={{ width: 52, height: 52, border: `6px solid ${GRN}`, borderRadius: 12, boxSizing: 'border-box' }} />end of a whole trip</Say>
      <Say x={1030} y={650} start={wf(scene, 1, 'whole trip')} size={48}><span style={{ color: C.muted }}>(back on the top side)</span></Say>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1280} />
    <ChoiceRow x={40} y={665} />
    <Fig cx={1600} cy={215} s={0.42} ay={366}>
      <SquareShape />
      <Shape p={TRI0} cols={COL} dr={26} />
    </Fig>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: follow the colors ----------
const Roll: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = wf(scene, 1, 'orange', 0, -4);
  const s2 = wf(scene, 2, 'green', 0, -6);
  const s3 = wf(scene, 2, 'then');
  const s4 = wf(scene, 3, 'roll');
  const starts = [s1, s2, s3, s4];
  const D = [36, 34, 34, 36];
  const r = starts.reduce((a, s, k) => a + eio((f - s) / D[k]), 0);
  const ev: [number, number, number][] = [
    [0, 0, wf(scene, 0, 'which color', 1)], [1, 1, wf(scene, 0, 'each corner')],
    [2, 2, wf(scene, 1, 'bottom right', 0, 6)], [3, 0, wf(scene, 2, 'bottom left', 0, 2)],
    [0, 1, wf(scene, 2, 'top left', 0, 2)], [1, 2, wf(scene, 3, 'top right', 0, 2)],
  ];
  const landed = [s1 + 34, s2 + 32, s3 + 32, s4 + 34];
  const side = wf(scene, 4, 'top side');
  return (
    <>
      <Fig cx={860} cy={475} s={1.05}>
        <SquareShape />
        <Ghosts P={P1} r={r} upTo={3} cols={COL} />
        <Shape p={TRI0} cols={COL} dr={12} dash fill="none" op={0.45} />
        <Badges ev={ev} />
        <Shape p={atR(P1, r)} cols={COL} wr={52} />
        <line x1={840} y1={350} x2={1080} y2={350} stroke={PUR} strokeWidth={12} strokeLinecap="round" opacity={ease(f, side, 10) * 0.5} />
      </Fig>
      <Say x={1400} y={110} start={ev[0][2]}>
        <span>rolls</span>
        {[0, 1, 2, 3].map((k) => <span key={k} style={{ width: 44, height: 44, borderRadius: '50%', boxSizing: 'border-box', border: `6px solid ${PUR}`, background: f >= landed[k] ? PUR : 'transparent' }} />)}
      </Say>
      <Chip x={1400} y={190} start={wf(scene, 3, 'one full trip')} color={GRN} size={56}>1 trip</Chip>
      {/* L5: the top side vs the start */}
      <Label x={1340} y={322} center={false} start={side}>start</Label>
      <Dot x={1590} y={355} color={GRN} start={side} />
      <Dot x={1680} y={355} color={PUR} start={side} />
      <Label x={1340} y={442} center={false} start={wf(scene, 4, 'purple')}>now</Label>
      <Dot x={1590} y={475} color={PUR} start={wf(scene, 4, 'purple')} />
      <Dot x={1680} y={475} color={ORG} start={wf(scene, 4, 'orange')} />
      <Chip x={1330} y={600} start={wf(scene, 4, 'not')} color={RED} soft size={64}>Not home!</Chip>
    </>
  );
};

const Bracket: React.FC<{ x0: number; x1: number; y: number; start: number; end?: number; down?: boolean; color?: string }> = ({ x0, x1, y, start, end = INF, down = false, color = '#333' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = down ? -1 : 1;
  const w = (x1 - x0) * ease(f, start, 14);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <path d={`M${x0},${y + 16 * k} V${y} H${x0 + w} ${w > x1 - x0 - 1 ? `V${y + 16 * k}` : ''}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const RingBox: React.FC<{ x: number; y: number; w: number; h: number; start: number; color: string; end?: number }> = ({ x, y, w, h, start, color, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `7px solid ${color}`, borderRadius: 999, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }} />;
};

// ---------- solution 1: the pattern ----------
const Pattern: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L7 = at(scene, 6);
  const X0 = 1080, PITCH = 112;
  const cf = sq(scene, 0, 'green purple orange green purple orange');
  const colSeq = [0, 1, 2, 0, 1, 2];
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end6 = lineEnd(scene, 5);
  const L6 = at(scene, 5);
  const tw = [w(1, 'three'), w(1, 'three', 0, 4)];
  const corners = ['TL', 'TR', 'BR', 'BL', 'TL', 'TR'];
  const cs = w(1, "square's");
  // fast-forward: trip 2 then trip 3 on the left figure
  const starts = [L7 + 2, L7 + 18, L7 + 34, L7 + 50, L7 + 103, L7 + 119, L7 + 135, L7 + 151];
  const r = 4 + rolls(f, starts, 14);
  const homeAt = w(6, 'home');
  return (
    <>
      <Fig cx={430} cy={450} s={0.7}>
        <SquareShape />
        <Shape p={TRI0} cols={COL} dr={12} dash fill="none" op={0.5} />
        {f >= homeAt - 10 && <polygon points={poly(TRI0)} fill="none" stroke={OK} strokeWidth={12} strokeDasharray="16 11" opacity={ease(f, homeAt, 10)} />}
        <Shape p={atR(P1, r)} cols={COL} wr={52} />
        {f >= w(6, 'top left') && f < w(6, 'green') && <circle cx={BADGE_AT[0][0]} cy={BADGE_AT[0][1]} r={26 * pop(f, w(6, 'top left'))} fill={ORG} stroke="#333" strokeWidth={3} />}
        {f >= w(6, 'green') && <circle cx={BADGE_AT[0][0]} cy={BADGE_AT[0][1]} r={26 * pop(f, w(6, 'green'))} fill={GRN} stroke="#333" strokeWidth={3} />}
      </Fig>
      <ChoiceRow x={40} y={690} tick={L6 + 2} />
      <Win from={0} to={L7}>
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: X0 + PITCH * i, top: 205, width: 100, height: 100, boxSizing: 'border-box', background: '#fff', border: `4px solid ${C.line}`, borderRadius: 18, display: i < 6 ? 'block' : 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: C.muted, opacity: i < 6 ? 1 : ease(f, w(0, 'so on'), 8) }}>{i === 6 ? '…' : ''}</div>
        ))}
        {colSeq.map((c, i) => <Dot key={i} x={X0 + PITCH * i + 50} y={255} color={COL[c]} start={cf[i]} d={64} />)}
        <Bracket x0={X0} x1={X0 + 324} y={190} start={tw[0]} />
        <Bracket x0={X0 + 336} x1={X0 + 660} y={190} start={tw[1]} />
        <Label x={X0 + 162} y={118} start={tw[0]} size={56} weight={900} color={GRN}>3</Label>
        <Label x={X0 + 498} y={118} start={tw[1]} size={56} weight={900} color={GRN}>3</Label>
        {corners.map((c, i) => (
          <div key={i} style={{ position: 'absolute', left: X0 + PITCH * i, top: 345, width: 100, height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.violetSoft, borderRadius: 16, fontSize: 48, fontWeight: 900, color: PUR, opacity: ease(f, cs + 8 * i, 8), transform: `translateY(${(1 - ease(f, cs + 8 * i, 10)) * 12}px)` }}>{c}</div>
        ))}
        <Bracket x0={X0} x1={X0 + 436} y={430} start={w(1, 'four')} down />
        <Label x={X0 + 218} y={445} start={w(1, 'four')} size={56} weight={900} color={PUR}>4</Label>
        <Say x={X0} y={540} start={w(2, 'multiple')}><span>home: multiple of</span><NumPill color={GRN}>3</NumPill><span>and</span><NumPill color={PUR}>4</NumPill></Say>
      </Win>
      {/* L4 */}
      <Win from={at(scene, 3)} to={at(scene, 4)}>
        <Chip x={1080} y={640} start={w(3, 'four')} color={C.ink} soft size={56}>4</Chip>
        <Chip x={1340} y={640} start={w(3, 'eight')} color={C.ink} soft size={56}>8</Chip>
        <Chip x={1600} y={640} start={w(3, 'twelve')} color={C.ink} soft size={56}>12</Chip>
        <Label x={1125} y={745} start={w(3, 'only')} size={48} color={C.muted}>✗ not ×3</Label>
        <Label x={1385} y={745} start={w(3, 'only')} size={48} color={C.muted}>✗ not ×3</Label>
        <Chip x={1600} y={640} start={w(3, 'only', 1)} color={PUR} soft size={56}>12</Chip>
      </Win>
      {/* L5-L6 */}
      <Eq x={1080} y={640} tex={T`12 \div 4 = ?`} size={64} start={w(4, 'twelve')} end={L6 + 1} />
      <EqSplit x={1080} y={640} size={64} parts={[[T`12 \div 4 =`, L6 + 1], [T`3`, L6 + 3]]} lastColor={OK} end={L7} />
      <Chip x={1080} y={750} start={L6 + 3} end={L7} color={OK} size={64}>3 trips</Chip>
      <Chime start={end6} />
      {/* L7 */}
      <Chip x={1080} y={230} start={w(6, 'trip two')} color={C.ink} soft size={56}>trip 2</Chip>
      <Dot x={1380} y={262} color={ORG} start={w(6, 'orange')} d={56} />
      <Label x={1430} y={232} center={false} start={w(6, 'top left')} size={48}>top left</Label>
      <Chip x={1080} y={380} start={w(6, 'trip three')} color={C.ink} soft size={56}>trip 3</Chip>
      <Dot x={1380} y={412} color={GRN} start={w(6, 'green')} d={56} />
      <Label x={1430} y={382} center={false} start={w(6, 'green')} size={48} color={OK}>✓ home</Label>
    </>
  );
};

/** A painted arrow along the base (vertex 0 to vertex 1) of the rolling triangle; it turns with the triangle. */
const BaseArrow: React.FC<{ p: Pt[]; op: number }> = ({ p, op }) => {
  if (op < 0.01) return null;
  const g: Pt = [(p[0][0] + p[1][0] + p[2][0]) / 3, (p[0][1] + p[1][1] + p[2][1]) / 3];
  const mid: Pt = [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2];
  const d: Pt = [p[1][0] - p[0][0], p[1][1] - p[0][1]];
  const L = Math.hypot(d[0], d[1]);
  const u: Pt = [d[0] / L, d[1] / L];
  const inw: Pt = [g[0] - mid[0], g[1] - mid[1]];
  const il = Math.hypot(inw[0], inw[1]);
  const o: Pt = [(inw[0] / il) * 42, (inw[1] / il) * 42];
  const a: Pt = [p[0][0] + u[0] * 48 + o[0], p[0][1] + u[1] * 48 + o[1]];
  const b: Pt = [p[1][0] - u[0] * 62 + o[0], p[1][1] - u[1] * 62 + o[1]];
  const n: Pt = [-u[1], u[0]];
  const h: Pt = [b[0] + u[0] * 52, b[1] + u[1] * 52];
  return (
    <g opacity={op}>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#333" strokeWidth={22} strokeLinecap="round" />
      <polygon points={`${h[0]},${h[1]} ${b[0] + n[0] * 30},${b[1] + n[1] * 30} ${b[0] - n[0] * 30},${b[1] - n[1] * 30}`} fill="#333" stroke="#333" strokeWidth={8} strokeLinejoin="round" />
      <line x1={a[0]} y1={a[1]} x2={b[0] - u[0] * 4} y2={b[1] - u[1] * 4} stroke="#fff" strokeWidth={9} strokeLinecap="round" />
      <polygon points={`${b[0] + u[0] * 38},${b[1] + u[1] * 38} ${b[0] + n[0] * 17},${b[1] + n[1] * 17} ${b[0] - n[0] * 17},${b[1] - n[1] * 17}`} fill="#fff" />
    </g>
  );
};

// ---------- solution 2: count the turning ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7), L9 = at(scene, 8);
  const starts5 = steps(w(4, 'make'), 28, 4);
  const r = rolls(f, starts5, 26);
  const arrowAt = w(0, 'arrow');
  const C0: Pt = [1430, 385];
  // L7: the triangle turns 120 degrees about its centre
  const G: Pt = [1430, 400];
  const before: Pt[] = [[1310, 469.3], [1550, 469.3], [1430, 261.4]];
  const t0 = w(6, 'turned');
  const th = 120 * eio((f - t0) / 46);
  const after = before.map((p) => rotp(p, G, th));
  const arcs = [[150, GRN], [30, PUR], [270, ORG]] as [number, string][];
  const arcP = ease(f, t0 + 46, 22);
  const w1 = w(7, 'one hundred twenty'), w2 = w(7, 'two hundred forty'), w3 = w(7, 'three hundred sixty');
  const dp = (a: number, rr: number): Pt => [1430 + rr * Math.sin((a * Math.PI) / 180), 385 - rr * Math.cos((a * Math.PI) / 180)];
  return (
    <>
      <Fig cx={500} cy={480} s={0.8}>
        <SquareShape />
        <Shape p={TRI0} cols={COL} dr={12} dash fill="none" op={r > 0.02 ? 0.45 : 0} />
        <Shape p={atR(P1, r)} cols={COL} wr={52} />
        <BaseArrow p={atR(P1, r)} op={ease(f, arrowAt, 12)} />
        <circle cx={1080} cy={350} r={30} fill="none" stroke={PUR} strokeWidth={9} strokeDasharray="12 9" opacity={ease(f, w(1, 'corner'), 8) * (1 - ease(f, L5 - 8, 8)) * (r > 0.02 ? 0 : 1)} />
      </Fig>
      {/* L2-L4: zoom on the TR corner */}
      <Zoom c={C0} R={190} ringAt={w(1, 'all the way')} rlf={w(1, 'three hundred sixty')} ringLabel="360°" ringLabelAt={[1430, 120]} endAt={L5}
        arms={[{ a: 90, color: '#8a91a0' }, { a: 180, color: '#8a91a0' }, { a: 240, color: PUR }]}
        wedges={[
          { a0: 90, a1: 180, color: '#9aa3b5', at: w(2, 'fills'), la: w(2, 'ninety'), label: '90°', lr: 105 },
          { a0: 180, a1: 240, color: BLU, at: w(2, 'fills', 0, 0, 1), la: w(2, 'sixty'), label: '60°', lr: 125 },
          { a0: 240, a1: 450, color: PUR, at: w(3, 'two hundred ten', 0, -22), la: w(3, 'two hundred ten'), label: '210°', lr: 110 },
        ]} />
      <EqSplit x={1430} y={690} center end={L5} parts={[[T`360`, w(3, 'three hundred sixty')], [T`- 90`, w(3, 'minus ninety', 1)], [T`- 60`, w(3, 'minus sixty', 1)], [T`= 210^\circ`, w(3, 'two hundred ten')]]} />
      {/* L5: four rolls fill the dial */}
      <Win from={L5} to={L6}>
        <Dial cx={1430} cy={385} R={190} laps={3} sw={40} segs={starts5.map((s, k) => [s, 26, 210 * k, 210 * (k + 1), k % 2 ? '#a78bfa' : PUR] as Seg)} />
      </Win>
      <EqSplit x={1430} y={690} center end={L6} parts={[[T`4 \times 210 =`, w(4, 'four times')], [T`840^\circ`, w(4, 'eight hundred forty')]]} />
      {/* L6: 840 = 720 + 120 */}
      <SpinIcon x={1170} y={385} start={w(5, 'two full')} end={L7} />
      <SpinIcon x={1330} y={385} start={w(5, 'spins')} end={L7} />
      <Label x={1250} y={480} start={w(5, 'spins')} end={L7} size={56} weight={900} color={PUR}>2 spins</Label>
      <Label x={1480} y={345} start={w(5, 'plus')} end={L7} size={64} weight={900}>+</Label>
      <Win from={w(5, 'plus')} to={L7}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={sector(1640, 385, 110, -90, 30)} fill={BLU} opacity={0.5} stroke={BLU} strokeWidth={4} />
        </svg>
      </Win>
      <Label x={1650} y={500} start={w(5, 'one hundred twenty')} end={L7} size={56} weight={900} color={BLU}>120°</Label>
      <EqSplit x={1430} y={690} center end={L7} parts={[[T`840 =`, L6 + 2], [T`720`, w(5, 'seven hundred twenty')], [T`+ 120`, w(5, 'one hundred twenty')]]} />
      {/* L7: the triangle turns 120 in place */}
      <Win from={L7} to={L8}>
        <Fig cx={0} cy={0} s={1} ax={0} ay={0}>
          <Shape p={before} cols={COL} dr={16} dash fill="none" op={0.4} />
          <Shape p={after} cols={COL} dr={20} wr={46} />
          {arcs.map(([a, c], i) => <CwArrow key={i} c={G} r={190} a0={a + 12} a1={a + 108} prog={arcP} color={c} w={12} op={0.95} />)}
        </Fig>
        <Label x={1430} y={110} start={w(6, 'one hundred twenty')} size={64} weight={900} color={BLU}>turned 120°</Label>
        <Label x={1430} y={650} start={w(6, 'one place')} size={56} weight={900} color={PUR}>each color: one place</Label>
      </Win>
      {/* L8: the extras pile up */}
      <Win from={L8} to={L9}>
        <Dial cx={1430} cy={385} R={190} laps={1} sw={46} flash={w(7, 'full turn')}
          segs={[[w1, 20, 0, 120, PUR], [w2, 20, 120, 240, ORG], [w3, 20, 240, 360, GRN]]} />
        <Label x={dp(120, 280)[0]} y={dp(120, 280)[1] - 30} start={w1} size={56} weight={900} color={PUR}>120°</Label>
        <Label x={dp(240, 280)[0]} y={dp(240, 280)[1] - 30} start={w2} size={56} weight={900} color={ORG}>240°</Label>
        <Label x={1430} y={355} start={w3} size={56} weight={900} color={GRN}>360°</Label>
        <Chip x={1010} y={690} start={w1} color={PUR} soft size={52}>trip 1</Chip>
        <Chip x={1290} y={690} start={w2} color={ORG} soft size={52}>trip 2</Chip>
        <Chip x={1570} y={690} start={w(7, 'three trips')} color={GRN} soft size={52}>trip 3</Chip>
      </Win>
      {/* L9-L10: when to use it */}
      <Chip x={1000} y={170} start={w(8, 'when')} color={PUR} size={60}>When to use it</Chip>
      <Chip x={1000} y={310} start={w(9, 'angles')} color={C.ink} soft size={52}>angles are easy</Chip>
      <Label x={1130} y={400} center start={w(9, 'find')} size={56} color={C.muted}>↓</Label>
      <Chip x={1000} y={470} start={w(9, 'find')} color={C.ink} soft size={52}>find one trip's turn</Chip>
      <Label x={1130} y={560} center start={w(9, 'wait')} size={56} color={C.muted}>↓</Label>
      <Chip x={1000} y={630} start={w(9, 'wait')} color={GRN} soft size={52}>wait for a full turn</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapHead: React.FC<{ v: string; start: number; end?: number; strikeAt: number }> = ({ v, start, end = INF, strikeAt }) => (
  <>
    <Chip x={610} y={150} start={start} end={end} color={RED} soft size={72}>{v}</Chip>
    <Strike x={598} y={202} w={v.length > 1 ? 160 : 112} start={strikeAt} end={end} />
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L5 = at(scene, 4), L6 = at(scene, 5), L7 = scene.frames;
  const s1 = steps(w(0, 'rolls'), 13, 12);
  const s2 = steps(w(1, 'one trip'), 24, 4);
  const r = rolls(f, s1, 12) + rolls(f, s2, 22);
  const gx = (k: number) => 690 + (k % 4) * 84, gy = (k: number) => 360 + Math.floor(k / 4) * 96;
  const cs = w(1, 'corners');
  return (
    <>
      <Fig cx={300} cy={440} s={0.5}>
        <SquareShape />
        <Shape p={TRI0} cols={COL} dr={12} dash fill="none" op={0.45} />
        {SQP.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={40} fill="none" stroke={PUR} strokeWidth={12} opacity={ease(f, cs + 8 * i, 8) * (1 - ease(f, L3 - 8, 8)) * (f >= L2 ? 1 : 0)} />)}
        <Shape p={atR(P1, r)} cols={COL} wr={52} />
      </Fig>
      {/* 12 */}
      <Card x={560} y={130} w={1300} h={670} start={0} end={L2} />
      <TrapHead v="12" start={0} end={L2} strikeAt={w(0, 'not')} />
      {s1.map((s, k) => <Dot key={k} x={gx(k)} y={gy(k)} color="#9aa3b5" start={s + 12} end={L2 - 4} d={56} />)}
      {[0, 1, 2].map((k) => <RingBox key={k} x={656} y={332 + 96 * k} w={364} h={84} start={w(0, 'each trip') + 14 * k} end={L2 - 4} color={PUR} />)}
      {[0, 1, 2].map((k) => <Label key={k} x={1075} y={338 + 96 * k} start={w(0, 'four') + 14 * k} end={L2 - 4} size={56} weight={900} color={PUR}>4</Label>)}
      <EqSplit x={1200} y={400} size={72} end={L2 - 4} parts={[[T`12 \div 4 =`, w(0, 'so twelve')], [T`3`, w(0, 'three')]]} lastColor={OK} />
      {/* 4 */}
      <Card x={560} y={130} w={1300} h={670} start={L2} end={L3} />
      <TrapHead v="4" start={L2} end={L3} strikeAt={w(1, 'counts')} />
      <Label x={880} y={300} start={cs} end={L3 - 4} size={56} weight={900} color={PUR}>4 corners</Label>
      <Chip x={680} y={390} start={w(1, 'one trip')} end={L3 - 4} color={C.ink} soft size={52}>1 trip</Chip>
      <Label x={680} y={500} center={false} start={w(1, 'colors')} end={L3 - 4} size={48}>start</Label>
      <Dot x={940} y={530} color={GRN} start={w(1, 'colors')} end={L3 - 4} d={52} />
      <Dot x={1010} y={530} color={PUR} start={w(1, 'colors')} end={L3 - 4} d={52} />
      <Dot x={1080} y={530} color={ORG} start={w(1, 'colors')} end={L3 - 4} d={52} />
      <Label x={680} y={590} center={false} start={w(1, 'colors', 0, 6)} end={L3 - 4} size={48}>now</Label>
      <Dot x={940} y={620} color={PUR} start={w(1, 'colors', 0, 6)} end={L3 - 4} d={52} />
      <Dot x={1010} y={620} color={ORG} start={w(1, 'colors', 0, 6)} end={L3 - 4} d={52} />
      <Dot x={1080} y={620} color={GRN} start={w(1, 'colors', 0, 6)} end={L3 - 4} d={52} />
      <Chip x={1180} y={575} start={w(1, "aren't")} end={L3 - 4} color={RED} soft size={56}>not home yet</Chip>
      {/* 2 */}
      <Card x={560} y={130} w={1300} h={670} start={L3} end={L5} />
      <TrapHead v="2" start={L3} end={L5} strikeAt={w(3, "aren't")} />
      <Win from={L3} to={at(scene, 3)}>
        <SpinIcon x={760} y={440} start={w(2, 'full')} end={INF} />
        <SpinIcon x={930} y={440} start={w(2, 'spins')} end={INF} />
        <Label x={845} y={535} start={w(2, 'spins')} size={56} weight={900} color={PUR}>2 spins</Label>
        <Chip x={1120} y={400} start={w(2, 'one trip')} color={C.ink} soft size={52}>1 trip</Chip>
      </Win>
      <Win from={at(scene, 3)} to={L5}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={sector(850, 450, 120, -90, 30)} fill={BLU} opacity={0.5} stroke={BLU} strokeWidth={4} />
        </svg>
        <Label x={880} y={590} start={w(3, 'one hundred twenty')} size={56} weight={900} color={BLU}>120°</Label>
        <Dot x={1190} y={380} color={GRN} start={w(3, 'every color')} d={52} />
        <Dot x={1270} y={380} color={PUR} start={w(3, 'every color')} d={52} />
        <Dot x={1350} y={380} color={ORG} start={w(3, 'every color')} d={52} />
        <Dot x={1190} y={500} color={ORG} start={w(3, 'one place')} d={52} />
        <Dot x={1270} y={500} color={GRN} start={w(3, 'one place')} d={52} />
        <Dot x={1350} y={500} color={PUR} start={w(3, 'one place')} d={52} />
        <Label x={1270} y={570} start={w(3, 'one place')} size={56} weight={900} color={PUR}>1 place</Label>
      </Win>
      {/* 6 */}
      <Card x={560} y={130} w={1300} h={670} start={L5} end={L7} />
      <TrapHead v="6" start={L5} end={L7} strikeAt={w(5, 'six trips')} />
      <EqSplit x={720} y={290} size={80} color={RED} end={L6} parts={[[T`3`, w(4, 'three corners')], [T`\times 2`, w(4, 'two spins')], [T`= 6`, w(4, 'per trip')]]} />
      {steps(0, 1, 6).map((k) => (
        <Dot key={k} x={760 + 160 * k} y={560} color={k === 2 || k === 5 ? OK : '#9aa3b5'} start={k < 3 ? w(5, 'after') + 9 * k : w(5, 'six trips') + 9 * (k - 3)} d={64} />
      ))}
      <Label x={1080} y={605} start={w(5, 'three trips')} size={56} weight={900} color={OK}>3</Label>
      <Label x={1560} y={605} start={w(5, 'six trips', 0, 20)} size={56} weight={900} color={OK}>6</Label>
      <Chip x={1080} y={425} center start={w(5, 'three trips', 0, 8)} color={OK} soft size={52}>home</Chip>
      <Chip x={1560} y={425} center start={w(5, 'second time')} color={OK} soft size={52}>home again</Chip>
    </>
  );
};

// ---------- variant: a square rolls around a triangle ----------
const VarFig: React.FC<{ cx: number; cy: number; s: number; r?: number; arrowP?: number; tickAt?: number; tickOp?: number }> = ({ cx, cy, s, r = 0, arrowP = 0, tickOp = 0 }) => (
  <Fig cx={cx} cy={cy} s={s} ay={424}>
    <Shape p={TRV} fill="rgba(138,145,160,0.14)" dr={0} />
    {r > 0.02 && <SquareShape p={SQV} cols={COLV} dr={12} dash />}
    <SquareShape p={atR(P2, r)} cols={COLV} />
    <CwArrow c={[960, 430]} r={385} a0={-170} a1={100} prog={arrowP} op={arrowP > 0 ? 0.85 : 0} />
    <Tick a={SQV[3]} b={SQV[0]} op={tickOp} />
    <Tick a={TRV[0]} b={TRV[2]} op={tickOp} />
  </Fig>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const same = wf(scene, 0, 'same side');
  const L2 = at(scene, 1);
  const arrow = ease(f, wf(scene, 0, 'clockwise'), 40);
  return (
    <>
      <VarFig cx={520} cy={480} s={0.85} arrowP={arrow} tickOp={ease(f, same, 8)} />
      <Win from={L2} to={INF}>
        <VCard x={940} y={170} w={920} m={[INF, wf(scene, 1, 'full trips'), wf(scene, 1, 'every corner')]} />
      </Win>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={40} y={130} w={1300} />
    <VarFig cx={420} cy={640} s={0.5} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const r = rolls(f, steps(L5 + 2, 10, 12), 10);
  const sA = w(2, 'two hundred seventy'), sB = w(2, 'five hundred forty'), sC = w(2, 'eight hundred ten'), sD = w(2, 'one thousand eighty');
  return (
    <>
      <VarFig cx={380} cy={470} s={0.6} r={r} />
      {/* L1: the corner zoom */}
      <Zoom c={[1330, 385]} R={190} ringAt={4} rlf={w(0, 'three hundred sixty')} ringLabel="360°" ringLabelAt={[1520, 130]} endAt={L2}
        arms={[{ a: 120, color: '#8a91a0' }, { a: 180, color: '#8a91a0' }, { a: 270, color: ORG }]}
        wedges={[
          { a0: 120, a1: 180, color: '#9aa3b5', at: w(0, 'minus sixty', 1, -10), la: w(0, 'minus sixty', 1), label: '60°', lr: 125 },
          { a0: 180, a1: 270, color: BLU, at: w(0, 'minus ninety', 1, -10), la: w(0, 'minus ninety', 1), label: '90°', lr: 105 },
          { a0: 270, a1: 480, color: PUR, at: w(0, 'two hundred ten', 0, -22), la: w(0, 'two hundred ten'), label: '210°', lr: 110 },
        ]} />
      <EqSplit x={1330} y={690} center end={L2} parts={[[T`360`, w(0, 'three hundred sixty')], [T`- 60`, w(0, 'minus sixty', 1)], [T`- 90`, w(0, 'minus ninety', 1)], [T`= 210^\circ`, w(0, 'two hundred ten')]]} />
      {/* L2 */}
      <EqSplit x={900} y={200} end={L3} parts={[[T`3 \times 210 =`, w(1, 'three rolls')], [T`630^\circ`, w(1, 'six hundred thirty')]]} />
      <EqSplit x={900} y={310} end={L3} parts={[[T`630 =`, w(1, 'six hundred thirty', 0, 10)], [T`360`, w(1, 'one full spin')], [T`+ 270`, w(1, 'two hundred seventy')]]} />
      <SpinIcon x={960} y={500} start={w(1, 'full spin')} end={L3} />
      <Label x={1080} y={470} center={false} start={w(1, 'full spin')} end={L3} size={56} weight={900} color={PUR}>1 spin</Label>
      <Win from={w(1, 'plus')} to={L3}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={sector(1560, 500, 105, -90, 180)} fill={BLU} opacity={0.5} stroke={BLU} strokeWidth={4} />
        </svg>
      </Win>
      <Label x={1560} y={640} start={w(1, 'two hundred seventy')} end={L3} size={56} weight={900} color={BLU}>270° extra</Label>
      {/* L3: the dial */}
      <Win from={L3} to={INF}>
        <Dial cx={1130} cy={400} R={180} laps={3} sw={36} flash={sD + 22}
          segs={[[sA, 22, 0, 270, PUR], [sB, 22, 270, 540, ORG], [sC, 22, 540, 810, BLU], [sD, 22, 810, 1080, GRN]]} />
      </Win>
      <Win from={L3} to={L5}>
        <Label x={1500} y={220} start={sA} size={56} weight={900} color={PUR}>270°</Label>
        <Label x={1500} y={300} start={sB} size={56} weight={900} color={ORG}>540°</Label>
        <Label x={1500} y={380} start={sC} size={56} weight={900} color={BLU}>810°</Label>
        <Label x={1500} y={460} start={sD} size={56} weight={900} color={GRN}>1080°</Label>
      </Win>
      {/* L4 */}
      <EqSplit x={880} y={700} parts={[[T`1080 =`, w(3, 'one thousand')], [T`3 \times 360`, w(3, 'three full')]]} />
      <Chip x={1480} y={700} start={w(3, 'number of trips')} end={L5} color={PUR} soft size={56}>trips = ?</Chip>
      {/* L5 */}
      <Win from={L5} to={INF}>
        <Confetti x={1500} y={300} start={end} seed={14} />
      </Win>
      <Chip x={1500} y={300} center start={end} color={OK} size={96}>4 trips</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  return (
    <>
      <Chip x={600} y={330} center start={w(0, 'find')} end={L2} color={PUR} size={60}>turn for 1 trip</Chip>
      <Label x={960} y={325} start={w(0, 'then')} end={L2} size={72} weight={900} color={C.muted}>→</Label>
      <Chip x={1330} y={330} center start={w(0, 'wait')} end={L2} color={GRN} size={60}>wait for whole turns</Chip>
      <Chip x={960} y={200} center start={w(1, 'follow')} end={L3 + 400} color={GRN} size={64}>follow the colors</Chip>
      <Chip x={960} y={340} center start={w(1, 'the first')} end={L3 + 400} color={PUR} soft size={56}>colors repeat every 3</Chip>
      <Chip x={960} y={450} center start={w(1, 'the first', 0, 14)} end={L3 + 400} color={GRN} soft size={56}>corners repeat every 4</Chip>
      <Chip x={960} y={590} center start={w(1, 'both')} end={L3 + 400} color={OK} size={56}>first roll count that fits both</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Grab a coaster and a cracker, and race them around the table. Have fun rolling!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-roll': Roll,
  'sol1-pattern': Pattern,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the square with the triangle on top, three coloured corners, a clockwise arrow and faint ghosts. No numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Back Home', <span key="u" style={{ color: RED }}>Yet?</span>]}>
    <svg width={640} height={640} viewBox="560 110 800 800">
      <SquareShape cols={undefined} />
      <Shape p={P1.pos[1]} cols={COL} dr={20} op={0.28} sw={6} />
      <Shape p={P1.pos[2]} cols={COL} dr={20} op={0.28} sw={6} />
      <Shape p={TRI0} cols={COL} dr={26} wr={60} sw={9} />
      <polygon points={poly(SQP)} fill="none" stroke="#333" strokeWidth={9} strokeLinejoin="round" />
      <CwArrow c={[960, 470]} r={355} a0={-60} a1={92} color={PUR} w={26} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
