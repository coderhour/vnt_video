import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { Check } from '../../lib/ui';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-15-tetrahedron-in-a-box';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const SOFT = '0 6px 22px rgba(30,40,80,0.09)';
const PAIR = [C.primary, C.violet, C.amber]; // 5, √34, √41
const PAIR_TXT = [C.primary, C.violet, '#d98200'];
const PAIR_TEX = ['5', '\\sqrt{34}', '\\sqrt{41}'];
const GRID = '#b4bacb';
const PINK = '#e0489b';
const HALO = '0 0 5px #fff, 0 0 5px #fff, 0 0 9px #fff, 0 0 9px #fff';
const wave = (f: number, s: number, e: number, r = 8) => ease(f, s, r) * (1 - ease(f, e, r));

// ------------------------------------------------------------ geometry (one projection everywhere)
type V3 = [number, number, number];
type Dm = [number, number, number]; // box: width x, depth y, height z
type View = { dx: number; dy: number; s: number };
type P2 = [number, number];
const V0: View = { dx: 180, dy: 800, s: 1 };
const V1: View = { dx: 180, dy: 740, s: 1 };
const pj = (p: V3, v: View = V0): P2 => [v.dx + v.s * (110 * p[0] + 44 * p[1]), v.dy - v.s * (110 * p[2] + 27.5 * p[1])];
const MAIN: Dm = [5, 3, 4];
const VAR: Dm = [4, 2, 3];
type VN = 'A' | 'B' | 'C' | 'D';
const tv = (d: Dm): Record<VN, V3> => ({ A: [0, 0, 0], B: [0, d[1], d[2]], C: [d[0], d[1], 0], D: [d[0], 0, d[2]] });
const EDGES: { k: string; a: VN; b: VN; pair: number }[] = [
  { k: 'AB', a: 'A', b: 'B', pair: 0 },
  { k: 'CD', a: 'C', b: 'D', pair: 0 },
  { k: 'AC', a: 'A', b: 'C', pair: 1 },
  { k: 'BD', a: 'B', b: 'D', pair: 1 },
  { k: 'AD', a: 'A', b: 'D', pair: 2 },
  { k: 'BC', a: 'B', b: 'C', pair: 2 },
];
const LABS_MAIN: Record<string, { t: number; off: P2 }> = {
  AB: { t: 0.5, off: [-62, 0] },
  CD: { t: 0.5, off: [66, 0] },
  AC: { t: 0.5, off: [0, -44] },
  BD: { t: 0.5, off: [0, -46] },
  AD: { t: 0.27, off: [0, 0] },
  BC: { t: 0.76, off: [0, 0] },
};
const LABS_VAR: Record<string, { t: number; off: P2 }> = {
  AB: { t: 0.5, off: [-66, 0] },
  CD: { t: 0.5, off: [68, 0] },
  AC: { t: 0.5, off: [0, -44] },
  BD: { t: 0.5, off: [0, -46] },
  AD: { t: 0.25, off: [0, 0] },
  BC: { t: 0.78, off: [0, 0] },
};
const VOFF: Record<VN, P2> = { A: [-40, 24], B: [-38, -26], C: [38, 20], D: [34, -28] };
const lerp2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const addv = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// Box corners as 0/1 indices.
const cr = (d: Dm, c: V3): V3 => [c[0] * d[0], c[1] * d[1], c[2] * d[2]];
const FACES: Record<string, V3[]> = {
  left: [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]],
  right: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]],
  front: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]],
  back: [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]],
  bottom: [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]],
  top: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]],
};
// diagonal drawn on each face (EDGES index) and its pair colour
const FACE_EDGE: Record<string, number> = { left: 0, bottom: 2, front: 4, right: 1, top: 3, back: 5 };
const faceCol = (n: string) => PAIR[EDGES[FACE_EDGE[n]].pair];
const BOX_EDGES = (() => {
  const out: [V3, V3][] = [];
  for (const i of [0, 1]) for (const j of [0, 1]) for (const k of [0, 1]) {
    const c: V3 = [i, j, k];
    if (i === 0) out.push([c, [1, j, k]]);
    if (j === 0) out.push([c, [i, 1, k]]);
    if (k === 0) out.push([c, [i, j, 1]]);
  }
  return out;
})();
const isHid = (c: V3) => c[0] === 0 && c[1] === 1 && c[2] === 0;
const PIECES: { c: V3; vs: VN[] }[] = [
  { c: [1, 0, 0], vs: ['A', 'C', 'D'] },
  { c: [0, 0, 1], vs: ['A', 'B', 'D'] },
  { c: [1, 1, 1], vs: ['B', 'C', 'D'] },
  { c: [0, 1, 0], vs: ['A', 'B', 'C'] },
];

// ------------------------------------------------------------ svg + label primitives
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={1080} viewBox="0 0 1920 1080">
    {children}
  </svg>
);
const pts = (a: P2[]) => a.map((p) => p.join(',')).join(' ');
const Ln: React.FC<{ a: P2; b: P2; color: string; w?: number; dash?: string; p?: number; op?: number }> = ({ a, b, color, w = 8, dash, p = 1, op = 1 }) =>
  p <= 0 || op <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={op} />;
const Poly: React.FC<{ p: P2[]; fill: string; op?: number; stroke?: string; sw?: number }> = ({ p, fill, op = 1, stroke, sw = 0 }) =>
  op <= 0 ? null : <polygon points={pts(p)} fill={fill} opacity={op} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />;
const hull = (p: P2[]): P2[] => {
  const s = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: P2[] = [];
  for (const q of s) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  const up: P2[] = [];
  for (const q of [...s].reverse()) { while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
};

const Lab: React.FC<{ x: number; y: number; op?: number; scale?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, op = 1, scale = 1, style, children }) =>
  op <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${scale})`, opacity: op, whiteSpace: 'nowrap', textShadow: HALO, fontWeight: 900, lineHeight: 1, ...style }}>{children}</div>
  );

const Chip: React.FC<{ x: number; y: number; color: string; start: number; size?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, color, start, size = 46, children, style }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${Math.min(1.08, s)})`, transformOrigin: '0 50%', boxShadow: SOFT, ...style }}>{children}</div>
  );
};

const Sfx: React.FC<{ src: string; frame: number; volume?: number }> = ({ src, frame, volume = 0.22 }) => (
  <Sequence from={Math.max(0, frame)} layout="none">
    <Audio src={src} volume={volume} />
  </Sequence>
);

/** One equation row on the right panel (x >= 1000). */
const TRow: React.FC<{ x?: number; y: number; tex: string; size?: number; color?: string; start: number; op?: number; bar?: string; style?: React.CSSProperties }> = ({ x = 1020, y, tex, size = 56, color = C.ink, start, op = 1, bar, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 14) * op, ...style }}>
      {bar && <div style={{ width: 14, height: size * 1.2, borderRadius: 7, background: bar }} />}
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const AnsBadge: React.FC<{ x: number; y: number; start: number; top: string; value: string }> = ({ x, y, start, top, value }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  return (
    <>
      <Sfx src={CHIME} frame={start} volume={0.3} />
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <div style={{ fontSize: 70, fontWeight: 900, lineHeight: 1 }}>{top}</div>
          <div style={{ fontSize: 130, fontWeight: 900, lineHeight: 1 }}>{value}</div>
        </div>
      )}
    </>
  );
};

// ------------------------------------------------------------ figure parts
const BoxG: React.FC<{ d?: Dm; v?: View; draw?: number; op?: number; color?: string; w?: number }> = ({ d = MAIN, v = V0, draw = 1, op = 1, color = GRID, w = 5 }) => (
  <g>
    {BOX_EDGES.map(([a, b], n) => (
      <Ln key={n} a={pj(cr(d, a), v)} b={pj(cr(d, b), v)} color={color} w={w} dash={isHid(a) || isHid(b) ? '12 10' : undefined} p={clamp.extrapolateLeft ? Math.max(0, Math.min(1, draw * 12 - n)) : 1} op={op} />
    ))}
  </g>
);
const BoxFace: React.FC<{ name: string; d?: Dm; v?: View; color: string; op: number }> = ({ name, d = MAIN, v = V0, color, op }) => (
  <Poly p={FACES[name].map((c) => pj(cr(d, c), v))} fill={color} op={op} />
);

