import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-right-angle-diagonals';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (pixels, y down; vertex k at screen angle -90 + 360k/n, i.e. clockwise from the top) ----------
type G = { cx: number; cy: number; R: number; n: number };
const G12: G = { cx: 520, cy: 450, R: 330, n: 12 };
const G8: G = { cx: 520, cy: 450, R: 330, n: 8 };
const vp = (g: G, k: number): Pt => {
  const a = ((-90 + (360 * k) / g.n) * Math.PI) / 180;
  return [g.cx + g.R * Math.cos(a), g.cy + g.R * Math.sin(a)];
};
const inter = (p1: Pt, p2: Pt, p3: Pt, p4: Pt): Pt => {
  const d = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0]);
  const a = p1[0] * p2[1] - p1[1] * p2[0];
  const b = p3[0] * p4[1] - p3[1] * p4[0];
  return [(a * (p3[0] - p4[0]) - (p1[0] - p2[0]) * b) / d, (a * (p3[1] - p4[1]) - (p1[1] - p2[1]) * b) / d];
};
const mix = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// hero quadrilateral: A = V0, B = V1, C = V5, D = V10 (gaps 1, 4, 5, 2)
const H = [0, 1, 5, 10];
const hp = (k: number) => vp(G12, H[k]);
const P_HERO = inter(hp(0), hp(2), hp(1), hp(3));

const PURPLE = C.violet;
const GREEN = C.primary;
const ORANGE = C.amber;
const BLUE = C.blue;
const GREY = '#c6cbd8';

// ---------- drawing helpers (inside <Stage>) ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

/** Circle, 12-gon (or octagon) outline and corner dots. */
const Board: React.FC<{ g: G; o?: number; dots?: boolean; r?: number }> = ({ g, o = 1, dots = true, r = 7 }) => {
  if (o <= 0) return null;
  const pts = range(g.n).map((k) => vp(g, k));
  return (
    <g opacity={o}>
      <circle cx={g.cx} cy={g.cy} r={g.R} fill="none" stroke={GREY} strokeWidth={3} />
      <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill="none" stroke={GREY} strokeWidth={2} strokeLinejoin="round" />
      {dots && pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={r} fill="#8d94a6" />)}
    </g>
  );
};

const Ch: React.FC<{ a: Pt; b: Pt; color: string; w?: number; p?: number; o?: number; dash?: string }> = ({ a, b, color, w = 5, p = 1, o = 1, dash }) => {
  if (p <= 0 || o <= 0) return null;
  const e = mix(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);
const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 24 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={6} opacity={o} />);

/** Thick arc on the circle from step a clockwise to step b (drawn `p` of the way). */
const Arc: React.FC<{ g: G; a: number; b: number; color: string; w?: number; p?: number; o?: number }> = ({ g, a, b, color, w = 9, p = 1, o = 1 }) => {
  if (p <= 0 || o <= 0) return null;
  const steps = (((b - a) % g.n) + g.n) % g.n || g.n;
  const A = vp(g, a);
  const B = vp(g, b);
  return (
    <path
      d={`M ${A[0]} ${A[1]} A ${g.R} ${g.R} 0 ${steps * 2 > g.n ? 1 : 0} 1 ${B[0]} ${B[1]}`}
      fill="none"
      stroke={color}
      strokeWidth={w}
      strokeLinecap="butt"
      opacity={o}
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - p}
    />
  );
};

/** Point on the circle at the middle of an arc from step a to b, `d` px outside. */
const arcMid = (g: G, a: number, b: number, d: number): Pt => {
  const steps = (((b - a) % g.n) + g.n) % g.n || g.n;
  const ang = ((-90 + (360 * (a + steps / 2)) / g.n) * Math.PI) / 180;
  return [g.cx + (g.R + d) * Math.cos(ang), g.cy + (g.R + d) * Math.sin(ang)];
};

/** Right-angle square at vertex t, in the angle between the rays toward `a` and `b`. */
const RM: React.FC<{ at: Pt; a: Pt; b: Pt; o?: number; s?: number; color?: string }> = ({ at: t, a, b, o = 1, s = 17, color = C.ink }) => {
  if (o <= 0) return null;
  const n = (u: Pt, v: Pt): Pt => {
    const l = Math.hypot(v[0] - u[0], v[1] - u[1]);
    return [(v[0] - u[0]) / l, (v[1] - u[1]) / l];
  };
  const d1 = n(t, a);
  const d2 = n(t, b);
  const p1: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const p3: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  const p2: Pt = [p1[0] + d2[0] * s, p1[1] + d2[1] * s];
  return <path d={`M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} L ${p3[0]} ${p3[1]}`} fill="none" stroke={color} strokeWidth={5} strokeLinejoin="miter" opacity={o} />;
};

/** Filled wedge for the angle at vertex t between rays toward a and b. */
const Wedge: React.FC<{ at: Pt; a: Pt; b: Pt; r: number; color: string; o?: number }> = ({ at: t, a, b, r, color, o = 1 }) => {
  if (o <= 0) return null;
  const a1 = Math.atan2(a[1] - t[1], a[0] - t[0]);
  let a2 = Math.atan2(b[1] - t[1], b[0] - t[0]);
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  a2 = a1 + d;
  const s: Pt = [t[0] + r * Math.cos(a1), t[1] + r * Math.sin(a1)];
  const e: Pt = [t[0] + r * Math.cos(a2), t[1] + r * Math.sin(a2)];
  return <path d={`M ${t[0]} ${t[1]} L ${s[0]} ${s[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${e[0]} ${e[1]} Z`} fill={color} fillOpacity={0.45} stroke={color} strokeWidth={4} opacity={o} />;
};

