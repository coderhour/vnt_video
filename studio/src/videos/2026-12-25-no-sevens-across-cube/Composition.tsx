import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-no-sevens-across-cube';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = '#7b61ff'; // pair with 1
const GRN = '#0cc281'; // pair with 3
const BLU = '#3b82f6'; // last pair
const AMB = '#f59e0b';
const RED = C.red;
const INK = C.ink;
const TINT: Record<string, string> = { '1': '#e6e1ff', '2': '#e6e1ff', '3': '#d5f5e9', '5': '#d5f5e9', '4': '#dbe8fe', '6': '#dbe8fe' };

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
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- building blocks ----------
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
const XMark: React.FC<{ x: number; y: number; r?: number; start: number; end?: number; w?: number }> = ({ x, y, r = 40, start, end = INF, w = 14 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <svg style={{ position: 'absolute', left: x - r, top: y - r, overflow: 'visible' }} width={2 * r} height={2 * r}>
      <g transform={`translate(${r} ${r}) scale(${Math.min(1.1, p)})`} stroke={RED} strokeWidth={w} strokeLinecap="round">
        <line x1={-r * 0.7} y1={-r * 0.7} x2={r * 0.7} y2={r * 0.7} />
        <line x1={r * 0.7} y1={-r * 0.7} x2={-r * 0.7} y2={r * 0.7} />
      </g>
    </svg>
  );
};
const Tick: React.FC<{ x: number; y: number; start: number; end?: number; r?: number }> = ({ x, y, start, end = INF, r = 36 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: x - r, top: y - r, overflow: 'visible' }} width={2 * r} height={2 * r}>
      <g transform={`translate(${r} ${r}) scale(${Math.min(1.1, pop(f, start))})`}>
        <path d={`M${-r * 0.6} 0 L${-r * 0.15} ${r * 0.5} L${r * 0.7} ${-r * 0.5}`} fill="none" stroke={OK} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; glow?: boolean }> = ({ x, y, w, h, start, end = INF, color = '#cfd4e2', glow = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: glow ? `0 0 28px ${color}` : '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

// ---------- number tiles and pairing cards ----------
const Tile: React.FC<{ x: number; y: number; n: string; start: number; end?: number; c?: string; rot?: number; size?: number; dim?: boolean }> = ({ x, y, n, start, end = INF, c = INK, rot = 0, size = 110, dim = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, boxSizing: 'border-box', borderRadius: 24, background: n === '' ? 'transparent' : TINT[n] ?? '#fff', border: `6px ${n === '' ? 'dashed' : 'solid'} ${c}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, color: INK,
      transform: `rotate(${rot}deg) scale(${Math.min(1.1, pop(f, start))})`, opacity: (dim ? 0.35 : 1) * ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{n}</div>
  );
};
/** A domino "a–b" = a across from b. red: frame from which it is red. */
const Dom: React.FC<{ t: string; red?: number; color?: string; size?: number }> = ({ t, red = INF, color = INK, size = 48 }) => {
  const f = useCurrentFrame();
  const isRed = f >= red;
  const c = isRed ? RED : color;
  return <span style={{ display: 'inline-block', border: `5px solid ${c}`, color: c, borderRadius: 16, padding: '0 14px', fontSize: size, fontWeight: 900, background: '#fff', lineHeight: 1.25 }}>{t}</span>;
};
const DomAbs: React.FC<{ x: number; y: number; t: string; start: number; end?: number; red?: number; color?: string; size?: number; center?: boolean }> = ({ x, y, t, start, end = INF, red = INF, color = INK, size = 56, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.08, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}><Dom t={t} red={red} color={color} size={size} /></div>;
};
type PI = [string, number?, string?]; // text, red-from frame, colour
const PCard: React.FC<{ x: number; y: number; items: PI[]; start: number; end?: number; glow?: string; size?: number; dx?: number; dy?: number; scale?: number }> = ({ x, y, items, start, end = INF, glow, size = 48, dx = 0, dy = 0, scale = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x + dx, top: y + dy, display: 'flex', gap: 10, alignItems: 'center', padding: '8px 16px', boxSizing: 'border-box', background: '#fff', border: `5px solid ${glow ?? '#cfd4e2'}`, borderRadius: 24, boxShadow: glow ? `0 0 24px ${glow}` : '0 4px 16px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${scale})`, transformOrigin: '0 0', whiteSpace: 'nowrap' }}>
      {items.map(([t, r, c], i) => <Dom key={i} t={t} red={r} color={c ?? INK} size={size} />)}
    </div>
  );
};
const GOOD: PI[] = [['1–2', INF, VIO], ['3–5', INF, GRN], ['4–6', INF, BLU]];

