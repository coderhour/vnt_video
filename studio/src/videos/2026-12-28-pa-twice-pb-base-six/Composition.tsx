import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-pa-twice-pb-base-six';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths coordinates, y up) ----------
// B(0,0), A(-6,0); P(θ) = (2 + 4cos θ, 4 sin θ) always has PA = 2·PB. D(-2,0), E(6,0), centre M(2,0), radius 4.
// Variant: A(-24,0), B(0,0), PA = 5·PB: D(-4,0), E(6,0), centre (1,0), radius 5.
type V = (p: Pt) => Pt;
const mk = (ox: number, oy: number, k: number): V => (p) => [ox + p[0] * k, oy - p[1] * k];
const rad = (d: number) => (d * Math.PI) / 180;
const pm = (th: number): Pt => [2 + 4 * Math.cos(rad(th)), 4 * Math.sin(rad(th))];
const pv = (th: number): Pt => [1 + 5 * Math.cos(rad(th)), 5 * Math.sin(rad(th))];
const mA: Pt = [-6, 0];
const mB: Pt = [0, 0];
const mD: Pt = [-2, 0];
const mE: Pt = [6, 0];
const mM: Pt = [2, 0];

const ORANGE = '#f5731a';
const PAC = C.violet;
const PBC = C.blue;
const GREEN = C.primary;
const TEAL = '#14b8a6';
const WATER = '#e6f1fb';

const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const mid = (a: Pt, b: Pt): Pt => lerp(a, b, 0.5);
const sh = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];
const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));
const foot = (p: Pt, a: Pt, b: Pt): Pt => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
  return [a[0] + dx * t, a[1] + dy * t];
};

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws if it is not said. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};

// ---------- drawing helpers (pixels, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 8, o = 1, dash, p = 1 }) => {
  if (o <= 0 || p <= 0) return null;
  const e = lerp(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.ink, r = 10, o = 1 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} stroke={C.bg} strokeWidth={3} />;

const Tri: React.FC<{ pts: Pt[]; color: string; o?: number; dx?: number; dy?: number }> = ({ pts, color, o = 0.2, dx = 0, dy = 0 }) =>
  o <= 0 ? null : <path d={`M ${pts.map((p) => `${p[0] + dx} ${p[1] + dy}`).join(' L ')} Z`} fill={color} opacity={o} stroke={color} strokeWidth={4} strokeOpacity={Math.min(1, o * 3)} strokeLinejoin="round" />;

/** Bracket `d` px below the points a, b (same y), label under it. */
const Brk: React.FC<{ a: Pt; b: Pt; d: number; text: string; color?: string; o?: number; size?: number }> = ({ a, b, d, text, color = C.ink, o = 1, size = 48 }) => {
  if (o <= 0) return null;
  const y = a[1] + d;
  return (
    <g opacity={o}>
      <path d={`M ${a[0]} ${y - 12} L ${a[0]} ${y} L ${b[0]} ${y} L ${b[0]} ${y - 12}`} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      <Lbl p={[(a[0] + b[0]) / 2, y + 34]} text={text} color={color} size={size} />
    </g>
  );
};

const RM: React.FC<{ at: Pt; toward: Pt; along: Pt; o?: number; s?: number }> = ({ at: t, toward, along, o = 1, s = 24 }) => {
  if (o <= 0) return null;
  const n = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const d1 = n(t, toward);
  const d2 = n(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

const arcPath = (v: Pt, a: Pt, b: Pt, r: number) => {
  const a1 = Math.atan2(a[1] - v[1], a[0] - v[0]);
  const a2 = Math.atan2(b[1] - v[1], b[0] - v[0]);
  const p1: Pt = [v[0] + r * Math.cos(a1), v[1] + r * Math.sin(a1)];
  const p2: Pt = [v[0] + r * Math.cos(a2), v[1] + r * Math.sin(a2)];
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return { p1, p2, sweep: d > 0 ? 1 : 0 };
};
const Arc: React.FC<{ v: Pt; a: Pt; b: Pt; r?: number; color: string; o?: number }> = ({ v, a, b, r = 60, color, o = 1 }) => {
  if (o <= 0) return null;
  const { p1, p2, sweep } = arcPath(v, a, b, r);
  return <path d={`M ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${sweep} ${p2[0]} ${p2[1]}`} fill="none" stroke={color} strokeWidth={6} opacity={o} />;
};
const Wedge: React.FC<{ v: Pt; a: Pt; b: Pt; r?: number; color: string; o?: number }> = ({ v, a, b, r = 110, color, o = 0.25 }) => {
  if (o <= 0) return null;
  const { p1, p2, sweep } = arcPath(v, a, b, r);
  return <path d={`M ${v[0]} ${v[1]} L ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${sweep} ${p2[0]} ${p2[1]} Z`} fill={color} opacity={o} />;
};

const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o?: number }> = ({ p, q, n, color, o = 1 }) => {
  if (o <= 0) return null;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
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

const Lighthouse: React.FC<{ p: Pt; o?: number; s?: number }> = ({ p, o = 1, s = 0.7 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`} opacity={o}>
      <path d="M -16 0 L -10 -70 L 10 -70 L 16 0 Z" fill="#fff" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      <path d="M -13.5 -24 L -12 -42 L 12 -42 L 13.5 -24 Z" fill={C.red} />
      <rect x={-12} y={-90} width={24} height={20} rx={3} fill={C.amber} stroke={C.ink} strokeWidth={5} />
      <path d="M -17 -90 L 0 -106 L 17 -90 Z" fill={C.ink} />
    </g>
  );

const Boat: React.FC<{ p: Pt; o?: number }> = ({ p, o = 1 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${p[0]} ${p[1]})`} opacity={o}>
      <path d="M 0 -6 L 0 -52 L 26 -14 Z" fill={PAC} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -30 -6 L 30 -6 L 18 16 L -18 16 Z" fill="#fff" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );


/** Circle trail drawn from angle th0 (maths, counter-clockwise) by a fraction `sw` of a full turn. */
const Trail: React.FC<{ c: Pt; r: number; th0: number; sw: number; color?: string; w?: number; o?: number; lower?: boolean }> = ({ c, r, th0, sw, color = GREEN, w = 7, o = 1, lower = true }) => {
  if (sw <= 0) return null;
  const n = Math.max(2, Math.ceil(sw * 90));
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const a = rad(th0 + (360 * sw * i) / n);
    return `${c[0] + r * Math.cos(a)} ${c[1] - r * Math.sin(a)}`;
  });
  const d = `M ${pts.join(' L ')}`;
  const id = `tr${Math.round(c[0])}-${Math.round(c[1])}-${r}`;
  // Upper half solid, lower half faint and cropped above the captions.
  return (
    <>
      <clipPath id={`${id}u`}><rect x={0} y={0} width={1920} height={c[1]} /></clipPath>
      <clipPath id={`${id}d`}><rect x={0} y={c[1]} width={1920} height={850 - c[1]} /></clipPath>
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} clipPath={`url(#${id}u)`} />
      {lower && <path d={d} fill="none" stroke={color} strokeWidth={w - 2} strokeLinecap="round" strokeLinejoin="round" opacity={0.22 * o} clipPath={`url(#${id}d)`} />}
    </>
  );
};

