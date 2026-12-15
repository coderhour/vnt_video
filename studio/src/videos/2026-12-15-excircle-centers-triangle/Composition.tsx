import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-excircle-centers-triangle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths units, y up) ----------
const A: Pt = [0, 0];
const B: Pt = [5, 12];
const Cc: Pt = [21, 0];
const H: Pt = [5, 0];
const P: Pt = [27, 18];
const Q: Pt = [14, -21];
const R: Pt = [-6, 9];
const RAD = { P: 18, Q: 21, R: 9 };
// touch points
const TP_AB: Pt = [10.385, 24.923]; // circle P on line AB (past B)
const TP_BC: Pt = [16.2, 3.6]; // circle P on BC
const TP_CA: Pt = [27, 0]; // circle P on line CA (past C)
const TQ_AB: Pt = [-5.385, -12.923]; // circle Q on line AB (past A)
const TQ_CA: Pt = [14, 0]; // circle Q on CA
const TR_AB: Pt = [2.308, 5.538]; // circle R on AB
const TR_CA: Pt = [-6, 0]; // circle R on line CA (past A)
const EXT: [Pt, Pt][] = [
  [TQ_AB, A], [B, TP_AB],
  [TR_CA, A], [Cc, TP_CA],
  [[-0.6, 16.2], B], [Cc, [26.6, -4.2]],
];