/** The hero quadrilateral: sides (black) + the two diagonals. */
const Hero: React.FC<{ sides?: number; diags?: number; o?: number; sideColor?: string; dw?: number }> = ({ sides = 1, diags = 1, o = 1, sideColor = C.ink, dw = 5 }) => (
  <g opacity={o}>
    {range(4).map((i) => {
      const a = hp(i);
      const b = hp((i + 1) % 4);
      const p = Math.max(0, Math.min(1, sides * 4 - i));
      return <Ch key={i} a={a} b={b} color={sideColor} w={4} p={p} />;
    })}
    <Ch a={hp(0)} b={hp(2)} color={PURPLE} w={dw} p={Math.min(1, diags * 2)} />
    <Ch a={hp(1)} b={hp(3)} color={GREEN} w={dw} p={Math.max(0, Math.min(1, diags * 2 - 1))} />
  </g>
);

/** Small self-contained figure (circle + 4 chosen corners) for insets. */
const Mini: React.FC<{ cx: number; cy: number; r: number; idx: number[]; o?: number }> = ({ cx, cy, r, idx, o = 1 }) => {
  const g: G = { cx, cy, R: r, n: 12 };
  const q = idx.map((k) => vp(g, k));
  const X = inter(q[0], q[2], q[1], q[3]);
  return (
    <g opacity={o}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={GREY} strokeWidth={3} />
      {q.map((p, i) => <Ch key={i} a={p} b={q[(i + 1) % 4]} color={C.ink} w={4} />)}
      <Ch a={q[0]} b={q[2]} color={PURPLE} w={5} />
      <Ch a={q[1]} b={q[3]} color={GREEN} w={5} />
      <RM at={X} a={q[0]} b={q[1]} s={14} />
      {q.map((p, i) => <Dot key={i} p={p} color="#8d94a6" r={7} />)}
    </g>
  );
};

// ---------- html helpers ----------
const Eq: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string; out?: number }> = ({ x, y, start, tex, size = 54, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 14) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Note: React.FC<{ x: number; y: number; start: number; w?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, w = 900, size = 50, color = C.ink, children }) => {
  const f = useCurrentFrame();
  return (
    <Text x={x} y={y} w={w} size={size} weight={800} color={color} style={fadeUp(f, start)}>
      {children}
    </Text>
  );
};

