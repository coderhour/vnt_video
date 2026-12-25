import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-parallel-slice-perimeter-12';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OFF = -1000;
const GRN = '#0cc281';
const VIO = '#7b61ff';
const ORG = '#f5a524';
const BLU = '#3c83f6';
const RED = C.red;
const OK = C.green;
const INK = '#333333';
const GREY = '#7d88a6';

// ---------- geometry ----------
type P = [number, number];
const mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const dst = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Triangle with BC on the x axis (maths plane, y up) mapped to the screen by `sc`; every named point of the figure. */
const mk = (A0: P, B0: P, C0: P, sc: (p: P) => P, ppu: number) => {
  const a = dst(B0, C0), b = dst(C0, A0), c = dst(A0, B0), per = a + b + c, s = per / 2;
  const I0: P = [(a * A0[0] + b * B0[0] + c * C0[0]) / per, (a * A0[1] + b * B0[1] + c * C0[1]) / per];
  const area = Math.abs((B0[0] - A0[0]) * (C0[1] - A0[1]) - (C0[0] - A0[0]) * (B0[1] - A0[1])) / 2;
  const r0 = area / s;
  const K0 = mix(A0, B0, (s - a) / c), L0 = mix(A0, C0, (s - a) / b);
  const M0: P = [I0[0], 0], T0: P = [I0[0], 2 * r0];
  const k = (A0[1] - T0[1]) / A0[1];
  const P0 = mix(A0, B0, k), Q0 = mix(A0, C0, k);
  const S = sc;
  return { A: S(A0), B: S(B0), C: S(C0), I: S(I0), r: r0 * ppu, K: S(K0), L: S(L0), M: S(M0), T: S(T0), P: S(P0), Q: S(Q0), ext: 1.2 * ppu, Hf: S([A0[0], 0]) };
};
type G = ReturnType<typeof mk>;
const G1 = mk([10 / 3, Math.sqrt(100 - 100 / 9)], [0, 0], [9, 0], ([x, y]) => [170 + 62 * x, 780 - 62 * y], 62);
const G2 = mk([4.333, 7.888], [0, 0], [12, 0], ([x, y]) => [130 + 54 * x, 740 - 54 * y], 54);

// ---------- svg primitives ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

