import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-hexagon-three-five-sides';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const VIO = C.violet;
const RED = C.red;
const OK = C.green;
const AMB = C.amber;
const GRY = '#9aa1b3';
const INK = '#4a5163';
const BG = C.bg;
type Pt = [number, number];

// ---------- layouts (screen px, y down) ----------
type Lay = { c: Pt; R: number; P: Pt[]; u: number };
const M: Lay = { c: [535, 480], R: 323.3, u: 80, P: [[335, 734], [735, 734], [855, 526.2], [655, 179.8], [415, 179.8], [215, 526.2]] };
const S2: Lay = { c: [535, 570], R: 266.7, u: 66, P: [[370, 779.6], [700, 779.6], [799, 608.1], [634, 322.3], [436, 322.3], [271, 608.1]] };
const V: Lay = { c: [535, 570], R: 275, u: 90, P: [[355, 777.8], [715, 777.8], [805, 622], [625, 310.2], [445, 310.2], [265, 622]] };
const BIG2: Pt[] = [[172, 779.6], [898, 779.6], [535, 150.8]]; // BL, BR, T
const BIGV: Pt[] = [[175, 777.8], [895, 777.8], [535, 154.3]];
const nxt = (k: number) => (k + 1) % 6;
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const isLong = (k: number) => k % 2 === 0;
const sCol = (k: number) => (isLong(k) ? GRN : VIO);
/** Label position of side k: out from the centre of the layout. */
const labPos = (L: Lay, k: number): Pt => {
  const m = mid(L.P[k], L.P[nxt(k)]);
  const dx = m[0] - L.c[0], dy = m[1] - L.c[1];
  const n = Math.hypot(dx, dy);
  const d = (isLong(k) ? 35 : 50) * (L.u / 80);
  return [m[0] + (dx / n) * d, m[1] + (dy / n) * d];
};
/** MAIN -> flap zoom (t = 1): scale 1.35 about P0, then 165 px left. */
const zp = (t: number, p: Pt): Pt => {
  const s = 1 + 0.35 * t;
  return [335 - 165 * t + s * (p[0] - 335), 734 + s * (p[1] - 734)];
};
/** Rotate p by k * 120 degrees (visually counter-clockwise) about c. */
const rot = (p: Pt, k: number, c: Pt): Pt => {
  const a = (k * 2 * Math.PI) / 3;
  const dx = p[0] - c[0], dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(a) + dy * Math.sin(a), c[1] - dx * Math.sin(a) + dy * Math.cos(a)];
};
const pts = (a: Pt[]) => a.map((p) => p.join(',')).join(' ');
const cl = (v: number) => Math.max(0, Math.min(1, v));
const pul = (f: number, s: number, d = 26) => Math.sin(Math.PI * cl((f - s) / d));
const win = (f: number, s: number, e: number, d = 8) => (s <= 0 ? 1 : ease(f, s, d)) * (1 - ease(f, e - 7, 7));

