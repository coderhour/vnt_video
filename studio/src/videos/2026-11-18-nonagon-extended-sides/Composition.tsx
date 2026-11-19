import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, Poly, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';

export const SLUG = '2026-11-18-nonagon-extended-sides';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const VIO = C.violet;
const AMB = '#f5a524';
const OK = C.green;
const RED = C.red;
const MUTED = C.muted;
const INK = '#333333';
const RX = 960; // right panel left edge
const D = '^\\circ';

// Fraction of a line where the voiced "reveal" word starts (after <short pause>), measured from the WAVs (gaps.py).
const GAP_TRI = 0.63; // triangle line 6: "The answer is <pause> sixty degrees, choice B."
const GAP_VAN = 0.635; // variant-answer line 2: "That's <pause> seventy-two degrees!"

// ---------- geometry (bank SVG coordinates, verify.py): regular nonagon + decagon, scaled up ----------
const SC = 3.6;
const OX = 110;
const OY = 195;
const w = (x: number, y: number): Pt => [OX + (x - 34) * SC, OY + (y - 34) * SC];
type Shape = { V: Pt[]; P: Pt; cen: Pt; names: string };
const mk = (v: [number, number][], p: [number, number], names: string): Shape => {
  const V = v.map(([x, y]) => w(x, y));
  const cen: Pt = [V.reduce((a, q) => a + q[0], 0) / V.length, V.reduce((a, q) => a + q[1], 0) / V.length];
  return { V, P: w(p[0], p[1]), cen, names };
};
const N9 = mk([[81.2, 176.6], [131.5, 176.6], [170.0, 144.2], [178.8, 94.7], [153.6, 51.2], [106.4, 34.0], [59.1, 51.2], [34.0, 94.7], [42.7, 144.2]], [226.0, 176.6], 'ABCDEFGHI');
const N10 = mk([[82.8, 181.3], [129.2, 181.3], [166.7, 154.1], [181.0, 110.0], [166.7, 65.9], [129.2, 38.7], [82.8, 38.7], [45.3, 65.9], [31.0, 110.0], [45.3, 154.1]], [204.2, 181.3], 'ABCDEFGHIJ');

const unit = (a: Pt, b: Pt): Pt => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpP = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const pulse = (f: number, start: number, dur = 30) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / dur)));
const pts = (p: Pt[]) => p.map((q) => q.join(',')).join(' ');
const away = (s: Shape, i: number, d: number): Pt => {
  const u = unit(s.cen, s.V[i]);
  return [s.V[i][0] + u[0] * d, s.V[i][1] + u[1] * d];
};
const toward = (s: Shape, i: number, d: number): Pt => away(s, i, -d);
const lin = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));

// ---------- small SVG helpers ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number; italic?: boolean; scale?: number }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle', weight = 900, italic = false, scale = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontStyle={italic ? 'italic' : 'normal'} fontSize={size * scale} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; p?: number }> = ({ a, b, color, w: wd = 7, o = 1, p = 1 }) =>
  o <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={wd} strokeLinecap="round" opacity={o} />;

const Dash: React.FC<{ a: Pt; b: Pt; p?: number; color?: string; w?: number; o?: number }> = ({ a, b, p = 1, color = INK, w: wd = 5, o = 1 }) =>
  p <= 0 || o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={wd} strokeDasharray="12 10" strokeLinecap="round" opacity={o} />;

/** Arc at v between the rays toward a and b (the smaller angle), label on the bisector. */
const Arc: React.FC<{ v: Pt; a: Pt; b: Pt; r?: number; color: string; o?: number; text?: string; to?: number; lr?: number; la?: number; tc?: string; size?: number; sw?: number; italic?: boolean }> = ({ v, a, b, r = 70, color, o = 1, text, to, lr, la = 0, tc, size = 46, sw = 7, italic = false }) => {
  if (o <= 0) return null;
  const ua = unit(v, a);
  const ub = unit(v, b);
  const a1 = Math.atan2(ua[1], ua[0]);
  let d = Math.atan2(ub[1], ub[0]) - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const am = a1 + d / 2 + la;
  const L = lr ?? r + 50;
  return (
    <g opacity={o}>
      <path d={`M ${v[0] + r * ua[0]} ${v[1] + r * ua[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${v[0] + r * ub[0]} ${v[1] + r * ub[1]}`} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" />
      {text && <Lbl p={[v[0] + L * Math.cos(am), v[1] + L * Math.sin(am)]} text={text} color={tc ?? color} size={size} italic={italic} o={to ?? 1} />}
    </g>
  );
};

/** Arc at v from ray a to ray b that passes through direction `via` (for a reflex angle). */
const ArcVia: React.FC<{ v: Pt; a: Pt; b: Pt; via: Pt; r?: number; color: string; o?: number; text?: string; lr?: number; la?: number; size?: number; sw?: number }> = ({ v, a, b, via, r = 60, color, o = 1, text, lr = 110, la = 0, size = 46, sw = 8 }) => {
  if (o <= 0) return null;
  const TAU = 2 * Math.PI;
  const ang = (q: Pt) => {
    const u = unit(v, q);
    return Math.atan2(u[1], u[0]);
  };
  const mod = (x: number) => ((x % TAU) + TAU) % TAU;
  const a1 = ang(a);
  const dd = mod(ang(b) - a1);
  const pos = mod(ang(via) - a1) < dd;
  const span = pos ? dd : TAU - dd;
  const am = a1 + (pos ? span / 2 : -span / 2) + la;
  const pa: Pt = [v[0] + r * Math.cos(a1), v[1] + r * Math.sin(a1)];
  const pb: Pt = [v[0] + r * Math.cos(ang(b)), v[1] + r * Math.sin(ang(b))];
  return (
    <g opacity={o}>
      <path d={`M ${pa[0]} ${pa[1]} A ${r} ${r} 0 ${span > Math.PI ? 1 : 0} ${pos ? 1 : 0} ${pb[0]} ${pb[1]}`} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" />
      {text && <Lbl p={[v[0] + lr * Math.cos(am), v[1] + lr * Math.sin(am)]} text={text} color={color} size={size} />}
    </g>
  );
};