/** Line AB: faint extension, bold AB. */
const Axis: React.FC<{ v: V; bold?: boolean; a?: Pt; b?: Pt; lo?: number; end?: number }> = ({ v, bold = true, a = mA, b = mB, lo = -7, end = 7 }) => (
  <>
    <Seg a={v([lo, 0])} b={v([end, 0])} color={C.muted} w={5} o={0.45} />
    {bold && <Seg a={v(a)} b={v(b)} color={C.ink} w={10} />}
  </>
);

// ---------- HTML helpers ----------
/** End of a row ("= 12") that appears later than the row, on the spoken number; its width is reserved from the start. */
type Rest = { tex: string; start: number };
const RestTex: React.FC<{ rest?: Rest; size: number; color: string }> = ({ rest, size, color }) => {
  const f = useCurrentFrame();
  return rest ? (
    <span style={{ opacity: ease(f, rest.start, 8), marginLeft: size * 0.28 }}>
      <Tex tex={rest.tex} size={size} color={color} />
    </span>
  ) : null;
};

const Eq: React.FC<{ rest?: Rest; y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; center?: boolean }> = ({ rest, y, tex, start, x = 60, size = 52, color = C.ink, out, center }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o, transform: `${s.transform}${center ? ' translateX(-50%)' : ''}` }}>
      <Tex tex={tex} size={size} color={color} />
      <RestTex rest={rest} size={size} color={color} />
    </div>
  );
};

