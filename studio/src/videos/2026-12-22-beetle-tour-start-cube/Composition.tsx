import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-beetle-tour-start-cube';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const VIO = C.violet;
const RED = C.red;
const INK = '#1f2937';
const NEU = '#e8eaf1';
const G_FILL = 'rgba(12, 194, 129, 0.72)';
const P_FILL = 'rgba(123, 97, 255, 0.62)';
const G_TXT = '#08936a';
const P_TXT = '#6a4ff0';
const GOLD = C.amber;
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- small building blocks ----------
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; center?: boolean; color?: string }> = ({ x, y, tex, start, size = 72, center = true, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', opacity: ease(f, start, 8), fontWeight: 800 }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, color, size = 56, center = true, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, weight = 800, center = true, w, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center && w ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 90 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, width: size, height: size, borderRadius: '50%', background: RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900 }}>✕</div>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; children: React.ReactNode; color?: string }> = ({ x, y, start, children, color = C.green }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900, color, opacity: ease(f, start, 8) }}>
      <svg width={64} height={64} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={color} /><path d="M14 28 L24 38 L41 17" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {children}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; sz: number; start?: number; children: React.ReactNode }> = ({ x, y, w, sz, start = 0, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, opacity: ease(f, start, 8) }}>
      {children}
    </div>
  );
};

const CH = ['8', '13', '14', '26', '27'];
const ChoiceChips: React.FC<{ x: number; y: number; w: number; size: number; show?: number[]; pulses?: Record<number, number>; hi?: { i: number; start: number } }> = ({ x, y, w, size, show, pulses = {}, hi }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 18 }}>
      {CH.map((v, i) => {
        const s = show ? show[i] : 0;
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 30)));
        const win = hi && hi.i === i && f >= hi.start;
        return (
          <div key={i} style={{ opacity: ease(f, s, 8), background: win ? C.green : C.card, color: win ? '#fff' : C.ink, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: win ? '#fff' : VIO, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- beetle and isometric cube ----------
const Beetle: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-14, 0, 14].map((dy) => (
      <g key={dy} stroke="#3b2418" strokeWidth={5} strokeLinecap="round">
        <line x1={-12} y1={dy} x2={-30} y2={dy + 8} />
        <line x1={12} y1={dy} x2={30} y2={dy + 8} />
      </g>
    ))}
    <line x1={-5} y1={-34} x2={-12} y2={-50} stroke="#3b2418" strokeWidth={4} strokeLinecap="round" />
    <line x1={5} y1={-34} x2={12} y2={-50} stroke="#3b2418" strokeWidth={4} strokeLinecap="round" />
    <ellipse cx={0} cy={4} rx={21} ry={28} fill="#7a4a2b" stroke="#3b2418" strokeWidth={4} />
    <line x1={0} y1={-22} x2={0} y2={32} stroke="#3b2418" strokeWidth={3} />
    <circle cx={0} cy={-28} r={11} fill="#3b2418" />
    <circle cx={-4} cy={-31} r={2.6} fill="#fff" />
    <circle cx={4} cy={-31} r={2.6} fill="#fff" />
  </g>
);

const isoP = (e: number, cx: number, cy: number, ky = 0.5) => (x: number, y: number, z: number): [number, number] => [cx + (x - y) * 0.866 * e, cy - 3 * e + (x + y) * ky * e + (3 - z) * e];

/** Position along a polyline of cells; k = how many steps have been walked (fractional). */
const walk = (pts: [number, number][], k: number): [number, number] => {
  const i = Math.max(0, Math.min(pts.length - 1, Math.floor(k)));
  const j = Math.min(pts.length - 1, i + 1);
  const t = Math.max(0, Math.min(1, k - i));
  return [lerp(pts[i][0], pts[j][0], t), lerp(pts[i][1], pts[j][1], t)];
};

const QMARKS: ['t' | 'l' | 'r', number, number, number][] = [['t', 0, 0, 2], ['t', 1, 2, 2], ['t', 2, 1, 2], ['l', 0, 2, 1], ['l', 1, 2, 0], ['l', 2, 2, 2], ['r', 2, 0, 1], ['r', 2, 1, 2], ['r', 2, 2, 0], ['t', 1, 0, 2], ['l', 1, 2, 2]];

const IsoCube: React.FC<{ cx?: number; cy?: number; e?: number; beetle?: [number, number]; trail?: [number, number][]; trailK?: number; qFrom?: number; qTo?: number; hideBeetle?: boolean; children?: React.ReactNode }> = ({
  cx = 500, cy = 480, e = 95, beetle, trail = [], trailK = 0, qFrom = INF, qTo = INF, hideBeetle = false, children,
}) => {
  const f = useCurrentFrame();
  const P = isoP(e, cx, cy);
  const poly = (pts: [number, number, number][]) => pts.map(([x, y, z]) => P(x, y, z).join(',')).join(' ');
  const sw = Math.max(2, (e * 2.5) / 95);
  const faces: React.ReactNode[] = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) faces.push(<polygon key={`t${i}${j}`} points={poly([[i, j, 3], [i + 1, j, 3], [i + 1, j + 1, 3], [i, j + 1, 3]])} fill="#eef0f6" stroke="#8f98ad" strokeWidth={sw} strokeLinejoin="round" />);
  for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) faces.push(<polygon key={`l${i}${k}`} points={poly([[i, 3, k], [i + 1, 3, k], [i + 1, 3, k + 1], [i, 3, k + 1]])} fill="#d3d8e4" stroke="#8f98ad" strokeWidth={sw} strokeLinejoin="round" />);
  for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) faces.push(<polygon key={`r${j}${k}`} points={poly([[3, j, k], [3, j + 1, k], [3, j + 1, k + 1], [3, j, k + 1]])} fill="#bcc3d3" stroke="#8f98ad" strokeWidth={sw} strokeLinejoin="round" />);
  const tp = (c: [number, number]) => P(c[0] + 0.5, c[1] + 0.5, 3);
  const tpts = trail.map(tp);
  // partial dotted trail
  let d = '';
  if (trail.length > 1 && trailK > 0) {
    const kk = Math.min(trailK, trail.length - 1);
    const n = Math.floor(kk);
    d = tpts.slice(0, n + 1).map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' ');
    if (kk > n && n + 1 < tpts.length) {
      const a = tpts[n], b = tpts[n + 1], t = kk - n;
      d += ` L${lerp(a[0], b[0], t)},${lerp(a[1], b[1], t)}`;
    }
  }
  const b0 = beetle ?? [2, 2];
  const bp = P(b0[0] + 0.5, b0[1] + 0.5, 3);
  const qOn = f >= qFrom && f < qTo;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
      {faces}
      {qOn && QMARKS.map(([face, i, j, k], n) => {
        const pt = face === 't' ? P(i + 0.5, j + 0.5, 3) : face === 'l' ? P(i + 0.5, 3, k + 0.5) : P(3, j + 0.5, k + 0.5);
        const o = 0.25 + 0.75 * Math.max(0, Math.sin((f - qFrom) / 5 + n * 1.3));
        return <text key={n} x={pt[0]} y={pt[1] + e * 0.2} textAnchor="middle" fontSize={e * 0.62} fontWeight={900} fill="#6b7385" opacity={o * ease(f, qFrom, 8)}>?</text>;
      })}
      {d && <path d={d} fill="none" stroke={INK} strokeWidth={e * 0.1} strokeLinecap="round" strokeDasharray={`1 ${e * 0.2}`} />}
      {!hideBeetle && <Beetle x={bp[0]} y={bp[1]} s={e / 95} />}
      {children}
    </svg>
  );
};