type TetProps = {
  d?: Dm; v?: View; hl?: number[]; prog?: number[]; faces?: number[]; faceCol?: string[]; fill?: number; w?: number; op?: number; fillCol?: string;
};
const TetG: React.FC<TetProps> = ({ d = MAIN, v = V0, hl = [0, 0, 0], prog, faces = [0, 0, 0, 0], faceCol: fc = [C.blue, C.blue, C.blue, C.blue], fill = 0, w = 9, op = 1, fillCol = C.primary }) => {
  const V = tv(d);
  const P = (n: VN) => pj(V[n], v);
  const FS: VN[][] = [['A', 'B', 'C'], ['A', 'B', 'D'], ['A', 'C', 'D'], ['B', 'C', 'D']];
  return (
    <g>
      {fill > 0 && <Poly p={hull(['A', 'B', 'C', 'D'].map((n) => P(n as VN)))} fill={fillCol} op={fill} />}
      {FS.map((f3, i) => <Poly key={i} p={f3.map(P)} fill={fc[i]} op={faces[i]} />)}
      {EDGES.map((e, i) => {
        const col = PAIR[e.pair];
        const h = hl[e.pair];
        return (
          <g key={e.k}>
            {h > 0 && <Ln a={P(e.a)} b={P(e.b)} color={col} w={w + 22 * h} op={0.28 * h} />}
            <Ln a={P(e.a)} b={P(e.b)} color={col} w={w + 6 * h} dash={e.k === 'BC' ? '16 12' : undefined} p={prog ? prog[i] : 1} op={op} />
          </g>
        );
      })}
    </g>
  );
};
const TetLabels: React.FC<{ d?: Dm; v?: View; tex?: string[]; op?: number; size?: number; hl?: number[] }> = ({ d = MAIN, v = V0, tex = PAIR_TEX, op = 1, size = 58, hl = [0, 0, 0] }) => {
  const V = tv(d);
  const L = d === VAR ? LABS_VAR : LABS_MAIN;
  return (
    <>
      {EDGES.map((e) => {
        const m = lerp2(pj(V[e.a], v), pj(V[e.b], v), L[e.k].t);
        return (
          <Lab key={e.k} x={m[0] + L[e.k].off[0] * v.s} y={m[1] + L[e.k].off[1] * v.s} op={op} scale={1 + 0.18 * hl[e.pair]} style={{ fontSize: size }}>
            <Tex tex={tex[e.pair]} size={size} color={PAIR_TXT[e.pair]} />
          </Lab>
        );
      })}
    </>
  );
};
const VLabels: React.FC<{ d?: Dm; v?: View; op?: number; size?: number }> = ({ d = MAIN, v = V0, op = 1, size = 52 }) => {
  const V = tv(d);
  return (
    <>
      {(['A', 'B', 'C', 'D'] as VN[]).map((n) => {
        const p = pj(V[n], v);
        return <Lab key={n} x={p[0] + VOFF[n][0] * v.s} y={p[1] + VOFF[n][1] * v.s} op={op} style={{ fontSize: size, color: C.ink }}>{n}</Lab>;
      })}
    </>
  );
};
const Dot: React.FC<{ p: P2; r?: number; fill: string; stroke?: string; s?: number }> = ({ p, r = 14, fill, stroke = '#fff', s = 1 }) =>
  s <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r * s} fill={fill} stroke={stroke} strokeWidth={5} />;

/** Right-angle mark at o between unit axes u, v (3D). */
const Mark3: React.FC<{ o: V3; u: V3; w: V3; m?: number; view: View; color?: string; op?: number }> = ({ o, u, w, m = 0.5, view, color = C.ink, op = 1 }) => {
  const a = pj(addv(o, [u[0] * m, u[1] * m, u[2] * m]), view);
  const b = pj(addv(addv(o, [u[0] * m, u[1] * m, u[2] * m]), [w[0] * m, w[1] * m, w[2] * m]), view);
  const c = pj(addv(o, [w[0] * m, w[1] * m, w[2] * m]), view);
  return op <= 0 ? null : <polyline points={pts([a, b, c])} fill="none" stroke={color} strokeWidth={5} strokeLinejoin="round" opacity={op} />;
};

/** Corner pyramid drawn standalone: right angle at O, edges lx, ly, lz along x, y, z. */
const PyrG: React.FC<{ lx: number; ly: number; lz: number; v: View; cols: string[]; fill?: number; fillCol?: string; marks?: number; base?: number; hgt?: number; op?: number }> = ({ lx, ly, lz, v, cols, fill = 0.14, fillCol = C.red, marks = 0, base = 0, hgt = 0, op = 1 }) => {
  const O: V3 = [0, 0, 0], X: V3 = [lx, 0, 0], Y: V3 = [0, ly, 0], Z: V3 = [0, 0, lz];
  const p = (q: V3) => pj(q, v);
  return (
    <g opacity={op}>
      <Poly p={[O, X, Y].map(p)} fill={C.primary} op={base} />
      {[[O, X, Y], [O, X, Z], [O, Y, Z], [X, Y, Z]].map((f3, i) => <Poly key={i} p={f3.map(p)} fill={fillCol} op={fill} />)}
      <Ln a={p(O)} b={p(X)} color={C.ink} w={7} />
      <Ln a={p(O)} b={p(Y)} color={C.ink} w={7} />
      <Ln a={p(O)} b={p(Z)} color={C.ink} w={7} />
      <Ln a={p(X)} b={p(Y)} color={cols[0]} w={9} />
      <Ln a={p(X)} b={p(Z)} color={cols[1]} w={9} />
      <Ln a={p(Y)} b={p(Z)} color={cols[2]} w={9} />
      {hgt > 0 && <Ln a={p(O)} b={p(Z)} color={C.amber} w={14} p={hgt} op={0.9} />}
      <Mark3 o={O} u={[1, 0, 0]} w={[0, 1, 0]} view={v} color={C.green} op={marks} m={0.55} />
      <Mark3 o={O} u={[1, 0, 0]} w={[0, 0, 1]} view={v} color={C.green} op={marks} m={0.55} />
      <Mark3 o={O} u={[0, 1, 0]} w={[0, 0, 1]} view={v} color={C.green} op={marks} m={0.55} />
    </g>
  );
};
const PyrLabels: React.FC<{ lx: number; ly: number; lz: number; v: View; t: string[]; op?: number; size?: number }> = ({ lx, ly, lz, v, t, op = 1, size = 52 }) => {
  const a = lerp2(pj([0, 0, 0], v), pj([lx, 0, 0], v), 0.5);
  const b = lerp2(pj([0, 0, 0], v), pj([0, ly, 0], v), 0.5);
  const c = lerp2(pj([0, 0, 0], v), pj([0, 0, lz], v), 0.5);
  return (
    <>
      <Lab x={a[0]} y={a[1] + 38} op={op} style={{ fontSize: size }}>{t[0]}</Lab>
      <Lab x={b[0] + 22} y={b[1] - 40} op={op} style={{ fontSize: size }}>{t[1]}</Lab>
      <Lab x={c[0] - 36} y={c[1]} op={op} style={{ fontSize: size }}>{t[2]}</Lab>
    </>
  );
};

