import { Audio, AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Line, type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-11-18-dodecagon-diagonals';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary; // angle at A (BAE)
const VIO = C.violet; // angle at B (ABP)
const AMB = C.amber; // angle at P
const RED = C.red; // traps
const OK = C.green; // answers
const BLUE = C.blue; // slices
const INK = C.ink;
const FONT = 'Nunito, sans-serif';
const SOFT_G = 'rgba(12, 194, 129, 0.2)';
const SOFT_V = 'rgba(123, 97, 255, 0.2)';
const SOFT_A = 'rgba(245, 159, 10, 0.22)';

const ang = (V: Pt, P: Pt) => Math.atan2(P[1] - V[1], P[0] - V[0]);
const lerpP = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const cen3 = (a: Pt, b: Pt, c: Pt): Pt => [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
const vis = (f: number, start: number, end?: number) => ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
const pulse = (f: number, at_: number) => 1 + 0.25 * Math.max(0, 1 - Math.abs(f - at_ - 8) / 10);

// ---------- svg pieces ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; p?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, p = 1, o = 1, dash }) =>
  p <= 0.001 || o <= 0.001 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />
  );

/** n tick marks across the middle of a segment ("these sides are equal"). */
const Ticks: React.FC<{ a: Pt; b: Pt; n?: number; color: string; o?: number; len?: number }> = ({ a, b, n = 1, color, o = 1, len = 26 }) => {
  if (o <= 0.001) return null;
  const m = lerpP(a, b, 0.5);
  const th = ang(a, b);
  const ux = Math.cos(th);
  const uy = Math.sin(th);
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const off = (i - (n - 1) / 2) * 15;
        const cx = m[0] + ux * off;
        const cy = m[1] + uy * off;
        return <line key={i} x1={cx - uy * len / 2} y1={cy + ux * len / 2} x2={cx + uy * len / 2} y2={cy - ux * len / 2} />;
      })}
    </g>
  );
};

/** Angle arc at V from ray VP to ray VQ (the smaller sweep), growing with p. */
const Ang: React.FC<{ V: Pt; P: Pt; Q: Pt; r: number; color: string; w?: number; p?: number; o?: number; dash?: string }> = ({ V, P, Q, r, color, w = 9, p = 1, o = 1, dash }) => {
  if (p <= 0.01 || o <= 0.001) return null;
  const a1 = ang(V, P);
  let d = ang(V, Q) - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const a2 = a1 + d * p;
  const x1 = V[0] + r * Math.cos(a1);
  const y1 = V[1] + r * Math.sin(a1);
  const x2 = V[0] + r * Math.cos(a2);
  const y2 = V[1] + r * Math.sin(a2);
  return <path d={`M${x1} ${y1} A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${x2} ${y2}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};

/** Label on the bisector of the angle at V between P and Q. */
const AngLab: React.FC<{ V: Pt; P: Pt; Q: Pt; r: number; color: string; size?: number; o?: number; s?: number; dx?: number; dy?: number; children: React.ReactNode }> = ({ V, P, Q, r, color, size = 52, o = 1, s = 1, dx = 0, dy = 0, children }) => {
  if (o <= 0.001) return null;
  const a1 = ang(V, P);
  let d = ang(V, Q) - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const m = a1 + d / 2;
  const x = V[0] + r * Math.cos(m);
  const y = V[1] + r * Math.sin(m);
  return <Lab x={x + dx} y={y + dy} color={color} size={size} o={o} s={s}>{children}</Lab>;
};

const Lab: React.FC<{ x: number; y: number; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; o?: number; s?: number; children: React.ReactNode }> = ({ x, y, color = INK, size = 52, anchor = 'middle', o = 1, s = 1, children }) =>
  o <= 0.001 ? null : (
    <text transform={`translate(${x} ${y}) scale(${s})`} fontSize={size} fontWeight={900} fill={color} textAnchor={anchor} dominantBaseline="central" opacity={o} fontFamily={FONT} stroke="#fff" strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">
      {children}
    </text>
  );

const Dot: React.FC<{ at: Pt; color: string; r?: number; o?: number }> = ({ at: p, color, r = 13, o = 1 }) => (o <= 0.001 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={4} opacity={o} />);


// ---------- html pieces ----------
const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: vis(f, start, end), ...style }}>
      {children}
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 46, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>{children}</div>
  );
};
const Txt: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; size?: number; color?: string; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, w = 800, size = 52, color = INK, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: 800, color, textAlign: align, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>{children}</div>;
};
const TexAt: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; box?: string }> = ({ x, y, tex, start, end, size = 64, color = INK, box }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 16}px)`, ...(box ? { border: `6px solid ${box}`, borderRadius: 20, padding: '2px 22px', background: C.card } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Round answer badge, placed after Confetti. */
const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 92 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
      )}
    </>
  );
};

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;


// ---------- geometry: regular n-gon, vertex k at a0 - 360/n*k degrees (screen coords, y down) ----------
type Fig = { n: number; cx: number; cy: number; R: number; a0: number };
const mkFig = (n: number, cx: number, cy: number, R: number, a0: number): Fig => ({ n, cx, cy, R, a0 });
const vk = (g: Fig, k: number, s = 1): Pt => {
  const th = ((g.a0 - (360 / g.n) * k) * Math.PI) / 180;
  return [g.cx + g.R * s * Math.cos(th), g.cy + g.R * s * Math.sin(th)];
};
const NM = 'ABCDEFGHIJKL';
const vp = (g: Fig, ch: string, s = 1) => vk(g, NM.indexOf(ch), s);
const meet = (a: Pt, b: Pt, c: Pt, d: Pt): Pt => {
  const x1 = a[0], y1 = a[1], x2 = b[0], y2 = b[1], x3 = c[0], y3 = c[1], x4 = d[0], y4 = d[1];
  const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
  const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den;
  return [x1 + t * (x2 - x1), y1 + t * (y2 - y1)];
};
const pP = (g: Fig) => meet(vp(g, 'A'), vp(g, 'E'), vp(g, 'B'), vp(g, 'H'));
const cO = (g: Fig): Pt => [g.cx, g.cy];
const F12 = mkFig(12, 480, 470, 310, 105);
const F10 = mkFig(10, 480, 470, 310, 108);

/** Red/colored chip inside the figure. */
const SvgChip: React.FC<{ x: number; y: number; color: string; size?: number; o?: number; children: string }> = ({ x, y, color, size = 52, o = 1, children }) =>
  o <= 0.001 ? null : (
    <g opacity={o} transform={`translate(${x} ${y})`}>
      <rect x={-size * 1.0} y={-size * 0.62} width={size * 2} height={size * 1.24} rx={size * 0.62} fill={color} />
      <text fontSize={size} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central" fontFamily={FONT}>{children}</text>
    </g>
  );

const Letters: React.FC<{ g?: Fig; o?: number; size?: number; skip?: string; only?: string; pulseAt?: (k: number) => number; s?: number }> = ({ g = F12, o = 1, size = 48, skip = '', only, pulseAt, s = 1.14 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(g.n).map((k) => {
        if (skip.includes(NM[k]) || (only && !only.includes(NM[k]))) return null;
        const p = vk(g, k, s);
        return <Lab key={k} x={p[0]} y={p[1]} size={size} o={o} s={pulseAt ? pulse(f, pulseAt(k)) : 1}>{NM[k]}</Lab>;
      })}
    </>
  );
};

