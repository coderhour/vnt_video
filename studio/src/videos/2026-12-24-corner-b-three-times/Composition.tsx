import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-corner-b-three-times';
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
const TEALF = 'rgba(12, 194, 129, 0.40)';
const REDF = 'rgba(239, 67, 67, 0.42)';
const DEEP = '#4b32c3';
const RAD = Math.PI / 180;

// ---------- geometry (px on 1920x1080, from verify.py) ----------
type P = { x: number; y: number };
type Pts = { A: P; B: P; C: P; D: P };
type K = keyof Pts;
const BASE: Pts = { A: { x: 140, y: 717 }, B: { x: 316, y: 283 }, C: { x: 960, y: 717 }, D: { x: 491, y: 717 } };
const VARP: Pts = { A: { x: 140, y: 707 }, B: { x: 324, y: 293 }, C: { x: 960, y: 707 }, D: { x: 508, y: 707 } };
const place = (p: Pts, s: number, ax: number, ay: number): Pts => {
  const m = (q: P): P => ({ x: ax + (q.x - p.A.x) * s, y: ay + (q.y - p.A.y) * s });
  return { A: m(p.A), B: m(p.B), C: m(p.C), D: m(p.D) };
};
const deg = (a: P, b: P) => (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
const dist = (a: P, b: P) => Math.hypot(b.x - a.x, b.y - a.y);
const lerpP = (a: P, b: P, t: number): P => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

/** One wedge: centre, start angle (deg, screen coords), sweep (deg, positive), radius. */
type Wp = { cx: number; cy: number; a0: number; sw: number; r: number };
/** k wedges at vertex v starting on the ray to p1, stepping towards the ray to p2; sw = sweep of each (default: the angle / k). */
const wedges = (g: Pts, v: K, p1: K, p2: K, k: number, r: number, sw?: number): Wp[] => {
  const V = g[v];
  const a1 = deg(V, g[p1]);
  const d = ((deg(V, g[p2]) - a1 + 540) % 360) - 180;
  const s = sw ?? Math.abs(d) / k;
  const dir = d >= 0 ? 1 : -1;
  return Array.from({ length: k }, (_, j) => ({ cx: V.x, cy: V.y, a0: dir > 0 ? a1 + j * s : a1 - (j + 1) * s, sw: s, r }));
};
/** Offset from vertex v along the middle of the angle p1-v-p2, at radius r. */
const pol = (g: Pts, v: K, p1: K, p2: K, r: number): [number, number] => {
  const a1 = deg(g[v], g[p1]);
  const d = ((deg(g[v], g[p2]) - a1 + 540) % 360) - 180;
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
const pulseP = (f: number, w: [number, number] | undefined) => (w ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - w[0]) / (w[1] - w[0])))) : 0);