/** Exploded corner piece k of the 5×3×4 box (3D offset `e` applied to every vertex). */
const PieceG: React.FC<{ k: number; v: View; e?: V3; fill?: number; line?: number; w?: number; color?: string }> = ({ k, v, e = [0, 0, 0], fill = 0.2, line = 1, w = 5, color = C.red }) => {
  const V = tv(MAIN);
  const pc = PIECES[k];
  const P = [cr(MAIN, pc.c), ...pc.vs.map((n) => V[n])].map((q) => pj(addv(q, e), v));
  const F = [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]];
  return (
    <g>
      {F.map((f3, i) => <Poly key={i} p={f3.map((j) => P[j])} fill={color} op={fill} />)}
      {[[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].map(([a, b], i) => <Ln key={i} a={P[a]} b={P[b]} color={color} w={w} op={line} />)}
    </g>
  );
};
const pieceOff = (k: number, kk: number): V3 => {
  const c = cr(MAIN, PIECES[k].c);
  return [(c[0] - 2.5) * kk, (c[1] - 1.5) * kk, (c[2] - 2) * kk];
};
const pieceMid = (k: number, v: View, e: V3): P2 => {
  const V = tv(MAIN);
  const pc = PIECES[k];
  const q = [cr(MAIN, pc.c), ...pc.vs.map((n) => V[n])].map((r) => pj(addv(r, e), v));
  return [q.reduce((s, r) => s + r[0], 0) / 4, q.reduce((s, r) => s + r[1], 0) / 4];
};

/** a/b/c dimension brackets with pills (letters, or numbers once known). */
const DIMS: { a: V3; b: V3; n: P2; col: string; ltr: string }[] = [
  { a: [5, 0, 0], b: [5, 3, 0], n: [0.53, 0.85], col: C.blue, ltr: 'a' },
  { a: [0, 0, 0], b: [0, 0, 4], n: [-1, 0], col: PINK, ltr: 'b' },
  { a: [0, 0, 0], b: [5, 0, 0], n: [0, 1], col: C.ink, ltr: 'c' },
];
const DimG: React.FC<{ v: View; op?: number[]; draw?: number[] }> = ({ v, op = [1, 1, 1], draw = [1, 1, 1] }) => (
  <g>
    {DIMS.map((D, i) => {
      const a = pj(D.a, v), b = pj(D.b, v);
      const a2: P2 = [a[0] + D.n[0] * 32, a[1] + D.n[1] * 32], b2: P2 = [b[0] + D.n[0] * 32, b[1] + D.n[1] * 32];
      return (
        <g key={i} opacity={op[i]}>
          <Ln a={a} b={a2} color={D.col} w={4} p={draw[i]} />
          <Ln a={b} b={b2} color={D.col} w={4} p={draw[i]} />
          <Ln a={a2} b={b2} color={D.col} w={6} p={draw[i]} />
        </g>
      );
    })}
  </g>
);
const DimLabels: React.FC<{ v: View; txt: [string, string, string]; op: number[] }> = ({ v, txt, op }) => (
  <>
    {DIMS.map((D, i) => {
      const m = lerp2(pj(D.a, v), pj(D.b, v), 0.5);
      const dist = i === 0 ? 66 : 74;
      return (
        <Lab key={i} x={m[0] + D.n[0] * dist} y={m[1] + D.n[1] * dist} op={op[i]} style={{ fontSize: 58, color: D.col === C.ink ? C.ink : D.col }}>
          {txt[i]}
        </Lab>
      );
    })}
  </>
);

// ------------------------------------------------------------ question card pieces
const QRows: React.FC<{ scene: Scene; x: number; y: number; texts: string[]; starts: number[]; reads?: number[][]; size?: number; gap?: number }> = ({ x, y, texts, starts, reads, size = 58, gap = 92 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {texts.map((t, i) => {
        const w = reads ? wave(f, reads[i][0], reads[i][1]) : 0;
        return <TRow key={i} x={x} y={y + i * gap} tex={t} size={size} color={reads ? PAIR_TXT[i] : C.ink} start={starts[i]} style={{ transform: `${fadeUp(f, starts[i]).transform} scale(${1 + 0.06 * w})`, transformOrigin: '0 50%' }} />;
      })}
    </>
  );
};
const Q_MAIN = ['AB = CD = 5', 'AC = BD = \\sqrt{34}', 'AD = BC = \\sqrt{41}'];
const Q_VAR = ['AB = CD = \\sqrt{13}', 'AC = BD = \\sqrt{20}', 'AD = BC = 5'];
const CHOICES = ['10', '20', '30', '40', '60'];