const bis = (v: Pt, a: Pt, b: Pt, r: number): Pt => {
  const ua = unit(v, a);
  const ub = unit(v, b);
  const m = unit([0, 0], [ua[0] + ub[0], ua[1] + ub[1]]);
  return [v[0] + m[0] * r, v[1] + m[1] * r];
};
/** Label at p with a thin leader line to the arc point `arc`. */
const Leader: React.FC<{ arc: Pt; p: Pt; text: string; color: string; o: number; size?: number }> = ({ arc, p, text, color, o, size = 44 }) => {
  if (o <= 0) return null;
  const u = unit(p, arc);
  return (
    <g opacity={o}>
      <line x1={p[0] + u[0] * 56} y1={p[1] + u[1] * 56} x2={arc[0]} y2={arc[1]} stroke={color} strokeWidth={3.5} strokeLinecap="round" />
      <Lbl p={p} text={text} color={color} size={size} />
    </g>
  );
};

/** Soft pie wedge at v between rays to a and b (no number). */
const Wedge: React.FC<{ v: Pt; a: Pt; b: Pt; r: number; color: string; o: number }> = ({ v, a, b, r, color, o }) => {
  if (o <= 0) return null;
  const ua = unit(v, a);
  const ub = unit(v, b);
  const cr = ua[0] * ub[1] - ua[1] * ub[0];
  return <path d={`M ${v[0]} ${v[1]} L ${v[0] + r * ua[0]} ${v[1] + r * ua[1]} A ${r} ${r} 0 0 ${cr > 0 ? 1 : 0} ${v[0] + r * ub[0]} ${v[1] + r * ub[1]} Z`} fill={color} opacity={o * 0.35} />;
};

/** Short tick mark across segment a-b (n ticks). */
const Tick: React.FC<{ a: Pt; b: Pt; color?: string; o?: number; pulseK?: number; n?: number }> = ({ a, b, color = AMB, o = 1, pulseK = 0, n = 1 }) => {
  if (o <= 0) return null;
  const m = mid(a, b);
  const u = unit(a, b);
  const nv: Pt = [-u[1], u[0]];
  const L = 20 + 12 * pulseK;
  return (
    <g opacity={o}>
      {Array.from({ length: n }, (_, k) => {
        const off = (k - (n - 1) / 2) * 16;
        const cx = m[0] + u[0] * off;
        const cy = m[1] + u[1] * off;
        return <line key={k} x1={cx - nv[0] * L} y1={cy - nv[1] * L} x2={cx + nv[0] * L} y2={cy + nv[1] * L} stroke={color} strokeWidth={7 + 5 * pulseK} strokeLinecap="round" />;
      })}
    </g>
  );
};

// ---------- the figure ----------
type FigP = {
  s: Shape;
  draw?: number;
  letters?: number;
  ticks?: number;
  tickPulse?: number;
  ext?: number; // dashed B->P and D->P
  hi1?: number; // A->P highlighted
  hi2?: number; // E->P highlighted
  fills?: { p: Pt[]; c: string; o: number }[];
  letterP?: number;
  children?: React.ReactNode;
};
const Fig: React.FC<FigP> = ({ s, draw = 1, letters = 1, ticks = 0, tickPulse = 0, ext = 1, hi1 = 0, hi2 = 0, fills = [], letterP, children }) => {
  const n = s.V.length;
  const dc = draw > 0.8 ? 1 : 0;
  return (
    <g>
      {fills.map((fl, i) => (fl.o > 0 ? <polygon key={i} points={pts(fl.p)} fill={fl.c} opacity={fl.o} /> : null))}
      <Poly pts={s.V} progress={draw} color={INK} width={7} />
      <Seg a={s.V[0]} b={s.P} color={VIO} w={16} o={hi1} />
      <Seg a={s.V[4]} b={s.P} color={VIO} w={16} o={hi2} />
      <Dash a={s.V[1]} b={s.P} p={ext} />
      <Dash a={s.V[3]} b={s.P} p={ext} />
      {s.V.map((q, i) => (ticks > 0 && dc > 0 ? <Tick key={i} a={q} b={s.V[(i + 1) % n]} o={ticks} pulseK={tickPulse} /> : null))}
      {children}
      {s.V.map((q, i) => {
        const l = away(s, i, 44);
        return <Lbl key={i} p={l} text={s.names[i]} o={letters * dc} />;
      })}
      <Lbl p={[s.P[0] + 42, s.P[1] + 30]} text="P" o={(letterP ?? letters) * dc * ext} />
    </g>
  );
};

// ---------- HTML helpers ----------
const Eq: React.FC<{ x?: number; y: number; parts: { node: React.ReactNode; start: number }[]; end?: number; gap?: number }> = ({ x = RX, y, parts, end, gap = 14 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap, opacity: end !== undefined ? fadeTo(f, end, 0, 10) : 1 }}>
      {parts.map((p, i) => (
        <span key={i} style={{ opacity: ease(f, p.start, 12), transform: `translateY(${(1 - ease(f, p.start, 12)) * 16}px)` }}>
          {p.node}
        </span>
      ))}
    </div>
  );
};

