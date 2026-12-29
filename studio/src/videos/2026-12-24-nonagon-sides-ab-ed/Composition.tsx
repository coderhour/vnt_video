import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, Poly, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import WORDS from './words.json';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';

export const SLUG = '2026-12-24-nonagon-sides-ab-ed';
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

const INF = 1e9;
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws if it isn't there. */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer reveals and chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry (bank SVG coordinates, verify.py): regular nonagon, scaled up ----------
const SC = 3.6;
const OX = 110;
const OY = 195;
const w = (x: number, y: number): Pt => [OX + (x - 34) * SC, OY + (y - 34) * SC];
type Shape = { V: Pt[]; P: Pt; cen: Pt; names: string; inside?: number[] }; // inside: letters drawn inside the corner
const mk = (v: [number, number][], p: [number, number], names: string): Shape => {
  const V = v.map(([x, y]) => w(x, y));
  const cen: Pt = [V.reduce((a, q) => a + q[0], 0) / V.length, V.reduce((a, q) => a + q[1], 0) / V.length];
  return { V, P: w(p[0], p[1]), cen, names };
};
const N9 = mk([[81.2, 176.6], [131.5, 176.6], [170.0, 144.2], [178.8, 94.7], [153.6, 51.2], [106.4, 34.0], [59.1, 51.2], [34.0, 94.7], [42.7, 144.2]], [226.0, 176.6], 'ABCDEFGHI');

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
const Arc: React.FC<{ v: Pt; a: Pt; b: Pt; r?: number; color: string; o?: number; text?: string; to?: number; lr?: number; la?: number; tc?: string; size?: number; sw?: number; italic?: boolean }> = ({ v, a, b, r = 70, color, o = 1, text, to, lr, la = 0, tc, size = 48, sw = 7, italic = false }) => {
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
const ArcVia: React.FC<{ v: Pt; a: Pt; b: Pt; via: Pt; r?: number; color: string; o?: number; text?: string; lr?: number; la?: number; size?: number; sw?: number }> = ({ v, a, b, via, r = 60, color, o = 1, text, lr = 110, la = 0, size = 48, sw = 8 }) => {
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
const Leader: React.FC<{ arc: Pt; p: Pt; text: string; color: string; o: number; size?: number }> = ({ arc, p, text, color, o, size = 48 }) => {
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
        const l = s.inside?.includes(i) ? toward(s, i, 44) : away(s, i, 44);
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

const T: React.FC<{ t: string; size?: number; color?: string }> = ({ t, size = 56, color }) => <Tex tex={t} size={size} color={color} />;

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

const Sticker: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; rot?: number; children: React.ReactNode }> = ({ x, y, start, end, color = RED, size = 48, rot = -3, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, border: `5px solid ${color}`, color, borderRadius: 18, padding: '4px 22px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `rotate(${rot}deg) scale(${0.85 + 0.15 * p})`, opacity: p * (end !== undefined ? fadeTo(f, end, 0, 10) : 1), boxShadow: '0 6px 20px rgba(30,40,80,0.1)' }}>
      {children}
    </div>
  );
};

// ---------- question card + choices ----------
const CHOICES = ['40°', '60°', '80°', '120°', '140°'];
const CW = 176; // choice item width
const CG = 8;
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
          <div key={v} style={{ position: 'relative', width: CW, boxSizing: 'border-box', background: good > 0.5 ? OK : C.card, color: good > 0.5 ? '#fff' : C.ink, borderRadius: 18, padding: '6px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, boxShadow: ring, transform: `scale(${1 + 0.07 * on})`, opacity: 1 - 0.55 * cr }}>
            <span style={{ color: good > 0.5 ? '#fff' : MUTED, fontSize: 48, fontWeight: 800, marginRight: 4 }}>{'ABCDE'[i]}</span>
            {v}
            {cr > 0 && (
              <svg width={150} height={70} viewBox="0 0 150 70" style={{ position: 'absolute', left: (CW - 150) / 2, top: 4, opacity: cr }}>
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
const CY = 550;
const QCard: React.FC<{ start?: number; end?: number; m?: [number, number, number, number] }> = ({ start = 0, end, m = [INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  const z = 48;
  return (
    <div style={{ position: 'absolute', left: QX, top: 130, width: 920, background: C.card, borderRadius: 30, padding: '20px 36px', fontSize: z, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start), opacity: ease(f, start, 14) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
      <ColMark on={m[0]} bg={C.violetSoft}>
        <Tex tex="ABCDEFGHI" size={z} /> is a regular nonagon (9 sides).
      </ColMark>{' '}
      <ColMark on={m[1]} bg="rgba(245,165,36,0.28)">Side <Tex tex="AB" size={z} /> is extended past <Tex tex="B" size={z} />, and side <Tex tex="ED" size={z} /> is extended past <Tex tex="D" size={z} />.</ColMark>{' '}
      <ColMark on={m[2]} bg={C.primarySoft}>They meet at <Tex tex="P" size={z} />.</ColMark>{' '}
      <ColMark on={m[3]} bg={C.violetSoft}>What is the measure of <Tex tex="\angle BPD" size={z} />?</ColMark>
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
  const how = wf(scene, 0, 'how');
  const q = 1 + 0.12 * pulse(f, how, 24) + 0.12 * pulse(f, how + 14, 24);
  return (
    <>
      <Stage>
        <Fig s={S} draw={ease(f, 0, 18)} ext={ease(f, wf(scene, 0, 'grows'), 36)} letters={ease(f, 10, 10)}>
          <Lbl p={[Pp[0] + 70, Pp[1] - 70]} text="?" color={VIO} size={120} scale={q} o={ease(f, wf(scene, 0, 'corner'), 12)} />
        </Fig>
      </Stage>
      <Chip x={RX + 20} y={420} start={wf(scene, 0, 'new')} color={VIO} size={84} pad={40} solid>
        New corner: P
      </Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s2 = wf(scene, 1, 'side', 0, 0, 1);
  const hi1 = ease(f, wf(scene, 1, 'side'), 10) * (1 - ease(f, s2, 10));
  const hi2 = ease(f, s2, 10) * (1 - ease(f, at(scene, 2, 0.05), 10));
  const pu = sq(scene, 3, 'forty sixty eighty twenty forty');
  return (
    <>
      <Stage>
        <Fig s={S} ticks={ease(f, wf(scene, 0, 'sides'), 14)} tickPulse={pulse(f, wf(scene, 0, 'angles'), 40)} hi1={hi1} hi2={hi2} />
      </Stage>
      <QCard start={-30} m={[wf(scene, 0, 'regular'), wf(scene, 1, 'side'), wf(scene, 1, 'they'), wf(scene, 2, 'what')]} />
      <ChoiceRow y={CY} pulseAt={(i) => pu[i]} />
      <Chip x={RX} y={670} start={wf(scene, 0, 'all')} color={AMB} size={48}>
        all sides and angles equal
      </Chip>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const wd = ease(f, wf(scene, 1, 'angle'), 14);
  return (
    <>
      <Stage>
        <Fig s={S} ticks={1}>
          <Wedge v={Pp} a={S.V[1]} b={S.V[3]} r={110} color={VIO} o={wd * (0.8 + 0.2 * pulse(f, wf(scene, 1, 'angle') + 10, 40))} />
        </Fig>
      </Stage>
      <QCard start={-30} m={[INF, INF, INF, wf(scene, 1, 'angle')]} />
      <ChoiceRow y={CY} />
      <Chip x={RX} y={644} start={wf(scene, 0, 'sides')} color={VIO} size={48}>
        9 equal sides
      </Chip>
      <Chip x={RX + 440} y={644} start={wf(scene, 0, 'corners')} color={GRN} size={48}>
        9 equal corners
      </Chip>
      <Chip x={RX} y={740} start={wf(scene, 0, 'stretched')} color={AMB} size={48}>
        2 stretched sides cross at P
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
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.5)', transformOrigin: '1400px 738px' }}>
      <Countdown scene={scene} seconds={5} x={1400} y={768} tick={TICK} label="" />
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
  const at140 = wf(scene, 3, 'one hundred forty');
  const lab140 = (i: number) => ease(f, at140 + i, 8);
  const bIn = interior(S, 1);
  const bOut = ease(f, wf(scene, 5, 'forty degrees'), 12);
  const dOut = ease(f, wf(scene, 6, 'angle c d p'), 12);
  const dNum = ease(f, wf(scene, 6, 'forty'), 12);
  const apL = ease(f, wf(scene, 4, 'a b p'), 12);
  return (
    <>
      <Stage>
        <Fig s={S} fills={fills}>
          {[2, 3, 4, 5, 6, 7].map((k) => (
            <Seg key={k} a={A} b={S.V[k]} color={INK} w={5} o={dg(k - 2)} p={ease(f, s(1, 0.1 + 0.075 * (k - 2)), 14)} />
          ))}
          <Arc v={B} a={bIn[0]} b={bIn[1]} r={60} color={VIO} o={ease(f, s(0, 0.55), 10)} />
          <Lbl p={toward(S, 1, 100)} text={f >= at140 ? '140°' : '?'} color={VIO} size={f >= at140 ? 48 : 64} o={ease(f, s(0, 0.6), 10)} />
          {[2, 3, 4, 5, 6, 7, 8, 0].map((i) => (
            <Lbl key={i} p={[toward(S, i, 100)[0] - (i === 0 ? 14 : 0), toward(S, i, 100)[1]]} text="140°" color={VIO} size={48} o={lab140(i === 0 ? 8 : i)} />
          ))}
          <Seg a={A} b={Pp} color={AMB} w={14} o={apL * (1 - ease(f, s(5, 0.1), 12))} />
          <Arc v={B} a={Pp} b={Cc} r={70} color={RED} text="40°" lr={128} o={bOut} />
          <Arc v={Dd} a={Cc} b={Pp} r={70} color={RED} text="40°" lr={148} o={dOut} to={dNum} />
        </Fig>
      </Stage>
      <Eq y={170} parts={[{ start: wf(scene, 1, 'nine minus two'), node: <T t="9 - 2" /> }, { start: wf(scene, 1, 'seven'), node: <T t="=\ 7 \text{ triangles}" /> }]} />
      <Eq y={265} parts={[{ start: wf(scene, 2, 'seven times'), node: <T t={`7 \\times 180${D}`} /> }, { start: wf(scene, 2, 'one thousand'), node: <T t={`=\\ 1260${D}`} /> }]} />
      <Eq y={360} parts={[{ start: wf(scene, 3, 'one thousand'), node: <T t={`1260${D} \\div 9`} /> }, { start: at140, node: <T t={`=\\ 140${D}`} color={VIO} /> }]} />
      <Chip x={RX} y={470} start={wf(scene, 4, 'a b p')} color={AMB} size={48} end={s(5, 0.2)}>
        A, B, P: a straight line, <span style={{ opacity: ease(f, wf(scene, 4, 'one hundred eighty'), 10) }}><T t={`180${D}`} size={48} /></span>
      </Chip>
      <Eq y={470} parts={[{ start: wf(scene, 5, 'one hundred eighty'), node: <T t={`\\angle PBC = 180${D} - 140${D}`} /> }, { start: wf(scene, 5, 'forty degrees'), node: <T t={`=\\ 40${D}`} color={RED} /> }]} />
      <Eq y={565} parts={[{ start: wf(scene, 6, 'angle c d p'), node: <T t="\angle CDP" color={RED} /> }, { start: wf(scene, 6, 'forty'), node: <T t={`=\\ 40${D}`} color={RED} /> }]} />
    </>
  );
};

/** "= box" until the answer is said, then "= value". */
const Rev: React.FC<{ at: number; v: string; color: string }> = ({ at: a, v, color }) => {
  const f = useCurrentFrame();
  return f >= a ? (
    <T t={`=\\ ${v}${D}`} size={56} color={color} />
  ) : (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14 }}>
      <T t="=" size={56} />
      <span style={{ width: 64, height: 64, border: `6px solid ${MUTED}`, borderRadius: 12, boxSizing: 'border-box' }} />
    </span>
  );
};

const Triangle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const bd = ease(f, s(0, 0.35), 16);
  const tint = ease(f, s(0, 0.7), 14);
  const tk = ease(f, wf(scene, 1, 'both'), 10);
  const loB = ease(f, wf(scene, 4, 'which is sixty') - 6, 10); // 40 and 20 stay up while they are added
  const loD = ease(f, wf(scene, 4, 'sixty too') - 10, 10);
  const no140 = 1 - ease(f, s(5, 0), 10);
  const sixB = ease(f, wf(scene, 4, 'which is sixty', 2), 12);
  const sixD = ease(f, wf(scene, 4, 'sixty too'), 12);
  const eqT = ease(f, wf(scene, 7, 'so'), 14);
  const rev = lineEnd(scene, 6);
  const okAt = rev + 4;
  const bpd = ease(f, s(5, 0.1), 16);
  const named = wf(scene, 7, 'equilateral');
  const rowsEnd = named - 12;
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
          <Tick a={S.V[1]} b={Cc} o={tk * (1 - loB)} n={1} color={AMB} />
          <Tick a={Cc} b={Dd} o={tk * (1 - loD)} n={1} color={AMB} />
          <Arc v={Cc} a={S.V[1]} b={Dd} r={50} color={VIO} o={ease(f, wf(scene, 2, 'top angle'), 12) * no140} />
          <Leader arc={bis(Cc, S.V[1], Dd, 50)} p={[Cc[0] - 170, Cc[1] - 52]} text="140°" color={VIO} o={ease(f, wf(scene, 2, 'one hundred forty'), 12) * no140} />
          <Arc v={S.V[1]} a={Pp} b={Cc} r={70} color={RED} text="40°" lr={128} o={1 - loB} />
          <Arc v={Dd} a={Cc} b={Pp} r={70} color={RED} text="40°" lr={148} o={1 - loD} />
          <Arc v={S.V[1]} a={Cc} b={Dd} r={105} color={GRN} o={ease(f, wf(scene, 3, 'c b d'), 12) * (1 - loB)} />
          <Leader arc={bis(S.V[1], Cc, Dd, 105)} p={[S.V[1][0] - 35, S.V[1][1] - 78]} text="20°" color={GRN} o={ease(f, wf(scene, 3, 'twenty'), 8) * (1 - loB)} />
          <Arc v={Dd} a={Cc} b={S.V[1]} r={105} color={GRN} o={ease(f, wf(scene, 3, 'c d b'), 12) * (1 - loD)} />
          <Leader arc={bis(Dd, Cc, S.V[1], 105)} p={[Dd[0] - 200, Dd[1] + 37]} text="20°" color={GRN} o={ease(f, wf(scene, 3, 'twenty') + 6, 8) * (1 - loD)} />
          <Arc v={S.V[1]} a={Pp} b={Dd} r={70} color={OK} text="60°" lr={128} la={0.17} o={sixB} />
          <Arc v={Dd} a={Pp} b={S.V[1]} r={70} color={OK} text="60°" lr={148} la={-0.17} o={sixD} />
          <Arc v={Pp} a={Dd} b={S.V[1]} r={70} color={OK} text="60°" lr={125} la={-0.2} o={ease(f, rev, 12)} />
          <Tick a={S.V[1]} b={Pp} color={OK} n={2} o={eqT} />
          <Tick a={S.V[1]} b={Dd} color={OK} n={2} o={eqT} />
          <Tick a={lerpP(Dd, Pp, 0.2)} b={Pp} color={OK} n={2} o={eqT} />
        </Fig>
      </Stage>
      <Chip x={RX} y={158} start={wf(scene, 1, 'isosceles')} end={rowsEnd} color={AMB} size={54}>
        isosceles
      </Chip>
      <Chip x={RX} y={265} start={s(2, 0.15)} end={rowsEnd} color={VIO} size={48}>
        a corner of the shape
      </Chip>
      <Eq y={355} end={rowsEnd} parts={[{ start: wf(scene, 2, 'one hundred eighty'), node: <T t={`180${D} - 140${D}`} size={56} /> }, { start: wf(scene, 2, 'leaves forty', 1), node: <T t={`=\\ 40${D}`} size={56} color={RED} /> }]} />
      <Eq y={440} end={rowsEnd} parts={[{ start: wf(scene, 3, 'evenly'), node: <T t={`40${D} \\div 2`} size={56} /> }, { start: wf(scene, 3, 'twenty'), node: <T t={`=\\ 20${D}`} size={56} color={GRN} /> }]} />
      <Eq y={525} end={rowsEnd} parts={[{ start: wf(scene, 4, 'forty plus'), node: <T t={`\\angle PBD = 40${D} + 20${D}`} size={56} /> }, { start: wf(scene, 4, 'which is sixty', 2), node: <T t={`=\\ 60${D}`} size={56} color={OK} /> }]} />
      <Eq y={605} end={rowsEnd} parts={[{ start: wf(scene, 4, 'sixty too'), node: <T t={`\\angle PDB = 60${D}`} size={56} color={OK} /> }]} />
      <Eq y={690} parts={[{ start: wf(scene, 5, 'one hundred eighty'), node: <T t={`180${D} - 60${D} - 60${D}`} size={56} /> }, { start: wf(scene, 5, 'leaves'), node: <Rev at={rev} v="60" color={OK} /> }]} />
      <Chip x={RX} y={200} start={named} color={OK} size={60} solid>
        equilateral
      </Chip>
      <ChoiceRow y={775} start={s(6, 0)} okAt={okAt} />
      <Confetti x={1400} y={400} start={okAt + 18} seed={7} />
      <Chime at={rev} />
    </>
  );
};

const Walk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  // 1: all the way round (closed path)
  const wp1 = lin(f, s(1, 0.02), wf(scene, 1, 'three hundred'));
  const w1 = walk(wp1, S.V, true);
  // 3: A -> E
  const wp3 = lin(f, s(3, 0.21), s(3, 0.69)) // turns at B, C, D land on the spoken letters;
  const w3 = walk(wp3, S.V.slice(0, 5), false);
  // 4: shortcut A -> P -> E
  const route: Pt[] = [A, Pp, E];
  const wp4 = lin(f, s(4, 0.32), s(5, 0)) // reaches P on "to P", turns on "turn once";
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
  const tagAt = sq(scene, 3, 'turn b c d').slice(1);
  const tagO = (i: number) => ease(f, tagAt[i], 8);
  const sh = ease(f, s(4, 0.3), 10);
  const startA = ease(f, s(3, 0.8), 12);
  const hdPulse = pulse(f, s(5, 0.25), 36);
  const uDE = unit(Dd, E);
  const turnArc = ease(f, s(6, 0.1), 12);
  const cornerArc = ease(f, wf(scene, 6, 'corner'), 12);
  const again = wf(scene, 6, 'sixty again');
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
            <Lbl key={i} p={away(S, i + 1, [105, 125, 140][i])} text="40°" color={RED} size={48} o={f >= s(3, 0) && f < s(4, 0) ? tagO(i) : 0} scale={1 + 0.2 * pulse(f, tagAt[i], 14)} />
          ))}
          {/* turn at corner B shown against the straight-ahead dashed line */}
          <Arc v={B} a={Pp} b={Cc} r={70} color={RED} text="40°" lr={128} o={ease(f, wf(scene, 2, 'forty'), 12) * (1 - ease(f, s(3, 0.0), 10))} />
          {/* heading arrows */}
          <Arrow from={[A[0] - 140, A[1] + 0]} to={[A[0] - 14, A[1]]} color={GRN} o={startA} w={12 + 8 * hdPulse} />
          <Arrow from={[E[0] + uDE[0] * 20, E[1] + uDE[1] * 20]} to={[E[0] + uDE[0] * 140, E[1] + uDE[1] * 140]} color={GRN} o={startA} w={12 + 8 * hdPulse} />
          {/* P part */}
          <Dash a={Pp} b={ray} o={turnArc} color={VIO} w={6} />
          <Arc v={Pp} a={ray} b={Dd} r={80} color={RED} text="120°" lr={140} o={turnArc} />
          <Arc v={Pp} a={Dd} b={B} r={70} color={OK} text="60°" lr={125} la={-0.2} o={cornerArc} to={ease(f, again, 10)} />
          {sh > 0 && f < s(7, 0) && <circle cx={Pp[0]} cy={Pp[1]} r={13 * sh} fill={AMB} />}
          <Robot p={pos} h={head} o={robot} />
        </Fig>
        {/* turn meter */}
        <g opacity={ringO} transform="translate(1400 470)">
          <circle r={R} fill={C.card} stroke={C.line} strokeWidth={22} />
          <circle r={R} fill="none" stroke={VIO} strokeWidth={22} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - meter / 360)} transform="rotate(-90)" />
          <text y={2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={60} fill={INK} opacity={ease(f, wf(scene, 1, 'three hundred'), 8)}>
            360°
          </text>
        </g>
      </Stage>
      <Eq y={170} end={s(7, 0.3)} parts={[{ start: wf(scene, 2, 'three hundred'), node: <T t={`360${D} \\div 9`} /> }, { start: wf(scene, 2, 'forty'), node: <T t={`=\\ 40${D}`} color={RED} /> }]} />
      <Eq y={265} end={s(7, 0.3)} parts={[{ start: wf(scene, 3, 'three times'), node: <T t={`3 \\times 40${D}`} /> }, { start: wf(scene, 3, 'one hundred'), node: <T t={`=\\ 120${D}`} color={RED} /> }]} />
      <Eq y={360} end={s(7, 0.3)} parts={[{ start: wf(scene, 5, 'one turn'), node: <T t={'\\text{turn at } P'} color={RED} /> }, { start: wf(scene, 5, 'one hundred'), node: <T t={`=\\ 120${D}`} color={RED} /> }]} />
      <Eq y={455} end={s(7, 0.3)} parts={[{ start: wf(scene, 6, 'one hundred eighty'), node: <T t={`180${D} - 120${D}`} /> }, { start: again, node: <T t={`=\\ 60${D}`} color={OK} /> }]} />
      <Card y={250} start={s(7, 0.4)} color={VIO}>
        Stretched sides? Count the turns between them.
      </Card>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const SLOT = 270;
  const bIn = interior(S, 1);
  const ray: Pt = [Pp[0] + 120, Pp[1]]; // B-P carried on past P
  const turnAt = wf(scene, 2, 'robot');
  const turn = lin(f, turnAt, turnAt + 40);
  const headD = Math.atan2(Dd[1] - Pp[1], Dd[0] - Pp[0]);
  const g3 = 1 - ease(f, s(3, 0), 10);
  const want = wf(scene, 3, 'want');
  return (
    <>
      <Stage>
        <Fig s={S}>
          {/* L1: 40 at B; L2: the one at D joins (both kept while the three outside angles are counted) */}
          <Arc v={B} a={Pp} b={Cc} r={70} color={RED} text="40°" lr={128} to={g3} o={ease(f, wf(scene, 0, 'angle'), 12) * g3} />
          <Arc v={Dd} a={Cc} b={Pp} r={70} color={RED} text="40°" lr={148} to={g3} o={ease(f, wf(scene, 1, 'two'), 12) * g3} />
          {/* L3: the third outside angle, at C (makes room for the 60° at P) */}
          <Lbl p={away(S, 2, 125)} text="40°" color={RED} size={48} o={ease(f, wf(scene, 2, 'three'), 10) * (1 - ease(f, turnAt, 10))} />
          {/* L3: the turn at P */}
          <Dash a={Pp} b={ray} o={ease(f, turnAt, 12) * g3} color={VIO} w={6} />
          <Arc v={Pp} a={ray} b={Dd} r={80} color={RED} text="120°" lr={140} o={ease(f, turnAt + 30, 12) * g3} />
          <Arc v={Pp} a={Dd} b={B} r={70} color={OK} text="60°" lr={125} la={-0.2} sw={7 + 7 * pulse(f, want, 40)} o={ease(f, wf(scene, 2, 'corner inside'), 12)} />
          <Robot p={Pp} h={headD * turn} o={ease(f, turnAt, 10) * g3} />
          {/* L4: angle ABC is a corner of the shape, then the angle at P */}
          <Arc v={B} a={bIn[0]} b={bIn[1]} r={60} color={VIO} text="140°" lr={105} o={ease(f, wf(scene, 3, 'like'), 12)} />
        </Fig>
      </Stage>
      <ChoiceRow
        y={150}
        pulseAt={(i) => [s(0, 0.05), -999, s(1, 0.05), s(2, 0.05), s(3, 0.05)][i]}
        crossAt={(i) => [s(0, 0.92), 1e9, s(1, 0.92), s(2, 0.92), s(3, 0.92)][i]}
        okAt={want}
      />
      <Sticker x={RX} y={SLOT} start={s(0, 0.45)} end={s(1, 0.02)} size={48}>
        40° is at B, not at P
      </Sticker>
      <Eq y={SLOT} end={s(2, 0.02)} parts={[{ start: wf(scene, 1, 'two'), node: <T t={`40${D} + 40${D}`} size={56} /> }, { start: wf(scene, 1, 'put'), node: <T t={`=\\ 80${D}`} size={56} color={RED} /> }]} />
      <Eq y={SLOT} end={s(3, 0.02)} parts={[{ start: wf(scene, 2, 'three'), node: <T t={`3 \\times 40${D} = 120${D}`} size={56} /> }]} />
      <Sticker x={RX} y={SLOT + 100} start={wf(scene, 2, 'how far')} end={s(3, 0.02)} size={48}>
        120° = the turn at P
      </Sticker>
      <Sticker x={RX} y={SLOT} start={wf(scene, 3, 'corner')} size={48}>
        140° is the corner at B
      </Sticker>
    </>
  );
};

// ---------- 15-gon ----------
const R15 = 260;
const CEN15: Pt = [420, 480];
const V15: Pt[] = Array.from({ length: 15 }, (_, k): Pt => {
  const a = ((24 * k - 102) * Math.PI) / 180;
  return [CEN15[0] + R15 * Math.cos(a), CEN15[1] - R15 * Math.sin(a)];
});
const hit = (a: Pt, b: Pt, c: Pt, d: Pt): Pt => {
  const r = [b[0] - a[0], b[1] - a[1]];
  const q = [d[0] - c[0], d[1] - c[1]];
  const s = ((c[0] - a[0]) * q[1] - (c[1] - a[1]) * q[0]) / (r[0] * q[1] - r[1] * q[0]);
  return [a[0] + s * r[0], a[1] + s * r[1]];
};
const N15: Shape = { V: V15, P: hit(V15[0], V15[1], V15[4], V15[3]), cen: CEN15, names: 'ABCDE' + ' '.repeat(10), inside: [2, 3] };

/** Dots on A-E and a violet one on P: C and P are only 54 px apart. */
const Dots15: React.FC<{ o?: number; p?: number }> = ({ o = 1, p = 1 }) => (
  <g>
    {V15.slice(0, 5).map((q, i) => (
      <circle key={i} cx={q[0]} cy={q[1]} r={9} fill={INK} opacity={o} />
    ))}
    <circle cx={N15.P[0]} cy={N15.P[1]} r={11} fill={VIO} opacity={p} />
  </g>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const V = N15;
  return (
    <>
      <Stage>
        <Fig s={V} draw={ease(f, 0, 24)} ext={ease(f, wf(scene, 1, 'extend'), 30)} ticks={ease(f, wf(scene, 0, 'sides'), 12)} tickPulse={pulse(f, wf(scene, 0, 'sides') + 8, 30)} letters={ease(f, wf(scene, 0, 'corners'), 10)}>
          <Dots15 o={ease(f, wf(scene, 0, 'corners'), 10)} p={ease(f, wf(scene, 1, 'extend') + 26, 8)} />
        </Fig>
      </Stage>
      <Card y={190} start={wf(scene, 0, 'fifteen')} color={VIO}>
        A regular polygon with 15 sides
      </Card>
      <Card y={330} start={wf(scene, 1, 'extend')} color={GRN}>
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
      <Fig s={N15} ticks={1}>
        <Dots15 />
      </Fig>
    </Stage>
    <Card y={130} start={-30} color={VIO}>
      A regular polygon with 15 sides
    </Card>
    <Card y={252} start={-30} color={GRN}>
      <T t="AB" size={50} /> goes past <T t="B" size={50} />, <T t="ED" size={50} /> goes past <T t="D" size={50} />, and they meet at <T t="P" size={50} />.
      <div style={{ marginTop: 6 }}>
        <T t={`\\angle BPD = \\,?`} size={60} color={VIO} />
      </div>
    </Card>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.7)', transformOrigin: '1400px 700px' }}>
      <Countdown scene={scene} seconds={5} x={1400} y={730} tick={TICK} label="" />
    </div>
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const V = N15;
  const [, , vC, vD] = V.V;
  const vP = V.P;
  const rev = lineEnd(scene, 3);
  const y0 = 170;
  const dy = 95;
  const SZ = 56;
  const [tb, tc, td] = sq(scene, 1, 'b c d');
  const tagGone = 1 - ease(f, at(scene, 2, 0.08), 10);
  return (
    <>
      <Stage>
        <Fig s={V}>
          <Lbl p={away(V, 1, 100)} text="24°" color={RED} size={48} o={ease(f, tb, 8) * tagGone} />
          <Leader arc={vC} p={[vC[0] + 142, vC[1]]} text="24°" color={RED} o={ease(f, tc, 8) * tagGone} />
          <Leader arc={vD} p={[vD[0] + 118, vD[1] - 14]} text="24°" color={RED} o={ease(f, td, 8) * tagGone} />
          <Wedge v={vP} a={vD} b={V.V[1]} r={42} color={OK} o={ease(f, rev, 12)} />
          <Arc v={vP} a={vD} b={V.V[1]} r={42} color={OK} o={ease(f, rev, 12)} />
          <Lbl p={[vP[0] + 74, vP[1] + 30]} text="108°" color={OK} size={48} anchor="start" o={ease(f, rev, 12)} />
          <Dots15 />
        </Fig>
      </Stage>
      <Eq y={y0} parts={[{ start: wf(scene, 0, 'three hundred'), node: <T t={`360${D} \\div 15`} size={SZ} /> }, { start: wf(scene, 0, 'twenty four'), node: <T t={`=\\ 24${D}`} size={SZ} color={RED} /> }]} />
      <Eq y={y0 + dy} parts={[{ start: wf(scene, 1, 'three times'), node: <T t={`3 \\times 24${D}`} size={SZ} /> }, { start: wf(scene, 1, 'seventy two'), node: <T t={`=\\ 72${D}`} size={SZ} color={RED} /> }]} />
      <Eq y={y0 + 2 * dy} parts={[{ start: wf(scene, 2, 'one hundred eighty'), node: <T t={`180${D} - 72${D}`} size={SZ} /> }, { start: wf(scene, 2, "that's"), node: <Rev at={rev} v="108" color={OK} /> }]} />
      <Chime at={rev} />
    </>
  );
};

// a stop sign: regular octagon, two sides stretched to meet (3 turns of 45° = 135° < 180°)
const OC: Pt[] = Array.from({ length: 8 }, (_, k): Pt => {
  const a = ((45 * k + 22.5) * Math.PI) / 180;
  return [400 + 190 * Math.cos(a), 470 + 190 * Math.sin(a)];
});
const OP = hit(OC[5], OC[6], OC[1], OC[0]);

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const route: Pt[] = [A, Pp, E];
  const p = lin(f, s(0, 0.25), s(0, 0.9));
  const w4 = walk(p, route, false);
  const nonO = 1 - ease(f, s(2, 0), 10);
  const sign = ease(f, s(2, 0.05), 12);
  const stretch = ease(f, wf(scene, 2, 'stretch'), 30);
  return (
    <>
      <Stage>
        <g opacity={nonO}>
          <Fig s={S} ticks={0}>
            <polyline points={pts(w4.trail)} fill="none" stroke={AMB} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" opacity={0.8} />
            <Robot p={w4.pos} h={w4.head} />
          </Fig>
        </g>
        <g opacity={sign}>
          <polygon points={pts(OC)} fill={RED} stroke="#fff" strokeWidth={10} strokeLinejoin="round" />
          <text x={400} y={470} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={96} textAnchor="middle" dominantBaseline="central">
            STOP
          </text>
          <Dash a={OC[6]} b={OP} p={stretch} />
          <Dash a={OC[0]} b={OP} p={stretch} />
        </g>
      </Stage>
      <Card y={170} start={s(0, 0.15)} color={VIO}>
        Walk from one extended side to the other. Add up the turns.
      </Card>
      <Card y={470} start={s(1, 0.3)} color={GRN}>
        <T t={`\\text{total} < 180${D}`} size={56} />
        <div style={{ marginTop: 6 }}>
          <T t={`\\text{angle} = 180${D} - \\text{total}`} size={56} color={OK} />
        </div>
      </Card>
      <SignOff start={wf(scene, 2, 'keep')} text="Keep exploring!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the nonagon with the two stretched sides and a big "?" at P. No numbers, no triangle BPD, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Where Lines', <span key="a" style={{ color: C.violet }}>Collide</span>]}>
    <svg viewBox="60 130 880 640" style={{ width: '100%', height: '100%' }}>
      <Poly pts={S.V} color={INK} width={10} />
      <Dash a={B} b={Pp} w={9} />
      <Dash a={Dd} b={Pp} w={9} />
      <Lbl p={[Pp[0] + 40, Pp[1] - 30]} text="?" color={VIO} size={230} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
void clamp;
