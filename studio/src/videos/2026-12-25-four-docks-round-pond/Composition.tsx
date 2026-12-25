import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-four-docks-round-pond';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = '#0cc281'; // AB, BC, CD
const PUR = '#7b61ff'; // DA
const ORG = '#f97316'; // AC
const BLU = C.blue; // BD
const INK = C.ink;
const OK = C.green;
const RED = C.red;
const TURN = 144.2; // degrees clockwise: flat view -> the bank's own orientation

const sub = (p: Pt, q: Pt): Pt => [p[0] - q[0], p[1] - q[1]];
type Fig = { A: Pt; B: Pt; C: Pt; D: Pt; F: Pt; G: Pt; O: Pt; r: number; u: number };

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = INK, size = 56, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={10} strokeLinejoin="round">
      {text}
    </text>
  );

const TexL: React.FC<{ p: Pt; tex: string; color?: string; size?: number; o?: number; w?: number; pill?: boolean }> = ({ p, tex, color = INK, size = 56, o = 1, w = 340, pill }) =>
  o <= 0 ? null : (
    <foreignObject x={p[0] - w / 2} y={p[1] - 70} width={w} height={140} opacity={o} style={{ pointerEvents: 'none' }}>
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', ...(pill ? { height: 100, marginTop: 20, width: 'fit-content', margin: '20px auto', padding: '0 14px', background: C.bg, borderRadius: 20 } : {}), textShadow: `0 0 4px ${C.bg}, 0 0 4px ${C.bg}, 0 0 4px ${C.bg}, 0 0 8px ${C.bg}` }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </foreignObject>
  );