const PLabel: React.FC<{ g?: Fig; o?: number; size?: number }> = ({ g = F12, o = 1, size = 48 }) => {
  const p = pP(g);
  const k = g.R / 310;
  return <Lab x={p[0] - 48 * k} y={p[1] - 14 * k} size={size} o={o}>P</Lab>;
};

const OLabel: React.FC<{ g?: Fig; o?: number }> = ({ g = F12, o = 1 }) => (
  <>
    <Dot at={cO(g)} color={INK} r={10} o={o} />
    <Lab x={g.cx - 34} y={g.cy - 14} size={48} o={o}>O</Lab>
  </>
);

/** The polygon, the two diagonals, optional circle; children draw between the figure and its letters. */
const Base: React.FC<{ g?: Fig; p?: number; diag?: number; circ?: number; O?: number; P?: number; letters?: number; pulseAt?: (k: number) => number; skip?: string; children?: React.ReactNode }> = ({ g = F12, p = 1, diag = 1, circ = 0, O = 0, P = 0, letters = 1, pulseAt, skip = '', children }) => {
  const pts = range(g.n).map((k) => vk(g, k));
  return (
    <>
      <Poly pts={pts} progress={p} color={INK} width={8} fill="#cfd6e6" fillOpacity={0.35} />
      {circ > 0.01 && <circle cx={g.cx} cy={g.cy} r={g.R} fill="none" stroke={INK} strokeWidth={4} strokeDasharray="14 12" opacity={0.7 * circ} />}
      <Seg a={vp(g, 'A')} b={vp(g, 'E')} color={INK} w={7} p={diag} />
      <Seg a={vp(g, 'B')} b={vp(g, 'H')} color={INK} w={7} p={diag} />
      {children}
      <OLabel g={g} o={O} />
      <Dot at={pP(g)} color={AMB} r={12} o={P} />
      <PLabel g={g} o={P} />
      <Letters g={g} o={letters * Math.min(1, p * 3)} pulseAt={pulseAt} skip={skip} />
    </>
  );
};

const Radius: React.FC<{ g?: Fig; ch: string; o?: number; p?: number }> = ({ g = F12, ch, o = 0.85, p = 1 }) => (
  <Seg a={cO(g)} b={vp(g, ch)} color={INK} w={5} dash="10 9" o={o} p={p} />
);

/** Side between vertex indexes i and j, thick. */
const SideHi: React.FC<{ g?: Fig; i: number; j: number; color: string; start: number; end?: number; w?: number }> = ({ g = F12, i, j, color, start, end, w = 17 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 5) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  return <Seg a={vk(g, i)} b={vk(g, j)} color={color} w={w} o={o} />;
};
/** Number badge inside the polygon next to the side (i, j). */
const SideNum: React.FC<{ g?: Fig; i: number; j: number; n: number; color: string; start: number; end?: number }> = ({ g = F12, i, j, n, color, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 5) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (o <= 0.01) return null;
  const m = lerpP(vk(g, i), vk(g, j), 0.5);
  const dd = Math.hypot(m[0] - g.cx, m[1] - g.cy);
  const q: Pt = [g.cx + ((m[0] - g.cx) * 1.1 * g.R) / dd, g.cy + ((m[1] - g.cy) * 1.1 * g.R) / dd];
  return (
    <g opacity={o}>
      <circle cx={q[0]} cy={q[1]} r={27} fill={color} stroke="#fff" strokeWidth={4} />
      <text x={q[0]} y={q[1]} fontSize={38} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central" fontFamily={FONT}>{n}</text>
    </g>
  );
};
/** Walk along vertex indexes seq: each side lights (with its counter badge) at times from t0, dt apart. */
const Walk: React.FC<{ g?: Fig; seq: number[]; color: string; t0: number; dt: number; end?: number; nums?: boolean }> = ({ g = F12, seq, color, t0, dt, end, nums = false }) => (
  <>
    {seq.slice(0, -1).map((v, s) => (
      <SideHi key={s} g={g} i={v} j={seq[s + 1]} color={color} start={Math.round(t0 + s * dt)} end={end} />
    ))}
    {nums && seq.slice(0, -1).map((v, s) => <SideNum key={'n' + s} g={g} i={v} j={seq[s + 1]} n={s + 1} color={color} start={Math.round(t0 + s * dt)} end={end} />)}
  </>
);

/** Round counter on the right panel: shows how many steps of a walk have happened. */
const Count: React.FC<{ x: number; y: number; t0: number; dt: number; max: number; color: string; end?: number; start?: number }> = ({ x, y, t0, dt, max, color, end, start }) => {
  const f = useCurrentFrame();
  const n = Math.min(max, Math.max(0, Math.floor((f - t0) / dt) + 1));
  const o = vis(f, start ?? t0, end);
  if (o <= 0.01 || n <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 70, top: y - 70, width: 140, height: 140, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, opacity: o }}>{n}</div>
  );
};

const wp = (l: Line, w: string, off = 0) => Math.min(0.97, Math.max(0, l.text.indexOf(w)) / Math.max(1, l.text.length) + off);

const Strike: React.FC<{ p: number; children: React.ReactNode }> = ({ p, children }) => (
  <div style={{ position: 'relative', display: 'inline-block' }}>
    {children}
    <div style={{ position: 'absolute', left: -10, right: -10, top: '50%', height: 8, marginTop: -4, background: RED, borderRadius: 4, transformOrigin: 'left', transform: `scaleX(${p})` }} />
  </div>
);