// ------------------------------------------------------------ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const faces = range(4).map((i) => 0.4 * wave(f, A(0, 0.1 + 0.22 * i), A(0, 0.26 + 0.22 * i), 6));
  const chipOut = fadeTo(f, A(1, 0), 0, 10);
  const draw = ease(f, A(1, 0.05), 50);
  const V = tv(MAIN);
  return (
    <>
      <Svg>
        <BoxG draw={draw} />
        <TetG faces={faces} faceCol={[C.blue, C.amber, C.blue, C.amber]} />
        {(['A', 'B', 'C', 'D'] as VN[]).map((n, i) => {
          const s = pop(f, A(1, 0.35 + 0.12 * i), 30);
          const p = pj(V[n]);
          return (
            <g key={n}>
              {s > 0 && <circle cx={p[0]} cy={p[1]} r={14 + 34 * Math.max(0, 1 - s) + 6 * wave(f, A(1, 0.35 + 0.12 * i), A(1, 0.5 + 0.12 * i), 4)} fill="none" stroke={C.ink} strokeWidth={4} opacity={0.5 * (1 - Math.min(1, s))} />}
              <Dot p={p} fill={C.ink} s={Math.min(1.2, s)} />
            </g>
          );
        })}
      </Svg>
      <TetLabels op={ease(f, 4, 10)} hl={[0, 0, 0]} />
      <VLabels op={ease(f, 8, 10)} />
      <div style={{ position: 'absolute', left: 1020, top: 250, display: 'flex', flexDirection: 'column', gap: 26, opacity: chipOut }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 26, background: C.card, borderRadius: 28, padding: '22px 40px', boxShadow: SOFT, border: `6px solid ${C.red}`, ...fadeUp(f, 4) }}>
          <svg width={96} height={96} viewBox="0 0 96 96">
            <path d="M18 78 V18 H78 M18 50 H46 V78" fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
            <path d="M10 86 L86 10" stroke={C.red} strokeWidth={11} strokeLinecap="round" />
          </svg>
          <div style={{ fontSize: 76, fontWeight: 900, color: C.red }}>no 90°</div>
        </div>
        <div style={{ display: 'flex', gap: 22, paddingLeft: 10 }}>
          {range(4).map((i) => (
            <div key={i} style={{ width: 70, height: 70, borderRadius: '50%', background: faces[i] > 0.05 ? C.blue : C.line, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + faces[i]})` }}>{i + 1}</div>
          ))}
        </div>
      </div>
      <Chip x={1020} y={300} color={C.primary} start={A(1, 0.55)} size={70}>fits in a box!</Chip>
    </>
  );
};

// ------------------------------------------------------------ question
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const hl = [wave(f, A(1, 0), A(1, 0.46)), wave(f, A(1, 0.5), A(1, 0.98)), wave(f, A(2, 0), A(2, 0.45))];
  return (
    <>
      <Svg><TetG hl={hl} /></Svg>
      <TetLabels hl={hl} />
      <VLabels />
      <div style={{ position: 'absolute', left: 980, top: 110, width: 880, height: 520, background: C.card, borderRadius: 30, boxShadow: SOFT, ...fadeUp(f, A(0, 0.3)) }} />
      <div style={{ position: 'absolute', left: 1020, top: 135, fontSize: 52, fontWeight: 900, color: C.muted, ...fadeUp(f, A(0, 0.3)) }}>Tetrahedron ABCD</div>
      <QRows scene={scene} x={1020} y={225} texts={Q_MAIN} starts={[A(1, 0), A(1, 0.5), A(2, 0)]} reads={[[A(1, 0), A(1, 0.46)], [A(1, 0.5), A(1, 0.98)], [A(2, 0), A(2, 0.45)]]} />
      <div style={{ position: 'absolute', left: 1020, top: 520, fontSize: 72, fontWeight: 900, ...fadeUp(f, A(2, 0.62)) }}>Volume = <span style={{ color: C.primary }}>?</span></div>
      <div style={{ position: 'absolute', left: 1000, top: 660, display: 'flex', gap: 18 }}>
        {CHOICES.map((c, i) => (
          <div key={c} style={{ background: C.card, borderRadius: 20, padding: '14px 24px', fontSize: 56, fontWeight: 900, boxShadow: SOFT, display: 'flex', alignItems: 'baseline', gap: 10, ...fadeUp(f, A(3, 0.06 + 0.17 * i), 10) }}>
            <span style={{ color: C.muted, fontSize: 40 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        ))}
      </div>
      <Chip x={1000} y={775} color={C.violet} start={A(4, 0.1)} size={50}>Hi, I'm Vantee.</Chip>
    </>
  );
};

// ------------------------------------------------------------ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const faceOps = range(4).map((i) => 0.34 * wave(f, A(0, 0.03 + 0.12 * i), A(0, 0.13 + 0.12 * i), 5));
  const faceCols = [C.blue, C.amber, C.violet, C.primary];
  const V = tv(MAIN);
  const hl = [wave(f, A(1, 0.02), A(1, 0.33)), wave(f, A(1, 0.34), A(1, 0.66)), wave(f, A(1, 0.67), A(1, 0.98))];
  const edgeNum = ease(f, A(0, 0.55), 6) * (1 - ease(f, A(1, 0), 10));
  const fill = ease(f, A(2, 0), 20) * 0.13;
  return (
    <>
      <Svg>
        <TetG faces={faceOps} faceCol={faceCols} hl={hl} fill={fill} />
        {EDGES.map((e, i) => {
          const m = lerp2(pj(V[e.a]), pj(V[e.b]), 0.5);
          const s = pop(f, A(0, 0.58 + 0.07 * i), 30) * edgeNum;
          return s > 0 ? (
            <g key={e.k}>
              <circle cx={m[0]} cy={m[1]} r={30 * Math.min(1.1, s)} fill={C.ink} stroke="#fff" strokeWidth={4} />
              <text x={m[0]} y={m[1] + 15} fontSize={42} fontWeight={900} fill="#fff" textAnchor="middle">{i + 1}</text>
            </g>
          ) : null;
        })}
      </Svg>
      <TetLabels op={ease(f, A(1, 0), 12)} hl={hl} />
      <VLabels />
      <Chip x={1020} y={190} color={C.blue} start={A(0, 0.35)} size={60}>4 faces</Chip>
      <Chip x={1020} y={310} color={C.ink} start={A(0, 0.62)} size={60}>6 edges</Chip>
      <Chip x={1020} y={430} color={C.primary} start={A(1, 0.4)} size={56}>opposite edges equal</Chip>
      <Chip x={1020} y={590} color={C.violet} start={A(2, 0.45)} size={78}>Volume = ?</Chip>
      <Sfx src={TICK} frame={A(0, 0.35)} />
    </>
  );
};

// ------------------------------------------------------------ try1 / try2
const Try: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => {
  const f = useCurrentFrame();
  const d = variant ? VAR : MAIN;
  const v = variant ? V1 : V0;
  return (
    <>
      <Svg><TetG d={d} v={v} /></Svg>
      <TetLabels d={d} v={v} tex={variant ? ['\\sqrt{13}', '\\sqrt{20}', '5'] : PAIR_TEX} />
      <VLabels d={d} v={v} />
      <div style={{ opacity: ease(f, 6, 12) }}>
        {(variant ? Q_VAR : Q_MAIN).map((t, i) => (
          <TRow key={i} x={960} y={250 + i * 88} tex={t} size={50} color={PAIR_TXT[i]} start={4 + i * 3} />
        ))}
        <div style={{ position: 'absolute', left: 960, top: 540, fontSize: 60, fontWeight: 900 }}>Volume = <span style={{ color: C.primary }}>?</span></div>
      </div>
      <Countdown scene={scene} seconds={5} x={1670} y={420} tick={TICK} />
    </>
  );
};

// ------------------------------------------------------------ sol1-box
const FOOT: P2 = (() => {
  const V = tv(MAIN);
  const q = (['A', 'C', 'D'] as VN[]).map((n) => pj(V[n]));
  return [(q[0][0] + q[1][0] + q[2][0]) / 3, (q[0][1] + q[1][1] + q[2][1]) / 3];
})();
const Sol1Box: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const V = tv(MAIN);
  const D = pj(V.B);
  const l0 = 1 - ease(f, A(1, 0), 10);
  const boxDraw = ease(f, A(1, 0.02), 50);
  // line 2: edges drawn face by face
  const order = ['left', 'bottom', 'front', 'right', 'top', 'back'];
  const prog = [0, 0, 0, 0, 0, 0];
  order.forEach((n, k) => { prog[FACE_EDGE[n]] = ease(f, A(2, 0.03 + k * 0.15), 22); });
  const pairs = [['left', 'right'], ['bottom', 'top'], ['front', 'back']];
  const rowsTxt = ['left face = right face', 'bottom = top', 'front = back'];
  const dots: VN[] = ['A', 'B', 'C', 'D'];
  const hollow: V3[] = [[1, 0, 0], [0, 0, 1], [1, 1, 1], [0, 1, 0]];
  return (
    <>
      <Svg>
        {/* line 0: the height we cannot find */}
        <g opacity={l0}>
          <Poly p={(['A', 'C', 'D'] as VN[]).map((n) => pj(V[n]))} fill={C.blue} op={0.14 * ease(f, A(0, 0.15), 12)} />
          <Ln a={D} b={FOOT} color={C.red} w={8} dash="16 14" p={ease(f, A(0, 0.25), 30)} />
          <circle cx={FOOT[0]} cy={FOOT[1]} r={12} fill={C.red} opacity={ease(f, A(0, 0.6), 8)} />
        </g>
        <g opacity={f < A(1, 0) + 6 ? l0 : 0}><TetG hl={[0, 0, 0]} /></g>
        <BoxG draw={boxDraw} />
        {/* line 2: faces tint while their diagonal is drawn */}
        {order.map((n, k) => <BoxFace key={n} name={n} color={faceCol(n)} op={0.26 * wave(f, A(2, 0.03 + k * 0.15), A(2, 0.03 + k * 0.15 + 0.14), 10)} />)}
        {/* line 3: opposite faces in matching pairs */}
        {pairs.map((pr, k) => pr.map((n) => <BoxFace key={n} name={n} color={faceCol(n)} op={0.24 * wave(f, A(3, 0.03 + k * 0.3), A(3, 0.3 + k * 0.3), 10)} />))}
        <TetG prog={prog} />
        {/* line 1: four alternate corners dotted, the others hollow */}
        {dots.map((n, i) => <Dot key={n} p={pj(V[n])} fill={C.ink} s={Math.min(1.15, pop(f, A(1, 0.3 + 0.07 * i), 30))} />)}
        {hollow.map((c, i) => {
          const s = Math.min(1.1, pop(f, A(1, 0.58 + 0.07 * i), 30));
          const p = pj(cr(MAIN, c));
          return s > 0 ? <circle key={i} cx={p[0]} cy={p[1]} r={13 * s} fill={C.bg} stroke={C.muted} strokeWidth={5} /> : null;
        })}
      </Svg>
      <VLabels op={ease(f, A(1, 0.35), 10)} />
      <TetLabels op={ease(f, A(4, 0), 14)} />
      {f < A(1, 0) + 6 && (
        <>
          <Lab x={FOOT[0]} y={FOOT[1] + 6} op={ease(f, A(0, 0.6), 8) * l0} style={{ fontSize: 100, color: C.red }}>?</Lab>
          <Lab x={1190} y={380} op={ease(f, A(0, 0.35), 12) * l0} style={{ fontSize: 96, color: C.ink, textShadow: 'none' }}>height<span style={{ color: C.red }}>?</span></Lab>
        </>
      )}
      {rowsTxt.map((t, k) => (
        <div key={t} style={{ position: 'absolute', left: 1020, top: 230 + k * 110, display: 'flex', alignItems: 'center', gap: 24, fontSize: 60, fontWeight: 900, color: PAIR_TXT[k], ...fadeUp(f, A(3, 0.03 + k * 0.3)) }}>
          <div style={{ width: 54, height: 54, borderRadius: 12, background: PAIR[k], opacity: 0.85 }} />
          {t}
        </div>
      ))}
      <Check x={1020} y={620} start={A(4, 0.3)}><span style={{ fontSize: 64, fontWeight: 900 }}>3 pairs of equal edges</span></Check>
      {order.map((n, k) => <Sfx key={n} src={TICK} frame={A(2, 0.03 + k * 0.15)} volume={0.15} />)}
    </>
  );
};

// ------------------------------------------------------------ sol1-sides
const SQ = [1, 4, 9, 16, 25, 36];
const Sol1Sides: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const v = V1;
  const faceNames = ['left', 'bottom', 'front'];
  const fOp = faceNames.map((_, k) => 0.26 * wave(f, A(1 + k, 0.02), A(2 + k, 0.02) + (k === 2 ? 40 : 0), 10));
  const hl = [0, 1, 2].map((k) => wave(f, A(1 + k, 0.02), A(2 + k, 0.02) + (k === 2 ? 40 : 0), 10));
  // dims
  const dOp = [ease(f, A(0, 0.1), 12), ease(f, A(0, 0.35), 12), ease(f, A(0, 0.6), 12)];
  const aNum = ease(f, A(7, 0.55), 10);
  const bcNum = ease(f, A(8, 0.1), 10);
  const rowY = [120, 215, 310];
  const rows = ['a^2 + b^2 = 25', 'a^2 + c^2 = 34', 'b^2 + c^2 = 41'];
  const dec = ['25 = 9 + 16', '34 = 9 + 25', '41 = 16 + 25'];
  const decStart = [A(5, 0.05), A(5, 0.55), A(6, 0.05)];
  const rowsOut = fadeTo(f, A(9, 0), 0, 12);
  const sqY = 430;
  const ringIn = ease(f, A(6, 0.6), 10);
  const circ = ease(f, A(7, 0.25), 12);
  // line 10: two tetrahedra overlap
  const mv = ease(f, A(10, 0.1), 40);
  const mini = (dx: number): View => ({ dx, dy: 640, s: 0.44 });
  return (
    <>
      <Svg>
        <BoxG v={v} />
        {faceNames.map((n, k) => <BoxFace key={n} name={n} v={v} color={faceCol(n)} op={fOp[k]} />)}
        <TetG v={v} hl={hl} faces={[0, 0, 0, 0]} />
        <DimG v={v} op={dOp} draw={dOp} />
        {/* rows' colour bars and rings */}
        <g opacity={rowsOut}>
          {circ > 0 && [0, 1].map((r) => (
            <g key={r}>
              <ellipse cx={1080} cy={rowY[r] + 38} rx={40} ry={38} fill="none" stroke={C.red} strokeWidth={6} opacity={circ} />
              <ellipse cx={1586} cy={rowY[r] + 38} rx={30} ry={40} fill="none" stroke={C.red} strokeWidth={6} opacity={circ} />
            </g>
          ))}
        </g>
      </Svg>
      <VLabels v={v} />
      <DimLabels v={v} op={[dOp[0] * (1 - aNum), dOp[1] * (1 - bcNum), dOp[2] * (1 - bcNum)]} txt={['a', 'b', 'c']} />
      <DimLabels v={v} op={[aNum, bcNum, bcNum]} txt={['3', '4', '5']} />
      <div style={{ opacity: rowsOut }}>
        {rows.map((t, k) => (
          <div key={k}>
            <TRow x={1020} y={rowY[k]} tex={t} size={50} color={C.ink} start={A(1 + k, 0.08)} bar={PAIR[k]} />
            <TRow x={1412} y={rowY[k] - 2} tex={dec[k]} size={50} color={C.ink} start={decStart[k]} style={{ background: C.card, borderRadius: 16, padding: '2px 14px', boxShadow: SOFT }} />
            <div style={{ position: 'absolute', left: 1795, top: rowY[k] + 2, opacity: ease(f, A(8, 0.55 + k * 0.12), 10) }}>
              <svg width={62} height={62} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.primary} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
          </div>
        ))}
        <div style={{ position: 'absolute', left: 1000, top: sqY, display: 'flex', gap: 12 }}>
          {SQ.map((q, i) => {
            const on = [2, 3, 4].includes(i) ? ringIn : 0;
            return (
              <div key={q} style={{ width: 134, height: 92, boxSizing: 'border-box', borderRadius: 18, background: C.card, border: `${on > 0.5 ? 7 : 5}px solid ${on > 0.5 ? C.amber : C.line}`, boxShadow: SOFT, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, A(4, 0.2 + 0.12 * i), 10) }}>{q}</div>
            );
          })}
        </div>
        <TRow x={1020} y={560} tex={'a^2 = 9 \\;\\Rightarrow\\; a = 3'} size={60} start={A(7, 0.62)} color={C.blue} />
        <TRow x={1020} y={660} tex={'b = 4,\\qquad c = 5'} size={60} start={A(8, 0.1)} color={C.ink} />
      </div>
      {/* line 9: fixed shapes */}
      <div style={{ opacity: ease(f, A(9, 0), 12) * (1 - ease(f, A(10, 0), 10)) }}>
        <div style={{ position: 'absolute', left: 1000, top: 130, width: 400, height: 500, borderRadius: 30, background: C.card, boxShadow: SOFT, ...fadeUp(f, A(9, 0.02)) }}>
          <svg width={400} height={330} viewBox="0 0 400 330" style={{ position: 'absolute', left: 0, top: 10 }}>
            <polygon points="60,280 340,280 130,60" fill={C.violetSoft} stroke={C.violet} strokeWidth={9} strokeLinejoin="round" />
          </svg>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center', fontSize: 52, fontWeight: 900, lineHeight: 1.15 }}>3 sides<br /><span style={{ color: C.violet }}>fixed shape</span></div>
        </div>
        <div style={{ position: 'absolute', left: 1440, top: 130, width: 420, height: 500, borderRadius: 30, background: C.card, boxShadow: SOFT, ...fadeUp(f, A(9, 0.35)) }}>
          <svg width={420} height={330} viewBox="0 0 420 330" style={{ position: 'absolute', left: 0, top: 10 }}>
            <TetGSmall />
          </svg>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center', fontSize: 52, fontWeight: 900, lineHeight: 1.15 }}>6 edges<br /><span style={{ color: C.primary }}>fixed shape</span></div>
        </div>
      </div>
      {/* line 10: the two tetrahedra fit exactly */}
      <div style={{ opacity: ease(f, A(10, 0), 12) }}>
        <Svg>
          <g opacity={0.5}><TetG v={mini(1240)} w={7} op={1} /></g>
          <TetG v={mini(1240 + 290 * (1 - mv))} w={7} />
        </Svg>
        <Lab x={1400} y={250} op={1 - mv} style={{ fontSize: 46, color: C.muted }}>the question's</Lab>
        <Lab x={1650} y={800} op={1 - mv} style={{ fontSize: 46, color: C.ink }}>in the box</Lab>
        <div style={{ position: 'absolute', left: 1240 + 150, top: 700, ...fadeUp(f, A(10, 0.65)) }}>
          <svg width={110} height={110} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.green} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </div>
      <Sfx src={CHIME} frame={A(10, 0.7)} volume={0.2} />
    </>
  );
};
const TetGSmall: React.FC = () => {
  const v: View = { dx: 40, dy: 300, s: 0.5 };
  return <TetG v={v} w={7} />;
};

// ------------------------------------------------------------ sol1-corners
const VK: View = { dx: 385, dy: 590, s: 0.45 };
const TARGETS: P2[] = [[850, 690], [235, 290], [850, 290], [235, 690]];
const Sol1Corners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const slide = range(4).map((k) => ease(f, A(1, 0.1 + 0.19 * k), 28));
  const fillOn = range(4).map((k) => ease(f, A(1, 0.1 + 0.19 * k - 0.02), 8));
  const mv = range(4).map((k) => {
    const m = pieceMid(k, VK, [0, 0, 0]);
    return [(TARGETS[k][0] - m[0]) * slide[k], (TARGETS[k][1] - m[1]) * slide[k]] as P2;
  });
  const lblOut = 1 - ease(f, A(1, 0), 8);
  const l6 = ease(f, A(6, 0), 14);
  const stage2 = ease(f, A(2, 0), 14) * (1 - ease(f, A(6, 0), 12));
  const stand = ease(f, A(4, 0.1), 14) * (1 - ease(f, A(6, 0), 12));
  const vp1: View = { dx: 1040, dy: 520, s: 0.55 };
  const vp2: View = { dx: 1560, dy: 520, s: 0.5 };
  const cols1 = [PAIR[1], PAIR[2], PAIR[0]]; // XY=√34, XZ=√41, YZ=5
  const cols2 = [PAIR[0], PAIR[2], PAIR[1]]; // standing: PQ=5, PT=√41, QT=√34
  const marks = ease(f, A(3, 0.05), 12);
  const hgt = ease(f, A(5, 0.05), 30);
  const dimIt = ease(f, A(2, 0), 12);
  const tv0 = ease(f, A(1, 0), 14);
  const vb: View = { dx: 300 + 85 * tv0, dy: 640 - 50 * tv0, s: 0.85 - 0.4 * tv0 };
  return (
    <>
      <Svg>
        <BoxG v={vb} op={1 - 0.55 * Math.max(...slide)} />
        <TetG v={vb} fill={0.16} w={8} />
        {range(4).map((k) => (
          <g key={k} opacity={fillOn[k] * (k === 0 ? 1 : 1 - 0.45 * dimIt)} transform={`translate(${mv[k][0]} ${mv[k][1]})`}>
            <PieceG k={k} v={VK} fill={k === 0 && dimIt > 0.5 ? 0.3 : 0.16} w={k === 0 && dimIt > 0.5 ? 8 : 5} />
          </g>
        ))}
        <PyrG lx={5} ly={3} lz={4} v={vp1} cols={cols1} op={stage2} marks={marks} />
        <PyrG lx={4} ly={3} lz={5} v={vp2} cols={cols2} op={stand} base={0.28 * ease(f, A(4, 0.3), 12)} hgt={hgt} fill={0.1} marks={ease(f, A(5, 0.5), 12)} />
      </Svg>
      <DimLabels v={vb} op={[lblOut, lblOut, lblOut]} txt={['3', '4', '5']} />
      <PyrLabels lx={5} ly={3} lz={4} v={vp1} t={['5', '3', '4']} op={stage2} />
      <PyrLabels lx={4} ly={3} lz={5} v={vp2} t={['4', '3', '5']} op={stand} />
      {range(4).map((k) => {
        const m = pieceMid(k, VK, [0, 0, 0]);
        return <Lab key={k} x={m[0] + mv[k][0]} y={m[1] + mv[k][1]} op={l6} scale={Math.min(1.1, pop(f, A(6, 0.05 + 0.1 * k), 30))} style={{ fontSize: 64, color: '#fff', background: C.red, borderRadius: 999, padding: '4px 22px', textShadow: 'none' }}>10</Lab>;
      })}
      <TRow y={118} tex={'V_{\\text{box}} = 3 \\times 4 \\times 5 = 60'} size={60} start={A(0, 0.4)} />
      <div style={{ opacity: 1 - ease(f, A(6, 0), 10) }}>
        <TRow y={600} tex={'\\text{base} = \\dfrac12 \\times 3 \\times 4 = 6'} size={50} start={A(4, 0.5)} />
        <TRow y={700} tex={'\\dfrac13 \\times 6 \\times 5 = 10'} size={50} start={A(5, 0.55)} />
      </div>
      <TRow y={300} tex={'60 - 4 \\times 10 = 20'} size={78} color={C.green} start={A(6, 0.55)} />
      <AnsBadge x={1500} y={580} start={A(7, 0.95)} top="B" value="20" />
      {range(4).map((k) => <Sfx key={k} src={TICK} frame={A(1, 0.1 + 0.19 * k)} volume={0.15} />)}
    </>
  );
};

// ------------------------------------------------------------ sol2
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const v = V1;
  const dOp = [1, 1, 1];
  const phase1 = 1 - ease(f, A(5, 0), 12);
  const eq = ['\\textcolor{#3c83f6}{\\underline{a^2}} + \\textcolor{#e0489b}{\\underline{b^2}} = 25', '\\textcolor{#3c83f6}{\\underline{a^2}} + \\textcolor{#333}{\\underline{c^2}} = 34', '\\textcolor{#e0489b}{\\underline{b^2}} + \\textcolor{#333}{\\underline{c^2}} = 41'];
  const l5 = ease(f, A(5, 0), 12);
  const l8 = ease(f, A(8, 0), 12);
  const hlPiece = ease(f, A(5, 0.5), 14);
  const segs = range(6);
  return (
    <>
      <Svg>
        <BoxG v={v} />
        <TetG v={v} fill={0.1 + 0.1 * ease(f, A(7, 0.3), 14)} w={8} />
        <g opacity={hlPiece * (1 - ease(f, A(6, 0), 8))}><PieceG k={0} v={v} fill={0.28} /></g>
        {range(4).map((k) => <g key={k} opacity={wave(f, A(6, 0.12 + 0.2 * k), A(6, 0.3 + 0.2 * k), 8)}><PieceG k={k} v={v} fill={0.28} /></g>)}
        <DimG v={v} />
      </Svg>
      <VLabels v={v} />
      <DimLabels v={v} op={dOp} txt={['a', 'b', 'c']} />
      {/* phase 1: the squares */}
      <div style={{ opacity: phase1 * (1 - l8) }}>
        <TRow y={120} tex={'\\text{add all three}'} size={60} start={A(0, 0.3)} style={{ opacity: ease(f, A(0, 0.3), 12) * (1 - ease(f, A(1, 0), 8)) }} />
        {eq.map((t, i) => <TRow key={i} y={120 + i * 82} tex={t} size={54} start={A(1, 0.05 + 0.15 * i)} bar={PAIR[i]} />)}
        <TRow y={380} tex={'2(a^2 + b^2 + c^2) = 25 + 34 + 41'} size={50} start={A(1, 0.62)} />
        <TRow y={470} tex={'= 100 \\;\\Rightarrow\\; a^2 + b^2 + c^2 = 50'} size={54} start={A(2, 0.3)} color={C.green} />
        <TRow y={570} tex={'c^2 = 50 - 25 = 25'} size={54} start={A(3, 0.4)} />
        <TRow y={650} tex={'b^2 = 50 - 34 = 16'} size={54} start={A(4, 0.05)} />
        <TRow y={730} tex={'a^2 = 50 - 41 = 9'} size={54} start={A(4, 0.5)} />
      </div>
      {/* phase 2: the shortcut */}
      <div style={{ opacity: l5 * (1 - l8) }}>
        <TRow y={130} tex={'\\text{corner} = \\dfrac13 \\cdot \\dfrac12 \\cdot abc'} size={56} start={A(5, 0.15)} />
        <TRow y={250} tex={'= \\dfrac16 \\, abc'} size={56} start={A(5, 0.6)} color={C.red} />
        <TRow y={380} tex={'1 - 4 \\cdot \\dfrac16 = \\dfrac13'} size={56} start={A(6, 0.2)} />
        <div style={{ position: 'absolute', left: 1020, top: 530, display: 'flex', gap: 6, ...fadeUp(f, A(6, 0.35)) }}>
          {segs.map((i) => {
            const gone = i < 4 ? ease(f, A(6, 0.45 + 0.1 * i), 10) : 0;
            return (
              <div key={i} style={{ width: 136, height: 128, borderRadius: 14, boxSizing: 'border-box', background: i < 4 ? `rgba(239,67,67,${0.22 + 0.2 * gone})` : C.primarySoft, border: `5px solid ${i < 4 ? C.red : C.primary}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: i < 4 ? C.red : '#0a8f60' }}>
                {i < 4 && gone > 0.5 ? '✕' : <Tex tex={'\\dfrac16'} size={56} color={i < 4 ? C.red : '#0a8f60'} />}
              </div>
            );
          })}
        </div>
        <TRow y={690} tex={'\\dfrac13 \\times 60 = 20'} size={68} color={C.green} start={A(7, 0.1)} />
        <Chip x={1560} y={720} color={C.green} start={A(7, 0.55)} size={64}>B</Chip>
      </div>
      <Sfx src={CHIME} frame={A(7, 0.82)} volume={0.3} />
      {/* line 8: when to pick it */}
      <div style={{ position: 'absolute', left: 1000, top: 140, width: 860, height: 470, background: C.card, borderRadius: 30, boxShadow: SOFT, border: `6px solid ${C.violet}`, boxSizing: 'border-box', padding: '34px 44px', opacity: l8, transform: `translateY(${(1 - l8) * 24}px)` }}>
        <div style={{ fontSize: 60, fontWeight: 900, color: C.violet }}>Pick this one when…</div>
        <Check x={44} y={130} start={A(8, 0.35)}><span style={{ fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap' }}>the squares are hard to spot</span></Check>
        <Check x={44} y={250} start={A(8, 0.65)}><span style={{ fontSize: 48, fontWeight: 800 }}>time is short</span></Check>
      </div>
    </>
  );
};