const Chips: React.FC<{ x: number; y: number; start: (i: number) => number; hl?: number; hlAt?: number; only?: number[] }> = ({ x, y, start, hl, hlAt = 0, only }) => {
  const f = useCurrentFrame();
  const vals = ['48', '60', '75', '123', '183'];
  const pos: [number, number][] = [[0, 0], [215, 0], [440, 0], [0, 100], [235, 100]];
  const win = hl !== undefined ? ease(f, hlAt, 8) : 0;
  return (
    <>
      {vals.map((v, i) => {
        if (only && !only.includes(i)) return null;
        const on = hl === i && win > 0;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x + pos[i][0],
              top: y + pos[i][1],
              ...fadeUp(f, start(i), 10),
              background: on ? C.green : C.card,
              color: on ? '#fff' : C.ink,
              borderRadius: 18,
              padding: '12px 26px',
              fontSize: 48,
              fontWeight: 800,
              boxShadow: '0 4px 14px rgba(30,40,80,0.07)',
              whiteSpace: 'nowrap',
            }}
          >
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 36, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </>
  );
};

const QuestionText: React.FC<{ x: number; y: number; w: number; size: number; start: number }> = ({ x, y, w, size, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 24, padding: '26px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      Four of the 12 vertices of a regular 12-sided polygon are chosen as the corners of a quadrilateral. For how many choices are the two diagonals of the quadrilateral perpendicular?
    </div>
  );
};

const letterPos = (k: number): Pt => {
  const v = hp(k);
  const off: Pt[] = [[36, -46], [50, -26], [52, 40], [-52, -18]];
  return [v[0] + off[k][0], v[1] + off[k][1]];
};
const P_LABEL: Pt = [470, 160];
const S_LBL: Pt = [292, 168];
const P_LBL: Pt = [678, 78];

const ABCD: React.FC<{ o: number }> = ({ o }) => (
  <>
    {['A', 'B', 'C', 'D'].map((t, k) => (
      <Lbl key={t} p={letterPos(k)} text={t} o={o} />
    ))}
    <Lbl p={P_LABEL} text="P" o={o} />
  </>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = ease(f, at(scene, 0, 0.3), 10);
  const pulse = ease(f, at(scene, 1, 0.05), 8) * (1 - ease(f, at(scene, 1, 0.5), 10));
  return (
    <>
      <Stage>
        <Board g={G12} />
        <g transform={`translate(${P_HERO[0]} ${P_HERO[1]}) scale(${1 + pulse * 0.04}) translate(${-P_HERO[0]} ${-P_HERO[1]})`}>
          <Hero />
        </g>
        <RM at={P_HERO} a={hp(0)} b={hp(1)} o={m} s={18 + (1 - m) * 10} />
        <Lbl p={[650, 100]} text="90°" color={C.green} size={50} o={m} />
        {H.map((k) => <Dot key={k} p={vp(G12, k)} color={C.ink} r={9} />)}
      </Stage>
      <Pill x={1060} y={400} color={C.violet} style={{ ...fadeUp(f, at(scene, 1, 0.1)), fontSize: 64, padding: '18px 54px' }}>
        How many like it?
      </Pill>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Board g={G12} />
        <Hero o={0.35} />
        {H.map((k) => <Dot key={k} p={vp(G12, k)} color={C.ink} r={9} o={0.5} />)}
      </Stage>
      <QuestionText x={960} y={150} w={900} size={42} start={at(scene, 0, 0.0)} />
      <Chips x={960} y={600} start={(i) => at(scene, 3, 0.2 + i * 0.14)} />
      <div style={{ opacity: 0 * f }} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s0 = at(scene, 0, 0.0);
  const sides = ease(f, s0 + 30, Math.round(scene.lines[0].frames * 0.35));
  const diags = ease(f, at(scene, 0, 0.55), Math.round(scene.lines[0].frames * 0.35));
  const dots = ease(f, s0 + 4, 14);
  const pulse = ease(f, at(scene, 1, 0.05), 8) * (1 - ease(f, at(scene, 1, 0.3), 10));
  const insets = ease(f, at(scene, 1, 0.45), 14);
  const mk = ease(f, at(scene, 0, 0.9), 8);
  const check = ease(f, at(scene, 1, 0.6), 10);
  const check2 = ease(f, at(scene, 1, 0.85), 10);
  return (
    <>
      <Stage>
        <Board g={G12} />
        <Hero sides={sides} diags={diags} />
        {H.map((k) => (
          <g key={k}>
            <Ring p={vp(G12, k)} color={ORANGE} o={dots * (1 - sides * 0.7)} r={22 + pulse * 0} />
            <Dot p={vp(G12, k)} color={C.ink} r={9 * dots} />
          </g>
        ))}
        <RM at={P_HERO} a={hp(0)} b={hp(1)} o={mk} s={18 + pulse * 8} />
        <Lbl p={[650, 100]} text="90°" color={C.green} size={50} o={mk} />
        <Mini cx={1230} cy={470} r={125} idx={[0, 3, 6, 9]} o={insets} />
        <Mini cx={1640} cy={470} r={125} idx={[0, 1, 5, 10]} o={insets} />
      </Stage>
      <Note x={960} y={160} start={at(scene, 1, 0.05)} size={50} color={C.violet}>
        Count the quadrilaterals with diagonals at 90°
      </Note>
      <Text x={1230} y={635} w={360} size={50} weight={900} align="center" color={C.green} style={{ opacity: check }}>
        Squares ✓
      </Text>
      <Text x={1640} y={635} w={360} size={50} weight={900} align="center" color={C.green} style={{ opacity: check2 }}>
        lopsided ✓
      </Text>
    </>
  );
};

const makePause = (prompt: string, g: G, showQuad: boolean, chips: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Board g={g} />
        {showQuad && <Hero o={0.35} />}
      </Stage>
      <Text x={960} y={140} w={900} size={52} weight={900} color={C.violet} style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      {chips && <Chips x={960} y={230} start={() => 8} />}
      <Countdown scene={scene} seconds={5} x={1400} y={chips ? 690 : 560} tick={TICK} />
    </>
  );
};

const SolGaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L0 = scene.lines[0].frames;
  const arcsFade = 1 - ease(f, at(scene, 1, 0.0), 10);
  const hero = ease(f, at(scene, 1, 0.1), 10);
  const lab = (i: number) => ease(f, at(scene, 1, 0.2 + i * 0.2), 10);
  const num = ease(f, at(scene, 2, 0.1), 10);
  const gaps: [number, number, string, string, string][] = [
    [0, 1, 'p', '1', ORANGE],
    [1, 5, 'q', '4', BLUE],
    [5, 10, 'r', '5', ORANGE],
    [10, 12, 's', '2', BLUE],
  ];
  return (
    <>
      <Stage>
        <Board g={G12} />
        {range(12).map((k) => {
          const st = at(scene, 0, 0.05) + Math.round((k / 12) * L0 * 0.8);
          const p = ease(f, st, 8);
          return <Arc key={k} g={G12} a={k} b={k + 1} color={k % 2 ? BLUE : ORANGE} w={12} p={p} o={arcsFade * 0.55} />;
        })}
        {H.map((k) => <Dot key={k} p={vp(G12, k)} color={C.ink} r={10} o={hero} />)}
        {gaps.map(([a, b, l, n, col], i) => (
          <g key={l}>
            <Arc g={G12} a={a} b={b} color={col} w={12} p={lab(i)} />
            <Lbl p={l === 's' ? S_LBL : arcMid(G12, a, b, 44)} text={num > 0.5 ? n : l} color={col} o={lab(i)} size={52} />
          </g>
        ))}
      </Stage>
      <Eq x={960} y={170} start={at(scene, 0, 0.45)} tex={'12 \\text{ steps, } 30^\\circ \\text{ each}'} size={60} />
      <Eq x={960} y={340} start={at(scene, 1, 0.75)} tex={'\\textcolor{#f59f0a}{p} + \\textcolor{#3c83f6}{q} + \\textcolor{#f59f0a}{r} + \\textcolor{#3c83f6}{s} = 12'} size={60} />
      <Eq x={960} y={470} start={at(scene, 2, 0.35)} tex={'\\textcolor{#f59f0a}{1} + \\textcolor{#3c83f6}{4} + \\textcolor{#f59f0a}{5} + \\textcolor{#3c83f6}{2} = 12'} size={60} />
    </>
  );
};

