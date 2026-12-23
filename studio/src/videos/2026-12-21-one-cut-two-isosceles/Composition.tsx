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

export const SLUG = '2026-12-21-one-cut-two-isosceles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet;
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const TEAL = C.primary;
const INK = C.ink;
const PUR = 'rgba(123, 97, 255, 0.38)';
const PUR2 = 'rgba(84, 52, 220, 0.46)';
const REDF = 'rgba(239, 67, 67, 0.42)';
const DEEP = '#4b32c3';
const RAD = Math.PI / 180;

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
const FLAT = (s: Scene, i: number): [string, number][] =>
  ((WORDS as unknown as Words)[`${s.id}:${i}`] ?? []).flatMap(([w, t]) => w.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean).map((x) => [x, t] as [string, number]));
/** Scene-relative frame of a spoken phrase in line i; nth = which occurrence, skip = which word of the phrase, off = extra frames. */
const wf = (s: Scene, i: number, phrase: string, nth = 0, skip = 0, off = 0) => {
  const ws = FLAT(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = FLAT(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry ----------
type P = { x: number; y: number };
type Pts = { A: P; B: P; C: P; D: P };
type K = keyof Pts;
const BASE: Pts = { A: { x: 680, y: 381.8 }, B: { x: 260, y: 760 }, C: { x: 1100, y: 760 }, D: { x: 578.7, y: 760 } };
const VARP: Pts = { A: { x: 821.6, y: 461.4 }, B: { x: 260, y: 760 }, C: { x: 1100, y: 760 }, D: { x: 604.6, y: 760 } };
const place = (p: Pts, s: number, bx: number, by: number): Pts => {
  const m = (q: P): P => ({ x: bx + (q.x - 260) * s, y: by + (q.y - 760) * s });
  return { A: m(p.A), B: m(p.B), C: m(p.C), D: m(p.D) };
};
const deg = (a: P, b: P) => (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
const dist = (a: P, b: P) => Math.hypot(b.x - a.x, b.y - a.y);

/** One wedge: centre, start angle (deg, screen coords), sweep (deg, positive), radius. */
type Wp = { cx: number; cy: number; a0: number; sw: number; r: number };
/** The angle at v between rays to p1 and p2, cut into k equal wedges (increasing screen angle). */
const wedges = (g: Pts, v: K, p1: K, p2: K, k: number, r: number): Wp[] => {
  const V = g[v];
  const a1 = deg(V, g[p1]);
  const a2 = deg(V, g[p2]);
  const d = ((a2 - a1 + 540) % 360) - 180;
  const sw = Math.abs(d) / k;
  const lo = d >= 0 ? a1 : a1 + d;
  return Array.from({ length: k }, (_, j) => ({ cx: V.x, cy: V.y, a0: lo + j * sw, sw, r }));
};
/** Offset (dx, dy) from vertex v along the middle of the angle p1-v-p2, at radius r. */
const pol = (g: Pts, v: K, p1: K, p2: K, r: number): [number, number] => {
  const V = g[v];
  const a1 = deg(V, g[p1]);
  const a2 = deg(V, g[p2]);
  const d = ((a2 - a1 + 540) % 360) - 180;
  const m = (a1 + d / 2) * RAD;
  return [r * Math.cos(m), r * Math.sin(m)];
};

const Wedge: React.FC<{ w: Wp; fill: string; stroke?: string; sk?: number; scale?: number }> = ({ w, fill, stroke = '#fff', sk = 2, scale = 1 }) => {
  const r = w.r * scale;
  const a = w.a0 * RAD;
  const b = (w.a0 + w.sw) * RAD;
  const d = `M ${w.cx} ${w.cy} L ${w.cx + r * Math.cos(a)} ${w.cy + r * Math.sin(a)} A ${r} ${r} 0 ${w.sw > 180 ? 1 : 0} 1 ${w.cx + r * Math.cos(b)} ${w.cy + r * Math.sin(b)} Z`;
  return <path d={d} fill={fill} stroke={stroke} strokeWidth={sk} strokeLinejoin="round" />;
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

// ---------- building blocks ----------
const tx = (t: string) => <span style={{ fontStyle: 'italic' }}>{t}</span>;

/** A floating label centred on (x, y): fades in at `at`, out at `end`. */
const Tag: React.FC<{ x: number; y: number; at: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, at: s, end = INF, color = VIO, size = 56, children }) => {
  const f = useCurrentFrame();
  if (f < s || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${Math.min(1.1, pop(f, s))})`, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, opacity: ease(f, s, 6) * (1 - ease(f, end - 6, 6)), textShadow: '0 0 8px #f6f7fb, 0 0 8px #f6f7fb, 0 0 8px #f6f7fb' }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; parts: [string | React.ReactNode, number][]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: INK }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Note: React.FC<{ x: number; y: number; start: number; pulse?: [number, number]; children: React.ReactNode }> = ({ x, y, start, pulse, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse[0]) / (pulse[1] - pulse[0])))) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: '#fff6e5', border: `4px solid ${AMB}`, color: '#8a5600', borderRadius: 999, padding: '6px 28px', fontSize: 48, fontWeight: 800, opacity: ease(f, start, 10), transform: `scale(${1 + 0.1 * p})`, transformOrigin: '0 50%' }}>
      {children}
    </div>
  );
};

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

const IrenePill: React.FC<{ x: number; y: number; start: number; wobble?: number; strike?: number }> = ({ x, y, start, wobble = INF, strike = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const wb = f >= wobble ? Math.sin((f - wobble) / 2.5) * 7 * (1 - ease(f, wobble, 26)) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.08, pop(f, start))}) rotate(${wb}deg)`, transformOrigin: '0 50%' }}>
      <div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>Irene: 72°</div>
      {f >= strike && <div style={{ position: 'absolute', left: -12, top: 36, width: 370 * ease(f, strike, 12), height: 10, borderRadius: 5, background: '#1f2937', transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />}
    </div>
  );
};

// ---------- the figure ----------
type TickId = 'ab' | 'ac1' | 'ac3' | 'ad' | 'bd' | 'cd';
type Sty = { sw: number; tl: number; tg: number; tw: number; lab: number; ql: number };
const STY: Sty = { sw: 5, tl: 26, tg: 9, tw: 3.5, lab: 52, ql: 72 };
const TICKS: Record<TickId, [K, K, number, number]> = {
  ab: ['A', 'B', 0.5, 1],
  ac1: ['A', 'C', 0.3, 1],
  ac3: ['A', 'C', 0.65, 3],
  ad: ['A', 'D', 0.5, 2],
  bd: ['B', 'D', 0.5, 2],
  cd: ['C', 'D', 0.5, 3],
};
const ALL: TickId[] = ['ab', 'ac1', 'ac3', 'ad', 'bd', 'cd'];
const VARTICKS: TickId[] = ['ac3', 'ad', 'bd', 'cd'];

const TickMarks: React.FC<{ g: Pts; id: TickId; sty: Sty; color: string; w: number }> = ({ g, id, sty, color, w }) => {
  const [p, q, t, n] = TICKS[id];
  const P0 = g[p];
  const Q0 = g[q];
  const L = dist(P0, Q0);
  const ux = (Q0.x - P0.x) / L;
  const uy = (Q0.y - P0.y) / L;
  const cx = P0.x + (Q0.x - P0.x) * t;
  const cy = P0.y + (Q0.y - P0.y) * t;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const o = (i - (n - 1) / 2) * sty.tg;
        const mx = cx + ux * o;
        const my = cy + uy * o;
        return <line key={i} x1={mx - uy * sty.tl / 2} y1={my + ux * sty.tl / 2} x2={mx + uy * sty.tl / 2} y2={my - ux * sty.tl / 2} stroke={color} strokeWidth={w} strokeLinecap="round" />;
      })}
    </>
  );
};