// ---------- the projected cube with digits ----------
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
const matAt = (turns: Turn[], f: number): M3 => {
  let M: M3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (const t of turns) M = mul(rotM(t.ax, (t.deg * Math.PI * ease(f, t.from, t.dur ?? 34)) / 180), M);
  return M;
};
type Dg = string | [string, number];
type Ring = { c: string; from: number; to?: number };
type CubeProps = {
  cx: number; cy: number; s?: number; start?: number; end?: number; dg?: Partial<Record<F6, Dg>>; turns?: Turn[]; fs?: number; sw?: number;
  ring?: Partial<Record<F6, Ring | Ring[]>>; tags?: number; arrows?: boolean; thru?: { ax: V3; from: number; to?: number; c: string }[]; chips?: boolean;
};
/** Digits are keyed by the world face they END on (after all turns); each body face carries its digit through the turns. */
const CubeG: React.FC<CubeProps> = ({ cx, cy, s = 150, start = 0, end = INF, dg = {}, turns = [], fs = 64, sw = 5, ring = {}, tags, arrows = true, thru = [], chips = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const M = matAt(turns, f);
  const Mf = matAt(turns, INF);
  const pw = (p: V3): [number, number] => [cx + s * dot3(p, VR), cy - s * dot3(p, VU)];
  const pb = (p: V3) => pw(app(M, p));
  const digit = (b: F6): string => {
    const v = dg[faceOf(app(Mf, NORM[b]))];
    return v === undefined ? '?' : typeof v === 'string' ? v : f >= v[1] ? v[0] : '?';
  };
  const rgs = (w: F6) => ([] as Ring[]).concat(ring[w] ?? []).filter((r) => f >= r.from && f < (r.to ?? INF));
  const arcs = turns.filter((t) => f >= t.from - 4 && f < t.from + (t.dur ?? 34) + 10);
  const hiddenOf = ALL.filter((b) => dot3(app(M, NORM[b]), VD) <= 0.01);
  return (
    <g opacity={o}>
      {chips && hiddenOf.map((b) => {
        const n = app(M, NORM[b]);
        const w = faceOf(n);
        const d = dot3(n, VD);
        const k = 1.95 + 1.25 * Math.min(1, Math.max(0, (-d - 0.5) / 0.3));
        const c0 = pw(n), c1 = pw([n[0] * k, n[1] * k, n[2] * k]);
        const dgt = digit(b);
        const rs = rgs(w);
        return (
          <g key={b}>
            <line x1={c0[0]} y1={c0[1]} x2={c1[0]} y2={c1[1]} stroke="#9aa3b5" strokeWidth={4} strokeDasharray="10 8" />
            <circle cx={c1[0]} cy={c1[1]} r={38} fill={TINT[dgt] ?? '#fff'} stroke={INK} strokeWidth={5} />
            {rs.map((r, i) => <circle key={i} cx={c1[0]} cy={c1[1]} r={48} fill="none" stroke={r.c} strokeWidth={9} opacity={ease(f, r.from, 8)} />)}
            <text x={c1[0]} y={c1[1]} fontSize={52} fontWeight={900} fill={INK} textAnchor="middle" dominantBaseline="central">{dgt}</text>
            {tags !== undefined && f >= tags && (
              <text x={c1[0] + (w === 'left' ? -52 : w === 'back' ? 52 : 0)} y={c1[1] + (w === 'bottom' ? 66 : 0)} fontSize={40} fontWeight={700} fill="#7d8699" textAnchor={w === 'left' ? 'end' : w === 'back' ? 'start' : 'middle'} dominantBaseline="central" opacity={ease(f, tags, 8)}>{w}</text>
            )}
          </g>
        );
      })}
      {ALL.map((b) => {
        const n = app(M, NORM[b]);
        if (dot3(n, VD) <= 0.01) return null;
        const w = faceOf(n);
        const dgt = digit(b);
        const ctr = pw(n);
        const pts = QUAD[b].map((v) => pb(v).join(',')).join(' ');
        return (
          <g key={b}>
            <polygon points={pts} fill={TINT[dgt] ?? '#fff'} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
            {rgs(w).map((r, i) => <polygon key={i} points={pts} fill="none" stroke={r.c} strokeWidth={sw + 8} opacity={ease(f, r.from, 8)} strokeLinejoin="round" />)}
            {fs > 0 && <text x={ctr[0]} y={ctr[1]} fontSize={fs} fontWeight={900} fill={INK} textAnchor="middle" dominantBaseline="central">{dgt}</text>}
          </g>
        );
      })}
      {thru.map((t, i) => {
        if (f < t.from || f >= (t.to ?? INF)) return null;
        const a = pw([-t.ax[0] * 2.1, -t.ax[1] * 2.1, -t.ax[2] * 2.1]), b = pw([t.ax[0] * 2.1, t.ax[1] * 2.1, t.ax[2] * 2.1]);
        const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
        return (
          <g key={i} opacity={ease(f, t.from, 8) * (1 - ease(f, (t.to ?? INF) - 7, 7))}>
            <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={t.c} strokeWidth={12} strokeLinecap="round" />
            <polygon points={`${b[0] + Math.cos(ang) * 22},${b[1] + Math.sin(ang) * 22} ${b[0] + 26 * Math.cos(ang + 2.6)},${b[1] + 26 * Math.sin(ang + 2.6)} ${b[0] + 26 * Math.cos(ang - 2.6)},${b[1] + 26 * Math.sin(ang - 2.6)}`} fill={t.c} />
          </g>
        );
      })}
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
/** Cube P and Q digits. P: left 4, right 6; Q: left 6, right 4. */
const dgPQ = (left: string, right: string, from: number): Partial<Record<F6, Dg>> => ({ top: '1', bottom: '2', front: '3', back: '5', left: [left, from], right: [right, from] });
const DIE: Partial<Record<F6, Dg>> = { top: '1', bottom: '6', front: '2', back: '5', right: '3', left: '4' };

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m?: number[] }> = ({ x = 60, y = 150, w, sz = 46, m = [INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.34, ...fadeUp(f, 0, 8) }}>
      The numbers 1 to 6 are written on the faces of a cube, {mk(m[0], 'one on each face')}. Two cubes count as the same if one {mk(m[1], 'can be turned')} to look like the other. How many different cubes have {mk(m[2], 'no two opposite faces with numbers adding to 7')}?
    </div>
  );
};
const CHOICES = ['8', '12', '16', '18', '30'];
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

/** Curved arcs under a row of tiles, from tile a to each of the tiles in `to` (x of centres). */
const Arcs: React.FC<{ y: number; from: number; to: number[]; start: number; end: number; c?: string; step?: number }> = ({ y, from, to, start, end, c = VIO, step = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <Svg>
      {to.map((x, i) => {
        const p = ease(f, start + i * step, 10) * (1 - ease(f, end - 7, 7));
        const depth = 30 + Math.abs(x - from) * 0.18;
        return <path key={i} d={`M${from} ${y} Q${(from + x) / 2} ${y + depth * 2} ${x} ${y}`} fill="none" stroke={c} strokeWidth={7} strokeLinecap="round" strokeDasharray="1000" strokeDashoffset={1000 * (1 - p)} opacity={p > 0 ? 1 : 0} />;
      })}
    </Svg>
  );
};

const TX = (i: number) => 560 + (i - 1) * 150; // centre x of tile with digit i in the work row

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const turns: Turn[] = [{ ax: 'y', deg: 90, from: 20, dur: 36 }, { ax: 'y', deg: 90, from: 90, dur: 36 }, { ax: 'y', deg: 90, from: 160, dur: 36 }];
  return (
    <>
      <Cube cx={600} cy={470} s={170} turns={turns} arrows={false} chips={false} />
      <Label x={1250} y={190} center start={wf(scene, 0, '8')} size={300} weight={900} color={VIO}>8</Label>
      <XMark x={1250} y={370} r={150} start={wf(scene, 0, "wrong", -4)} w={20} />
      <Label x={1250} y={590} center start={L2 + 6} size={64} weight={900} color={INK}>8 of what?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const m = [wf(scene, 0, 'one on each face'), wf(scene, 1, 'can be turned'), wf(scene, 2, 'no two opposite faces')];
  const pul = ['8', '12', '16', '18', '30'].map((w) => wf(scene, 3, w === '8' ? 'it 8' : w, w === '8' ? 4 : 0));
  return (
    <>
      <QCard x={60} y={150} w={1300} sz={46} m={m} />
      <ChoiceRow x={60} y={680} size={58} pulses={pul} />
      <Cube cx={1610} cy={400} s={115} chips={false} turns={[{ ax: 'y', deg: 90, from: at(scene, 1) + 70, dur: 40 }]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L3 = at(scene, 3);
  const r = (c: string, from: number, to: number): Ring => ({ c, from, to });
  const rows: [string, string, string][] = [['1–6', '1 + 6 = 7', '1 and 6'], ['2–5', '2 + 5 = 7', '2 and 5'], ['3–4', '3 + 4 = 7', '3 and 4']];
  return (
    <>
      <Cube cx={560} cy={440} s={150} tags={L1 + 10}
        ring={{ top: r(GRN, L1 + 50, L1 + 100), bottom: r(GRN, L1 + 50, L1 + 100), front: r(AMB, L1 + 100, L1 + 150), back: r(AMB, L1 + 100, L1 + 150), left: r(VIO, L1 + 150, L1 + 200), right: r(VIO, L1 + 150, L1 + 200) }}
        thru={[{ ax: [0, 1, 0], from: L1 + 50, to: L1 + 100, c: GRN }, { ax: [0, 0, 1], from: L1 + 100, to: L1 + 150, c: AMB }, { ax: [1, 0, 0], from: L1 + 150, to: L1 + 200, c: VIO }]} />
      {rows.map(([d, s, k], i) => {
        const st = wf(scene, 2, k, -4);
        return (
          <div key={i}>
            <DomAbs x={1080} y={180 + i * 120} t={d} start={st} red={st} size={60} />
            <Label x={1260} y={186 + i * 120} start={st + 4} size={56} color={RED} weight={900}>{s}</Label>
            <XMark x={1780} y={215 + i * 120} r={34} start={st + 14} w={11} />
          </div>
        );
      })}
      <Label x={1080} y={575} start={L3 + 2} size={56} weight={900} color={GRN}>turning is free</Label>
      <Tile x={1180} y={730} n="4" start={L3 + 10} />
      <Label x={1290} y={690} start={L3 + 20} size={80} weight={900}>=</Label>
      <Tile x={1450} y={730} n="4" start={L3 + 24} rot={90} />
    </>
  );
};

// ---------- try1 ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1300} sz={44} />
    <ChoiceRow x={60} y={650} size={52} />
    <Cube cx={1610} cy={215} s={60} chips={false} arrows={false} />
    <Countdown scene={scene} seconds={5} x={1650} y={620} tick={TICK} />
  </>
);

// ---------- solution 1: pairs ----------
const Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const TY = 210;
  const blank = at(scene, 0, 0.5);
  const s2 = wf(scene, 3, "3 can't");
  const s3 = wf(scene, 3, 'two ways');
  return (
    <>
      <Cube cx={1700} cy={330} s={70} chips={false} arrows={false} />
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <Tile key={n} x={TX(n)} y={TY} n={String(n)} start={at(scene, 0, 0.1) + n * 3} end={n <= 2 ? L2 : INF} c={n === 1 && f >= L1 ? VIO : INK} />
      ))}
      {/* line 0: two blanks across */}
      <Tile x={760} y={480} n="" start={blank} end={L1} />
      <Tile x={1160} y={480} n="" start={blank + 6} end={L1} />
      <Label x={960} y={440} center start={blank + 10} end={L1} size={56} weight={900} color={VIO}>across ↔</Label>
      {/* line 1 */}
      <Arcs y={TY + 60} from={TX(1)} to={[TX(2), TX(3), TX(4), TX(5)]} start={L1 + 4} end={L2} />
      <XMark x={TX(6)} y={TY} r={52} start={wf(scene, 1, "can't face 6")} end={L2 + 20} />
      <Label x={960} y={470} center start={wf(scene, 1, 'four choices')} end={L2} size={64} weight={900} color={VIO}>4 choices</Label>
      {/* line 2: 1–2 locks */}
      <DomAbs x={140} y={400} t="1–2" start={L2 + 4} color={VIO} size={70} />
      {/* line 3 */}
      <Svg>
        <line x1={TX(3) - 40} y1={TY + 82} x2={TX(4) + 40} y2={TY + 82} stroke={RED} strokeWidth={12} strokeLinecap="round" opacity={ease(f, L3 + 4, 8)} />
      </Svg>
      <XMark x={(TX(3) + TX(4)) / 2} y={TY + 82} r={34} start={L3 + 8} w={11} />
      <PCard x={440} y={540} items={[['3–5', INF, GRN], ['4–6', INF, BLU]]} start={s2} size={56} />
      <PCard x={1040} y={540} items={[['3–6', INF, GRN], ['4–5', INF, BLU]]} start={s2 + 8} size={56} />
      <Tick x={880} y={580} start={s2 + 14} />
      <Tick x={1480} y={580} start={s2 + 22} />
      <Label x={960} y={700} center start={s3} size={64} weight={900} color={GRN}>2 ways</Label>
    </>
  );
};