const SolAngle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = hp(0);
  const B = hp(1);
  const Cc = hp(2);
  const D = hp(3);
  const P = P_HERO;
  const letters = ease(f, at(scene, 0, 0.1), 10);
  const tri = ease(f, at(scene, 1, 0.1), 14);
  const wedges = ease(f, at(scene, 1, 0.45), 12);
  const glowP = ease(f, at(scene, 3, 0.2), 10) * (1 - ease(f, at(scene, 4, 0.0), 10) * 0.75);
  const glowR = ease(f, at(scene, 4, 0.2), 10);
  const flash = ease(f, at(scene, 5, 0.5), 6) * (1 - ease(f, at(scene, 5, 0.85), 10));
  const gen = ease(f, at(scene, 6, 0.1), 10);
  const l3 = ease(f, at(scene, 3, 0.45), 10);
  const l4 = ease(f, at(scene, 4, 0.45), 10);
  const showPR = ease(f, at(scene, 7, 0.0), 10);
  const arcP = Math.max(glowP, showPR * 0.9);
  const arcR = Math.max(glowR, showPR * 0.9);
  return (
    <>
      <Stage>
        <Board g={G12} />
        {/* the whole circle's gap arcs stay as quiet colour */}
        <Arc g={G12} a={1} b={5} color={BLUE} w={8} o={0.3} />
        <Arc g={G12} a={10} b={12} color={BLUE} w={8} o={0.3} />
        <Arc g={G12} a={0} b={1} color={ORANGE} w={8 + arcP * 6} o={0.35 + arcP * 0.65} />
        <Arc g={G12} a={5} b={10} color={ORANGE} w={8 + arcR * 6} o={0.35 + arcR * 0.65} />
        <polygon points={`${P[0]},${P[1]} ${B[0]},${B[1]} ${Cc[0]},${Cc[1]}`} fill="#fde68a" fillOpacity={0.55 * tri} />
        <Hero />
        <Wedge at={P} a={A} b={B} r={52} color={GREEN} o={wedges} />
        <Wedge at={B} a={P} b={Cc} r={70} color={ORANGE} o={wedges} />
        <Wedge at={Cc} a={P} b={B} r={110} color={ORANGE} o={wedges} />
        <RM at={P} a={A} b={B} o={flash} s={30} />
        {H.map((k) => <Dot key={k} p={vp(G12, k)} color={C.ink} r={9} />)}
        <ABCD o={letters} />
        <Lbl p={[742, 668]} text="15°" color={ORANGE} o={l3} size={50} />
        <Lbl p={[622, 262]} text="75°" color={ORANGE} o={l4} size={50} />
        <Lbl p={P_LBL} text="p = 1" color={ORANGE} o={l3} size={46} />
        <Lbl p={arcMid(G12, 5, 10, 56)} text="r = 5" color={ORANGE} o={l4} size={46} />
        <Lbl p={arcMid(G12, 1, 5, 44)} text="q" color={BLUE} o={showPR} size={48} />
        <Lbl p={S_LBL} text="s" color={BLUE} o={showPR} size={48} />
      </Stage>
      <Eq x={960} y={140} start={at(scene, 1, 0.3)} tex={'\\angle APB = \\angle B + \\angle C'} size={56} />
      <Eq x={960} y={228} start={at(scene, 2, 0.35)} tex={'\\text{angle on the circle} = \\dfrac{1}{2}\\,\\text{arc}'} size={54} />
      <Eq x={960} y={330} start={at(scene, 2, 0.75)} tex={'30^\\circ \\text{ step} \\to 15^\\circ'} size={54} />
      <Eq x={960} y={425} start={at(scene, 5, 0.35)} tex={'15^\\circ + 75^\\circ = 90^\\circ'} size={64} color={C.green} />
      <Eq x={960} y={525} start={at(scene, 6, 0.3)} tex={'\\text{crossing angle} = 15^\\circ \\times (p + r)'} size={54} />
      <Eq x={960} y={625} start={at(scene, 7, 0.2)} tex={'90^\\circ \\Rightarrow p + r = 6'} size={58} />
      <Eq x={960} y={725} start={at(scene, 7, 0.55)} tex={'q + s = 12 - 6 = 6'} size={58} />
      <div style={{ opacity: 0 * gen }} />
    </>
  );
};

