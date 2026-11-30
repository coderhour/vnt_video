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

export const SLUG = '2026-11-29-cube-crossed-holes';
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
const EDGE = '#8f9ab3';

// ---------- word timing (words.json: frame of each spoken word, relative to its line's start) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = word of the phrase, `nth` = which occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
/** 0 -> 1 -> 0 pulse of `dur` frames. */
const bump = (f: number, start: number, dur = 40) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / dur)));

// ---------- geometry (x left->right, y front->back, z up) ----------
type P3 = [number, number, number];
type B6 = [number, number, number, number, number, number];
type G = { n: number; h: number; u: number; ox: number; oy: number };
const gl = (g: G) => (g.n - g.h) / 2;
const gh = (g: G) => (g.n + g.h) / 2;
const mkI = (g: G) => (x: number, y: number, z: number): [number, number] => [g.ox + 0.866 * g.u * (x + y), g.oy + 0.5 * g.u * (x - y) - g.u * z];
const spts = (g: G, ps: P3[]) => {
  const I = mkI(g);
  return ps.map((p) => I(p[0], p[1], p[2]).join(',')).join(' ');
};
const lerpG = (a: G, b: G, t: number): G => ({ n: a.n, h: a.h, u: a.u + (b.u - a.u) * t, ox: a.ox + (b.ox - a.ox) * t, oy: a.oy + (b.oy - a.oy) * t });

const G4: G = { n: 4, h: 2, u: 75, ox: 300, oy: 620 };

type Pal = { top: string; front: string; right: string };
const PN: Pal = { top: '#f7f8fc', front: '#e9edf6', right: '#d9deec' };
const PG: Pal = { top: '#bdf0da', front: '#9ee6c8', right: '#80d8b6' };
const PV: Pal = { top: '#d9d1ff', front: '#c4b9ff', right: '#ab9df2' };
const PA: Pal = { top: '#fde6b8', front: '#fbd791', right: '#f3c06a' };

const Svg: React.FC<{ W?: number; H?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ W = 1920, H = 1080, style, children }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0, ...style }}>{children}</svg>
);

/** Text on the figure (white halo so it reads on any face). */
const SText: React.FC<{ x: number; y: number; t: string; start: number; size?: number; color?: string }> = ({ x, y, t, start, size = 56, color = INK }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 8);
  if (p < 0.01) return null;
  return (
    <text x={x} y={y} fontSize={size} fontWeight={900} fill={color} textAnchor="middle" dominantBaseline="central" opacity={p} stroke="#fff" strokeWidth={10} paintOrder="stroke" strokeLinejoin="round" fontFamily="inherit">
      {t}
    </text>
  );
};