// ---------- solution 1: list ----------
const LIST: { h: string; left: string[]; bad: [string, string]; cards: [string, string][] }[] = [
  { h: '1–2', left: ['3', '4', '5', '6'], bad: ['3', '4'], cards: [['3–5', '4–6'], ['3–6', '4–5']] },
  { h: '1–3', left: ['2', '4', '5', '6'], bad: ['2', '5'], cards: [['2–4', '5–6'], ['2–6', '4–5']] },
  { h: '1–4', left: ['2', '3', '5', '6'], bad: ['2', '5'], cards: [['2–3', '5–6'], ['2–6', '3–5']] },
  { h: '1–5', left: ['2', '3', '4', '6'], bad: ['3', '4'], cards: [['2–3', '4–6'], ['2–4', '3–6']] },
];
const List: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  return (
    <>
      {LIST.map((c, i) => {
        const x = 70 + i * 455;
        const a = 6 + i * 14;
        return (
          <div key={i}>
            <DomAbs x={x} y={160} t={c.h} start={a} color={VIO} size={56} />
            <Label x={x} y={260} start={a + 6} size={52} weight={900}>
              {c.left.map((d, k) => <span key={k} style={{ color: c.bad.includes(d) ? RED : INK, marginRight: 22 }}>{d}</span>)}
            </Label>
            <PCard x={x} y={360} items={c.cards[0].map((t) => [t, INF, INK] as PI)} start={L1 + 8 + i * 14} size={48} />
            <PCard x={x} y={470} items={c.cards[1].map((t) => [t, INF, INK] as PI)} start={L1 + 14 + i * 14} size={48} />
          </div>
        );
      })}
      <EqRow x={960} y={640} center size={72} parts={[[T`4 \times 2 = 8`, L2 + 2], [<span key="p"> pairings</span>, L2 + 8]]} beat={L3 + 4} lastColor={undefined} />
      <Label x={960} y={750} center start={L3 + 10} size={52} weight={800} color={C.muted}>pairings, not cubes yet</Label>
    </>
  );
};