const lerpP = (a: P, b: P, t: number): P => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

const Figure: React.FC<{
  g: Pts;
  ticks?: TickId[];
  flash?: Partial<Record<TickId, [number, number]>>;
  cutTeal?: number;
  outL?: [number, number];
  outR?: [number, number];
  q?: number; // show the "?" and its arc at A from this frame
  qEnd?: number;
  qPulse?: [number, number];
  qDx?: number;
  dRing?: [number, number];
  labels?: boolean;
  sty?: Sty;
  bare?: boolean; // no svg wrapper (thumb)
}> = ({ g, ticks = ALL, flash = {}, cutTeal, outL, outR, q, qEnd = INF, qPulse, dRing, labels = true, sty = STY, bare = false, qDx = 16 }) => {
  const f = useCurrentFrame();
  const { A, B, C, D } = g;
  const win = (w: [number, number] | undefined) => (w ? ease(f, w[0], 10) * (1 - ease(f, w[1] - 8, 8)) : 0);
  const tri = (pts: P[], color: string, w: [number, number] | undefined) => {
    const o = win(w);
    if (o <= 0.01) return null;
    return <polygon points={pts.map((p) => `${p.x},${p.y}`).join(' ')} fill={color} fillOpacity={0} stroke={color} strokeWidth={sty.sw * 2} strokeLinejoin="round" opacity={o} />;
  };
  // the "?" at A: arc inside the angle, "?" along the bisector
  const aB = deg(A, B);
  const aC = deg(A, C);
  const mid = ((aB + aC) / 2) * RAD;
  const qr = sty.ql * 0.97;
  const qs = q !== undefined && f >= q && f < qEnd ? Math.min(1.1, pop(f, q)) : 0;
  const qp = qPulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - qPulse[0]) / (qPulse[1] - qPulse[0])))) : 0;
  const arcR = sty.ql;
  const arc = `M ${A.x + arcR * Math.cos(aC * RAD)} ${A.y + arcR * Math.sin(aC * RAD)} A ${arcR} ${arcR} 0 0 1 ${A.x + arcR * Math.cos(aB * RAD)} ${A.y + arcR * Math.sin(aB * RAD)}`;
  const body = (
    <>
      {tri([A, B, D], TEAL, outL)}
      {tri([A, D, C], VIO, outR)}
      <polyline points={`${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y} ${A.x},${A.y}`} fill="none" stroke={INK} strokeWidth={sty.sw} strokeLinejoin="round" strokeLinecap="round" />
      <line x1={A.x} y1={A.y} x2={D.x} y2={D.y} stroke={INK} strokeWidth={sty.sw} strokeLinecap="round" />
      {cutTeal !== undefined && f >= cutTeal && (() => {
        const e = lerpP(A, D, ease(f, cutTeal, 22));
        return <line x1={A.x} y1={A.y} x2={e.x} y2={e.y} stroke={TEAL} strokeWidth={sty.sw * 1.9} strokeLinecap="round" />;
      })()}
      {ticks.map((id) => {
        const fl = flash[id];
        const h = fl ? win(fl) : 0;
        return <TickMarks key={id} g={g} id={id} sty={sty} color={h > 0.5 ? AMB : INK} w={h > 0.5 ? sty.tw * 1.8 : sty.tw} />;
      })}
      {dRing && f >= dRing[0] && f < dRing[1] && (() => {
        const p = (f - dRing[0]) / (dRing[1] - dRing[0]);
        return <circle cx={D.x} cy={D.y} r={14 + 34 * p} fill="none" stroke={AMB} strokeWidth={6} opacity={1 - p * 0.5} />;
      })()}
      {qs > 0 && <path d={arc} fill="none" stroke={VIO} strokeWidth={sty.sw * 0.9} strokeLinecap="round" />}
      {labels && (
        <g fontFamily="inherit" fontWeight={800} fill={INK} fontSize={sty.lab}>
          <text x={A.x} y={A.y - sty.lab * 0.5} textAnchor="middle">A</text>
          <text x={B.x - sty.lab * 0.35} y={B.y + sty.lab * 0.95} textAnchor="end">B</text>
          <text x={C.x + sty.lab * 0.35} y={C.y + sty.lab * 0.95} textAnchor="start">C</text>
          <text x={D.x} y={D.y + sty.lab * 1.2} textAnchor="middle">D</text>
        </g>
      )}
      {qs > 0 && (
        <text x={qDx * (sty.ql / 72) + A.x + (qr + 46 * (sty.ql / 72)) * Math.cos(mid)} y={A.y + (qr + 46 * (sty.ql / 72)) * Math.sin(mid) + sty.ql * 0.3} textAnchor="middle" fontWeight={900} fontSize={sty.ql * (1 + 0.25 * qp)} fill={VIO} fontFamily="inherit" transform={`scale(1)`} opacity={Math.min(1, qs)}>
          ?
        </text>
      )}
    </>
  );
  return bare ? body : <Svg>{body}</Svg>;
};

// ---------- fans of x-slices ----------
const FAN = {
  B: { v: 'B', p1: 'C', p2: 'A', k: 1 },
  C: { v: 'C', p1: 'B', p2: 'A', k: 1 },
  BAD: { v: 'A', p1: 'B', p2: 'D', k: 1 },
  CAD: { v: 'A', p1: 'D', p2: 'C', k: 2 },
  ADC: { v: 'D', p1: 'C', p2: 'A', k: 2 },
} as const;
type FanId = keyof typeof FAN;
const fanWedges = (g: Pts, id: FanId, r: number) => wedges(g, FAN[id].v, FAN[id].p1, FAN[id].p2, FAN[id].k, r);
const FR = 100;

type TagSpec = { node: React.ReactNode; at: number; end?: number; color?: string; off?: [number, number]; size?: number };
const Fan: React.FC<{ g: Pts; id: FanId; start: number; end?: number; r?: number; fill?: string; tagR?: number; tags?: TagSpec[]; pulse?: [number, number][]; red?: number; gap?: number }> = ({
  g, id, start, end = INF, r = FR, fill = PUR, tagR = 160, tags = [], pulse = [], red, gap = 6,
}) => {
  const f = useCurrentFrame();
  const d = FAN[id];
  const ws = wedges(g, d.v, d.p1, d.p2, d.k, r);
  const V = g[d.v];
  const [dx, dy] = pol(g, d.v, d.p1, d.p2, tagR);
  const o = 1 - ease(f, end - 7, 7);
  const act = pulse.find(([s, e]) => f >= s && f < e);
  const pp = act ? Math.sin(Math.PI * ((f - act[0]) / (act[1] - act[0]))) : 0;
  const isRed = red !== undefined && f >= red;
  return (
    <>
      {f >= start && f < end && (
        <Svg>
          <g opacity={o}>
            {ws.map((w, j) => {
              const p = ease(f, start + j * gap, 10);
              return <Wedge key={j} w={w} fill={isRed ? REDF : fill} stroke={act ? AMB : '#fff'} sk={act ? 5 : 2} scale={p * (1 + 0.12 * pp)} />;
            })}
          </g>
        </Svg>
      )}
      {tags.map((t, i) => (
        <Tag key={i} x={V.x + (t.off ? t.off[0] : dx)} y={V.y + (t.off ? t.off[1] : dy)} at={t.at} end={t.end === undefined ? end : Math.min(t.end, end)} color={t.color ?? (isRed ? RED : VIO)} size={t.size}>
          {t.node}
        </Tag>
      ))}
    </>
  );
};