// ---------- layers (figure 2) ----------
const LX = [120, 520, 920];
const lx = (z: number) => LX[2 - z];
const ccx = (z: number, c: number) => lx(z) + 100 * c + 50;
const ccy = (r: number) => 350 + 100 * r;
const LNAMES = ['top', 'middle', 'bottom'];
const kindOf = (z: number, c: number, r: number) => [z, c, r].filter((v) => v === 1).length; // 0 corner, 1 edge, 2 face centre, 3 centre
const isGreen = (z: number, c: number, r: number) => (z + c + r) % 2 === 0;
const colFill = (z: number, c: number, r: number) => (isGreen(z, c, r) ? G_FILL : P_FILL);

const Layers: React.FC<{
  fill: (z: number, c: number, r: number) => string;
  ring?: (z: number, c: number, r: number) => string | undefined;
  text?: (z: number, c: number, r: number) => string | undefined;
  labelFrom?: number; slide?: number; tx?: number; ty?: number; s?: number; opacity?: number; layers?: number[];
}> = ({ fill, ring, text, labelFrom = 0, slide = 1, tx = 0, ty = 0, s = 1, opacity = 1, layers = [2, 1, 0] }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <g transform={`translate(${tx} ${ty}) scale(${s})`}>
        {layers.map((z) => {
          const off = (1 - slide) * (520 - lx(z));
          return (
            <g key={z} transform={`translate(${off} 0)`} opacity={Math.min(1, slide * 1.4)}>
              <text x={lx(z) + 150} y={278} textAnchor="middle" fontSize={46} fontWeight={800} fill={C.muted} opacity={ease(f, labelFrom, 10)}>{LNAMES[2 - z]}</text>
              {[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => {
                const rg = ring?.(z, c, r);
                const tt = text?.(z, c, r);
                return (
                  <g key={`${c}${r}`}>
                    <rect x={lx(z) + 100 * c + 4} y={300 + 100 * r + 4} width={92} height={92} rx={14} fill={fill(z, c, r)} stroke={rg ?? 'rgba(143,152,173,0.55)'} strokeWidth={rg ? 9 : 2.5} />
                    {tt && <text x={ccx(z, c)} y={ccy(r) + 10} textAnchor="middle" fontSize={26} fontWeight={800} fill={INK}>{tt}</text>}
                  </g>
                );
              }))}
            </g>
          );
        })}
      </g>
    </svg>
  );
};

/** Paint time of a layer's cell: corners first on the top layer, then reading order. */
const paintTime = (base: number, z: number, c: number, r: number) => {
  const corner = z === 2 && kindOf(z, c, r) === 0 ? 0 : 0;
  const idx = r * 3 + c;
  const isCorner = (c % 2 === 0) && (r % 2 === 0);
  const order = z === 2 ? (isCorner ? [0, 0, 1, 0, 0, 0, 2, 0, 3][idx] ?? 0 : 4 + idx) : idx;
  return base + 3 * (z === 2 ? (isCorner ? (idx === 0 ? 0 : idx === 2 ? 1 : idx === 6 ? 2 : 3) : 4 + idx) : idx) + corner * 0 + order * 0;
};

// ---------- paths over the layers ----------
type P3 = [number, number, number]; // col, row, z  (verify.py: (x, y, z))
const CORNER_PATH: P3[] = [
  ...([[0,0],[1,0],[2,0],[2,1],[1,1],[0,1],[0,2],[1,2],[2,2]] as [number, number][]).map(([x, y]): P3 => [x, y, 2]),
  ...([[2,2],[1,2],[0,2],[0,1],[1,1],[2,1],[2,0],[1,0],[0,0]] as [number, number][]).map(([x, y]): P3 => [x, y, 1]),
  ...([[0,0],[1,0],[2,0],[2,1],[1,1],[0,1],[0,2],[1,2],[2,2]] as [number, number][]).map(([x, y]): P3 => [x, y, 0]),
];
const FACE_PATH: P3[] = [
  ...([[1,1],[1,0],[2,0],[2,1],[2,2],[1,2],[0,2],[0,1],[0,0]] as [number, number][]).map(([x, y]): P3 => [x, y, 2]),
  ...([[0,0],[1,0],[2,0],[2,1],[1,1],[0,1],[0,2],[1,2],[2,2]] as [number, number][]).map(([x, y]): P3 => [x, y, 1]),
  ...([[2,2],[1,2],[0,2],[0,1],[1,1],[2,1],[2,0],[1,0],[0,0]] as [number, number][]).map(([x, y]): P3 => [x, y, 0]),
];