// ---------- svg primitives ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
    {children}
  </svg>
);
type W = { s?: number; e?: number; op?: number };
const Seg: React.FC<{ a: Pt; b: Pt; c?: string; w?: number; dash?: string; gd?: number } & W> = ({ a, b, c = INK, w = 6, dash, gd = 0, s = 0, e = INF, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const t = gd ? ease(f, s, gd) : 1;
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * t} y2={a[1] + (b[1] - a[1]) * t} stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op * win(f, s, e, 6)} />;
};
const Poly: React.FC<{ p: Pt[]; fill?: string; fo?: number; stroke?: string; w?: number; dash?: string } & W> = ({ p, fill = 'none', fo = 0.25, stroke, w = 5, dash, s = 0, e = INF, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const v = win(f, s, e, 10) * op;
  return <polygon points={pts(p)} fill={fill} fillOpacity={fo * v} stroke={stroke ?? 'none'} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash} strokeOpacity={v} />;
};
const Path: React.FC<{ p: Pt[]; c?: string; w?: number; gd?: number } & W> = ({ p, c = AMB, w = 14, gd = 0, s = 0, e = INF, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const g = gd ? ease(f, s, gd) : 1;
  return <polyline points={pts(p)} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${g} 2`} opacity={op * win(f, s, e, 6)} />;
};
const Dot: React.FC<{ p: Pt; r?: number; c?: string } & W> = ({ p, r = 10, c = INK, s = 0, e = INF, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * (s <= 0 ? 1 : Math.min(1.1, pop(f, s)))} fill={c} opacity={op * win(f, s, e, 4)} />;
};
const Ring: React.FC<{ p: Pt; r?: number; c?: string } & W> = ({ p, r = 26, c = AMB, s = 0, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return <circle cx={p[0]} cy={p[1]} r={r + 6 * Math.sin((f - s) / 4)} fill="none" stroke={c} strokeWidth={6} opacity={win(f, s, e, 6)} />;
};
/** Arc on a circle (centre c, radius R) from p to q, counter-clockwise on screen. */
const Arc: React.FC<{ c?: Pt; R: number; a: Pt; b: Pt; col?: string; w?: number; large?: boolean; gd?: number } & W> = ({ R, a, b, col = AMB, w = 14, large = false, gd = 14, s = 0, e = INF, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const g = gd ? ease(f, s, gd) : 1;
  return <path d={`M ${a[0]} ${a[1]} A ${R} ${R} 0 ${large ? 1 : 0} 0 ${b[0]} ${b[1]}`} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={`${g} 2`} opacity={op * win(f, s, e, 6)} />;
};
const Tx: React.FC<{ p: Pt; c?: string; size?: number; children: React.ReactNode } & W> = ({ p, c = INK, size = 52, s = 0, e = INF, op = 1, children }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return (
    <text x={p[0]} y={p[1]} fontSize={size} fontWeight={900} fill={c} textAnchor="middle" dominantBaseline="central" opacity={op * win(f, s, e, 8)}
      style={{ paintOrder: 'stroke', stroke: BG, strokeWidth: 9, strokeLinejoin: 'round' }}>
      {children}
    </text>
  );
};
/** Equal-length tick across the middle of a segment. */
const Tk: React.FC<{ a: Pt; b: Pt; c?: string } & W> = ({ a, b, c = INK, s = 0, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const m = mid(a, b);
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const L = Math.hypot(dx, dy);
  const nx = (-dy / L) * 16, ny = (dx / L) * 16;
  return <line x1={m[0] - nx} y1={m[1] - ny} x2={m[0] + nx} y2={m[1] + ny} stroke={c} strokeWidth={7} strokeLinecap="round" opacity={win(f, s, e, 8)} />;
};
const RightAngle: React.FC<{ v: Pt; a: Pt; b: Pt; c?: string } & W> = ({ v, a, b, c = INK, s = 0, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const ua = [a[0] - v[0], a[1] - v[1]], ub = [b[0] - v[0], b[1] - v[1]];
  const la = Math.hypot(ua[0], ua[1]), lb = Math.hypot(ub[0], ub[1]);
  const d = 26;
  const p1 = [v[0] + (ua[0] / la) * d, v[1] + (ua[1] / la) * d], p3 = [v[0] + (ub[0] / lb) * d, v[1] + (ub[1] / lb) * d];
  const p2 = [p1[0] + (ub[0] / lb) * d, p1[1] + (ub[1] / lb) * d];
  return <polyline points={`${p1.join(',')} ${p2.join(',')} ${p3.join(',')}`} fill="none" stroke={c} strokeWidth={4} opacity={win(f, s, e, 8)} />;
};
const Dim: React.FC<{ a: Pt; b: Pt; c?: string; label?: string; ly?: number } & W> = ({ a, b, c = AMB, label, s = 0, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const g = ease(f, s, 10);
  const m = mid(a, b);
  return (
    <g opacity={win(f, s, e, 8)}>
      <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * g} y2={a[1] + (b[1] - a[1]) * g} stroke={c} strokeWidth={6} strokeLinecap="round" />
      <line x1={a[0]} y1={a[1] - 12} x2={a[0]} y2={a[1] + 12} stroke={c} strokeWidth={6} />
      <line x1={b[0]} y1={b[1] - 12} x2={b[0]} y2={b[1] + 12} stroke={c} strokeWidth={6} />
      {label && <text x={m[0]} y={m[1]} fontSize={50} fontWeight={900} fill={c} textAnchor="middle" dominantBaseline="central" style={{ paintOrder: 'stroke', stroke: BG, strokeWidth: 12, strokeLinejoin: 'round' }}>{label}</text>}
    </g>
  );
};

// ---------- html primitives ----------
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end = INF, size = 54, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: win(f, start, end, 10), transform: `${center ? 'translate(-50%, -50%) ' : ''}translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
type Part = [string, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; end?: number }> = ({ x, y, parts, size = 54, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 50, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: win(f, start, end, 6), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Box: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end = INF, color, size = 50, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '12px 28px', background: '#fff', border: `6px solid ${color}`, borderRadius: 28, fontSize: size, fontWeight: 800, color: C.ink, lineHeight: 1.25, opacity: win(f, start, end, 10), transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};
const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-6deg)', transformOrigin: '0 50%' }} />;
};
/** Maths label centred at (x, y), with a page-coloured plate so lines never run through it. */
const TexAt: React.FC<{ p: Pt; tex: string; start?: number; end?: number; size?: number; color?: string; plate?: boolean; op?: number }> = ({ p, tex, start = 0, end = INF, size = 50, color = C.ink, plate = true, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', opacity: op * win(f, start, end, 8), background: plate ? 'rgba(246,247,251,0.85)' : 'none', borderRadius: 12, padding: '0 8px' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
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
    <div style={{ position: 'absolute', left: x - 100, top: y - 100, width: 200, height: 200, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

// ---------- the figure ----------
const Fig: React.FC<{ L: Lay; zt?: number; circ?: number; fill?: number; fillColor?: string; sideO?: number; othO?: number; labO?: number; longO?: number; dots?: number; sides?: boolean; inTop?: boolean }> = ({
  L, zt = 0, circ = 1, fill = 0, fillColor = GRN, sideO = 1, othO = 1, labO = 1, longO = 1, dots = 1, sides = true, inTop = false,
}) => {
  const z = L === M;
  const m = (p: Pt): Pt => (z ? zp(zt, p) : p);
  const P = L.P.map(m);
  const c = m(L.c);
  const R = L.R * (z ? 1 + 0.35 * zt : 1);
  return (
    <>
      <circle cx={c[0]} cy={c[1]} r={R} fill="none" stroke={GRY} strokeWidth={4} opacity={circ} />
      {fill > 0 && <polygon points={pts(P)} fill={fillColor} fillOpacity={fill} />}
      {sides && range(6).map((k) => (
        <line key={k} x1={P[k][0]} y1={P[k][1]} x2={P[nxt(k)][0]} y2={P[nxt(k)][1]} stroke={sCol(k)} strokeWidth={9} strokeLinecap="round" opacity={sideO * (z && k < 2 ? 1 : othO)} />
      ))}
      {dots > 0 && P.map((p, k) => <circle key={k} cx={p[0]} cy={p[1]} r={9} fill={INK} opacity={dots * (z && k < 3 ? 1 : othO)} />)}
      {range(6).map((k) => {
        const lp = m(inTop && k === 3 ? [535, 222] : labPos(L, k)); // inTop: the chapter pill covers the outside label
        const n = isLong(k) ? (L === V ? '4' : '5') : (L === V ? '2' : '3');
        return (
          <text key={k} x={lp[0]} y={lp[1]} fontSize={56} fontWeight={900} fill={sCol(k)} textAnchor="middle" dominantBaseline="central" opacity={labO * (isLong(k) ? longO : 1) * (z && k < 2 ? 1 - zt : othO)}
            style={{ paintOrder: 'stroke', stroke: BG, strokeWidth: 9, strokeLinejoin: 'round' }}>{n}</text>
        );
      })}
    </>
  );
};
const SidePulse: React.FC<{ L: Lay; k: number; s: number }> = ({ L, k, s }) => {
  const f = useCurrentFrame();
  const p = pul(f, s, 24);
  if (p <= 0.02) return null;
  const a = L.P[k], b = L.P[nxt(k)];
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={sCol(k)} strokeWidth={26} strokeLinecap="round" opacity={0.55 * p} />;
};
const mp = (L: Lay, ks: number[]) => ks.map((k) => L.P[k]);
const MID: number[] = [0, 2, 4];
const FLAPS: number[][] = [[0, 1, 2], [2, 3, 4], [4, 5, 0]];
const RX = 1010;

// ---------- intro ----------
const hex4 = range(6).map((i): Pt => [1430 + 200 * Math.cos((i * Math.PI) / 3), 430 + 200 * Math.sin((i * Math.PI) / 3)]);
const Intro: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Svg>
        <Fig L={M} />
        <Poly p={hex4} stroke={RED} dash="16 12" w={7} s={a(0, 0.15)} />
        {range(6).map((i) => {
          const m = mid(hex4[i], hex4[(i + 1) % 6]);
          return <Tx key={i} p={[1430 + (m[0] - 1430) * 1.22, 430 + (m[1] - 430) * 1.22]} c={RED} s={a(0, 0.3 + 0.05 * i)}>4</Tx>;
        })}
      </Svg>
      <Chip x={1430} y={690} start={a(0, 0.55)} color={RED} soft center size={64}><Tex tex={T`24\sqrt3\,?`} size={64} color={RED} /></Chip>
      <Strike x={1250} y={742} w={360} start={a(1, 0.5)} />
    </>
  );
};

// ---------- question ----------
const CH = [T`\dfrac{45\sqrt3}{4}`, T`\dfrac{49\sqrt3}{4}`, T`\dfrac{47\sqrt3}{2}`, T`24\sqrt3`, T`47\sqrt3`];
const CPOS: Pt[] = [[RX, 420], [RX + 290, 420], [RX + 580, 420], [RX, 600], [RX + 290, 600]];
const ChoiceCell: React.FC<{ i: number; start: number; pulse?: number; x?: number; y?: number; state?: 'trap' | 'ok' | 'dim' }> = ({ i, start, pulse = INF, x, y, state }) => {
  const f = useCurrentFrame();
  const p = pulse < INF ? pul(f, pulse, 26) : 0;
  const col = state === 'trap' ? RED : state === 'ok' ? OK : VIO;
  return (
    <div style={{ position: 'absolute', left: x ?? CPOS[i][0], top: y ?? CPOS[i][1], width: 270, height: 150, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, whiteSpace: 'nowrap',
      background: C.card, border: `5px solid ${state || p > 0.05 ? col : 'transparent'}`, borderRadius: 22, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', ...fadeUp(f, start, 8), transform: `scale(${1 + 0.07 * p})` }}>
      <span style={{ fontSize: 44, fontWeight: 800, color: state ? col : C.muted }}>{'ABCDE'[i]}</span>
      <Tex tex={CH[i]} size={50} />
    </div>
  );
};
const QCard: React.FC<{ y?: number; small?: boolean }> = ({ y = 90, small }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: RX, top: y, width: 870, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: small ? 46 : 46, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      A hexagon has all six of its corners on a circle. Its sides, in order, have lengths 3, 5, 3, 5, 3 and 5. What is the area of the hexagon?
    </div>
  );
};
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const order = [1, 2, 3, 4, 5, 0];
  return (
    <>
      <Svg>
        <Fig L={M} fill={0.22 * ease(f, a(2, 0.1), 14)} />
        {range(6).map((k) => <Ring key={`r${k}`} p={M.P[k]} r={24} s={a(0, 0.08 + 0.13 * k)} e={a(0, 0.08 + 0.13 * k) + 20} />)}
        {order.map((k, j) => <SidePulse key={k} L={M} k={k} s={a(1, 0.1 + 0.12 * j)} />)}
      </Svg>
      <Eq x={535} y={480} tex={T`\text{area} = ?`} size={60} start={a(2, 0.3)} center color={VIO} />
      <QCard />
      {[0, 1].map((i) => <ChoiceCell key={i} i={i} start={a(3, 0.02)} pulse={a(3, 0.1 + 0.45 * i)} />)}
      {[2, 3, 4].map((i) => <ChoiceCell key={i} i={i} start={a(4, 0.02)} pulse={a(4, 0.1 + 0.3 * (i - 2))} />)}
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Svg>
        <Fig L={M} />
        {range(6).map((k) => <SidePulse key={k} L={M} k={k} s={a(0, 0.05 + 0.1 * k)} />)}
        {range(6).map((k) => <Ring key={`r${k}`} p={M.P[k]} r={24} c={GRY} s={a(0, 0.72 + 0.03 * k)} e={a(0, 0.72 + 0.03 * k) + 22} />)}
        <Seg a={M.P[1]} b={M.P[4]} c={RED} w={6} dash="14 12" gd={14} s={a(1, 0.3)} />
        <Tx p={[620, 380]} c={RED} size={90} s={a(1, 0.35)}>?</Tx>
      </Svg>
      <Chip x={RX} y={120} start={a(0, 0.1)} color={VIO}>short side: 3</Chip>
      <Chip x={RX} y={230} start={a(0, 0.3)} color={GRN}>long side: 5</Chip>
      <Chip x={RX} y={400} start={a(1, 0.15)} color={RED} soft size={56}>not regular</Chip>
    </>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Svg><Fig L={M} /></Svg>
    <Box x={RX} y={95} w={870} start={0} color={VIO}>Sides 3, 5, 3, 5, 3, 5 on a circle. What is the hexagon&apos;s area?</Box>
    <Countdown scene={scene} seconds={5} x={1440} y={560} tick={TICK} />
  </>
);

// ---------- sol1-join ----------
const arcPath = (L: Lay, k: number, extra: Partial<React.ComponentProps<typeof Arc>>) => (
  <Arc key={`a${k}`} R={L.R} a={L.P[k]} b={L.P[nxt(k)]} col={sCol(k)} w={16} {...extra} />
);
const Join: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const mp0 = mp(M, MID);
  return (
    <>
      <Svg>
        <Fig L={M} inTop />
        <Poly p={mp0} fill={GRN} fo={0.22} s={a(1, 0.3)} />
        {FLAPS.map((fl, j) => <Poly key={j} p={mp(M, fl)} fill={VIO} fo={0.2} s={a(1, 0.5 + 0.12 * j)} />)}
        {MID.map((k, j) => <Seg key={k} a={M.P[k]} b={M.P[MID[(j + 1) % 3]]} c={INK} w={7} gd={20} s={a(0, 0.05 + 0.3 * j)} />)}
        {FLAPS.map((fl, j) => <Path key={j} p={mp(M, fl)} w={j === 0 ? 14 : 10} op={j === 0 ? 1 : 0.5} gd={14} s={a(2, 0.1 + 0.3 * j)} e={a(2, 0.1 + 0.3 * j) + (j === 0 ? 70 : 50)} />)}
        {FLAPS.map((fl, j) => [0, 1].map((q) => arcPath(M, fl[q], { s: a(3, 0.08 + 0.2 * j), key: `a${j}${q}` } as never)))}
        {MID.map((k, j) => <Tk key={k} a={M.P[k]} b={M.P[MID[(j + 1) % 3]]} c={RED} s={a(4, 0.2 + 0.1 * j)} />)}
      </Svg>
      <Chip x={RX} y={95} start={a(1, 0.3)} color={GRN} size={46}>1 middle triangle</Chip>
      <Chip x={RX + 480} y={95} start={a(1, 0.55)} color={VIO} size={46}>3 flaps</Chip>
      <Chip x={RX} y={185} start={a(2, 0.15)} color={AMB} size={46} soft>jump = 3 and 5</Chip>
      <Eq x={RX} y={275} tex={T`\textcolor{#7b61ff}{\text{short}}+\textcolor{#0cc281}{\text{long}}`} start={a(3, 0.1)} />
      <Eq x={RX} y={355} tex={T`=\;\textcolor{#7b61ff}{\text{short}}+\textcolor{#0cc281}{\text{long}}`} start={a(3, 0.3)} />
      <Eq x={RX} y={435} tex={T`=\;\textcolor{#7b61ff}{\text{short}}+\textcolor{#0cc281}{\text{long}}`} start={a(3, 0.5)} />
      <Eq x={RX} y={515} tex={T`\text{each jump} = \dfrac{1}{3} \text{ of the circle}`} start={a(3, 0.75)} color={AMB} />
      <Chip x={RX} y={665} start={a(4, 0.2)} color={RED} soft size={46}>equal arcs → equal chords</Chip>
      <Chip x={RX} y={745} start={a(4, 0.6)} color={OK} size={50}>equilateral</Chip>
    </>
  );
};

// ---------- sol1-flap ----------
const flapGeo = (zt: number) => {
  const P = M.P.map((p) => zp(zt, p));
  return P;
};
const Flap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const zt = ease(f, a(4, 0.04), 28);
  const dim = 1 - 0.7 * ease(f, a(0, 0.05), 12);
  const oth = dim * (1 - zt);
  const P = flapGeo(zt);
  const fl = [P[0], P[1], P[2]];
  const R = M.R * (1 + 0.35 * zt);
  const c = zp(zt, M.c);
  // zoom-frame points
  const Z1: Pt = [710, 734], Z2: Pt = [872, 453.4], F: Pt = [872, 734];
  const zs = zt > 0.99 ? 1 : 0;
  const lab = (p: Pt) => zp(zt, p);
  return (
    <>
      <Svg>
        <circle cx={c[0]} cy={c[1]} r={R} fill="none" stroke={GRY} strokeWidth={4} opacity={oth} />
        <Poly p={fl} fill={VIO} fo={0.28} />
        <Fig L={M} zt={zt} circ={0} sideO={1} othO={oth} dots={1} inTop />
        <Seg a={P[0]} b={P[2]} c={INK} w={6} dash="14 10" />
        {/* the rest of the circle */}
        <Arc R={M.R} a={M.P[2]} b={M.P[0]} large col={AMB} w={18} s={a(2, 0.35)} e={a(3, 0.95)} gd={26} />
        <Arc R={M.R} a={M.P[0]} b={M.P[2]} col={GRY} w={14} s={a(2, 0.15)} e={a(3, 0.95)} gd={14} />
        {/* the angle at the bottom-right corner of the flap */}
        <Poly p={[lerp(M.P[1], M.P[0], 0.2), M.P[1], lerp(M.P[1], M.P[2], 0.2)]} stroke={AMB} w={6} s={a(1, 0.5)} e={a(4, 0.1)} />
        <Tx p={[690, 655]} c={AMB} size={64} s={a(0, 0.5)} e={a(3, 0.62)}>?</Tx>
        {/* zoom frame */}
        <Seg a={Z1} b={F} c={INK} w={6} dash="12 10" gd={18} s={a(4, 0.3)} />
        <Seg a={Z2} b={F} c={INK} w={6} dash="12 10" gd={18} s={a(4, 0.4)} />
        <RightAngle v={F} a={Z1} b={Z2} s={a(4, 0.65)} />
        <Poly p={[Z1, [1034, 734], Z2]} stroke={GRY} dash="10 10" w={5} fill={GRY} fo={0.12} s={a(4, 0.55)} e={a(4, 0.88)} />
        {zs > 0 && <Tx p={[660, 650]} c={AMB} size={52} s={a(3, 0.62)}>120°</Tx>}
        {zs === 0 && <Tx p={lab([697, 669])} c={AMB} size={52} s={a(3, 0.62)}>120°</Tx>}
        <Tx p={[803, 685]} c={AMB} size={52} s={a(4, 0.5)}>60°</Tx>
        <Tx p={[440, 782]} c={GRN} size={56} op={zt}>5</Tx>
        <Tx p={[750, 575]} c={VIO} size={56} op={zt}>3</Tx>
        <Seg a={[375, 555]} b={[450, 685]} c={VIO} w={5} gd={10} s={a(6, 0.72)} />
        <Tx p={[791, 785]} size={50} c={INK} s={a(5, 0.2)}>3/2</Tx>
        <Tx p={[960, 595]} size={50} c={INK} s={a(5, 0.35)}>3√3/2</Tx>
      </Svg>
      <TexAt p={[905, 755]} tex={T`\dfrac{1}{3}`} size={64} start={a(2, 0.2)} end={a(3, 0.95)} color={INK} plate={false} />
      <TexAt p={[535, 500]} tex={T`\dfrac{2}{3}`} start={a(2, 0.4)} end={a(3, 0.95)} color={AMB} size={72} />
      <Box x={RX} y={95} w={870} start={a(1, 0.1)} end={a(4, 0.05)} color={AMB} size={48}>Angle on the circle = <b>half</b> its arc</Box>
      <Eq x={RX} y={225} tex={T`\dfrac{2}{3} \cdot 360^\circ = 240^\circ`} start={a(3, 0.2)} end={a(4, 0.05)} />
      <Eq x={RX} y={345} tex={T`240^\circ \div 2 = 120^\circ`} start={a(3, 0.55)} end={a(4, 0.05)} color={AMB} />
      <Eq x={1100} y={95} tex={T`180^\circ - 120^\circ = 60^\circ`} start={a(4, 0.35)} />
      <Eq x={1100} y={190} tex={T`3^2 - \left(\dfrac{3}{2}\right)^2 = \dfrac{27}{4}`} start={a(5, 0.45)} />
      <Eq x={1100} y={385} tex={T`\sqrt{\dfrac{27}{4}} = \dfrac{3\sqrt3}{2}`} start={a(5, 0.7)} />
      <Eq x={1100} y={600} tex={T`\dfrac12 \cdot 5 \cdot \dfrac{3\sqrt3}{2} = \dfrac{15\sqrt3}{4}`} start={a(6, 0.45)} />
      <TexAt p={[350, 470]} tex={T`\dfrac{15\sqrt3}{4}`} start={a(6, 0.7)} color={VIO} plate={false} />
    </>
  );
};


// ---------- sol1-middle ----------
const Card: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; tex: string; size?: number; w?: number }> = ({ x, y, start, end = INF, color = AMB, tex, size = 50, w = 870 }) => (
  <Box x={x} y={y} w={w} start={start} end={end} color={color}><Tex tex={tex} size={size} /></Box>
);
const Middle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const zt = 1 - ease(f, a(4, 0.02), 28);
  const oth = 1 - zt;
  const P = M.P.map((p) => zp(zt, p));
  const F = zp(zt, [855, 734]);
  const m02 = mid(P[0], P[2]);
  const rm = (p: Pt): Pt => zp(zt, p);
  const cut = a(4, 0.05);
  return (
    <>
      <Svg>
        <circle cx={zp(zt, M.c)[0]} cy={zp(zt, M.c)[1]} r={M.R * (1 + 0.35 * zt)} fill="none" stroke={GRY} strokeWidth={4} opacity={oth} />
        <Poly p={[P[0], P[1], P[2]]} fill={VIO} fo={0.25} />
        <Poly p={[P[2], P[3], P[4]]} fill={VIO} fo={0.2 * oth} />
        <Poly p={[P[4], P[5], P[0]]} fill={VIO} fo={0.2 * oth} />
        <Poly p={[P[0], P[2], P[4]]} fill={GRN} fo={0.24} s={a(4, 0.25)} />
        <Fig L={M} zt={zt} circ={0} othO={oth} inTop />
        <Poly p={[P[0], F, P[2]]} stroke={AMB} dash="12 10" w={6} s={a(0, 0.08)} e={a(4, 0.4)} />
        <Seg a={P[0]} b={P[2]} c={INK} w={11} gd={16} s={a(0, 0.25)} />
        <Seg a={P[0]} b={P[2]} c={AMB} w={26} op={0.35 * pul(f, a(0, 0.65), 40)} />
        <Seg a={P[2]} b={P[4]} c={INK} w={8} s={a(4, 0.2)} />
        <Seg a={P[4]} b={P[0]} c={INK} w={8} s={a(4, 0.2)} />
        <RightAngle v={F} a={P[0]} b={P[2]} s={a(0, 0.1)} e={a(4, 0.4)} />
        <Dim a={[170, 840]} b={[872, 840]} s={a(1, 0.1)} e={a(4, 0.05)} />
        <Tx p={[440, 782]} c={GRN} size={56} op={zt}>5</Tx>
        <Tx p={[750, 575]} c={VIO} size={56} op={zt}>3</Tx>
        <Tx p={[791, 785]} size={50} op={zt}>3/2</Tx>
        <Tx p={[960, 595]} size={50} op={zt}>3√3/2</Tx>
        <Tx p={[m02[0] - 34, m02[1] - 50]} c={AMB} size={64} s={a(0, 0.3)} e={a(3, 0.8)}>?</Tx>
        <Tx p={rm([575, 585])} c={INK} size={64} s={a(3, 0.8)}>7</Tx>
        {[1, 2].map((j) => <Tk key={j} a={M.P[MID[j]]} b={M.P[MID[(j + 1) % 3]]} c={RED} s={a(4, 0.3)} />)}
        <Tk a={M.P[0]} b={M.P[2]} c={RED} s={a(4, 0.3)} />
      </Svg>
      <TexAt p={[521, 840]} tex={T`\dfrac{13}{2}`} start={a(1, 0.55)} end={a(4, 0.05)} color={AMB} />
      <Eq x={1100} y={95} tex={T`5 + \dfrac{3}{2} = \dfrac{13}{2}`} start={a(1, 0.35)} end={cut} />
      <Eq x={1100} y={220} tex={T`\left(\dfrac{13}{2}\right)^2 + \left(\dfrac{3\sqrt3}{2}\right)^2`} start={a(2, 0.2)} end={cut} size={50} />
      <Eq x={1100} y={450} tex={T`= \dfrac{169}{4} + \dfrac{27}{4}`} start={a(2, 0.6)} end={cut} />
      <EqSplit x={1100} y={600} parts={[[T`\dfrac{196}{4}`, a(3, 0.1)], [T`= 49`, a(3, 0.5)], [T`= 7^2`, a(3, 0.72)]]} end={cut} />
      <Card x={RX} y={95} start={a(4, 0.3)} tex={T`\text{area} = \dfrac{\sqrt3}{4}\cdot \text{side}^2`} />
      <Box x={RX} y={275} w={870} start={a(4, 0.6)} color={GRY} size={44}><Tex tex={T`\dfrac12 \cdot \text{side} \cdot \dfrac{\sqrt3}{2}\,\text{side}`} size={48} /></Box>
      <Eq x={RX} y={460} tex={T`\dfrac{\sqrt3}{4}\cdot 7^2 = \dfrac{49\sqrt3}{4}`} start={a(5, 0.3)} />
      <TexAt p={[535, 480]} tex={T`\dfrac{49\sqrt3}{4}`} start={a(5, 0.65)} color={GRN} plate={false} />
    </>
  );
};