// ---------- solution 1: build ----------
const Build: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const turns: Turn[] = [{ ax: 'x', deg: 90, from: L1 + 12, dur: 36 }, { ax: 'y', deg: 90, from: L2 + 12, dur: 36 }];
  const dg: Partial<Record<F6, Dg>> = { top: ['1', L1 + 14], bottom: ['2', L1 + 14], front: ['3', L2 + 14], back: ['5', L2 + 14] };
  const dom = ['1 across from 2', '3 across from 5', '4 across from 6'].map((p, i) => wf(scene, 0, p, i === 0 ? 0 : 0));
  void f;
  const glow = (i: number) => f >= dom[i] && f < dom[i] + 30;
  const split = L4 + 6;
  const qturn: Turn[] = [{ ax: 'y', deg: 90, from: L5 + 70, dur: 30 }, { ax: 'y', deg: -90, from: L5 + 120, dur: 30 }];
  return (
    <>
      <PCard x={1330} y={150} items={[['1–2', INF, VIO], ['3–5', INF, GRN], ['4–6', INF, BLU]]} start={4} end={split} size={48} />
      <Win from={0} to={split}>
        <Svg>
          {[0, 1, 2].map((i) => glow(i) && <rect key={i} x={1325 + [0, 135, 270][i]} y={146} width={140} height={86} rx={20} fill="none" stroke={[VIO, GRN, BLU][i]} strokeWidth={9} />)}
        </Svg>
        <Cube cx={560} cy={470} s={150} turns={turns} dg={dg} tags={L1 + 30} />
        <Win from={L3} to={split}>
          <Label x={1000} y={420} start={L3 + 6} size={52} color={C.muted}>locked: 1 on top, 3 in front</Label>
        </Win>
      </Win>
      <Win from={split}>
        <Cube cx={500} cy={460} s={125} dg={dgPQ('4', '6', split + 14)} arrows={false} />
        <Cube cx={1380} cy={460} s={125} dg={dgPQ('6', '4', split + 46)} turns={qturn} start={split + 36} arrows={false} />
        <Label x={500} y={170} center start={split + 10} size={52} weight={900} color={VIO}>cube P</Label>
        <Label x={1380} y={170} center start={split + 40} size={52} weight={900} color={VIO}>cube Q</Label>
        <Label x={960} y={760} center start={wf(scene, 4, 'two ways')} end={L5} size={60} weight={900} color={GRN}>2 ways</Label>
      </Win>
      <Win from={L5} to={INF}>
        <Svg>
          <line x1={940} y1={200} x2={940} y2={660} stroke={VIO} strokeWidth={8} strokeDasharray="18 14" opacity={ease(f, L5 + 4, 10)} />
        </Svg>
        <Label x={940} y={745} center start={wf(scene, 5, 'mirror images')} size={56} weight={900} color={VIO}>mirror images</Label>
        <Glove x={820} y={470} start={wf(scene, 5, 'left glove')} flip={false} />
        <Glove x={1060} y={470} start={wf(scene, 5, 'right glove')} flip />
        <Label x={960} y={672} center start={L5 + 82} end={L5 + 120} size={52} weight={900} color={RED}>3 leaves the front: no match</Label>
      </Win>
    </>
  );
};
const Glove: React.FC<{ x: number; y: number; start: number; flip: boolean }> = ({ x, y, start, flip }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x - 55, top: y - 70, opacity: ease(f, start, 10) }} width={110} height={140} viewBox="0 0 110 140">
      <g transform={flip ? 'translate(110 0) scale(-1 1)' : undefined} stroke={INK} strokeWidth={6} fill="#fff" strokeLinejoin="round">
        <rect x={22} y={6} width={62} height={100} rx={30} />
        <ellipse cx={20} cy={78} rx={14} ry={26} transform="rotate(-25 20 78)" />
        <rect x={20} y={104} width={66} height={26} rx={8} fill={VIO} />
      </g>
    </svg>
  );
};

