import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-turn-the-painted-cube';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = C.ink;
const BL = '#3b82f6', YE = '#facc15', PK = '#f472b6', OR = '#fb923c', GY = '#94a3b8'; // paint colors
const P = [BL, YE, PK, OR, GY];
const TEAL = '#0cc281';
const PUR = '#7b61ff';
const AMBR = '#f59e0b';

/** Scene-relative frame of a spoken phrase in line i: the phrase's position in the caption, spread over the line's speech. */
const wf = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => {
  const l = s.lines[i];
  const cap = l.caption.toLowerCase();
  let idx = -1;
  for (let k = 0; k <= nth; k++) {
    idx = cap.indexOf(phrase.toLowerCase(), idx + 1);
    if (idx < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  }
  return l.from + 6 + Math.round((idx / cap.length) * (l.frames - 26)) + off;
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- small building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX, nodes are 52 px text. */
const EqRow: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; beat?: number }> = ({
  x, y, parts, size = 64, center = false, color = INK, lastColor, end = INF, beat,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  const bs = beat !== undefined ? 1 + 0.08 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - beat) / 22))) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'}) scale(${bs})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 52, fontWeight: 800, color: INK }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Dot: React.FC<{ x: number; y: number; r?: number; c: string; start?: number; end?: number }> = ({ x, y, r = 28, c, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: c, boxShadow: '0 3px 10px rgba(30,40,80,0.2)', transform: `scale(${Math.min(1, pop(f, start))})` }} />;
};
const InDot: React.FC<{ c: string }> = ({ c }) => <span style={{ display: 'inline-block', width: 44, height: 44, borderRadius: '50%', background: c, boxShadow: '0 2px 6px rgba(30,40,80,0.25)' }} />;

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; glow?: boolean }> = ({ x, y, w, h, start, end = INF, color = '#cfd4e2', glow = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: glow ? `0 0 28px ${color}` : '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const XMark: React.FC<{ x: number; y: number; r?: number; start: number; end?: number; w?: number; bg?: boolean }> = ({ x, y, r = 40, start, end = INF, w = 14, bg = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <svg style={{ position: 'absolute', left: x - r, top: y - r, overflow: 'visible' }} width={2 * r} height={2 * r}>
      <g transform={`translate(${r} ${r}) scale(${Math.min(1.1, p)})`} stroke={RED} strokeWidth={w} strokeLinecap="round">
        {bg && <circle r={r * 1.05} fill="#fff" stroke={RED} strokeWidth={5} />}
        <line x1={-r * 0.7} y1={-r * 0.7} x2={r * 0.7} y2={r * 0.7} />
        <line x1={r * 0.7} y1={-r * 0.7} x2={-r * 0.7} y2={r * 0.7} />
      </g>
    </svg>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


// ---------- the projected 3D cube ----------
type F6 = 'top' | 'bottom' | 'front' | 'back' | 'left' | 'right';
type V3 = [number, number, number];
type M3 = number[][];
const ALL: F6[] = ['top', 'bottom', 'front', 'back', 'left', 'right'];
const NORM: Record<F6, V3> = { top: [0, 1, 0], bottom: [0, -1, 0], front: [0, 0, 1], back: [0, 0, -1], right: [1, 0, 0], left: [-1, 0, 0] };
const QUAD: Record<F6, V3[]> = {
  top: [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]],
  bottom: [[-1, -1, 1], [1, -1, 1], [1, -1, -1], [-1, -1, -1]],
  front: [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]],
  back: [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1]],
  right: [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]],
  left: [[-1, -1, 1], [-1, -1, -1], [-1, 1, -1], [-1, 1, 1]],
};
// view: camera up-right-front (we see top, front, right)
const TH = (30 * Math.PI) / 180, PH = (22 * Math.PI) / 180;
const VD: V3 = [Math.sin(TH) * Math.cos(PH), Math.sin(PH), Math.cos(TH) * Math.cos(PH)];
const VR: V3 = [Math.cos(TH), 0, -Math.sin(TH)];
const VU: V3 = [-Math.sin(PH) * Math.sin(TH), Math.cos(PH), -Math.sin(PH) * Math.cos(TH)];
const dot3 = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const rotM = (ax: 'x' | 'y' | 'z', a: number): M3 => {
  const c = Math.cos(a), s = Math.sin(a);
  return ax === 'x' ? [[1, 0, 0], [0, c, -s], [0, s, c]] : ax === 'y' ? [[c, 0, s], [0, 1, 0], [-s, 0, c]] : [[c, -s, 0], [s, c, 0], [0, 0, 1]];
};
const mul = (A: M3, B: M3): M3 => A.map((r) => [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
const app = (M: M3, v: V3): V3 => [dot3(M[0] as V3, v), dot3(M[1] as V3, v), dot3(M[2] as V3, v)];
const faceOf = (v: V3): F6 => ALL.reduce((b, k) => (dot3(NORM[k], v) > dot3(NORM[b], v) ? k : b), 'top' as F6);

type Turn = { ax: 'x' | 'y' | 'z'; deg: number; from: number; dur?: number };
/** Rotation after the turns at frame f (smooth), or snapped at each turn's midpoint (discrete = who sits where). */
const matAt = (turns: Turn[], f: number, discrete = false): M3 => {
  let M: M3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (const t of turns) {
    const d = t.dur ?? 34;
    const p = discrete ? (f >= t.from + d / 2 ? 1 : 0) : ease(f, t.from, d);
    M = mul(rotM(t.ax, (t.deg * Math.PI * p) / 180), M);
  }
  return M;
};
type PaintV = string | [string, number] | undefined;
type PaintSpec = Partial<Record<F6, PaintV>>;
const colorAt = (v: PaintV, f: number): string | null => (v === undefined ? null : typeof v === 'string' ? v : f >= v[1] ? v[0] : null);
/** Which color sits at each world face at frame f (null = unpainted). */
const worldPaint = (paint: PaintSpec, turns: Turn[], f: number): Record<F6, string | null> => {
  const M = matAt(turns, f, true);
  const out = {} as Record<F6, string | null>;
  ALL.forEach((k) => (out[k] = null));
  ALL.forEach((b) => {
    out[faceOf(app(M, NORM[b]))] = colorAt(paint[b], f);
  });
  return out;
};
const stripOf = (w: Record<F6, string | null>): (string | null)[] => [w.top, w.bottom, w.front, w.back, w.left, w.right];

type Tag = { from: number; to?: number; color?: string; bold?: boolean };
type CubeProps = {
  cx: number; cy: number; s?: number; start?: number; end?: number; paint?: PaintSpec; turns?: Turn[];
  ring?: Partial<Record<F6, { c: string; from: number; to?: number } | { c: string; from: number; to?: number }[]>>; labels?: Partial<Record<F6, number>>;
  tags?: Partial<Record<'bottom' | 'back' | 'left', Tag>>; edge?: { a: V3; b: V3; from: number; to: number; c?: string };
  dot?: { at: V3; from: number; c?: string }; sw?: number; arrows?: boolean; ghost?: boolean;
};
const CubeG: React.FC<CubeProps> = ({ cx, cy, s = 150, start = 0, end = INF, paint = {}, turns = [], ring = {}, labels = {}, tags = {}, edge, dot, sw = 5, arrows = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const M = matAt(turns, f);
  const pw = (p: V3): [number, number] => [cx + s * dot3(p, VR), cy - s * dot3(p, VU)];
  const pb = (p: V3) => pw(app(M, p));
  const wp = worldPaint(paint, turns, f);
  // hidden corner + its 3 dashed edges
  const corners: V3[] = [];
  for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) corners.push([a, b, c]);
  const hid = corners.reduce((b, v) => (dot3(app(M, v), VD) < dot3(app(M, b), VD) ? v : b), corners[0]);
  const H = pb(hid);
  const nb: V3[] = [[-hid[0], hid[1], hid[2]], [hid[0], -hid[1], hid[2]], [hid[0], hid[1], -hid[2]]];
  const arcs = turns.filter((t) => f >= t.from - 4 && f < t.from + (t.dur ?? 34) + 10);
  return (
    <g opacity={o}>
      {nb.map((v, i) => {
        const q = pb(v);
        return <line key={i} x1={H[0]} y1={H[1]} x2={q[0]} y2={q[1]} stroke="#9aa3b5" strokeWidth={Math.max(2, sw * 0.7)} strokeDasharray="12 9" />;
      })}
      {ALL.map((b) => {
        const n = app(M, NORM[b]);
        if (dot3(n, VD) <= 0.01) return null;
        const pts = QUAD[b].map((v) => pb(v).join(',')).join(' ');
        const col = colorAt(paint[b], f);
        const rgs = ([] as { c: string; from: number; to?: number }[]).concat(ring[b] ?? []);
        const ctr = pw(app(M, NORM[b]));
        return (
          <g key={b}>
            <polygon points={pts} fill={col ?? '#fff'} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
            {rgs.map((rg, ri) => f >= rg.from && f < (rg.to ?? INF) && <polygon key={ri} points={pts} fill="none" stroke={rg.c} strokeWidth={sw + 8} opacity={ease(f, rg.from, 8) * (1 - ease(f, (rg.to ?? INF) - 7, 7))} strokeLinejoin="round" />)}
            {labels[b] !== undefined && <text x={ctr[0]} y={ctr[1]} fontSize={44} fontWeight={900} fill={INK} textAnchor="middle" dominantBaseline="middle" opacity={ease(f, labels[b]!, 8)} style={{ paintOrder: 'stroke', stroke: 'rgba(255,255,255,0.85)', strokeWidth: 8 }}>{b}</text>}
          </g>
        );
      })}
      {edge && f >= edge.from && f < edge.to && (() => {
        const a = pw(edge.a), b = pw(edge.b);
        const pulse = 0.5 + 0.5 * Math.sin(((f - edge.from) / 9) * Math.PI);
        return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={edge.c ?? AMB} strokeWidth={10 + 8 * pulse} strokeLinecap="round" opacity={ease(f, edge.from, 6) * (1 - ease(f, edge.to - 8, 8))} />;
      })()}
      {(['bottom', 'back', 'left'] as const).map((k) => {
        const tg = tags[k];
        if (!tg || f < tg.from || f >= (tg.to ?? INF)) return null;
        const n = NORM[k];
        const d0 = pw(n), t0 = pw([n[0] * 1.95, n[1] * 1.95, n[2] * 1.95]);
        const col = tg.color ?? '#7d8699';
        const a = ease(f, tg.from, 8);
        const anchor = k === 'back' ? 'start' : k === 'left' ? 'end' : 'middle';
        const dx = k === 'back' ? 10 : k === 'left' ? -10 : 0;
        const dy = k === 'bottom' ? 34 : 0;
        return (
          <g key={k} opacity={a}>
            <line x1={d0[0]} y1={d0[1]} x2={t0[0]} y2={t0[1]} stroke={col} strokeWidth={tg.bold ? 6 : 4} />
            <circle cx={d0[0]} cy={d0[1]} r={15} fill={wp[k] ?? '#fff'} stroke={col} strokeWidth={5} />
            <text x={t0[0] + dx} y={t0[1] + dy} fontSize={40} fontWeight={tg.bold ? 900 : 700} fill={col} textAnchor={anchor} dominantBaseline="middle" style={{ paintOrder: 'stroke', stroke: 'rgba(246,247,251,0.9)', strokeWidth: 8 }}>{k}</text>
          </g>
        );
      })}
      {dot && f >= dot.from && (() => {
        const p = pw(dot.at);
        return <circle cx={p[0]} cy={p[1]} r={20 * Math.min(1.15, pop(f, dot.from))} fill={dot.c ?? INK} stroke="#fff" strokeWidth={5} />;
      })()}
      {arrows && arcs.map((t, i) => {
        const d = t.dur ?? 34;
        const a = ease(f, t.from - 4, 8) * (1 - ease(f, t.from + d, 10));
        const pts: [number, number][] = [];
        const N = 22;
        for (let k = 0; k <= N; k++) {
          const u = k / N;
          let p: V3;
          if (t.ax === 'y') {
            const ph = ((-25 + 135 * u) * Math.PI) / 180;
            p = [1.7 * Math.sin(ph), 1.55, 1.7 * Math.cos(ph)];
          } else {
            const ps = ((15 + 190 * u) * Math.PI) / 180;
            p = [1.8 * Math.cos(ps), 1.8 * Math.sin(ps), 1.7];
          }
          pts.push(pw(p));
        }
        const e = pts[N], q = pts[N - 2];
        const ang = Math.atan2(e[1] - q[1], e[0] - q[0]);
        const hx = (r: number, da: number): string => `${e[0] + r * Math.cos(ang + da)},${e[1] + r * Math.sin(ang + da)}`;
        return (
          <g key={i} opacity={a}>
            <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={VIO} strokeWidth={Math.max(6, s / 14)} strokeLinecap="round" />
            <polygon points={`${e[0] + Math.cos(ang) * 22},${e[1] + Math.sin(ang) * 22} ${hx(24, 2.6)} ${hx(24, -2.6)}`} fill={VIO} />
          </g>
        );
      })}
    </g>
  );
};
const Cube: React.FC<CubeProps> = (p) => (
  <Svg>
    <CubeG {...p} />
  </Svg>
);
/** A static cube from the 3 visible colors + the 3 hidden ones as pair colors: top/bottom a, front/back b, left/right c. */
const pairPaint = (a: string, b: string, c: string): PaintSpec => ({ top: a, bottom: a, front: b, back: b, left: c, right: c });
const BASE3 = pairPaint(BL, YE, PK);
const BASE4: PaintSpec = { top: PK, bottom: OR, front: BL, back: BL, left: YE, right: YE };

// ---------- pair strip ----------
const PAIRS: { name: string; c: string; ia: number; ib: number }[] = [
  { name: 'top | bottom', c: TEAL, ia: 0, ib: 1 },
  { name: 'front | back', c: PUR, ia: 2, ib: 3 },
  { name: 'left | right', c: AMBR, ia: 4, ib: 5 },
];
const Sq: React.FC<{ c: string | null; pc: string }> = ({ c, pc }) => (
  <div style={{ width: 56, height: 56, boxSizing: 'border-box', borderRadius: 12, background: c === 'ghost' ? `${pc}33` : c ?? '#fff', border: `4px solid ${c === null || c === 'ghost' ? '#cfd4e2' : INK}` }} />
);
const PairStrip: React.FC<{ x: number; y: number; colors: (string | null)[]; start?: number; end?: number; horizontal?: boolean }> = ({ x, y, colors, start = 0, end = INF, horizontal = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: horizontal ? 'row' : 'column', gap: 14, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {PAIRS.map((p, i) => {
        const a = colors[p.ia], b = colors[p.ib];
        const sym = a === null || b === null ? '?' : a === b ? '=' : '≠';
        return (
          <div key={i} style={{ width: 300, boxSizing: 'border-box', background: '#fff', border: `5px solid ${p.c}`, borderRadius: 22, padding: '4px 0 10px', textAlign: 'center' }}>
            <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, lineHeight: 1.2 }}>{p.name}</div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
              <Sq c={a} pc={p.c} />
              <span style={{ fontSize: 60, fontWeight: 900, color: sym === '=' ? TEAL : sym === '≠' ? VIO : C.muted, width: 44, lineHeight: 1 }}>{sym}</span>
              <Sq c={b} pc={p.c} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card and choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m?: number[] }> = ({ x = 60, y = 150, w, sz = 46, m = [INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.34, ...fadeUp(f, 0, 8) }}>
      Each face of a cube is painted {mk(m[0], 'one of 4 colors')} so that {mk(m[1], 'faces sharing an edge have different colors')}. {mk(m[2], 'Not every color has to be used')}. Two cubes count as the same if one can be {mk(m[3], 'rotated to look like the other')}. How many different cubes are there?
    </div>
  );
};
const CHOICES = ['4', '6', '10', '15', '30'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; reds?: [number, number, number][]; end?: number }> = ({
  x, y, size = 52, pulses = [], greenAt = INF, start = 0, reds = [], end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const red = reds.some(([k, a, b]) => k === i && f >= a && f < b);
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : red ? RED : C.card, color: green || red ? '#fff' : INK, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green || red ? '#fff' : VIO, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const Swatches: React.FC<{ x: number; y: number; n: number; start: number; gap?: number; r?: number; horizontal?: boolean }> = ({ x, y, n, start, gap = 120, r = 44, horizontal = false }) => (
  <>
    {Array.from({ length: n }, (_, i) => (
      <Dot key={i} x={horizontal ? x + i * gap : x} y={horizontal ? y : y + i * gap} r={r} c={P[i]} start={start + i * 3} />
    ))}
  </>
);
/** Six still-cube placements of blue / yellow / pink on the 3 pairs (top, front, side pair colors). */
const PLACE: [string, string, string][] = [[BL, YE, PK], [BL, PK, YE], [YE, BL, PK], [YE, PK, BL], [PK, BL, YE], [PK, YE, BL]];
const Looks: React.FC<{ x: number; y: number; s: number; dx: number; dy?: number; cols?: number; start: number; step?: number; turnIdx?: number; turnAt?: number }> = ({ x, y, s, dx, dy = 0, cols = 3, start, step = 8, turnIdx = -1, turnAt = 0 }) => (
  <Svg>
    {PLACE.map((p, i) => (
      <CubeG key={i} cx={x + (i % cols) * dx} cy={y + Math.floor(i / cols) * dy} s={s} start={start + i * step} paint={pairPaint(...p)} sw={3} turns={i === turnIdx ? [{ ax: 'y', deg: 90, from: turnAt, dur: 40 }] : []} arrows={false} />
    ))}
  </Svg>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const six = wf(scene, 0, 'six', -6);
  const L2 = at(scene, 1);
  return (
    <>
      <Cube cx={640} cy={500} s={185} paint={BASE3} turns={[{ ax: 'y', deg: 90, from: 16, dur: 170 }]} arrows={false} />
      <Label x={1150} y={160} start={wf(scene, 0, 'four')} size={56} weight={900}>4 colors</Label>
      <Swatches x={1190} y={290} n={4} start={wf(scene, 0, 'four')} gap={125} r={46} />
      <Chip x={1620} y={330} center start={six} color={RED} soft size={110}>6?</Chip>
      <XMark x={1620} y={410} r={96} start={L2 + 4} w={16} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const m = [wf(scene, 1, 'four colors'), wf(scene, 2, 'share an edge'), wf(scene, 2, 'not every'), wf(scene, 3, 'turn one')];
  const pul = ['four', 'six', 'ten', 'fifteen', 'thirty'].map((w) => wf(scene, 4, w));
  return (
    <>
      <Cube cx={380} cy={450} s={125} paint={BASE3} turns={[{ ax: 'y', deg: 90, from: L3 + 30, dur: 40 }]}
        edge={{ a: [-1, 1, 1], b: [1, 1, 1], from: L2 + 80, to: L3 - 6 }} />
      <QCard x={720} y={150} w={1140} sz={46} m={m} />
      <ChoiceRow x={720} y={640} size={58} pulses={pul} />
      <Win from={L2 + 80} to={L3 - 6}>
        <Label x={380} y={640} center start={L2 + 80} size={44} color={AMBR}>shared edge</Label>
      </Win>
      <Win from={L3} to={L4}>
        <Label x={380} y={700} center start={L3 + 30} size={44} color={VIO}>turn it</Label>
      </Win>
    </>
  );
};

// ---------- asked ----------
const GoalCard: React.FC<{ y: number; start: number; n: string; children: React.ReactNode }> = ({ y, start, n, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 1800, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 28, padding: '12px 36px', fontSize: 52, fontWeight: 800, display: 'flex', gap: 24, alignItems: 'center', ...fadeUp(f, start, 10) }}>
      <span style={{ color: VIO, fontSize: 60 }}>{n}</span>
      <span>{children}</span>
    </div>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <GoalCard y={150} start={4} n="1">Touching faces: different colors · some colors may sit out</GoalCard>
      <GoalCard y={290} start={L2 + 2} n="2">Turning is free: cubes that turn into each other count once</GoalCard>
      <ChoiceRow x={60} y={440} size={50} />
      <Cube cx={560} cy={690} s={105} paint={BASE3} start={L2 + 10} arrows={false} />
      <Cube cx={1360} cy={690} s={105} paint={BASE3} start={L2 + 10} turns={[{ ax: 'y', deg: 90, from: L2 + 55, dur: 40 }]} />
      <Chip x={960} y={640} center start={L2 + 70} color={TEAL} size={56}>= same cube</Chip>
    </>
  );
};

// ---------- try1 ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1000} sz={44} />
    <ChoiceRow x={60} y={680} size={52} />
    <Cube cx={1230} cy={330} s={70} paint={BASE3} arrows={false} />
    <Countdown scene={scene} seconds={5} x={1650} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: facts ----------
const FX = 520, FY = 480, FS = 170;
const Facts: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const topOn = wf(scene, 0, 'every face'), nbOn = wf(scene, 0, 'four others'), oppOn = wf(scene, 0, 'opposite');
  const tb = wf(scene, 1, 'top and bottom'), fb = wf(scene, 1, 'front and back'), lr = wf(scene, 1, 'left and right');
  const c1 = wf(scene, 3, 'three different', -30), c2 = wf(scene, 3, 'three different', -10), c3 = wf(scene, 3, 'three different', 10);
  const ringL1 = { top: { c: AMB, from: topOn, to: L2 }, front: { c: AMB, from: nbOn, to: L2 }, right: { c: AMB, from: nbOn, to: L2 } };
  const ringL2 = { top: { c: TEAL, from: tb, to: L4 }, front: { c: PUR, from: fb, to: L4 }, right: { c: AMBR, from: lr, to: L4 } };
  const paint: PaintSpec = { top: [BL, c1], front: [YE, c2], right: [PK, c3] };
  const empty = [null, null, null, null, null, null];
  void f;
  return (
    <>
      <Cube cx={FX} cy={FY} s={FS} paint={paint} ring={{ top: [ringL1.top, ringL2.top], front: [ringL1.front, ringL2.front], right: [ringL1.right, ringL2.right] }} labels={{ top: 6, front: 6, right: 6 }}
        tags={{ back: { from: nbOn, color: f >= nbOn && f < L2 ? AMB : undefined }, left: { from: nbOn, color: f >= nbOn && f < L2 ? AMB : undefined }, bottom: { from: oppOn, color: f >= oppOn && f < L2 ? VIO : undefined, bold: true } }}
        dot={{ at: [1, 1, 1], from: L4 + 6, c: INK }} />
      {/* L1 */}
      <Label x={1000} y={190} start={nbOn} end={L2} size={56} color={AMBR} weight={900}>each face touches 4 others</Label>
      <Label x={1000} y={290} start={oppOn} end={L2} size={56} color={VIO} weight={900}>its opposite: no touching</Label>
      {/* L2 */}
      <PairStrip x={1000} y={330} colors={empty} start={L2 + 4} end={L4} />
      <Label x={1340} y={330} start={L2 + 10} end={L3} size={52} w={540} weight={900}>only opposite faces may share a color</Label>
      {/* L3 */}
      <Label x={1340} y={330} start={L3 + 4} end={L4} size={52} w={540} weight={900}>different pairs never share a color</Label>
      <Svg>
        {[[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b], i) => (
          <line key={i} x1={1590 - 40} y1={552 + a * 120} x2={1680} y2={552 + b * 120} stroke="#9aa3b5" strokeWidth={5} opacity={ease(f, L3 + 22 + i * 5, 8) * (f < L4 ? 1 : 0)} />
        ))}
      </Svg>
      {[[1400, 520, 'top', TEAL, 0], [1400, 640, 'bottom', TEAL, 1], [1680, 520, 'front', PUR, 2], [1680, 640, 'back', PUR, 3]].map(([x, y, n, c], i) => (
        <Chip key={i} x={x as number} y={y as number} start={L3 + 14 + i * 3} end={L4} color={c as string} size={42} soft>{n as string}</Chip>
      ))}
      {/* L4 */}
      <Label x={1000} y={200} start={L4 + 6} end={L5} size={56} w={860} weight={900}>3 faces meet at a corner</Label>
      <Label x={1000} y={330} start={c3 + 4} end={L5} size={56} w={860} weight={900} color={GRN}>→ 3 different colors</Label>
      {/* L5 */}
      <Card x={1000} y={230} w={860} h={150} start={L5 + 4} color={TEAL} />
      <Label x={1040} y={262} start={L5 + 8} size={60} weight={900} color={TEAL}>Case 1: 3 colors</Label>
      <Card x={1000} y={430} w={860} h={150} start={wf(scene, 4, 'or all four')} color={PUR} />
      <Label x={1040} y={462} start={wf(scene, 4, 'or all four') + 4} size={60} weight={900} color={PUR}>Case 2: all 4 colors</Label>
    </>
  );
};

// ---------- solution 1: three colors ----------
const Three: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const cB = wf(scene, 2, 'blue'), cY = wf(scene, 2, 'yellow'), cP = wf(scene, 2, 'pink');
  const paint: PaintSpec = { top: [BL, cB], bottom: [BL, cB], front: [YE, cY], back: [YE, cY], left: [PK, cP], right: [PK, cP] };
  const wp = worldPaint(paint, [], f);
  const ghost: (string | null)[] = ['ghost', 'ghost', 'ghost', 'ghost', 'ghost', 'ghost'];
  const strip = f < cB ? ghost : stripOf(wp).map((c, i) => c ?? ghost[i]);
  const sets: [string, string][] = [['', ''], ['', ''], ['', ''], ['', '']];
  void sets;
  const SETS = [[BL, YE, PK, OR], [BL, YE, OR, PK], [BL, PK, OR, YE], [YE, PK, OR, BL]]; // last = left out
  return (
    <>
      <Label x={60} y={135} start={4} end={L5} size={60} weight={900} color={TEAL}>Case 1: exactly 3 colors</Label>
      <Win to={L5}>
        <Cube cx={400} cy={500} s={140} paint={paint} labels={{}} tags={f >= L3 ? { bottom: { from: cB }, back: { from: cY }, left: { from: cP } } : {}} />
      </Win>
      <Label x={1080} y={290} start={wf(scene, 0, 'each color')} end={L2} size={54} w={780} weight={800}>each color: at most one opposite pair</Label>
      <PairStrip x={720} y={290} colors={strip} start={L2 + 2} end={L5} />
      <Label x={1080} y={290} start={L2 + 10} end={L4} size={54} w={780} weight={900} color={TEAL}>3 colors → 3 matched pairs</Label>
      {/* L4: the six placements */}
      <Win from={L4} to={L5}>
        <Looks x={1210} y={400} s={62} dx={285} dy={235} start={L4 + 4} step={9} turnIdx={1} turnAt={wf(scene, 3, 'turned', -40)} />
        <Label x={1495} y={170} center start={wf(scene, 3, 'turned', 4)} size={52} weight={900} color={TEAL}>all the same cube</Label>
        <Svg>
          <path d="M1120 262 L1120 242 L1870 242 L1870 262" fill="none" stroke={TEAL} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, wf(scene, 3, 'turned', 4), 12)} />
        </Svg>
      </Win>
      {/* L5: color sets */}
      {SETS.map((st, i) => {
        const a = wf(scene, 4, 'leave one out', -30 + i * 10);
        return (
          <div key={i}>
            <Card x={90 + i * 440} y={260} w={400} h={140} start={L5 + 4 + i * 8} color={TEAL} />
            {st.map((c, k) => (
              <Dot key={k} x={90 + i * 440 + 58 + k * 94} y={330} r={30} c={k === 3 ? '#d5d9e3' : c} start={L5 + 8 + i * 8 + k * 2} />
            ))}
            <XMark x={90 + i * 440 + 58 + 3 * 94} y={330} r={22} w={7} start={a + 40} />
          </div>
        );
      })}
      <Label x={960} y={450} center start={wf(scene, 4, 'leave one out')} end={INF} size={60} weight={900}>leave one out: 4 ways</Label>
      <Chip x={960} y={560} center start={wf(scene, 4, 'four ways')} color={GRN} size={100}>4 cubes</Chip>
    </>
  );
};