const VALUES = ['45°', '60°', '75°', '90°', '105°'];
const ChipRow: React.FC<{ x: number; y: number; start?: number; size?: number; lit?: number; litAt?: number; pulseAt?: (i: number) => number }> = ({ x, y, start = 4, size = 40, lit, litAt = 0, pulseAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {VALUES.map((v, i) => {
        const on = lit === i ? ease(f, litAt, 10) : 0;
        const s = pulseAt ? pulse(f, pulseAt(i)) : 1;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 3, 10), background: on > 0.5 ? OK : C.card, color: on > 0.5 ? '#fff' : INK, borderRadius: 18, padding: '10px 16px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `${fadeUp(f, start + i * 3, 10).transform} scale(${s * (1 + 0.1 * on)})` }}>
            <span style={{ color: on > 0.5 ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the question card (question / try1) ----------
const Q_X = 940;
const QCard: React.FC<{ scene: Scene; marks?: boolean }> = ({ scene, marks = true }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const M_ = (on: number, c: React.ReactNode) => (marks ? <Mark on={on}>{c}</Mark> : c);
  return (
    <Card x={Q_X} y={125} w={940} start={0} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.32, padding: '18px 34px 22px' }}>
      <div style={{ display: 'inline-block', background: VIO, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 34, fontWeight: 800, marginBottom: 10 }}>AMC 8-style</div>
      <div>
        ABCDEFGHIJKL is a {M_(a(0, 0.6), 'regular polygon with 12 sides')}. Diagonals {M_(a(1, 0.1), 'AE and BH cross at P')}. What is the measure of {M_(a(1, 0.75), 'angle APB')}?
      </div>
    </Card>
  );
};
const Q_CHIPS_Y = 505;

/** Amber angle arc APB at P with a label. */
const PArc: React.FC<{ g?: Fig; p?: number; o?: number; r?: number; label?: React.ReactNode; lo?: number; ls?: number; color?: string; lr?: number; lsize?: number }> = ({ g = F12, p = 1, o = 1, r = 62, label = '?', lo, ls = 1, color = AMB, lr, lsize }) => {
  const P = pP(g), A = vp(g, 'A'), B = vp(g, 'B');
  const k = g.R / 310;
  return (
    <>
      <Ang V={P} P={A} Q={B} r={r * k} color={color} w={12} p={p} o={o} />
      {label !== null && <AngLab V={P} P={A} Q={B} r={(lr ?? r + 52) * k} color={color} size={lsize ?? (label === '?' ? 66 : 52)} o={lo ?? o} s={ls}>{label}</AngLab>}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = F12;
  const [A, B, H] = ['A', 'B', 'H'].map((n) => vp(g, n));
  const draw = ease(f, 0, 16);
  const dim = ease(f, a(0, wp(scene.lines[0], "Don't")), 10);
  const t75 = a(0, wp(scene.lines[0], 'Grab'));
  const bis = (r: number): Pt => [B[0] + r * Math.cos((217.5 * Math.PI) / 180), B[1] + r * Math.sin((217.5 * Math.PI) / 180)];
  const c = bis(110);
  const tq = a(0, wp(scene.lines[0], "Don't"));
  return (
    <Bg>
      <Stage>
        <Base g={g} p={draw} diag={draw} P={vis(f, tq)} />
        <Ang V={B} P={A} Q={H} r={80} color={VIO} w={12} p={ease(f, t75, 12)} o={1 - 0.65 * dim} />
        <SvgChip x={c[0]} y={c[1]} color={RED} size={44} o={vis(f, t75 + 4) * (1 - 0.7 * dim)}>75°</SvgChip>
        <PArc g={g} p={ease(f, tq, 12)} o={vis(f, tq)} />
      </Stage>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = F12;
  const l0 = scene.lines[0], l1 = scene.lines[1], l2 = scene.lines[2], l3 = scene.lines[3];
  const tAE = a(1, wp(l1, 'A E')), tBH = a(1, wp(l1, 'B H')), tP = a(1, wp(l1, 'point P')), tArc = a(1, wp(l1, 'angle A P B'));
  const win = (s: number, d = 22) => ease(f, s, 6) * (1 - ease(f, s + d, 8));
  const cu = (l: Line, i: number, w: string) => (i === 2 ? a(2, wp(l, w)) : a(3, wp(l, w)));
  const picks = [cu(l2, 2, 'forty-five'), cu(l2, 2, 'sixty'), cu(l2, 2, 'seventy-five'), cu(l3, 3, 'ninety'), cu(l3, 3, 'one hundred five')];
  const t0 = a(0, wp(l0, 'A B C D', 0.02));
  return (
    <Bg>
      <QCard scene={scene} />
      <ChipRow x={Q_X} y={Q_CHIPS_Y} start={a(0, 0.1)} pulseAt={(i) => picks[i]} />
      <Stage>
        <Base g={g} diag={0} pulseAt={(k) => t0 + k * 5}>
          <Seg a={vp(g, 'A')} b={vp(g, 'E')} color={INK} w={7} p={ease(f, tAE, 14)} />
          <Seg a={vp(g, 'B')} b={vp(g, 'H')} color={INK} w={7} p={ease(f, tBH, 14)} />
          <Seg a={vp(g, 'A')} b={vp(g, 'E')} color={AMB} w={18} o={0.5 * win(tAE)} />
          <Seg a={vp(g, 'B')} b={vp(g, 'H')} color={AMB} w={18} o={0.5 * win(tBH)} />
          <Dot at={pP(g)} color={AMB} r={12 + 8 * Math.max(0, 1 - Math.abs(f - tP - 6) / 8)} o={vis(f, tP)} />
          <PLabel g={g} o={vis(f, tP)} />
          <PArc g={g} p={ease(f, tArc, 14)} o={vis(f, tArc)} />
        </Base>
      </Stage>
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = F12;
  const A = vp(g, 'A'), B = vp(g, 'B'), P = pP(g);
  const fadeC = 1 - ease(f, a(1, 0.1), 10);
  const l1 = scene.lines[1];
  return (
    <Bg>
      <Stage>
        <Base g={g} diag={ease(f, a(1, 0), 14)} P={vis(f, a(1, 0.1))}>
          {range(12).map((k) => (
            <Ticks key={'t' + k} a={vk(g, k)} b={vk(g, (k + 1) % 12)} color={INK} o={ease(f, a(0, 0.12 + k * 0.025), 8)} />
          ))}
          {range(12).map((k) => (
            <Ang key={'c' + k} V={vk(g, k)} P={vk(g, (k + 11) % 12)} Q={vk(g, (k + 1) % 12)} r={46} color={AMB} w={8} p={ease(f, a(0, 0.5 + k * 0.025), 10)} o={fadeC} />
          ))}
          <Poly pts={[A, B, P]} progress={ease(f, a(1, 0.05), 14)} color={AMB} width={7} fill={AMB} fillOpacity={0.25} />
          <PArc g={g} p={ease(f, a(1, 0.3), 12)} o={vis(f, a(1, 0.3))} />
        </Base>
      </Stage>
      <Tag x={960} y={250} start={a(0, 0.3)} color={INK} size={44}>12 equal sides, 12 equal corners</Tag>
      <TexAt x={960} y={420} tex="\angle APB \;=\; ?" start={a(1, 0.12)} size={66} color={AMB} />
      <TexAt x={960} y={560} tex="\angle A + \angle B + \angle P = 180^\circ" start={a(1, wp(l1, 'add to')) } size={58} />
    </Bg>
  );
};

// ---------- pause cards ----------
const PauseFig: React.FC<{ g: Fig; q?: boolean }> = ({ g, q = true }) => (
  <Stage>
    <Base g={g} P={1}>
      <PArc g={g} label={q ? '?' : null} />
    </Base>
  </Stage>
);
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard scene={scene} marks={false} />
    <ChipRow x={Q_X} y={450} start={0} />
    <PauseFig g={F12} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.62)', transformOrigin: '1410px 700px' }}>
      <Countdown scene={scene} seconds={5} x={1410} y={700} tick={TICK} />
    </div>
  </Bg>
);

// ---------- Solution 1: use the center ----------
const ROW_X = 960;
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = F12;
  const O = cO(g);
  const [OA, OB] = [vp(g, 'A'), vp(g, 'B')];
  const l0 = scene.lines[0], l1 = scene.lines[1], l2 = scene.lines[2], l3 = scene.lines[3];
  const walk1 = a(2, wp(l2, 'Going', 0.12));
  const dt = Math.round(l2.frames * 0.036);
  const walk2 = walk1 + 7 * dt;
  const tHalf = a(3, wp(l3, 'straight', -0.02));
  const glow = ease(f, tHalf, 10);
  const oPulse = 1 + 0.9 * Math.max(0, 1 - Math.abs(f - tHalf - 12) / 12);
  return (
    <Bg>
      <Stage>
        <Base g={g} circ={ease(f, a(0, 0.2), 28)} O={vis(f, a(0, wp(l0, "Let's call", 0.02)))}>
          <Radius g={g} ch="A" p={ease(f, a(1, 0.04), 12)} o={vis(f, a(1, 0.04))} />
          <Radius g={g} ch="B" p={ease(f, a(1, 0.04), 12)} o={vis(f, a(1, 0.04))} />
          <Ang V={O} P={OA} Q={OB} r={70} color={BLUE} w={12} p={ease(f, a(1, wp(l1, "that's thirty", -0.04)), 12)} />
          <AngLab V={O} P={OA} Q={OB} r={120} dx={-62} color={BLUE} size={52} o={vis(f, a(1, wp(l1, "that's thirty", 0.03)))}>30°</AngLab>
          <Walk g={g} seq={[1, 2, 3, 4, 5, 6, 7]} color={GREEN} t0={walk1} dt={dt} end={walk2 - 6} />
          <Walk g={g} seq={[1, 0, 11, 10, 9, 8, 7]} color={VIO} t0={walk2} dt={dt} end={a(3, 0.02)} />
          <Seg a={vp(g, 'B')} b={vp(g, 'H')} color={AMB} w={24} o={0.45 * glow} />
          <Dot at={O} color={AMB} r={12 * oPulse} o={glow} />
        </Base>
      </Stage>
      <TexAt x={ROW_X} y={170} tex="\dfrac{360^\circ}{12}" start={a(1, wp(l1, 'A full', 0.1))} end={a(1, wp(l1, "that's thirty", 0.02))} size={66} />
      <TexAt x={ROW_X} y={170} tex="\dfrac{360^\circ}{12} = 30^\circ" start={a(1, wp(l1, "that's thirty", 0.02))} size={66} />
      <Txt x={ROW_X} y={370} start={a(1, wp(l1, 'per side'))} size={44} color={C.muted} w={700}>per side at O</Txt>
      <Count x={1250} y={540} t0={walk1} dt={dt} max={6} color={GREEN} start={walk1} end={walk2 - 6} />
      <Count x={1250} y={540} t0={walk2} dt={dt} max={6} color={VIO} start={walk2} end={a(3, 0.02)} />
      <TexAt x={ROW_X} y={620} tex="6 \times 30^\circ" start={a(3, 0.03)} end={a(3, wp(l3, 'one hundred', 0))} size={66} />
      <TexAt x={ROW_X} y={620} tex="6 \times 30^\circ = 180^\circ" start={a(3, wp(l3, 'one hundred', 0))} size={66} />
    </Bg>
  );
};

// ---------- Solution 1 shared pieces ----------
/** Faint circle, O, and the two diagonals, as in every later step. */
const S1: React.FC<{ g?: Fig; children?: React.ReactNode; P?: number; letters?: number }> = ({ g = F12, children, P = 0, letters = 1 }) => (
  <Base g={g} circ={0.45} O={1} P={P} letters={letters}>{children}</Base>
);
/** Arc + label at a vertex between rays to two other vertexes. */
const VArc: React.FC<{ g?: Fig; v: string; p: string; q: string; r: number; lr: number; color: string; label?: string; start: number; size?: number; dx?: number; dy?: number }> = ({ g = F12, v, p, q, r, lr, color, label, start, size = 48, dx = 0, dy = 0 }) => {
  const f = useCurrentFrame();
  const pt = (c: string): Pt => (c === 'O' ? cO(g) : c === 'P' ? pP(g) : vp(g, c));
  const V = pt(v), Pp = pt(p), Q = pt(q);
  const th1 = ang(V, Pp);
  let d = ang(V, Q) - th1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const m = th1 + d / 2;
  return (
    <>
      <Ang V={V} P={Pp} Q={Q} r={r} color={color} w={11} p={ease(f, start, 12)} />
      {label && <Lab x={V[0] + lr * Math.cos(m) + dx} y={V[1] + lr * Math.sin(m) + dy} color={color} size={size} o={vis(f, start + 4)}>{label}</Lab>}
    </>
  );
};
const Tri: React.FC<{ g?: Fig; pts: string; color: string; fill: string; start: number; end?: number }> = ({ g = F12, pts, color, fill, start, end }) => {
  const f = useCurrentFrame();
  const P = pts.split('').map((c) => (c === 'O' ? cO(g) : c === 'P' ? pP(g) : vp(g, c)));
  return <Poly pts={P} progress={ease(f, start, 14)} color={color} width={7} fill={fill} fillOpacity={1} opacity={end === undefined ? 1 : 1 - ease(f, end, 10)} />;
};

// ---------- sol1-b ----------
const Sol1B: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = F12;
  const O = cO(g);
  const [A, B] = [vp(g, 'A'), vp(g, 'B')];
  const l0 = scene.lines[0], l1 = scene.lines[1], l2 = scene.lines[2];
  const tP = a(2, wp(l2, 'P sits'));
  const tFin = a(2, wp(l2, 'angle A B P'));
  return (
    <Bg>
      <Stage>
        <S1 g={g} P={vis(f, tP)}>
          <Tri g={g} pts="AOB" color={VIO} fill={SOFT_V} start={a(0, 0.02)} />
          <Radius g={g} ch="A" /><Radius g={g} ch="B" />
          <Ticks a={A} b={O} n={2} color={VIO} o={ease(f, a(0, 0.3), 8)} />
          <Ticks a={B} b={O} n={2} color={VIO} o={ease(f, a(0, 0.3), 8)} />
          <Ang V={O} P={A} Q={B} r={70} color={BLUE} w={12} />
          <AngLab V={O} P={A} Q={B} r={120} dx={-62} color={BLUE} size={52} o={vis(f, a(1, 0.0), a(2, 0.0))}>30°</AngLab>
          <VArc g={g} v="A" p="B" q="O" r={60} lr={100} color={VIO} start={a(2, wp(l2, "That's seventy"))} />
          <VArc g={g} v="B" p="A" q="O" r={60} lr={100} color={VIO} start={a(2, wp(l2, "That's seventy"))} />
          <Seg a={B} b={O} color={VIO} w={16} o={0.7 * vis(f, tP)} />
        </S1>
      </Stage>
      <Tag x={ROW_X} y={190} start={a(0, wp(l0, 'Both'))} color={INK} size={46}>radii</Tag>
      <TexAt x={ROW_X} y={330} tex="180^\circ - 30^\circ" start={a(1, wp(l1, 'share')) } end={a(1, wp(l1, 'one hundred fifty'))} size={64} />
      <TexAt x={ROW_X} y={330} tex="180^\circ - 30^\circ = 150^\circ" start={a(1, wp(l1, 'one hundred fifty'))} size={64} />
      <TexAt x={ROW_X} y={470} tex="150^\circ \div 2 = 75^\circ" start={a(2, 0.02)} size={64} color={VIO} />
      <TexAt x={ROW_X} y={610} tex="\angle ABP = 75^\circ" start={tFin} size={66} color={VIO} />
    </Bg>
  );
};

// ---------- sol1-a: the 30-degree arcs and the 45 ----------
const AInset: React.FC<{ start: number; end?: number; result?: number }> = ({ start, end, result }) => {
  // zoom on the corner at A: rays AB (east), AE (45 up), AO (75 up)
  const f = useCurrentFrame();
  const V: Pt = [1570, 470];
  const L = 270;
  const dir = (deg: number): Pt => [V[0] + L * Math.cos((deg * Math.PI) / 180), V[1] - L * Math.sin((deg * Math.PI) / 180)];
  const Bp = dir(0), Ep = dir(45), Op = dir(75);
  const o = vis(f, start, end);
  const on = (r: number, d1: number, d2: number, color: string, p = 1) => {
    const x1 = V[0] + r * Math.cos((d1 * Math.PI) / 180), y1 = V[1] - r * Math.sin((d1 * Math.PI) / 180);
    const dd = d1 + (d2 - d1) * p;
    const x2 = V[0] + r * Math.cos((dd * Math.PI) / 180), y2 = V[1] - r * Math.sin((dd * Math.PI) / 180);
    return <path d={`M${x1} ${y1} A${r} ${r} 0 0 0 ${x2} ${y2}`} fill="none" stroke={color} strokeWidth={11} strokeLinecap="round" />;
  };
  const lab = (r: number, deg: number): Pt => [V[0] + r * Math.cos((deg * Math.PI) / 180), V[1] - r * Math.sin((deg * Math.PI) / 180)];
  const lb75 = lab(200, 24), lb30 = lab(255, 60), lb45 = lab(190, 22);
  return (
    <g opacity={o}>
      <Seg a={V} b={Bp} color={INK} w={7} />
      <Seg a={V} b={Ep} color={INK} w={7} />
      <Seg a={V} b={Op} color={INK} w={7} dash="10 9" />
      <Lab x={V[0] - 6} y={V[1] + 40} size={44}>A</Lab>
      <Lab x={Bp[0] + 8} y={Bp[1] + 40} size={44}>B</Lab>
      <Lab x={Ep[0] + 24} y={Ep[1] - 8} size={44}>E</Lab>
      <Lab x={Op[0] + 6} y={Op[1] - 30} size={44}>O</Lab>
      {result === undefined ? (
        <>
          {on(130, 0, 75, VIO)}
          <Lab x={lb75[0]} y={lb75[1]} color={VIO} size={50}>75°</Lab>
          {on(190, 45, 75, GREEN)}
          <Lab x={lb30[0]} y={lb30[1]} color={GREEN} size={50}>30°</Lab>
        </>
      ) : (
        <>
          {on(130, 0, 45, GREEN, ease(f, result, 12))}
          <Lab x={lb45[0]} y={lb45[1]} color={GREEN} size={50} o={vis(f, result + 6)}>45°</Lab>
        </>
      )}
    </g>
  );
};

const Sol1A: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = F12;
  const O = cO(g);
  const [A, E] = [vp(g, 'A'), vp(g, 'E')];
  const l0 = scene.lines[0], l1 = scene.lines[1], l2 = scene.lines[2], l3 = scene.lines[3], l4 = scene.lines[4];
  const w0 = a(0, wp(l0, 'From A', 0.08));
  const dt = Math.round(l0.frames * 0.06);
  const tArc = a(0, wp(l0, 'four times'));
  const tIns = a(3, 0.08);
  const tRes = a(4, wp(l4, 'forty-five', -0.1));
  return (
    <Bg>
      <Stage>
        <S1 g={g}>
          <Radius g={g} ch="A" /><Radius g={g} ch="E" />
          <Walk g={g} seq={[0, 1, 2, 3, 4]} color={GREEN} t0={w0} dt={dt} end={a(0, 0.97)} />
          <Ang V={O} P={A} Q={E} r={70} color={BLUE} w={12} p={ease(f, tArc, 14)} />
          <AngLab V={O} P={A} Q={E} r={150} color={BLUE} size={52} o={vis(f, a(0, wp(l0, 'one hundred twenty')))}>120°</AngLab>
          <Tri g={g} pts="AOE" color={GREEN} fill={SOFT_G} start={a(1, 0.02)} />
          <Ticks a={A} b={O} n={2} color={GREEN} o={ease(f, a(1, 0.1), 8)} />
          <Ticks a={E} b={O} n={2} color={GREEN} o={ease(f, a(1, 0.1), 8)} />
          <VArc g={g} v="A" p="E" q="O" r={62} lr={115} color={GREEN} label="30°" start={a(2, wp(l2, 'thirty'))} size={44} />
          <VArc g={g} v="E" p="A" q="O" r={62} lr={115} color={GREEN} label="30°" start={a(2, wp(l2, 'thirty'))} size={44} />
          <VArc g={g} v="A" p="B" q="E" r={110} lr={165} color={GREEN} label="45°" start={tRes} size={52} />
        </S1>
        <AInset start={tIns} end={tRes} />
        <AInset start={tRes} result={tRes} />
      </Stage>
      <TexAt x={ROW_X} y={165} tex="4 \times 30^\circ = 120^\circ" start={a(0, wp(l0, 'four times'))} size={62} />
      <TexAt x={ROW_X} y={275} tex="180^\circ - 120^\circ = 60^\circ" start={a(1, 0.12)} size={62} />
      <TexAt x={ROW_X} y={385} tex="60^\circ \div 2 = 30^\circ" start={a(2, 0.05)} size={62} />
      <TexAt x={ROW_X} y={500} tex="75^\circ - 30^\circ" start={a(3, wp(l3, 'Take away'))} end={tRes} size={62} />
      <TexAt x={ROW_X} y={500} tex="75^\circ - 30^\circ = 45^\circ" start={tRes} size={62} />
      <TexAt x={ROW_X} y={620} tex="\angle BAE = 45^\circ" start={tRes + 8} size={66} color={GREEN} />
    </Bg>
  );
};

// ---------- sol1-p ----------
const Sol1P: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = F12;
  const l1 = scene.lines[1];
  const reveal = a(1, wp(l1, 'sixty', -0.02));
  const end = a(1, 0.86);
  return (
    <Bg>
      <Stage>
        <S1 g={g} P={1}>
          <Tri g={g} pts="ABP" color={AMB} fill={SOFT_A} start={a(0, 0.02)} />
          <VArc g={g} v="A" p="B" q="E" r={58} lr={0} color={GREEN} start={a(0, 0.3)} />
          <VArc g={g} v="B" p="A" q="H" r={52} lr={0} color={VIO} start={a(0, 0.5)} />
          <PArc g={g} p={ease(f, reveal, 12)} o={vis(f, reveal)} label="60°" r={40} lr={88} lsize={40} lo={vis(f, reveal + 4)} ls={1 + 0.2 * Math.max(0, 1 - Math.abs(f - reveal - 8) / 10)} color={AMB} />
        </S1>
      </Stage>
      <TexAt x={ROW_X} y={230} tex="180^\circ - \textcolor{#0cc281}{45^\circ} - \textcolor{#7b61ff}{75^\circ}" start={a(0, 0.1)} end={reveal} size={66} />
      <TexAt x={ROW_X} y={230} tex="180^\circ - \textcolor{#0cc281}{45^\circ} - \textcolor{#7b61ff}{75^\circ} = 60^\circ" start={reveal} size={66} color={OK} />
      <ChipRow x={ROW_X} y={740} start={a(1, 0.3)} lit={1} litAt={end} />
      <Confetti x={1560} y={470} start={end} seed={21} />
      <Badge x={1560} y={470} value="B · 60°" start={end} size={54} />
    </Bg>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = F12;
  const A = vp(g, 'A');
  const l0 = scene.lines[0], l1 = scene.lines[1], l2 = scene.lines[2], l3 = scene.lines[3];
  const tFan = a(1, wp(l1, 'Lines to'));
  const dt = Math.round(l1.frames * 0.05);
  const tSlice = (m: number) => tFan + (m - 1) * dt; // slice m (1..10)
  const t15 = a(2, wp(l2, 'fifteen'));
  const t5 = a(3, wp(l3, 'seventy-five'));
  const t2 = a(3, wp(l3, 'thirty'));
  return (
    <Bg>
      <Stage>
        <S1 g={g}>
          <Tri g={g} pts="AOB" color={VIO} fill={SOFT_V} start={a(0, wp(l0, 'two seventy'))} end={a(1, 0.0)} />
          <Tri g={g} pts="AOL" color={VIO} fill={SOFT_V} start={a(0, wp(l0, 'two seventy'))} end={a(1, 0.0)} />
          <VArc g={g} v="A" p="B" q="O" r={70} lr={115} color={VIO} start={a(0, wp(l0, 'two seventy'))} />
          <VArc g={g} v="A" p="O" q="L" r={70} lr={115} color={VIO} start={a(0, wp(l0, 'two seventy', 0.04))} />
          {range(9).map((i) => (
            <Seg key={i} a={A} b={vk(g, i + 2)} color={BLUE} w={4} p={ease(f, tSlice(i + 2), 8)} o={0.85} />
          ))}
          {range(10).map((i) => (
            <SideHi key={'s' + i} g={g} i={i + 1} j={i + 2} color={BLUE} start={tSlice(i + 1)} end={t5 - 6} w={13} />
          ))}
          {range(10).map((i) => {
            const m = lerpP(vk(g, i + 1), vk(g, i + 2), 0.5);
            const q: Pt = [g.cx + (m[0] - g.cx) * 0.78, g.cy + (m[1] - g.cy) * 0.78];
            return <Lab key={'l' + i} x={q[0]} y={q[1]} size={38} color={BLUE} o={vis(f, t15 + i * 3)}>15°</Lab>;
          })}
          {/* check: 5 slices to AG, 2 slices from AE to AG */}
          {range(5).map((i) => (
            <SideHi key={'c' + i} g={g} i={i + 1} j={i + 2} color={VIO} start={t5} end={t2 - 2} w={17} />
          ))}
          {[4, 5].map((i) => (
            <SideHi key={'d' + i} g={g} i={i} j={i + 1} color={GREEN} start={t2} w={17} />
          ))}
        </S1>
      </Stage>
      <TexAt x={ROW_X} y={165} tex="75^\circ + 75^\circ" start={a(0, wp(l0, 'two seventy'))} end={a(1, wp(l1, 'one hundred fifty', -0.02))} size={64} color={VIO} />
      <TexAt x={ROW_X} y={165} tex="75^\circ + 75^\circ = 150^\circ" start={a(1, wp(l1, 'one hundred fifty', -0.02))} size={64} color={VIO} />
      <Count x={1720} y={250} t0={tFan + dt} dt={dt} max={10} color={BLUE} start={tFan} end={t15 - 2} />
      <TexAt x={ROW_X} y={310} tex="150^\circ \div 10 = 15^\circ" start={t15 - 8} size={64} />
      <TexAt x={ROW_X} y={455} tex="5 \times 15^\circ = 75^\circ" start={t5} size={64} color={VIO} />
      <TexAt x={ROW_X} y={575} tex="2 \times 15^\circ = 30^\circ" start={t2} size={64} color={GREEN} />
    </Bg>
  );
};

// ---------- sol2-count ----------
const Sol2Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = F12;
  const l0 = scene.lines[0], l1 = scene.lines[1];
  const w0 = a(0, wp(l0, 'B to C', -0.02));
  const dt0 = Math.round(l0.frames * 0.09);
  const w1 = a(1, wp(l1, 'A to L', -0.02));
  const dt1 = Math.round(l1.frames * 0.08);
  return (
    <Bg>
      <Stage>
        <S1 g={g}>
          <g opacity={1 - ease(f, a(1, 0.02), 8)}>
            <VArc g={g} v="A" p="B" q="E" r={105} lr={170} color={GREEN} label="45°" start={a(0, wp(l0, 'Three times'))} size={52} />
          </g>
          <Walk g={g} seq={[1, 2, 3, 4]} color={GREEN} t0={w0} dt={dt0} end={a(1, 0.05)} nums />
          <VArc g={g} v="B" p="A" q="H" r={95} lr={170} color={VIO} label="75°" start={a(1, wp(l1, 'Five times'))} size={52} />
          <Walk g={g} seq={[0, 11, 10, 9, 8, 7]} color={VIO} t0={w1} dt={dt1} nums />
        </S1>
      </Stage>
      <TexAt x={ROW_X} y={200} tex="3 \times 15^\circ = 45^\circ" start={a(0, wp(l0, 'Three times'))} size={64} color={GREEN} />
      <TexAt x={ROW_X} y={380} tex="5 \times 15^\circ = 75^\circ" start={a(1, wp(l1, 'Five times'))} size={64} color={VIO} />
    </Bg>
  );
};

// ---------- sol2-cross ----------
const Sol2Cross: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = F12;
  const [B, E, P] = [vp(g, 'B'), vp(g, 'E'), pP(g)];
  const l1 = scene.lines[1], l2 = scene.lines[2], l3 = scene.lines[3];
  const tTri = a(0, wp(scene.lines[0], 'triangle B P E'));
  const tE = a(1, wp(l1, 'Angle B E A'));
  const tB = a(1, wp(l1, 'Angle E B H'));
  const tOut = a(2, 0.02);
  const tSum = a(2, wp(l2, 'added', -0.1));
  const t1 = a(3, wp(l3, 'one side'));
  const t3 = a(3, wp(l3, 'three sides'));
  const t4 = a(3, wp(l3, 'four sides'));
  return (
    <Bg>
      <Stage>
        <S1 g={g} P={1}>
          <Seg a={B} b={E} color={INK} w={7} p={ease(f, a(0, wp(scene.lines[0], 'Even faster', -0.04)), 14)} />
          <Poly pts={[B, P, E]} progress={ease(f, tTri, 14)} color={AMB} width={6} fill={AMB} fillOpacity={0.2} />
          <SideHi g={g} i={0} j={1} color={VIO} start={tE} end={t1} />
          <VArc g={g} v="E" p="B" q="A" r={110} lr={175} color={VIO} label="15°" start={tE + 6} size={48} />
          {[[4, 5], [5, 6], [6, 7]].map(([i, j]) => (
            <SideHi key={i} g={g} i={i} j={j} color={GREEN} start={tB} end={t3} />
          ))}
          <VArc g={g} v="B" p="E" q="H" r={62} lr={100} dx={14} color={GREEN} label="45°" start={tB + 6} size={44} />
          <PArc g={g} p={ease(f, tOut, 12)} o={vis(f, tOut)} label="60°" r={40} lr={88} lsize={40} lo={vis(f, tSum)} color={AMB} />
          <SideHi g={g} i={0} j={1} color={VIO} start={t1} />
          {[[4, 5], [5, 6], [6, 7]].map(([i, j]) => (
            <SideHi key={'b' + i} g={g} i={i} j={j} color={GREEN} start={t3} />
          ))}
        </S1>
      </Stage>
      <TexAt x={ROW_X} y={165} tex="\angle APB = 60^\circ \;\checkmark" start={a(0, 0.05)} end={a(0, 0.5)} size={64} color={OK} />
      <TexAt x={ROW_X} y={300} tex="15^\circ + 45^\circ" start={tSum - 20} end={tSum} size={64} />
      <TexAt x={ROW_X} y={300} tex="15^\circ + 45^\circ = 60^\circ" start={tSum} size={64} color={AMB} />
      <TexAt x={ROW_X} y={420} tex="1 + 3 = 4" start={t4} size={64} />
      <TexAt x={ROW_X} y={530} tex="4 \times 15^\circ = 60^\circ" start={a(3, wp(l3, 'at fifteen'))} size={64} color={AMB} />
      <Card x={ROW_X} y={650} w={900} start={a(4, 0.05)} color={GREEN} style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.25, paddingLeft: 220, minHeight: 180 }}>
        Pick it when the polygon is regular: count sides
      </Card>
      <Stage>
        <g opacity={vis(f, a(4, 0.1))}>
          <Poly pts={range(12).map((k) => vk(mkFig(12, 1060, 740, 62, 105), k))} color={INK} width={6} fill="#cfd6e6" fillOpacity={0.4} />
        </g>
      </Stage>
    </Bg>
  );
};