const T: React.FC<{ t: string; size?: number; color?: string }> = ({ t, size = 54, color }) => <Tex tex={t} size={size} color={color} />;

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; bg?: string; size?: number; pad?: number; end?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, color = C.ink, bg = C.card, size = 52, pad = 30, end, solid = false, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y }}>
      <div style={{ background: solid ? color : bg, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: `4px ${pad}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
        {children}
      </div>
    </div>
  );
};

/** Red strike line through its children. */
const Strike: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', whiteSpace: 'nowrap', flexShrink: 0 }}>
      {children}
      <span style={{ position: 'absolute', left: -8, top: '50%', marginTop: -4, height: 8, width: `calc(${p * 100}% + ${p * 16}px)`, background: RED, borderRadius: 4 }} />
    </span>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x = RX, y, w: wd = 880, start, end, color, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: wd, background: C.card, borderRadius: 28, padding: '20px 34px', boxSizing: 'border-box', borderLeft: color ? `14px solid ${color}` : undefined, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 50, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, start), opacity: ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
      {children}
    </div>
  );
};

const Sticker: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; rot?: number; children: React.ReactNode }> = ({ x, y, start, end, color = RED, size = 46, rot = -3, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, border: `5px solid ${color}`, color, borderRadius: 18, padding: '4px 22px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `rotate(${rot}deg) scale(${0.85 + 0.15 * p})`, opacity: p * (end !== undefined ? fadeTo(f, end, 0, 10) : 1), boxShadow: '0 6px 20px rgba(30,40,80,0.1)' }}>
      {children}
    </div>
  );
};

// ---------- question card + choices ----------
const CHOICES = ['40°', '60°', '80°', '100°', '140°'];
const CW = 158; // choice item width
const CG = 12;
const ChoiceRow: React.FC<{ x?: number; y: number; start?: number; end?: number; pulseAt?: (i: number) => number; crossAt?: (i: number) => number; okAt?: number }> = ({ x = RX, y, start, end, pulseAt, crossAt, okAt }) => {
  const f = useCurrentFrame();
  const vis = (start !== undefined ? ease(f, start, 10) : 1) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  const ok = okAt !== undefined ? ease(f, okAt, 10) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: CG, opacity: vis, transform: `translateY(${(1 - vis) * 20}px)` }}>
      {CHOICES.map((v, i) => {
        const on = pulseAt ? pulse(f, pulseAt(i), 26) : 0;
        const cr = crossAt ? ease(f, crossAt(i), 10) : 0;
        const good = i === 1 ? ok : 0;
        const ring = good > 0.05 ? `0 0 0 ${6 * good}px ${OK}` : on > 0.05 ? `0 0 0 ${5 * on}px ${VIO}` : '0 4px 14px rgba(30,40,80,0.07)';
        return (
          <div key={v} style={{ position: 'relative', width: CW, boxSizing: 'border-box', background: good > 0.5 ? OK : C.card, color: good > 0.5 ? '#fff' : C.ink, borderRadius: 18, padding: '6px 10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 800, boxShadow: ring, transform: `scale(${1 + 0.07 * on})`, opacity: 1 - 0.55 * cr }}>
            <span style={{ color: good > 0.5 ? '#fff' : MUTED, fontSize: 30, fontWeight: 800, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {v}
            {cr > 0 && (
              <svg width={150} height={70} viewBox="0 0 150 70" style={{ position: 'absolute', left: 0, top: -2, opacity: cr }}>
                <path d="M16 12 L134 58 M134 12 L16 58" stroke={RED} strokeWidth={9} strokeLinecap="round" />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
};

const ColMark: React.FC<{ on: number; bg: string; children: React.ReactNode }> = ({ on, bg, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${bg}, ${bg})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>{children}</span>;
};

const QX = RX;
const CY = 520;
const QCard: React.FC<{ start?: number; end?: number; m?: [number, number, number, number] }> = ({ start = 0, end, m = [-999, -999, -999, -999] }) => {
  const f = useCurrentFrame();
  const z = 42;
  return (
    <div style={{ position: 'absolute', left: QX, top: 130, width: 900, background: C.card, borderRadius: 30, padding: '20px 36px', fontSize: z, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start), opacity: ease(f, start, 14) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
      <ColMark on={m[0]} bg={C.violetSoft}>
        <Tex tex="ABCDEFGHI" size={z} /> is a regular 9-sided polygon.
      </ColMark>{' '}
      <ColMark on={m[1]} bg="rgba(245,165,36,0.28)">Side <Tex tex="AB" size={z} /> is extended past <Tex tex="B" size={z} />, and side <Tex tex="ED" size={z} /> is extended past <Tex tex="D" size={z} />.</ColMark>{' '}
      <ColMark on={m[2]} bg={C.primarySoft}>The two lines meet at <Tex tex="P" size={z} />.</ColMark>{' '}
      <ColMark on={m[3]} bg={C.violetSoft}>What is the measure, in degrees, of <Tex tex="\angle BPD" size={z} />?</ColMark>
    </div>
  );
};

// ---------- walker ----------
const Robot: React.FC<{ p: Pt; h: number; o?: number }> = ({ p, h, o = 1 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${p[0]} ${p[1]}) rotate(${(h * 180) / Math.PI})`} opacity={o}>
      <polygon points="26,-15 54,0 26,15" fill={VIO} />
      <circle r={25} fill={VIO} stroke="#fff" strokeWidth={5} />
      <circle cx={8} cy={-9} r={5} fill="#fff" />
      <circle cx={8} cy={9} r={5} fill="#fff" />
    </g>
  );

const nrm = (x: number) => {
  let d = x;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  return d;
};
/** Walker along a polyline: each edge = 80% walking + 20% turning on the spot (the last edge of an open path has no turn). */
const walk = (prog: number, P: Pt[], closed: boolean) => {
  const E = closed ? P.length : P.length - 1;
  const hs = Array.from({ length: E }, (_, i) => {
    const a = P[i];
    const b = P[(i + 1) % P.length];
    return Math.atan2(b[1] - a[1], b[0] - a[0]);
  });
  const slot = Math.min(1, Math.max(0, prog)) * E;
  const i = Math.min(E - 1, Math.floor(slot));
  const fr = slot - i;
  const last = !closed && i === E - 1;
  const mv = last ? 1 : 0.8;
  const a = P[i];
  const b = P[(i + 1) % P.length];
  const nextH = hs[(i + 1) % E];
  const delta = last ? 0 : nrm(nextH - hs[i]);
  const k = fr < mv || mv >= 1 ? 0 : (fr - mv) / (1 - mv);
  let turned = 0;
  for (let j = 0; j < i; j++) turned += Math.abs(nrm(hs[(j + 1) % E] - hs[j]));
  turned += Math.abs(delta) * k;
  return {
    pos: fr < mv ? lerpP(a, b, fr / mv) : b,
    head: hs[i] + delta * k,
    turned: (turned * 180) / Math.PI,
    trail: [...P.slice(0, i + 1), fr < mv ? lerpP(a, b, fr / mv) : b],
  };
};

