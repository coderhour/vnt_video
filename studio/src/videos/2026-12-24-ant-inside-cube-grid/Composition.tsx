import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer } from '../../lib/ui';

export const SLUG = '2026-12-24-ant-inside-cube-grid';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- colours: one meaning each (right green, back violet, up amber) ----------
const RIGHT = '#0cc281';
const RIGHT2 = '#08956a';
const UP = '#f59e0b';
const BACK = '#7b61ff';
const ERR = '#ef4343';
const OK = '#21c45d';
const OKD = '#14803d';
const HID = '#b8bfcc';
const INK = '#333333';
const GREYC = '#a3aab8';
const LIGHT = '#aab3c2';

// ---------- geometry: V = (x right, y back, z up) ----------
type Pt = [number, number];
type V = [number, number, number];
type Proj = (v: V) => Pt;
const mkProj = (ox: number, oy: number, dx: number, dz: number, bx: number, by: number): Proj => ([x, y, z]) => [ox + dx * x + bx * y, oy - dz * z - by * y];
const PM = mkProj(130, 790, 230, 230, 110, 80); // main 2x2x2 stage
const PS = mkProj(130, 835, 165, 165, 78, 57); // smaller, under the prompt card
const PV = mkProj(110, 680, 170, 170, 85, 60); // 4x2x1 box
type Dims = [number, number, number];
const D2: Dims = [2, 2, 2];
const D4: Dims = [4, 2, 1];
const edgesN = ([nx, ny, nz]: Dims): [V, V][] => {
  const out: [V, V][] = [];
  for (let x = 0; x <= nx; x++)
    for (let y = 0; y <= ny; y++)
      for (let z = 0; z <= nz; z++) {
        if (x < nx) out.push([[x, y, z], [x + 1, y, z]]);
        if (y < ny) out.push([[x, y, z], [x, y + 1, z]]);
        if (z < nz) out.push([[x, y, z], [x, y, z + 1]]);
      }
  return out;
};
const dotsN = ([nx, ny, nz]: Dims): V[] => range((nx + 1) * (ny + 1) * (nz + 1)).map((i) => [i % (nx + 1), Math.floor(i / (nx + 1)) % (ny + 1), Math.floor(i / ((nx + 1) * (ny + 1)))] as V);
const onFront = (a: V, b: V, [nx, , nz]: Dims) => (a[1] === 0 && b[1] === 0) || (a[2] === nz && b[2] === nz) || (a[0] === nx && b[0] === nx);
const isFrame = (a: V, b: V, d: Dims) => range(3).filter((k) => a[k] === b[k] && (a[k] === 0 || a[k] === d[k])).length === 2;
const axisColor = (a: V, b: V) => (a[0] !== b[0] ? RIGHT : a[1] !== b[1] ? BACK : UP);
const lerp2 = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const A0: V = [0, 0, 0];
const B2: V = [2, 2, 2];
const B4: V = [4, 2, 1];
const multi = (x: number, y: number, z: number) => {
  const f = (n: number): number => (n <= 1 ? 1 : n * f(n - 1));
  return f(x + y + z) / (f(x) * f(y) * f(z));
};

// ---------- small shared pieces ----------
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const Fig: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
    {children}
  </svg>
);
const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const VisG: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8));
  if (o < 0.002) return null;
  return <g opacity={o}>{children}</g>;
};
const Card: React.FC<{ x: number; y: number; w: number; start: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start), opacity: ease(f, start, 14), ...style }}>
      {children}
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = RIGHT, size = 44, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};
const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; w?: number; center?: boolean; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, size = 48, color = INK, w, center, weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, lineHeight: 1.25, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};
const MarkIcon: React.FC<{ ok: boolean; size?: number; x: number; y: number; start?: number }> = ({ ok, size = 54, x, y, start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: p, transform: `scale(${0.6 + 0.4 * p})` }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : ERR} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};
const ChimeAt: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Left part of an equation fades up, the right part (the result) pops in. */
const Eq: React.FC<{ x: number; y: number; left: string; right: string; a: number; b: number; size?: number; color?: string }> = ({ x, y, left, right, a, b, size = 92, color = OKD }) => {
  const f = useCurrentFrame();
  const pb = pop(f, b);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'baseline', gap: 24, whiteSpace: 'nowrap' }}>
      <div style={fadeUp(f, a)}>
        <Tex tex={left} size={size} />
      </div>
      <div style={{ opacity: ease(f, b, 6), transform: `scale(${0.6 + 0.4 * pb})`, transformOrigin: 'left center' }}>
        <Tex tex={right} size={size * 1.1} color={color} />
      </div>
    </div>
  );
};