// ---------- traps ----------
const TCARDS: [number, number][] = [[60, 125], [980, 125], [60, 480], [980, 480]];
const TW = 900, TH = 335;
const TrapCard: React.FC<{ k: number; start: number; head: string; tex: string; tag: string; strikeAt: number; extra?: React.ReactNode; fig: React.ReactNode }> = ({ k, start, head, tex, tag, strikeAt, extra, fig }) => {
  const f = useCurrentFrame();
  const [x, y] = TCARDS[k];
  const p = ease(f, strikeAt, 12);
  return (
    <>
      <Card x={x} y={y} w={TW} start={start} color={RED} style={{ height: TH, padding: 0 }}>{null}</Card>
      <div style={{ position: 'absolute', left: x + 330, top: y + 24, ...fadeUp(f, start + 4) }}>
        <div style={{ fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 22 }}>
          <span>{head}</span>
          <span style={{ color: RED, fontSize: 72, opacity: ease(f, strikeAt + 4, 8) }}>✗</span>
        </div>
        <div style={{ marginTop: 18 }}>
          <Strike p={p}><Tex tex={tex} size={54} /></Strike>
        </div>
        <div style={{ marginTop: 20 }}>
          <span style={{ background: RED, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: 40, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, strikeAt + 8, 10) }}>{tag}</span>
        </div>
        {extra}
      </div>
      <Stage>
        <g opacity={ease(f, start + 2, 12)}>{fig}</g>
      </Stage>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const mini = (k: number) => mkFig(12, TCARDS[k][0] + 165, TCARDS[k][1] + 168, 100, 105);
  const MF: React.FC<{ g: Fig; only: string; children?: React.ReactNode }> = ({ g, only, children }) => (
    <>
      <Poly pts={range(12).map((i) => vk(g, i))} color={INK} width={5} fill="#cfd6e6" fillOpacity={0.4} />
      <Seg a={vp(g, 'A')} b={vp(g, 'E')} color={INK} w={5} />
      <Seg a={vp(g, 'B')} b={vp(g, 'H')} color={INK} w={5} />
      {children}
      <Letters g={g} only={only} size={34} s={1.22} />
      {only.includes('P') && <PLabel g={g} size={34} />}
    </>
  );
  const g0 = mini(0), g1 = mini(1), g2 = mini(2), g3 = mini(3);
  // D: dashed red right-angle square at P, next to the true (not square) crossing
  const P2 = pP(g2), A2 = vp(g2, 'A'), B2 = vp(g2, 'B');
  const u: Pt = [(B2[0] - P2[0]) / Math.hypot(B2[0] - P2[0], B2[1] - P2[1]), (B2[1] - P2[1]) / Math.hypot(B2[0] - P2[0], B2[1] - P2[1])];
  const sgn = Math.sign(u[0] * (A2[1] - P2[1]) - u[1] * (A2[0] - P2[0]));
  const w: Pt = [-u[1] * sgn, u[0] * sgn];
  const s = 44;
  const sq: Pt[] = [P2, [P2[0] + u[0] * s, P2[1] + u[1] * s], [P2[0] + (u[0] + w[0]) * s, P2[1] + (u[1] + w[1]) * s], [P2[0] + w[0] * s, P2[1] + w[1] * s]];
  return (
    <Bg>
      <TrapCard k={0} start={a(0, 0)} head="A · 45°" tex="\angle BAE = 45^\circ" tag="angle at A, not P" strikeAt={a(0, 0.6)}
        fig={<MF g={g0} only="ABE"><Ang V={vp(g0, 'A')} P={vp(g0, 'B')} Q={vp(g0, 'E')} r={48} color={GREEN} w={9} /></MF>} />
      <TrapCard k={1} start={a(1, 0)} head="C · 75°" tex="\angle ABP = 75^\circ" tag="wrong corner" strikeAt={a(1, 0.6)}
        fig={<MF g={g1} only="ABH"><Ang V={vp(g1, 'B')} P={vp(g1, 'A')} Q={vp(g1, 'H')} r={44} color={VIO} w={9} /></MF>} />
      <TrapCard k={2} start={a(2, 0)} head="D · 90°" tex="\angle APB = 90^\circ" tag="guess, not true" strikeAt={a(2, 0.5)}
        fig={
          <MF g={g2} only="AB" >
            <Ang V={P2} P={A2} Q={B2} r={26} color={AMB} w={8} />
            <path d={`M${sq.map((p) => p.join(' ')).join(' L')} Z`} fill="rgba(239,67,67,0.12)" stroke={RED} strokeWidth={5} strokeDasharray="9 7" />
          </MF>
        } />
      <TrapCard k={3} start={a(3, 0)} head="E · 105°" tex="180^\circ - 75^\circ = 105^\circ" tag="forgot − 45° at A" strikeAt={a(3, 0.62)}
        fig={
          <MF g={g3} only="ABE">
            <Ang V={vp(g3, 'B')} P={vp(g3, 'A')} Q={vp(g3, 'H')} r={44} color={VIO} w={9} />
            <Ang V={vp(g3, 'A')} P={vp(g3, 'B')} Q={vp(g3, 'E')} r={48} color={RED} w={9} dash="8 7" o={ease(f, a(3, 0.3), 10)} />
          </MF>
        } />
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = F10;
  const tD = a(1, 0.02);
  return (
    <Bg>
      <Stage>
        <Base g={g} p={ease(f, 0, 22)} diag={ease(f, tD, 14)} P={vis(f, tD + 10)}>
          <PArc g={g} p={ease(f, tD + 14, 12)} o={vis(f, tD + 14)} />
        </Base>
      </Stage>
      <Card x={ROW_X} y={170} w={900} start={a(0, 0.1)} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.32 }}>
        <div style={{ display: 'inline-block', background: VIO, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 34, fontWeight: 800, marginBottom: 10 }}>Regular 10-gon</div>
        <div>ABCDEFGHIJ is a regular polygon with <Mark on={a(0, 0.7)}>10 sides</Mark>.</div>
      </Card>
      <TexAt x={ROW_X} y={420} tex="\angle APB \;=\; ?" start={a(1, 0.5)} size={70} color={AMB} />
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Stage>
      <Base g={F10} P={1}>
        <PArc g={F10} />
      </Base>
    </Stage>
    <Card x={ROW_X} y={150} w={900} start={0} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.32 }}>
      <div style={{ display: 'inline-block', background: VIO, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 34, fontWeight: 800, marginBottom: 10 }}>Regular 10-gon</div>
      <div>ABCDEFGHIJ is a regular polygon with 10 sides. Diagonals AE and BH cross at P.</div>
    </Card>
    <TexAt x={ROW_X} y={500} tex="\angle APB \;=\; ?" start={0} size={70} color={AMB} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.62)', transformOrigin: '1620px 700px' }}>
      <Countdown scene={scene} seconds={5} x={1620} y={700} tick={TICK} />
    </div>
  </Bg>
);

