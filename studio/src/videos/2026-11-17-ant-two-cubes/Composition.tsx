import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-17-ant-two-cubes';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- colours: one meaning each ----------
const RIGHT = '#7b61ff';
const RIGHT2 = '#4b2fd6';
const UP = '#f59e0b';
const BACK = '#0ea5e9';
const ERR = '#ef4343';
const OK = '#21c45d';
const OKD = '#14803d';
const HID = '#b8bfcc';
const INK = '#333333';
const GREYC = '#a3aab8';

// ---------- geometry ----------
type Pt = [number, number];
type V = [number, number, number]; // (i right, j up, k back)
type Proj = (v: V) => Pt;
const mkProj = (ox: number, oy: number, dx: number, dy: number, bx: number, by: number): Proj => ([i, j, k]) => [ox + dx * i + bx * k, oy - dy * j - by * k];
const P2 = mkProj(240, 760, 300, 300, 150, 105); // two-cube box, main stage
const P3 = mkProj(200, 760, 250, 250, 125, 90); // three-cube box
const PM = mkProj(110, 710, 220, 220, 110, 77); // mini two-cube box (traps)
const PM1 = mkProj(110, 710, 220, 220, 110, 77);

const edgesOf = (n: number): [V, V][] => {
  const out: [V, V][] = [];
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= 1; j++)
      for (let k = 0; k <= 1; k++) {
        if (i < n) out.push([[i, j, k], [i + 1, j, k]]);
        if (j < 1) out.push([[i, j, k], [i, j + 1, k]]);
        if (k < 1) out.push([[i, j, k], [i, j, k + 1]]);
      }
  return out;
};
const visibleEdge = (a: V, b: V, n: number) => (a[2] === 0 && b[2] === 0) || (a[1] === 1 && b[1] === 1) || (a[0] === n && b[0] === n);
const axisColor = (a: V, b: V) => (a[0] !== b[0] ? RIGHT : a[1] !== b[1] ? UP : BACK);
const lerp2 = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const A0: V = [0, 0, 0];
const B2: V = [2, 1, 1];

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
const Crumb: React.FC<{ x: number; y: number; s?: number; o?: number; spark?: number }> = ({ x, y, s = 1, o = 1, spark = 0 }) => {
  const f = useCurrentFrame();
  const k = 1 + 0.18 * Math.sin((f - spark) / 5);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <path d="M -26 6 L -10 -18 L 14 -22 L 28 -2 L 20 20 L -12 22 Z" fill="#f2c15c" stroke="#b07a1a" strokeWidth={4} strokeLinejoin="round" />
      <circle cx={-6} cy={0} r={3.5} fill="#b07a1a" />
      <circle cx={10} cy={6} r={3} fill="#b07a1a" />
      <g transform={`translate(-36 -34) scale(${k})`} fill="#f59e0b">
        <path d="M0 -20 Q2 -2 20 0 Q2 2 0 20 Q-2 2 -20 0 Q-2 -2 0 -20 Z" />
      </g>
    </g>
  );
};

// ---------- the box ----------
const Box: React.FC<{ P: Proj; n?: number; o?: number; scale?: number; glue?: number; tx?: number; dim?: number; dots?: boolean; skip?: (a: V, b: V) => boolean; only?: (a: V, b: V) => boolean }> = ({ P, n = 2, o = 1, scale = 1, glue = 0, tx = 0, dim = 1, dots = true, skip, only }) => {
  const es = edgesOf(n).filter(([a, b]) => (!skip || !skip(a, b)) && (!only || only(a, b)));
  const hidden = es.filter(([a, b]) => !visibleEdge(a, b, n));
  const vis = es.filter(([a, b]) => visibleEdge(a, b, n));
  const ptKey = (v: V) => v.join(',');
  const used = new Map<string, { v: V; hid: boolean }>();
  for (const [a, b] of es) {
    const vv = visibleEdge(a, b, n);
    for (const v of [a, b]) {
      const prev = used.get(ptKey(v));
      used.set(ptKey(v), { v, hid: prev ? prev.hid && !vv : !vv });
    }
  }
  const gl = [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]] as V[];
  return (
    <g opacity={o * dim} transform={`translate(${tx} 0)`}>
      {glue > 0 && n === 2 && <polygon points={gl.map((v) => P(v).join(',')).join(' ')} fill={RIGHT} fillOpacity={0.2 * glue} />}
      {hidden.map(([a, b], i) => (
        <line key={`h${i}`} x1={P(a)[0]} y1={P(a)[1]} x2={P(b)[0]} y2={P(b)[1]} stroke={HID} strokeWidth={4 * scale} strokeDasharray={`${14 * scale} ${12 * scale}`} strokeLinecap="round" />
      ))}
      {vis.map(([a, b], i) => (
        <line key={`v${i}`} x1={P(a)[0]} y1={P(a)[1]} x2={P(b)[0]} y2={P(b)[1]} stroke={INK} strokeWidth={5 * scale} strokeLinecap="round" />
      ))}
      {dots &&
        [...used.values()].map(({ v, hid }) => (
          <circle key={ptKey(v)} cx={P(v)[0]} cy={P(v)[1]} r={(hid ? 7 : 10) * scale} fill={hid ? HID : INK} />
        ))}
    </g>
  );
};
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
  const bg = !filled ? '#fff' : tone === 'ok' ? '#dff7e8' : tone === 'bad' ? '#fde4e4' : tone === 'ring' ? '#ece8ff' : '#d3f3e6';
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
const VALS = ['6', '8', '10', '12', '24'];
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