const dropPath = (a: [number, number], b: [number, number], lift = 90) => `M${a[0]},${a[1]} Q${(a[0] + b[0]) / 2},${a[1] - lift} ${b[0]},${b[1]}`;

const Trip: React.FC<{ path: P3[]; times: number[]; startLabel?: number; tx?: number; ty?: number; s?: number }> = ({ path, times, startLabel, tx = 0, ty = 0, s = 1 }) => {
  const f = useCurrentFrame();
  const shown = times.filter((t) => f >= t).length;
  const pts = path.map(([c, r, z]): [number, number] => [ccx(z, c), ccy(r)]);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <g transform={`translate(${tx} ${ty}) scale(${s})`}>
      {path.slice(1, shown).map((p, i) => {
        const a = pts[i], b = pts[i + 1], drop = path[i][2] !== p[2];
        const t = ease(f, times[i + 1], 6);
        return drop ? (
          <path key={i} d={dropPath(a, b)} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" strokeDasharray="14 12" opacity={t} />
        ) : (
          <line key={i} x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], t)} y2={lerp(a[1], b[1], t)} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        );
      })}
      {path.slice(0, shown).map((p, i) => {
        const sc = Math.min(1.15, pop(f, times[i]));
        return (
          <g key={i} transform={`translate(${pts[i][0]} ${pts[i][1]}) scale(${sc})`}>
            {i === 0 && <circle r={40} fill="none" stroke={GOLD} strokeWidth={8} />}
            <circle r={34} fill="#fff" stroke={INK} strokeWidth={3} />
            <text y={13} textAnchor="middle" fontSize={38} fontWeight={900} fill={INK}>{i + 1 + (startLabel ?? 0)}</text>
          </g>
        );
      })}
      </g>
    </svg>
  );
};

/** Wireframe cube icon with dots on the 8 corners or the 6 face centres. */
const CubeIcon: React.FC<{ cx: number; cy: number; e: number; mode: 'corners' | 'faces'; times: number[] }> = ({ cx, cy, e, mode, times }) => {
  const f = useCurrentFrame();
  const P = isoP(e, cx, cy, 0.4);
  const V: [number, number, number][] = [];
  for (const x of [0, 3]) for (const y of [0, 3]) for (const z of [0, 3]) V.push([x, y, z]);
  const edges: [[number, number, number], [number, number, number]][] = [];
  for (const [a, b] of [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]]) edges.push([V[a], V[b]]);
  const dots: [number, number, number][] = mode === 'corners' ? V : [[1.5, 1.5, 3], [1.5, 1.5, 0], [3, 1.5, 1.5], [0, 1.5, 1.5], [1.5, 3, 1.5], [1.5, 0, 1.5]];
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
      {edges.map(([a, b], i) => {
        const hidden = (a[0] === 0 && a[1] === 0 && a[2] === 0) || (b[0] === 0 && b[1] === 0 && b[2] === 0);
        const pa = P(...a), pb = P(...b);
        return <line key={i} x1={pa[0]} y1={pa[1]} x2={pb[0]} y2={pb[1]} stroke={hidden ? '#b8bfd0' : '#6b7385'} strokeWidth={hidden ? 3 : 5} strokeDasharray={hidden ? '8 8' : undefined} />;
      })}
      {dots.map((d, i) => {
        const p = P(...d);
        const t = times[i] ?? times[times.length - 1];
        if (f < t) return null;
        return <circle key={i} cx={p[0]} cy={p[1]} r={17 * Math.min(1.15, pop(f, t))} fill={GRN} stroke="#fff" strokeWidth={4} />;
      })}
    </svg>
  );
};

const Arrow: React.FC<{ id: string; a: [number, number]; b: [number, number]; start: number; color?: string; double?: boolean; dashed?: boolean; w?: number }> = ({ id, a, b, start, color = INK, double = false, dashed = false, w = 8 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const t = ease(f, start, 12);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <defs>
        <marker id={id} markerWidth={4} markerHeight={4} refX={2.4} refY={2} orient="auto-start-reverse"><path d="M0,0 L4,2 L0,4 Z" fill={color} /></marker>
      </defs>
      <line x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], t)} y2={lerp(a[1], b[1], t)} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dashed ? '14 12' : undefined} markerEnd={`url(#${id})`} markerStart={double ? `url(#${id})` : undefined} />
    </svg>
  );
};