// ---------- solution 1: four colors ----------
const Four: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const t1 = wf(scene, 3, 'half turn', 4), t2 = wf(scene, 4, 'quarter turn', 4);
  const turns: Turn[] = [{ ax: 'z', deg: 180, from: t1, dur: 36 }, { ax: 'y', deg: 90, from: t2, dur: 36 }];
  const wp = worldPaint(BASE4, turns, f);
  const pairs: [string, string][] = [[BL, YE], [BL, PK], [BL, OR], [YE, PK], [YE, OR], [PK, OR]];
  return (
    <>
      <Label x={60} y={135} start={4} end={L6} size={60} weight={900} color={PUR}>Case 2: all 4 colors</Label>
      {/* L1 + L2 */}
      <Label x={420} y={235} start={wf(scene, 0, 'a matched')} end={L3} size={54} color={TEAL} weight={800}>matched pair = 1 color</Label>
      <Label x={420} y={320} start={wf(scene, 0, 'a split')} end={L3} size={54} color={PUR} weight={800}>split pair = 2 colors</Label>
      <EqRow x={420} y={430} parts={[[<span key="a">3 matched: </span>, wf(scene, 1, 'three matched')], [T`1+1+1=3`, wf(scene, 1, 'use three')], [<span key="b" style={{ color: RED }}> colors ✗</span>, wf(scene, 1, 'use three', 6)]]} end={L3} size={60} />
      <EqRow x={420} y={540} parts={[[<span key="a">2 split: </span>, wf(scene, 1, 'two split')], [T`2+2+1=5`, wf(scene, 1, 'five')], [<span key="b" style={{ color: RED }}> colors ✗</span>, wf(scene, 1, 'five', 6)]]} end={L3} size={60} />
      <EqRow x={420} y={650} parts={[[<span key="a">1 split: </span>, wf(scene, 1, 'exactly one')], [T`2+1+1=4`, wf(scene, 1, 'exactly one', 10)], [<span key="b" style={{ color: OK }}> colors ✓</span>, wf(scene, 1, 'exactly one', 18)]]} end={L3} size={60} />
      {/* L3-L5: the cube */}
      <Win from={L3} to={L6}>
        <Cube cx={380} cy={510} s={140} paint={BASE4} turns={turns} start={L3}
          tags={{ bottom: { from: L3 + 4 }, back: { from: L3 + 4 }, left: { from: L3 + 4 } }} />
        <PairStrip x={760} y={290} colors={stripOf(wp)} start={L3 + 4} />
        <Label x={1130} y={310} start={L3 + 8} end={L4} size={52} w={740} weight={800}>one split pair + two matched pairs</Label>
        <Label x={1130} y={310} start={t1 + 10} end={L5} size={56} w={740} weight={900} color={VIO}>pink ↔ orange: same cube</Label>
        <Label x={1130} y={310} start={t2 + 10} size={56} w={740} weight={900} color={VIO}>blue ↔ yellow: same cube</Label>
      </Win>
      {/* L6: six split pairs */}
      {pairs.map(([a, b], i) => (
        <div key={i}>
          <Card x={75 + i * 295} y={260} w={265} h={130} start={L6 + 4 + i * 5} color={PUR} />
          <Dot x={75 + i * 295 + 85} y={325} r={36} c={a} start={L6 + 8 + i * 5} />
          <Dot x={75 + i * 295 + 180} y={325} r={36} c={b} start={L6 + 8 + i * 5} />
        </div>
      ))}
      <Label x={960} y={440} center start={wf(scene, 5, 'four colors')} size={64} weight={900}>pick 2 of 4 = 6</Label>
      <Chip x={960} y={560} center start={wf(scene, 5, 'six ways')} color={GRN} size={100}>6 cubes</Chip>
    </>
  );
};

