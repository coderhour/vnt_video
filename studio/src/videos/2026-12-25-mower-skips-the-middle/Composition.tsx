import { staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { interpolate } from 'remotion';

export const SLUG = '2026-12-25-mower-skips-the-middle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths coordinates, y up) ----------
const R = 6; // main diamond |x| + |y| <= 6
const LO = R / 4; // 3/2: where the skipped wedge meets the rim
const HI = (3 * R) / 4; // 9/2
const P = (p: Pt): Pt => [480 + 55 * p[0], 440 - 55 * p[1]];
const PS = (p: Pt): Pt => [480 + 55 * p[0], 480 - 55 * p[1]]; // solution scenes: figure 40 px lower, clear of the chapter pill
const Q = (p: Pt): Pt => [480 + 41 * p[0], 440 - 41 * p[1]]; // variant lawn, |x| + |y| <= 8
const O: Pt = [0, 0];
const diamond = (r: number): Pt[] => [[r, 0], [0, r], [-r, 0], [0, -r]];
const W1: Pt[] = [O, [HI, LO], [LO, HI]];
const W2: Pt[] = W1.map(([x, y]): Pt => [-x, -y]);
const PANEL = 930;
const GREEN_D = '#087a52';
const LAWN = C.primary;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const win = (f: number, a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b, 10));
const NEVER = 1e6;
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const cen = (pts: Pt[]): Pt => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];

// ---------- small drawing helpers ----------

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number }> = ({ p, text, color = C.ink, size = 48, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={9}>
      {text}
    </text>
  );

/** Maths overlay centred on a pixel point, with a soft halo. */
const TexAt: React.FC<{ p: Pt; tex: string; size?: number; color?: string; start?: number; opacity?: number }> = ({ p, tex, size = 48, color = C.ink, start = 0, opacity = 1 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * opacity;
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%,-50%)', whiteSpace: 'nowrap', opacity: o, background: 'rgba(246,247,251,0.88)', borderRadius: 14, padding: '2px 12px' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A maths line on the right panel. */
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, tex, start, x = PANEL, size = 54, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Seg: React.FC<{ a: Pt; b: Pt; p?: number; color: string; w?: number; opacity?: number; dash?: string }> = ({ a, b, p = 1, color, w = 8, opacity = 1, dash }) =>
  p <= 0 || opacity <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], p)} y2={lerp(a[1], b[1], p)} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={opacity} />;

const Dot: React.FC<{ p: Pt; color?: string; r?: number; opacity?: number }> = ({ p, color = C.violet, r = 14, opacity = 1 }) =>
  opacity <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={4} opacity={opacity} />;

const Tri: React.FC<{ p: Pt; ang: number; color: string }> = ({ p, ang, color }) => (
  <path d="M 0 0 L -22 -9 L -22 9 Z" fill={color} transform={`translate(${p[0]} ${p[1]}) rotate(${ang})`} />
);

/** Thin axes with small arrowheads, and the corner tick labels. */
const Axes: React.FC<{ m: (p: Pt) => Pt; r: number; ticks?: number; opacity?: number }> = ({ m, r, ticks = 1, opacity = 1 }) => {
  const e = r + 1.1;
  const [x0, y0] = m([-e, 0]);
  const [x1] = m([e, 0]);
  const [, ty] = m([0, e]);
  const [, by] = m([0, -e]);
  const o = m(O);
  return (
    <g opacity={opacity}>
      <line x1={x0} y1={y0} x2={x1} y2={y0} stroke={C.muted} strokeWidth={3} />
      <line x1={o[0]} y1={ty} x2={o[0]} y2={by} stroke={C.muted} strokeWidth={3} />
      <Tri p={[x1, y0]} ang={0} color={C.muted} />
      <Tri p={[o[0], ty]} ang={-90} color={C.muted} />
      <Lbl p={[...m([r, 0])].map((v, i) => v + (i ? 44 : 34)) as Pt} text={String(r)} color={C.muted} opacity={ticks} />
      <Lbl p={[...m([-r, 0])].map((v, i) => v + (i ? 44 : -34)) as Pt} text={`\u2212${r}`} color={C.muted} opacity={ticks} />
      <Lbl p={[...m([0, r])].map((v, i) => v + (i ? 0 : 44)) as Pt} text={String(r)} color={C.muted} opacity={ticks} />
      <Lbl p={[...m([0, -r])].map((v, i) => v + (i ? 0 : 58)) as Pt} text={`\u2212${r}`} color={C.muted} opacity={ticks} />
    </g>
  );
};

const Lawn: React.FC<{ m: (p: Pt) => Pt; r: number; fill?: number; progress?: number; width?: number; color?: string }> = ({ m, r, fill = 0.2, progress = 1, width = 7, color = GREEN_D }) => (
  <Poly pts={diamond(r).map(m)} color={color} fill={LAWN} fillOpacity={fill} width={width} progress={progress} />
);

const Mower: React.FC<{ p: Pt; ang: number }> = ({ p, ang }) => (
  <g transform={`translate(${p[0]} ${p[1]}) rotate(${ang})`}>
    <rect x={-36} y={-24} width={72} height={48} rx={14} fill="#fff" stroke={GREEN_D} strokeWidth={6} />
    <rect x={-26} y={-30} width={22} height={10} rx={4} fill={C.ink} />
    <rect x={-26} y={20} width={22} height={10} rx={4} fill={C.ink} />
    <rect x={10} y={-30} width={22} height={10} rx={4} fill={C.ink} />
    <rect x={10} y={20} width={22} height={10} rx={4} fill={C.ink} />
    <circle cx={14} cy={0} r={8} fill={LAWN} />
  </g>
);

const CHOICES = ['18', '27', '36', '48', '54'];