const Arrow: React.FC<{ a: [number, number]; b: [number, number]; color: string; start: number; w?: number; alpha?: number }> = ({ a, b, color, start, w = 9, alpha = 0.85 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p < 0.01) return null;
  const tip: [number, number] = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const d = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const back = [tip[0] - d[0] * 34, tip[1] - d[1] * 34];
  const q = [-d[1], d[0]];
  return (
    <g opacity={alpha}>
      <line x1={a[0]} y1={a[1]} x2={back[0]} y2={back[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${tip[0]},${tip[1]} ${back[0] + q[0] * 17},${back[1] + q[1] * 17} ${back[0] - q[0] * 17},${back[1] - q[1] * 17}`} fill={color} />
    </g>
  );
};

type Ov = Partial<Record<'top' | 'front' | 'right', [string, number]>>;
/** The iso cube with its two visible openings. fo / ro = 0..1 progress of the front / right opening. */
const Cube: React.FC<{
  g: G; id: string; fo?: number; ro?: number; grid?: boolean; ov?: Ov; wallA?: number; roomA?: number; dashed?: boolean; openColor?: string;
  nLab?: number; hLab?: number; hLab2?: number; drill?: [number, number]; fade?: number; W?: number; H?: number;
}> = ({ g, id, fo = 1, ro = 1, grid = true, ov = {}, wallA = 0, roomA = 0, dashed = false, openColor = '#2d2748', nLab = INF, hLab = INF, hLab2 = INF, drill = [INF, INF], fade = 1, W = 1920, H = 1080 }) => {
  useCurrentFrame();
  if (fade < 0.01) return null;
  const n = g.n, l = gl(g), h = gh(g), I = mkI(g);
  const topP: P3[] = [[0, 0, n], [n, 0, n], [n, n, n], [0, n, n]];
  const frontP: P3[] = [[0, 0, 0], [n, 0, 0], [n, 0, n], [0, 0, n]];
  const rightP: P3[] = [[n, 0, 0], [n, n, 0], [n, n, n], [n, 0, n]];
  const frontO: P3[] = [[l, 0, l], [h, 0, l], [h, 0, h], [l, 0, h]];
  const rightO: P3[] = [[n, l, l], [n, h, l], [n, h, h], [n, l, h]];
  const ks = Array.from({ length: n - 1 }, (_, i) => i + 1);
  const ln = (a: P3, b: P3, k: string) => {
    const A = I(a[0], a[1], a[2]), B = I(b[0], b[1], b[2]);
    return <line key={k} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke="#b4bccf" strokeWidth={2} />;
  };
  const face = (key: 'top' | 'front' | 'right', ps: P3[], fill: string) => (
    <g key={key}>
      <polygon points={spts(g, ps)} fill={fill} />
      {ov[key] && <polygon points={spts(g, ps)} fill={ov[key]![0]} opacity={ov[key]![1]} />}
    </g>
  );
  const gridLines = grid && (
    <>
      {ks.map((k) => ln([k, 0, 0], [k, 0, n], `fa${k}`))}
      {ks.map((k) => ln([0, 0, k], [n, 0, k], `fb${k}`))}
      {ks.map((k) => ln([n, k, 0], [n, k, n], `ra${k}`))}
      {ks.map((k) => ln([n, 0, k], [n, n, k], `rb${k}`))}
      {ks.map((k) => ln([k, 0, n], [k, n, n], `ta${k}`))}
      {ks.map((k) => ln([0, k, n], [n, k, n], `tb${k}`))}
    </>
  );
  const inner = (key: 'f' | 'r', p: number) => {
    if (p < 0.01) return null;
    const op = key === 'f' ? frontO : rightO;
    if (dashed) return <polygon key={key} points={spts(g, op)} fill="#fff" fillOpacity={0.55} stroke={openColor} strokeWidth={5} strokeDasharray="14 10" opacity={p} />;
    const polys: [P3[], string][] =
      key === 'f'
        ? [[[[l, 0, l], [h, 0, l], [h, n, l], [l, n, l]], '#8a76f2'], [[[l, 0, l], [l, n, l], [l, n, h], [l, 0, h]], '#5c47c9']]
        : [[[[0, l, l], [n, l, l], [n, h, l], [0, h, l]], '#8a76f2'], [[[0, h, l], [n, h, l], [n, h, h], [0, h, h]], '#5c47c9']];
    const room: P3[] = [[l, l, l], [h, l, l], [h, h, l], [l, h, l]];
    return (
      <g key={key} opacity={p}>
        <clipPath id={`${id}-${key}`}><polygon points={spts(g, op)} /></clipPath>
        <polygon points={spts(g, op)} fill="#2d2748" />
        <g clipPath={`url(#${id}-${key})`}>
          {polys.map(([ps, c], i) => <polygon key={i} points={spts(g, ps)} fill={c} />)}
          {wallA > 0.01 && polys.map(([ps], i) => <polygon key={`w${i}`} points={spts(g, ps)} fill="#c9bfff" opacity={wallA * 0.7} />)}
          {roomA > 0.01 && <polygon points={spts(g, room)} fill={AMB} opacity={roomA * 0.9} />}
        </g>
        <polygon points={spts(g, op)} fill="none" stroke={openColor} strokeWidth={5} strokeLinejoin="round" />
      </g>
    );
  };
  const c4 = I(n / 2, 0, 0), c4r = I(n, n / 2, 0), c4v = I(0, 0, n / 2);
  const hb = I(n / 2, 0, l), hs = I(l, 0, n / 2), hr = I(n, n / 2, l);
  const drillA: [number, number][] = [I(n / 2, -1.7, n / 2), I(n / 2, -0.12, n / 2)];
  const drillB: [number, number][] = [I(n - 0.1, n / 2, n / 2), I(n + 1.7, n / 2, n / 2)];
  return (
    <Svg W={W} H={H} style={{ opacity: fade }}>
      <g strokeLinejoin="round">
        {face('top', topP, PN.top)}
        {face('front', frontP, PN.front)}
        {face('right', rightP, PN.right)}
        {gridLines}
        {inner('f', fo)}
        {inner('r', ro)}
        {[topP, frontP, rightP].map((p, i) => <polygon key={i} points={spts(g, p)} fill="none" stroke={EDGE} strokeWidth={4} />)}
      </g>
      <Arrow a={drillA[0]} b={drillA[1]} color={VIO} start={drill[0]} />
      <Arrow a={drillB[0]} b={drillB[1]} color={VIO} start={drill[1]} />
      <SText x={c4[0] - 30} y={c4[1] + 44} t={`${n}`} start={nLab} size={54} />
      <SText x={c4r[0] + 38} y={c4r[1] + 34} t={`${n}`} start={nLab} size={54} />
      <SText x={c4v[0] - 44} y={c4v[1]} t={`${n}`} start={nLab} size={54} />
      <SText x={hb[0]} y={hb[1] + 36} t={`${g.h}`} start={hLab} size={52} color={VIO} />
      <SText x={hs[0] - 32} y={hs[1]} t={`${g.h}`} start={hLab} size={52} color={VIO} />
      <SText x={hr[0] + 8} y={hr[1] + 38} t={`${g.h}`} start={hLab2} size={52} color={VIO} />
    </Svg>
  );
};

// ---------- x-ray view: translucent boxes inside a ghost cube ----------
type Item = { b?: B6; q?: P3[]; ar?: [P3, P3]; color: string; a?: number; start: number; end?: number; dash?: boolean };
const boxFaces = (b: B6): P3[][] => {
  const [x0, x1, y0, y1, z0, z1] = b;
  return [
    [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]],
    [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]],
    [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]],
  ];
};
const XRay: React.FC<{ g: G; items: Item[]; fade?: number; W?: number; H?: number }> = ({ g, items, fade = 1, W = 1920, H = 1080 }) => {
  const f = useCurrentFrame();
  if (fade < 0.01) return null;
  const n = g.n, I = mkI(g);
  const ghost: P3[][] = boxFaces([0, n, 0, n, 0, n]);
  return (
    <Svg W={W} H={H} style={{ opacity: fade }}>
      <g strokeLinejoin="round">
        {ghost.map((p, i) => <polygon key={i} points={spts(g, p)} fill="#fff" fillOpacity={[0.5, 0.35, 0.25][i]} stroke={EDGE} strokeWidth={4} />)}
        {items.map((it, k) => {
          const p = ease(f, it.start, 10) * (1 - ease(f, (it.end ?? INF) - 8, 8));
          if (p < 0.01) return null;
          const a = (it.a ?? 0.5) * p;
          if (it.b) {
            return (
              <g key={k}>
                {boxFaces(it.b).map((ps, i) => <polygon key={i} points={spts(g, ps)} fill={it.color} fillOpacity={a * [1, 0.8, 0.62][i]} stroke="#fff" strokeOpacity={p} strokeWidth={2.5} />)}
              </g>
            );
          }
          if (it.q) return <polygon key={k} points={spts(g, it.q)} fill={it.dash ? 'none' : it.color} fillOpacity={a} stroke={it.color} strokeOpacity={p} strokeWidth={it.dash ? 6 : 3} strokeDasharray={it.dash ? '14 10' : undefined} />;
          if (it.ar) {
            const A = I(...it.ar[0]), B = I(...it.ar[1]);
            const len = Math.hypot(B[0] - A[0], B[1] - A[1]);
            const d = [(B[0] - A[0]) / len, (B[1] - A[1]) / len];
            const bk = [B[0] - d[0] * 28, B[1] - d[1] * 28];
            return (
              <g key={k} opacity={p}>
                <line x1={A[0]} y1={A[1]} x2={bk[0]} y2={bk[1]} stroke={it.color} strokeWidth={9} strokeLinecap="round" />
                <polygon points={`${B[0]},${B[1]} ${bk[0] - d[1] * 15},${bk[1] + d[0] * 15} ${bk[0] + d[1] * 15},${bk[1] - d[0] * 15}`} fill={it.color} />
              </g>
            );
          }
          return null;
        })}
      </g>
    </Svg>
  );
};
const parts = (g: G) => {
  const n = g.n, l = gl(g), h = gh(g);
  return {
    tunA: [l, h, 0, n, l, h] as B6, tunB: [0, n, l, h, l, h] as B6, room: [l, h, l, h, l, h] as B6,
    af: [l, h, 0, l, l, h] as B6, ab: [l, h, h, n, l, h] as B6, bl: [0, l, l, h, l, h] as B6, br: [h, n, l, h, l, h] as B6,
  };
};
const roomQuads = (g: G) => {
  const l = gl(g), h = gh(g);
  return {
    front: [[l, l, l], [h, l, l], [h, l, h], [l, l, h]] as P3[],
    right: [[h, l, l], [h, h, l], [h, h, h], [h, l, h]] as P3[],
    back: [[l, h, l], [h, h, l], [h, h, h], [l, h, h]] as P3[],
    left: [[l, l, l], [l, h, l], [l, h, h], [l, l, h]] as P3[],
    ceil: [[l, l, h], [h, l, h], [h, h, h], [l, h, h]] as P3[],
    floor: [[l, l, l], [h, l, l], [h, h, l], [l, h, l]] as P3[],
  };
};