const Arrow: React.FC<{ from: Pt; to: Pt; color: string; o?: number; w?: number }> = ({ from, to, color, o = 1, w: wd = 12 }) => {
  if (o <= 0) return null;
  const u = unit(from, to);
  const nv: Pt = [-u[1], u[0]];
  const hd = 30;
  const base: Pt = [to[0] - u[0] * hd, to[1] - u[1] * hd];
  return (
    <g opacity={o}>
      <line x1={from[0]} y1={from[1]} x2={base[0]} y2={base[1]} stroke={color} strokeWidth={wd} strokeLinecap="round" />
      <polygon points={pts([to, [base[0] + nv[0] * 20, base[1] + nv[1] * 20], [base[0] - nv[0] * 20, base[1] - nv[1] * 20]])} fill={color} />
    </g>
  );
};

// ---------- scenes ----------
const S = N9;
const [A, B, Cc, Dd, E, Ff, G, H, I] = S.V;
const Pp = S.P;

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const q = 1 + 0.12 * pulse(f, s(0, 0.7), 24) + 0.12 * pulse(f, s(0, 0.82), 24);
  return (
    <>
      <Stage>
        <Fig s={S} draw={ease(f, 0, 18)} ext={ease(f, s(0, 0.12), 36)} letters={ease(f, 10, 10)}>
          <Lbl p={[Pp[0] + 70, Pp[1] - 70]} text="?" color={VIO} size={120} scale={q} o={ease(f, s(0, 0.45), 12)} />
        </Fig>
      </Stage>
      <Chip x={RX + 20} y={420} start={s(0, 0.62)} color={VIO} size={84} pad={40} solid>
        Guess the angle!
      </Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const hi1 = ease(f, s(1, 0.12), 10) * (1 - ease(f, s(1, 0.5), 10));
  const hi2 = ease(f, s(1, 0.5), 10) * (1 - ease(f, s(2, 0.05), 10));
  return (
    <>
      <Stage>
        <Fig s={S} ticks={ease(f, s(0, 0.35), 14)} tickPulse={pulse(f, s(0, 0.5), 40)} hi1={hi1} hi2={hi2} />
      </Stage>
      <QCard start={-30} m={[s(0, 0.3), s(1, 0.1), s(1, 0.75), s(2, 0.12)]} />
      <ChoiceRow y={CY} pulseAt={(i) => [s(2, 0.62), s(2, 0.72), s(2, 0.82), s(2, 0.9), s(2, 0.96)][i]} />
      <Chip x={RX} y={660} start={s(0, 0.5)} color={AMB} size={46}>
        all sides and angles equal
      </Chip>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const wd = ease(f, s(1, 0.2), 14);
  return (
    <>
      <Stage>
        <Fig s={S} ticks={1}>
          <Wedge v={Pp} a={S.V[1]} b={S.V[3]} r={110} color={VIO} o={wd * (0.8 + 0.2 * pulse(f, s(1, 0.3), 40))} />
        </Fig>
      </Stage>
      <QCard start={-30} end={4} />
      <ChoiceRow y={CY} end={4} />
      <Chip x={RX} y={170} start={s(0, 0.2)} color={VIO} size={54}>
        9 equal sides
      </Chip>
      <Chip x={RX} y={290} start={s(0, 0.45)} color={GRN} size={54}>
        9 equal corners
      </Chip>
      <Chip x={RX} y={410} start={s(0, 0.7)} color={AMB} size={54}>
        2 stretched sides cross at P
      </Chip>
      <Chip x={RX} y={570} start={s(1, 0.1)} color={OK} size={60} solid>
        <T t={`\\angle BPD = \\,?`} size={60} color="#fff" />
      </Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig s={S} ticks={1} />
    </Stage>
    <QCard start={-30} />
    <ChoiceRow y={CY} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.65)', transformOrigin: '1400px 720px' }}>
      <Countdown scene={scene} seconds={5} x={1400} y={750} tick={TICK} label="" />
    </div>
  </>
);

// corner angle arc at vertex i (interior), shows label
const interior = (s: Shape, i: number) => {
  const n = s.V.length;
  return [s.V[(i + n - 1) % n], s.V[(i + 1) % n]] as [Pt, Pt];
};

const Corner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const tri = Array.from({ length: 7 }, (_, k) => ease(f, s(1, 0.1 + 0.075 * k), 10));
  const fade = 1 - ease(f, s(3, 0.1), 12);
  const fills = tri.map((o, k) => ({ p: [A, S.V[k + 1], S.V[k + 2]] as Pt[], c: k % 2 ? GRN : VIO, o: o * 0.2 * fade }));
  const dg = (k: number) => ease(f, s(1, 0.1 + 0.075 * k), 14) * fade;
  const lab140 = (i: number) => ease(f, s(3, 0.78 + 0.02 * i), 8);
  const bIn = interior(S, 1);
  const bOut = ease(f, s(5, 0.7), 12);
  const dOut = ease(f, s(6, 0.45), 12);
  const apL = ease(f, s(4, 0.55), 12);
  return (
    <>
      <Stage>
        <Fig s={S} fills={fills}>
          {[2, 3, 4, 5, 6, 7].map((k) => (
            <Seg key={k} a={A} b={S.V[k]} color={INK} w={5} o={dg(k - 2)} p={ease(f, s(1, 0.1 + 0.075 * (k - 2)), 14)} />
          ))}
          <Arc v={B} a={bIn[0]} b={bIn[1]} r={60} color={VIO} o={ease(f, s(0, 0.55), 10)} />
          <Lbl p={toward(S, 1, 100)} text={f >= s(3, 0.78) ? '140°' : '?'} color={VIO} size={f >= s(3, 0.78) ? 40 : 64} o={ease(f, s(0, 0.6), 10)} />
          {[2, 3, 4, 5, 6, 7, 8, 0].map((i) => (
            <Lbl key={i} p={toward(S, i, 100)} text="140°" color={VIO} size={40} o={lab140(i === 0 ? 8 : i)} />
          ))}
          <Seg a={A} b={Pp} color={AMB} w={14} o={apL * (1 - ease(f, s(5, 0.1), 12))} />
          <Arc v={B} a={Pp} b={Cc} r={70} color={RED} text="40°" lr={128} o={bOut} />
          <Arc v={Dd} a={Cc} b={Pp} r={70} color={RED} text="40°" lr={118} la={0.18} o={dOut} />
        </Fig>
      </Stage>
      <Eq y={170} parts={[{ start: s(1, 0.6), node: <T t="9 - 2" /> }, { start: s(1, 0.78), node: <T t="=\ 7 \text{ triangles}" /> }]} />
      <Eq y={265} parts={[{ start: s(2, 0.3), node: <T t={`7 \\times 180${D}`} /> }, { start: s(2, 0.72), node: <T t={`=\\ 1260${D}`} /> }]} />
      <Eq y={360} parts={[{ start: s(3, 0.35), node: <T t={`1260${D} \\div 9`} /> }, { start: s(3, 0.8), node: <T t={`=\\ 140${D}`} color={VIO} /> }]} />
      <Chip x={RX} y={470} start={s(4, 0.55)} color={AMB} size={46} end={s(5, 0.1)}>
        A, B, P: a straight line, <T t={`180${D}`} size={46} />
      </Chip>
      <Eq y={470} parts={[{ start: s(5, 0.3), node: <T t={`\\angle PBC = 180${D} - 140${D}`} /> }, { start: s(5, 0.72), node: <T t={`=\\ 40${D}`} color={RED} /> }]} />
      <Eq y={565} parts={[{ start: s(6, 0.5), node: <T t={`\\angle CDP = 40${D}`} color={RED} /> }]} />
    </>
  );
};