// ---------- the ant and the crumb ----------
const Ant: React.FC<{ x: number; y: number; s?: number; o?: number; wiggle?: number }> = ({ x, y, s = 1, o = 1, wiggle = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${wiggle})`} opacity={o} fill="#3b2f2f" stroke="#3b2f2f" strokeLinecap="round">
    {[
      [-6, 0, -18, -24],
      [0, 0, 2, -28],
      [6, 0, 20, -24],
      [-6, 0, -18, 24],
      [0, 0, 2, 28],
      [6, 0, 20, 24],
    ].map(([x1, y1, x2, y2], i) => (
      <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={4} />
    ))}
    <line x1={30} y1={-6} x2={46} y2={-24} strokeWidth={3} />
    <line x1={30} y1={4} x2={46} y2={22} strokeWidth={3} />
    <ellipse cx={-28} cy={0} rx={19} ry={14} stroke="none" />
    <circle cx={0} cy={0} r={11} stroke="none" />
    <circle cx={25} cy={0} r={13} stroke="none" />
    <circle cx={30} cy={-4} r={3} fill="#fff" stroke="none" />
  </g>
);

const Seg: React.FC<{ P: Proj; a: V; b: V; color?: string; w?: number; p?: number; o?: number }> = ({ P, a, b, color, w = 12, p = 1, o = 1 }) => {
  if (p <= 0 || o <= 0) return null;
  const s = P(a);
  const e = lerp2(s, P(b), Math.min(1, p));
  return <line x1={s[0]} y1={s[1]} x2={e[0]} y2={e[1]} stroke={color ?? axisColor(a, b)} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};
const Route: React.FC<{ P: Proj; path: V[]; p: number; w?: number; o?: number }> = ({ P, path, p, w = 12, o = 1 }) => (
  <g>
    {path.slice(1).map((v, i) => (
      <Seg key={i} P={P} a={path[i]} b={v} p={p - i} w={w} o={o} />
    ))}
  </g>
);
const Arr: React.FC<{ P: Proj; a: V; b: V; from: number; to?: number; color?: string; w?: number }> = ({ P, a, b, from, to, color, w = 9 }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to === undefined ? 1 : 1 - ease(f, to, 8));
  if (o < 0.002) return null;
  const [x1, y1] = P(a);
  const [x2, y2] = P(b);
  const L = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / L;
  const uy = (y2 - y1) / L;
  const tip: Pt = [x2 - ux * 46, y2 - uy * 46];
  const st: Pt = [x1 + ux * 30, y1 + uy * 30];
  const col = color ?? axisColor(a, b);
  const nx = -uy;
  const ny = ux;
  const hl = 30;
  const hw = 17;
  return (
    <g opacity={o}>
      <line x1={st[0]} y1={st[1]} x2={tip[0] - ux * hl * 0.6} y2={tip[1] - uy * hl * 0.6} stroke={col} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${tip[0]},${tip[1]} ${tip[0] - ux * hl + nx * hw},${tip[1] - uy * hl + ny * hw} ${tip[0] - ux * hl - nx * hw},${tip[1] - uy * hl - ny * hw}`} fill={col} />
    </g>
  );
};
const Lab: React.FC<{ x: number; y: number; t: string; o?: number; size?: number }> = ({ x, y, t, o = 1, size = 56 }) => (
  <text x={x} y={y} fontSize={size} fontWeight={900} fill={INK} textAnchor="middle" dominantBaseline="central" opacity={o}>
    {t}
  </text>
);
const Pulse: React.FC<{ p: Pt; a: number; b?: number }> = ({ p, a, b }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
  if (o < 0.01) return null;
  const r = 24 + 10 * Math.sin((f - a) / 5);
  return <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={RIGHT} strokeWidth={6} opacity={o} />;
};