// ---------- solution 1: answer ----------
const PAIRINGS: PI[][] = LIST.flatMap((c) => c.cards.map((cd) => [[c.h, INF, VIO], [cd[0], INF, INK], [cd[1], INF, INK]] as PI[]));
const Answer1: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const end = lineEnd(scene, 1);
  return (
    <>
      {PAIRINGS.map((it, i) => {
        const x = 70 + (i % 4) * 455, y = 160 + Math.floor(i / 4) * 250;
        const a = 6 + i * 4;
        return (
          <div key={i}>
            <PCard x={x} y={y} items={it} start={a} size={48} />
            <Svg>
              <CubeG cx={x + 120} cy={y + 150} s={26} start={a + 10} sw={3} arrows={false} chips={false} fs={0} dg={{}} />
              <CubeG cx={x + 290} cy={y + 150} s={26} start={a + 14} sw={3} arrows={false} chips={false} fs={0} dg={{}} />
            </Svg>
          </div>
        );
      })}
      <EqRow x={960} y={670} center size={84} parts={[[T`8 \times 2 =`, L1 + 4], [T`16`, end]]} lastColor={OK} beat={end} />
      <Chip x={960} y={790} center start={end} color={OK} size={64}>16 · C</Chip>
      <Confetti x={960} y={720} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: all pairings ----------
const Bin: React.FC<{ x: number; y: number; start: number; end?: number; label?: string; w?: number }> = ({ x, y, start, end = INF, label = 'adds to 7', w = 330 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 150, boxSizing: 'border-box', border: `6px solid ${RED}`, borderTop: 'none', borderRadius: '0 0 36px 36px', background: 'rgba(239,67,67,0.08)', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 12, fontSize: 48, fontWeight: 900, color: RED }}>{label}</div>
  );
};
const Sol2All: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const blank = (x: number, y: number, k: number) => <Card key={k} x={x} y={y} w={230} h={80} start={4 + k * 4} />;
  const TY = 190, T2 = 440;
  const x2 = [700, 850, 1150, 1300]; // tiles 2,3,5,6 in row 2
  return (
    <>
      {[0, 1, 2].map((k) => blank(60 + k * 22, 160 + k * 18, k))}
      <Label x={60} y={300} start={6} end={L1} size={48} color={C.muted}>every pairing</Label>
      <Bin x={1500} y={160} start={wf(scene, 0, 'toss')} />
      <Win from={L1} to={L3}>
        {[1, 2, 3, 4, 5, 6].map((n) => <Tile key={n} x={TX(n)} y={TY} n={String(n)} start={L1 + n * 2} end={L2} c={n === 1 ? VIO : INK} />)}
        <Arcs y={TY + 60} from={TX(1)} to={[TX(2), TX(3), TX(4), TX(5), TX(6)]} start={L1 + 20} end={L2} />
        <Chip x={960} y={450} center start={wf(scene, 1, '5 possible')} end={L2} color={VIO} size={64}>5 partners</Chip>
      </Win>
      <Win from={L2} to={L3 + 20}>
        <DomAbs x={140} y={T2 - 50} t="1–4" start={L2 + 4} color={VIO} size={64} />
        <Label x={140} y={T2 + 50} start={L2 + 6} size={48} color={C.muted}>locked</Label>
        {[2, 3, 5, 6].map((n, i) => <Tile key={n} x={x2[i]} y={T2} n={String(n)} start={L2 + 8 + i * 3} c={n === 2 ? VIO : INK} />)}
        <Arcs y={T2 + 60} from={x2[0]} to={[x2[1], x2[2], x2[3]]} start={wf(scene, 2, 'smallest')} end={L3 + 20} />
        <Chip x={960} y={650} center start={wf(scene, 2, '3 possible')} color={VIO} size={60}>3 partners</Chip>
        <Chip x={1450} y={650} center start={wf(scene, 2, 'last two')} color={GRN} size={60}>last two: 1</Chip>
      </Win>
      <EqRow x={960} y={745} center size={72} parts={[[T`5 \times 3 = 15`, L3 + 2], [<span key="p"> pairings</span>, L3 + 10]]} beat={L3 + 6} />
    </>
  );
};