// ---------- layered view (solution 2) ----------
const BoxG: React.FC<{ g: G; b: B6; pal: Pal }> = ({ g, b, pal }) => {
  const [x0, x1, y0, y1, z0, z1] = b;
  const I = mkI(g);
  const faces = boxFaces(b);
  const ln = (a: P3, c: P3, k: string) => {
    const A = I(a[0], a[1], a[2]), B = I(c[0], c[1], c[2]);
    return <line key={k} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke="#8fa0b8" strokeOpacity={0.6} strokeWidth={1.8} />;
  };
  const rng = (a: number, c: number) => Array.from({ length: Math.max(0, c - a - 1) }, (_, i) => a + 1 + i);
  return (
    <g strokeLinejoin="round">
      <polygon points={spts(g, faces[0])} fill={pal.top} />
      <polygon points={spts(g, faces[1])} fill={pal.front} />
      <polygon points={spts(g, faces[2])} fill={pal.right} />
      {rng(x0, x1).map((x) => ln([x, y0, z1], [x, y1, z1], `ta${x}`))}
      {rng(y0, y1).map((y) => ln([x0, y, z1], [x1, y, z1], `tb${y}`))}
      {rng(x0, x1).map((x) => ln([x, y0, z0], [x, y0, z1], `fa${x}`))}
      {rng(z0, z1).map((z) => ln([x0, y0, z], [x1, y0, z], `fb${z}`))}
      {rng(y0, y1).map((y) => ln([x1, y, z0], [x1, y, z1], `ra${y}`))}
      {rng(z0, z1).map((z) => ln([x1, y0, z], [x1, y1, z], `rb${z}`))}
      {faces.map((p, i) => <polygon key={i} points={spts(g, p)} fill="none" stroke={EDGE} strokeWidth={3.5} />)}
    </g>
  );
};
const CORNERS: [number, number][] = [[0, 3], [3, 3], [0, 0], [3, 0]];
const GL: G = { n: 4, h: 2, u: 60, ox: 250, oy: 690 };
const Layers: React.FC<{ g: G; ex: number; tb: number; pb?: Pal; pt?: Pal; pm?: Pal; ph?: Pal; sliceA?: number }> = ({ g, ex, tb, pb = PN, pt = PN, pm = PN, ph, sliceA = 0 }) => {
  const I = mkI(g);
  const dy = (k: number) => [0, -50, -100, -150][k] * ex * (1 - tb) + [0, -14, -14, -28][k] * tb;
  const sl = (z: number, k: string) => {
    const A = I(0, 0, z), B = I(4, 0, z), C2 = I(4, 4, z);
    return <polyline key={k} points={`${A},${B},${C2}`} fill="none" stroke={VIO} strokeWidth={5} strokeDasharray="16 10" opacity={sliceA} />;
  };
  return (
    <Svg>
      <g>
        <g transform={`translate(0 ${dy(0)})`}><BoxG g={g} b={[0, 4, 0, 4, 0, 1]} pal={pb} /></g>
        {[1, 2].map((k) => (
          <g key={k} transform={`translate(0 ${dy(k)})`}>
            {CORNERS.map(([x, y]) => <BoxG key={`${x}${y}`} g={g} b={[x, x + 1, y, y + 1, k, k + 1]} pal={ph && x === 3 && y === 0 ? ph : pm} />)}
          </g>
        ))}
        <g transform={`translate(0 ${dy(3)})`}><BoxG g={g} b={[0, 4, 0, 4, 3, 4]} pal={pt} /></g>
        {sliceA > 0.01 && [1, 2, 3].map((z) => sl(z, `s${z}`))}
      </g>
    </Svg>
  );
};
/** 4 x 4 plan of a layer / of the floor. */
const Plan: React.FC<{ x: number; y: number; c: number; start: number; mode: 'layer' | 'floor'; holeAt?: number; cornerAt?: number; end?: number }> = ({ x, y, c, start, mode, holeAt = INF, cornerAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end - 8, 8));
  if (o < 0.01) return null;
  return (
    <Svg style={{ opacity: o }}>
      {Array.from({ length: 16 }, (_, k) => {
        const r = Math.floor(k / 4), q = k % 4;
        const corner = (r === 0 || r === 3) && (q === 0 || q === 3);
        const hole = !corner && f >= holeAt && mode === 'layer';
        const cx = x + q * c, cy = y + r * c;
        const fill = mode === 'layer' ? (hole ? '#fff' : corner && f >= cornerAt ? VIO : 'rgba(123,97,255,0.22)') : '#fbe6bd';
        return (
          <g key={k}>
            <rect x={cx} y={cy} width={c} height={c} fill={fill} stroke={hole ? '#c9cfdd' : '#8f86d6'} strokeWidth={hole ? 2 : 3} strokeDasharray={hole ? '8 6' : undefined} />
            {mode === 'floor' && corner && f >= cornerAt && (
              <g stroke={RED} strokeWidth={8} strokeLinecap="round" opacity={ease(f, cornerAt, 8)}>
                <line x1={cx + 10} y1={cy + 10} x2={cx + c - 10} y2={cy + c - 10} />
                <line x1={cx + c - 10} y1={cy + 10} x2={cx + 10} y2={cy + c - 10} />
              </g>
            )}
          </g>
        );
      })}
    </Svg>
  );
};

// ---------- text pieces ----------
const W_ = (t: string) => <span>{t}</span>;
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts: ps, size = 62, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < ps[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {ps.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: INK }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === ps.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = false, w, children,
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question card and the choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A {mk(m1, '4 by 4 by 4')} cube is made of unit cubes. A {mk(m2, '2 by 2 square hole is cut straight through the middle from front to back')}, and {mk(m3, 'another from left to right')}. What is the total surface area of the new solid, {mk(m4, 'inside and out')}?
    </div>
  );
};
const CHOICES = ['96', '112', '120', '128', '144'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; focus?: number; focusColor?: string; end?: number }> = ({
  x, y, size, pulses = [], greenAt = INF, start = 0, focus, focusColor = RED, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const isF = focus === i;
        const dim = focus !== undefined && !isF && !green ? 0.35 : 1;
        const bc = green ? OK : isF ? focusColor : p > 0.05 ? VIO : 'transparent';
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${bc}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, opacity: dim, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const GI: G = { n: 4, h: 2, u: 75, ox: 470, oy: 620 };
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Cube g={GI} id="in" fo={ease(f, wf(scene, 0, 'square'), 14)} ro={ease(f, wf(scene, 0, 'tunnels'), 14)} />
      <Chip x={1090} y={380} start={wf(scene, 0, 'surface')} color={VIO} size={78}>Grow or shrink?</Chip>
    </>
  );
};

