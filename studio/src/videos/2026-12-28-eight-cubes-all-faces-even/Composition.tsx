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

export const SLUG = '2026-12-28-eight-cubes-all-faces-even';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MUT = C.muted;

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9'-]/g, '');
/** Scene-relative frame of a spoken phrase (whitespace-separated tokens, hyphenated words are one token) in line i. */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const toks = phrase.split(/\s+/).map(norm).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- small building blocks ----------
const Tm: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => {
  const f = useCurrentFrame();
  return <span style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)` }}>{children}</span>;
};
/** A row of timed parts (Tm children) on one baseline. */
const Ln: React.FC<{ x: number; y: number; size?: number; color?: string; center?: boolean; end?: number; gap?: number; children: React.ReactNode }> = ({
  x, y, size = 64, color = C.ink, center = false, end = INF, gap = 14, children,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {children}
    </div>
  );
};
/** Fraction built from timed parts: n and d are Tm nodes; the bar shows at `bs`. */
const Fr: React.FC<{ n: React.ReactNode; d: React.ReactNode; bs: number; size?: number; color?: string }> = ({ n, d, bs, size = 64, color = C.ink }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', fontSize: size, fontWeight: 900, lineHeight: 1.15, color }}>
      <span style={{ padding: '0 12px', whiteSpace: 'nowrap' }}>{n}</span>
      <span style={{ alignSelf: 'stretch', height: Math.max(5, size * 0.075), borderRadius: 4, background: color, opacity: ease(f, bs, 8) }} />
      <span style={{ padding: '0 12px', whiteSpace: 'nowrap' }}>{d}</span>
    </span>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean }& { children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};
const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
/** Round number badge (a count on a bracket). */
const NB: React.FC<{ x: number; y: number; value: string; start: number; end?: number; color?: string }> = ({ x, y, value, start, end = INF, color = GRN }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - 34, top: y - 34, width: 68, height: 68, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 6, 6), boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }}>{value}</div>
  );
};

// ---------- the cube figure (cabinet projection) ----------
type Fill = 'W' | 'B' | '?' | 'g' | null;
const DRAW: string[] = [];
for (const j of [1, 0]) for (const k of [0, 1]) for (const i of [0, 1]) DRAW.push(`${i}${j}${k}`);
type Pt3 = [number, number, number];
type CubeProps = {
  cx: number; cy: number; s: number;
  fill: (k: string, f: number) => Fill;
  anim?: (k: string, f: number) => { o: number; up: number };
  lift?: number;
  faces?: { face: 'front' | 'top' | 'right'; start: number; end?: number }[];
  glow?: { key: string; start: number; end?: number };
  qmarks?: number;
  dash?: { a: Pt3; b: Pt3; start: number; end?: number };
  dashes?: { a: Pt3; b: Pt3; start: number; end?: number }[];
  popAt?: number;
  opacity?: number;
};
const CubeFig: React.FC<CubeProps> = ({ cx, cy, s, fill, anim, lift = 0, faces = [], glow, qmarks, dash, dashes, popAt, opacity = 1 }) => {
  const f = useCurrentFrame();
  const pt = (x: number, y: number, z: number, up = 0): [number, number] => [cx + x * s + y * s * 0.5, cy - z * s - y * s * 0.5 - up];
  const poly = (pts: [number, number][]) => pts.map((q) => q.join(',')).join(' ');
  const sw = Math.max(2, s * 0.035);
  let gp = 1;
  if (popAt !== undefined) {
    if (f < popAt) return null;
    gp = Math.max(0.01, pop(f, popAt));
  }
  const gx = cx + 1.5 * s, gy = cy - 1.5 * s;
  const PAL = {
    W: ['#ffffff', '#ffffff', '#e6e9f0', '#333333'],
    B: ['#333333', '#585d6b', '#23252b', '#14151a'],
    '?': ['#d9dce6', '#e9ebf2', '#c3c7d4', '#8a91a0'],
    g: ['#f3f4f8', '#f3f4f8', '#eceef4', '#c8ccd8'],
  } as const;
  const cubes = DRAW.map((k) => {
    const c = fill(k, f);
    if (!c) return null;
    const a = anim ? anim(k, f) : { o: 1, up: 0 };
    if (a.o <= 0.01) return null;
    const [i, j, kk] = k.split('').map(Number);
    const up = (kk === 1 ? lift : 0) + a.up;
    const F = [pt(i, j, kk, up), pt(i + 1, j, kk, up), pt(i + 1, j, kk + 1, up), pt(i, j, kk + 1, up)];
    const Tp = [pt(i, j, kk + 1, up), pt(i + 1, j, kk + 1, up), pt(i + 1, j + 1, kk + 1, up), pt(i, j + 1, kk + 1, up)];
    const R = [pt(i + 1, j, kk, up), pt(i + 1, j + 1, kk, up), pt(i + 1, j + 1, kk + 1, up), pt(i + 1, j, kk + 1, up)];
    const [cf, ct, cr, st] = PAL[c];
    const mid = pt(i + 0.5, j, kk + 0.5, up);
    return (
      <g key={k} opacity={a.o}>
        <polygon points={poly(F)} fill={cf} stroke={st} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={c === 'g' ? `${s * 0.1} ${s * 0.07}` : undefined} />
        <polygon points={poly(Tp)} fill={ct} stroke={st} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={c === 'g' ? `${s * 0.1} ${s * 0.07}` : undefined} />
        <polygon points={poly(R)} fill={cr} stroke={st} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={c === 'g' ? `${s * 0.1} ${s * 0.07}` : undefined} />
        {c === '?' && s >= 60 && <text x={mid[0]} y={mid[1]} textAnchor="middle" dominantBaseline="central" fontSize={s * 0.5} fontWeight={900} fill="#6b7180" style={{ fontFamily: 'inherit' }}>?</text>}
      </g>
    );
  });
  const FACEP: Record<string, Pt3[]> = {
    front: [[0, 0, 0], [2, 0, 0], [2, 0, 2], [0, 0, 2]],
    top: [[0, 0, 2], [2, 0, 2], [2, 2, 2], [0, 2, 2]],
    right: [[2, 0, 0], [2, 2, 0], [2, 2, 2], [2, 0, 2]],
  };
  const G = glow && f >= glow.start && (glow.end === undefined || f < glow.end) ? glow : null;
  let gcubes: React.ReactNode = null;
  if (G) {
    const [i, j, kk] = G.key.split('').map(Number);
    const up = kk === 1 ? lift : 0;
    const fp = [[pt(i, j, kk, up), pt(i + 1, j, kk, up), pt(i + 1, j, kk + 1, up), pt(i, j, kk + 1, up)],
      [pt(i, j, kk + 1, up), pt(i + 1, j, kk + 1, up), pt(i + 1, j + 1, kk + 1, up), pt(i, j + 1, kk + 1, up)],
      [pt(i + 1, j, kk, up), pt(i + 1, j + 1, kk, up), pt(i + 1, j + 1, kk + 1, up), pt(i + 1, j, kk + 1, up)]];
    const pulse = 0.5 + 0.5 * Math.sin((f - G.start) / 4);
    gcubes = (
      <g opacity={ease(f, G.start, 8)}>
        {fp.map((q, n) => (
          <g key={n}>
            <polygon points={poly(q)} fill={`rgba(245,159,10,${0.25 + 0.2 * pulse})`} stroke={AMB} strokeWidth={sw * 1.6} strokeLinejoin="round" />
            <circle cx={(q[0][0] + q[2][0]) / 2} cy={(q[0][1] + q[2][1]) / 2} r={s * 0.11} fill={AMB} />
          </g>
        ))}
      </g>
    );
  }
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity }} width={1} height={1}>
      <g transform={`translate(${gx} ${gy}) scale(${gp}) translate(${-gx} ${-gy})`}>
        {cubes}
        {faces.map((fc, n) => {
          if (f < fc.start || (fc.end !== undefined && f >= fc.end)) return null;
          const o = ease(f, fc.start, 8) * (fc.end === undefined ? 1 : 1 - ease(f, fc.end - 6, 6));
          return <polygon key={n} points={poly(FACEP[fc.face].map((p) => pt(p[0], p[1], p[2], 0)))} fill="rgba(12,194,129,0.14)" stroke={GRN} strokeWidth={Math.max(5, s * 0.07)} strokeLinejoin="round" opacity={o} />;
        })}
        {gcubes}
        {[...(dash ? [dash] : []), ...(dashes ?? [])].map((dd, n) => {
          if (f < dd.start || (dd.end !== undefined && f >= dd.end)) return null;
          const a = pt(dd.a[0], dd.a[1], dd.a[2]);
          const b = pt(dd.b[0], dd.b[1], dd.b[2]);
          const p = ease(f, dd.start, 14);
          return <line key={n} x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={VIO} strokeWidth={Math.max(6, s * 0.06)} strokeDasharray={`${s * 0.14} ${s * 0.1}`} strokeLinecap="round" />;
        })}
        {qmarks !== undefined && f >= qmarks && [pt(1, 0, 1), pt(1, 1, 2), pt(2, 1, 1)].map((q, n) => (
          <text key={n} x={q[0]} y={q[1]} textAnchor="middle" dominantBaseline="central" fontSize={s * 0.85} fontWeight={900} fill={RED} stroke="#fff" strokeWidth={s * 0.07} paintOrder="stroke" style={{ fontFamily: 'inherit', opacity: ease(f, qmarks + n * 5, 8), transform: 'none' }}>?</text>
        ))}
      </g>
    </svg>
  );
};

const BADW = new Set(['001', '101', '100', '111']);
const badFill = (k: string): Fill => (BADW.has(k) ? 'W' : 'B');
const setFill = (set: string[]) => (k: string): Fill => (set.includes(k) ? 'W' : 'B');
const EDGES: { w: string[]; a: Pt3; b: Pt3 }[] = [
  { w: ['000', '001', '110', '111'], a: [0.5, 0.5, 1], b: [1.5, 1.5, 1] },
  { w: ['100', '101', '010', '011'], a: [1.5, 0.5, 1], b: [0.5, 1.5, 1] },
  { w: ['000', '100', '011', '111'], a: [1, 0.5, 0.5], b: [1, 1.5, 1.5] },
  { w: ['010', '110', '001', '101'], a: [1, 1.5, 0.5], b: [1, 0.5, 1.5] },
  { w: ['000', '010', '101', '111'], a: [0.5, 1, 0.5], b: [1.5, 1, 1.5] },
  { w: ['100', '110', '001', '011'], a: [1.5, 1, 0.5], b: [0.5, 1, 1.5] },
];
const CK = [['000', '110', '101', '011'], ['100', '010', '001', '111']];

// ---------- layer maps ----------
const CELL = 130, GAP = 10, GY = 330, GXT = 980, GXB = 1420, GS = 2 * CELL + GAP;
type Stg = Record<string, [number, string][]>;
const pick = (st: [number, string][] | undefined, f: number, def = 'E') => {
  let c = def;
  if (st) for (const [t, v] of st) if (f >= t) c = v;
  return c;
};
const Lock: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-r * 0.7} y={-r * 0.1} width={r * 1.4} height={r * 1.0} rx={r * 0.15} fill="#fff" />
    <path d={`M ${-r * 0.4} ${-r * 0.1} V ${-r * 0.45} A ${r * 0.4} ${r * 0.4} 0 0 1 ${r * 0.4} ${-r * 0.45} V ${-r * 0.1}`} fill="none" stroke="#fff" strokeWidth={r * 0.2} />
  </g>
);
const Grid: React.FC<{ gx: number; gy: number; cell?: number; gap?: number; get: (i: number, j: number, f: number) => string; locks?: [number, number, number][]; opacity?: number }> = ({
  gx, gy, cell = CELL, gap = GAP, get, locks = [], opacity = 1,
}) => {
  const f = useCurrentFrame();
  const size = 2 * cell + gap;
  const cells: React.ReactNode[] = [];
  for (const i of [0, 1]) for (const j of [0, 1]) {
    const c = get(i, j, f);
    const x = i * (cell + gap), y = (1 - j) * (cell + gap);
    const sw = Math.max(3, cell * 0.04);
    const base = { x: sw / 2, y: sw / 2, width: cell - sw, height: cell - sw, rx: cell * 0.12 };
    const lk = locks.find((l) => l[0] === i && l[1] === j && f >= l[2]);
    cells.push(
      <g key={`${i}${j}`} transform={`translate(${x} ${y})`}>
        {c === 'W' && <rect {...base} fill="#fff" stroke="#333" strokeWidth={sw} />}
        {c === 'B' && <rect {...base} fill="#333" stroke="#333" strokeWidth={sw} />}
        {c === 'E' && <rect {...base} fill="#eceef5" stroke="#cfd4e2" strokeWidth={sw} />}
        {c === 'g' && <rect {...base} fill="#fafafc" stroke="#9aa1b3" strokeWidth={sw} strokeDasharray={`${cell * 0.1} ${cell * 0.07}`} />}
        {lk && <Lock x={cell / 2} y={cell / 2} r={cell * 0.28} />}
      </g>,
    );
  }
  return <svg style={{ position: 'absolute', left: gx, top: gy, overflow: 'visible', opacity }} width={size} height={size}>{cells}</svg>;
};
const cellPx = (gx: number, i0: number, i1: number, j0: number, j1: number, gy = GY, cell = CELL, gap = GAP) => ({
  x: gx + i0 * (cell + gap) - 8, y: gy + (1 - j1) * (cell + gap) - 8, w: (i1 - i0) * (cell + gap) + cell + 16, h: (j1 - j0) * (cell + gap) + cell + 16,
});
const Hi: React.FC<{ gx: number; i0: number; i1: number; j0: number; j1: number; start: number; end?: number; color?: string; noBg?: boolean }> = ({ gx, i0, i1, j0, j1, start, end = INF, color = AMB, noBg = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const r = cellPx(gx, i0, i1, j0, j1);
  return <div style={{ position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, boxSizing: 'border-box', border: `8px solid ${color}`, borderRadius: 22, background: noBg ? 'transparent' : `${color}1a`, opacity: ease(f, start, 6) * (1 - ease(f, end - 5, 5)) }} />;
};
const FACES: Record<string, [number, number, number, number, number][]> = {
  top: [[0, 0, 1, 0, 1]], bottom: [[1, 0, 1, 0, 1]],
  front: [[0, 0, 1, 0, 0], [1, 0, 1, 0, 0]], back: [[0, 0, 1, 1, 1], [1, 0, 1, 1, 1]],
  left: [[0, 0, 0, 0, 1], [1, 0, 0, 0, 1]], right: [[0, 1, 1, 0, 1], [1, 1, 1, 0, 1]],
};
/** Green bracket around the 4 cells of a big-cube face, with its white count. */
const FaceBr: React.FC<{ face: string; start: number; end?: number; label?: string; only?: number }> = ({ face, start, end = INF, label = '2', only }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const rs = FACES[face].filter((r) => only === undefined || r[0] === only);
  const o = ease(f, start, 6) * (1 - ease(f, end - 5, 5));
  const ys: number[] = [];
  return (
    <>
      {rs.map((r, n) => {
        const p = cellPx(r[0] === 0 ? GXT : GXB, r[1], r[2], r[3], r[4]);
        ys.push(p.y + p.h / 2);
        return <div key={n} style={{ position: 'absolute', left: p.x, top: p.y, width: p.w, height: p.h, boxSizing: 'border-box', border: `9px solid ${GRN}`, borderRadius: 22, background: 'rgba(12,194,129,0.10)', opacity: o }} />;
      })}
      <NB x={(GXT + GS + GXB) / 2} y={ys.reduce((a, b) => a + b, 0) / ys.length} value={label} start={start + 2} end={end} />
    </>
  );
};
const GridPair: React.FC<{ get: (layer: 't' | 'b', i: number, j: number, f: number) => string; start?: number; end?: number; locks?: [number, number, number][]; show?: boolean }> = ({ get, start = 0, end = INF, locks = [], show = true }) => {
  const f = useCurrentFrame();
  if (!show || f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <>
      <Grid gx={GXT} gy={GY} get={(i, j, ff) => get('t', i, j, ff)} opacity={o} />
      <Grid gx={GXB} gy={GY} get={(i, j, ff) => get('b', i, j, ff)} locks={locks} opacity={o} />
      <div style={{ position: 'absolute', left: GXT, top: 170, width: GS, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, color: VIO, opacity: o }}>TOP layer</div>
      <div style={{ position: 'absolute', left: GXB - 30, top: 170, width: GS + 60, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, color: VIO, opacity: o }}>BOTTOM layer</div>
      <div style={{ position: 'absolute', left: GXT, top: GY + GS + 14, width: GS, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MUT, opacity: o }}>front</div>
      <div style={{ position: 'absolute', left: GXB, top: GY + GS + 14, width: GS, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MUT, opacity: o }}>front</div>
    </>
  );
};
const stateGet = (S: Stg) => (layer: 't' | 'b', i: number, j: number, f: number) => pick(S[`${layer}${i}${j}`], f);
const mirrorFill = (S: Stg) => (k: string, f: number): Fill => {
  const [i, j, kk] = k.split('');
  const c = pick(S[`${kk === '1' ? 't' : 'b'}${i}${j}`], f);
  return c === 'W' ? 'W' : c === 'B' ? 'B' : '?';
};
const MIRROR = { cx: 150, cy: 540, s: 80 };

// ---------- question card + choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: [number, number, number, number] }> = ({ x = 60, y = 150, w, sz, m = [INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(m[1], '4 white and 4 black')} small cubes make a {mk(m[0], '2 by 2 by 2')} cube at random, with {mk(m[2], 'every choice of 4 white positions equally likely')}. What is the probability that {mk(m[3], 'each of the 6 faces shows exactly 2 white and 2 black squares')}?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number }> = ({ x = 60, y = 170, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      The same 2 by 2 by 2 cube, but with 3 white and 5 black small cubes placed at random. What is the probability that every face shows at least 1 white square?
    </div>
  );
};
const CH = ['\\dfrac{1}{35}', '\\dfrac{3}{35}', '\\dfrac{4}{35}', '\\dfrac{1}{7}', '\\dfrac{18}{35}'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '12px 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ fontSize: 48, fontWeight: 900, color: green ? '#fff' : MUT }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={green ? '#fff' : C.ink} />
            {green && <span style={{ fontSize: 56, fontWeight: 900 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const SNAP = ['010', '000', '110', '100', '011', '001', '111', '101'];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (k: string) => 12 + SNAP.indexOf(k) * 8;
  const trayOrder = SNAP.map((k) => badFill(k));
  return (
    <>
      <CubeFig cx={330} cy={800} s={200} fill={(k, ff) => (ff >= t(k) ? badFill(k) : null)}
        anim={(k, ff) => { const p = ease(ff, t(k), 10); return { o: p, up: (1 - p) * 90 }; }} qmarks={wf(scene, 0, 'every')} />
      <Label x={1370} y={170} start={wf(scene, 0, 'eight')} size={56} weight={900} color={VIO}>8 blocks</Label>
      {trayOrder.map((c, n) => {
        const x = 1170 + (n % 4) * 120, y = 270 + Math.floor(n / 4) * 120;
        const o = 1 - ease(f, t(SNAP[n]), 8);
        return <div key={n} style={{ position: 'absolute', left: x, top: y, width: 92, height: 92, boxSizing: 'border-box', borderRadius: 16, background: c === 'W' ? '#fff' : '#333', border: '5px solid #333', opacity: o * ease(f, 4, 8), boxShadow: '0 4px 12px rgba(30,40,80,0.12)' }} />;
      })}
      <Chip x={1370} y={400} center start={wf(scene, 0, 'half')} color={VIO} soft size={84}>half white?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 4, 'one'), wf(scene, 4, 'three'), wf(scene, 4, 'four'), wf(scene, 4, 'one', 1), wf(scene, 4, 'eighteen')];
  return (
    <>
      <CubeFig cx={110} cy={640} s={130} fill={(k) => badFill(k)} />
      <QCard x={580} y={150} w={1280} sz={48} m={[wf(scene, 1, 'two'), wf(scene, 1, 'four'), wf(scene, 2, 'equally'), wf(scene, 3, 'all')]} />
      <ChoiceRow x={580} y={640} size={60} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const six = wf(scene, 1, 'six');
  return (
    <>
      <QCard w={1800} sz={48} y={150} />
      <ChoiceRow x={60} y={405} size={48} />
      <CubeFig cx={120} cy={835} s={90} fill={(k) => badFill(k)} glow={{ key: '101', start: wf(scene, 0, 'corner'), end: at(scene, 1) }}
        faces={[{ face: 'front', start: six }]} />
      <Chip x={620} y={590} start={wf(scene, 0, 'three')} end={at(scene, 1)} color={AMB} soft size={52}>3 faces</Chip>
      <Chip x={620} y={590} start={six} color={GRN} soft size={52}><Tm s={six}>× 6 faces</Tm></Chip>
      <Chip x={620} y={690} start={wf(scene, 1, 'four')} color={VIO} soft size={52}>
        <Tm s={wf(scene, 1, 'four')}>4 squares →</Tm>
        <Tm s={wf(scene, 1, 'need')}>need</Tm>
        <Tm s={wf(scene, 1, 'two')}>2 white</Tm>
        <Tm s={wf(scene, 1, 'two', 1)}>+ 2 black</Tm>
      </Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={530} size={48} />
    <CubeFig cx={1040} cy={828} s={66} fill={(k) => badFill(k)} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: total ----------
const SLOT_X = (i: number) => 450 + i * 130;
const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3);
  const eight0 = wf(scene, 0, 'eight');
  const four0 = wf(scene, 0, 'four');
  const hop = wf(scene, 0, 'get');
  const SL = [1, 3, 4, 6];
  const w1 = (p: string, nth = 0) => wf(scene, 1, p, nth);
  const mv = ease(f, wf(scene, 3, 'four'), 26);
  const S5 = at(scene, 4);
  const lift = (1 - ease(f, S5, 12)) * 70 * ((130 + (80 - 130) * mv) / 130) * ease(f, wf(scene, 3, 'top'), 18);
  const topOut = wf(scene, 4, 'top');
  const botOut = wf(scene, 4, 'bottom');
  const S: Stg = {};
  return (
    <>
      <Win from={0} to={four0}>
        <CubeFig cx={765} cy={700} s={130} fill={() => '?'} />
      </Win>
      <Win from={0} to={L4}>
        <Label x={1330} y={185} start={four0} size={48} weight={900} color={VIO} center={false}>4 white cubes</Label>
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: SLOT_X(i), top: 330, width: 110, height: 110, boxSizing: 'border-box', borderRadius: 18, background: '#eceef5', border: '5px dashed #cfd4e2', opacity: ease(f, eight0 + i * 3, 8) }} />
            <div style={{ position: 'absolute', left: SLOT_X(i), top: 450, width: 110, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MUT, opacity: ease(f, eight0 + i * 3, 8) }}>{i + 1}</div>
          </div>
        ))}
        {[0, 1, 2, 3].map((k) => {
          const t0 = four0 + k * 5;
          const p = ease(f, hop, 22);
          const x = 760 + k * 130 + (SLOT_X(SL[k]) + 9 - (760 + k * 130)) * p;
          const y = 170 + (330 + 9 - 170) * p;
          return <div key={k} style={{ position: 'absolute', left: x, top: y, width: 92, height: 92, boxSizing: 'border-box', borderRadius: 16, background: '#fff', border: '5px solid #333', opacity: ease(f, t0, 8), boxShadow: '0 4px 12px rgba(30,40,80,0.12)' }} />;
        })}
        <Label x={SLOT_X(0)} y={250} start={eight0} size={48} weight={900} color={VIO} center={false}>8 spots</Label>
        <Ln x={330} y={560}>
          <Fr bs={w1('eight')} n={<><Tm s={w1('eight')}>8</Tm><Tm s={w1('seven')}>&nbsp;×&nbsp;7</Tm><Tm s={w1('six')}>&nbsp;×&nbsp;6</Tm><Tm s={w1('five')}>&nbsp;×&nbsp;5</Tm></>}
            d={<><Tm s={w1('four')}>4</Tm><Tm s={w1('three')}>&nbsp;×&nbsp;3</Tm><Tm s={w1('two')}>&nbsp;×&nbsp;2</Tm><Tm s={w1('one')}>&nbsp;×&nbsp;1</Tm></>} />
          <Tm s={wf(scene, 2, 'seventy')}>= 70</Tm>
        </Ln>
        <Label x={330} y={750} start={w1('over')} size={48} weight={800} color={MUT} center={false}>÷ because the order of the 4 picks doesn't matter</Label>
        <Chip x={1050} y={600} start={wf(scene, 2, 'equally')} color={GRN} soft size={52}>all equally likely</Chip>
      </Win>
      {/* L4-L5: the cube splits into two layers */}
      <CubeFig cx={520 + (150 - 520) * mv} cy={700 + (540 - 700) * mv} s={130 + (80 - 130) * mv} fill={() => '?'} lift={lift}
        opacity={ease(f, L4, 10)} faces={[{ face: 'top', start: topOut, end: wf(scene, 4, 'bottom') }]} />
      <GridPair start={wf(scene, 3, 'four')} get={stateGet(S)} />
      <Hi gx={GXT} i0={0} i1={1} j0={0} j1={1} start={topOut} end={botOut} color={GRN} />
      <Hi gx={GXB} i0={0} i1={1} j0={0} j1={1} start={botOut} color={GRN} />
      <Chip x={GXT + GS / 2} y={700} center start={wf(scene, 4, 'two')} color={GRN} size={52}>2 white</Chip>
      <Chip x={GXB + GS / 2} y={700} center start={botOut + 4} color={GRN} size={52}>2 white</Chip>
      <Label x={100} y={640} start={topOut} size={48} weight={800} color={GRN} center={false}>top face = top layer</Label>
      <Label x={100} y={710} start={botOut} size={48} weight={800} color={GRN} center={false}>bottom face = bottom layer</Label>
      <Label x={GXT + GS / 2} y={700} start={wf(scene, 3, 'four') + 6} end={S5} size={48} weight={900} color={VIO}>4 cubes each</Label>
    </>
  );
};

// ---------- solution 1: side by side ----------
const Side: SceneComponent = ({ scene }) => {
  const sbs = wf(scene, 0, 'side by side');
  const sbs2 = wf(scene, 0, 'side by side', 1);
  const diag = wf(scene, 0, 'diagonal');
  const fp = wf(scene, 1, 'front pair');
  const blk = wf(scene, 1, 'black');
  const bp = wf(scene, 2, 'back pair');
  const chk = wf(scene, 2, 'check');
  const four = wf(scene, 0, 'four');
  const S: Stg = {
    t00: [[fp, 'W']], t10: [[fp, 'W']], t01: [[fp, 'B']], t11: [[fp, 'B']],
    b00: [[blk, 'B']], b10: [[blk, 'B']], b01: [[bp, 'W']], b11: [[bp, 'W']],
  };
  const edges: [number, number, number, number][] = [[0, 1, 0, 0], [1, 1, 0, 1], [0, 1, 1, 1], [0, 0, 0, 1]];
  const order = ['top', 'bottom', 'front', 'back', 'left', 'right'];
  const step = 17;
  const mini = (cells: string[]) => (i: number, j: number) => (cells.includes(`${i}${j}`) ? 'W' : 'B');
  const sideMini = mini(['00', '10']);
  const diagMini = mini(['00', '11']);
  return (
    <>
      <CubeFig {...MIRROR} fill={mirrorFill(S)} />
      <GridPair get={stateGet(S)} locks={[[0, 0, blk], [1, 0, blk]]} />
      <Chip x={420} y={300} start={sbs} color={GRN} soft size={52}>side by side</Chip>
      <Win from={sbs} to={INF}><Grid gx={815} gy={296} cell={44} gap={6} get={(i, j) => sideMini(i, j)} /></Win>
      <Chip x={420} y={430} start={diag} end={sbs2} color={VIO} soft size={52}>diagonal</Chip>
      <Win from={diag} to={sbs2}><Grid gx={815} gy={426} cell={44} gap={6} get={(i, j) => diagMini(i, j)} /></Win>
      {edges.map(([i0, i1, j0, j1], n) => (
        <Hi key={n} gx={GXT} i0={i0} i1={i1} j0={j0} j1={j1} start={four + 6 + n * 14} end={four + 6 + n * 14 + 14} />
      ))}
      <Chip x={420} y={430} start={four} end={at(scene, 1)} color={AMB} size={52}>4 ways</Chip>
      <FaceBr face="front" start={wf(scene, 1, 'front face')} end={at(scene, 2)} />
      {order.map((fc, n) => (
        <FaceBr key={fc} face={fc} start={chk + n * step} end={chk + (n + 1) * step} />
      ))}
      {order.map((fc, n) => (
        <Chip key={fc} x={60 + (n % 3) * 300} y={640 + Math.floor(n / 3) * 98} start={chk + n * step + 6} end={at(scene, 3)} color={OK} soft size={48}>{fc} ✓</Chip>
      ))}
      <Chip x={420} y={640} start={wf(scene, 3, 'one')} color={VIO} soft size={52}>4 ways × 1 below</Chip>
      <Label x={420} y={740} start={wf(scene, 3, 'four')} size={88} weight={900} color={OK} center={false}>4 good</Label>
    </>
  );
};

// ---------- solution 1: diagonal ----------
const Diag: SceneComponent = ({ scene }) => {
  const d1 = wf(scene, 0, 'diagonal');
  const two = wf(scene, 0, 'two');
  const ff = wf(scene, 1, 'front face');
  const b2 = wf(scene, 1, 'back');
  const sd = wf(scene, 1, 'both');
  const bd = wf(scene, 2, 'diagonal');
  const L4 = at(scene, 3);
  const S: Stg = {
    t00: [[d1, 'W']], t11: [[d1, 'W']], t10: [[two, 'g'], [ff, 'B']], t01: [[two, 'g'], [ff, 'B']],
    b00: [[bd, 'W']], b11: [[bd, 'W']], b10: [[bd, 'B']], b01: [[bd, 'B']],
  };
  const eit = wf(scene, 3, 'either');
  const dg = wf(scene, 3, 'diagonal');
  const wk = wf(scene, 3, 'works');
  const mini = (cells: string[]) => (i: number, j: number) => (cells.includes(`${i}${j}`) ? 'W' : 'B');
  const topM = mini(['00', '11']);
  const bot1 = mini(['00', '11']);
  const bot2 = mini(['10', '01']);
  const S4: Stg = { ...S, b00: [[bd, 'W'], [dg, 'B']], b11: [[bd, 'W'], [dg, 'B']], b10: [[bd, 'B'], [dg, 'W']], b01: [[bd, 'B'], [dg, 'W']] };
  const MS = 70, MG = 6, PW = 2 * MS + MG;
  const pairs = [{ x: 980, bot: bot1, s: eit, lab: 'same diagonal' }, { x: 1420, bot: bot2, s: dg, lab: 'other diagonal' }];
  const sCube = (k: string, f: number): Fill => (f >= dg ? mirrorFill(S4)(k, f) : mirrorFill(S)(k, f));
  const mid = GXB + GS + 55;
  return (
    <>
      <CubeFig {...MIRROR} fill={sCube} />
      <GridPair end={L4} get={stateGet(S)} />
      <Chip x={420} y={300} start={two} color={VIO} soft size={52}>2 diagonals</Chip>
      <FaceBr face="front" only={0} label="1" start={ff} end={at(scene, 2)} />
      {/* L2: each side needs one white below */}
      <Hi gx={GXB} i0={0} i1={1} j0={0} j1={0} start={wf(scene, 1, 'one', 1)} end={at(scene, 2)} noBg />
      <NB x={mid} y={GY + CELL + GAP + CELL / 2} value="1" start={wf(scene, 1, 'one', 1)} end={at(scene, 2)} color={AMB} />
      <Hi gx={GXB} i0={0} i1={1} j0={1} j1={1} start={b2} end={at(scene, 2)} noBg />
      <NB x={mid} y={GY + CELL / 2} value="1" start={b2} end={at(scene, 2)} color={AMB} />
      <Hi gx={GXB} i0={0} i1={0} j0={0} j1={1} start={sd} end={at(scene, 2)} noBg />
      <NB x={GXB + CELL / 2} y={GY - 50} value="1" start={sd} end={at(scene, 2)} color={AMB} />
      <Hi gx={GXB} i0={1} i1={1} j0={0} j1={1} start={wf(scene, 1, 'sides')} end={at(scene, 2)} noBg />
      <NB x={GXB + CELL + GAP + CELL / 2} y={GY - 50} value="1" start={wf(scene, 1, 'sides')} end={at(scene, 2)} color={AMB} />
      <Chip x={420} y={430} start={wf(scene, 1, 'one', 1)} end={at(scene, 2)} color={AMB} size={52}>needs 1 below</Chip>
      {/* L3 */}
      <Chip x={100} y={650} start={wf(scene, 2, 'share')} end={L4} color={AMB} size={52}>1 per row, 1 per column</Chip>
      {/* L4: both bottom diagonals */}
      <Win from={L4} to={INF}>
        {pairs.map((p, n) => (
          <div key={n}>
            <Win from={p.s} to={INF}>
              <Grid gx={p.x} gy={330} cell={MS} gap={MG} get={(i, j) => topM(i, j)} />
              <Grid gx={p.x + PW + 24} gy={330} cell={MS} gap={MG} get={(i, j) => p.bot(i, j)} />
            </Win>
            <Label x={p.x + PW / 2} y={262} start={p.s} size={48} weight={900} color={VIO}>top</Label>
            <Label x={p.x + PW * 1.5 + 24} y={262} start={p.s} size={48} weight={900} color={VIO}>bottom</Label>
            <Label x={p.x + PW + 12} y={500} start={p.s} size={48} weight={800} color={MUT}>{p.lab}</Label>
            <Label x={p.x + PW + 12} y={560} start={wk + n * 8} size={64} weight={900} color={OK}>✓</Label>
          </div>
        ))}
      </Win>
      <Ln x={980} y={620} size={80} end={INF}>
        <Tm s={wf(scene, 3, 'two')}>2</Tm><Tm s={wf(scene, 3, 'times')}>×</Tm><Tm s={wf(scene, 3, 'two', 1)}>2</Tm><Tm s={wf(scene, 3, 'four')}>= 4</Tm>
      </Ln>
      <Label x={980} y={720} start={wf(scene, 3, 'four')} size={88} weight={900} color={OK} center={false}>4 good</Label>
    </>
  );
};

// ---------- solution 1: answer ----------
const Answer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const end3 = lineEnd(scene, 2);
  return (
    <>
      <Ln x={300} y={170} size={76}>
        <Tm s={w(0, 'four')}>4</Tm><Tm s={w(0, 'plus')}>+</Tm><Tm s={w(0, 'four', 1)}>4</Tm><Tm s={w(0, 'eight')}>= 8</Tm>
        <Tm s={w(0, 'good')}><span style={{ color: OK }}>good</span></Tm><Tm s={w(0, 'out')}>out of</Tm><Tm s={w(0, 'seventy')}>70</Tm>
      </Ln>
      <Ln x={420} y={340} size={110} end={L3}>
        <Fr bs={w(1, 'eight')} n={<Tm s={w(1, 'eight')}>8</Tm>} d={<Tm s={w(1, 'seventy')}>70</Tm>} size={110} />
      </Ln>
      <Chip x={720} y={340} start={w(1, 'top')} end={L3} color={AMB} size={56}>÷ 2 →</Chip>
      <Chip x={720} y={460} start={w(1, 'bottom')} end={L3} color={AMB} size={56}>÷ 2 →</Chip>
      <Label x={1030} y={395} start={w(1, 'two')} end={L3} size={56} weight={900} color={AMB} center={false}>both halve</Label>
      <Win from={L3 - 2} to={INF}>
        <Ln x={300} y={340} size={110}>
          <Fr bs={L3} n={<Tm s={L3}>8</Tm>} d={<Tm s={L3}>70</Tm>} size={110} />
          <Tm s={L3}>=</Tm>
          <Fr bs={w(2, 'four')} n={<Tm s={w(2, 'four')}>4</Tm>} d={<Tm s={w(2, 'thirty-five')}>35</Tm>} size={110} color={OK} />
        </Ln>
      </Win>
      <ChoiceRow x={240} y={640} size={60} greenAt={w(2, 'four')} />
      <Confetti x={1000} y={400} start={end3} seed={4} />
      <Chime start={end3} />
    </>
  );
};

// ---------- solution 2: shapes ----------
const SLOTS: [number, number][] = [[100, 430], [100, 680], [530, 430], [830, 430], [1130, 430], [530, 680], [830, 680], [1130, 680]];
const GS2 = 72;
const Slot: React.FC<{ n: number; start: number }> = ({ n, start }) => {
  const f = useCurrentFrame();
  const [cx, cy] = SLOTS[n];
  return <div style={{ position: 'absolute', left: cx - 14, top: cy - 3 * GS2 - 14, width: 3 * GS2 + 28, height: 3 * GS2 + 28, boxSizing: 'border-box', borderRadius: 22, border: '5px dashed #cfd4e2', background: 'rgba(255,255,255,0.6)', opacity: ease(f, start, 8) }} />;
};
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const eight = w(0, 'eight');
  const fill5 = [0, 1, 2, 3, 4].map((n) => w(4, 'opposite') + Math.round(n * (w(4, 'patterns') - w(4, 'opposite') - 10) / 4));
  const e = (n: number) => EDGES[n];
  return (
    <>
      {SLOTS.map((_, n) => <Slot key={n} n={n} start={eight + n * 3} />)}
      <Label x={100} y={132} start={w(0, 'two')} size={48} weight={900} color={GRN} center={false}>Checkerboards</Label>
      <Label x={530} y={132} start={w(0, 'two')} size={48} weight={900} color={VIO} center={false}>Edge pairs</Label>
      <Label x={100} y={740} start={w(1, 'no')} end={at(scene, 2)} size={48} weight={800} color={C.ink} center={false}>no two whites touch face to face</Label>
      <CubeFig cx={SLOTS[0][0]} cy={SLOTS[0][1]} s={GS2} fill={setFill(CK[0])} popAt={w(1, 'checkerboard')} />
      <CubeFig cx={SLOTS[1][0]} cy={SLOTS[1][1]} s={GS2} fill={setFill(CK[1])} popAt={w(2, 'or')} />
      <Chip x={360} y={540} start={w(2, 'two')} color={GRN} size={52}>2</Chip>
      <CubeFig cx={SLOTS[2][0]} cy={SLOTS[2][1]} s={GS2} fill={setFill(e(0).w)} popAt={w(3, 'second')} dash={{ a: e(0).a, b: e(0).b, start: w(3, 'opposite') }} />
      {[1, 2, 3, 4, 5].map((n) => (
        <CubeFig key={n} cx={SLOTS[n + 2][0]} cy={SLOTS[n + 2][1]} s={GS2} fill={setFill(e(n).w)} popAt={fill5[n - 1]} dash={{ a: e(n).a, b: e(n).b, start: fill5[n - 1] + 6 }} />
      ))}
      <Chip x={1450} y={290} start={w(4, 'twelve')} color={AMB} size={52}>12 edges</Chip>
      <Ln x={1450} y={410} size={64}>
        <Tm s={w(4, 'twelve')}>12 ÷ 2 =</Tm><Tm s={w(4, 'six')}>6</Tm>
      </Ln>
      <Ln x={1450} y={510} size={64}>
        <Tm s={w(4, 'two')}>2 + 6 =</Tm><Tm s={w(4, 'eight')}><span style={{ color: OK }}>8</span></Tm>
      </Ln>
      <Chip x={100} y={712} start={w(5, 'when')} color={VIO} size={52}>When to use it</Chip>
      <Label x={600} y={708} start={w(5, 'picture')} size={52} weight={800} center={false}>picture the shapes fast</Label>
      <Label x={600} y={770} start={w(5, 'layers')} size={52} weight={800} color={GRN} center={false}>layers check you missed none</Label>
    </>
  );
};

// ---------- traps ----------
const CardBox: React.FC<{ start: number; end?: number }> = ({ start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: 100, top: 140, width: 1720, height: 700, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const Head: React.FC<{ letter: string; tex: string; start: number; end?: number }> = ({ letter, tex, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 140, top: 165, display: 'flex', alignItems: 'center', gap: 14, background: '#fff', border: `5px solid ${RED}`, borderRadius: 22, padding: '12px 26px', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <span style={{ fontSize: 56, fontWeight: 900, color: RED }}>{letter}</span><Tex tex={tex} size={60} color={RED} />
    </div>
  );
};
const MapPair: React.FC<{ x: number; y: number; top: string[]; bot: string[]; start: number; from?: number; color?: string }> = ({ x, y, top, bot, start, from, color }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 10);
  const dx = from === undefined ? 0 : (from - x) * (1 - ease(f, start, 16));
  const g = (c: string[]) => (i: number, j: number) => (c.includes(`${i}${j}`) ? 'W' : 'B');
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: x - 14 + dx, top: y - 14, width: 160 + 28, height: 72 + 28, boxSizing: 'border-box', borderRadius: 16, border: color ? `5px solid ${color}` : 'none' }} />
      <Grid gx={x + dx} gy={y} cell={34} gap={4} get={g(top)} />
      <Grid gx={x + 88 + dx} gy={y} cell={34} gap={4} get={g(bot)} />
    </div>
  );
};
const SIDE_MAPS: [string[], string[]][] = [
  [['00', '10'], ['01', '11']], [['10', '11'], ['00', '01']], [['01', '11'], ['00', '10']], [['00', '01'], ['10', '11']],
];
const DIAG_MAPS: [string[], string[]][] = [
  [['00', '11'], ['00', '11']], [['00', '11'], ['10', '01']], [['10', '01'], ['00', '11']], [['10', '01'], ['10', '01']],
];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  return (
    <>
      {/* A: 1/35 */}
      <CardBox start={0} end={L(1)} />
      <Head letter="A" tex={T`\dfrac{1}{35}`} start={0} end={L(1)} />
      <Ln x={560} y={175} size={90} end={L(1)}>
        <Fr bs={w(0, 'one')} n={<Tm s={w(0, 'one')}>1</Tm>} d={<Tm s={w(0, 'thirty-five')}>35</Tm>} size={90} />
        <Tm s={w(0, 'two')}>=</Tm>
        <Fr bs={w(0, 'two')} n={<Tm s={w(0, 'two')}>2</Tm>} d={<Tm s={w(0, 'seventy')}>70</Tm>} size={90} color={RED} />
      </Ln>
      {[0, 1].map((n) => (
        <CubeFig key={n} cx={160 + n * 190} cy={640} s={42} fill={setFill(CK[n])} popAt={w(0, 'two', 1) + n * 8} />
      ))}
      <Win from={w(0, 'checkerboards')} to={L(1)}>
        <div style={{ position: 'absolute', left: 130, top: 495, width: 372, height: 185, boxSizing: 'border-box', border: `6px solid ${OK}`, borderRadius: 20 }} />
      </Win>
      {EDGES.map((ed, n) => (
        <Win key={n} from={w(0, 'edge')} to={L(1)}><div style={{ opacity: 0.4 }}><CubeFig cx={540 + n * 190} cy={640} s={42} fill={setFill(ed.w)} /></div></Win>
      ))}
      <Chip x={540} y={710} start={w(0, 'leaves')} end={L(1)} color={RED} size={52}>left out</Chip>

      {/* B: 3/35 */}
      <CardBox start={L(1)} end={L(3)} />
      <Head letter="B" tex={T`\dfrac{3}{35}`} start={L(1)} end={L(3)} />
      <Ln x={560} y={175} size={90} end={L(3)}>
        <Fr bs={w(1, 'three')} n={<Tm s={w(1, 'three')}>3</Tm>} d={<Tm s={w(1, 'thirty-five')}>35</Tm>} size={90} />
        <Tm s={w(1, 'six')}>=</Tm>
        <Fr bs={w(1, 'six')} n={<Tm s={w(1, 'six')}>6</Tm>} d={<Tm s={w(1, 'seventy')}>70</Tm>} size={90} color={RED} />
      </Ln>
      <Win from={0} to={L(3)}>
        {[0, 1].map((n) => (
          <div key={n} style={{ opacity: 0.4 + 0.6 * ease(f, w(2, 'checkerboards'), 10) }}>
            <CubeFig cx={160 + n * 190} cy={640} s={42} fill={setFill(CK[n])} />
          </div>
        ))}
      </Win>
      {EDGES.map((ed, n) => (
        <CubeFig key={n} cx={540 + n * 190} cy={640} s={42} fill={setFill(ed.w)} popAt={w(1, 'edge') + n * 5} />
      ))}
      <Win from={w(1, 'edge')} to={L(2)}>
        <div style={{ position: 'absolute', left: 520, top: 495, width: 1170, height: 185, boxSizing: 'border-box', border: `6px solid ${OK}`, borderRadius: 20 }} />
      </Win>
      <Win from={w(2, 'checkerboards')} to={L(3)}>
        <div style={{ position: 'absolute', left: 130, top: 495, width: 372, height: 185, boxSizing: 'border-box', border: `6px solid ${OK}`, borderRadius: 20 }} />
      </Win>
      <Chip x={130} y={710} start={w(2, 'leaves')} end={L(3)} color={RED} size={52}>left out</Chip>
      <Label x={560} y={710} start={w(2, 'balanced')} end={L(3)} size={52} weight={900} color={OK} center={false}>balanced too</Label>

      {/* D: 1/7 */}
      <CardBox start={L(3)} end={L(5)} />
      <Head letter="D" tex={T`\dfrac{1}{7}`} start={L(3)} end={L(5)} />
      <Ln x={560} y={175} size={90} end={L(5)}>
        <Fr bs={w(3, 'one')} n={<Tm s={w(3, 'one')}>1</Tm>} d={<Tm s={w(3, 'seven')}>7</Tm>} size={90} />
        <Tm s={w(3, 'ten')}>=</Tm>
        <Fr bs={w(3, 'ten')} n={<Tm s={w(3, 'ten')}>10</Tm>} d={<Tm s={w(3, 'seventy')}>70</Tm>} size={90} color={RED} />
      </Ln>
      {SIDE_MAPS.map(([t, b], n) => <MapPair key={n} x={140 + n * 200} y={480} top={t} bot={b} start={w(3, 'eight') + n * 4} />)}
      {DIAG_MAPS.map(([t, b], n) => <MapPair key={n} x={140 + n * 200} y={620} top={t} bot={b} start={w(3, 'eight') + 16 + n * 4} />)}
      <Label x={140} y={400} start={w(3, 'eight')} end={L(5)} size={48} weight={800} color={OK} center={false}>side by side: 4</Label>
      <Label x={140} y={740} start={w(3, 'eight') + 16} end={L(5)} size={48} weight={800} color={OK} center={false}>diagonal: 4</Label>
      <Ln x={1100} y={480} size={90} end={L(5)}>
        <Tm s={w(4, 'added')}>8 + 2 = 10</Tm>
      </Ln>
      <Strike x={1174} y={537} w={150} start={w(4, 'again')} end={L(5)} />
      {[1, 2].map((n) => (
        <Win key={n} from={w(4, 'already')} to={L(5)}>
          <div style={{ position: 'absolute', left: 140 + n * 200 - 14, top: 620 - 14, width: 188, height: 100, boxSizing: 'border-box', borderRadius: 16, border: `5px solid ${RED}` }} />
        </Win>
      ))}
      <Label x={1100} y={640} start={w(4, 'already')} end={L(5)} size={52} weight={900} color={RED} center={false}>already counted</Label>

      {/* E: 18/35 */}
      <CardBox start={L(5)} />
      <Head letter="E" tex={T`\dfrac{18}{35}`} start={L(5)} />
      <Ln x={560} y={175} size={90}>
        <Fr bs={w(5, 'eighteen')} n={<Tm s={w(5, 'eighteen')}>18</Tm>} d={<Tm s={w(5, 'thirty-five')}>35</Tm>} size={90} />
        <Tm s={w(5, 'thirty-six')}>=</Tm>
        <Fr bs={w(5, 'thirty-six')} n={<Tm s={w(5, 'thirty-six')}>36</Tm>} d={<Tm s={w(5, 'seventy')}>70</Tm>} size={90} color={RED} />
      </Ln>
      <Win from={w(5, 'top')} to={INF}>
        <Grid gx={140} gy={440} cell={60} gap={6} get={(_, j) => (j === 0 ? 'W' : 'B')} />
        <Grid gx={340} gy={440} cell={60} gap={6} get={(_, j) => (j === 0 ? 'W' : 'B')} />
      </Win>
      <Label x={140} y={590} start={w(5, 'top')} size={48} weight={900} color={OK} center={false}>top ✓</Label>
      <Label x={340} y={590} start={w(5, 'bottom')} size={48} weight={900} color={OK} center={false}>bottom ✓</Label>
      <Ln x={760} y={460} size={90}>
        <Tm s={w(6, 'six')}>6</Tm><Tm s={w(6, 'times')}>× 6</Tm><Tm s={w(6, 'thirty-six')}>= 36</Tm>
      </Ln>
      <Label x={760} y={590} start={w(6, 'six')} size={48} weight={800} color={MUT} center={false}>pairs on top × pairs below</Label>
      <Win from={w(7, 'but')} to={INF}>
        <div style={{ position: 'absolute', left: 130, top: 498, width: 346, height: 78, boxSizing: 'border-box', border: `6px solid ${RED}`, borderRadius: 16 }} />
      </Win>
      <Label x={140} y={715} start={w(7, 'front')} size={52} weight={900} color={RED} center={false}>top and bottom pass, but the front shows 4 white ✗</Label>
    </>
  );
};

// ---------- variant ----------
const Tray: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[0, 1, 2].map((n) => <div key={`w${n}`} style={{ position: 'absolute', left: x + n * 110, top: y, width: 92, height: 92, boxSizing: 'border-box', borderRadius: 16, background: '#fff', border: '5px solid #333', opacity: ease(f, start + n * 5, 8) }} />)}
      {[0, 1, 2, 3, 4].map((n) => <div key={`b${n}`} style={{ position: 'absolute', left: x + n * 110, top: y + 120, width: 92, height: 92, boxSizing: 'border-box', borderRadius: 16, background: '#333', border: '5px solid #333', opacity: ease(f, start + 8 + n * 3, 8) }} />)}
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w3 = wf(scene, 0, 'three');
  const five = wf(scene, 0, 'five');
  return (
    <>
      <CubeFig cx={130} cy={780} s={170} fill={() => '?'} />
      <Label x={900} y={210} start={w3} size={52} weight={900} color={C.ink} center={false}>3 white</Label>
      {[0, 1, 2].map((n) => <div key={n} style={{ position: 'absolute', left: 900 + n * 110, top: 290, width: 92, height: 92, boxSizing: 'border-box', borderRadius: 16, background: '#fff', border: '5px solid #333', opacity: ease(f, w3 + n * 6, 8) }} />)}
      <Label x={900} y={430} start={five} size={52} weight={900} color={C.ink} center={false}>5 black</Label>
      {[0, 1, 2, 3, 4].map((n) => <div key={n} style={{ position: 'absolute', left: 900 + (n % 3) * 110, top: 510 + Math.floor(n / 3) * 110, width: 92, height: 92, boxSizing: 'border-box', borderRadius: 16, background: '#333', border: '5px solid #333', opacity: ease(f, five + n * 5, 8) }} />)}
      <Chip x={900} y={745} start={wf(scene, 1, 'at least')} color={VIO} soft size={52}>every face: at least 1 white</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1240} sz={48} y={150} />
    <CubeFig cx={80} cy={822} s={80} fill={() => '?'} />
    <Tray x={500} y={560} start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const L = (i: number) => at(scene, i);
  const L8 = L(8), L9 = L(9);
  const end9 = lineEnd(scene, 9);
  const three0 = w(0, 'three');
  const eight0 = w(0, 'eight');
  const hop = eight0 + 14;
  const SL = [1, 3, 6];
  const fp = w(3, 'front');
  const dg = w(5, 'diagonal');
  const S: Stg = {
    t00: [[fp, 'W'], [dg, 'W']], t10: [[fp, 'W'], [dg, 'B']], t01: [[fp, 'B'], [dg, 'B']], t11: [[fp, 'B'], [dg, 'W']],
  };
  const edges: [number, number, number, number][] = [[0, 1, 0, 0], [1, 1, 0, 1], [0, 1, 1, 1], [0, 0, 0, 1]];
  const four3 = w(3, 'four');
  const sw = ease(f, w(7, 'flip'), 24);
  const P = { x: 980 + 440 * sw }, Q = { x: 980 + 440 * (1 - sw) };
  const faces = ['front', 'back', 'left', 'right'];
  return (
    <>
      <Win from={0} to={three0}>
        <CubeFig cx={765} cy={700} s={130} fill={() => '?'} />
      </Win>
      <Win from={0} to={L(2)}>
        <Label x={1330} y={185} start={three0} size={48} weight={900} color={VIO} center={false}>3 white cubes</Label>
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: SLOT_X(i), top: 330, width: 110, height: 110, boxSizing: 'border-box', borderRadius: 18, background: '#eceef5', border: '5px dashed #cfd4e2', opacity: ease(f, eight0 + i * 3, 8) }} />
            <div style={{ position: 'absolute', left: SLOT_X(i), top: 450, width: 110, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MUT, opacity: ease(f, eight0 + i * 3, 8) }}>{i + 1}</div>
          </div>
        ))}
        {[0, 1, 2].map((k) => {
          const t0 = three0 + k * 5;
          const p = ease(f, hop, 22);
          const x = 760 + k * 130 + (SLOT_X(SL[k]) + 9 - (760 + k * 130)) * p;
          const y = 170 + (330 + 9 - 170) * p;
          return <div key={k} style={{ position: 'absolute', left: x, top: y, width: 92, height: 92, boxSizing: 'border-box', borderRadius: 16, background: '#fff', border: '5px solid #333', opacity: ease(f, t0, 8), boxShadow: '0 4px 12px rgba(30,40,80,0.12)' }} />;
        })}
        <Label x={SLOT_X(0)} y={250} start={eight0} size={48} weight={900} color={VIO} center={false}>8 spots</Label>
        <Ln x={330} y={560}>
          <Fr bs={w(1, 'eight')} n={<><Tm s={w(1, 'eight')}>8</Tm><Tm s={w(1, 'seven')}>&nbsp;×&nbsp;7</Tm><Tm s={w(1, 'six')}>&nbsp;×&nbsp;6</Tm></>}
            d={<><Tm s={w(1, 'three')}>3</Tm><Tm s={w(1, 'two')}>&nbsp;×&nbsp;2</Tm><Tm s={w(1, 'one')}>&nbsp;×&nbsp;1</Tm></>} />
          <Tm s={w(1, 'fifty-six')}>= 56</Tm>
        </Ln>
        <Label x={330} y={750} start={w(1, 'over')} size={48} weight={800} color={MUT} center={false}>÷ because the order of the 3 picks doesn't matter</Label>
      </Win>
      <Win from={L(2)} to={L(7)}>
        <CubeFig {...MIRROR} fill={mirrorFill(S)} />
        <Chip x={420} y={170} start={L(2) + 4} color={MUT} soft size={48}>56 ways in all</Chip>
      </Win>
      <Win from={L(2)} to={L(7)}>
        <GridPair get={stateGet(S)} />
      </Win>
      <Chip x={420} y={300} start={w(2, 'two')} end={L(7)} color={GRN} soft size={48}>2 on top + 1 below</Chip>
      <Chip x={420} y={400} start={w(2, 'other')} end={L(7)} color={VIO} soft size={48}>1 on top + 2 below</Chip>
      {/* L3: front pair, 4 ways */}
      {edges.map(([i0, i1, j0, j1], n) => (
        <Hi key={n} gx={GXT} i0={i0} i1={i1} j0={j0} j1={j1} start={four3 + 4 + n * 12} end={four3 + 4 + n * 12 + 12} />
      ))}
      <Chip x={420} y={500} start={four3} end={L(5)} color={AMB} size={52}>4 ways</Chip>
      {/* L4: back face */}
      <FaceBr face="back" only={0} label="0" start={w(4, 'back')} end={L(5)} />
      <Hi gx={GXB} i0={0} i1={1} j0={1} j1={1} start={w(4, 'two', 0)} end={L(5)} />
      <Chip x={60} y={612} start={w(4, 'back')} end={L(5)} color={OK} soft size={48}>left, right: 1 white already ✓</Chip>
      <Ln x={60} y={735} size={64} end={L(7)}>
        <Tm s={w(4, 'four')}>side by side: 4</Tm><Tm s={w(4, 'times')}>×</Tm><Tm s={w(4, 'two', 1)}>2</Tm><Tm s={w(4, 'eight')}>= 8</Tm>
      </Ln>
      {/* L5: diagonal */}
      <Chip x={420} y={500} start={w(5, 'two', 1)} end={L(7)} color={VIO} size={52}>2 ways</Chip>
      {faces.map((fc, n) => (
        <Chip key={fc} x={[60, 308, 546, 760][n]} y={612} start={w(5, 'front') + n * 12} end={L(7)} color={OK} soft size={48}>{fc} ✓</Chip>
      ))}
      {/* L6: all four bottom cells */}
      <Hi gx={GXB} i0={0} i1={1} j0={0} j1={1} start={w(6, 'any')} end={L(7)} />
      <Ln x={1000} y={735} size={64} end={L(7)}>
        <Tm s={w(6, 'two')}>diagonal: 2</Tm><Tm s={w(6, 'times')}>×</Tm><Tm s={w(6, 'four', 1)}>4</Tm><Tm s={w(6, 'eight')}>= 8</Tm>
      </Ln>
      {/* L7: both directions */}
      <Win from={L(7)} to={L8}>
        <Grid gx={P.x} gy={300} cell={90} gap={8} get={(i, j) => (i === j ? 'W' : 'B')} />
        <Grid gx={Q.x} gy={300} cell={90} gap={8} get={(i, j) => (i === 0 && j === 0 ? 'W' : 'B')} />
        <Label x={980 + 94} y={500} start={L(7)} size={48} weight={900} color={VIO}>top layer</Label>
        <Label x={1420 + 94} y={500} start={L(7)} size={48} weight={900} color={VIO}>bottom layer</Label>
        <Ln x={300} y={300} size={90}>
          <Tm s={w(7, 'sixteen')}>8 + 8 = 16</Tm>
        </Ln>
        <Ln x={300} y={470} size={90}>
          <Tm s={w(7, 'thirty-two')}>16 + 16 = 32</Tm>
        </Ln>
      </Win>
      {/* L8, L9 */}
      <Win from={L8} to={L9}>
        <Ln x={420} y={340} size={110}>
          <Fr bs={w(8, 'thirty-two')} n={<Tm s={w(8, 'thirty-two')}>32</Tm>} d={<Tm s={w(8, 'fifty-six')}>56</Tm>} size={110} />
        </Ln>
        <Chip x={720} y={340} start={w(8, 'top')} color={AMB} size={56}>÷ 8 →</Chip>
        <Chip x={720} y={460} start={w(8, 'bottom')} color={AMB} size={56}>÷ 8 →</Chip>
      </Win>
      <Win from={L9 - 2} to={INF}>
        <Ln x={300} y={340} size={110}>
          <Fr bs={L9} n={<Tm s={L9}>32</Tm>} d={<Tm s={L9}>56</Tm>} size={110} />
          <Tm s={L9}>=</Tm>
          <Fr bs={w(9, 'four')} n={<Tm s={w(9, 'four')}>4</Tm>} d={<Tm s={w(9, 'seven')}>7</Tm>} size={110} color={OK} />
        </Ln>
      </Win>
      <Confetti x={1400} y={420} start={end9} seed={7} />
      <Badge x={1500} y={600} value="4/7" start={end9} />
      <Chime start={end9} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const f = useCurrentFrame();
  const t = w(0, 'top'), fr = w(0, 'front'), lf = w(0, 'left');
  const split = (n: number) => (k: string, ff: number): Fill => {
    const [i, j, kk] = k.split('').map(Number);
    return (n === 0 ? kk === 1 : n === 1 ? j === 0 : i === 0) ? '?' : 'g';
  };
  return (
    <>
      <Win from={0} to={L1}>
        <CubeFig cx={200} cy={560} s={80} fill={split(0)} lift={ease(f, t, 16) * 40} popAt={2} />
        <CubeFig cx={760} cy={560} s={80} fill={split(1)} popAt={8} />
        <CubeFig cx={1320} cy={560} s={80} fill={split(2)} popAt={14} />
        <Label x={320} y={640} start={t} size={56} weight={900} color={GRN}>top / bottom</Label>
        <Label x={880} y={640} start={fr} size={56} weight={900} color={VIO}>front / back</Label>
        <Label x={1440} y={640} start={lf} size={56} weight={900} color={AMB}>left / right</Label>
      </Win>
      <Ln x={200} y={290} size={84} end={L2}>
        <Tm s={w(1, 'count')}>Probability =</Tm>
        <Fr bs={w(1, 'divide')} size={84} n={<Tm s={w(1, 'ways')}><span style={{ color: OK }}>good ways</span></Tm>} d={<Tm s={w(1, 'all', 1)}>all equally likely ways</Tm>} />
      </Ln>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-total': Total,
  'sol1-side': Side,
  'sol1-diag': Diag,
  'sol1-answer': Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;


// YouTube thumbnail (`<slug>-thumb`): the question's cube with a "?" on each visible face. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Lucky', <span key="u" style={{ color: RED }}>Build?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <CubeFig cx={70} cy={520} s={170} fill={(k) => badFill(k)} qmarks={-30} />
    </div>
  </ThumbFrame>
);

export type { Scene };
