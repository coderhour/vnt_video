import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import type { Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-tangent-chord-match';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (pixels, y down; exact, from verify.py / brief.md) ----------
type G = { P: Pt; C: Pt; D: Pt; A: Pt; B: Pt; O: Pt; r: number };
const MAIN: G = { P: [90, 470], C: [472.2, 470], D: [950, 470], A: [635.8, 294.4], B: [593.4, 744.4], O: [711.1, 528.5], r: 246 };
const VAR: G = { P: [120, 420], C: [297.1, 420], D: [828.4, 420], A: [438.2, 264.5], B: [341.4, 696.5], O: [562.7, 519.2], r: 283.6 };
/** Same figure scaled by s, P moved to `to`. */
const scaled = (g: G, s: number, to: Pt): G => {
  const m = (p: Pt): Pt => [to[0] + (p[0] - g.P[0]) * s, to[1] + (p[1] - g.P[1]) * s];
  return { P: m(g.P), C: m(g.C), D: m(g.D), A: m(g.A), B: m(g.B), O: m(g.O), r: g.r * s };
};

const GREEN = C.primary; // tangents
const VIO = C.violet; // A chords
const AMB = C.amber; // B chords
const PINK = '#ec4899';
const TEAL = '#14b8a6';
const ROPE = '#a16207';
const POND = '#e6f4fb';
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const unit = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};

// ---------- drawing helpers (inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; t?: number }> = ({ a, b, color, w = 8, o = 1, dash, t = 1 }) => {
  if (o <= 0 || t <= 0) return null;
  const e = lerp(a, b, t);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 28 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />;

const Shade: React.FC<{ pts: Pt[]; color: string; o: number; stroke?: string; sw?: number; dash?: string }> = ({ pts, color, o, stroke, sw = 6, dash }) =>
  o <= 0 ? null : (
    <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={stroke ? 'none' : color} fillOpacity={stroke ? 0 : o} stroke={stroke ?? 'none'} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash} opacity={stroke ? o : 1} />
  );

/** n equal-length tick marks across the middle of segment pq. */
const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o: number }> = ({ p, q, n, color, o }) => {
  if (o <= 0) return null;
  const [ux, uy] = unit(p, q);
  const [mx, my] = mid(p, q);
  return (
    <g opacity={o} stroke={color} strokeWidth={7} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const c = (i - (n - 1) / 2) * 14;
        const cx = mx + ux * c;
        const cy = my + uy * c;
        return <line key={i} x1={cx - uy * 20} y1={cy + ux * 20} x2={cx + uy * 20} y2={cy - ux * 20} />;
      })}
    </g>
  );
};