const Tag: React.FC<{ x: number; y: number; at: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, at: s, end = INF, color = VIO, size = 56, children }) => {
  const f = useCurrentFrame();
  if (f < s || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${Math.min(1.1, pop(f, s))})`, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, opacity: ease(f, s, 6) * (1 - ease(f, end - 6, 6)), textShadow: '0 0 8px #f6f7fb, 0 0 8px #f6f7fb, 0 0 8px #f6f7fb' }}>
      {children}
    </div>
  );
};

type Part = [string | React.ReactNode, number];
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, color = INK, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: INK }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = INK, weight = 800, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = AMB }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Note: React.FC<{ x: number; y: number; start: number; pulse?: [number, number]; children: React.ReactNode }> = ({ x, y, start, pulse, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pulseP(f, pulse);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: '#fff6e5', border: `4px solid ${AMB}`, color: '#8a5600', borderRadius: 999, padding: '6px 28px', fontSize: 48, fontWeight: 800, opacity: ease(f, start, 10), transform: `scale(${1 + 0.1 * p})`, transformOrigin: '0 50%' }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const lineEnd = (s: Scene, i: number) => Math.min(s.lines[i].from + s.lines[i].frames - 4, at(s, i, 0.88));

// ---------- the figure ----------
type TickId = 'ab' | 'bd' | 'cd';
type Sty = { sw: number; tl: number; tg: number; tw: number; lab: number; ql: number };
const STY: Sty = { sw: 6, tl: 28, tg: 9, tw: 4, lab: 56, ql: 80 };
const SMALL: Sty = { sw: 4, tl: 20, tg: 7, tw: 3, lab: 44, ql: 56 };
const TICKS: Record<TickId, [K, K]> = { ab: ['A', 'B'], bd: ['B', 'D'], cd: ['D', 'C'] };
const TickMark: React.FC<{ g: Pts; id: TickId; sty: Sty; color: string; w: number }> = ({ g, id, sty, color, w }) => {
  const [p, q] = TICKS[id];
  const P0 = g[p];
  const Q0 = g[q];
  const L = dist(P0, Q0);
  const ux = (Q0.x - P0.x) / L;
  const uy = (Q0.y - P0.y) / L;
  const mx = (P0.x + Q0.x) / 2;
  const my = (P0.y + Q0.y) / 2;
  return <line x1={mx - (uy * sty.tl) / 2} y1={my + (ux * sty.tl) / 2} x2={mx + (uy * sty.tl) / 2} y2={my - (ux * sty.tl) / 2} stroke={color} strokeWidth={w} strokeLinecap="round" />;
};

type Glow = { pts: K[]; color: string; win: [number, number] };
const Figure: React.FC<{
  g: Pts;
  flash?: Partial<Record<TickId, [number, number]>>;
  glow?: Glow[];
  q?: number;
  qEnd?: number;
  qPulse?: [number, number];
  qDx?: number;
  dRing?: [number, number];
  bdDim?: number; // opacity of the cut BD and its tick
  hideTicks?: boolean;
  labels?: boolean;
  sty?: Sty;
  bare?: boolean;
}> = ({ g, flash = {}, glow = [], q, qEnd = INF, qPulse, dRing, bdDim = 1, hideTicks = false, labels = true, sty = STY, bare = false, qDx = 0 }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, D } = g;
  const win = (w: [number, number]) => ease(f, w[0], 10) * (1 - ease(f, w[1] - 8, 8));
  const aB = deg(A, B);
  const aC = deg(A, Cc);
  const mid = ((aB + aC) / 2) * RAD;
  const qs = q !== undefined && f >= q && f < qEnd ? Math.min(1.1, pop(f, q)) : 0;
  const qp = pulseP(f, qPulse);
  const k = sty.ql / 80;
  const arcR = sty.ql * 1.2;
  const arc = `M ${A.x + arcR * Math.cos(aC * RAD)} ${A.y + arcR * Math.sin(aC * RAD)} A ${arcR} ${arcR} 0 0 0 ${A.x + arcR * Math.cos(aB * RAD)} ${A.y + arcR * Math.sin(aB * RAD)}`;
  const body = (
    <>
      {glow.map((gl, i) => {
        const o = win(gl.win);
        if (o <= 0.01) return null;
        return <polygon key={i} points={gl.pts.map((p) => `${g[p].x},${g[p].y}`).join(' ')} fill={gl.color} fillOpacity={0.12} stroke={gl.color} strokeWidth={sty.sw * 1.8} strokeLinejoin="round" opacity={o} />;
      })}
      <polyline points={`${A.x},${A.y} ${B.x},${B.y} ${Cc.x},${Cc.y} ${A.x},${A.y}`} fill="none" stroke={INK} strokeWidth={sty.sw} strokeLinejoin="round" strokeLinecap="round" />
      <line x1={B.x} y1={B.y} x2={D.x} y2={D.y} stroke={INK} strokeWidth={sty.sw} strokeLinecap="round" opacity={bdDim} />
      {!hideTicks && (['ab', 'bd', 'cd'] as TickId[]).map((id) => {
        const fl = flash[id];
        const h = fl ? win(fl) : 0;
        return (
          <g key={id} opacity={id === 'bd' ? bdDim : 1}>
            <TickMark g={g} id={id} sty={sty} color={h > 0.5 ? AMB : INK} w={h > 0.5 ? sty.tw * 1.8 : sty.tw} />
          </g>
        );
      })}
      {dRing && f >= dRing[0] && f < dRing[1] && (() => {
        const p = (f - dRing[0]) / (dRing[1] - dRing[0]);
        return <circle cx={D.x} cy={D.y} r={14 + 34 * p} fill="none" stroke={AMB} strokeWidth={6} opacity={1 - p * 0.5} />;
      })()}
      {qs > 0 && <path d={arc} fill="none" stroke={VIO} strokeWidth={sty.sw * 0.9} strokeLinecap="round" />}
      {labels && (
        <g fontFamily="inherit" fontWeight={800} fill={INK} fontSize={sty.lab}>
          <text x={A.x - sty.lab * 0.6} y={A.y + sty.lab * 0.95} textAnchor="middle">A</text>
          <text x={B.x} y={B.y - sty.lab * 0.4} textAnchor="middle">B</text>
          <text x={Cc.x + sty.lab * 0.3} y={Cc.y + sty.lab * 0.95} textAnchor="start">C</text>
          <text x={D.x} y={D.y + sty.lab * 1.15} textAnchor="middle">D</text>
        </g>
      )}
      {qs > 0 && (
        <text x={A.x + qDx + (arcR + 52 * k) * Math.cos(mid)} y={A.y + (arcR + 52 * k) * Math.sin(mid) + sty.ql * 0.3} textAnchor="middle" fontWeight={900} fontSize={sty.ql * (1 + 0.25 * qp)} fill={VIO} fontFamily="inherit" opacity={Math.min(1, qs)}>
          ?
        </text>
      )}
    </>
  );
  return bare ? body : <Svg>{body}</Svg>;
};

// ---------- fans of slices ----------
type FanDef = { v: K; p1: K; p2: K; k: number; sw?: number };
const FAN = {
  ABD: { v: 'B', p1: 'A', p2: 'D', k: 1 }, // x
  DBC: { v: 'B', p1: 'C', p2: 'D', k: 2 }, // 2x
  C: { v: 'C', p1: 'B', p2: 'A', k: 2 }, // 2x
  ADB: { v: 'D', p1: 'A', p2: 'B', k: 4 }, // 4x
  A: { v: 'A', p1: 'B', p2: 'C', k: 4 }, // 4x
  B3: { v: 'B', p1: 'A', p2: 'C', k: 3 }, // 3x, the whole corner
} satisfies Record<string, FanDef>;
type FanId = keyof typeof FAN;
const FR = 130;
const fw = (g: Pts, id: FanId, r = FR, over?: Partial<FanDef>): Wp[] => {
  const d = { ...(FAN[id] as FanDef), ...over };
  return wedges(g, d.v, d.p1, d.p2, d.k, r, d.sw);
};

type TagSpec = { node: React.ReactNode; at: number; end?: number; color?: string; off?: [number, number]; size?: number };
const Fan: React.FC<{ ws: Wp[]; start: number; end?: number; fill?: string; tags?: TagSpec[]; pulse?: [number, number][]; gap?: number; tagFrom: P; tagOff: [number, number]; red?: number }> = ({ ws, start, end = INF, fill = PUR, tags = [], pulse = [], gap = 6, tagFrom, tagOff, red }) => {
  const f = useCurrentFrame();
  const o = 1 - ease(f, end - 7, 7);
  const act = pulse.find(([s, e]) => f >= s && f < e);
  const pp = act ? Math.sin(Math.PI * ((f - act[0]) / (act[1] - act[0]))) : 0;
  const isRed = red !== undefined && f >= red;
  return (
    <>
      {f >= start && f < end && (
        <Svg>
          <g opacity={o}>
            {ws.map((w, j) => (
              <Wedge key={j} w={w} fill={isRed ? REDF : fill} stroke={act ? AMB : '#fff'} sk={act ? 5 : 2} scale={ease(f, start + j * gap, 10) * (1 + 0.12 * pp)} />
            ))}
          </g>
        </Svg>
      )}
      {tags.map((t, i) => (
        <Tag key={i} x={tagFrom.x + (t.off ? t.off[0] : tagOff[0])} y={tagFrom.y + (t.off ? t.off[1] : tagOff[1])} at={t.at} end={t.end === undefined ? end : Math.min(t.end, end)} color={t.color ?? (isRed ? RED : VIO)} size={t.size}>
          {t.node}
        </Tag>
      ))}
    </>
  );
};
/** Fan with the tag placed at the middle of its angle. */
const FanAt: React.FC<{ g: Pts; id: FanId; r?: number; tagR?: number; ws?: Wp[] } & Omit<React.ComponentProps<typeof Fan>, 'ws' | 'tagFrom' | 'tagOff'>> = ({ g, id, r = FR, tagR = 165, ws, ...rest }) => {
  const d = FAN[id] as FanDef;
  const w = ws ?? fw(g, id, r);
  const mid = w.length ? w.map((x) => x.a0 + x.sw / 2).reduce((a, b) => a + b, 0) / w.length : 0;
  return <Fan ws={w} tagFrom={g[d.v]} tagOff={id === 'ABD' ? [0, 195] : [tagR * Math.cos(mid * RAD), tagR * Math.sin(mid * RAD)]} {...rest} />;
};

type FlyItem = { from: Wp; to: Wp; start: number; dur?: number; fill?: string };
const Fly: React.FC<{ items: FlyItem[]; end?: number }> = ({ items, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <Svg>
      <g opacity={1 - ease(f, end - 7, 7)}>
        {items.map((it, i) => {
          if (f < it.start) return null;
          const p = ease(f, it.start, it.dur ?? 26);
          const da = ((it.to.a0 - it.from.a0 + 540) % 360) - 180;
          const w: Wp = { cx: it.from.cx + (it.to.cx - it.from.cx) * p, cy: it.from.cy + (it.to.cy - it.from.cy) * p, a0: it.from.a0 + da * p, sw: it.from.sw + (it.to.sw - it.from.sw) * p, r: it.from.r + (it.to.r - it.from.r) * p };
          return <Wedge key={i} w={w} fill={it.fill ?? PUR} />;
        })}
      </g>
    </Svg>
  );
};

/** Arc from the ray to p1 to the ray to p2 at vertex v, drawn on from `start`. */
const ArcAt: React.FC<{ g: Pts; v: K; p1: K; p2: K; r: number; start: number; end?: number; color?: string; w?: number }> = ({ g, v, p1, p2, r, start, end = INF, color = AMB, w = 9 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const c = g[v];
  const a1 = deg(c, g[p1]);
  const d = ((deg(c, g[p2]) - a1 + 540) % 360) - 180;
  const e = a1 + d * ease(f, start, 18);
  return (
    <Svg>
      <path d={`M ${c.x + r * Math.cos(a1 * RAD)} ${c.y + r * Math.sin(a1 * RAD)} A ${r} ${r} 0 0 ${d >= 0 ? 1 : 0} ${c.x + r * Math.cos(e * RAD)} ${c.y + r * Math.sin(e * RAD)}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={1 - ease(f, end - 7, 7)} />
    </Svg>
  );
};