/** Strip of numbered circles 1..n; `fillFor(i)` gives colour, `ringFor(i)` an outline. */
const Strip: React.FC<{ n: number; x0: number; y: number; step?: number; r?: number; start: number; per?: number; fillFor: (i: number) => string; ringFor?: (i: number) => string | undefined; nums?: boolean; perRow?: number; rowGap?: number; fs?: number }> = ({ n, x0, y, step = 62, r = 27, start, per = 3, fillFor, ringFor, nums = true, perRow = 999, rowGap = 0, fs = 27 }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
      {Array.from({ length: n }, (_, i) => {
        const t = start + i * per;
        if (f < t) return null;
        const rg = ringFor?.(i + 1);
        return (
          <g key={i} transform={`translate(${x0 + (i % perRow) * step} ${y + Math.floor(i / perRow) * rowGap}) scale(${Math.min(1.1, pop(f, t))})`}>
            <circle r={r} fill={fillFor(i + 1)} stroke={rg ?? 'rgba(31,41,55,0.35)'} strokeWidth={rg ? 7 : 2.5} />
            {nums && <text y={fs * 0.37} textAnchor="middle" fontSize={nums ? fs : 0} fontWeight={900} fill={INK}>{i + 1}</text>}
          </g>
        );
      })}
    </svg>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const stamp = at(scene, 0, 0.78);
  return (
    <>
      <IsoCube qFrom={L1 + 4} qTo={INF} />
      <Card x={1010} y={230} w={780} h={420} start={4} color={RED} />
      <div style={{ position: 'absolute', left: 1010, top: 250, width: 780, textAlign: 'center', fontSize: 230, fontWeight: 900, color: RED, lineHeight: 1.1, opacity: ease(f, 6, 10) }}>26?</div>
      <Label x={1400} y={520} start={at(scene, 0, 0.35)} size={52} color={C.ink} w={740}>every cube but the center</Label>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
        {[[[1230, 270], [1570, 480]], [[1570, 270], [1230, 480]]].map(([a, b], i) => {
          const t = ease(f, stamp + i * 5, 8);
          return <line key={i} x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], t)} y2={lerp(a[1], b[1], t)} stroke={RED} strokeWidth={20} strokeLinecap="round" opacity={0.9} />;
        })}
      </svg>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3);
  const k = ease(f, L3 + 15, 40);
  const pts: [number, number][] = [[2, 2], [1, 2]];
  const pulses: Record<number, number> = { 0: at(scene, 5, 0.18), 1: at(scene, 5, 0.42), 2: at(scene, 5, 0.7), 3: at(scene, 6, 0.1), 4: at(scene, 6, 0.55) };
  const showAt = [0, 1, 2].map(() => at(scene, 4, 0.5)).concat([at(scene, 4, 0.5), at(scene, 4, 0.5)]);
  return (
    <>
      <IsoCube beetle={walk(pts, k)} trail={pts} trailK={k} />
      <Eq x={70} y={125} tex={T`3 \times 3 \times 3 = 27`} start={at(scene, 1, 0.55)} size={58} center={false} />
      <QCard x={1000} y={170} w={860} sz={44} start={2}>
        A beetle visits <Mark on={at(scene, 2, 0.2)}>every one of the 27 small cubes</Mark> of a 3 × 3 × 3 cube, <Mark on={at(scene, 2, 0.6)}>exactly once</Mark>. Each step goes to a cube that <Mark on={at(scene, 3, 0.3)}>shares a face</Mark>. How many of the 27 cubes could be its <Mark on={at(scene, 4, 0.3)}>starting cube</Mark>?
      </QCard>
      <ChoiceChips x={1000} y={640} w={880} size={42} show={showAt} pulses={pulses} />
    </>
  );
};

const TRAIL: [number, number][] = [[2, 2], [1, 2], [1, 1], [0, 1], [0, 2]];
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const k = ease(f, at(scene, 0, 0.3), 100) * (TRAIL.length - 1);
  const e = 95;
  const P = isoP(e, 500, 480);
  const cell = (c: [number, number]) => P(c[0] + 0.5, c[1] + 0.5, 3);
  const a = cell([0, 2]), b = cell([1, 1]);
  const mid: [number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const dirs: { l: string; d: [number, number]; at: number }[] = [
    { l: 'left', d: [-0.866, -0.5], at: 0.1 }, { l: 'right', d: [0.866, 0.5], at: 0.22 },
    { l: 'front', d: [-0.866, 0.5], at: 0.34 }, { l: 'back', d: [0.866, -0.5], at: 0.46 },
    { l: 'up', d: [0, -1], at: 0.58 }, { l: 'down', d: [0, 1], at: 0.7 },
  ];
  const ox = 1440, oy = 470, len = 150;
  return (
    <>
      <IsoCube beetle={walk(TRAIL, k)} trail={TRAIL} trailK={k} />
      <Win from={L1}>
        <Arrow id="dg" a={a} b={b} start={at(scene, 1, 0.62)} color={RED} dashed w={7} />
        <Cross x={mid[0]} y={mid[1]} start={at(scene, 1, 0.74)} size={64} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
          <g transform={`translate(${ox} ${oy})`} opacity={ease(f, L1, 10)}>
            <polygon points="0,-48 42,-24 42,24 0,48 -42,24 -42,-24" fill="#d3d8e4" stroke="#8f98ad" strokeWidth={4} />
            <polygon points="0,-48 42,-24 0,0 -42,-24" fill="#eef0f6" stroke="#8f98ad" strokeWidth={4} />
          </g>
        </svg>
        {dirs.map((d, i) => (
          <Arrow key={d.l} id={`ar${i}`} a={[ox + d.d[0] * 60, oy + d.d[1] * 60]} b={[ox + d.d[0] * len, oy + d.d[1] * len]} start={at(scene, 1, d.at)} color={GRN} w={9} />
        ))}
        {dirs.map((d) => (
          <Label key={d.l} x={ox + d.d[0] * (len + 70) + (d.d[0] < 0 ? -30 : d.d[0] > 0 ? 30 : 0)} y={oy + d.d[1] * (len + 40) - 28} start={at(scene, 1, d.at + 0.05)} size={48} weight={800} color={G_TXT}>{d.l}</Label>
        ))}
      </Win>
    </>
  );
};

const TryOne: SceneComponent = ({ scene }) => (
  <>
    <IsoCube />
    <QCard x={880} y={200} w={500} sz={46}>
      A beetle visits all 27 small cubes once. How many could be its start?
    </QCard>
    <ChoiceChips x={880} y={560} w={500} size={44} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const SolColor: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const slide = ease(f, at(scene, 0, 0.45), 45);
  const base = [L3, L2, L1];
  const fill = (z: number, c: number, r: number) => (f >= paintTime(at(scene, 4 - (z === 2 ? 3 : z === 1 ? 2 : 1), 0), z, c, r) && f >= 0 ? colFill(z, c, r) : NEU);
  void base; void fill;
  const fillFn = (z: number, c: number, r: number) => {
    const b = z === 2 ? at(scene, 1, 0.12) : z === 1 ? at(scene, 2, 0.1) : at(scene, 3, 0.1);
    return f >= paintTime(b, z, c, r) ? colFill(z, c, r) : NEU;
  };
  const cnt = (z: number, g: number, p: number, st: number) => (
    <>
      <Label x={lx(z) + 150} y={628} start={st} size={48} weight={900} color={G_TXT}>{g} green</Label>
      <Label x={lx(z) + 150} y={688} start={st + 6} size={48} weight={900} color={P_TXT}>{p} purple</Label>
    </>
  );
  return (
    <>
      <div style={{ opacity: 1 - ease(f, at(scene, 0, 0.1), 30) }}><IsoCube /></div>
      <Layers fill={fillFn} slide={slide} labelFrom={at(scene, 0, 0.7)}
        text={(z, c, r) => (z === 1 && c === 1 && r === 1 && f < L2 - 1 && f > at(scene, 0, 0.8) ? 'center' : undefined)} />
      {cnt(2, 5, 4, at(scene, 1, 0.8))}
      {cnt(1, 4, 5, at(scene, 2, 0.8))}
      {cnt(0, 5, 4, at(scene, 3, 0.8))}
      <Label x={1580} y={290} start={L4 + 4} size={50} weight={900} color={G_TXT}>green</Label>
      <Eq x={1580} y={345} tex={T`5+4+5=14`} start={at(scene, 4, 0.2)} size={80} color={G_TXT} />
      <Label x={1580} y={500} start={L4 + 4} size={50} weight={900} color={P_TXT}>purple</Label>
      <Eq x={1580} y={555} tex={T`4+5+4=13`} start={at(scene, 4, 0.5)} size={80} color={P_TXT} />
    </>
  );
};