// ------------------------------------------------------------ traps
const VT: View = { dx: 300, dy: 760, s: 0.9 };
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string; letter: string; val: string; children?: React.ReactNode }> = ({ x, y, w, h, start, color = C.red, letter, val, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 24, border: `6px solid ${color}`, boxShadow: SOFT, display: 'flex', alignItems: 'center', gap: 26, padding: '0 26px', ...fadeUp(f, start) }}>
      <div style={{ flex: 'none', width: 190, display: 'flex', alignItems: 'baseline', gap: 12, fontWeight: 900 }}>
        <span style={{ fontSize: 44, color: C.muted }}>{letter}</span>
        <span style={{ fontSize: 66, color }}>{val}</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>{children}</div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const vp: View = { dx: 330, dy: 720, s: 1 };
  const small: View = { dx: 300, dy: 700, s: 0.5 };
  const small2: View = { dx: 640, dy: 700, s: 0.5 };
  const l0 = ease(f, A(0, 0), 10) * (1 - ease(f, A(1, 0.0), 10));
  const l1 = ease(f, A(1, 0), 12) * (1 - ease(f, A(2, 0), 10));
  const bx = ease(f, A(2, 0), 12) * (1 - ease(f, A(3, 0), 8));
  const l3 = ease(f, A(3, 0), 12);
  const l5 = ease(f, A(5, 0), 12);
  const nCut = f < A(3, 0) ? 0 : f < A(4, 0) ? 2 : f < A(5, 0) ? 3 : 4;
  const cutOp = (k: number) => (k < 2 ? ease(f, A(3, 0.1 + 0.15 * k), 20) : k === 2 ? ease(f, A(4, 0.1), 20) : ease(f, A(5, 0.1), 20));
  const redOut = 1 - ease(f, A(5, 0), 12);
  const vb = VT;
  return (
    <>
      <Svg>
        <PyrG lx={5} ly={3} lz={4} v={vp} cols={[PAIR[1], PAIR[2], PAIR[0]]} op={l0} fill={0.2} />
        <PyrG lx={5} ly={3} lz={4} v={small} cols={[PAIR[1], PAIR[2], PAIR[0]]} op={l1} fill={0.2} marks={1} />
        <TetG v={small2} op={l1} w={8} />
        {/* E: the whole box */}
        <g opacity={bx}>
          {Object.keys(FACES).map((n) => <BoxFace key={n} name={n} v={vb} color={C.amber} op={0.1} />)}
          <BoxG v={vb} color={C.ink} w={6} />
        </g>
        {/* D / C / last: corners cut */}
        <g opacity={l3}>
          <BoxG v={vb} />
          <TetG v={vb} fill={0.14} w={8} />
          {range(4).map((k) => (
            <g key={k}>
              <g opacity={(1 - cutOp(k)) * (1 - l5)}><PieceG k={k} v={vb} color={C.amber} fill={0.14} w={2} line={0.5} /></g>
              <g opacity={cutOp(k) * 0.45}><PieceG k={k} v={vb} fill={0} w={2} /></g>
            </g>
          ))}
        </g>
      </Svg>
      <PyrLabels lx={5} ly={3} lz={4} v={vp} t={['5', '3', '4']} op={l0} />
      <Lab x={450} y={785} op={l1} style={{ fontSize: 50, color: '#0a8f60' }}>right angles ✓</Lab>
      <Lab x={780} y={785} op={l1 * ease(f, A(1, 0.5), 10)} style={{ fontSize: 50, color: C.red }}>no 90° ✗</Lab>
      <Lab x={620} y={190} op={bx} style={{ fontSize: 56, color: C.red }}>forgot the corners</Lab>
      <Lab x={620} y={190} op={l3 * (1 - l5)} style={{ fontSize: 56, color: C.red }}>
        {nCut <= 2 ? '2 corners cut' : '3 corners cut'}
      </Lab>
      <Lab x={620} y={190} op={l5} style={{ fontSize: 56, color: '#12763c' }}>all 4 corners cut</Lab>
      <div style={{ opacity: redOut }}>
        <TrapCard x={1000} y={120} w={870} h={270} start={A(0, 0.1)} letter="A" val="10">
          <div style={{ fontSize: 44, fontWeight: 800, ...fadeUp(f, A(0, 0.2)) }}>= one corner piece</div>
          <TRow x={0} y={0} tex={'\\dfrac{3 \\times 4 \\times 5}{6} = 10'} size={50} start={A(1, 0.1)} style={{ position: 'relative' }} />
          <div style={{ fontSize: 38, fontWeight: 800, color: C.red, ...fadeUp(f, A(1, 0.5)) }}>needs right angles at a corner</div>
        </TrapCard>
        <TrapCard x={1000} y={402} w={870} h={92} start={A(2, 0.05)} letter="E" val="60">
          <div style={{ fontSize: 44, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, A(2, 0.15)) }}>= the whole box</div>
        </TrapCard>
        <TrapCard x={1000} y={506} w={870} h={92} start={A(3, 0.05)} letter="D" val="40">
          <TRow x={0} y={0} tex={'60 - 2 \\times 10 = 40'} size={48} start={A(3, 0.15)} style={{ position: 'relative' }} />
        </TrapCard>
        <TrapCard x={1000} y={610} w={870} h={215} start={A(4, 0.05)} letter="C" val="30">
          <TRow x={0} y={0} tex={'60 - 3 \\times 10 = 30'} size={48} start={A(4, 0.15)} style={{ position: 'relative' }} />
          <TRow x={0} y={0} tex={'\\dfrac12 \\times 60 = 30'} size={48} start={A(4, 0.55)} style={{ position: 'relative' }} />
        </TrapCard>
      </div>
      <div style={{ position: 'absolute', left: 1000, top: 300, width: 870, boxSizing: 'border-box', background: '#e8faf1', border: `6px solid ${C.green}`, borderRadius: 28, padding: '26px 30px', whiteSpace: 'nowrap', boxShadow: SOFT, opacity: l5, transform: `translateY(${(1 - l5) * 24}px)` }}>
        <Tex tex={'60 - 4 \\times 10 = 20 = \\dfrac13 \\times 60'} size={56} color="#12763c" />
      </div>
    </>
  );
};