const Triangle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const bd = ease(f, s(0, 0.35), 16);
  const tint = ease(f, s(0, 0.7), 14);
  const tk = ease(f, s(1, 0.4), 10);
  const lo = ease(f, s(4, 0.35), 10); // 40/20 fade out
  const sixB = ease(f, s(4, 0.55), 12);
  const sixD = ease(f, s(4, 0.88), 12);
  const eqT = ease(f, s(6, 0.1), 14);
  const gapAt = s(6, GAP_TRI);
  const okAt = gapAt + 4;
  const bpd = ease(f, s(5, 0.1), 16);
  const rowsEnd = s(6, 0.05);
  return (
    <>
      <Stage>
        <Fig
          s={S}
          fills={[
            { p: [S.V[1], Cc, Dd], c: AMB, o: 0.26 * tint },
            { p: [S.V[1], Pp, Dd], c: GRN, o: 0.16 * bpd },
          ]}
        >
          <Seg a={S.V[1]} b={Dd} color={INK} w={6} p={bd} />
          <Tick a={S.V[1]} b={Cc} o={tk} n={1} color={AMB} />
          <Tick a={Cc} b={Dd} o={tk} n={1} color={AMB} />
          <Arc v={Cc} a={S.V[1]} b={Dd} r={50} color={VIO} o={ease(f, s(2, 0.15), 12)} />
          <Leader arc={bis(Cc, S.V[1], Dd, 50)} p={[Cc[0] - 170, Cc[1] - 52]} text="140°" color={VIO} o={ease(f, s(2, 0.2), 12)} />
          <Arc v={S.V[1]} a={Pp} b={Cc} r={70} color={RED} text="40°" lr={128} o={1 - lo} to={1 - lo} />
          <Arc v={Dd} a={Cc} b={Pp} r={70} color={RED} text="40°" lr={118} la={0.18} o={1 - lo} to={1 - lo} />
          <Arc v={S.V[1]} a={Cc} b={Dd} r={105} color={GRN} o={ease(f, s(3, 0.5), 12) * (1 - lo)} />
          <Leader arc={bis(S.V[1], Cc, Dd, 105)} p={[S.V[1][0] - 35, S.V[1][1] - 78]} text="20°" color={GRN} o={ease(f, s(3, 0.8), 8) * (1 - lo)} />
          <Arc v={Dd} a={Cc} b={S.V[1]} r={105} color={GRN} o={ease(f, s(3, 0.7), 12) * (1 - lo)} />
          <Leader arc={bis(Dd, Cc, S.V[1], 105)} p={[Dd[0] - 200, Dd[1] + 37]} text="20°" color={GRN} o={ease(f, s(3, 0.88), 8) * (1 - lo)} />
          <Arc v={S.V[1]} a={Pp} b={Dd} r={70} color={OK} text="60°" lr={118} o={sixB} to={sixB} />
          <Arc v={Dd} a={Pp} b={S.V[1]} r={70} color={OK} text="60°" lr={130} o={sixD} to={sixD} la={-0.1} />
          <Arc v={Pp} a={Dd} b={S.V[1]} r={70} color={OK} text="60°" lr={125} la={-0.2} o={ease(f, s(5, 0.6), 12)} />
          <Tick a={S.V[1]} b={Pp} color={OK} n={2} o={eqT} />
          <Tick a={S.V[1]} b={Dd} color={OK} n={2} o={eqT} />
          <Tick a={Dd} b={Pp} color={OK} n={2} o={eqT} />
        </Fig>
      </Stage>
      <Chip x={RX} y={170} start={s(1, 0.75)} end={rowsEnd} color={AMB} size={54}>
        isosceles
      </Chip>
      <Chip x={RX} y={265} start={s(2, 0.15)} end={rowsEnd} color={VIO} size={44}>
        a corner of the shape
      </Chip>
      <Eq y={360} end={rowsEnd} parts={[{ start: s(2, 0.55), node: <T t={`180${D} - 140${D}`} /> }, { start: s(2, 0.85), node: <T t={`=\\ 40${D}`} color={RED} /> }]} />
      <Eq y={450} end={rowsEnd} parts={[{ start: s(3, 0.12), node: <T t={`40${D} \\div 2`} /> }, { start: s(3, 0.4), node: <T t={`=\\ 20${D}`} color={GRN} /> }]} />
      <Eq y={540} end={rowsEnd} parts={[{ start: s(4, 0.25), node: <T t={`40${D} + 20${D}`} /> }, { start: s(4, 0.5), node: <T t={`=\\ 60${D}`} color={OK} /> }]} />
      <Eq y={630} end={rowsEnd} parts={[{ start: s(5, 0.2), node: <T t={`180${D} - 60${D} - 60${D}`} /> }, { start: s(5, 0.6), node: <T t={`=\\ 60${D}`} color={OK} /> }]} />
      <Chip x={RX} y={200} start={s(6, 0.15)} color={OK} size={60} solid>
        equilateral
      </Chip>
      <ChoiceRow y={330} start={s(6, 0.4)} okAt={okAt} />
      <Confetti x={1400} y={700} start={okAt + 18} seed={7} />
      <Chime at={s(6, 0.95)} />
    </>
  );
};