const AllPainted = (z: number, c: number, r: number) => colFill(z, c, r);

const SolSteps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const ring = (z: number, c: number, r: number) => {
    if (f < L1 && z === 2 && r === 0 && c < 2 && f >= at(scene, 0, 0.3)) return INK;
    if (f >= L1 && f < L2 && ((z === 2 && c === 1 && r === 1) || (z === 1 && c === 1 && r === 1))) return INK;
    return undefined;
  };
  const strip = 'GPGPGPGPGPGP'.split('');
  return (
    <>
      <Layers fill={AllPainted} ring={ring} />
      <Arrow id="pairA" a={[ccx(2, 0) + 34, ccy(0)]} b={[ccx(2, 1) - 34, ccy(0)]} start={at(scene, 0, 0.35)} double w={6} />
      <Win from={L1} to={L2}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs><marker id="dropM" markerWidth={4} markerHeight={4} refX={2.4} refY={2} orient="auto-start-reverse"><path d="M0,0 L4,2 L0,4 Z" fill={INK} /></marker></defs>
          <path d={dropPath([ccx(2, 1) + 40, ccy(1)], [ccx(1, 1) - 40, ccy(1)], 150)} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" markerEnd="url(#dropM)" markerStart="url(#dropM)" />
        </svg>
        <Label x={ccx(2, 1) + 200} y={ccy(1) - 205} start={at(scene, 1, 0.3)} size={48} color={INK}>down</Label>
      </Win>
      <Win from={L2}>
        <Label x={1580} y={290} start={at(scene, 2, 0.1)} size={54} weight={900} w={540}>Every step switches color</Label>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
          {strip.map((s, i) => {
            const t = at(scene, 2, 0.2 + 0.05 * i);
            if (f < t) return null;
            const x = 160 + i * 140;
            return (
              <g key={i}>
                {i > 0 && <line x1={x - 140 + 36} y1={720} x2={x - 36} y2={720} stroke={INK} strokeWidth={6} />}
                <circle cx={x} cy={720} r={34} fill={s === 'G' ? G_FILL : P_FILL} stroke={INK} strokeWidth={3} transform={`translate(0 0)`} />
                <text x={x} y={735} textAnchor="middle" fontSize={40} fontWeight={900} fill={INK}>{s}</text>
              </g>
            );
          })}
        </svg>
      </Win>
    </>
  );
};

const SolSlots: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const fillFor = (i: number) => {
    const odd = i % 2 === 1;
    if (f >= L4) return odd ? G_FILL : P_FILL;
    if (f >= L3) return odd ? P_FILL : G_FILL;
    if (f >= L2 && !odd) return '#cfe0fb';
    if (f >= L1 && odd) return '#fde7b8';
    return '#fff';
  };
  const ringFor = (i: number) => (i % 2 === 1 && f >= L1 && f < L3 ? GOLD : !(i % 2) && f >= L2 && f < L3 ? C.blue : undefined);
  return (
    <>
      <Strip n={27} x0={180} y={640} step={120} r={52} fs={42} perRow={14} rowGap={150} start={at(scene, 0, 0.15)} per={3} fillFor={fillFor} ringFor={ringFor} />
      <Win from={L1} to={L3}>
        <Eq x={960} y={230} tex={T`1,3,5,\dots,27 \;\to\; 14 \text{ visits}`} start={at(scene, 1, 0.35)} size={64} />
      </Win>
      <Win from={L2} to={L3}>
        <Eq x={960} y={360} tex={T`2,4,\dots,26 \;\to\; 13 \text{ visits}`} start={at(scene, 2, 0.35)} size={64} />
      </Win>
      <Win from={L3} to={L4}>
        <Card x={440} y={250} w={1040} h={200} start={L3 + 4} color={RED} />
        <Label x={960} y={290} start={L3 + 8} size={62} weight={900} w={980}>need <span style={{ color: P_TXT }}>14 purple</span> · have <span style={{ color: P_TXT }}>13</span></Label>
        <Cross x={1500} y={260} start={at(scene, 3, 0.7)} size={100} />
      </Win>
      <Win from={L4}>
        <Label x={960} y={260} start={L4 + 6} size={66} weight={900} w={1500} color={G_TXT}>start on green → at most 14 starts</Label>
      </Win>
    </>
  );
};

