import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-tetrahedron-ant-detour';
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
const BG = C.bg;
type P2 = [number, number];

// ---------- word timing (words.json: frame of each spoken word relative to its line) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken occurrence of `word` in line i. */
const wn = (s: Scene, i: number, word: string, nth = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, fr] of ws) {
    if (w === word) {
      if (seen++ === nth) return s.lines[i].from + fr;
    }
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const lf = (s: Scene, i: number) => s.lines[i].from;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const pulse = (f: number, start: number, len = 36) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / len)));

const gc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
void gc;
void vc;

// ---------- HTML building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = INK, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string, number];
/** Parts of one row on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const Rows: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number; center?: boolean }> = ({
  x, y, parts, size = 56, color = INK, lastColor, end = INF, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: center ? 'translateX(-50%)' : undefined, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; anchor?: 'l' | 'c' | 'r'; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, anchor = 'c', w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const tx = anchor === 'c' ? '-50%' : anchor === 'r' ? '-100%' : '0';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translate(${tx}, -50%)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.15, fontSize: size, fontWeight: weight, color, textAlign: anchor === 'c' ? 'center' : anchor === 'r' ? 'right' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), textShadow: `0 0 6px ${BG}, 0 0 6px ${BG}, 0 0 10px ${BG}` }}>
      {children}
    </div>
  );
};

/** KaTeX label centred (or anchored) on a point, with a halo so lines behind it don't hurt. */
const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; anchor?: 'l' | 'c' | 'r'; pill?: boolean }> = ({
  x, y, start, end = INF, tex, size = 52, color = INK, anchor = 'c', pill = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const tx = anchor === 'c' ? '-50%' : anchor === 'r' ? '-100%' : '0';
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${tx}, -50%)`, whiteSpace: 'nowrap', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), textShadow: `0 0 6px ${BG}, 0 0 6px ${BG}, 0 0 10px ${BG}`, ...(pill ? { background: 'rgba(246,247,251,0.92)', padding: '4px 14px', borderRadius: 14 } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A point label on the net: italic letter plus coordinate parts that appear as they are said. */
const PL: React.FC<{ x: number; y: number; letter: string; anchor?: 'l' | 'c' | 'r'; parts?: Part[]; sub?: string; subStart?: number; color?: string; start?: number; op?: number }> = ({
  x, y, letter, anchor = 'c', parts = [], sub, subStart = 0, color = INK, start = 0, op = 1,
}) => {
  const f = useCurrentFrame();
  const tx = anchor === 'c' ? '-50%' : anchor === 'r' ? '-100%' : '0';
  const o = ease(f, start, 8) * op;
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${tx}, -50%)`, whiteSpace: 'nowrap', opacity: o, textShadow: `0 0 6px ${BG}, 0 0 6px ${BG}, 0 0 10px ${BG}` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <span style={{ fontSize: 56, fontWeight: 900, fontStyle: 'italic', color }}>{letter}</span>
        {parts.map(([t, s], i) => (
          <span key={i} style={{ opacity: ease(f, s, 8), marginLeft: i === 0 ? 0 : -6 }}>
            <Tex tex={t} size={50} color={INK} />
          </span>
        ))}
      </div>
      {sub && <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, textAlign: 'center', opacity: ease(f, subStart, 10) }}>{sub}</div>}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-4deg)', transformOrigin: '0 50%' }} />;
};

// ---------- SVG building blocks (screen coordinates) ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
    {children}
  </svg>
);
const win = (f: number, start: number, end: number) => (f < start ? 0 : ease(f, start, 10) * (1 - ease(f, end - 7, 7)));