// ---------- sol1-add ----------
const Add: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Svg>
        <Poly p={mp(M, MID)} fill={GRN} fo={0.24} />
        {FLAPS.map((fl, j) => <Poly key={j} p={mp(M, fl)} fill={VIO} fo={0.2} />)}
        {FLAPS.map((fl, j) => <Poly key={`p${j}`} p={mp(M, fl)} fill={VIO} fo={0.35} s={a(0, 0.12 + 0.22 * j)} e={a(0, 0.12 + 0.22 * j) + 26} />)}
        <Fig L={M} inTop />
        {MID.map((k, j) => <Seg key={k} a={M.P[k]} b={M.P[MID[(j + 1) % 3]]} c={INK} w={6} />)}
      </Svg>
      <EqSplit x={RX} y={95} parts={[[T`3 \cdot \dfrac{15\sqrt3}{4}`, a(0, 0.05)], [T`= \dfrac{45\sqrt3}{4}`, a(0, 0.55)]]} />
      <EqSplit x={RX} y={270} parts={[[T`\dfrac{49\sqrt3}{4} + \dfrac{45\sqrt3}{4}`, a(1, 0.05)], [T`= \dfrac{94\sqrt3}{4}`, a(1, 0.55)]]} />
      <Eq x={RX} y={450} tex={T`\boxed{\dfrac{47\sqrt3}{2}}`} start={a(2, 0.5)} color={OK} size={66} />
      <Chip x={RX + 400} y={490} start={a(2, 0.6)} color={OK} size={56}>choice C ✓</Chip>
      <Chime start={a(2, 0.93)} />
    </>
  );
};