// ---------- choices and prompt ----------
const CH = ['40', '60', '70', '80', '100'];
const Chips: React.FC<{ x: number; y: number; size?: number; start?: number; pulses?: number[]; red?: Record<number, number>; green?: number }> = ({ x, y, size = 48, start = 0, pulses = [], red = {}, green = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const isRed = red[i] !== undefined && f >= red[i];
        const isGreen = i === 3 && f >= green;
        const bg = isGreen ? OK : isRed ? RED : C.card;
        const fg = isGreen || isRed ? '#fff' : INK;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: bg, color: fg, border: `4px solid ${isGreen ? OK : isRed ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 16px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (isGreen ? Math.min(1.1, pop(f, green)) : 1)})` }}>
            <span style={{ color: isGreen || isRed ? '#fff' : C.muted, marginRight: 8 }}>{'ABCDE'[i]}</span>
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
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      In triangle <NB>ABC,</NB> point <NB>D</NB> is on <NB>AC</NB> with {mk(m1, <NB>AB = BD = DC.</NB>)} Also {mk(m2, <NB>∠ABC is 3 times ∠ABD.</NB>)} What is {mk(m3, <NB>∠BAC</NB>)} in degrees?
    </div>
  );
};

// placed figures (A of the drawing moves to these points)
const G_MAIN = BASE; // 140..960 wide, y 283..717
const G_TRY = place(BASE, 0.5, 110, 770);
const G_VAR = VARP;
const G_REC = place(BASE, 0.6, 110, 765);
const RX = 1060;
const RY = [175, 280, 385, 490, 595];
const QX = 1040;
const XT = (a: number, end?: number): TagSpec => ({ node: tx('x'), at: a, end });
const NOTSCALE = 'Figure not drawn to scale';

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const a = (t: number) => at(scene, 0, t);
  return (
    <>
      <Figure g={G_MAIN} q={a(0.05)} flash={{ ab: [a(0.15), a(0.15) + 40], bd: [a(0.3), a(0.3) + 40], cd: [a(0.45), a(0.45) + 40] }} />
      <ArcAt g={G_MAIN} v="B" p1="A" p2="C" r={110} start={a(0.62)} color={AMB} />
      <Tag x={G_MAIN.B.x + 250} y={G_MAIN.B.y + 70} at={a(0.66)} color={AMB} size={64}>clue</Tag>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = G_MAIN;
  const p = [0, 1, 2, 3, 4].map((j) => a(4, 0.1 + 0.16 * j));
  const m = a(2, 0.2);
  return (
    <>
      <Figure
        g={g}
        q={a(3, 0.7)}
        flash={{ ab: [m, m + 40], bd: [m + 30, m + 70], cd: [m + 60, m + 100] }}
        dRing={[a(1, 0.55), a(1, 0.55) + 40]}
        qPulse={[a(3, 0.75), a(3, 0.75) + 50]}
      />
      {/* L4: the whole corner B is 3 times the piece ABD */}
      <ArcAt g={g} v="B" p1="A" p2="C" r={115} start={a(3, 0.2)} color={AMB} />
      <ArcAt g={g} v="B" p1="A" p2="D" r={150} start={a(3, 0.3)} color={TEAL} />
      <Tag x={g.B.x + 320} y={g.B.y + 110} at={a(3, 0.3)} color={AMB} size={56}>3 ×</Tag>
      <Tag x={150} y={340} at={a(3, 0.4)} color={TEAL} size={52}>this piece</Tag>
      <QCard x={QX} y={135} w={800} sz={48} m1={a(2, 0.1)} m2={a(3, 0.05)} m3={a(3, 0.55)} />
      <Chips x={QX} y={525} pulses={p} />
      <Note x={QX} y={640} start={a(1)}>{NOTSCALE}</Note>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = G_MAIN;
  const abd = wedges(g, 'B', 'A', 'D', 1, 200)[0];
  const dbc = wedges(g, 'B', 'C', 'D', 1, 200)[0];
  const f = useCurrentFrame();
  const s1 = a(0, 0.25);
  const s2 = a(0, 0.6);
  const sh = (s: number, w: Wp, fill: string) => <Wedge w={w} fill={fill} scale={ease(f, s, 12)} />;
  return (
    <>
      <Figure g={g} q={a(1, 0.15)} />
      <Svg>
        {f >= s1 && sh(s1, abd, TEALF)}
        {f >= s2 && sh(s2, dbc, PUR)}
      </Svg>
      <Tag x={g.B.x} y={g.B.y + 245} at={s1} color={TEAL} size={48}>∠ABD</Tag>
      <Tag x={g.B.x + 320} y={g.B.y + 130} at={s2} color={VIO} size={52}>∠DBC</Tag>
      <Label x={QX + 40} y={200} start={a(1, 0.1)} size={64} weight={900} color={VIO}>
        Goal: <Tex tex={T`\angle BAC`} size={64} color={VIO} />
      </Label>
      <Note x={QX + 40} y={340} start={a(1, 0.55)} pulse={[a(1, 0.6), a(1, 0.6) + 40]}>{NOTSCALE}</Note>
    </>
  );
};

// ---------- try1 ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={140} w={1240} sz={46} />
    <Chips x={60} y={395} size={48} />
    <Figure g={G_TRY} q={0} sty={SMALL} />
    <Note x={640} y={690} start={-999}>{NOTSCALE}</Note>
    <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const SolName: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = G_MAIN;
  const x1 = a(0, 0.55);
  const w3 = a(1, 0.25);
  const w2 = a(1, 0.65);
  return (
    <>
      <Figure g={g} flash={{ ab: [a(0, 0.2), a(0, 0.2) + 1] }} />
      <FanAt g={g} id="ABD" start={x1} tags={[XT(x1)]} tagR={185} />
      <ArcAt g={g} v="B" p1="A" p2="C" r={250} start={w3} color={AMB} />
      <Tag x={g.B.x + 300 * Math.cos(52 * RAD)} y={g.B.y + 300 * Math.sin(52 * RAD)} at={w3 + 14} color={AMB} size={60}>3x</Tag>
      <FanAt g={g} id="DBC" start={w2} tags={[{ node: tx('2x'), at: w2 + 10 }]} tagR={160} />
      <Eq x={RX} y={RY[0]} parts={[[T`\angle ABD =`, x1 - 6], [T`x`, x1]]} />
      <Eq x={RX} y={RY[1]} parts={[[T`\angle ABC = 3x`, w3]]} />
      <Eq x={RX} y={RY[2]} parts={[[T`\angle DBC = 3x - x =`, w2 - 6], [T`2x`, w2 + 10]]} />
    </>
  );
};