// ---------- solution 1: total ----------
const Total: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const end = lineEnd(scene, 1);
  return (
    <>
      <Card x={160} y={160} w={720} h={170} start={4} color={TEAL} />
      <Label x={200} y={180} start={6} size={54} weight={900} color={TEAL}>3 colors</Label>
      <Label x={200} y={250} start={10} size={54} weight={800}>4 cubes</Label>
      <Card x={1040} y={160} w={720} h={170} start={10} color={PUR} />
      <Label x={1080} y={180} start={12} size={54} weight={900} color={PUR}>4 colors</Label>
      <Label x={1080} y={250} start={16} size={54} weight={800}>6 cubes</Label>
      <EqRow x={960} y={390} center size={120} end={L2} parts={[[T`4`, 18], [T`+`, 22], [T`6`, 26], [T`=`, wf(scene, 0, 'makes')], [T`?`, wf(scene, 0, 'makes', 6)]]} />
      <EqRow x={960} y={390} center size={120} lastColor={OK} beat={end} parts={[[T`4`, L2], [T`+`, L2], [T`6`, L2], [T`=`, L2], [T`10`, L2 + 2]]} />
      <ChoiceRow x={420} y={600} size={66} greenAt={wf(scene, 1, 'choice')} start={L2 - 20} />
      <Confetti x={960} y={540} start={end} seed={3} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Lock: React.FC<{ x: number; y: number; start: number; end: number }> = ({ x, y, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) }} width={90} height={110} viewBox="0 0 90 110">
      <path d="M22 50 V32 a23 23 0 0 1 46 0 V50" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <rect x={8} y={48} width={74} height={56} rx={12} fill={AMB} stroke={INK} strokeWidth={6} />
      <circle cx={45} cy={74} r={8} fill={INK} />
    </svg>
  );
};
const hop = (p: F6, o: F6, a: string, b: string): PaintSpec => {
  const pr: Record<F6, [F6, F6]> = { top: ['top', 'bottom'], bottom: ['top', 'bottom'], front: ['front', 'back'], back: ['front', 'back'], right: ['left', 'right'], left: ['left', 'right'] };
  void pr;
  const paint: PaintSpec = { [p]: PK, [o]: OR };
  const rest = ALL.filter((k) => k !== p && k !== o);
  const axis = (k: F6) => (k === 'top' || k === 'bottom' ? 0 : k === 'front' || k === 'back' ? 1 : 2);
  const ax = [...new Set(rest.map(axis))];
  rest.forEach((k) => (paint[k] = axis(k) === ax[0] ? a : b));
  return paint;
};
const HOPS: PaintSpec[] = [hop('top', 'bottom', BL, YE), hop('front', 'back', BL, YE), hop('right', 'left', BL, YE), hop('bottom', 'top', BL, YE), hop('back', 'front', BL, YE), hop('left', 'right', BL, YE)];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const hopStart = wf(scene, 6, 'pink', 10);
  const hopStep = Math.floor((scene.lines[6].from + scene.lines[6].frames - 20 - hopStart) / 6);
  const hopIdx = Math.max(0, Math.min(5, Math.floor((f - hopStart) / hopStep)));
  const dots3 = [BL, YE, PK];
  return (
    <>
      {/* left cubes */}
      <Win to={L(3)}>
        <Cube cx={330} cy={540} s={125} arrows={false} />
        <Lock x={130} y={250} start={wf(scene, 0, 'pretend')} end={L(3)} />
        <Label x={330} y={780} center start={wf(scene, 0, 'pretend')} end={L(2)} size={44} color={C.muted}>the cube can't turn</Label>
      </Win>
      <Win from={L(3)} to={L(6)}>
        <Cube cx={330} cy={540} s={125} paint={BASE3} start={L(3)} arrows={false} />
      </Win>
      <Win from={L(6)} to={L(10)}>
        <Cube cx={330} cy={540} s={125} paint={HOPS[hopIdx]} start={L(6)} arrows={false} tags={{ bottom: { from: L(6) + 4 }, back: { from: L(6) + 4 }, left: { from: L(6) + 4 } }} />
      </Win>
      {/* rows */}
      <Label x={740} y={160} start={wf(scene, 0, 'count paint')} end={L(1)} size={56} weight={900} color={VIO}>still cube: count paint jobs</Label>
      <EqRow x={740} y={150} size={58} parts={[[<span key="a">3 colors: </span>, L(1) + 4], [T`4 \times 3 \times 2 =`, wf(scene, 1, 'four choices')], [T`24`, wf(scene, 1, 'twenty-four')]]} />
      <Label x={740} y={228} start={wf(scene, 1, 'four choices')} end={L(3)} size={42} color={C.muted}>top pair: 4 · front pair: 3 · side pair: 2</Label>
      <EqRow x={740} y={285} size={58} parts={[[<span key="a">4 colors: </span>, L(2) + 4], [T`3 \times (4 \times 3 \times 2 \times 1) =`, wf(scene, 2, 'three ways')], [T`72`, wf(scene, 2, 'seventy-two')]]} />
      <Label x={740} y={363} start={wf(scene, 2, 'three ways')} end={L(3)} size={42} color={C.muted}>3 = which pair splits · split faces: 4, 3 · matched pairs: 2, 1</Label>
      {/* 3-color looks */}
      <Label x={740} y={425} start={L(3) + 4} end={L(5)} size={50} weight={900} color={TEAL}>looks of one 3-color cube</Label>
      <Win from={L(3)} to={L(5)}>
        {dots3.map((c, i) => (
          <Dot key={i} x={800 + i * 130} y={535} r={38} c={c} start={L(3) + 10 + i * 4} />
        ))}
        <Label x={1150} y={500} start={wf(scene, 3, 'pick the color')} size={52} weight={900}>top color: 3</Label>
        <Label x={1500} y={500} start={L(4) + 4} size={52} weight={900} color={PUR}>front color: 2</Label>
      </Win>
      <EqRow x={740} y={610} size={64} end={L(6)} parts={[[T`3 \times 2 = 6`, wf(scene, 4, 'three times')], [<span key="l"> looks</span>, wf(scene, 4, 'looks')]]} />
      <Svg>
        <g opacity={ease(f, L(4) + 40, 10) * (f < L(6) ? 1 : 0)}>
          {PLACE.map((p, i) => <CubeG key={i} cx={830 + i * 175} cy={775} s={40} paint={pairPaint(...p)} sw={3} arrows={false} />)}
        </g>
      </Svg>
      <EqRow x={740} y={440} size={72} end={L(6)} parts={[[T`24 \div 6 = 4`, wf(scene, 5, 'twenty-four')]]} lastColor={GRN} />
      {/* 4-color looks */}
      <Label x={740} y={430} start={hopStart - 20} end={L(7)} size={50} weight={900} color={PUR}>pink can face any direction</Label>
      {HOPS.map((_, i) => (
        <Dot key={i} x={800 + i * 105} y={560} r={30} c={PK} start={hopStart + i * hopStep} end={L(7)} />
      ))}
      <Chip x={1500} y={510} start={hopStart + 5 * hopStep + 6} end={L(7)} color={GRN} size={80}>6</Chip>
      <Label x={740} y={430} start={L(7) + 4} end={L(8)} size={50} weight={900} color={PUR}>blue covers one of 2 pairs</Label>
      <EqRow x={740} y={510} size={72} end={L(8)} parts={[[T`6 \times 2 = 12`, wf(scene, 7, 'six times')], [<span key="l"> looks</span>, wf(scene, 7, 'looks')]]} />
      <Svg>
        <g opacity={ease(f, L(7) + 20, 10) * (f >= L(7) && f < L(8) ? 1 : 0)}>
          <CubeG cx={900} cy={730} s={55} paint={BASE4} sw={4} arrows={false} />
          <CubeG cx={1250} cy={730} s={55} paint={{ ...BASE4, front: YE, back: YE, left: BL, right: BL }} sw={4} arrows={false} />
        </g>
      </Svg>
      {/* answer rows */}
      <EqRow x={740} y={440} size={72} end={L(9)} parts={[[T`72 \div 12 = 6`, wf(scene, 8, 'seventy-two')]]} lastColor={GRN} />
      <EqRow x={740} y={560} size={72} end={L(9)} parts={[[T`4 + 6 = 10`, wf(scene, 8, 'four plus')]]} lastColor={OK} />
      <Chip x={1450} y={566} start={wf(scene, 8, 'four plus')} end={L(9)} color={OK} size={56}>C ✓</Chip>
      {/* warning */}
      <Card x={740} y={420} w={1120} h={360} start={L(9) + 2} end={L(10)} color={VIO} />
      <Label x={790} y={450} start={L(9) + 8} end={L(10)} size={50} w={1030} weight={800}>Divide only if every cube in the group has the same number of looks</Label>
      <Label x={790} y={640} start={wf(scene, 9, 'so keep')} end={L(10)} size={52} w={1030} weight={900} color={VIO}>3 colors: 6 looks · 4 colors: 12 looks</Label>
      <Label x={740} y={480} start={L(10) + 4} size={56} w={1100} weight={900} color={GRN}>When to use it: counting without turning is quick</Label>
    </>
  );
};