// corner number chip
type Tone = 'n' | 'ok' | 'bad' | 'ring';
const Num: React.FC<{ p: Pt; show: number; fill?: number; val: string; tone?: Tone; r?: number; size?: number; o?: number; end?: number }> = ({ p, show, fill, val, tone = 'n', r = 38, size = 46, o = 1, end }) => {
  const f = useCurrentFrame();
  const s = pop(f, show);
  if (s <= 0.01) return null;
  const filled = fill !== undefined && f >= fill;
  const pulse = filled && fill !== undefined ? 1 + 0.3 * Math.max(0, 1 - (f - fill) / 12) : 1;
  const stroke = !filled && tone !== 'ring' ? INK : tone === 'ok' ? OK : tone === 'bad' ? ERR : tone === 'ring' ? RIGHT : INK;
  const bg = !filled ? '#fff' : tone === 'ok' ? '#dff7e8' : tone === 'bad' ? '#fde4e4' : tone === 'ring' ? '#d3f3e6' : '#d3f3e6';
  const oo = o * (end === undefined ? 1 : 1 - ease(f, end, 8));
  return (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s * pulse})`} opacity={oo}>
      <circle r={r} fill={bg} stroke={stroke} strokeWidth={tone === 'ring' ? 7 : 4} />
      <text fontSize={size} fontWeight={900} fill={filled ? (tone === 'ok' ? OKD : tone === 'bad' ? ERR : INK) : GREYC} textAnchor="middle" dominantBaseline="central" y={2}>
        {filled ? val : '?'}
      </text>
    </g>
  );
};

// ---------- move chips ----------
const ANG: Record<string, number> = { R: 0, U: -90, K: -35, L: 180, D: 90, F: 145 };
const COL: Record<string, string> = { R: RIGHT, U: UP, K: BACK, L: GREYC, D: GREYC, F: GREYC };
const Chip: React.FC<{ kind: string; x: number; y: number; s?: number; o?: number; sc?: number; color?: string; sub?: string; ring?: boolean; bad?: number; ghost?: boolean }> = ({ kind, x, y, s = 120, o = 1, sc = 1, color, sub, ring, bad, ghost }) => {
  const f = useCurrentFrame();
  if (o <= 0.003) return null;
  const col = color ?? COL[kind];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, opacity: o * (ghost ? 0.3 : 1), transform: `scale(${sc})`, filter: ring ? `drop-shadow(0 0 ${s * 0.14}px ${col})` : undefined }}>
      <svg width={s} height={s} viewBox="0 0 100 100" style={{ display: 'block' }}>
        <rect x={2} y={2} width={96} height={96} rx={22} fill={col} stroke={ring ? INK : 'none'} strokeWidth={ring ? 4 : 0} />
        <g transform={`rotate(${ANG[kind]} 50 50)`}>
          <path d="M 22 50 H 76 M 54 27 L 78 50 L 54 73" stroke="#fff" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        {sub && (
          <text x={84} y={90} fontSize={30} fontWeight={900} fill="#fff" textAnchor="middle">
            {sub}
          </text>
        )}
      </svg>
      {bad !== undefined && <MarkIcon ok={false} size={s * 0.5} x={s * 0.6} y={-s * 0.1} start={bad} />}
      {f < 0 && null}
    </div>
  );
};
const Slot: React.FC<{ x: number; y: number; s?: number; n?: number; o?: number; num?: string; hl?: boolean }> = ({ x, y, s = 140, o = 1, num, hl }) => (
  <>
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, boxSizing: 'border-box', borderRadius: 26, border: `5px dashed ${hl ? RIGHT : '#b8bfcc'}`, background: 'rgba(255,255,255,0.75)', opacity: o }} />
    {num && <div style={{ position: 'absolute', left: x, top: y + s + 6, width: s, textAlign: 'center', fontSize: 44, fontWeight: 800, color: C.muted, opacity: o }}>{num}</div>}
  </>
);

/** A chip hopping across slots (ghost trail), then settling in its slot. */
const HopChip: React.FC<{ kind: string; xs: number[]; times: number[]; y: number; s?: number; tx: number; ts: number }> = ({ kind, xs, times, y, s = 140, tx, ts }) => {
  const f = useCurrentFrame();
  let x = xs[0];
  for (let i = 1; i < xs.length; i++) x += (xs[i] - xs[i - 1]) * ease(f, times[i], 8);
  x += (tx - xs[xs.length - 1]) * ease(f, ts, 12);
  const o = ease(f, times[0], 8);
  const hop = Math.max(...times.map((t) => (f >= t && f < t + 8 ? Math.sin(((f - t) / 8) * Math.PI) * 26 : 0)));
  return (
    <>
      {xs.map((sx, i) => {
        const g = 0.3 * ease(f, (times[i + 1] ?? ts) - 2, 6) * (1 - ease(f, ts + 8, 8));
        return g > 0.002 ? <Chip key={i} kind={kind} x={sx} y={y} s={s} o={g / 0.3} ghost /> : null;
      })}
      <Chip kind={kind} x={x} y={y - hop} s={s} o={o} />
    </>
  );
};
const Drop: React.FC<{ kind: string; x: number; y: number; s?: number; at: number; sub?: string; color?: string }> = ({ kind, x, y, s = 140, at: a, sub, color }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 12);
  return <Chip kind={kind} x={x} y={y - (1 - p) * 110} s={s} o={p} sub={sub} color={color} />;
};

// ---------- answer-choice row ----------
const VALS = ['27', '36', '60', '90', '216'];
const ChRow: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; hl?: { i: number; at: number }; pulse?: (i: number) => number; bad?: { i: number; at: number }[] }> = ({ x, y, start, size = 48, hl, pulse, bad = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {VALS.map((v, i) => {
        const p = ease(f, start(i), 10);
        const g = hl && hl.i === i ? ease(f, hl.at, 8) : 0;
        const b = bad.find((q) => q.i === i);
        const pu = pulse ? Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - pulse(i)) / 14)) * Math.PI)) : 0;
        return (
          <div key={v} style={{ position: 'relative', opacity: p, transform: `translateY(${(1 - p) * 20}px) scale(${1 + 0.18 * pu})`, background: g > 0.5 ? '#dff7e8' : C.card, border: `4px solid ${g > 0.5 ? OK : 'transparent'}`, borderRadius: 20, padding: '4px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', color: g > 0.5 ? OKD : INK }}>
            <span style={{ opacity: 0.6, fontSize: size * 0.62, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {v}
            {b && <MarkIcon ok={false} size={46} x={-14} y={-24} start={b.at} />}
          </div>
        );
      })}
    </div>
  );
};


// ---------- the grid, ant, flag ----------
const Grid: React.FC<{ P: Proj; d?: Dims; o?: number; sc?: number; dots?: boolean }> = ({ P, d = D2, o = 1, sc = 1, dots = true }) => {
  const es = edgesN(d);
  const dark = es.filter(([a, b]) => onFront(a, b, d));
  const light = es.filter(([a, b]) => !onFront(a, b, d));
  const vis = (v: V) => v[1] === 0 || v[2] === d[2] || v[0] === d[0];
  return (
    <g opacity={o}>
      {light.map(([a, b], i) => (
        <line key={`l${i}`} x1={P(a)[0]} y1={P(a)[1]} x2={P(b)[0]} y2={P(b)[1]} stroke={LIGHT} strokeWidth={3.5 * sc} strokeLinecap="round" />
      ))}
      {dark.map(([a, b], i) => (
        <line key={`d${i}`} x1={P(a)[0]} y1={P(a)[1]} x2={P(b)[0]} y2={P(b)[1]} stroke={INK} strokeWidth={5.5 * sc} strokeLinecap="round" />
      ))}
      {dots &&
        dotsN(d).map((v) => (
          <circle key={v.join(',')} cx={P(v)[0]} cy={P(v)[1]} r={(vis(v) ? 9 : 6.5) * sc} fill={vis(v) ? INK : HID} />
        ))}
    </g>
  );
};
/** Edges light up in a ripple from the start corner. */
const Glow: React.FC<{ P: Proj; es: [V, V][]; a: number; span: number; b?: number; w?: number; color?: string; breathe?: boolean }> = ({ P, es, a, span, b, w = 9, color, breathe }) => {
  const f = useCurrentFrame();
  const o = (b === undefined ? 1 : 1 - ease(f, b, 10)) * (breathe ? 0.8 + 0.2 * Math.sin(f / 7) : 1);
  if (o < 0.01) return null;
  const sum = (p: V, q: V) => p[0] + q[0] + p[1] + q[1] + p[2] + q[2];
  const mx = Math.max(...es.map(([p, q]) => sum(p, q)));
  return (
    <g opacity={o}>
      {es.map(([p, q], i) => (
        <Seg key={i} P={P} a={p} b={q} color={color} w={w} o={ease(f, a + (span * sum(p, q)) / mx, 10)} />
      ))}
    </g>
  );
};
const AntAt: React.FC<{ P: Proj; v?: V; o?: number; s?: number; wiggle?: number; pos?: Pt }> = ({ P, v = A0, o = 1, s = 0.95, wiggle = -40, pos }) => {
  const [x, y] = pos ?? P(v);
  return <Ant x={x - 4} y={y - 22} s={s} o={o} wiggle={wiggle} />;
};
const Flag: React.FC<{ P: Proj; v?: V; start?: number; s?: number }> = ({ P, v = B2, start = 0, s = 1 }) => {
  const f = useCurrentFrame();
  const p = start < 0 ? 1 : pop(f, start);
  if (p <= 0.01) return null;
  const [x, y] = P(v);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * p})`}>
      <line x1={0} y1={0} x2={0} y2={-84} stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <polygon points="0,-84 60,-64 0,-44" fill={ERR} />
      <circle r={11} fill={INK} />
    </g>
  );
};
/** The 8 small cubes: pull apart (g = 1) and snap together (g = 0). */
const Pieces: React.FC<{ P: Proj; g: number; m?: number }> = ({ P, g, m = 0 }) => {
  const es = edgesN([1, 1, 1]);
  return (
    <g>
      {range(8).map((n) => {
        const i = n & 1;
        const j = (n >> 1) & 1;
        const k = (n >> 2) & 1;
        // m: 0 = 2x2x2, 1 = 4x2x1 (the top layer slides down and to the right)
        const lift = Math.sin(m * Math.PI) * 0.9 * k;
        const o: V = [i + 2 * k * m + (i - 0.5) * 0.25 * g, j + (j - 0.5) * 0.25 * g, k * (1 - m) + lift + (k - 0.5) * 0.25 * g];
        return (
          <g key={n}>
            {es.map(([a, b], q) => {
              const pa = P([a[0] + o[0], a[1] + o[1], a[2] + o[2]]);
              const pb = P([b[0] + o[0], b[1] + o[1], b[2] + o[2]]);
              return <line key={q} x1={pa[0]} y1={pa[1]} x2={pb[0]} y2={pb[1]} stroke={INK} strokeWidth={5} strokeLinecap="round" />;
            })}
          </g>
        );
      })}
    </g>
  );
};
const CubeFig: React.FC<{ P?: Proj; d?: Dims; ant?: number; flag?: number; children?: React.ReactNode }> = ({ P = PM, d = D2, ant = -1, flag = -1, children }) => {
  const f = useCurrentFrame();
  return (
    <Fig>
      <Grid P={P} d={d} />
      {children}
      <AntAt P={P} o={ant < 0 ? 1 : ease(f, ant, 8)} />
      <Flag P={P} v={d} start={flag} />
    </Fig>
  );
};
const ArcArr: React.FC<{ a: Pt; b: Pt; from: number; to?: number; color?: string; rise?: number }> = ({ a, b, from, to, color = UP, rise = 190 }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to === undefined ? 1 : 1 - ease(f, to, 8));
  if (o < 0.002) return null;
  const c: Pt = [(a[0] + b[0]) / 2, a[1] - rise];
  const ux0 = b[0] - c[0];
  const uy0 = b[1] - c[1];
  const L = Math.hypot(ux0, uy0);
  const ux = ux0 / L;
  const uy = uy0 / L;
  const tip: Pt = [b[0] - ux * 46, b[1] - uy * 46];
  const st: Pt = [a[0] + 0, a[1] - 40];
  const hl = 30;
  const hw = 17;
  return (
    <g opacity={o}>
      <path d={`M ${st[0]} ${st[1]} Q ${c[0]} ${c[1]} ${tip[0] - ux * hl * 0.6} ${tip[1] - uy * hl * 0.6}`} stroke={color} strokeWidth={9} fill="none" strokeLinecap="round" />
      <polygon points={`${tip[0]},${tip[1]} ${tip[0] - ux * hl - uy * hw},${tip[1] - uy * hl + ux * hw} ${tip[0] - ux * hl + uy * hw},${tip[1] - uy * hl - ux * hw}`} fill={color} />
    </g>
  );
};

