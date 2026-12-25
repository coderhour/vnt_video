import { Audio, AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-decagon-diagonal-angle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary; // angle at O / A
const VIO = C.violet; // angle at B or D
const AMB = C.amber; // angle at P
const RED = C.red; // traps
const OK = C.green; // answers
const BLUE = C.blue; // slices
const GREY = '#8d9ab3';
const INK = C.ink;
const FONT = 'Nunito, sans-serif';
const SOFT_G = 'rgba(12, 194, 129, 0.2)';
const SOFT_V = 'rgba(123, 97, 255, 0.2)';
const T = String.raw;
const SOFT_A = 'rgba(245, 159, 10, 0.22)';

const ang = (V: Pt, P: Pt) => Math.atan2(P[1] - V[1], P[0] - V[0]);
const lerpP = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const vis = (f: number, start: number, end?: number) => ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
const pulse = (f: number, at_: number) => 1 + 0.25 * Math.max(0, 1 - Math.abs(f - at_ - 8) / 10);

const INF = 1e9;
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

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
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 48, children }) => {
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
type Fig = { n: number; cx: number; cy: number; R: number; a0: number; d: [string, string] };
const mkFig = (n: number, cx: number, cy: number, R: number, a0: number, second: string): Fig => ({ n, cx, cy, R, a0, d: ['AD', second] });
const vk = (g: Fig, k: number, s = 1): Pt => {
  const th = ((g.a0 - (360 / g.n) * k) * Math.PI) / 180;
  return [g.cx + g.R * s * Math.cos(th), g.cy + g.R * s * Math.sin(th)];
};
const NM = 'ABCDEFGHIJ';
const vp = (g: Fig, ch: string, s = 1) => vk(g, NM.indexOf(ch), s);
const meet = (a: Pt, b: Pt, c: Pt, d: Pt): Pt => {
  const x1 = a[0], y1 = a[1], x2 = b[0], y2 = b[1], x3 = c[0], y3 = c[1], x4 = d[0], y4 = d[1];
  const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
  const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den;
  return [x1 + t * (x2 - x1), y1 + t * (y2 - y1)];
};
const pP = (g: Fig) => meet(vp(g, g.d[0][0]), vp(g, g.d[0][1]), vp(g, g.d[1][0]), vp(g, g.d[1][1]));
const cO = (g: Fig): Pt => [g.cx, g.cy];
const F10 = mkFig(10, 480, 480, 310, 108, 'BG');
const F9 = mkFig(9, 480, 485, 310, 110, 'BH');
const ptOf = (g: Fig, c: string): Pt => (c === 'O' ? cO(g) : c === 'P' ? pP(g) : vp(g, c));

const Letters: React.FC<{ g?: Fig; o?: number; size?: number; only?: string; pulseAt?: (k: number) => number; s?: number }> = ({ g = F10, o = 1, size = 48, only, pulseAt, s = 1.14 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(g.n).map((k) => {
        if (only && !only.includes(NM[k])) return null;
        const p = vk(g, k, s);
        return <Lab key={k} x={p[0]} y={p[1]} size={size} o={o} s={pulseAt ? pulse(f, pulseAt(k)) : 1}>{NM[k]}</Lab>;
      })}
    </>
  );
};
const PLabel: React.FC<{ g?: Fig; o?: number; left?: boolean }> = ({ g = F10, o = 1, left }) => {
  const p = pP(g);
  return <Lab x={p[0] + (left ? -48 : 48)} y={p[1] - 4} size={48} o={o}>P</Lab>;
};
const OLabel: React.FC<{ g?: Fig; o?: number }> = ({ g = F10, o = 1 }) => (
  <>
    <Dot at={cO(g)} color={INK} r={10} o={o} />
    <Lab x={g.cx - 40} y={g.cy - 14} size={48} o={o}>O</Lab>
  </>
);
/** The polygon, the two diagonals, optional circle; children draw between the figure and its letters. */
const Base: React.FC<{ g?: Fig; p?: number; diag?: number; circ?: number; O?: number; P?: number; letters?: number; pulseAt?: (k: number) => number; pLeft?: boolean; children?: React.ReactNode }> = ({ g = F10, p = 1, diag = 1, circ = 0, O = 0, P = 0, letters = 1, pulseAt, pLeft, children }) => {
  const pts = range(g.n).map((k) => vk(g, k));
  return (
    <>
      <Poly pts={pts} progress={p} color={INK} width={8} fill="#cfd6e6" fillOpacity={0.35} />
      {circ > 0.01 && <circle cx={g.cx} cy={g.cy} r={g.R} fill="none" stroke={INK} strokeWidth={4} strokeDasharray="14 12" opacity={0.7 * circ} />}
      <Seg a={vp(g, g.d[0][0])} b={vp(g, g.d[0][1])} color={INK} w={7} p={diag} />
      <Seg a={vp(g, g.d[1][0])} b={vp(g, g.d[1][1])} color={INK} w={7} p={diag} />
      {children}
      <OLabel g={g} o={O} />
      <Dot at={pP(g)} color={AMB} r={12} o={P} />
      <PLabel g={g} o={P} left={pLeft} />
      <Letters g={g} o={letters * Math.min(1, p * 3)} pulseAt={pulseAt} />
    </>
  );
};

const Radius: React.FC<{ g?: Fig; ch: string; o?: number; p?: number }> = ({ g = F10, ch, o = 0.85, p = 1 }) => (
  <Seg a={cO(g)} b={vp(g, ch)} color={INK} w={5} dash="10 9" o={o} p={p} />
);

