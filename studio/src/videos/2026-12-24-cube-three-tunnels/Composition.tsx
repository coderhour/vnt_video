import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-cube-three-tunnels';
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
type G = { n: number; u: number; ox: number; oy: number };
const mkI = (g: G) => (x: number, y: number, z: number): [number, number] => [g.ox + 0.866 * g.u * (x + y), g.oy + 0.5 * g.u * (x - y) - g.u * z];
const spts = (g: G, ps: P3[]) => {
  const I = mkI(g);
  return ps.map((p) => I(p[0], p[1], p[2]).join(',')).join(' ');
};
const lerpG = (a: G, b: G, t: number): G => ({ n: a.n, u: a.u + (b.u - a.u) * t, ox: a.ox + (b.ox - a.ox) * t, oy: a.oy + (b.oy - a.oy) * t });
type Pal = { top: string; front: string; right: string };
const PN: Pal = { top: '#f7f8fc', front: '#e9edf6', right: '#d9deec' };
const PG: Pal = { top: '#bdf0da', front: '#9ee6c8', right: '#80d8b6' };
const PV: Pal = { top: '#d9d1ff', front: '#b7aaf8', right: '#9481ea' };
const PX: Pal = { top: '#ffd3d3', front: '#f9bcbc', right: '#f0a3a3' };

/** A unit cube is removed when at least two of its coordinates are in the middle band (n=4: 1,2; n=5: 2). */
const mid = (n: number, v: number) => (n === 4 ? v === 1 || v === 2 : v === 2);
const solidAt = (n: number, x: number, y: number, z: number, holes: boolean) =>
  x >= 0 && y >= 0 && z >= 0 && x < n && y < n && z < n && !(holes && [x, y, z].filter((v) => mid(n, v)).length >= 2);
/** All unit cubes, back to front. */
const cells = (n: number) => {
  const out: P3[] = [];
  for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) out.push([x, y, z]);
  return out.sort((a, b) => a[0] - a[1] + a[2] - (b[0] - b[1] + b[2]));
};
const boxFaces = (b: B6): P3[][] => {
  const [x0, x1, y0, y1, z0, z1] = b;
  return [
    [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]],
    [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]],
    [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]],
  ];
};
/** The solid painted cube by cube. green = tint on the outside faces. */
const Solid: React.FC<{ g: G; holes?: boolean; green?: number }> = ({ g, holes = true, green = 0 }) => {
  const n = g.n;
  return (
    <g strokeLinejoin="round">
      {cells(n).filter(([x, y, z]) => solidAt(n, x, y, z, holes)).map(([x, y, z]) => {
        const faces = boxFaces([x, x + 1, y, y + 1, z, z + 1]);
        const nb = [solidAt(n, x, y, z + 1, holes), solidAt(n, x, y - 1, z, holes), solidAt(n, x + 1, y, z, holes)];
        const outer = [z === n - 1, y === 0, x === n - 1];
        return (
          <g key={`${x}${y}${z}`}>
            {(['top', 'front', 'right'] as const).map((k, i) => nb[i] ? null : (
              <g key={k}>
                <polygon points={spts(g, faces[i])} fill={outer[i] ? PN[k] : PV[k]} stroke={outer[i] ? '#aab3c8' : '#6a58c4'} strokeWidth={2.2} />
                {outer[i] && green > 0.01 && <polygon points={spts(g, faces[i])} fill={PG[k]} opacity={green} />}
              </g>
            ))}
          </g>
        );
      })}
    </g>
  );
};
const opening = (n: number, face: 'front' | 'right' | 'top'): P3[] => {
  const l = n === 4 ? 1 : 2, h = n === 4 ? 3 : 3;
  if (face === 'front') return [[l, 0, l], [h, 0, l], [h, 0, h], [l, 0, h]];
  if (face === 'right') return [[n, l, l], [n, h, l], [n, h, h], [n, l, h]];
  return [[l, l, n], [h, l, n], [h, h, n], [l, h, n]];
};
/** The iso cube. fo / ro / to = 0..1 progress of the front / right / top opening. */
const Cube: React.FC<{ g: G; id: string; fo?: number; ro?: number; to?: number; green?: number; red?: number; nLab?: number; hLab?: number; fade?: number; W?: number; H?: number; children?: React.ReactNode }> = ({
  g, id, fo = 1, ro = 1, to = 1, green = 0, red = 0, nLab = INF, hLab = INF, fade = 1, W = 1920, H = 1080, children,
}) => {
  useCurrentFrame();
  if (fade < 0.01) return null;
  const n = g.n, I = mkI(g);
  const ops = ([['front', fo], ['right', ro], ['top', to]] as const);
  const outline: P3[][] = boxFaces([0, n, 0, n, 0, n]);
  const c4 = I(n / 2, 0, 0), c4r = I(n, n / 2, 0), c4v = I(0, 0, n / 2);
  const hb = I(2, 0, 1), hs = I(1, 0, 2);
  return (
    <Svg W={W} H={H} style={{ opacity: fade }}>
      <Solid g={g} holes={false} green={green} />
      {ops.map(([k, p]) => p > 0.01 && (
        <g key={k} opacity={p}>
          <clipPath id={`${id}-${k}`}><polygon points={spts(g, opening(n, k))} /></clipPath>
          <g clipPath={`url(#${id}-${k})`}>
            <polygon points={spts(g, opening(n, k))} fill="#2d2748" />
            <Solid g={g} green={green} />
          </g>
          <polygon points={spts(g, opening(n, k))} fill="none" stroke="#2d2748" strokeWidth={5} strokeLinejoin="round" />
          {red > 0.01 && <polygon points={spts(g, opening(n, k))} fill={RED} fillOpacity={0.45 * red} stroke={RED} strokeWidth={7} opacity={red} />}
        </g>
      ))}
      <g strokeLinejoin="round">{outline.map((p, i) => <polygon key={i} points={spts(g, p)} fill="none" stroke={EDGE} strokeWidth={4} />)}</g>
      <SText x={c4[0] - 30} y={c4[1] + 44} t={`${n}`} start={nLab} size={54} />
      <SText x={c4r[0] + 38} y={c4r[1] + 34} t={`${n}`} start={nLab} size={54} />
      <SText x={c4v[0] - 44} y={c4v[1]} t={`${n}`} start={nLab} size={54} />
      <SText x={hb[0]} y={hb[1] + 34} t="2" start={hLab} size={52} color={VIO} />
      <SText x={hs[0] - 30} y={hs[1]} t="2" start={hLab} size={52} color={VIO} />
      {children}
    </Svg>
  );
};