// ---------- sol2-grow ----------
const SIDE_APEX: Pt = [824, 737]; // inside the bottom-right corner of the big triangle
const SMALL: Pt[] = [S2.P[1], BIG2[1], S2.P[2]];
const smallTri = (k: number) => SMALL.map((p) => rot(p, k, S2.c));
const Grow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const P = S2.P;
  const ext: [Pt, Pt][] = [[P[0], BIG2[0]], [P[1], BIG2[1]], [P[2], BIG2[1]], [P[3], BIG2[2]], [P[4], BIG2[2]], [P[5], BIG2[0]]];
  const circ = 1 - ease(f, a(2, 0.0), 12);
  return (
    <>
      <Svg>
        <Fig L={S2} circ={circ} fill={0.18} longO={1 - ease(f, a(2, 0.0), 10)} labO={1 - ease(f, a(3, 0.0), 10)} />
        {range(6).map((k) => {
          const c = S2.c;
          const d: Pt = [c[0] - P[k][0], c[1] - P[k][1]];
          const n = Math.hypot(d[0], d[1]);
          return <Tx key={k} p={[P[k][0] + (d[0] / n) * 92, P[k][1] + (d[1] / n) * 92]} c={AMB} size={48} s={a(1, 0.1 + 0.11 * k)} e={a(3, 0.05)}>120°</Tx>;
        })}
        <Arc R={S2.R} a={P[2]} b={P[0]} large col={AMB} w={16} s={a(1, 0.62)} e={a(2, 0.0)} gd={22} />
        {ext.map(([p, q], i) => <Seg key={i} a={p} b={q} c={GRN} w={9} gd={22} s={a(2, 0.2)} />)}
        {range(3).map((k) => <Poly key={k} p={smallTri(k)} fill={VIO} fo={0.28} s={a(3, 0.1 + 0.2 * k)} />)}
        <Tx p={[790, 752]} c={AMB} size={44} s={a(3, 0.45)} e={a(4, 0.05)}>60°</Tx>
        <Tx p={[799, 685]} c={AMB} size={44} s={a(3, 0.65)} e={a(4, 0.05)}>60°</Tx>
        {range(3).map((k) => <Tx key={`g${k}`} p={rot(SIDE_APEX, k, S2.c)} c={AMB} size={48} s={a(4, 0.1 + 0.25 * k)}>60°</Tx>)}
        {range(3).map((k) => <Tx key={`b${k}`} p={rot([799, 828], k, S2.c)} c={VIO} size={52} s={a(4, 0.35 + 0.2 * k)}>3</Tx>)}
        {range(3).map((k) => <Tx key={`c${k}`} p={rot([892, 668], k, S2.c)} c={VIO} size={52} s={a(4, 0.35 + 0.2 * k)}>3</Tx>)}
        {range(3).map((k) => <Tx key={`h${k}`} p={rot([711, 671], k, S2.c)} c={VIO} size={52} s={a(4, 0.35 + 0.2 * k)}>3</Tx>)}
      </Svg>
      <Eq x={RX} y={95} tex={T`240^\circ \div 2 = 120^\circ`} start={a(1, 0.7)} end={a(2, 0.0)} color={AMB} />
      <Eq x={RX} y={95} tex={T`180^\circ - 120^\circ = 60^\circ`} start={a(3, 0.5)} end={a(4, 0.6)} />
      <Chip x={RX} y={95} start={a(4, 0.65)} color={OK} size={50}>equilateral, side 3</Chip>
    </>
  );
};