/** Angle arc at `v` between the directions to p and q (the short way). */
const Arc: React.FC<{ v: Pt; p: Pt; q: Pt; r: number; color: string; o: number; w?: number }> = ({ v, p, q, r, color, o, w = 7 }) => {
  if (o <= 0) return null;
  const a1 = Math.atan2(p[1] - v[1], p[0] - v[0]);
  let d = Math.atan2(q[1] - v[1], q[0] - v[0]) - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const a2 = a1 + d;
  const s: Pt = [v[0] + r * Math.cos(a1), v[1] + r * Math.sin(a1)];
  const e: Pt = [v[0] + r * Math.cos(a2), v[1] + r * Math.sin(a2)];
  return <path d={`M ${s[0]} ${s[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${e[0]} ${e[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};

/** The short arc of the circle between points p and q. */
const CircArc: React.FC<{ g: G; p: Pt; q: Pt; color: string; o: number; w?: number }> = ({ g, p, q, color, o, w = 16 }) => {
  if (o <= 0) return null;
  const a1 = Math.atan2(p[1] - g.O[1], p[0] - g.O[0]);
  let d = Math.atan2(q[1] - g.O[1], q[0] - g.O[0]) - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return <path d={`M ${p[0]} ${p[1]} A ${g.r} ${g.r} 0 0 ${d > 0 ? 1 : 0} ${q[0]} ${q[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};

/** Length bracket along a horizontal run above the secant. */
const Brk: React.FC<{ a: Pt; b: Pt; row?: number; color: string; label: string; lx?: number; o: number; size?: number; dy?: number }> = ({ a, b, row = 0, color, label, lx, o, size = 48, dy = 0 }) => {
  if (o <= 0) return null;
  const y = a[1] - 85 - 60 * row + dy;
  return (
    <g opacity={o}>
      <path d={`M ${a[0]} ${y + 12} L ${a[0]} ${y} L ${b[0]} ${y} L ${b[0]} ${y + 12}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      <Lbl p={[lx ?? (a[0] + b[0]) / 2, y - 36]} text={label} color={color} size={size} />
    </g>
  );
};

const Eye: React.FC<{ p: Pt; o?: number }> = ({ p, o = 1 }) => (
  <g opacity={o} transform={`translate(${p[0]} ${p[1]})`}>
    <path d="M -34 0 Q 0 -34 34 0 Q 0 34 -34 0 Z" fill="#fff" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    <circle r={13} fill={C.blue} />
    <circle r={5} fill={C.ink} />
  </g>
);

// ---------- the figure ----------
type Hl = { ta?: number; tb?: number; sec?: number; ac?: number; ad?: number; bc?: number; bd?: number };
type FigOpts = {
  g: G;
  tan?: number; // 0..1 how much of the tangents is drawn
  ch?: [number, number, number, number]; // draw fraction of AC, AD, BC, BD
  bdDash?: boolean;
  adDash?: boolean;
  bdColor?: string;
  adColor?: string;
  tags?: [string, string, string, string]; // AC, AD, BC, BD
  tagO?: [number, number, number, number];
  bdTagColor?: string;
  adTagColor?: string;
  letters?: number;
  rope?: number; // 0..1 how rope-like (brown) the chords are
  hl?: Hl;
  lw?: number;
  size?: number;
  eye?: number;
  tagDist?: number;
  under?: React.ReactNode;
  children?: React.ReactNode;
};

const tagPoint = (g: G, a: Pt, b: Pt, toward: boolean, dist: number): Pt => {
  const m = mid(a, b);
  const u = unit(a, b);
  let n: Pt = [-u[1], u[0]];
  const toO: Pt = [g.O[0] - m[0], g.O[1] - m[1]];
  const dot = n[0] * toO[0] + n[1] * toO[1];
  if ((dot > 0) !== toward) n = [-n[0], -n[1]];
  return [m[0] + n[0] * dist, m[1] + n[1] * dist];
};

const Fig: React.FC<FigOpts> = ({
  g, tan = 1, ch = [1, 1, 1, 1], bdDash = true, adDash = false, bdColor, adColor, tags = ['4', '6', '5', '?'], tagO = [1, 1, 1, 1], bdTagColor = C.red, adTagColor,
  letters = 1, rope = 0, hl = {}, lw = 1, size = 48, eye = 0, tagDist = 50, under, children,
}) => {
  const { P, C: Cc, D, A, B, O, r } = g;
  const circ = 2 * Math.PI * r;
  const ext = 40 * lw;
  const pa: Pt = [A[0] + unit(P, A)[0] * ext, A[1] + unit(P, A)[1] * ext];
  const pb: Pt = [B[0] + unit(P, B)[0] * ext, B[1] + unit(P, B)[1] * ext];
  const dEnd: Pt = [D[0] + ext, D[1]];
  const tg = (n: number) => 6 * lw * 0 + n;
  const chord = (a: Pt, b: Pt, t: number, color: string, extra: number, dash?: string) => {
    const mixed = rope > 0;
    return (
      <>
        {mixed && <Seg a={a} b={b} t={t} color={ROPE} w={11 * lw + extra} o={rope} dash={dash} />}
        <Seg a={a} b={b} t={t} color={color} w={8 * lw + extra} o={1 - rope} dash={dash} />
      </>
    );
  };
  const tp = [tagPoint(g, A, Cc, true, tagDist * lw), tagPoint(g, A, D, false, tagDist * lw), tagPoint(g, B, Cc, true, tagDist * lw), tagPoint(g, B, D, false, tagDist * lw)];
  const L = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx * lw, p[1] + dy * lw];
  return (
    <>
      <circle cx={O[0]} cy={O[1]} r={r} fill={POND} stroke="none" />
      {under}
      <circle cx={O[0]} cy={O[1]} r={r} fill="none" stroke={C.blue} strokeWidth={6 * lw} strokeDasharray={circ} strokeDashoffset={0} />
      <Seg a={P} b={dEnd} color={C.ink} w={8 * lw + (hl.sec ?? 0)} />
      <Seg a={P} b={pa} t={tan} color={GREEN} w={10 * lw + (hl.ta ?? 0)} />
      <Seg a={P} b={pb} t={tan} color={GREEN} w={10 * lw + (hl.tb ?? 0)} />
      {chord(A, Cc, ch[0], VIO, hl.ac ?? 0)}
      {chord(A, D, ch[1], adColor ?? VIO, hl.ad ?? 0, adDash ? '16 12' : undefined)}
      {chord(B, Cc, ch[2], AMB, hl.bc ?? 0)}
      {chord(B, D, ch[3], bdColor ?? AMB, hl.bd ?? 0, bdDash ? '16 12' : undefined)}
      {children}
      <Lbl p={tp[0]} text={tags[0]} size={size} o={tagO[0] * (ch[0] > 0.6 ? 1 : 0)} />
      <Lbl p={tp[1]} text={tags[1]} size={size} o={tagO[1] * (ch[1] > 0.6 ? 1 : 0)} color={adTagColor ?? C.ink} />
      <Lbl p={tp[2]} text={tags[2]} size={size} o={tagO[2] * (ch[2] > 0.6 ? 1 : 0)} />
      <Lbl p={tp[3]} text={tags[3]} size={size + (tags[3] === '?' ? 12 : 0)} o={tagO[3] * (ch[3] > 0.6 ? 1 : 0)} color={bdTagColor} />
      <Dot p={P} color={C.ink} r={10 * lw} />
      <Dot p={Cc} color={C.ink} r={10 * lw} />
      <Dot p={D} color={C.ink} r={10 * lw} />
      <Dot p={A} color={C.ink} r={10 * lw} o={tg(tan)} />
      <Dot p={B} color={C.ink} r={10 * lw} o={tg(tan)} />
      <Lbl p={L(P, -34, 42)} text="P" size={size} />
      <Lbl p={L(A, -16, -48)} text="A" size={size} o={letters * tan} />
      <Lbl p={L(B, 0, 56)} text="B" size={size} o={letters * tan} />
      <Lbl p={L(Cc, -40, -40)} text="C" size={size} o={letters} />
      <Lbl p={L(D, 34, 48)} text="D" size={size} o={letters} />
      {eye > 0 && <Eye p={[P[0] - 42 * lw, P[1] - 54 * lw]} o={eye} />}
    </>
  );
};

// ---------- panel helpers ----------
const PX = 1020;
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = PX, size = 52, color = C.ink, out }) => {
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

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number; out?: number; color?: string }> = ({ x, y, w, h, start, out, color = C.green }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${color}`, borderRadius: 20, opacity: ease(f, start, 12) * o }} />;
};

const Note: React.FC<{ y: number; start: number; out?: number; x?: number; color?: string; children: React.ReactNode; size?: number; w?: number }> = ({ y, start, out, x = PX, color = C.muted, children, size = 48, w = 860 }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <Text x={x} y={y} w={w} size={size} weight={800} color={color} style={{ ...fadeUp(f, start), opacity: ease(f, start, 14) * o }}>
      {children}
    </Text>
  );
};

const PillIn: React.FC<{ y: number; start: number; out?: number; color: string; children: React.ReactNode; size?: number }> = ({ y, start, out, color, children, size = 40 }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <Pill x={PX} y={y} color={color} style={{ ...fadeUp(f, start), opacity: ease(f, start, 14) * o, fontSize: size }}>
      {children}
    </Pill>
  );
};

const CH_TEX = ['\\dfrac{10}{3}', '\\dfrac{24}{5}', '\\dfrac{20}{3}', '\\dfrac{15}{2}', '\\dfrac{45}{4}'];
type ChipMark = { glow?: number; right?: number };
const Chips: React.FC<{ x: number; y: number; start?: (i: number) => number; marks?: ChipMark[] }> = ({ x, y, start, marks = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12 }}>
      {CH_TEX.map((c, i) => {
        const mk = marks[i] ?? {};
        const right = mk.right === undefined ? 0 : ease(f, mk.right, 8);
        const glow = mk.glow ?? 0;
        const bg = right > 0 ? C.green : C.card;
        const fg = right > 0 ? '#fff' : C.ink;
        return (
          <div key={i} style={{ ...(start ? fadeUp(f, start(i), 10) : {}), background: bg, color: fg, borderRadius: 18, padding: '8px 14px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid ${glow > 0 ? VIO : 'transparent'}`, transform: `scale(${1 + 0.06 * glow})`, display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ opacity: 0.6, fontSize: 34 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={52} color={fg} />
          </div>
        );
      })}
    </div>
  );
};

const T = (s: string) => <Tex tex={s} size={40} />;

// ---------- shared pieces ----------
/** Triangles PAC (shaded) and PDA (outlined) with the matching arcs; o = overall opacity. */
const ATri: React.FC<{ g: G; o: number; arcP?: number; arcA?: number; arcD?: number; shade?: number }> = ({ g, o, arcP = 1, arcA = 1, arcD = 1, shade = 1 }) => (
  <>
    <Shade pts={[g.P, g.A, g.C]} color={VIO} o={0.2 * o * shade} />
    <Shade pts={[g.P, g.D, g.A]} color={VIO} o={o * shade} stroke={VIO} sw={6} />
    <Arc v={g.P} p={g.D} q={g.A} r={120} color={C.blue} o={o * arcP} w={10} />
    <Arc v={g.A} p={g.P} q={g.C} r={100} color={PINK} o={o * arcA} w={9} />
    <Arc v={g.A} p={g.P} q={g.C} r={122} color={PINK} o={o * arcA} w={9} />
    <Arc v={g.D} p={g.A} q={g.C} r={120} color={PINK} o={o * arcD} w={9} />
    <Arc v={g.D} p={g.A} q={g.C} r={142} color={PINK} o={o * arcD} w={9} />
  </>
);

/** Triangles PBC (shaded) and PDB (outlined) with arcs. */
const BTri: React.FC<{ g: G; o: number }> = ({ g, o }) => (
  <>
    <Shade pts={[g.P, g.B, g.C]} color={AMB} o={0.22 * o} />
    <Shade pts={[g.P, g.D, g.B]} color={AMB} o={o} stroke={AMB} sw={6} />
    <Arc v={g.P} p={g.D} q={g.B} r={120} color={C.blue} o={o} w={10} />
    <Arc v={g.B} p={g.P} q={g.C} r={90} color={PINK} o={o} w={9} />
    <Arc v={g.B} p={g.P} q={g.C} r={112} color={PINK} o={o} w={9} />
    <Arc v={g.D} p={g.B} q={g.C} r={120} color={PINK} o={o} w={9} />
    <Arc v={g.D} p={g.B} q={g.C} r={142} color={PINK} o={o} w={9} />
  </>
);

const Fx: React.FC<{ at: number; x: number; y: number; seed: number }> = ({ at: a, x, y, seed }) => (
  <>
    <Confetti x={x} y={y} start={a} seed={seed} />
    <Sequence from={a} durationInFrames={60} layout="none">
      <Audio src={CHIME} volume={0.3} />
    </Sequence>
  </>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const tan = ease(f, at(scene, 0, 0.12), 45);
  const c0 = ease(f, at(scene, 1, 0.0), 22);
  const c1 = ease(f, at(scene, 1, 0.2), 22);
  const c2 = ease(f, at(scene, 1, 0.4), 22);
  const c3 = ease(f, at(scene, 1, 0.6), 22);
  return (
    <>
      <Stage>
        <Fig g={g} tan={tan} ch={[c0, c1, c2, c3]} rope={1} bdColor={C.red} eye={1} />
      </Stage>
      <Text x={PX} y={260} w={860} size={60} weight={900} color={GREEN} style={fadeUp(f, at(scene, 0, 0.3))}>
        Two sight lines
      </Text>
      <Text x={PX} y={400} w={860} size={60} weight={900} color={ROPE} style={fadeUp(f, at(scene, 1, 0.1))}>
        Three ropes are known
      </Text>
      <Text x={PX} y={490} w={860} size={60} weight={900} color={C.red} style={fadeUp(f, at(scene, 1, 0.6))}>
        The fourth rope: ?
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const tg = pulse(f, at(scene, 1, 0.05), at(scene, 2, 0.0));
  const sec = pulse(f, at(scene, 2, 0.05), at(scene, 3, 0.0));
  const cp = (a: number, b: number) => pulse(f, at(scene, 3, a), at(scene, 3, b));
  const ac = cp(0.05, 0.3);
  const ad = cp(0.3, 0.5);
  const bc = cp(0.5, 0.72);
  const bd = cp(0.72, 1.0);
  const rope = 1 - ease(f, 4, 24);
  return (
    <>
      <div style={{ position: 'absolute', left: PX, top: 90, width: 860, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 36px', fontSize: 38, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0, 12) }}>
        Lines {T('PA')} and {T('PB')} are tangent to a circle at {T('A')} and {T('B')}. A line through {T('P')} meets the circle at {T('C')} and {T('D')}, with {T('C')} between {T('P')} and {T('D')}. If {T('AC = 4')}, {T('AD = 6')} and {T('BC = 5')}, what is {T('BD')}?
      </div>
      <Chips x={PX} y={655} start={(i) => at(scene, 4, 0.02 + i * 0.17)} marks={[0, 1, 2, 3, 4].map((i) => ({ glow: pulse(f, at(scene, 4, 0.02 + i * 0.17), at(scene, 4, 0.02 + (i + 1) * 0.17)) }))} />
      <Stage>
        <Fig g={g} rope={rope} bdColor={AMB} hl={{ ta: 9 * tg, tb: 9 * tg, sec: 9 * sec, ac: 9 * ac, ad: 9 * ad, bc: 9 * bc, bd: 9 * bd }}>
          <Ring p={g.A} color={GREEN} o={tg} />
          <Ring p={g.B} color={GREEN} o={tg} />
          <Ring p={g.C} color={C.ink} o={sec} />
        </Fig>
      </Stage>
    </>
  );
};

const Table: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const rows: [string, string, string][] = [
    ['AC = 4', VIO, '0.1'],
    ['AD = 6', VIO, '0.3'],
    ['BC = 5', AMB, '0.5'],
    ['BD = ?', C.red, '0.7'],
  ];
  return (
    <>
      {rows.map(([tex, col, t], i) => (
        <Eq key={i} y={330 + i * 115} x={PX + 40} start={at(scene, 2, parseFloat(t))} size={68} tex={cl(col, tex.split(' = ')[0]) + ' = ' + (i === 3 ? cl(C.red, '?') : tex.split(' = ')[1])} />
      ))}
      <div style={{ position: 'absolute', left: PX + 10, top: 330 + 3 * 115 - 14, width: 520, height: 112, border: `6px solid ${C.red}`, borderRadius: 22, opacity: ease(f, at(scene, 2, 0.75), 12) }} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const tg = pulse(f, at(scene, 0, 0.1), at(scene, 0, 0.6));
  const a = pulse(f, at(scene, 1, 0.05), at(scene, 1, 0.45));
  const b = pulse(f, at(scene, 1, 0.45), at(scene, 1, 0.95));
  const dots = ease(f, at(scene, 0, 0.3), 10);
  return (
    <>
      <Stage>
        <Fig g={g} hl={{ ta: 9 * tg, tb: 9 * tg, ac: 9 * a, ad: 9 * a, bc: 9 * b, bd: 9 * b }}>
          <Dot p={g.A} color={GREEN} r={18} o={dots} />
          <Dot p={g.B} color={GREEN} r={18} o={dots} />
        </Fig>
      </Stage>
      <Note y={130} start={at(scene, 0, 0.1)} color={GREEN} size={52}>Two tangents leave P</Note>
      <Note y={210} start={at(scene, 1, 0.1)} color={C.ink} size={52}>Chords from A and from B</Note>
      <Table scene={scene} />
    </>
  );
};

const Pause: (prompt: string, g: G, tags: [string, string, string, string], chips: boolean) => SceneComponent = (prompt, g, tags, chips) => ({ scene }) => {
  const f = useCurrentFrame();
  const isVar = g === VAR;
  return (
    <>
      <Stage>
        <Fig g={g} tags={tags} adDash={isVar} bdDash={!isVar} adColor={isVar ? C.red : undefined} adTagColor={isVar ? C.red : undefined} bdTagColor={isVar ? C.ink : C.red} bdColor={isVar ? AMB : undefined} ch={[1, 1, 1, 1]} />
      </Stage>
      <Text x={1440} y={95} w={860} size={56} weight={800} align="center" style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      <Countdown scene={scene} seconds={5} x={1440} y={440} tick={TICK} />
      {chips && <Chips x={PX} y={665} />}
    </>
  );
};

const SolAngle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const o1 = ease(f, at(scene, 0, 0.4), 14);
  const o2 = ease(f, at(scene, 1, 0.5), 12);
  const o3 = ease(f, at(scene, 2, 0.75), 12);
  const o4 = ease(f, at(scene, 3, 0.35), 12);
  const o5 = ease(f, at(scene, 4, 0.3), 12);
  return (
    <>
      <Stage>
        <Fig g={g} under={<><Shade pts={[g.P, g.A, g.C]} color={VIO} o={0.2 * o1} /><Shade pts={[g.P, g.D, g.A]} color={VIO} o={o1} stroke={VIO} sw={6} /></>}>
          <CircArc g={g} p={g.A} q={g.C} color={PINK} o={o5} w={16} />
          <polygon points={[g.P, g.D, g.A].map((p) => p.join(',')).join(' ')} fill="none" stroke={VIO} strokeWidth={7} strokeLinejoin="round" opacity={o1} />
          <Arc v={g.P} p={g.D} q={g.A} r={120} color={C.blue} o={o2} w={10} />
          <Arc v={g.A} p={g.P} q={g.C} r={100} color={PINK} o={o3} w={9} />
          <Arc v={g.A} p={g.P} q={g.C} r={122} color={PINK} o={o3} w={9} />
          <Arc v={g.D} p={g.A} q={g.C} r={120} color={PINK} o={o4} w={9} />
          <Arc v={g.D} p={g.A} q={g.C} r={142} color={PINK} o={o4} w={9} />
        </Fig>
      </Stage>
      <Note y={140} start={at(scene, 1, 0.4)} color={C.blue} size={52}>Shared angle at P</Note>
      <Eq y={235} start={at(scene, 3, 0.35)} size={56} tex={`\\angle ${cl(PINK, 'PAC')} = \\angle ${cl(PINK, 'ADC')}`} />
      <Eq y={390} start={at(scene, 4, 0.3)} size={52} tex={`\\angle PAC = \\tfrac{1}{2}\\,\\text{arc } AC = \\angle ADC`} />
      <Eq y={540} start={at(scene, 5, 0.25)} size={60} tex={`\\triangle ${cl(VIO, 'PAC')} \\sim \\triangle ${cl(VIO, 'PDA')}`} />
      <Boxed x={PX - 25} y={522} w={640} h={100} start={at(scene, 5, 0.5)} color={VIO} />
    </>
  );
};

const SolRatio: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const { P, A, B, C: Cc, D } = g;
  const aOut = at(scene, 3, 0.0);
  const aO = 1 - ease(f, aOut, 12);
  const bO = ease(f, at(scene, 3, 0.35), 14);
  const f1 = ease(f, at(scene, 0, 0.1), 8) * aO;
  const f2 = ease(f, at(scene, 1, 0.1), 8) * aO;
  const l6 = at(scene, 5, 0.3);
  const tk = ease(f, l6, 10);
  const l9 = at(scene, 8, 0.0);
  const rev = f >= l9;
  const chime = at(scene, 8, 0.9);
  const bump = 1 + 0.14 * Math.max(0, Math.sin(Math.min(1, (f - l9) / 16) * Math.PI)) * (rev ? 1 : 0);
  const out9 = l9;
  return (
    <>
      <Stage>
        <Fig g={g} bdDash={!rev} bdColor={rev ? C.green : undefined} tags={['4', '6', '5', rev ? '15/2' : '?']} bdTagColor={rev ? C.green : C.red} hl={{ bd: rev ? 8 : 0 }}>
          <ATri g={g} o={aO} />
          <Seg a={A} b={Cc} color={C.blue} w={16} o={f1} />
          <Seg a={A} b={D} color={C.blue} w={16} o={f1} />
          <Seg a={P} b={A} color={TEAL} w={16} o={f2} />
          <Seg a={P} b={D} color={TEAL} w={16} o={f2} />
          <BTri g={g} o={bO} />
          <Ticks p={P} q={A} n={1} color={C.ink} o={tk} />
          <Ticks p={P} q={B} n={1} color={C.ink} o={tk} />
        </Fig>
      </Stage>
      <Eq y={110} start={at(scene, 1, 0.55)} size={58} out={aOut} tex={`\\dfrac{${cl(C.blue, 'AC')}}{${cl(C.blue, 'AD')}} = \\dfrac{${cl(TEAL, 'PA')}}{${cl(TEAL, 'PD')}}`} />
      <Eq y={290} start={at(scene, 2, 0.15)} size={58} out={aOut} tex="\dfrac{4}{6} = \dfrac{2}{3}" />
      <Eq y={450} start={at(scene, 2, 0.6)} size={58} out={aOut} tex="\dfrac{PA}{PD} = \dfrac{2}{3}" />
      <Eq y={95} start={at(scene, 4, 0.4)} size={56} tex="\dfrac{BC}{BD} = \dfrac{PB}{PD}" />
      <Eq y={250} start={at(scene, 5, 0.5)} size={56} tex="PB = PA" />
      <Note y={315} start={at(scene, 5, 0.6)} size={38} color={C.muted}>two tangents from one point</Note>
      <Eq y={385} start={at(scene, 6, 0.4)} size={56} out={out9} tex="\dfrac{BC}{BD} = \dfrac{2}{3}" />
      <Eq y={540} start={at(scene, 7, 0.15)} size={56} out={out9} tex="\dfrac{5}{BD} = \dfrac{2}{3}" />
      <Eq y={700} start={at(scene, 7, 0.6)} size={56} out={out9} tex="2 \cdot BD = 15" />
      <div style={{ position: 'absolute', left: PX, top: 400, whiteSpace: 'nowrap', border: `6px solid ${C.green}`, borderRadius: 24, padding: '8px 40px', background: C.card, opacity: ease(f, l9 + 3, 10), transform: `scale(${bump})`, transformOrigin: 'left center' }}>
        <Tex tex={`BD = ${cl(C.green, '\\dfrac{15}{2}')}`} size={84} />
      </div>
      <Chips x={PX} y={665} start={() => l9 + 6} marks={[{}, {}, {}, { right: chime }, {}]} />
      <Fx at={chime} x={1600} y={420} seed={11} />
    </>
  );
};

const SolPower: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const { P, C: Cc, D, A } = g;
  const o4 = ease(f, at(scene, 3, 0.4), 14);
  const br = ease(f, at(scene, 1, 0.3), 10);
  const paHot = pulse(f, at(scene, 1, 0.15), at(scene, 1, 0.9));
  const l7 = at(scene, 6, 0.0);
  const r1Out = at(scene, 5, 0.0);
  const r2Out = at(scene, 8, 0.0);
  const r34Out = at(scene, 9, 0.0);
  const l11 = at(scene, 10, 0.0);
  const glow = pulse(f, at(scene, 8, 0.2), at(scene, 9, 0.0));
  const four = ease(f, at(scene, 9, 0.4), 10);
  return (
    <>
      <Stage>
        <Fig g={g} bdDash={false} bdColor={C.green} tags={['4', '6', '5', '15/2']} bdTagColor={C.green} hl={{ ta: 9 * paHot }}>
          <Shade pts={[P, Cc, A]} color={VIO} o={0.22 * o4} />
          <Shade pts={[P, D, A]} color={VIO} o={o4} stroke={VIO} sw={6} />
          <Arc v={P} p={D} q={A} r={78} color={C.blue} o={o4} w={9} />
          <Brk a={P} b={Cc} color={C.ink} label="PC" o={br} />
          <Brk a={P} b={D} row={3} color={C.ink} label="PD" lx={520} o={br} />
          <Seg a={[P[0], 217]} b={P} color={C.muted} w={4} dash="8 8" o={br} />
          <Seg a={[D[0], 217]} b={D} color={C.muted} w={4} dash="8 8" o={br} />
          <Seg a={P} b={Cc} color={TEAL} w={14} o={four * 0.9} dash="1 0" />
          <Seg a={Cc} b={D} color={C.blue} w={14} o={four * 0.9} />
        </Fig>
      </Stage>
      <PillIn y={110} start={at(scene, 0, 0.3)} out={r1Out} color={VIO}>Power of a point</PillIn>
      <Eq y={200} start={at(scene, 1, 0.15)} size={56} out={r1Out} tex="PA^2 = PC \cdot PD" />
      <Eq y={330} start={at(scene, 2, 0.3)} size={56} out={r1Out} tex="\dfrac{PC}{PA} = \dfrac{PA}{PD}" />
      <PillIn y={490} start={at(scene, 4, 0.0)} out={r1Out} color={C.blue}>SAS similar</PillIn>
      <Eq y={570} start={at(scene, 4, 0.55)} size={56} out={r1Out} tex="\dfrac{AC}{AD} = \dfrac{PC}{PA}" />
      <Eq y={105} start={at(scene, 5, 0.1)} size={50} out={l7} tex="\dfrac{AC}{AD} = \dfrac{PC}{PA} = \dfrac{PA}{PD}" />
      <Eq y={280} start={at(scene, 5, 0.6)} size={46} out={l7} tex="\dfrac{AC}{AD}\cdot\dfrac{AC}{AD} = \dfrac{PC}{PA}\cdot\dfrac{PA}{PD}" />
      <Eq y={280} start={l7 + 4} size={46} out={r2Out} tex={`\\dfrac{AC}{AD}\\cdot\\dfrac{AC}{AD} = \\dfrac{PC}{\\cancel{PA}}\\cdot\\dfrac{\\cancel{PA}}{PD}`} />
      <Eq y={450} start={at(scene, 6, 0.55)} size={50} out={r34Out} tex={`\\left(\\dfrac{AC}{AD}\\right)^2 = \\dfrac{PC}{PD}`} />
      <Eq y={620} start={at(scene, 7, 0.4)} size={50} out={r34Out} color={'#b45309'} tex={`\\left(\\dfrac{BC}{BD}\\right)^2 = \\dfrac{PC}{PD}`} />
      <div style={{ position: 'absolute', left: PX + 308, top: 440, width: 160, height: 160, border: `6px solid ${C.green}`, borderRadius: 20, opacity: glow }} />
      <div style={{ position: 'absolute', left: PX + 308, top: 610, width: 160, height: 160, border: `6px solid ${C.green}`, borderRadius: 20, opacity: glow }} />
      <Eq y={280} start={at(scene, 8, 0.3)} size={58} out={l11} tex="\dfrac{BC}{BD} = \dfrac{AC}{AD}" />
      <Eq y={430} start={at(scene, 9, 0.1)} size={56} out={l11} tex="\left(\dfrac{2}{3}\right)^2 = \dfrac{4}{9}" />
      <Eq y={650} start={at(scene, 9, 0.55)} size={56} out={l11} tex="PC : PD = 4 : 9" />
      <div style={{ position: 'absolute', left: PX, top: 330, width: 860, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '28px 36px', border: `6px solid ${VIO}`, fontSize: 52, fontWeight: 900, lineHeight: 1.3, ...fadeUp(f, l11 + 6) }}>
        Know power of a point?
        <div style={{ color: VIO }}>Use Solution 2.</div>
      </div>
    </>
  );
};

const SolCross: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const { A, B, C: Cc, D } = g;
  const l4 = at(scene, 3, 0.0);
  const l4o = ease(f, at(scene, 3, 0.2), 12);
  const hot = pulse(f, at(scene, 4, 0.1), at(scene, 4, 0.9));
  const chime = at(scene, 2, 0.9);
  const cross = ease(f, at(scene, 1, 0.5), 12);
  return (
    <>
      <Stage>
        <Fig g={g} bdDash={false} bdColor={C.green} tags={['4', '6', '5', '15/2']} bdTagColor={C.green}>
          <Seg a={A} b={Cc} color={C.blue} w={14} o={l4o} />
          <Seg a={B} b={D} color={C.blue} w={14} o={l4o} />
          <Seg a={Cc} b={B} color={PINK} w={14} o={l4o} />
          <Seg a={D} b={A} color={PINK} w={14} o={l4o} />
        </Fig>
      </Stage>
      <Eq y={110} start={at(scene, 0, 0.5)} size={58} out={l4} tex="\dfrac{AC}{AD} = \dfrac{BC}{BD}" />
      <Stage>
        <g opacity={cross * (1 - ease(f, l4, 10))} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M 1160 148 L 1236 214 M 1214 214 L 1236 214 L 1228 192" stroke={C.blue} />
          <path d="M 1160 222 L 1236 156 M 1214 156 L 1236 156 L 1228 178" stroke={PINK} />
        </g>
      </Stage>
      <Eq y={270} start={at(scene, 1, 0.55)} size={56} out={l4} tex={`${cl(C.blue, 'AC')} \\cdot ${cl(C.blue, 'BD')} = ${cl(PINK, 'AD')} \\cdot ${cl(PINK, 'BC')}`} />
      <Eq y={400} start={at(scene, 2, 0.1)} size={54} out={l4} tex="4 \cdot BD = 6 \cdot 5 = 30" />
      <Eq y={530} start={at(scene, 2, 0.45)} size={58} tex={`BD = \\dfrac{30}{4} = ${cl(C.green, '\\dfrac{15}{2}')}`} />
      <Eq y={190} start={at(scene, 4, 0.2)} size={56} color={C.green} tex="4 \times 7.5 = 30" />
      <Eq y={310} start={at(scene, 4, 0.55)} size={56} color={C.green} tex="6 \times 5 = 30" />
      <div style={{ position: 'absolute', left: PX - 20, top: 180, width: 560, height: 90, border: `6px solid ${C.green}`, borderRadius: 20, opacity: hot }} />
      <div style={{ position: 'absolute', left: PX - 20, top: 300, width: 560, height: 90, border: `6px solid ${C.green}`, borderRadius: 20, opacity: hot }} />
      <Note y={720} start={at(scene, 5, 0.3)} size={44} color={C.muted} w={860}>only in this tangent picture</Note>
      <Fx at={chime} x={1650} y={560} seed={5} />
    </>
  );
};