// ---------- solution 2: bad pairings ----------
const COLS: { h: string; cards: string[][] }[] = [
  { h: '1–6', cards: [['1–6', '2–5', '3–4'], ['1–6', '2–3', '4–5'], ['1–6', '2–4', '3–5']] },
  { h: '2–5', cards: [['1–6', '2–5', '3–4'], ['2–5', '1–3', '4–6'], ['2–5', '1–4', '3–6']] },
  { h: '3–4', cards: [['1–6', '2–5', '3–4'], ['3–4', '1–2', '5–6'], ['3–4', '1–5', '2–6']] },
];
const BAD = new Set(['1–6', '2–5', '3–4']);
const Sol2Bad: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const merge = ease(f, L5 + 12, 24);
  const colX = [90, 700, 1310];
  const cardY = [260, 370, 480];
  const startOf = (c: number) => (c === 0 ? 8 : L1 + 6 + (c - 1) * 30);
  const cols = (
    <>
      {COLS.map((c, ci) => (
        <div key={ci}>
          <DomAbs x={colX[ci] + 120} y={170} t={c.h} start={startOf(ci)} red={startOf(ci)} size={56} />
          {c.cards.map((cd, k) => {
            const own = (t: string) => (t === c.h ? startOf(ci) + 4 : BAD.has(t) ? L2 : INF);
            const items: PI[] = cd.map((t) => [t, own(t), INK] as PI);
            const top = k === 0;
            // the shared top card slides to column 2's top card
            const dx = top && ci !== 1 ? (colX[1] - colX[ci]) * merge : 0;
            const op = top && ci !== 1 ? 1 - ease(f, L5 + 30, 8) : 1;
            return (
              <div key={k} style={{ opacity: op }}>
                <PCard x={colX[ci]} y={cardY[k]} dx={dx} items={items} start={startOf(ci) + 6 + k * 5} glow={top && f >= L2 + 4 && f < L5 + 40 ? AMB : undefined} size={48} />
              </div>
            );
          })}
          <Label x={colX[ci] + 190} y={600} center start={startOf(ci) + 24} end={L5} size={64} weight={900} color={VIO}>3</Label>
          <Label x={colX[ci] + 190} y={600} center start={L5 + 30} size={64} weight={900} color={VIO}>2</Label>
        </div>
      ))}
    </>
  );
  return (
    <>
      <Win from={0} to={L3}>{cols}</Win>
      <Win from={L5 - 14}>{cols}</Win>
      <Label x={960} y={700} center start={L2 + 2} end={L3} size={72} weight={900}>3 + 3 + 3 = <span style={{ color: RED }}>?</span></Label>
      <Win from={L3} to={L5 - 6}>
        <Cube cx={520} cy={440} s={140} dg={DIE} tags={L3 + 10} arrows={false} />
        <Label x={880} y={180} start={L3 + 12} end={L4} size={56} weight={900} color={AMB}>a normal die</Label>
        <EqRow x={970} y={300} size={60} parts={[[T`1+2+3+4+5+6=21`, L4 + 4]]} />
        <EqRow x={970} y={430} size={60} parts={[[T`21-7-7=7`, wf(scene, 4, 'pair')]]} lastColor={GRN} />
      </Win>
      <Label x={1150} y={300} start={L5 + 36} size={64} weight={900} color={AMB}>1</Label>
      <Label x={1210} y={312} start={L5 + 36} size={48} weight={800} color={AMB}>shared</Label>
      <EqRow x={960} y={720} center size={72} parts={[[T`2+2+2+1=7`, wf(scene, 5, '2 + 2')]]} lastColor={GRN} />
    </>
  );
};

// ---------- solution 2: total ----------
const Sol2Total: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <EqRow x={960} y={190} center size={84} parts={[[T`15 - 7 = 8`, 6], [<span key="g"> good</span>, 12]]} />
      <EqRow x={960} y={330} center size={84} lastColor={OK} parts={[[T`8 \times 2 = 16`, wf(scene, 0, 'two cubes')]]} />
      <Tick x={1470} y={365} start={wf(scene, 0, '16 again')} r={44} />
      <Label x={1550} y={335} start={wf(scene, 0, '16 again')} size={56} weight={900} color={OK}>It matches!</Label>
      <Card x={110} y={500} w={800} h={130} start={L1 + 4} color={VIO} />
      <Label x={150} y={530} start={L1 + 8} size={52} weight={900} color={VIO}>Pair up: list the good ones</Label>
      <Card x={1010} y={500} w={800} h={130} start={L1 + 14} color={RED} />
      <Label x={1050} y={530} start={L1 + 18} size={52} weight={900} color={RED}>Toss: list the bad ones</Label>
      <Label x={960} y={700} center start={wf(scene, 1, 'fewer')} size={64} weight={900} color={GRN}>7 bad &lt; 8 good</Label>
    </>
  );
};