const StaticX: React.FC<{ g: Pts; upto: 'abd' | 'dbc' | 'c' | 'd' | 'a'; xEnd?: number; xLabel?: string }> = ({ g, upto, xEnd, xLabel }) => {
  const lv = ['abd', 'dbc', 'c', 'd', 'a'].indexOf(upto);
  return (
    <>
      <FanAt g={g} id="ABD" start={-999} tagR={200} tags={[{ node: tx('x'), at: -999, end: xEnd }, ...(xLabel ? [{ node: tx(xLabel), at: xEnd ?? INF, color: OK, size: 52 }] : [])]} />
      {lv >= 1 && <FanAt g={g} id="DBC" start={-999} tagR={160} tags={[{ node: tx('2x'), at: -999 }]} />}
      {lv >= 2 && <FanAt g={g} id="C" start={-999} tagR={165} tags={[{ node: tx('2x'), at: -999 }]} />}
    </>
  );
};

const SolDbc: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = G_MAIN;
  const l2 = a(1, 0.2);
  return (
    <>
      <Figure g={g} glow={[{ pts: ['B', 'D', 'C'], color: TEAL, win: [a(0, 0.05), a(1, 0.1)] }]} flash={{ bd: [a(0, 0.3), a(0, 0.3) + 70], cd: [a(0, 0.4), a(0, 0.4) + 70] }} />
      <StaticX g={g} upto="dbc" />
      <Fly items={fw(g, 'DBC').map((w, j) => ({ from: w, to: fw(g, 'C')[j], start: l2 + j * 10 }))} />
      <Tag x={g.C.x - 158} y={g.C.y - 48} at={l2 + 24} size={56}>{tx('2x')}</Tag>
      <Eq x={RX} y={RY[0]} parts={[[T`\angle DBC = 2x`, 0]]} color={C.muted} />
      <Eq x={RX} y={RY[1]} parts={[[T`DB = DC \Rightarrow \angle C = \angle DBC`, a(0, 0.35)]]} size={52} />
      <Eq x={RX} y={RY[2]} parts={[[T`\angle C =`, l2], [T`2x`, l2 + 20]]} />
    </>
  );
};