// ---------- x-ray view: translucent boxes inside a ghost cube ----------
type Item = { b?: B6; wire?: B6; q?: P3[]; ar?: [P3, P3]; color: string; a?: number; start: number; end?: number };
const EDGES12: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
const XRay: React.FC<{ g: G; items: Item[]; fade?: number; W?: number; H?: number }> = ({ g, items, fade = 1, W = 1920, H = 1080 }) => {
  const f = useCurrentFrame();
  if (fade < 0.01) return null;
  const n = g.n, I = mkI(g);
  return (
    <Svg W={W} H={H} style={{ opacity: fade }}>
      <g strokeLinejoin="round">
        {boxFaces([0, n, 0, n, 0, n]).map((p, i) => <polygon key={i} points={spts(g, p)} fill="#fff" fillOpacity={[0.5, 0.35, 0.25][i]} stroke={EDGE} strokeWidth={4} />)}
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
          if (it.wire) {
            const [x0, x1, y0, y1, z0, z1] = it.wire;
            const v: P3[] = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
            return (
              <g key={k} opacity={p}>
                {EDGES12.map(([i, j]) => { const A = I(...v[i]), B = I(...v[j]); return <line key={`${i}${j}`} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={it.color} strokeWidth={6} strokeDasharray="14 10" />; })}
              </g>
            );
          }
          if (it.q) return <polygon key={k} points={spts(g, it.q)} fill={it.color} fillOpacity={a} stroke={it.color} strokeOpacity={p} strokeWidth={3} />;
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
type ArmK = 'front' | 'back' | 'left' | 'right' | 'top' | 'bottom';
/** The six tunnel arms of an n-cube (arm length l, hole h). */
const arms = (n: number): Record<ArmK, B6> => {
  const l = n === 4 ? 1 : 2, h = 3;
  return { front: [l, h, 0, l, l, h], back: [l, h, h, n, l, h], left: [0, l, l, h, l, h], right: [h, n, l, h, l, h], top: [l, h, l, h, h, n], bottom: [l, h, l, h, 0, l] };
};
/** Painted back to front, each lighting at its own frame. */
const armItems = (n: number, start: (k: ArmK) => number, a: number, room?: Item, gap = 0): Item[] => {
  const A = arms(n);
  // gap pulls every arm away from the room, so six separate boxes can be counted
  const dir: Record<ArmK, P3> = { front: [0, -1, 0], back: [0, 1, 0], left: [-1, 0, 0], right: [1, 0, 0], top: [0, 0, 1], bottom: [0, 0, -1] };
  (Object.keys(A) as ArmK[]).forEach((k) => { A[k] = A[k].map((v, i) => v + gap * dir[k][i >> 1]) as B6; });
  const mk_ = (k: ArmK): Item => ({ b: A[k], color: VIO, a, start: start(k) });
  return [mk_('back'), mk_('left'), mk_('bottom'), ...(room ? [room] : []), mk_('top'), mk_('right'), mk_('front')];
};
const ROOM4: B6 = [1, 3, 1, 3, 1, 3];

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

// ---------- text pieces ----------
const W_ = (t: string) => <span>{t}</span>;
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** KaTeX drops the space beside a sign at the edge of a part; put it back so both sides match the flex gap. */
const even = (t: string) => t.replace(/ (\\times|\+|-)$/, ' \\:$1').replace(/^- /, '-\\: ');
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
          {typeof t === 'string' ? <Tex tex={even(t)} size={size} color={i === ps.length - 1 && lastColor ? lastColor : color} /> : t}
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
/** Highlight with a constant weight and no padding, so the card never reflows. */
const Hi: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const p = ease(useCurrentFrame(), on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{children}</span>;
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Hi on={on}>{children}</Hi>);
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A {mk(m1, '4 by 4 by 4')} cube is built from unit cubes. On each face, the {mk(m2, 'middle 2 by 2 square')} is a hole that goes {mk(m3, 'straight through to the opposite face')}, as shown. What is the surface area of the solid, {mk(m4, 'including the inside of the holes')}?
    </div>
  );
};
const CHOICES = ['72', '96', '120', '144', '168'];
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
const GI: G = { n: 4, u: 75, ox: 470, oy: 620 };
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Cube g={GI} id="in" fo={ease(f, wf(scene, 0, 'three', 0, 6), 14)} ro={ease(f, wf(scene, 0, 'square', 0, 8), 14)} to={ease(f, wf(scene, 0, 'tunnels', 0, 10), 14)} />
      <Chip x={1100} y={380} start={wf(scene, 0, 'how')} color={VIO} size={72}>How much surface?</Chip>
    </>
  );
};

// ---------- question ----------
const GQ: G = { n: 4, u: 62, ox: 110, oy: 580 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = lerpG(GI, GQ, ease(f, 0, 26));
  const I = mkI(g);
  const pulses = [wf(scene, 4, 'seventy-two'), wf(scene, 4, 'ninety-six'), wf(scene, 4, 'one', 0, 0, 0), wf(scene, 4, 'one', 0, 0, 1), wf(scene, 4, 'one', 0, 0, 2)];
  const s = wf(scene, 2, 'straight');
  return (
    <>
      <Cube g={g} id="q" nLab={wf(scene, 1, 'four')} hLab={wf(scene, 2, 'two')}>
        <g opacity={1 - ease(f, at(scene, 3), 12)}>
          <Arrow a={I(2, -1.6, 2)} b={I(2, -0.1, 2)} color={VIO} start={s} alpha={0.6} />
          <Arrow a={I(5.6, 2, 2)} b={I(4.1, 2, 2)} color={VIO} start={s + 6} alpha={0.6} />
          <Arrow a={I(2, 2, 5.4)} b={I(2, 2, 4.1)} color={VIO} start={s + 12} alpha={0.6} />
        </g>
      </Cube>
      <QCard x={720} y={150} w={1160} sz={50} m1={wf(scene, 1, 'four')} m2={wf(scene, 2, 'middle')} m3={s} m4={wf(scene, 3, 'counting')} />
      <ChoiceRow x={720} y={680} size={52} pulses={pulses} start={0} />
    </>
  );
};