const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pairs = ['(1, 5)', '(2, 4)', '(3, 3)', '(4, 2)', '(5, 1)'];
  // line 2: the hero pattern restarted from other corners, dot to dot
  const starts = [0, 4, 7, 10];
  const L2 = scene.lines[2];
  const seg = Math.min(3, Math.max(0, Math.floor(((f - at(scene, 2, 0.05)) / (L2.frames * 0.55)) * 4)));
  const showShift = f >= at(scene, 2, 0.0) && f < at(scene, 3, 0.0);
  const st = starts[seg];
  const shift = [0, 1, 5, 10].map((k) => vp(G12, (k + st) % 12));
  const pat = ease(f, at(scene, 3, 0.0), 10);
  const patIdx = Math.min(3, Math.max(0, Math.floor(((f - at(scene, 3, 0.05)) / (scene.lines[3].frames * 0.8)) * 4)));
  const patList = ['(1, 4, 5, 2)', '(4, 5, 2, 1)', '(5, 2, 1, 4)', '(2, 1, 4, 5)'];
  const heroOn = f < at(scene, 2, 0.0) ? 0.35 : 0;
  const hl = ease(f, at(scene, 0, 0.1), 10);
  return (
    <>
      <Stage>
        <Board g={G12} />
        <Hero o={heroOn + (f >= at(scene, 3, 0.0) ? 0.35 * pat : 0)} diags={1} />
        <Arc g={G12} a={0} b={1} color={ORANGE} w={12} o={hl * (f < at(scene, 2, 0.0) ? 1 : 0)} />
        <Arc g={G12} a={5} b={10} color={ORANGE} w={12} o={hl * (f < at(scene, 2, 0.0) ? 1 : 0)} />
        {showShift && (
          <g>
            {shift.map((p, i) => <Ch key={i} a={p} b={shift[(i + 1) % 4]} color={ORANGE} w={6} />)}
            {shift.map((p, i) => <Dot key={i} p={p} color={ORANGE} r={11} />)}
            <Ring p={shift[0]} color={C.red} o={1} r={22} />
          </g>
        )}
        {f >= at(scene, 3, 0.0) && f < at(scene, 4, 0.0) && (
          <g>
            {H.map((k, i) => <Ring key={k} p={vp(G12, k)} color={i === patIdx ? C.red : 'transparent'} o={pat} r={24} />)}
            <Lbl p={letterPos(patIdx)} text={'ABCD'[patIdx]} o={pat} />
          </g>
        )}
        {H.map((k) => <Dot key={k} p={vp(G12, k)} color={C.ink} r={9} o={f >= at(scene, 2, 0.0) && f < at(scene, 3, 0.0) ? 0.3 : 1} />)}
      </Stage>
      <div style={{ position: 'absolute', left: 960, top: 140, display: 'flex', gap: 20, fontSize: 50, fontWeight: 800, whiteSpace: 'nowrap' }}>
        {pairs.map((p, i) => (
          <span key={p} style={{ ...fadeUp(f, at(scene, 0, 0.2 + i * 0.14), 10) }}>
            <Tex tex={`\\text{${p}}`.replace(',', ',\\,')} size={50} />
          </span>
        ))}
      </div>
      <Note x={960} y={96} start={at(scene, 0, 0.1)} size={40} color={C.muted} w={900}>
        (p, r) pairs
      </Note>
      <Eq x={960} y={235} start={at(scene, 1, 0.1)} tex={'\\times\\, 5 \\text{ ways for } (q, s)'} size={52} />
      <Eq x={960} y={320} start={at(scene, 1, 0.6)} tex={'5 \\times 5 = 25 \\text{ patterns}'} size={56} />
      <Eq x={960} y={405} start={at(scene, 2, 0.6)} tex={'12 \\times 25 = 300'} size={60} />
      <div style={{ position: 'absolute', left: 960, top: 495, display: 'grid', gridTemplateColumns: '330px 330px', rowGap: 12, fontSize: 50, fontWeight: 800 }}>
        {patList.map((p, i) => (
          <div key={p} style={{ ...fadeUp(f, at(scene, 3, 0.05 + i * 0.2), 10), color: i === patIdx && f < at(scene, 4, 0) ? C.red : C.ink, whiteSpace: 'nowrap' }}>
            <Tex tex={`\\text{${p}}`.replace(/, /g, ',\\,')} size={50} />
          </div>
        ))}
      </div>
      <Note x={960} y={665} start={at(scene, 3, 0.7)} size={52} color={C.red}>
        counted 4 times
      </Note>
      <Eq x={960} y={745} start={at(scene, 4, 0.45)} tex={'300 \\div 4 = 75'} size={68} color={C.green} />
      <Answer x={1710} y={700} value="C" start={at(scene, 5, 0.85)} chime={CHIME} />
      <Confetti x={1710} y={700} start={at(scene, 5, 0.9)} seed={5} />
    </>
  );
};