// ---------- shared scene bits ----------
const PROMPT = 'A 2 by 2 by 2 cube is built from 8 small cubes. An ant walks along the edges of the small cubes from one corner of the big cube to the opposite corner, taking a shortest route. How many different shortest routes are there?';
const PROMPT2 = 'The 8 small cubes are stacked into a box that is 4 long, 2 deep and 1 tall. An ant walks along the edges of the small cubes from one corner to the opposite corner, taking a shortest route. How many different shortest routes are there?';
const TopPrompt: React.FC<{ text: string }> = ({ text }) => (
  <Card x={100} y={124} w={1720} start={0} style={{ fontSize: 33, fontWeight: 600, lineHeight: 1.3, padding: '14px 30px' }}>
    {text}
  </Card>
);
const sxs = (n: number, x0: number, step: number) => (i: number) => x0 + i * step;

// =========== SCENES ===========

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Lf = scene.lines[0].frames;
  return (
    <Bg>
      <Fig>
        <Grid P={PM} />
        <Glow P={PM} es={edgesN(D2)} a={Math.round(Lf * 0.12)} span={Math.round(Lf * 0.55)} b={Math.round(Lf * 0.93)} w={8} />
        <AntAt P={PM} wiggle={5 * Math.sin(f / 6) - 40} />
      </Fig>
    </Bg>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (n: number, t = 0) => at(scene, n - 1, t);
  const g = ease(f, L(1, 0.75), 12) * (1 - ease(f, L(2, 0.5), 20));
  const split = g > 0.001 || f > L(1, 0.75) - 1 && f < L(2, 0.5) + 22;
  return (
    <Bg>
      <Fig>
        {split ? <Pieces P={PM} g={g} /> : <Grid P={PM} />}
        <AntAt P={PM} />
        <Flag P={PM} start={L(3, 0.6)} />
        <Pulse p={PM(A0)} a={L(3, 0.1)} b={L(3, 0.55)} />
        <Pulse p={PM(B2)} a={L(3, 0.6)} b={L(4, 0)} />
      </Fig>
      <Card x={1000} y={100} w={880} start={L(2, 0.05)} style={{ fontSize: 42, fontWeight: 700, lineHeight: 1.3 }}>
        A 2 by 2 by 2 cube is built from 8 small cubes.
      </Card>
      <Card x={1000} y={270} w={880} start={L(3, 0.05)} style={{ fontSize: 42, fontWeight: 700, lineHeight: 1.3 }}>
        An ant walks along the edges of the small cubes from one corner of the big cube to the opposite corner, taking a shortest route.
      </Card>
      <Card x={1000} y={560} w={880} start={L(4, 0.05)} style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.3 }}>
        How many different shortest routes are there?
      </Card>
      <ChRow x={1000} y={760} start={(i) => L(5, 0.1 + 0.08 * i)} pulse={(i) => L(5, 0.15 + 0.17 * i)} />
    </Bg>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (n: number, t = 0) => at(scene, n - 1, t);
  const inner = edgesN(D2).filter(([a, b]) => !isFrame(a, b, D2));
  return (
    <Bg>
      <Fig>
        <Grid P={PM} />
        <Glow P={PM} es={inner} a={L(1, 0.1)} span={30} w={9} color={OK} breathe />
        <AntAt P={PM} />
        <Flag P={PM} start={-1} />
      </Fig>
      <Vis a={L(1, 0.1)}>
        <Say x={1000} y={200} start={L(1, 0.1)} size={54} color={OKD} w={850}>The inside edges count too</Say>
      </Vis>
      <Vis a={L(2, 0.05)}>
        <Say x={1000} y={400} start={L(2, 0.05)} size={54} w={850}>Count every route that uses as few edges as possible</Say>
        <Tag x={1000} y={640} start={L(2, 0.55)} size={50} color={BACK}>goal: count the shortest routes</Tag>
      </Vis>
    </Bg>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <CubeFig P={PS} />
    <TopPrompt text={PROMPT} />
    <ChRow x={1000} y={292} start={() => 0} size={42} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.85)', transformOrigin: '1500px 800px' }}>
      <Countdown scene={scene} seconds={5} x={1500} y={612} tick={TICK} />
    </div>
  </Bg>
);