type V = { k: number; x: number; y: number };
const VF: V = { k: 10, x: 310, y: 400 };
const VT: V = { k: 30, x: 160, y: 620 };
const VZ: V = { k: 19, x: 260, y: 420 };
const VG: V = { k: 15, x: 280, y: 470 };
const VV: V = { k: 30, x: 160, y: 560 };
const lerpV = (a: V, b: V, t: number): V => ({ k: a.k + (b.k - a.k) * t, x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
const mk = (v: V) => (p: Pt): Pt => [v.x + p[0] * v.k, v.y - p[1] * v.k];
type Map = (p: Pt) => Pt;
const useV = (a: V, b: V, dur = 28): V => lerpV(a, b, ease(useCurrentFrame(), 0, dur));

const ORG = '#f59e0b';
const BLU = '#3b82f6';
const PNK = '#ec4899';
const GRY = '#999999';
const TEAL = '#14b8a6';
const PUR = '#8b5cf6';
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

// ---------- drawing helpers (pixels, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 8, o = 1, dash, p = 1 }) =>
  o <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; rot?: number }> = ({ p, text, color = C.ink, size = 48, o = 1, rot = 0 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round" transform={rot ? `rotate(${rot} ${p[0]} ${p[1]})` : undefined}>
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 9, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);
const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 26 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />;

/** Point `d` px beside the middle of segment pq, on the side away from `from`. */
const away = (p: Pt, q: Pt, from: Pt, d: number): Pt => {
  const mx = (p[0] + q[0]) / 2;
  const my = (p[1] + q[1]) / 2;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  let nx = -(q[1] - p[1]) / len;
  let ny = (q[0] - p[0]) / len;
  if ((mx - from[0]) * nx + (my - from[1]) * ny < 0) {
    nx = -nx;
    ny = -ny;
  }
  return [mx + nx * d, my + ny * d];
};

const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o: number }> = ({ p, q, n, color, o }) => {
  if (o <= 0) return null;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / len;
  const uy = (q[1] - p[1]) / len;
  const mx = (p[0] + q[0]) / 2;
  const my = (p[1] + q[1]) / 2;
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const c = (i - (n - 1) / 2) * 14;
        const cx = mx + ux * c;
        const cy = my + uy * c;
        return <line key={i} x1={cx - uy * 16} y1={cy + ux * 16} x2={cx + uy * 16} y2={cy - ux * 16} />;
      })}
    </g>
  );
};

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number; color?: string }> = ({ at: t, toward, along, o, s = 22, color = C.ink }) => {
  if (o <= 0) return null;
  const n = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const d1 = n(t, toward);
  const d2 = n(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={color} strokeWidth={4} opacity={o} />;
};

/** Arc around c from maths angle a0 to a1 (degrees, y up). */
const Arc: React.FC<{ c: Pt; r: number; a0: number; a1: number; color: string; o: number; w?: number }> = ({ c, r, a0, a1, color, o, w = 6 }) => {
  if (o <= 0) return null;
  const pt = (a: number): Pt => [c[0] + r * Math.cos((a * Math.PI) / 180), c[1] - r * Math.sin((a * Math.PI) / 180)];
  const s = pt(a0);
  const e = pt(a1);
  return <path d={`M ${s[0]} ${s[1]} A ${r} ${r} 0 0 0 ${e[0]} ${e[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};

/** A short tick across an arc, at maths angle a. */
const ArcTick: React.FC<{ c: Pt; r: number; a: number; color: string; o: number }> = ({ c, r, a, color, o }) => {
  if (o <= 0) return null;
  const pt = (rr: number): Pt => [c[0] + rr * Math.cos((a * Math.PI) / 180), c[1] - rr * Math.sin((a * Math.PI) / 180)];
  const s = pt(r - 15);
  const e = pt(r + 15);
  return <line x1={s[0]} y1={s[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={6} strokeLinecap="round" opacity={o} />;
};

const Circ: React.FC<{ m: Map; v: V; centre: Pt; r: number; color?: string; o: number; w?: number; a?: number }> = ({ m, v, centre, r, color = C.violet, o, w = 3, a = 0.45 }) => {
  if (o <= 0) return null;
  const c = m(centre);
  return <circle cx={c[0]} cy={c[1]} r={r * v.k} fill={color} fillOpacity={0.05 * Math.min(1, o)} stroke={color} strokeWidth={w} strokeOpacity={a * Math.min(1, o)} />;
};

const Tri: React.FC<{ m: Map; pts: Pt[]; color: string; o: number }> = ({ m, pts, color, o }) =>
  o <= 0 ? null : <Poly pts={pts.map(m)} color={color} width={0} fill={color} fillOpacity={0.3} progress={o} />;

type FigProps = {
  v: V;
  id: string;
  clip: [number, number];
  ext?: number;
  circ?: [number, number, number];
  abc?: number;
  pqr?: number;
  pqrO?: number;
  cen?: number;
  letters?: number;
  under?: React.ReactNode;
  children?: React.ReactNode;
};
/** The whole picture: triangle ABC, dashed extensions, excircles, triangle PQR. Overlays go in `children`. */
const Fig: React.FC<FigProps> = ({ v, id, clip, ext = 1, circ = [0, 0, 0], abc = 1, pqr = 1, pqrO = 1, cen = 1, letters = 1, under, children }) => {
  const m = mk(v);
  const [a, b, c, p, q, r] = [A, B, Cc, P, Q, R].map(m) as Pt[];
  return (
    <>
      <defs>
        <clipPath id={id}>
          <rect x={0} y={0} width={clip[0]} height={clip[1]} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        {under}
        {ext > 0 &&
          EXT.map(([s, e], i) => <Seg key={i} a={m(s)} b={m(e)} color={GRY} w={4} dash="12 9" o={ext} />)}
        <Poly pts={[a, b, c]} color={C.primary} width={6} fill={C.primary} fillOpacity={0.22} progress={abc} />
        <Circ m={m} v={v} centre={P} r={RAD.P} o={circ[0]} />
        <Circ m={m} v={v} centre={Q} r={RAD.Q} o={circ[1]} />
        <Circ m={m} v={v} centre={R} r={RAD.R} o={circ[2]} />
        <Poly pts={[p, q, r]} color={C.violet} width={5} progress={pqr} opacity={pqrO} />
        {children}
      </g>
      <Lbl p={[a[0] - 34, a[1] + 38]} text="A" o={letters} />
      <Lbl p={[b[0] - 6, b[1] - 44]} text="B" o={letters} />
      <Lbl p={[c[0] + 36, c[1] + 36]} text="C" o={letters} />
      <Dot p={p} color={C.violet} r={10} o={cen} />
      <Dot p={q} color={C.violet} r={10} o={cen} />
      <Dot p={r} color={C.violet} r={10} o={cen} />
      <Lbl p={[p[0] + 42, p[1] - 4]} text="P" color={C.violet} o={cen} />
      <Lbl p={[q[0] + 42, q[1] - 8]} text="Q" color={C.violet} o={cen} />
      <Lbl p={[r[0] - 42, r[1] - 4]} text="R" color={C.violet} o={cen} />
    </>
  );
};

const Sides: React.FC<{ m: Map; d: number; o: number; ab?: number; bc?: number; ca?: number; size?: number }> = ({ m, d, o, ab = 1, bc = 1, ca = 1, size = 44 }) => {
  const [a, b, c] = [A, B, Cc].map(m) as Pt[];
  return (
    <>
      <Lbl p={away(a, b, c, d)} text="13" size={size} o={o * ab} />
      <Lbl p={away(b, c, a, d)} text="20" size={size} o={o * bc} />
      <Lbl p={away(c, a, b, d)} text="21" size={size} o={o * ca} />
    </>
  );
};

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 900, size = 52, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w?: number; start: number; out?: number; color?: string; children: React.ReactNode; size?: number }> = ({ x, y, w = 900, start, out, color = C.red, children, size = 46 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 26, padding: '16px 32px', fontSize: size, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...s, opacity: (s.opacity as number) * o }}>
      {children}
    </div>
  );
};

const CH = ['126', '252', '585', '1170', '1365'];
type Mark = { wrong?: number; right?: number };
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; marks?: Mark[]; out?: number; size?: number }> = ({ x, y, start, marks = [], out, size = 44 }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: fo }}>
      {CH.map((c, i) => {
        const mk_ = marks[i] ?? {};
        const wrong = mk_.wrong === undefined ? 0 : ease(f, mk_.wrong, 8);
        const right = mk_.right === undefined ? 0 : ease(f, mk_.right, 8);
        const bg = right > 0 ? C.green : wrong > 0 ? C.red : C.card;
        const fg = right > 0 || wrong > 0 ? '#fff' : C.ink;
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), background: bg, color: fg, borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.6, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** A small copy of triangle ABC (outline only), baseline-left at (x, y). */
const Ghost: React.FC<{ x: number; y: number; k?: number; p: number; color?: string }> = ({ x, y, k = 6, p, color = C.primary }) => (
  <Poly pts={[[x, y], [x + 5 * k, y - 12 * k], [x + 21 * k, y]]} color={color} width={6} progress={p} />
);

// ---------- scenes ----------
const F_CLIP: [number, number] = [830, 860];
const T_CLIP: [number, number] = [890, 860];
const Z_CLIP: [number, number] = [875, 860];
const G_CLIP: [number, number] = [965, 860];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(VF);
  const [p, q, r] = [P, Q, R].map(m) as Pt[];
  const glow = pulse(f, at(scene, 0, 0.3), at(scene, 0, 0.55));
  return (
    <>
      <Stage>
        <Fig v={VF} id="intro" clip={F_CLIP} circ={[1, 1, 1]}>
          <Poly pts={[p, q, r]} color={C.violet} width={16} opacity={glow * 0.45} />
        </Fig>
        {[0, 1, 2, 3].map((i) => (
          <Ghost key={i} x={900 + i * 170} y={480} p={ease(f, at(scene, 0, 0.55 + i * 0.1), 14)} />
        ))}
      </Stage>
      <div style={{ position: 'absolute', left: 880, top: 250, display: 'flex', alignItems: 'center', gap: 26, fontSize: 44, fontWeight: 900, ...fadeUp(f, at(scene, 0, 0.35)) }}>
        <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 30px' }}>big triangle</div>
        <div style={{ color: C.muted }}>vs</div>
        <div style={{ background: C.primary, color: '#fff', borderRadius: 999, padding: '10px 30px' }}>4 × small one</div>
      </div>
      <Pill x={880} y={620} color={ORG} style={{ fontSize: 60, padding: '14px 44px', ...fadeUp(f, at(scene, 1, 0.1)) }}>
        Guess now!
      </Pill>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(VF);
  const [a, b, c, p, q, r] = [A, B, Cc, P, Q, R].map(m) as Pt[];
  const circPulse = pulse(f, at(scene, 1, 0.2), at(scene, 1, 0.5));
  const cen = ease(f, at(scene, 1, 0.35), 8);
  void a; void b; void c;
  return (
    <>
      <div style={{ position: 'absolute', left: 840, top: 100, width: 1010, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '34px 44px', fontSize: 44, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Triangle ABC has <b>AB = 13</b>, <b>BC = 20</b> and <b>CA = 21</b>. Its three <b>excircles</b> touch the sides from the outside. The centers form a triangle. What is its <b>area</b>?
      </div>
      <ChoiceRow x={840} y={600} start={(i) => at(scene, 2, 0.1 + i * 0.12)} />
      <Stage>
        <Fig v={VF} id="q" clip={F_CLIP} circ={[1, 1, 1]} cen={1}>
          <Poly pts={[p, q, r]} color={C.violet} width={14} opacity={circPulse * 0.4 * (1 - cen * 0)} />
          <Sides m={m} d={30} o={ease(f, at(scene, 0, 0.5), 10)} />
        </Fig>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(VF);
  const dim = ease(f, 6, 14);
  const tps = [TP_AB, TP_BC, TP_CA].map(m) as Pt[];
  const pops = [0.15, 0.4, 0.65].map((t) => ease(f, at(scene, 0, t), 8));
  const names = pulse(f, at(scene, 1, 0.05), at(scene, 1, 0.35));
  const [p, q, r] = [P, Q, R].map(m) as Pt[];
  return (
    <>
      <Stage>
        <Fig v={VF} id="asked" clip={F_CLIP} circ={[1, 1 - dim * 0.85, 1 - dim * 0.85]}>
          {tps.map((t, i) => (
            <Dot key={i} p={t} color={ORG} r={13} o={pops[i]} />
          ))}
          <Ring p={p} color={C.violet} o={names} r={34} />
          <Ring p={q} color={C.violet} o={names} r={34} />
          <Ring p={r} color={C.violet} o={names} r={34} />
          <Sides m={m} d={30} o={1} />
        </Fig>
      </Stage>
      <Card x={860} y={130} w={960} color={ORG} start={at(scene, 0, 0.05)} size={44}>
        An excircle sits <b>outside</b> the triangle. It touches one side and the other two sides stretched out.
      </Card>
      <Card x={860} y={420} w={780} color={C.violet} start={at(scene, 1, 0.45)} size={62}>
        Area of △PQR = ?
      </Card>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(VF);
  return (
    <>
      <Stage>
        <Fig v={VF} id="try1" clip={F_CLIP} circ={[1, 1, 1]}>
          <Sides m={m} d={30} o={1} />
        </Fig>
      </Stage>
      <Text x={1340} y={110} w={900} size={60} weight={900} align="center" style={fadeUp(f, 4)}>
        Area of △PQR = ?
      </Text>
      <Countdown scene={scene} seconds={5} x={1340} y={520} tick={TICK} />
    </>
  );
};

// --- Solution 1 ---
const SolArea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = useV(VF, VT);
  const m = mk(v);
  const fade = 1 - ease(f, 0, 20);
  const [a, b, c, h] = [A, B, Cc, H].map(m) as Pt[];
  const hp = ease(f, at(scene, 0, 0.35), 18);
  const rm = ease(f, at(scene, 0, 0.75), 8);
  const l2 = ease(f, at(scene, 1, 0.1), 10);
  const l2b = ease(f, at(scene, 1, 0.45), 10);
  const l3 = ease(f, at(scene, 2, 0.0), 12);
  const t1 = ease(f, at(scene, 2, 0.15), 10);
  const t2 = ease(f, at(scene, 2, 0.55), 10);
  return (
    <>
      <Stage>
        <Fig v={v} id="area" clip={T_CLIP} ext={fade} circ={[fade, fade, fade]} pqrO={fade} cen={fade}>
          <Tri m={m} pts={[A, B, H]} color={ORG} o={t1} />
          <Tri m={m} pts={[H, B, Cc]} color={C.violet} o={t2} />
          <Seg a={b} b={h} color={C.ink} w={8} p={hp} />
          <RightMark at={h} toward={b} along={c} o={rm} s={26} />
          <RightMark at={h} toward={b} along={a} o={0} />
        </Fig>
        <Lbl p={[a[0] + (c[0] - a[0]) / 2, a[1] + 90]} text="21" o={ease(f, at(scene, 0, 0.8), 10)} size={52} />
        <Lbl p={[(a[0] + h[0]) / 2, a[1] + 40]} text="5" o={l2} size={52} />
        <Lbl p={[(h[0] + c[0]) / 2, a[1] + 40]} text="16" o={l2b} size={52} />
        <Lbl p={[h[0] + 44, (b[1] + h[1]) / 2]} text="12" o={l2b} size={52} />
        <Lbl p={away(a, b, c, 46)} text="13" o={l3} size={48} />
        <Lbl p={away(b, c, a, 46)} text="20" o={l3} size={48} />
      </Stage>
      <div style={{ position: 'absolute', left: 920, top: 140, display: 'flex', alignItems: 'center', gap: 26, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 2, 0.15)) }}>
        <div style={{ background: ORG, color: '#fff', borderRadius: 18, padding: '8px 24px', fontSize: 48, fontWeight: 900 }}>5-12-13 ✓</div>
        <Tex tex="5^2 + 12^2 = 13^2" size={50} />
      </div>
      <div style={{ position: 'absolute', left: 920, top: 250, display: 'flex', alignItems: 'center', gap: 26, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 2, 0.55)) }}>
        <div style={{ background: C.violet, color: '#fff', borderRadius: 18, padding: '8px 24px', fontSize: 48, fontWeight: 900 }}>12-16-20 ✓</div>
        <Tex tex="12^2 + 16^2 = 20^2" size={50} />
      </div>
      <Eq x={920} y={430} start={at(scene, 3, 0.1)} size={66} tex={'\\dfrac{21 \\times 12}{2} = 126'} />
      <Pill x={920} y={620} color={C.primary} style={{ fontSize: 52, ...fadeUp(f, at(scene, 3, 0.55)) }}>
        Area ABC = 126
      </Pill>
    </>
  );
};

// spokes: flap heights, in Z screen coordinates
const SP_P = (m: Map): [Pt, Pt] => [m(P), m(TP_BC)];
const SP_Q = (m: Map): [Pt, Pt] => [m(Q), m(TQ_CA)];
const SP_R = (m: Map): [Pt, Pt] => [m(R), m(TR_AB)];
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

const SolPieces: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = useV(VT, VZ);
  const m = mk(v);
  const [a, b, c, p, q, r] = [A, B, Cc, P, Q, R].map(m) as Pt[];
  const appear = ease(f, 6, 26);
  const ring = (i: number) => pulse(f, at(scene, 0, 0.15 + i * 0.22), at(scene, 0, 0.3 + i * 0.22));
  const perp = ease(f, at(scene, 1, 0.15), 14) * (1 - ease(f, at(scene, 2, 0.05), 10));
  const arcs = ease(f, at(scene, 2, 0.25), 14);
  const glow = pulse(f, at(scene, 2, 0.15), at(scene, 2, 0.9));
  const bc = (i: number) => pulse(f, at(scene, 2, 0.6 + i * 0.15), at(scene, 2, 0.72 + i * 0.15));
  const fl = [ease(f, at(scene, 3, 0.05), 20), ease(f, at(scene, 3, 0.38), 20), ease(f, at(scene, 3, 0.7), 20)];
  const h5 = [0.1, 0.4, 0.7].map((t) => ease(f, at(scene, 4, t), 12));
  const qf = [m(TQ_AB), m(TQ_CA)] as Pt[];
  const rf = [m(TR_AB), m(TR_CA)] as Pt[];
  const sp = [SP_P(m), SP_Q(m), SP_R(m)];
  return (
    <>
      <Stage>
        <Fig v={v} id="pieces" clip={Z_CLIP} pqr={appear} cen={appear}>
          <Tri m={m} pts={[P, B, Cc]} color={ORG} o={fl[0]} />
          <Tri m={m} pts={[Q, Cc, A]} color={BLU} o={fl[1]} />
          <Tri m={m} pts={[R, A, B]} color={PNK} o={fl[2]} />
          <Seg a={q} b={r} color={C.violet} w={14} o={glow * 0.35} />
          {/* equal distances from Q and R to lines AB and AC */}
          <Seg a={q} b={qf[0]} color={C.ink} w={5} dash="10 8" o={perp} />
          <Seg a={q} b={qf[1]} color={C.ink} w={5} dash="10 8" o={perp} />
          <Ticks p={q} q={qf[0]} n={1} color={C.ink} o={perp} />
          <Ticks p={q} q={qf[1]} n={1} color={C.ink} o={perp} />
          <Seg a={r} b={rf[0]} color={C.ink} w={5} dash="10 8" o={perp} />
          <Seg a={r} b={rf[1]} color={C.ink} w={5} dash="10 8" o={perp} />
          <Ticks p={r} q={rf[0]} n={2} color={C.ink} o={perp} />
          <Ticks p={r} q={rf[1]} n={2} color={C.ink} o={perp} />
          {/* outside angle at A, split in two equal arcs */}
          <Arc c={a} r={70} a0={67.4} a1={123.7} color={C.violet} o={arcs} w={8} />
          <Arc c={a} r={70} a0={123.7} a1={180} color={C.violet} o={arcs} w={8} />
          <ArcTick c={a} r={70} a={95.55} color={C.violet} o={arcs} />
          <ArcTick c={a} r={70} a={151.85} color={C.violet} o={arcs} />
          {[a, b, c].map((pt, i) => (
            <Ring key={i} p={pt} color={C.red} o={ring(i) + (i > 0 ? bc(i - 1) : 0)} />
          ))}
          {/* flap heights = radii */}
          {sp.map(([s, e], i) => (
            <g key={i}>
              <Seg a={s} b={e} color={C.ink} w={6} p={h5[i]} />
              <Lbl p={away(s, e, i === 1 ? [0, 0] : i === 0 ? [0, 800] : [800, 0], 30)} text="r" size={52} o={h5[i]} />
            </g>
          ))}
          <RightMark at={sp[0][1]} toward={sp[0][0]} along={b} o={h5[0]} />
          <RightMark at={sp[1][1]} toward={sp[1][0]} along={c} o={h5[1]} />
          <RightMark at={sp[2][1]} toward={sp[2][0]} along={a} o={h5[2]} />
        </Fig>
      </Stage>
      <Card x={920} y={150} w={880} color={C.primary} start={at(scene, 0, 0.1)} size={46}>
        A, B and C sit <b>on the sides</b> of the big triangle.
      </Card>
      <Card x={920} y={330} w={880} color={C.violet} start={at(scene, 2, 0.1)} size={46}>
        Q and R are on the line that <b>splits the outside angle</b> at A.
      </Card>
      <Card x={920} y={520} w={880} color={ORG} start={at(scene, 3, 0.1)} size={46}>
        Big triangle = <b>ABC</b> + 3 flaps
      </Card>
      <Card x={920} y={680} w={880} color={PNK} start={at(scene, 4, 0.1)} size={46}>
        Flap height = that circle's <b>radius r</b>
      </Card>
    </>
  );
};

const SolRadius: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(VZ);
  const [a, b, c, p, q, r] = [A, B, Cc, P, Q, R].map(m) as Pt[];
  const circ = ease(f, 4, 20);
  const tpBC = m(TP_BC);
  const tpCA = m(TP_CA);
  const tpAB = m(TP_AB);
  const sp = ease(f, at(scene, 0, 0.45), 14);
  const o1 = ease(f, at(scene, 1, 0.1), 14);
  const o2 = ease(f, at(scene, 1, 0.45), 14);
  const o3 = ease(f, at(scene, 1, 0.75), 14);
  const ghost = 1 - ease(f, at(scene, 1, 0.0), 10);
  const l3 = ease(f, at(scene, 2, 0.5), 10);
  const lr = (n: number) => ease(f, at(scene, n, 0.55), 10);
  const q5 = ease(f, at(scene, 4, 0.3), 14);
  const r6 = ease(f, at(scene, 5, 0.3), 14);
  const spQ = SP_Q(m);
  const spR = SP_R(m);
  const spP = SP_P(m);
  return (
    <>
      <Stage>
        <Fig v={VZ} id="radius" clip={Z_CLIP} pqrO={0.55}
          under={<Circ m={m} v={VZ} centre={P} r={RAD.P} o={circ} w={6} a={0.9} />}>
          <Tri m={m} pts={[P, B, Cc]} color={ORG} o={0.12 * ghost * 0 + (o3 > 0 ? 0 : 0)} />
          <Tri m={m} pts={[P, A, B]} color={PUR} o={o1} />
          <Tri m={m} pts={[P, A, Cc]} color={TEAL} o={o2} />
          <Tri m={m} pts={[P, B, Cc]} color={ORG} o={o3} />
          <Tri m={m} pts={[Q, Cc, A]} color={BLU} o={q5} />
          <Tri m={m} pts={[R, A, B]} color={PNK} o={r6} />
          {/* radii of circle P */}
          <Seg a={p} b={tpBC} color={C.ink} w={6} dash="12 9" p={sp} />
          <Seg a={p} b={tpCA} color={C.ink} w={6} dash="12 9" p={sp} />
          <Seg a={p} b={tpAB} color={C.ink} w={6} dash="12 9" p={sp} />
          <RightMark at={tpBC} toward={p} along={c} o={sp} />
          <RightMark at={tpCA} toward={p} along={c} o={sp} />
          {/* spokes of the other flaps */}
          <Seg a={spQ[0]} b={spQ[1]} color={BLU} w={9} p={q5} />
          <RightMark at={spQ[1]} toward={spQ[0]} along={c} o={q5} />
          <Seg a={spR[0]} b={spR[1]} color={PNK} w={9} p={r6} />
          <RightMark at={spR[1]} toward={spR[0]} along={a} o={r6} />
          {l3 > 0 && <Seg a={spP[0]} b={spP[1]} color={ORG} w={9} o={ease(f, at(scene, 3, 0.1), 10)} />}
        </Fig>
        <Lbl p={[tpCA[0] - 36, (p[1] + tpCA[1]) / 2 + 20]} text="r" o={sp * (1 - lr(3))} size={52} />
        <Lbl p={[tpBC[0] + 40, (p[1] + tpBC[1]) / 2 + 20]} text="r" o={sp * (1 - lr(3))} size={52} />
        <Lbl p={[(p[0] + tpBC[0]) / 2 - 38, (p[1] + tpBC[1]) / 2 + 10]} text="18" color={ORG} o={lr(3)} size={54} />
        <Lbl p={[spQ[0][0] - 40, (spQ[0][1] + spQ[1][1]) / 2]} text="21" color={BLU} o={q5} size={54} />
        <Lbl p={[(spR[0][0] + spR[1][0]) / 2 - 8, (spR[0][1] + spR[1][1]) / 2 - 44]} text="9" color={PNK} o={r6} size={54} />
      </Stage>
      <Eq y={150} start={at(scene, 1, 0.1)} size={48} tex={`${cl(PUR, '\\triangle PAB')} + ${cl(TEAL, '\\triangle PAC')} - ${cl(ORG, '\\triangle PBC')} = \\triangle ABC`} />
      <Eq y={260} start={at(scene, 2, 0.5)} size={56} tex={'2 \\times 126 = r \\times 14'} />
      <Eq y={380} start={at(scene, 3, 0.1)} size={52} tex={`13 + 21 - ${cl(ORG, '20')} = 14 \\;\\Rightarrow\\; r = \\dfrac{252}{14} = 18`} />
      <Eq y={525} start={at(scene, 4, 0.1)} size={52} tex={`13 + 20 - ${cl(BLU, '21')} = 12 \\;\\Rightarrow\\; r = \\dfrac{252}{12} = 21`} />
      <Eq y={670} start={at(scene, 5, 0.1)} size={52} tex={`20 + 21 - ${cl(PNK, '13')} = 28 \\;\\Rightarrow\\; r = \\dfrac{252}{28} = 9`} />
    </>
  );
};

const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(VZ);
  const [p, q, r] = [P, Q, R].map(m) as Pt[];
  const spP = SP_P(m);
  const spQ = SP_Q(m);
  const spR = SP_R(m);
  const rowOut = ease(f, at(scene, 5, 0.0), 10);
  const wins = ease(f, at(scene, 5, 0.3), 12);
  const gl = [pulse(f, at(scene, 1, 0.1), at(scene, 1, 0.8)), pulse(f, at(scene, 2, 0.15), at(scene, 2, 0.4)), pulse(f, at(scene, 2, 0.4), at(scene, 2, 0.65)), pulse(f, at(scene, 2, 0.65), at(scene, 2, 0.95))];
  const rows: { y: number; col: string; e: string; res: string; a: number; b: number }[] = [
    { y: 130, col: C.primary, e: '21 \\times 12', res: '= 252', a: at(scene, 1, 0.3), b: at(scene, 1, 0.55) },
    { y: 225, col: ORG, e: '20 \\times 18', res: '= 360', a: at(scene, 2, 0.05), b: at(scene, 3, 0.1) },
    { y: 320, col: BLU, e: '21 \\times 21', res: '= 441', a: at(scene, 2, 0.35), b: at(scene, 3, 0.4) },
    { y: 415, col: PNK, e: '13 \\times 9', res: '= 117', a: at(scene, 2, 0.65), b: at(scene, 3, 0.7) },
  ];
  return (
    <>
      <Stage>
        <Fig v={VZ} id="total" clip={Z_CLIP} pqr={1}>
          <Tri m={m} pts={[P, B, Cc]} color={ORG} o={1} />
          <Tri m={m} pts={[Q, Cc, A]} color={BLU} o={1} />
          <Tri m={m} pts={[R, A, B]} color={PNK} o={1} />
          <Poly pts={[p, q, r]} color={C.violet} width={18} opacity={0.5 * wins} />
          {[[spP, ORG, 0], [spQ, BLU, 1], [spR, PNK, 2]].map(([s, col, i], k) => (
            <Seg key={k} a={(s as [Pt, Pt])[0]} b={(s as [Pt, Pt])[1]} color={col as string} w={8} o={0.9} />
          ))}
          <Poly pts={[A, B, Cc].map(m)} color={C.primary} width={14} opacity={gl[0]} />
          <Poly pts={[P, B, Cc].map(m)} color={ORG} width={12} opacity={gl[1]} />
          <Poly pts={[Q, Cc, A].map(m)} color={BLU} width={12} opacity={gl[2]} />
          <Poly pts={[R, A, B].map(m)} color={PNK} width={12} opacity={gl[3]} />
        </Fig>
        <Lbl p={[(spP[0][0] + spP[1][0]) / 2 - 36, (spP[0][1] + spP[1][1]) / 2 + 10]} text="18" color={ORG} size={52} />
        <Lbl p={[spQ[0][0] - 40, (spQ[0][1] + spQ[1][1]) / 2]} text="21" color={BLU} size={52} />
        <Lbl p={[(spR[0][0] + spR[1][0]) / 2 - 8, (spR[0][1] + spR[1][1]) / 2 - 44]} text="9" color={PNK} size={52} />
        {[0, 1, 2, 3].map((i) => (
          <Ghost key={i} x={900 + i * 170} y={450} p={ease(f, at(scene, 5, 0.45 + i * 0.1), 12)} />
        ))}
      </Stage>
      <div style={{ opacity: 1 - rowOut }}>
        {rows.map((rw, i) => {
          const sa = fadeUp(f, rw.a);
          const sb = fadeUp(f, rw.b);
          return (
            <div key={i}>
              <div style={{ position: 'absolute', left: 900, top: rw.y + 14, width: 46, height: 46, borderRadius: 12, background: rw.col, opacity: sa.opacity as number }} />
              <div style={{ position: 'absolute', left: 970, top: rw.y, whiteSpace: 'nowrap', ...sa }}>
                <Tex tex={rw.e} size={58} />
              </div>
              <div style={{ position: 'absolute', left: 1290, top: rw.y, whiteSpace: 'nowrap', ...sb }}>
                <Tex tex={rw.res} size={58} />
              </div>
            </div>
          );
        })}
        <Eq y={500} start={at(scene, 4, 0.0)} size={54} tex={'252 + 360 + 441 + 117 = 1170'} />
        <Eq y={585} start={at(scene, 4, 0.74)} size={60} color={C.green} tex={'\\dfrac{1170}{2} = 585'} />
      </div>
      <Eq y={170} start={at(scene, 5, 0.1)} size={64} tex={'4 \\times 126 = 504 < 585'} />
      <div style={{ position: 'absolute', left: 900, top: 560, background: C.violet, color: '#fff', borderRadius: 999, padding: '12px 40px', fontSize: 54, fontWeight: 900, ...fadeUp(f, at(scene, 5, 0.5)) }}>
        Big triangle wins!
      </div>
      <ChoiceRow x={900} y={770} start={() => 0} marks={[{}, {}, { right: at(scene, 4, 1.0) }, {}, {}]} />
      <Answer x={1690} y={420} value="C" start={at(scene, 4, 1.0)} chime={CHIME} />
    </>
  );
};

// --- Solution 2 ---
const SolRight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(VZ);
  const [a, b, c, p, q, r] = [A, B, Cc, P, Q, R].map(m) as Pt[];
  const ap = ease(f, at(scene, 0, 0.1), 16);
  const arcs = ease(f, at(scene, 0, 0.45), 14);
  const rm = ease(f, at(scene, 1, 0.55), 10);
  const hl = ease(f, at(scene, 2, 0.1), 12);
  const L1 = ease(f, at(scene, 1, 0.0), 12);
  return (
    <>
      <Stage>
        <Fig v={VZ} id="right" clip={Z_CLIP} pqr={1}>
          <Seg a={a} b={p} color={C.primary} w={9 + hl * 6} dash={hl > 0.5 ? undefined : '14 10'} p={ap} />
          <Seg a={r} b={q} color={C.violet} w={5 + hl * 9} o={1} />
          {/* angle A split in two equal arcs (green) */}
          <Arc c={a} r={80} a0={0} a1={33.7} color={C.primary} o={arcs} w={8} />
          <Arc c={a} r={80} a0={33.7} a1={67.4} color={C.primary} o={arcs} w={8} />
          <ArcTick c={a} r={80} a={16.85} color={C.primary} o={arcs} />
          <ArcTick c={a} r={80} a={50.55} color={C.primary} o={arcs} />
          {/* outside angle split (purple) */}
          <Arc c={a} r={70} a0={67.4} a1={123.7} color={C.violet} o={arcs} w={8} />
          <Arc c={a} r={70} a0={123.7} a1={180} color={C.violet} o={arcs} w={8} />
          <ArcTick c={a} r={70} a={95.55} color={C.violet} o={arcs} />
          <ArcTick c={a} r={70} a={151.85} color={C.violet} o={arcs} />
          <RightMark at={a} toward={p} along={r} o={rm} s={40} color={C.red} />
          <Dot p={b} color={C.ink} r={0} />
          <Dot p={c} color={C.ink} r={0} />
        </Fig>
        <Lbl p={[(a[0] + p[0]) / 2 - 40, (a[1] + p[1]) / 2 - 60]} text="height" color={C.primary} size={46} o={hl} />
        <Lbl p={[(r[0] + q[0]) / 2 + 80, (r[1] + q[1]) / 2 + 30]} text="base" color={C.violet} size={46} o={hl} />
      </Stage>
      <Card x={920} y={150} w={880} color={C.primary} start={at(scene, 0, 0.3)} size={46}>
        AP splits <b>angle A</b> in half. QR splits the <b>outside angle</b> in half.
      </Card>
      <Eq y={380} start={at(scene, 1, 0.1)} size={50} tex={'\\tfrac{1}{2}\\angle A + \\tfrac{1}{2}(180^\\circ - \\angle A) = 90^\\circ'} />
      <div style={{ position: 'absolute', left: 920, top: 500, fontSize: 52, fontWeight: 900, color: C.red, opacity: L1 * rm }}>A right angle at A!</div>
      <Card x={920} y={640} w={880} color={C.violet} start={at(scene, 2, 0.1)} size={48}>
        <span style={{ color: C.primary }}>height AP</span> on <span style={{ color: C.violet }}>base QR</span>
      </Card>
    </>
  );
};

const SolTangent: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = useV(VZ, VG);
  const m = mk(v);
  const [a, b, c] = [A, B, Cc].map(m) as Pt[];
  const tp = [TP_AB, TP_BC, TP_CA].map(m) as Pt[];
  const tq = [TQ_AB, TQ_CA].map(m) as Pt[];
  const tr = [TR_AB, TR_CA].map(m) as Pt[];
  const a1 = ease(f, at(scene, 0, 0.4), 14);
  const a2 = ease(f, at(scene, 1, 0.1), 14);
  const a3 = ease(f, at(scene, 1, 0.5), 14);
  const lab27 = ease(f, at(scene, 2, 0.75), 10);
  const cP = 1 - ease(f, at(scene, 3, 0.0), 12) * 0.85;
  const cQ = ease(f, at(scene, 3, 0.05), 14) * (1 - ease(f, at(scene, 4, 0.0), 12));
  const cR = ease(f, at(scene, 4, 0.05), 14);
  const q1 = ease(f, at(scene, 3, 0.2), 16);
  const q2 = ease(f, at(scene, 3, 0.55), 10);
  const r1 = ease(f, at(scene, 4, 0.2), 16);
  const r2 = ease(f, at(scene, 4, 0.55), 10);
  const qo = 1 - ease(f, at(scene, 4, 0.0), 10);
  return (
    <>
      <Stage>
        <Fig v={v} id="tang" clip={G_CLIP} ext={0.7} pqrO={0.3} circ={[cP, cQ, cR]}>
          {/* tangents from A to circle P */}
          <Seg a={a} b={tp[0]} color={C.primary} w={10} p={a1} o={1 - a2 * 0.5} />
          <Seg a={a} b={tp[2]} color={C.primary} w={10} p={a1} o={1 - a2 * 0.5} />
          <Ticks p={a} q={tp[0]} n={2} color={C.primary} o={a1} />
          <Ticks p={a} q={tp[2]} n={2} color={C.primary} o={a1} />
          {/* from B and from C */}
          <Seg a={b} b={tp[0]} color={ORG} w={13} p={a2} />
          <Seg a={b} b={tp[1]} color={ORG} w={13} p={a2} />
          <Ticks p={b} q={tp[0]} n={3} color={ORG} o={a2} />
          <Ticks p={b} q={tp[1]} n={3} color={ORG} o={a2} />
          <Seg a={c} b={tp[2]} color={BLU} w={13} p={a3} />
          <Seg a={c} b={tp[1]} color={BLU} w={13} p={a3} />
          <Ticks p={c} q={tp[2]} n={1} color={BLU} o={a3} />
          <Ticks p={c} q={tp[1]} n={1} color={BLU} o={a3} />
          {tp.map((t, i) => (
            <Dot key={i} p={t} color={C.ink} r={8} o={a1 * cP} />
          ))}
          {/* circle Q: from B past A */}
          <Seg a={b} b={tq[0]} color={BLU} w={10} p={q1} />
          <Dot p={tq[0]} color={C.ink} r={8} o={q1 * qo} />
          <Dot p={tq[1]} color={C.ink} r={8} o={q1 * qo} />
          {/* circle R: from C past A */}
          <Seg a={c} b={tr[1]} color={PNK} w={10} p={r1} />
          <Dot p={tr[1]} color={C.ink} r={8} o={r1} />
          <Dot p={tr[0]} color={C.ink} r={8} o={r1} />
        </Fig>
        <Lbl p={[(a[0] + tp[2][0]) / 2, a[1] + 52]} text="27" color={C.primary} size={54} o={lab27} />
        <Lbl p={[a[0] - 6, a[1] + (tq[0][1] - a[1]) / 2 + 30]} text="14" color={BLU} size={50} o={q2 * qo} />
        <Lbl p={away(a, b, c, 44)} text="13" color={BLU} size={50} o={q2 * qo} />
        <Lbl p={[tq[0][0] - 12, tq[0][1] + 44]} text="27" color={BLU} size={54} o={q2 * qo} />
        <Lbl p={[(c[0] + a[0]) / 2 + 60, a[1] - 46]} text="21" color={PNK} size={50} o={r2} />
        <Lbl p={[(a[0] + tr[1][0]) / 2, a[1] - 46]} text="6" color={PNK} size={50} o={r2} />
        <Lbl p={[tr[1][0] - 52, tr[1][1] + 46]} text="27" color={PNK} size={54} o={r2} />
      </Stage>
      <Card x={1000} y={150} w={850} color={C.primary} start={at(scene, 0, 0.5)} out={at(scene, 1, 0.85)} size={44}>
        Two tangents from one point are <b>equal</b>.
      </Card>
      <Card x={1000} y={330} w={850} color={ORG} start={at(scene, 1, 0.55)} out={at(scene, 2, 0.1)} size={44}>
        The <span style={{ color: ORG }}>orange</span> and <span style={{ color: BLU }}>blue</span> bits fill up <b>BC</b>.
      </Card>
      <Eq x={1000} y={170} start={at(scene, 2, 0.1)} size={52} tex={'13 + 21 + 20 = 54,\\ 54 \\div 2 = 27'} />
      <Eq x={1000} y={330} start={at(scene, 3, 0.45)} size={56} tex={`27 - 13 = ${cl(BLU, '14')}`} />
      <Eq x={1000} y={450} start={at(scene, 4, 0.45)} size={56} tex={`27 - 21 = ${cl(PNK, '6')}`} />
    </>
  );
};

const SolLength: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = useV(VG, VZ);
  const m = mk(v);
  const [a, p, q, r] = [A, P, Q, R].map(m) as Pt[];
  const t27 = m(TP_CA);
  const t14 = m(TQ_CA);
  const t6 = m(TR_CA);
  const qDown = m([14, -21]);
  void qDown;
  const rMid = m([-6, 9]);
  const l1 = ease(f, at(scene, 0, 0.1), 16);
  const l2 = ease(f, at(scene, 1, 0.1), 16);
  const l3 = ease(f, at(scene, 1, 0.55), 16);
  const qr = ease(f, at(scene, 2, 0.1), 14);
  const ap = ease(f, at(scene, 3, 0.1), 12);
  return (
    <>
      <Stage>
        <Fig v={v} id="len" clip={Z_CLIP} pqr={1} ext={0.5}>
          {/* AP */}
          <Seg a={a} b={t27} color={C.ink} w={6} p={l1} />
          <Seg a={t27} b={p} color={C.ink} w={6} p={l1} />
          <Seg a={a} b={p} color={C.primary} w={10 + ap * 4} p={l1} />
          <RightMark at={t27} toward={p} along={a} o={l1} />
          {/* AQ */}
          <Seg a={t14} b={q} color={C.ink} w={6} p={l2} />
          <Seg a={a} b={q} color={BLU} w={9} p={l2} />
          <RightMark at={t14} toward={q} along={a} o={l2} />
          {/* AR */}
          <Seg a={t6} b={rMid} color={C.ink} w={6} p={l3} />
          <Seg a={a} b={r} color={PNK} w={9} p={l3} />
          <RightMark at={t6} toward={rMid} along={a} o={l3} />
          <Seg a={r} b={q} color={C.violet} w={5 + qr * 9} />
        </Fig>
        <Lbl p={[(a[0] + t27[0]) / 2 + 190, a[1] - 40]} text="27" size={50} o={l1} />
        <Lbl p={[t27[0] + 46, (p[1] + t27[1]) / 2]} text="18" size={50} o={l1} />
        <Lbl p={[(a[0] + t14[0]) / 2 - 20, a[1] + 46]} text="14" size={46} color={BLU} o={l2} />
        <Lbl p={[t14[0] + 44, (t14[1] + q[1]) / 2]} text="21" size={46} color={BLU} o={l2} />
        <Lbl p={[(a[0] + t6[0]) / 2, a[1] - 40]} text="6" size={46} color={PNK} o={l3} />
        <Lbl p={[t6[0] - 40, (t6[1] + r[1]) / 2]} text="9" size={46} color={PNK} o={l3} />
      </Stage>
      <Eq y={140} start={at(scene, 0, 0.35)} out={at(scene, 1, 0.1)} size={50} tex={'27^2 + 18^2 = 1053 = 81 \\times 13'} />
      <Eq y={140} start={at(scene, 1, 0.15)} out={at(scene, 1, 0.5)} size={50} tex={'14^2 + 21^2 = 637 = 49 \\times 13'} />
      <Eq y={140} start={at(scene, 1, 0.6)} out={at(scene, 3, 0.0)} size={50} tex={'6^2 + 9^2 = 117 = 9 \\times 13'} />
      <Eq y={270} start={at(scene, 0, 0.7)} out={at(scene, 3, 0.0)} size={54} color={C.primary} tex={'AP = 9\\sqrt{13}'} />
      <Eq y={355} start={at(scene, 1, 0.45)} out={at(scene, 3, 0.0)} size={54} color={BLU} tex={'AQ = 7\\sqrt{13}'} />
      <Eq y={440} start={at(scene, 1, 0.85)} out={at(scene, 3, 0.0)} size={54} color={PNK} tex={'AR = 3\\sqrt{13}'} />
      <Eq y={540} start={at(scene, 2, 0.2)} out={at(scene, 3, 0.0)} size={54} color={C.violet} tex={'QR = 7\\sqrt{13} + 3\\sqrt{13} = 10\\sqrt{13}'} />
      <Eq y={150} start={at(scene, 3, 0.15)} size={58} tex={'\\dfrac{1}{2} \\times 10\\sqrt{13} \\times 9\\sqrt{13}'} />
      <Eq y={300} start={at(scene, 4, 0.1)} size={62} color={C.green} tex={'= 45 \\times 13 = 585'} />
      <Card x={900} y={470} w={880} color={C.primary} start={at(scene, 5, 0.25)} size={46}>
        Four pieces: always works
      </Card>
      <Card x={900} y={630} w={880} color={C.violet} start={at(scene, 5, 0.5)} size={46}>
        Base × height: spot the right angle
      </Card>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(VZ);
  const [a, b, c, p, q, r] = [A, B, Cc, P, Q, R].map(m) as Pt[];
  void b; void c;
  const hlA = pulse(f, at(scene, 0, 0.1), at(scene, 0, 0.95)) + ease(f, at(scene, 0, 0.1), 10) * (1 - ease(f, at(scene, 1, 0.0), 10)) * 0.0;
  const box = ease(f, at(scene, 4, 0.15), 18);
  const dims = ease(f, at(scene, 4, 0.55), 10);
  const left = r[0];
  const right = p[0];
  const top = p[1];
  const bot = q[1];
  void a;
  return (
    <>
      <Stage>
        <Fig v={VZ} id="traps" clip={[1000, 860]} pqrO={1 - hlA * 0.6} ext={0.5}>
          <Poly pts={[A, B, Cc].map(m)} color={C.primary} width={16} opacity={hlA} />
          {box > 0 && <rect x={left} y={top} width={(right - left) * box} height={bot - top} fill="none" stroke={C.ink} strokeWidth={6} strokeDasharray="16 12" />}
        </Fig>
        <g opacity={dims}>
          <line x1={left} y1={470} x2={right} y2={470} stroke={C.red} strokeWidth={6} />
          <line x1={left} y1={455} x2={left} y2={485} stroke={C.red} strokeWidth={6} />
          <line x1={right} y1={455} x2={right} y2={485} stroke={C.red} strokeWidth={6} />
          <line x1={right + 30} y1={top} x2={right + 30} y2={bot} stroke={C.red} strokeWidth={6} />
          <line x1={right + 15} y1={top} x2={right + 45} y2={top} stroke={C.red} strokeWidth={6} />
          <line x1={right + 15} y1={bot} x2={right + 45} y2={bot} stroke={C.red} strokeWidth={6} />
        </g>
         <Lbl p={[(left + right) / 2 - 80, 520]} text="6 + 27 = 33" color={C.red} size={44} o={dims} />
         <Lbl p={[right + 72, (top + bot) / 2]} text="18 + 21 = 39" color={C.red} size={44} o={dims} rot={-90} />
      </Stage>
      <ChoiceRow
        x={900}
        y={130}
        size={40}
        start={() => 0}
        marks={[{ wrong: at(scene, 0, 0.8) }, { wrong: at(scene, 1, 0.8) }, {}, { wrong: at(scene, 2, 0.8) }, { wrong: at(scene, 5, 0.7) }]}
      />
      <Card x={920} y={260} w={900} start={at(scene, 0, 0.1)} out={at(scene, 1, 0.0)}>
        <b>A 126</b> is the area of ABC itself: the <b>wrong triangle</b>.
      </Card>
      <Card x={920} y={260} w={900} start={at(scene, 1, 0.1)} out={at(scene, 2, 0.0)}>
        <b>B 252</b> = 21 × 12 with <b>no ÷ 2</b>: two copies of ABC.
      </Card>
      <Eq y={450} start={at(scene, 1, 0.5)} out={at(scene, 2, 0.0)} size={54} tex={'21 \\times 12 = 252 = 2 \\times 126'} />
      <Card x={920} y={260} w={900} start={at(scene, 2, 0.1)} out={at(scene, 3, 0.0)}>
        <b>D 1170</b> is the total <b>before halving</b>.
      </Card>
      <Eq y={390} start={at(scene, 2, 0.4)} out={at(scene, 3, 0.0)} size={54} tex={'252 + 360 + 441 + 117 = 1170'} />
      <Eq y={490} start={at(scene, 2, 0.7)} out={at(scene, 3, 0.0)} size={58} color={C.red} tex={'1170 = 2 \\times 585'} />
      <Card x={920} y={260} w={900} start={at(scene, 3, 0.1)} out={at(scene, 4, 0.0)}>
        <b>E 1365</b> is <b>too big</b> to fit.
      </Card>
      <Eq y={260} start={at(scene, 4, 0.55)} size={54} tex={'6 + 27 = 33,\\ 18 + 21 = 39'} />
      <Eq y={400} start={at(scene, 5, 0.1)} size={62} color={C.red} tex={'33 \\times 39 = 1287 < 1365'} />
      <div style={{ position: 'absolute', left: 920, top: 520, fontSize: 52, fontWeight: 900, color: C.red, ...fadeUp(f, at(scene, 5, 0.5)) }}>The whole box is smaller than E.</div>
    </>
  );
};

// --- variant ---
const VA: Pt = [0, 0];
const VB: Pt = [6, 8];
const VC: Pt = [21, 0];
const VH: Pt = [6, 0];
const VarFig: React.FC<{ o?: number; children?: React.ReactNode }> = ({ o = 1, children }) => {
  const m = mk(VV);
  const [a, b, c] = [VA, VB, VC].map(m) as Pt[];
  return (
    <>
      <Poly pts={[a, b, c]} color={C.primary} width={6} fill={C.primary} fillOpacity={0.22} progress={o} />
      {children}
      <Lbl p={[a[0] - 34, a[1] + 38]} text="A" o={o} />
      <Lbl p={[b[0] - 6, b[1] - 44]} text="B" o={o} />
      <Lbl p={[c[0] + 36, c[1] + 36]} text="C" o={o} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(VV);
  const [a, b, c] = [VA, VB, VC].map(m) as Pt[];
  return (
    <>
      <Stage>
        <VarFig o={ease(f, 4, 24)}>
          <Lbl p={away(a, b, c, 40)} text="10" o={ease(f, at(scene, 0, 0.3), 10)} />
          <Lbl p={away(b, c, a, 40)} text="17" o={ease(f, at(scene, 0, 0.45), 10)} />
          <Lbl p={away(c, a, b, 60)} text="21" o={ease(f, at(scene, 0, 0.6), 10)} />
        </VarFig>
      </Stage>
      <Card x={900} y={170} w={940} color={C.violet} start={at(scene, 0, 0.1)} size={52}>
        Sides <b>10, 17, 21</b>.<br />
        Area of the excircle-center triangle = ?
      </Card>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(VV);
  const [a, b, c] = [VA, VB, VC].map(m) as Pt[];
  return (
    <>
      <Stage>
        <VarFig>
          <Lbl p={away(a, b, c, 40)} text="10" />
          <Lbl p={away(b, c, a, 40)} text="17" />
          <Lbl p={away(c, a, b, 60)} text="21" />
        </VarFig>
      </Stage>
      <Text x={1360} y={110} w={900} size={52} weight={900} align="center" style={fadeUp(f, 4)}>
        Excircle-center triangle: area?
      </Text>
      <Countdown scene={scene} seconds={5} x={1360} y={540} tick={TICK} />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(VV);
  const [a, b, c, h] = [VA, VB, VC, VH].map(m) as Pt[];
  const hp = ease(f, at(scene, 0, 0.1), 16);
  const l1 = ease(f, at(scene, 0, 0.35), 10);
  const l1b = ease(f, at(scene, 0, 0.6), 10);
  const sides = ease(f, at(scene, 3, 0.1), 10);
  return (
    <>
      <Stage>
        <VarFig>
          <Seg a={b} b={h} color={C.ink} w={8} p={hp} />
          <RightMark at={h} toward={b} along={c} o={hp} s={26} />
          <Lbl p={away(a, b, c, 40)} text="10" />
          <Lbl p={away(b, c, a, 40)} text="17" />
          <Lbl p={[(a[0] + h[0]) / 2, a[1] + 44]} text="6" o={l1} size={50} />
          <Lbl p={[(h[0] + c[0]) / 2, a[1] + 44]} text="15" o={l1b} size={50} />
          <Lbl p={[h[0] + 46, (b[1] + h[1]) / 2]} text="8" o={l1} size={50} />
          <Lbl p={[(a[0] + c[0]) / 2, a[1] + 100]} text="21" size={48} />
          {/* radii by side */}
          <Lbl p={away(a, b, c, 120)} text="r = 6" color={PNK} o={sides} size={46} />
          <Lbl p={away(b, c, a, 120)} text="r = 12" color={ORG} o={sides} size={46} />
          <Lbl p={[(a[0] + c[0]) / 2, a[1] + 160]} text="r = 28" color={BLU} o={sides} size={46} />
        </VarFig>
      </Stage>
      <div style={{ position: 'absolute', left: 900, top: 130, display: 'flex', gap: 22, ...fadeUp(f, at(scene, 0, 0.7)) }}>
        <div style={{ background: C.card, border: `4px solid ${ORG}`, borderRadius: 16, padding: '6px 20px', fontSize: 40, fontWeight: 900 }}>6-8-10 ✓</div>
        <div style={{ background: C.card, border: `4px solid ${C.violet}`, borderRadius: 16, padding: '6px 20px', fontSize: 40, fontWeight: 900 }}>8-15-17 ✓</div>
      </div>
      <Eq y={225} start={at(scene, 1, 0.1)} size={62} tex={'\\dfrac{21 \\times 8}{2} = 84'} />
      <Eq y={382} start={at(scene, 1, 0.55)} size={56} tex={'2 \\times 84 = 168'} />
      <Eq y={466} start={at(scene, 2, 0.1)} size={32} tex={`17+21-${cl(PNK, '10')}=28,\\ 10+21-${cl(ORG, '17')}=14,\\ 10+17-${cl(BLU, '21')}=6`} />
      <Eq y={520} start={at(scene, 3, 0.1)} size={44} tex={'\\dfrac{168}{28} = 6,\\ \\dfrac{168}{14} = 12,\\ \\dfrac{168}{6} = 28'} />
      <Eq y={640} start={at(scene, 4, 0.1)} size={46} tex={'168 + 60 + 204 + 588'} />
      <Eq y={712} start={at(scene, 5, 0.05)} size={46} tex={'= 1020'} />
      <Eq y={700} x={1200} start={at(scene, 5, 0.6)} size={50} color={C.green} tex={'\\dfrac{1020}{2} = 510'} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(VZ);
  const [p, q, r] = [P, Q, R].map(m) as Pt[];
  const spP = SP_P(m);
  const spQ = SP_Q(m);
  const spR = SP_R(m);
  const out = 1 - ease(f, at(scene, 2, 0.05), 10);
  return (
    <>
      <div style={{ opacity: out }}>
        <Stage>
          <Fig v={VZ} id="recap" clip={Z_CLIP} ext={0.5}>
            <Tri m={m} pts={[P, B, Cc]} color={ORG} o={1} />
            <Tri m={m} pts={[Q, Cc, A]} color={BLU} o={1} />
            <Tri m={m} pts={[R, A, B]} color={PNK} o={1} />
            <Poly pts={[p, q, r]} color={C.violet} width={8} />
            <Seg a={spP[0]} b={spP[1]} color={ORG} w={8} />
            <Seg a={spQ[0]} b={spQ[1]} color={BLU} w={8} />
            <Seg a={spR[0]} b={spR[1]} color={PNK} w={8} />
          </Fig>
        </Stage>
        <Card x={920} y={200} w={900} color={C.primary} start={at(scene, 0, 0.15)} size={52}>
          Excircle triangle =<br />
          <b>small triangle + 3 flaps</b>
        </Card>
        <Card x={920} y={470} w={900} color={C.violet} start={at(scene, 1, 0.15)} size={50}>
          Each flap: <b>base</b> = a side,<br />
          <b>height</b> = that excircle's radius
        </Card>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-area': SolArea,
  'sol1-pieces': SolPieces,
  'sol1-radius': SolRadius,
  'sol1-total': SolTotal,
  'sol2-right': SolRight,
  'sol2-tangent': SolTangent,
  'sol2-length': SolLength,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the question as a hook, no answer, no choices.
export const Thumb: React.FC = () => {
  const v: V = { k: 10, x: 310, y: 400 };
  const m = mk(v);
  const [p, q, r] = [P, Q, R].map(m) as Pt[];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['4 Copies', <span key="m">or <span style={{ color: C.red }}>More?</span></span>]}>
      <svg viewBox="150 30 800 800" style={{ width: '100%', height: '100%' }}>
        <Fig v={v} id="thumb" clip={[1000, 900]} circ={[1, 1, 1]} letters={0} cen={0}>
          <Poly pts={[p, q, r]} color={C.violet} width={11} />
        </Fig>
        {[0, 1, 2, 3].map((i) => (
          <Ghost key={i} x={800} y={170 + i * 150} k={6} p={1} />
        ))}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