const SolAbd: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = G_MAIN;
  const d4 = fw(g, 'ADB');
  const a4 = fw(g, 'A');
  const far = a(0, 0.5);
  const l2 = a(1, 0.15);
  const l3 = a(2, 0.3);
  return (
    <>
      <Figure g={g} glow={[{ pts: ['A', 'B', 'D'], color: TEAL, win: [a(2), a(2, 1)] }]} flash={{ ab: [a(2, 0.15), a(2, 0.15) + 60], bd: [a(2, 0.25), a(2, 0.25) + 60] }} />
      <FanAt g={g} id="ABD" start={-999} tagR={200} tags={[{ node: tx('x'), at: -999 }]} />
      <FanAt g={g} id="DBC" start={-999} tagR={160} tags={[{ node: tx('2x'), at: -999 }]} pulse={[[far, far + 40]]} />
      <FanAt g={g} id="C" start={-999} tagR={165} tags={[{ node: tx('2x'), at: -999 }]} pulse={[[far + 10, far + 50]]} />
      <ArcAt g={g} v="D" p1="A" p2="B" r={170} start={a(0, 0.05)} />
      <Card x={RX} y={170} w={780} h={150} start={a(0, 0.45)} />
      <Label x={RX + 36} y={188} start={a(0, 0.45)} size={46} w={710}>outside angle = the two far angles added</Label>
      <Fly items={[...fw(g, 'DBC').map((w, j) => ({ from: w, to: d4[j], start: l2 + j * 8 })), ...fw(g, 'C').map((w, j) => ({ from: w, to: d4[2 + j], start: l2 + 24 + j * 8 }))]} />
      <Tag x={g.D.x - 77} y={g.D.y - 52} at={l2 + 50} size={52}>{tx('4x')}</Tag>
      <Eq x={RX} y={RY[2] - 25} parts={[[T`2x`, l2], [T`+ 2x`, l2 + 22], [T`= 4x`, l2 + 44]]} />
      <Fly items={d4.map((w, j) => ({ from: w, to: a4[j], start: l3 + j * 7 }))} />
      <Tag x={g.A.x + 77} y={g.A.y - 52} at={l3 + 34} size={52}>{tx('4x')}</Tag>
      <Eq x={RX} y={RY[3] - 10} parts={[[T`\angle A = \angle ADB = 4x`, l3 + 10]]} />
    </>
  );
};

const BoxFill: React.FC<{ x: number; y: number; empty: number; rev: number; text: string; w?: number }> = ({ x, y, empty, rev, text, w = 230 }) => {
  const f = useCurrentFrame();
  if (f < empty) return null;
  const shown = f >= rev;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 96, boxSizing: 'border-box', borderRadius: 18, border: shown ? `6px solid ${OK}` : `5px dashed ${VIO}`, background: shown ? '#fff' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 76, fontWeight: 900, color: OK, opacity: ease(f, empty, 8), transform: `scale(${shown ? Math.min(1.15, pop(f, rev)) : 1})` }}>
      {shown ? text : ''}
    </div>
  );
};