type FlyItem = { from: Wp; to: Wp; start: number; dur?: number; fill?: string; show0?: boolean; pulse?: [number, number]; glow?: number; fillTo?: string };
/** Wedges that travel from `from` to `to` (a copy emerges at `from` at `start`; show0 draws it there from the beginning). */
const Fly: React.FC<{ items: FlyItem[]; end?: number }> = ({ items, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <Svg>
      <g opacity={1 - ease(f, end - 7, 7)}>
        {items.map((it, i) => {
          if (f < it.start && !it.show0) return null;
          const dur = it.dur ?? 26;
          const p = ease(f, it.start, dur);
          const da = ((it.to.a0 - it.from.a0 + 540) % 360) - 180;
          const w: Wp = {
            cx: it.from.cx + (it.to.cx - it.from.cx) * p,
            cy: it.from.cy + (it.to.cy - it.from.cy) * p,
            a0: it.from.a0 + da * p,
            sw: it.from.sw + (it.to.sw - it.from.sw) * p,
            r: it.from.r + (it.to.r - it.from.r) * p,
          };
          const act = it.pulse && f >= it.pulse[0] && f < it.pulse[1] ? Math.sin(Math.PI * ((f - it.pulse[0]) / (it.pulse[1] - it.pulse[0]))) : 0;
          const glow = it.glow !== undefined && f >= it.glow;
          return <Wedge key={i} w={w} fill={it.fill ?? PUR} stroke={act > 0 || glow ? AMB : '#fff'} sk={act > 0 || glow ? 6 : 2} scale={1 + 0.12 * act} />;
        })}
      </g>
    </Svg>
  );
};

// ---------- choices and prompt ----------
const CH = ['72', '90', '100', '108', '120'];
const Chips: React.FC<{ x: number; y: number; size?: number; start?: number; pulses?: number[]; red?: Record<number, number>; green?: number; end?: number }> = ({ x, y, size = 48, start = 0, pulses = [], red = {}, green = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const isRed = red[i] !== undefined && f >= red[i];
        const isGreen = i === 3 && f >= green;
        const bg = isGreen ? OK : isRed ? RED : C.card;
        const fg = isGreen || isRed ? '#fff' : INK;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: bg, color: fg, border: `4px solid ${isGreen ? OK : isRed ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (isGreen ? Math.min(1.1, pop(f, green)) : 1)})` }}>
            <span style={{ color: isGreen || isRed ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {isGreen ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const NB: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ whiteSpace: 'nowrap' }}>{children}</span>;
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2a?: number; m2b?: number; m2c?: number; m3?: number }> = ({ x, y, w, sz, m1 = INF, m2a = INF, m2b = INF, m2c = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      In triangle <NB>ABC,</NB> {mk(m1, <NB>AB = AC</NB>)}. Point <NB>D</NB> is on {mk(m2a, <NB>side BC</NB>)} so that {mk(m2b, <NB>AD = BD</NB>)} and {mk(m2c, <NB>CD = CA</NB>)}. What is the measure of {mk(m3, <NB>angle BAC</NB>)} in degrees?
    </div>
  );
};

// the placed figures
const G_INTRO = place(BASE, 1, 530, 760);
const G_Q = place(BASE, 0.75, 110, 760);
const G_ASK = place(BASE, 0.85, 110, 760);
const G_TRY = place(BASE, 0.5, 110, 770);
const G_SOL = place(BASE, 0.85, 110, 760);
const G_TRAP = place(BASE, 0.8, 110, 760);
const G_VAR = place(VARP, 0.85, 110, 765);
const G_VANS = G_VAR;
const G_REC = place(BASE, 0.6, 110, 765);

const QX = 860; // right-hand prompt card

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Figure g={G_INTRO} q={-30} />
    <IrenePill x={60} y={150} start={wf(scene, 0, 'seventy')} wobble={wf(scene, 0, 'not')} />
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const m1 = wf(scene, 1, 'side');
  const p = [wf(scene, 4, 'seventy'), wf(scene, 4, 'ninety'), wf(scene, 4, 'one hundred', 0), wf(scene, 4, 'one hundred eight'), wf(scene, 4, 'one hundred twenty')];
  return (
    <>
      <Figure
        g={G_Q}
        q={0}
        flash={{ ab: [m1, m1 + 70], ac1: [wf(scene, 1, 'side', 1), wf(scene, 1, 'side', 1) + 70], ad: [wf(scene, 2, 'a d equals'), wf(scene, 2, 'a d equals') + 50], bd: [wf(scene, 2, 'b d'), wf(scene, 2, 'b d') + 45], cd: [wf(scene, 2, 'c d equals'), wf(scene, 2, 'c d equals') + 50], ac3: [wf(scene, 2, 'c a', 0, 0, 0), wf(scene, 2, 'c a') + 50] }}
        dRing={[wf(scene, 2, 'point'), wf(scene, 2, 'point') + 40]}
        qPulse={[wf(scene, 3, 'angle'), wf(scene, 3, 'angle') + 50]}
      />
      <QCard x={QX} y={135} w={1020} sz={48} m1={m1} m2a={wf(scene, 2, 'on')} m2b={wf(scene, 2, 'a d equals')} m2c={wf(scene, 2, 'c d equals')} m3={wf(scene, 3, 'angle')} />
      <Chips x={QX} y={490} pulses={p} />
      <Note x={QX} y={620} start={at(scene, 1)}>Figure not drawn to scale</Note>
    </>
  );
};

// ---------- asked ----------
const MiniTri: React.FC<{ ids: [K, K, K]; tk: TickId[]; x: number; y: number; w: number; h: number; start: number }> = ({ ids, tk, x, y, w, h, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const pts = ids.map((k) => BASE[k]);
  const x0 = Math.min(...pts.map((p) => p.x));
  const x1 = Math.max(...pts.map((p) => p.x));
  const y0 = Math.min(...pts.map((p) => p.y));
  const y1 = Math.max(...pts.map((p) => p.y));
  const s = Math.min(w / (x1 - x0), h / (y1 - y0));
  const m = (q: P): P => ({ x: x + (q.x - x0) * s, y: y + (q.y - y0) * s });
  const g: Pts = { A: m(BASE.A), B: m(BASE.B), C: m(BASE.C), D: m(BASE.D) };
  const t = ids.map((k) => g[k]);
  const sty: Sty = { ...STY, tl: 20, tg: 8 };
  return (
    <Svg>
      <g opacity={ease(f, start, 10)}>
        <polygon points={t.map((p) => `${p.x},${p.y}`).join(' ')} fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {tk.map((id) => <TickMarks key={id} g={g} id={id} sty={sty} color={INK} w={3.5} />)}
      </g>
    </Svg>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const rows: { name: string; ids: [K, K, K]; tk: TickId[]; at: number }[] = [
    { name: 'ABC', ids: ['A', 'B', 'C'], tk: ['ab', 'ac1'], at: wf(scene, 1, 'a b c') },
    { name: 'ABD', ids: ['A', 'B', 'D'], tk: ['ad', 'bd'], at: wf(scene, 1, 'a b d') },
    { name: 'ADC', ids: ['A', 'D', 'C'], tk: ['ac3', 'cd'], at: wf(scene, 1, 'a d c') },
  ];
  return (
    <>
      <Figure g={G_ASK} q={0} cutTeal={wf(scene, 0, 'the cut')} outL={[wf(scene, 0, 'two'), L3 + 20]} outR={[wf(scene, 0, 'smaller'), L3 + 20]} />
      {rows.map((r, i) => (
        <div key={r.name}>
          <Label x={1080} y={165 + i * 160} start={r.at} size={52} weight={900}>{r.name}</Label>
          <MiniTri ids={r.ids} tk={r.tk} x={1230} y={150 + i * 160} w={240} h={110} start={r.at} />
          <Label x={1480} y={165 + i * 160} start={r.at + 8} size={48} color={OK} weight={900}>✓ 2 equal sides</Label>
        </div>
      ))}
      <GoalBox start={wf(scene, 2, 'we')} />
      <Note x={1080} y={660} start={wf(scene, 2, 'careful')} pulse={[wf(scene, 2, 'to'), wf(scene, 2, 'to') + 40]}>Figure not drawn to scale</Note>
    </>
  );
};
const GoalBox: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 560, top: 300, whiteSpace: 'nowrap', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 24, padding: '6px 30px', fontSize: 56, fontWeight: 900, color: VIO, ...fadeUp(f, start, 10) }}>
      Goal: <Tex tex={T`\angle BAC`} size={56} color={VIO} />
    </div>
  );
};