const WX = -90, WY = -10, WS = 1.2;
const SolWorks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L4 = at(scene, 4);
  const ring = (z: number, c: number, r: number) => {
    if (f >= L1 && f < L2 && isGreen(z, c, r)) {
      const k = kindOf(z, c, r);
      if (k === 0 && f >= at(scene, 1, 0.2)) return GOLD;
      if (k === 2 && f >= at(scene, 1, 0.6)) return C.blue;
    }
    return undefined;
  };
  const cornerTimes = CORNER_PATH.map((_, i) => at(scene, 2, 0.04 + 0.9 * (i / 26)));
  const faceTimes = FACE_PATH.map((_, i) => (i < 9 ? at(scene, 4, 0.05 + 0.85 * (i / 8)) : at(scene, 5, 0.05 + 0.9 * ((i - 9) / 17))));
  return (
    <>
      <Layers fill={AllPainted} ring={ring} tx={WX} ty={WY} s={WS} />
      <Win from={L1} to={L2}>
        <Chip x={1400} y={300} start={at(scene, 1, 0.25)} color={GOLD} size={50} center={false}>8 corners</Chip>
        <Chip x={1400} y={400} start={at(scene, 1, 0.62)} color={C.blue} size={50} center={false}>6 face centers</Chip>
        <Label x={1400} y={500} start={at(scene, 1, 0.8)} size={44} weight={700} center={false} w={480} color={C.ink}>The middle layer's 4 green cubes are the centers of the 4 side faces.</Label>
      </Win>
      <Win from={L2} to={L4}><Trip path={CORNER_PATH} times={cornerTimes} tx={WX} ty={WY} s={WS} /></Win>
      <Win from={at(scene, 3, 0.05)} to={L4}>
        <CubeIcon cx={1580} cy={600} e={64} mode="corners" times={[0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, 3, 0.1 + 0.08 * i))} />
        <Label x={1580} y={270} start={at(scene, 3, 0.6)} size={72} weight={900} color={G_TXT}>8 ✓</Label>
      </Win>
      <Win from={L4}><Trip path={FACE_PATH} times={faceTimes} tx={WX} ty={WY} s={WS} /></Win>
      <Win from={at(scene, 6, 0.05)}>
        <CubeIcon cx={1580} cy={600} e={64} mode="faces" times={[0, 1, 2, 3, 4, 5].map((i) => at(scene, 6, 0.1 + 0.1 * i))} />
        <Label x={1580} y={270} start={at(scene, 6, 0.7)} size={72} weight={900} color={G_TXT}>6 ✓</Label>
      </Win>
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 0);
  return (
    <>
      <Layers fill={AllPainted} tx={20} ty={-70} s={0.85} />
      <Eq x={960} y={640} tex={T`8 + 6 = 14`} start={at(scene, 0, 0.1)} size={120} color={G_TXT} />
      <ChoiceChips x={1300} y={300} w={560} size={56} hi={{ i: 2, start: end }} />
      <Answer x={1580} y={620} value="C" start={end} chime={CHIME} />
      <Confetti x={1580} y={620} start={end} seed={11} />
    </>
  );
};

