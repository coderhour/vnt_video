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

export const SLUG = '2026-12-28-pa-twice-pb-12-apart';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths coordinates, y up) ----------
// B(0,0), A(-12,0); P(θ) = (4 + 8cos θ, 8 sin θ) always has PA = 2·PB. D(-4,0), E(12,0), centre M(4,0), radius 8.
// Variant: A(-24,0), B(0,0), PA = 3·PB: D(-6,0), E(12,0), centre (3,0), radius 9.
type V = (p: Pt) => Pt;
const mk = (ox: number, oy: number, k: number): V => (p) => [ox + p[0] * k, oy - p[1] * k];
const rad = (d: number) => (d * Math.PI) / 180;
const pm = (th: number): Pt => [4 + 8 * Math.cos(rad(th)), 8 * Math.sin(rad(th))];
const pv = (th: number): Pt => [3 + 9 * Math.cos(rad(th)), 9 * Math.sin(rad(th))];
const mA: Pt = [-12, 0];
const mB: Pt = [0, 0];
const mD: Pt = [-4, 0];
const mE: Pt = [12, 0];
const mM: Pt = [4, 0];

const ORANGE = '#f5731a';
const PAC = C.violet;
const PBC = C.blue;
const GREEN = C.primary;
const TEAL = '#14b8a6';
const WATER = '#e6f1fb';

type Words = Record<string, [string, number][]>;
const WS = (sc: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${sc.id}:${i}`].flatMap(([w, f]) => w.split('-').map((q): [string, number] => [q, f]));
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); `skip` = which word of the phrase. Throws if not spoken. */
const wf = (sc: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(sc, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return sc.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${sc.id}`);
};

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
  // Upper half solid, lower half fainter and cropped above the captions.
  return (
    <>
      <clipPath id={`${id}u`}><rect x={0} y={0} width={1920} height={c[1]} /></clipPath>
      <clipPath id={`${id}d`}><rect x={0} y={c[1]} width={1920} height={850 - c[1]} /></clipPath>
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} clipPath={`url(#${id}u)`} />
      {lower && <path d={d} fill="none" stroke={color} strokeWidth={w - 2} strokeLinecap="round" strokeLinejoin="round" opacity={0.5 * o} clipPath={`url(#${id}d)`} />}
    </>
  );
};

/** Line AB: faint extension, bold AB. */
const Axis: React.FC<{ v: V; bold?: boolean; a?: Pt; b?: Pt; start?: number; end?: number }> = ({ v, bold = true, a = mA, b = mB, start = -14, end = 14 }) => (
  <>
    <Seg a={v([start, 0])} b={v([end, 0])} color={C.muted} w={5} o={0.45} />
    {bold && <Seg a={v(a)} b={v(b)} color={C.ink} w={10} />}
  </>
);

// ---------- HTML helpers ----------
/** End of a row ("= 48") that appears later than the row, on the spoken number; its width is reserved from the start. */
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, border: color ? `6px solid ${color}` : undefined, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', boxSizing: 'border-box', padding: '12px 28px', display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 800, ...s }}>
      {children}
    </div>
  );
};