const FixedFans: React.FC<{ g: Pts; aTag?: React.ReactNode; aEnd?: number }> = ({ g, aTag, aEnd }) => (
  <>
    <FanAt g={g} id="DBC" start={-999} tagR={160} tags={[{ node: tx('2x'), at: -999 }]} />
    <FanAt g={g} id="C" start={-999} tagR={165} tags={[{ node: tx('2x'), at: -999 }]} />
    <FanAt g={g} id="ADB" start={-999} tagR={92} tags={[{ node: tx('4x'), at: -999 }]} />
    <FanAt g={g} id="A" start={-999} tagR={92} tags={[{ node: aTag ?? tx('4x'), at: -999, end: aEnd }]} />
  </>
);

const SolClose: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = G_MAIN;
  const rev = a(3, 0.05);
  const end = lineEnd(scene, 3);
  const x20 = a(1, 0.8);
  return (
    <>
      <Figure g={g} glow={[{ pts: ['A', 'B', 'D'], color: TEAL, win: [a(0, 0.1), a(1, 0.1)] }]} />
      <FixedFans g={g} aEnd={rev} />
      <FanAt g={g} id="ABD" start={-999} tagR={200} tags={[{ node: tx('x'), at: -999, end: x20 }, { node: '20°', at: x20, color: OK, size: 52, off: [0, 195] }]} />
      <Tag x={g.A.x + 77} y={g.A.y - 52} at={rev} color={OK} size={52}>80°</Tag>
      <Eq x={RX} y={RY[0]} parts={[[T`4x`, a(0, 0.3)], [T`+ 4x`, a(0, 0.45)], [T`+ x`, a(0, 0.6)], [T`= 9x`, a(0, 0.8)]]} />
      <Eq x={RX} y={RY[1]} parts={[[T`9x =`, a(1, 0.15)], [T`180°`, a(1, 0.3)]]} />
      <Eq x={RX} y={RY[2]} parts={[[T`x =`, x20 - 6], [T`20°`, x20]]} lastColor={OK} />
      <Eq x={RX} y={RY[3]} parts={[[T`4 \times 20° =`, a(2, 0.5)]]} end={rev} />
      <Eq x={RX} y={RY[3]} parts={[[T`4 \times 20° =`, rev]]} />
      <BoxFill x={RX + 375} y={RY[3] - 6} empty={a(2, 0.7)} rev={rev} text="80°" />
      <Chips x={1030} y={700} start={0} green={a(3, 0.6)} />
      <Confetti x={RX + 500} y={RY[3] + 30} start={rev} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = G_MAIN;
  const l2 = a(1, 0.1);
  const l4 = a(3, 0.15);
  return (
    <>
      <Figure g={g} bdDim={0.18} hideTicks />
      <FanAt g={g} id="A" start={l2} tagR={100} tags={[{ node: tx('4x'), at: l2 + 20, end: l4 }, { node: '80°', at: l4, color: DEEP }]} />
      <FanAt g={g} id="B3" start={l2 + 20} fill={TEALF} tagR={200} tags={[{ node: tx('3x'), at: l2 + 40, end: l4 + 10, color: TEAL }, { node: '60°', at: l4 + 10, color: TEAL }]} />
      <FanAt g={g} id="C" start={l2 + 40} tagR={165} tags={[{ node: tx('2x'), at: l2 + 60, end: l4 + 20 }, { node: '40°', at: l4 + 20, color: DEEP }]} />
      <Eq x={RX} y={RY[0]} parts={[[T`4x`, a(2, 0.15)], [T`+ 3x`, a(2, 0.3)], [T`+ 2x`, a(2, 0.45)], [T`= 9x`, a(2, 0.6)]]} />
      <Eq x={RX} y={RY[1]} parts={[[T`9x =`, a(2, 0.8)], [T`180°`, a(2, 0.9)]]} />
      <Eq x={RX} y={RY[2]} parts={[[T`80° + 60° + 40° = 180°`, l4]]} size={54} />
      <Eq x={RX} y={RY[3]} parts={[[T`60° = 3 \times 20° \; \checkmark`, a(4, 0.3)]]} lastColor={OK} />
      <Card x={RX} y={600} w={780} h={150} start={a(5, 0.3)} color={VIO} />
      <Label x={RX + 36} y={618} start={a(5, 0.3)} size={46} w={710} weight={900}>All three corners at once? Use the big triangle.</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = G_MAIN;
  const t1 = a(0, 0.3);
  const t2 = a(1, 0.3);
  const t3 = a(2, 0.3);
  const t4 = a(3, 0.3);
  const t5 = a(4, 0.2);
  const t6 = a(5, 0.2);
  const t7 = a(6);
  return (
    <>
      <Figure g={g} />
      <FanAt g={g} id="C" start={t1} end={t2} tagR={165} red={t1} tags={[{ node: '40°', at: t1 + 8, size: 52 }]} />
      <ArcAt g={g} v="B" p1="A" p2="C" r={135} start={t2} end={t3} color={RED} w={12} />
      <Tag x={g.B.x + 150} y={g.B.y + 200} at={t2 + 12} end={t3} color={RED} size={56}>60°</Tag>
      <ArcAt g={g} v="D" p1="C" p2="B" r={150} start={t3} end={t4} color={RED} w={12} />
      <Tag x={g.D.x + 52} y={g.D.y - 50} at={t3 + 12} end={t4} color={RED} size={48}>100°</Tag>
      <Eq x={RX} y={RY[0]} parts={[[T`180° - 80° = 100°`, a(2, 0.5)]]} end={t4} />
      {/* choice C: what the test would look like */}
      <Tag x={g.A.x + 77} y={g.A.y - 52} at={t4} end={t7} color={DEEP} size={52}>70°</Tag>
      <Tag x={g.D.x - 77} y={g.D.y - 52} at={t4 + 14} end={t7} color={DEEP} size={52}>70°</Tag>
      <Tag x={g.B.x} y={g.B.y + 195} at={t4 + 28} end={t7} color={DEEP} size={52}>40°</Tag>
      <Eq x={RX} y={RY[0]} parts={[[T`\angle A = \angle ADB = 70°`, t4]]} size={54} end={t7} />
      <Eq x={RX} y={RY[1]} parts={[[T`\angle ABD = 40°`, t4 + 28]]} size={54} end={t7} />
      <Tag x={g.C.x - 158} y={g.C.y - 48} at={t5} end={t7} color={DEEP} size={52}>35°</Tag>
      <Tag x={g.B.x + 215} y={g.B.y + 215} at={t5 + 10} end={t7} color={DEEP} size={52}>35°</Tag>
      <Eq x={RX} y={RY[2]} parts={[[T`\angle C = \angle DBC = 35°`, t5]]} size={54} end={t7} />
      <Eq x={RX} y={RY[3]} parts={[[T`40° + 35° = 75°`, t6]]} size={54} end={t7} />
      <Eq x={RX} y={RY[4]} parts={[[T`3 \times 40° = 120° \ne 75°`, a(5, 0.6)]]} size={54} color={RED} end={t7} />
      <Tag x={g.A.x + 77} y={g.A.y - 52} at={t7} color={OK} size={52}>80°</Tag>
      <Tag x={g.D.x - 77} y={g.D.y - 52} at={t7} color={OK} size={52}>80°</Tag>
      <Tag x={g.B.x} y={g.B.y + 195} at={t7} color={OK} size={52}>20°</Tag>
      <Tag x={g.C.x - 158} y={g.C.y - 48} at={t7} color={OK} size={52}>40°</Tag>
      <Tag x={g.B.x + 215} y={g.B.y + 215} at={t7} color={OK} size={52}>40°</Tag>
      <Chips x={1030} y={715} start={0} red={{ 0: t1, 1: t2, 4: t3, 2: t4 }} green={t7} />
      <Card x={RX} y={250} w={780} h={190} start={t7} color={VIO} />
      <Label x={RX + 36} y={270} start={t7} size={50} w={710} weight={900}>Write each angle on the picture.</Label>
    </>
  );
};

// ---------- variant ----------
const ArcMark: React.FC<{ g: Pts; v: K; p1: K; p2: K; r: number; color?: string; start: number }> = ({ g, v, p1, p2, r, color = TEAL, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const c = g[v];
  const a1 = deg(c, g[p1]);
  const d = ((deg(c, g[p2]) - a1 + 540) % 360) - 180;
  const m = (a1 + d / 2) * RAD;
  const pt = (ang: number, rr: number) => `${c.x + rr * Math.cos(ang * RAD)} ${c.y + rr * Math.sin(ang * RAD)}`;
  return (
    <Svg>
      <g opacity={ease(f, start, 10)} stroke={color} strokeWidth={8} strokeLinecap="round" fill="none">
        <path d={`M ${pt(a1, r)} A ${r} ${r} 0 0 ${d >= 0 ? 1 : 0} ${pt(a1 + d, r)}`} />
        <line x1={c.x + (r - 18) * Math.cos(m)} y1={c.y + (r - 18) * Math.sin(m)} x2={c.x + (r + 18) * Math.cos(m)} y2={c.y + (r + 18) * Math.sin(m)} />
      </g>
    </Svg>
  );
};

const VarCard: React.FC<{ x: number; y: number; w: number; sz: number; start: number }> = ({ x, y, w, sz, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, start, 8) }}>
      <NB>AB = BD = DC.</NB> BD cuts <NB>∠ABC</NB> in half. <NB>∠BAC = ?</NB>
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = G_VAR;
  return (
    <>
      <Label x={60} y={140} start={a(0)} size={56} weight={900} color={TEAL}>Your turn!</Label>
      <Figure g={g} q={a(1, 0.1)} />
      <ArcMark g={g} v="B" p1="A" p2="D" r={110} start={a(0, 0.45)} />
      <ArcMark g={g} v="B" p1="C" p2="D" r={110} start={a(0, 0.5)} />
      <VarCard x={QX} y={170} w={800} sz={46} start={a(0, 0.3)} />
      <Note x={QX} y={400} start={a(1, 0.2)}>{NOTSCALE}</Note>
    </>
  );
};