// ---------- asked ----------
const G4: G = { n: 4, u: 75, ox: 300, oy: 620 };
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const x = ease(f, L2, 14);
  const o = wf(scene, 0, 'outside'), w = wf(scene, 0, 'walls');
  const t = wf(scene, 1, 'three');
  const cnt = [wf(scene, 1, 'tunnel'), wf(scene, 1, 'opposite'), t];
  return (
    <>
      <Cube g={G4} id="as" fade={1 - x} green={0.9 * bump(f, o, 44)} />
      {f < L2 && <Svg style={{ opacity: bump(f, w, 50) }}>{(['front', 'right', 'top'] as const).map((k) => <polygon key={k} points={spts(G4, opening(4, k))} fill="none" stroke={VIO} strokeWidth={14} strokeLinejoin="round" />)}</Svg>}
      <XRay g={G4} fade={x} items={[
        { b: [1, 3, 1, 3, 0, 4], color: VIO, a: 0.4, start: cnt[2] },
        { b: [0, 4, 1, 3, 1, 3], color: VIO, a: 0.4, start: cnt[1] },
        { b: [1, 3, 0, 4, 1, 3], color: VIO, a: 0.4, start: cnt[0] },
        { wire: ROOM4, color: AMB, start: wf(scene, 1, 'meet') },
      ]} />
      <Label x={1000} y={230} start={wf(scene, 0, 'counts')} end={L2} size={56}>every unit square you can touch:</Label>
      <Chip x={1000} y={340} start={o} end={L2} color={GRN} soft size={56}>the outside</Chip>
      <Chip x={1000} y={460} start={w} end={L2} color={VIO} soft size={56}>the tunnel walls</Chip>
      {cnt.map((s, i) => <Chip key={i} x={1000 + i * 250} y={260} start={s} color={VIO} size={60}>{['1', '2', '3'][i]}</Chip>)}
      <Chip x={1000} y={420} start={wf(scene, 1, 'meet')} color={AMB} size={56}>they meet in the center</Chip>
    </>
  );
};

// ---------- try1 ----------
const GT: G = { n: 4, u: 50, ox: 110, oy: 560 };
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Cube g={GT} id="t1" nLab={0} hLab={0} />
    <QCard x={500} y={150} w={900} sz={48} />
    <ChoiceRow x={500} y={710} size={48} />
    <Countdown scene={scene} seconds={5} x={1660} y={500} tick={TICK} />
  </>
);

// ---------- solution 1: outside ----------
const Face: React.FC<{ x: number; y: number; start: number; redAt: number; name: string }> = ({ x, y, start, redAt, name }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10), r = ease(f, redAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 220, textAlign: 'center', opacity: p }}>
      <svg width={150} height={150}>
        <rect x={3} y={3} width={144} height={144} fill={PG.front} stroke={EDGE} strokeWidth={4} />
        {[1, 2, 3].map((q) => <g key={q}><line x1={3 + q * 36} y1={3} x2={3 + q * 36} y2={147} stroke="#7fbfa3" strokeWidth={2} /><line x1={3} y1={3 + q * 36} x2={147} y2={3 + q * 36} stroke="#7fbfa3" strokeWidth={2} /></g>)}
        <rect x={39} y={39} width={72} height={72} fill={RED} fillOpacity={0.85 * r} stroke={RED} strokeOpacity={r} strokeWidth={5} />
      </svg>
      <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, lineHeight: 1.1 }}>{name}</div>
    </div>
  );
};
const SolOutside: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const green = 0.85 * ease(f, wf(scene, 0, 'six'), 14);
  const d = ease(f, wf(scene, 2, 'now'), 16);
  const red = ease(f, wf(scene, 2, 'gone'), 10) * (1 - ease(f, at(scene, 3), 10));
  const openAt = wf(scene, 2, 'opening');
  return (
    <>
      <Cube g={G4} id="so" fo={d} ro={d} to={d} green={green} red={red} />
      <Win from={0} to={L3}>
        <Chip x={1000} y={230} start={wf(scene, 0, 'six')} color={GRN} soft size={56}>6 faces</Chip>
        <EqSplit x={1000} y={370} parts={[[T`4 \times 4 =`, wf(scene, 0, 'four')], [T`16`, wf(scene, 0, 'sixteen')]]} />
      </Win>
      <EqSplit x={1000} y={520} parts={[[T`6 \times`, wf(scene, 1, 'six')], [T`16 =`, wf(scene, 1, 'sixteen')], [T`96`, wf(scene, 1, 'ninety-six')]]} end={L3 + 18} />
      <Win from={L3} to={INF}>
        {['front', 'back', 'left', 'right', 'top', 'bottom'].map((nm, k) => (
          <Face key={nm} name={nm} x={940 + (k % 3) * 250} y={160 + Math.floor(k / 3) * 220} start={wf(scene, 2, 'every', 0, k * 4)} redAt={openAt + k * 5} />
        ))}
        <EqSplit x={1000} y={610} parts={[[T`6 \times`, wf(scene, 2, 'six')], [T`4 =`, wf(scene, 2, 'four')], [T`24`, wf(scene, 2, 'twenty-four')]]} lastColor={RED} />
        <EqSplit x={1000} y={730} parts={[[T`96`, wf(scene, 3, 'ninety-six')], [T`- 24 =`, wf(scene, 3, 'minus')], [T`72`, wf(scene, 3, 'seventy-two')]]} lastColor={OK} />
      </Win>
    </>
  );
};