/** Side between vertex indexes i and j, thick. */
const SideHi: React.FC<{ g?: Fig; i: number; j: number; color: string; start: number; end?: number; w?: number }> = ({ g = F10, i, j, color, start, end, w = 17 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 5) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  return <Seg a={vk(g, i)} b={vk(g, j)} color={color} w={w} o={o} />;
};
/** Number badge inside the polygon next to the side (i, j). */
const SideNum: React.FC<{ g?: Fig; i: number; j: number; n: number; color: string; start: number; end?: number }> = ({ g = F10, i, j, n, color, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 5) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (o <= 0.01) return null;
  const m = lerpP(vk(g, i), vk(g, j), 0.5);
  const dd = Math.hypot(m[0] - g.cx, m[1] - g.cy);
  const q: Pt = [g.cx + ((m[0] - g.cx) * 1.07 * g.R) / dd, g.cy + ((m[1] - g.cy) * 1.07 * g.R) / dd];
  return (
    <g opacity={o}>
      <circle cx={q[0]} cy={q[1]} r={32} fill={color} stroke="#fff" strokeWidth={4} />
      <text x={q[0]} y={q[1]} fontSize={48} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central" fontFamily={FONT}>{n}</text>
    </g>
  );
};
/** Walk along vertex indexes seq: each side lights (with its counter badge) at times from t0, dt apart. */
const Walk: React.FC<{ g?: Fig; seq: number[]; color: string; t0: number; dt: number; end?: number; nums?: boolean }> = ({ g = F10, seq, color, t0, dt, end, nums = false }) => (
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

const VALUES = ['54°', '60°', '72°', '90°', '108°'];
const ChipRow: React.FC<{ x: number; y: number; start?: number; lit?: number; litAt?: number; pulseAt?: (i: number) => number }> = ({ x, y, start = 4, lit, litAt = 0, pulseAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12 }}>
      {VALUES.map((v, i) => {
        const on = lit === i ? ease(f, litAt, 10) : 0;
        const s = pulseAt ? pulse(f, pulseAt(i)) : 1;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 3, 10), background: on > 0.5 ? OK : C.card, color: on > 0.5 ? '#fff' : INK, borderRadius: 18, padding: '8px 12px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', transform: `${fadeUp(f, start + i * 3, 10).transform} scale(${s * (1 + 0.1 * on)})` }}>
            <span style={{ color: on > 0.5 ? '#fff' : C.muted, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the question card (question / try1) ----------
const Q_X = 940;
const CardChip: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ display: 'inline-block', background: VIO, color: '#fff', borderRadius: 999, padding: '2px 24px', fontSize: 48, fontWeight: 800, marginBottom: 8 }}>{children}</div>
);
const CARD_STYLE: React.CSSProperties = { fontSize: 48, fontWeight: 600, lineHeight: 1.3, padding: '18px 30px 22px' };
const QCard: React.FC<{ scene: Scene; marks?: boolean; y?: number }> = ({ scene, marks = true, y = 125 }) => {
  const m = (i: number, phrase: string, c: React.ReactNode) => (marks ? <Mark on={wf(scene, i, phrase)}>{c}</Mark> : c);
  return (
    <Card x={Q_X} y={y} w={940} start={0} style={CARD_STYLE}>
      <CardChip>AMC 8-style</CardChip>
      <div>
        ABCDEFGHIJ is a {m(1, 'regular decagon', 'regular decagon')}. Diagonals {m(2, 'a d', 'AD and BG cross at P')}, as shown. What is the measure, in degrees, of {m(2, 'angle a p b', 'angle APB')}?
      </div>
    </Card>
  );
};
const Q_CHIPS_Y = 540;

/** Amber angle arc APB at P with a label. */
const PArc: React.FC<{ g?: Fig; p?: number; o?: number; r?: number; lr?: number; label?: string | null; lo?: number; color?: string; size?: number }> = ({ g = F10, p = 1, o = 1, r = 40, lr = 76, label = '?', lo, color = AMB, size = 52 }) => {
  const P = pP(g), A = vp(g, 'A'), B = vp(g, 'B');
  return (
    <>
      <Ang V={P} P={A} Q={B} r={r} color={color} w={12} p={p} o={o} />
      {label !== null && <AngLab V={P} P={A} Q={B} r={g.n === 9 ? lr - 17 : lr} color={color} size={size} o={lo ?? o}>{label}</AngLab>}
    </>
  );
};