const Tag: React.FC<{ p: Pt; text: string; bg: string; size?: number; o?: number }> = ({ p, text, bg, size = 40, o = 1 }) => {
  if (o <= 0) return null;
  const w = text.length * size * 0.56 + 40;
  const h = size * 1.15 + 16;
  return (
    <g transform={`translate(${p[0]} ${p[1]})`} opacity={o}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill={bg} />
      <text x={0} y={0} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
};

const Dot: React.FC<{ p: Pt; color?: string; o?: number; r?: number }> = ({ p, color = INK, o = 1, r = 11 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

// ---------- panel pieces ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 900, size = 52, color = INK, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = 900, y, w = 980, start, out, border, children, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, color, out, children, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};
const StrikeCard: React.FC<{ x: number; y: number; w?: number; start: number; strike: number; children: React.ReactNode; size?: number }> = ({ x, y, w = 980, start, strike, children, size = 50 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const p = ease(f, strike, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', border: `7px solid ${RED}`, background: C.card, borderRadius: 28, padding: '10px 30px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', ...s }}>
      {children}
      <div style={{ position: 'absolute', left: -12, top: '50%', height: 10, width: `calc(${p * 100}% + ${24 * p}px)`, marginTop: -5, background: RED, borderRadius: 5, transform: 'rotate(-2deg)', transformOrigin: 'left center' }} />
    </div>
  );
};
const T = (s: string, size = 48) => <Tex tex={s} size={size} />;
const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 90, top: y - 90, width: 180, height: 180, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

// ---------- geometry (brief.md): D(0,0), A(a,0), B(bx,by), C(cx,by); circle centre pinned at (450,450) ----------
type V = [number, number];
const mk = (a: number, bx: number, cx: number, by: number, u: number): Fig => {
  const k = (bx * bx + by * by - a * bx) / (2 * by);
  const ox = 450 - (u * a) / 2, oy = 450 + u * k;
  const S = (x: number, y: number): Pt => [ox + u * x, oy - u * y];
  return { A: S(a, 0), B: S(bx, by), C: S(cx, by), D: S(0, 0), F: S(bx, 0), G: S(cx, 0), O: [450, 450], r: u * Math.hypot(a / 2, k), u };
};
const G = mk(5, 4, 1, Math.sqrt(8), 105);
const GV = mk(6, 5, 1, Math.sqrt(24), 76);
const rotP = (p: Pt, deg: number): Pt => {
  const t = (deg * Math.PI) / 180, dx = p[0] - 450, dy = p[1] - 450;
  return [450 + dx * Math.cos(t) - dy * Math.sin(t), 450 + dx * Math.sin(t) + dy * Math.cos(t)];
};
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const mid = (p: Pt, q: Pt): Pt => lerp(p, q, 0.5);
const add = (p: Pt, q: Pt): Pt => [p[0] + q[0], p[1] + q[1]];
const mul = (p: Pt, k: number): Pt => [p[0] * k, p[1] * k];
const unit = (p: Pt): Pt => mul(p, 1 / Math.hypot(p[0], p[1]));
const perp = (p: Pt): Pt => [-p[1], p[0]];
const dot = (p: Pt, q: Pt) => p[0] * q[0] + p[1] * q[1];
const cross = (p: Pt, q: Pt) => p[0] * q[1] - p[1] * q[0];
const pt = (p: Pt) => `${p[0]} ${p[1]}`;
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// ---------- marks ----------
const wedgeD = (v: Pt, a: Pt, b: Pt, r: number) => {
  const da = unit(sub(a, v)), db = unit(sub(b, v));
  const p = add(v, mul(da, r)), q = add(v, mul(db, r));
  return `M ${pt(v)} L ${pt(p)} A ${r} ${r} 0 0 ${cross(da, db) > 0 ? 1 : 0} ${pt(q)} Z`;
};
const Wedge: React.FC<{ v: Pt; a: Pt; b: Pt; r?: number; color: string; o?: number; fill?: number }> = ({ v, a, b, r = 90, color, o = 1, fill = 0.35 }) =>
  o <= 0 ? null : <path d={wedgeD(v, a, b, r)} fill={color} fillOpacity={fill} stroke={color} strokeWidth={6} strokeLinejoin="round" opacity={o} />;
const ArcMark: React.FC<{ v: Pt; a: Pt; b: Pt; r: number; color: string; o?: number; w?: number }> = ({ v, a, b, r, color, o = 1, w = 7 }) => {
  if (o <= 0) return null;
  const da = unit(sub(a, v)), db = unit(sub(b, v));
  const p = add(v, mul(da, r)), q = add(v, mul(db, r));
  return <path d={`M ${pt(p)} A ${r} ${r} 0 0 ${cross(da, db) > 0 ? 1 : 0} ${pt(q)}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};
/** The short arc of the circle from a to b. */
const CArc: React.FC<{ g: Fig; a: Pt; b: Pt; color: string; w?: number; o?: number; p?: number }> = ({ g, a, b, color, w = 16, o = 1, p = 1 }) => {
  if (o <= 0 || p <= 0) return null;
  const sw = cross(sub(a, g.O), sub(b, g.O)) > 0 ? 1 : 0;
  const ang = Math.atan2(a[1] - g.O[1], a[0] - g.O[0]), ang2 = Math.atan2(b[1] - g.O[1], b[0] - g.O[0]);
  let d = ang2 - ang;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const e: Pt = [g.O[0] + g.r * Math.cos(ang + d * p), g.O[1] + g.r * Math.sin(ang + d * p)];
  return <path d={`M ${pt(a)} A ${g.r} ${g.r} 0 0 ${sw} ${pt(e)}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};
/** Region between the two rays v->a, v->b out to the short arc a-b (the "beam" to an arc). */
const Beam: React.FC<{ g: Fig; v: Pt; a: Pt; b: Pt; color: string; o?: number }> = ({ g, v, a, b, color, o = 1 }) => {
  if (o <= 0) return null;
  const sw = cross(sub(a, g.O), sub(b, g.O)) > 0 ? 1 : 0;
  return <path d={`M ${pt(v)} L ${pt(a)} A ${g.r} ${g.r} 0 0 ${sw} ${pt(b)} Z`} fill={color} fillOpacity={0.16} opacity={o} />;
};
const Ticks: React.FC<{ a: Pt; b: Pt; n?: number; color?: string; o?: number }> = ({ a, b, n = 1, color = INK, o = 1 }) => {
  if (o <= 0) return null;
  const m = mid(a, b), d = unit(sub(b, a)), nn = perp(d);
  return (
    <g opacity={o}>
      {range(n).map((i) => {
        const c0 = add(m, mul(d, (i - (n - 1) / 2) * 16));
        return <Seg key={i} a={add(c0, mul(nn, 17))} b={sub(c0, mul(nn, 17))} color={color} w={7} />;
      })}
    </g>
  );
};
/** Parallel arrows (two chevrons) on a side. */
const Para: React.FC<{ a: Pt; b: Pt; color?: string; o?: number }> = ({ a, b, color = INK, o = 1 }) => {
  if (o <= 0) return null;
  const m = mid(a, b), d = unit(sub(b, a)), n = perp(d);
  return (
    <g opacity={o} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round">
      {[-1, 1].map((k) => {
        const c0 = add(m, mul(d, k * 14));
        return <path key={k} d={`M ${pt(add(sub(c0, mul(d, 12)), mul(n, 17)))} L ${pt(add(c0, mul(d, 8)))} L ${pt(sub(sub(c0, mul(d, 12)), mul(n, 17)))}`} />;
      })}
    </g>
  );
};
/** A square corner mark at v; legs run along v->a and the perpendicular on b's side. */
const RightMark: React.FC<{ v: Pt; a: Pt; b: Pt; L?: number; color?: string; o?: number; dash?: boolean; w?: number }> = ({ v, a, b, L = 54, color = INK, o = 1, dash, w = 8 }) => {
  if (o <= 0) return null;
  const d1 = unit(sub(a, v));
  let d2 = perp(d1);
  if (dot(d2, sub(b, v)) < 0) d2 = mul(d2, -1);
  const p1 = add(v, mul(d1, L)), p2 = add(p1, mul(d2, L)), p3 = add(v, mul(d2, L));
  return <path d={`M ${pt(p1)} L ${pt(p2)} L ${pt(p3)}`} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={dash ? '12 9' : undefined} opacity={o} />;
};
const Poly: React.FC<{ pts: Pt[]; fill: string; o?: number; stroke?: string; sw?: number; dash?: string }> = ({ pts, fill, o = 1, stroke, sw = 7, dash }) =>
  o <= 0 ? null : <path d={`M ${pts.map(pt).join(' L ')} Z`} fill={fill} opacity={o} stroke={stroke} strokeWidth={stroke ? sw : 0} strokeDasharray={dash} strokeLinejoin="round" />;
const Ring: React.FC<{ p: Pt; t: number; color: string }> = ({ p, t, color }) =>
  t <= 0 || t >= 1 ? null : <circle cx={p[0]} cy={p[1]} r={20 + 40 * t} fill="none" stroke={color} strokeWidth={8} opacity={1 - t} />;
const SvgX: React.FC<{ p: Pt; s?: number; o?: number }> = ({ p, s = 60, o = 1 }) => (
  <>
    <Seg a={[p[0] - s / 2, p[1] - s / 2]} b={[p[0] + s / 2, p[1] + s / 2]} color={RED} w={12} o={o} />
    <Seg a={[p[0] + s / 2, p[1] - s / 2]} b={[p[0] - s / 2, p[1] + s / 2]} color={RED} w={12} o={o} />
  </>
);
const Boat: React.FC<{ p: Pt; o?: number }> = ({ p, o = 1 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${p[0]} ${p[1] - 18})`} opacity={o}>
      <path d="M 0 -6 L 0 -44 L 30 -6 Z" fill="#fff" stroke="#7a4e24" strokeWidth={5} strokeLinejoin="round" />
      <path d="M -34 -4 L 34 -4 L 22 20 L -22 20 Z" fill="#b07a45" stroke="#7a4e24" strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
const Brace: React.FC<{ a: Pt; b: Pt; y: number; color: string; o?: number }> = ({ a, b, y, color, o = 1 }) =>
  o <= 0 ? null : <path d={`M ${a[0]} ${y - 22} L ${a[0]} ${y} L ${b[0]} ${y} L ${b[0]} ${y - 22}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;

// ---------- the figure ----------
type Side = 'AB' | 'BC' | 'CD' | 'DA' | 'AC' | 'BD';
const SC: Record<Side, string> = { AB: GRN, BC: GRN, CD: GRN, DA: PUR, AC: ORG, BD: BLU };
const ENDS: Record<Side, ['A' | 'B' | 'C' | 'D', 'A' | 'B' | 'C' | 'D']> = { AB: ['A', 'B'], BC: ['B', 'C'], CD: ['C', 'D'], DA: ['D', 'A'], AC: ['A', 'C'], BD: ['B', 'D'] };
type Props = {
  g: Fig;
  rot?: number; // degrees clockwise about the circle's centre (letters and numbers stay upright)
  vals?: [string, string, string, string]; // AB BC CD DA
  so?: Partial<Record<Side, number>>; // line opacity
  lo?: Partial<Record<Side | 'AC' | 'BD', number>>; // label opacity
  glow?: Partial<Record<Side, number>>;
  dash?: Side[];
  vo?: number; // vertex letters
  pond?: number; // 1 = pond + green rim + docks
  acText?: string;
  acT?: number; // position of AC's label along AC (from A)
  bdT?: number;
  acColor?: string;
  bdColor?: string;
  acW?: number;
  daDown?: number;
  numsOff?: boolean;
  acOff?: number; // push AC's label sideways off the line (px)
  vs?: number; // vertex letter size
  under?: React.ReactNode; // drawn on top of the circle fill, under the lines
  children?: React.ReactNode;
};
const Base: React.FC<Props> = ({ g, rot = 0, vals = ['3', '3', '3', '5'], so = {}, lo = {}, glow = {}, dash = [], vo = 1, pond = 0, acText = '?', acT = 0.5, bdT = 0.18, acColor = ORG, bdColor = BLU, acW = 14, daDown = 0, numsOff, acOff = 0, vs = 56, under, children }) => {
  const P: Record<'A' | 'B' | 'C' | 'D', Pt> = { A: rotP(g.A, rot), B: rotP(g.B, rot), C: rotP(g.C, rot), D: rotP(g.D, rot) };
  const sides: Side[] = ['AB', 'BC', 'CD', 'DA', 'AC', 'BD'];
  const col = (s: Side) => (s === 'AC' ? acColor : s === 'BD' ? bdColor : SC[s]);
  const op = (s: Side) => so[s] ?? (s === 'AC' || s === 'BD' ? 0 : 1);
  const out = (m: Pt) => unit(sub(m, g.O));
  const nm: Partial<Record<Side, string>> = { AB: vals[0], BC: vals[1], CD: vals[2], DA: vals[3] };
  const numPos = (s: Side): Pt => {
    const m = mid(P[ENDS[s][0]], P[ENDS[s][1]]);
    return add(m, mul(out(m), s === 'DA' ? 56 + daDown : 85));
  };
  const acN = unit(sub(P.C, P.A));
  const acL = add(lerp(P.A, P.C, acT), mul([acN[1], -acN[0]], acOff)), bdL = lerp(P.B, P.D, bdT);
  return (
    <g>
      {pond > 0 && <circle cx={g.O[0]} cy={g.O[1]} r={g.r + 30} fill="#c9ecd9" opacity={pond} />}
      <circle cx={g.O[0]} cy={g.O[1]} r={g.r} fill={pond > 0 ? '#cfe6ff' : C.card} stroke={pond > 0 ? '#9cc4ee' : '#c9cdd8'} strokeWidth={6} />
      {under}
      {sides.map((s) => (
        <Seg key={`g${s}`} a={P[ENDS[s][0]]} b={P[ENDS[s][1]]} color={col(s)} w={30} o={0.4 * (glow[s] ?? 0)} />
      ))}
      {sides.map((s) => (
        <Seg key={s} a={P[ENDS[s][0]]} b={P[ENDS[s][1]]} color={col(s)} w={s === 'AC' ? acW : s === 'BD' ? 11 : 9} o={op(s)} dash={dash.includes(s) ? '16 11' : undefined} />
      ))}
      {pond > 0 &&
        (['A', 'B', 'C', 'D'] as const).map((k) => {
          const d = unit(sub(P[k], g.O));
          return (
            <g key={`d${k}`} transform={`translate(${P[k][0]} ${P[k][1]}) rotate(${(Math.atan2(d[1], d[0]) * 180) / Math.PI})`} opacity={pond}>
              <rect x={-34} y={-15} width={68} height={30} rx={6} fill="#b07a45" stroke="#7a4e24" strokeWidth={5} />
            </g>
          );
        })}
      {children}
      {!numsOff &&
        (['AB', 'BC', 'CD', 'DA'] as const).map((s) => (
          <Lbl key={`n${s}`} p={numPos(s)} text={nm[s] as string} color={SC[s]} size={60} o={lo[s] ?? 1} />
        ))}
      {acText === '2√6' ? <TexL p={acL} tex={'2\\sqrt{6}'} color={OK} size={64} o={lo.AC ?? 1} w={200} pill /> : <Lbl p={acL} text={acText} color={acColor === ORG ? ORG : OK} size={64} o={lo.AC ?? 1} />}
      <Lbl p={bdL} text="?" color={bdColor} size={64} o={lo.BD ?? 0} />
      {(['A', 'B', 'C', 'D'] as const).map((k) => (
        <Lbl key={k} p={add(g.O, mul(unit(sub(P[k], g.O)), 320))} text={k} size={vs} o={vo} color={INK} />
      ))}
    </g>
  );
};

const CHT = ['\\sqrt{15}', '3\\sqrt{2}', '2\\sqrt{6}', '\\sqrt{34}', '2\\sqrt{10}'];
const Chs: React.FC<{ x?: number; y: number; start: (i: number) => number; hi?: number; hs?: number; size?: number; w?: number }> = ({ x = 900, y, start, hi, hs = 0, size = 54, w = 980 }) => {
  const f = useCurrentFrame();
  const p = hi === undefined ? 0 : ease(f, hs, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 16 }}>
      {CHT.map((c, i) => {
        const on = i === hi ? p : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on > 0 ? OK : C.card, color: on > 0 ? '#fff' : INK, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ opacity: 0.7, fontSize: size * 0.7 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={on > 0 ? '#fff' : INK} />
          </div>
        );
      })}
    </div>
  );
};
const cg = (s: string) => col(GRN, s);
const cp = (s: string) => col(PUR, s);

// ---------- scenes ----------
const PROMPT = (c: (i: number, t?: number) => number) => (
  <>
    In the figure, quadrilateral {T('ABCD')} is inscribed in a circle with <Mark on={c(1, 0.05)}>{T('AB = BC = CD = 3')}</Mark> and <Mark on={c(1, 0.6)}>{T('DA = 5')}</Mark>. What is <Mark on={c(2, 0.1)}>{T('AC')}</Mark>?
  </>
);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G;
  const P = (k: 'A' | 'B' | 'C' | 'D') => rotP(g[k], TURN);
  const bt = ease(f, c(1, 0.1), 40) * 0.7;
  return (
    <Stage>
      <Base g={g} rot={TURN} pond={1} numsOff so={{ AB: 0, BC: 0, CD: 0, DA: 0 }} lo={{ AC: ease(f, c(1, 0.75), 8) }} acT={0.68}>
        {(['A', 'B', 'C', 'D'] as const).map((k, i) => (
          <Ring key={k} p={P(k)} t={lin(f, c(0, 0.15 + 0.17 * i), c(0, 0.35 + 0.17 * i))} color="#7a4e24" />
        ))}
        <Seg a={P('A')} b={P('C')} color={ORG} w={9} dash="16 11" o={ease(f, c(1, 0.05), 8)} />
        <Boat p={lerp(P('A'), P('C'), 0.5 * bt)} o={ease(f, c(1, 0.05), 8)} />
      </Base>
    </Stage>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const pr = (k: number) => lin(f, c(0, 0.45 + 0.1 * k), c(0, 0.75 + 0.1 * k));
  const g = G;
  return (
    <>
      <Card y={120} start={4} size={46}>{PROMPT(c)}</Card>
      <Chs y={470} start={(i) => 14 + i * 5} />
      <Stage>
        <Base
          g={g}
          rot={TURN}
          pond={1 - ease(f, 4, 24)}
          lo={{ AB: ease(f, c(1, 0.1), 8), BC: ease(f, c(1, 0.25), 8), CD: ease(f, c(1, 0.4), 8), DA: ease(f, c(1, 0.62), 8), AC: ease(f, c(2, 0.25), 8) }}
          glow={{ AB: win(f, c(1, 0.05), c(1, 0.4)), BC: win(f, c(1, 0.2), c(1, 0.55)), CD: win(f, c(1, 0.35), c(1, 0.7)), DA: win(f, c(1, 0.6), c(2, 0)), AC: win(f, c(2, 0.05), c(3, 0)) }}
          so={{ AC: ease(f, c(2, 0.05), 10) }}
        >
          {(['A', 'B', 'C', 'D'] as const).map((k, i) => (
            <Ring key={k} p={rotP(g[k], TURN)} t={pr(i)} color={PUR} />
          ))}
        </Base>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G;
  const P = (k: 'A' | 'B' | 'C' | 'D') => rotP(g[k], TURN);
  const b1 = ease(f, c(1, 0.1), 10);
  const pu = win(f, c(1, 0.15), c(1, 0.9));
  return (
    <>
      <Card y={110} start={c(0, 0.2)} size={46}>we know: {T('AB = BC = CD = 3', 46)} and {T('DA = 5', 46)}</Card>
      <Card y={320} start={c(0, 0.6)} size={46} border={ORG}>we want: {T('AC', 46)}</Card>
      <Card y={470} start={c(1, 0.3)} size={50} border={GRN}>three equal sides: {T('AB = BC = CD', 50)}</Card>
      <Stage>
        <Base
          g={g}
          rot={TURN}
          so={{ AC: ease(f, c(0, 0.6), 10) }}
          lo={{ AC: ease(f, c(0, 0.7), 10) }}
          glow={{ AB: win(f, c(0, 0.1), c(0, 0.5)) + pu, BC: win(f, c(0, 0.15), c(0, 0.55)) + pu, CD: win(f, c(0, 0.2), c(0, 0.6)) + pu, DA: win(f, c(0, 0.25), c(0, 0.65)), AC: win(f, c(0, 0.65), c(1, 0)) }}
        >
          <Ticks a={P('A')} b={P('B')} n={1} color={GRN} o={b1} />
          <Ticks a={P('B')} b={P('C')} n={1} color={GRN} o={b1} />
          <Ticks a={P('C')} b={P('D')} n={1} color={GRN} o={b1} />
        </Base>
      </Stage>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 900, top: 100, width: 980, fontSize: 52, fontWeight: 800, ...fadeUp(f, 6) }}>What is {T('AC', 52)}?</div>
      <Chs y={200} start={(i) => 10 + i * 5} size={48} w={1000} />
      <Countdown scene={scene} seconds={5} x={1390} y={600} tick={TICK} />
      <Stage>
        <Base g={G} rot={TURN} so={{ AC: 1 }} />
      </Stage>
    </>
  );
};

const Parallel: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G;
  const { A, B, C: Cc, D } = g;
  const rot = TURN * (1 - ease(f, c(0, 0.12), 44));
  const flat = rot < 0.5;
  const k4 = ease(f, c(4, 0.1), 8), k5 = ease(f, c(5, 0.1), 8);
  const match = ease(f, c(5, 0.62), 8);
  const zz = lin(f, c(6, 0.05), c(6, 0.55));
  const q = ease(f, c(1, 0.45), 8) * (1 - ease(f, c(6, 0.4), 8));
  const paraO = ease(f, c(1, 0.2), 8);
  const trace = (t: number): Pt[] => {
    const pts: Pt[] = [B, Cc, A, D];
    const seg = Math.min(2, Math.floor(t * 3));
    const part = t * 3 - seg;
    const out = pts.slice(0, seg + 1);
    out.push(lerp(pts[seg], pts[seg + 1], Math.min(1, part)));
    return out;
  };
  return (
    <>
      <Eq y={90} start={c(2, 0.2)} size={58} tex={`${cg('AB')} = ${cg('CD')} = 3`} out={c(3, 0.0)} />
      <Card y={200} start={c(2, 0.6)} size={46} border={GRN} out={c(3, 0.0)}>equal sides cut off equal arcs</Card>
      <Card y={110} start={c(3, 0.1)} size={48} border={ORG}>angle on the circle = {T('\\dfrac12', 48)} × its arc</Card>
      <Eq y={330} start={c(5, 0.66)} size={62} tex={`\\angle BCA = \\angle CAD`} color={ORG} />
      <Eq y={480} start={c(6, 0.6)} size={72} tex={`BC \\parallel DA`} color={OK} />
      <Stage>
        <Base g={g} rot={rot} so={{ AC: 1 }} acT={0.5} lo={{ AC: 1 }} glow={{ AB: win(f, c(2, 0.1), c(3, 0)), CD: win(f, c(2, 0.1), c(3, 0)) }}>
          {flat && (
            <>
              <Para a={B} b={Cc} color={INK} o={paraO} />
              <Para a={D} b={A} color={INK} o={paraO} />
              <Lbl p={[520, 285]} text="?" color={RED} size={56} o={q} />
              <Lbl p={[340, 478]} text="?" color={RED} size={56} o={q} />
              <CArc g={g} a={A} b={B} color={GRN} w={22} o={ease(f, c(2, 0.15), 6)} p={lin(f, c(2, 0.15), c(2, 0.45))} />
              <CArc g={g} a={Cc} b={D} color={GRN} w={22} o={ease(f, c(2, 0.15), 6)} p={lin(f, c(2, 0.15), c(2, 0.45))} />
              <Beam g={g} v={Cc} a={B} b={A} color={ORG} o={win(f, c(4, 0.35), c(5, 0))} />
              <Beam g={g} v={A} a={Cc} b={D} color={ORG} o={win(f, c(5, 0.35), c(6, 0))} />
              <Wedge v={Cc} a={B} b={A} r={80} color={ORG} o={k4} fill={0.4} />
              <Wedge v={A} a={Cc} b={D} r={80} color={ORG} o={k5} fill={0.4} />
              <ArcMark v={Cc} a={B} b={A} r={104} color={ORG} o={match} />
              <ArcMark v={A} a={Cc} b={D} r={104} color={ORG} o={match} />
              <path d={`M ${pt(B)} ${trace(zz).slice(1).map((p) => `L ${pt(p)}`).join(' ')}`} fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" opacity={zz > 0 ? 0.85 : 0} />
            </>
          )}
        </Base>
      </Stage>
    </>
  );
};


const Heights: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G;
  const { A, B, C: Cc, D, F, G: Gp } = g;
  const dB = lin(f, c(0, 0.3), c(0, 0.55)), dC = lin(f, c(0, 0.5), c(0, 0.75));
  const rm = ease(f, c(0, 0.8), 8);
  const rect = ease(f, c(1, 0.1), 10);
  const tri = ease(f, c(3, 0.1), 10);
  const flipT = lin(f, c(3, 0.55), c(3, 0.75)), backT = lin(f, c(3, 0.78), c(3, 0.97));
  const sx = flipT < 1 ? 1 - 2 * flipT : -1 + 2 * backT;
  const flipO = flipT > 0 && backT < 1 ? 1 : 0;
  const five = 1 - ease(f, c(1, 0.3), 8);
  const focus = ease(f, c(5, 0.1), 10);
  return (
    <>
      <Chip x={900} y={90} start={c(0, 0.05)} color={PUR} size={46}>trapezoid</Chip>
      <Eq y={190} start={c(2, 0.4)} size={58} tex={`${cp('5')} - ${cg('3')} = 2`} />
      <Card y={290} start={c(3, 0.45)} size={40}>same slanted side + same height → same base (Pythagoras)</Card>
      <Eq y={450} start={c(4, 0.2)} size={58} tex={`2 \\div 2 = 1`} />
      <Eq y={580} start={c(5, 0.2)} size={56} tex={`h^2 = 3^2 - 1^2 = 9 - 1 = 8`} />
      <Stage>
        <Base g={g} acW={9} under={<><Poly pts={[B, Cc, Gp, F]} fill="rgba(12,194,129,0.16)" o={rect * (1 - 0.7 * focus)} /><Poly pts={[Cc, D, Gp]} fill="rgba(20,184,166,0.22)" o={tri} /><Poly pts={[B, A, F]} fill="rgba(20,184,166,0.22)" o={tri * (1 - 0.8 * focus)} /></>} so={{ AC: 0.25, DA: 1 }} lo={{ AC: 0, DA: five }} glow={{ DA: win(f, c(2, 0.45), c(2, 0.95)) }}>
          <Seg a={B} b={lerp(B, F, dB)} color={INK} w={8} dash="14 10" o={dB > 0 ? 1 : 0} />
          <Seg a={Cc} b={lerp(Cc, Gp, dC)} color={INK} w={8} dash="14 10" o={dC > 0 ? 1 : 0} />
          <RightMark v={F} a={B} b={A} L={40} o={rm} w={7} />
          <RightMark v={Gp} a={Cc} b={D} L={40} o={rm} w={7} />
          <Seg a={D} b={Gp} color={PUR} w={22} o={win(f, c(2, 0.45), c(2, 0.95)) * 0.8} />
          <Seg a={F} b={A} color={PUR} w={22} o={win(f, c(2, 0.45), c(2, 0.95)) * 0.8} />
          <Ticks a={B} b={F} n={2} color={INK} o={tri} />
          <Ticks a={Cc} b={Gp} n={2} color={INK} o={tri} />
          <g transform={`translate(450 0) scale(${sx} 1) translate(-450 0)`} opacity={flipO}>
            <Poly pts={[Cc, D, Gp]} fill="rgba(249,115,22,0.35)" stroke={ORG} sw={6} dash="12 8" />
          </g>
          <Lbl p={[607, 566]} text="F" o={dB} />
          <Lbl p={[292, 566]} text="F" o={0} />
          <Lbl p={[292, 566]} text="G" o={dC} />
          <Lbl p={[450, 480]} text="3" color={GRN} size={56} o={rect} />
          <Lbl p={[450, 575]} text="3" color={GRN} size={56} o={ease(f, c(1, 0.35), 8)} />
          <Lbl p={[240, 575]} text="1" color={PUR} size={56} o={ease(f, c(4, 0.35), 8)} />
          <Lbl p={[660, 575]} text="1" color={PUR} size={56} o={ease(f, c(4, 0.5), 8)} />
          <Lbl p={[325, 400]} text="h" color={INK} size={56} o={ease(f, c(5, 0.15), 8)} />
        </Base>
      </Stage>
    </>
  );
};

const Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G;
  const { A, B, C: Cc, D, F, G: Gp } = g;
  const ans = ease(f, c(4, 0.55), 8);
  const brace = ease(f, c(1, 0.15), 10);
  return (
    <>
      <Eq y={90} start={c(1, 0.4)} size={56} tex={`AG = ${cp('1')} + ${cg('3')} = 4`} />
      <Eq y={220} start={c(2, 0.2)} size={56} tex={`AC^2 = 4^2 + h^2 = 16 + 8 = 24`} />
      <Eq y={350} start={c(3, 0.15)} size={56} tex={`AC = \\sqrt{24} = \\sqrt{4 \\cdot 6}`} />
      <Eq y={460} start={c(3, 0.6)} size={52} tex={`\\sqrt{4} = 2`} />
      <Eq y={580} start={c(4, 0.55)} size={76} tex={`AC = ${col(OK, '2\\sqrt{6}')}`} />
      <Chip x={1380} y={600} start={c(4, 0.6)} color={OK} size={46}>choice C</Chip>
      <Chime start={c(4, 0.92)} />
      <Stage>
        <Base g={g} under={<Poly pts={[A, Cc, Gp]} fill="rgba(249,115,22,0.18)" o={ease(f, c(0, 0.15), 10)} />} so={{ AC: 1, DA: 1 }} lo={{ AC: 1, DA: 0 }} acText={ans > 0.5 ? '2√6' : '?'} acColor={ans > 0.5 ? OK : ORG} acT={0.5} acOff={ans > 0.5 ? 60 : 0}>
          <Seg a={Cc} b={Gp} color={INK} w={8} dash="14 10" />
          <Seg a={B} b={F} color={INK} w={8} dash="14 10" o={0.4} />
          <RightMark v={Gp} a={Cc} b={A} L={40} w={7} />
          <Lbl p={[607, 566]} text="F" o={0.5} />
          <Lbl p={[292, 566]} text="G" />
          <Lbl p={[325, 400]} text="h" color={INK} size={56} />
          <Lbl p={[240, 575]} text="1" color={PUR} size={56} />
          <Lbl p={[450, 575]} text="3" color={GRN} size={56} />
          <Lbl p={[660, 575]} text="1" color={PUR} size={56} />
          <Brace a={Gp} b={A} y={640} color={INK} o={brace} />
          <Lbl p={[502, 692]} text="4" color={INK} size={56} o={brace} />
        </Base>
      </Stage>
    </>
  );
};