// ---------- try1 ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={140} w={1240} sz={48} />
    <Chips x={60} y={395} />
    <Figure g={G_TRY} q={0} sty={{ ...STY, lab: 48, ql: 60, sw: 4 }} />
    <Note x={640} y={700} start={-999}>Figure not drawn to scale</Note>
    <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
  </>
);

// ---------- solution scenes ----------
const RX = 1050;
const RY = [185, 290, 395, 500, 605];
const XT = (at_: number, end?: number): TagSpec => ({ node: tx('x'), at: at_, end });

const SolName: SceneComponent = ({ scene }) => {
  const g = G_SOL;
  const bx = wf(scene, 0, 'x');
  const cx = wf(scene, 1, 'x');
  return (
    <>
      <Figure g={g} flash={{ ab: [wf(scene, 1, 'a', 0), wf(scene, 1, 'a') + 70], ac1: [wf(scene, 1, 'a', 1), wf(scene, 1, 'a', 1) + 60] }} />
      <Fan g={g} id="B" start={wf(scene, 0, 'b', 0, 0, 0)} tags={[XT(bx)]} />
      <Fan g={g} id="C" start={wf(scene, 1, 'c')} tags={[XT(cx)]} />
      <Eq x={RX} y={RY[0]} parts={[[T`\angle B =`, wf(scene, 0, 'call')], [T`x`, bx]]} />
      <Eq x={RX} y={RY[1]} parts={[[T`\angle C =`, wf(scene, 1, 'angle')], [T`x`, cx]]} />
    </>
  );
};

const SolAbd: SceneComponent = ({ scene }) => {
  const g = G_SOL;
  const xs = [wf(scene, 2, 'x', 0), wf(scene, 2, 'x', 1)];
  const bad = fanWedges(g, 'BAD', FR)[0];
  const bw = fanWedges(g, 'B', FR)[0];
  const dw = fanWedges(g, 'ADC', FR);
  const far = wf(scene, 1, 'far');
  const ruleAt = wf(scene, 1, 'two');
  const D = g.D;
  const [dx0, dy0] = [1, 0];
  void dx0; void dy0;
  const arcR = 150;
  const aC = deg(D, g.C);
  const aA = deg(D, g.A);
  const arcStart = at(scene, 1);
  return (
    <>
      <Figure g={g} outL={[wf(scene, 0, 'left'), INF]} flash={{ ad: [wf(scene, 0, 'a', 1), wf(scene, 0, 'a', 1) + 90], bd: [wf(scene, 0, 'd b'), wf(scene, 0, 'd b') + 60] }} />
      <Fan g={g} id="B" start={-999} pulse={[[far, far + 40]]} tags={[XT(-999)]} />
      <Fan g={g} id="C" start={-999} tags={[XT(-999)]} />
      <Fan g={g} id="BAD" start={wf(scene, 0, 'matches')} pulse={[[far, far + 40]]} tags={[XT(wf(scene, 0, 'x', 0, 0, 0))]} />
      <Eq x={RX} y={RY[0]} parts={[[T`\angle BAD =`, wf(scene, 0, 'angle')], [T`x`, wf(scene, 0, 'x')]]} />
      {/* L2: the outside angle ADC */}
      <ArcAt c={D} r={arcR} a1={aC} a2={aA} start={arcStart} />
      <Card x={RX} y={290} w={830} h={150} start={ruleAt} color={AMB} />
      <Label x={RX + 36} y={304} start={ruleAt} size={48} w={760}>outside angle = the two far angles added</Label>
      {/* L3: the two slices fly into ADC */}
      <Fly items={[{ from: bw, to: dw[0], start: xs[0] }, { from: bad, to: dw[1], start: xs[1] }]} />
      <Tag x={D.x + pol(g, 'D', 'C', 'A', 125)[0]} y={D.y + pol(g, 'D', 'C', 'A', 125)[1]} at={wf(scene, 2, 'two')}>{tx('2x')}</Tag>
      <Eq x={RX} y={500} parts={[[T`\angle ADC =`, wf(scene, 2, 'angle')], [T`x`, xs[0]], [T`+ x`, xs[1]], [T`= 2x`, wf(scene, 2, 'two')]]} />
    </>
  );
};

