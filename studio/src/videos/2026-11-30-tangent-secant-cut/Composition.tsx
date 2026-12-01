import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-tangent-secant-cut';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (pixels, y down; from verify.py) ----------
type G = { P: Pt; C: Pt; D: Pt; N: Pt; Q: Pt; A: Pt; B: Pt; O: Pt; M: Pt; r: number; k: number };
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const mkG = (P: Pt, Cc: Pt, D: Pt, Q: Pt, A: Pt, B: Pt, O: Pt, r: number): G => ({ P, C: Cc, D, N: mid(Cc, D), Q, A, B, O, M: mid(A, B), r, k: 1 });
const MAIN = mkG([120, 700], [288, 700], [792, 700], [388.8, 700], [217.3, 378.4], [441.3, 798.4], [540, 476], 337.2);
const VAR = mkG([120, 760], [400, 760], [750, 760], [507.7, 760], [265.2, 365.9], [537.2, 808], [575, 480], 330.2);
/** Same figure, scaled by s and moved so that P lands on `to`. */
const scaled = (g: G, s: number, to: Pt): G => {
  const m = (p: Pt): Pt => [to[0] + (p[0] - g.P[0]) * s, to[1] + (p[1] - g.P[1]) * s];
  return { P: m(g.P), C: m(g.C), D: m(g.D), N: m(g.N), Q: m(g.Q), A: m(g.A), B: m(g.B), O: m(g.O), M: m(g.M), r: g.r * s, k: g.k * s };
};

const GREEN = C.primary;
const VIO = C.violet;
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// ---------- drawing helpers (inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 28 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />;

const Shade: React.FC<{ pts: Pt[]; color: string; o: number; stroke?: string; sw?: number }> = ({ pts, color, o, stroke, sw = 6 }) =>
  o <= 0 ? null : <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={stroke ? 'none' : color} fillOpacity={stroke ? 0 : o} stroke={stroke ?? 'none'} strokeWidth={sw} strokeLinejoin="round" opacity={stroke ? o : 1} />;

/** n equal-length tick marks across the middle of segment pq. */
const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o: number }> = ({ p, q, n, color, o }) => {
  if (o <= 0) return null;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / len;
  const uy = (q[1] - p[1]) / len;
  const [mx, my] = mid(p, q);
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

const unit = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 22 }) => {
  if (o <= 0) return null;
  const d1 = unit(t, toward);
  const d2 = unit(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

/** Angle arc at `v` between the directions to p and q (the short way). */
const Arc: React.FC<{ v: Pt; p: Pt; q: Pt; r: number; color: string; o: number; w?: number }> = ({ v, p, q, r, color, o, w = 7 }) => {
  if (o <= 0) return null;
  const a1 = Math.atan2(p[1] - v[1], p[0] - v[0]);
  let a2 = Math.atan2(q[1] - v[1], q[0] - v[0]);
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  a2 = a1 + d;
  const s: Pt = [v[0] + r * Math.cos(a1), v[1] + r * Math.sin(a1)];
  const e: Pt = [v[0] + r * Math.cos(a2), v[1] + r * Math.sin(a2)];
  return <path d={`M ${s[0]} ${s[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${e[0]} ${e[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};

/** Length bracket along a horizontal run above the secant. `row` stacks them upward; the label sits above the bracket. */
const Brk: React.FC<{ a: Pt; b: Pt; row?: number; color: string; label: string; lx?: number; o: number; size?: number; dy?: number }> = ({ a, b, row = 0, color, label, lx, o, size = 52, dy = 0 }) => {
  if (o <= 0) return null;
  const y = a[1] - 85 - 60 * row + dy;
  return (
    <g opacity={o}>
      <path d={`M ${a[0]} ${y + 12} L ${a[0]} ${y} L ${b[0]} ${y} L ${b[0]} ${y + 12}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      <Lbl p={[lx ?? (a[0] + b[0]) / 2, y - 38]} text={label} color={color} size={size} />
    </g>
  );
};

const foot = (x: Pt, a: Pt, b: Pt): Pt => {
  const u = unit(a, b);
  const t = (x[0] - a[0]) * u[0] + (x[1] - a[1]) * u[1];
  return [a[0] + u[0] * t, a[1] + u[1] * t];
};

type FigOpts = {
  g: G;
  draw?: number; // 0..1 how much of the figure is drawn
  tw?: [number, number, number]; // extra stroke width: tangents, secant, chord
  chord?: number;
  qLabel?: number;
  tags?: [string, string] | null;
  tagsO?: number;
  tagPos?: [Pt, Pt];
  letters?: number;
  size?: number;
  children?: React.ReactNode;
  under?: React.ReactNode;
  var?: boolean;
  lw?: number;
};

/** Circle, tangents PA / PB (green), secant P-C-D, chord AB (purple), Q, point letters. */
const Fig: React.FC<FigOpts> = ({ g, draw = 1, tw = [0, 0, 0], chord = 1, qLabel = 1, tags = ['3', '9'], tagsO = 1, tagPos, letters = 1, size = 48, children, under, var: isVar, lw = 1 }) => {
  const { P, C: Cc, D, Q, A, B, O, r } = g;
  const circ = 2 * Math.PI * r;
  const L = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx * lw, p[1] + dy * lw];
  const tp: [Pt, Pt] = tagPos ?? (isVar ? [L(mid(P, Cc), 0, -42), L(mid(Cc, D), 20, -42)] : [[g.P[0] + (Cc[0] - P[0]) / 2, P[1] - 36 * lw], [lerp(Cc, D, 0.62)[0], P[1] - 36 * lw]]);
  return (
    <>
      <circle cx={O[0]} cy={O[1]} r={r} fill={GREEN} fillOpacity={0.05 * draw} stroke={C.ink} strokeWidth={6 * lw} opacity={0.9} strokeDasharray={circ} strokeDashoffset={circ * (1 - draw)} transform={`rotate(-90 ${O[0]} ${O[1]})`} />
      {under}
      <Seg a={P} b={lerp(P, D, 1)} color={C.ink} w={8 * lw + tw[1]} o={draw} />
      <Seg a={P} b={A} color={GREEN} w={10 * lw + tw[0]} o={draw} />
      <Seg a={P} b={B} color={GREEN} w={10 * lw + tw[0]} o={draw} />
      <Seg a={A} b={B} color={VIO} w={8 * lw + tw[2]} o={draw * chord} />
      {children}
      {tags && <Lbl p={tp[0]} text={tags[0]} size={size} o={tagsO} />}
      {tags && <Lbl p={tp[1]} text={tags[1]} size={size} o={tagsO} />}
      <Dot p={P} color={C.ink} r={10 * lw} o={draw} />
      <Dot p={Cc} color={C.ink} r={10 * lw} o={draw} />
      <Dot p={D} color={C.ink} r={10 * lw} o={draw} />
      <Dot p={A} color={C.ink} r={10 * lw} o={draw} />
      <Dot p={B} color={C.ink} r={10 * lw} o={draw} />
      <Dot p={Q} color={VIO} r={13 * lw} o={draw * chord} />
      <Lbl p={L(P, -38, 20)} text="P" size={size} o={letters} />
      <Lbl p={L(A, -36, -26)} text="A" size={size} o={letters} />
      <Lbl p={isVar ? L(B, 52, 20) : L(B, 48, 36)} text="B" size={size} o={letters} />
      <Lbl p={isVar ? L(Cc, 0, -40) : L(Cc, 0, -42)} text="C" size={size} o={letters} />
      <Lbl p={isVar ? L(D, 28, 44) : L(D, 24, 50)} text="D" size={size} o={letters} />
      <Lbl p={isVar ? L(Q, 6, -42) : L(Q, 44, -40)} text="Q" size={size} color={VIO} o={letters * qLabel * chord} />
    </>
  );
};

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 980, size = 52, color = C.ink, out }) => {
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

const Note: React.FC<{ y: number; start: number; out?: number; x?: number; color?: string; children: React.ReactNode; size?: number }> = ({ y, start, out, x = 980, color = C.muted, children, size = 48 }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <Text x={x} y={y} w={900} size={size} weight={800} color={color} style={{ ...fadeUp(f, start), opacity: ease(f, start, 14) * o }}>
      {children}
    </Text>
  );
};