const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G;
  const { A, B, C: Cc, D } = g;
  const bd = lin(f, c(2, 0.1), c(2, 0.5));
  const same = ease(f, c(4, 0.15), 10);
  const pu = (k: number) => lin(f, c(0, 0.15 + 0.15 * k), c(0, 0.35 + 0.15 * k));
  return (
    <>
      <Card y={115} start={c(0, 0.05)} size={56} border={PUR}>Ptolemy's theorem</Card>
      <Eq y={250} start={c(1, 0.5)} size={50} tex={`AC \\cdot BD = ${cg('AB \\cdot CD')} + ${cg('BC')} \\cdot ${cp('DA')}`} />
      <Card y={350} start={c(1, 0.75)} size={40}>corners in order around a circle</Card>
      <Eq y={540} start={c(4, 0.25)} size={68} tex={`BD = AC`} color={ORG} />
      <Stage>
        <Base
          g={g}
          so={{ AC: 1, BD: bd }}
          lo={{ AC: 1, BD: ease(f, c(2, 0.5), 8) * (1 - same) }}
          acT={0.18}
          bdT={0.18}
          bdColor={same > 0.5 ? ORG : BLU}
          glow={{ AB: win(f, c(1, 0.05), c(1, 0.5)), CD: win(f, c(1, 0.05), c(1, 0.5)), BC: win(f, c(1, 0.3), c(1, 0.95)), DA: win(f, c(1, 0.3), c(1, 0.95)) }}
        >
          {(['A', 'B', 'C', 'D'] as const).map((k, i) => (
            <Ring key={k} p={g[k]} t={pu(i)} color={PUR} />
          ))}
          <CArc g={g} a={A} b={B} color={GRN} o={win(f, c(3, 0.1), c(3, 0.95))} />
          <CArc g={g} a={B} b={Cc} color={GRN} o={win(f, c(3, 0.1), c(3, 0.95)) + win(f, c(3, 0.5), c(3, 0.95))} />
          <CArc g={g} a={Cc} b={D} color={GRN} o={win(f, c(3, 0.55), c(3, 0.95))} />
          <Ticks a={A} b={Cc} n={2} color={INK} o={same} />
          <Ticks a={B} b={D} n={2} color={INK} o={same} />
        </Base>
      </Stage>
    </>
  );
};