// ---------- variant-sol ----------
const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = F10;
  const O = cO(g);
  const [A, B, E] = [vp(g, 'A'), vp(g, 'B'), vp(g, 'E')];
  const ls = scene.lines;
  const w2 = a(2, wp(ls[2], 'B, C', 0)), d2 = Math.round(ls[2].frames * 0.1);
  const w3 = a(3, wp(ls[3], 'A, J', 0)), d3 = Math.round(ls[3].frames * 0.1);
  const r4 = a(4, wp(ls[4], 'seventy-two', -0.02));
  const end4 = a(4, 0.9);
  const t5 = a(5, wp(ls[5], 'Four times', 0));
  return (
    <Bg>
      <Stage>
        <Base g={g} circ={ease(f, a(0, 0.05), 24)} O={vis(f, a(0, 0.05))} P={1}>
          <Radius g={g} ch="A" /><Radius g={g} ch="B" />
          <Ang V={O} P={vp(g, 'A')} Q={vp(g, 'B')} r={60} color={BLUE} w={12} p={ease(f, a(0, wp(ls[0], 'thirty-six', -0.03)), 12)} />
          <Walk g={g} seq={[1, 2, 3, 4]} color={GREEN} t0={w2} dt={d2} end={t5 - 4} nums />
          <g opacity={1 - ease(f, r4 - 6, 8)}><VArc g={g} v="A" p="B" q="E" r={95} lr={0} color={GREEN} start={a(2, 0.7)} /></g>
          <Walk g={g} seq={[0, 9, 8, 7]} color={VIO} t0={w3} dt={d3} end={t5 - 4} nums />
          <g opacity={1 - ease(f, r4 - 6, 8)}><VArc g={g} v="B" p="A" q="H" r={85} lr={0} color={VIO} start={a(3, 0.7)} /></g>
          <PArc g={g} p={ease(f, r4, 12)} o={vis(f, r4)} label="72°" r={40} lr={88} lsize={40} lo={vis(f, r4 + 4)} color={OK} />
          <SideHi g={g} i={0} j={1} color={VIO} start={t5} />
          <Walk g={g} seq={[4, 5, 6, 7]} color={GREEN} t0={t5} dt={0} />
        </Base>
      </Stage>
      <TexAt x={ROW_X} y={140} tex="\dfrac{360^\circ}{10} = 36^\circ" start={a(0, 0.1)} size={58} />
      <TexAt x={ROW_X} y={310} tex="36^\circ \div 2 = 18^\circ" start={a(1, 0.12)} size={58} />
      <TexAt x={ROW_X} y={390} tex="(30^\circ \div 2 = 15^\circ)" start={a(1, wp(ls[1], 'just like'))} size={48} color={C.muted} />
      <TexAt x={ROW_X} y={470} tex="3 \times 18^\circ = 54^\circ" start={a(2, wp(ls[2], 'Three times'))} size={58} color={GREEN} />
      <TexAt x={ROW_X} y={555} tex="3 \times 18^\circ = 54^\circ" start={a(3, wp(ls[3], 'Fifty'))} size={58} color={VIO} />
      <TexAt x={ROW_X} y={640} tex="180^\circ - 54^\circ - 54^\circ" start={a(4, 0.05)} end={r4} size={58} />
      <TexAt x={ROW_X} y={640} tex="180^\circ - 54^\circ - 54^\circ = 72^\circ" start={r4} size={58} color={OK} />
      <TexAt x={ROW_X} y={725} tex="(1 + 3) \times 18^\circ = 72^\circ" start={t5} size={58} color={AMB} />
      <Confetti x={1700} y={330} start={end4} seed={33} />
      <Badge x={1700} y={330} value="72°" start={end4} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = F12;
  const A = vp(g, 'A');
  return (
    <Bg>
      <Stage>
        <Base g={g} diag={0} circ={ease(f, a(0, 0.3), 20)}>
          {range(12).map((k) => {
            const t = a(0, 0.35 + k * 0.04);
            const v = vk(g, k);
            return <Dot key={k} at={v} color={GREEN} r={13 + 9 * Math.max(0, 1 - Math.abs(f - t - 6) / 8)} o={ease(f, t, 6)} />;
          })}
          {range(9).map((i) => (
            <Seg key={i} a={A} b={vk(g, i + 2)} color={BLUE} w={4} p={ease(f, a(1, 0.45 + i * 0.03), 8)} o={0.9} />
          ))}
        </Base>
      </Stage>
      <Card x={ROW_X} y={170} w={880} start={a(1, 0.1)} end={a(2, 0)} color={GREEN} style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.3 }}>
        From a corner, each side you look across adds the same angle
      </Card>
      <Tag x={ROW_X} y={560} start={a(1, 0.55)} end={a(2, 0)} color={BLUE} size={52}>12 sides → 15° per side</Tag>
      <SignOff start={a(2, 0.1)} text="Count the sides!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-b': Sol1B,
  'sol1-a': Sol1A,
  'sol1-p': Sol1P,
  sol2: Sol2,
  'sol2-count': Sol2Count,
  'sol2-cross': Sol2Cross,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: "Think it's 75°?" with the P arc and a big "?" ----------
export const Thumb: React.FC = () => {
  const g = mkFig(12, 350, 322, 236, 105);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Think', "it's", <span key="h" style={{ color: RED }}>75°?</span>]}>
      <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
        <Base g={g} P={1}>
          <PArc g={g} r={44} lr={66} lsize={92} />
        </Base>
      </svg>
    </ThumbFrame>
  );
};
void clamp;
void pop;
void SOFT_G;
void Sequence;