// ---------- solution 1: tunnels ----------
/** One tunnel cut from the side: arm | room | arm, `segs` in unit lengths. */
const Cut: React.FC<{ x: number; y: number; px: number; segs: [number, number]; armAt: number; roomAt: number; endAt: number }> = ({ x, y, px, segs: [a, r], armAt, roomAt, endAt }) => {
  const f = useCurrentFrame();
  const parts_: [number, string, string, number][] = [[a, PV.top, `${a}`, endAt], [r, '#fde6b8', 'room', roomAt], [a, PV.top, `${a}`, endAt]];
  let cx = 0;
  return (
    <Svg style={{ opacity: ease(f, armAt, 10) }}>
      {parts_.map(([len, col, lab, s], i) => {
        const X = x + cx * px;
        cx += len;
        const lit = ease(f, s, 10);
        return (
          <g key={i}>
            <rect x={X} y={y} width={len * px} height={130} fill={lit > 0 ? col : '#eef0f6'} stroke={EDGE} strokeWidth={4} />
            {Array.from({ length: len - 1 }, (_, q) => <line key={q} x1={X + (q + 1) * px} y1={y} x2={X + (q + 1) * px} y2={y + 130} stroke="#aab3c8" strokeWidth={3} strokeDasharray="10 8" />)}
            <text x={X + len * px / 2} y={y + 68} fontSize={lab === 'room' && len === 1 ? 48 : 56} fontWeight={900} fill={INK} textAnchor="middle" dominantBaseline="central" opacity={lit} fontFamily="inherit">{lab}</text>
          </g>
        );
      })}
    </Svg>
  );
};
/** The six arms pulled apart from the room, solid, so each one can be counted. */
const Arms: React.FC<{ start: (k: ArmK) => number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <Svg>{armItems(4, start, 1, undefined, 0.9).map((it, i) => (
      <g key={i} opacity={ease(f, it.start, 10)} strokeLinejoin="round">
        {boxFaces(it.b!).map((ps, j) => <polygon key={j} points={spts(G4, ps)} fill={[PV.top, PV.front, PV.right][j]} stroke="#4f3fae" strokeWidth={3.5} />)}
      </g>
    ))}</Svg>
  );
};
/** The empty crossing room: dashed amber edges drawn over the arms. */
const Room: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const I = mkI(G4);
  const v: P3[] = [[1, 1, 1], [3, 1, 1], [3, 3, 1], [1, 3, 1], [1, 1, 3], [3, 1, 3], [3, 3, 3], [1, 3, 3]];
  return (
    <Svg style={{ opacity: ease(f, start, 10) }}>
      {EDGES12.map(([i, j]) => { const A = I(...v[i]), B = I(...v[j]); return <line key={`${i}${j}`} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={AMB} strokeWidth={6} strokeDasharray="14 10" />; })}
    </Svg>
  );
};
const SolTunnels: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const I = mkI(G4);
  const first = wf(scene, 3, 'arm');
  const six = wf(scene, 3, 'six');
  const order: ArmK[] = ['front', 'back', 'left', 'right', 'top', 'bottom'];
  const armAt = (k: ArmK) => (k === 'front' ? first : six + (order.indexOf(k) - 1) * 6);
  const cnt = order.filter((k) => f >= armAt(k)).length;
  const lb = (x: number, y: number, z: number, dx: number, dy: number, s: number) => <SText key={`${x}${y}${z}`} x={I(x, y, z)[0] + dx} y={I(x, y, z)[1] + dy} t="2" start={s} size={52} color={VIO} />;
  const open = wf(scene, 4, 'open');
  const C0: P3 = [2, 2, 2];
  const tips: P3[] = [[2, 0, 2], [2, 4, 2], [0, 2, 2], [4, 2, 2], [2, 2, 4], [2, 2, 0]];
  return (
    <>
      <Win from={0} to={L(1)}>
        <Cube g={G4} id="tu">
          {lb(2, 0, 3, 0, -34, wf(scene, 0, 'wide'))}
          {lb(2, 0, 1, 0, 34, wf(scene, 0, 'wide', 0, 4))}
          {lb(1, 0, 2, -30, 0, wf(scene, 0, 'tall'))}
          {lb(3, 0, 2, 30, 0, wf(scene, 0, 'tall', 0, 4))}
        </Cube>
        <Label x={1000} y={260} start={wf(scene, 0, 'around')} size={56}>around the front tunnel:</Label>
      </Win>
      <EqSplit x={1000} y={380} parts={[[T`2 +`, wf(scene, 0, 'two', 0, 0, 2)], [T`2 +`, wf(scene, 0, 'two', 0, 0, 3)], [T`2 +`, wf(scene, 0, 'two', 0, 0, 4)], [T`2 =`, wf(scene, 0, 'two', 0, 0, 5)], [T`8`, wf(scene, 0, 'eight')]]} end={L(1) + 40} />
      <Win from={L(1)} to={L(2)}>
        <XRay g={G4} items={[
          { b: [1, 3, 0, 4, 1, 3], color: VIO, a: 0.2, start: L(1) },
          { b: [1, 3, 0, 1, 1, 3], color: VIO, a: 0.95, start: wf(scene, 1, 'each') },
        ]} />
        <Chip x={1000} y={370} start={wf(scene, 1, 'eight')} color={VIO} soft size={54}>8 squares of wall per unit</Chip>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <XRay g={G4} items={[
          { b: [1, 3, 0, 1, 1, 3], color: VIO, a: 0.6, start: wf(scene, 2, 'one') },
          { b: [1, 3, 3, 4, 1, 3], color: VIO, a: 0.6, start: wf(scene, 2, 'one') },
          { wire: ROOM4, color: AMB, start: wf(scene, 2, 'room') },
        ]} />
        <Label x={1000} y={230} start={wf(scene, 2, 'four')} size={56}>one tunnel: 4 deep</Label>
        <Cut x={1000} y={360} px={180} segs={[1, 2]} armAt={wf(scene, 2, 'four')} roomAt={wf(scene, 2, 'two')} endAt={wf(scene, 2, 'one')} />
        <Label x={1360} y={530} center start={wf(scene, 2, 'two')} size={52} color={AMB}>2 units</Label>
      </Win>
      <Win from={L(3)} to={L(4)}>
        <XRay g={G4} items={[]} />
        <Arms start={armAt} />
        <Room start={L(3)} />
        <Label x={1000} y={200} start={first} size={92} weight={900} color={VIO}>{`${Math.max(1, cnt)} ${cnt > 1 ? 'arms' : 'arm'}`}</Label>
        <Chip x={1000} y={360} start={wf(scene, 3, 'one')} color={VIO} soft size={52}>each: 1 unit long, 8 squares</Chip>
      </Win>
      <EqSplit x={1000} y={520} parts={[[T`6 \times`, wf(scene, 3, 'six', 0, 0, 1)], [T`8 =`, wf(scene, 3, 'eight')], [T`48`, wf(scene, 3, 'forty-eight')]]} end={L(4) + 40} />
      <Win from={L(4)} to={INF}>
        <XRay g={G4} items={[]} />
        <Arms start={() => L(4) - 10} />
        <Room start={wf(scene, 4, 'room')} />
        <Svg>{tips.map((t, i) => <Arrow key={i} a={I(...C0)} b={I(...t)} color={INK} start={open + i * 5} alpha={1 - ease(f, L(5) - 8, 8)} />)}</Svg>
        <Chip x={1000} y={260} start={wf(scene, 4, 'six')} end={L(5)} color={AMB} soft size={56}>the room: 6 sides</Chip>
        <Chip x={1000} y={400} start={open} end={L(5)} color={AMB} size={56}>all 6 open into arms</Chip>
        <Label x={1000} y={260} start={wf(scene, 5, 'floor')} size={56}>no floor</Label>
        <Label x={1000} y={360} start={wf(scene, 5, 'ceiling')} size={56}>no ceiling</Label>
        <Label x={1000} y={460} start={wf(scene, 5, 'walls')} size={56}>no walls</Label>
        <Chip x={1000} y={600} start={wf(scene, 5, 'adds')} color={AMB} size={58}>room: nothing to count</Chip>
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
  const rv = wf(scene, 2, 'one');
  const end = lineEnd(scene, 2);
  return (
    <>
      <Tile x={400} start={wf(scene, 0, 'seventy-two')} color={GRN} num="72" label="outside" />
      <Label x={960} y={250} center start={wf(scene, 0, 'plus')} size={100} weight={900} color={C.muted}>+</Label>
      <Tile x={1060} start={wf(scene, 0, 'forty-eight')} color={VIO} num="48" label="six arms" />
      {f >= L2 && f < rv && <div style={{ position: 'absolute', left: 0, width: 1920, top: 450, textAlign: 'center', fontSize: 150, fontWeight: 900, color: C.muted, opacity: ease(f, L2, 10) * (1 - ease(f, rv - 6, 6)) }}>= ?</div>}
      {f >= rv && <div style={{ position: 'absolute', left: 0, width: 1920, top: 450, textAlign: 'center', fontSize: 170, fontWeight: 900, color: OK, transform: `scale(${pop(f, rv)})`, opacity: ease(f, rv, 6) }}>= 120</div>}
      <Confetti x={960} y={560} start={rv} seed={4} />
      <Chime start={end} />
      <ChoiceRow x={450} y={775} size={50} greenAt={rv} start={0} />
      <Label x={960} y={645} start={wf(scene, 3, 'grow')} size={72} weight={900} color={OK} center>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 22 }}>
          <span style={{ opacity: ease(f, wf(scene, 3, 'ninety-six'), 8) }}>96</span>
          <span style={{ opacity: ease(f, wf(scene, 3, 'to'), 8) }}>→</span>
          <span style={{ opacity: ease(f, wf(scene, 3, 'one'), 8) }}>120</span>
          <span style={{ color: INK, fontSize: 56 }}>↑ it grew</span>
        </span>
      </Label>
    </>
  );
};