const SolOne: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G12;
  const V = (k: number) => vp(g, k);
  const diag = ease(f, at(scene, 0, 0.2), 20);
  const jump = ease(f, at(scene, 1, 0.1), 10);
  const glow = ease(f, at(scene, 1, 0.5), 10);
  const mid = ease(f, at(scene, 2, 0.1), 20);
  const dots = ease(f, at(scene, 2, 0.5), 20);
  const land = ease(f, at(scene, 3, 0.2), 10);
  const partner = ease(f, at(scene, 4, 0.2), 20);
  const pairs: [number, number][] = [[1, 9], [2, 8], [3, 7]];
  const a = V(0);
  const b = V(4);
  return (
    <>
      <Stage>
        <Board g={g} />
        <Ch a={V(11)} b={V(5)} color="#8d94a6" w={4} dash="14 12" p={mid} />
        {pairs.map(([s, e], i) => <Ch key={s} a={V(s)} b={V(e)} color="#8d94a6" w={4} dash="3 10" p={dots} o={1 - partner} />)}
        <Ch a={a} b={b} color={PURPLE} w={6} p={diag} />
        {pairs.map(([s, e], i) => <Ch key={`g${s}`} a={V(s)} b={V(e)} color={GREEN} w={5} p={partner} />)}
        {pairs.map(([s, e]) => {
          const X = inter(a, b, V(s), V(e));
          return <RM key={`m${s}`} at={X} a={a} b={V(s)} o={ease(f, at(scene, 4, 0.7), 8)} s={16} />;
        })}
        {[1, 2, 3].map((k) => <Ring key={k} p={V(k)} color={ORANGE} o={glow} />)}
        {[9, 8, 7].map((k) => <Ring key={k} p={V(k)} color={ORANGE} o={land} />)}
        {[0, 4].map((k) => <Dot key={k} p={V(k)} color={PURPLE} r={10} o={diag} />)}
        <Lbl p={[890, 690]} text="jump 4" color={PURPLE} size={46} o={jump} />
      </Stage>
      <Eq x={960} y={170} start={at(scene, 1, 0.55)} tex={'3 \\text{ corners on the short side}'} size={54} />
      <Eq x={960} y={450} start={at(scene, 5, 0.55)} tex={'3 \\text{ corners} \\to 3 \\text{ partners}'} size={62} color={C.green} />
    </>
  );
};

const SolTable: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G12;
  const V = (k: number) => vp(g, k);
  const rows: { j: number; d: number; p: number; l: number; t: number }[] = [
    { j: 2, d: 12, p: 1, l: 0, t: 0.1 },
    { j: 3, d: 12, p: 2, l: 0, t: 0.3 },
    { j: 4, d: 12, p: 3, l: 0, t: 0.5 },
    { j: 5, d: 12, p: 4, l: 0, t: 0.7 },
    { j: 6, d: 6, p: 5, l: 1, t: 0.2 },
  ];
  const y0 = 190;
  const dr = (r: (typeof rows)[number]) => (r.l === 0 ? at(scene, 0, r.t) : at(scene, 1, r.t));
  const dcol = ease(f, at(scene, 2, 0.1), 10);
  const ex1 = ease(f, at(scene, 0, 0.15), 10) * (1 - ease(f, at(scene, 1, 0.0), 10));
  const ex2 = ease(f, at(scene, 1, 0.1), 10);
  const diam = [[1, 11], [2, 10], [3, 9], [4, 8], [5, 7]];
  return (
    <>
      <Stage>
        <Board g={g} />
        {ex1 > 0 && (
          <g opacity={ex1}>
            <Ch a={V(0)} b={V(2)} color={PURPLE} w={6} />
            <Ch a={V(1)} b={V(7)} color={GREEN} w={6} />
            <RM at={inter(V(0), V(2), V(1), V(7))} a={V(0)} b={V(1)} s={16} />
          </g>
        )}
        {ex2 > 0 && (
          <g opacity={ex2}>
            <Ch a={V(0)} b={V(6)} color={PURPLE} w={6} />
            {diam.map(([s, e], i) => (
              <g key={s}>
                <Ch a={V(s)} b={V(e)} color={GREEN} w={5} p={ease(f, at(scene, 1, 0.2 + i * 0.12), 10)} />
              </g>
            ))}
          </g>
        )}
      </Stage>
      <div style={{ position: 'absolute', left: 980, top: 120, width: 880, display: 'flex', fontSize: 40, fontWeight: 800, color: C.muted, ...fadeUp(f, 6) }}>
        <div style={{ width: 220 }}>jump</div>
        <div style={{ width: 330, opacity: dcol }}>diagonals</div>
        <div>partners</div>
      </div>
      {rows.map((r, i) => (
        <div key={r.j} style={{ position: 'absolute', left: 980, top: y0 + i * 62, width: 880, display: 'flex', fontSize: 52, fontWeight: 900, ...fadeUp(f, dr(r), 10) }}>
          <div style={{ width: 220 }}>{r.j}</div>
          <div style={{ width: 330, opacity: dcol, color: PURPLE }}>{r.d}</div>
          <div style={{ color: GREEN }}>{r.p}</div>
        </div>
      ))}
      <Eq x={960} y={520} start={at(scene, 3, 0.1)} tex={'12 \\times (1 + 2 + 3 + 4) + 6 \\times 5'} size={50} />
      <Eq x={960} y={585} start={at(scene, 3, 0.45)} tex={'= 12 \\times 10 + 30 = 120 + 30 = 150'} size={50} />
      <Eq x={960} y={660} start={at(scene, 4, 0.2)} tex={'150 \\div 2 = 75'} size={62} color={C.green} />
      <Pill x={1130} y={765} color={C.violet} style={{ ...fadeUp(f, at(scene, 5, 0.2)), fontSize: 38 }}>
        one picture vs. a formula
      </Pill>
    </>
  );
};