/** Arc + label (at angle `at` degrees, screen coords, distance lr) at a vertex between rays to two points. */
const VArc: React.FC<{ g?: Fig; v: string; p: string; q: string; r: number; color: string; start: number; end?: number; label?: string; lr?: number; deg?: number }> = ({ g = F10, v, p, q, r, color, start, end = INF, label, lr = 0, deg }) => {
  const f = useCurrentFrame();
  const V = ptOf(g, v), Pp = ptOf(g, p), Q = ptOf(g, q);
  const th1 = ang(V, Pp);
  let d = ang(V, Q) - th1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const m = deg === undefined ? th1 + d / 2 : (deg * Math.PI) / 180;
  const out = 1 - ease(f, end, 8);
  return (
    <>
      <Ang V={V} P={Pp} Q={Q} r={r} color={color} w={11} p={ease(f, start, 12)} o={out} />
      {label && <Lab x={V[0] + lr * Math.cos(m)} y={V[1] + lr * Math.sin(m)} color={color} size={48} o={vis(f, start + 4) * out}>{label}</Lab>}
    </>
  );
};
const Tri: React.FC<{ g?: Fig; pts: string; color: string; fill: string; start: number; end?: number }> = ({ g = F10, pts, color, fill, start, end }) => {
  const f = useCurrentFrame();
  return <Poly pts={pts.split('').map((c) => ptOf(g, c))} progress={ease(f, start, 14)} color={color} width={7} fill={fill} fillOpacity={1} opacity={end === undefined ? 1 : 1 - ease(f, end, 10)} />;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tPro = wf(scene, 0, 'protractor');
  const tNo = wf(scene, 0, 'allowed');
  const x = 1380 + 420 * (1 - ease(f, tPro - 10, 14));
  const y = 590;
  return (
    <Bg>
      <Stage>
        <Base p={ease(f, 0, 16)} diag={ease(f, wf(scene, 0, 'two'), 16)} />
        <g opacity={vis(f, tPro - 10)}>
          <path d={`M${x - 300} ${y} A300 300 0 0 1 ${x + 300} ${y} Z`} fill={SOFT_V} stroke={VIO} strokeWidth={9} strokeLinejoin="round" />
          {range(17).map((i) => {
            const th = Math.PI + ((i + 1) * Math.PI) / 18;
            const r0 = i % 3 === 2 ? 240 : 265;
            return <line key={i} x1={x + r0 * Math.cos(th)} y1={y + r0 * Math.sin(th)} x2={x + 296 * Math.cos(th)} y2={y + 296 * Math.sin(th)} stroke={VIO} strokeWidth={6} />;
          })}
          <circle cx={x} cy={y - 40} r={16} fill="none" stroke={VIO} strokeWidth={7} />
          <Seg a={[x - 290, y + 30]} b={[x + 290, y - 320]} color={RED} w={22} p={ease(f, tNo, 10)} />
        </g>
      </Stage>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 1, 'a b c d');
  const tAD = wf(scene, 2, 'a d'), tBG = wf(scene, 2, 'b g'), tP = wf(scene, 2, 'point p'), tArc = wf(scene, 2, 'angle a p b');
  const win = (s: number) => ease(f, s, 6) * (1 - ease(f, s + 24, 8));
  const picks = [wf(scene, 3, 'fifty four'), wf(scene, 3, 'sixty'), wf(scene, 3, 'seventy two'), wf(scene, 4, 'ninety'), wf(scene, 4, 'one hundred eight')];
  return (
    <Bg>
      <QCard scene={scene} />
      <ChipRow x={Q_X} y={Q_CHIPS_Y} start={4} pulseAt={(i) => picks[i]} />
      <Stage>
        <Base pulseAt={(k) => t0 + k * 5}>
          <Seg a={vp(F10, 'A')} b={vp(F10, 'D')} color={AMB} w={18} o={0.5 * win(tAD)} />
          <Seg a={vp(F10, 'B')} b={vp(F10, 'G')} color={AMB} w={18} o={0.5 * win(tBG)} />
          <Dot at={pP(F10)} color={AMB} r={12 + 8 * Math.max(0, 1 - Math.abs(f - tP - 6) / 8)} o={vis(f, tP)} />
          <PLabel o={vis(f, tP)} />
          <PArc p={ease(f, tArc, 14)} o={vis(f, tArc)} />
        </Base>
      </Stage>
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tS = wf(scene, 0, 'ten sides');
  const tC = wf(scene, 0, 'ten corners');
  const tW = wf(scene, 1, 'angle at p');
  const tAB = wf(scene, 1, 'side a b');
  return (
    <Bg>
      <Stage>
        <Base P={1}>
          {range(10).map((k) => (
            <Ticks key={'t' + k} a={vk(F10, k)} b={vk(F10, (k + 1) % 10)} color={INK} o={ease(f, tS - 8 + k * 3, 8)} />
          ))}
          {range(10).map((k) => (
            <Ang key={'c' + k} V={vk(F10, k)} P={vk(F10, (k + 9) % 10)} Q={vk(F10, (k + 1) % 10)} r={40} color={AMB} w={8} p={ease(f, tC - 8 + k * 3, 10)} o={1 - ease(f, scene.lines[1].from, 10)} />
          ))}
          <Tri pts="ABP" color={AMB} fill={SOFT_A} start={tW} />
          <SideHi i={0} j={1} color={AMB} start={tAB} />
          <PArc p={ease(f, tW + 8, 12)} o={vis(f, tW + 8)} />
          <Dot at={pP(F10)} color={AMB} r={12} />
          <PLabel />
        </Base>
      </Stage>
      <Tag x={960} y={250} start={tS} color={INK}>10 equal sides, 10 equal corners</Tag>
      <TexAt x={960} y={440} tex={T`\angle APB \;=\; ?`} start={tW + 10} size={68} color={AMB} />
    </Bg>
  );
};

// ---------- pause cards ----------
const PauseRing: React.FC<{ scene: Scene; x: number; y: number }> = ({ scene, x, y }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.55)', transformOrigin: `${x}px ${y}px` }}>
    <Countdown scene={scene} seconds={5} x={x} y={y} tick={TICK} label={<div style={{ fontSize: 88, whiteSpace: 'nowrap' }}>Pause &amp; try it<span style={{ color: C.primary }}>!</span></div>} />
  </div>
);
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard scene={scene} marks={false} y={95} />
    <ChipRow x={Q_X} y={469} start={0} />
    <Stage>
      <Base P={1}>
        <PArc />
      </Base>
    </Stage>
    <PauseRing scene={scene} x={1410} y={697} />
  </Bg>
);