// ---------- sol2-subtract ----------
const Subtract: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const P = S2.P;
  const drop = ease(f, a(4, 0.04), 24);
  return (
    <>
      <Svg>
        <Fig L={S2} circ={0} fill={0.18} labO={0} />
        {[[P[0], BIG2[0]], [P[1], BIG2[1]], [P[2], BIG2[1]], [P[3], BIG2[2]], [P[4], BIG2[2]], [P[5], BIG2[0]]].map(([p, q], i) => <Seg key={i} a={p} b={q} c={GRN} w={9} />)}
        {range(3).map((k) => {
          const t = smallTri(k);
          const apex = t[1];
          const d: Pt = [apex[0] - S2.c[0], apex[1] - S2.c[1]];
          const n = Math.hypot(d[0], d[1]);
          const o: Pt = [(d[0] / n) * 70 * drop, (d[1] / n) * 70 * drop];
          const pl = k === 0 ? pul(f, a(3, 0.1), 28) : k === 1 ? pul(f, a(3, 0.4), 28) : pul(f, a(3, 0.65), 28);
          return <Poly key={k} p={t.map((p): Pt => [p[0] + o[0], p[1] + o[1]])} fill={VIO} fo={0.28 + 0.25 * pl} op={1 - drop} />;
        })}
        <Poly p={BIG2} stroke={INK} w={12} s={a(0, 0.2)} op={1} />
        <Poly p={BIG2} stroke={INK} w={6} />
        {range(3).map((k) => <Tx key={k} p={rot(SIDE_APEX, k, S2.c)} c={AMB} size={48} s={a(0, 0.1 + 0.2 * k)} e={a(1, 0.0)}>60°</Tx>)}
        <Dim a={[172, 815]} b={[370, 815]} c={VIO} label="3" s={a(1, 0.15)} e={a(2, 0.0)} />
        <Dim a={[370, 815]} b={[700, 815]} c={GRN} label="5" s={a(1, 0.3)} e={a(2, 0.0)} />
        <Dim a={[700, 815]} b={[898, 815]} c={VIO} label="3" s={a(1, 0.45)} e={a(2, 0.0)} />
      </Svg>
      <EqSplit x={RX} y={68} parts={[[T`3 + 5 + 3`, a(1, 0.1)], [T`= 11`, a(1, 0.6)]]} />
      <Card x={RX} y={140} start={a(2, 0.1)} color={GRY} tex={T`\text{area} = \dfrac{\sqrt3}{4}\cdot \text{side}^2`} size={46} />
      <EqSplit x={RX} y={320} parts={[[T`\dfrac{\sqrt3}{4}\cdot 11^2`, a(2, 0.4)], [T`= \dfrac{121\sqrt3}{4}`, a(2, 0.8)]]} />
      <EqSplit x={RX} y={480} parts={[[T`3^2 = 9`, a(3, 0.1)], [T`,\;9 + 9 + 9`, a(3, 0.45)], [T`= 27`, a(3, 0.75)]]} />
      <EqSplit x={RX} y={560} parts={[[T`121 - 27`, a(4, 0.1)], [T`= 94`, a(4, 0.35)]]} />
      <Eq x={RX} y={635} tex={T`\dfrac{94\sqrt3}{4} = \dfrac{47\sqrt3}{2}`} start={a(4, 0.55)} />
      <Chip x={RX + 560} y={565} start={a(4, 0.8)} color={OK} size={48}>C ✓</Chip>
      <Chime start={a(4, 0.93)} />
      <Box x={RX} y={795} w={870} start={a(5, 0.2)} color={VIO} size={46}>All angles 120°? Stretch the sides!</Box>
    </>
  );
};