const Cross: React.FC<{ o: number; s?: number }> = ({ o, s = 22 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={0} cy={0} r={34} fill={C.red} />
      <path d={`M ${-s * 0.5} ${-s * 0.5} L ${s * 0.5} ${s * 0.5} M ${s * 0.5} ${-s * 0.5} L ${-s * 0.5} ${s * 0.5}`} stroke="#fff" strokeWidth={7} strokeLinecap="round" />
    </g>
  );

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G12;
  const V = (k: number) => vp(g, k);
  const corner = ease(f, at(scene, 1, 0.3), 16) * (1 - ease(f, at(scene, 4, 0.0), 10));
  const cross = ease(f, at(scene, 3, 0.1), 8) * (1 - ease(f, at(scene, 4, 0.0), 10));
  const apart = ease(f, at(scene, 4, 0.3), 16) * (1 - ease(f, at(scene, 7, 0.0), 10));
  const win = ease(f, at(scene, 7, 0.1), 16);
  const chipStart = [at(scene, 4, 0.45), at(scene, 2, 0.6), 0, at(scene, 5, 0.6), at(scene, 6, 0.6)];
  return (
    <>
      <Stage>
        <Board g={g} />
        <g opacity={corner}>
          <Ch a={V(0)} b={V(6)} color="#8d94a6" w={4} dash="14 12" />
          <Ch a={V(2)} b={V(0)} color={C.red} w={6} />
          <Ch a={V(2)} b={V(6)} color={C.red} w={6} />
          <RM at={V(2)} a={V(0)} b={V(6)} s={22} color={C.red} />
        </g>
        <g opacity={apart}>
          <Ch a={V(0)} b={V(2)} color={C.red} w={6} />
          <Ch a={V(3)} b={V(5)} color={C.red} w={6} />
        </g>
        <g opacity={win}>
          <Hero o={1} dw={9} />
          <RM at={P_HERO} a={hp(0)} b={hp(1)} s={18} />
        </g>
        <g transform="translate(905 215)">
          <Cross o={cross} />
        </g>
      </Stage>
      <Note x={960} y={140} start={at(scene, 0, 0.1)} size={52} color={C.violet}>
        Wrong pairs of perpendicular lines
      </Note>
      <Eq x={1220} y={250} start={at(scene, 2, 0.35)} tex={'6 \\times 10 = 60'} size={58} />
      <Eq x={1220} y={335} start={at(scene, 4, 0.3)} tex={'3 \\cdot 25 + 3 \\cdot 36 = 183'} size={44} />
      <Eq x={1220} y={410} start={at(scene, 4, 0.7)} tex={'183 - 75 - 60 = 48'} size={50} />
      <Eq x={1220} y={505} start={at(scene, 5, 0.4)} tex={'75 + 48 = 123'} size={58} />
      <Eq x={1220} y={610} start={at(scene, 6, 0.4)} tex={'75 + 60 + 48 = 183'} size={58} />
      <TrapChip x={960} y={238} i={1} start={chipStart[1]} />
      <TrapChip x={960} y={353} i={0} start={chipStart[0]} />
      <TrapChip x={960} y={493} i={3} start={chipStart[3]} />
      <TrapChip x={960} y={598} i={4} start={chipStart[4]} />
      <div style={{ position: 'absolute', left: 1260, top: 700, display: 'flex', alignItems: 'center', gap: 24, ...fadeUp(f, at(scene, 7, 0.55)) }}>
        <div style={{ background: C.green, color: '#fff', borderRadius: 18, padding: '8px 30px', fontSize: 80, fontWeight: 900 }}>75</div>
        <div style={{ fontSize: 46, fontWeight: 800, color: C.green }}>crossing pairs only</div>
      </div>
    </>
  );
};