// ---------- Solution 1: use the center ----------
const ROW_X = 960;
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tCirc = wf(scene, 0, 'on one circle');
  const tO = wf(scene, 0, "let's call");
  const tFull = wf(scene, 1, 'a full turn');
  const t36 = wf(scene, 1, 'thirty six');
  const walk1 = wf(scene, 2, 'going');
  const dt = Math.round((wf(scene, 2, 'five') - walk1) / 4);
  const walk2 = wf(scene, 2, 'either');
  const tRow = wf(scene, 3, 'five times');
  const t180 = wf(scene, 3, 'one hundred eighty');
  const tStr = wf(scene, 3, 'straight');
  const glow = ease(f, tStr, 10);
  const oPulse = 1 + 0.9 * Math.max(0, 1 - Math.abs(f - tStr - 12) / 12);
  return (
    <Bg>
      <Stage>
        <Base circ={ease(f, tCirc, 28)} O={vis(f, tO)}>
          <Radius ch="A" p={ease(f, tFull, 12)} o={vis(f, tFull)} />
          <Radius ch="B" p={ease(f, tFull, 12)} o={vis(f, tFull)} />
          <VArc v="O" p="A" q="B" r={60} lr={128} color={GREEN} label="36°" start={t36} end={walk1} />
          <Walk seq={[1, 2, 3, 4, 5, 6]} color={GREEN} t0={walk1} dt={dt} end={walk2 - 4} nums />
          <Walk seq={[1, 0, 9, 8, 7, 6]} color={VIO} t0={walk2} dt={5} end={t180} nums />
          <Seg a={vp(F10, 'B')} b={vp(F10, 'G')} color={AMB} w={24} o={0.45 * glow} />
          <Dot at={cO(F10)} color={AMB} r={12 * oPulse} o={glow} />
        </Base>
      </Stage>
      <TexAt x={ROW_X} y={170} tex={T`\dfrac{360^\circ}{10}`} start={tFull} end={t36} size={66} />
      <TexAt x={ROW_X} y={170} tex={T`\dfrac{360^\circ}{10} = 36^\circ`} start={t36} size={66} />
      <Txt x={ROW_X} y={360} start={wf(scene, 1, 'per side')} size={48} color={C.muted} w={700}>per side at O</Txt>
      <Count x={1680} y={710} t0={walk1} dt={dt} max={5} color={GREEN} start={walk1} end={walk2 - 4} />
      <Count x={1680} y={710} t0={walk2} dt={5} max={5} color={VIO} start={walk2} end={t180} />
      <TexAt x={ROW_X} y={540} tex={T`5 \times 36^\circ`} start={tRow} end={t180} size={66} />
      <TexAt x={ROW_X} y={540} tex={T`5 \times 36^\circ = 180^\circ`} start={t180} size={66} />
      <Tag x={ROW_X} y={700} start={tStr} color={AMB}>BG goes through O</Tag>
    </Bg>
  );
};

// ---------- sol1-a: triangle AOP and the 36 at A ----------
const Sol1A: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const tLine = wf(scene, 0, 'on the line');
  const tTri = wf(scene, 0, 'triangle a o p');
  const tSide = wf(scene, 1, 'one side');
  const t36 = wf(scene, 1, 'thirty six');
  const tWalk = wf(scene, 2, 'from a');
  const tThree = wf(scene, 2, 'three sides');
  const dt = Math.round((tThree - tWalk) / 3);
  const t3x = wf(scene, 2, 'three times');
  const t108 = wf(scene, 2, 'one hundred eight');
  const tEq = wf(scene, 3, 'equal sides');
  const tShare = wf(scene, 4, 'they share');
  const tEach = wf(scene, 4, 'thirty six');
  const t36A = wf(scene, 5, 'thirty six');
  const A = vp(F10, 'A'), D = vp(F10, 'D'), O = cO(F10);
  return (
    <Bg>
      <Stage>
        <Base circ={0.45} O={1} P={1}>
          <Tri pts="AOP" color={GREEN} fill={SOFT_G} start={tTri} end={L(3)} />
          <Tri pts="AOD" color={VIO} fill={SOFT_V} start={L(3)} end={L(5)} />
          <Tri pts="AOP" color={GREEN} fill={SOFT_G} start={L(5)} />
          <Seg a={vp(F10, 'A')} b={vp(F10, 'D')} color={INK} w={7} />
          <Radius ch="A" /><Radius ch="B" />
          <Radius ch="D" p={ease(f, L(2), 12)} o={vis(f, L(2))} />
          <Seg a={O} b={vp(F10, 'B')} color={AMB} w={18} o={0.55 * vis(f, tLine, L(1))} />
          <SideHi i={0} j={1} color={GREEN} start={tSide} end={L(2)} />
          <VArc v="O" p="A" q="B" r={56} lr={96} color={GREEN} label="36°" start={t36} />
          <Walk seq={[0, 1, 2, 3]} color={VIO} t0={tWalk} dt={dt} end={L(3)} nums />
          <VArc v="O" p="A" q="D" r={146} lr={88} deg={28} color={VIO} label="108°" start={t108} />
          <Ticks a={A} b={lerpP(A, O, 0.72)} n={2} color={VIO} o={vis(f, tEq, L(5))} />
          <Ticks a={D} b={lerpP(D, O, 0.72)} n={2} color={VIO} o={vis(f, tEq, L(5))} />
          <VArc v="A" p="D" q="O" r={80} lr={142} color={GREEN} label="36°" start={tEach} />
          <VArc v="D" p="A" q="O" r={70} lr={116} color={GREEN} label="36°" start={tEach} end={L(5)} />
          <Seg a={A} b={pP(F10)} color={AMB} w={18} o={0.5 * vis(f, L(5), t36A)} />
        </Base>
      </Stage>
      <TexAt x={ROW_X} y={170} tex={T`\angle AOP = 36^\circ`} start={t36} size={62} color={GREEN} />
      <TexAt x={ROW_X} y={300} tex={T`3 \times 36^\circ`} start={t3x} end={t108} size={62} color={VIO} />
      <TexAt x={ROW_X} y={300} tex={T`\angle AOD = 3 \times 36^\circ = 108^\circ`} start={t108} size={62} color={VIO} />
      <Tag x={ROW_X} y={430} start={wf(scene, 3, 'radii')} color={INK}>OA = OD (radii)</Tag>
      <TexAt x={ROW_X} y={560} tex={T`(180^\circ - 108^\circ) \div 2`} start={tShare} end={tEach} size={62} />
      <TexAt x={ROW_X} y={560} tex={T`(180^\circ - 108^\circ) \div 2 = 36^\circ`} start={tEach} size={62} />
      <TexAt x={ROW_X} y={700} tex={T`\angle OAP = 36^\circ`} start={t36A} size={66} color={GREEN} />
    </Bg>
  );
};