const Seg: React.FC<{ a: P; b: P; color: string; w?: number; start: number; end?: number; dur?: number; dash?: string; op?: number }> = ({ a, b, color, w = 10, start, end = INF, dur = 14, dash, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const q = mix(a, b, ease(f, start, dur));
  return <line x1={a[0]} y1={a[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op * (1 - ease(f, end - 6, 6))} />;
};

const Flash: React.FC<{ a: P; b: P; color: string; w?: number; start: number; len?: number }> = ({ a, b, color, w = 18, start, len = 40 }) => {
  const f = useCurrentFrame();
  const u = (f - start) / len;
  if (u < 0 || u > 1) return null;
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={Math.sin(Math.PI * u)} />;
};

/** A segment of fixed length that turns about `pivot` from the direction of q1 to the direction of q2 (rotation only). */
const Swing: React.FC<{ pivot: P; from: P; to: P; color: string; start: number; dur?: number; w?: number; end?: number }> = ({ pivot, from, to, color, start, dur = 36, w = 12, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a1 = Math.atan2(from[1] - pivot[1], from[0] - pivot[0]);
  let d = Math.atan2(to[1] - pivot[1], to[0] - pivot[0]) - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const a = a1 + d * ease(f, start, dur);
  const len = dst(pivot, from);
  return <line x1={pivot[0]} y1={pivot[1]} x2={pivot[0] + len * Math.cos(a)} y2={pivot[1] + len * Math.sin(a)} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={1 - ease(f, end - 6, 6)} />;
};

const Dot: React.FC<{ p: P; r?: number; color: string; start: number; end?: number }> = ({ p, r = 11, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * Math.min(1.15, pop(f, start))} fill={color} stroke="#fff" strokeWidth={3} />;
};

const Txt: React.FC<{ p: P; start: number; end?: number; size?: number; color?: string; children: React.ReactNode }> = ({ p, start, end = INF, size = 52, color = INK, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <text x={p[0]} y={p[1]} fontSize={size} fontWeight={900} fill={color} textAnchor="middle" dominantBaseline="central" opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} stroke="#f6f7fb" strokeWidth={8} paintOrder="stroke">
      {children}
    </text>
  );
};

const Ticks: React.FC<{ a: P; b: P; n: number; color: string; start: number }> = ({ a, b, n, color, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const m = mix(a, b, 0.5);
  const d = [(b[0] - a[0]) / dst(a, b), (b[1] - a[1]) / dst(a, b)];
  const nr = [-d[1], d[0]];
  return (
    <g opacity={ease(f, start, 8)}>
      {Array.from({ length: n }, (_, i) => {
        const o = (i - (n - 1) / 2) * 14;
        const cx = m[0] + d[0] * o, cy = m[1] + d[1] * o;
        return <line key={i} x1={cx - nr[0] * 14} y1={cy - nr[1] * 14} x2={cx + nr[0] * 14} y2={cy + nr[1] * 14} stroke={color} strokeWidth={6} strokeLinecap="round" />;
      })}
    </g>
  );
};

const Arc: React.FC<{ v: P; p1: P; p2: P; rad: number; color: string; start: number; w?: number }> = ({ v, p1, p2, rad, color, start, w = 7 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const a1 = Math.atan2(p1[1] - v[1], p1[0] - v[0]);
  let d = Math.atan2(p2[1] - v[1], p2[0] - v[0]) - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const dd = d * ease(f, start, 14);
  const a2 = a1 + dd;
  return <path d={`M ${v[0] + rad * Math.cos(a1)} ${v[1] + rad * Math.sin(a1)} A ${rad} ${rad} 0 0 ${dd > 0 ? 1 : 0} ${v[0] + rad * Math.cos(a2)} ${v[1] + rad * Math.sin(a2)}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />;
};

/** Right-angle square at v between the directions to p1 and p2. */
const RA: React.FC<{ v: P; p1: P; p2: P; start: number; s?: number }> = ({ v, p1, p2, start, s = 22 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const u1: P = [(p1[0] - v[0]) / dst(v, p1), (p1[1] - v[1]) / dst(v, p1)];
  const u2: P = [(p2[0] - v[0]) / dst(v, p2), (p2[1] - v[1]) / dst(v, p2)];
  const q1: P = [v[0] + u1[0] * s, v[1] + u1[1] * s], q2: P = [v[0] + u2[0] * s, v[1] + u2[1] * s], q3: P = [q1[0] + u2[0] * s, q1[1] + u2[1] * s];
  return <polyline points={[q1, q3, q2].map((p) => p.join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={4} opacity={ease(f, start, 8)} />;
};

/** Parallel-marking chevron at p (pointing right). */
const Chev: React.FC<{ p: P; start: number }> = ({ p, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <polyline points={`${p[0] - 12},${p[1] - 18} ${p[0] + 8},${p[1]} ${p[0] - 12},${p[1] + 18}`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, start, 8)} />;
};

/** A dot that walks along a polyline and leaves a trail; the trail stays (until `end`). `off` shifts the path sideways. */
const Walk: React.FC<{ path: P[]; color: string; start: number; dur: number; end?: number; w?: number; pulse?: number }> = ({ path, color, start, dur, end = INF, w = 12, pulse = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const lens = path.slice(1).map((p, i) => dst(path[i], p));
  const tot = lens.reduce((x, y) => x + y, 0);
  let left = ease(f, start, dur) * tot;
  const pts: P[] = [path[0]];
  for (let i = 0; i < lens.length; i++) {
    if (left >= lens[i]) { pts.push(path[i + 1]); left -= lens[i]; } else { pts.push(mix(path[i], path[i + 1], left / lens[i])); break; }
  }
  const h = pts[pts.length - 1];
  const pl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 28)));
  return (
    <g opacity={1 - ease(f, end - 6, 6)}>
      <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={w + 8 * pl} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
      <circle cx={h[0]} cy={h[1]} r={15} fill={color} stroke="#fff" strokeWidth={4} />
    </g>
  );
};

/** The picture: big triangle, circle, the cut (thin extension + thick PQ), the small triangle, vertex labels and a "?" on the cut. */
const LAB: Record<string, P> = { A: [0, -40], B: [-38, 36], C: [38, 36], P: [-44, -6], Q: [44, -6], K: [-46, 0], L: [46, 0], T: [0, -36], M: [0, 44] };
type FigProps = { g: G; circ?: number; cut?: number; tint?: number; labels?: Record<string, number>; q?: number; qEnd?: number; tri?: number; cutOp?: number };
const Fig: React.FC<FigProps> = ({ g, circ = INF, cut = INF, tint = INF, labels = {}, q = INF, qEnd = INF, tri = OFF, cutOp = 1 }) => {
  const f = useCurrentFrame();
  const cr = 2 * Math.PI * g.r;
  const cp = ease(f, circ, 26);
  const pts = (a: P[]) => a.map((p) => p.join(',')).join(' ');
  const tp = ease(f, tint, 14);
  return (
    <g opacity={ease(f, tri, 10)}>
      <polygon points={pts([g.A, g.B, g.C])} fill="#ffffff" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {tp > 0 && <polygon points={pts([g.A, g.P, g.Q])} fill={GRN} fillOpacity={0.22 * tp} stroke={GRN} strokeWidth={7} strokeLinejoin="round" strokeOpacity={tp} />}
      {f >= circ && <circle cx={g.I[0]} cy={g.I[1]} r={g.r} fill="rgba(150,160,185,0.12)" stroke={INK} strokeWidth={6} strokeDasharray={cr} strokeDashoffset={cr * (1 - cp)} transform={`rotate(-90 ${g.I[0]} ${g.I[1]})`} />}
      <Seg a={[g.P[0] - g.ext, g.P[1]]} b={[g.Q[0] + g.ext, g.Q[1]]} color={VIO} w={4} start={cut} dur={20} op={cutOp} />
      <Seg a={g.P} b={g.Q} color={VIO} w={11} start={cut} dur={20} op={cutOp} />
      {Object.entries(labels).map(([k, s]) => (
        <Txt key={k} p={[(g as unknown as Record<string, P>)[k][0] + LAB[k][0], (g as unknown as Record<string, P>)[k][1] + LAB[k][1]]} start={s}>{k}</Txt>
      ))}
      <Txt p={[g.T[0] + 6, g.T[1] - 40]} start={q} end={qEnd} size={68} color={VIO}>?</Txt>
    </g>
  );
};

// ---------- html building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** One KaTeX row whose text is swapped stage by stage: [frame, tex][]. */
const Prog: React.FC<{ x: number; y: number; stages: [number, string][]; size?: number; end?: number; color?: string }> = ({ x, y, stages, size = 56, end = INF, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < stages[0][0] || f >= end) return null;
  let cur = stages[0];
  for (const s of stages) if (f >= s[0]) cur = s;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, stages[0][0], 10)) * 16}px)`, opacity: ease(f, stages[0][0], 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={cur[1]} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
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
    <div style={{ position: 'absolute', left: x - 100, top: y - 100, width: 200, height: 200, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

/** One red trap card at the right. */
const RedCard: React.FC<{ from: number; to: number; h?: number; children: React.ReactNode }> = ({ from, to, h = 560, children }) => (
  <Win from={from} to={to}>
    <div style={{ position: 'absolute', left: 880, top: 170, width: 1000, height: h, boxSizing: 'border-box', background: '#fff', border: `5px solid ${RED}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
    {children}
  </Win>
);

// ---------- question card ----------
const frac = (n: number, d: number) => T`\dfrac{${n}}{${d}}`;
const CH: [number, number][] = [[36, 25], [12, 5], [18, 5], [27, 5], [48, 5]];
const cardBox: React.CSSProperties = { position: 'absolute', left: 880, width: 1000, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontWeight: 700 };
const QCard: React.FC<{ y?: number; size?: number; m?: number[] }> = ({ y = 150, size = 48, m = [] }) => {
  const f = useCurrentFrame();
  const mk2 = (i: number, c: React.ReactNode) => (m[i] === undefined ? <span>{c}</span> : <Mark on={m[i]}>{c}</Mark>);
  return (
    <div style={{ ...cardBox, top: y, padding: '16px 36px', fontSize: size, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Triangle ABC has {mk2(0, 'perimeter 30')}. A line that touches the {mk2(1, 'inscribed circle')} of the triangle and is {mk2(2, 'parallel to BC')} cuts off a small triangle at vertex A with {mk2(3, 'perimeter 12')}. {mk2(4, 'What is the length of the part of this line inside triangle ABC?')}
    </div>
  );
};
const ChoiceRow: React.FC<{ y?: number; green?: number }> = ({ y = 600, green = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 880, top: y, display: 'flex', gap: 12, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {CH.map(([n, d], i) => {
        const gr = i === 2 && f >= green;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, background: gr ? OK : C.card, color: gr ? '#fff' : C.ink, borderRadius: 18, padding: '4px 14px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ color: gr ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            <Tex tex={frac(n, d)} size={48} color={gr ? '#fff' : C.ink} />
          </div>
        );
      })}
    </div>
  );
};
const VCard: React.FC<{ y?: number; size?: number }> = ({ y = 150, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...cardBox, top: y, padding: '16px 36px', fontSize: size, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A triangle ABC has perimeter 32 and BC = 12. A line parallel to BC touches the inscribed circle and cuts off a small triangle at A. How long is the part of this line inside the triangle?
    </div>
  );
};

const Big: React.FC<{ y: number; start: number; end?: number; x?: number; color?: string; children: React.ReactNode; size?: number }> = ({ y, start, end, x = 900, color = INK, children, size = 56 }) => (
  <Chip x={x} y={y} start={start} end={end} color={color} size={size} soft>{children}</Chip>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = G1;
  const cen: P = [(g.A[0] + g.P[0] + g.Q[0]) / 3, (g.A[1] + g.P[1] + g.Q[1]) / 3];
  const sh = (p: P): P => mix(p, cen, 0.12);
  const walk1: P[] = [g.A, g.P, g.Q, g.A].map(sh);
  const u: P = [(g.K[0] - g.A[0]) / dst(g.A, g.K), (g.K[1] - g.A[1]) / dst(g.A, g.K)];
  const nrm: P = [-u[1], u[0]]; // pointing left of AB (outside the triangle)
  const o = (p: P, d: number): P => [p[0] + nrm[0] * d, p[1] + nrm[1] * d];
  const walk2: P[] = [o(g.A, 18), o(g.K, 18), o(g.K, 38), o(g.A, 38)];
  return (
    <>
      <Svg>
        <Fig g={g} circ={-100} cut={-100} tint={-100} labels={{ A: 0 }} tri={-100} />
        <Walk path={walk1} color={GRN} start={L(0, 0.05)} dur={Math.round(scene.lines[0].frames * 0.42)} pulse={L(1, 0.05)} />
        <Walk path={walk2} color={VIO} start={L(0, 0.52)} dur={Math.round(scene.lines[0].frames * 0.42)} pulse={L(1, 0.5)} />
        <Dot p={g.K} color={VIO} start={L(0, 0.72)} />
      </Svg>
      <Chip x={900} y={230} start={L(0, 0.1)} color={GRN} size={50}>around the small triangle</Chip>
      <Chip x={900} y={340} start={L(0, 0.55)} color={VIO} size={50}>down to the circle and back</Chip>
      <Chip x={900} y={480} start={L(1, 0.15)} color={RED} size={90}>Which is longer?</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = G1;
  return (
    <>
      <Svg>
        <Fig g={g} tri={0} circ={L(1, 0.55)} cut={L(2, 0.3)} tint={L(2, 0.55)} labels={{ A: 0, B: 0, C: 0 }} q={L(3, 0.4)} />
        <Chev p={[g.B[0] + 140, g.B[1]]} start={L(2, 0.12)} />
        <Chev p={[g.P[0] + 90, g.P[1]]} start={L(2, 0.2)} />
        <Dot p={g.K} color={GRN} start={L(2, 0.45)} />
        <Dot p={g.L} color={GRN} start={L(2, 0.45)} />
        <Flash a={g.P} b={g.Q} color={VIO} w={24} start={L(3, 0.35)} len={60} />
      </Svg>
      <QCard m={[L(1, 0.2), L(1, 0.55), L(2, 0.1), L(2, 0.8), L(3, 0.1)]} />
      <ChoiceRow />
      <Chip x={900} y={755} start={L(1, 0.25)} color={GREY} size={48}>perimeter 30</Chip>
      <Chip x={1280} y={755} start={L(2, 0.8)} color={GRN} size={48}>perimeter 12</Chip>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = G1;
  return (
    <>
      <Svg>
        <Fig g={g} tri={-100} circ={-100} cut={-100} tint={-100} labels={{ A: -100, B: -100, C: -100, P: L(1, 0.3), Q: L(1, 0.35) }} q={L(1, 0.5)} />
      </Svg>
      <Eq x={900} y={200} start={L(0, 0.1)} tex={T`\text{big perimeter} = 30`} />
      <Eq x={900} y={290} start={L(0, 0.3)} tex={T`\text{small perimeter} = 12`} color={GRN} />
      <Chip x={900} y={420} start={L(0, 0.6)} color={GREY} soft size={50}>AB = ?</Chip>
      <Chip x={1170} y={420} start={L(0, 0.7)} color={GREY} soft size={50}>BC = ?</Chip>
      <Chip x={1440} y={420} start={L(0, 0.8)} color={GREY} soft size={50}>AC = ?</Chip>
      <Chip x={900} y={560} start={L(1, 0.55)} color={VIO} size={64}>PQ = ?</Chip>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const g = G1;
  return (
    <>
      <Svg>
        <Fig g={g} tri={-100} circ={-100} cut={-100} tint={-100} labels={{ A: -100, B: -100, C: -100, P: -100, Q: -100 }} q={-100} />
      </Svg>
      <QCard y={110} size={38} />
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.8)', transformOrigin: '1380px 624px' }}>
        <Countdown scene={scene} seconds={5} x={1380} y={629} tick={TICK} />
      </div>
    </>
  );
};

const SolTool: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = G1;
  return (
    <>
      <Svg>
        <Fig g={g} tri={-100} circ={-100} cut={L(3, 0.0)} tint={L(3, 0.0)} labels={{ A: -100, K: L(2, 0.15), L: L(2, 0.2), P: L(3, 0.1), Q: L(3, 0.12), T: L(3, 0.18) }} />
        <Seg a={g.A} b={g.K} color={GRN} w={13} start={L(0, 0.25)} dur={16} />
        <Seg a={g.A} b={g.L} color={GRN} w={13} start={L(0, 0.35)} dur={16} />
        <Dot p={g.K} color={GRN} start={L(0, 0.3)} end={L(2, 0.15)} />
        <Dot p={g.L} color={GRN} start={L(0, 0.4)} end={L(2, 0.2)} />
        <Seg a={g.A} b={g.I} color={GREY} w={5} dash="14 12" start={L(1, 0.05)} dur={22} />
        <Swing pivot={g.A} from={g.K} to={g.L} color={ORG} start={L(1, 0.3)} dur={45} w={9} end={L(2, 0)} />
        <Seg a={g.I} b={g.K} color={INK} w={4} start={L(1, 0.6)} dur={12} />
        <Seg a={g.I} b={g.L} color={INK} w={4} start={L(1, 0.65)} dur={12} />
        <RA v={g.K} p1={g.I} p2={g.A} start={L(1, 0.8)} />
        <RA v={g.L} p1={g.I} p2={g.A} start={L(1, 0.85)} />
        <Ticks a={g.A} b={g.K} n={1} color={INK} start={L(2, 0.4)} />
        <Ticks a={g.A} b={g.L} n={1} color={INK} start={L(2, 0.5)} />
        <Ticks a={g.P} b={g.T} n={2} color={INK} start={L(3, 0.42)} />
        <Ticks a={g.P} b={g.K} n={2} color={INK} start={L(3, 0.45)} />
        <Ticks a={g.Q} b={g.T} n={3} color={INK} start={L(3, 0.7)} />
        <Ticks a={g.Q} b={g.L} n={3} color={INK} start={L(3, 0.72)} />
        <Dot p={g.T} color={VIO} start={L(3, 0.15)} />
      </Svg>
      <Eq x={900} y={200} start={L(0, 0.45)} tex={T`\text{from one point: equal tangents}`} size={50} color={C.muted} end={L(2, 0.5)} />
      <Eq x={900} y={200} start={L(2, 0.6)} tex={T`AK = AL`} color={GRN} size={64} />
      <Eq x={900} y={310} start={L(3, 0.45)} tex={T`PT = PK`} color={VIO} size={64} />
      <Eq x={900} y={420} start={L(3, 0.75)} tex={T`QT = QL`} color={VIO} size={64} />
    </>
  );
};

const SolWalk: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = G1;
  const n0 = scene.lines[0].frames;
  const u: P = [(g.K[0] - g.A[0]) / dst(g.A, g.K), (g.K[1] - g.A[1]) / dst(g.A, g.K)];
  const o = (p: P, d: number): P => [p[0] - u[1] * d, p[1] + u[0] * d];
  return (
    <>
      <Svg>
        <Walk path={[o(g.A, 24), o(g.K, 24), o(g.K, 44), o(g.A, 44)]} color={GREY} start={L(2, 0.5)} dur={60} w={10} />
        <Fig g={g} tri={-100} circ={-100} cut={-100} tint={-100} labels={{ A: -100, K: -100, L: -100, P: -100, Q: -100, T: -100, B: -100, C: -100 }} />
        <Walk path={[g.A, g.P, g.T, g.Q, g.A]} color={GRN} start={L(0, 0.12)} dur={Math.round(n0 * 0.72)} end={L(1, 0.95)} w={14} />
        <Swing pivot={g.P} from={g.T} to={g.K} color={VIO} start={L(1, 0.1)} dur={40} w={13} />
        <Swing pivot={g.Q} from={g.T} to={g.L} color={VIO} start={L(1, 0.5)} dur={40} w={13} />
      </Svg>
      <Eq x={900} y={190} start={L(0, 0.1)} tex={T`\text{small perimeter}`} size={50} color={C.muted} />
      <Prog x={900} y={270} stages={[[L(0, 0.15), T`=\; AP + PT + TQ + QA`], [L(1, 0.9), T`=\; AP + PK + QL + QA`], [L(2, 0.3), T`=\; AK + AL`]]} />
      <Chip x={900} y={380} start={L(2, 0.5)} color={GREY} size={46}>walk 2: A to K and back</Chip>
      <Chip x={900} y={500} start={L(3, 0.05)} color={OK} size={72}>It's a tie!</Chip>
      <Eq x={900} y={620} start={L(3, 0.3)} tex={T`AK + AL = 12`} />
      <Eq x={900} y={720} start={L(3, 0.65)} tex={T`AK = AL = 6`} color={OK} size={64} />
    </>
  );
};

const SolSide: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = G1;
  const f = useCurrentFrame();
  const gw = 360 * ease(f, L(0, 0.25), 16), rw = 540 * ease(f, L(0, 0.55), 16);
  return (
    <>
      <Svg>
        <Fig g={g} tri={-100} circ={-100} cut={-100} tint={-100} labels={{ A: -100, K: -100, L: -100, P: -100, Q: -100, B: -100, C: -100, M: L(2, 0.05) }} />
        <Walk path={[g.K, g.B, g.C, g.L]} color={GREY} start={L(1, 0.1)} dur={90} end={L(2, 0.1)} w={14} />
        <Swing pivot={g.B} from={g.K} to={g.M} color={ORG} start={L(2, 0.3)} dur={36} w={13} />
        <Swing pivot={g.C} from={g.L} to={g.M} color={BLU} start={L(2, 0.55)} dur={36} w={13} />
        <Txt p={[600, 828]} start={L(4, 0.5)} size={60} color={OK}>9</Txt>
        <rect x={900} y={230} width={gw} height={64} rx={8} fill={GRN} />
        <rect x={900 + 360} y={230} width={rw} height={64} rx={8} fill={GREY} opacity={0.55} />
        {f >= L(3, 0.35) && <rect x={900 + 360 + 270 - 3} y={226} width={6} height={72} fill="#fff" opacity={ease(f, L(3, 0.35), 8)} />}
      </Svg>
      <Eq x={1350} y={150} start={L(0, 0.3)} tex={T`30`} center size={52} />
      <Eq x={1080} y={305} start={L(0, 0.55)} tex={T`AK + AL = 12`} center size={46} color={GRN} />
      <Eq x={1530} y={305} start={L(1, 0.2)} end={L(3, 0.3)} tex={T`18`} center size={52} />
      <Eq x={1395} y={305} start={L(3, 0.4)} tex={T`BC`} center size={52} color={C.ink} />
      <Eq x={1665} y={305} start={L(3, 0.5)} tex={T`BC`} center size={52} color={C.ink} />
      <Eq x={900} y={395} start={L(1, 0.35)} tex={T`KB + BC + CL = 18`} />
      <Eq x={900} y={485} start={L(2, 0.45)} tex={T`KB = BM`} color={ORG} />
      <Eq x={900} y={565} start={L(2, 0.7)} tex={T`CL = MC`} color={BLU} />
      <Eq x={900} y={650} start={L(3, 0.2)} tex={T`BM + MC = BC`} />
      <Eq x={900} y={740} start={L(4, 0.1)} tex={T`2 \cdot BC = 18`} />
      <Eq x={1450} y={735} start={L(4, 0.5)} tex={T`BC = 9`} color={OK} size={68} />
    </>
  );
};

const SolScale: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = G1;
  const f = useCurrentFrame();
  const k = 1 - (1 - 12 / 30) * ease(f, L(1, 0.25), 55);
  const sc = (p: P): P => mix(g.A, p, k);
  const end = L(3, 0.92);
  return (
    <>
      <Svg>
        <Fig g={g} tri={-100} circ={-100} cut={-100} tint={-100} labels={{ A: -100, B: -100, C: -100, P: -100, Q: -100 }} q={-100} qEnd={L(3, 0.7)} />
        <Txt p={[600, 828]} start={-100} size={60} color={OK}>9</Txt>
        <Chev p={[g.B[0] + 140, g.B[1]]} start={L(0, 0.05)} />
        <Chev p={[g.P[0] + 90, g.P[1]]} start={L(0, 0.1)} />
        <Arc v={g.B} p1={g.C} p2={g.A} rad={60} color={BLU} start={L(0, 0.35)} />
        <Arc v={g.P} p1={g.Q} p2={g.A} rad={60} color={BLU} start={L(0, 0.4)} />
        <Arc v={g.C} p1={g.B} p2={g.A} rad={60} color={ORG} start={L(0, 0.55)} />
        <Arc v={g.C} p1={g.B} p2={g.A} rad={74} color={ORG} start={L(0, 0.55)} />
        <Arc v={g.Q} p1={g.P} p2={g.A} rad={60} color={ORG} start={L(0, 0.6)} />
        <Arc v={g.Q} p1={g.P} p2={g.A} rad={74} color={ORG} start={L(0, 0.6)} />
        <Arc v={g.A} p1={g.B} p2={g.C} rad={80} color={GRN} start={L(0, 0.8)} />
        {f >= L(1, 0.2) && f < L(1, 0.97) && <polygon points={[g.A, sc(g.B), sc(g.C)].map((p) => p.join(',')).join(' ')} fill="none" stroke={ORG} strokeWidth={8} strokeDasharray="16 10" strokeLinejoin="round" opacity={ease(f, L(1, 0.2), 8) * (1 - ease(f, L(1, 0.9), 10))} />}
      </Svg>
      <Eq x={900} y={200} start={L(2, 0.0)} tex={T`\dfrac{12}{30}`} />
      <Eq x={1100} y={200} start={L(2, 0.35)} tex={T`=\;\dfrac{2}{5}`} color={GRN} />
      <Chip x={1380} y={225} start={L(2, 0.6)} color={GRN} size={46}>scale</Chip>
      <Prog x={900} y={400} stages={[[L(3, 0.1), T`PQ = 9 \cdot \dfrac{2}{5}`], [L(3, 0.65), T`PQ = 9 \cdot \dfrac{2}{5} = \dfrac{18}{5}`]]} />
      <Eq x={g.Q[0] + 100} y={g.Q[1] - 140} start={L(3, 0.72)} tex={T`\dfrac{18}{5}`} color={OK} />
      <Confetti x={1560} y={640} start={end} seed={5} />
      <Badge x={1560} y={640} value="C" start={end} />
      <Chime start={end} />
    </>
  );
};

const SolStrip: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = G1;
  const f = useCurrentFrame();
  const y0 = g.A[1], y1 = g.B[1], yc = g.P[1];
  const part = (y1 - y0) / 5;
  const bx = 70;
  const grow = ease(f, L(1, 0.2), 40);
  return (
    <>
      <Svg>
        <Fig g={g} tri={-100} circ={-100} cut={-100} tint={-100} labels={{ A: -100, B: -100, C: -100 }} />
        {Array.from({ length: 5 }, (_, i) => (
          <rect key={i} x={bx} y={y0 + i * part} width={44} height={part - 4} rx={6} fill={i < 2 ? GRN : GREY} opacity={0.9 * grow * (f >= L(1, 0.2) + i * 8 ? 1 : 0)} />
        ))}
        {[y0, yc, y1].map((y, i) => <line key={i} x1={bx + 44} y1={y} x2={g.B[0] + 90} y2={y} stroke={GREY} strokeWidth={3} strokeDasharray="4 8" opacity={ease(f, L(1, 0.5), 12)} />)}
        <Seg a={g.T} b={g.M} color={INK} w={6} start={L(2, 0.2)} dur={22} />
        <Dot p={g.T} color={INK} r={9} start={L(2, 0.2)} />
        <Dot p={g.M} color={INK} r={9} start={L(2, 0.3)} />
        <RA v={g.T} p1={g.M} p2={g.Q} start={L(2, 0.5)} />
        <RA v={g.M} p1={g.T} p2={g.C} start={L(2, 0.55)} />
      </Svg>
      <Eq x={900} y={140} start={L(0, 0.35)} tex={T`\text{scale} = \dfrac{12}{30} = \dfrac{2}{5}`} />
      <Eq x={900} y={320} start={L(2, 0.5)} tex={T`\text{strip} = 2r`} />
      <Eq x={900} y={410} start={L(3, 0.1)} tex={T`3 \text{ parts} = 2r`} />
      <Eq x={900} y={510} start={L(3, 0.55)} tex={T`1 \text{ part} = \dfrac{2}{3}\, r`} />
      <Eq x={900} y={650} start={L(4, 0.2)} tex={T`\text{height} = 5 \cdot \dfrac{2}{3}\, r = \dfrac{10}{3}\, r`} color={OK} />
    </>
  );
};

const SolArea: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = G1;
  const f = useCurrentFrame();
  const tr = (a: P, b: P, c: P, col: string, s: number) => <polygon points={[a, b, c].map((p) => p.join(',')).join(' ')} fill={col} fillOpacity={0.25 * ease(f, s, 14)} stroke={col} strokeWidth={4} strokeOpacity={ease(f, s, 14)} />;
  const end = L(4, 0.9);
  return (
    <>
      <Svg>
        <Fig g={g} tri={-100} circ={-100} labels={{ A: -100, B: -100, C: -100 }} />
        {tr(g.I, g.A, g.B, GRN, L(0, 0.3))}
        {tr(g.I, g.B, g.C, VIO, L(0, 0.4))}
        {tr(g.I, g.C, g.A, ORG, L(0, 0.5))}
        <Seg a={g.I} b={g.K} color={INK} w={5} start={L(0, 0.65)} dur={12} />
        <Seg a={g.I} b={g.L} color={INK} w={5} start={L(0, 0.7)} dur={12} />
        <Seg a={g.I} b={g.M} color={INK} w={5} start={L(0, 0.75)} dur={12} />
        <RA v={g.K} p1={g.I} p2={g.A} start={L(0, 0.85)} />
        <RA v={g.L} p1={g.I} p2={g.A} start={L(0, 0.88)} />
        <RA v={g.M} p1={g.I} p2={g.C} start={L(0, 0.9)} />
        <Seg a={g.A} b={g.Hf} color={RED} w={6} dash="12 10" start={L(2, 0.15)} dur={24} />
        <Txt p={[g.A[0] - 30, g.A[1] + 135]} start={L(2, 0.5)} size={50} color={RED}>h</Txt>
      </Svg>
      <Win from={L(1, 0)} to={L(2, 0)}>
        <Eq x={900} y={160} start={L(1, 0.05)} tex={T`\text{area} = \dfrac12 \cdot AB \cdot r`} />
        <Eq x={900} y={310} start={L(1, 0.2)} tex={T`\quad\; + \dfrac12 \cdot BC \cdot r`} />
        <Eq x={900} y={460} start={L(1, 0.35)} tex={T`\quad\; + \dfrac12 \cdot CA \cdot r`} />
      </Win>
      <Eq x={900} y={620} start={L(1, 0.6)} end={L(2, 0)} tex={T`=\; \dfrac12 \cdot 30 \cdot r`} color={GRN} />
      <Eq x={900} y={160} start={L(2, 0.35)} end={L(3, 0)} tex={T`\text{area} = \dfrac12 \cdot BC \cdot h`} color={RED} />
      <Eq x={900} y={320} start={L(2, 0)} end={L(3, 0)} tex={T`=\; \dfrac12 \cdot 30 \cdot r`} color={GRN} />
      <Eq x={900} y={160} start={L(3, 0.05)} end={L(4, 0)} tex={T`\cancel{\dfrac12} \cdot BC \cdot \dfrac{10}{3}\,\cancel{r}`} />
      <Eq x={900} y={320} start={L(3, 0.1)} end={L(4, 0)} tex={T`=\; \cancel{\dfrac12} \cdot 30 \cdot \cancel{r}`} />
      <Eq x={900} y={480} start={L(3, 0.5)} end={L(4, 0)} tex={T`BC \cdot \dfrac{10}{3} = 30`} />
      <Eq x={900} y={620} start={L(3, 0.8)} end={L(4, 0)} tex={T`BC = 9`} color={OK} size={68} />
      <Eq x={900} y={290} start={L(4, 0.2)} tex={T`9 \cdot \dfrac{2}{5} = \dfrac{18}{5}`} color={OK} />
      <Chip x={900} y={500} start={L(5, 0.15)} color={VIO} soft size={46}>radius given: use heights</Chip>
      <Chip x={900} y={600} start={L(5, 0.45)} color={GRN} soft size={46}>perimeters given: swing the tangents</Chip>
      <Confetti x={1640} y={330} start={end} seed={9} />
      <Badge x={1700} y={330} value="C" start={end} />
      <Chime start={end} />
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = G1;
  const f = useCurrentFrame();
  void f;
  const X = (s: number) => (
    <Chip x={1640} y={190} start={s} color={RED} size={52}>✗</Chip>
  );
  return (
    <>
      <Svg>
        <Fig g={g} tri={-100} circ={-100} cut={-100} tint={-100} labels={{ A: -100, B: -100, C: -100, K: -100 }} q={-100} qEnd={L(0, 0)} />
        <Txt p={[600, 828]} start={-100} size={60} color={OK}>9</Txt>
        <Flash a={g.A} b={g.K} color={GRN} w={20} start={L(1, 0.3)} len={60} />
        <Txt p={[g.K[0] - 46, (g.A[1] + g.K[1]) / 2]} start={L(1, 0.35)} size={56} color={GRN}>6</Txt>
      </Svg>
      <Win from={L(0, 0)} to={L(1, 0)}>
        <Eq x={900} y={250} start={L(0, 0.35)} tex={T`BC = 9`} color={OK} size={72} />
        <Eq x={900} y={390} start={L(0, 0.75)} tex={T`\text{scale} = \dfrac{2}{5}`} color={GRN} size={72} />
      </Win>
      <RedCard from={L(1, 0)} to={L(2, 0)} h={440}>
        <Chip x={920} y={200} start={L(1, 0.05)} color={RED} size={52}>Choice B</Chip>
        <Eq x={920} y={330} start={L(1, 0.4)} tex={T`6 \cdot \dfrac{2}{5} = \dfrac{12}{5}`} color={RED} size={64} />
        <Eq x={920} y={490} start={L(1, 0.6)} tex={T`\text{6 is } AK\text{, not } BC`} size={52} color={C.ink} />
        {X(L(1, 0.5))}
      </RedCard>
      <RedCard from={L(2, 0)} to={L(3, 0)} h={640}>
        <Chip x={920} y={200} start={L(2, 0.05)} color={RED} size={52}>Choice E</Chip>
        <Eq x={920} y={310} start={L(2, 0.3)} tex={T`60 - 12 = 48 = 2 \cdot BC`} size={52} />
        <Eq x={920} y={440} start={L(2, 0.4)} tex={T`BC = 24,\ 24 \cdot \dfrac{2}{5} = \dfrac{48}{5}`} color={RED} size={64} />
        <Chip x={920} y={650} start={L(2, 0.55)} color={GREY} soft size={46}>30 is the WHOLE perimeter</Chip>
        {X(L(2, 0.5))}
      </RedCard>
      <RedCard from={L(3, 0)} to={L(4, 0)} h={530}>
        <Chip x={920} y={200} start={L(3, 0.03)} color={RED} size={52}>BC = 24?</Chip>
        <Eq x={920} y={310} start={L(3, 0.2)} tex={T`30 - 24 = 6`} size={60} />
        <TrapBar start={L(3, 0.35)} />
        <Chip x={920} y={600} start={L(3, 0.85)} color={RED} size={50}>Impossible!</Chip>
      </RedCard>
      <RedCard from={L(4, 0)} to={L(5, 0)} h={580}>
        <Chip x={920} y={200} start={L(4, 0.05)} color={RED} size={52}>Choice D</Chip>
        <Eq x={920} y={310} start={L(4, 0.3)} tex={T`9 \cdot \dfrac{3}{5} = \dfrac{27}{5}`} color={RED} size={64} />
        <Eq x={920} y={485} start={L(4, 0.55)} tex={T`9 - \dfrac{18}{5} = \dfrac{27}{5}`} size={60} />
        <Eq x={920} y={655} start={L(4, 0.62)} tex={T`\text{how much shorter the cut is}`} size={46} color={C.muted} />
        {X(L(4, 0.35))}
      </RedCard>
      <RedCard from={L(5, 0)} to={INF} h={600}>
        <Chip x={920} y={200} start={L(5, 0.05)} color={RED} size={52}>Choice A</Chip>
        <Eq x={920} y={320} start={L(5, 0.3)} tex={T`9 \cdot \left(\dfrac{2}{5}\right)^2 = \dfrac{36}{25}`} color={RED} size={60} />
        <Eq x={920} y={520} start={L(5, 0.5)} tex={T`\text{lengths: } \times \dfrac{2}{5}`} size={56} color={OK} />
        <Eq x={1330} y={520} start={L(5, 0.7)} tex={T`\text{areas: } \times \left(\dfrac{2}{5}\right)^2`} size={56} />
        {X(L(5, 0.35))}
      </RedCard>
    </>
  );
};
/** 24-long base, and two arms of total length 3 + 3 lying along it from its ends: a wide gap is left. */
const TrapBar: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const u = 32; // px per unit
  const x0 = 920, y = 470;
  return (
    <Svg>
      <g opacity={ease(f, start, 10)}>
        <rect x={x0} y={y} width={24 * u} height={22} rx={8} fill={GREY} opacity={0.6} />
        <rect x={x0} y={y - 40} width={3 * u} height={22} rx={8} fill={VIO} />
        <rect x={x0 + 21 * u} y={y - 40} width={3 * u} height={22} rx={8} fill={VIO} />
        <text x={x0 + 12 * u} y={y + 60} fontSize={50} fontWeight={900} fill={INK} textAnchor="middle">24</text>
        <text x={x0 + 1.5 * u} y={y - 56} fontSize={44} fontWeight={900} fill={VIO} textAnchor="middle">3</text>
        <text x={x0 + 22.5 * u} y={y - 56} fontSize={44} fontWeight={900} fill={VIO} textAnchor="middle">3</text>
      </g>
    </Svg>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = G2;
  return (
    <>
      <Svg>
        <Fig g={g} tri={0} circ={L(1, 0.2)} cut={L(1, 0.4)} tint={L(1, 0.6)} labels={{ A: 0, B: 0, C: 0 }} q={L(2, 0.3)} />
        <Txt p={[g.M[0] + 170, g.B[1] + 50]} start={L(0, 0.75)} size={56} color={INK}>12</Txt>
      </Svg>
      <Chip x={900} y={60} start={0} color={GRN} size={52}>Your turn!</Chip>
      <VCard y={150} />
      <Chip x={900} y={530} start={L(0, 0.3)} color={GREY} size={48}>perimeter 32</Chip>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const g = G2;
  return (
    <>
      <Svg>
        <Fig g={g} tri={-100} circ={-100} cut={-100} tint={-100} labels={{ A: -100, B: -100, C: -100 }} q={-100} />
        <Txt p={[g.M[0] + 170, g.B[1] + 50]} start={-100} size={56}>12</Txt>
      </Svg>
      <Chip x={900} y={40} start={0} color={GRN} size={52}>Your turn!</Chip>
      <VCard y={145} size={40} />
      <Countdown scene={scene} seconds={5} x={1380} y={660} tick={TICK} />
    </>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = G2;
  const end = L(3, 0.9);
  const badge = L(3, 0.5);
  return (
    <>
      <Svg>
        <Fig g={g} tri={-100} circ={-100} cut={-100} tint={L(1, 0.5)} labels={{ A: -100, B: -100, C: -100, K: L(0, 0.05), L: L(0, 0.1), M: L(0, 0.15) }} q={-100} qEnd={L(3, 0.7)} />
        <Txt p={[g.M[0] + 170, g.B[1] + 50]} start={-100} size={56}>12</Txt>
        <Swing pivot={g.B} from={g.K} to={g.M} color={ORG} start={L(0, 0.2)} dur={36} w={13} />
        <Swing pivot={g.C} from={g.L} to={g.M} color={BLU} start={L(0, 0.35)} dur={36} w={13} />
      </Svg>
      <Win from={0} to={L(4, 0)}>
        <Eq x={900} y={200} start={L(0, 0.45)} tex={T`KB + BC + CL = 2 \cdot 12 = 24`} />
        <Eq x={900} y={320} start={L(1, 0.2)} tex={T`32 - 24 = 8`} color={GRN} />
        <Eq x={900} y={440} start={L(2, 0.1)} tex={T`\text{scale} = \dfrac{8}{32} = \dfrac{1}{4}`} />
        <Eq x={900} y={580} start={L(3, 0.15)} tex={T`12 \cdot \dfrac{1}{4} = 3`} color={OK} size={68} />
        <Eq x={g.Q[0] + 70} y={g.Q[1] - 95} start={L(3, 0.72)} tex={T`3`} center={false} color={OK} size={64} />
        <Eq x={g.Q[0] + 70} y={g.Q[1] - 95} start={L(1, 0.5)} end={L(3, 0.7)} tex={T`8`} color={GRN} size={64} />
      </Win>
      <Win from={badge} to={L(4, 0)}>
        <Confetti x={1640} y={600} start={badge} seed={3} />
        <Badge x={1700} y={600} value="3" start={badge} />
      </Win>
      <Chime start={end} />
      <RedCard from={L(4, 0)} to={INF} h={450}>
        <Eq x={920} y={210} start={L(4, 0.1)} tex={T`32 - 12 = 20`} color={RED} size={60} />
        <Eq x={920} y={310} start={L(4, 0.3)} tex={T`\dfrac{20}{32} \cdot 12 = 7\tfrac{1}{2}`} color={RED} size={60} />
        <Chip x={920} y={480} start={L(4, 0.6)} color={GREY} soft size={48}>take away 12 TWICE</Chip>
        <Chip x={1640} y={190} start={L(4, 0.35)} color={RED} size={52}>✗</Chip>
      </RedCard>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = G1;
  return (
    <>
      <Win from={0} to={L(2, 0)}>
        <Svg>
          <Fig g={g} tri={-100} circ={-100} cut={-100} tint={-100} labels={{ A: -100, K: -100, L: -100, B: -100, C: -100 }} />
          <Swing pivot={g.P} from={g.T} to={g.K} color={VIO} start={L(0, 0.35)} dur={36} w={13} />
          <Swing pivot={g.Q} from={g.T} to={g.L} color={VIO} start={L(0, 0.55)} dur={36} w={13} />
          <Txt p={[600, 828]} start={-100} size={60} color={OK}>9</Txt>
        </Svg>
        <Eq x={g.Q[0] + 100} y={g.Q[1] - 140} start={-100} tex={T`\dfrac{18}{5}`} color={OK} />
        <Eq x={900} y={230} start={L(0, 0.3)} tex={T`\text{small perimeter} = AK + AL`} color={GRN} />
        <Eq x={900} y={400} start={L(1, 0.35)} tex={T`30 - 12 = 2 \cdot BC`} color={INK} />
      </Win>
      <SignOff start={L(2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-tool': SolTool,
  'sol1-walk': SolWalk,
  'sol1-side': SolSide,
  'sol1-scale': SolScale,
  'sol2-strip': SolStrip,
  'sol2-area': SolArea,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the figure with 12, 30 and "?"; no vertex letters, no answer, no choices.
const GT = mk([10 / 3, Math.sqrt(100 - 100 / 9)], [0, 0], [9, 0], ([x, y]) => [40 + 62 * x, 630 - 62 * y], 62);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['No Sides', <span key="u" style={{ color: RED }}>Given?</span>]}>
    <svg width={720} height={660} viewBox="0 0 720 660">
      <Fig g={GT} tri={-100} circ={-100} cut={-100} tint={-100} />
      <text x={470} y={235} fontSize={76} fontWeight={900} fill={GRN} textAnchor="middle" dominantBaseline="central" stroke="#f6f7fb" strokeWidth={14} paintOrder="stroke">P = 12</text>
      <text x={560} y={520} fontSize={76} fontWeight={900} fill={INK} textAnchor="middle" dominantBaseline="central" stroke="#f6f7fb" strokeWidth={14} paintOrder="stroke">P = 30</text>
      <text x={GT.T[0] + 6} y={GT.T[1] - 60} fontSize={120} fontWeight={900} fill={VIO} textAnchor="middle" dominantBaseline="central" stroke="#f6f7fb" strokeWidth={14} paintOrder="stroke">?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
