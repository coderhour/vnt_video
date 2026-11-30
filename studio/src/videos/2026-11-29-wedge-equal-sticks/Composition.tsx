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

export const SLUG = '2026-11-29-wedge-equal-sticks';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // base angles
const OK = C.green;
const VIO = C.violet; // top angles
const AMB = C.amber;
const RED = C.red;
const GREY = '#aab2c5';
type Pt = [number, number];

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return tok(words).map((w) => {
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

// ---------- geometry ----------
/** Distances OP_k (in stick lengths) of the zigzag in a wedge of `w` degrees. */
const dists = (w: number, n: number) => {
  const a = (w * Math.PI) / 180;
  const rays: Pt[] = [[1, 0], [Math.cos(a), Math.sin(a)]];
  const pts: Pt[] = [[0, 0], [1, 0]];
  const out = [1];
  for (let k = 2; k <= n; k++) {
    const r = rays[(k + 1) % 2];
    const [cx, cy] = pts[k - 1];
    const b = r[0] * cx + r[1] * cy;
    const t = b + Math.sqrt(Math.max(0, b * b - (cx * cx + cy * cy - 1)));
    pts.push([t * r[0], t * r[1]]);
    out.push(t);
  }
  return out;
};
const L = 300;
type Geo = { w: number; P: (k: number) => Pt; ray: (upper: boolean, len: number) => Pt; O: Pt };
/** Screen points of a zigzag drawn at `w` degrees: O at (ox, oy), stick length L*s px. */
const geo = (w: number, ox: number, oy: number, s: number, n: number): Geo => {
  const d = dists(w, n);
  const a = (w * Math.PI) / 180;
  const P = (k: number): Pt => (k === 0 ? [ox, oy] : k % 2 === 1 ? [ox + s * L * d[k - 1], oy] : [ox + s * L * d[k - 1] * Math.cos(a), oy - s * L * d[k - 1] * Math.sin(a)]);
  const ray = (upper: boolean, len: number): Pt => (upper ? [ox + s * len * Math.cos(a), oy - s * len * Math.sin(a)] : [ox + s * len, oy]);
  return { w, P, ray, O: [ox, oy] };
};

// ---------- drawing primitives (all in screen px) ----------
const Sv: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>{children}</svg>
);
const fo = (f: number, end: number) => 1 - ease(f, end - 7, 7);

const Ln: React.FC<{ a: Pt; b: Pt; start: number; end?: number; color?: string; w?: number; dash?: string; dur?: number; op?: number }> = ({ a, b, start, end = INF, color = C.ink, w = 8, dash, dur = 14, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return (
    <Sv>
      <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op * fo(f, end)} />
    </Sv>
  );
};
const Dot: React.FC<{ p: Pt; start: number; end?: number; color?: string; r?: number }> = ({ p, start, end = INF, color = C.ink, r = 11 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <Sv>
      <circle cx={p[0]} cy={p[1]} r={r * Math.min(1.2, pop(f, start))} fill={color} opacity={fo(f, end)} />
    </Sv>
  );
};
const Poly: React.FC<{ pts: Pt[]; start: number; end?: number; color?: string; op?: number }> = ({ pts, start, end = INF, color = GRN, op = 0.16 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <Sv>
      <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} opacity={op * ease(f, start, 10) * fo(f, end)} />
    </Sv>
  );
};
/** Tick marks on stick a-b (equal-length marks). */
const Tk: React.FC<{ a: Pt; b: Pt; start: number; count?: number; pulse?: number; end?: number; green?: number }> = ({ a, b, start, count = 1, pulse = INF, end = INF, green = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
  const pl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 28)));
  const h = 17 + 12 * pl;
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  return (
    <Sv>
      {Array.from({ length: count }, (_, i) => {
        const o = (i - (count - 1) / 2) * 16;
        const cx = mx + ux * o, cy = my + uy * o;
        return <line key={i} x1={cx - nx * h} y1={cy - ny * h} x2={cx + nx * h} y2={cy + ny * h} stroke={pl > 0.05 ? AMB : f >= green ? GRN : C.ink} strokeWidth={6} strokeLinecap="round" opacity={ease(f, start, 8) * fo(f, end)} />;
      })}
    </Sv>
  );
};
/** Angle arc at v between directions toward a and b; label at the bisector (or at arc-mid + off, with a leader). */
const Ang: React.FC<{ v: Pt; a: Pt; b: Pt; r?: number; start: number; end?: number; color?: string; text?: string; textAt?: number; lr?: number; off?: Pt; size?: number; fill?: boolean; pulse?: number; w?: number }> = ({
  v, a, b, r = 80, start, end = INF, color = GRN, text, textAt, lr, off, size = 48, fill = false, pulse = INF, w = 7,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a1 = Math.atan2(a[1] - v[1], a[0] - v[0]);
  const a2 = Math.atan2(b[1] - v[1], b[0] - v[0]);
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const pl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 28)));
  const rr = r * (1 + 0.18 * pl);
  const p1: Pt = [v[0] + rr * Math.cos(a1), v[1] + rr * Math.sin(a1)];
  const p2: Pt = [v[0] + rr * Math.cos(a1 + d), v[1] + rr * Math.sin(a1 + d)];
  const sweep = d > 0 ? 1 : 0;
  const path = `M ${p1[0]} ${p1[1]} A ${rr} ${rr} 0 0 ${sweep} ${p2[0]} ${p2[1]}`;
  const bis = a1 + d / 2;
  const mid: Pt = [v[0] + rr * Math.cos(bis), v[1] + rr * Math.sin(bis)];
  const lab: Pt = off ? [mid[0] + off[0], mid[1] + off[1]] : [v[0] + (lr ?? r + 48) * Math.cos(bis), v[1] + (lr ?? r + 48) * Math.sin(bis)];
  const o = ease(f, start, 10) * fo(f, end);
  const ts = textAt ?? start;
  return (
    <>
      <Sv>
        {fill && <path d={`M ${v[0]} ${v[1]} L ${p1[0]} ${p1[1]} A ${rr} ${rr} 0 0 ${sweep} ${p2[0]} ${p2[1]} Z`} fill={color} opacity={0.3 * o} />}
        <path d={path} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />
        {off && text && f >= ts && <line x1={mid[0]} y1={mid[1]} x2={lab[0]} y2={lab[1] + (off[1] < 0 ? 26 : -26)} stroke={color} strokeWidth={3} opacity={ease(f, ts, 8) * fo(f, end)} />}
      </Sv>
      {text && f >= ts && (
        <div style={{ position: 'absolute', left: lab[0], top: lab[1], transform: `translate(-50%,-50%) scale(${0.85 + 0.15 * ease(f, ts, 8)})`, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', opacity: ease(f, ts, 8) * fo(f, end), textShadow: '0 0 6px #f6f7fb, 0 0 6px #f6f7fb' }}>{text}</div>
      )}
    </>
  );
};

// ---------- text pieces ----------
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * fo(f, end) }}>{children}</div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; ring?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, center = false, soft = false, ring = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * fo(f, end), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900, boxShadow: ring ? `0 0 0 6px ${AMB}` : '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: fo(f, end) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const W = (t: string) => <span>{t}</span>;
/** Window: a group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * fo(f, to) }}>{children}</div>;
};
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Box: React.FC<{ x: number; y: number; start?: number; value?: string; at?: number }> = ({ x, y, value, start = 0, at: a = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 100, height: 84, boxSizing: 'border-box', border: `5px solid ${f >= a ? OK : GREY}`, borderRadius: 16, background: f >= a ? OK : '#fff', color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${f >= a ? pop(f, a) : 1})` }}>
      {f >= a ? value : ''}
    </div>
  );
};

// ---------- the zigzag figure ----------
const LAB_DX: Record<number, number> = { 6: -30, 8: 50 };
const PL: React.FC<{ g: Geo; k: number; start: number; end?: number; color?: string }> = ({ g, k, start, end = INF, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = g.P(k);
  const dx = k === 0 ? -38 : LAB_DX[k] ?? 0;
  const dy = k === 0 ? 34 : k % 2 === 1 ? 46 : -50;
  return (
    <div style={{ position: 'absolute', left: p[0] + dx, top: p[1] + dy, transform: 'translate(-50%,-50%)', opacity: ease(f, start, 8) * fo(f, end), fontSize: 50, fontWeight: 800, color, textShadow: '0 0 6px #f6f7fb, 0 0 6px #f6f7fb' }}>
      {k === 0 ? <span style={{ fontStyle: 'italic' }}>O</span> : <Tex tex={`P_{${k}}`} size={50} color={color} />}
    </div>
  );
};
type ZigP = {
  g: Geo; n: number; R: number; st?: number[]; lab?: number[]; tick?: number[]; sc?: (string | undefined)[]; rays?: number; tint?: number; tkGreen?: number; tkPulse?: number; ghost?: number; ghostEnd?: number; noLabel?: boolean;
};
/** Rays + n sticks (each drawn at st[k-1]), dots, point labels P_k, tick marks. */
const Zig: React.FC<ZigP> = ({ g, n, R, st = [], lab, tick, sc = [], rays = 0, tint = INF, tkGreen = INF, tkPulse = INF, ghost = INF, ghostEnd = INF, noLabel = false }) => {
  const f = useCurrentFrame();
  const ks = Array.from({ length: n }, (_, i) => i + 1);
  const s0 = (k: number) => st[k - 1] ?? 0;
  return (
    <>
      <Ln a={g.O} b={g.ray(false, R)} start={rays} color={GREY} w={6} dur={16} />
      <Ln a={g.O} b={g.ray(true, R)} start={rays} color={GREY} w={6} dur={16} />
      {ks.map((k) => (
        <Ln key={k} a={g.P(k - 1)} b={g.P(k)} start={s0(k)} color={sc[k - 1] ?? C.ink} w={8} dur={14} />
      ))}
      {ghost < INF && <Ln a={g.P(n)} b={geoNext(g, n)} start={ghost} end={ghostEnd} color={VIO} w={8} dash="14 12" dur={14} />}
      <Dot p={g.O} start={0} />
      {ks.map((k) => (
        <Dot key={k} p={g.P(k)} start={s0(k) + 8} color={f >= tint ? (k % 2 === 1 ? GRN : VIO) : C.ink} />
      ))}
      {!noLabel && (
        <>
          <PL g={g} k={0} start={lab?.[0] ?? 0} />
          {ks.map((k) => (
            <PL key={k} g={g} k={k} start={lab?.[k] ?? s0(k) + 8} color={f >= tint ? (k % 2 === 1 ? GRN : VIO) : C.ink} />
          ))}
        </>
      )}
      {ks.map((k) => (
        <Tk key={k} a={g.P(k - 1)} b={g.P(k)} start={tick?.[k - 1] ?? s0(k) + 12} pulse={tkPulse} green={k <= 2 ? tkGreen : INF} />
      ))}
    </>
  );
};
/** Where stick n+1 would end (used for the dashed ghost stick). */
const geoNext = (g: Geo, n: number): Pt => {
  const g2 = geo(g.w, g.O[0], g.O[1], 1, n + 1);
  // scale from stick length: distance between P(n) and P(n-1) on screen = s*L
  const s = Math.hypot(g.P(1)[0] - g.O[0], g.P(1)[1] - g.O[1]) / L;
  return geo(g2.w, g.O[0], g.O[1], s, n + 1).P(n + 1);
};