// ---------- solution 2 ----------
const KCOL = ['#f59f0a', '#3c83f6', '#e8489a', '#4b5563']; // corner, edge, face centre, centre
const KNAME = ['8 corners', '12 edge cubes', '6 face centers', '1 center'];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7);
  const kt = [0.08, 0.32, 0.58, 0.84].map((t) => at(scene, 1, t));
  const fillFn = (z: number, c: number, r: number) => {
    if (f >= L5 + 8) return colFill(z, c, r);
    const k = kindOf(z, c, r);
    return f >= kt[k] ? KCOL[k] + 'cc' : NEU;
  };
  // chain nodes
  const nw = [250, 340, 360, 250];
  const gapL = 90;
  const total = nw.reduce((a, b) => a + b, 0) + gapL * 3;
  let xx = 960 - total / 2 + 60;
  const nx: number[] = [];
  nw.forEach((w) => { nx.push(xx); xx += w + gapL; });
  const chainOp = 1 - ease(f, L5, 8);
  const links = [L2, L3, L4].map((t) => at(scene, 0, 0) + t);
  void links;
  const linkAt = [at(scene, 2, 0.5), at(scene, 3, 0.4), at(scene, 4, 0.2)];
  const linkAt2 = [at(scene, 4, 0.2)];
  void linkAt2;
  return (
    <>
      <Layers fill={fillFn} labelFrom={0} />
      <div style={{ position: 'absolute', inset: 0, opacity: chainOp }}>
        {nw.map((w, i) => (
          <Chip key={i} x={nx[i]} y={690} start={kt[i]} color={KCOL[i]} size={44} center={false}>{KNAME[i]}</Chip>
        ))}
        {[0, 1, 2].map((i) => {
          const a = nx[i] + nw[i] + 6, b = nx[i + 1] - 6;
          return <Arrow key={i} id={`ln${i}`} a={[a, 718]} b={[b, 718]} start={linkAt[i]} color={INK} double w={8} />;
        })}
        {f >= L2 && f < L3 && <Label x={1570} y={300} start={L2 + 4} size={46} weight={800} w={560} color={C.ink}>A corner touches only edge cubes.</Label>}
        {f >= L3 && f < L4 && <Label x={1570} y={300} start={L3 + 4} size={46} weight={800} w={560} color={C.ink}>An edge cube touches corners and face centers.</Label>}
        {f >= L4 && <Label x={1570} y={300} start={L4 + 4} size={46} weight={800} w={560} color={C.ink}>A face center touches edge cubes and the center.</Label>}
      </div>
      <Win from={L5 + 6}>
        <div style={{ position: 'absolute', left: 1300, top: 270, width: 560, height: 190, boxSizing: 'border-box', border: `7px solid ${GRN}`, borderRadius: 28, background: 'rgba(12,194,129,0.10)', opacity: ease(f, L5 + 6, 10) }}>
          <div style={{ fontSize: 44, fontWeight: 900, color: G_TXT, textAlign: 'center', marginTop: 14 }}>corners + face centers</div>
          <Eq x={280} y={90} tex={T`8+6=14`} start={L6 + 8} size={68} color={G_TXT} />
        </div>
        <div style={{ position: 'absolute', left: 1300, top: 490, width: 560, height: 190, boxSizing: 'border-box', border: `7px solid ${VIO}`, borderRadius: 28, background: 'rgba(123,97,255,0.10)', opacity: ease(f, L5 + 14, 10) }}>
          <div style={{ fontSize: 44, fontWeight: 900, color: P_TXT, textAlign: 'center', marginTop: 14 }}>edge cubes + center</div>
          <Eq x={280} y={90} tex={T`12+1=13`} start={at(scene, 6, 0.4)} size={68} color={P_TXT} />
        </div>
      </Win>
      <Win from={L7}>
        <Strip n={27} x0={150} y={808} step={62} start={L7 + 4} per={2} nums={false} fillFor={(i) => (i % 2 === 1 ? G_FILL : P_FILL)} />
        <Label x={960} y={722} start={at(scene, 7, 0.4)} size={44} weight={800} color={C.ink}>odd visits = the team of 14</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4] = [1, 2, 3, 4].map((i) => at(scene, i));
  const flash = (t0: number, t1: number) => (f >= t0 && f < t1 && Math.sin(f / 3) > -0.2);
  const ring = (z: number, c: number, r: number) => {
    const k = kindOf(z, c, r);
    const purple = !isGreen(z, c, r);
    if (k === 3 && flash(at(scene, 0, 0.5), L1)) return RED;
    if (purple && flash(at(scene, 1, 0.25), L2)) return RED;
    if (purple && flash(at(scene, 2, 0.2), L3)) return RED;
    if (purple && flash(at(scene, 3, 0.3), L4)) return RED;
    if (!isGreen(z, c, r) === false && k === 2 && flash(at(scene, 4, 0.3), INF)) return GRN;
    return undefined;
  };
  return (
    <>
      <Layers fill={AllPainted} ring={ring} />
      <Win from={0} to={L2}>
        <Card x={1300} y={290} w={560} h={330} start={4} />
        <Eq x={1580} y={330} tex={T`26 = 27 - 1`} start={at(scene, 0, 0.1)} size={74} color={RED} />
        <Label x={1580} y={460} start={L1 + 6} size={46} weight={900} w={500} color={C.ink}>13 bad starts, not 1</Label>
      </Win>
      <Win from={L2} to={L3}>
        <Card x={1300} y={290} w={560} h={330} start={L2 + 4} />
        <Label x={1580} y={340} start={L2 + 8} size={150} weight={900} color={RED}>27</Label>
        <Cross x={1580} y={540} start={at(scene, 2, 0.5)} size={86} />
      </Win>
      <Win from={L3} to={L4}>
        <Card x={1300} y={290} w={560} h={330} start={L3 + 4} />
        <Eq x={1580} y={330} tex={T`13 = 12 + 1`} start={L3 + 8} size={74} color={RED} />
        <Label x={1580} y={450} start={at(scene, 3, 0.5)} size={46} weight={900} w={500} color={P_TXT}>the color that can't start</Label>
      </Win>
      <Win from={L4}>
        <Card x={1300} y={290} w={560} h={330} start={L4 + 4} />
        <Eq x={1580} y={330} tex={T`8 = \text{corners only}`} start={L4 + 8} size={56} color={RED} />
        <Label x={1580} y={450} start={at(scene, 4, 0.5)} size={46} weight={900} w={500} color={G_TXT}>+ 6 face centers forgotten</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const GX = 200, GY = 220, GS = 90;
const Board: React.FC<{ x0: number; y0: number; s: number; n?: number; fill: (c: number, r: number) => string; children?: React.ReactNode; opacity?: number }> = ({ x0, y0, s, n = 5, fill, children, opacity = 1 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity }} width={1920} height={1080} viewBox="0 0 1920 1080">
    {Array.from({ length: n * n }, (_, i) => {
      const c = i % n, r = Math.floor(i / n);
      return <rect key={i} x={x0 + c * s + 2} y={y0 + r * s + 2} width={s - 4} height={s - 4} rx={s * 0.14} fill={fill(c, r)} stroke="rgba(143,152,173,0.55)" strokeWidth={2} />;
    })}
    {children}
  </svg>
);

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Board x0={GX} y0={GY} s={GS} fill={() => NEU}>
      <Beetle x={GX + GS / 2} y={GY + GS / 2} s={0.7} />
    </Board>
    <QCard x={780} y={230} w={1080} sz={50} start={at(scene, 0, 0.1)}>
      A bug walks on a <Mark on={at(scene, 0, 0.5)}>5 × 5 board</Mark> of 25 squares, visiting <Mark on={at(scene, 1, 0.3)}>every square once</Mark>, each step to a square that shares a side.
    </QCard>
    <Label x={1320} y={600} start={at(scene, 2, 0.1)} size={60} weight={900} color={VIO}>How many starting squares?</Label>
  </>
);

const TryTwo: SceneComponent = ({ scene }) => (
  <>
    <Board x0={GX} y0={GY} s={GS} fill={() => NEU}>
      <Beetle x={GX + GS / 2} y={GY + GS / 2} s={0.7} />
    </Board>
    <QCard x={760} y={230} w={600} sz={46}>
      A bug visits all 25 squares once. How many starting squares?
    </QCard>
    <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
  </>
);