const TrapChip: React.FC<{ x: number; y: number; i: number; start: number }> = ({ x, y, i, start }) => {
  const f = useCurrentFrame();
  const vals = ['48', '60', '75', '123', '183'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start, 10), background: '#fde8e8', color: C.red, border: `4px solid ${C.red}`, borderRadius: 18, padding: '6px 20px', fontSize: 46, fontWeight: 900, whiteSpace: 'nowrap' }}>
      <span style={{ fontSize: 34, marginRight: 10 }}>{'ABCDE'[i]}</span>
      {vals[i]}
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Board g={G8} r={9} />
      </Stage>
      <Pill x={960} y={150} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.1)), fontSize: 56 }}>
        Your turn: a regular octagon
      </Pill>
      <div style={{ position: 'absolute', left: 960, top: 300, width: 900, background: C.card, borderRadius: 24, padding: '26px 34px', fontSize: 50, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 1, 0.1)) }}>
        Regular octagon: how many quadrilaterals from its corners have perpendicular diagonals?
      </div>
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G8;
  const W = (k: number) => vp(g, k);
  const quad = [0, 1, 3, 6];
  const q = quad.map(W);
  const X = inter(q[0], q[2], q[1], q[3]);
  const draw = ease(f, at(scene, 0, 0.05), 40);
  const arcs = ease(f, at(scene, 0, 0.3), 20);
  const mk = ease(f, at(scene, 0, 0.7), 8);
  const l1 = ease(f, at(scene, 4, 0.0), 10);
  return (
    <>
      <Stage>
        <Board g={g} r={9} />
        {q.map((p, i) => <Ch key={i} a={p} b={q[(i + 1) % 4]} color={C.ink} w={4} p={Math.max(0, Math.min(1, draw * 4 - i))} />)}
        <Ch a={q[0]} b={q[2]} color={PURPLE} w={5} p={Math.min(1, draw * 2)} />
        <Ch a={q[1]} b={q[3]} color={GREEN} w={5} p={Math.max(0, Math.min(1, draw * 2 - 1))} />
        <Arc g={g} a={0} b={1} color={ORANGE} w={12} p={arcs} />
        <Arc g={g} a={3} b={6} color={ORANGE} w={12} p={arcs} />
        <Arc g={g} a={1} b={3} color={BLUE} w={8} o={0.35 * arcs} />
        <Arc g={g} a={6} b={8} color={BLUE} w={8} o={0.35 * arcs} />
        <RM at={X} a={q[0]} b={q[1]} o={mk} s={17} />
        {quad.map((k) => <Dot key={k} p={W(k)} color={C.ink} r={10} />)}
      </Stage>
      <Eq x={960} y={140} start={at(scene, 0, 0.35)} tex={'90^\\circ \\Rightarrow \\text{half the circle}'} size={56} out={at(scene, 4, 0.0)} />
      <Eq x={960} y={225} start={at(scene, 0, 0.7)} tex={'4 \\text{ of } 8 \\text{ steps}'} size={56} color={ORANGE} out={at(scene, 4, 0.0)} />
      <Eq x={960} y={330} start={at(scene, 1, 0.2)} tex={'(p, r):\\ (1,3)\\ (2,2)\\ (3,1)'} size={54} out={at(scene, 4, 0.0)} />
      <Eq x={960} y={415} start={at(scene, 1, 0.65)} tex={'\\text{same for } (q, s)'} size={52} out={at(scene, 4, 0.0)} />
      <Eq x={960} y={510} start={at(scene, 2, 0.2)} tex={'3 \\times 3 = 9'} size={58} out={at(scene, 4, 0.0)} />
      <Eq x={960} y={595} start={at(scene, 2, 0.6)} tex={'9 \\times 8 = 72'} size={58} out={at(scene, 4, 0.0)} />
      <Eq x={960} y={690} start={at(scene, 3, 0.4)} tex={'72 \\div 4 = 18'} size={66} color={C.green} out={at(scene, 4, 0.0)} />
      <Eq x={960} y={140} start={at(scene, 4, 0.2)} tex={'8 \\times (1 + 2) + 4 \\times 3'} size={54} />
      <Eq x={960} y={225} start={at(scene, 4, 0.45)} tex={'= 8 \\times 3 + 12 = 24 + 12 = 36'} size={54} />
      <Eq x={960} y={310} start={at(scene, 4, 0.7)} tex={'36 \\div 2 = 18'} size={60} color={C.green} />
      <Answer x={1700} y={560} value="18" start={at(scene, 3, 0.85)} chime={CHIME} />
      <Confetti x={1700} y={560} start={at(scene, 3, 0.9)} seed={9} />
      <div style={{ opacity: 0 * l1 }} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const glow = ease(f, at(scene, 0, 0.2), 14);
  return (
    <>
      <Stage>
        <Board g={G12} />
        <Arc g={G12} a={1} b={5} color={BLUE} w={8} o={0.3} />
        <Arc g={G12} a={10} b={12} color={BLUE} w={8} o={0.3} />
        <Arc g={G12} a={0} b={1} color={ORANGE} w={14} p={glow} />
        <Arc g={G12} a={5} b={10} color={ORANGE} w={14} p={glow} />
        <Hero />
        <RM at={P_HERO} a={hp(0)} b={hp(1)} s={18} />
        {H.map((k) => <Dot key={k} p={vp(G12, k)} color={C.ink} r={9} />)}
        {['A', 'B', 'C', 'D'].map((t, k) => <Lbl key={t} p={letterPos(k)} text={t} />)}
      </Stage>
      <Eq x={960} y={170} start={at(scene, 0, 0.3)} tex={'\\text{crossing angle}'} size={58} />
      <Eq x={960} y={255} start={at(scene, 0, 0.5)} tex={'= \\dfrac{1}{2}\\,(\\text{arc } AB + \\text{arc } CD)'} size={58} />
      <Note x={960} y={430} start={at(scene, 1, 0.2)} size={56} color={C.green}>
        Perpendicular ⇔ opposite gaps = half the circle
      </Note>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.3)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('How many?', G12, true, true),
  'sol1-gaps': SolGaps,
  'sol1-angle': SolAngle,
  'sol1-count': SolCount,
  'sol2-one': SolOne,
  'sol2-table': SolTable,
  traps: Traps,
  variant: Variant,
  try2: makePause('Octagon: how many?', G8, false, false),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the lopsided quad with perpendicular diagonals, no answer.
export const Thumb: React.FC = () => {
  const g: G = { cx: 330, cy: 330, R: 290, n: 12 };
  const q = H.map((k) => vp(g, k));
  const X = inter(q[0], q[2], q[1], q[3]);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span><span style={{ color: C.red }}>Not</span> Just</span>, 'Squares!']}>
      <svg viewBox="0 0 680 660" style={{ width: '100%', height: '100%' }}>
        <circle cx={g.cx} cy={g.cy} r={g.R} fill="none" stroke={GREY} strokeWidth={5} />
        {q.map((p, i) => <Ch key={i} a={p} b={q[(i + 1) % 4]} color={C.ink} w={9} />)}
        <Ch a={q[0]} b={q[2]} color={PURPLE} w={12} />
        <Ch a={q[1]} b={q[3]} color={GREEN} w={12} />
        <RM at={X} a={q[0]} b={q[1]} s={34} color={C.ink} />
        {q.map((p, i) => <Dot key={i} p={p} color={C.ink} r={14} />)}
      </svg>
    </ThumbFrame>
  );
};