const CH_TEX = ['\\dfrac{9}{5}', '\\dfrac{18}{5}', '\\dfrac{9}{2}', '\\dfrac{24}{5}', '\\dfrac{36}{5}'];
type ChipMark = { glow?: number; right?: number; wrong?: number };
const Chips: React.FC<{ x: number; y: number; start?: (i: number) => number; marks?: ChipMark[]; out?: number }> = ({ x, y, start, marks = [], out }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, opacity: fo }}>
      {CH_TEX.map((c, i) => {
        const mk = marks[i] ?? {};
        const right = mk.right === undefined ? 0 : ease(f, mk.right, 8);
        const wrong = mk.wrong === undefined ? 0 : ease(f, mk.wrong, 8);
        const glow = mk.glow ?? 0;
        const bg = right > 0 ? C.green : wrong > 0 ? C.red : C.card;
        const fg = right > 0 || wrong > 0 ? '#fff' : C.ink;
        return (
          <div key={i} style={{ ...(start ? fadeUp(f, start(i), 10) : {}), background: bg, color: fg, borderRadius: 18, padding: '10px 18px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid ${glow > 0 ? VIO : 'transparent'}`, transform: `scale(${1 + 0.06 * glow})`, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ opacity: 0.6, fontSize: 36 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={54} color={fg} />
          </div>
        );
      })}
    </div>
  );
};

const T = (s: string) => <Tex tex={s} size={42} />;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const slash = ease(f, at(scene, 0, 0.86), 8);
  const tick = ease(f, at(scene, 0, 0.3), 10);
  return (
    <>
      <Stage>
        <Fig g={g} draw={0.45 + 0.55 * ease(f, 0, 20)} qLabel={ease(f, 12, 10)} tagsO={ease(f, 10, 10)} />
        <g opacity={tick}>
          <Seg a={[g.N[0], g.N[1] - 28]} b={[g.N[0], g.N[1] + 28]} color={C.red} w={8} dash="9 8" />
          <Dot p={g.N} color={C.red} r={11} />
          <rect x={g.N[0] + 40} y={g.N[1] + 38} width={184} height={74} rx={22} fill={C.card} stroke={C.red} strokeWidth={6} />
          <Lbl p={[g.N[0] + 132, g.N[1] + 76]} text="9/2?" color={C.red} size={54} />
        </g>
        <g opacity={slash}>
          <Seg a={[g.N[0] + 28, g.N[1] + 118]} b={[g.N[0] + 236, g.N[1] + 32]} color={C.red} w={11} o={slash} />
        </g>
      </Stage>
      <Text x={980} y={330} w={880} size={64} weight={900} color={C.red} style={fadeUp(f, at(scene, 0, 0.3))}>
        The trap: Q is the midpoint?
      </Text>
    </>
  );
};