// ---------- traps ----------
const Big: React.FC<{ n: string; start: number; end?: number; size?: number }> = ({ n, start, end = INF, size = 150 }) => (
  <Chip x={90} y={290} start={start} end={end} color={RED} soft size={size}>{n}</Chip>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const tx = [560, 800, 1040, 1280];
  const terms: [string, string][] = [['4', '1 color'], ['6', '2 colors'], ['4', '3 colors'], ['1', '4 colors']];
  const tIn = wf(scene, 4, 'four plus', -30);
  return (
    <>
      <ChoiceRow x={60} y={150} size={50} reds={[[1, 8, L(2)], [0, L(2), L(3)], [3, L(4), L(6)], [4, L(6), INF]]} />
      {/* 6 */}
      <Big n="6" start={6} end={L(2)} />
      <Label x={420} y={300} start={wf(scene, 0, 'counts only')} end={L(2)} size={60} weight={800}>only the 4-color cubes</Label>
      <Label x={420} y={420} start={wf(scene, 1, 'four three')} end={L(2)} size={60} weight={800} color={RED}>+ 4 three-color cubes missing</Label>
      <EqRow x={420} y={540} end={L(2)} size={96} lastColor={OK} parts={[[T`6`, wf(scene, 1, 'four three', 20)], [T`+`, wf(scene, 1, 'four three', 24)], [T`4`, wf(scene, 1, 'four three', 28)], [T`=`, wf(scene, 1, 'missing')], [T`10`, wf(scene, 1, 'missing', 6)]]} />
      {/* 4 */}
      <Big n="4" start={L(2) + 4} end={L(3)} />
      <Label x={420} y={300} start={wf(scene, 2, 'only the three')} end={L(3)} size={60} weight={800}>only the 3-color cubes</Label>
      <Label x={420} y={420} start={wf(scene, 2, 'without')} end={L(3)} size={60} weight={800} color={RED}>missing the 6 four-color ones</Label>
      {/* callout */}
      <Card x={360} y={290} w={1200} h={400} start={L(3) + 4} end={L(4)} color={VIO} />
      <Label x={960} y={330} center start={L(3) + 8} end={L(4)} size={62} weight={900}>How many colors can a cube use?</Label>
      <Chip x={960} y={470} center start={wf(scene, 3, 'here')} end={L(4)} color={GRN} size={130}>3 or 4</Chip>
      {/* 15 */}
      <Big n="15" start={L(4) + 4} end={L(6)} />
      {terms.map(([n, lab], i) => (
        <div key={i}>
          <Label x={tx[i]} y={290} center start={tIn + i * 14} end={L(6)} size={100} weight={900}>{n}</Label>
          <Label x={tx[i]} y={415} center start={tIn + i * 14 + 6} end={L(6)} size={42} color={C.muted}>{lab}</Label>
          {i < 3 && <Label x={tx[i] + 120} y={300} center start={tIn + i * 14 + 10} end={L(6)} size={80} weight={900} color={C.muted}>+</Label>}
        </div>
      ))}
      <Label x={1480} y={290} start={L(5) - 30} end={L(6)} size={100} weight={900}>= 15</Label>
      <XMark x={tx[0]} y={340} r={46} start={wf(scene, 5, 'one or two')} end={L(6)} />
      <XMark x={tx[1]} y={340} r={46} start={wf(scene, 5, 'one or two', 14)} end={L(6)} />
      <Label x={960} y={500} center start={wf(scene, 5, 'corner')} end={L(6)} size={52} weight={800} color={RED}>a corner needs 3 colors</Label>
      <Chip x={tx[3]} y={600} center start={wf(scene, 5, 'make six')} end={L(6)} color={GRN} size={56}>6 cubes</Chip>
      <Svg>
        <line x1={tx[3] - 36} y1={345} x2={tx[3] + 36} y2={345} stroke={INK} strokeWidth={9} strokeLinecap="round" opacity={ease(f, wf(scene, 5, 'make six'), 8) * (f < L(6) ? 1 : 0)} />
      </Svg>
      {/* 30 */}
      <Big n="30" start={L(6) + 4} />
      <EqRow x={560} y={285} size={96} parts={[[T`24`, wf(scene, 6, 'twenty-four')], [T`+`, wf(scene, 6, 'plus')], [T`6`, wf(scene, 6, 'plus', 6)], [T`=`, wf(scene, 6, 'plus', 12)], [T`30`, wf(scene, 6, 'plus', 16)]]} />
      <Label x={560} y={410} start={wf(scene, 6, 'never turned')} w={800} size={42} color={C.muted}>3-color paint jobs, never turned</Label>
      <EqRow x={420} y={520} size={72} parts={[[T`24 =`, wf(scene, 7, 'twenty-four')], [<span key="c">4 cubes</span>, wf(scene, 7, 'four cubes')], [T`\times 6`, wf(scene, 7, 'seen six')], [<span key="l">looks</span>, wf(scene, 7, 'ways')]]} />
      {[0, 1, 2, 3].map((g) => Array.from({ length: 6 }, (_, k) => (
        <Dot key={`${g}-${k}`} x={640 + g * 190 + (k % 3) * 46} y={680 + Math.floor(k / 3) * 46} r={17} c={VIO} start={wf(scene, 7, 'four cubes') + g * 8 + k} />
      )))}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 270, width: 1250, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 58, fontWeight: 700, lineHeight: 1.34 }}>
      Same rules, same turning, but now <b>5</b> colors. How many different cubes?
    </div>
    <Swatches x={160} y={620} n={5} start={wf(scene, 0, 'five', -20)} gap={140} r={50} horizontal />
    <Chip x={960} y={600} start={wf(scene, 0, 'five')} color={VIO} size={60}>5 colors</Chip>
    <Cube cx={1560} cy={520} s={110} paint={BASE3} arrows={false} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 270, width: 1060, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 54, fontWeight: 700, lineHeight: 1.34 }}>
      Same rules, same turning, but now <b>5</b> colors. How many different cubes?
    </div>
    <Swatches x={140} y={660} n={5} start={0} gap={130} r={44} horizontal />
    <Cube cx={1230} cy={620} s={60} paint={BASE3} arrows={false} />
    <Countdown scene={scene} seconds={5} x={1650} y={560} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const V5: PaintSpec = { top: BL, bottom: YE, front: PK, back: OR, left: GY, right: GY };
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 6);
  const swapAt = wf(scene, 4, 'swap', -4);
  const turns: Turn[] = [{ ax: 'z', deg: 180, from: swapAt, dur: 40 }];
  const paint = f < L(1) ? BASE3 : f < L(2) ? BASE4 : V5;
  const wp = worldPaint(paint, turns, f);
  const col = (i: number) => (f < L(i + 1) ? INK : INK);
  void col;
  const dotX = [1400, 1520, 1640, 1760];
  const dc = [BL, YE, PK, OR];
  const lk = wf(scene, 3, 'partner');
  return (
    <>
      <Cube cx={290} cy={500} s={115} paint={paint} turns={turns} />
      <PairStrip x={520} y={290} colors={stripOf(wp)} />
      <EqRow x={880} y={160} size={58} parts={[[<span key="a">3 colors: pick 3 of 5 </span>, wf(scene, 0, 'three colors')], [T`= 10`, wf(scene, 0, 'ten')]]} lastColor={GRN} />
      <EqRow x={880} y={245} size={58} parts={[[<span key="a">4 colors: </span>, wf(scene, 1, 'four colors')], [T`5 \times 6 = 30`, wf(scene, 1, 'five times')]]} lastColor={GRN} />
      <Label x={880} y={318} start={wf(scene, 1, 'leave')} size={42} color={C.muted}>leave one out: 5 · split pair: 6</Label>
      <EqRow x={880} y={372} size={58} parts={[[<span key="a">5 colors: </span>, wf(scene, 2, 'five colors')], [T`2 + 2 + 1 = 5`, wf(scene, 2, 'two plus')]]} lastColor={GRN} />
      <Label x={880} y={455} start={wf(scene, 3, 'pick the matched')} size={52} weight={800}>matched color: 5</Label>
      <Label x={880} y={520} start={lk} size={52} weight={800}>partner for the first: 3</Label>
      <Svg>
        {dotX.map((x, i) => i > 0 && (
          <path key={i} d={`M${dotX[0]} 640 Q${(dotX[0] + x) / 2} ${640 - 40 - i * 22} ${x} 640`} fill="none" stroke={VIO} strokeWidth={6} strokeDasharray="10 8" strokeLinecap="round" opacity={ease(f, lk + i * 6, 8) * (f < L(4) ? 1 : 0.0)} />
        ))}
      </Svg>
      {dotX.map((x, i) => <Dot key={i} x={x} y={660} r={30} c={dc[i]} start={wf(scene, 3, 'pair up')} end={L(4)} />)}
      <EqRow x={880} y={600} size={72} parts={[[T`5 \times 3 = 15`, wf(scene, 4, 'fifteen', -50)]]} lastColor={GRN} />
      <EqRow x={880} y={715} size={72} end={L(6)} parts={[[T`10 + 30 + 15 =`, L(5) + 4], [T`?`, wf(scene, 5, 'makes')]]} />
      <EqRow x={880} y={715} size={72} lastColor={OK} beat={end} parts={[[T`10 + 30 + 15 =`, L(6)], [T`55`, L(6) + 2]]} />
      <Confetti x={1560} y={800} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const wp = worldPaint(BASE4, [], 0);
  return (
    <>
      <Card x={60} y={160} w={1800} h={190} start={6} color={TEAL} />
      <Label x={110} y={195} start={wf(scene, 0, 'sort')} end={L3 + 60} size={60} w={1700} weight={900} color={TEAL}>Sort the cubes by how many colors they use</Label>
      <Dot x={1500} y={255} r={32} c={BL} start={wf(scene, 0, 'colors they')} />
      <Dot x={1580} y={255} r={32} c={YE} start={wf(scene, 0, 'colors they') + 4} />
      <Dot x={1660} y={255} r={32} c={PK} start={wf(scene, 0, 'colors they') + 8} />
      <Dot x={1740} y={255} r={32} c={OR} start={wf(scene, 0, 'colors they') + 12} />
      <Card x={60} y={385} w={1800} h={455} start={L2 + 2} color={PUR} />
      <Label x={110} y={440} start={L2 + 8} end={L3 + 60} size={58} w={1150} weight={900} color={PUR}>Count only what turns can't change:</Label>
      <Label x={110} y={600} start={wf(scene, 1, 'like which')} end={L3 + 60} size={58} w={1000} weight={800}>which colors share a pair</Label>
      <Cube cx={1270} cy={610} s={95} paint={BASE4} start={L2 + 8} arrows={false} />
      <PairStrip x={1500} y={398} colors={stripOf(wp)} start={L2 + 8} />
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-facts': Facts,
  'sol1-three': Three,
  'sol1-four': Four,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: a cube and the same cube after a quarter turn, with "?" between. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Turned or', <span key="n" style={{ color: RED }}>New?</span>]}>
    <svg width={700} height={640} viewBox="0 0 700 640">
      <CubeG cx={170} cy={360} s={82} start={-100} paint={BASE3} sw={7} arrows={false} />
      <CubeG cx={530} cy={360} s={82} start={-100} paint={BASE3} turns={[{ ax: 'y', deg: 90, from: -100, dur: 1 }]} sw={7} arrows={false} />
      <path d="M130 140 Q350 20 570 140" fill="none" stroke={VIO} strokeWidth={16} strokeLinecap="round" />
      <polygon points="590,158 536,150 568,104" fill={VIO} />
      <text x={350} y={420} fontSize={170} fontWeight={900} fill={VIO} textAnchor="middle">?</text>
      {P.slice(0, 4).map((c, i) => <circle key={i} cx={90 + i * 90} cy={590} r={32} fill={c} stroke="#fff" strokeWidth={5} />)}
    </svg>
  </ThumbFrame>
);

export type { Scene };