const Apply: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G;
  const ans = ease(f, c(2, 0.55), 8);
  return (
    <>
      <Eq y={100} start={c(0, 0.2)} size={52} tex={`AC \\cdot AC = ${cg('AB \\cdot CD')} + ${cg('BC')} \\cdot ${cp('DA')}`} />
      <Eq y={240} start={c(1, 0.1)} size={52} tex={`AC^2 = ${cg('3 \\cdot 3')} + ${cg('3')} \\cdot ${cp('5')}`} />
      <Eq y={340} start={c(1, 0.45)} size={52} tex={`= 9 + 15 = 24`} />
      <Eq y={480} start={c(2, 0.5)} size={72} tex={`AC = \\sqrt{24} = ${col(OK, '2\\sqrt{6}')}`} />
      <Chime start={c(2, 0.92)} />
      <Stage>
        <Base g={g} so={{ AC: 1, BD: 1 }} lo={{ AC: 1 }} acT={ans > 0.5 ? 0.74 : 0.18} acOff={0} acText={ans > 0.5 ? '2√6' : '?'} acColor={ans > 0.5 ? OK : ORG} bdColor={ORG}>
          <Ticks a={g.A} b={g.C} n={2} color={INK} />
          <Ticks a={g.B} b={g.D} n={2} color={INK} />
        </Base>
      </Stage>
    </>
  );
};