// ---------- question ----------
const GQ: G = { n: 4, h: 2, u: 60, ox: 110, oy: 560 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const g = lerpG(GI, GQ, k);
  const pulses = [wf(scene, 3, 'ninety-six'), wf(scene, 3, 'one', 0, 0, 0), wf(scene, 3, 'one', 0, 0, 1), wf(scene, 3, 'one', 0, 0, 2), wf(scene, 3, 'one', 0, 0, 3)];
  return (
    <>
      <Cube g={g} id="q" nLab={wf(scene, 1, 'four')} hLab={wf(scene, 2, 'two')} drill={[wf(scene, 2, 'front'), wf(scene, 2, 'left')]} />
      <QCard x={640} y={150} w={1230} sz={50} m1={wf(scene, 1, 'four')} m2={wf(scene, 2, 'two')} m3={wf(scene, 2, 'another')} m4={wf(scene, 3, 'inside')} />
      <ChoiceRow x={640} y={640} size={52} pulses={pulses} start={0} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const x = ease(f, L2, 14);
  const o = wf(scene, 0, 'outside'), w = wf(scene, 0, 'walls');
  const q = roomQuads(G4);
  return (
    <>
      <Cube g={G4} id="as" fade={1 - x} ov={{ top: [GRN, 0.5 * bump(f, o, 44)], front: [GRN, 0.5 * bump(f, o, 44)], right: [GRN, 0.5 * bump(f, o, 44)] }} wallA={bump(f, w, 50)} />
      <XRay g={G4} fade={x} items={[
        { b: parts(G4).tunA, color: VIO, a: 0.4, start: wf(scene, 1, 'both') },
        { b: parts(G4).tunB, color: VIO, a: 0.4, start: wf(scene, 1, 'through') },
        { b: parts(G4).room, color: AMB, a: 0.95, start: wf(scene, 1, 'meet') },
        { q: q.ceil, color: AMB, a: 0.2, start: wf(scene, 1, 'center'), dash: true },
      ]} />
      <Label x={1000} y={230} start={wf(scene, 0, 'counts')} end={L2} size={56}>every unit square you can touch:</Label>
      <Chip x={1000} y={340} start={o} end={L2} color={GRN} soft size={56}>the outside</Chip>
      <Chip x={1000} y={460} start={w} end={L2} color={VIO} soft size={56}>the tunnel walls</Chip>
      <Chip x={1000} y={380} start={wf(scene, 1, 'meet')} color={AMB} size={56}>they meet in the middle</Chip>
    </>
  );
};

// ---------- try1 ----------
const GT: G = { n: 4, h: 2, u: 50, ox: 90, oy: 520 };
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Cube g={GT} id="t1" />
    <QCard x={460} y={120} w={940} sz={48} />
    <ChoiceRow x={460} y={680} size={48} />
    <Countdown scene={scene} seconds={5} x={1640} y={500} tick={TICK} />
  </>
);

// ---------- solution 1: outside ----------
const SmallFaces: React.FC<{ x: number; y: number; start: number; redAt: number }> = ({ x, y, start, redAt }) => {
  const f = useCurrentFrame();
  const names = ['front', 'right', 'back', 'left'];
  return (
    <>
      {names.map((nm, k) => {
        const s = start + k * 7, cx = x + k * 225;
        const p = ease(f, s, 10), r = ease(f, redAt + k * 6, 10);
        return (
          <div key={nm} style={{ position: 'absolute', left: cx, top: y, width: 190, height: 190, opacity: p }}>
            <svg width={190} height={190}>
              <rect x={3} y={3} width={184} height={184} fill={PN.front} stroke={EDGE} strokeWidth={4} />
              {[1, 2, 3].map((q) => <g key={q}><line x1={3 + q * 46} y1={3} x2={3 + q * 46} y2={187} stroke="#b4bccf" strokeWidth={2} /><line x1={3} y1={3 + q * 46} x2={187} y2={3 + q * 46} stroke="#b4bccf" strokeWidth={2} /></g>)}
              <rect x={49} y={49} width={92} height={92} fill={RED} fillOpacity={0.85 * r} stroke={RED} strokeOpacity={r} strokeWidth={5} />
            </svg>
          </div>
        );
      })}
    </>
  );
};
const SolOutside: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const allA = ease(f, L2, 14) * (1 - ease(f, L3, 12));
  const frontA = ease(f, wf(scene, 0, 'each'), 14) * (1 - ease(f, L2, 10));
  const o3 = (n: number) => ease(f, n, 14);
  const ovA = Math.max(frontA, allA);
  const ov: Ov = { front: [GRN, 0.55 * ovA], right: [GRN, 0.55 * allA], top: [GRN, 0.55 * allA] };
  return (
    <>
      <Cube g={G4} id="so" fo={o3(wf(scene, 2, 'two'))} ro={o3(wf(scene, 2, 'two', 0, 6))} ov={ov} openColor={f >= L3 ? RED : '#2d2748'} />
      <Win from={0} to={L3}>
        <Chip x={1000} y={230} start={wf(scene, 0, 'six')} color={GRN} soft size={56}>6 faces</Chip>
        <EqSplit x={1000} y={360} parts={[[T`4 \times 4 =`, wf(scene, 0, 'four')], [T`16`, wf(scene, 0, 'sixteen')]]} />
        <EqSplit x={1000} y={500} parts={[[T`6 \times`, wf(scene, 1, 'six')], [T`16 =`, wf(scene, 1, 'sixteen')], [T`96`, wf(scene, 1, 'ninety-six')]]} />
      </Win>
      <Win from={L3} to={INF}>
        <SmallFaces x={980} y={190} start={wf(scene, 2, 'faces')} redAt={wf(scene, 2, 'two')} />
        <Label x={980} y={410} start={wf(scene, 2, 'opening')} size={50} color={C.muted}>top and bottom: no opening</Label>
        <EqSplit x={980} y={500} parts={[[T`4 \times`, wf(scene, 2, 'four', 0, 0, 1)], [T`4 =`, wf(scene, 2, 'four', 0, 0, 2)], [T`16`, wf(scene, 2, 'sixteen')]]} color={RED} />
        <EqSplit x={980} y={630} parts={[[T`96`, wf(scene, 2, 'ninety-six')], [T`- 16 =`, wf(scene, 2, 'minus')], [T`80`, wf(scene, 2, 'eighty')]]} lastColor={OK} />
      </Win>
    </>
  );
};