// ---------- traps ----------
const Big: React.FC<{ n: string; start: number; end?: number }> = ({ n, start, end = INF }) => (
  <Chip x={60} y={290} start={start} end={end} color={RED} soft size={130}>{n}</Chip>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const tossAt = (k: number) => wf(scene, 3, 'tosses') + k * 26;
  return (
    <>
      <ChoiceRow x={60} y={150} size={50} reds={[[0, 8, L(1)], [4, L(1), L(2)], [1, L(2), L(4)], [3, L(4), INF]]} />
      {/* A */}
      <Big n="8" start={8} end={L(1)} />
      <Label x={380} y={300} start={wf(scene, 0, 'stops at')} end={L(1)} size={60} weight={800}>8 pairings</Label>
      <PCard x={380} y={400} items={GOOD} start={wf(scene, 0, 'stops at')} end={L(1)} size={48} />
      <Svg>
        <g opacity={f >= wf(scene, 0, 'forgets') && f < L(1) ? 1 : 0}>
          <CubeG cx={950} cy={440} s={30} start={wf(scene, 0, 'forgets')} chips={false} arrows={false} sw={3} fs={0} />
          <CubeG cx={1060} cy={440} s={30} start={wf(scene, 0, 'forgets') + 6} chips={false} arrows={false} sw={3} fs={0} />
        </g>
      </Svg>
      <Label x={380} y={560} start={wf(scene, 0, 'forgets')} end={L(1)} size={60} weight={900} color={RED}>× 2 forgotten</Label>
      {/* E */}
      <Big n="30" start={L(1) + 4} end={L(2)} />
      <EqRow x={420} y={300} size={96} end={L(2)} parts={[[T`15 \times 2 = 30`, wf(scene, 1, 'doubles')]]} />
      <Label x={420} y={450} start={wf(scene, 1, 'no rule')} end={L(2)} size={60} weight={900} color={RED}>no rule</Label>
      {/* B */}
      <Big n="12" start={L(2) + 4} end={L(4)} />
      <EqRow x={420} y={290} size={90} end={L(4)} parts={[[T`15 - 9 = 6`, wf(scene, 2, '15 −')]]} />
      <EqRow x={420} y={410} size={90} end={L(3)} parts={[[T`6 \times 2 = 12`, wf(scene, 2, 'doubled')]]} />
      <Win from={L(3)} to={L(4)}>
        <PCard x={420} y={420} items={[['1–6', INF, RED], ['2–5', INF, RED], ['3–4', INF, RED]]} start={L(3)} size={52} />
        <Bin x={1350} y={380} start={L(3)} label="toss" w={330} />
        {[0, 1, 2].map((k) => {
          const t = ease(f, tossAt(k), 18);
          return f >= tossAt(k) && <div key={k} style={{ position: 'absolute', left: 420 + (1400 - 420) * t, top: 420 + 30 * t, opacity: 1 - ease(f, tossAt(k) + 16, 8) }}><Dom t="1–6 · 2–5 · 3–4" red={0} size={30} /></div>;
        })}
        <Label x={1350} y={250} start={tossAt(0) + 10} size={96} weight={900} color={RED}>{f >= tossAt(2) + 10 ? '×3' : f >= tossAt(1) + 10 ? '×2' : '×1'}</Label>
        <Label x={420} y={640} start={wf(scene, 3, 'only once')} size={64} weight={900} color={RED}>only once!</Label>
      </Win>
      {/* D */}
      <Big n="18" start={L(4) + 4} />
      <EqRow x={420} y={290} size={90} parts={[[T`15 - (2+2+2) = 9`, wf(scene, 4, 'doubles 9')]]} />
      <EqRow x={420} y={410} size={90} parts={[[T`9 \times 2 = 18`, wf(scene, 4, 'doubles')]]} />
      <PCard x={420} y={560} items={[['1–6', 0, RED], ['2–5', 0, RED], ['3–4', 0, RED]]} start={wf(scene, 4, 'never tossed')} size={52} />
      <Label x={950} y={575} start={wf(scene, 4, 'never tossed')} size={52} weight={900} color={RED}>still on the good pile</Label>
    </>
  );
};