const Walk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  // 1: all the way round (closed path)
  const wp1 = lin(f, s(1, 0.1), s(1, 0.88));
  const w1 = walk(wp1, S.V, true);
  // 3: A -> E
  const wp3 = lin(f, s(3, 0.12), s(3, 0.62));
  const w3 = walk(wp3, S.V.slice(0, 5), false);
  // 4: shortcut A -> P -> E
  const route: Pt[] = [A, Pp, E];
  const wp4 = lin(f, s(4, 0.35), s(4, 0.95));
  const w4 = walk(wp4, route, false);
  let pos: Pt = A;
  let head = 0;
  let trail: Pt[] = [A];
  let trailC = VIO;
  let robot = 0;
  if (f < s(2, 0.0)) {
    pos = w1.pos;
    head = w1.head;
    trail = w1.trail;
    robot = ease(f, 0, 10);
  } else if (f < s(4, 0.0)) {
    // lines 2-3: sits at B (line 2), then walks A->E (line 3)
    if (f < s(3, 0.0)) {
      pos = B;
      head = Math.atan2(S.V[2][1] - B[1], S.V[2][0] - B[0]);
      trail = [A, B];
    } else {
      pos = w3.pos;
      head = w3.head;
      trail = w3.trail;
    }
    robot = 1;
  } else {
    pos = w4.pos;
    head = w4.head;
    trail = w4.trail;
    trailC = AMB;
    robot = 1;
  }
  if (f >= s(7, 0)) robot = 0;
  const meter = Math.min(360, w1.turned);
  const ringO = ease(f, s(1, 0.05), 10) * (1 - ease(f, s(3, 0.05), 10));
  const R = 105;
  const circ = 2 * Math.PI * R;
  const tagO = (i: number) => ease(f, s(3, 0.12 + 0.5 * ((i + 1) / 4) - 0.04), 8);
  const tagP = (i: number) => (i === 0 ? B : i === 1 ? Cc : Dd);
  const sh = ease(f, s(4, 0.3), 10);
  const route2 = f >= s(4, 0.0);
  const startA = ease(f, s(3, 0.8), 12);
  const hdPulse = pulse(f, s(5, 0.25), 36);
  const uDE = unit(Dd, E);
  const turnArc = ease(f, s(6, 0.1), 12);
  const cornerArc = ease(f, s(6, 0.55), 12);
  const ray: Pt = [Pp[0] + 120, Pp[1]];
  return (
    <>
      <Stage>
        <Fig s={S}>
          {/* trail */}
          {trail.length > 1 && f < s(5, 0) && <polyline points={pts(trail)} fill="none" stroke={trailC} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" opacity={f < s(4, 0) ? 0.55 : 0.8} />}
          {f >= s(5, 0) && f < s(7, 0) && (
            <polyline points={pts(route)} fill="none" stroke={AMB} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" opacity={0.8} />
          )}
          {/* turn tags at B C D on the way A to E */}
          {[0, 1, 2].map((i) => (
            <Lbl key={i} p={away(S, i + 1, i === 2 ? 140 : 105)} text="40°" color={RED} size={44} o={f >= s(3, 0) && f < s(4, 0) ? tagO(i) : 0} scale={1 + 0.2 * pulse(f, s(3, 0.12 + 0.5 * ((i + 1) / 4) - 0.04), 14)} />
          ))}
          {/* turn at corner B shown against the straight-ahead dashed line */}
          <Arc v={B} a={Pp} b={Cc} r={70} color={RED} text="40°" lr={128} o={ease(f, s(2, 0.45), 12) * (1 - ease(f, s(3, 0.0), 10))} />
          {/* heading arrows */}
          <Arrow from={[A[0] - 140, A[1] + 0]} to={[A[0] - 14, A[1]]} color={GRN} o={startA} w={12 + 8 * hdPulse} />
          <Arrow from={[E[0] + uDE[0] * 20, E[1] + uDE[1] * 20]} to={[E[0] + uDE[0] * 140, E[1] + uDE[1] * 140]} color={GRN} o={startA} w={12 + 8 * hdPulse} />
          {/* P part */}
          <Dash a={Pp} b={ray} o={turnArc} color={VIO} w={6} />
          <Arc v={Pp} a={ray} b={Dd} r={80} color={RED} text="120°" lr={140} o={turnArc} />
          <Arc v={Pp} a={Dd} b={B} r={70} color={OK} text="60°" lr={125} la={-0.2} o={cornerArc} />
          {sh > 0 && f < s(7, 0) && <circle cx={Pp[0]} cy={Pp[1]} r={13 * sh} fill={AMB} />}
          <Robot p={pos} h={head} o={robot} />
        </Fig>
        {/* turn meter */}
        <g opacity={ringO} transform="translate(1400 470)">
          <circle r={R} fill={C.card} stroke={C.line} strokeWidth={22} />
          <circle r={R} fill="none" stroke={VIO} strokeWidth={22} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - meter / 360)} transform="rotate(-90)" />
          <text y={2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={60} fill={INK} opacity={ease(f, s(1, 0.9), 8)}>
            360°
          </text>
        </g>
      </Stage>
      <Eq y={170} end={s(7, 0.3)} parts={[{ start: s(2, 0.3), node: <T t={`360${D} \\div 9`} /> }, { start: s(2, 0.82), node: <T t={`=\\ 40${D}`} color={RED} /> }]} />
      <Eq y={265} end={s(7, 0.3)} parts={[{ start: s(3, 0.72), node: <T t={`3 \\times 40${D}`} /> }, { start: s(3, 0.86), node: <T t={`=\\ 120${D}`} color={RED} /> }]} />
      <Eq y={360} end={s(7, 0.3)} parts={[{ start: s(5, 0.6), node: <T t={`\\text{turn at } P = 120${D}`} color={RED} /> }]} />
      <Eq y={455} end={s(7, 0.3)} parts={[{ start: s(6, 0.55), node: <T t={`180${D} - 120${D}`} /> }, { start: s(6, 0.85), node: <T t={`=\\ 60${D}`} color={OK} /> }]} />
      <Card y={250} start={s(7, 0.4)} color={VIO}>
        Stretched sides? Count the turns between them.
      </Card>
      {route2 && f < s(7, 0) && null}
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const SLOT = 270;
  const gone = (i: number) => 1 - ease(f, s(i, 0.02), 10);
  const quad: Pt[] = [Pp, B, Cc, Dd];
  const q = ease(f, s(3, 0.4), 14);
  const bIn = interior(S, 1);
  const cIn = interior(S, 2);
  const reflex = ease(f, s(5, 0.55), 12);
  return (
    <>
      <Stage>
        <Fig s={S} fills={[{ p: quad, c: RED, o: 0.2 * q * (1 - ease(f, s(6, 0.1), 12)) }, { p: quad, c: OK, o: 0.18 * ease(f, s(6, 0.1), 12) }]}>
          {/* L0: 40 at B */}
          <Arc v={B} a={Pp} b={Cc} r={70} color={RED} text="40°" lr={128} to={1 - ease(f, s(5, 0.0), 8)} o={ease(f, s(0, 0.45), 12)} />
          {/* L1: 40 at D */}
          <Arc v={Dd} a={Cc} b={Pp} r={70} color={RED} text="40°" lr={118} la={0.18} to={1 - ease(f, s(5, 0.0), 8)} o={ease(f, s(1, 0.5), 12)} />
          {/* L2: two turns only */}
          <Lbl p={away(S, 1, 100)} text="40°" color={AMB} size={44} o={ease(f, s(2, 0.3), 10) * gone(3)} />
          <Lbl p={away(S, 2, 100)} text="40°" color={AMB} size={44} o={ease(f, s(2, 0.45), 10) * gone(3)} />
          {/* L4: wrong 140 at C (inside the nonagon) */}
          <Arc v={Cc} a={cIn[0]} b={cIn[1]} r={50} color={RED} text="140°" lr={100} size={40} o={ease(f, s(4, 0.35), 12) * (1 - ease(f, s(5, 0.4), 10))} />
          {/* L5: the real angle of the shape at C */}
          <ArcVia v={Cc} a={B} b={Dd} via={Pp} r={92} color={VIO} text={f < s(6, 0.1) ? "220°" : undefined} lr={162} la={0.1} o={reflex * (1 - 0.6 * ease(f, s(6, 0.1), 10))} />
          <Arc v={Pp} a={Dd} b={B} r={70} color={OK} text="60°" lr={125} la={-0.2} o={ease(f, s(6, 0.55), 12)} />
          <Lbl p={bIn[0]} text="" o={0} />
        </Fig>
      </Stage>
      <ChoiceRow
        y={150}
        pulseAt={(i) => [s(0, 0.05), s(1, 0.05), s(2, 0.05), s(3, 0.05), -999][i] ?? -999}
        crossAt={(i) => [s(0, 0.92), 1e9, s(1, 0.92), s(2, 0.92), s(4, 0.92)][i] ?? 1e9}
        okAt={s(6, 0.95)}
      />
      <Sticker x={RX} y={SLOT} start={s(0, 0.45)} end={s(1, 0.02)} size={46}>
        40° is at B, not at P
      </Sticker>
      <Eq y={SLOT} end={s(2, 0.02)} parts={[{ start: s(1, 0.45), node: <T t={`40${D} + 40${D}`} /> }, { start: s(1, 0.7), node: <T t={`=\\ 80${D}`} color={RED} /> }]} />
      <Eq y={SLOT} end={s(3, 0.02)} parts={[{ start: s(2, 0.5), node: <Strike start={s(2, 0.82)}><T t={`180${D} - 2 \\times 40${D}`} /></Strike> }, { start: s(2, 0.75), node: <Strike start={s(2, 0.82)}><T t={`=\\ 100${D}`} color={RED} /></Strike> }]} />
      <Eq y={SLOT} parts={[{ start: s(3, 0.6), node: <T t={`PBCD\\ \\text{angles add to } 360${D}`} size={48} /> }]} />
      <Eq y={SLOT + 100} parts={[{ start: s(4, 0.3), node: <Strike start={s(4, 0.86)}><T t={`360${D} - 40${D} - 40${D} - 140${D} = 140${D}`} size={46} color={RED} /></Strike> }]} />
      <Eq y={SLOT + 200} parts={[{ start: s(5, 0.4), node: <T t={`360${D} - 140${D}`} /> }, { start: s(5, 0.7), node: <T t={`=\\ 220${D}`} color={VIO} /> }]} />
      <Eq y={SLOT + 300} parts={[{ start: s(6, 0.3), node: <T t={`360${D} - 40${D} - 40${D} - 220${D} = 60${D}`} size={46} color={OK} /> }]} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const V = N10;
  return (
    <>
      <Stage>
        <Fig s={V} draw={ease(f, 0, 24)} ext={ease(f, s(1, 0.1), 30)} ticks={ease(f, s(0, 0.6), 12)} tickPulse={pulse(f, s(0, 0.7), 30)} letters={ease(f, 12, 10)} />
      </Stage>
      <Card y={190} start={s(0, 0.25)} color={VIO}>
        <T t="ABCDEFGHIJ" size={50} /> is a regular 10-sided polygon.
      </Card>
      <Card y={430} start={s(1, 0.12)} color={GRN}>
        <T t="AB" size={50} /> goes past <T t="B" size={50} />, <T t="ED" size={50} /> goes past <T t="D" size={50} />, and they meet at <T t="P" size={50} />.
        <div style={{ marginTop: 6 }}>
          <T t={`\\angle BPD = \\,?`} size={60} color={VIO} />
        </div>
      </Card>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig s={N10} ticks={1} />
    </Stage>
    <Card y={170} start={-30} color={VIO}>
      <T t="ABCDEFGHIJ" size={50} /> is a regular 10-sided polygon.
    </Card>
    <Card y={362} start={-30} color={GRN}>
      <T t={`\\angle BPD = \\,?`} size={60} color={VIO} />
    </Card>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.7)', transformOrigin: '1400px 500px' }}>
      <Countdown scene={scene} seconds={5} x={1400} y={730} tick={TICK} />
    </div>
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const V = N10;
  const [vA, vB, vC, vD, vE] = V.V;
  const vP = V.P;
  const gapAt = s(2, GAP_VAN);
  const p72 = ease(f, gapAt, 12);
  const y0 = 170;
  const dy = 88;
  const SZ = 48;
  const tag = (k: number) => ease(f, s(1, 0.18 + 0.1 * k), 8);
  const lo = ease(f, s(5, 0.15), 10);
  const tagGone = 1 - ease(f, s(2, 0.08), 10);
  const bdc = ease(f, s(4, 0.1), 14);
  return (
    <>
      <Stage>
        <Fig s={V} fills={[{ p: [vB, vC, vD], c: AMB, o: 0.26 * bdc }, { p: [vB, vP, vD], c: GRN, o: 0.16 * ease(f, s(5, 0.5), 14) }]}>
          <Seg a={vB} b={vD} color={INK} w={6} p={bdc} />
          {[1, 2, 3].map((i, k) => (
            <Lbl key={i} p={away(V, i, i === 3 ? 140 : i === 2 ? 112 : 105)} text="36°" color={RED} size={44} o={tag(k) * tagGone} />
          ))}
          <Arc v={vP} a={vD} b={vB} r={70} color={OK} o={p72} />
          <Lbl p={[vP[0] + 100, vP[1] - 50]} text="72°" color={OK} size={46} o={p72} />
          <Arc v={vC} a={vB} b={vD} r={45} color={VIO} o={ease(f, s(3, 0.6), 12)} />
          <Leader arc={bis(vC, vB, vD, 45)} p={[vC[0] - 165, vC[1] - 35]} text="144°" color={VIO} size={40} o={ease(f, s(3, 0.68), 12)} />
          <Arc v={vB} a={vC} b={vD} r={100} color={GRN} o={ease(f, s(4, 0.7), 12) * (1 - lo)} />
          <Leader arc={bis(vB, vC, vD, 100)} p={[vB[0] - 35, vB[1] - 90]} text="18°" color={GRN} size={40} o={ease(f, s(4, 0.8), 12) * (1 - lo)} />
          <Arc v={vD} a={vC} b={vB} r={100} color={GRN} o={ease(f, s(4, 0.78), 12) * (1 - lo)} />
          <Leader arc={bis(vD, vC, vB, 100)} p={[vD[0] - 200, vD[1] + 40]} text="18°" color={GRN} size={40} o={ease(f, s(4, 0.86), 12) * (1 - lo)} />
          <Arc v={vB} a={vP} b={vD} r={70} color={OK} text="54°" lr={102} size={42} o={ease(f, s(5, 0.35), 12)} />
          <Arc v={vD} a={vP} b={vB} r={70} color={OK} text="54°" lr={130} size={42} o={ease(f, s(5, 0.42), 12)} la={-0.1} />
          <Lbl p={vE} text="" o={0} />
        </Fig>
      </Stage>
      <Eq y={y0} parts={[{ start: s(0, 0.4), node: <T t={`360${D} \\div 10`} size={SZ} /> }, { start: s(0, 0.8), node: <T t={`=\\ 36${D}`} size={SZ} color={RED} /> }]} />
      <Eq y={y0 + dy} parts={[{ start: s(1, 0.7), node: <T t={`3 \\times 36${D}`} size={SZ} /> }, { start: s(1, 0.85), node: <T t={`=\\ 108${D}`} size={SZ} color={RED} /> }]} />
      <Eq y={y0 + 2 * dy} parts={[{ start: s(2, 0.15), node: <T t={`180${D} - 108${D}`} size={SZ} /> }, { start: gapAt, node: <T t={`=\\ 72${D}`} size={SZ} color={OK} /> }]} />
      <Eq y={y0 + 3 * dy} parts={[{ start: s(3, 0.5), node: <T t={`180${D} - 36${D}`} size={SZ} /> }, { start: s(3, 0.78), node: <T t={`=\\ 144${D}`} size={SZ} color={VIO} /> }]} />
      <Eq y={y0 + 4 * dy} parts={[{ start: s(4, 0.45), node: <T t={`(180${D} - 144${D}) \\div 2`} size={SZ} /> }, { start: s(4, 0.8), node: <T t={`=\\ 18${D}`} size={SZ} color={GRN} /> }]} />
      <Eq y={y0 + 5 * dy} parts={[{ start: s(5, 0.15), node: <T t={`36${D} + 18${D}`} size={SZ} /> }, { start: s(5, 0.3), node: <T t={`=\\ 54${D}`} size={SZ} color={OK} /> }]} />
      <Eq y={y0 + 6 * dy} parts={[{ start: s(5, 0.55), node: <T t={`180${D} - 54${D} - 54${D}`} size={SZ} /> }, { start: s(5, 0.82), node: <T t={`=\\ 72${D}`} size={SZ} color={OK} /> }]} />
      <Chime at={s(2, 0.97)} />
      {void vA}
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const route: Pt[] = [A, Pp, E];
  const p = lin(f, s(0, 0.25), s(0, 0.9));
  const w4 = walk(p, route, false);
  return (
    <>
      <Stage>
        <Fig s={S} ticks={0}>
          <polyline points={pts(w4.trail)} fill="none" stroke={AMB} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" opacity={0.8} />
          <Robot p={w4.pos} h={w4.head} />
        </Fig>
      </Stage>
      <Card y={170} start={s(0, 0.15)} color={VIO}>
        Walk from one extended side to the other. Add up the turns.
      </Card>
      <Card y={470} start={s(1, 0.3)} color={GRN}>
        <T t={`\\text{total} < 180${D}`} size={52} />
        <div style={{ marginTop: 6 }}>
          <T t={`\\text{angle} = 180${D} - \\text{total}`} size={52} color={OK} />
        </div>
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  corner: Corner,
  triangle: Triangle,
  walk: Walk,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the nonagon with the two stretched sides and a big "?" at P. No numbers, no triangle BPD, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Sharp', <span key="a" style={{ color: C.violet }}>Is P?</span>]}>
    <svg viewBox="60 130 880 640" style={{ width: '100%', height: '100%' }}>
      <Poly pts={S.V} color={INK} width={10} />
      <Seg a={A} b={Pp} color={INK} w={10} o={0.0001} />
      <Dash a={B} b={Pp} w={9} />
      <Dash a={Dd} b={Pp} w={9} />
      <Lbl p={[Pp[0] + 40, Pp[1] - 30]} text="?" color={VIO} size={230} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
void clamp;