const ArcAt: React.FC<{ c: P; r: number; a1: number; a2: number; start: number; color?: string }> = ({ c, r, a1, a2, start, color = AMB }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const d = ((a2 - a1 + 540) % 360) - 180;
  const e = a1 + d * ease(f, start, 18);
  const large = Math.abs(d * ease(f, start, 18)) > 180 ? 1 : 0;
  const sweep = d >= 0 ? 1 : 0;
  return (
    <Svg>
      <path d={`M ${c.x + r * Math.cos(a1 * RAD)} ${c.y + r * Math.sin(a1 * RAD)} A ${r} ${r} 0 ${large} ${sweep} ${c.x + r * Math.cos(e * RAD)} ${c.y + r * Math.sin(e * RAD)}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" />
    </Svg>
  );
};

const SolAdc: SceneComponent = ({ scene }) => {
  const g = G_SOL;
  const dw = fanWedges(g, 'ADC', FR);
  const cadw = fanWedges(g, 'CAD', FR);
  const m = wf(scene, 0, 'matches');
  const t2 = wf(scene, 0, 'two');
  const p1 = wf(scene, 1, 'x');
  const p2 = wf(scene, 1, 'two', 0);
  const p3 = wf(scene, 1, 'two', 1);
  return (
    <>
      <Figure g={g} outR={[wf(scene, 0, 'right'), INF]} flash={{ cd: [wf(scene, 0, 'c a equals'), wf(scene, 0, 'c a equals') + 90], ac3: [wf(scene, 0, 'c a equals'), wf(scene, 0, 'c a equals') + 90] }} />
      <Fan g={g} id="B" start={-999} tags={[XT(-999)]} />
      <Fan g={g} id="C" start={-999} pulse={[[p1, p1 + 40]]} tags={[XT(-999)]} />
      <Fan g={g} id="BAD" start={-999} tags={[XT(-999)]} />
      <Fan g={g} id="ADC" start={-999} pulse={[[p2, p2 + 40]]} tagR={120} tags={[{ node: tx('2x'), at: -999 }]} />
      <Fly items={[{ from: dw[0], to: cadw[0], start: m, fill: PUR2 }, { from: dw[1], to: cadw[1], start: m + 8, fill: PUR2, pulse: [p3, p3 + 40] }]} />
      <Tag x={g.A.x + pol(g, 'A', 'D', 'C', 150)[0]} y={g.A.y + pol(g, 'A', 'D', 'C', 150)[1]} at={t2}>{tx('2x')}</Tag>
      <Eq x={RX} y={RY[0]} parts={[[T`\angle CAD =`, wf(scene, 0, 'angle', 1)], [T`2x`, t2]]} />
      <Eq x={RX} y={RY[1]} parts={[[T`x`, p1], [T`+ 2x`, p2], [T`+ 2x`, p3], [T`= 5x`, wf(scene, 1, 'five')]]} />
    </>
  );
};

const SolClose: SceneComponent = ({ scene }) => {
  const g = G_SOL;
  const rev = at(scene, 4);
  const end = lineEnd(scene, 4);
  const glow: [number, number][] = [[wf(scene, 2, 'angle', 1), wf(scene, 2, 'angle', 1) + 90]];
  const thirty = wf(scene, 1, 'thirty');
  const qx = g.A.x;
  const qy = g.A.y - 100;
  return (
    <>
      <Figure g={g} />
      <Fan g={g} id="B" start={-999} tags={[XT(-999, thirty), { node: tx('x = 36°'), at: thirty, off: [165, -48], size: 52 }]} />
      <Fan g={g} id="C" start={-999} tags={[XT(-999)]} />
      <Fan g={g} id="BAD" start={-999} pulse={glow} tags={[XT(-999)]} />
      <Fan g={g} id="CAD" start={-999} fill={PUR2} pulse={glow} tagR={150} tags={[{ node: tx('2x'), at: -999 }]} />
      <Fan g={g} id="ADC" start={-999} tagR={120} tags={[{ node: tx('2x'), at: -999 }]} />
      <Tag x={qx} y={qy} at={0} end={rev} size={72}>?</Tag>
      <Tag x={qx} y={qy} at={rev} color={OK} size={72}>108°</Tag>
      <IrenePill x={60} y={150} start={0} strike={rev} />
      <Eq x={RX} y={RY[0]} parts={[[T`x + 2x + 2x = 5x`, 0]]} color={C.muted} />
      <Eq x={RX} y={RY[1]} parts={[[T`5x =`, wf(scene, 0, 'five')], [T`180°`, wf(scene, 0, 'one hundred eighty', 1)]]} />
      <Eq x={RX} y={RY[2]} parts={[[T`x =`, wf(scene, 1, 'x')], [T`36°`, thirty]]} />
      <Eq x={RX} y={RY[3]} parts={[[T`\angle BAC =`, wf(scene, 2, 'top')], [T`x + 2x`, wf(scene, 2, 'x plus two')], [T`= 3x`, wf(scene, 2, 'three x')]]} />
      <Eq x={RX} y={RY[4]} parts={[[T`3 \times`, wf(scene, 3, 'three')], [T`36° =`, wf(scene, 3, 'thirty')]]} end={rev} />
      <Eq x={RX} y={RY[4]} parts={[[T`3 \times 36° =`, rev]]} />
      <BoxFill x={RX + 345} y={RY[4] - 10} empty={wf(scene, 3, 'is')} rev={rev} />
      <Chips x={920} y={700} start={0} green={wf(scene, 4, 'choice')} />
      <Confetti x={RX + 450} y={RY[4] + 30} start={rev} seed={11} />
      <Chime start={end} />
    </>
  );
};

const BoxFill: React.FC<{ x: number; y: number; empty: number; rev: number }> = ({ x, y, empty, rev }) => {
  const f = useCurrentFrame();
  if (f < empty) return null;
  const shown = f >= rev;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 230, height: 96, boxSizing: 'border-box', borderRadius: 18, border: shown ? `6px solid ${OK}` : `5px dashed ${VIO}`, background: shown ? '#fff' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 76, fontWeight: 900, color: OK, opacity: ease(f, empty, 8), transform: `scale(${shown ? Math.min(1.15, pop(f, rev)) : 1})` }}>
      {shown ? '108°' : ''}
    </div>
  );
};

// ---------- the famous triangles ----------
const IsoTri: React.FC<{ cx: number; by: number; base: number; apex: number; at: number; tags: [string, number][]; tagPos?: [number, number][] }> = ({ cx, by, base, apex, at: s, tags }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  const h = base / 2 / Math.tan((apex / 2) * RAD);
  const top = { x: cx, y: by - h };
  const l = { x: cx - base / 2, y: by };
  const r = { x: cx + base / 2, y: by };
  const p = ease(f, s, 14);
  const pos: [number, number][] = [
    [top.x, top.y - 48],
    [l.x - 62, l.y - 8],
    [r.x + 62, r.y - 8],
  ];
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <g opacity={p} transform={`translate(${(1 - p) * -50} 0)`}>
          <polygon points={`${top.x},${top.y} ${l.x},${l.y} ${r.x},${r.y}`} fill={PUR} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        </g>
      </svg>
      {tags.map(([t, a], i) => (
        <Tag key={i} x={pos[i][0]} y={pos[i][1]} at={a} color={i === 0 ? DEEP : INK}>{t}</Tag>
      ))}
    </>
  );
};

const Star: React.FC<{ cx: number; cy: number; R: number; at: number; shade: number }> = ({ cx, cy, R, at: s, shade }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  const pt = (k: number, r = R, off = 0) => ({ x: cx + r * Math.cos((-90 + off + 72 * k) * RAD), y: cy + r * Math.sin((-90 + off + 72 * k) * RAD) });
  const tips = [0, 1, 2, 3, 4].map((k) => pt(k));
  const order = [0, 2, 4, 1, 3, 0];
  const ri = (R * Math.cos(72 * RAD)) / Math.cos(36 * RAD);
  const i1 = pt(0, ri, -36);
  const i2 = pt(0, ri, 36);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <g opacity={ease(f, s, 12)}>
        <polyline points={order.map((k) => `${tips[k].x},${tips[k].y}`).join(' ')} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {f >= shade && <polygon points={`${tips[0].x},${tips[0].y} ${i1.x},${i1.y} ${i2.x},${i2.y}`} fill={PUR} fillOpacity={ease(f, shade, 12)} stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
      </g>
    </svg>
  );
};

const Pentagon: React.FC<{ cx: number; cy: number; R: number; at: number; shade: number }> = ({ cx, cy, R, at: s, shade }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  const v = [0, 1, 2, 3, 4].map((k) => ({ x: cx + R * Math.cos((-90 + 72 * k) * RAD), y: cy + R * Math.sin((-90 + 72 * k) * RAD) }));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <g opacity={ease(f, s, 12)}>
        {f >= shade && <polygon points={`${v[4].x},${v[4].y} ${v[0].x},${v[0].y} ${v[1].x},${v[1].y}`} fill={PUR} fillOpacity={ease(f, shade, 12)} />}
        <polygon points={v.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {f >= shade && <line x1={v[4].x} y1={v[4].y} x2={v[1].x} y2={v[1].y} stroke={INK} strokeWidth={5} strokeLinecap="round" strokeDasharray="none" opacity={ease(f, shade, 12)} />}
      </g>
    </svg>
  );
};

const Famous: SceneComponent = ({ scene }) => {
  const t1 = wf(scene, 0, 'triangle');
  const t2 = wf(scene, 1, 'triangle');
  return (
    <>
      <IsoTri cx={310} by={640} base={220} apex={36} at={t1} tags={[['36°', wf(scene, 0, 'thirty')], ['72°', wf(scene, 0, 'seventy')], ['72°', wf(scene, 0, 'seventy', 1)]]} />
      <Label x={310} y={690} start={t1} center size={52}>△ADC</Label>
      <Star cx={840} cy={460} R={205} at={wf(scene, 0, 'tip')} shade={wf(scene, 0, 'regular')} />
      <Label x={840} y={690} start={wf(scene, 0, 'five')} center size={52}>5-point star</Label>
      <IsoTri cx={1265} by={640} base={260} apex={108} at={t2} tags={[['108°', wf(scene, 1, 'one hundred eight')], ['36°', wf(scene, 1, 'thirty')], ['36°', wf(scene, 1, 'thirty', 1)]]} />
      <Label x={1265} y={690} start={t2} center size={52}>△ABD</Label>
      <Pentagon cx={1730} cy={470} R={145} at={wf(scene, 1, 'every')} shade={wf(scene, 1, 'pentagon')} />
      <Label x={1730} y={690} start={wf(scene, 1, 'regular')} center size={52}>pentagon</Label>
    </>
  );
};

// ---------- solution 2: five equal slices ----------
const HC: P = { x: 1480, y: 700 };
const HR = 290;
const hw = (i: number): Wp => ({ cx: HC.x, cy: HC.y, a0: 180 + 36 * i, sw: 36, r: HR });

const Sol2: SceneComponent = ({ scene }) => {
  const g = G_SOL;
  const r = 105;
  const bw = fanWedges(g, 'B', r)[0];
  const cw = fanWedges(g, 'C', r)[0];
  const bad = fanWedges(g, 'BAD', r)[0];
  const cad = fanWedges(g, 'CAD', r);
  const three = wf(scene, 1, 'three');
  const one1 = wf(scene, 1, 'one', 0);
  const one2 = wf(scene, 1, 'one', 1);
  const glowAt = wf(scene, 2, 'top');
  const L1 = (k: number): [number, number] => [k, k + 36];
  const bx = wf(scene, 0, 'x', 0);
  const cx_ = wf(scene, 0, 'x', 1);
  const ax = wf(scene, 0, 'x', 2);
  const hs = wf(scene, 1, 'count');
  const labelAt = wf(scene, 2, 'thirty');
  return (
    <>
      <Figure g={g} />
      <HalfDisc start={hs} label={wf(scene, 1, 'one hundred eighty')} />
      <Fly
        items={[
          { from: bw, to: hw(0), start: one1, show0: true, dur: 30, pulse: L1(bx) },
          { from: cw, to: hw(4), start: one2, show0: true, dur: 30, pulse: L1(cx_) },
          { from: bad, to: hw(1), start: three, show0: true, dur: 30, pulse: L1(ax), glow: glowAt },
          { from: cad[0], to: hw(2), start: three + 6, show0: true, dur: 30, fill: PUR2, pulse: L1(ax + 14), glow: glowAt },
          { from: cad[1], to: hw(3), start: three + 12, show0: true, dur: 30, fill: PUR2, pulse: L1(ax + 14), glow: glowAt },
        ]}
      />
      <Tag x={g.B.x + pol(g, 'B', 'C', 'A', 160)[0]} y={g.B.y + pol(g, 'B', 'C', 'A', 160)[1]} at={-999} end={one1}>{tx('x')}</Tag>
      <Tag x={g.C.x + pol(g, 'C', 'B', 'A', 160)[0]} y={g.C.y + pol(g, 'C', 'B', 'A', 160)[1]} at={-999} end={one2}>{tx('x')}</Tag>
      <Tag x={g.A.x + pol(g, 'A', 'B', 'D', 175)[0]} y={g.A.y + pol(g, 'A', 'B', 'D', 175)[1]} at={-999} end={three}>{tx('x')}</Tag>
      <Tag x={g.A.x + pol(g, 'A', 'D', 'C', 175)[0]} y={g.A.y + pol(g, 'A', 'D', 'C', 175)[1]} at={-999} end={three}>{tx('2x')}</Tag>
      <Eq x={100} y={125} parts={[[T`1`, one1], [T`+ 1`, one2], [T`+ 3`, three], [T`= 5`, wf(scene, 1, 'five')]]} />
      {[0, 1, 2, 3, 4].map((i) => {
        const m = (hw(i).a0 + 18) * RAD;
        return <Tag key={i} x={HC.x + 215 * Math.cos(m)} y={HC.y + 215 * Math.sin(m)} at={labelAt + i * 6} color={DEEP} size={48}>36°</Tag>;
      })}
      <Brace start={wf(scene, 2, 'three slices')} />
      <Eq x={HC.x} y={300} center parts={[[T`3 \times 36° =`, wf(scene, 2, 'three slices')], [T`108°`, wf(scene, 2, 'one hundred eight')]]} lastColor={OK} />
      <Label x={100} y={190} start={wf(scene, 3, 'the top')} w={850} size={52} color={DEEP}>top = 3 × base</Label>
      <Eq x={100} y={255} parts={[[T`108° = 3 \times 36°`, wf(scene, 3, 'one hundred eight')], [T`\checkmark`, wf(scene, 3, 'passes')]]} lastColor={OK} />
      <Card x={1000} y={120} w={880} h={150} start={wf(scene, 4, 'count')} color={VIO} />
      <Label x={1036} y={135} start={wf(scene, 4, 'count')} w={810} size={48} weight={900}>Count slices instead of solving equations</Label>
    </>
  );
};

const HalfDisc: React.FC<{ start: number; label: number }> = ({ start, label }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <>
      <Svg>
        <g opacity={ease(f, start, 12)}>
          <path d={`M ${HC.x - HR} ${HC.y} A ${HR} ${HR} 0 0 1 ${HC.x + HR} ${HC.y} Z`} fill="#fff" fillOpacity={0.6} stroke="#9aa3b5" strokeWidth={5} strokeDasharray="14 10" />
        </g>
      </Svg>
      <Label x={HC.x} y={HC.y + 24} center start={label} size={64} weight={900}>180°</Label>
    </>
  );
};
const Brace: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const r = HR + 34;
  const a = 216 * RAD;
  const b = (216 + 108 * ease(f, start, 16)) * RAD;
  return (
    <Svg>
      <path d={`M ${HC.x + r * Math.cos(a)} ${HC.y + r * Math.sin(a)} A ${r} ${r} 0 0 1 ${HC.x + r * Math.cos(b)} ${HC.y + r * Math.sin(b)}`} fill="none" stroke={AMB} strokeWidth={9} strokeLinecap="round" />
    </Svg>
  );
};

// ---------- traps ----------
const SX = 950;
const SW = 930;
const S1 = 225;
const S2 = 535;
const SH = 290;

const Traps: SceneComponent = ({ scene }) => {
  const g = G_TRAP;
  const L = (i: number) => at(scene, i);
  const red = { 0: wf(scene, 0, 'choice'), 4: wf(scene, 2, 'choice'), 1: wf(scene, 4, 'choice'), 2: wf(scene, 6, 'choice') };
  const A = g.A;
  const s72 = wf(scene, 0, 'seventy');
  const hs = wf(scene, 1, 'angle');
  const e1 = wf(scene, 2, 'choice');
  const b1 = wf(scene, 4, 'choice');
  const c1 = wf(scene, 6, 'choice');
  const t8 = wf(scene, 7, 'tip');
  // inset for choice B: AD perpendicular to BC
  const ib = { x: 990, y: 500 };
  const ic = { x: 1430, y: 500 };
  const ia = { x: 1210, y: 305 };
  const idd = { x: 1210, y: 500 };
  const inset = wf(scene, 4, 'a d', 0, 0, 0);
  return (
    <>
      <Figure g={g} />
      <Fan g={g} id="CAD" start={s72} fill={PUR} red={s72} tagR={175} tags={[{ node: '72°', at: s72 }]} />
      <Fan g={g} id="BAD" start={hs} tags={[{ node: '+36°', at: wf(scene, 1, 'thirty'), off: [-190, 30], color: DEEP }]} />
      <Chips x={930} y={125} red={red} />
      {/* slot 1: trap A, then trap B, then the tip */}
      <Card x={SX} y={S1} w={SW} h={SH} start={s72 - 12} end={b1 - 4} />
      <Eq x={SX + 34} y={S1 + 14} end={b1 - 4} parts={[[T`72° =`, wf(scene, 0, 'is')], [T`\angle CAD`, wf(scene, 0, 'angle')]]} />
      <Eq x={SX + 34} y={S1 + 92} end={b1 - 4} parts={[[T`\text{only part of } \angle A`, wf(scene, 0, 'only')]]} />
      <IrenePill x={SX + 34} y={S1 + 188} start={wf(scene, 1, 'irene')} />
      <Eq x={SX + 420} y={S1 + 190} end={b1 - 4} parts={[[T`+ \angle BAD`, wf(scene, 1, 'angle')], [T`= 36°`, wf(scene, 1, 'thirty')]]} />
      <Win from={b1} to={t8}>
        <Card x={SX} y={S1} w={SW} h={SH} start={0} />
      </Win>
      <Eq x={SX + 520} y={S1 + 40} end={t8} parts={[[T`\text{if } AD \perp BC`, wf(scene, 4, 'right')]]} size={52} />
      <Inset ib={ib} ic={ic} ia={ia} id_={idd} start={wf(scene, 4, 'a d', 0)} box={wf(scene, 4, 'right')} t45={wf(scene, 5, 'forty')} t90={wf(scene, 5, 'ninety')} flash={wf(scene, 5, 'but')} end={t8} />
      <Eq x={SX + 520} y={S1 + 150} end={t8} parts={[[T`CD < CA`, wf(scene, 5, 'shorter')], [T`\times`, wf(scene, 5, 'c a', 0, 1)]]} lastColor={RED} size={56} />
      <Card x={SX} y={S1} w={SW} h={SH} start={t8} color={VIO} />
      <Label x={SX + 36} y={S1 + 24} start={wf(scene, 7, 'two')} w={860} size={52} weight={900}>Two equal sides</Label>
      <Label x={SX + 36} y={S1 + 100} start={wf(scene, 7, 'mark')} w={860} size={52} weight={900} color={VIO}>→ mark the two matching angles now.</Label>
      {/* slot 2: trap E, then trap C */}
      <Card x={SX} y={S2} w={SW} h={SH} start={e1} end={c1 - 2} />
      <Eq x={SX + 30} y={S2 + 8} end={c1 - 2} size={56} parts={[[T`\text{if } \angle ADC =`, wf(scene, 2, 'if')], [T`x`, wf(scene, 2, 'x')], [T`(\text{not } 2x)`, wf(scene, 2, 'two')]]} />
      <SmallAdc start={wf(scene, 3, 'triangle')} end={c1 - 2} at3={wf(scene, 3, 'x')} />
      <Eq x={SX + 400} y={S2 + 92} end={c1 - 2} size={52} parts={[[T`3x = 180°`, wf(scene, 3, 'x')]]} />
      <Eq x={SX + 400} y={S2 + 152} end={c1 - 2} size={52} parts={[[T`x = 60°`, wf(scene, 3, 'is')]]} />
      <Eq x={SX + 400} y={S2 + 212} end={c1 - 2} size={52} parts={[[T`60° + 60°`, wf(scene, 3, 'sixty', 1)], [T`= 120°`, wf(scene, 3, 'sixty', 2, 0, 6)]]} />
      <Card x={SX} y={S2} w={SW} h={SH} start={c1} />
      <Eq x={SX + 34} y={S2 + 30} size={60} parts={[[T`\text{base} = 40°`, wf(scene, 6, 'forty')]]} />
      <Eq x={SX + 34} y={S2 + 130} size={60} parts={[[T`3 \times 40°`, wf(scene, 6, 'three')], [T`= 120°`, wf(scene, 6, 'one hundred twenty')], [T`\neq 100°`, wf(scene, 6, 'one hundred twenty', 0, 2, 12)]]} />
      <Label x={SX + 34} y={S2 + 215} start={wf(scene, 6, 'fails')} size={48} color={RED}>fails the quick test</Label>
      {void A}
      {void L}
    </>
  );
};

const SmallAdc: React.FC<{ start: number; end: number; at3: number }> = ({ start, end, at3 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = place(BASE, 0.38, 909, 795);
  return (
    <>
      <Svg>
        <g opacity={ease(f, start, 10)}>
          <polygon points={`${g.A.x},${g.A.y} ${g.D.x},${g.D.y} ${g.C.x},${g.C.y}`} fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        </g>
      </Svg>
      <Tag x={g.A.x + 52} y={g.A.y + 6} at={at3}>{tx('x')}</Tag>
      <Tag x={g.D.x - 40} y={g.D.y - 4} at={at3 + 8}>{tx('x')}</Tag>
      <Tag x={g.C.x + 40} y={g.C.y - 4} at={at3 + 16}>{tx('x')}</Tag>
    </>
  );
};

const Inset: React.FC<{ ib: P; ic: P; ia: P; id_: P; start: number; box: number; t45: number; t90: number; flash: number; end: number }> = ({ ib, ic, ia, id_, start, box, t45, t90, flash, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const fl = f >= flash;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const s = 34;
  return (
    <>
      <Svg>
        <g opacity={o}>
          <polygon points={`${ia.x},${ia.y} ${ib.x},${ib.y} ${ic.x},${ic.y}`} fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <line x1={ia.x} y1={ia.y} x2={id_.x} y2={id_.y} stroke={INK} strokeWidth={5} />
          {f >= box && <path d={`M ${id_.x - s} ${id_.y} L ${id_.x - s} ${id_.y - s} L ${id_.x} ${id_.y - s}`} fill="none" stroke={RED} strokeWidth={5} opacity={ease(f, box, 8)} />}
          {fl && <line x1={id_.x} y1={id_.y} x2={ic.x} y2={ic.y} stroke={AMB} strokeWidth={10} strokeLinecap="round" opacity={ease(f, flash, 8)} />}
          {fl && <line x1={ia.x} y1={ia.y} x2={ic.x} y2={ic.y} stroke={AMB} strokeWidth={10} strokeLinecap="round" opacity={ease(f, flash + 14, 8)} />}
        </g>
      </Svg>
      <Tag x={ib.x + 78} y={ib.y - 24} at={t45} size={48} color={DEEP}>45°</Tag>
      <Tag x={ia.x - 60} y={ia.y + 120} at={t45} size={48} color={DEEP}>45°</Tag>
      <Tag x={ia.x} y={ia.y - 42} at={t90} size={48} color={DEEP}>90°</Tag>
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 900, top: 400, width: 540, boxSizing: 'border-box', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 28, padding: '10px 30px', ...fadeUp(f, start, 10) }}>
      <div><Tex tex={T`AD = BD`} size={50} /></div>
      <div><Tex tex={T`CD = CA`} size={50} /></div>
      <div><Tex tex={T`\angle BAC = 105°`} size={50} /></div>
      <div><Tex tex={T`\angle B = \,?`} size={50} color={VIO} /></div>
    </div>
  );
};

const Arc105: React.FC<{ g: Pts; start: number }> = ({ g, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const { A, B, C } = g;
  const aB = deg(A, B);
  const aC = deg(A, C);
  const r = 70;
  return (
    <Svg>
      <path d={`M ${A.x + r * Math.cos(aC * RAD)} ${A.y + r * Math.sin(aC * RAD)} A ${r} ${r} 0 0 1 ${A.x + r * Math.cos(aB * RAD)} ${A.y + r * Math.sin(aB * RAD)}`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" opacity={ease(f, start, 10)} />
    </Svg>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const g = G_VAR;
  const fl = wf(scene, 0, 'same');
  const l2 = at(scene, 1);
  const l3 = at(scene, 2);
  const a105 = wf(scene, 1, 'one hundred five');
  return (
    <>
      <Label x={60} y={150} start={0} size={56} weight={900} color={TEAL}>Your turn!</Label>
      <Figure g={g} ticks={VARTICKS} flash={{ ad: [fl, fl + 70], bd: [fl, fl + 70], cd: [fl, fl + 70], ac3: [fl, fl + 70] }} cutTeal={fl} labels />
      <Note x={900} y={250} start={wf(scene, 1, "don't")}>AB ≠ AC (allowed)</Note>
      <Arc105 g={g} start={a105} />
      <Tag x={g.A.x + 15} y={g.A.y + 125} at={a105} size={56} color={INK}>105°</Tag>
      <Tag x={g.B.x + 190} y={g.B.y - 52} at={wf(scene, 2, 'b')} size={64}>?</Tag>
      <VarCard start={l3} />
      {void l2}
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const g = G_VAR;
  return (
    <>
      <Label x={60} y={150} start={-999} size={56} weight={900} color={TEAL}>Your turn!</Label>
      <Figure g={g} ticks={VARTICKS} cutTeal={-999} />
      <Arc105 g={g} start={-999} />
      <Tag x={g.A.x + 15} y={g.A.y + 125} at={-999} size={56} color={INK}>105°</Tag>
      <Tag x={g.B.x + 190} y={g.B.y - 52} at={-999} size={64}>?</Tag>
      <Note x={900} y={250} start={-999}>AB ≠ AC (allowed)</Note>
      <VarCard start={-999} />
      <Countdown scene={scene} seconds={5} x={1670} y={590} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const g = G_VANS;
  const end = lineEnd(scene, 2);
  const xB = wf(scene, 0, 'x', 0);
  const xA = wf(scene, 0, 'x', 1);
  const x2 = wf(scene, 0, 'two');
  const a35 = at(scene, 2);
  const f40 = wf(scene, 3, 'forty');
  const s70a = wf(scene, 3, 'seventy');
  const s70b = wf(scene, 3, 'seventy', 1);
  const A = g.A;
  return (
    <>
      <Figure g={g} ticks={VARTICKS} />
      <Fan g={g} id="B" start={wf(scene, 0, 'b')} tags={[{ node: tx('x'), at: xB, end: a35, off: [175, -38] }, { node: tx('35°'), at: a35, color: OK, off: [175, -38] }]} />
      <Fan g={g} id="BAD" start={wf(scene, 0, 'b', 1)} tags={[XT(xA)]} tagR={175} />
      <Fan g={g} id="CAD" start={wf(scene, 0, 'c')} fill={PUR2} tagR={120} tags={[{ node: tx('2x'), at: x2, end: s70a }, { node: '70°', at: s70a, color: DEEP }]} />
      <Tag x={g.C.x - 95} y={g.C.y - 32} at={f40} color={DEEP}>40°</Tag>
      <Tag x={g.D.x + 98} y={g.D.y - 50} at={s70b} color={DEEP}>70°</Tag>
      <Eq x={RX} y={RY[0]} parts={[[T`\angle BAC = 3x`, wf(scene, 1, 'three', 0)]]} />
      <Eq x={RX} y={RY[1]} parts={[[T`3x =`, wf(scene, 1, 'three', 1)], [T`105°`, wf(scene, 1, 'one hundred five')]]} />
      <Eq x={RX} y={RY[2]} size={84} parts={[[T`x =`, at(scene, 2)], [T`35°`, at(scene, 2)]]} lastColor={OK} />
      <Eq x={RX} y={RY[3] + 20} parts={[[T`40°`, f40], [T`+ 70°`, s70a], [T`+ 70°`, s70b], [T`= 180° \checkmark`, s70b + 8]]} />
      <Confetti x={RX + 400} y={RY[2] + 40} start={a35} seed={5} />
      <Chime start={end} />
      {void A}
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const g = G_REC;
  const r = 70;
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const bw = fanWedges(g, 'B', r)[0];
  const bad = fanWedges(g, 'BAD', r)[0];
  const dw = fanWedges(g, 'ADC', r);
  const o1 = wf(scene, 1, 'outside');
  const sum = wf(scene, 1, 'angle', 1);
  const cw = fanWedges(g, 'C', r)[0];
  const cad = fanWedges(g, 'CAD', r);
  const hc: P = { x: 1480, y: 760 };
  const hr = 250;
  const hw2 = (i: number): Wp => ({ cx: hc.x, cy: hc.y, a0: 180 + 36 * i, sw: 36, r: hr });
  const s0 = sum;
  const gl: [number, number][] = [];
  void gl;
  return (
    <>
      <Win from={0} to={L3}>
        <Figure g={g} labels sty={{ ...STY, lab: 48, ql: 60 }} />
        <Fan g={g} id="B" start={-999} r={r} />
        <Fan g={g} id="C" start={-999} r={r} />
        <Fan g={g} id="BAD" start={-999} r={r} />
        <Fan g={g} id="CAD" start={-999} r={r} fill={PUR2} />
        <Fan g={g} id="ADC" start={-999} r={r} end={o1 - 2} />
      </Win>
      <Win from={0} to={L3}>
        <Fly items={[{ from: bw, to: dw[0], start: o1 + 4 }, { from: bad, to: dw[1], start: o1 + 16 }]} end={L3} />
        <Tag x={g.D.x + pol(g, 'D', 'C', 'A', 110)[0]} y={g.D.y + pol(g, 'D', 'C', 'A', 110)[1]} at={wf(scene, 1, 'doubled')} size={48}>{tx('2x')}</Tag>
        <Svg>
          <HalfOutline start={sum - 4} hc={hc} hr={hr} />
        </Svg>
        <Fly
          end={L3}
          items={[
            { from: bw, to: hw2(0), start: s0, dur: 22 },
            { from: cw, to: hw2(4), start: s0 + 4, dur: 22 },
            { from: bad, to: hw2(1), start: s0 + 8, dur: 22 },
            { from: cad[0], to: hw2(2), start: s0 + 12, dur: 22, fill: PUR2 },
            { from: cad[1], to: hw2(3), start: s0 + 16, dur: 22, fill: PUR2 },
          ]}
        />
        <Label x={hc.x} y={hc.y + 20} center start={wf(scene, 1, 'pinned')} size={56} weight={900}>180°</Label>
        <Card x={760} y={130} w={1100} h={290} start={0} color={VIO} />
        <Label x={800} y={148} start={wf(scene, 0, 'give')} size={56} weight={900} w={1020}>Give one unknown angle a letter.</Label>
        <Label x={800} y={262} start={wf(scene, 0, 'let')} size={56} weight={900} color={VIO} w={1020}>Let the equal sides copy it around.</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Hunt for these triangles!" />
    </>
  );
};
const HalfOutline: React.FC<{ start: number; hc: P; hr: number }> = ({ start, hc, hr }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <g opacity={ease(f, start, 12)}>
      <path d={`M ${hc.x - hr} ${hc.y} A ${hr} ${hr} 0 0 1 ${hc.x + hr} ${hc.y} Z`} fill="#fff" fillOpacity={0.6} stroke="#9aa3b5" strokeWidth={5} strokeDasharray="14 10" />
    </g>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-name': SolName,
  'sol1-abd': SolAbd,
  'sol1-adc': SolAdc,
  'sol1-close': SolClose,
  'sol1-famous': Famous,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the full figure with all three tick styles and a big "?". No answer, no choices.
const THUMB_STY: Sty = { sw: 10, tl: 50, tg: 18, tw: 8, lab: 96, ql: 135 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Stuck at', <span key="u" style={{ color: RED }}>72°?</span>]}>
    <svg width={690} height={600} viewBox="170 270 1010 640" style={{ overflow: 'visible' }}>
      <ThumbFig />
    </svg>
  </ThumbFrame>
);
const ThumbFig: React.FC = () => <Figure g={BASE} sty={THUMB_STY} q={-30} qDx={34} bare />;

export type { Scene };