// ---------- sol1-p ----------
const Sol1P: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const tSum = wf(scene, 0, 'add to');
  const tStr = wf(scene, 1, 'straight line');
  const tTwo = wf(scene, 1, 'the two angles');
  const t180 = wf(scene, 1, 'one hundred eighty');
  const tBoth = wf(scene, 2, 'a p o');
  const tAPB = wf(scene, 2, 'angle a p b');
  const t3636 = wf(scene, 2, 'thirty six');
  const t72 = wf(scene, 3, 'seventy two');
  const end = lineEnd(scene, 3);
  const dimAPO = f >= tBoth ? '#b6bfd1' : '#8d9ab3';
  return (
    <Bg>
      <Stage>
        <Base circ={0.45} O={1} P={1}>
          <Tri pts="AOP" color={GREEN} fill={SOFT_G} start={4} />
          <Seg a={vp(F10, 'A')} b={vp(F10, 'D')} color={INK} w={7} />
          <Radius ch="A" />
          <VArc v="A" p="D" q="O" r={80} lr={132} color={GREEN} label="36°" start={6} />
          <VArc v="O" p="A" q="B" r={56} lr={96} color={GREEN} label="36°" start={6} />
          <Seg a={cO(F10)} b={vp(F10, 'B')} color={VIO} w={14} o={0.7 * vis(f, tStr, L(2))} />
          <VArc v="P" p="A" q="O" r={30} color={GREY} start={tSum} />
          <PArc p={ease(f, tTwo, 12)} o={vis(f, tTwo)} label={f >= t72 ? '72°' : '?'} size={48} />
          <Dot at={pP(F10)} color={AMB} r={10} />
        </Base>
      </Stage>
      <TexAt x={ROW_X} y={170} tex={T`\textcolor{#0cc281}{36^\circ} + \textcolor{#0cc281}{36^\circ} + \textcolor{${dimAPO}}{\angle APO} = 180^\circ`} start={tSum} size={60} />
      <TexAt x={ROW_X} y={300} tex={T`\textcolor{#f59f0a}{\angle APB} + \textcolor{${dimAPO}}{\angle APO} = 180^\circ`} start={t180 - 6} size={60} />
      <TexAt x={ROW_X} y={420} tex={T`\angle APB = 36^\circ + 36^\circ`} start={t3636} end={t72} size={68} />
      <TexAt x={ROW_X} y={420} tex={T`\angle APB = 36^\circ + 36^\circ = 72^\circ`} start={t72} size={68} color={OK} />
      <Tag x={ROW_X} y={430} start={tAPB} end={t3636} color={AMB}>APB must match 36° + 36°</Tag>
      <ChipRow x={ROW_X - 10} y={545} start={L(3)} lit={2} litAt={end} />
      <Confetti x={1400} y={740} start={end} seed={21} />
      <Badge x={1400} y={740} value="C · 72°" start={end} size={48} />
    </Bg>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const A = vp(F10, 'A');
  const tTri = wf(scene, 0, 'triangle a o b');
  const t36 = wf(scene, 0, 'thirty six');
  const t144 = wf(scene, 0, 'one hundred forty four');
  const t72 = wf(scene, 0, 'seventy two');
  const tTwo = wf(scene, 1, 'two of those');
  const tSum = wf(scene, 1, 'one hundred forty four');
  const tFan = wf(scene, 2, 'lines from');
  const tEight = wf(scene, 2, 'eight');
  const dt = Math.round((tEight - tFan) / 8);
  const t18 = wf(scene, 3, 'eighteen');
  const tHalf = wf(scene, 4, 'half');
  return (
    <Bg>
      <Stage>
        <Base circ={0.45} O={1} diag={0}>
          <Tri pts="AOB" color={VIO} fill={SOFT_V} start={tTri} end={L(2)} />
          <Tri pts="AOJ" color={VIO} fill={SOFT_V} start={tTwo} end={L(2)} />
          <g opacity={1 - ease(f, L(2), 10)}>
            <Radius ch="A" /><Radius ch="B" />
            <Radius ch="J" o={vis(f, tTwo)} />
          </g>
          <VArc v="O" p="A" q="B" r={56} lr={96} color={GREEN} label="36°" start={t36} end={L(2)} />
          <VArc v="A" p="B" q="O" r={62} lr={116} color={VIO} label="72°" start={t72} end={L(2)} />
          <VArc v="B" p="A" q="O" r={62} lr={116} color={VIO} label="72°" start={t72} end={L(1)} />
          <VArc v="A" p="O" q="J" r={76} lr={124} color={VIO} label="72°" start={tTwo} end={L(2)} />
          {range(7).map((i) => (
            <Seg key={i} a={A} b={vk(F10, i + 2)} color={BLUE} w={5} p={ease(f, tFan + i * 4, 10)} />
          ))}
          {range(8).map((i) => (
            <SideHi key={'s' + i} i={i + 1} j={i + 2} color={BLUE} start={tFan + (i + 1) * dt - 6} end={L(4)} w={13} />
          ))}
          {range(8).map((i) => {
            const m = lerpP(vk(F10, i + 1), vk(F10, i + 2), 0.5);
            const q: Pt = i === 0 ? [A[0] + 188, A[1] - 31] : i === 7 ? [A[0] - 115, A[1] - 125] : lerpP(m, A, 0.15);
            return <Lab key={'l' + i} x={q[0]} y={q[1]} size={48} color={BLUE} o={vis(f, t18 + i * 3)}>18°</Lab>;
          })}
        </Base>
      </Stage>
      <TexAt x={ROW_X} y={165} tex={T`180^\circ - 36^\circ = 144^\circ`} start={t144} size={64} />
      <TexAt x={ROW_X} y={285} tex={T`144^\circ \div 2 = 72^\circ`} start={t72} size={64} color={VIO} />
      <TexAt x={ROW_X} y={405} tex={T`\angle A = 72^\circ + 72^\circ = 144^\circ`} start={tSum} size={64} color={VIO} />
      <Count x={1720} y={600} t0={tFan + dt - 6} dt={dt} max={8} color={BLUE} start={tFan} />
      <TexAt x={ROW_X} y={545} tex={T`144^\circ \div 8 = 18^\circ`} start={t18} size={64} color={BLUE} />
      <TexAt x={ROW_X} y={685} tex={T`36^\circ \div 2 = 18^\circ`} start={tHalf} size={64} color={GREEN} />
    </Bg>
  );
};