// ------------------------------------------------------------ variant
const VV: View = V1;
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const hl = [wave(f, A(0, 0.1), A(0, 0.45)), wave(f, A(0, 0.5), A(0, 0.95)), wave(f, A(1, 0), A(1, 0.4))];
  return (
    <>
      <Svg><TetG d={VAR} v={VV} hl={hl} /></Svg>
      <TetLabels d={VAR} v={VV} tex={['\\sqrt{13}', '\\sqrt{20}', '5']} hl={hl} />
      <VLabels d={VAR} v={VV} />
      <div style={{ position: 'absolute', left: 980, top: 110, width: 880, height: 500, background: C.card, borderRadius: 30, boxShadow: SOFT, ...fadeUp(f, 2) }} />
      <div style={{ position: 'absolute', left: 1020, top: 132, fontSize: 52, fontWeight: 900, color: C.violet, ...fadeUp(f, 4) }}>Your turn!</div>
      <QRows scene={scene} x={1020} y={215} texts={Q_VAR} starts={[A(0, 0.1), A(0, 0.5), A(1, 0)]} reads={[[A(0, 0.1), A(0, 0.45)], [A(0, 0.5), A(0, 0.95)], [A(1, 0), A(1, 0.4)]]} />
      <div style={{ position: 'absolute', left: 1020, top: 505, fontSize: 68, fontWeight: 900, ...fadeUp(f, A(1, 0.6)) }}>Volume = <span style={{ color: C.primary }}>?</span></div>
    </>
  );
};