const Chips: React.FC<{ x: number; y: number; start: (i: number) => number; lit?: number; size?: number }> = ({ x, y, start, lit = NEVER, size = 44 }) => {
  const f = useCurrentFrame();
  const l = ease(f, lit, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {CHOICES.map((c, i) => {
        const on = i === 4 ? l : 0;
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), background: on > 0.5 ? C.green : C.card, color: on > 0.5 ? '#fff' : C.ink, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: on > 0.5 ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const Prompt: React.FC<{ x: number; y: number; w: number; size: number; m1?: number; m2?: number }> = ({ x, y, w, size, m1 = NEVER, m2 = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '28px 36px', fontSize: size, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      What is the area of the region of points <Tex tex="(x, y)" size={size} /> with{' '}
      <Mark on={m1}><span style={{ whiteSpace: 'nowrap' }}><Tex tex="|x| + |y| \le 6" size={size} /></span></Mark> and{' '}
      <Mark on={m2}><span style={{ whiteSpace: 'nowrap' }}><Tex tex="|x| + |y| \le 2|x - y|" size={size} /></span></Mark>?
    </div>
  );
};

/** x-ruler along the x-axis from 0 to 6, with the skipped piece 3/2 … 9/2 glowing. */
const Ruler: React.FC<{ opacity: number; glow: number; m?: (p: Pt) => Pt }> = ({ opacity, glow, m: P = ((p: Pt) => [480 + 55 * p[0], 440 - 55 * p[1]] as Pt) }) => {
  if (opacity <= 0) return null;
  const [ax, ay] = P(O);
  return (
    <g opacity={opacity}>
      <Seg a={P(O)} b={P([R, 0])} color={C.muted} w={10} />
      <Seg a={P([LO, 0])} b={P([HI, 0])} color={C.amber} w={18} opacity={glow} />
      <Seg a={P([LO, HI])} b={P([LO, 0])} color={C.muted} w={4} dash="10 8" />
      <Seg a={P([HI, LO])} b={P([HI, 0])} color={C.muted} w={4} dash="10 8" />
      {[O, [LO, 0], [HI, 0], [R, 0]].map((p, i) => <circle key={i} cx={P(p as Pt)[0]} cy={ay} r={8} fill={C.ink} />)}
      <circle cx={ax} cy={ay} r={8} fill={C.ink} />
    </g>
  );
};
const RulerLabels: React.FC<{ start: number; opacity?: number; dy?: number }> = ({ start, opacity = 1, dy = 0 }) => (
  <>
    <TexAt p={[P(O)[0], 440 + 50 + dy]} tex="0" start={start} opacity={opacity} />
    <TexAt p={[P([LO, 0])[0], 440 + 56 + dy]} tex="\dfrac32" start={start} opacity={opacity} />
    <TexAt p={[P([HI, 0])[0], 440 + 56 + dy]} tex="\dfrac92" start={start} opacity={opacity} />
    <TexAt p={[P([R, 0])[0] + 14, 440 + 50 + dy]} tex="6" start={start} opacity={opacity} />
  </>
);

const Wedge: React.FC<{ pts: Pt[]; m?: (p: Pt) => Pt; fill?: number; width?: number; opacity?: number; progress?: number; dashed?: boolean }> = ({ pts, m = P, fill = 0.3, width = 6, opacity = 1, progress = 1, dashed }) => (
  <Poly pts={pts.map(m)} color={C.red} fill={C.red} fillOpacity={fill} width={width} opacity={opacity} progress={progress} dashed={dashed} />
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stop = at(scene, 1, 0);
  const th = 0.045 * Math.min(f, stop);
  const c: Pt = [-1.8, 1.8];
  const pos: Pt = [c[0] + 1.2 * Math.cos(th), c[1] + 1.2 * Math.sin(th)];
  const ang = (Math.atan2(-Math.cos(th), -Math.sin(th)) * 180) / Math.PI;
  const q = pop(f, at(scene, 1, 0.05), fps);
  return (
    <>
      <Stage>
        <Lawn m={P} r={R} fill={0.2} progress={ease(f, 0, 14)} />
        <Mower p={P(pos)} ang={ang} />
        <g transform={`translate(${P(O)[0]} ${P(O)[1]}) scale(${q})`}>
          <Lbl p={[0, 0]} text="?" color={C.violet} size={150} opacity={q > 0 ? 1 : 0} />
        </g>
      </Stage>
      <Text x={PANEL} y={380} w={900} size={84} weight={900} style={fadeUp(f, at(scene, 1, 0.1))}>
        How much gets <span style={{ color: C.primary }}>mowed</span>?
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Axes m={P} r={R} opacity={ease(f, 4, 14)} />
        <Lawn m={P} r={R} fill={0.2} />
        <Poly pts={diamond(R).map(P)} color={C.violet} width={11} progress={ease(f, at(scene, 1, 0.15), 40)} />
        <Lbl p={P(O)} text="?" color={C.violet} size={150} opacity={0.9} />
      </Stage>
      <Prompt x={PANEL} y={110} w={900} size={46} m1={at(scene, 1, 0.1)} m2={at(scene, 2, 0.2)} />
      <Chips x={PANEL} y={400} start={(i) => 6 + i * 3} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = ease(f, 6, 14);
  const pt: Pt = [2, 3];
  return (
    <>
      <Stage>
        <Axes m={P} r={R} />
        <Lawn m={P} r={R} fill={0.2} />
        <Seg a={P(O)} b={P([pt[0], 0])} p={ease(f, 10, 18)} color={C.violet} w={9} />
        <Seg a={P([pt[0], 0])} b={P(pt)} p={ease(f, at(scene, 0, 0.35), 18)} color={C.blue} w={9} />
        <Dot p={P(pt)} opacity={a} />
        <Lbl p={[P([1, 0])[0], 440 + 46]} text="|x| = 2" color={C.violet} opacity={ease(f, 20, 10)} />
        <Lbl p={[P([2, 0])[0] + 130, P([2, 1.5])[1]]} text="|y| = 3" color={C.blue} opacity={ease(f, at(scene, 0, 0.5), 10)} />
      </Stage>
      <Eq y={150} start={at(scene, 0, 0.55)} tex="\text{across} + \text{up} = |x| + |y|" size={52} />
      <div style={{ position: 'absolute', left: PANEL, top: 300, width: 860, background: C.card, borderRadius: 24, padding: '22px 34px', boxShadow: '0 6px 22px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 1, 0.05)) }}>
        <Tex tex="|x| + |y| \le 6" size={54} />
        <div style={{ fontSize: 46, fontWeight: 800, color: C.primary }}>draws the lawn</div>
      </div>
      <div style={{ position: 'absolute', left: PANEL, top: 520, width: 860, background: C.card, borderRadius: 24, padding: '22px 34px', boxShadow: '0 6px 22px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 1, 0.5)) }}>
        <Tex tex="|x| + |y| \le 2|x - y|" size={54} />
        <div style={{ fontSize: 46, fontWeight: 800, color: C.red }}>which spots to skip?</div>
      </div>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Axes m={P} r={R} />
        <Lawn m={P} r={R} fill={0.2} />
        <Lbl p={P(O)} text="?" color={C.violet} size={150} opacity={0.9} />
      </Stage>
      <Prompt x={PANEL} y={100} w={900} size={34} />
      <Chips x={PANEL} y={270} start={() => 0} size={36} />
      <Countdown scene={scene} seconds={5} x={1380} y={600} tick={TICK} />
    </>
  );
};

const Sol1Lawn: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tr: Pt[] = [O, [R, 0], [0, R]];
  const glow = ease(f, 4, 14) * (1 - ease(f, at(scene, 1, 0.1), 14)) * 0.9 + 0.1;
  const sides: [Pt, Pt, number][] = [
    [[R, 0], [0, R], at(scene, 1, 0.45)],
    [[0, R], [-R, 0], at(scene, 2, 0.1)],
    [[-R, 0], [0, -R], at(scene, 2, 0.4)],
    [[0, -R], [R, 0], at(scene, 2, 0.7)],
  ];
  const fillTri = ease(f, at(scene, 3, 0.05), 16);
  const q18 = ease(f, at(scene, 4, 0.05), 14);
  return (
    <>
      <Stage>
        <Axes m={PS} r={R} />
        <Poly pts={[[0, 0], [R + 1, 0], [R + 1, R + 1], [0, R + 1]].map((p) => PS(p as Pt))} color={LAWN} fill={LAWN} fillOpacity={0.2 * glow} width={1} opacity={1 - ease(f, at(scene, 1, 0.1), 14)} />
        <Poly pts={diamond(R).map(PS)} color={LAWN} fill={LAWN} fillOpacity={0.18} width={1} opacity={ease(f, at(scene, 2, 0.9), 16)} />
        <Poly pts={tr.map(PS)} color={LAWN} fill={LAWN} fillOpacity={0.32} width={1} opacity={fillTri} />
        {sides.map(([a, b, s], i) => <Seg key={i} a={PS(a)} b={PS(b)} p={ease(f, s, 22)} color={GREEN_D} w={9} />)}
        <Lbl p={[PS([3, 0])[0], 480 + 46]} text="6" color={C.violet} opacity={fillTri} />
        <Lbl p={[480 - 34, PS([0, 3])[1]]} text="6" color={C.violet} opacity={fillTri} />
        {[[2, 2], [-2, 2], [-2, -2], [2, -2]].map((p, i) => <Lbl key={i} p={PS(p as Pt)} text="18" color={GREEN_D} size={56} opacity={q18} />)}
      </Stage>
      <TexAt p={[1300, 240]} tex="x + y = 6" size={64} color={GREEN_D} start={at(scene, 1, 0.4)} />
      <Eq y={380} start={at(scene, 3, 0.4)} tex="\dfrac12 \cdot 6 \cdot 6 = \dfrac12 \cdot 36 = 18" />
      <Eq y={545} start={at(scene, 4, 0.35)} color={C.green} tex="4 \cdot 18 = 72" size={62} />
    </>
  );
};

const Sol1Easy: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tl: Pt[] = [O, [-R, 0], [0, R]];
  const br: Pt[] = [O, [R, 0], [0, -R]];
  const NX = (v: number) => 1400 + 90 * v;
  const NY = 475;
  const l3 = ease(f, at(scene, 3, 0.05), 14) * (1 - ease(f, at(scene, 4, 0.05), 12));
  const ok = ease(f, at(scene, 4, 0.1), 16);
  const g = ease(f, 4, 14) * (1 - ease(f, at(scene, 4, 0.1), 14)) * 0.5;
  return (
    <>
      <Stage>
        <Axes m={PS} r={R} />
        <Lawn m={PS} r={R} fill={0.2} />
        <Poly pts={tl.map(PS)} color={LAWN} fill={LAWN} fillOpacity={0.35} width={1} opacity={g + ok * 0.55 > 0 ? Math.max(g, ok) : 0} />
        <Poly pts={br.map(PS)} color={LAWN} fill={LAWN} fillOpacity={0.35} width={1} opacity={ok} />
        <Dot p={PS([-2, 3])} opacity={ease(f, at(scene, 1, 0.3), 10)} />
        <Lbl p={PS([-1, 1.2])} text="✓" color={C.green} size={90} opacity={ok} />
        <Lbl p={PS([1, -1.2])} text="✓" color={C.green} size={90} opacity={ok} />
      </Stage>
      <Eq y={110} start={at(scene, 0, 0.5)} tex="x < 0,\; y > 0" size={56} color={C.violet} />
      <Eq y={190} start={at(scene, 1, 0.5)} tex="|x| + |y| = 2 + 3 = 5" />
      <Eq y={270} start={at(scene, 2, 0.5)} tex="|x - y| = |{-2} - 3| = 5" />
      <div style={{ opacity: ease(f, at(scene, 2, 0.15), 12) }}>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <line x1={NX(-3)} y1={NY} x2={NX(4)} y2={NY} stroke={C.ink} strokeWidth={5} />
          {[-2, 0, 3].map((v) => <circle key={v} cx={NX(v)} cy={NY} r={10} fill={C.ink} />)}
          <path d={`M ${NX(-2)} ${NY - 28} L ${NX(-2)} ${NY - 56} L ${NX(3)} ${NY - 56} L ${NX(3)} ${NY - 28}`} stroke={C.amber} strokeWidth={7} fill="none" strokeLinejoin="round" opacity={ease(f, at(scene, 2, 0.5), 12)} />
          <Lbl p={[NX(0.5), NY - 90]} text="gap 5" color={C.amber} opacity={ease(f, at(scene, 2, 0.5), 12)} />
          <path d={`M ${NX(-2)} ${NY + 90} L ${NX(-2)} ${NY + 114} L ${NX(0)} ${NY + 114} L ${NX(0)} ${NY + 90}`} stroke={C.violet} strokeWidth={7} fill="none" opacity={l3} />
          <path d={`M ${NX(0)} ${NY + 90} L ${NX(0)} ${NY + 114} L ${NX(3)} ${NY + 114} L ${NX(3)} ${NY + 90}`} stroke={C.blue} strokeWidth={7} fill="none" opacity={l3} />
          <Lbl p={[NX(-1), NY + 150]} text="2" color={C.violet} opacity={l3} />
          <Lbl p={[NX(1.5), NY + 150]} text="3" color={C.blue} opacity={l3} />
        </svg>
      </div>
      <TexAt p={[NX(-2), NY + 52]} tex="-2" size={48} start={at(scene, 2, 0.2)} />
      <TexAt p={[NX(0), NY + 52]} tex="0" size={48} start={at(scene, 2, 0.2)} />
      <TexAt p={[NX(3), NY + 52]} tex="3" size={48} start={at(scene, 2, 0.2)} />
      <TexAt p={[1400, 700]} tex="\text{opposite signs: } |x - y| = |x| + |y|" size={48} start={at(scene, 3, 0.3)} opacity={1 - ease(f, at(scene, 4, 0.05), 10)} />
      <Eq y={400} start={at(scene, 4, 0.1)} tex="\text{sum} \le 2 \cdot \text{sum} \;\checkmark" size={54} color={C.green} />
      <Eq y={490} start={at(scene, 4, 0.35)} tex="5 \le 2 \cdot 5" size={50} />
      <Text x={PANEL} y={600} w={900} size={46} weight={800} color={C.ink} style={fadeUp(f, at(scene, 4, 0.55))}>
        bottom right: x &gt; 0, y &lt; 0, same reason
      </Text>
    </>
  );
};

const Sol1Cut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tr: Pt[] = [O, [R, 0], [0, R]];
  const half: Pt[] = [O, [R, 0], [R / 2, R / 2]];
  const A = 1 - ease(f, at(scene, 1, 0.05), 12);
  const lineA = ease(f, at(scene, 3, 0.15), 24);
  const lineB = ease(f, at(scene, 4, 0.55), 24);
  return (
    <>
      <Stage>
        <Axes m={PS} r={R} />
        <Lawn m={PS} r={R} fill={0.2} />
        <Poly pts={tr.map(PS)} color={LAWN} fill={LAWN} fillOpacity={0.3} width={1} opacity={ease(f, 4, 14)} />
        <Poly pts={half.map(PS)} color={C.violet} fill={C.violet} fillOpacity={0.22} width={1} opacity={ease(f, at(scene, 1, 0.1), 14)} />
        <Seg a={PS(O)} b={PS([R / 2, R / 2])} p={ease(f, at(scene, 0, 0.1), 16)} color={C.muted} w={5} dash="14 10" />
        <Dot p={PS([2, 2])} opacity={ease(f, at(scene, 0, 0.45), 10)} />
        <Seg a={PS(O)} b={PS([HI, LO])} p={lineA} color={C.violet} w={9} />
        <Seg a={PS(O)} b={PS([LO, HI])} p={lineB} color={C.violet} w={9} />
        <Dot p={PS([HI, LO])} color={C.red} opacity={ease(f, at(scene, 4, 0.2), 10)} />
        <Dot p={PS([LO, HI])} color={C.red} opacity={ease(f, at(scene, 4, 0.7), 10)} />
      </Stage>
      <TexAt p={[640, 445]} tex="y = x" size={48} color={C.muted} start={at(scene, 0, 0.3)} opacity={1 - ease(f, at(scene, 3, 0.05), 10)} />
      <Eq y={130} start={at(scene, 0, 0.4)} tex="2 + 2 \le 2 \cdot |2 - 2|" size={50} opacity={A} />
      <Eq y={210} start={at(scene, 0, 0.75)} tex="4 \le 0 \;\; {\color{#ef4343}\times}" size={54} color={C.red} opacity={A} />
      <Eq y={130} start={at(scene, 1, 0.3)} tex="x + y \le 2(x - y) = 2x - 2y" size={50} />
      <Eq y={215} start={at(scene, 2, 0.2)} tex="x + 3y \le 2x" size={52} />
      <Eq y={300} start={at(scene, 2, 0.65)} tex="3y \le x" size={58} color={C.violet} />
      <Eq y={400} start={at(scene, 3, 0.3)} tex="x = 3y, \quad x + y = 6" size={52} />
      <Eq y={485} start={at(scene, 3, 0.65)} tex="4y = 6, \quad y = \dfrac32" size={52} />
      <Eq y={630} start={at(scene, 4, 0.1)} tex="x = \dfrac92" size={56} />
      <TexAt p={[770, 432]} tex="(4.5, 1.5)" size={48} color={C.red} start={at(scene, 4, 0.3)} />
      <TexAt p={[700, 190]} tex="(1.5, 4.5)" size={48} color={C.red} start={at(scene, 4, 0.8)} />
      <TexAt p={[1400, 700]} tex="\text{mirror: } y = 3x" size={50} color={C.violet} start={at(scene, 4, 0.5)} />
    </>
  );
};

const Sol1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rot = ease(f, at(scene, 3, 0.1), 45);
  const [ox, oy] = PS(O);
  const end = at(scene, 4, 0.93);
  const rulerOn = ease(f, at(scene, 1, 0.05), 12);
  const glow = ease(f, at(scene, 1, 0.55), 14);
  return (
    <>
      <Stage>
        <Axes m={PS} r={R} ticks={0} />
        <Lawn m={PS} r={R} fill={0.2} />
        <Wedge m={PS} pts={W1} fill={0.55} width={7} progress={ease(f, 2, 14)} opacity={1 - 0.6 * rot} />
        <Wedge m={PS} pts={W2} fill={0.55} width={7} dashed progress={ease(f, at(scene, 3, 0), 10)} opacity={ease(f, at(scene, 3, 0), 10) * (rot < 1 ? 0.4 : 1)} />
        <g transform={`rotate(${180 * rot} ${ox} ${oy})`} opacity={ease(f, at(scene, 3, 0.05), 6) * (1 - ease(f, at(scene, 3, 0.9), 4))}>
          <Wedge m={PS} pts={W1} fill={0.55} width={7} />
        </g>
        <Ruler opacity={rulerOn} glow={glow} m={PS} />
        <Seg a={PS(O)} b={PS([R / 2, R / 2])} p={ease(f, at(scene, 2, 0.4), 18)} color={C.violet} w={6} dash="12 9" />
        <Dot p={PS([R / 2, R / 2])} opacity={ease(f, at(scene, 2, 0.5), 10)} r={10} />
        <Lbl p={PS(cen(W1))} text="9" color={C.red} size={60} opacity={ease(f, at(scene, 2, 0.95), 10)} />
        <Lbl p={PS(cen(W2))} text="9" color={C.red} size={60} opacity={ease(f, at(scene, 3, 0.7), 10)} />
      </Stage>
      <RulerLabels start={at(scene, 1, 0.05)} dy={40} />
      <Eq y={95} start={at(scene, 2, 0.05)} tex="\dfrac{\frac92 - \frac32}{6} = \dfrac36 = \dfrac12" size={56} />
      <Eq y={280} start={at(scene, 2, 0.65)} tex="\dfrac12 \cdot 18 = 9" size={56} color={C.red} />
      <Eq y={430} start={at(scene, 3, 0.55)} tex="(x, y) \to (-x, -y)" size={52} color={C.violet} />
      <Eq y={510} start={at(scene, 4, 0.05)} tex="9 + 9 = 18" size={56} color={C.red} />
      <Eq y={595} start={at(scene, 4, 0.3)} tex="72 - 18 =" size={58} />
      <Eq y={595} x={1270} start={end - 6} tex="54" size={62} color={C.green} />
      <Chips x={PANEL} y={700} start={() => 0} lit={end} />
      <Answer x={1700} y={330} value="E" start={end} chime={CHIME} />
      <Confetti x={1700} y={330} start={end} seed={5} />
    </>
  );
};

const Sol2Rays: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slide = interpolate(f, [at(scene, 2, 0.25), at(scene, 2, 0.9)], [0.35, 1], clamp);
  const e2 = ease(f, at(scene, 2, 0.1), 12);
  const rim = ease(f, at(scene, 3, 0.1), 20);
  const ray: Pt = [2, 4];
  const dot2: Pt = [lerp(0, ray[0], slide), lerp(0, ray[1], slide)];
  const dot3: Pt = [lerp(0, R, slide), 0];
  const amber = (s: string) => `{\\color{#f59f0a}${s}}`;
  return (
    <>
      <Stage>
        <Axes m={PS} r={R} />
        <Lawn m={PS} r={R} fill={0.2 * (1 - 0.8 * rim)} width={7 + 7 * rim} />
        <Seg a={PS(O)} b={PS(ray)} color={C.muted} w={5} dash="12 9" opacity={ease(f, 8, 12) * (1 - e2)} />
        <Seg a={PS(O)} b={PS(ray)} color={C.red} w={11} opacity={e2} />
        <Seg a={PS(O)} b={PS([R, 0])} color={C.green} w={11} opacity={e2} />
        <Dot p={PS([1, 2])} opacity={ease(f, 8, 10) * (1 - e2)} />
        <Dot p={PS(ray)} opacity={ease(f, at(scene, 0, 0.6), 10) * (1 - e2)} />
        <Dot p={PS(dot2)} color={C.red} opacity={e2} />
        <Dot p={PS(dot3)} color={C.green} opacity={e2} />
        <Dot p={PS([1, 0])} opacity={ease(f, at(scene, 1, 0.55), 10) * (1 - e2)} />
        <Dot p={PS([2, 0])} opacity={ease(f, at(scene, 1, 0.55), 10) * (1 - e2)} />
        <Lbl p={PS([-0.7, 2.3])} text="(1, 2)" color={C.violet} size={48} opacity={ease(f, 10, 10) * (1 - e2)} />
        <Lbl p={PS([3.5, 4.3])} text="(2, 4)" color={C.violet} size={48} opacity={ease(f, at(scene, 0, 0.6), 10) * (1 - e2)} />
      </Stage>
      <Eq y={115} start={at(scene, 1, 0.1)} tex="(1,2):\; 3 \le 2 \cdot 1 \;\; {\color{#ef4343}\times}" size={48} />
      <Eq y={190} start={at(scene, 1, 0.3)} tex="(2,4):\; 6 \le 2 \cdot 2 \;\; {\color{#ef4343}\times}" size={48} />
      <Eq y={275} start={at(scene, 1, 0.55)} tex="(1,0):\; 1 \le 2 \cdot 1 \;\; {\color{#21c45d}\checkmark}" size={48} />
      <Eq y={350} start={at(scene, 1, 0.7)} tex="(2,0):\; 2 \le 2 \cdot 2 \;\; {\color{#21c45d}\checkmark}" size={48} />
      <Eq y={450} start={at(scene, 1, 0.85)} tex={`${amber('2')}|x| + ${amber('2')}|y| \\le 2 \\cdot ${amber('2')}|x - y|`} size={52} />
      <Text x={PANEL} y={560} w={900} size={46} weight={800} color={C.violet} style={fadeUp(f, at(scene, 2, 0.5))}>
        one ray: all skipped, or all kept
      </Text>
      <Text x={PANEL} y={650} w={900} size={46} weight={800} color={C.primary} style={fadeUp(f, at(scene, 3, 0.3))}>
        so just check the rim
      </Text>
    </>
  );
};

/** Position on the top right side for 0 ≤ t ≤ 1, from (6,0) to (0,6). */
const trSide = (t: number): Pt => [R - R * t, R * t];

const Sol2Walk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [at(scene, 1, 0.1), at(scene, 1, 0.95)], [0, 1], clamp);
  const v = R - 2 * R * t;
  const n = Math.round(v);
  const NX = (u: number) => 1400 + 70 * u;
  const red2 = ease(f, at(scene, 2, 0.35), 14);
  const red3 = ease(f, at(scene, 3, 0.2), 14);
  const grn = ease(f, at(scene, 4, 0.1), 14);
  const b = [trSide(0.25), trSide(0.75)];
  const sl = ease(f, at(scene, 1, 0), 12);
  return (
    <>
      <Stage>
        <Axes m={PS} r={R} />
        <Lawn m={PS} r={R} fill={0.08} width={7} />
        <Seg a={PS(b[0])} b={PS(b[1])} color={C.red} w={16} opacity={red2} />
        <Seg a={PS(W2[1])} b={PS(W2[2])} color={C.red} w={16} opacity={red3} />
        <Seg a={PS([0, R])} b={PS([-R, 0])} color={C.green} w={16} opacity={grn} />
        <Seg a={PS([0, -R])} b={PS([R, 0])} color={C.green} w={16} opacity={grn} />
        <Dot p={PS(trSide(t))} opacity={sl * (1 - ease(f, at(scene, 2, 0.9), 10))} />
        <g opacity={sl}>
          <line x1={NX(-6)} y1={480} x2={NX(6)} y2={480} stroke={C.ink} strokeWidth={5} />
          {[-6, -3, 0, 3, 6].map((u) => <circle key={u} cx={NX(u)} cy={480} r={9} fill={C.ink} />)}
          <Seg a={[NX(3), 480]} b={[NX(-3), 480]} color={C.red} w={16} opacity={red2} />
          <circle cx={NX(v)} cy={480} r={16} fill={C.violet} stroke="#fff" strokeWidth={4} />
        </g>
      </Stage>
      <div style={{ opacity: sl }}>
        {[-6, -3, 0, 3, 6].map((u) => <TexAt key={u} p={[NX(u), 545]} tex={u < 0 ? `-${-u}` : String(u)} size={48} />)}
      </div>
      <Eq y={115} start={at(scene, 0, 0.1)} tex="6 \le 2|x - y|" size={56} />
      <Eq y={205} start={at(scene, 0, 0.6)} tex="|x - y| \ge 3" size={58} color={C.violet} />
      <Eq y={330} start={at(scene, 1, 0.05)} tex={`x - y = ${n < 0 ? '-' : ''}${Math.abs(n)}`} size={58} color={C.violet} />
      <Eq y={620} start={at(scene, 2, 0.65)} tex="\dfrac{6}{12} = \dfrac12 \text{ of this side}" size={52} color={C.red} />
      <TexAt p={[250, 245]} tex="x - y = -6" size={48} color={C.green} start={at(scene, 4, 0.5)} />
      <TexAt p={[715, 712]} tex="x - y = 6" size={48} color={C.green} start={at(scene, 4, 0.7)} />
    </>
  );
};

const Sol2Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = ease(f, at(scene, 0, 0.15), 30);
  const w1 = ease(f, at(scene, 1, 0.5), 18);
  const end = at(scene, 2, 0.93);
  const rimRed = [trSide(0.25), trSide(0.75)];
  const mids: Pt[] = [[R / 2, R / 2], [-R / 2, R / 2], [-R / 2, -R / 2], [R / 2, -R / 2]];
  const h = ease(f, at(scene, 1, 0.1), 20);
  return (
    <>
      <Stage>
        <Axes m={PS} r={R} />
        <Lawn m={PS} r={R} fill={0.12} />
        <Wedge m={PS} pts={W1} fill={0.4} width={6} opacity={w1} />
        <Wedge m={PS} pts={W2} fill={0.4} width={6} opacity={w1} />
        <Seg a={PS(rimRed[0])} b={PS(rimRed[1])} color={C.red} w={14} />
        <Seg a={PS(W2[1])} b={PS(W2[2])} color={C.red} w={14} />
        <Seg a={PS([0, R])} b={PS([-R, 0])} color={C.green} w={14} />
        <Seg a={PS([0, -R])} b={PS([R, 0])} color={C.green} w={14} />
        {mids.map((m, i) => <Seg key={i} a={PS(O)} b={PS(m)} p={h} color={C.violet} w={5} dash="12 9" />)}
        {rimRed.length && <Seg a={PS(rimRed[0])} b={PS(O)} p={w1} color={C.red} w={6} />}
        {rimRed.length && <Seg a={PS(rimRed[1])} b={PS(O)} p={w1} color={C.red} w={6} />}
      </Stage>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={960 + 150 * i} y={190} width={140} height={44} rx={8} fill={i ? C.green : C.red} opacity={i ? ease(f, at(scene, 0, 0.6), 12) : ease(f, at(scene, 0, 0.55), 10) * 0.35} />
        ))}
        {[0, 1].map((i) => (
          <rect key={i} x={lerp(i ? PS(W2[1])[0] - 40 : PS(mid(rimRed[0], rimRed[1]))[0] - 35, 960 + 70 * i, e)} y={lerp(i ? PS(mid(W2[1], W2[2]))[1] - 20 : PS(mid(rimRed[0], rimRed[1]))[1] - 20, 190, e)} width={70} height={44} rx={8} fill={C.red} opacity={ease(f, at(scene, 0, 0.1), 8)} />
        ))}
      </svg>
      <Eq y={270} start={at(scene, 0, 0.8)} tex="\dfrac12 + \dfrac12 = 1 \text{ side of } 4" size={54} />
      <Eq y={450} start={at(scene, 2, 0.1)} tex="\dfrac34 \cdot 72 =" size={64} color={C.green} />
      <Eq y={450} x={1330} start={end - 6} tex="54" size={64} color={C.green} />
      <div style={{ position: 'absolute', left: PANEL, top: 620, width: 880, background: C.card, borderRadius: 24, padding: '20px 32px', fontSize: 44, fontWeight: 800, color: C.violet, boxShadow: '0 6px 22px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 3, 0.35)) }}>
        Same rule after stretching? Check only the rim.
      </div>
      <Answer x={1700} y={420} value="54" start={end} chime={CHIME} />
      <Confetti x={1700} y={420} start={end} seed={9} />
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [a, b1, b2, c, d, e] = [at(scene, 0), at(scene, 1), at(scene, 2), at(scene, 3), at(scene, 4), NEVER];
  const A = win(f, a, b1);
  const B = win(f, b1, c);
  const Cc = win(f, c, d);
  const D = win(f, d, e);
  const fadeUpper = ease(f, b2, 16) * B;
  const upper: Pt[] = [[R / 2, R / 2], [0, R], [-R, 0], [-R / 2, -R / 2]];
  const wedgeOp = Math.max(A, Cc, D, B);
  const pill = (col: string, txt: string, o: number) => <Pill x={PANEL} y={110} color={col} style={{ opacity: o, fontSize: 44 }}>{txt}</Pill>;
  const quarters = Cc * (1 - ease(f, at(scene, 3, 0.6), 14));
  const [tr, bl]: Pt[][] = [[O, [R, 0], [0, R]], [O, [-R, 0], [0, -R]]];
  return (
    <>
      <Stage>
        <Axes m={P} r={R} ticks={D > 0 ? 0 : 1} />
        <Lawn m={P} r={R} fill={0.2} />
        <Wedge pts={W1} fill={0.3 + 0.3 * A} opacity={wedgeOp} />
        <Wedge pts={W2} fill={0.3 + 0.3 * A} opacity={wedgeOp} />
        <Poly pts={upper.map(P)} color={C.bg} fill={C.bg} fillOpacity={0.88} width={1} opacity={fadeUpper} />
        <Seg a={P([-R / 2 - 0.9, -R / 2 - 0.9])} b={P([R / 2 + 0.9, R / 2 + 0.9])} color={C.muted} w={5} dash="14 10" opacity={ease(f, b1, 12) * B} />
        <Poly pts={tr.map(P)} color={C.red} fill={C.red} fillOpacity={0.4} width={1} opacity={quarters} />
        <Poly pts={bl.map(P)} color={C.red} fill={C.red} fillOpacity={0.4} width={1} opacity={quarters} />
        <Ruler opacity={ease(f, at(scene, 4, 0.55), 12) * D} glow={ease(f, at(scene, 4, 0.75), 12)} />
      </Stage>
      {D > 0 && <RulerLabels start={at(scene, 4, 0.55)} opacity={D} />}
      {/* A */}
      {pill(C.red, 'A  18', A)}
      <Eq y={220} start={at(scene, 0, 0.3)} tex="9 + 9 = 18" size={62} opacity={A} />
      <Text x={PANEL} y={330} w={900} size={48} weight={800} color={C.red} style={{ ...fadeUp(f, at(scene, 0, 0.55)), opacity: ease(f, at(scene, 0, 0.55), 12) * A }}>
        skipped, not mowed
      </Text>
      {/* B */}
      {pill(C.red, 'B  27', B)}
      <Eq y={220} start={at(scene, 1, 0.5)} tex="|x| + |y| \le 2{\color{#ef4343}(}x - y{\color{#ef4343})}" size={52} opacity={B} />
      <Text x={PANEL} y={310} w={900} size={44} weight={800} color={C.red} style={{ ...fadeUp(f, at(scene, 1, 0.7)), opacity: ease(f, at(scene, 1, 0.7), 12) * B }}>
        no bars: everything above y = x fails
      </Text>
      <Eq y={390} start={at(scene, 2, 0.35)} tex="18 + \dfrac92 + \dfrac92 = 27" size={52} opacity={B} />
      <Eq y={520} start={at(scene, 2, 0.7)} tex="54 \div 2 = 27" size={58} color={C.red} opacity={B} />
      {/* C */}
      {pill(C.red, 'C  36', Cc)}
      <Eq y={220} start={at(scene, 3, 0.2)} tex="72 - 18 - 18 = 36" size={58} opacity={Cc} />
      <Text x={PANEL} y={320} w={900} size={46} weight={800} color={C.red} style={{ ...fadeUp(f, at(scene, 3, 0.6)), opacity: ease(f, at(scene, 3, 0.6), 12) * Cc }}>
        each quarter loses only a wedge: half
      </Text>
      {/* D */}
      {pill(C.red, 'D  48', D)}
      <Eq y={220} start={at(scene, 4, 0.1)} tex="72 - \dfrac13 \cdot 72 = 72 - 24 = 48" size={52} opacity={D} />
      <Eq y={400} start={at(scene, 4, 0.45)} tex="{\color{#ef4343}\dfrac13 ?} \quad \text{vs} \quad \dfrac14" size={60} opacity={D} />
      <Text x={PANEL} y={640} w={900} size={40} weight={800} color={C.muted} style={{ opacity: ease(f, at(scene, 4, 0.7), 12) * D }}>
        measure it along the ruler
      </Text>
    </>
  );
};

const VCard: React.FC<{ y0: number; size: number; plus: boolean; step: number }> = ({ y0, size, plus, step }) => {
  const f = useCurrentFrame();
  void f;
  return (
    <>
      <Eq y={y0} start={0} tex="|x| + |y| \le 8" size={size} />
      <Eq y={y0 + step} start={4} tex={`\\text{and}\\;\\; |x| + |y| \\le 4|x ${plus ? '{\\color{#7b61ff}\\boldsymbol{+}}' : '+'} y|`} size={size} />
      <Eq y={y0 + 2 * step} start={8} tex="\text{Area} = \;?" size={size} color={C.violet} />
    </>
  );
};

const VFig: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => (
  <>
    <Axes m={Q} r={8} opacity={opacity} />
    <Lawn m={Q} r={8} fill={0.2 * opacity} />
  </>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const plus = f >= at(scene, 1, 0.1);
  return (
    <>
      <Stage>
        <VFig />
        <Lbl p={Q(O)} text="?" color={C.violet} size={140} opacity={0.9} />
      </Stage>
      <VCard y0={170} size={58} plus={plus} step={110} />
      <Pill x={PANEL} y={560} color={C.violet} style={{ ...fadeUp(f, at(scene, 1, 0.3)), fontSize: 38 }}>the plus sign changes everything</Pill>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <VFig />
      <Lbl p={Q(O)} text="?" color={C.violet} size={140} opacity={0.9} />
    </Stage>
    <VCard y0={110} size={48} plus step={80} />
    <Countdown scene={scene} seconds={5} x={1380} y={626} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [at(scene, 3, 0.1), at(scene, 3, 0.8)], [0, 1], clamp);
  const pt = (s: number): Pt => [-8 * s, 8 - 8 * s];
  const NX = (u: number) => 1400 + 40 * u;
  const SY = 290;
  const early = 1 - ease(f, at(scene, 3, 0), 12);
  const mid3 = ease(f, at(scene, 3, 0), 12) * (1 - ease(f, at(scene, 4, 0.02), 12));
  const vW1: Pt[] = [O, [-3, 5], [-5, 3]];
  const vW2: Pt[] = [O, [3, -5], [5, -3]];
  const g2 = ease(f, at(scene, 2, 0.3), 14);
  const n = Math.round(8 - 16 * t);
  const end = at(scene, 5, 0.93);
  return (
    <>
      <Stage>
        <Axes m={Q} r={8} />
        <Lawn m={Q} r={8} fill={0.2} />
        <Seg a={Q([8, 0])} b={Q([0, 8])} color={C.green} w={15} opacity={g2} />
        <Seg a={Q([-8, 0])} b={Q([0, -8])} color={C.green} w={15} opacity={g2} />
        <Seg a={Q(pt(0.375))} b={Q(pt(0.625))} color={C.red} w={17} opacity={ease(f, at(scene, 3, 0.8), 12)} />
        <Dot p={Q(pt(t))} opacity={mid3 * (1 - ease(f, at(scene, 3, 0.95), 8))} />
        <Wedge pts={vW1} m={Q} fill={0.45} width={6} opacity={ease(f, at(scene, 4, 0.1), 14)} />
        <Wedge pts={vW2} m={Q} fill={0.45} width={6} opacity={ease(f, at(scene, 4, 0.6), 14)} />
        <g opacity={mid3}>
          <line x1={NX(-8)} y1={SY} x2={NX(8)} y2={SY} stroke={C.ink} strokeWidth={5} />
          {[-8, -2, 0, 2, 8].map((u) => <circle key={u} cx={NX(u)} cy={SY} r={9} fill={C.ink} />)}
          <Seg a={[NX(2), SY]} b={[NX(-2), SY]} color={C.red} w={16} opacity={ease(f, at(scene, 3, 0.8), 12)} />
          <circle cx={NX(8 - 16 * t)} cy={SY} r={16} fill={C.violet} stroke="#fff" strokeWidth={4} />
        </g>
      </Stage>
      <div style={{ opacity: mid3 }}>
        {[-8, -2, 0, 2, 8].map((u) => <TexAt key={u} p={[NX(u), SY + 58]} tex={u < 0 ? `-${-u}` : String(u)} size={48} />)}
      </div>
      <TexAt p={Q([6.4, 6.4])} tex="x + y = 8" size={48} color={C.green} start={at(scene, 2, 0.4)} />
      <TexAt p={Q([-6.6, -6.6])} tex="x + y = -8" size={48} color={C.green} start={at(scene, 2, 0.7)} />
      <Eq y={110} start={at(scene, 0, 0.1)} tex="\dfrac12 \cdot 8 \cdot 8 = 32" size={50} opacity={early} />
      <Eq y={240} start={at(scene, 0, 0.6)} tex="4 \cdot 32 = 128" size={52} opacity={early} />
      <Eq y={365} start={at(scene, 1, 0.1)} tex="8 \le 4|x + y|" size={52} opacity={early} />
      <Eq y={450} start={at(scene, 1, 0.55)} tex="|x + y| \ge 2" size={52} color={C.violet} opacity={early} />
      <Eq y={130} start={at(scene, 3, 0.05)} tex={`x + y = ${n < 0 ? '-' : ''}${Math.abs(n)}`} size={48} color={C.violet} opacity={mid3} />
      <Eq y={400} start={at(scene, 3, 0.6)} tex="\dfrac{4}{16} = \dfrac14" size={54} color={C.red} opacity={mid3} />
      <Eq y={110} start={at(scene, 4, 0.2)} tex="\dfrac14 \cdot 32 = 8" size={54} />
      <Eq y={240} start={at(scene, 4, 0.7)} tex="8 + 8 = 16" size={54} color={C.red} />
      <Eq y={370} start={at(scene, 5, 0.2)} tex="128 - 16 =" size={64} color={C.green} />
      <Eq y={370} x={1370} start={end - 6} tex="112" size={64} color={C.green} />
      <Answer x={1700} y={600} value="112" start={end} chime={CHIME} />
      <Confetti x={1700} y={600} start={end} seed={21} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [4, at(scene, 0, 0.92)], [0, 4], clamp);
  const k = Math.floor(Math.min(t, 3.999));
  const d = diamond(R);
  const a = d[k];
  const b = d[(k + 1) % 4];
  const s = t - k;
  const p: Pt = [lerp(a[0], b[0], s), lerp(a[1], b[1], s)];
  // side order: (6,0)→(0,6), (0,6)→(-6,0), (-6,0)→(0,-6), (0,-6)→(6,0): red parts on sides 0 and 2.
  const part = (side: number, from: number, to: number) => {
    const A = d[side];
    const B = d[(side + 1) % 4];
    const g = (u: number): Pt => [lerp(A[0], B[0], u), lerp(A[1], B[1], u)];
    const prog = side < k ? 1 : side === k ? s : 0;
    const lo = Math.min(Math.max(prog, from), to);
    return prog > from ? <Seg a={P(g(from))} b={P(g(lo))} color={C.red} w={16} /> : null;
  };
  const ext = ease(f, at(scene, 1, 0.1), 24);
  return (
    <>
      <Stage>
        <Axes m={P} r={R} ticks={0.5} />
        <Lawn m={P} r={R} fill={0.2} />
        <Wedge pts={W1} fill={0.4} opacity={ext} />
        <Wedge pts={W2} fill={0.4} opacity={ext} />
        {part(0, 0.25, 0.75)}
        {part(2, 0.25, 0.75)}
        <Seg a={P(trSide(0.25))} b={P(O)} p={ext} color={C.red} w={6} />
        <Seg a={P(trSide(0.75))} b={P(O)} p={ext} color={C.red} w={6} />
        <Dot p={P(p)} opacity={1 - ease(f, at(scene, 0, 0.95), 8)} />
      </Stage>
      <Text x={PANEL} y={230} w={900} size={60} weight={900} style={fadeUp(f, 6)}>
        Stretch a point, same rule? <span style={{ color: C.primary }}>Walk the rim.</span>
      </Text>
      <Text x={PANEL} y={480} w={900} size={56} weight={900} color={C.red} style={fadeUp(f, at(scene, 1, 0.2))}>
        Cut that same part from its triangle.
      </Text>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-lawn': Sol1Lawn,
  'sol1-easy': Sol1Easy,
  'sol1-cut': Sol1Cut,
  'sol1-total': Sol1Total,
  'sol2-rays': Sol2Rays,
  'sol2-walk': Sol2Walk,
  'sol2-total': Sol2Total,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-25-mower-skips-the-middle-thumb`, render.sh → poster.jpg): the diamond lawn, the skipped wedges, no numbers.
export const Thumb: React.FC = () => {
  const m = (p: Pt): Pt => [340 + 50 * p[0], 320 - 50 * p[1]];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<><span style={{ color: C.red }}>36</span> left?</>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <line x1={20} y1={320} x2={660} y2={320} stroke={C.muted} strokeWidth={3} />
        <line x1={340} y1={20} x2={340} y2={620} stroke={C.muted} strokeWidth={3} />
        <Poly pts={diamond(R).map(m)} color={GREEN_D} fill={LAWN} fillOpacity={0.35} width={13} />
        <text x={m([0, 0])[0]} y={m([0, 0])[1]} fill={C.violet} fontFamily={NUNITO} fontWeight={900} fontSize={170} textAnchor="middle" dominantBaseline="middle" paintOrder="stroke" stroke="#fff" strokeWidth={10}>?</text>
      </svg>
    </ThumbFrame>
  );
};