// ---------- sol2-cross ----------
const Sol2Cross: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const tTri = wf(scene, 0, 'triangle b p d');
  const tD = wf(scene, 0, 'at d');
  const tAB = wf(scene, 0, 'side a b');
  const t18 = wf(scene, 0, 'eighteen');
  const tB = wf(scene, 1, 'at b');
  const tDE = wf(scene, 1, 'd e f g');
  const t54 = wf(scene, 1, 'fifty four');
  const tOut = wf(scene, 2, 'outside');
  const tSum = wf(scene, 2, 'added');
  const t1 = wf(scene, 3, 'one side');
  const t3 = wf(scene, 3, 'three sides');
  const t4 = wf(scene, 3, 'four sides');
  const t4x = wf(scene, 3, 'at eighteen');
  const t72 = wf(scene, 3, 'seventy two');
  return (
    <Bg>
      <Stage>
        <Base circ={0.45} O={1} P={1} pLeft>
          <Poly pts={[vp(F10, 'B'), pP(F10), vp(F10, 'D')]} progress={ease(f, tTri, 14)} color={AMB} width={6} fill={AMB} fillOpacity={0.2} />
          <Seg a={vp(F10, 'B')} b={vp(F10, 'D')} color={INK} w={7} p={ease(f, tTri, 14)} />
          <SideHi i={0} j={1} color={VIO} start={tAB} end={L(2)} />
          <VArc v="D" p="A" q="B" r={110} lr={166} color={VIO} label="18°" start={Math.max(tD, t18 - 4)} />
          <Walk seq={[3, 4, 5, 6]} color={GREEN} t0={tDE} dt={8} end={L(2)} nums />
          <VArc v="B" p="D" q="G" r={92} lr={122} deg={-72} color={GREEN} label="54°" start={t54} />
          <VArc v="B" p="D" q="G" r={92} color={GREEN} start={tB} />
          <PArc p={ease(f, tOut, 12)} o={vis(f, tOut)} label={f >= t72 ? '72°' : '?'} size={48} />
          <SideHi i={0} j={1} color={VIO} start={t1} />
          {[[3, 4], [4, 5], [5, 6]].map(([i, j]) => (
            <SideHi key={'b' + i} i={i} j={j} color={GREEN} start={t3} />
          ))}
        </Base>
      </Stage>
      <TexAt x={ROW_X} y={145} tex={T`\angle ADB = 18^\circ`} start={t18} size={62} color={VIO} />
      <TexAt x={ROW_X} y={245} tex={T`\angle DBG = 3 \times 18^\circ = 54^\circ`} start={t54} size={62} color={GREEN} />
      <TexAt x={ROW_X} y={345} tex={T`\angle APB = 18^\circ + 54^\circ`} start={tSum} size={62} color={AMB} />
      <TexAt x={ROW_X} y={445} tex={T`1 + 3 = 4 \text{ sides}`} start={t4} size={62} />
      <TexAt x={ROW_X} y={545} tex={T`4 \times 18^\circ`} start={t4x} end={t72} size={62} color={AMB} />
      <TexAt x={ROW_X} y={545} tex={T`4 \times 18^\circ = 72^\circ`} start={t72} size={62} color={AMB} />
      <Card x={ROW_X} y={660} w={900} start={wf(scene, 4, 'when')} color={GREEN} style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.25, paddingLeft: 180, minHeight: 160 }}>
        Pick it when the polygon is regular: count sides
      </Card>
      <Stage>
        <g opacity={vis(f, wf(scene, 4, 'when') + 4)}>
          <Poly pts={range(10).map((k) => vk(mkFig(10, 1050, 740, 58, 108, 'BG'), k))} color={INK} width={6} fill="#cfd6e6" fillOpacity={0.4} />
        </g>
      </Stage>
    </Bg>
  );
};

// ---------- traps ----------
const Strike: React.FC<{ p: number; children: React.ReactNode }> = ({ p, children }) => (
  <div style={{ position: 'relative', display: 'inline-block' }}>
    {children}
    <div style={{ position: 'absolute', left: -10, right: -10, top: '50%', height: 8, marginTop: -4, background: RED, borderRadius: 4, transformOrigin: 'left', transform: `scaleX(${p})` }} />
  </div>
);