// ---------- solution 2: cube by cube ----------
/** Unit cube at (x,y,z) (may be fractional) in one palette. */
const Unit: React.FC<{ g: G; p: P3; pals: [string, string, string]; opacity?: number; dash?: boolean }> = ({ g, p: [x, y, z], pals, opacity = 1, dash }) => (
  <g opacity={opacity} strokeLinejoin="round">
    {boxFaces([x, x + 1, y, y + 1, z, z + 1]).map((ps, i) => <polygon key={i} points={spts(g, ps)} fill={pals[i]} stroke={dash ? RED : '#6f7896'} strokeWidth={2.5} strokeDasharray={dash ? '8 6' : undefined} />)}
  </g>
);
const P3S = (p: Pal): [string, string, string] => [p.top, p.front, p.right];
const GX: G = { n: 4, u: 52, ox: 110, oy: 640 };
const Exploded: React.FC<{ e: number; ghost: number; ghostC: number; cornerAt: number; edgeAt: number }> = ({ e, ghost, ghostC, cornerAt, edgeAt }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      {cells(4).map(([x, y, z]) => {
        const m = [x, y, z].filter((v) => v === 1 || v === 2).length;
        const pos: P3 = [x * (1 + e), y * (1 + e), z * (1 + e)];
        const k = `${x}${y}${z}`;
        if (m >= 2) {
          const o = m === 3 ? ghostC : ghost;
          return o > 0.01 ? <Unit key={k} g={GX} p={pos} pals={P3S(PX)} opacity={o} dash /> : null;
        }
        const pal = m === 0 ? (f >= cornerAt ? PG : PN) : f >= edgeAt ? PV : PN;
        return <Unit key={k} g={GX} p={pos} pals={P3S(pal)} />;
      })}
    </Svg>
  );
};
/** One cube pulled out of the frame: neighbors move off along the given directions. Its glued faces turn grey. */
const GZ: G = { n: 4, u: 110, ox: 330, oy: 600 };
const GREY = '#b9bfcc';
const Zoom: React.FC<{ start: number; pullAt: number; greyAt: number; greenAt: number; edge: boolean }> = ({ start, pullAt, greyAt, greenAt, edge }) => {
  const f = useCurrentFrame();
  const d = 0.9 * ease(f, pullAt, 20);
  const g_ = f >= greyAt, gr = f >= greenAt;
  // corner cube = front-left-bottom (glued on +x, +y, +z); edge cube = next along the front bottom edge (glued on ±x).
  const pals: [string, string, string] = edge
    ? [gr ? PG.top : PN.top, gr ? PG.front : PN.front, g_ ? GREY : PN.right]
    : [g_ ? GREY : PN.top, gr ? PG.front : PN.front, g_ ? GREY : PN.right];
  const nb: P3S3[] = edge ? [[-1 - d, 0, 0], [1 + d, 0, 0]] : [[0, 1 + d, 0], [1 + d, 0, 0], [0, 0, 1 + d]];
  const g = edge ? { ...GZ, ox: GZ.ox + 90, oy: GZ.oy - 90 } : GZ;
  const items: [P3, boolean][] = [...nb.map((p): [P3, boolean] => [p, false]), [[0, 0, 0], true]];
  items.sort((a, b) => a[0][0] - a[0][1] + a[0][2] - (b[0][0] - b[0][1] + b[0][2]));
  return (
    <Svg style={{ opacity: ease(f, start, 10) }}>
      {items.map(([p, main], i) => <Unit key={i} g={g} p={p} pals={main ? pals : P3S(PN)} opacity={main ? 1 : 0.5} />)}
    </Svg>
  );
};
type P3S3 = P3;
/** The six faces as tiles: `show` showing, the rest hidden. */
const Six: React.FC<{ x: number; y: number; show: number; showAt: number; hideAt: number }> = ({ x, y, show, showAt, hideAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {Array.from({ length: 6 }, (_, i) => {
        const shown = i < show;
        const s = shown ? showAt + i * 3 : hideAt + (i - show) * 3;
        return <div key={i} style={{ width: 100, height: 100, boxSizing: 'border-box', borderRadius: 14, border: `5px solid ${f >= s ? (shown ? OK : '#8a91a3') : '#d5d9e4'}`, background: f >= s ? (shown ? PG.front : GREY) : '#fff' }} />;
      })}
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const e = 0.3 * ease(f, wf(scene, 0, 'small'), 30);
  const gone = 1 - ease(f, wf(scene, 1, 'frame'), 18);
  const gm = 0.75 * ease(f, wf(scene, 1, 'middle'), 10) * gone;
  const gc = 0.75 * ease(f, wf(scene, 1, 'center'), 10) * gone;
  const X = 860;
  return (
    <>
      <Win from={0} to={L(3)}>
        <Exploded e={e} ghost={gm} ghostC={gc} cornerAt={wf(scene, 2, 'eight')} edgeAt={wf(scene, 2, 'two')} />
      </Win>
      <Win from={0} to={L(1)}>
        <Chip x={1000} y={300} start={wf(scene, 0, 'small')} color={VIO} soft size={56}>the small cubes left</Chip>
        <Label x={1000} y={440} start={wf(scene, 0, 'count', 0)} size={56}>count the faces each one shows</Label>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Chip x={1000} y={260} start={wf(scene, 1, 'middle')} color={RED} soft size={52}>face middles: gone</Chip>
        <Chip x={1000} y={380} start={wf(scene, 1, 'center')} color={RED} soft size={52}>center: gone</Chip>
        <Label x={1000} y={520} start={wf(scene, 1, 'frame')} size={60} weight={900}>a frame along the edges</Label>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Chip x={1000} y={270} start={wf(scene, 2, 'eight')} color={OK} size={60}>8 corner cubes</Chip>
        <Label x={1000} y={400} start={wf(scene, 2, 'twelve')} size={56} color={VIO}>12 edges, 2 more on each</Label>
        <EqSplit x={1000} y={520} parts={[[T`12 \times`, wf(scene, 2, 'twelve')], [T`2 =`, wf(scene, 2, 'two')], [T`24`, wf(scene, 2, 'twenty-four')]]} />
      </Win>
      <Win from={L(3)} to={L(5)}>
        <Zoom edge={false} start={L(3)} pullAt={wf(scene, 3, 'glued')} greyAt={wf(scene, 3, 'glued')} greenAt={wf(scene, 3, 'so')} />
        <Label x={X + 80} y={200} start={L(3)} size={60} weight={900}>a corner cube: 6 faces</Label>
        <Six x={X + 80} y={300} show={3} showAt={wf(scene, 3, 'so')} hideAt={wf(scene, 3, 'hidden')} />
        <Label x={X + 80} y={430} start={wf(scene, 3, 'hidden')} end={L(4)} size={52}>3 glued<span style={{ opacity: ease(f, wf(scene, 3, 'so'), 8) }}>, 3 showing</span></Label>
      </Win>
      <EqSplit x={X + 80} y={560} parts={[[T`8 \times`, wf(scene, 4, 'eight')], [T`3 =`, wf(scene, 4, 'three')], [T`24`, wf(scene, 4, 'twenty-four')]]} lastColor={OK} end={L(5) + 40} />
      <Win from={L(5)} to={L(7)}>
        <Zoom edge start={L(5)} pullAt={wf(scene, 5, 'glued')} greyAt={wf(scene, 5, 'glued')} greenAt={wf(scene, 5, 'so')} />
        <Label x={X + 80} y={200} start={L(5)} size={60} weight={900}>an edge cube: 6 faces</Label>
        <Six x={X + 80} y={300} show={4} showAt={wf(scene, 5, 'so')} hideAt={wf(scene, 5, 'hidden')} />
        <Label x={X + 80} y={430} start={wf(scene, 5, 'hidden')} end={L(6)} size={52}>2 glued<span style={{ opacity: ease(f, wf(scene, 5, 'so'), 8) }}>, 4 showing</span></Label>
      </Win>
      <EqSplit x={X + 80} y={560} parts={[[T`24 \times`, wf(scene, 6, 'twenty-four')], [T`4 =`, wf(scene, 6, 'four')], [T`96`, wf(scene, 6, 'ninety-six')]]} lastColor={VIO} end={L(7) + 40} />
      <Win from={L(7)} to={INF}>
        <Exploded e={0.3} ghost={0} ghostC={0} cornerAt={0} edgeAt={0} />
        <EqSplit x={1000} y={260} size={66} parts={[[T`24 +`, wf(scene, 7, 'twenty-four')], [T`96 =`, wf(scene, 7, 'ninety-six')], [T`120`, wf(scene, 7, 'one')]]} lastColor={OK} />
        <Chip x={1000} y={400} start={wf(scene, 7, 'same')} color={OK} size={64}>Same answer!</Chip>
        <Label x={1000} y={560} start={wf(scene, 8, 'when', 0, 0, 1)} size={56} weight={900} color={VIO} w={820}>Few kinds of small cubes → count cube by cube</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const GR: G = { n: 4, u: 52, ox: 130, oy: 672 };
const TrapCard: React.FC<{ s: number; e: number; head: string; hs: number; children?: React.ReactNode }> = ({ s, e, head, hs, children }) => (
  <>
    <Card x={60} y={238} w={1800} h={594} start={s} end={e} />
    <Chip x={100} y={254} start={hs} end={e} color={RED} size={58}>{head}</Chip>
    {children}
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const RX = 760;
  const focus = f < L(1) ? 0 : f < L(2) ? 1 : f < L(4) ? 3 : 4;
  const inner = wf(scene, 6, 'two');
  return (
    <>
      <ChoiceRow x={100} y={126} size={48} start={0} focus={focus} greenAt={0} />
      <TrapCard s={0} e={L(1)} head="A  72" hs={wf(scene, 0, 'seventy-two')}>
        <Win from={0} to={L(1)}>
          <Cube g={GR} id="ta" green={0.9} />
          <Label x={RX} y={400} start={wf(scene, 0, 'only')} size={56}>only the outside</Label>
          <Label x={RX} y={500} start={wf(scene, 0, 'leaves')} size={56} color={RED}>all the walls inside are missing</Label>
        </Win>
      </TrapCard>
      <TrapCard s={L(1)} e={L(2)} head="B  96" hs={wf(scene, 1, 'ninety-six')}>
        <Win from={L(1)} to={L(2)}>
          <Cube g={GR} id="tb" fo={0} ro={0} to={0} />
          <Label x={RX} y={380} start={wf(scene, 1, 'plain')} size={56}>the plain cube</Label>
          <Label x={RX} y={480} start={wf(scene, 1, 'ignores')} size={56} color={RED}>ignores the holes:</Label>
          <Label x={RX} y={580} start={wf(scene, 1, 'openings')} size={52} color={C.muted}>the openings and the tunnel walls</Label>
        </Win>
      </TrapCard>
      <TrapCard s={L(2)} e={L(4)} head="D  144" hs={wf(scene, 2, 'one')}>
        <Win from={L(2)} to={L(4)}>
          <Cube g={GR} id="td" red={ease(f, wf(scene, 2, 'never'), 10)} />
          <Label x={RX} y={350} start={wf(scene, 2, 'added')} size={54}>tunnel walls added,</Label>
          <Label x={RX} y={430} start={wf(scene, 2, 'never')} size={54} color={RED}>openings never taken away</Label>
          <EqSplit x={RX} y={540} parts={[[T`96 +`, wf(scene, 3, 'ninety-six')], [T`48 =`, wf(scene, 3, 'forty-eight')], [T`144`, wf(scene, 3, 'one')]]} color={RED} />
          <Label x={RX} y={680} start={wf(scene, 3, 'twenty-four')} size={54} color={RED}>24 squares at the openings are gone</Label>
        </Win>
      </TrapCard>
      <TrapCard s={L(4)} e={INF} head="E  168" hs={wf(scene, 4, 'one')}>
        <Win from={L(4)} to={INF}>
          <XRay g={GR} items={[
            { b: [1, 3, 1, 3, 0, 4], color: VIO, a: 0.4, start: wf(scene, 4, 'every') },
            { b: [0, 4, 1, 3, 1, 3], color: VIO, a: 0.4, start: wf(scene, 4, 'every', 0, 8) },
            { b: [1, 3, 0, 4, 1, 3], color: VIO, a: 0.4, start: wf(scene, 4, 'every', 0, 16) },
            { b: ROOM4, color: RED, a: 0.25 + 0.7 * bump(f, inner, 40), start: wf(scene, 6, 'middle') },
          ]} />
          <Label x={RX} y={270} start={wf(scene, 4, 'walls')} end={L(5)} size={54} color={RED}>walls all the way through?</Label>
          <EqSplit x={RX} y={350} parts={[[T`4 \times`, wf(scene, 5, 'four')], [T`8 =`, wf(scene, 5, 'eight')], [T`32`, wf(scene, 5, 'thirty-two')]]} />
          <EqSplit x={RX} y={460} parts={[[T`3 \times 32 =`, wf(scene, 5, 'three')], [T`96`, wf(scene, 5, 'ninety-six')]]} />
          <EqSplit x={RX} y={570} parts={[[T`72 + 96 =`, wf(scene, 5, 'plus')], [T`168`, wf(scene, 5, 'one')]]} color={RED} />
          <EqSplit x={RX} y={690} size={56} parts={[[T`2 \times 8 =`, wf(scene, 6, 'sixteen')], [T`16`, wf(scene, 6, 'sixteen')]]} />
          <Label x={RX + 360} y={695} start={wf(scene, 6, 'forty-eight')} size={52} color={RED}>3 × 16 = 48 too many</Label>
        </Win>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const G5: G = { n: 5, u: 60, ox: 200, oy: 610 };
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={1000} y={200} start={0} color={GRN} size={60}>Your turn!</Chip>
      <Cube g={G5} id="v5" nLab={wf(scene, 0, 'five')} red={bump(f, wf(scene, 1, 'hole'), 50)} />
      <Label x={1000} y={330} start={wf(scene, 0, 'five')} size={72} weight={900}>5 × 5 × 5 cube</Label>
      <Label x={1000} y={440} start={wf(scene, 1, 'middle')} size={54} color={VIO} w={760}>middle square: a hole, straight through</Label>
      <Chip x={1000} y={615} start={wf(scene, 1, "what's")} color={VIO} size={64}>Surface area?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={900} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Cube g={{ ...G5, ox: 180 }} id="p5" nLab={0} />
    <Label x={900} y={280} start={0} size={60} weight={900}>5 × 5 × 5 cube</Label>
    <Label x={900} y={380} start={0} size={52} color={VIO} w={530}>middle square of each face: a hole, straight through</Label>
    <Label x={900} y={610} start={0} size={60} weight={900} color={VIO}>Surface area?</Label>
    <Countdown scene={scene} seconds={5} x={1660} y={500} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const rv = wf(scene, 4, 'one');
  const end = lineEnd(scene, 4);
  const x = ease(f, L(1), 14);
  const ROOM5: B6 = [2, 3, 2, 3, 2, 3];
  const all = wf(scene, 2, 'six');
  return (
    <>
      <Cube g={G5} id="va" fade={1 - x} red={bump(f, wf(scene, 0, 'openings'), 60)} />
      <XRay g={G5} fade={x} items={armItems(5, (k) => (k === 'front' ? L(1) : k === 'right' ? wf(scene, 1, 'each') : all), 0.65, { wire: ROOM5, color: AMB, start: wf(scene, 1, 'middle') })} />
      <Win from={0} to={L(1)}>
        <EqSplit x={1000} y={280} parts={[[T`6 \times`, wf(scene, 0, 'six')], [T`25 =`, wf(scene, 0, 'twenty-five')], [T`150`, wf(scene, 0, 'one')]]} />
      </Win>
      <EqSplit x={1000} y={440} parts={[[T`150 -`, wf(scene, 0, 'take')], [T`6 =`, wf(scene, 0, 'six', 0, 0, 1)], [T`144`, wf(scene, 0, 'one', 0, 0, 2)]]} lastColor={OK} end={L(1) + 35} />
      <Win from={L(1)} to={L(2)}>
        <Label x={1000} y={240} start={wf(scene, 1, 'five')} size={56}>one tunnel: 5 deep</Label>
        <Cut x={1000} y={370} px={168} segs={[2, 1]} armAt={wf(scene, 1, 'five')} roomAt={wf(scene, 1, 'room')} endAt={wf(scene, 1, 'two')} />
        <Chip x={1000} y={560} start={wf(scene, 1, 'two')} color={VIO} soft size={54}>each arm: 2 units long</Chip>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Label x={1000} y={220} start={wf(scene, 2, 'four')} size={56}>4 squares of wall per unit</Label>
        <EqSplit x={1000} y={340} parts={[[T`2 \times`, wf(scene, 2, 'each')], [T`4 =`, wf(scene, 2, 'arm')], [T`8`, wf(scene, 2, 'eight')]]} />
      </Win>
      <EqSplit x={1000} y={500} parts={[[T`6 \times`, all], [T`8 =`, wf(scene, 2, 'have')], [T`48`, wf(scene, 2, 'forty-eight')]]} lastColor={VIO} end={L(3) + 35} />
      <Win from={L(3)} to={INF}>
        <Chip x={1000} y={230} start={wf(scene, 3, 'open')} color={AMB} soft size={56}>the room: all 6 sides open</Chip>
        <EqSplit x={1000} y={390} size={66} parts={[[T`144 +`, wf(scene, 3, 'one')], [T`48 =`, wf(scene, 3, 'forty-eight')], [f >= rv ? <span key="a" style={{ color: OK, fontWeight: 900, fontSize: 66 }}>192</span> : <span key="q" style={{ color: C.muted }}>?</span>, f >= rv ? rv : wf(scene, 3, 'is', 0, 0, 1)]]} />
      </Win>
      {f >= rv && (
        <div style={{ position: 'absolute', left: 1140, top: 530, width: 300, height: 300, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, rv)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>192</div>
      )}
      <Confetti x={1290} y={680} start={rv} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const gm: G = { n: 4, u: 65, ox: 1200, oy: 580 };
  return (
    <>
      <Win from={0} to={L2}>
        <XRay g={gm} items={[...armItems(4, () => 0, 0.3), { wire: ROOM4, color: AMB, start: wf(scene, 0, 'where') }]} />
        <Label x={100} y={200} start={wf(scene, 0, 'holes')} size={66} weight={900}>The big idea</Label>
        <Label x={100} y={340} start={wf(scene, 0, 'take')} size={58} color={GRN}>Outside: − openings</Label>
        <Label x={100} y={450} start={wf(scene, 0, 'add')} size={58} color={VIO}>Inside: + walls,</Label>
        <Label x={100} y={540} start={wf(scene, 0, 'up')} size={58} color={VIO}>up to the crossing</Label>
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

// YouTube thumbnail (`<slug>-thumb`): the cube with all three visible openings. No areas, no answer.
const GTH: G = { n: 4, u: 66, ox: 690, oy: 505 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Count', 'Every', <span key="u" style={{ color: RED }}>Wall?</span>]}>
    <Cube g={GTH} id="th" W={1280} H={720}>
      <SText x={mkI(GTH)(2, 0, 0)[0] - 30} y={mkI(GTH)(2, 0, 0)[1] + 44} t="4" start={-30} size={60} />
      <SText x={mkI(GTH)(2, 0, 1)[0]} y={mkI(GTH)(2, 0, 1)[1] + 34} t="2" start={-30} size={56} color={VIO} />
    </Cube>
  </ThumbFrame>
);

export type { Scene };
void clamp;