/** Equation rows in a window of `win` rows: when a later row starts, the older ones scroll up and fade. */
const Rows: React.FC<{ rows: { tex: string; rest?: Rest; start: number; color?: string; strong?: boolean }[]; x?: number; y0?: number; dy?: number; win?: number; size?: number }> = ({ rows, x = 980, y0 = 130, dy = 112, win = 5, size = 52 }) => {
  const f = useCurrentFrame();
  const shift = rows.reduce((s, r, j) => (j >= win ? s + ease(f, r.start, 10) : s), 0);
  return (
    <>
      {rows.map((r, i) => {
        const s = fadeUp(f, r.start);
        const idx = i - shift;
        const o = (s.opacity as number) * Math.min(1, Math.max(0, idx + 1));
        if (o <= 0) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y0 + idx * dy, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${((s.transform as string).match(/-?[\d.]+/) ?? ['0'])[0]}px)` }}>
            <Tex tex={r.tex} size={r.strong ? size + 6 : size} color={r.color ?? C.ink} />
            <RestTex rest={r.rest} size={r.strong ? size + 6 : size} color={r.color ?? C.ink} />
          </div>
        );
      })}
    </>
  );
};

const Badge: React.FC<{ x: number; y: number; text: string; start: number }> = ({ x, y, text, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {p > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, background: C.green, color: '#fff', borderRadius: 999, padding: '12px 36px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', opacity: p, transform: `scale(${0.7 + 0.3 * p})`, transformOrigin: 'left center', boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {text}
        </div>
      )}
    </>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, color, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, border: color ? `6px solid ${color}` : undefined, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', boxSizing: 'border-box', padding: '12px 28px', display: 'flex', alignItems: 'center', fontSize: 44, fontWeight: 800, ...s }}>
      {children}
    </div>
  );
};

const VALUES = [6, 12, 16, 18, 24];
/** Round answer chips A–E. `lit(i)` 0..1 neutral highlight, `green` = index lit green from `greenAt`. */
const ChoiceRow: React.FC<{ x: number; y: number; lit?: (i: number) => number; greenAt?: number; show?: number; size?: number }> = ({ x, y, lit = () => 0, greenAt, show = 1, size = 1 }) => {
  const f = useCurrentFrame();
  const g = greenAt === undefined ? 0 : ease(f, greenAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 * size, opacity: show }}>
      {VALUES.map((v, i) => {
        const l = lit(i);
        const isC = i === 1;
        const gg = isC ? g : 0;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 * size, background: gg > 0 ? C.green : C.card, color: gg > 0 ? '#fff' : C.ink, borderRadius: 999, padding: `${8 * size}px ${24 * size}px ${8 * size}px ${10 * size}px`, fontSize: 48 * size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', border: `5px solid ${l > 0.01 ? C.violet : 'transparent'}`, transform: `scale(${1 + 0.08 * l})` }}>
            <span style={{ width: 62 * size, height: 62 * size, borderRadius: '50%', background: gg > 0 ? '#fff' : C.violetSoft, color: gg > 0 ? C.green : C.violet, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38 * size }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the main figure (full width, 80 px per unit) ----------
const VF = mk(960, 650, 80);
const VP = mk(480, 650, 68); // beside the algebra panel
const VS = mk(700, 650, 80); // sol1-setup

const Tag: React.FC<{ v: V; p: Pt; text: string; dx?: number; dy?: number; color?: string; o?: number; size?: number }> = ({ v, p, text, dx = 0, dy = 0, color = C.ink, o = 1, size = 48 }) => {
  const q = v(p);
  return <Lbl p={[q[0] + dx, q[1] + dy]} text={text} color={color} o={o} size={size} />;
};

/** A, B on the line (labels above), P with its lines PA (purple) and PB (blue). */
const Tri3: React.FC<{ v: V; P: Pt; fill?: number; la?: number; lb?: number; labels?: boolean; pLabel?: boolean; pdx?: number; pdy?: number }> = ({ v, P, fill = 0, la = 1, lb = 1, labels = true, pLabel = true, pdx = 34, pdy = -30 }) => {
  const [pa, pb, pp] = [v(mA), v(mB), v(P)];
  return (
    <>
      <Tri pts={[pa, pb, pp]} color={GREEN} o={0.14 * fill} />
      <Seg a={pp} b={pa} color={PAC} w={la > 1 ? 12 : 8} o={0.6 + 0.4 * Math.min(1, la)} />
      <Seg a={pp} b={pb} color={PBC} w={lb > 1 ? 12 : 8} o={0.6 + 0.4 * Math.min(1, lb)} />
      <Dot p={pa} />
      <Dot p={pb} />
      <Dot p={pp} color={C.ink} r={12} />
      {labels && <Lbl p={sh(pa, -4, -44)} text="A" />}
      {labels && <Lbl p={sh(pb, 28, -40)} text="B" />}
      {pLabel && <Lbl p={sh(pp, pdx, pdy)} text="P" />}
    </>
  );
};

// ================= scenes =================

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const th = 130 + 15 * ease(f, 0, at(scene, 1, 0.5));
  const P = VF(pm(th));
  const pa = VF(mA);
  const pb = VF(mB);
  const t1 = at(scene, 1, 0);
  const pl = ease(f, 10, 12) * (1 - ease(f, t1, 10));
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: 150, width: 1620, height: 640, borderRadius: 40, background: WATER }} />
      <Stage>
        <Axis v={VF} bold={false} />
        <Seg a={VF(mA)} b={VF(mB)} color={C.ink} w={10} />
        <Tri pts={[pa, pb, P]} color={GREEN} o={0.2 * ease(f, t1, 14)} />
        <Seg a={P} b={pa} color={PAC} w={8 + 5 * pulse(f, 4, 60)} />
        <Seg a={P} b={pb} color={PBC} w={8 + 5 * pulse(f, 4, 60)} />
        <Lighthouse p={pa} s={0.9} />
        <Lighthouse p={pb} s={0.9} />
        <Lbl p={sh(pa, 0, 48)} text="A" />
        <Lbl p={sh(pb, 0, 48)} text="B" />
        <Boat p={P} />
        <Lbl p={sh(mid(P, pa), -10, -44)} text="2×" color={PAC} size={64} o={pl} />
        <Lbl p={sh(mid(P, pb), 95, -30)} text="1×" color={PBC} size={64} o={pl} />
      </Stage>
      <Eq x={1260} y={190} start={t1 + 4} tex={'\\text{area} = \\,?'} size={64} center />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const v = mk(1640, 640, 44);
  const hl = (a: number, b: number) => pulse(f, a, b);
  const rowStyle = (o: number, top: number) => ({ position: 'absolute' as const, left: 14, right: 14, top, borderRadius: 16, padding: '4px 14px', whiteSpace: 'nowrap' as const, background: `rgba(245, 158, 11, ${0.2 * o})` });
  const P = v(pm(130));
  const pa = v(mA);
  const pb = v(mB);
  const hAB = hl(t(0, 0.4), t(1, 0.0));
  const hAx = hl(t(1, 0.05), t(1, 0.45));
  const hR = hl(t(1, 0.05), t(2, 0.0));
  const hQ = hl(t(2, 0.05), t(3, 0.0));
  const lit = (i: number) => pulse(f, t(3, 0.1 + i * 0.16), t(3, 0.26 + i * 0.16));
  return (
    <>
      <Stage>
        <Axis v={v} bold={false} lo={-6.5} end={5} />
        <Seg a={pa} b={pb} color={C.ink} w={8} />
        <Seg a={v([-6.5, 0])} b={v([5, 0])} color={ORANGE} w={10} o={hAx} />
        <Lbl p={[1560, 790]} text="P not on this line" color={ORANGE} o={hAx} />
        <Tri pts={[pa, pb, P]} color={GREEN} o={0.18 * ease(f, t(2, 0.2), 14)} />
        <Seg a={P} b={pa} color={PAC} w={7 + 4 * hR} o={0.5 + 0.5 * ease(f, t(1, 0.1), 10)} />
        <Seg a={P} b={pb} color={PBC} w={7 + 4 * hR} o={0.5 + 0.5 * ease(f, t(1, 0.1), 10)} />
        <Dot p={pa} />
        <Dot p={pb} />
        <Dot p={P} r={11} />
        <Lbl p={sh(pa, -6, -34)} text="A" />
        <Lbl p={sh(pb, 28, -30)} text="B" />
        <Lbl p={sh(P, 28, -28)} text="P" />
        <Brk a={pa} b={pb} d={26} text="6" o={ease(f, t(0, 0.4), 10)} />
      </Stage>
      <Card x={40} y={130} w={1290} h={410} start={-30}>
        <div style={{ width: '100%', position: 'relative', height: '100%' }}>
          <div style={{ ...rowStyle(hAB, 4) }}>
            <Tex tex={'\\text{Points }A\\text{ and }B\\text{ are }6\\text{ apart.}'} size={50} />
          </div>
          <div style={{ ...rowStyle(hR, 120) }}>
            <Tex tex={'\\text{Point }P\\text{ is not on line }AB\\text{, and }PA = 2\\cdot PB'} size={50} />
          </div>
          <div style={{ ...rowStyle(hQ, 250) }}>
            <Tex tex={'\\text{Largest possible area of }\\triangle PAB\\text{ ?}'} size={50} />
          </div>
        </div>
      </Card>
      <ChoiceRow x={40} y={620} lit={lit} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const a = t(1, 0.15);
  const b = t(1, 0.8);
  const th = 130 + 14 * ease(f, a, (b - a) * 0.5) - 14 * ease(f, a + (b - a) * 0.5, (b - a) * 0.5);
  const pa = VF(mA);
  const pb = VF(mB);
  const P = VF(pm(th));
  const F: Pt = [P[0], pa[1]];
  return (
    <>
      <Stage>
        <Axis v={VF} />
        <Tri pts={[pa, pb, P]} color={GREEN} o={0.16} />
        <Seg a={P} b={pa} color={PAC} w={7} o={0.7} />
        <Seg a={P} b={pb} color={PBC} w={7} o={0.7} />
        <Seg a={P} b={F} color={ORANGE} w={8} dash="14 10" o={ease(f, t(0, 0.35), 10)} />
        <Dot p={pa} />
        <Dot p={pb} />
        <Dot p={P} r={12} />
        <Lbl p={sh(pa, -4, -44)} text="A" />
        <Lbl p={sh(pb, 28, -40)} text="B" />
        <Lbl p={sh(P, 34, -30)} text="P" />
        <Lbl p={[P[0] - 105, P[1] + 0.74 * (F[1] - P[1])]} text="height" color={ORANGE} o={ease(f, t(0, 0.35), 10) * (1 - ease(f, t(1, 0), 8))} />
        <Lbl p={[P[0] - 114, P[1] + 0.74 * (F[1] - P[1])]} text="how far?" color={ORANGE} o={ease(f, t(1, 0.05), 10)} />
        <Brk a={pa} b={pb} d={40} text="6" o={ease(f, t(0, 0.1), 10)} />
      </Stage>
      <Eq x={960} y={110} center start={t(0, 0.5)} size={56} tex={'\\text{area} = \\dfrac12 \\cdot 6 \\cdot \\text{height}'} />
    </>
  );
};

const makePause = (prompt: string): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const v = mk(400, 626, 52);
  const P = v(pm(130));
  const A = v(mA);
  const B = v(mB);
  return (
    <>
      <Stage>
        <Seg a={A} b={B} color={C.ink} w={9} />
        <Tri pts={[A, B, P]} color={GREEN} o={0.16} />
        <Seg a={P} b={A} color={PAC} w={8} />
        <Seg a={P} b={B} color={PBC} w={8} />
        <Dot p={A} />
        <Dot p={B} />
        <Dot p={P} r={12} />
        <Lbl p={sh(A, -4, -40)} text="A" />
        <Lbl p={sh(B, 28, -36)} text="B" />
        <Lbl p={sh(P, 30, -30)} text="P" />
        <Brk a={A} b={B} d={30} text="6" />
      </Stage>
      <Text x={1560} y={110} w={600} size={52} weight={800} align="center" style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      <Card x={40} y={128} w={1200} h={256} start={0}>
        <div style={{ lineHeight: 1.45 }}>
          <Tex tex={'\\text{Points }A\\text{ and }B\\text{ are }6\\text{ apart.}'} size={50} />
          <br />
          <Tex tex={'\\text{Point }P\\text{ is not on line }AB\\text{, and }PA = 2\\cdot PB'} size={50} />
          <br />
          <Tex tex={'\\text{Largest possible area of }\\triangle PAB\\text{ ?}'} size={50} />
        </div>
      </Card>
      <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
      <ChoiceRow x={40} y={740} size={0.85} />
    </>
  );
};

// ---------- Solution 1 ----------
const Sol1Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const v = VS;
  const P2 = pm(45);
  const [pa, pb, pp] = [v(mA), v(mB), v(P2)];
  const F = v([P2[0], 0]);
  const bump = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t(3, 0.45)) / 70)));
  const sk = mk(1640, 560, 48);
  const P1 = pm(130);
  const sf = sk([P1[0], 0]);
  const o2 = ease(f, t(2, 0.05), 12);
  return (
    <>
      <Stage>
        <Axis v={v} />
        <Tri pts={[pp, pb, F]} color={PBC} o={0.3 * ease(f, t(3, 0.1), 12)} dx={30 * bump} dy={0} />
        <Tri pts={[pp, pa, F]} color={PAC} o={0.18 * ease(f, t(3, 0.1), 12)} dx={-24 * bump} dy={0} />
        <Seg a={pp} b={pa} color={PAC} w={8} />
        <Seg a={pp} b={pb} color={PBC} w={8} />
        <Seg a={pp} b={F} color={ORANGE} w={8} dash="14 10" p={ease(f, t(0, 0.25), 16)} />
        <RM at={F} toward={pb} along={pp} o={ease(f, t(0, 0.6), 8)} />
        <Dot p={pa} />
        <Dot p={pb} />
        <Dot p={pp} r={12} />
        <Dot p={F} r={8} o={ease(f, t(0, 0.5), 8)} />
        <Lbl p={sh(pa, -4, -44)} text="A" />
        <Lbl p={sh(pb, -30, -40)} text="B" />
        <Lbl p={sh(pp, 34, -30)} text="P" />
        <Lbl p={sh(mid(pp, F), 36, 0)} text="h" color={ORANGE} o={ease(f, t(0, 0.6), 8)} />
        <Brk a={pb} b={F} d={40} text="x" color={PBC} o={ease(f, t(1, 0.1), 10)} />
        <Brk a={pa} b={F} d={120} text="6 + x" color={PAC} o={ease(f, t(1, 0.55), 10)} />
        {/* side sketch: P lands before B */}
        <g opacity={o2}>
          <Seg a={sk([-6.5, 0])} b={sk([3, 0])} color={C.muted} w={4} o={0.5} />
          <Seg a={sk(mA)} b={sk(mB)} color={C.ink} w={7} />
          <Seg a={sk(P1)} b={sk(mA)} color={PAC} w={6} />
          <Seg a={sk(P1)} b={sk(mB)} color={PBC} w={6} />
          <Seg a={sk(P1)} b={sf} color={ORANGE} w={6} dash="10 8" />
          <Dot p={sk(mA)} r={8} />
          <Dot p={sk(mB)} r={8} />
          <Dot p={sk(P1)} r={9} />
          <Lbl p={sh(sk(mA), -4, -34)} text="A" />
          <Lbl p={sh(sk(mB), 24, -30)} text="B" />
          <Lbl p={sh(sk(P1), 28, -26)} text="P" />
          <Brk a={sk(mB)} b={sf} d={34} text="x < 0" color={PBC} size={48} />
        </g>
      </Stage>
    </>
  );
};

const Sol1Equation: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const v = VP;
  const P2 = pm(45);
  const [pa, pb, pp] = [v(mA), v(mB), v(P2)];
  const F = v([P2[0], 0]);
  const small = pulse(f, t(0, 0.2), t(1, 0.0)) + 0.35 * ease(f, t(1, 0.0), 10);
  const big = pulse(f, t(1, 0.2), t(2, 0.0)) + 0.2 * ease(f, t(2, 0.0), 10);
  return (
    <>
      <Stage>
        <Axis v={v} lo={-6.4} />
        <Tri pts={[pp, pa, F]} color={PAC} o={0.22 * Math.min(1, big)} />
        <Tri pts={[pp, pb, F]} color={PBC} o={0.34 * Math.min(1, small)} />
        <Seg a={pp} b={pa} color={PAC} w={8} />
        <Seg a={pp} b={pb} color={PBC} w={8} />
        <Seg a={pp} b={F} color={ORANGE} w={8} dash="14 10" />
        <RM at={F} toward={pb} along={pp} s={22} />
        <Dot p={pa} />
        <Dot p={pb} />
        <Dot p={pp} r={12} />
        <Lbl p={sh(pa, -4, -44)} text="A" />
        <Lbl p={sh(pb, -30, -40)} text="B" />
        <Lbl p={sh(pp, 34, -30)} text="P" />
        <Lbl p={sh(mid(pp, F), 36, 0)} text="h" color={ORANGE} />
        <Brk a={pb} b={F} d={40} text="x" color={PBC} />
        <Brk a={pa} b={F} d={120} text="6 + x" color={PAC} />
      </Stage>
      <Rows
        rows={[
          { tex: 'PB^2 = x^2 + h^2', start: t(0, 0.35) },
          { tex: 'PA^2 = (6+x)^2 + h^2', start: t(1, 0.4) },
          { tex: 'PA = 2 \\cdot PB \\;\\Rightarrow\\; PA^2 = 4 \\cdot PB^2', start: t(2, 0.5) },
          { tex: '(6+x)^2 + h^2 = 4x^2 + 4h^2', start: t(3, 0.5) },
          { tex: '(6+x)^2 = 36 + 12x + x^2', start: t(4, 0.15) },
          { tex: '36 + 12x + x^2 + h^2 = 4x^2 + 4h^2', start: t(4, 0.6) },
          { tex: '36 + 12x = 3x^2 + 3h^2', start: t(5, 0.6) },
          { tex: '12 + 4x = x^2 + h^2', start: t(6, 0.6), color: C.ink, strong: true },
        ]}
      />
    </>
  );
};

const Sol1Max: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const v = VP;
  const k = ease(f, t(4, 0.05), t(4, 0.5) - t(4, 0.05));
  const th = 45 + 45 * k;
  const Pm = pm(th);
  const [pa, pb, pp] = [v(mA), v(mB), v(Pm)];
  const F = v([Pm[0], 0]);
  const top = th >= 89.9;
  return (
    <>
      <Stage>
        <Axis v={v} lo={-6.4} end={6.3} />
        <Tri pts={[pa, pb, pp]} color={GREEN} o={0.16 * ease(f, t(6, 0.05), 14)} />
        <Seg a={pp} b={pa} color={PAC} w={8} />
        <Seg a={pp} b={pb} color={PBC} w={8} />
        <Seg a={pp} b={F} color={ORANGE} w={8} dash="14 10" />
        <RM at={F} toward={pb} along={pp} s={22} />
        <Dot p={pa} />
        <Dot p={pb} />
        <Dot p={pp} r={12} />
        <Lbl p={sh(pa, -4, -44)} text="A" />
        <Lbl p={sh(pb, -30, -40)} text="B" />
        <Lbl p={sh(pp, 34, -30)} text="P" />
        <Lbl p={sh(mid(pp, F), 34, 0)} text={top ? '4' : 'h'} color={ORANGE} />
        <Brk a={pb} b={F} d={40} text="x" color={PBC} o={1 - ease(f, t(4, 0.05), 8)} />
        <Brk a={pa} b={F} d={120} text="6 + x" color={PAC} o={1 - ease(f, t(4, 0.05), 8)} />
        <Brk a={pb} b={F} d={40} text="2" color={PBC} o={ease(f, t(4, 0.5), 10)} />
        <Brk a={pa} b={F} d={120} text="6 + 2 = 8" color={PAC} o={ease(f, wf(scene, 5, 'eight'), 10)} />
      </Stage>
      <Rows x={930}
        rows={[
          { tex: 'h^2 = 12 + 4x - x^2', start: t(0, 0.5) },
          { tex: '(x-2)^2 = x^2 - 4x + 4', start: t(1, 0.4) },
          { tex: '4x - x^2 = 4 - (x-2)^2', start: t(1, 0.75) },
          { tex: 'h^2 = 12 + 4 - (x-2)^2', start: t(2, 0.0) },
          { tex: 'h^2 = 16 - (x-2)^2', start: t(2, 0.5) },
          { tex: '(x-2)^2 \\ge 0', start: t(3, 0.05) },
          { tex: 'h^2 \\le 16', start: wf(scene, 3, 'sixteen') },
          { tex: 'h \\le 4', start: wf(scene, 3, 'four'), strong: true },
          { tex: 'PB^2 = 2^2 + 4^2', rest: { tex: '= 4 + 16 = 20', start: wf(scene, 4, 'twenty') }, start: wf(scene, 4, 'p b squared') },
          { tex: 'PA^2 = 8^2 + 4^2', rest: { tex: '= 64 + 16 = 80', start: wf(scene, 5, 'eighty') }, start: wf(scene, 5, 'eight') },
          { tex: '80 = 4 \\cdot 20', start: wf(scene, 5, 'four times') },
          { tex: '\\text{area} = \\dfrac12 \\cdot 6 \\cdot 4', rest: { tex: '= 12', start: wf(scene, 6, 'twelve') }, start: wf(scene, 6, 'half'), strong: true, color: C.green },
        ]}
      />
      <ChoiceRow x={900} y={743} greenAt={wf(scene, 6, 'b')} show={ease(f, wf(scene, 6, 'half'), 10)} />
      <Badge x={1700} y={560} text="B" start={wf(scene, 6, 'b')} />
      <Confetti x={1760} y={620} start={wf(scene, 6, 'b')} seed={3} />
    </>
  );
};

// ---------- Solution 2 ----------
const Sol2Spots: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const v = mk(960, 520, 80);
  const [pa, pb, pd, pe] = [v(mA), v(mB), v(mD), v(mE)];
  const q = v([3.5, 0]);
  const o1 = ease(f, t(1, 0.3), 10);
  const o2 = ease(f, t(2, 0.3), 10);
  const o3 = ease(f, wf(scene, 3, 'eight'), 10);
  return (
    <>
      <Stage>
        <Axis v={v} />
        <Dot p={q} color={ORANGE} r={13} o={ease(f, t(0, 0.2), 8) * (1 - ease(f, t(1, 0.2), 8))} />
        <Lbl p={sh(q, 0, -50)} text="?" color={ORANGE} size={64} o={ease(f, t(0, 0.2), 8) * (1 - ease(f, t(1, 0.2), 8))} />
        <Lbl p={sh(q, 0, 60)} text="just pretending" color={ORANGE} o={ease(f, t(0, 0.5), 8) * (1 - ease(f, t(1, 0.2), 8))} />
        <Dot p={pa} />
        <Dot p={pb} />
        <Lbl p={sh(pa, 0, -44)} text="A" />
        <Lbl p={sh(pb, 28, -44)} text="B" />
        <Dot p={pd} color={GREEN} r={13} o={o1} />
        <Lbl p={sh(pd, 0, -48)} text="D" color={GREEN} o={o1} />
        <Dot p={pe} color={GREEN} r={13} o={o2} />
        <Lbl p={sh(pe, 0, -48)} text="E" color={GREEN} o={o2} />
        <Brk a={pa} b={pd} d={50} text="4" color={PAC} o={o1} />
        <Brk a={pd} b={pb} d={50} text="2" color={PBC} o={o1} />
        <Brk a={pb} b={pe} d={50} text="6" color={PBC} o={o2} />
        <Brk a={pa} b={pe} d={140} text="12" color={PAC} o={o2} />
        <Brk a={pd} b={pe} d={230} text="2 + 6 = 8" color={GREEN} o={o3} />
      </Stage>
      <Eq x={960} y={150} center start={t(1, 0.5)} size={60} tex={'4 = 2 \\cdot 2'} />
      <Eq x={960} y={250} center start={t(2, 0.55)} size={60} tex={'12 = 2 \\cdot 6'} />
    </>
  );
};

const ptS = (v: V) => {
  const P = pm(130);
  return { P, p: v(P) };
};

const Sol2Why: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const v = mk(960, 600, 80);
  const { P, p } = ptS(v);
  const [pa, pb, pd, pe] = [v(mA), v(mB), v(mD), v(mE)];
  const h: Pt = [p[0], pa[1]];
  const d1 = foot(pd, p, pa);
  const d2 = foot(pd, p, pb);
  const u: Pt = [P[0] - mA[0], P[1] - mA[1]];
  const s = (4.5 - P[1]) / u[1];
  const ray = v([P[0] + u[0] * s, 4.5]);
  const o0 = ease(f, t(0, 0.1), 12);
  const o2 = ease(f, t(2, 0.15), 12);
  const o3 = ease(f, t(3, 0.2), 12);
  const o4 = ease(f, t(4, 0.2), 14);
  const o5 = ease(f, t(5, 0.15), 12);
  const o6 = ease(f, wf(scene, 6, 'ninety'), 12);
  return (
    <>
      <Stage>
        <Axis v={v} />
        <Tri pts={[pa, pd, p]} color={PAC} o={0.2 * o0} />
        <Tri pts={[pd, pb, p]} color={PBC} o={0.3 * o0} />
        <Seg a={p} b={pa} color={PAC} w={8} />
        <Seg a={p} b={pb} color={PBC} w={8} />
        <Seg a={p} b={h} color={ORANGE} w={6} dash="12 9" o={o0 * (1 - o2)} />
        <Seg a={p} b={pd} color={GREEN} w={8} p={o0} />
        <Seg a={p} b={ray} color={PAC} w={8} dash="12 9" o={o4} p={o4} />
        <Wedge v={p} a={pb} b={ray} r={120} color={TEAL} o={0.3 * o4} />
        <Seg a={p} b={pe} color={GREEN} w={8} p={o5} />
        {/* heights from D to the sides */}
        <Seg a={pd} b={d1} color={ORANGE} w={6} o={o2} />
        <Seg a={pd} b={d2} color={ORANGE} w={6} o={o2} />
        <RM at={d1} toward={pd} along={p} s={20} o={o2} />
        <RM at={d2} toward={pd} along={p} s={20} o={o2} />
        <Ticks p={pd} q={d1} n={2} color={ORANGE} o={o2} />
        <Ticks p={pd} q={d2} n={2} color={ORANGE} o={o2} />
        <Lbl p={sh(mid(pd, d1), -56, -8)} text="d₁" size={52} color={ORANGE} o={o2} />
        <Lbl p={sh(mid(pd, d2), -2, -50)} text="d₂" size={52} color={ORANGE} o={o2} />
        {/* angle arcs: halves of APB, then halves of the second angle */}
        <Arc v={p} a={pa} b={pd} r={70} color={ORANGE} o={o3} />
        <Arc v={p} a={pd} b={pb} r={70} color={ORANGE} o={o3} />
        <Arc v={p} a={pb} b={pe} r={105} color={TEAL} o={o5} />
        <Arc v={p} a={pe} b={ray} r={105} color={TEAL} o={o5} />
        <RM at={p} toward={pd} along={pe} s={30} o={o6} />
        <Dot p={pa} />
        <Dot p={pb} />
        <Dot p={p} r={12} />
        <Dot p={pd} color={GREEN} r={11} o={o0} />
        <Dot p={pe} color={GREEN} r={11} o={o5} />
        <Lbl p={sh(pa, -4, -44)} text="A" />
        <Lbl p={sh(pb, 30, -40)} text="B" />
        <Lbl p={sh(pd, -6, 40)} text="D" color={GREEN} o={o0} />
        <Lbl p={sh(pe, 0, -44)} text="E" color={GREEN} o={o5} />
        <Lbl p={sh(p, -10, -50)} text="P" />
        <Brk a={pa} b={pd} d={78} text="4" color={PAC} o={o0} />
        <Brk a={pd} b={pb} d={78} text="2" color={PBC} o={o0} />
        <Brk a={pb} b={pe} d={78} text="6" color={PBC} o={o5} />
        <Brk a={pa} b={pe} d={168} text="12" color={PAC} o={o5} />
      </Stage>
      <Eq y={135} start={t(1, 0.2)} tex={'\\text{areas} = 4 : 2 = 2 : 1'} out={t(2, 0.0)} />
      <Eq y={225} start={t(1, 0.62)} tex={'PA : PB = 2 : 1'} out={t(2, 0.0)} />
      <Eq y={140} start={t(2, 0.45)} tex={'\\dfrac12 \\cdot PA \\cdot d_1 = 2 \\cdot \\dfrac12 \\cdot PB \\cdot d_2'} out={t(5, 0.0)} />
      <Eq y={278} start={t(2, 0.8)} tex={'\\Rightarrow\\; d_1 = d_2'} out={t(5, 0.0)} />
      <Eq y={135} start={t(5, 0.5)} tex={'12 : 6 = 2 : 1'} />
      <Eq y={240} start={t(6, 0.45)} tex={'\\dfrac12 \\cdot 180^\\circ'} rest={{ tex: '= 90^\\circ', start: wf(scene, 6, 'ninety') }} color={C.green} />
    </>
  );
};

const Sol2Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const v = mk(800, 500, 70);
  const [pa, pb, pd, pe, pM] = [v(mA), v(mB), v(mD), v(mE), v(mM)];
  const P1 = pm(130);
  const sw = ease(f, t(2, 0.35), t(2, 0.95) - t(2, 0.35));
  const th = 130 + 360 * sw;
  const Pm = pm(th);
  const p = v(Pm);
  const l3 = ease(f, t(3, 0.1), 12);
  const toTop = ease(f, t(3, 0.1), 20);
  const finalP = v(pm(90));
  const pp = f >= t(3, 0.0) ? lerp(v(pm(130 + 360)), finalP, toTop) : p;
  const o0 = ease(f, t(0, 0.05), 12);
  const o1 = ease(f, t(1, 0.1), 12);
  const circOn = ease(f, t(2, 0.35), 1);
  const ab = ease(f, t(3, 0.1), 10);
  const tri = ease(f, t(4, 0.05), 14);
  return (
    <>
      <Stage>
        <Axis v={v} bold={false} />
        <Seg a={pd} b={pe} color={ORANGE} w={11} o={o0} />
        <Trail c={pM} r={280} th0={130} sw={sw} />
        <Tri pts={[pa, pb, finalP]} color={GREEN} o={0.18 * tri} />
        <Seg a={pa} b={pb} color={C.ink} w={9} o={ab} />
        <Seg a={finalP} b={pa} color={PAC} w={8} o={tri} />
        <Seg a={finalP} b={pb} color={PBC} w={8} o={tri} />
        <Seg a={pp} b={pd} color={GREEN} w={7} o={1 - 0.75 * tri} />
        <Seg a={pp} b={pe} color={GREEN} w={7} o={1 - 0.75 * tri} />
        <Seg a={pM} b={pp} color={C.ink} w={5} dash="12 9" o={o1 * (1 - ease(f, t(3, 0.1), 8))} />
        <Seg a={pM} b={finalP} color={ORANGE} w={8} dash="12 9" o={l3} />
        <Ticks p={pd} q={lerp(pd, pM, 0.5)} n={2} color={ORANGE} o={o1} />
        {/* (ticks sit a quarter along DM so they never land on B) */}
        <Ticks p={pM} q={pe} n={2} color={ORANGE} o={o1} />
        <Ticks p={pM} q={pp} n={2} color={ORANGE} o={o1 * (1 - ease(f, t(3, 0.1), 8))} />
        <RM at={pp} toward={pd} along={pe} s={26} o={o0 * (1 - toTop)} />
        <Dot p={pa} o={ab} />
        <Dot p={pb} o={ab} />
        <Dot p={pd} color={GREEN} r={11} />
        <Dot p={pe} color={GREEN} r={11} />
        <Dot p={pM} color={ORANGE} r={11} o={o1} />
        <Dot p={pp} r={12} />
        <Lbl p={sh(pa, -4, -44)} text="A" o={ab} />
        <Lbl p={sh(pb, -26, -34)} text="B" o={ab} />
        <Lbl p={sh(pd, -30, 40)} text="D" color={GREEN} />
        <Lbl p={sh(pe, 30, 40)} text="E" color={GREEN} />
        <Lbl p={sh(pM, 4, 44)} text="M" color={ORANGE} o={o1} />
        <Lbl p={lerp(pM, pp, 1 + 46 / 280)} text="P" />
        <Lbl p={sh(finalP, 40, 100)} text="4" color={ORANGE} o={l3} />
        <Brk a={pb} b={pM} d={90} text="2" color={PBC} o={l3} />
        <Brk a={pa} b={pb} d={90} text="6" o={tri} />
      </Stage>
      <Text x={1250} y={110} w={620} size={48} weight={700} style={fadeUp(f, t(1, 0.25))} >
        <span style={{ opacity: 1 - ease(f, t(2, 0.0), 10), display: 'block' }}>Two copies make a rectangle: its diagonals are equal and cross in the middle.</span>
      </Text>
      <Text x={1250} y={110} w={620} size={48} weight={700} style={{ opacity: ease(f, t(3, 0.55), 10) * (1 - ease(f, t(5, 0.0), 10)) }}>
        The top works: checked in Solution 1
      </Text>
      <Eq y={130} start={wf(scene, 2, 'radius')} tex={'8 \\div 2 = 4'} size={60} out={t(4, 0.0)} />
      <Eq y={150} start={wf(scene, 4, 'half')} tex={'\\dfrac12 \\cdot 6 \\cdot 4'} rest={{ tex: '= 12', start: wf(scene, 4, 'twelve') }} size={60} color={C.green} />
      <Badge x={500} y={160} text="B" start={wf(scene, 4, 'b')} />
      <Card x={1230} y={104} w={640} h={96} start={t(5, 0.1)} color={GREEN}>
        <span style={{ fontSize: 48, whiteSpace: 'nowrap' }}>Remember it? Solution 2</span>
      </Card>
      <Card x={1230} y={214} w={640} h={96} start={t(5, 0.5)} color={PAC}>
        <span style={{ fontSize: 48 }}>Forgot it? Solution 1</span>
      </Card>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const v = mk(380, 550, 42);
  const [pa, pb, pd, pe, pM] = [v(mA), v(mB), v(mD), v(mE), v(mM)];
  const top = v(pm(90));
  const c3 = ease(f, t(3, 0.2), 12);
  const c3b = ease(f, wf(scene, 3, 'our'), 12);
  const row = (i: number, y: number, letter: string, tex: string, start: number, color = C.red) => {
    const s = fadeUp(f, start);
    return (
      <div style={{ position: 'absolute', left: 760, top: y, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', ...s }}>
        <span style={{ width: 66, height: 66, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>{letter}</span>
        <Tex tex={tex} size={56} />
      </div>
    );
  };
  return (
    <>
      <Stage>
        <Axis v={v} bold={false} />
        <circle cx={pM[0]} cy={pM[1]} r={168} fill="none" stroke={GREEN} strokeWidth={5} opacity={0.8} />
        <Tri pts={[pd, pe, top]} color={C.red} o={0.16 * c3} />
        <Tri pts={[pa, pb, top]} color={GREEN} o={0.2 * c3b} />
        <Seg a={pa} b={pb} color={C.ink} w={7} />
        <Seg a={pb} b={pd} color={C.red} w={14} o={pulse(f, t(0, 0.35), t(1, 0.0))} />
        <Seg a={pb} b={pe} color={C.red} w={14} o={pulse(f, t(1, 0.3), t(2, 0.0))} />
        <Seg a={pd} b={pe} color={C.red} w={14} o={pulse(f, t(2, 0.3), t(3, 0.0)) + c3} />
        <Dot p={pa} r={8} />
        <Dot p={pb} r={8} />
        <Dot p={pd} r={8} color={GREEN} />
        <Dot p={pe} r={8} color={GREEN} />
        <Dot p={pM} r={9} color={ORANGE} />
        <Dot p={top} r={9} o={c3} />
        <Lbl p={sh(pa, 0, -36)} text="A" />
        <Lbl p={sh(pb, 6, -36)} text="B" />
        <Lbl p={sh(pd, -28, 36)} text="D" color={GREEN} />
        <Lbl p={sh(pe, 28, -36)} text="E" color={GREEN} />
        <Lbl p={sh(top, 0, -40)} text="P" o={c3} />
        <Lbl p={sh(pM, 24, 100)} text="center" color={ORANGE} o={pulse(f, t(1, 0.7), t(2, 0.0))} />
        <Brk a={pa} b={pb} d={110} text="6" />
        <Brk a={pd} b={pe} d={200} text="8" color={C.red} o={c3} />
      </Stage>
      <Text x={760} y={110} w={950} size={48} weight={900} style={fadeUp(f, t(0, 0.2))}>
        Most traps are a wrong height
      </Text>
      {row(0, 185, 'A', '\\dfrac12 \\cdot 6 \\cdot 2 = 6', t(0, 0.35))}
      {row(1, 345, 'D', '\\dfrac12 \\cdot 6 \\cdot 6 = 18', t(1, 0.15))}
      {row(2, 505, 'E', '\\dfrac12 \\cdot 6 \\cdot 8 = 24', t(2, 0.15))}
      <Eq x={1262} y={538} start={wf(scene, 2, 'half')} tex={'\\text{or } 6 \\cdot 4 = 24\\;(\\text{no half})'} size={52} color={C.red} />
      {row(3, 665, 'C', '\\dfrac12 \\cdot 8 \\cdot 4 = 16', t(3, 0.15))}
    </>
  );
};

// ---------- variant ----------
const VV = mk(1014, 500, 36);
const VFig: React.FC<{ th?: number; circ?: number; spots?: number; e?: number; top?: number; label?: boolean; n24?: number }> = ({ th = 130, circ = 0, spots = 0, e = 0, top = 0, label = true, n24 = 1 }) => {
  const A: Pt = [-24, 0];
  const [pa, pb, pd, pe, pM] = [VV(A), VV(mB), VV([-4, 0]), VV([6, 0]), VV([1, 0])];
  const p = VV(pv(th));
  const topP = VV([1, 5]);
  return (
    <Stage>
      <Axis v={VV} a={A} lo={-25} end={8} />
      <Trail c={pM} r={180} th0={130} sw={circ} lower={false} />
      <Tri pts={[pa, pb, topP]} color={GREEN} o={0.18 * top} />
      <Seg a={p} b={pa} color={PAC} w={8} />
      <Seg a={p} b={pb} color={PBC} w={8} />
      <Seg a={pM} b={topP} color={ORANGE} w={8} dash="12 9" o={top} />
      <Lbl p={sh(mid(pM, topP), 32, 0)} text="5" color={ORANGE} o={top} />
      <Dot p={pa} />
      <Dot p={pb} />
      <Dot p={pd} color={GREEN} r={12} o={spots} />
      <Dot p={pe} color={GREEN} r={12} o={e} />
      <Dot p={p} r={12} />
      <Lbl p={sh(pa, -4, -44)} text="A" />
      <Lbl p={sh(pb, 30 - 64 * top, -40)} text="B" />
      <Lbl p={sh(pd, -30, -40)} text="D" color={GREEN} o={spots} />
      <Lbl p={sh(pe, 32, -40)} text="E" color={GREEN} o={e} />
      <Lbl p={lerp(pM, p, 1 + 46 / 180)} text="P" o={label ? 1 : 0} />
      <Brk a={pa} b={pb} d={30} text="24" o={n24 * (1 - spots)} />
    </Stage>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
  <>
    <VFig n24={ease(f, wf(scene, 0, 'twenty four'), 10)} />
    <Eq x={960} y={130} center start={wf(scene, 0, 'p a')} size={64} tex={'PA = 5 \\cdot PB'} />
  </>
  );
};

const makePause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VFig />
      <Eq x={600} y={120} center start={4} size={60} tex={'PA = 5 \\cdot PB'} />
      <Text x={1400} y={110} w={900} size={52} weight={800} align="center" style={fadeUp(f, 6)}>
        {'Largest area of △PAB = ?'}
      </Text>
      <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
    </>
  );
};

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const [pa, pb, pd, pe] = [VV([-24, 0]), VV(mB), VV([-4, 0]), VV([6, 0])];
  const o0 = ease(f, wf(scene, 0, 'twenty'), 10);
  const o1 = ease(f, t(1, 0.3), 10);
  const o2 = ease(f, wf(scene, 2, 'ten'), 10);
  const circ = ease(f, wf(scene, 2, 'radius'), 24);
  const top = ease(f, t(3, 0.1), 14);
  const th = 130 - 40 * ease(f, t(3, 0.0), 20);
  return (
    <>
      <VFig th={th} circ={circ} spots={o0} e={o1} top={top} label={true} />
      <Stage>
        <Brk a={pa} b={pd} d={60} text="20" color={PAC} o={o0} />
        <Brk a={pd} b={pb} d={140} text="4" color={PBC} o={ease(f, wf(scene, 0, 'four'), 10)} />
        <Brk a={pb} b={pe} d={60} text="6" color={PBC} o={o1} />
        <Brk a={pa} b={pe} d={220} text="30" color={PAC} o={o1} />
        <Brk a={pd} b={pe} d={300} text="4 + 6 = 10" color={GREEN} o={o2} />
      </Stage>
      <Eq x={960} y={110} center start={t(0, 0.5)} size={56} tex={'20 = 5 \\cdot 4'} out={t(1, 0.0)} />
      <Eq x={960} y={110} center start={t(1, 0.55)} size={56} tex={'30 = 5 \\cdot 6'} out={t(2, 0.0)} />
      <Eq x={960} y={110} center start={wf(scene, 2, 'radius')} size={56} tex={'10 \\div 2'} rest={{ tex: '= 5', start: wf(scene, 2, 'five') }} out={t(3, 0.0)} />
      <Eq x={960} y={110} center start={wf(scene, 3, 'half')} size={60} color={C.green} tex={'\\dfrac12 \\cdot 24 \\cdot 5'} rest={{ tex: '= 60', start: wf(scene, 3, 'sixty') }} />
      <Badge x={1280} y={110} text="60" start={wf(scene, 3, 'sixty', 0, 20)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const v = mk(960, 530, 62);
  const [pa, pb, pd, pe, pM] = [v(mA), v(mB), v(mD), v(mE), v(mM)];
  const sw = ease(f, 0, t(1, 0.0));
  const th = 130 + 360 * sw;
  const p = v(pm(th));
  const k = ease(f, t(1, 0.1), 16);
  const fade = 1 - ease(f, t(2, 0.0), 6);
  return (
    <>
      <div style={{ opacity: fade }}>
        <Stage>
          <Axis v={v} />
          <Trail c={pM} r={248} th0={130} sw={sw} />
          <circle cx={pM[0]} cy={pM[1]} r={248} fill={GREEN} opacity={0.06 * k} />
          <Seg a={pd} b={pe} color={ORANGE} w={11} o={k} />
          <Seg a={pM} b={v(pm(90))} color={ORANGE} w={9} p={k} />
          <Dot p={pa} />
          <Dot p={pb} />
          <Dot p={pd} color={GREEN} r={11} o={k} />
          <Dot p={pe} color={GREEN} r={11} o={k} />
          <Dot p={pM} color={ORANGE} r={11} o={k} />
          <Lbl p={sh(pa, -4, -44)} text="A" />
          <Lbl p={sh(pb, 28, -36)} text="B" />
          <Lbl p={sh(pd, -30, 40)} text="D" color={GREEN} o={k} />
          <Lbl p={sh(pe, 30, 40)} text="E" color={GREEN} o={k} />
          <Lbl p={sh(v(pm(90)), 108, 130)} text="radius" color={ORANGE} size={48} o={k} />
          <Boat p={p} o={1 - k} />
          <Dot p={v(pm(90))} r={12} o={k} />
        </Stage>
        <Card x={40} y={122} w={960} h={100} start={t(0, 0.2)} color={GREEN}>
          <span style={{ fontSize: 48 }}>Fixed ratio of distances, so a circle</span>
        </Card>
        <Card x={1120} y={122} w={740} h={100} start={t(1, 0.3)} color={ORANGE}>
          <span style={{ fontSize: 48 }}>Greatest height = the radius</span>
        </Card>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.3)} seed={7} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('Which choice is it?'),
  'sol1-setup': Sol1Setup,
  'sol1-equation': Sol1Equation,
  'sol1-max': Sol1Max,
  'sol2-spots': Sol2Spots,
  'sol2-why': Sol2Why,
  'sol2-answer': Sol2Answer,
  traps: Traps,
  variant: Variant,
  try2: makePause2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): dots A and B, P at P1, PA tagged 2×, PB tagged 1×, 6 under AB. No circle, no 4, no 12, no choices.
const TM = mk(590, 470, 88);
export const Thumb: React.FC = () => {
  const A = TM(mA);
  const B = TM(mB);
  const P = TM(pm(130));
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={["Where's", 'the', <span key="x" style={{ color: C.red }}>Limit?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <rect x={0} y={0} width={680} height={640} rx={36} fill={WATER} />
        <Tri pts={[A, B, P]} color={GREEN} o={0.2} />
        <Seg a={A} b={B} color={C.ink} w={10} />
        <Seg a={P} b={A} color={PAC} w={14} />
        <Seg a={P} b={B} color={PBC} w={14} />
        <Dot p={A} r={14} />
        <Dot p={B} r={14} />
        <Dot p={P} r={16} />
        <Lbl p={sh(A, 0, -44)} text="A" size={60} />
        <Lbl p={sh(B, 46, -26)} text="B" size={60} />
        <Lbl p={sh(P, 0, -48)} text="P" size={60} />
        <Lbl p={sh(mid(P, A), -34, -34)} text="2×" color={PAC} size={64} />
        <Lbl p={sh(mid(P, B), 56, 0)} text="1×" color={PBC} size={64} />
        <Brk a={sh(A, 0, 10)} b={sh(B, 0, 10)} d={40} text="6" size={60} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