// ---------- solution 1 ----------
const ROUTE: V[] = [[0, 0, 0], [1, 0, 0], [1, 0, 1], [1, 1, 1], [1, 2, 1], [1, 2, 2], [2, 2, 2]];
const KINDS = ['R', 'U', 'K', 'K', 'U', 'R'];

const Moves: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (n: number, t = 0) => at(scene, n - 1, t);
  const L4 = scene.lines[3].frames;
  const rowY = [170, 300, 430];
  const rp = 6 * ease(f, L(4, 0.42), Math.round(L4 * 0.5));
  const seg = Math.min(5, Math.floor(rp));
  const pos = lerp2(PM(ROUTE[seg]), PM(ROUTE[seg + 1]), Math.min(1, rp - seg));
  const lx = (i: number) => 1000 + i * 140;
  return (
    <Bg>
      <Fig>
        <Grid P={PM} />
        <VisG a={L(1, 0.3)} b={L(2, 0)}>
          <Arr P={PM} a={[0, 0, 0]} b={[1, 0, 0]} from={L(1, 0.35)} />
          <Arr P={PM} a={[0, 0, 0]} b={[0, 1, 0]} from={L(1, 0.5)} />
          <Arr P={PM} a={[0, 0, 0]} b={[0, 0, 1]} from={L(1, 0.65)} />
        </VisG>
        <Route P={PM} path={ROUTE} p={rp} w={14} />
        <AntAt P={PM} pos={rp > 0 ? pos : undefined} />
        <Flag P={PM} start={-1} />
      </Fig>
      <Vis a={L(1, 0.35)} b={L(2, 0)}>
        <Tag x={1000} y={200} start={L(1, 0.35)} size={54} color={RIGHT2}>right</Tag>
        <Tag x={1000} y={320} start={L(1, 0.5)} size={54} color={BACK}>back</Tag>
        <Tag x={1000} y={440} start={L(1, 0.65)} size={54} color={UP}>up</Tag>
      </Vis>
      <Vis a={L(2, 0.05)} b={L(4, 0)}>
        {(['R', 'K', 'U'] as const).map((k, i) => (
          <Chip key={k} kind={k} x={1000} y={rowY[i]} s={100} o={ease(f, L(2, 0.35 + 0.2 * i), 10)} />
        ))}
        {range(3).map((i) => (
          <div key={i} style={{ position: 'absolute', left: 1130, top: rowY[i] + 8, ...fadeUp(f, L(2, 0.4 + 0.2 * i), 10) }}>
            <Tex tex="\times 2" size={74} />
          </div>
        ))}
      </Vis>
      <Vis a={L(3, 0.02)} b={L(4, 0)}>
        <div style={{ position: 'absolute', left: 1000, top: 580, ...fadeUp(f, L(3, 0.05), 12) }}>
          <Tex tex="2 + 2 + 2 = 6" size={80} />
        </div>
        <Tag x={1000} y={700} start={L(3, 0.1)} size={48}>6 moves</Tag>
        {(['L', 'F', 'D'] as const).map((k, i) => (
          <Chip key={k} kind={k} x={1420 + i * 150} y={250} s={110} o={ease(f, L(3, 0.4 + 0.12 * i), 10)} bad={L(3, 0.5 + 0.12 * i)} />
        ))}
        <Tag x={1420} y={150} start={L(3, 0.38)} color={ERR} size={46}>never these</Tag>
      </Vis>
      <Vis a={L(4, 0.02)}>
        {range(6).map((i) => (
          <Slot key={i} x={lx(i)} y={290} s={120} o={ease(f, L(4, 0.1 + 0.03 * i), 8)} />
        ))}
        {KINDS.map((k, i) => (
          <Drop key={i} kind={k} x={lx(i)} y={290} s={120} at={L(4, 0.45 + 0.08 * i)} />
        ))}
        <Say x={1000} y={170} start={L(4, 0.05)} size={50} w={850}>one route = one list of 6 moves</Say>
      </Vis>
    </Bg>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (n: number, t = 0) => at(scene, n - 1, t);
  const S = 124;
  const sx = sxs(6, 1000, 146);
  const SY = 290;
  const ky = (n: number) => L(n, 0);
  const swap = ease(f, L(3, 0.1), 16);
  const swapDone = ease(f, L(3, 0.55), 16);
  const x1 = sx(0) + (sx(3) - sx(0)) * swap;
  const x2 = sx(3) + (sx(0) - sx(3)) * swap;
  void ky;
  void swapDone;
  const hop1 = L(2, 0.05);
  return (
    <Bg>
      <Fig>
        <Grid P={PM} />
        <AntAt P={PM} />
        <Flag P={PM} start={-1} />
      </Fig>
      <Vis>
        {range(6).map((i) => (
          <Slot key={i} x={sx(i)} y={SY} s={S} num={String(i + 1)} o={ease(f, L(1, 0.35 + 0.08 * i), 8)} />
        ))}
      </Vis>
      {/* L2: two R chips choose slots */}
      <Vis a={hop1} b={L(3, 0)}>
        <HopChip kind="R" xs={range(6).map(sx)} times={range(6).map((i) => L(2, 0.38 + 0.03 * i))} y={SY} s={S} tx={sx(0)} ts={L(2, 0.58)} />
        <HopChip kind="R" xs={[1, 2, 3, 4, 5].map(sx)} times={range(5).map((i) => L(2, 0.62 + 0.035 * i))} y={SY} s={S} tx={sx(3)} ts={L(2, 0.8)} />
        <Tag x={1000} y={510} start={L(2, 0.4)} end={L(2, 0.61)} size={44} color={RIGHT}>6 choices</Tag>
        <Tag x={1000} y={510} start={L(2, 0.62)} end={L(3, 0)} size={44} color={RIGHT2}>5 choices</Tag>
      </Vis>
      <Vis a={L(3, 0)} b={L(4, 0)}>
        <Chip kind="R" x={x1} y={SY} s={S} />
        <Chip kind="R" x={x2} y={SY} s={S} color={RIGHT2} />
        <Chip kind="R" x={sx(0)} y={SY} s={S} o={0} />
      </Vis>
      <Vis a={L(4, 0)}>
        <Chip kind="R" x={sx(0)} y={SY} s={S} />
        <Chip kind="R" x={sx(3)} y={SY} s={S} color={RIGHT2} />
      </Vis>
      <Vis a={L(2, 0.8)} b={L(3, 0.5)}>
        <Eq x={1000} y={600} left="6 \times 5 =" right="30" a={L(2, 0.82)} b={L(2, 0.91)} size={86} />
      </Vis>
      <Vis a={L(3, 0.55)} b={L(4, 0.5)}>
        <Eq x={1000} y={600} left="30 \div 2 =" right="15" a={L(3, 0.6)} b={L(3, 0.9)} size={86} />
      </Vis>
      {/* L4: backs */}
      <Vis a={L(4, 0.05)}>
        <Drop kind="K" x={sx(1)} y={SY} s={S} at={L(4, 0.5)} />
        <Drop kind="K" x={sx(5)} y={SY} s={S} at={L(4, 0.6)} />
        <Tag x={1000} y={510} start={L(4, 0.05)} end={L(5, 0)} size={44} color={BACK}>4 slots left</Tag>
      </Vis>
      <Vis a={L(4, 0.45)} b={L(5, 0.5)}>
        <Eq x={1000} y={600} left="4 \times 3 \div 2 =" right="6" a={L(4, 0.5)} b={L(4, 0.85)} size={86} />
      </Vis>
      {/* L5: ups */}
      <Vis a={L(5, 0)}>
        <Drop kind="U" x={sx(2)} y={SY} s={S} at={L(5, 0.25)} />
        <Drop kind="U" x={sx(4)} y={SY} s={S} at={L(5, 0.4)} />
      </Vis>
      <Vis a={L(5, 0.45)} b={L(6, 0)}>
        <Eq x={1000} y={600} left="1 \text{ way:}" right="\times 1" a={L(5, 0.5)} b={L(5, 0.75)} size={86} />
      </Vis>
      <Vis a={L(6, 0.1)} b={L(7, 0)}>
        <Eq x={1000} y={600} left="15 \times 6 =" right="?" a={L(6, 0.15)} b={L(6, 0.6)} size={96} color={BACK} />
      </Vis>
      <Vis a={L(7, 0)} b={L(8, 0.3)}>
        <Answer x={1180} y={720} value="90" start={L(7, 0.95)} chime={CHIME} />
      </Vis>
      <Vis a={L(8, 0.3)}>
        <ChRow x={1000} y={620} start={(i) => L(8, 0.3 + 0.03 * i)} hl={{ i: 3, at: L(8, 0.6) }} size={52} />
        <MarkIcon ok x={1750} y={720} size={90} start={L(8, 0.65)} />
      </Vis>
    </Bg>
  );
};