// ------------------------------------------------------------ variant-sol
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const v = VV;
  const boxIn = ease(f, A(2, 0), 30);
  const dOpen = ease(f, A(2, 0.15), 12);
  return (
    <>
      <Svg>
        <BoxG d={VAR} v={v} draw={boxIn} />
        <TetG d={VAR} v={v} fill={0.1 * boxIn} />
        <DimGV v={v} op={dOpen} />
      </Svg>
      <TetLabels d={VAR} v={v} tex={['\\sqrt{13}', '\\sqrt{20}', '5']} op={1 - dOpen} />
      <VLabels d={VAR} v={v} />
      <DimLabelsV v={v} op={dOpen} />
      <TRow y={120} tex={'13 + 20 + 25 = 58'} size={56} start={A(0, 0.1)} />
      <TRow y={215} tex={'\\dfrac{58}{2} = 29'} size={56} start={A(0, 0.55)} color={C.green} />
      <TRow y={375} tex={'c^2 = 29 - 13 = 16'} size={54} start={A(1, 0.05)} />
      <TRow y={455} tex={'b^2 = 29 - 20 = 9'} size={54} start={A(1, 0.4)} />
      <TRow y={535} tex={'a^2 = 29 - 25 = 4'} size={54} start={A(1, 0.7)} />
      <TRow y={640} tex={'2 \\times 3 \\times 4 = 24'} size={60} start={A(2, 0.55)} />
      <TRow y={730} tex={'\\dfrac13 \\times 24 = 8'} size={64} color={C.green} start={A(3, 0.1)} />
      <AnsBadge x={1650} y={700} start={A(3, 0.9)} top="" value="8" />
    </>
  );
};
const DIMS_V: { a: V3; b: V3; n: P2; col: string; t: string }[] = [
  { a: [4, 0, 0], b: [4, 2, 0], n: [0.53, 0.85], col: C.blue, t: '2' },
  { a: [0, 0, 0], b: [0, 0, 3], n: [-1, 0], col: PINK, t: '3' },
  { a: [0, 0, 0], b: [4, 0, 0], n: [0, 1], col: C.ink, t: '4' },
];
const DimGV: React.FC<{ v: View; op: number }> = ({ v, op }) => (
  <g opacity={op}>
    {DIMS_V.map((D, i) => {
      const a = pj(D.a, v), b = pj(D.b, v);
      const a2: P2 = [a[0] + D.n[0] * 32, a[1] + D.n[1] * 32], b2: P2 = [b[0] + D.n[0] * 32, b[1] + D.n[1] * 32];
      return <g key={i}><Ln a={a} b={a2} color={D.col} w={4} /><Ln a={b} b={b2} color={D.col} w={4} /><Ln a={a2} b={b2} color={D.col} w={6} /></g>;
    })}
  </g>
);
const DimLabelsV: React.FC<{ v: View; op: number }> = ({ v, op }) => (
  <>
    {DIMS_V.map((D, i) => {
      const m = lerp2(pj(D.a, v), pj(D.b, v), 0.5);
      const dist = i === 0 ? 66 : 74;
      return <Lab key={i} x={m[0] + D.n[0] * dist} y={m[1] + D.n[1] * dist} op={op} style={{ fontSize: 58, color: D.col }}>{D.t}</Lab>;
    })}
  </>
);