const Why: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G;
  const { A, B, C: Cc, D, F, G: Gp } = g;
  const X = 640;
  const bcg = win(f, c(2, 0.62), c(3, 0));
  const dag = win(f, c(2, 0.82), c(3, 0));
  return (
    <>
      <Card x={X} y={140} w={1240} start={c(0, 0.3)} size={46} out={c(1, 0)}>The rule is true for ANY 4 points on a circle. Here we check our trapezoid.</Card>
      <Eq x={X} y={90} start={c(1, 0.1)} size={54} out={c(3, 0)} tex={`AC^2 = 4^2 + (3^2 - 1^2)`} />
      <Eq x={X} y={190} start={c(1, 0.55)} size={54} out={c(3, 0)} tex={`= 4^2 + 3^2 - 1^2`} />
      <Eq x={X} y={290} start={c(2, 0.05)} size={54} out={c(3, 0)} tex={`= 3^2 + (4^2 - 1^2)`} />
      <Eq x={X} y={400} start={c(2, 0.3)} size={54} out={c(3, 0)} tex={`4^2 - 1^2 = (${cg('4 - 1')})(${cp('4 + 1')}) = ${cg('3')} \\cdot ${cp('5')}`} />
      <Eq x={X} y={110} start={c(3, 0.1)} size={50} tex={`AC \\cdot BD = ${cg('AB \\cdot CD')} + ${cg('BC')} \\cdot ${cp('DA')}`} />
      <Eq x={X} y={230} start={c(3, 0.35)} size={50} tex={`AC^2 \\;\\;\\,= ${cg('3 \\cdot 3')} + ${cg('3')} \\cdot ${cp('5')}`} />
      <Card x={X} y={430} w={1240} start={c(4, 0.35)} size={44} border={PUR}>Ptolemy: 4 points on a circle, sides known</Card>
      <Card x={X} y={570} w={1240} start={c(4, 0.75)} size={44} border={GRN}>Heights: 2 parallel sides</Card>
      <Stage>
        <g transform="translate(-25 250) scale(0.62)">
          <Base g={g} vs={90} acW={11} under={<><Poly pts={[Cc, D, Gp]} fill="rgba(20,184,166,0.2)" /><Poly pts={[B, A, F]} fill="rgba(20,184,166,0.2)" /></>} so={{ AC: 1 }} lo={{ AC: 0, DA: 0, AB: 0, BC: 0, CD: 0 }} glow={{ BC: bcg, DA: dag }} numsOff>
            <Seg a={B} b={F} color={INK} w={8} dash="14 10" />
            <Seg a={Cc} b={Gp} color={INK} w={8} dash="14 10" />
            <Lbl p={[240, 575]} text="1" color={PUR} size={80} />
            <Lbl p={[450, 575]} text="3" color={GRN} size={80} />
            <Lbl p={[660, 575]} text="1" color={PUR} size={80} />
            <Lbl p={[292, 566]} text="G" o={0} />
          </Base>
        </g>
      </Stage>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G;
  const { A, B, C: Cc, D, F, G: Gp } = g;
  const mB = ease(f, c(0, 0.6), 8) * (1 - ease(f, c(2, 0.55), 8));
  const mD = ease(f, c(1, 0.6), 8) * (1 - ease(f, c(2, 0.7), 8));
  const sh = ease(f, c(2, 0.15), 10) * (1 - ease(f, c(5, 0.05), 10));
  const xo = 1 - ease(f, c(5, 0.05), 10);
  const bt = lin(f, c(5, 0.3), c(5, 0.85));
  const boatP = bt < 0.5 ? lerp(A, B, bt * 2) : lerp(B, Cc, 0.8 * (bt * 2 - 1));
  const pond = ease(f, c(5, 0.05), 10);
  const row = (letter: string, tex: string, size = 48) => <span style={{ display: 'inline-flex', alignItems: 'center', gap: 20 }}>{letter}{T(tex, size)}</span>;
  return (
    <>
      <StrikeCard x={900} y={110} start={c(0, 0.05)} strike={c(2, 0.7)} size={46}>{row('B', `3^2 + 3^2 = 18,\\ \\sqrt{18} = 3\\sqrt{2}`)}</StrikeCard>
      <StrikeCard x={900} y={215} start={c(1, 0.05)} strike={c(2, 0.85)} size={46}>{row('D', `3^2 + 5^2 = 34,\\ \\sqrt{34}`)}</StrikeCard>
      <StrikeCard x={900} y={320} start={c(3, 0.05)} strike={c(3, 0.92)} size={46}>{row('A', `3 \\cdot 5 = 15,\\ \\sqrt{15}`)}</StrikeCard>
      <Eq y={420} start={c(3, 0.5)} size={52} color={RED} tex={`\\text{missing: } + 3 \\cdot 3`} />
      <StrikeCard x={900} y={495} start={c(4, 0.05)} strike={c(5, 0.8)} size={46}>{row('E', `5 \\cdot 5 + 3 \\cdot 5 = 40,\\ \\sqrt{40} = 2\\sqrt{10}`, 48)}</StrikeCard>
      <Eq y={600} start={c(4, 0.6)} size={52} color={OK} tex={`3 \\cdot 3 + 3 \\cdot 5 = 24`} />
      <Eq y={715} start={c(5, 0.5)} size={52} tex={`3 + 3 = 6 = \\sqrt{36} < \\sqrt{40}`} />
      <Stage>
        <Base g={g} pond={pond * 0.9} so={{ AC: 0 }} lo={{ AC: 0 }} glow={{ AB: win(f, c(2, 0.05), c(3, 0)), CD: win(f, c(2, 0.05), c(3, 0)) }}>
          <Seg a={B} b={lerp(B, F, sh)} color={INK} w={8} dash="14 10" o={sh > 0 ? 0.8 : 0} />
          <Seg a={Cc} b={lerp(Cc, Gp, sh)} color={INK} w={8} dash="14 10" o={sh > 0 ? 0.8 : 0} />
          <RightMark v={B} a={Cc} b={A} color={RED} dash o={mB} />
          <Lbl p={add(B, [-80, 78])} text="?" color={RED} size={56} o={mB} />
          <RightMark v={D} a={A} b={Cc} color={RED} dash o={mD} />
          <Lbl p={add(D, [80, -78])} text="?" color={RED} size={56} o={mD} />
          <SvgX p={add(B, [-30, 30])} s={46} o={ease(f, c(2, 0.4), 8) * xo} />
          <SvgX p={add(D, [30, -30])} s={46} o={ease(f, c(2, 0.55), 8) * xo} />
          <Boat p={boatP} o={pond > 0 && bt > 0 ? 1 : 0} />
        </Base>
      </Stage>
    </>
  );
};