const QUESTION_X = 960;
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const tg = pulse(f, at(scene, 1, 0.05), at(scene, 2, 0.0));
  const sec = pulse(f, at(scene, 2, 0.05), at(scene, 3, 0.0));
  const ch = pulse(f, at(scene, 3, 0.05), at(scene, 4, 0.0));
  const qOn = ease(f, at(scene, 3, 0.3), 10);
  return (
    <>
      <div style={{ position: 'absolute', left: QUESTION_X, top: 120, width: 920, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 40px', fontSize: 40, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0, 12) }}>
        From a point {T('P')} outside a circle, two tangent segments {T('\\overline{PA}')} and {T('\\overline{PB}')} are drawn, touching the circle at {T('A')} and {T('B')}. A line through {T('P')} meets the circle at {T('C')} and then at {T('D')}, with {T('PC = 3')} and {T('CD = 9')}. Line {T('AB')} meets segment {T('\\overline{CD}')} at {T('Q')}. What is {T('CQ')}?
      </div>
      <Chips x={QUESTION_X} y={600} start={(i) => at(scene, 4, 0.02 + i * 0.17)} marks={[0, 1, 2, 3, 4].map((i) => ({ glow: pulse(f, at(scene, 4, 0.02 + i * 0.17), at(scene, 4, 0.02 + (i + 1) * 0.17)) }))} />
      <Stage>
        <Fig g={g} tw={[9 * tg, 9 * sec, 9 * ch]} tagsO={1 - 0 + 0} under={null} qLabel={1}>
          <Ring p={g.A} color={GREEN} o={tg} />
          <Ring p={g.B} color={GREEN} o={tg} />
          <Ring p={g.Q} color={VIO} o={ch} />
          <Brk a={g.C} b={g.Q} color={VIO} label="CQ = ?" lx={340} o={qOn} />
        </Fig>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const tg = pulse(f, at(scene, 0, 0.1), at(scene, 0, 0.5));
  const sec = pulse(f, at(scene, 0, 0.5), at(scene, 0, 0.95));
  return (
    <>
      <Stage>
        <Fig g={g} tw={[9 * tg, 9 * sec, 0]}>
          <Brk a={g.P} b={g.D} row={2} color={C.ink} label="12" lx={640} o={ease(f, at(scene, 1, 0.1), 10)} />
          <Brk a={g.C} b={g.Q} color={VIO} label="?" lx={338} o={ease(f, at(scene, 1, 0.55), 10)} />
        </Fig>
      </Stage>
      <Note y={170} start={at(scene, 0, 0.1)} color={GREEN} size={52}>Two tangents leave P</Note>
      <Note y={250} start={at(scene, 0, 0.5)} color={C.ink} size={52}>One line cuts the circle</Note>
      <Eq y={380} start={at(scene, 1, 0.1)} tex="PD = 3 + 9 = 12" size={60} />
      <Eq y={490} start={at(scene, 1, 0.55)} tex={`${cl(VIO, 'CQ')} = \\; ?`} size={60} />
    </>
  );
};

const Pause: (seconds: number, prompt: string, g: G, tags: [string, string], chips: boolean) => SceneComponent = (seconds, prompt, g, tags, chips) => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig g={g} tags={tags} var={g === VAR} qLabel={g === VAR ? 0 : 1} />
      </Stage>
      <Text x={1420} y={105} w={800} size={52} weight={800} align="center" style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      <Countdown scene={scene} seconds={seconds} x={1420} y={440} tick={TICK} />
      {chips && <Chips x={960} y={680} />}
    </>
  );
};

const SolTangent: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const six = ease(f, at(scene, 2, 0.45), 10);
  const pm = (g.P[0] + g.A[0]) / 2;
  return (
    <>
      <Pill x={980} y={140} color={VIO} style={fadeUp(f, at(scene, 0, 0.35))}>Power of a point</Pill>
      <Eq y={270} start={at(scene, 1, 0.1)} tex="PA^2 = PC \cdot PD" size={60} />
      <Eq y={380} start={at(scene, 1, 0.5)} tex="= 3 \cdot 12 = 36" size={60} />
      <Eq y={500} start={at(scene, 2, 0.1)} tex={`PA = ${cl(GREEN, '6')}`} size={68} />
      <Stage>
        <Fig g={g} tw={[0, 0, 0]} tags={['3', '9']}>
          <Brk a={g.P} b={g.D} row={1} color={C.ink} label="12" lx={640} o={ease(f, at(scene, 1, 0.45), 10)} />
          <Lbl p={[pm - 80, (g.P[1] + g.A[1]) / 2 - 40]} text="6" color={GREEN} o={six} size={56} />
          <Lbl p={[(g.P[0] + g.B[0]) / 2 - 14, (g.P[1] + g.B[1]) / 2 + 46]} text="6" color={GREEN} o={six} size={56} />
        </Fig>
      </Stage>
    </>
  );
};