const Seg: React.FC<{ a: P2; b: P2; start?: number; dur?: number; end?: number; color?: string; sw?: number; dash?: string; op?: number }> = ({
  a, b, start = 0, dur = 14, end = INF, color = INK, sw = 5, dash, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const t = ease(f, start, dur);
  return (
    <line x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], t)} y2={lerp(a[1], b[1], t)} stroke={color} strokeWidth={sw} strokeDasharray={dash} strokeLinecap="round" opacity={op * (1 - ease(f, end - 7, 7))} />
  );
};
const Poly: React.FC<{ pts: P2[]; fill?: string; stroke?: string; sw?: number; dash?: string; start?: number; end?: number }> = ({ pts, fill = 'none', stroke = 'none', sw = 4, dash, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0.001) return null;
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} stroke={stroke} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" opacity={o} />;
};
const Dot: React.FC<{ p: P2; r?: number; color: string; start?: number; end?: number; pl?: number }> = ({ p, r = 12, color, start = 0, end = INF, pl }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = pl === undefined ? 0 : pulse(f, pl, 30);
  const s = pop(f, start);
  return (
    <>
      {k > 0 && <circle cx={p[0]} cy={p[1]} r={r + 6 + 22 * k} fill="none" stroke={color} strokeWidth={5} opacity={0.8 * (1 - k * 0.4)} />}
      <circle cx={p[0]} cy={p[1]} r={r * s * (1 + 0.5 * k)} fill={color} stroke="#fff" strokeWidth={3} />
    </>
  );
};
const Tx: React.FC<{ p: P2; size?: number; color?: string; start?: number; end?: number; op?: number; italic?: boolean; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({
  p, size = 52, color = INK, start = 0, end = INF, op = 1, italic = false, anchor = 'middle', children,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * op;
  if (o <= 0.001) return null;
  return (
    <text x={p[0]} y={p[1]} fontSize={size} fontWeight={900} fontStyle={italic ? 'italic' : 'normal'} fill={color} textAnchor={anchor} dominantBaseline="central" opacity={o} stroke={BG} strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">
      {children}
    </text>
  );
};
const arcPath = (c: P2, r: number, a0: number, a1: number) => {
  const pt = (a: number) => [c[0] + r * Math.cos((a * Math.PI) / 180), c[1] - r * Math.sin((a * Math.PI) / 180)];
  const [x0, y0] = pt(a0);
  const [x1, y1] = pt(a1);
  return `M ${x0} ${y0} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 0 ${x1} ${y1}`;
};
const Arc: React.FC<{ c: P2; r: number; a0: number; a1: number; color?: string; sw?: number; start: number; end?: number; dur?: number }> = ({ c, r, a0, a1, color = VIO, sw = 7, start, end = INF, dur = 16 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <path d={arcPath(c, r, a0, a1)} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, start, dur)} opacity={1 - ease(f, end - 7, 7)} />;
};
const RightMark: React.FC<{ v: P2; u: P2; w: P2; size?: number; color?: string; start: number; end?: number }> = ({ v, u, w, size = 26, color = INK, start, end = INF }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0.001) return null;
  const nu = Math.hypot(u[0], u[1]);
  const nw = Math.hypot(w[0], w[1]);
  const a: P2 = [v[0] + (u[0] / nu) * size, v[1] + (u[1] / nu) * size];
  const b: P2 = [v[0] + (w[0] / nw) * size, v[1] + (w[1] / nw) * size];
  const c: P2 = [a[0] + b[0] - v[0], a[1] + b[1] - v[1]];
  return <polyline points={`${a.join(',')} ${c.join(',')} ${b.join(',')}`} fill="none" stroke={color} strokeWidth={4} opacity={o} />;
};
const Arrow: React.FC<{ a: P2; b: P2; color?: string; start: number; sw?: number }> = ({ a, b, color = INK, start, sw = 5 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const t = ease(f, start, 14);
  const e: P2 = [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const hd = (s: number): P2 => [e[0] - 22 * Math.cos(ang + s), e[1] - 22 * Math.sin(ang + s)];
  return (
    <g stroke={color} strokeWidth={sw} strokeLinecap="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} />
      <polyline points={`${hd(0.45).join(',')} ${e.join(',')} ${hd(-0.45).join(',')}`} />
    </g>
  );
};

const Ant: React.FC<{ p: P2; s?: number; op?: number }> = ({ p, s = 1, op = 1 }) => (
  <g transform={`translate(${p[0]} ${p[1] - 26 * s}) scale(${s})`} opacity={op}>
    <g stroke={INK} strokeWidth={4} strokeLinecap="round">
      <line x1={-12} y1={4} x2={-26} y2={16} />
      <line x1={0} y1={6} x2={0} y2={22} />
      <line x1={12} y1={4} x2={26} y2={16} />
      <line x1={-12} y1={-6} x2={-26} y2={-16} />
      <line x1={0} y1={-8} x2={0} y2={-22} />
      <line x1={12} y1={-6} x2={26} y2={-16} />
    </g>
    <ellipse cx={-14} cy={0} rx={12} ry={9} fill={INK} />
    <ellipse cx={4} cy={0} rx={10} ry={8} fill={INK} />
    <circle cx={20} cy={0} r={8} fill={INK} />
    <circle cx={23} cy={-3} r={2.4} fill="#fff" />
  </g>
);

// ---------- Figure 1: the 3D tetrahedron (drawing is off-scale on purpose) ----------
const F1: Record<string, P2> = { A: [600, 780], B: [1320, 760], C: [930, 560], D: [1010, 230] };
const M1: P2 = [960, 770];
const G1: P2 = [846.7, 523.3];
const N1: P2 = [805, 505];
const ROUTE: P2[] = [M1, [1125, 660], [970, 395], G1];
type Place = { s: number; cx: number; cy: number };
const mp = (pl: Place) => (p: P2): P2 => [pl.cx + (p[0] - 960) * pl.s, pl.cy + (p[1] - 505) * pl.s];
const PL_INTRO: Place = { s: 0.92, cx: 960, cy: 470 };
const PL_Q: Place = { s: 0.72, cx: 395, cy: 470 };
const PL_ASK: Place = { s: 0.55, cx: 450, cy: 290 };
const PL_PAUSE: Place = { s: 0.38, cx: 1590, cy: 198 };
const LOFF: Record<string, P2> = { A: [-46, 8], B: [48, 0], C: [0, 62], D: [0, -50], M: [0, 62], G: [-52, 28], N: [-50, 0] };
const FACE_FILL = { abc: 'rgba(12,194,129,0.16)', bcd: 'rgba(138,145,160,0.22)', acd: 'rgba(123,97,255,0.16)' };
const FACE_GLOW = { abc: 'rgba(12,194,129,0.5)', bcd: 'rgba(138,145,160,0.6)', acd: 'rgba(123,97,255,0.5)' };

type Tint = { abc?: number; bcd?: number; acd?: number };
const Tet: React.FC<{
  pl: Place; letters?: string[]; route?: boolean; ant?: boolean; dots?: string[]; dotPulse?: Record<string, number>; faces?: Tint;
  edgeG?: [string, number, number?][]; d12?: boolean; nTag?: number; op?: number; end?: number; loff?: Record<string, P2>;
}> = ({ pl, letters = [], route = false, ant = false, dots = [], dotPulse = {}, faces = {}, edgeG = [], d12 = false, nTag, op = 1, end = INF, loff = {} }) => {
  const f = useCurrentFrame();
  const m = mp(pl);
  const P = { A: m(F1.A), B: m(F1.B), C: m(F1.C), D: m(F1.D), M: m(M1), G: m(G1), N: m(N1) } as Record<string, P2>;
  const edge = (e: string): [P2, P2] => [P[e[0]], P[e[1]]];
  const glow = (key: 'abc' | 'bcd' | 'acd') => (faces[key] === undefined ? 0 : pulse(f, faces[key] as number, 40));
  const tri = (a: string, b: string, c: string, key: 'abc' | 'bcd' | 'acd') => (
    <>
      <polygon points={[P[a], P[b], P[c]].map((p) => p.join(',')).join(' ')} fill={FACE_FILL[key]} />
      {glow(key) > 0 && <polygon points={[P[a], P[b], P[c]].map((p) => p.join(',')).join(' ')} fill={FACE_GLOW[key]} opacity={glow(key)} />}
    </>
  );
  const rp = ROUTE.map((p) => m(p));
  const o = op * (1 - ease(f, end - 8, 8));
  return (
    <g opacity={o}>
      {tri('A', 'B', 'C', 'abc')}
      {tri('B', 'C', 'D', 'bcd')}
      {tri('A', 'C', 'D', 'acd')}
      {edgeG.map(([e, s, len = 44], i) => {
        const [a, b] = edge(e);
        const k = pulse(f, s, len);
        return k > 0 ? <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={AMB} strokeWidth={8 + 18 * k} strokeLinecap="round" opacity={0.9 * k} /> : null;
      })}
      {['AB', 'BD', 'AD', 'CA', 'CB', 'CD'].map((e) => {
        const [a, b] = edge(e);
        return <line key={e} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#333" strokeWidth={5} strokeLinecap="round" />;
      })}
      {route && (
        <g>
          <polyline points={rp.map((p) => p.join(',')).join(' ')} fill="none" stroke={GRN} strokeWidth={8} strokeDasharray="16 14" strokeLinecap="round" strokeLinejoin="round" />
          <Tx p={[(rp[1][0] + rp[2][0]) / 2 + 40, (rp[1][1] + rp[2][1]) / 2]} size={64} color={GRN}>?</Tx>
        </g>
      )}
      {dots.map((k) => {
        const st = k === 'N' ? (nTag ?? 0) : 0;
        return <Dot key={k} p={P[k]} r={13} color={k === 'N' ? AMB : INK} start={st} pl={dotPulse[k]} />;
      })}
      {letters.map((k) => (
        <Tx key={k} p={[P[k][0] + (loff[k] ?? LOFF[k])[0], P[k][1] + (loff[k] ?? LOFF[k])[1]]} italic color={k === 'C' ? VIO : INK}>
          {k}
        </Tx>
      ))}
      {d12 && <Tx p={[lerp(P.A[0], P.B[0], 0.2), lerp(P.A[1], P.B[1], 0.2) + 56]} size={56} color={INK}>12</Tx>}
      {nTag !== undefined && (
        <Tx p={[P.N[0] - 150, P.N[1] - 2]} size={52} color={AMB} start={nTag + 6}>
          finish
        </Tx>
      )}
      {ant && <Ant p={P.M} s={Math.max(0.75, pl.s * 1.1)} />}
    </g>
  );
};

// ---------- Figure 2: the net (to scale), plus the fan animation from Figure 1 ----------
const R3 = Math.sqrt(3);
const NC: P2 = [740, 520];
const K = 30;
const nt = (u: number, v: number): P2 => [NC[0] + K * u, NC[1] - K * v];
const NET: Record<string, P2> = { C: nt(0, 0), A: nt(12, 0), B: nt(6, 6 * R3), D: nt(-6, 6 * R3), A2: nt(-12, 0) };
const NM = nt(9, 3 * R3);
const NG = nt(-6, 2 * R3);
const NN = nt(-9, 3 * R3);
const NP = nt(18 / 7, (18 * R3) / 7);
const NQ = nt(-2.25, 2.25 * R3);
const PX = 1250; // right-hand panel for rows

const fanPts = (f: number, start: number, pl: Place, dur = 36, gap = 1): Record<string, P2> => {
  const m = mp(pl);
  const src: Record<string, P2> = { C: m(F1.C), A: m(F1.A), B: m(F1.B), D: m(F1.D), A2: m(F1.A) };
  const st: Record<string, number> = { C: 0, A: 0, B: 6 * gap, D: 12 * gap, A2: 20 * gap };
  const out: Record<string, P2> = {};
  for (const k of Object.keys(NET)) {
    const t = ease(f, start + st[k], dur);
    out[k] = [lerp(src[k][0], NET[k][0], t), lerp(src[k][1], NET[k][1], t)];
  }
  return out;
};

/** Three faces + edges for any state between Figure 1 (t = 0) and the net. `fold`: CB and CD drawn as folds. */
const NetBase: React.FC<{ pts?: Record<string, P2>; fold?: boolean; op?: number; glow?: Tint; hot?: [string, string, number, number][] }> = ({ pts = NET, fold = true, op = 1, glow = {}, hot = [] }) => {
  const f = useCurrentFrame();
  const q = (a: string, b: string, c: string) => [pts[a], pts[b], pts[c]].map((p) => p.join(',')).join(' ');
  const solid: [string, string][] = [['A', 'B'], ['B', 'D'], ['D', 'A2'], ['C', 'A'], ['C', 'A2']];
  const folds: [string, string][] = [['C', 'B'], ['C', 'D']];
  const g = (k: 'abc' | 'bcd' | 'acd') => (glow[k] === undefined ? 0 : pulse(f, glow[k] as number, 40));
  return (
    <g opacity={op}>
      <polygon points={q('C', 'A', 'B')} fill={FACE_FILL.abc} />
      <polygon points={q('C', 'B', 'D')} fill={FACE_FILL.bcd} />
      <polygon points={q('C', 'D', 'A2')} fill={FACE_FILL.acd} />
      {g('abc') > 0 && <polygon points={q('C', 'A', 'B')} fill={FACE_GLOW.abc} opacity={g('abc')} />}
      {g('bcd') > 0 && <polygon points={q('C', 'B', 'D')} fill={FACE_GLOW.bcd} opacity={g('bcd')} />}
      {g('acd') > 0 && <polygon points={q('C', 'D', 'A2')} fill={FACE_GLOW.acd} opacity={g('acd')} />}
      {hot.map(([a, b, s, e], i) => {
        const o = win(f, s, e);
        return o > 0.001 ? <line key={i} x1={pts[a][0]} y1={pts[a][1]} x2={pts[b][0]} y2={pts[b][1]} stroke={AMB} strokeWidth={18} strokeLinecap="round" opacity={0.85 * o} /> : null;
      })}
      {solid.map(([a, b]) => (
        <line key={a + b} x1={pts[a][0]} y1={pts[a][1]} x2={pts[b][0]} y2={pts[b][1]} stroke="#333" strokeWidth={5} strokeLinecap="round" />
      ))}
      {folds.map(([a, b]) => (
        <line key={a + b} x1={pts[a][0]} y1={pts[a][1]} x2={pts[b][0]} y2={pts[b][1]} stroke="#333" strokeWidth={fold ? 4 : 5} strokeLinecap="round" strokeDasharray={fold ? '20 9 5 9' : undefined} />
      ))}
    </g>
  );
};

const NLOC = {
  A: { x: NET.A[0] + 48, y: NET.A[1] + 6, anchor: 'l' as const },
  B: { x: NET.B[0], y: NET.B[1] - 58, anchor: 'c' as const },
  D: { x: NET.D[0], y: NET.D[1] - 58, anchor: 'c' as const },
  C: { x: NET.C[0], y: NET.C[1] + 58, anchor: 'c' as const },
  A2: { x: NET.A2[0] - 48, y: NET.A2[1] + 6, anchor: 'r' as const },
  M: { x: NM[0] + 30, y: NM[1] - 10, anchor: 'l' as const },
  G: { x: NG[0] - 30, y: NG[1] - 2, anchor: 'r' as const },
  N: { x: NN[0] - 28, y: NN[1] - 4, anchor: 'r' as const },
};
const NetLetters: React.FC<{ from?: number; dim?: boolean; dimAt?: number; show?: string[]; children?: React.ReactNode }> = ({ from = 0, dim = false, dimAt = INF, show = ['A', 'B', 'C', 'D', 'A2', 'M', 'G'], children }) => {
  const f = useCurrentFrame();
  const d = dim ? 1 - 0.65 * ease(f, dimAt, 10) : 1;
  return (
    <>
      {show.map((k) => {
        const l = NLOC[k as keyof typeof NLOC];
        return <PL key={k} x={l.x} y={l.y} anchor={l.anchor} letter={k === 'A2' ? 'A' : k} color={k === 'C' ? VIO : INK} start={from} op={k === 'C' ? 1 : d} />;
      })}
      {children}
    </>
  );
};

// ---------- question card, choice chips ----------
const I: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontStyle: 'italic', fontWeight: 800 }}>{children}</span>;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number; m6?: number; m7?: number }> = ({
  x, y, w, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF, m6 = INF, m7 = INF,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      {mk(m1, <>Regular tetrahedron <I>ABCD</I></>)} has {mk(m2, <>edge length 12</>)}. Let <I>M</I> be the {mk(m3, <>midpoint of edge <I>AB</I></>)} and <I>G</I> be the {mk(m4, <>centroid of face <I>ACD</I></>)}. An ant walks along the surface of the tetrahedron from <I>M</I> to <I>G</I>,{' '}
      {mk(m5, <>crossing edge <I>BC</I> and then edge <I>CD</I></>)}. If the shortest such path has length {mk(m6, <I>L</I>)}, what is {mk(m7, <I>L</I>)}²?
    </div>
  );
};
const CHOICES = ['76', '84', '156', '228', '324'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : pulse(f, pulses[i], 26);
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={c} style={{ whiteSpace: 'nowrap', background: green ? OK : '#fff', color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? GRN : C.line}`, borderRadius: 18, padding: '6px 24px', fontSize: 52, fontWeight: 900, transform: `scale(${(1 + 0.12 * p) * gp})`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const QX = 760;
const QW = 1120;
const QY = 125;
const CY = 590; // chip row (right half)

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <Svg>
    <Tet pl={PL_INTRO} letters={['A', 'B', 'C', 'D', 'M', 'G']} route ant dots={['M', 'G']} d12
      faces={{ abc: wn(scene, 0, 'three'), bcd: wn(scene, 0, 'faces'), acd: wn(scene, 0, 'reach') }} edgeG={[['AC', wn(scene, 0, 'next'), 56]]} />
  </Svg>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pl: Place = { s: lerp(PL_INTRO.s, PL_Q.s, k), cx: lerp(PL_INTRO.cx, PL_Q.cx, k), cy: lerp(PL_INTRO.cy, PL_Q.cy, k) };
  const pulses = [wn(scene, 5, 'seventy-six'), wn(scene, 5, 'eighty-four'), wn(scene, 5, 'fifty-six'), wn(scene, 5, 'twenty-eight'), wn(scene, 5, 'twenty-four')];
  return (
    <>
      <Svg>
        <Tet pl={pl} letters={['A', 'B', 'C', 'D', 'M', 'G']} route ant dots={['M', 'G']} d12
          dotPulse={{ M: wn(scene, 2, 'm'), G: wn(scene, 2, 'g') }}
          edgeG={[['BC', wn(scene, 3, 'b'), 50], ['CD', wn(scene, 3, 'c', 1), 50]]} />
      </Svg>
      <QCard x={QX} y={QY} w={QW} m1={wn(scene, 1, 'regular')} m2={wn(scene, 1, 'edge')} m3={wn(scene, 2, 'midpoint')} m4={wn(scene, 2, 'centroid')} m5={wn(scene, 3, 'crossing')} m6={wn(scene, 4, 'l')} m7={wn(scene, 4, 'l', 1)} />
      <ChoiceRow x={QX} y={CY} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const MiniTri: React.FC<{ x: number; y: number; w: number; start: number; meds: [number, number, number]; gAt: number }> = ({ x, y, w, start, meds, gAt }) => {
  const f = useCurrentFrame();
  const h = w * 0.8;
  const A: P2 = [x, y + h];
  const C: P2 = [x + w, y + h];
  const D: P2 = [x + w * 0.5, y];
  const mid = (p: P2, q: P2): P2 => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const G: P2 = [(A[0] + C[0] + D[0]) / 3, (A[1] + C[1] + D[1]) / 3];
  if (f < start) return null;
  return (
    <g opacity={ease(f, start, 10)}>
      <polygon points={[A, C, D].map((p) => p.join(',')).join(' ')} fill={FACE_FILL.acd} stroke="#333" strokeWidth={5} strokeLinejoin="round" />
      <Seg a={D} b={mid(A, C)} start={meds[0]} color={VIO} sw={4} />
      <Seg a={A} b={mid(C, D)} start={meds[1]} color={VIO} sw={4} />
      <Seg a={C} b={mid(A, D)} start={meds[2]} color={VIO} sw={4} />
      <Dot p={G} r={11} color={INK} start={gAt} />
      <Tx p={[G[0] + 38, G[1] + 4]} start={gAt} italic>G</Tx>
    </g>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = lf(scene, 0);
  return (
    <>
      <Svg>
        <Tet pl={PL_ASK} letters={['A', 'B', 'C', 'D', 'M', 'G']} route ant dots={['M', 'G']}
          faces={{ abc: wn(scene, 0, 'c'), bcd: wn(scene, 0, 'd'), acd: wn(scene, 0, 'd', 1) }} />
        <MiniTri x={560} y={560} w={190} start={wn(scene, 1, 'centroid')} meds={[wn(scene, 1, 'three'), wn(scene, 1, 'medians'), wn(scene, 1, 'meet') - 8]} gAt={wn(scene, 1, 'meet')} />
      </Svg>
      <QCard x={QX} y={QY} w={QW} />
      <ChoiceRow x={QX} y={CY} />
      <Label x={40} y={575} start={wn(scene, 0, 'starts')} anchor="l" size={56} weight={700}>start: face <I>ABC</I></Label>
      <Label x={40} y={640} start={wn(scene, 0, 'crosses')} anchor="l" size={56} weight={700}>→ face <I>BCD</I></Label>
      <Label x={40} y={705} start={wn(scene, 0, 'ends')} anchor="l" size={56} weight={700}>→ end: face <I>ACD</I></Label>
      <Label x={40} y={785} start={wn(scene, 1, 'shortest')} anchor="l" size={56} weight={800} color={GRN}>find <I>L</I>,</Label>
      <Label x={262} y={785} start={wn(scene, 1, 'then')} anchor="l" size={56} weight={800} color={GRN}>then <I>L</I>²</Label>
      {f < t1 && null}
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Tet pl={PL_PAUSE} letters={['M', 'G']} route ant dots={['M', 'G']} loff={{ M: [-54, 6] }} />
    </Svg>
    <QCard x={40} y={QY} w={1240} />
    <ChoiceRow x={40} y={590} />
    <Countdown scene={scene} seconds={5} x={1600} y={610} tick={TICK} />
  </>
);

// ---------- solution 1: unfold ----------
const Unfold: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const MS = wn(scene, 0, 'unfold');
  const END = MS + 56;
  const pts = fanPts(f, MS, PL_INTRO);
  const m = mp(PL_INTRO);
  const Mp: P2 = [(pts.A[0] + pts.B[0]) / 2, (pts.A[1] + pts.B[1]) / 2];
  const Gp: P2 = [(pts.C[0] + pts.D[0] + pts.A2[0]) / 3, (pts.C[1] + pts.D[1] + pts.A2[1]) / 3];
  const c0 = wn(scene, 0, 'corner');
  const hexPts: P2[] = [NET.A, nt(6, -6 * R3), nt(-6, -6 * R3), NET.A2];
  const hs = wn(scene, 2, 'half');
  const he = wn(scene, 2, 'on');
  const sixty = [wn(scene, 1, 'sixty'), wn(scene, 1, 'degree'), wn(scene, 1, 'corner')];
  const lbl = (a: number): P2 => [NET.C[0] + 150 * Math.cos((a * Math.PI) / 180), NET.C[1] - 150 * Math.sin((a * Math.PI) / 180)];
  const lineAt = wn(scene, 1, 'straight');
  const segAt = wn(scene, 2, 'shortest');
  const fadeL = 1 - ease(f, MS, 8);
  return (
    <>
      <Svg>
        <NetBase pts={pts} fold={f > END} hot={[['A2', 'A', lineAt, lineAt + 50]]} />
        {/* Figure 1 letters, gone as soon as the fan opens */}
        {['A', 'B', 'C', 'D'].map((k) => (
          <Tx key={k} p={[m(F1[k])[0] + LOFF[k][0], m(F1[k])[1] + LOFF[k][1]]} italic color={k === 'C' ? VIO : INK} op={fadeL}>{k}</Tx>
        ))}
        <Tx p={[m(M1)[0] + LOFF.M[0], m(M1)[1] + LOFF.M[1]]} italic op={fadeL}>M</Tx>
        <Tx p={[m(G1)[0] + LOFF.G[0], m(G1)[1] + LOFF.G[1]]} italic op={fadeL}>G</Tx>
        <Poly pts={hexPts} stroke={C.muted} sw={4} dash="14 12" start={hs} end={he} />
        {f >= segAt && <line x1={Mp[0]} y1={Mp[1]} x2={lerp(Mp[0], Gp[0], ease(f, segAt, 28))} y2={lerp(Mp[1], Gp[1], ease(f, segAt, 28))} stroke={GRN} strokeWidth={9} strokeLinecap="round" />}
        <Dot p={Mp} r={13} color={INK} />
        <Dot p={Gp} r={13} color={INK} />
        <Dot p={pts.C} r={14} color={VIO} start={c0} pl={c0} />
        {[0, 60, 120].map((a, i) => (
          <Arc key={a} c={NET.C} r={90} a0={a} a1={a + 60} start={sixty[i]} end={INF} />
        ))}
        {[30, 90, 150].map((a, i) => (
          <Tx key={a} p={lbl(a)} size={52} color={VIO} start={sixty[i]}>60°</Tx>
        ))}
      </Svg>
      <NetLetters from={END} show={['A', 'B', 'C', 'D', 'A2', 'M', 'G']} />
      <Rows x={1120} y={300} size={60} parts={[[T`60^\circ + 60^\circ + 60^\circ`, wn(scene, 1, 'three')], [T`= 180^\circ`, wn(scene, 1, 'eighty')]]} lastColor={VIO} />
      <Label x={NET.C[0]} y={700} start={hs} end={he} size={52} color={C.muted}>half a regular hexagon</Label>
    </>
  );
};

// ---------- solution 1: coordinates ----------
const Coords: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, w: string, n = 0) => wn(scene, i, w, n);
  const l6 = lf(scene, 5);
  const l7 = lf(scene, 6);
  const l8 = lf(scene, 7);
  const l9 = lf(scene, 8);
  const hFoot: P2 = nt(6, 0);
  const legCorner: P2 = [NM[0], NG[1]];
  const gl = S(4, 'averages');
  return (
    <>
      <Svg>
        <line x1={150} y1={NC[1]} x2={1160} y2={NC[1]} stroke={C.line} strokeWidth={3} />
        <line x1={NC[0]} y1={140} x2={NC[0]} y2={620} stroke={C.line} strokeWidth={3} />
        <NetBase />
        {/* L1: arrows 12 */}
        <Arrow a={[NET.C[0] + 6, NC[1] + 24]} b={[NET.A[0], NC[1] + 24]} start={S(0, 'twelve')} color={GRN} />
        <Arrow a={[NET.C[0] - 6, NC[1] + 24]} b={[NET.A2[0], NC[1] + 24]} start={S(0, 'twelve', 1)} color={GRN} />
        <Dot p={NET.C} r={14} color={VIO} start={0} />
        {/* L2: height of ABC from B to CA */}
        <Seg a={NET.B} b={hFoot} start={S(1, 'height')} dur={20} color={AMB} sw={6} dash="12 10" />
        <RightMark v={hFoot} u={[1, 0]} w={[0, -1]} start={S(1, 'height') + 18} end={lf(scene, 2)} color={AMB} />
        {/* L4: halfway marks on AB */}
        <Seg a={[NM[0] - 18, NM[1] - 10]} b={[NM[0] + 18, NM[1] + 10]} start={S(3, 'halfway')} dur={8} color={RED} sw={6} />
        {/* L5: lines from G to C, D, A2 */}
        <Seg a={NG} b={NET.C} start={S(4, 'c')} dur={14} color={C.muted} sw={4} dash="8 8" end={l6} />
        <Seg a={NG} b={NET.D} start={S(4, 'd')} dur={14} color={C.muted} sw={4} dash="8 8" end={l6} />
        <Seg a={NG} b={NET.A2} start={S(4, 'second')} dur={14} color={C.muted} sw={4} dash="8 8" end={l6} />
        {/* the straight path */}
        <Seg a={NM} b={NG} start={0} dur={1} color={GRN} sw={9} />
        <Dot p={NM} r={13} color={INK} />
        <Dot p={NG} r={13} color={INK} />
        <Seg a={[400, 462]} b={NG} start={S(4, 'negative')} dur={10} color={C.muted} sw={3} />
        {/* L6: legs */}
        <Seg a={NG} b={legCorner} start={S(5, 'across')} dur={26} color={AMB} sw={7} end={l7} />
        <Seg a={legCorner} b={NM} start={S(5, 'up')} dur={16} color={AMB} sw={7} end={l7} />
        <RightMark v={legCorner} u={[-1, 0]} w={[0, -1]} start={S(5, 'up')} end={l7} color={AMB} size={22} />
        {/* L9: P and Q */}
        <Dot p={NP} r={14} color={VIO} start={S(8, 'c')} pl={S(8, 'c')} />
        <Dot p={NQ} r={14} color={VIO} start={S(8, 'd')} pl={S(8, 'd')} />
      </Svg>
      <PL x={NLOC.A.x} y={NLOC.A.y} anchor="l" letter="A" start={S(0, 'corner')} />
      <PL x={NLOC.A2.x} y={NLOC.A2.y - 6} anchor="r" letter="A" start={S(0, 'second')} sub="(copy)" subStart={S(0, 'second')} />
      <PL x={NLOC.C.x} y={NLOC.C.y} letter="C" color={VIO} parts={[[T`(0,\ 0)`, S(0, 'origin')]]} />
      <PL x={NLOC.B.x} y={NLOC.B.y} letter="B" start={0} parts={[[T`(6,`, S(2, 'six')], [T`6\sqrt3)`, S(2, 'six', 1)]]} />
      <PL x={NLOC.D.x} y={NLOC.D.y} letter="D" start={0} parts={[[T`(-6,`, S(2, 'negative')], [T`6\sqrt3)`, S(2, 'six', 3)]]} />
      <PL x={NLOC.M.x} y={NLOC.M.y - 28} anchor="l" letter="M" parts={[[T`(9,`, S(3, 'nine')], [T`3\sqrt3)`, S(3, 'three')]]} />
      <PL x={NLOC.G.x} y={NLOC.G.y} anchor="r" letter="G" />
      <TexAt x={395} y={470} anchor="r" start={S(4, 'negative')} tex={T`(-6,\ 2\sqrt3)`} size={50} />
      <TexAt x={NLOC.A.x + 50} y={610} start={S(0, 'zero')} end={l6} tex={T`(12,\ 0)`} size={50} />
      <TexAt x={NLOC.A2.x} y={610} anchor="r" start={S(0, 'negative')} tex={T`(-12,\ 0)`} size={50} />
      <Label x={NET.A[0] - 70} y={NC[1] + 78} start={S(0, 'twelve')} size={52} color={GRN}>12</Label>
      <Label x={NET.A2[0] + 70} y={NC[1] + 78} start={S(0, 'twelve', 1)} size={52} color={GRN}>12</Label>
      <Rows x={PX} y={150} size={60} parts={[[T`\text{height} = 6\sqrt3`, S(1, 'six')]]} end={l6} />
      <Label x={NET.B[0] + 16} y={NC[1] - 60} start={S(1, 'six')} end={lf(scene, 2)} size={52} color={AMB} anchor="l">6√3</Label>
      <Label x={640} y={NG[1] + 44} start={S(5, 'fifteen')} end={l7} size={56} color={AMB}>15</Label>
      <TexAt x={NM[0] + 34} y={NG[1] + 18} start={S(5, 'root', 2)} end={l7} tex={T`\sqrt3`} size={56} color={AMB} anchor="l" />
      <Rows x={PX} y={440} size={56} parts={[[T`9 - (-6)`, S(5, 'nine')], [T`= 15`, S(5, 'fifteen')]]} end={l7} />
      <Rows x={PX} y={520} size={56} parts={[[T`3\sqrt3 - 2\sqrt3`, S(5, 'three')], [T`= \sqrt3`, S(5, 'is', 1)]]} end={l7} />
      <Rows x={PX} y={440} size={60} parts={[[T`L^2 =`, S(6, 'l')], [T`15^2`, S(6, 'fifteen')], [T`+ (\sqrt3)^2`, S(6, 'plus')]]} end={l9} />
      <Rows x={PX} y={520} size={60} parts={[[T`= 225`, S(6, 'twenty-five')], [T`+ 3`, S(6, 'three', 1)]]} end={l9} />
      <Rows x={PX} y={640} size={72} parts={[[T`L^2 = 228`, l8]]} color={OK} />
      <Label x={NET.C[0] + 20} y={NC[1] + 150} start={S(8, 'inside')} size={52} color={OK}>inside the net ✓</Label>
      <Label x={850} y={335} start={S(6, 'l')} size={56} color={INK} weight={900}><span style={{ fontStyle: 'italic' }}>L</span></Label>
      <ChoiceRow x={1060} y={740} greenAt={l8} />
      <Chime start={lineEnd(scene, 7)} />
      {f < l9 && null}
    </>
  );
};

// ---------- solution 2: Law of Cosines ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, w: string, n = 0) => wn(scene, i, w, n);
  const rad = (a: number) => (a * Math.PI) / 180;
  const pol = (r: number, a: number): P2 => [NC[0] + r * Math.cos(rad(a)), NC[1] - r * Math.sin(rad(a))];
  const l4 = lf(scene, 3);
  const l5 = lf(scene, 4);
  const l8 = lf(scene, 7);
  const tm = S(1, 'm');
  const tg = S(2, 'g');
  const med = S(2, 'median');
  return (
    <>
      <Svg>
        <NetBase />
        <Seg a={NG} b={NM} start={0} dur={1} color={GRN} sw={9} />
        <Dot p={NET.C} r={16} color={VIO} start={0} pl={S(0, 'corner')} />
        <Dot p={NM} r={12} color={INK} />
        <Dot p={NG} r={12} color={INK} />
        {/* L2: CM, right angle at M, 30 + 30 */}
        <Seg a={NET.C} b={NM} start={tm} dur={20} color={VIO} sw={8} />
        <RightMark v={NM} u={[NET.C[0] - NM[0], NET.C[1] - NM[1]]} w={[NET.B[0] - NET.A[0], NET.B[1] - NET.A[1]]} start={S(1, 'height')} size={26} color={INK} />
        <Arc c={NET.C} r={110} a0={0} a1={30} start={S(1, 'thirty')} color={VIO} end={l4} />
        <Arc c={NET.C} r={110} a0={30} a1={60} start={S(1, 'thirty', 1)} color={VIO} end={l4} />
        {/* L3: median, CG, 30 */}
        <Seg a={NET.C} b={nt(-3, 3 * R3)} start={med} dur={18} color={C.muted} sw={4} dash="8 8" />
        <Dot p={NG} r={16} color={VIO} start={tg} />
        <Seg a={NET.C} b={NG} start={tg} dur={14} color={VIO} sw={8} />
        <Arc c={NET.C} r={110} a0={120} a1={150} start={S(2, 'thirty')} color={VIO} end={l4} />
        {/* L4: the whole angle */}
        <Arc c={NET.C} r={140} a0={30} a1={150} start={S(3, 'thirty')} color={OK} sw={9} dur={40} />
        <Arc c={NET.C} r={80} a0={60} a1={120} start={S(3, 'sixty')} color={VIO} end={INF} />
      </Svg>
      <NetLetters dim dimAt={S(0, 'corner')} show={['A', 'B', 'C', 'D', 'A2', 'M', 'G']} />
      <TexAt x={905} y={492} start={S(1, 'six')} tex={T`6\sqrt3`} size={52} color={VIO} />
      <TexAt x={pol(285, 9)[0]} y={pol(285, 9)[1]} start={S(1, 'thirty')} tex={T`30^\circ`} size={52} color={VIO} />
      <TexAt x={pol(270, 47)[0]} y={pol(270, 47)[1]} start={S(1, 'thirty', 1)} tex={T`30^\circ`} size={52} color={VIO} />
      <TexAt x={610} y={494} start={S(2, 'four')} tex={T`4\sqrt3`} size={52} color={VIO} />
      <TexAt x={620} y={430} start={S(2, 'thirds')} tex={T`2/3`} size={56} color={OK} />
      <Rows x={PX} y={150} size={56} parts={[[T`\dfrac23 \cdot 6\sqrt3 = 4\sqrt3`, S(2, 'four')]]} end={S(3, 'thirty')} />
      <TexAt x={pol(255, 135)[0]} y={pol(255, 135)[1]} start={S(2, 'thirty')} end={l4} tex={T`30^\circ`} size={52} color={VIO} />
      <TexAt x={NC[0]} y={NC[1] - 195} start={S(3, 'sixty')} tex={T`60^\circ`} size={52} color={VIO} />
      <Rows x={PX} y={150} size={56} parts={[[T`30^\circ`, S(3, 'thirty')], [T`+ 60^\circ`, S(3, 'sixty')], [T`+ 30^\circ`, S(3, 'thirty', 1)], [T`= 120^\circ`, S(3, 'one')]]} end={l8} />
      <Rows x={PX} y={230} size={56} parts={[[T`(6\sqrt3)^2 = 108`, S(4, 'one')]]} end={l8} />
      <Rows x={PX} y={310} size={56} parts={[[T`(4\sqrt3)^2 = 48`, S(4, 'forty-eight')]]} end={l8} />
      <Rows x={PX} y={400} size={56} parts={[[T`2 \cdot 6\sqrt3 \cdot 4\sqrt3`, S(5, 'two')], [T`= 144`, S(5, 'forty-four')]]} end={l8} />
      <Rows x={PX} y={480} size={56} parts={[[T`\cos 120^\circ`, S(5, 'cosine')], [T`= -1/2`, S(5, 'negative')]]} end={l8} />
      <Rows x={PX} y={570} size={56} parts={[[T`144 \cdot (-1/2)`, S(6, 'subtract')], [T`= -72`, S(6, 'seventy-two')]]} end={l8} />
      <Rows x={PX} y={655} size={56} parts={[[T`L^2 = 108 + 48`, S(6, 'one')], [T`+ 72`, S(6, 'seventy-two', 1)]]} end={l8} />
      <Rows x={PX} y={730} size={60} parts={[[T`= 228`, S(6, 'two')]]} color={OK} end={l8} />
      {f >= l5 && null}
      <div style={{ position: 'absolute', left: 1230, top: 330, width: 620, opacity: ease(f, l8, 10), transform: `translateY(${(1 - ease(f, l8, 12)) * 16}px)` }}>
        {f >= l8 && (
          <div style={{ background: '#fff', border: `5px solid ${GRN}`, borderRadius: 28, padding: '20px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
            <div style={{ fontSize: 52, fontWeight: 900, color: GRN, marginBottom: 8 }}>When to use it</div>
            <div style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.3 }}>both points an easy distance and angle from one shared corner</div>
          </div>
        )}
      </div>
    </>
  );
};

// ---------- traps ----------
const TW = 900;
const TH = 340;
const TrapCard: React.FC<{ x: number; y: number; from: number; to: number; value: string; strikeAt?: number; children: React.ReactNode }> = ({ x, y, from, to, value, strikeAt, children }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const op = f < to ? 1 : 0.42;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: TW, height: TH, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: op * ease(f, from, 10), transform: `translateY(${(1 - ease(f, from, 12)) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 28, top: 16, background: RED, color: '#fff', borderRadius: 999, padding: '2px 30px', fontSize: 56, fontWeight: 900 }}>{value}</div>
      {strikeAt !== undefined && <Strike x={24} y={50} w={150} start={strikeAt} />}
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, w: string, n = 0) => wn(scene, i, w, n);
  const L = (i: number) => lf(scene, i);
  // card origins in scene coordinates; children use card-relative time (frame - from)
  const c0 = { x: 40, y: 125, from: L(0), to: L(2) };
  const c1 = { x: 980, y: 125, from: L(2), to: L(4) };
  const c2 = { x: 40, y: 495, from: L(4), to: L(6) };
  const c3 = { x: 980, y: 495, from: L(6), to: INF };
  const r = (_c: { from: number }, t: number) => t;
  // the unit-circle sketch (84, L2)
  const uc: P2 = [770, 215];
  const ucStart = L(1);
  const ray = (a: number, len: number): P2 => [uc[0] + len * Math.cos((a * Math.PI) / 180), uc[1] - len * Math.sin((a * Math.PI) / 180)];
  // the angle sketch (156, L3-L4)
  const ang: P2 = [740, 270];
  // the median sketch (324)
  const medTop: P2 = [760, 105];
  const medBot: P2 = [760, 290];
  const gP: P2 = [760, 105 + (185 * 2) / 3];
  return (
    <>
      <TrapCard {...c0} value="84">
        <Rows x={30} y={88} size={56} color={RED} parts={[[T`\cos`, r(c0, S(0, 'cosine'))], [T`120^\circ`, r(c0, S(0, 'one', 1))], [T`= +1/2\ ?`, r(c0, S(0, 'twenty') + 4)]]} />
        <Rows x={30} y={168} size={56} parts={[[T`108`, r(c0, S(0, 'one', 2))], [T`+ 48`, r(c0, S(0, 'plus'))], [T`- 72`, r(c0, S(0, 'minus'))], [T`= 84`, r(c0, S(0, 'seventy-two'))]]} end={r(c0, S(1, 'so'))} />
        <Rows x={30} y={168} size={56} color={OK} parts={[[T`108 + 48`, r(c0, S(1, 'so'))], [T`+ 72`, r(c0, S(1, 'seventy-two'))]]} />
        <svg width={TW} height={TH} style={{ position: 'absolute', left: 0, top: 0 }}>
          {f >= ucStart && (
            <g opacity={ease(f, ucStart, 12)}>
              <circle cx={uc[0]} cy={uc[1]} r={95} fill="none" stroke={C.line} strokeWidth={5} />
              <line x1={uc[0] - 110} y1={uc[1]} x2={uc[0] + 110} y2={uc[1]} stroke={C.muted} strokeWidth={3} />
              <line x1={uc[0]} y1={uc[1] - 110} x2={uc[0]} y2={uc[1] + 110} stroke={C.muted} strokeWidth={3} />
              <line x1={uc[0]} y1={uc[1]} x2={ray(120, 95)[0]} y2={ray(120, 95)[1]} stroke={VIO} strokeWidth={7} strokeLinecap="round" />
              <path d={arcPath(uc, 38, 0, 120)} fill="none" stroke={VIO} strokeWidth={5} />
              <line x1={uc[0]} y1={ray(120, 95)[1]} x2={ray(120, 95)[0]} y2={ray(120, 95)[1]} stroke={C.muted} strokeWidth={3} strokeDasharray="6 6" />
              <line x1={uc[0]} y1={uc[1]} x2={ray(120, 95)[0]} y2={uc[1]} stroke={OK} strokeWidth={8} strokeLinecap="round" />
              <polyline points={`${ray(120, 95)[0] + 16},${uc[1] - 14} ${ray(120, 95)[0]},${uc[1]} ${ray(120, 95)[0] + 16},${uc[1] + 14}`} fill="none" stroke={OK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          )}
        </svg>
        <Label x={30} y={285} start={r(c0, S(1, 'between'))} anchor="l" size={48} color={RED} weight={800}>between 90° and 180°: cos &lt; 0</Label>
      </TrapCard>

      <TrapCard {...c1} value="156">
        <Rows x={30} y={88} size={56} parts={[[T`108`, r(c1, S(2, 'one', 1))], [T`+ 48`, r(c1, S(2, 'plus'))], [T`= 156`, r(c1, S(2, 'forty-eight'))]]} />
        <Rows x={30} y={168} size={56} parts={[[T`30^\circ`, r(c1, S(3, 'thirty'))], [T`+ 60^\circ`, r(c1, S(3, 'sixty'))], [T`+ 30^\circ`, r(c1, S(3, 'thirty', 1))], [T`= 120^\circ`, r(c1, S(3, 'one'))]]} color={OK} />
        <svg width={TW} height={TH} style={{ position: 'absolute', left: 0, top: 0 }}>
          {f >= c1.from && (
            <g>
              <line x1={ang[0]} y1={ang[1]} x2={ang[0] + 120} y2={ang[1]} stroke={INK} strokeWidth={6} strokeLinecap="round" />
              <line x1={ang[0]} y1={ang[1]} x2={ang[0] - 60} y2={ang[1] - 104} stroke={GRN} strokeWidth={6} strokeLinecap="round" opacity={ease(f, S(3, 'thirty'), 10)} />
              <line x1={ang[0]} y1={ang[1]} x2={ang[0]} y2={ang[1] - 120} stroke={RED} strokeWidth={6} strokeLinecap="round" opacity={ease(f, S(2, 'right'), 10) * (1 - 0.6 * ease(f, S(3, 'thirty'), 10))} />
              <polyline points={`${ang[0]},${ang[1] - 30} ${ang[0] + 30},${ang[1] - 30} ${ang[0] + 30},${ang[1]}`} fill="none" stroke={RED} strokeWidth={5} opacity={ease(f, S(2, 'right'), 10) * (1 - ease(f, S(3, 'thirty'), 10))} />
              <path d={arcPath(ang, 60, 0, 120)} fill="none" stroke={OK} strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, S(3, 'thirty'), 40)} />
            </g>
          )}
        </svg>
        <Label x={30} y={285} start={r(c1, S(3, 'not'))} anchor="l" size={52} color={RED}>not 90°</Label>
      </TrapCard>

      <TrapCard {...c2} value="76">
        <Rows x={30} y={88} size={56} color={RED} parts={[[T`CM = 6\ ?`, r(c2, S(4, 'six'))]]} end={r(c2, L(5))} />
        <Rows x={30} y={158} size={56} color={RED} parts={[[T`CG = 4\ ?`, r(c2, S(4, 'four'))]]} end={r(c2, L(5))} />
        <Rows x={30} y={228} size={56} color={RED} parts={[[T`36`, r(c2, S(4, 'thirty-six'))], [T`+ 16`, r(c2, S(4, 'sixteen'))], [T`+ 24`, r(c2, S(4, 'twenty-four'))], [T`= 76`, r(c2, S(4, 'twenty-four'))]]} />
        <Rows x={30} y={88} size={56} color={OK} parts={[[T`6 = 12/2`, r(c2, S(5, 'half'))]]} />
        <Rows x={30} y={158} size={56} color={OK} parts={[[T`\text{height} = 6\sqrt3`, r(c2, S(5, 'six', 1))]]} />
      </TrapCard>

      <TrapCard {...c3} value="324">
        <Rows x={30} y={88} size={56} color={RED} parts={[[T`CG = 6\sqrt3\ ?`, r(c3, S(6, 'height'))]]} />
        <Rows x={30} y={168} size={56} color={RED} parts={[[T`108 + 108 + 108`, r(c3, S(6, 'times'))], [T`= 324`, r(c3, S(6, 'times') + 8)]]} />
        <svg width={TW} height={TH} style={{ position: 'absolute', left: 0, top: 0 }}>
          {f >= S(6, 'two') && (
            <g opacity={ease(f, S(6, 'two'), 10)}>
              <line x1={medTop[0]} y1={medTop[1]} x2={medBot[0]} y2={medBot[1]} stroke={OK} strokeWidth={8} strokeLinecap="round" />
              <circle cx={medTop[0]} cy={medTop[1]} r={12} fill={VIO} />
              <circle cx={gP[0]} cy={gP[1]} r={14} fill={OK} />
              <line x1={gP[0] - 28} y1={gP[1]} x2={gP[0] + 28} y2={gP[1]} stroke={OK} strokeWidth={6} />
            </g>
          )}
        </svg>
        <TexAt x={785} y={gP[1]} start={S(6, 'two')} tex={T`2/3`} size={56} color={OK} anchor="l" />
        <Label x={30} y={290} start={r(c3, S(6, 'only'))} anchor="l" size={48} color={OK}>G is only 2/3 down</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; howAt?: number }> = ({ x, y, w, howAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
        Same tetrahedron, same start <I>M</I>. The ant now ends at <I>N</I>, the midpoint of edge <I>AD</I>. It still crosses edge <I>BC</I>, then edge <I>CD</I>.
      </div>
      <Chip x={x} y={y + 262} start={howAt} color={GRN} size={52}>How long is the shortest path?</Chip>
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Tet pl={PL_Q} letters={['A', 'B', 'C', 'D', 'M', 'N']} dots={['M', 'N']} d12 nTag={wn(scene, 0, 'midpoint')}
        dotPulse={{ M: wn(scene, 0, 'm') }}
        edgeG={[['AD', wn(scene, 0, 'edge'), 70], ['BC', wn(scene, 1, 'b'), 50], ['CD', wn(scene, 1, 'c', 1), 50]]} />
    </Svg>
    <VCard x={QX} y={QY} w={QW} howAt={wn(scene, 1, 'how')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Tet pl={PL_PAUSE} letters={['M', 'N']} dots={['M', 'N']} nTag={0} loff={{ M: [-54, 6] }} />
    </Svg>
    <VCard x={40} y={QY} w={1240} howAt={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={610} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, w: string, n = 0) => wn(scene, i, w, n);
  const END = 20 + 24 + 4;
  const pts = fanPts(f, 0, PL_Q, 24, 0.6);
  const m = mp(PL_Q);
  const fadeL = 1 - ease(f, 0, 8);
  const Mp: P2 = [(pts.A[0] + pts.B[0]) / 2, (pts.A[1] + pts.B[1]) / 2];
  const Np: P2 = [(pts.D[0] + pts.A2[0]) / 2, (pts.D[1] + pts.A2[1]) / 2];
  const guideAt = S(1, 'same');
  const segAt = S(2, 'across');
  const baseY = NC[1];
  const tick9 = S(2, 'nine');
  const tickN = S(2, 'nine', 1);
  const mid = (a: P2, b: P2): P2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const l3 = lf(scene, 2);
  return (
    <>
      <Svg>
        <NetBase pts={pts} fold={f > END} hot={[['A2', 'D', S(0, 'far'), S(0, 'far') + 70]]} />
        {['A', 'B', 'C', 'D', 'M'].map((k) => (
          <Tx key={k} p={[(k === 'M' ? m(M1)[0] : m(F1[k])[0]) + LOFF[k][0], (k === 'M' ? m(M1)[1] : m(F1[k])[1]) + LOFF[k][1]]} italic color={k === 'C' ? VIO : INK} op={fadeL}>{k}</Tx>
        ))}
        <Seg a={[NN[0] - 30, NN[1]]} b={[NM[0] + 30, NM[1]]} start={guideAt} dur={20} color={C.muted} sw={4} dash="4 10" />
        <Seg a={NM} b={NN} start={segAt} dur={40} color={GRN} sw={10} />
        <Seg a={NM} b={[NM[0], baseY]} start={tick9} dur={12} color={C.muted} sw={4} dash="6 8" />
        <Seg a={NN} b={[NN[0], baseY]} start={tickN} dur={12} color={C.muted} sw={4} dash="6 8" />
        <Dot p={f > END ? NM : Mp} r={13} color={INK} start={0} />
        <Dot p={f > END ? NN : Np} r={13} color={AMB} start={0} />
        <Dot p={mid(NET.C, NET.B)} r={11} color={VIO} start={segAt + 20} />
        <Dot p={mid(NET.C, NET.D)} r={11} color={VIO} start={segAt + 28} />
      </Svg>
      <NetLetters from={END} show={['B', 'C', 'D', 'A', 'A2']} />
      <PL x={NLOC.M.x} y={NLOC.M.y - 28} anchor="l" letter="M" start={END} parts={[[T`(9,`, S(1, 'nine', 1)], [T`3\sqrt3)`, S(1, 'three', 2)]]} />
      <PL x={NLOC.N.x} y={NLOC.N.y} anchor="r" letter="N" start={END} />
      <TexAt x={NLOC.N.x - 62} y={NLOC.N.y} anchor="r" start={S(1, 'nine')} tex={T`(-9,\ 3\sqrt3)`} size={50} />
      <Label x={1080} y={NM[1] + 70} anchor="l" start={S(1, 'same')} size={52} color={C.muted}>same height</Label>
      <Label x={NM[0]} y={baseY + 60} start={tick9} size={52} color={INK}>9</Label>
      <Label x={NN[0]} y={baseY + 60} start={tickN} size={52} color={INK}>−9</Label>
      <TexAt x={NET.C[0]} y={NN[1] - 58} start={S(3, 'eighteen')} tex={T`L = 18`} size={72} color={OK} pill />
      <Chime start={lineEnd(scene, 3)} />
      {f < l3 && null}
    </>
  );
};

// ---------- recap ----------
const FanIcon: React.FC = () => (
  <svg width={240} height={140} viewBox="0 0 240 140">
    <polygon points="120,130 220,130 170,43" fill={FACE_FILL.abc} stroke="#333" strokeWidth={5} strokeLinejoin="round" />
    <polygon points="120,130 170,43 70,43" fill={FACE_FILL.bcd} stroke="#333" strokeWidth={5} strokeLinejoin="round" />
    <polygon points="120,130 70,43 20,130" fill={FACE_FILL.acd} stroke="#333" strokeWidth={5} strokeLinejoin="round" />
  </svg>
);
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const card = (y: number, start: number, children: React.ReactNode) => (
    <div style={{ position: 'absolute', left: 120, top: y, width: 1680, boxSizing: 'border-box', background: '#fff', border: `5px solid ${GRN}`, borderRadius: 30, padding: '24px 44px', display: 'flex', alignItems: 'center', gap: 40, fontSize: 52, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 12) }}>
      {children}
    </div>
  );
  return (
    <>
      {card(170, 0, <><FanIcon /><div>Shortest walk on a solid: flatten the faces it crosses.</div></>)}
      {card(480, lf(scene, 1), <div>In the flat net it&apos;s one straight segment: coordinates or the Law of Cosines.</div>)}
      <SignOff start={at(scene, 2, 0.1)} text="Enjoy the walk!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-unfold': Unfold,
  'sol1-coords': Coords,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the tetrahedron, the off-scale dashed route, M and G. No answer.
export const Thumb: React.FC = () => {
  const pl: Place = { s: 0.74, cx: 330, cy: 245 };
  const m = mp(pl);
  const P = { A: m(F1.A), B: m(F1.B), C: m(F1.C), D: m(F1.D), M: m(M1), G: m(G1) } as Record<string, P2>;
  const rp = ROUTE.map((p) => m(p));
  const tri = (a: string, b: string, c: string, fill: string) => <polygon points={[P[a], P[b], P[c]].map((p) => p.join(',')).join(' ')} fill={fill} />;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['The Long', 'Way', <span key="r" style={{ color: RED }}>Round?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <svg width={660} height={560} viewBox="0 0 660 560" style={{ position: 'absolute', left: 0, top: 0 }}>
          {tri('A', 'B', 'C', FACE_FILL.abc)}
          {tri('B', 'C', 'D', FACE_FILL.bcd)}
          {tri('A', 'C', 'D', FACE_FILL.acd)}
          {['AB', 'BD', 'AD', 'CA', 'CB', 'CD'].map((e) => (
            <line key={e} x1={P[e[0]][0]} y1={P[e[0]][1]} x2={P[e[1]][0]} y2={P[e[1]][1]} stroke="#333" strokeWidth={8} strokeLinecap="round" />
          ))}
          <polyline points={rp.map((p) => p.join(',')).join(' ')} fill="none" stroke={GRN} strokeWidth={12} strokeDasharray="22 18" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={P.M[0]} cy={P.M[1]} r={16} fill={INK} stroke="#fff" strokeWidth={4} />
          <circle cx={P.G[0]} cy={P.G[1]} r={16} fill={INK} stroke="#fff" strokeWidth={4} />
          <Ant p={P.M} s={1.35} />
          <text x={P.M[0]} y={P.M[1] + 58} fontSize={64} fontWeight={900} fontStyle="italic" fill={INK} textAnchor="middle" dominantBaseline="central" stroke={BG} strokeWidth={10} paintOrder="stroke">M</text>
          <text x={P.G[0] + 34} y={P.G[1] + 36} fontSize={64} fontWeight={900} fontStyle="italic" fill={INK} textAnchor="middle" dominantBaseline="central" stroke={BG} strokeWidth={10} paintOrder="stroke">G</text>
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