const G_VTRY = place(VARP, 0.55, 110, 800);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarCard x={60} y={140} w={1240} sz={50} start={-999} />
    <Figure g={G_VTRY} q={0} sty={SMALL} />
    <ArcMark g={G_VTRY} v="B" p1="A" p2="D" r={60} start={-999} />
    <ArcMark g={G_VTRY} v="B" p1="C" p2="D" r={60} start={-999} />
    <Note x={640} y={700} start={-999}>{NOTSCALE}</Note>
    <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = G_VAR;
  const rev = a(4, 0.05);
  const end = lineEnd(scene, 4);
  const r = 120;
  const bAbd = wedges(g, 'B', 'A', 'D', 1, r)[0];
  const bDbc = wedges(g, 'B', 'C', 'D', 1, r)[0];
  const cW = wedges(g, 'C', 'B', 'A', 1, r)[0];
  const dW = wedges(g, 'D', 'A', 'B', 2, r);
  const aW = wedges(g, 'A', 'B', 'C', 2, r);
  const f = useCurrentFrame();
  const t1 = a(0, 0.15);
  const t2 = a(0, 0.38);
  const t3 = a(0, 0.72);
  const l2 = a(1, 0.12);
  const l2b = a(1, 0.55);
  const mid = (w: Wp, rr: number): [number, number] => [w.cx + rr * Math.cos((w.a0 + w.sw / 2) * RAD), w.cy + rr * Math.sin((w.a0 + w.sw / 2) * RAD)];
  const pop1 = (s: number, w: Wp) => (f >= s ? <Wedge w={w} fill={PUR} scale={ease(f, s, 12)} /> : null);
  const tagX = (s: number, w: Wp, rr: number, end?: number) => {
    const [x, y] = mid(w, rr);
    return <Tag x={x} y={y} at={s + 8} end={end} size={52}>{tx('x')}</Tag>;
  };
  return (
    <>
      <Figure g={g} />
      <ArcMark g={g} v="B" p1="A" p2="D" r={200} start={-999} />
      <ArcMark g={g} v="B" p1="C" p2="D" r={200} start={-999} />
      <Svg>
        {pop1(t1, bAbd)}
        {pop1(t2, bDbc)}
        {pop1(t3, cW)}
      </Svg>
      {tagX(t1, bAbd, 175)}
      {tagX(t2, bDbc, 170)}
      {tagX(t3, cW, 150)}
      <Fly items={[{ from: bDbc, to: dW[0], start: l2 }, { from: cW, to: dW[1], start: l2 + 12 }, { from: dW[0], to: aW[0], start: l2b }, { from: dW[1], to: aW[1], start: l2b + 10 }]} />
      <Tag x={g.D.x - 142} y={g.D.y - 48} at={l2 + 34} size={52}>{tx('2x')}</Tag>
      <Tag x={g.A.x + 120} y={g.A.y - 105} at={l2b + 26} end={rev} size={52}>{tx('2x')}</Tag>
      <Tag x={g.A.x + 120} y={g.A.y - 105} at={rev} color={OK} size={56}>72°</Tag>
      <Eq x={RX} y={RY[0]} parts={[[T`x + x = 2x`, l2 + 14]]} />
      <Eq x={RX} y={RY[1]} parts={[[T`2x`, a(2, 0.2)], [T`+ 2x`, a(2, 0.3)], [T`+ x`, a(2, 0.4)], [T`= 5x`, a(2, 0.5)]]} />
      <Eq x={RX} y={RY[2]} parts={[[T`5x =`, a(2, 0.6)], [T`180°`, a(2, 0.7)]]} />
      <Eq x={RX} y={RY[3]} parts={[[T`x =`, a(2, 0.88)], [T`36°`, a(2, 0.92)]]} lastColor={OK} />
      <Eq x={RX} y={RY[4]} parts={[[T`2 \times 36° =`, a(3, 0.4)]]} end={rev} />
      <Eq x={RX} y={RY[4]} parts={[[T`2 \times 36° =`, rev]]} />
      <BoxFill x={RX + 345} y={RY[4] - 6} empty={a(3, 0.6)} rev={rev} text="72°" />
      <Confetti x={RX + 450} y={RY[4] + 30} start={rev} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = G_REC;
  const r = 70;
  const L3 = a(2);
  const c = (id: FanId, j = 0) => fw(g, id, r)[j];
  const s0 = a(0, 0.35);
  return (
    <>
      <Win to={L3}>
        <Figure g={g} sty={SMALL} />
        <Fly end={L3} items={[
          { from: c('ABD'), to: c('ABD'), start: s0 - 10, dur: 1 },
          { from: c('ABD'), to: c('C'), start: s0 + 20, dur: 24 },
          { from: c('C'), to: c('ADB'), start: s0 + 56, dur: 24 },
          { from: c('ADB'), to: c('A'), start: s0 + 92, dur: 24 },
        ]} />
        <Card x={RX - 20} y={150} w={800} h={290} start={a(0, 0.1)} color={VIO} />
        <Label x={RX + 16} y={170} start={a(0, 0.1)} size={52} weight={900} w={740}>Name one small piece.</Label>
        <Label x={RX + 16} y={290} start={a(0, 0.5)} size={52} weight={900} color={VIO} w={740}>Let the equal sides carry it around.</Label>
        <Eq x={RX} y={520} parts={[[T`9x = 180°`, a(1, 0.45)]]} size={96} lastColor={OK} />
      </Win>
      <SignOff start={a(2, 0.1)} text="Chase on!" />
    </>
  );
};
const Win: React.FC<{ to?: number; children: React.ReactNode }> = ({ to = INF, children }) => {
  const f = useCurrentFrame();
  if (f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, to - 8, 8) }}>{children}</div>;
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-name': SolName,
  'sol1-dbc': SolDbc,
  'sol1-abd': SolAbd,
  'sol1-close': SolClose,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the figure with its three ticks and a big "?" at A. No degrees, no x.
const THUMB_STY: Sty = { sw: 12, tl: 56, tg: 18, tw: 8, lab: 96, ql: 110 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Is That', <span key="u" style={{ color: RED }}>Enough?</span>]}>
    <svg width={700} height={450} viewBox="10 170 1080 650" style={{ overflow: 'visible' }}>
      <Figure g={G_MAIN} sty={THUMB_STY} q={-30} bare />
    </svg>
  </ThumbFrame>
);

export type { Scene };