const TCARDS: [number, number][] = [[50, 125], [970, 125], [50, 485], [970, 485]];
const TW = 900, TH = 340;
const TrapCard: React.FC<{ k: number; start: number; head: string; tex: string; texAt?: number; tag: string; markAt: number; strike?: boolean; fig: React.ReactNode }> = ({ k, start, head, tex, texAt, tag, markAt, strike = true, fig }) => {
  const f = useCurrentFrame();
  const [x, y] = TCARDS[k];
  return (
    <>
      <Card x={x} y={y} w={TW} start={start} color={RED} style={{ height: TH, padding: 0 }}>{null}</Card>
      <div style={{ position: 'absolute', left: x + 345, top: y + 28, ...fadeUp(f, start + 4) }}>
        <div style={{ fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 22 }}>
          <Strike p={strike ? ease(f, markAt, 12) : 0}>{head}</Strike>
          <span style={{ color: RED, fontSize: 72, opacity: ease(f, markAt + 4, 8) }}>✗</span>
        </div>
        <div style={{ marginTop: 18, opacity: ease(f, texAt ?? start + 6, 10) }}>
          <Tex tex={tex} size={56} />
        </div>
        <div style={{ marginTop: 24 }}>
          <span style={{ background: RED, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, markAt + 8, 10) }}>{tag}</span>
        </div>
      </div>
      <Stage>
        <g opacity={ease(f, start + 2, 12)}>{fig}</g>
      </Stage>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const mini = (k: number) => mkFig(10, TCARDS[k][0] + 150, TCARDS[k][1] + 170, 100, 108, 'BG');
  const tPulse = wf(scene, 4, 'which angle');
  const beat = 1 + 0.5 * Math.max(0, 1 - Math.abs(f - tPulse - 10) / 12);
  const MF: React.FC<{ g: Fig; only: string; children?: React.ReactNode }> = ({ g, only, children }) => (
    <>
      <Poly pts={range(10).map((i) => vk(g, i))} color={INK} width={5} fill="#cfd6e6" fillOpacity={0.4} />
      <Seg a={vp(g, 'A')} b={vp(g, 'D')} color={INK} w={5} />
      <Seg a={vp(g, 'B')} b={vp(g, 'G')} color={INK} w={5} />
      {children}
      <Ang V={pP(g)} P={vp(g, 'A')} Q={vp(g, 'B')} r={24 * beat} color={AMB} w={9} o={vis(f, tPulse)} />
      <Letters g={g} only={only} size={48} s={1.34} />
      <Lab x={pP(g)[0] - 28} y={pP(g)[1] - 8} size={48}>P</Lab>
    </>
  );
  const g0 = mini(0), g1 = mini(1), g2 = mini(2), g3 = mini(3);
  const P1 = pP(g1), A1 = vp(g1, 'A'), B1 = vp(g1, 'B');
  const P2 = pP(g2), A2 = vp(g2, 'A'), B2 = vp(g2, 'B');
  const u: Pt = [(B2[0] - P2[0]) / Math.hypot(B2[0] - P2[0], B2[1] - P2[1]), (B2[1] - P2[1]) / Math.hypot(B2[0] - P2[0], B2[1] - P2[1])];
  const sgn = Math.sign(u[0] * (A2[1] - P2[1]) - u[1] * (A2[0] - P2[0]));
  const w: Pt = [-u[1] * sgn, u[0] * sgn];
  const s = 34;
  const sq: Pt[] = [P2, [P2[0] + u[0] * s, P2[1] + u[1] * s], [P2[0] + (u[0] + w[0]) * s, P2[1] + (u[1] + w[1]) * s], [P2[0] + w[0] * s, P2[1] + w[1] * s]];
  return (
    <Bg>
      <TrapCard k={0} start={L(0)} head="A · 54°" tex={T`\angle DBG = 54^\circ`} texAt={wf(scene, 0, 'd b g')} tag="angle at B, not P" markAt={wf(scene, 0, "that's")}
        fig={<MF g={g0} only="ABDG"><Seg a={vp(g0, 'B')} b={vp(g0, 'D')} color={INK} w={5} /><Ang V={vp(g0, 'B')} P={vp(g0, 'D')} Q={vp(g0, 'G')} r={56} color={VIO} w={11} /></MF>} />
      <TrapCard k={1} start={L(1)} head="B · 60°" tex={T`180^\circ \div 3 = 60^\circ`} texAt={wf(scene, 1, 'three equal')} tag="not equilateral" markAt={wf(scene, 1, "doesn't")}
        fig={
          <MF g={g1} only="ABG">
            <Poly pts={[A1, B1, P1]} progress={1} color={RED} width={5} fill={RED} fillOpacity={0.18} />
            <Ticks a={A1} b={B1} color={RED} len={22} /><Ticks a={B1} b={P1} color={RED} len={22} /><Ticks a={P1} b={A1} color={RED} len={22} />
          </MF>
        } />
      <TrapCard k={2} start={L(2)} head="D · 90°" tex={T`\angle APB = 90^\circ \; ?`} tag="just a guess" markAt={wf(scene, 2, "they don't")}
        fig={
          <MF g={g2} only="ABG">
            <path d={`M${sq.map((p) => p.join(' ')).join(' L')} Z`} fill="rgba(239,67,67,0.12)" stroke={RED} strokeWidth={5} strokeDasharray="9 7" />
          </MF>
        } />
      <TrapCard k={3} start={L(3)} head="E · 108°" tex={T`180^\circ - 72^\circ = 108^\circ`} texAt={wf(scene, 3, 'one hundred eighty')} tag="wrong angle" strike={false} markAt={wf(scene, 3, 'next door')}
        fig={<MF g={g3} only="ABDG"><Ang V={pP(g3)} P={vp(g3, 'B')} Q={vp(g3, 'D')} r={34} color={RED} w={11} /></MF>} />
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tD = wf(scene, 1, 'diagonals');
  const tArc = wf(scene, 1, 'angle a p b');
  return (
    <Bg>
      <Stage>
        <Base g={F9} p={ease(f, 0, 22)} diag={ease(f, tD, 14)} P={vis(f, wf(scene, 1, 'at p'))}>
          <PArc g={F9} p={ease(f, tArc, 12)} o={vis(f, tArc)} />
        </Base>
      </Stage>
      <Card x={ROW_X} y={170} w={900} start={4} style={CARD_STYLE}>
        <CardChip>Regular 9-gon</CardChip>
        <div>ABCDEFGHI is a regular polygon with <Mark on={wf(scene, 0, 'nine sides')}>9 sides</Mark>.</div>
      </Card>
      <TexAt x={ROW_X} y={480} tex={T`\angle APB \;=\; ?`} start={tArc} size={70} color={AMB} />
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Stage>
      <Base g={F9} P={1}>
        <PArc g={F9} />
      </Base>
    </Stage>
    <Card x={ROW_X} y={125} w={900} start={0} style={CARD_STYLE}>
      <CardChip>Regular 9-gon</CardChip>
      <div>ABCDEFGHI is a regular polygon with 9 sides. Diagonals AD and BH cross at P.</div>
    </Card>
    <TexAt x={ROW_X} y={440} tex={T`\angle APB \;=\; ?`} start={0} size={70} color={AMB} />
    <PauseRing scene={scene} x={1410} y={738} />
  </Bg>
);

// ---------- variant-sol ----------
const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const t40 = wf(scene, 0, 'forty');
  const t20 = wf(scene, 1, 'twenty');
  const tLike = wf(scene, 1, 'just like');
  const tAB = wf(scene, 2, 'side a b');
  const tA20 = wf(scene, 2, 'twenty');
  const tW = wf(scene, 3, 'd e f g h');
  const t4x = wf(scene, 3, 'four times');
  const t80 = wf(scene, 3, 'eighty');
  const tOut = wf(scene, 4, 'outside');
  const tSum = wf(scene, 4, 'twenty plus');
  const t100 = wf(scene, 5, 'one hundred');
  const end = lineEnd(scene, 5);
  return (
    <Bg>
      <Stage>
        <Base g={F9} circ={ease(f, 4, 24)} O={vis(f, 4)} P={1} pLeft>
          <g opacity={1 - ease(f, L(2), 10)}>
            <Radius g={F9} ch="A" /><Radius g={F9} ch="B" />
          </g>
          <VArc g={F9} v="O" p="A" q="B" r={56} lr={100} color={GREEN} label="40°" start={t40} end={L(2)} />
          <Poly pts={[vp(F9, 'B'), pP(F9), vp(F9, 'D')]} progress={ease(f, tOut, 14)} color={AMB} width={6} fill={AMB} fillOpacity={0.2} />
          <Seg a={vp(F9, 'B')} b={vp(F9, 'D')} color={INK} w={7} p={ease(f, L(2), 14)} />
          <SideHi g={F9} i={0} j={1} color={VIO} start={tAB} />
          <VArc g={F9} v="D" p="A" q="B" r={110} lr={168} color={VIO} label="20°" start={tA20} />
          <Walk g={F9} seq={[3, 4, 5, 6, 7]} color={GREEN} t0={tW} dt={10} nums />
          <VArc g={F9} v="B" p="D" q="H" r={72} lr={118} color={GREEN} label="80°" start={t80} />
          <PArc g={F9} r={32} p={ease(f, tOut, 12)} o={vis(f, tOut)} label={f >= t100 ? '100°' : '?'} size={48} />
        </Base>
      </Stage>
      <TexAt x={ROW_X} y={135} tex={T`\dfrac{360^\circ}{9} = 40^\circ`} start={t40} size={60} />
      <TexAt x={ROW_X} y={300} tex={T`40^\circ \div 2 = 20^\circ`} start={t20} size={60} />
      <TexAt x={ROW_X} y={390} tex={T`(36^\circ \div 2 = 18^\circ)`} start={tLike} size={56} color={C.muted} />
      <TexAt x={ROW_X} y={485} tex={T`\angle ADB = 20^\circ`} start={tA20} size={60} color={VIO} />
      <TexAt x={ROW_X} y={580} tex={T`\angle DBH = 4 \times 20^\circ`} start={t4x} end={t80} size={60} color={GREEN} />
      <TexAt x={ROW_X} y={580} tex={T`\angle DBH = 4 \times 20^\circ = 80^\circ`} start={t80} size={60} color={GREEN} />
      <TexAt x={ROW_X} y={690} tex={T`\angle APB = 20^\circ + 80^\circ`} start={tSum} end={t100} size={62} color={AMB} />
      <TexAt x={ROW_X} y={690} tex={T`\angle APB = 20^\circ + 80^\circ = 100^\circ`} start={t100} size={62} color={OK} />
      <Confetti x={1720} y={300} start={end} seed={33} />
      <Badge x={1720} y={300} value="100°" start={end} size={80} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tCirc = wf(scene, 0, 'every corner');
  const tFan = wf(scene, 1, 'each side');
  const t18 = wf(scene, 1, 'eighteen');
  const tOff = scene.lines[2].from;
  const A = vp(F10, 'A');
  return (
    <Bg>
      <Stage>
        <Base diag={0} circ={ease(f, tCirc, 20)}>
          {range(10).map((k) => {
            const t = tCirc + 4 + k * 3;
            return <Dot key={k} at={vk(F10, k)} color={GREEN} r={13 + 9 * Math.max(0, 1 - Math.abs(f - t - 6) / 8)} o={ease(f, t, 6)} />;
          })}
          {range(7).map((i) => (
            <Seg key={i} a={A} b={vk(F10, i + 2)} color={BLUE} w={5} p={ease(f, tFan + i * 3, 10)} />
          ))}
        </Base>
      </Stage>
      <Card x={ROW_X} y={170} w={880} start={scene.lines[1].from} color={GREEN} style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.3 }}>
        From a corner, each side you look across adds the same angle
      </Card>
      <Tag x={ROW_X} y={520} start={t18} color={BLUE} size={52}>10 sides → 18° per side</Tag>
      <SignOff start={tOff} text="Count the sides!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-a': Sol1A,
  'sol1-p': Sol1P,
  sol2: Sol2,
  'sol2-cross': Sol2Cross,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

export const Thumb: React.FC = () => {
  const g = mkFig(10, 350, 322, 236, 108, 'BG');
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['No', <span key="h" style={{ color: RED, fontSize: 78 }}>Protractor?</span>]}>
      <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
        <Base g={g} P={1}>
          <PArc g={g} r={34} lr={66} size={60} />
        </Base>
      </svg>
    </ThumbFrame>
  );
};