// ---------- variant ----------
const RuleCard: React.FC<{ six: number; start: number; y?: number; w?: number; sz?: number }> = ({ six, start, y = 300, w = 1060, sz = 56 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 760, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.34, ...fadeUp(f, start, 8) }}>
      Numbers 1 to 6 on a cube. No two opposite faces add to <span style={{ color: f >= six ? VIO : RED, fontWeight: 900, fontSize: 72 }}>{f >= six ? '6' : '7'}</span>.
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={OK} size={56}>Your turn!</Chip>
    <Cube cx={400} cy={480} s={140} chips={false} turns={[{ ax: 'y', deg: 90, from: 60, dur: 40 }]} />
    <RuleCard six={wf(scene, 0, 'add to 6')} start={4} />
    <Label x={760} y={560} start={at(scene, 1)} size={64} weight={900} color={VIO}>How many different cubes?</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={OK} size={56}>Your turn!</Chip>
    <Cube cx={400} cy={480} s={120} chips={false} arrows={false} />
    <RuleCard six={0} start={0} y={140} w={820} sz={52} />
    <Label x={760} y={520} start={0} size={56} weight={900} color={VIO}>How many different cubes?</Label>
    <Countdown scene={scene} seconds={5} x={1680} y={620} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VCOLS: { h: string; cards: string[][] }[] = [
  { h: '1–5', cards: [['1–5', '2–4', '3–6'], ['1–5', '2–3', '4–6'], ['1–5', '2–6', '3–4']] },
  { h: '2–4', cards: [['1–5', '2–4', '3–6'], ['2–4', '1–3', '5–6'], ['2–4', '1–6', '3–5']] },
];
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const VB = new Set(['1–5', '2–4']);
  const colX = [330, 1000];
  const cardY = [230, 340, 450];
  const mrg = ease(f, wf(scene, 2, 'both groups', 20), 24);
  const st = (c: number) => (c === 0 ? L1 + 4 : L2 + 4);
  return (
    <>
      <Win from={0} to={L1}>
        {[['1–5', '1 + 5 = 6', '1 and 5'], ['2–4', '2 + 4 = 6', '2 and 4']].map(([d, s, k], i) => {
          const a = wf(scene, 0, k);
          return (
            <div key={i}>
              <DomAbs x={560} y={200 + i * 150} t={d} start={a} red={a} size={64} />
              <Label x={800} y={208 + i * 150} start={a + 4} size={64} color={RED} weight={900}>{s}</Label>
              <XMark x={1250} y={240 + i * 150} r={38} start={a + 14} w={12} />
            </div>
          );
        })}
      </Win>
      {VCOLS.map((c, ci) => (
        <div key={ci}>
          <DomAbs x={colX[ci] + 120} y={155} t={c.h} start={st(ci)} red={st(ci)} size={52} />
          {c.cards.map((cd, k) => {
            const items: PI[] = cd.map((t) => [t, t === c.h ? st(ci) + 4 : VB.has(t) ? L2 + 6 : INF, INK] as PI);
            const top = k === 0;
            const dx = top && ci === 1 ? (colX[0] - colX[1]) * mrg : 0;
            const op = top && ci === 1 ? 1 - ease(f, wf(scene, 2, 'both groups', 20) + 28, 8) : 1;
            return (
              <div key={k} style={{ opacity: op }}>
                <PCard x={colX[ci]} y={cardY[k] + 20} dx={dx} items={items} start={st(ci) + 6 + k * 5} glow={top && f >= L2 + 20 ? AMB : undefined} size={48} />
              </div>
            );
          })}
          <Label x={colX[ci] + 190} y={580} center start={st(ci) + 22} end={L3 + 6} size={64} weight={900} color={VIO}>{f >= wf(scene, 2, 'both groups', 50) ? '2' : '3'}</Label>
        </div>
      ))}
      <Label x={775} y={255} start={wf(scene, 2, 'both groups', 50)} size={64} weight={900} color={AMB}>1 shared</Label>
      <EqRow x={960} y={680} center size={72} end={L4} parts={[[T`2+2+1=5`, wf(scene, 3, '2 + 2')], [<span key="b"> bad</span>, wf(scene, 3, '5 bad')]]} />
      <EqRow x={960} y={680} center size={72} end={L5} parts={[[T`15-5=10`, L4 + 6], [<span key="g"> pairings</span>, L4 + 12]]} />
      <Label x={960} y={785} center start={L4 + 20} end={L5} size={50} weight={800} color={C.muted}>15 = all pairings</Label>
      <EqRow x={960} y={680} center size={72} lastColor={OK} beat={end} parts={[[T`10 \times 2 =`, L5 + 4], [T`20`, end], [<span key="c"> cubes</span>, end]]} />
      <Confetti x={960} y={680} start={end} seed={6} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const glow = f >= L1 + 4 ? 0.5 + 0.5 * Math.sin(((f - L1) / 12) * Math.PI) : 0;
  return (
    <>
      <PCard x={110} y={190} items={GOOD} start={6} size={52} />
      <Svg>
        <path d="M590 235 L700 235" stroke={VIO} strokeWidth={10} strokeLinecap="round" opacity={ease(f, wf(scene, 0, 'count the cubes'), 10)} />
        <polygon points="720,235 690,215 690,255" fill={VIO} opacity={ease(f, wf(scene, 0, 'count the cubes'), 10)} />
      </Svg>
      <Cube cx={920} cy={450} s={105} dg={dgPQ('4', '6', 0)} start={wf(scene, 0, 'count the cubes')} arrows={false} />
      <Cube cx={1560} cy={450} s={105} dg={dgPQ('6', '4', 0)} start={wf(scene, 0, 'count the cubes') + 10} arrows={false} />
      <Svg>
        <line x1={1240} y1={230} x2={1240} y2={700} stroke={VIO} strokeWidth={8 + 6 * glow} strokeDasharray="18 14" opacity={ease(f, L1 + 2, 10)} />
      </Svg>
      <Label x={1240} y={150} center start={L1 + 6} size={56} weight={900} color={VIO}>mirror twin?</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-pairs': Pairs,
  'sol1-list': List,
  'sol1-build': Build,
  'sol1-answer': Answer1,
  'sol2-all': Sol2All,
  'sol2-bad': Sol2Bad,
  'sol2-total': Sol2Total,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail: one cube with 1 on top, 3 in front and "?" on the side. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Same cube', <span key="n" style={{ color: RED }}>twice?</span>]}>
    <svg width={700} height={640} viewBox="0 0 700 640">
      <CubeG cx={350} cy={340} s={150} start={-100} dg={{ top: '1', front: '3' }} fs={120} sw={8} arrows={false} chips={false} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