const VBase: React.FC<{ lo?: Props['lo']; so?: Props['so']; acText?: string; acColor?: string; acT?: number; daDown?: number; glow?: Props['glow']; children?: React.ReactNode }> = (p) => (
  <Base g={GV} vals={['5', '4', '5', '6']} {...p} />
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card y={130} start={5} size={46}>
        {T('ABCD')} is inscribed in a circle. <span style={{ whiteSpace: 'nowrap' }}><Mark on={c(0, 0.55)}>{T('AB = CD = 5')}</Mark></span>, <span style={{ whiteSpace: 'nowrap' }}><Mark on={c(1, 0.05)}>{T('BC = 4')}</Mark></span>, <span style={{ whiteSpace: 'nowrap' }}><Mark on={c(1, 0.3)}>{T('DA = 6')}</Mark></span>. <span style={{ whiteSpace: 'nowrap' }}><Mark on={c(1, 0.65)}>{T('AC = ?')}</Mark></span>
      </Card>
      <Stage>
        <VBase
          so={{ AC: ease(f, c(1, 0.65), 8) }}
          lo={{ AB: ease(f, c(0, 0.55), 8), CD: ease(f, c(0, 0.65), 8), BC: ease(f, c(1, 0.08), 8), DA: ease(f, c(1, 0.3), 8), AC: ease(f, c(1, 0.7), 8) }}
        />
      </Stage>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 900, top: 110, width: 980, fontSize: 50, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, 6) }}>
        {T('AB = CD = 5', 50)}, {T('BC = 4', 50)}, {T('DA = 6', 50)}. {T('AC = ?', 50)}
      </div>
      <Countdown scene={scene} seconds={5} x={1390} y={600} tick={TICK} />
      <Stage>
        <VBase so={{ AC: 1 }} />
      </Stage>
    </>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = GV;
  const { A, B, C: Cc, D, F, G: Gp } = g;
  const hs = ease(f, c(1, 0.2), 10);
  const ans = ease(f, c(4, 0.6), 8);
  const both = ease(f, c(5, 0.3), 10);
  const LY = 655;
  const six = 1 - ease(f, c(1, 0.4), 8);
  return (
    <>
      <Eq y={90} start={c(1, 0.2)} size={52} tex={`${cp('6')} - ${cg('4')} = 2`} />
      <Eq y={190} start={c(1, 0.6)} size={52} tex={`2 \\div 2 = 1`} />
      <Eq y={300} start={c(2, 0.15)} size={52} tex={`h^2 = 5^2 - 1^2 = 25 - 1 = 24`} />
      <Eq y={410} start={c(3, 0.2)} size={52} tex={`AG = 1 + 4 = 5`} />
      <Eq y={520} start={c(4, 0.15)} size={52} tex={`AC^2 = 5^2 + 24 = 25 + 24 = 49`} />
      <Eq y={640} start={c(4, 0.6)} size={76} tex={`AC = ${col(OK, '7')}`} />
      <Eq y={760} start={c(5, 0.35)} size={50} tex={`5 \\cdot 5 + 4 \\cdot 6 = 25 + 24 = 49 \\;\\checkmark`} color={C.muted} />
      <Chime start={c(4, 0.93)} />
      <Stage>
        <VBase
          so={{ AC: 1, BD: both }}
          acText={ans > 0.5 ? '7' : '?'}
          acColor={ans > 0.5 ? OK : ORG}
          acT={both > 0 ? 0.18 : 0.5}
          lo={{ DA: six, AC: 1 }}
        >
          <Ticks a={A} b={B} n={1} color={INK} o={ease(f, c(0, 0.2), 8)} />
          <Ticks a={Cc} b={D} n={1} color={INK} o={ease(f, c(0, 0.2), 8)} />
          <Para a={B} b={Cc} color={INK} o={ease(f, c(0, 0.5), 8)} />
          <Para a={D} b={A} color={INK} o={ease(f, c(0, 0.5), 8)} />
          <Seg a={B} b={lerp(B, F, hs)} color={INK} w={8} dash="14 10" o={hs > 0 ? 1 : 0} />
          <Seg a={Cc} b={lerp(Cc, Gp, hs)} color={INK} w={8} dash="14 10" o={hs > 0 ? 1 : 0} />
          <Lbl p={[F[0], 700]} text="F" o={hs} />
          <Lbl p={[Gp[0], 700]} text="G" o={hs} />
          <Lbl p={[mid(D, Gp)[0], LY]} text="1" color={PUR} size={56} o={ease(f, c(1, 0.65), 8)} />
          <Lbl p={[mid(Gp, F)[0], LY]} text="4" color={GRN} size={56} o={ease(f, c(1, 0.65), 8)} />
          <Lbl p={[mid(F, A)[0], LY]} text="1" color={PUR} size={56} o={ease(f, c(1, 0.65), 8)} />
          <Lbl p={add(lerp(Cc, Gp, 0.5), [34, 0])} text="h" color={INK} size={56} o={ease(f, c(2, 0.1), 8)} />
          <Ticks a={B} b={D} n={2} color={INK} o={both} />
          <Ticks a={A} b={Cc} n={2} color={INK} o={both} />
        </VBase>
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = G;
  const { A, B, C: Cc, D, F, G: Gp } = g;
  const hs = win(f, c(1, 0.05), c(1, 0.55));
  const dg = ease(f, c(1, 0.5), 10);
  return (
    <>
      <Eq y={110} start={c(0, 0.3)} size={58} tex={`AB = CD \\;\\Rightarrow\\; BC \\parallel DA`} />
      <Card y={250} start={c(1, 0.1)} size={46} border={ORG}>two heights, or Ptolemy with equal diagonals</Card>
      <Eq y={470} start={c(1, 0.62)} size={54} tex={`AC^2 = ${cg('3 \\cdot 3')} + ${cg('3')} \\cdot ${cp('5')} = 24`} />
      <Stage>
        <Base g={g} so={{ AC: dg, BD: dg }} lo={{ AC: 0 }} acColor={ORG} bdColor={ORG}>
          <Ticks a={A} b={B} n={1} color={INK} o={ease(f, c(0, 0.3), 8)} />
          <Ticks a={Cc} b={D} n={1} color={INK} o={ease(f, c(0, 0.3), 8)} />
          <Para a={B} b={Cc} color={INK} o={ease(f, c(0, 0.6), 8)} />
          <Para a={D} b={A} color={INK} o={ease(f, c(0, 0.6), 8)} />
          <Seg a={B} b={F} color={INK} w={8} dash="14 10" o={hs} />
          <Seg a={Cc} b={Gp} color={INK} w={8} dash="14 10" o={hs} />
          <Ticks a={A} b={Cc} n={2} color={INK} o={dg} />
          <Ticks a={B} b={D} n={2} color={INK} o={dg} />
        </Base>
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-parallel': Parallel,
  'sol1-heights': Heights,
  'sol1-finish': Finish,
  'sol2-rule': Rule,
  'sol2-apply': Apply,
  'sol2-why': Why,
  traps: Traps,
  'variant-q': Variant,
  try2: Pause2,
  'variant-a': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "How far across?", the start view with 3, 3, 3, 5 and AC as "?". No heights, no BD, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['How far', <>across<span style={{ color: RED }}>?</span></>]}>
    <svg viewBox="40 40 820 820" style={{ width: '100%', height: '100%' }}>
      <Base g={G} rot={TURN} so={{ AC: 1 }} acW={18} />
    </svg>
  </ThumbFrame>
);