const TrapCard: React.FC<{ y: number; head: string; start: number; out: number; children: React.ReactNode }> = ({ y, head, start, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: PX, top: y, width: 860, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', border: `6px solid ${C.red}`, boxShadow: '0 8px 30px rgba(239,67,67,0.12)', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      <div style={{ fontSize: 44, fontWeight: 900, color: C.red, marginBottom: 8 }}>{head}</div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const l = (i: number, t = 0) => at(scene, i, t);
  const hp = (i: number, a: number, b: number) => 9 * pulse(f, l(i, a), l(i, b));
  const cross = ease(f, l(1, 0.55), 10);
  const wrong = ease(f, l(2, 0.5), 10);
  const pair1 = pulse(f, l(3, 0.3), l(3, 0.55));
  const pair2 = pulse(f, l(3, 0.55), l(3, 0.95));
  return (
    <>
      <Stage>
        <Fig g={g} bdDash={false} bdColor={C.green} tags={['4', '6', '5', '15/2']} bdTagColor={C.green} hl={{ ac: hp(1, 0.0, 0.5) + hp(2, 0.0, 0.5), ad: hp(1, 0.0, 0.5) + hp(2, 0.0, 0.5) + 9 * pair2, bc: hp(1, 0.5, 1) + hp(2, 0.5, 1) + 9 * pair2, bd: hp(1, 0.5, 1) + hp(2, 0.5, 1) + 9 * pair1 }} />
      </Stage>
      <TrapCard y={110} head="Choice A" start={l(0, 0.2)} out={l(2, 0)}>
        <Tex tex={`\\dfrac{BD}{BC} = \\dfrac{AC}{AD}`} size={52} />
        <div style={{ marginTop: 8, ...fadeUp(f, l(0, 0.6)) }}><Tex tex={`BD = 5 \\cdot \\dfrac{4}{6} = \\dfrac{10}{3}`} size={52} color={C.red} /></div>
        <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 20, ...fadeUp(f, l(1, 0.45)) }}>
          <Tex tex={`\\dfrac{10}{3} < 5`} size={52} color={C.red} />
          <span style={{ fontSize: 76, fontWeight: 900, color: C.red, opacity: cross }}>✗</span>
        </div>
      </TrapCard>
      <TrapCard y={110} head="Choice B" start={l(2, 0.2)} out={l(4, 0)}>
        <div style={{ position: 'relative', display: 'inline-block' }}>
          <Tex tex={`AC \\cdot AD = BC \\cdot BD`} size={52} />
          <div style={{ position: 'absolute', left: -6, right: -6, top: '50%', height: 8, borderRadius: 4, background: C.red, opacity: wrong * 0.9 }} />
        </div>
        <div style={{ marginTop: 8, ...fadeUp(f, l(2, 0.6)) }}><Tex tex={`24 = 5 \\cdot BD \\Rightarrow BD = \\dfrac{24}{5}`} size={52} color={C.red} /></div>
      </TrapCard>
      <Eq y={560} start={l(3, 0.2)} size={54} color={C.green} out={l(4, 0)} tex={`AC \\cdot BD = AD \\cdot BC`} />
      <Note y={650} start={l(3, 0.35)} out={l(4, 0)} size={44} color={C.green}>cross over: AC with BD, AD with BC</Note>
      <TrapCard y={110} head="Choice C" start={l(4, 0.2)} out={l(5, 0)}>
        <Tex tex={`\\dfrac{5}{20/3} = \\dfrac{3}{4}`} size={52} color={C.red} />
        <div style={{ marginTop: 6, ...fadeUp(f, l(4, 0.6)) }}><Tex tex={`\\dfrac{3}{4} \\ne \\dfrac{2}{3}`} size={52} color={C.red} /></div>
      </TrapCard>
      <TrapCard y={110} head="Choice E" start={l(5, 0.2)} out={9999}>
        <Tex tex={`BD = 5 \\cdot \\left(\\dfrac{6}{4}\\right)^2 = \\dfrac{45}{4}`} size={50} color={C.red} />
        <div style={{ marginTop: 6, ...fadeUp(f, l(5, 0.6)) }}><Tex tex={`\\left(\\dfrac{2}{3}\\right)^2 = \\dfrac{4}{9} = \\dfrac{PC}{PD}`} size={50} color={C.red} /></div>
      </TrapCard>
      <Eq y={560} start={l(6, 0.3)} size={52} color={C.green} tex={`\\dfrac{BC}{BD} = \\dfrac{PB}{PD} = \\dfrac{2}{3}`} />
      <Note y={720} start={l(6, 0.6)} size={44} color={C.green}>the plain ratio, not 4/9</Note>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = VAR;
  const d = ease(f, 4, 26);
  const tO = (t: number): number => ease(f, at(scene, 0, t), 10);
  const ad = ease(f, at(scene, 1, 0.05), 20);
  return (
    <>
      <Stage>
        <Fig g={g} ch={[d, ad, d, d]} tags={['3', '?', '4', '8']} tagO={[tO(0.5), ease(f, at(scene, 1, 0.3), 10), tO(0.68), tO(0.88)]} adDash adColor={C.red} adTagColor={C.red} bdTagColor={C.ink} bdDash={false} bdColor={AMB} tagDist={52} />
      </Stage>
      <Eq y={150} x={PX + 40} start={at(scene, 0, 0.45)} size={68} tex={`${cl(VIO, 'AC')} = 3`} />
      <Eq y={270} x={PX + 40} start={at(scene, 0, 0.62)} size={68} tex={`${cl(AMB, 'BC')} = 4`} />
      <Eq y={390} x={PX + 40} start={at(scene, 0, 0.82)} size={68} tex={`${cl(AMB, 'BD')} = 8`} />
      <Eq y={540} x={PX + 40} start={at(scene, 1, 0.1)} size={76} tex={`${cl(C.red, 'AD')} = \\; ?`} />
    </>
  );
};

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = VAR;
  const l3 = at(scene, 2, 0.0);
  const rev = f >= l3;
  const chime = at(scene, 2, 0.9);
  const out4 = at(scene, 3, 0.0);
  const bump = 1 + 0.14 * Math.max(0, Math.sin(Math.min(1, (f - l3) / 16) * Math.PI)) * (rev ? 1 : 0);
  const tick = (i: number) => ease(f, at(scene, 3, i), 8);
  return (
    <>
      <Stage>
        <Fig g={g} tags={['3', rev ? '6' : '?', '4', '8']} adDash={!rev} adColor={rev ? C.green : C.red} adTagColor={rev ? C.green : C.red} bdTagColor={C.ink} bdDash={false} bdColor={AMB} tagDist={52} hl={{ ad: rev ? 8 : 0 }} />
      </Stage>
      <Eq y={95} start={at(scene, 0, 0.35)} size={56} out={out4} tex="\dfrac{AC}{AD} = \dfrac{BC}{BD}" />
      <Eq y={260} start={at(scene, 1, 0.1)} size={58} out={out4} tex="\dfrac{4}{8} = \dfrac{1}{2}" />
      <Eq y={425} start={at(scene, 1, 0.6)} size={56} out={out4} tex="\dfrac{3}{AD} = \dfrac{1}{2}" />
      <div style={{ position: 'absolute', left: PX, top: 600, whiteSpace: 'nowrap', opacity: ease(f, l3 + 2, 10), transform: `scale(${bump})`, transformOrigin: 'left center' }}>
        <Tex tex={`AD = ${cl(C.green, '6')}`} size={96} />
      </div>
      <Eq y={130} start={at(scene, 3, 0.15)} size={58} color={C.green} tex="3 \times 8 = 24" />
      <Eq y={260} start={at(scene, 3, 0.55)} size={58} color={C.green} tex="6 \times 4 = 24" />
      <span style={{ position: 'absolute', left: PX + 480, top: 118, fontSize: 70, fontWeight: 900, color: C.green, opacity: tick(0.3) }}>✓</span>
      <span style={{ position: 'absolute', left: PX + 480, top: 248, fontSize: 70, fontWeight: 900, color: C.green, opacity: tick(0.75) }}>✓</span>
      <Fx at={chime} x={1650} y={560} seed={9} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = scaled(MAIN, 0.8, [90, 540]);
  return (
    <>
      <Stage>
        <Fig g={g} bdDash={false} bdColor={C.green} tags={['4', '6', '5', '15/2']} bdTagColor={C.green} lw={0.8} size={48} tagDist={56} under={<><Shade pts={[g.P, g.A, g.C]} color={VIO} o={0.22 * ease(f, at(scene, 0, 0.3), 14)} /><Shade pts={[g.P, g.D, g.A]} color={VIO} o={ease(f, at(scene, 0, 0.3), 14)} stroke={VIO} sw={6} /></>} />
      </Stage>
      <Text x={PX} y={200} w={860} size={56} weight={900} color={C.ink} style={fadeUp(f, at(scene, 0, 0.35))}>
        A tangent and a line from P
      </Text>
      <Text x={PX} y={280} w={860} size={56} weight={900} color={VIO} style={fadeUp(f, at(scene, 0, 0.6))}>
        make similar triangles
      </Text>
      <Eq y={395} start={at(scene, 1, 0.3)} size={80} tex={`\\dfrac{AC}{AD} = \\dfrac{BC}{BD}`} />
      <Boxed x={PX - 25} y={375} w={680} h={230} start={at(scene, 1, 0.55)} color={VIO} />
      <Eq y={660} start={at(scene, 1, 0.7)} size={60} tex={`AC \\cdot BD = AD \\cdot BC`} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.3)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause('BD = ?', MAIN, ['4', '6', '5', '?'], true),
  'sol1-angle': SolAngle,
  'sol1-ratio': SolRatio,
  sol2: SolPower,
  'sol2-cross': SolCross,
  traps: Traps,
  variant: Variant,
  try2: Pause('AD = ?', VAR, ['3', '?', '4', '8'], false),
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the hook "4, 6, 5... ?" + the main figure, BD dashed with a red "?". No chord AB, no answer.
export const Thumb: React.FC = () => {
  const g = MAIN;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['4, 6, 5…', <span style={{ color: C.red, fontSize: 150, lineHeight: 0.9 }}>?</span>]}>
      <svg viewBox="0 225 1040 620" style={{ width: '100%', height: '100%' }}>
        <Fig g={g} lw={1.5} size={78} tagDist={36} letters={1} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