// ---------- question card and choices ----------
const CH = ['6', '7', '8', '9', '15'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: fo(f, end), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: size * 0.8, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[] }> = ({ x = 940, y = 130, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const X = (t: string) => <Tex tex={t} size={sz} />;
  const mm = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      {mk(mm(0), <>Two rays from {X('O')} form a {X('12^\\circ')} angle.</>)}{' '}
      {mk(mm(1), <>Starting at {X('O')}, Maya draws segments {X('OP_1, P_1P_2, P_2P_3, \\ldots')}, all of the same length.</>)}{' '}
      {mk(mm(2), <>{X('P_1, P_3, P_5, \\ldots')} are on the lower ray, {X('P_2, P_4, \\ldots')} are on the upper ray,</>)}{' '}
      {mk(mm(3), <>and each new point is farther from {X('O')} than the points before it on its ray.</>)}{' '}
      The figure shows the first three segments.{' '}
      {mk(mm(4), <>What is the greatest number of segments she can draw?</>)}
    </div>
  );
};

// ---------- ladder / column on the right ----------
const CX = 1752;
const CY = (k: number) => 122 + k * 82;
const ARX = 1706;
const Lad: React.FC<{ k: number; text: string; start: number; end?: number; color?: string; red?: boolean; ring?: boolean; strikeAt?: number; x?: number }> = ({ k, text, start, end = INF, color = GRN, red = false, ring = false, strikeAt = INF, x = CX }) => (
  <>
    <Chip x={x} y={CY(k)} start={start} end={end} color={red ? RED : color} soft={red} ring={ring}>{text}°</Chip>
    {strikeAt < INF && <Strike x={x} y={CY(k) + 30} w={150} start={strikeAt} end={end} />}
  </>
);
const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};
const Jump: React.FC<{ k: number; text: string; start: number; end?: number; color?: string; x?: number }> = ({ k, text, start, end = INF, color = AMB, x = ARX }) => (
  <Label x={x} y={CY(k) + 46} start={start} end={end} size={48} color={color} weight={900}>{text}</Label>
);