// ------------------------------------------------------------ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const v = V0;
  const cut = ease(f, A(1, 0.1), 20);
  const items = [
    { t: 'Opposite edges equal', c: C.violet, s: A(0, 0.05) },
    { t: 'Fit it in a box: every edge is a face diagonal', c: C.primary, s: A(0, 0.4) },
    { t: 'Tetrahedron = box − 4 corners', c: C.red, s: A(0, 0.75) },
  ];
  return (
    <>
      <Svg>
        <BoxG v={v} />
        <TetG v={v} fill={0.12 + 0.14 * cut} w={8} />
      </Svg>
      <TetLabels op={1 - cut} />
      <VLabels />
      {items.map((it, i) => (
        <div key={i} style={{ position: 'absolute', left: 1000, top: 150 + i * 150, width: 860, height: 124, boxSizing: 'border-box', background: C.card, borderRadius: 24, border: `6px solid ${it.c}`, boxShadow: SOFT, display: 'flex', alignItems: 'center', gap: 22, padding: '0 26px', fontSize: 46, fontWeight: 900, lineHeight: 1.1, ...fadeUp(f, it.s) }}>
          <div style={{ flex: 'none', width: 62, height: 62, borderRadius: '50%', background: it.c, color: '#fff', fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
          {it.t}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 1000, top: 610, width: 860, height: 130, boxSizing: 'border-box', background: '#e8faf1', borderRadius: 24, border: `6px solid ${C.green}`, boxShadow: SOFT, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, A(1, 0.15)) }}>
        <Tex tex={'\\text{tetrahedron} = \\dfrac13 \\text{ of the box}'} size={56} color="#12763c" />
      </div>
      <SignOff start={A(2, 0.1)} text="See you at the next one!" />
    </>
  );
};

// ------------------------------------------------------------ registry
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: ({ scene }) => <Try scene={scene} />,
  'sol1-box': Sol1Box,
  'sol1-sides': Sol1Sides,
  'sol1-corners': Sol1Corners,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: ({ scene }) => <Try scene={scene} variant />,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-Style" /> : null;

// ------------------------------------------------------------ thumbnail
export const Thumb: React.FC = () => {
  const V = tv(MAIN);
  const v = V0;
  const P = (n: VN) => pj(V[n], v);
  const lab = (e: (typeof EDGES)[number]): P2 => {
    const L = LABS_MAIN[e.k];
    const m = lerp2(P(e.a), P(e.b), L.t);
    return [m[0] + L.off[0] * 1.2, m[1] + L.off[1] * 1.3];
  };
  const T = ['5', '√34', '√41'];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Only', <span style={{ color: C.red }}>Edges</span>, 'Given!']}>
      <svg viewBox="70 190 920 680" style={{ width: '100%', height: '100%' }}>
        <g>
          {BOX_EDGES.map(([a, b], n) => {
            const pa = pj(cr(MAIN, a), v), pb = pj(cr(MAIN, b), v);
            return <line key={n} x1={pa[0]} y1={pa[1]} x2={pb[0]} y2={pb[1]} stroke="#c3c8d6" strokeWidth={6} strokeDasharray="14 12" opacity={0.7} />;
          })}
        </g>
        <TetG w={18} />
        {EDGES.map((e) => {
          const p = lab(e);
          return <text key={e.k} x={p[0]} y={p[1] + 28} fontSize={88} fontWeight={900} fontFamily="Nunito, sans-serif" textAnchor="middle" fill={PAIR_TXT[e.pair]} stroke="#fff" strokeWidth={14} paintOrder="stroke" strokeLinejoin="round">{T[e.pair]}</text>;
        })}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