const SolM: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const { P, A, B, O, M } = g;
  const o1 = ease(f, at(scene, 0, 0.4), 12);
  const o2 = ease(f, at(scene, 1, 0.45), 12);
  const o3 = ease(f, at(scene, 2, 0.3), 12);
  const o4 = ease(f, at(scene, 3, 0.1), 12);
  const o4b = ease(f, at(scene, 3, 0.6), 12);
  return (
    <>
      <Stage>
        <Fig g={g} tags={['3', '9']} under={<><Shade pts={[P, A, O]} color={GREEN} o={0.14 * o3} /><Shade pts={[P, M, A]} color={VIO} o={0.3 * o4} /></>}>
          <Seg a={P} b={O} color={C.muted} w={6} dash="14 10" o={o1} />
          <Dot p={O} color={C.ink} r={10} o={o1} />
          <Lbl p={[O[0] + 40, O[1] - 30]} text="O" o={o1} />
          <Dot p={M} color={C.amber} r={11} o={o2} />
          <Lbl p={[M[0] + 44, M[1] - 22]} text="M" o={o2} color={C.amber} />
          <Ticks p={A} q={M} n={1} color={C.amber} o={o2} />
          <Ticks p={M} q={B} n={1} color={C.amber} o={o2} />
          <RightMark at={M} toward={A} along={O} o={o2} s={24} />
          <Seg a={O} b={A} color={C.muted} w={6} dash="14 10" o={o3} />
          <RightMark at={A} toward={P} along={O} o={o3} s={26} />
        </Fig>
      </Stage>
      <Eq y={150} start={at(scene, 3, 0.55)} tex={`\\triangle ${cl(VIO, 'PMA')} \\sim \\triangle ${cl(GREEN, 'PAO')}`} size={58} />
      <Eq y={270} start={at(scene, 4, 0.15)} tex="\dfrac{PM}{PA} = \dfrac{PA}{PO}" size={64} />
      <Eq y={520} start={at(scene, 4, 0.65)} tex="PM \cdot PO = PA^2 = 36" size={60} />
      <Boxed x={955} y={502} w={730} h={104} start={at(scene, 4, 0.8)} />
      <span style={{ display: 'none' }}>{o4b}</span>
    </>
  );
};