// ---------- solution 1: tunnels ----------
const SolTunnels: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const P = parts(G4);
  const arms = [wf(scene, 2, 'four'), wf(scene, 2, 'four', 0, 14), wf(scene, 2, 'four', 0, 28), wf(scene, 2, 'four', 0, 42)];
  const cnt = arms.filter((a) => f >= a).length;
  const q = roomQuads(G4);
  const I = mkI(G4);
  const lb = (x: number, y: number, z: number, dx: number, dy: number, t: string, s: number) => <SText key={`${x}${y}${z}`} x={I(x, y, z)[0] + dx} y={I(x, y, z)[1] + dy} t={t} start={s} size={52} color={VIO} />;
  const L4 = L(3), L5 = L(4);
  const armCol = f >= L4 ? 0.28 : 0.55;
  const items: Item[] = [
    { b: P.tunA, color: VIO, a: 0.3, start: wf(scene, 0, 'tunnel'), end: L(2) },
    { b: [P.tunA[0], P.tunA[1], 0, 1, P.tunA[4], P.tunA[5]] as B6, color: VIO, a: 0.95, start: wf(scene, 1, 'each'), end: L(2) },
    { b: P.room, color: AMB, a: 0.35, start: wf(scene, 2, 'crossing'), end: L4 },
    { b: P.af, color: VIO, a: armCol, start: arms[0] },
    { b: P.ab, color: VIO, a: armCol, start: arms[1] },
    { b: P.bl, color: VIO, a: armCol, start: arms[2] },
    { b: P.br, color: VIO, a: armCol, start: arms[3] },
    { b: P.room, color: AMB, a: 0.9, start: wf(scene, 3, 'middle'), end: L5 },
    { q: q.front, color: RED, dash: true, start: wf(scene, 3, 'open') },
    { q: q.right, color: RED, dash: true, start: wf(scene, 3, 'open', 0, 3) },
    { q: q.back, color: RED, dash: true, start: wf(scene, 3, 'open', 0, 6) },
    { q: q.left, color: RED, dash: true, start: wf(scene, 3, 'open', 0, 9) },
    { ar: [[2, 1, 2], [2, -0.1, 2]], color: INK, start: wf(scene, 3, 'lead') },
    { ar: [[3, 2, 2], [4.1, 2, 2]], color: INK, start: wf(scene, 3, 'lead', 0, 5) },
    { ar: [[2, 3, 2], [2, 4.1, 2]], color: INK, start: wf(scene, 3, 'lead', 0, 10) },
    { ar: [[1, 2, 2], [-0.1, 2, 2]], color: INK, start: wf(scene, 3, 'lead', 0, 15) },
    { b: P.room, color: AMB, a: 0.9, start: wf(scene, 4, 'only') },
    { q: q.ceil, color: AMB, a: 0.95, start: wf(scene, 4, 'ceiling') },
    { q: q.floor, color: AMB, a: 0.95, start: wf(scene, 4, 'floor') },
  ];
  return (
    <>
      <XRay g={G4} items={items} />
      <Win from={0} to={L(2)}><Svg>
        {lb(2, 0, 3, 0, -42, '2', wf(scene, 0, 'wide'))}
        {lb(2, 0, 1, 0, 44, '2', wf(scene, 0, 'wide', 0, 4))}
        {lb(1, 0, 2, -40, 0, '2', wf(scene, 0, 'tall'))}
        {lb(3, 0, 2, 40, 0, '2', wf(scene, 0, 'tall', 0, 4))}
      </Svg></Win>
      <Win from={0} to={L(2)}>
        <EqSplit x={1000} y={280} parts={[[T`2 +`, wf(scene, 0, 'two', 0, 0, 2)], [T`2 +`, wf(scene, 0, 'two', 0, 0, 3)], [T`2 +`, wf(scene, 0, 'two', 0, 0, 4)], [T`2 =`, wf(scene, 0, 'two', 0, 0, 5)], [T`8`, wf(scene, 0, 'eight')]]} />
        <Chip x={1000} y={430} start={wf(scene, 1, 'eight')} color={VIO} soft size={54}>8 squares of wall</Chip>
      </Win>
      <Win from={L(2)} to={L4}>
        <Chip x={1000} y={230} start={wf(scene, 2, 'one')} color={GRN} soft size={54}>each arm: 1 unit</Chip>
        <Label x={1000} y={350} start={arms[0]} size={92} weight={900} color={VIO}>×{Math.max(1, cnt)}</Label>
        <EqSplit x={1000} y={520} parts={[[T`4 \times`, wf(scene, 2, 'four', 0, 0, 1)], [T`8 =`, wf(scene, 2, 'eight')], [T`32`, wf(scene, 2, 'thirty-two')]]} />
      </Win>
      <Win from={L4} to={L5}>
        <Chip x={1000} y={300} start={wf(scene, 3, 'four')} color={AMB} soft size={56}>4 open sides</Chip>
      </Win>
      <Win from={L5} to={INF}>
        <EqSplit x={1000} y={260} parts={[[T`2 \times 2 =`, wf(scene, 4, 'two')], [T`4`, wf(scene, 4, 'each')]]} />
        <EqSplit x={1000} y={400} parts={[[T`4 +`, wf(scene, 4, 'four')], [T`4 =`, wf(scene, 4, 'plus')], [T`8`, wf(scene, 4, 'eight')]]} />
        <Label x={1000} y={540} start={wf(scene, 4, 'floor')} size={52} color={AMB}>floor and ceiling only</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: total ----------
const Tile: React.FC<{ x: number; start: number; color: string; num: string; label: string }> = ({ x, start, color, num, label }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: 190, width: 460, height: 240, boxSizing: 'border-box', borderRadius: 32, background: '#fff', border: `8px solid ${color}`, textAlign: 'center', transform: `scale(${p})`, opacity: ease(f, start, 6), boxShadow: '0 8px 24px rgba(30,40,80,0.10)' }}>
      <div style={{ fontSize: 130, fontWeight: 900, lineHeight: 1.15, color }}>{num}</div>
      <div style={{ fontSize: 52, fontWeight: 800, color: INK, marginTop: -6 }}>{label}</div>
    </div>
  );
};
const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const rv = wf(scene, 2, 'twenty');
  const end = lineEnd(scene, 2);
  const plus = (x: number, s: number) => <Label key={x} x={x} y={250} center start={s} size={100} weight={900} color={C.muted}>+</Label>;
  return (
    <>
      <Tile x={200} start={wf(scene, 0, 'eighty')} color={GRN} num="80" label="outside" />
      {plus(695, wf(scene, 0, 'thirty-two', 0, -10))}
      <Tile x={730} start={wf(scene, 0, 'thirty-two')} color={VIO} num="32" label="arms" />
      {plus(1225, wf(scene, 0, 'eight', 0, -10))}
      <Tile x={1260} start={wf(scene, 0, 'eight')} color={AMB} num="8" label="middle" />
      {f >= L2 && f < rv && <div style={{ position: 'absolute', left: 0, width: 1920, top: 450, textAlign: 'center', fontSize: 150, fontWeight: 900, color: C.muted, opacity: ease(f, L2, 10) * (1 - ease(f, rv - 6, 6)) }}>= ?</div>}
      {f >= rv && <div style={{ position: 'absolute', left: 0, width: 1920, top: 450, textAlign: 'center', fontSize: 170, fontWeight: 900, color: OK, transform: `scale(${pop(f, rv)})`, opacity: ease(f, rv, 6) }}>= 120</div>}
      <Confetti x={960} y={560} start={rv} seed={4} />
      <Chime start={end} />
      <ChoiceRow x={330} y={740} size={50} greenAt={rv} start={0} />
      <Label x={800} y={650} start={wf(scene, 3, 'grow')} end={INF} size={72} weight={900} color={OK} center>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 22 }}>
          <span style={{ opacity: ease(f, wf(scene, 3, 'ninety-six'), 8) }}>96</span>
          <span style={{ opacity: ease(f, wf(scene, 3, 'from'), 8) }}>→</span>
          <span style={{ opacity: ease(f, wf(scene, 3, 'twenty'), 8) }}>120</span>
          <span style={{ color: INK, fontSize: 56 }}>↑ it grew</span>
        </span>
      </Label>
    </>
  );
};