const vg = (c: number, r: number) => ((c + r) % 2 === 0 ? G_FILL : P_FILL);
const V_CORNER: [number, number][] = Array.from({ length: 25 }, (_, i) => { const r = Math.floor(i / 5), x = i % 5; return [r % 2 === 0 ? x : 4 - x, r] as [number, number]; });
const V_EDGE: [number, number][] = [[2,0],[1,0],[0,0],[0,1],[1,1],[2,1],[3,1],[3,0],[4,0],[4,1],[4,2],[3,2],[2,2],[1,2],[0,2],[0,3],[0,4],[1,4],[1,3],[2,3],[2,4],[3,4],[4,4],[4,3],[3,3]];
const V_INNER: [number, number][] = [[1,1],[0,1],[0,0],[1,0],[2,0],[3,0],[4,0],[4,1],[3,1],[2,1],[2,2],[1,2],[0,2],[0,3],[0,4],[1,4],[1,3],[2,3],[2,4],[3,4],[4,4],[4,3],[3,3],[3,2],[4,2]];
const V_CENTER: [number, number][] = [[2,2],[2,1],[3,1],[3,2],[3,3],[2,3],[1,3],[1,2],[1,1],[1,0],[2,0],[3,0],[4,0],[4,1],[4,2],[4,3],[4,4],[3,4],[2,4],[1,4],[0,4],[0,3],[0,2],[0,1],[0,0]];
const MINI = [
  { p: V_CORNER, x: 120, name: 'corner', mult: '×4' },
  { p: V_EDGE, x: 560, name: 'edge middle', mult: '×4' },
  { p: V_INNER, x: 1000, name: 'inner diagonal', mult: '×4' },
  { p: V_CENTER, x: 1440, name: 'center', mult: '×1' },
];

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const paint = (c: number, r: number) => (f >= at(scene, 0, 0.3) + (r * 5 + c) * 2 ? vg(c, r) : NEU);
  const MY = 200, MS = 64;
  return (
    <>
      <Win from={0} to={L4}>
        <Board x0={GX} y0={GY} s={GS} fill={paint} />
        <Label x={1330} y={260} start={L1 + 10} size={54} weight={900} w={620} color={G_TXT}>13 green</Label>
        <Label x={1330} y={340} start={L1 + 22} size={54} weight={900} w={620} color={P_TXT}>12 purple</Label>
      </Win>
      <Win from={L2} to={L4}>
        <Eq x={1330} y={460} tex={T`1,3,\dots,25 \to 13`} start={at(scene, 2, 0.4)} size={58} />
      </Win>
      <Win from={L3} to={L4}>
        <Card x={1010} y={560} w={640} h={110} start={L3 + 4} color={RED} />
        <Label x={1330} y={582} start={L3 + 8} size={54} weight={900} w={620} color={P_TXT}>purple: only 12</Label>
        <Cross x={1700} y={615} start={at(scene, 3, 0.6)} size={90} />
      </Win>
      <Win from={L4}>
        {MINI.map((m, bi) => {
          const n = Math.min(25, Math.max(0, Math.floor(((f - at(scene, 4, 0.18)) / (at(scene, 4, 0.92) - at(scene, 4, 0.18))) * 25) + 1));
          const pts = m.p.slice(0, n).map(([c, r]) => [m.x + c * MS + MS / 2, MY + r * MS + MS / 2] as [number, number]);
          return (
            <div key={bi}>
              <Board x0={m.x} y0={MY} s={MS} fill={vg}>
                {pts.length > 1 && <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />}
                {pts.length > 0 && <circle cx={pts[0][0]} cy={pts[0][1]} r={20} fill="#fff" stroke={GOLD} strokeWidth={6} />}
                {pts.length > 0 && <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r={11} fill={INK} />}
              </Board>
              <Label x={m.x + 160} y={135} start={at(scene, 4, 0.08 + 0.05 * bi)} size={44} weight={800} color={C.ink}>{m.name}</Label>
              <Label x={m.x + 160} y={540} start={at(scene, 4, 0.9 + 0.02 * bi)} size={64} weight={900} color={G_TXT}>{m.mult}</Label>
            </div>
          );
        })}
      </Win>
      <Win from={at(scene, 5, 0.1)}>
        <Eq x={760} y={720} tex={T`4+4+4+1=13`} start={at(scene, 5, 0.12)} size={92} color={G_TXT} />
        <Answer x={1600} y={800} value="13" start={end} chime={CHIME} />
        <Confetti x={1600} y={800} start={end} seed={5} />
      </Win>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Win from={0} to={L1 + 10}>
        <Label x={960} y={150} start={at(scene, 0, 0.05)} size={80} weight={900} w={1600}>Color the cells</Label>
        <Label x={960} y={250} start={at(scene, 0, 0.3)} size={52} weight={800} w={1700} color={G_TXT}>one color has one extra cell: the trip starts and ends there</Label>
        <Layers fill={AllPainted} tx={382} ty={260} s={0.85} labelFrom={0} />
      </Win>
      <SignOff start={at(scene, 1, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: TryOne,
  'sol1-color': SolColor,
  'sol1-steps': SolSteps,
  'sol1-slots': SolSlots,
  'sol1-works': SolWorks,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: TryTwo,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the big isometric cube, beetle on the top corner with a short dotted trail. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="u">It's <span style={{ color: RED }}>26</span>?</span>]}>
    <svg width={660} height={640} viewBox="0 0 660 640" style={{ overflow: 'visible' }}>
      <ThumbCube />
    </svg>
  </ThumbFrame>
);

const ThumbCube: React.FC = () => {
  const e = 108, cx = 330, cy = 320;
  const P = isoP(e, cx, cy);
  const poly = (pts: [number, number, number][]) => pts.map(([x, y, z]) => P(x, y, z).join(',')).join(' ');
  const faces: React.ReactNode[] = [];
  const sw = 4;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) faces.push(<polygon key={`t${i}${j}`} points={poly([[i, j, 3], [i + 1, j, 3], [i + 1, j + 1, 3], [i, j + 1, 3]])} fill="#eef0f6" stroke="#8f98ad" strokeWidth={sw} strokeLinejoin="round" />);
  for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) faces.push(<polygon key={`l${i}${k}`} points={poly([[i, 3, k], [i + 1, 3, k], [i + 1, 3, k + 1], [i, 3, k + 1]])} fill="#d3d8e4" stroke="#8f98ad" strokeWidth={sw} strokeLinejoin="round" />);
  for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) faces.push(<polygon key={`r${j}${k}`} points={poly([[3, j, k], [3, j + 1, k], [3, j + 1, k + 1], [3, j, k + 1]])} fill="#bcc3d3" stroke="#8f98ad" strokeWidth={sw} strokeLinejoin="round" />);
  const trail: [number, number][] = [[2, 2], [1, 2], [1, 1], [0, 1]];
  const tp = trail.map((c) => P(c[0] + 0.5, c[1] + 0.5, 3));
  const bp = tp[0];
  return (
    <>
      {faces}
      <path d={tp.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' ')} fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" strokeDasharray={`1 ${e * 0.22}`} />
      <Beetle x={bp[0]} y={bp[1]} s={e / 95 * 1.15} />
    </>
  );
};

export type { Scene };