const SolN: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const { P, Q, O, M, N, C: Cc } = g;
  const o1 = ease(f, at(scene, 0, 0.5), 12);
  const o3 = ease(f, at(scene, 2, 0.35), 12);
  const o4 = ease(f, at(scene, 3, 0.25), 12);
  const outA = at(scene, 6, 0.0); // phase B ends when PQ appears
  const l9 = at(scene, 8, 0.45);
  const chime = at(scene, 8, 0.9);
  const done = ease(f, l9, 10);
  const fillIn = ease(f, l9, 12);
  const qb = ease(f, at(scene, 6, 0.55), 10);
  const cqOn = ease(f, at(scene, 7, 0.4), 10);
  const bump = 1 + 0.12 * Math.max(0, Math.sin(Math.min(1, (f - l9) / 14) * Math.PI)) * (f >= l9 ? 1 : 0);
  return (
    <>
      <Stage>
        <Fig g={g} tags={['3', '9']} under={<><Shade pts={[P, M, Q]} color={VIO} o={0.18 * o3} /><Shade pts={[P, N, O]} color={GREEN} o={0.12 * o3} /></>}>
          <Seg a={P} b={O} color={C.muted} w={6} dash="14 10" />
          <Dot p={O} color={C.ink} r={10} />
          <Lbl p={[O[0] + 40, O[1] - 30]} text="O" />
          <Dot p={M} color={C.amber} r={11} />
          <Lbl p={[M[0] + 44, M[1] - 22]} text="M" color={C.amber} />
          <Seg a={O} b={N} color={C.muted} w={6} dash="14 10" o={o1} />
          <Dot p={N} color={C.ink} r={11} o={o1} />
          <Lbl p={[N[0] + 30, N[1] + 48]} text="N" o={o1} />
          <RightMark at={N} toward={O} along={Cc} o={o1} s={24} />
          <RightMark at={M} toward={P} along={Q} o={o3} s={24} />
          <Shade pts={[P, M, Q]} color={VIO} o={o3} stroke={VIO} sw={7} />
          <Shade pts={[P, N, O]} color={GREEN} o={o3} stroke={GREEN} sw={7} />
          <Arc v={P} p={Cc} q={M} r={46} color={C.amber} o={o4} w={9} />
          <Arc v={P} p={Cc} q={M} r={62} color={C.amber} o={o4} w={9} />
          <Brk a={P} b={N} color={C.ink} label="7.5" lx={470} o={ease(f, at(scene, 1, 0.3), 10) * (1 - ease(f, outA, 10))} />
          <Brk a={P} b={Q} row={2} color={VIO} label="24/5" lx={254} o={qb} />
          <Brk a={Cc} b={Q} color={cqOn > 0 && f >= l9 ? C.green : VIO} label={f >= l9 ? '9/5' : '?'} lx={470} o={cqOn * (f >= l9 ? 1 : 1)} />
        </Fig>
        <Dot p={Q} color={f >= l9 ? C.green : VIO} r={14 * bump} />
      </Stage>
      <Eq y={130} start={at(scene, 0, 0.1)} size={50} tex="PM \cdot PO = 36" out={outA} />
      <Boxed x={955} y={116} w={420} h={90} start={at(scene, 0, 0.1)} out={outA} />
      <Eq y={225} start={at(scene, 1, 0.3)} size={52} tex="PN = 3 + 4.5 = 7.5" out={outA} />
      <Eq y={330} start={at(scene, 2, 0.4)} size={52} tex={`\\triangle ${cl(VIO, 'PMQ')} \\;,\\; \\triangle ${cl(GREEN, 'PNO')}`} out={at(scene, 4, 0.0)} />
      <Eq y={420} start={at(scene, 3, 0.3)} size={52} tex={`\\triangle PMQ \\sim \\triangle PNO`} out={at(scene, 4, 0.0)} />
      <Eq y={330} start={at(scene, 4, 0.15)} size={56} tex="\dfrac{PQ}{PO} = \dfrac{PM}{PN}" out={outA} />
      <Eq y={495} start={at(scene, 4, 0.6)} size={52} tex="PQ \cdot PN = PM \cdot PO" out={outA} />
      <Eq y={600} start={at(scene, 5, 0.25)} size={52} tex="PQ \cdot 7.5 = 36" out={outA} />
      <Eq y={190} start={at(scene, 6, 0.1)} size={58} tex="PQ = \dfrac{36}{7.5} = \dfrac{24}{5}" />
      <div style={{ position: 'absolute', left: 980, top: 340, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 7, 0.1)) }}>
        <Tex tex={'CQ = \\dfrac{24}{5} - \\dfrac{15}{5} ='} size={56} />
        <div style={{ width: 130, height: 150, borderRadius: 18, border: `6px solid ${f >= l9 ? C.green : C.muted}`, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${bump})` }}>
          <div style={{ opacity: fillIn }}>
            <Tex tex={'\\dfrac{9}{5}'} size={54} color={C.green} />
          </div>
        </div>
      </div>
      <Chips x={960} y={620} start={() => at(scene, 8, 0.0)} marks={[{ right: chime }, {}, {}, {}, {}]} />
      <Confetti x={1130} y={400} start={chime} seed={11} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <span style={{ display: 'none' }}>{done}</span>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const { P, Cc, D, A, B } = { P: g.P, Cc: g.C, D: g.D, A: g.A, B: g.B };
  const o1 = ease(f, at(scene, 0, 0.2), 12);
  const o2 = ease(f, at(scene, 1, 0.1), 12);
  const o2b = ease(f, at(scene, 1, 0.55), 12);
  const o5 = ease(f, at(scene, 4, 0.2), 12);
  const out4 = at(scene, 3, 0.0);
  const out5 = at(scene, 4, 0.0);
  return (
    <>
      <Stage>
        <Fig g={g} tags={['3', '9']} under={<Shade pts={[P, A, Cc]} color={GREEN} o={0.2 * o1} />}>
          <Shade pts={[P, D, A]} color={VIO} o={o1} stroke={VIO} sw={6} />
          <Arc v={P} p={Cc} q={A} r={46} color={C.amber} o={o1} w={9} />
          <Arc v={P} p={Cc} q={A} r={62} color={C.amber} o={o1} w={9} />
          <Seg a={A} b={Cc} color={C.amber} w={8} o={o2} />
          <Seg a={A} b={D} color={C.blue} w={8} o={o2} />
          <Arc v={A} p={P} q={Cc} r={70} color={C.red} o={o2b} w={9} />
          <Arc v={D} p={A} q={Cc} r={110} color={C.red} o={o2b} w={9} />
          <Seg a={B} b={Cc} color={C.amber} w={8} o={o5} />
          <Seg a={B} b={D} color={C.blue} w={8} o={o5} />
        </Fig>
      </Stage>
      <Eq y={140} start={at(scene, 1, 0.55)} size={52} tex="\angle PAC = \angle ADC" out={out4} />
      <Note y={225} start={at(scene, 1, 0.55)} out={out4} size={44}>tangent-chord rule</Note>
      <Eq y={330} start={at(scene, 2, 0.1)} size={52} tex="\triangle PAC \sim \triangle PDA" out={out4} />
      <Eq y={430} start={at(scene, 2, 0.5)} size={56} tex="\dfrac{PA}{PD} = \dfrac{6}{12} = \dfrac{1}{2}" out={out4} />
      <Eq y={150} start={at(scene, 3, 0.1)} size={50} tex="\dfrac{PC}{PA} = \dfrac{PA}{PD} \Rightarrow PA^2 = PC \cdot PD" />
      <Eq y={305} start={at(scene, 3, 0.55)} size={56} tex={`\\dfrac{AC}{AD} = \\dfrac{1}{2}`} />
      <Eq y={490} start={at(scene, 4, 0.3)} size={56} tex={`\\dfrac{BC}{BD} = \\dfrac{1}{2}`} />
    </>
  );
};

const Sol2Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const { P, A, B, D, Q } = g;
  const Cc = g.C;
  const o1 = ease(f, at(scene, 0, 0.3), 14);
  const o2 = ease(f, at(scene, 1, 0.1), 14);
  const o3 = ease(f, at(scene, 2, 0.1), 12);
  const o5 = ease(f, at(scene, 4, 0.15), 12);
  const fc = foot(Cc, A, B);
  const fd = foot(D, A, B);
  const l9 = at(scene, 8, 0.2);
  const chime = at(scene, 8, 0.9);
  const tk = ease(f, l9, 14);
  const out9 = at(scene, 8, 0.0);
  const out10 = at(scene, 9, 0.0);
  const hot = (a: number, b: number) => pulse(f, at(scene, 9, a), at(scene, 9, b));
  const ticks = [1, 2, 3, 4].map((k) => lerp(Cc, D, k / 5));
  return (
    <>
      <Stage>
        <Fig g={g} tags={null}
          under={<><Shade pts={[A, Cc, B]} color={VIO} o={0.2 * o2} /><Shade pts={[A, D, B]} color={GREEN} o={0.2 * o2} /></>}>
          <Shade pts={[A, Cc, B, D]} color={C.ink} o={o1} stroke={C.ink} sw={5} />
          <Seg a={A} b={B} color={VIO} w={14} o={ease(f, at(scene, 1, 0.0), 10)} />
          <Seg a={B} b={fd} color={C.muted} w={5} dash="10 9" o={o3} />
          <Seg a={Cc} b={fc} color={VIO} w={6} dash="10 9" o={o3} />
          <Seg a={D} b={fd} color={GREEN} w={6} dash="10 9" o={o3} />
          <RightMark at={fc} toward={Cc} along={A} o={o3} s={20} />
          <RightMark at={fd} toward={D} along={A} o={o3} s={20} />
          <Brk a={Cc} b={Q} color={VIO} label="CQ" o={o3 * (1 - ease(f, out9, 10))} lx={250} />
          <Brk a={Q} b={D} color={GREEN} label="QD" o={o3 * (1 - ease(f, out9, 10))} lx={640} />
          <Arc v={Cc} p={A} q={B} r={62} color={C.amber} o={o5} w={9} />
          <Arc v={D} p={A} q={B} r={110} color={C.blue} o={o5} w={9} />
          <Lbl p={[Cc[0] + 74, Cc[1] - 96]} text="C" color={C.amber} o={0} />
          {ticks.map((t, i) => (
            <line key={i} x1={t[0]} y1={t[1] - 22} x2={t[0]} y2={t[1] + 22} stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={tk} />
          ))}
          <Seg a={Cc} b={Q} color={C.green} w={16} o={tk} />
          <Brk a={Cc} b={Q} color={C.green} label="9/5" lx={470} o={ease(f, at(scene, 8, 0.72), 10) * (1 - ease(f, out10, 10))} />
          <Brk a={Cc} b={Q} color={VIO} label="CQ" lx={250} o={hot(0.0, 1.0) > 0 ? 1 : 0} />
          <Brk a={Q} b={D} color={GREEN} label="QD" lx={640} o={hot(0.0, 1.0) > 0 ? 1 : 0} />
          <Brk a={P} b={Cc} row={1} color={C.ink} label="PC" lx={62} o={hot(0.05, 1.0) > 0 ? 1 : 0} />
          <Brk a={P} b={D} row={2} color={C.ink} label="PD" lx={700} o={hot(0.05, 1.0) > 0 ? 1 : 0} />
        </Fig>
      </Stage>
      <Eq y={110} start={at(scene, 2, 0.3)} size={52} tex={`\\dfrac{[ACB]}{[ADB]} = \\dfrac{CQ}{QD}`} out={out9} />
      <Eq y={270} start={at(scene, 3, 0.35)} size={52} tex="\text{Area} = \tfrac{1}{2}\, ab \sin\theta" out={out9} />
      <Eq y={410} start={at(scene, 4, 0.45)} size={52} tex="\angle C + \angle D = 180^\circ" out={out9} />
      <Eq y={500} start={at(scene, 5, 0.3)} size={52} tex="\sin C = \sin D" out={out9} />
      <Eq y={600} start={at(scene, 6, 0.35)} size={50} tex="\dfrac{AC \cdot CB}{AD \cdot DB} = \dfrac{1 \cdot 1}{2 \cdot 2}" out={out9} />
      <Eq y={750} start={at(scene, 7, 0.3)} size={56} tex="CQ : QD = 1 : 4" out={out9} />
      <Eq y={250} start={at(scene, 8, 0.62)} size={60} tex="CQ = \dfrac{1}{5} \cdot 9 = \dfrac{9}{5}" out={out10} />
      <Eq y={400} start={at(scene, 9, 0.35)} size={56} tex="1 : 4 = 3 : 12 = PC : PD" />
      <Pill x={980} y={560} color={VIO} style={{ ...fadeUp(f, at(scene, 10, 0.3)), fontSize: 38 }}>Tangent + secant from one point</Pill>
      <Confetti x={1620} y={620} start={chime} seed={5} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const TrapCard: React.FC<{ y: number; head: string; start: number; out: number; children: React.ReactNode }> = ({ y, head, start, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 960, top: y, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '24px 36px', border: `6px solid ${C.red}`, boxShadow: '0 8px 30px rgba(239,67,67,0.12)', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      <div style={{ fontSize: 44, fontWeight: 900, color: C.red, marginBottom: 12 }}>{head}</div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const nOn = ease(f, at(scene, 0, 0.35), 10);
  const l1 = at(scene, 1, 0.0);
  const l2 = at(scene, 2, 0.0);
  const l3 = at(scene, 3, 0.0);
  const l4 = at(scene, 4, 0.0);
  const cross = ease(f, at(scene, 4, 0.5), 10);
  return (
    <>
      <Stage>
        <Fig g={g} tags={['3', '9']}>
          {/* C: the midpoint tick against Q's dot */}
          <g opacity={nOn * (1 - ease(f, l2, 10))}>
            <Seg a={[g.N[0], g.N[1] - 30]} b={[g.N[0], g.N[1] + 30]} color={C.red} w={9} />
            <Dot p={g.N} color={C.red} r={12} />
            <Lbl p={[g.N[0] + 6, g.N[1] + 76]} text="9/2" color={C.red} size={52} />
            <Lbl p={[g.N[0], g.N[1] - 72]} text="N" color={C.red} size={48} />
          </g>
          <Brk a={g.P} b={g.Q} color={C.red} label="PQ" lx={254} o={ease(f, l2, 10) * (1 - ease(f, l3, 10))} />
          <Brk a={g.Q} b={g.D} color={C.red} label="QD" lx={600} o={ease(f, l3, 10) * (1 - ease(f, l4, 10))} />
          <Brk a={g.C} b={g.Q} color={C.green} label="1" lx={338} o={ease(f, l4, 10)} />
          <Brk a={g.Q} b={g.D} color={C.red} label="4" lx={600} o={ease(f, at(scene, 4, 0.4), 10)} />
        </Fig>
        <g opacity={ease(f, l1, 10) * (1 - ease(f, l2, 10))}>
          <path d={`M ${g.N[0] - 12} 736 L ${g.Q[0] + 40} 736 M ${g.Q[0] + 62} 736 L ${g.Q[0] + 40} 718 M ${g.Q[0] + 62} 736 L ${g.Q[0] + 40} 754`} fill="none" stroke={C.red} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Stage>
      <TrapCard y={130} head="Choice C" start={at(scene, 0, 0.3)} out={l2}>
        <Tex tex="CN = \dfrac{9}{2}\;(N = \text{midpoint})" size={52} />
        <div style={{ ...fadeUp(f, l1 + 6), fontSize: 46, fontWeight: 800, color: C.red, marginTop: 10 }}>Q is closer to C</div>
      </TrapCard>
      <TrapCard y={130} head="Choice D" start={l2} out={l3}>
        <Tex tex="PQ = \dfrac{24}{5}" size={60} />
        <div style={{ fontSize: 42, fontWeight: 800, color: C.muted, marginTop: 10 }}>it starts at P</div>
      </TrapCard>
      <TrapCard y={130} head="Choice E" start={l3} out={l4}>
        <Tex tex="QD = 12 - \dfrac{24}{5} = \dfrac{36}{5}" size={54} />
        <div style={{ marginTop: 10 }}><Tex tex="\dfrac{9}{5} + \dfrac{36}{5} = 9" size={54} /></div>
      </TrapCard>
      <TrapCard y={130} head="Choice B" start={l4} out={9999}>
        <Tex tex="\dfrac{18}{5} = 2 \times \dfrac{9}{5}" size={56} />
        <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 24, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 4, 0.3)) }}>
          <span style={{ position: 'relative', color: C.red }}>
            <Tex tex="CQ : QD = 2 : 3" size={52} color={C.red} />
            <span style={{ position: 'absolute', left: -6, right: -6, top: '50%', height: 8, borderRadius: 4, background: C.red, opacity: cross }} />
          </span>
          <Tex tex="1 : 4" size={56} color={C.green} />
        </div>
      </TrapCard>
    </>
  );
};

const VFIG = VAR;
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig g={VFIG} var tags={['4', '5']} qLabel={0} draw={ease(f, 4, 24)} tagsO={ease(f, at(scene, 0, 0.5), 10)} />
      </Stage>
      <Eq y={170} start={at(scene, 0, 0.45)} size={64} tex="PC = 4" x={1000} />
      <Eq y={270} start={at(scene, 0, 0.6)} size={64} tex="CD = 5" x={1000} />
      <Eq y={400} start={at(scene, 1, 0.1)} size={72} tex={`${cl(VIO, 'CQ')} = \\; ?`} x={1000} />
    </>
  );
};

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = VAR;
  const { P, Cc, D, Q, N } = { P: g.P, Cc: g.C, D: g.D, Q: g.Q, N: g.N };
  const outA = at(scene, 4, 0.0);
  const t13 = ease(f, at(scene, 2, 0.45), 14);
  const l4 = at(scene, 3, 0.4);
  const chime = at(scene, 3, 0.92);
  const first = ease(f, l4, 12);
  const nOn = ease(f, at(scene, 4, 0.3), 10);
  const ticks = Array.from({ length: 12 }, (_, i) => lerp(Cc, D, (i + 1) / 13));
  return (
    <>
      <Stage>
        <Fig g={g} var tags={['4', '5']} qLabel={ease(f, l4, 10)} tagsO={1 - ease(f, at(scene, 4, 0.2), 10)}>
          {ticks.map((t, i) => (
            <line key={i} x1={t[0]} y1={t[1] - 18} x2={t[0]} y2={t[1] + 18} stroke={C.ink} strokeWidth={5} strokeLinecap="round" opacity={t13} />
          ))}
          <Seg a={Cc} b={Q} color={C.green} w={16} o={first} />
          <Dot p={N} color={C.red} r={12} o={nOn} />
          <Lbl p={[N[0] + 24, N[1] - 44]} text="N" o={nOn} />
          <Brk a={Cc} b={Q} color={C.green} label="20/13" lx={Q[0] + 90} o={ease(f, l4, 10)} />
        </Fig>
      </Stage>
      <Eq y={125} start={at(scene, 0, 0.1)} size={50} tex="PD = 9" out={outA} />
      <Eq y={205} start={at(scene, 0, 0.35)} size={50} tex="PA^2 = 4 \cdot 9 = 36" out={outA} />
      <Eq y={285} start={at(scene, 0, 0.7)} size={50} tex="PA = 6" out={outA} />
      <Eq y={370} start={at(scene, 1, 0.3)} size={52} tex="\dfrac{PA}{PD} = \dfrac{6}{9} = \dfrac{2}{3}" out={outA} />
      <Eq y={510} start={at(scene, 2, 0.1)} size={52} tex="CQ : QD = \left(\dfrac{2}{3}\right)^2 = 4 : 9" out={outA} />
      <Eq y={660} start={at(scene, 3, 0.4)} size={56} tex={`CQ = \\dfrac{4}{13} \\cdot 5 = ${cl(C.green, '\\dfrac{20}{13}')}`} />
      <Eq y={150} start={at(scene, 4, 0.3)} size={52} tex="PN = 4 + 2.5 = 6.5" />
      <Eq y={250} start={at(scene, 5, 0.1)} size={52} tex="PQ = \dfrac{36}{6.5} = \dfrac{72}{13}" />
      <Eq y={390} start={at(scene, 5, 0.55)} size={52} tex="CQ = \dfrac{72}{13} - \dfrac{52}{13} = \dfrac{20}{13}" />
      <svg width={64} height={64} viewBox="0 0 54 54" style={{ position: 'absolute', left: 1640, top: 392, opacity: ease(f, at(scene, 5, 0.9), 8) }}>
        <circle cx={27} cy={27} r={27} fill={C.green} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Confetti x={1130} y={600} start={chime} seed={9} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = scaled(MAIN, 0.8, [110, 700]);
  const hot = pulse(f, at(scene, 1, 0.2), at(scene, 2, 0.0));
  return (
    <>
      <Stage>
        <Fig g={g} tags={null} lw={0.8} size={48}>
          <Brk a={g.C} b={g.Q} row={0} color={VIO} label="CQ" lx={215} o={ease(f, at(scene, 1, 0.2), 10)} />
          <Brk a={g.Q} b={g.D} row={0} color={GREEN} label="QD" lx={lerp(g.Q, g.D, 0.6)[0]} o={ease(f, at(scene, 1, 0.2), 10)} />
          <Brk a={g.P} b={g.C} row={1} color={C.ink} label="PC" lx={62} o={ease(f, at(scene, 1, 0.4), 10)} />
          <Brk a={g.P} b={g.D} row={2} color={C.ink} label="PD" lx={lerp(g.P, g.D, 0.7)[0]} o={ease(f, at(scene, 1, 0.4), 10)} />
        </Fig>
      </Stage>
      <Eq x={1000} y={230} start={at(scene, 0, 0.3)} size={68} tex="PA^2 = PC \cdot PD" />
      <Boxed x={975} y={210} w={640} h={110} start={at(scene, 0, 0.6)} />
      <Eq x={1000} y={470} start={at(scene, 1, 0.3)} size={68} tex="CQ : QD = PC : PD" />
      <Boxed x={975} y={450} w={900} h={110} start={at(scene, 1, 0.55)} color={VIO} />
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.3)} seed={3} />
      <span style={{ display: 'none' }}>{hot}</span>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause(5, 'CQ = ?', MAIN, ['3', '9'], true),
  'sol1-tangent': SolTangent,
  'sol1-m': SolM,
  'sol1-n': SolN,
  sol2: Sol2,
  'sol2-area': Sol2Area,
  traps: Traps,
  variant: Variant,
  try2: Pause(5, 'PC = 4, CD = 5: CQ = ?', VAR, ['4', '5'], false),
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap hook + the main figure, no O / M / N, no answer.
export const Thumb: React.FC = () => {
  const g = MAIN;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span style={{ color: C.red }}>9/2?</span>]}>
      <svg viewBox="20 130 880 740" style={{ width: '100%', height: '100%' }}>
        <Fig g={g} size={72} lw={1.4} tagPos={[[204, 640], [640, 640]]} qLabel={0}>
          <Brk a={g.C} b={g.Q} color={VIO} label="?" lx={338} o={1} size={96} dy={-40} />
        </Fig>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