// ---------- figure layouts ----------
const OA: Pt = [520, 800];
const RA = 900; // ray length of the off-scale pre-pause figure (px at s = 1)
const figA = (s: number, ox: number, oy: number) => geo(25, ox, oy, s, 4);
/** Off-scale 12-degree label on figure A. */
const ALab: React.FC<{ g: Geo; s: number; start: number; pulse?: number; text?: string }> = ({ g, s, start, pulse = INF, text = '12°' }) => (
  <Ang v={g.O} a={g.ray(false, 100)} b={g.ray(true, 100)} r={110 * s} start={start} text={text} lr={250 * s} color={VIO} size={56} pulse={pulse} />
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = figA(1, OA[0] - 120, OA[1] - 40);
  const w1 = wf(scene, 0, 'maya');
  const [, , , back, , , wedge] = sq(scene, 0, 'maya bounces equal sticks back and forth inside a twelve-degree');
  const many = wf(scene, 0, 'how many');
  const st = [w1 + 6, back, wedge - 4];
  return (
    <>
      <Zig g={g} n={3} R={RA} st={st} rays={0} tick={[st[0] + 14, st[1] + 14, st[2] + 14]} ghost={many} />
      <ALab g={g} s={1} start={wf(scene, 0, 'twelve-degree')} />
      <Label x={g.P(4)[0] + 8} y={g.P(4)[1] - 110} start={many + 6} size={110} color={VIO} weight={900}>?</Label>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

// ---------- question ----------
const QX = 70, QY = 640, QS = 0.72;
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const s = 1 - (1 - QS) * k;
  const g = figA(s, OA[0] - 120 + (QX - (OA[0] - 120)) * k, 760 + (QY - 760) * k);
  const pulses = [wf(scene, 5, 'six'), wf(scene, 5, 'seven'), wf(scene, 5, 'eight'), wf(scene, 5, 'nine'), wf(scene, 5, 'fifteen')];
  const m = [wf(scene, 1, 'two rays'), wf(scene, 2, 'segments'), wf(scene, 3, 'odd-numbered'), wf(scene, 4, 'each new'), wf(scene, 5, 'greatest')];
  const tint = wf(scene, 3, 'odd-numbered');
  const L5 = wf(scene, 4, 'farther');
  const arrow = (up: boolean) => ({ p1: g.ray(up, 690), p2: g.ray(up, 850) });
  return (
    <>
      <Zig g={g} n={3} R={RA} st={[0, 0, 0]} lab={[0, 0, 0, 0]} tick={[0, 0, 0]} tint={tint} tkPulse={wf(scene, 2, 'all the same')} />
      {/* ghost 4th stick fades out as the figure moves */}
      <Win from={0} to={20}>
        <Ln a={g.P(3)} b={geoNext(g, 3)} start={0} color={VIO} w={8} dash="14 12" dur={1} />
      </Win>
      <ALab g={g} s={s} start={0} pulse={m[0]} />
      {[true, false].map((up) => {
        const { p1, p2 } = arrow(up);
        const dx = p2[0] - p1[0], dy = p2[1] - p1[1];
        const len = Math.hypot(dx, dy);
        const ux = dx / len, uy = dy / len;
        const a1: Pt = [p2[0] - ux * 26 - uy * 14, p2[1] - uy * 26 + ux * 14];
        const a2: Pt = [p2[0] - ux * 26 + uy * 14, p2[1] - uy * 26 - ux * 14];
        return (
          <Win key={String(up)} from={L5}>
            <Sv>
              <path d={`M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} M ${a1[0]} ${a1[1]} L ${p2[0]} ${p2[1]} L ${a2[0]} ${a2[1]}`} stroke={AMB} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </Sv>
          </Win>
        );
      })}
      <QCard w={940} sz={39} m={m} />
      <ChoiceRow x={940} y={750} size={48} start={0} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const g = figA(QS, QX, QY);
  const tri = wf(scene, 0, 'neighbor');
  return (
    <>
      <Poly pts={[g.O, g.P(1), g.P(2)]} start={tri} color={GRN} op={0.22} />
      <Zig g={g} n={3} R={RA} st={[0, 0, 0]} lab={[0, 0, 0, 0]} tick={[0, 0, 0]} tkGreen={tri + 8} />
      <ALab g={g} s={QS} start={0} />
      <Label x={(g.P(0)[0] + g.P(1)[0]) / 2} y={g.P(0)[1] + 70} start={wf(scene, 0, 'sticks')} size={48} color={C.ink}>stick</Label>
      <Chip x={60} y={150} start={wf(scene, 1, 'our goal')} color={GRN} size={48}>Greatest number of sticks?</Chip>
      <Label x={QX + 60} y={g.P(0)[1] + 120} start={wf(scene, 1, 'not drawn')} size={48} color={C.muted} center={false}>not drawn to scale</Label>
      <QCard w={940} sz={39} />
      <ChoiceRow x={940} y={750} size={48} />
    </>
  );
};

// ---------- pause ----------
const Pause: SceneComponent = ({ scene }) => {
  const g = figA(0.55, 70, 700);
  return (
    <>
      <Zig g={g} n={3} R={RA} st={[0, 0, 0]} lab={[0, 0, 0, 0]} tick={[0, 0, 0]} />
      <ALab g={g} s={0.55} start={0} />
      <Label x={70} y={795} start={0} size={48} color={C.muted} center={false}>not drawn to scale</Label>
      <QCard w={940} sz={39} />
      <ChoiceRow x={940} y={750} size={48} />
      <div style={{ position: 'absolute', inset: 0, transformOrigin: '480px 120px', transform: 'translate(0px, 0px) scale(0.66)' }}>
        <Countdown scene={scene} seconds={5} x={480} y={450} tick={TICK} />
      </div>
    </>
  );
};

// ---------- solution figure B (true 12 degrees) ----------
const OB: Pt = [160, 730];
const RB = 1470;
const gB = geo(12, OB[0], OB[1], 1, 8);
const gBt = (k: number, off: Pt = [0, 0]): Pt => [gB.P(k)[0] + off[0], gB.P(k)[1] + off[1]];
void gBt;

const Sol1First: SceneComponent = ({ scene }) => {
  const g = gB;
  const [tw, , , , trw] = [wf(scene, 2, 'triangle'), 0, 0, 0, 0];
  void trw;
  const t12 = wf(scene, 2, 'twelve');
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const [e180, e12a, e12b, e156] = [wf(scene, 3, 'eighty'), wf(scene, 3, 'minus twelve'), wf(scene, 3, 'minus twelve', 0, 0, 1), wf(scene, 3, 'fifty-six')];
  const [f180, f156, f24] = [wf(scene, 4, 'eighty'), wf(scene, 4, 'fifty-six'), wf(scene, 4, 'twenty-four')];
  return (
    <>
      <Poly pts={[g.O, g.P(1), g.P(2)]} start={tw} end={L4} color={GRN} op={0.2} />
      <Zig g={g} n={3} R={RB} st={[0, 6, 12]} lab={[0, 0, 0, 0]} tick={[18, 18, 18]} rays={0} />
      {/* rule card */}
      <Chip x={60} y={130} start={wf(scene, 1, 'key fact')} color={GRN} soft size={48}>
        <svg width={86} height={64} viewBox="0 0 86 64">
          <polygon points="8,58 78,58 43,8" fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
          <path d="M 24 58 A 16 16 0 0 0 16 44" fill="none" stroke={GRN} strokeWidth={5} />
          <path d="M 62 58 A 16 16 0 0 1 70 44" fill="none" stroke={GRN} strokeWidth={5} />
        </svg>
        2 equal sides → 2 equal base angles
      </Chip>
      {/* L3: base angles 12 */}
      <Ang v={g.O} a={g.P(1)} b={g.P(2)} r={90} start={wf(scene, 2, 'twelve')} text="12°" textAt={t12} off={[10, 82]} color={GRN} />
      <Ang v={g.P(2)} a={g.O} b={g.P(1)} r={100} start={wf(scene, 2, 'matches')} text="12°" textAt={t12 + 12} off={[-20, -110]} color={GRN} />
      {/* L4: top angle 156 */}
      <Ang v={g.P(1)} a={g.O} b={g.P(2)} r={70} start={wf(scene, 3, 'top')} text="156°" textAt={e156} lr={150} color={VIO} />
      <EqSplit x={100} y={225} parts={[[T`180`, e180], [T`\mathbin{-}\, 12`, e12a], [T`\mathbin{-}\, 12`, e12b], [T`= 156`, e156]]} lastColor={VIO} />
      {/* L5: straight line, 24 */}
      <Win from={wf(scene, 4, 'straight')} to={INF}>
        <Sv>
          <line x1={g.O[0]} y1={g.O[1]} x2={g.P(3)[0]} y2={g.P(3)[1]} stroke={AMB} strokeWidth={14} strokeLinecap="round" opacity={0.35} />
        </Sv>
      </Win>
      <Ang v={g.P(1)} a={g.P(2)} b={g.P(3)} r={100} start={wf(scene, 4, 'past')} text="24°" textAt={f24} lr={175} color={GRN} />
      <EqSplit x={100} y={325} parts={[[T`180`, f180], [T`\mathbin{-}\, 156`, f156], [T`= 24`, f24]]} lastColor={GRN} />
      <div style={{ display: 'none' }}>{L5}</div>
    </>
  );
};

const Sol1Second: SceneComponent = ({ scene }) => {
  const g = gB;
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const tri = wf(scene, 0, 'triangle');
  const [s2, s3] = [wf(scene, 0, 'sticks two and three', 1), wf(scene, 0, 'sticks two and three', 3)];
  const t24b = wf(scene, 0, 'other');
  const [h180, h24a, h24b, h132] = [wf(scene, 1, 'eighty'), wf(scene, 1, 'minus twenty-four'), wf(scene, 1, 'minus twenty-four', 0, 0, 1), wf(scene, 1, 'thirty-two')];
  const stand = wf(scene, 2, 'look');
  const [b12, b132, bnext] = [wf(scene, 2, 'twelve'), wf(scene, 2, 'thirty-two'), wf(scene, 2, 'next')];
  const [j12, j132, j144] = [wf(scene, 3, 'twelve'), wf(scene, 3, 'thirty-two'), wf(scene, 3, 'forty-four')];
  const [k180, k36] = [wf(scene, 3, 'eighty'), wf(scene, 3, 'thirty-six')];
  // bubble (schematic, the top ray drawn horizontal)
  const BC: Pt = [1330, 300];
  const dirDeg = (d: number, r: number): Pt => [BC[0] + r * Math.cos((d * Math.PI) / 180), BC[1] + r * Math.sin((d * Math.PI) / 180)];
  const left = dirDeg(180, 190), right = dirDeg(0, 190);
  const p1d = dirDeg(168, 190), p3d = dirDeg(36, 190);
  const bo = ease(f, stand, 12);
  return (
    <>
      <Poly pts={[g.P(1), g.P(2), g.P(3)]} start={tri} end={L3} color={GRN} op={0.2} />
      <Zig g={g} n={3} R={RB} st={[0, 0, 0]} lab={[0, 0, 0, 0]} tick={[0, 0, 0]} />
      <Ang v={g.P(1)} a={g.P(2)} b={g.P(3)} r={100} start={0} text="24°" lr={175} color={GRN} />
      <Ang v={g.P(3)} a={g.P(2)} b={g.P(1)} r={100} start={t24b} text="24°" lr={175} color={GRN} />
      <Label x={(g.P(1)[0] + g.P(2)[0]) / 2 - 40} y={(g.P(1)[1] + g.P(2)[1]) / 2 - 60} start={s2} end={L2} size={48} color={C.ink}>2</Label>
      <Label x={(g.P(2)[0] + g.P(3)[0]) / 2 + 40} y={(g.P(2)[1] + g.P(3)[1]) / 2 - 60} start={s3} end={L2} size={48} color={C.ink}>3</Label>
      <Ang v={g.P(2)} a={g.P(1)} b={g.P(3)} r={70} start={wf(scene, 1, 'top')} text="132°" textAt={h132} lr={100} color={VIO} />
      <EqSplit x={100} y={225} parts={[[T`180`, h180], [T`\mathbin{-}\, 24`, h24a], [T`\mathbin{-}\, 24`, h24b], [T`= 132`, h132]]} lastColor={VIO} end={INF} />
      {/* L3-L4 : zoom bubble at P2 */}
      {f >= stand && (
        <div style={{ position: 'absolute', left: BC[0] - 250, top: BC[1] - 190, width: 500, height: 380, boxSizing: 'border-box', borderRadius: 36, background: '#fff', border: `5px solid ${C.line}`, boxShadow: '0 8px 28px rgba(30,40,80,0.12)', opacity: bo }} />
      )}
      <Win from={stand}>
        <Sv>
          <line x1={BC[0] - 220} y1={BC[1]} x2={BC[0] + 220} y2={BC[1]} stroke={GREY} strokeWidth={6} strokeLinecap="round" />
          <line x1={BC[0]} y1={BC[1]} x2={p1d[0] + (BC[0] - p1d[0]) * 0.2} y2={p1d[1] + (BC[1] - p1d[1]) * 0.2} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
          <line x1={BC[0]} y1={BC[1]} x2={p3d[0] + (BC[0] - p3d[0]) * 0.2} y2={p3d[1] + (BC[1] - p3d[1]) * 0.2} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
          <circle cx={BC[0]} cy={BC[1]} r={10} fill={C.ink} />
        </Sv>
        <Label x={BC[0]} y={BC[1] - 72} start={stand} size={48}>
          <Tex tex="P_2" size={48} />
        </Label>
        <Label x={BC[0] - 212} y={BC[1] - 74} start={stand} size={48} color={C.muted}>O</Label>
      </Win>
      <Ang v={BC} a={left} b={p1d} r={120} start={b12} text="12°" textAt={b12} off={[-5, -100]} color={GRN} />
      <Ang v={BC} a={p1d} b={p3d} r={64} start={b132} text="132°" textAt={b132} lr={105} color={VIO} />
      <Ang v={BC} a={p3d} b={right} r={90} start={bnext} text={f >= k36 ? '36°' : '?'} textAt={bnext} lr={150} color={f >= k36 ? GRN : AMB} />
      {/* stick 4: dashed, then solid */}
      <Ln a={g.P(3)} b={g.P(4)} start={stand} end={k36} color={C.ink} w={8} dash="14 10" dur={14} />
      <Ln a={g.P(3)} b={g.P(4)} start={k36} color={C.ink} w={8} dur={10} />
      <Dot p={g.P(4)} start={k36 + 8} />
      <Win from={k36}>
        <div style={{ display: 'none' }} />
      </Win>
      <Ang v={g.P(4)} a={g.P(2)} b={g.P(3)} r={100} start={k36 + 10} text="36°" lr={175} color={GRN} />
      {/* L4 rows */}
      <EqSplit x={100} y={325} parts={[[T`12 + 132`, j12], [T`= 144`, j144]]} />
      <EqSplit x={100} y={415} parts={[[T`180 - 144`, k180], [T`= 36`, k36]]} lastColor={GRN} />
      <div style={{ display: 'none' }}>{j132}</div>
    </>
  );
};

const ladderVals = [12, 24, 36, 48, 60, 72, 84];
const Sol1Pattern: SceneComponent = ({ scene }) => {
  const g = gB;
  const [c12, c24, c36] = sq(scene, 0, 'twelve twenty-four thirty-six');
  const by12 = wf(scene, 0, 'wedge');
  const [c48, c60, c72, c84] = sq(scene, 1, 'forty-eight sixty seventy-two eighty-four');
  const st = [0, 0, 0, 0, c48 - 12, c60 - 12, c72 - 12, c84 - 12];
  return (
    <>
      <Zig g={g} n={8} R={RB} st={st} lab={[0, 0, 0, 0, 0, INF, INF, INF, INF]} tick={[0, 0, 0]} />
      {[c12, c24, c36, c48, c60, c72, c84].map((s, k) => (
        <Lad key={k} k={k} text={String(ladderVals[k])} start={s} />
      ))}
      {[0, 1].map((k) => <Jump key={k} k={k} text="+12" start={by12 + k * 8} />)}
      {[2, 3, 4, 5].map((k) => <Jump key={k} k={k} text="+12" start={[c48, c60, c72, c84][k - 2]} />)}
      <Ln a={g.P(4)} b={g.P(5)} start={c48 - 12} color={GRN} w={8} end={c48 + 24} />
    </>
  );
};

const Sol1Stop: SceneComponent = ({ scene }) => {
  const g = gB;
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const c96 = wf(scene, 0, 'ninety-six');
  const sk = wf(scene, 1, 'no triangle');
  const [g96, g192, g180] = [wf(scene, 1, 'ninety-six'), wf(scene, 1, 'ninety-two'), wf(scene, 1, 'eighty')];
  const closer = wf(scene, 2, 'closer');
  const stop = wf(scene, 2, 'stops');
  const seven = wf(scene, 3, 'seven');
  const [first, each] = [wf(scene, 4, 'first stick'), wf(scene, 4, 'each triangle')];
  const [oneP, sevenW] = [wf(scene, 4, 'one plus seven'), wf(scene, 4, 'one plus seven', 2)];
  const eight = wf(scene, 5, 'eight');
  const end = lineEnd(scene, 5);
  // would-be triangle sketch
  const SB: Pt = [1030, 400], SE: Pt = [1430, 400];
  const up = (a: Pt, sgn: number): Pt => [a[0] + sgn * 120 * Math.sin((6 * Math.PI) / 180), a[1] - 120 * Math.cos((6 * Math.PI) / 180)];
  const Q: Pt = [g.O[0] + L * 4.574, g.O[1]];
  const flash = (k: number, from: number) => (
    <Ln key={k} a={g.P(k - 1)} b={g.P(k)} start={from} end={from + 12} color={AMB} w={14} dur={4} />
  );
  const flashes = [2, 3, 4, 5, 6, 7, 8].map((k, i) => flash(k, each + 6 + i * 7));
  return (
    <>
      <Zig g={g} n={8} R={RB} st={[0, 0, 0, 0, 0, 0, 0, 0]} lab={[0, 0, 0, 0, 0, eight, eight, eight, eight]} tick={[0, 0, 0]} />
      {ladderVals.map((v, k) => <Lad key={k} k={k} text={String(v)} start={0} ring={f >= seven && f < L5} />)}
      {[0, 1, 2, 3, 4, 5].map((k) => <Jump key={k} k={k} text="+12" start={0} />)}
      <Jump k={6} text="+12" start={c96} />
      <Lad k={7} text="96" start={c96} red strikeAt={sk} />
      {/* L2: the would-be triangle */}
      <Win from={sk} to={L3}>
        <Sv>
          <line x1={SB[0]} y1={SB[1]} x2={SE[0]} y2={SE[1]} stroke={RED} strokeWidth={8} strokeLinecap="round" />
          <line x1={SB[0]} y1={SB[1]} x2={up(SB, -1)[0]} y2={up(SB, -1)[1]} stroke={RED} strokeWidth={8} strokeLinecap="round" strokeDasharray="12 10" />
          <line x1={SE[0]} y1={SE[1]} x2={up(SE, 1)[0]} y2={up(SE, 1)[1]} stroke={RED} strokeWidth={8} strokeLinecap="round" strokeDasharray="12 10" />
        </Sv>
        <Ang v={SB} a={SE} b={up(SB, -1)} r={60} start={g96} text="96°" lr={105} color={RED} />
        <Ang v={SE} a={SB} b={up(SE, 1)} r={60} start={g96} text="96°" lr={105} color={RED} />
      </Win>
      <EqSplit x={100} y={235} parts={[[T`96 + 96`, wf(scene, 1, 'together')], [T`= 192`, g192], [T`> 180`, g180]]} color={RED} end={L3} />
      {/* L3 */}
      <Win from={closer - 16}>
        <Sv>
          <path d={`M ${gB.P(8)[0] + L * Math.sin((50 * Math.PI) / 180) * -1} ${gB.P(8)[1] + L * Math.cos((50 * Math.PI) / 180)} A ${L} ${L} 0 0 0 ${gB.P(8)[0] + L * Math.sin((50 * Math.PI) / 180)} ${gB.P(8)[1] + L * Math.cos((50 * Math.PI) / 180)}`} fill="none" stroke="none" />
          <path d={`M ${gB.P(8)[0] + L * Math.cos((124 * Math.PI) / 180)} ${gB.P(8)[1] + L * Math.sin((124 * Math.PI) / 180)} A ${L} ${L} 0 0 0 ${gB.P(8)[0] + L * Math.cos((76 * Math.PI) / 180)} ${gB.P(8)[1] + L * Math.sin((76 * Math.PI) / 180)}`} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="12 10" strokeLinecap="round" />
        </Sv>
      </Win>
      <Label x={Q[0]} y={Q[1] - 70} start={closer} size={64} color={RED} weight={900}>✗</Label>
      <Label x={Q[0] - 20} y={Q[1] + 76} start={closer} size={48} color={RED}>closer to O</Label>
      <Chip x={1000} y={140} start={stop} end={L4} color={RED} size={54}>the zigzag stops</Chip>
      {/* L4 */}
      <Chip x={1000} y={140} start={seven} end={L5} color={GRN} soft size={54}>7 triangles</Chip>
      {/* L5 */}
      <Ln a={g.P(0)} b={g.P(1)} start={first} end={first + 18} color={AMB} w={14} dur={4} />
      {flashes}
      <EqSplit x={100} y={235} parts={[[T`1 +`, oneP], [T`7`, sevenW], [T`=`, sevenW + 6]]} end={INF} />
      <Box x={440} y={228} start={sevenW + 6} at={eight} value="8" />
      {/* L6 */}
      <Win from={eight}>
        <ChoiceRow x={100} y={130} size={48} greenAt={eight} />
      </Win>
      <Confetti x={1000} y={290} start={end} seed={4} />
      <Badge x={1000} y={290} value="8" start={eight} />
      <Label x={1000} y={430} start={eight + 8} size={60} color={OK} weight={900}>sticks</Label>
      <Chime start={end} />
      <div style={{ display: 'none' }}>{L6}{L2}</div>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const g = gB;
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const [tw, e180, t2] = [wf(scene, 1, 'top'), wf(scene, 1, 'eighty'), wf(scene, 1, 'two')];
  const c156 = wf(scene, 1, 'fifty-six');
  const [p12, p24] = [wf(scene, 2, 'by twelve'), wf(scene, 2, 'twenty-four')];
  const cs = sq(scene, 3, 'fifty-six thirty-two eight eighty-four sixty thirty-six twelve');
  const tops = [156, 132, 108, 84, 60, 36, 12];
  const [n12, n24, nless, neighth] = [wf(scene, 4, 'twelve'), wf(scene, 4, 'twenty-four'), wf(scene, 4, 'less'), wf(scene, 4, 'eighth')];
  const [s7a, s7b, s8] = [wf(scene, 5, 'seven'), wf(scene, 5, 'seven', 0, 0, 1), wf(scene, 5, 'eight')];
  const pulseAt = wf(scene, 0, 'top angle');
  return (
    <>
      <Zig g={g} n={8} R={RB} st={[0, 0, 0, 0, 0, 0, 0, 0]} lab={[0, 0, 0, 0, 0, 0, 0, 0, 0]} tick={[0, 0, 0]} />
      {/* top-angle arcs at P1..P7 */}
      {[1, 2, 3, 4, 5, 6, 7].map((k) => (
        <Ang key={k} v={g.P(k)} a={g.P(k - 1)} b={g.P(k + 1)} r={k >= 5 ? 56 : 66} start={pulseAt + (k - 1) * 6} end={cs[0] - 1 < 0 ? INF : INF} color={VIO} fill={f >= (k === 1 ? cs[0] : cs[k - 1])} pulse={pulseAt + (k - 1) * 6 + 6} />
      ))}
      <EqSplit x={100} y={225} parts={[[T`\text{top} = `, tw], [T`180`, e180], [T`\mathbin{-}\, 2 \times \text{base}`, t2]]} />
      {tops.map((v, k) => (
        <Lad key={k} k={k} text={String(v)} start={k === 0 ? c156 : cs[k]} color={VIO} />
      ))}
      {/* L3 */}
      <Win from={p12} to={L5}>
        <Chip x={100} y={330} start={p12} color={GRN} size={50}>base +12 each</Chip>
        <Chip x={680} y={330} start={p24} color={VIO} size={50}>top −24 each</Chip>
      </Win>
      {[0, 1, 2, 3, 4, 5].map((k) => <Jump key={k} k={k} text="−24" start={cs[k + 1]} color={VIO} />)}
      {/* L5 */}
      <EqSplit x={100} y={330} parts={[[T`12`, n12], [T`\mathbin{-}\, 24`, n24], [T`= -12 < 0`, nless]]} color={RED} end={L6} />
      <Chip x={100} y={420} start={neighth} end={L6} color={RED} soft size={52}>✗ 8th triangle</Chip>
      {/* L6 */}
      <Win from={s7a} to={L7}>
        <EqSplit x={100} y={330} parts={[[T`7`, s7a], [W('top angles →'), s7a + 6], [T`7`, s7b], [W('triangles →'), s7b + 6], [T`8`, s8], [W('sticks'), s8 + 4]]} size={64} />
      </Win>
      {/* L7 */}
      <Chip x={100} y={330} start={wf(scene, 6, 'fast')} color={VIO} soft size={54}>a fast count: top angle &gt; 0</Chip>
      <Label x={100} y={420} start={wf(scene, 6, 'when')} size={48} color={C.muted} center={false}>When to use it</Label>
      <div style={{ display: 'none' }}>{L3}{L4}</div>
    </>
  );
};

// ---------- traps ----------
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; dim?: number }> = ({ x, y, w, h, start, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * dim }} />;
};
const Traps: SceneComponent = ({ scene }) => {
  const g = geo(12, 100, 730, 0.8, 8);
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const dimOf = (own: number, until: number) => (f >= until ? 0.35 : 1) * (f >= own ? 1 : 0);
  const head = (letter: string, val: string, start: number, until: number, x: number) => (
    <Chip x={x} y={130} start={start} color={RED} soft size={52}>
      <span style={{ opacity: f >= until ? 0.4 : 1 }}>{letter} · {val}</span>
    </Chip>
  );
  // E: lines 0-1
  const [e180, e12] = [wf(scene, 0, 'eighty'), wf(scene, 0, 'twelve')];
  const e15 = e12;
  const [m15, m12, m180] = [wf(scene, 1, 'fifteen'), wf(scene, 1, 'twelve'), wf(scene, 1, 'eighty')];
  const u90 = wf(scene, 1, 'ninety');
  // B: lines 2-3
  const tri = wf(scene, 2, 'triangles');
  const [b90, b12, b75, b7, b1] = [wf(scene, 3, 'ninety'), wf(scene, 3, 'twelve'), wf(scene, 3, 'seven and a half'), wf(scene, 3, 'seven triangles'), wf(scene, 3, 'one more')];
  // D: line 4
  const pts9 = wf(scene, 4, 'point o', 1);
  const dEnd = wf(scene, 4, 'eight');
  const dw = Array.from({ length: 9 }, (_, k) => pts9 + Math.round(((dEnd - pts9) * k) / 8));
  // A: line 5
  const [a12, a84] = [wf(scene, 5, 'twelve', 0, 0, 1), wf(scene, 5, 'eighty-four')];
  const sixj = wf(scene, 5, 'six jumps');
  const sevenT = wf(scene, 5, 'seven triangles');
  const chipX = (k: number) => 100 + k * 235;
  const jumpSt = (k: number) => a12 + Math.round(((sixj - a12) * (k + 1)) / 7);
  const chipSt = (k: number) => a12 + Math.round(((sixj - a12) * k) / 7);
  return (
    <>
      {head('E', '15', L[0], L[2], 60)}
      {head('B', '7', L[2], L[4], 400)}
      {head('D', '9', L[4], L[5], 700)}
      {head('A', '6', L[5], L[6], 1000)}
      {/* E */}
      <Win from={L[0]} to={L[2]}>
        <Card x={60} y={230} w={1250} h={500} start={L[0]} />
        <EqSplit x={110} y={270} parts={[[T`180 \div 12`, e180], [T`= 15`, e15]]} size={64} />
        <EqSplit x={110} y={380} parts={[[T`15 \times 12 = 180`, m15]]} size={64} />
        <Chip x={720} y={385} start={m12} color={RED} soft size={48}>base angle</Chip>
        <Label x={110} y={500} start={m180 + 8} size={48} color={RED} weight={900} center={false}>a 180° base angle: impossible</Label>
        <Label x={110} y={580} start={u90} size={52} color={OK} weight={900} center={false}>each base angle &lt; 90</Label>
        <Label x={110} y={650} start={u90 + 14} size={48} color={OK} weight={800} center={false}>(they come in pairs)</Label>
      </Win>
      {/* B */}
      <Win from={L[2]} to={L[4]}>
        <Card x={60} y={230} w={1250} h={500} start={L[2]} />
        <Label x={110} y={270} start={tri} size={56} color={C.ink} weight={900} center={false}>counted triangles</Label>
        <EqSplit x={110} y={370} parts={[[T`90 \div 12`, b90], [T`= 7\tfrac{1}{2}`, b75]]} size={64} />
        <Chip x={110} y={480} start={b7} color={OK} soft size={52}>7 triangles ✓</Chip>
        <Chip x={640} y={480} start={b1} color={VIO} soft size={52}>+ 1 first stick</Chip>
        <div style={{ display: 'none' }}>{b12}</div>
      </Win>
      {/* D: figure B points 1-9 */}
      <Win from={L[4]} to={L[5]}>
        <Card x={60} y={225} w={1250} h={130} start={L[4]} />
        <Zig g={g} n={8} R={RB} st={[0, 0, 0, 0, 0, 0, 0, 0]} lab={[INF, INF, INF, INF, INF, INF, INF, INF, INF]} tick={[INF, INF, INF, INF, INF, INF, INF, INF]} />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => (
          <Chip key={k} x={g.P(k)[0] - 34} y={g.P(k)[1] + (k % 2 === 1 || k === 0 ? 22 : -88)} start={dw[k] ?? pts9} color={VIO} size={48}>{k + 1}</Chip>
        ))}
        <Label x={110} y={248} start={wf(scene, 4, 'points')} size={56} weight={900} center={false}>9 points, 8 sticks</Label>
      </Win>
      {/* A: ladder with jumps */}
      <Win from={L[5]} to={L[6]}>
        <Card x={60} y={230} w={1800} h={520} start={L[5]} />
        {ladderVals.map((v, k) => (
          <Chip key={k} x={chipX(k)} y={520} start={chipSt(k)} color={GRN} size={50}>{v}°</Chip>
        ))}
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <Label key={k} x={chipX(k) + 160} y={430} start={jumpSt(k)} size={50} color={AMB} weight={900}>+12 ({k + 1})</Label>
        ))}
        <Label x={110} y={270} start={sixj} size={56} weight={900} center={false}>6 jumps, but 7 triangles</Label>
        <div style={{ display: 'none' }}>{a84}{sevenT}</div>
      </Win>
      {/* habit */}
      <Win from={L[6]}>
        <Card x={160} y={300} w={1600} h={330} start={L[6]} />
        <Label x={960} y={380} start={L[6] + 6} size={72} weight={900}>Before each new stick:</Label>
        <Label x={960} y={480} start={L[6] + 20} size={72} weight={900} color={GRN}>can its triangle exist?</Label>
      </Win>
      <div style={{ display: 'none' }}>{dimOf(0, 0)}{m12}</div>
    </>
  );
};