// ---------- solution 2: slabs and pillars ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const ex = ease(f, wf(scene, 0, 'four'), 40);
  const tb = ease(f, wf(scene, 3, 'solid'), 40);
  const sliceA = ease(f, wf(scene, 0, 'slice'), 14) * (1 - ease(f, wf(scene, 0, 'four'), 30));
  const slabs = f >= wf(scene, 1, 'bottom');
  const topS = f >= wf(scene, 1, 'top');
  const mid = f >= wf(scene, 2, 'middle');
  const l7 = f >= L(6) && f < L(7);
  const l8 = f >= L(7) && f < L(8);
  const l9 = f >= L(8);
  const pb = l9 ? PG : l7 ? PG : f >= L(3) ? PG : slabs ? PG : PN;
  const pt = l9 ? PG : l7 ? PG : f >= L(3) ? PG : topS ? PG : PN;
  const pm = l8 ? PN : l9 ? PV : mid ? PV : PN;
  const ph = l8 ? PV : undefined;
  const I = mkI(GL);
  const dy3 = -150 * ex * (1 - tb) - 28 * tb;
  const topC = I(2, 2, 4);
  const botC = I(2, 2, 0);
  const xs = 760;
  return (
    <>
      <Layers g={GL} ex={ex} tb={tb} pb={pb} pt={pt} pm={pm} ph={ph} sliceA={sliceA} />
      <Win from={0} to={L(1)}>
        <Chip x={xs + 100} y={250} start={wf(scene, 0, 'four')} color={GRN} soft size={56}>4 layers</Chip>
        <Label x={xs + 100} y={380} start={wf(scene, 0, 'each')} size={52}>each one unit thick</Label>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Chip x={xs + 100} y={250} start={wf(scene, 1, 'bottom')} color={GRN} soft size={56}>bottom and top: whole</Chip>
        <Label x={xs + 100} y={380} start={wf(scene, 1, 'never')} size={52} color={RED}>the tunnels never touch them</Label>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Chip x={1380} y={210} start={wf(scene, 2, 'two')} color={VIO} soft size={52}>2 middle layers</Chip>
        <Label x={1000} y={330} start={wf(scene, 2, 'plus-shaped')} size={50} color={RED} w={500}>plus-shaped hole</Label>
        <Chip x={1380} y={420} start={wf(scene, 2, 'four')} color={VIO} size={52}>4 corners left</Chip>
      </Win>
      <Plan x={1000} y={440} c={64} start={wf(scene, 2, 'lose')} mode="layer" holeAt={wf(scene, 2, 'plus-shaped', 0, 8)} cornerAt={wf(scene, 2, 'four')} end={L(3)} />
      <Win from={L(3)} to={L(4)}>
        <Chip x={xs + 100} y={230} start={wf(scene, 3, 'two')} color={GRN} soft size={52}>2 slabs</Chip>
        <Chip x={xs + 100} y={340} start={wf(scene, 3, 'four')} color={VIO} soft size={52}>4 corner pillars</Chip>
        <Chip x={xs + 100} y={450} start={wf(scene, 3, 'two', 0, 0, 1)} color={VIO} soft size={52}>each 2 cubes tall</Chip>
      </Win>
      <Win from={L(4)} to={L(5)}>
        <Svg>
          <Arrow a={[topC[0] + 40, topC[1] + dy3 - 20]} b={[topC[0] + 40, topC[1] + dy3 - 110]} color={GRN} start={wf(scene, 4, 'up')} />
          <Arrow a={[botC[0] + 40, botC[1] + 60]} b={[botC[0] + 40, botC[1] + 150]} color={GRN} start={wf(scene, 4, 'down')} />
        </Svg>
        <Chip x={xs + 150} y={topC[1] + dy3 - 60} start={wf(scene, 4, 'sixteen')} color={OK} size={60}>top: 16</Chip>
        <Chip x={xs + 150} y={botC[1] + 40} start={wf(scene, 4, 'sixteen', 0, 0, 1)} color={OK} size={60}>bottom: 16</Chip>
      </Win>
      <Plan x={1420} y={190} c={62} start={wf(scene, 5, 'floor')} mode="floor" cornerAt={wf(scene, 5, 'four')} end={L(6)} />
      <Win from={L(5)} to={L(6)}>
        <Label x={xs + 100} y={190} start={wf(scene, 5, 'floor')} size={52} color={AMB} w={500}>floor and ceiling</Label>
        <EqSplit x={xs + 100} y={470} parts={[[T`16 -`, wf(scene, 5, 'sixteen')], [T`4 =`, wf(scene, 5, 'four')], [T`12`, wf(scene, 5, 'twelve')]]} />
        <EqSplit x={xs + 100} y={620} size={58} parts={[[T`16 + 16 + 12 + 12 =`, wf(scene, 5, "that's")], [T`56`, wf(scene, 5, 'fifty-six')]]} />
      </Win>
      <Win from={L(6)} to={L(7)}>
        <Label x={xs + 100} y={230} start={wf(scene, 6, 'rim')} size={52} w={800}>each rim: 16 around, 1 tall</Label>
        <EqSplit x={xs + 100} y={390} parts={[[T`16 \times 1 =`, wf(scene, 6, 'sixteen')], [T`16`, wf(scene, 6, 'sixteen', 0, 0, 1)]]} />
        <EqSplit x={xs + 100} y={540} parts={[[T`2 \times 16 =`, wf(scene, 6, 'each')], [T`32`, wf(scene, 6, 'thirty-two')]]} />
      </Win>
      <Win from={L(7)} to={L(8)}>
        <Label x={xs + 100} y={190} start={wf(scene, 7, 'each')} size={52} color={VIO}>one pillar</Label>
        <EqSplit x={xs + 100} y={320} parts={[[T`4 \times 2 =`, wf(scene, 7, 'four')], [T`8`, wf(scene, 7, 'eight')]]} />
        <Label x={xs + 100} y={440} start={wf(scene, 7, 'four', 0, 0, 1)} size={52}>four pillars</Label>
        <EqSplit x={xs + 100} y={540} parts={[[T`4 \times 8 =`, wf(scene, 7, 'four', 0, 0, 1)], [T`32`, wf(scene, 7, 'thirty-two')]]} />
      </Win>
      <Win from={L(8)} to={L(9)}>
        <EqSplit x={xs + 80} y={290} size={58} parts={[[T`56 +`, wf(scene, 8, 'fifty-six')], [T`32 +`, wf(scene, 8, 'thirty-two')], [T`32 =`, wf(scene, 8, 'thirty-two', 0, 0, 1)], [T`120`, wf(scene, 8, 'twenty')]]} lastColor={OK} />
        <Chip x={xs + 100} y={430} start={wf(scene, 8, 'same')} color={OK} size={64}>Same answer!</Chip>
      </Win>
      <Win from={L(9)} to={INF}>
        <Chip x={xs + 100} y={260} start={wf(scene, 9, 'when')} color={VIO} size={62}>When to use it</Chip>
        <Label x={xs + 100} y={400} start={wf(scene, 9, 'holes')} size={58} weight={900} w={1000}>holes cross → slice into simple blocks</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const GR: G = { n: 4, h: 2, u: 50, ox: 140, oy: 668 };
const TrapCard: React.FC<{ s: number; e: number; head: string; hs: number; children?: React.ReactNode }> = ({ s, e, head, hs, children }) => (
  <>
    <Card x={60} y={230} w={1800} h={570} start={s} end={e} />
    <Chip x={100} y={246} start={hs} end={e} color={RED} size={64}>{head}</Chip>
    {children}
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const P = parts(GR);
  const q = roomQuads(GR);
  const RX = 760;
  const Lend = INF;
  const focus = f < L(1) ? 0 : f < L(2) ? 1 : f < L(3) ? undefined : f < L(4) ? 4 : f < L(5) ? 3 : undefined;
  const flash = (s: number) => bump(f, s, 30);
  const final = wf(scene, 5, 'twenty');
  return (
    <>
      <ChoiceRow x={100} y={140} size={48} start={0} focus={focus} greenAt={final} />
      {/* A */}
      <TrapCard s={0} e={L(1)} head="A  96" hs={wf(scene, 0, 'ninety-six')}>
        <Win from={0} to={L(1)}>
          <Cube g={GR} id="ta" dashed openColor={RED} />
          <Label x={RX} y={360} start={wf(scene, 0, 'ignores')} size={56}>the plain cube</Label>
          <Label x={RX} y={450} start={wf(scene, 0, 'both')} size={56} color={RED}>ignores both holes</Label>
          <Label x={RX} y={540} start={wf(scene, 0, 'openings')} size={52} color={C.muted}>the openings and the tunnel walls</Label>
        </Win>
      </TrapCard>
      {/* B */}
      <TrapCard s={L(1)} e={L(2)} head="B  112" hs={wf(scene, 1, 'one')}>
        <Win from={L(1)} to={L(2)}>
          <XRay g={GR} items={[{ b: P.tunA, color: VIO, a: 0.55, start: wf(scene, 1, 'whole') }]} />
          <Label x={RX} y={330} start={wf(scene, 1, 'adding')} size={52}>one whole tunnel</Label>
          <EqSplit x={RX} y={450} parts={[[T`80 +`, wf(scene, 1, 'eighty')], [T`32 =`, wf(scene, 1, 'thirty-two')], [T`112`, wf(scene, 1, 'thirty-two', 0, 16)]]} color={RED} />
        </Win>
      </TrapCard>
      {/* both tunnels */}
      <TrapCard s={L(2)} e={L(3)} head="Each tunnel alone" hs={wf(scene, 2, 'own')}>
        <Win from={L(2)} to={L(3)}>
          <XRay g={GR} items={[
            { b: P.tunA, color: VIO, a: 0.5, start: wf(scene, 2, 'tunnel') },
            { b: P.tunB, color: VIO, a: 0.5, start: wf(scene, 2, 'two') },
          ]} />
          <EqSplit x={RX} y={330} parts={[[T`4 \times 8 =`, wf(scene, 2, 'four', 0, 0, 1)], [T`32`, wf(scene, 2, 'thirty-two')]]} />
          <EqSplit x={RX} y={470} parts={[[T`2 \times 32 =`, wf(scene, 2, 'two')], [T`64`, wf(scene, 2, 'sixty-four')]]} color={RED} />
        </Win>
      </TrapCard>
      {/* E */}
      <TrapCard s={L(3)} e={L(4)} head="E  144" hs={wf(scene, 3, 'one')}>
        <Win from={L(3)} to={L(4)}>
          <XRay g={GR} items={[
            { b: P.tunA, color: VIO, a: 0.4, start: 0 },
            { b: P.tunB, color: VIO, a: 0.4, start: 0 },
            { b: P.room, color: RED, a: 0.95 * flash(wf(scene, 3, 'share')) + 0.0, start: wf(scene, 3, 'share') },
          ]} />
          <EqSplit x={RX} y={330} parts={[[T`80 +`, wf(scene, 3, 'eighty')], [T`64 =`, wf(scene, 3, 'sixty-four')], [T`144`, wf(scene, 3, 'forty-four')]]} color={RED} />
          <Label x={RX} y={470} start={wf(scene, 3, 'counts')} size={56} color={RED}>counted too much</Label>
        </Win>
      </TrapCard>
      {/* D */}
      <TrapCard s={L(4)} e={L(5)} head="D  128" hs={wf(scene, 4, 'one')}>
        <Win from={L(4)} to={L(5)}>
          <XRay g={GR} items={[
            { b: P.room, color: AMB, a: 0.3, start: 0 },
            { q: q.front, color: RED, dash: true, start: wf(scene, 4, 'open') },
            { q: q.right, color: RED, dash: true, start: wf(scene, 4, 'open', 0, 4) },
            { q: q.back, color: RED, dash: true, start: wf(scene, 4, 'open', 0, 8) },
            { q: q.left, color: RED, dash: true, start: wf(scene, 4, 'open', 0, 12) },
          ]} />
          <EqSplit x={RX} y={330} parts={[[T`144 -`, wf(scene, 4, 'take')], [T`16 =`, wf(scene, 4, 'sixteen')], [T`128`, wf(scene, 4, 'twenty-eight')]]} color={RED} />
          <Label x={RX} y={470} start={wf(scene, 4, 'squares')} size={54} color={RED}>4 open sides: 16 squares</Label>
        </Win>
      </TrapCard>
      {/* the fix */}
      <TrapCard s={L(5)} e={Lend} head="Still too many" hs={L(5)}>
        <Win from={L(5)} to={INF}>
          <XRay g={GR} items={[
            { b: P.room, color: AMB, a: 0.3, start: 0 },
            { q: q.ceil, color: RED, a: 0.9 * flash(wf(scene, 5, 'floor')) + 0.1, start: wf(scene, 5, 'floor') },
            { q: q.floor, color: RED, a: 0.9 * flash(wf(scene, 5, 'floor')) + 0.1, start: wf(scene, 5, 'floor') },
            { q: q.ceil, color: RED, a: 0.9 * flash(wf(scene, 5, 'twice')), start: wf(scene, 5, 'twice') },
          ]} />
          <EqSplit x={RX} y={330} parts={[[T`144 - 16 = 128`, L(5)]]} color={C.muted} />
          <Strike x={RX - 10} y={366} w={560} start={wf(scene, 5, 'take')} />
          <Label x={RX} y={450} start={wf(scene, 5, 'twice')} size={54} color={RED}>floor and ceiling counted twice</Label>
          <EqSplit x={RX} y={560} parts={[[T`128 -`, wf(scene, 5, 'take')], [T`8 =`, wf(scene, 5, 'eight', 0, 0, 1)], [T`120`, final]]} lastColor={OK} />
        </Win>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const G6: G = { n: 6, h: 2, u: 50, ox: 200, oy: 620 };
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={1000} y={200} start={0} color={GRN} size={60}>Your turn!</Chip>
    <Cube g={G6} id="v6" nLab={wf(scene, 0, 'six')} hLab={wf(scene, 1, 'two')} hLab2={wf(scene, 1, 'two', 0, 6)} />
    <Label x={1000} y={330} start={wf(scene, 0, 'six')} size={72} weight={900}>6 × 6 × 6 cube</Label>
    <Label x={1000} y={440} start={wf(scene, 1, 'two')} size={54} color={VIO}>2 × 2 holes through the middle</Label>
    <Chip x={1000} y={580} start={wf(scene, 1, "what's")} color={VIO} size={64}>Total surface area?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={1000} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Cube g={{ ...G6, ox: 150 }} id="p6" nLab={0} hLab={0} hLab2={0} />
    <Label x={900} y={280} start={0} size={60} weight={900} w={470}>6 × 6 × 6 cube</Label>
    <Label x={900} y={360} start={0} size={52} color={VIO} w={470}>2 × 2 holes</Label>
    <Label x={900} y={520} start={0} size={60} weight={900} w={470} color={VIO}>Total surface area?</Label>
    <Countdown scene={scene} seconds={5} x={1640} y={500} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const P = parts(G6);
  const q = roomQuads(G6);
  const rv = wf(scene, 4, 'seventy-two');
  const end = lineEnd(scene, 4);
  const x = ease(f, L(1), 14);
  const lit = (b: B6, s: number): Item => ({ b, color: VIO, a: 0.6, start: s });
  const armA = (i: number) => wf(scene, 2, 'arms', 0, i * 10);
  return (
    <>
      <Cube g={G6} id="va" fade={1 - x} ov={{}} />
      <XRay g={G6} fade={x} items={[
        lit(P.af, wf(scene, 1, 'each')),
        lit(P.ab, armA(0)), lit(P.bl, armA(1)), lit(P.br, armA(2)),
        { b: P.room, color: AMB, a: 0.35, start: wf(scene, 1, 'each') },
        { q: q.ceil, color: AMB, a: 0.95, start: wf(scene, 2, 'ceiling') },
        { q: q.floor, color: AMB, a: 0.95, start: wf(scene, 2, 'floor') },
      ]} />
      <Win from={0} to={L(1)}>
        <EqSplit x={900} y={190} parts={[[T`6 \times`, wf(scene, 0, 'six')], [T`36 =`, wf(scene, 0, 'thirty-six')], [T`216`, wf(scene, 0, 'sixteen')]]} />
        <EqSplit x={900} y={330} parts={[[T`4 \times`, wf(scene, 0, 'take')], [T`4 =`, wf(scene, 0, 'four', 0, 0, 1)], [T`16`, wf(scene, 0, 'sixteen', 0, 0, 1)]]} />
        <EqSplit x={900} y={470} parts={[[T`216 -`, wf(scene, 0, 'sixteen', 0, 0, 1)], [T`16 =`, wf(scene, 0, 'sixteen', 0, 8, 1)], [T`200`, wf(scene, 0, 'hundred', 0, 0, 1)]]} />
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Svg><SText x={mkI(G6)(4, 1, 4)[0] + 50} y={mkI(G6)(4, 1, 4)[1] - 10} t="2" start={wf(scene, 1, 'two')} size={52} color={VIO} /></Svg>
        <Chip x={1000} y={230} start={wf(scene, 1, 'two')} color={VIO} soft size={54}>one arm: 2 units long</Chip>
        <EqSplit x={1000} y={380} parts={[[T`2 \times`, wf(scene, 1, 'two')], [T`8 =`, wf(scene, 1, 'eight')], [T`16`, wf(scene, 1, 'sixteen')]]} />
      </Win>
      <Win from={L(2)} to={L(3)}>
        <EqSplit x={1000} y={230} parts={[[T`4 \times`, wf(scene, 2, 'four')], [T`16 =`, wf(scene, 2, 'give')], [T`64`, wf(scene, 2, 'sixty-four')]]} />
        <EqSplit x={1000} y={390} parts={[[T`4 +`, wf(scene, 2, 'four', 0, 0, 1)], [T`4 =`, wf(scene, 2, 'each')], [T`8`, wf(scene, 2, 'eight')]]} />
      </Win>
      <Win from={L(3)} to={INF}>
        <EqSplit x={900} y={300} size={66} parts={[[T`200 +`, wf(scene, 3, 'hundred')], [T`64 +`, wf(scene, 3, 'sixty-four')], [T`8 =`, wf(scene, 3, 'eight')], [f >= rv ? <span key="a" style={{ color: OK, fontWeight: 900, fontSize: 66 }}>272</span> : <span key="q" style={{ color: C.muted }}>?</span>, f >= rv ? rv : wf(scene, 3, 'is')]]} />
      </Win>
      {f >= rv && (
        <div style={{ position: 'absolute', left: 1360, top: 430, width: 360, height: 360, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${pop(f, rv)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>272</div>
      )}
      <Confetti x={1540} y={610} start={rv} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const P = parts(G4);
  const q = roomQuads(G4);
  const gm: G = { ...G4, u: 60, ox: 1180, oy: 560 };
  return (
    <>
      <Win from={0} to={L2}>
        <XRay g={gm} items={[
          { b: P.tunA, color: VIO, a: 0.28, start: 0 },
          { b: P.tunB, color: VIO, a: 0.28, start: 0 },
          { b: P.room, color: AMB, a: 0.95, start: wf(scene, 0, 'where') },
          { q: q.front, color: RED, dash: true, start: wf(scene, 0, 'open') },
          { q: q.right, color: RED, dash: true, start: wf(scene, 0, 'open', 0, 4) },
        ]} />
        <Label x={100} y={200} start={wf(scene, 0, 'where')} size={66} weight={900} w={900}>Where tunnels cross:</Label>
        <Label x={100} y={340} start={wf(scene, 0, 'open')} size={58} color={RED} w={900}>the open sides vanish</Label>
        <Label x={100} y={450} start={wf(scene, 0, 'floor')} size={58} color={AMB} w={900}>floor and ceiling count once</Label>
      </Win>
      <Win from={L2} to={L3 + 400}>
        <Chip x={960} y={200} center start={wf(scene, 1, 'outside')} color={GRN} soft size={58}>outside (with openings)</Chip>
        <Label x={960} y={320} center start={wf(scene, 1, 'then')} size={80} weight={900} color={C.muted}>↓</Label>
        <Chip x={960} y={430} center start={wf(scene, 1, 'tunnel')} color={VIO} soft size={58}>tunnel arms</Chip>
        <Label x={960} y={550} center start={wf(scene, 1, 'then', 0, 0, 1)} size={80} weight={900} color={C.muted}>↓</Label>
        <Chip x={960} y={650} center start={wf(scene, 1, 'crossing')} color={AMB} soft size={58}>crossing room</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy building!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-outside': SolOutside,
  'sol1-tunnels': SolTunnels,
  'sol1-total': SolTotal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the cube with both openings and a drill arrow into each. No numbers, no answer.
const GTH: G = { n: 4, h: 2, u: 66, ox: 690, oy: 505 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Grow or', <span key="u" style={{ color: RED }}>Shrink?</span>]}>
    <Cube g={GTH} id="th" grid drill={[-30, -30]} W={1280} H={720} />
  </ThumbFrame>
);

export type { Scene };
void clamp;