// =========== SCENES ===========

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines[0].frames;
  const a = ease(f, Math.round(L * 0.6), 10) * (1 - ease(f, Math.round(L * 0.92), 12));
  const A = P2(A0);
  const B = P2(B2);
  const wig = 5 * Math.sin(f / 6);
  return (
    <Bg>
      <Fig>
        <Box P={P2} />
        <Lab x={185} y={815} t="A" />
        <Lab x={1062} y={308} t="B" />
        <line x1={A[0] + 40} y1={A[1] - 30} x2={lerp2(A, B, 0.9)[0]} y2={lerp2(A, B, 0.9)[1]} stroke={HID} strokeWidth={7} strokeDasharray="16 14" strokeLinecap="round" opacity={a} />
        <Ant x={A[0] - 4} y={A[1] - 30} s={1.1} wiggle={wig - 40} />
        <Crumb x={B[0]} y={B[1] - 8} s={1.0} spark={0} />
      </Fig>
    </Bg>
  );
};

const QCard: React.FC<{ scene: Scene }> = ({ scene }) => (
  <>
    <Card x={1090} y={160} w={790} start={at(scene, 0, 0.05)} style={{ fontSize: 44, fontWeight: 700, lineHeight: 1.3 }}>
      Two cubes are glued face to face to make the box shown.
    </Card>
    <Card x={1090} y={340} w={790} start={at(scene, 0, 0.15)} style={{ fontSize: 44, fontWeight: 700, lineHeight: 1.3 }}>
      An ant crawls along the edges from corner A to corner B, using as few edges as possible.
    </Card>
    <Card x={1090} y={560} w={790} start={at(scene, 0, 0.25)} style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.3 }}>
      How many different routes can it take?
    </Card>
  </>
);
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <Fig>
      <Box P={P2} glue={ease(useCurrentFrame(), at(scene, 1, 0.5), 20)} />
      <Lab x={185} y={815} t="A" />
      <Lab x={1062} y={308} t="B" />
      <Pulse p={P2(A0)} a={at(scene, 2, 0.45)} b={at(scene, 3, 0)} />
      <Pulse p={P2(B2)} a={at(scene, 2, 0.75)} b={at(scene, 3, 0)} />
    </Fig>
    <QCard scene={scene} />
    <ChRow x={1090} y={730} start={(i) => at(scene, 0, 0.35 + 0.06 * i)} pulse={(i) => at(scene, 3, 0.2 + 0.14 * i)} />
  </Bg>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const front: V[] = [[0, 0, 0], [2, 0, 0], [2, 1, 0], [0, 1, 0]];
  const glow = ease(f, at(scene, 0, 0.12), 10) * (1 - ease(f, at(scene, 0, 0.4), 10));
  return (
    <Bg>
      <Fig>
        <VisG a={at(scene, 0, 0.45)} b={at(scene, 1, 0)}>
          <polygon points={front.map((v) => P2(v).join(',')).join(' ')} fill={ERR} fillOpacity={0.14} />
        </VisG>
        <Box P={P2} />
        <Lab x={185} y={815} t="A" />
        <Lab x={1062} y={308} t="B" />
        <g opacity={glow}>
          <Seg P={P2} a={[0, 0, 0]} b={[1, 0, 0]} color={OK} w={16} />
        </g>
      </Fig>
      <Vis a={at(scene, 0, 0.1)} b={at(scene, 1, 0)}>
        <div style={{ position: 'absolute', left: 1100, top: 280, display: 'flex', alignItems: 'center', gap: 24, fontSize: 48, fontWeight: 800 }}>
          <MarkIcon ok x={0} y={0} size={64} start={at(scene, 0, 0.1)} />
        </div>
        <Say x={1190} y={290} start={at(scene, 0, 0.1)} size={50} color={OKD}>walk along the edges</Say>
        <MarkIcon ok={false} x={1100} y={430} size={64} start={at(scene, 0, 0.45)} />
        <Say x={1190} y={440} start={at(scene, 0, 0.45)} size={50} color={ERR}>no shortcuts across faces</Say>
        <Tag x={1100} y={600} start={at(scene, 0, 0.75)} size={50}>shortest trip</Tag>
      </Vis>
      <Vis a={at(scene, 1, 0.05)}>
        <Say x={1100} y={330} start={at(scene, 1, 0.05)} size={56} w={640}>Count every shortest route from A to B</Say>
        <div style={{ position: 'absolute', left: 1750, top: 330, width: 100, height: 100, borderRadius: '50%', background: RIGHT, color: '#fff', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, at(scene, 1, 0.45), 10), transform: `scale(${pop(f, at(scene, 1, 0.45))})` }}>?</div>
      </Vis>
    </Bg>
  );
};

const PromptCard: React.FC<{ w: number; size: number; three?: boolean }> = ({ w, size, three }) => (
  <Card x={120} y={130} w={w} start={0} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '16px 30px' }}>
    {three
      ? 'Three cubes are glued in a row to make a box. An ant crawls along the edges from A to the far corner B, using as few edges as possible. How many different routes can it take?'
      : 'Two cubes are glued face to face to make this box. An ant crawls along the edges from A to B, using as few edges as possible. How many different routes can it take?'}
  </Card>
);
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Fig>
      <Box P={P2} glue={1} />
      <Lab x={185} y={815} t="A" />
      <Lab x={1062} y={308} t="B" />
    </Fig>
    <PromptCard w={900} size={34} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
    <ChRow x={1090} y={730} start={() => 0} size={44} />
  </Bg>
);