// ---------- solution 2: number the corners ----------
const LX = [230, 800, 1370];
const NX = (z: number, x: number) => LX[z] + x * 170;
const NY = (y: number) => 640 - y * 170;
const nodePt = (v: V): Pt => [NX(v[2], v[0]), NY(v[1])];
const PN: Proj = nodePt;
const LAYERS = ['bottom layer', 'middle layer', 'top layer'];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (n: number, t = 0) => at(scene, n - 1, t);
  const fillAt = (x: number, y: number, z: number): number => {
    if (z === 0) return x + y === 0 ? L(1, 0.6) : L(3, 0.1 + 0.12 * (x + y));
    if (z === 1) {
      if (x === 1 && y === 1) return L(4, 0.75);
      if (x === 2 && y === 2) return L(5, 0.8);
      if (x + y === 3) return L(5, 0.3);
      return L(4, 0.12 + 0.1 * (x + y));
    }
    if (x === 2 && y === 2) return L(7, 0.88);
    if (x === 1 && y === 2) return L(7, 0.12);
    if (x === 2 && y === 1) return L(7, 0.28);
    return L(6, 0.08 + 0.06 * (x + y));
  };
  const nodes = dotsN([2, 2, 2]);
  return (
    <Bg>
      <Fig>
        {range(3).map((z) => (
          <g key={z} opacity={ease(f, L(1, 0.05 + 0.1 * z), 10)}>
            {range(3).map((i) => (
              <g key={i}>
                <line x1={NX(z, 0)} y1={NY(i)} x2={NX(z, 2)} y2={NY(i)} stroke="#d5dae4" strokeWidth={6} strokeLinecap="round" />
                <line x1={NX(z, i)} y1={NY(0)} x2={NX(z, i)} y2={NY(2)} stroke="#d5dae4" strokeWidth={6} strokeLinecap="round" />
              </g>
            ))}
          </g>
        ))}
        {/* L2: the three neighbors of the middle center */}
        <VisG a={L(2, 0)} b={L(3, 0)}>
          <Arr P={PN} a={[0, 1, 1]} b={[1, 1, 1]} from={L(2, 0.45)} />
          <Arr P={PN} a={[1, 0, 1]} b={[1, 1, 1]} from={L(2, 0.6)} />
          <ArcArr a={nodePt([1, 1, 0])} b={nodePt([1, 1, 1])} from={L(2, 0.75)} />
        </VisG>
        <VisG a={L(4, 0.05)} b={L(4, 0.7)}>
          <ArcArr a={nodePt([1, 1, 0])} b={nodePt([1, 1, 1])} from={L(4, 0.08)} />
        </VisG>
        {/* L6: the three neighbors of the last top corner */}
        <VisG a={L(6, 0.3)} b={L(7, 0.7)}>
          <Arr P={PN} a={[1, 2, 2]} b={[2, 2, 2]} from={L(6, 0.35)} />
          <Arr P={PN} a={[2, 1, 2]} b={[2, 2, 2]} from={L(6, 0.45)} />
          <ArcArr a={nodePt([2, 2, 1])} b={nodePt([2, 2, 2])} from={L(6, 0.55)} rise={70} />
          <Pulse p={nodePt([2, 2, 1])} a={L(6, 0.6)} b={L(7, 0)} />
        </VisG>
        {nodes.map((v) => {
          const [x, y, z] = v;
          const start = x + y + z === 0;
          const last = x === 2 && y === 2 && z === 2;
          const mid = z === 1 && x === 1 && y === 1;
          return (
            <Num key={v.join(',')} p={nodePt(v)} show={L(1, 0.1 + 0.015 * (x + y + 3 * z))} fill={fillAt(x, y, z)} val={String(multi(x, y, z))} tone={start ? 'ring' : last ? 'ok' : mid ? 'n' : 'n'} r={42} size={44} />
          );
        })}
      </Fig>
      {range(3).map((z) => (
        <Say key={z} x={LX[z] + 170} y={175} start={L(1, 0.1 + 0.08 * z)} size={48} color={INK} center>
          {LAYERS[z]}
        </Say>
      ))}
      <Vis a={L(2, 0.05)} b={L(3, 0)}>
        <Say x={960} y={750} start={L(2, 0.05)} size={46} center color={BACK}>a corner is reached from the left, the front or below</Say>
      </Vis>
      <Vis a={L(4, 0.5)} b={L(5, 0)}>
        <Eq x={680} y={730} left="2 + 2 + 2 =" right="6" a={L(4, 0.55)} b={L(4, 0.8)} size={66} />
      </Vis>
      <Vis a={L(5, 0.1)} b={L(5, 0.55)}>
        <Eq x={680} y={730} left="3 + 3 + 6 =" right="12" a={L(5, 0.15)} b={L(5, 0.3)} size={66} />
      </Vis>
      <Vis a={L(5, 0.55)} b={L(6, 0)}>
        <Eq x={620} y={730} left="12 + 12 + 6 =" right="30" a={L(5, 0.6)} b={L(5, 0.8)} size={66} />
      </Vis>
      <Vis a={L(7, 0.5)} b={L(8, 0)}>
        <Eq x={620} y={730} left="30 + 30 + 30 =" right="90" a={L(7, 0.55)} b={L(7, 0.88)} size={66} />
        <ChimeAt at={L(7, 1)} />
      </Vis>
      <Vis a={L(8, 0.05)}>
        <Tag x={960} y={740} start={L(8, 0.1)} size={48} center color={BACK}>Best when some edges are blocked</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; letter: string; value: string; sum?: string; start: number; sumAt?: number }> = ({ y, letter, value, sum, start, sumAt }) => {
  const f = useCurrentFrame();
  return (
    <Card x={1000} y={y} w={880} start={start} style={{ display: 'flex', alignItems: 'center', gap: 26, padding: '16px 30px' }}>
      <div style={{ width: 78, height: 78, borderRadius: '50%', background: ERR, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{letter}</div>
      <Tex tex={value} size={66} />
      {sum && (
        <div style={{ opacity: ease(f, sumAt ?? start, 10) }}>
          <Tex tex={sum} size={66} color="#6b7385" />
        </div>
      )}
      <MarkIcon ok={false} size={56} x={800} y={30} start={start + 6} />
    </Card>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (n: number, t = 0) => at(scene, n - 1, t);
  const miss: V[] = [[0, 0, 0], [1, 0, 0], [2, 0, 0], [2, 1, 0], [2, 2, 0], [2, 2, 1], [2, 2, 2]];
  const rp = 6 * ease(f, L(3, 0.45), 40);
  const cen = PM([1, 1, 1]);
  const pa = ease(f, L(1, 0.3), 8) * (1 - ease(f, L(2, 0), 8));
  const gl = ease(f, L(2, 0.15), 10) * (1 - ease(f, L(4, 0), 10));
  return (
    <Bg>
      <Fig>
        <Grid P={PM} />
        {pa > 0.01 &&
          dotsN(D2).map((v) => (
            <circle key={v.join(',')} cx={PM(v)[0]} cy={PM(v)[1]} r={20 + 6 * Math.sin(f / 5)} fill="none" stroke={ERR} strokeWidth={6} opacity={pa} />
          ))}
        {gl > 0.01 && (
          <>
            <circle cx={cen[0]} cy={cen[1]} r={34 + 8 * Math.sin(f / 5)} fill={BACK} fillOpacity={0.28 * gl} stroke={BACK} strokeWidth={7} opacity={gl} />
            <circle cx={cen[0]} cy={cen[1]} r={13} fill={BACK} opacity={gl} />
          </>
        )}
        <Route P={PM} path={miss} p={rp} w={14} />
        <AntAt P={PM} />
        <Flag P={PM} start={-1} />
      </Fig>
      <TrapCard y={110} letter="A" value="27" sum="= 3 \times 3 \times 3" start={L(1, 0.15)} sumAt={L(1, 0.3)} />
      <TrapCard y={270} letter="B" value="36" sum="= 6 \times 6" start={L(2, 0.1)} sumAt={L(3, 0.1)} />
      <TrapCard y={430} letter="C" value="60" sum="= 15 \times 4" start={L(5, 0.1)} sumAt={L(5, 0.2)} />
      <TrapCard y={590} letter="E" value="216" sum="= 6 \times 6 \times 6" start={L(4, 0.1)} sumAt={L(4, 0.6)} />
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (n: number, t = 0) => at(scene, n - 1, t);
  const m = ease(f, L(1, 0.4), 40);
  const done = f >= L(1, 0.4) + 45;
  return (
    <Bg>
      <Fig>
        {done ? <Grid P={PV} d={D4} /> : <Pieces P={PV} g={0} m={m} />}
        <Glow P={PV} es={edgesN(D4)} a={L(2, 0.15)} span={40} b={L(3, 0)} w={8} color={OK} />
        <AntAt P={PV} o={ease(f, L(2, 0.05), 8)} />
        <Flag P={PV} v={B4} start={L(2, 0.4)} />
        <Lab x={PV([2, 0, 0])[0]} y={PV([2, 0, 0])[1] + 56} t="4" o={ease(f, L(1, 0.8), 10)} />
        <Lab x={PV([4, 1, 0])[0] + 50} y={PV([4, 1, 0])[1] + 6} t="2" o={ease(f, L(1, 0.85), 10)} />
        <Lab x={PV([0, 0, 0.5])[0] - 50} y={PV([0, 0, 0.5])[1]} t="1" o={ease(f, L(1, 0.9), 10)} />
      </Fig>
      <Card x={1100} y={150} w={760} start={L(1, 0.05)} style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.3 }}>
        The same 8 small cubes, now stacked into a 4 by 2 by 1 box.
      </Card>
      <Vis a={L(3, 0.1)}>
        <Say x={1100} y={450} start={L(3, 0.1)} size={56} w={640}>How many shortest routes?</Say>
      </Vis>
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <CubeFig P={PV} d={D4} />
    <TopPrompt text={PROMPT2} />
    <Countdown scene={scene} seconds={5} x={1500} y={612} tick={TICK} />
  </Bg>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (n: number, t = 0) => at(scene, n - 1, t);
  const sx = sxs(7, 1060, 112);
  const S = 100;
  const SY = 250;
  return (
    <Bg>
      <CubeFig P={PV} d={D4} />
      <Vis a={L(1, 0.05)} b={L(2, 0)}>
        {[['R', '4'], ['K', '2'], ['U', '1']].map(([k, n], i) => (
          <div key={k}>
            <Chip kind={k} x={1060} y={170 + i * 130} s={100} o={ease(f, L(1, 0.3 + 0.2 * i), 10)} />
            <div style={{ position: 'absolute', left: 1190, top: 178 + i * 130, ...fadeUp(f, L(1, 0.35 + 0.2 * i), 10) }}>
              <Tex tex={`\\times ${n}`} size={74} />
            </div>
          </div>
        ))}
        <Tag x={1060} y={580} start={L(1, 0.7)} size={50}>7 moves</Tag>
      </Vis>
      <Vis a={L(2, 0)}>
        {range(7).map((i) => (
          <Slot key={i} x={sx(i)} y={SY} s={S} o={ease(f, L(2, 0.02 + 0.03 * i), 8)} />
        ))}
      </Vis>
      <Vis a={L(2, 0)} b={L(3, 0)}>
        <HopChip kind="U" xs={range(7).map(sx)} times={range(7).map((i) => L(2, 0.1 + 0.07 * i))} y={SY} s={S} tx={sx(2)} ts={L(2, 0.7)} />
        <Tag x={1060} y={400} start={L(2, 0.15)} size={46} color={UP}>7 choices</Tag>
      </Vis>
      <Vis a={L(3, 0)}>
        <Chip kind="U" x={sx(2)} y={SY} s={S} />
      </Vis>
      <Vis a={L(3, 0.1)}>
        <Drop kind="K" x={sx(0)} y={SY} s={S} at={L(3, 0.15)} />
        <Drop kind="K" x={sx(5)} y={SY} s={S} at={L(3, 0.3)} />
      </Vis>
      <Vis a={L(3, 0.1)} b={L(4, 0.5)}>
        <Eq x={1060} y={440} left="6 \times 5 \div 2 =" right="15" a={L(3, 0.4)} b={L(3, 0.8)} size={80} />
      </Vis>
      <Vis a={L(4, 0.5)} b={L(5, 0)}>
        <Eq x={1060} y={440} left="7 \times 15 =" right="?" a={L(4, 0.55)} b={L(4, 0.6)} size={90} color={BACK} />
      </Vis>
      <Vis a={L(4, 0.05)}>
        {[1, 3, 4, 6].map((q, i) => (
          <Drop key={q} kind="R" x={sx(q)} y={SY} s={S} at={L(4, 0.05 + 0.1 * i)} />
        ))}
      </Vis>
      <Vis a={L(5, 0)}>
        <Answer x={1250} y={600} value="105" start={L(5, 0.95)} chime={CHIME} />
      </Vis>
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (n: number, t = 0) => at(scene, n - 1, t);
  const sx = sxs(6, 560, 140);
  const swap = ease(f, L(2, 0.4), 18);
  const xR1 = sx(0) + (sx(5) - sx(0)) * swap;
  const xR2 = sx(5) + (sx(0) - sx(5)) * swap;
  return (
    <Bg>
      <Vis b={L(2, 0)}>
        <Card x={260} y={170} w={1400} start={L(1, 0.05)} style={{ fontSize: 58, fontWeight: 800, lineHeight: 1.25, textAlign: 'center' }}>
          Write each route as a list of moves. Count the orders.
        </Card>
      </Vis>
      <Vis a={L(2, 0.02)} b={L(3, 0.2)}>
        <Card x={260} y={170} w={1400} start={L(2, 0.05)} style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.25, textAlign: 'center' }}>
          A move repeats? Swapping its copies is the same route.
        </Card>
      </Vis>
      <Vis b={L(3, 0.2)}>
        {range(6).map((i) => (
          <Slot key={i} x={sx(i)} y={470} s={120} o={ease(f, L(1, 0.2 + 0.05 * i), 8)} />
        ))}
        {[1, 2, 3, 4].map((q) => (
          <Chip key={q} kind={KINDS[q]} x={sx(q)} y={470} s={120} o={ease(f, L(1, 0.4 + 0.1 * q), 10)} />
        ))}
        <Chip kind="R" x={xR1} y={470} s={120} o={ease(f, L(1, 0.4), 10)} />
        <Chip kind="R" x={xR2} y={470} s={120} o={ease(f, L(1, 0.85), 10)} color={RIGHT2} />
      </Vis>
      <SignOff start={L(3, 0.1)} text="Bye for now!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-moves': Moves,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the cube of 8 small cubes, the ant at one corner, the flag at the other, no route ----------
export const Thumb: React.FC = () => {
  const P = mkProj(60, 520, 165, 165, 78, 56);
  const A = P(A0);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Which Way</span>, <span key="b" style={{ color: BACK }}>Up?</span>]}>
      <svg viewBox="0 -40 680 620" style={{ width: '100%', height: '100%' }}>
        <Grid P={P} sc={1.15} />
        <Ant x={A[0] - 6} y={A[1] - 26} s={1.2} wiggle={-40} />
        <Flag P={P} v={B2} start={-1} s={1.15} />
      </svg>
    </ThumbFrame>
  );
};