// ---------- variant ----------
const OV: Pt = [200, 690];
const figC = () => geo(35, OV[0], OV[1], 1, 3);
const VCard: React.FC<{ start: number; y?: number }> = ({ start, y = 330 }) => (
  <Chip x={1000} y={y} start={start} color={VIO} size={60}>Greatest number of sticks?</Chip>
);
const Variant: SceneComponent = ({ scene }) => {
  const g = figC();
  const t20 = wf(scene, 0, 'twenty-degree');
  return (
    <>
      <Zig g={g} n={3} R={620} st={[0, 0, 0]} lab={[0, 0, 0, 0]} tick={[0, 0, 0]} />
      <Ang v={g.O} a={g.ray(false, 100)} b={g.ray(true, 100)} r={120} start={0} text="20°" lr={230} color={VIO} size={60} pulse={t20} />
      <Label x={420} y={790} start={wf(scene, 1, 'equal')} size={48} color={C.muted} center={false}>not drawn to scale</Label>
      <VCard start={wf(scene, 1, 'greatest')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const g = figC();
  return (
    <>
      <Zig g={g} n={3} R={620} st={[0, 0, 0]} lab={[0, 0, 0, 0]} tick={[0, 0, 0]} />
      <Ang v={g.O} a={g.ray(false, 100)} b={g.ray(true, 100)} r={120} start={0} text="20°" lr={230} color={VIO} size={60} />
      <Label x={420} y={790} start={0} size={48} color={C.muted} center={false}>not drawn to scale</Label>
      <VCard start={0} y={190} />
      <Countdown scene={scene} seconds={5} x={1450} y={620} tick={TICK} />
    </>
  );
};
const gD = geo(20, 200, 740, 1, 5);
const VarAnswer: SceneComponent = ({ scene }) => {
  const g = gD;
  const t = sq(scene, 0, 'twenty twenty forty sixty eighty');
  const [c20, c40, c60, c80] = [t[1], t[2], t[3], t[4]];
  const hundred = wf(scene, 0, 'hundred');
  const big = wf(scene, 0, 'big');
  const four = wf(scene, 1, 'four');
  const [oneW] = [wf(scene, 1, 'first')];
  const five = wf(scene, 2, 'five');
  const end = lineEnd(scene, 2);
  const X = 1480;
  return (
    <>
      <Zig g={g} n={5} R={1050} st={[0, c20 - 12, c40 - 12, c60 - 12, c80 - 12]} lab={[0, 0, c20, c40, five, five]} tick={[0, 0, 0]} />
      {[c20, c40, c60, c80].map((s, k) => <Lad key={k} k={k} text={String([20, 40, 60, 80][k])} start={s} x={X} />)}
      {[0, 1, 2].map((k) => <Jump key={k} k={k} text="+20" start={[c40, c60, c80][k]} x={X - 54} />)}
      <Jump k={3} text="+20" start={hundred} x={X - 54} />
      <Lad k={4} text="100" start={hundred} x={X} red strikeAt={hundred + 14} />
      <Label x={X + 78} y={CY(4) + 90} start={big} size={48} color={RED} weight={900}>too big</Label>
      <Chip x={100} y={150} start={four} color={GRN} soft size={56}>4 triangles</Chip>
      <EqSplit x={100} y={260} parts={[[T`1 +`, oneW], [T`4`, four + 6], [T`=`, four + 10]]} />
      <Box x={410} y={253} start={four + 10} at={five} value="5" />
      <Badge x={850} y={250} value="5" start={five} />
      <Label x={850} y={385} start={five + 8} size={60} color={OK} weight={900}>sticks</Label>
      <Confetti x={850} y={250} start={end} seed={6} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const f = useCurrentFrame();
  const s1 = wf(scene, 0, 'every new');
  const s2 = wf(scene, 1, 'keep going');
  return (
    <>
      <Win from={s1 - 10} to={L2}>
        <Chip x={960} y={270} center start={s1 - 6} color={GRN} soft size={64}>each base angle = the last one + the wedge angle</Chip>
        <Sv>
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={760 + i * 80} y={620 - 50 - i * 40} width={56} height={50 + i * 40} rx={10} fill={GRN} opacity={ease(f, s1 + 10 + i * 6, 8)} />
          ))}
        </Sv>
        <Label x={960} y={650} start={s1 + 30} size={50} color={C.muted}>Equal-stick zigzag</Label>
      </Win>
      <Win from={s2 - 10} to={L3 + 400}>
        <Chip x={960} y={250} center start={s2 - 6} color={GRN} soft size={64}>keep going while base angles &lt; 90</Chip>
        <Chip x={960} y={400} center start={wf(scene, 1, 'count')} color={VIO} soft size={64}>sticks = triangles + 1</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Watch where they stop!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-first': Sol1First,
  'sol1-second': Sol1Second,
  'sol1-pattern': Sol1Pattern,
  'sol1-stop': Sol1Stop,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale 25-degree zigzag, three sticks and a dashed ghost with "?". Never the answer.
export const Thumb: React.FC = () => {
  const s = 0.8;
  const g = geo(25, 10, 580, s, 4);
  const P = g.P;
  const ticks = [1, 2, 3].map((k) => {
    const a = P(k - 1), b = P(k);
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy);
    const nx = -dy / len, ny = dx / len;
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    return <line key={k} x1={mx - nx * 20} y1={my - ny * 20} x2={mx + nx * 20} y2={my + ny * 20} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />;
  });
  const q = P(4);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Count Every', <span key="u" style={{ color: RED }}>Bounce?</span>]}>
      <svg width={700} height={620} viewBox="0 0 700 620" style={{ overflow: 'visible' }}>
        <g transform="translate(0,-40)">
          <line x1={g.O[0]} y1={g.O[1]} x2={g.ray(false, 780)[0]} y2={g.ray(false, 780)[1]} stroke={GREY} strokeWidth={9} strokeLinecap="round" />
          <line x1={g.O[0]} y1={g.O[1]} x2={g.ray(true, 780)[0]} y2={g.ray(true, 780)[1]} stroke={GREY} strokeWidth={9} strokeLinecap="round" />
          {[1, 2, 3].map((k) => (
            <line key={k} x1={P(k - 1)[0]} y1={P(k - 1)[1]} x2={P(k)[0]} y2={P(k)[1]} stroke={C.ink} strokeWidth={13} strokeLinecap="round" />
          ))}
          <line x1={P(3)[0]} y1={P(3)[1]} x2={q[0]} y2={q[1]} stroke={VIO} strokeWidth={13} strokeLinecap="round" strokeDasharray="20 18" />
          {ticks}
          {[0, 1, 2, 3].map((k) => <circle key={k} cx={P(k)[0]} cy={P(k)[1]} r={15} fill={C.ink} />)}
          <text x={q[0] + 6} y={q[1] - 36} fontSize={150} fontWeight={900} fill={VIO} textAnchor="middle" fontFamily="inherit">?</text>
          <path d={`M ${g.ray(false, 110)[0]} ${g.ray(false, 110)[1]} A 110 110 0 0 0 ${g.ray(true, 110)[0]} ${g.ray(true, 110)[1]}`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" />
          <text x={g.O[0] + 10} y={g.O[1] - 95} fontSize={78} fontWeight={900} fill={VIO} fontFamily="inherit">12°</text>
        </g>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