// ---------- solution 1 ----------
const Moves: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const Lr = scene.lines[5].frames;
  const rowY = [270, 390, 510];
  const route: V[] = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [2, 1, 0], [2, 1, 1]];
  const rp = 4 * ease(f, T(5, 0.18), Math.round(Lr * 0.72));
  const swap = ease(f, T(5, 0.04), 14);
  const order5 = ['R1', 'R2', 'U', 'K'];
  const posOf = (id: string) => {
    const i5 = order5.indexOf(id);
    const i6 = ['R1', 'U', 'R2', 'K'].indexOf(id);
    return 1110 + (i5 + (i6 - i5) * swap) * 170;
  };
  const kindOf = (id: string) => id[0];
  const active = rp > 0 && rp < 4 ? Math.floor(rp) : -1;
  return (
    <Bg>
      <Fig>
        <Box P={P2} />
        <Lab x={185} y={815} t="A" />
        <Lab x={1062} y={308} t="B" />
        {/* L0: the three edges leaving A */}
        <VisG a={T(0, 0.25)} b={T(1, 0)}>
          <Seg P={P2} a={[0, 0, 0]} b={[1, 0, 0]} w={14} p={ease(f, T(0, 0.3), 12)} />
          <Seg P={P2} a={[0, 0, 0]} b={[0, 1, 0]} w={14} p={ease(f, T(0, 0.55), 12)} />
          <Seg P={P2} a={[0, 0, 0]} b={[0, 0, 1]} w={14} p={ease(f, T(0, 0.8), 12)} />
        </VisG>
        {/* L1: 2 / 1 / 1 on the box */}
        <VisG a={T(1, 0.1)} b={T(3, 0)}>
          <Seg P={P2} a={[0, 0, 0]} b={[1, 0, 0]} p={ease(f, T(1, 0.28), 10)} />
          <Seg P={P2} a={[1, 0, 0]} b={[2, 0, 0]} p={ease(f, T(1, 0.4), 10)} />
          <Seg P={P2} a={[2, 0, 0]} b={[2, 1, 0]} p={ease(f, T(1, 0.6), 10)} />
          <Seg P={P2} a={[2, 1, 0]} b={[2, 1, 1]} p={ease(f, T(1, 0.8), 10)} />
        </VisG>
        {/* L5: the example route */}
        <Route P={P2} path={route} p={rp} w={14} />
      </Fig>
      <Vis a={T(0, 0.1)} b={T(3, 0)}>
        {(['R', 'U', 'K'] as const).map((k, i) => (
          <Chip key={k} kind={k} x={1110} y={rowY[i]} s={100} o={ease(f, T(0, 0.28 + 0.25 * i), 10)} />
        ))}
        {[['2', 1.0], ['1', 1.0], ['1', 1.0]].map(([n], i) => (
          <div key={i} style={{ position: 'absolute', left: 1240, top: rowY[i] + 8, ...fadeUp(f, T(1, 0.25 + 0.2 * i), 10) }}>
            <Tex tex={`\\times ${n}`} size={74} />
          </div>
        ))}
        <div style={{ position: 'absolute', left: 1110, top: 630, ...fadeUp(f, T(2, 0.45), 12) }}>
          <Tex tex="2 + 1 + 1 = 4" size={80} />
        </div>
        <Tag x={1110} y={745} start={T(2, 0.62)} size={44}>at least 4 edges</Tag>
      </Vis>
      {/* L3: no wasted steps */}
      <Vis a={T(3, 0.05)} b={T(4, 0)}>
        {(['L', 'D', 'F'] as const).map((k, i) => (
          <Chip key={k} kind={k} x={1110 + i * 190} y={300} s={120} o={ease(f, T(3, 0.2 + 0.18 * i), 10)} bad={T(3, 0.3 + 0.18 * i)} />
        ))}
        <Tag x={1110} y={500} start={T(3, 0.7)} color={ERR} size={46}>no wasted steps</Tag>
      </Vis>
      {/* L4 + L5: the four moves in a row */}
      <Vis a={T(4, 0.1)}>
        {order5.map((id) => (
          <Chip key={id} kind={kindOf(id)} x={posOf(id)} y={300} s={120} color={id === 'R2' ? RIGHT2 : undefined} sub={id === 'R1' ? '1' : id === 'R2' ? '2' : undefined} o={ease(f, T(4, 0.25 + 0.1 * order5.indexOf(id)), 10)} ring={active >= 0 && ['R1', 'U', 'R2', 'K'][active] === id} />
        ))}
        <Tag x={1110} y={500} start={T(4, 0.62)} size={46}>in some order</Tag>
      </Vis>
    </Bg>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const sx = (i: number) => 1110 + i * 165;
  const SY = 290;
  const upTimes = [T(1, 0.12), T(1, 0.32), T(1, 0.52), T(1, 0.72)];
  const kTimes = [T(2, 0.2), T(2, 0.42), T(2, 0.64)];
  const kFree = [0, 2, 3];
  const gridCols = range(4).map((u) => {
    const free = [0, 1, 2, 3].filter((s) => s !== u);
    return free.map((kp) => {
      const rest = [0, 1, 2, 3].filter((s) => s !== u && s !== kp);
      return range(4).map((s) => (s === u ? 'U' : s === kp ? 'K' : rest.includes(s) ? 'R' : 'R'));
    });
  });
  return (
    <Bg>
      <Fig>
        <Box P={P2} dim={0.4} o={1 - ease(f, T(5, 0), 10)} />
      </Fig>
      <Vis b={T(5, 0)}>
        {range(4).map((i) => (
          <Slot key={i} x={sx(i)} y={SY} num={String(i + 1)} o={ease(f, T(0, 0.35 + 0.1 * i), 10)} />
        ))}
        {/* up hops through the four slots, settles in slot 2 */}
        <HopChip kind="U" xs={range(4).map(sx)} times={upTimes} y={SY} tx={sx(1)} ts={T(2, 0)} />
        <Tag x={1110} y={520} start={T(1, 0.1)} end={T(2, 0)} size={46} color={UP}>4 choices</Tag>
        {/* back hops through the three free slots, settles in slot 3 */}
        <HopChip kind="K" xs={kFree.map(sx)} times={kTimes} y={SY} tx={sx(2)} ts={T(3, 0)} />
        <Tag x={1110} y={520} start={T(2, 0.15)} end={T(3, 0)} size={46} color={BACK}>3 choices</Tag>
        <Drop kind="R" x={sx(0)} y={SY} at={T(3, 0.3)} />
        <Drop kind="R" x={sx(3)} y={SY} at={T(3, 0.5)} />
        <Tag x={1110} y={520} start={T(3, 0.7)} size={46}>1 way</Tag>
        <Eq x={1110} y={590} left="4 \times 3 =" right="12" a={T(4, 0.3)} b={T(4, 0.9)} />
        <ChimeAt at={T(4, 0.9)} />
        <ChRow x={1090} y={780} start={(i) => T(4, 0.2 + 0.05 * i)} size={44} hl={{ i: 3, at: T(4, 0.92) }} />
      </Vis>
      {/* L5: all twelve routes */}
      <Vis a={T(5, 0.02)}>
        {gridCols.map((col, c) => {
          const x0 = 200 + c * 400;
          return (
            <div key={c}>
              <div style={{ position: 'absolute', left: x0, top: 200, display: 'flex', alignItems: 'center', gap: 14, fontSize: 44, fontWeight: 800, color: INK, opacity: ease(f, T(5, 0.08 + 0.17 * c), 10) }}>
                <Chip kind="U" x={0} y={0} s={60} /> <div style={{ marginLeft: 66 }}>slot {c + 1}</div>
              </div>
              {col.map((r, ri) => (
                <div key={ri} style={{ position: 'absolute', left: x0, top: 300 + ri * 120, display: 'flex', gap: 8, opacity: ease(f, T(5, 0.12 + 0.17 * c + 0.04 * ri), 10) }}>
                  {r.map((k, si) => (
                    <div key={si} style={{ position: 'relative', width: 80, height: 80 }}>
                      <Chip kind={k} x={0} y={0} s={80} />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: 0, top: 690, width: 1920, display: 'flex', justifyContent: 'center', opacity: ease(f, T(5, 0.75), 12) }}>
          <Tex tex="4 \text{ groups} \times 3 = 12" size={84} />
        </div>
      </Vis>
    </Bg>
  );
};

// ---------- solution 2: number the corners ----------
const ALLC: V[] = [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [2, 1, 0], [1, 0, 1], [2, 0, 1], [0, 1, 1], [1, 1, 1], [2, 1, 1]];
const NUDGE: Record<string, Pt> = { '0,0,1': [25, 0], '1,0,1': [25, 0] };
const cpos = (v: V): Pt => {
  const p = P2(v);
  const n = NUDGE[v.join(',')] ?? [0, 0];
  return [p[0] + n[0], p[1] + n[1]];
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const fills: Record<string, [number, string]> = {
    '0,0,0': [T(1, 0.12), '1'],
    '1,0,0': [T(1, 0.35), '1'],
    '2,0,0': [T(1, 0.5), '1'],
    '0,1,0': [T(1, 0.68), '1'],
    '0,0,1': [T(1, 0.85), '1'],
    '1,1,0': [T(4, 0.3), '2'],
    '2,1,0': [T(4, 0.8), '3'],
    '1,0,1': [T(5, 0.38), '2'],
    '2,0,1': [T(5, 0.82), '3'],
    '0,1,1': [T(6, 0.55), '2'],
    '1,1,1': [T(7, 0.88), '6'],
    '2,1,1': [T(8, 0.9), '12'],
  };
  return (
    <Bg>
      <Fig>
        <Box P={P2} />
        <Lab x={185} y={815} t="A" />
        <Lab x={1062} y={308} t="B" />
        {/* L1: the single-direction corners */}
        <Seg P={P2} a={[0, 0, 0]} b={[1, 0, 0]} w={12} p={ease(f, T(1, 0.3), 10)} o={1 - ease(f, T(2, 0), 8)} />
        <Seg P={P2} a={[1, 0, 0]} b={[2, 0, 0]} w={12} p={ease(f, T(1, 0.45), 10)} o={1 - ease(f, T(2, 0), 8)} />
        <Seg P={P2} a={[0, 0, 0]} b={[0, 1, 0]} w={12} p={ease(f, T(1, 0.62), 10)} o={1 - ease(f, T(2, 0), 8)} />
        <Seg P={P2} a={[0, 0, 0]} b={[0, 0, 1]} w={12} p={ease(f, T(1, 0.8), 10)} o={1 - ease(f, T(2, 0), 8)} />
        {/* L2: three ways into one corner */}
        <Arr P={P2} a={[0, 1, 1]} b={[1, 1, 1]} from={T(2, 0.4)} to={T(4, 0)} />
        <Arr P={P2} a={[1, 0, 1]} b={[1, 1, 1]} from={T(2, 0.6)} to={T(4, 0)} />
        <Arr P={P2} a={[1, 1, 0]} b={[1, 1, 1]} from={T(2, 0.8)} to={T(4, 0)} />
        {/* L4: front face */}
        <Arr P={P2} a={[0, 1, 0]} b={[1, 1, 0]} from={T(4, 0.1)} to={T(5, 0)} />
        <Arr P={P2} a={[1, 0, 0]} b={[1, 1, 0]} from={T(4, 0.15)} to={T(5, 0)} />
        <Arr P={P2} a={[1, 1, 0]} b={[2, 1, 0]} from={T(4, 0.55)} to={T(5, 0)} />
        <Arr P={P2} a={[2, 0, 0]} b={[2, 1, 0]} from={T(4, 0.6)} to={T(5, 0)} />
        {/* L5: bottom back edge */}
        <Arr P={P2} a={[0, 0, 1]} b={[1, 0, 1]} from={T(5, 0.1)} to={T(6, 0)} />
        <Arr P={P2} a={[1, 0, 0]} b={[1, 0, 1]} from={T(5, 0.15)} to={T(6, 0)} />
        <Arr P={P2} a={[1, 0, 1]} b={[2, 0, 1]} from={T(5, 0.55)} to={T(6, 0)} />
        <Arr P={P2} a={[2, 0, 0]} b={[2, 0, 1]} from={T(5, 0.6)} to={T(6, 0)} />
        {/* L6: left face */}
        <Arr P={P2} a={[0, 0, 1]} b={[0, 1, 1]} from={T(6, 0.15)} to={T(7, 0)} />
        <Arr P={P2} a={[0, 1, 0]} b={[0, 1, 1]} from={T(6, 0.25)} to={T(7, 0)} />
        {/* L7: the middle corner */}
        <Arr P={P2} a={[0, 1, 1]} b={[1, 1, 1]} from={T(7, 0.2)} to={T(8, 0)} />
        <Arr P={P2} a={[1, 0, 1]} b={[1, 1, 1]} from={T(7, 0.35)} to={T(8, 0)} />
        <Arr P={P2} a={[1, 1, 0]} b={[1, 1, 1]} from={T(7, 0.5)} to={T(8, 0)} />
        {/* L8: B */}
        <Arr P={P2} a={[1, 1, 1]} b={[2, 1, 1]} from={T(8, 0.1)} to={T(9, 0)} />
        <Arr P={P2} a={[2, 0, 1]} b={[2, 1, 1]} from={T(8, 0.25)} to={T(9, 0)} />
        <Arr P={P2} a={[2, 1, 0]} b={[2, 1, 1]} from={T(8, 0.4)} to={T(9, 0)} />
        {ALLC.map((v, i) => {
          const key = v.join(',');
          const [fl, val] = fills[key];
          const isB = key === '2,1,1';
          return <Num key={key} p={cpos(v)} show={T(0, 0.15) + i * 3} fill={fl} val={val} tone={isB ? 'ok' : 'n'} />;
        })}
      </Fig>
      <Tag x={40} y={640} start={T(1, 0.1)} end={T(2, 0)} size={38} color={OKD}>start</Tag>
      {/* L2: legend */}
      <Vis a={T(2, 0.3)} b={T(4, 0)}>
        {[
          ['R', 'from the left', 0.4],
          ['U', 'from below', 0.6],
          ['K', 'from the front', 0.8],
        ].map(([k, t, at0], i) => (
          <div key={t as string} style={{ position: 'absolute', left: 1130, top: 270 + i * 120, display: 'flex', alignItems: 'center', gap: 28, fontSize: 52, fontWeight: 800, opacity: ease(f, T(2, at0 as number), 10) }}>
            <Chip kind={k as string} x={0} y={0} s={90} />
            <div style={{ marginLeft: 104 }}>{t}</div>
          </div>
        ))}
        <Card x={1100} y={650} w={780} start={T(3, 0.25)} style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.25, padding: '16px 28px' }}>
          corner = sum of the corners one step before it
        </Card>
      </Vis>
      {/* sums */}
      <Vis a={T(4, 0.2)} b={T(5, 0)}>
        <Tag x={1130} y={250} start={T(4, 0.2)} size={42}>front face</Tag>
        <Eq x={1130} y={340} left="1 + 1 =" right="2" a={T(4, 0.28)} b={T(4, 0.34)} size={88} color={INK} />
        <Eq x={1130} y={500} left="2 + 1 =" right="3" a={T(4, 0.74)} b={T(4, 0.8)} size={88} color={INK} />
      </Vis>
      <Vis a={T(5, 0.2)} b={T(6, 0)}>
        <Tag x={1130} y={250} start={T(5, 0.2)} size={42}>bottom face</Tag>
        <Say x={1130} y={340} start={T(5, 0.38)} size={90} color={INK} weight={900}>2, then 3</Say>
      </Vis>
      <Vis a={T(6, 0.2)} b={T(7, 0)}>
        <Tag x={1130} y={250} start={T(6, 0.2)} size={42}>left face</Tag>
        <Eq x={1130} y={340} left="1 + 1 =" right="2" a={T(6, 0.45)} b={T(6, 0.55)} size={88} color={INK} />
      </Vis>
      <Vis a={T(7, 0.2)} b={T(8, 0)}>
        <Eq x={1130} y={340} left="2 + 2 + 2 =" right="6" a={T(7, 0.5)} b={T(7, 0.86)} size={88} color={INK} />
      </Vis>
      <Vis a={T(8, 0.1)} b={T(9, 0)}>
        <Eq x={1130} y={340} left="6 + 3 + 3 =" right="12" a={T(8, 0.45)} b={T(8, 0.9)} size={88} />
      </Vis>
      <ChimeAt at={T(8, 0.9)} />
      <Vis a={T(9, 0.1)}>
        <Card x={1100} y={300} w={780} start={T(9, 0.15)} style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.25 }}>
          Edges blocked? Strange shape? Number the corners.
        </Card>
      </Vis>
    </Bg>
  );
};

// ---------- traps ----------
const MiniLab: React.FC<{ o: number }> = ({ o }) => (
  <>
    <Lab x={60} y={756} t="A" size={44} />
    <Lab x={715} y={392} t="B" size={44} o={o} />
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const sx = (i: number) => 800 + i * 150;
  const sy = 300;
  const oneCube = 1 - ease(f, T(1, 0), 14);
  const twoCube = ease(f, T(1, 0.05), 16);
  const route: V[] = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [2, 1, 0], [2, 1, 1]];
  const sm = (k: string, i: number, o: number, sub?: string, color?: string, x0 = 800, y0 = 300, s = 100) => <Chip key={`${k}${i}`} kind={k} x={x0 + i * (s + 24)} y={y0} s={s} o={o} sub={sub} color={color} />;
  return (
    <Bg>
      <ChRow x={980} y={150} start={() => 0} size={46} bad={[{ i: 0, at: T(0, 0.02) }, { i: 4, at: T(2, 0.02) }, { i: 2, at: T(5, 0.02) }, { i: 1, at: T(6, 0.02) }]} />
      <Fig>
        {/* the box: one cube, then two */}
        <g opacity={oneCube}>
          <Box P={PM} n={1} scale={0.8} />
        </g>
        <g opacity={twoCube} transform={`translate(${(1 - twoCube) * 70} 0)`}>
          <Box P={PM} n={2} scale={0.8} />
        </g>
        <MiniLab o={twoCube} />
        <VisG a={T(4, 0.02)} b={T(5, 0)}>
          <Route P={PM} path={route} p={4 * ease(f, T(4, 0.1), 30)} w={10} />
        </VisG>
        {/* L6: B, the two corners next to it */}
        <VisG a={T(6, 0.02)}>
          <Num p={PM([2, 0, 1])} show={T(6, 0.35)} fill={T(6, 0.35)} val="1" tone="bad" r={32} size={40} end={undefined} />
          <Num p={PM([2, 1, 0])} show={T(6, 0.6)} fill={T(6, 0.6)} val="1" tone="bad" r={32} size={40} />
        </VisG>
      </Fig>
      {/* L0 + L1: one cube, 3 slots */}
      <Vis a={T(0, 0.05)} b={T(2, 0)}>
        {range(3).map((i) => (
          <Slot key={i} x={sx(i)} y={sy} s={120} />
        ))}
        {sm('R', 0, ease(f, T(0, 0.55), 10), undefined, undefined, sx(0) + 10, sy + 10, 100)}
        {sm('U', 0, ease(f, T(0, 0.7), 10), undefined, undefined, sx(1) + 10 - 0, sy + 10, 100)}
        {sm('K', 0, ease(f, T(0, 0.82), 10), undefined, undefined, sx(2) + 10, sy + 10, 100)}
        {[['3', 0.3], ['2', 0.45], ['1', 0.6]].map(([n, t], i) => (
          <Say key={n} x={sx(i)} y={sy + 128} w={120} center={false} start={T(0, t as number)} size={52} color={INK}>
            <div style={{ textAlign: 'center' }}>{n}</div>
          </Say>
        ))}
        <Eq x={800} y={500} left="3 \times 2 \times 1 =" right="6" a={T(0, 0.7)} b={T(0, 0.85)} size={84} color={ERR} />
        {/* L1: second right */}
        {sm('R', 0, ease(f, T(1, 0.35), 10), '2', RIGHT2, sx(3) + 40, sy + 10, 100)}
        <Tag x={800} y={660} start={T(1, 0.4)} size={46}>second right!</Tag>
      </Vis>
      {/* L2: two different rights */}
      <Vis a={T(2, 0.05)} b={T(3, 0)}>
        {sm('R', 0, ease(f, T(2, 0.35), 10), '1', undefined, 800, 330, 120)}
        {sm('R', 1, ease(f, T(2, 0.5), 10), '2', RIGHT2, 800, 330, 120)}
        {sm('U', 2, ease(f, T(2, 0.65), 10), undefined, undefined, 800, 330, 120)}
        {sm('K', 3, ease(f, T(2, 0.75), 10), undefined, undefined, 800, 330, 120)}
        <Say x={800} y={500} start={T(2, 0.78)} size={46} color={ERR}>treated as different moves</Say>
      </Vis>
      {/* L3: four slots, 4 3 2 1 */}
      <Vis a={T(3, 0.05)} b={T(4, 0)}>
        {range(4).map((i) => (
          <Slot key={i} x={800 + i * 150} y={300} s={120} />
        ))}
        {[['4', 0.2], ['3', 0.4], ['2', 0.58], ['1', 0.74]].map(([n, t], i) => (
          <Say key={n} x={800 + i * 150} y={428} w={120} start={T(3, t as number)} size={56} color={INK}>
            <div style={{ textAlign: 'center' }}>{n}</div>
          </Say>
        ))}
        <Eq x={800} y={540} left="4 \times 3 \times 2 \times 1 =" right="24" a={T(3, 0.82)} b={T(3, 0.92)} size={80} color={ERR} />
      </Vis>
      {/* L4: same route counted twice */}
      <Vis a={T(4, 0.05)} b={T(5, 0)}>
        <div style={{ position: 'absolute', left: 800, top: 270, display: 'flex', gap: 20 }}>
          {[['R', '1', RIGHT], ['U', '', UP], ['R', '2', RIGHT2], ['K', '', BACK]].map(([k, s, c], i) => (
            <div key={i} style={{ position: 'relative', width: 100, height: 100 }}>
              <Chip kind={k} x={0} y={0} s={100} sub={s || undefined} color={c} o={ease(f, T(4, 0.1 + 0.05 * i), 10)} />
            </div>
          ))}
        </div>
        <Say x={800} y={385} start={T(4, 0.3)} size={70} weight={900}>=</Say>
        <div style={{ position: 'absolute', left: 800, top: 470, display: 'flex', gap: 20 }}>
          {[['R', '2', RIGHT2], ['U', '', UP], ['R', '1', RIGHT], ['K', '', BACK]].map(([k, s, c], i) => (
            <div key={i} style={{ position: 'relative', width: 100, height: 100 }}>
              <Chip kind={k} x={0} y={0} s={100} sub={s || undefined} color={c} o={ease(f, T(4, 0.35 + 0.05 * i), 10)} />
            </div>
          ))}
        </div>
        <Eq x={800} y={630} left="24 \div 2 =" right="12" a={T(4, 0.6)} b={T(4, 0.9)} size={84} />
        <ChimeAt at={T(4, 0.9)} />
      </Vis>
      {/* L5: added instead of multiplied */}
      <Vis a={T(5, 0.05)} b={T(6, 0)}>
        <div style={{ position: 'absolute', left: 780, top: 340, display: 'flex', alignItems: 'center', gap: 26, fontSize: 100, fontWeight: 800 }}>
          {['4', '+', '3', '+', '2', '+', '1', '=', '10'].map((t, i) => (
            <div key={i} style={{ position: 'relative', color: t === '10' ? ERR : INK, opacity: ease(f, T(5, 0.2 + 0.05 * i), 8) }}>
              {t}
              {t === '+' && <MarkIcon ok={false} size={44} x={-2} y={-46} start={T(5, 0.6 + 0.04 * i)} />}
            </div>
          ))}
        </div>
        <Tag x={800} y={520} start={T(5, 0.8)} size={46}>multiply, don&apos;t add</Tag>
      </Vis>
      {/* L7: the wrong 8 */}
      <Vis a={T(7, 0.05)} b={T(8, 0)}>
        <Eq x={780} y={330} left="6 + 1 + 1 =" right="8" a={T(7, 0.25)} b={T(7, 0.35)} size={88} color={ERR} />
        <Tag x={780} y={520} start={T(7, 0.62)} color={OKD} size={46}>3 routes each</Tag>
      </Vis>
      <Fig>
        <VisG a={T(6, 0.02)}>
          <Num p={PM([1, 1, 1])} show={T(7, 0.1)} fill={T(7, 0.1)} val="6" tone="ring" r={34} size={42} />
        </VisG>
      </Fig>
      {/* L6: labels for the two corners; L7: they flip to 3 */}
      <Vis a={T(6, 0.62)} b={T(7, 0)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}><line x1={556} y1={488} x2={700} y2={482} stroke={INK} strokeWidth={3} /></svg>
      </Vis>
      <Vis a={T(6, 0.35)} b={T(7, 0)}>
        <Tag x={706} y={606} start={T(6, 0.4)} size={34} color={INK}>below B</Tag>
        <Tag x={700} y={450} start={T(6, 0.62)} size={34} color={INK}>in front of B</Tag>
      </Vis>
      <Fig>
        <VisG a={T(7, 0.55)}>
          <Num p={PM([2, 0, 1])} show={T(7, 0.55)} fill={T(7, 0.55)} val="3" tone="ok" r={34} size={42} />
          <Num p={PM([2, 1, 0])} show={T(7, 0.58)} fill={T(7, 0.58)} val="3" tone="ok" r={34} size={42} />
        </VisG>
      </Fig>
      {/* L8: the habit */}
      <Vis a={T(8, 0.1)}>
        <Card x={780} y={300} w={1000} start={T(8, 0.12)} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.25 }}>
          A move repeats? Swapping its copies never makes a new route.
        </Card>
        <div style={{ position: 'absolute', left: 800, top: 560, display: 'flex', alignItems: 'center', gap: 20, opacity: ease(f, T(8, 0.5), 12) }}>
          <div style={{ position: 'relative', width: 100, height: 100 }}><Chip kind="R" x={0} y={0} s={100} sub="1" /></div>
          <div style={{ position: 'relative', width: 100, height: 100 }}><Chip kind="R" x={0} y={0} s={100} sub="2" color={RIGHT2} /></div>
          <div style={{ fontSize: 70, fontWeight: 900 }}>=</div>
          <div style={{ position: 'relative', width: 100, height: 100 }}><Chip kind="R" x={0} y={0} s={100} sub="2" color={RIGHT2} /></div>
          <div style={{ position: 'relative', width: 100, height: 100 }}><Chip kind="R" x={0} y={0} s={100} sub="1" /></div>
        </div>
      </Vis>
    </Bg>
  );
};

// ---------- variant ----------
const hidden3 = (a: V, b: V) => !visibleEdge(a, b, 3);
void hidden3;
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <Fig>
        <Box P={P3} n={3} />
        <Lab x={155} y={815} t="A" />
        <Lab x={1142} y={374} t="B" />
        <Pulse p={P3([3, 1, 1])} a={at(scene, 0, 0.7)} />
      </Fig>
      <PromptCard w={1560} size={44} three />
      <div style={{ opacity: ease(f, 0, 1) }} />
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Fig>
      <Box P={P3} n={3} />
      <Lab x={155} y={815} t="A" />
      <Lab x={1142} y={374} t="B" />
    </Fig>
    <PromptCard w={1250} size={36} three />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </Bg>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const sx = (i: number) => 1200 + i * 135;
  const SY = 570;
  const S = 110;
  const upT = range(5).map((i) => T(1, 0.07 + 0.055 * i));
  const kT = range(4).map((i) => T(1, 0.44 + 0.055 * i));
  const front = [0, 1, 2, 3].map((i): V => [i, 1, 0]);
  const back = [0, 1, 2, 3].map((i): V => [i, 0, 1]);
  const arrowsTo = (v: V, srcs: V[], from: number, to: number) => srcs.map((s, i) => <Arr key={i} P={P3} a={s} b={v} from={from + i * 4} to={to} />);
  return (
    <Bg>
      <Fig>
        <Box P={P3} n={3} />
        <Lab x={155} y={815} t="A" />
        <Lab x={1142} y={374} t="B" />
        {/* L3: front top edge */}
        {front.map((v, i) => (
          <Num key={`f${i}`} p={P3(v)} show={T(3, 0.3 + 0.17 * i)} fill={T(3, 0.3 + 0.17 * i)} val={String(i + 1)} r={34} size={42} />
        ))}
        {[0, 1, 2].map((i) => (
          <VisG key={`h${i}`} a={T(3, 0.4 + 0.17 * i)} b={T(4, 0)}>
            <text x={(P3(front[i])[0] + P3(front[i + 1])[0]) / 2} y={P3(front[i])[1] - 46} fontSize={40} fontWeight={900} fill={OKD} textAnchor="middle">+1</text>
          </VisG>
        ))}
        {/* L4: bottom back edge */}
        {back.map((v, i) => (
          <Num key={`b${i}`} p={P3(v)} show={T(4, 0.2 + 0.17 * i)} fill={T(4, 0.2 + 0.17 * i)} val={String(i + 1)} r={34} size={42} />
        ))}
        {/* L5: old B and the far corner */}
        <Num p={P3([2, 1, 1])} show={T(5, 0.1)} fill={T(5, 0.1)} val="12" r={38} size={42} tone="ring" />
        {arrowsTo([3, 1, 1], [[2, 1, 1], [3, 0, 1], [3, 1, 0]], T(5, 0.45), T(5, 1.5))}
        <Num p={P3([3, 1, 1])} show={T(5, 0.88)} fill={T(5, 0.9)} val="20" r={40} size={44} tone="ok" />
      </Fig>
      <Tag x={752} y={316} start={T(5, 0.15)} size={38} color={RIGHT}>old B</Tag>
      <Vis a={T(0, 0.05)} b={T(2, 0)}>
        {[['R', '3', 0.25], ['U', '1', 0.45], ['K', '1', 0.65]].map(([k, n, t], i) => (
          <div key={k as string} style={{ position: 'absolute', left: 1190 + i * 228, top: 250, display: 'flex', alignItems: 'center', gap: 14, opacity: ease(f, T(0, t as number), 10) }}>
            <div style={{ position: 'relative', width: 100, height: 100 }}><Chip kind={k as string} x={0} y={0} s={100} /></div>
            <Tex tex={`\\times ${n}`} size={64} />
          </div>
        ))}
        <div style={{ position: 'absolute', left: 1200, top: 380, opacity: ease(f, T(0, 0.8), 10) }}>
          <Tex tex="3 + 1 + 1 = 5 \text{ moves}" size={56} />
        </div>
      </Vis>
      <Vis a={T(0, 0.55)} b={T(3, 0)}>
        {range(5).map((i) => (
          <Slot key={i} x={sx(i)} y={SY} s={S} o={ease(f, T(0, 0.82 + 0.03 * i), 8)} />
        ))}
        <HopChip kind="U" xs={range(5).map(sx)} times={upT} y={SY} s={S} tx={sx(1)} ts={T(1, 0.4)} />
        <HopChip kind="K" xs={[0, 2, 3, 4].map(sx)} times={kT} y={SY} s={S} tx={sx(3)} ts={T(1, 0.7)} />
        <Drop kind="R" x={sx(0)} y={SY} s={S} at={T(1, 0.78)} />
        <Drop kind="R" x={sx(2)} y={SY} s={S} at={T(1, 0.85)} />
        <Drop kind="R" x={sx(4)} y={SY} s={S} at={T(1, 0.92)} />
        <Tag x={1200} y={715} start={T(1, 0.08)} end={T(1, 0.42)} size={42} color={UP}>5 choices</Tag>
        <Tag x={1200} y={715} start={T(1, 0.46)} end={T(2, 0)} size={42} color={BACK}>4 choices</Tag>
      </Vis>
      <Vis a={T(2, 0.02)} b={T(3, 0)}>
        <Eq x={1200} y={705} left="5 \times 4 =" right="20" a={T(2, 0.3)} b={T(2, 0.9)} size={86} />
        <ChimeAt at={T(2, 0.9)} />
      </Vis>
      <Vis a={T(3, 0.1)} b={T(4, 0)}>
        <Say x={1200} y={250} start={T(3, 0.1)} size={42} color={INK} w={640}>front face, top edge</Say>
      </Vis>
      <Vis a={T(4, 0.1)} b={T(5, 0)}>
        <Say x={1200} y={250} start={T(4, 0.1)} size={42} color={INK} w={640}>bottom face, back edge</Say>
      </Vis>
      <Vis a={T(5, 0.3)}>
        <Eq x={1200} y={300} left="12 + 4 + 4 =" right="20" a={T(5, 0.55)} b={T(5, 0.9)} size={74} />
        <ChimeAt at={T(5, 0.9)} />
      </Vis>
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const sx = (i: number) => 760 + i * 150;
  return (
    <Bg>
      <Vis b={T(1, 0)}>
        <Card x={260} y={200} w={1400} start={T(0, 0.05)} style={{ fontSize: 58, fontWeight: 800, lineHeight: 1.25, textAlign: 'center' }}>
          Write each route as a list of moves. Count the orders.
        </Card>
        <div style={{ position: 'absolute', left: 0, top: 480, width: 1920, display: 'flex', justifyContent: 'center', gap: 28 }}>
          {['R', 'R', 'U', 'K'].map((k, i) => (
            <div key={i} style={{ position: 'relative', width: 130, height: 130 }}>
              <Chip kind={k} x={0} y={0} s={130} o={ease(f, T(0, 0.35 + 0.1 * i), 10)} color={i === 1 ? RIGHT : undefined} />
            </div>
          ))}
        </div>
      </Vis>
      <Vis a={T(1, 0.02)}>
        <Card x={260} y={150} w={1400} start={T(1, 0.05)} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.25, textAlign: 'center' }}>
          Only one move repeats? Place the others first. The copies fill the rest in one way.
        </Card>
        {range(4).map((i) => (
          <Slot key={i} x={sx(i)} y={470} s={130} />
        ))}
        <Chip kind="U" x={sx(1)} y={470} s={130} o={ease(f, T(1, 0.35), 10)} />
        <Chip kind="K" x={sx(2)} y={470} s={130} o={ease(f, T(1, 0.5), 10)} />
        <Drop kind="R" x={sx(0)} y={470} s={130} at={T(1, 0.7)} />
        <Drop kind="R" x={sx(3)} y={470} s={130} at={T(1, 0.8)} />
      </Vis>
      <SignOff start={T(2, 0.1)} text="See you at the next one!" />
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

// ---------- thumbnail: the box, the ant, the crumb and two different shortest routes ----------
export const Thumb: React.FC = () => {
  const P = mkProj(50, 410, 235, 235, 110, 80);
  const r1: V[] = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [2, 1, 0], [2, 1, 1]];
  const r2: V[] = [[0, 0, 0], [0, 0, 1], [1, 0, 1], [2, 0, 1], [2, 1, 1]];
  const A = P(A0);
  const B = P(B2);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">How many</span>, <span key="b" style={{ color: RIGHT }}>routes?</span>]}>
      <svg viewBox="0 0 680 520" style={{ width: '100%', height: '100%' }}>
        <Box P={P} scale={1.1} dots={false} />
        <Route P={P} path={r2} p={4} w={16} />
        <Route P={P} path={r1} p={4} w={16} />
        <Ant x={A[0] - 4} y={A[1] - 6} s={1.1} wiggle={-40} />
        <Crumb x={B[0] + 4} y={B[1] - 4} s={1.1} />
      </svg>
    </ThumbFrame>
  );
};
void PM1;