// ---------- traps ----------
const TrapChips: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const act = f < a(2, 0) ? 3 : f < a(3, 0) ? 0 : f < a(4, 0) ? 1 : 4;
  return (
    <>
      {range(5).map((i) => {
        const on = i === act;
        const col = on ? RED : i === 2 ? OK : '#c3c8d3';
        return (
          <div key={i} style={{ position: 'absolute', left: RX + i * 100, top: 36, width: 84, height: 84, borderRadius: '50%', background: col, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${on ? 1.12 : 1})`, boxShadow: on ? '0 6px 18px rgba(239,67,67,0.35)' : 'none' }}>
            {'ABCDE'[i]}
          </div>
        );
      })}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const big = ease(f, a(5, 0.0), 14);
  const hc: Pt = [1430, 455];
  const hx: Pt[] = range(6).map((i): Pt => [hc[0] + 200 * Math.cos((i * Math.PI) / 3), hc[1] + 200 * Math.sin((i * Math.PI) / 3)]);
  const mc = mp(M, MID);
  return (
    <>
      <Svg>
        <g opacity={1 - big}>
          <Fig L={M} labO={1} />
          {f >= a(2, 0) && f < a(3, 0) && <>
            {FLAPS.map((fl, j) => <Poly key={j} p={mp(M, fl)} fill={VIO} fo={0.3} s={a(2, 0.1 + 0.15 * j)} />)}
            <Poly p={mc} stroke={RED} dash="14 10" w={7} s={a(2, 0.35)} />
            <Tx p={[535, 480]} c={RED} size={110} s={a(2, 0.4)}>?</Tx>
          </>}
          {f >= a(3, 0) && f < a(4, 0) && <>
            <Poly p={mc} fill={GRN} fo={0.3} s={a(3, 0.1)} />
            {FLAPS.map((fl, j) => <Poly key={j} p={mp(M, fl)} stroke={RED} dash="14 10" w={7} s={a(3, 0.3 + 0.12 * j)} />)}
          </>}
          {f >= a(4, 0) && <>
            <Poly p={mc} fill={GRN} fo={0.22} />
            {FLAPS.map((fl, j) => <Poly key={j} p={mp(M, fl)} fill={VIO} fo={0.2} />)}
          </>}
        </g>
        <g opacity={big}>
          <Fig L={S2} circ={0} fill={0.18} labO={0} />
          {[[S2.P[0], BIG2[0]], [S2.P[1], BIG2[1]], [S2.P[2], BIG2[1]], [S2.P[3], BIG2[2]], [S2.P[4], BIG2[2]], [S2.P[5], BIG2[0]]].map(([p, q], i) => <Seg key={i} a={p as Pt} b={q as Pt} c={GRN} w={9} />)}
          <Poly p={BIG2} stroke={INK} w={8} />
        </g>
        {/* D: the regular hexagon with the average side */}
        <Poly p={hx} stroke={RED} dash="16 12" w={7} s={a(0, 0.3)} e={a(1, 0.0)} />
        {hx.map((p, i) => <Seg key={i} a={hc} b={p} c={RED} w={4} gd={14} s={a(0, 0.5 + 0.04 * i)} e={a(1, 0.0)} op={0.7} />)}
        {hx.map((p, i) => { const m = mid(p, hx[(i + 1) % 6]); return <Tx key={`l${i}`} p={[hc[0] + (m[0] - hc[0]) * 1.22, hc[1] + (m[1] - hc[1]) * 1.22]} c={RED} s={a(0, 0.35)} e={a(1, 0.0)}>4</Tx>; })}
      </Svg>
      <TrapChips scene={scene} />
      <EqSplit x={RX} y={135} parts={[[T`(3 + 5) \div 2`, a(0, 0.1)], [T`= 4`, a(0, 0.3)]]} end={a(2, 0)} />
      <Eq x={RX} y={690} tex={T`6 \cdot \dfrac{\sqrt3}{4} \cdot 4^2 = 24\sqrt3`} start={a(0, 0.65)} end={a(1, 0.0)} color={RED} />
      <Eq x={RX} y={270} tex={T`\text{perimeter } 24 = 24\ \checkmark`} start={a(1, 0.1)} end={a(2, 0)} />
      <Eq x={RX} y={400} tex={T`24\sqrt3 - \dfrac{47\sqrt3}{2} = \dfrac{\sqrt3}{2}`} start={a(1, 0.5)} end={a(2, 0)} color={RED} />
      <EqSplit x={RX} y={150} parts={[[T`3 \cdot \dfrac{15\sqrt3}{4}`, a(2, 0.2)], [T`= \dfrac{45\sqrt3}{4}`, a(2, 0.55)]]} end={a(3, 0)} />
      <Chip x={RX} y={330} start={a(2, 0.6)} end={a(3, 0)} color={RED} soft size={48}>middle triangle missing</Chip>
      <Eq x={RX} y={150} tex={T`\dfrac{49\sqrt3}{4}`} start={a(3, 0.2)} end={a(4, 0)} />
      <Chip x={RX} y={330} start={a(3, 0.5)} end={a(4, 0)} color={RED} soft size={48}>3 flaps missing</Chip>
      <Eq x={RX} y={150} tex={T`\textcolor{#ef4343}{\cancel{\dfrac12}} \cdot \text{base} \cdot \text{height}`} start={a(4, 0.1)} end={a(5, 0)} />
      <Eq x={RX} y={330} tex={T`2 \cdot \dfrac{47\sqrt3}{2} = 47\sqrt3`} start={a(4, 0.5)} end={a(5, 0)} color={RED} />
      <Eq x={RX} y={150} tex={T`47\sqrt3 \approx 81`} start={a(5, 0.1)} color={RED} />
      <Eq x={RX} y={290} tex={T`\dfrac{121\sqrt3}{4} \approx 52`} start={a(5, 0.45)} />
      <Eq x={RX} y={470} tex={T`81 > 52`} start={a(5, 0.7)} color={RED} size={72} />
    </>
  );
};

// ---------- variant ----------
const VBox: React.FC = () => (
  <Box x={RX} y={95} w={870} start={0} color={VIO} size={46}>Another hexagon, all six corners on a circle. Sides 2, 4, 2, 4, 2, 4. What is its area?</Box>
);
const Variant: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Svg>
        <Fig L={V} />
        {range(6).map((k) => <Ring key={k} p={V.P[k]} r={24} s={a(0, 0.5 + 0.08 * k)} e={a(0, 0.5 + 0.08 * k) + 20} />)}
        {[1, 2, 3, 4, 5, 0].map((k, j) => <SidePulse key={k} L={V} k={k} s={a(1, 0.05 + 0.1 * j)} />)}
      </Svg>
      <VBox />
      <Eq x={535} y={570} tex={T`\text{area} = ?`} size={60} start={a(1, 0.7)} center color={VIO} />
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Svg><Fig L={V} /></Svg>
    <VBox />
    <Countdown scene={scene} seconds={5} x={1440} y={560} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const P = V.P;
  const ext: [Pt, Pt][] = [[P[0], BIGV[0]], [P[1], BIGV[1]], [P[2], BIGV[1]], [P[3], BIGV[2]], [P[4], BIGV[2]], [P[5], BIGV[0]]];
  const sm: Pt[][] = [[P[1], BIGV[1], P[2]], [P[3], BIGV[2], P[4]], [P[5], BIGV[0], P[0]]];
  return (
    <>
      <Svg>
        <Fig L={V} circ={1 - ease(f, a(0, 0.1), 14)} fill={0.18} longO={1 - ease(f, a(0, 0.3), 10)} />
        {ext.map(([p, q], i) => <Seg key={i} a={p} b={q} c={GRN} w={9} gd={22} s={a(0, 0.3)} />)}
        <Poly p={BIGV} stroke={INK} w={6} s={a(0, 0.75)} />
        {sm.map((t, k) => <Poly key={k} p={t} fill={VIO} fo={0.28} s={a(2, 0.1 + 0.2 * k)} />)}
        <Dim a={[175, 815]} b={[355, 815]} c={VIO} label="2" s={a(1, 0.1)} e={a(2, 0)} />
        <Dim a={[355, 815]} b={[715, 815]} c={GRN} label="4" s={a(1, 0.25)} e={a(2, 0)} />
        <Dim a={[715, 815]} b={[895, 815]} c={VIO} label="2" s={a(1, 0.4)} e={a(2, 0)} />
      </Svg>
      <EqSplit x={RX} y={95} parts={[[T`2 + 4 + 2`, a(1, 0.05)], [T`= 8`, a(1, 0.4)]]} />
      <Eq x={RX} y={180} tex={T`8^2 = 64`} start={a(1, 0.65)} />
      <EqSplit x={RX} y={275} parts={[[T`2^2 = 4`, a(2, 0.1)], [T`,\;4 + 4 + 4`, a(2, 0.45)], [T`= 12`, a(2, 0.75)]]} />
      <Eq x={RX} y={375} tex={T`64 - 12 = 52`} start={a(3, 0.1)} />
      <Eq x={RX} y={460} tex={T`\dfrac{52\sqrt3}{4}`} start={a(3, 0.55)} />
      <Eq x={RX} y={625} tex={T`52 \div 4 = 13`} start={a(4, 0.1)} />
      <Eq x={RX} y={705} tex={T`\boxed{13\sqrt3}`} start={a(4, 0.5)} color={OK} size={72} />
      <Chime start={a(4, 0.93)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Svg>
        <Poly p={mp(M, MID)} fill={GRN} fo={0.24} />
        {FLAPS.map((fl, j) => <Poly key={j} p={mp(M, fl)} fill={VIO} fo={0.2} />)}
        <Fig L={M} />
        {MID.map((k, j) => <Seg key={k} a={M.P[k]} b={M.P[MID[(j + 1) % 3]]} c={INK} w={6} gd={18} s={a(0, 0.15 + 0.15 * j)} />)}
        {MID.map((k, j) => <Tk key={`t${k}`} a={M.P[k]} b={M.P[MID[(j + 1) % 3]]} c={RED} s={a(0, 0.5 + 0.1 * j)} />)}
      </Svg>
      <Box x={RX} y={120} w={870} start={a(1, 0.1)} color={GRN} size={52}>
        <div>cut and add</div>
        <Tex tex={T`\text{middle} + 3\text{ flaps}`} size={52} />
      </Box>
      <Box x={RX} y={400} w={870} start={a(1, 0.55)} color={VIO} size={52}>
        <div>grow and subtract</div>
        <Tex tex={T`\text{big triangle} - 3\text{ corners}`} size={52} />
      </Box>
      <SignOff start={a(2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-join': Join,
  'sol1-flap': Flap,
  'sol1-middle': Middle,
  'sol1-add': Add,
  'sol2-grow': Grow,
  'sol2-subtract': Subtract,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: circle + hexagon with all six side labels. No middle triangle, no answer. */
export const Thumb: React.FC = () => {
  const k = 0.84;
  const o: Pt = [330, 330];
  const q = (p: Pt): Pt => [o[0] + (p[0] - M.c[0]) * k, o[1] + (p[1] - M.c[1]) * k];
  const P = M.P.map(q);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Think It&apos;s</span>, <span key="b" style={{ whiteSpace: 'nowrap' }}><span style={{ color: C.red }}>24√3</span>?</span>]}>
      <svg width={660} height={660} viewBox="0 0 660 660">
        <circle cx={o[0]} cy={o[1]} r={M.R * k} fill="none" stroke={GRY} strokeWidth={6} />
        <polygon points={pts(P)} fill={GRN} fillOpacity={0.14} />
        {range(6).map((i) => <line key={i} x1={P[i][0]} y1={P[i][1]} x2={P[nxt(i)][0]} y2={P[nxt(i)][1]} stroke={sCol(i)} strokeWidth={14} strokeLinecap="round" />)}
        {P.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={9} fill={INK} />)}
        {range(6).map((i) => {
          const m = q(mid(M.P[i], M.P[nxt(i)])); // inside, clear of the thick sides and the circle
          const dx = o[0] - m[0], dy = o[1] - m[1], n = Math.hypot(dx, dy);
          const l: Pt = [m[0] + (dx / n) * 55, m[1] + (dy / n) * 55];
          return <text key={i} x={l[0]} y={l[1]} fontSize={64} fontWeight={900} fill={sCol(i)} textAnchor="middle" dominantBaseline="central">{isLong(i) ? '5' : '3'}</text>;
        })}
      </svg>
    </ThumbFrame>
  );
};