/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (sc: Scene, i: number) => {
  const ws = WS(sc, i);
  return Math.min(sc.lines[i].from + sc.lines[i].frames - 4, sc.lines[i].from + ws[ws.length - 1][1] + 14);
};
const VALUES = [24, 36, 48, 96, 192];
/** Round answer chips A–E. `lit(i)` 0..1 neutral highlight, `green` = index lit green from `greenAt`. */
const ChoiceRow: React.FC<{ x: number; y: number; lit?: (i: number) => number; greenAt?: number; show?: number; size?: number }> = ({ x, y, lit = () => 0, greenAt, show = 1, size = 1 }) => {
  const f = useCurrentFrame();
  const g = greenAt === undefined ? 0 : ease(f, greenAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 * size, opacity: show }}>
      {VALUES.map((v, i) => {
        const l = lit(i);
        const isC = i === 2;
        const gg = isC ? g : 0;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 * size, background: gg > 0 ? C.green : C.card, color: gg > 0 ? '#fff' : C.ink, borderRadius: 999, padding: `${8 * size}px ${24 * size}px ${8 * size}px ${10 * size}px`, fontSize: 48 * size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', border: `5px solid ${l > 0.01 ? C.violet : 'transparent'}`, transform: `scale(${1 + 0.08 * l})` }}>
            <span style={{ width: 62 * size, height: 62 * size, borderRadius: '50%', background: gg > 0 ? '#fff' : C.violetSoft, color: gg > 0 ? C.green : C.violet, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48 * size }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the main figure (full width, 40 px per unit) ----------
const VF = mk(960, 650, 40);
const VP = mk(480, 650, 34); // beside the algebra panel
const VS = mk(700, 650, 40); // sol1-setup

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
        <Lbl p={sh(mid(P, pb), 112, -50)} text="1×" color={PBC} size={64} o={pl} />
      </Stage>
      <Eq x={1260} y={190} start={t1 + 4} tex={'\\text{area} = \\,?'} size={64} center />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const v = mk(1640, 640, 22);
  const hl = (a: number, b: number) => pulse(f, a, b);
  const rowStyle = (o: number, top: number) => ({ position: 'absolute' as const, left: 14, right: 14, top, borderRadius: 16, padding: '4px 14px', whiteSpace: 'nowrap' as const, background: `rgba(245, 158, 11, ${0.2 * o})` });
  const P = mk(1640, 640, 22)(pm(130));
  const pa = v(mA);
  const pb = v(mB);
  const hAB = hl(t(0, 0.4), t(1, 0.0));
  const hR = hl(t(1, 0.05), t(2, 0.0));
  const hQ = hl(t(2, 0.05), t(3, 0.0));
  const said = ['twenty four', 'thirty six', 'forty eight', 'ninety six', 'one hundred'].map((w) => wf(scene, 3, w));
  const lit = (i: number) => pulse(f, said[i], said[i + 1] ?? said[i] + 40);
  return (
    <>
      <Stage>
        <Axis v={v} bold={false} end={10} />
        <Seg a={pa} b={pb} color={C.ink} w={8} />
        <Tri pts={[pa, pb, P]} color={GREEN} o={0.18 * ease(f, t(2, 0.2), 14)} />
        <Seg a={P} b={pa} color={PAC} w={7 + 4 * hR} o={0.5 + 0.5 * ease(f, t(1, 0.1), 10)} />
        <Seg a={P} b={pb} color={PBC} w={7 + 4 * hR} o={0.5 + 0.5 * ease(f, t(1, 0.1), 10)} />
        <Dot p={pa} />
        <Dot p={pb} />
        <Dot p={P} r={11} />
        <Lbl p={sh(pa, -6, -34)} text="A" />
        <Lbl p={sh(pb, 28, -30)} text="B" />
        <Lbl p={sh(P, 28, -28)} text="P" />
        <Brk a={pa} b={pb} d={26} text="12" o={ease(f, t(0, 0.4), 10)} />
      </Stage>
      <Card x={40} y={130} w={1270} h={440} start={-30}>
        <div style={{ width: '100%', position: 'relative', height: '100%' }}>
          <div style={{ ...rowStyle(hAB, 4) }}>
            <Tex tex={'\\text{Points }A\\text{ and }B\\text{ are }12\\text{ units apart.}'} size={50} />
          </div>
          <div style={{ ...rowStyle(hR, 104) }}>
            <Tex tex={'\\text{Point }P\\text{ is not on line }AB\\text{,}'} size={50} />
          </div>
          <div style={{ ...rowStyle(hR, 200) }}>
            <Tex tex={'\\text{and }PA = 2\\cdot PB\\text{.}'} size={50} />
          </div>
          <div style={{ ...rowStyle(hQ, 306) }}>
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
  const tb = wf(scene, 0, 'base');
  const tw = wf(scene, 0, 'twelve');
  const th0 = wf(scene, 0, 'how far');
  const tp = wf(scene, 0, 'p get');
  const a = th0 + 6;
  const b = tp + 24;
  const th = 130 + 20 * ease(f, a, (b - a) * 0.5) - 20 * ease(f, a + (b - a) * 0.5, (b - a) * 0.5);
  const pa = VF(mA);
  const pb = VF(mB);
  const P = VF(pm(th));
  const F: Pt = [P[0], pa[1]];
  return (
    <>
      <Stage>
        <Axis v={VF} bold={false} />
        <Seg a={pa} b={pb} color={C.ink} w={10} o={ease(f, tb, 8)} />
        <Tri pts={[pa, pb, P]} color={GREEN} o={0.16} />
        <Seg a={P} b={pa} color={PAC} w={7} o={0.7} />
        <Seg a={P} b={pb} color={PBC} w={7} o={0.7} />
        <Seg a={P} b={F} color={ORANGE} w={8} dash="14 10" o={ease(f, th0, 10)} />
        <Dot p={pa} />
        <Dot p={pb} />
        <Dot p={P} r={12} />
        <Lbl p={sh(pa, -4, -44)} text="A" />
        <Lbl p={sh(pb, 28, -40)} text="B" />
        <Lbl p={sh(P, 34, -30)} text="P" />
        <Lbl p={[P[0] - 120, P[1] + 0.74 * (F[1] - P[1])]} text="how far?" color={ORANGE} size={48} o={ease(f, th0 + 4, 10)} />
        <Brk a={pa} b={pb} d={40} text="12" o={ease(f, tw, 10)} />
      </Stage>
      <Eq x={960} y={110} center start={tw + 10} size={56} tex={'\\text{area} = \\dfrac12 \\cdot 12 \\cdot \\text{height}'} />
    </>
  );
};

const makePause = (prompt: string): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const v = mk(400, 600, 26);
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
        <Brk a={A} b={B} d={30} text="12" />
      </Stage>
      <Text x={1330} y={110} w={1000} size={48} weight={800} align="center" style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      <Eq x={1330} y={190} center start={6} size={56} tex={'PA = 2 \\cdot PB'} />
      <Countdown scene={scene} seconds={5} x={1400} y={560} tick={TICK} />
      <ChoiceRow x={40} y={745} />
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
  const sk = mk(1640, 560, 24);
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
        <Brk a={pa} b={F} d={120} text="12 + x" color={PAC} o={ease(f, t(1, 0.55), 10)} />
        {/* side sketch: P lands before B */}
        <g opacity={o2}>
          <Seg a={sk([-14, 0])} b={sk([4, 0])} color={C.muted} w={4} o={0.5} />
          <Seg a={sk(mA)} b={sk(mB)} color={C.ink} w={7} />
          <Seg a={sk(P1)} b={sk(mA)} color={PAC} w={6} />
          <Seg a={sk(P1)} b={sk(mB)} color={PBC} w={6} />
          <Seg a={sk(P1)} b={sf} color={ORANGE} w={6} dash="10 8" />
          <Dot p={sk(mA)} r={8} />
          <Dot p={sk(mB)} r={8} />
          <Dot p={sk(P1)} r={9} />
          <Lbl p={sh(sk(mA), -4, -34)} text="A" size={48} />
          <Lbl p={sh(sk(mB), 24, -30)} text="B" size={48} />
          <Lbl p={sh(sk(P1), 28, -26)} text="P" size={48} />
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
        <Axis v={v} start={-12.9} end={12} />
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
        <Brk a={pa} b={F} d={120} text="12 + x" color={PAC} />
      </Stage>
      <Rows x={930}
        rows={[
          { tex: 'PB^2 = x^2 + h^2', start: t(0, 0.35) },
          { tex: 'PA^2 = (12+x)^2 + h^2', start: t(1, 0.4) },
          { tex: 'PA = 2 \\cdot PB \\;\\Rightarrow\\; PA^2 = 4 \\cdot PB^2', start: t(2, 0.5) },
          { tex: '(12+x)^2 + h^2 = 4x^2 + 4h^2', start: t(3, 0.5) },
          { tex: '(12+x)^2 = 144 + 24x + x^2', start: t(4, 0.15) },
          { tex: '144 + 24x + x^2 + h^2 = 4x^2 + 4h^2', start: t(4, 0.6) },
          { tex: '144 + 24x = 3x^2 + 3h^2', start: t(5, 0.6) },
          { tex: '48 + 8x = x^2 + h^2', start: t(6, 0.6), color: C.ink, strong: true },
        ]}
      />
    </>
  );
};

const Sol1Max: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const v = VP;
  const t4 = wf(scene, 4, 'four');
  const k = ease(f, t(4, 0.0), t4 - t(4, 0.0));
  const th = 45 + 45 * k;
  const Pm = pm(th);
  const [pa, pb, pp] = [v(mA), v(mB), v(Pm)];
  const F = v([Pm[0], 0]);
  const top = th >= 89.9;
  return (
    <>
      <Stage>
        <Axis v={v} start={-12.9} end={12} />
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
        <Lbl p={sh(mid(pp, F), 34, 0)} text={top ? '8' : 'h'} color={ORANGE} />
        <Brk a={pb} b={F} d={40} text="x" color={PBC} o={1 - ease(f, t(4, 0.05), 8)} />
        <Brk a={pa} b={F} d={120} text="12 + x" color={PAC} o={1 - ease(f, t(4, 0.05), 8)} />
        <Brk a={pb} b={F} d={40} text="4" color={PBC} o={ease(f, t4, 10)} />
        <Brk a={pa} b={F} d={120} text="12 + 4 = 16" color={PAC} o={ease(f, wf(scene, 5, 'sixteen'), 10)} />
      </Stage>
      <Rows x={930}
        rows={[
          { tex: 'h^2 = 48 + 8x - x^2', start: t(0, 0.5) },
          { tex: '(x-4)^2 = x^2 - 8x + 16', start: t(1, 0.4) },
          { tex: '8x - x^2 = 16 - (x-4)^2', start: t(1, 0.75) },
          { tex: 'h^2 = 48 + 16 - (x-4)^2', start: t(2, 0.0) },
          { tex: 'h^2 = 64 - (x-4)^2', start: t(2, 0.5) },
          { tex: '(x-4)^2 \\ge 0', start: t(3, 0.05) },
          { tex: 'h^2 \\le 64', start: wf(scene, 3, 'sixty four') },
          { tex: 'h \\le 8', start: wf(scene, 3, 'eight'), strong: true },
          { tex: 'PB^2 = 4^2 + 8^2 = 16 + 64', rest: { tex: '= 80', start: wf(scene, 4, 'eighty') }, start: t(4, 0.55) },
          { tex: 'PA^2 = 16^2 + 8^2 = 256 + 64', rest: { tex: '= 320', start: wf(scene, 5, 'three hundred') }, start: wf(scene, 5, 'sixteen') },
          { tex: '320 = 4 \\cdot 80', start: wf(scene, 5, 'four times') },
          { tex: '\\text{area} = \\dfrac12 \\cdot 12 \\cdot 8', rest: { tex: '= 48', start: wf(scene, 6, 'forty eight') }, start: wf(scene, 6, 'half'), strong: true, color: C.green },
        ]}
      />
      <ChoiceRow x={890} y={743} greenAt={t(6, 1.0)} show={ease(f, t(6, 0.3), 10)} />
      <Badge x={1700} y={560} text="C" start={t(6, 1.0)} />
      <Confetti x={1760} y={620} start={t(6, 1.0)} seed={3} />
    </>
  );
};

// ---------- Solution 2 ----------
const Sol2Spots: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const v = mk(960, 520, 40);
  const [pa, pb, pd, pe] = [v(mA), v(mB), v(mD), v(mE)];
  const q = v([7, 0]);
  const t4 = wf(scene, 1, 'four');
  const o1 = ease(f, t(1, 0.3), 10);
  const o2 = ease(f, wf(scene, 2, 'go twelve'), 10);
  return (
    <>
      <Stage>
        <Axis v={v} />
        <Dot p={q} color={ORANGE} r={13} o={ease(f, t(0, 0.2), 8) * (1 - ease(f, t(1, 0.2), 8))} />
        <Lbl p={sh(q, 0, -50)} text="?" color={ORANGE} size={64} o={ease(f, t(0, 0.2), 8) * (1 - ease(f, t(1, 0.2), 8))} />
        <Lbl p={sh(q, 0, -120)} text="just pretending" color={ORANGE} size={48} o={ease(f, wf(scene, 0, 'pretend'), 8) * (1 - ease(f, t(1, 0.2), 8))} />
        <Dot p={pa} />
        <Dot p={pb} />
        <Lbl p={sh(pa, 0, -44)} text="A" />
        <Lbl p={sh(pb, 28, -44)} text="B" />
        <Dot p={pd} color={GREEN} r={13} o={o1} />
        <Lbl p={sh(pd, 0, -48)} text="D" color={GREEN} o={o1} />
        <Dot p={pe} color={GREEN} r={13} o={o2} />
        <Lbl p={sh(pe, 0, -48)} text="E" color={GREEN} o={o2} />
        <Brk a={pa} b={pd} d={50} text="8" color={PAC} o={ease(f, wf(scene, 1, 'eight'), 10)} />
        <Brk a={pd} b={pb} d={50} text="4" color={PBC} o={ease(f, t4, 10)} />
        <Brk a={pb} b={pe} d={50} text="12" color={PBC} o={o2} />
        <Brk a={pa} b={pe} d={140} text="24" color={PAC} o={ease(f, wf(scene, 2, 'twenty four'), 10)} />
        <Brk a={pd} b={pe} d={230} text="4 + 12 = 16" color={GREEN} o={ease(f, wf(scene, 3, 'so sixteen'), 8)} />
      </Stage>
      <Eq x={960} y={150} center start={t4 + 4} size={60} tex={'8 = 2 \\cdot 4'} />
      <Eq x={960} y={250} center start={wf(scene, 2, 'and twelve')} size={60} tex={'24 = 2 \\cdot 12'} />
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
  const v = mk(960, 600, 40);
  const { P, p } = ptS(v);
  const [pa, pb, pd, pe] = [v(mA), v(mB), v(mD), v(mE)];
  const h: Pt = [p[0], pa[1]];
  const d1 = foot(pd, p, pa);
  const d2 = foot(pd, p, pb);
  const u: Pt = [P[0] - mA[0], P[1] - mA[1]];
  const s = (9 - P[1]) / u[1];
  const ray = v([P[0] + u[0] * s, 9]);
  const o0 = ease(f, t(0, 0.1), 12);
  const o2 = ease(f, t(2, 0.15), 12);
  const o3 = ease(f, t(3, 0.2), 12);
  const o4 = ease(f, t(4, 0.2), 14);
  const o5 = ease(f, t(5, 0.15), 12);
  const t90 = wf(scene, 6, 'ninety');
  const o6 = ease(f, t90, 12);
  return (
    <>
      <Stage>
        <Axis v={v} />
        <Tri pts={[pa, pd, p]} color={PAC} o={0.2 * o0} />
        <Tri pts={[pd, pb, p]} color={PBC} o={0.3 * o0} />
        <Seg a={p} b={pa} color={PAC} w={8} />
        <Seg a={p} b={pb} color={PBC} w={8} />
        <Seg a={p} b={h} color={ORANGE} w={6} dash="12 9" o={o0 * (1 - ease(f, t(2, 0.0), 10))} />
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
        <Lbl p={sh(mid(pd, d1), -56, -4)} text="d₁" size={48} color={ORANGE} o={o2} />
        <Lbl p={sh(mid(pd, d2), -1, -42)} text="d₂" size={48} color={ORANGE} o={o2} />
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
        <Lbl p={sh(p, -22, -44)} text="P" />
        <Brk a={pa} b={pd} d={78} text="8" color={PAC} o={o0} />
        <Brk a={pd} b={pb} d={78} text="4" color={PBC} o={o0} />
        <Brk a={pb} b={pe} d={78} text="12" color={PBC} o={o5} />
        <Brk a={pa} b={pe} d={168} text="24" color={PAC} o={o5} />
      </Stage>
      <Eq y={132} start={t(1, 0.2)} tex={'\\text{areas} = 8 : 4 = 2 : 1'} out={t(2, 0.0)} />
      <Eq y={222} start={t(1, 0.62)} tex={'PA : PB = 2 : 1'} out={t(2, 0.0)} />
      <Eq y={135} start={t(2, 0.45)} tex={'PA \\cdot d_1 = 2 \\cdot PB \\cdot d_2'} out={t(5, 0.0)} />
      <Eq y={225} start={t(2, 0.8)} tex={'\\Rightarrow\\; d_1 = d_2'} out={t(5, 0.0)} />
      <Eq y={132} start={t(5, 0.5)} tex={'24 : 12 = 2 : 1'} />
      <Eq y={235} start={wf(scene, 6, 'half')} tex={'\\dfrac12 \\cdot 180^\\circ'} rest={{ tex: '= 90^\\circ', start: t90 }} color={C.green} />
    </>
  );
};

const Sol2Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const v = mk(960, 560, 28); // whole circle (radius 224) and P's label stay above the captions
  const [pa, pb, pd, pe, pM] = [v(mA), v(mB), v(mD), v(mE), v(mM)];
  const P1 = pm(130);
  const sw = ease(f, t(2, 0.35), t(2, 0.95) - t(2, 0.35));
  const th = 130 + 360 * sw;
  const Pm = pm(th);
  const p = v(Pm);
  const l3 = ease(f, t(3, 0.1), 12);
  const toTop = ease(f, t(3, 0.1), 20);
  const finalP = v(pm(90));
  const lab = 130 - 40 * toTop; // P climbs to the top along the circle
  const pp = f >= t(3, 0.0) ? v(pm(lab)) : p;
  const out = rad(f >= t(3, 0.0) ? lab : th); // P's label sits outside the circle
  const copy = v([8 - P1[0], -P1[1]]);
  const oc = ease(f, t(1, 0.25), 12) * (1 - ease(f, t(2, 0.0), 10));
  const o0 = ease(f, t(0, 0.05), 12);
  const o1 = ease(f, t(1, 0.1), 12);
  const tri = ease(f, t(4, 0.05), 14);
  return (
    <>
      <Stage>
        <Axis v={v} bold={false} />
        <Seg a={pd} b={pe} color={ORANGE} w={11} o={o0} />
        <Trail c={pM} r={224} th0={130} sw={sw} />
        <Tri pts={[pa, pb, finalP]} color={GREEN} o={0.18 * tri} />
        <Seg a={pa} b={pb} color={C.ink} w={9} o={l3} />
        {/* second copy of triangle DPE: together a rectangle */}
        <Seg a={copy} b={pd} color={GREEN} w={5} dash="12 9" o={0.7 * oc} />
        <Seg a={copy} b={pe} color={GREEN} w={5} dash="12 9" o={0.7 * oc} />
        <Seg a={copy} b={pM} color={C.ink} w={4} dash="12 9" o={0.5 * oc} />
        <Seg a={pp} b={pd} color={GREEN} w={7} />
        <Seg a={pp} b={pe} color={GREEN} w={7} />
        <Seg a={pM} b={pp} color={C.ink} w={5} dash="12 9" o={o1 * (1 - ease(f, t(3, 0.1), 8))} />
        <Seg a={pM} b={finalP} color={ORANGE} w={8} dash="12 9" o={l3} />
        <Ticks p={pd} q={lerp(pd, pM, 0.5)} n={2} color={ORANGE} o={o1} />
        {/* (ticks sit a quarter along DM so they never land on B) */}
        <Ticks p={pM} q={pe} n={2} color={ORANGE} o={o1} />
        <Ticks p={pM} q={pp} n={2} color={ORANGE} o={o1 * (1 - ease(f, t(3, 0.1), 8))} />
        <RM at={pp} toward={pd} along={pe} s={26} o={o0 * (1 - toTop)} />
        <Dot p={pa} o={l3} />
        <Dot p={pb} o={l3} />
        <Dot p={pd} color={GREEN} r={11} />
        <Dot p={pe} color={GREEN} r={11} />
        <Dot p={pM} color={ORANGE} r={11} o={o1} />
        <Dot p={pp} r={12} />
        <Lbl p={sh(pa, -4, -44)} text="A" o={l3} />
        <Lbl p={sh(pb, 28, -40)} text="B" o={l3} />
        <Lbl p={sh(pd, -6, 44)} text="D" color={GREEN} />
        <Lbl p={sh(pe, 0, 44)} text="E" color={GREEN} />
        <Lbl p={sh(pM, 4, 44)} text="M" color={ORANGE} o={o1} />
        <Lbl p={sh(pp, 48 * Math.cos(out), -48 * Math.sin(out))} text="P" />
        <Lbl p={sh(finalP, 40, 100)} text="8" color={ORANGE} o={l3} />
        <Brk a={pb} b={pM} d={90} text="4" color={PBC} o={ease(f, wf(scene, 3, 'four'), 10)} />
        <Brk a={pa} b={pb} d={90} text="12" o={tri} />
      </Stage>
      <Text x={1230} y={110} w={630} size={48} weight={700} style={fadeUp(f, t(1, 0.25))} >
        <span style={{ opacity: 1 - ease(f, t(2, 0.0), 10), display: 'block' }}>Two copies make a rectangle. Its diagonals are equal and cross in the middle.</span>
      </Text>
      <Eq y={130} start={t(2, 0.2)} tex={'16 \\div 2 = 8'} size={60} out={t(4, 0.0)} />
      <Eq y={150} start={t(4, 0.05)} tex={'\\dfrac12 \\cdot 12 \\cdot 8'} rest={{ tex: '= 48', start: wf(scene, 4, 'forty eight') }} size={60} color={C.green} />
      <Badge x={600} y={240} text="C" start={t(4, 1.0)} />
      <Card x={1120} y={100} w={760} h={88} start={t(5, 0.1)} color={GREEN}>
        <span style={{ fontSize: 48, whiteSpace: 'nowrap' }}>Know the circle? Solution 2</span>
      </Card>
      <Card x={1120} y={196} w={760} h={88} start={t(5, 0.5)} color={PAC}>
        <span style={{ fontSize: 48 }}>Forgot it? Solution 1</span>
      </Card>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const v = mk(380, 600, 21);
  const [pa, pb, pd, pe, pM] = [v(mA), v(mB), v(mD), v(mE), v(mM)];
  const pc = v([-6, 0]); // centre of the wrong circle on diameter AB
  const top1 = v([-6, 6]);
  const top2 = v(pm(90));
  const tA = wf(scene, 0, 'height four', 1);
  const tB = wf(scene, 1, 'height six', 1);
  const tR = wf(scene, 2, 'equally');
  const tD = wf(scene, 3, 'twelve times eight', 2);
  const tDh = wf(scene, 3, 'half');
  const tE = wf(scene, 4, 'twelve times sixteen', 2);
  const tEh = wf(scene, 4, 'half');
  const gOn = 1 - ease(f, tB, 8) * (1 - ease(f, t(3, 0.0), 8));
  const redOn = ease(f, tB, 8) * (1 - ease(f, t(3, 0.0), 8));
  const row = (start: number, y: number, letter: string, tex: string, rest?: { tex: string; start: number }) => {
    const s0 = fadeUp(f, start);
    return (
      <div style={{ position: 'absolute', left: 930, top: y, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', ...s0 }}>
        <span style={{ width: 66, height: 66, borderRadius: '50%', background: C.red, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>{letter}</span>
        <Tex tex={tex} size={56} />
        <RestTex rest={rest} size={56} color={C.red} />
      </div>
    );
  };
  return (
    <>
      <Stage>
        <Axis v={v} bold={false} />
        <circle cx={pM[0]} cy={pM[1]} r={168} fill="none" stroke={GREEN} strokeWidth={5} opacity={0.8 * gOn} />
        <circle cx={pc[0]} cy={pc[1]} r={126} fill="none" stroke={C.red} strokeWidth={6} strokeDasharray="14 10" opacity={0.9 * redOn} />
        <Seg a={pa} b={pb} color={C.ink} w={7} />
        <Seg a={pb} b={pM} color={C.red} w={14} o={pulse(f, tA, t(1, 0.0))} />
        <Seg a={top1} b={pa} color={PAC} w={7} o={ease(f, tR, 8) * (1 - ease(f, t(3, 0.0), 8))} />
        <Seg a={top1} b={pb} color={PBC} w={7} o={ease(f, tR, 8) * (1 - ease(f, t(3, 0.0), 8))} />
        <Ticks p={top1} q={pa} n={1} color={C.red} o={ease(f, tR + 6, 8) * (1 - ease(f, t(3, 0.0), 8))} />
        <Ticks p={top1} q={pb} n={1} color={C.red} o={ease(f, tR + 6, 8) * (1 - ease(f, t(3, 0.0), 8))} />
        <Dot p={top1} r={9} o={ease(f, tR, 8) * (1 - ease(f, t(3, 0.0), 8))} />
        <Seg a={pM} b={top2} color={ORANGE} w={8} dash="12 9" o={ease(f, tD, 8) * (1 - ease(f, t(4, 0.0), 8))} />
        <Seg a={pd} b={pe} color={ORANGE} w={12} o={ease(f, wf(scene, 4, 'whole'), 8)} />
        <Lbl p={sh(mid(pM, top2), 30, 0)} text="8" color={ORANGE} o={ease(f, tD, 8) * (1 - ease(f, t(4, 0.0), 8))} />
        <Lbl p={sh(pM, 0, 46)} text="16" color={ORANGE} o={ease(f, wf(scene, 4, 'whole'), 8)} />
        <Dot p={pa} r={8} />
        <Dot p={pb} r={8} />
        <Dot p={pd} r={8} color={GREEN} />
        <Dot p={pe} r={8} color={GREEN} />
        <Dot p={pM} r={9} color={ORANGE} />
        <Lbl p={sh(pa, 0, -36)} text="A" size={48} />
        <Lbl p={sh(pb, 6, -36)} text="B" size={48} />
        <Lbl p={sh(pd, 0, 40)} text="D" size={48} color={GREEN} />
        <Lbl p={sh(pe, 0, -36)} text="E" size={48} color={GREEN} />
        <Lbl p={sh(pM, 80, 44)} text="center" size={48} color={ORANGE} o={pulse(f, tA + 10, t(1, 0.0))} />
        <Lbl p={sh(top1, 0, -40)} text="P" size={48} o={ease(f, tR, 8) * (1 - ease(f, t(3, 0.0), 8))} />
        <Brk a={pa} b={pb} d={170} text="12" size={48} />
        <Brk a={pb} b={pM} d={50} text="4" size={48} color={PBC} o={ease(f, tA, 8) * (1 - ease(f, t(1, 0.0), 8))} />
      </Stage>
      {row(tA, 110, 'A', '\\dfrac12 \\cdot 12 \\cdot 4 = 24')}
      {row(tB, 262, 'B', '\\dfrac12 \\cdot 12 \\cdot 6 = 36')}
      <Eq x={1018} y={425} start={tR + 8} tex={'PA = PB \\ne 2 \\cdot PB'} size={56} color={C.red} />
      {row(tD, 520, 'D', '12 \\cdot 8 = 96', { tex: '\\;\\text{no }\\dfrac12', start: tDh })}
      {row(tE, 675, 'E', '12 \\cdot 16 = 192', { tex: '\\;\\text{no }\\dfrac12', start: tEh })}
    </>
  );
};

// ---------- variant ----------
const VV = mk(1104, 500, 24);
const VFig: React.FC<{ vv?: V; th?: number; circ?: number; spots?: number; e?: number; top?: number; ab?: number }> = ({ vv = VV, th = 130, circ = 0, spots = 0, e = 0, top = 0, ab = 1 }) => {
  const A: Pt = [-24, 0];
  const [pa, pb, pd, pe, pM] = [vv(A), vv(mB), vv([-6, 0]), vv([12, 0]), vv([3, 0])];
  const p = vv(pv(th));
  const topP = vv([3, 9]);
  return (
    <Stage>
      <Axis v={vv} a={A} />
      <Trail c={pM} r={216} th0={130} sw={circ} lower={false} />
      <Tri pts={[pa, pb, topP]} color={GREEN} o={0.18 * top} />
      <Seg a={p} b={pa} color={PAC} w={8} />
      <Seg a={p} b={pb} color={PBC} w={8} />
      <Seg a={pM} b={topP} color={ORANGE} w={8} dash="12 9" o={top} />
      <Dot p={pa} />
      <Dot p={pb} />
      <Dot p={pd} color={GREEN} r={12} o={spots} />
      <Dot p={pe} color={GREEN} r={12} o={e} />
      <Dot p={p} r={12} />
      <Lbl p={sh(pa, -4, -44)} text="A" />
      <Lbl p={sh(pb, 44, -32)} text="B" />
      <Lbl p={sh(pd, -34, -34)} text="D" color={GREEN} o={spots} />
      <Lbl p={sh(pe, 34, -34)} text="E" color={GREEN} o={e} />
      <Lbl p={sh(p, 46 * Math.cos(rad(th)), -46 * Math.sin(rad(th)))} text="P" />
      <Lbl p={sh(mid(pM, topP), 30, 0)} text="9" color={ORANGE} o={top} />
      <Brk a={pa} b={pb} d={30} text="24" o={ab} />
    </Stage>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VFig ab={ease(f, wf(scene, 0, 'twenty four'), 10)} />
      <Eq x={960} y={130} center start={wf(scene, 0, 'three times')} size={64} tex={'PA = 3 \\cdot PB'} />
    </>
  );
};

const makePause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VFig vv={mk(700, 500, 24)} />
      <Eq x={600} y={120} center start={4} size={60} tex={'PA = 3 \\cdot PB'} />
      <Text x={1400} y={110} w={900} size={48} weight={800} align="center" style={fadeUp(f, 6)}>
        {'Largest area = ?'}
      </Text>
      <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
    </>
  );
};

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const [pa, pb, pd, pe] = [VV([-24, 0]), VV(mB), VV([-6, 0]), VV([12, 0])];
  const t18 = wf(scene, 0, 'eighteen');
  const t6 = wf(scene, 0, 'and six');
  const t36 = wf(scene, 1, 'thirty six');
  const t12 = wf(scene, 1, 'and twelve');
  const tsum = wf(scene, 2, 'six plus twelve', 2);
  const trad = wf(scene, 2, 'radius is nine', 2);
  const tA = wf(scene, 3, 'half of twenty four times nine', 5);
  const o0 = ease(f, t(0, 0.35), 10);
  const o1 = ease(f, t(1, 0.0), 10);
  const circ = ease(f, trad, 30);
  const top = ease(f, tA, 14);
  const th = 130 - 40 * ease(f, tA - 10, 20);
  return (
    <>
      <VFig th={th} circ={circ} spots={o0} e={o1} top={top} />
      <Stage>
        <Brk a={pa} b={pd} d={110} text="18" color={PAC} o={ease(f, t18, 10)} />
        <Brk a={pd} b={pb} d={110} text="6" color={PBC} o={ease(f, t6, 10)} />
        <Brk a={pb} b={pe} d={110} text="12" color={PBC} o={ease(f, t12, 10)} />
        <Brk a={pa} b={pe} d={190} text="36" color={PAC} o={ease(f, t36, 10)} />
        <Brk a={pd} b={pe} d={270} text="6 + 12 = 18" color={GREEN} o={ease(f, tsum, 10)} />
      </Stage>
      <Eq x={960} y={110} center start={t6 + 2} size={56} tex={'18 = 3 \\cdot 6'} out={t(1, 0.3)} />
      <Eq x={960} y={110} center start={t12 + 6} size={56} tex={'36 = 3 \\cdot 12'} out={t(2, 0.0)} />
      <Eq x={960} y={110} center start={wf(scene, 2, 'the radius', 1)} size={56} tex={'\\text{radius} = 18 \\div 2'} rest={{ tex: '= 9', start: trad }} out={wf(scene, 3, 'half')} />
      <Eq x={820} y={110} center start={wf(scene, 3, 'half') + 8} size={60} color={C.green} tex={'\\dfrac12 \\cdot 24 \\cdot 9'} rest={{ tex: '= 108', start: wf(scene, 3, 'one hundred eight') }} />
      <Badge x={1300} y={120} text="108" start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const v = mk(960, 560, 30); // whole circle (radius 240) stays above the captions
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
          <Trail c={pM} r={240} th0={130} sw={sw} />
          <circle cx={pM[0]} cy={pM[1]} r={240} fill={GREEN} opacity={0.06 * k} />
          <Seg a={pd} b={pe} color={ORANGE} w={11} o={k} />
          <Seg a={pM} b={v(pm(90))} color={ORANGE} w={9} p={k} />
          <Dot p={pa} />
          <Dot p={pb} />
          <Dot p={pd} color={GREEN} r={11} o={k} />
          <Dot p={pe} color={GREEN} r={11} o={k} />
          <Dot p={pM} color={ORANGE} r={11} o={k} />
          <Lbl p={sh(pa, -4, -44)} text="A" />
          <Lbl p={sh(pb, 28, -36)} text="B" />
          <Lbl p={sh(pd, -6, 44)} text="D" color={GREEN} o={k} />
          <Lbl p={sh(pe, 0, 44)} text="E" color={GREEN} o={k} />
          <Lbl p={sh(v(pm(90)), 92, 130)} text="radius" color={ORANGE} size={48} o={k} />
          <Boat p={p} o={1 - k} />
          <Dot p={v(pm(90))} r={12} o={k} />
        </Stage>
        <Card x={40} y={130} w={980} h={100} start={t(0, 0.2)} color={GREEN}>
          <span style={{ fontSize: 48 }}>Always twice as far: P is on a circle</span>
        </Card>
        <Card x={1060} y={130} w={820} h={100} start={t(1, 0.3)} color={ORANGE}>
          <span style={{ fontSize: 48 }}>Greatest height = the radius</span>
        </Card>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.3)} seed={7} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('Largest area of triangle PAB?'),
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

// YouTube thumbnail (`<slug>-thumb`): plain dots A, B and P at P1, PA and PB with 2x / 1x, 12 under AB. No circle, no 8, no 48.
const TM = mk(590, 470, 44);
export const Thumb: React.FC = () => {
  const A = TM(mA);
  const B = TM(mB);
  const P = TM(pm(130));
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={["Where's", 'the', <span key="x" style={{ color: C.red }}>Limit?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <rect x={0} y={0} width={680} height={640} rx={36} fill={WATER} />
        <Seg a={A} b={B} color={C.ink} w={10} />
        <Tri pts={[A, B, P]} color={GREEN} o={0.2} />
        <Seg a={P} b={A} color={PAC} w={14} />
        <Seg a={P} b={B} color={PBC} w={14} />
        <Dot p={A} r={14} />
        <Dot p={B} r={14} />
        <Dot p={P} r={16} />
        <Lbl p={sh(A, -10, -48)} text="A" size={60} />
        <Lbl p={sh(B, 34, -44)} text="B" size={60} />
        <Lbl p={sh(P, 44, -34)} text="P" size={60} />
        <Lbl p={sh(mid(P, A), -34, -30)} text="2×" color={PAC} size={72} />
        <Lbl p={sh(mid(P, B), 56, 10)} text="1×" color={PBC} size={72} />
        <Brk a={sh(A, 0, 10)} b={sh(B, 0, 10)} d={40} text="12" size={60} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
