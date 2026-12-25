import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-circle-square-twice';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (figure N, 90 px per unit) ----------
// Big circle R = 4 units; big square has its corners on it (half side h = R/sqrt2); small circle radius h touches its sides;
// small square is turned 45 degrees with its corners on the small circle (at the side middles of the big square).
type Fr = { cx: number; cy: number; k: number };
const FIG: Fr = { cx: 500, cy: 480, k: 90 };
const S2 = Math.SQRT2;
const BLUE = C.blue, AMBER = C.amber, VIOLET = C.violet, GREEN = C.primary, RED = C.red;
const GRAY = '#8b93a5';
const PANEL = 1000;

const geo = (fr: Fr) => {
  const R = 4 * fr.k, h = R / S2, { cx, cy } = fr;
  const sq: Pt[] = [[cx - h, cy - h], [cx + h, cy - h], [cx + h, cy + h], [cx - h, cy + h]];
  const di: Pt[] = [[cx, cy - h], [cx + h, cy], [cx, cy + h], [cx - h, cy]];
  return { R, h, cx, cy, sq, di };
};
const path = (pts: Pt[]) => `M ${pts.map((p) => p.join(' ')).join(' L ')} Z`;
const circ = (cx: number, cy: number, r: number) => `M ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy} Z`;
const pulse = (f: number, a: number, d = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / d)));

const Ci: React.FC<{ cx: number; cy: number; r: number; p?: number; color?: string; width?: number; dash?: string }> = ({ cx, cy, r, p = 1, color = C.ink, width = 6, dash }) =>
  p <= 0 ? null : dash ? (
    <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} opacity={p} />
  ) : (
    <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={width} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} transform={`rotate(-90 ${cx} ${cy})`} />
  );

const Ln: React.FC<{ a: Pt; b: Pt; p?: number; color?: string; width?: number; opacity?: number; dash?: string }> = ({ a, b, p = 1, color = C.ink, width = 10, opacity = 1, dash }) =>
  p <= 0 || opacity <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={width} strokeLinecap="round" opacity={opacity} strokeDasharray={dash} />
  );

/** A circle with its square cut out: `kind` outer = big circle minus big square, inner = small circle minus small square. */
const Part: React.FC<{ fr: Fr; kind: 'outer' | 'inner'; color: string; op: number }> = ({ fr, kind, color, op }) => {
  const g = geo(fr);
  if (op <= 0) return null;
  const d = kind === 'outer' ? circ(g.cx, g.cy, g.R) + path(g.sq) : circ(g.cx, g.cy, g.h) + path(g.di);
  return <path d={d} fill={color} fillOpacity={op} fillRule="evenodd" />;
};

/** Figure N. Gray parts show when `gray` > 0; a tint replaces the gray of its part. */
const Fig: React.FC<{
  fr?: Fr; c1?: number; s1?: number; c2?: number; s2?: number; gray?: number; outer?: number; inner?: number; under?: React.ReactNode; over?: React.ReactNode;
}> = ({ fr = FIG, c1 = 1, s1 = 1, c2 = 1, s2 = 1, gray = 1, outer = 0, inner = 0, under, over }) => {
  const g = geo(fr);
  return (
    <g>
      <Part fr={fr} kind="outer" color={GRAY} op={0.4 * gray * (1 - outer)} />
      <Part fr={fr} kind="inner" color={GRAY} op={0.4 * gray * (1 - inner)} />
      <Part fr={fr} kind="outer" color={BLUE} op={0.4 * outer} />
      <Part fr={fr} kind="inner" color={AMBER} op={0.45 * inner} />
      {under}
      <Ci cx={g.cx} cy={g.cy} r={g.R} p={c1} />
      <Poly pts={g.sq} progress={s1} color={C.ink} width={6} />
      <Ci cx={g.cx} cy={g.cy} r={g.h} p={c2} />
      <Poly pts={g.di} progress={s2} color={C.ink} width={6} />
      {over}
    </g>
  );
};

/** Maths label centred on a point. */
const TL: React.FC<{ p: Pt; tex: string; size?: number; color?: string; opacity?: number }> = ({ p, tex, size = 56, color = C.ink, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%, -50%)', opacity, background: 'rgba(246,247,251,0.9)', borderRadius: 12, padding: '0 10px', whiteSpace: 'nowrap', lineHeight: 1.1 }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string }> = ({ y, tex, start, x = PANEL, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ color: string; children: React.ReactNode; size?: number }> = ({ color, children, size = 44 }) => (
  <span style={{ background: color, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</span>
);

const CHOICE_TEX = ['8\\pi - 16', '16\\pi - 32', '24\\pi - 48', '24\\pi - 32', '32\\pi - 48'];
const Choices: React.FC<{ x: number; y: number; start: (i: number) => number; hi?: number; hiStart?: number }> = ({ x, y, start, hi, hiStart = 0 }) => {
  const f = useCurrentFrame();
  const h = hi === undefined ? 0 : ease(f, hiStart, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 900, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
      {CHOICE_TEX.map((c, i) => {
        const on = hi === i ? h : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), display: 'flex', alignItems: 'center', gap: 6, background: on > 0 ? C.green : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '8px 10px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: on > 0 ? '#fff' : C.muted, fontSize: 36 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={48} />
          </div>
        );
      })}
    </div>
  );
};

const RightMark: React.FC<{ F: Pt; a: Pt; b: Pt; k?: number; opacity: number }> = ({ F, a, b, k = 40, opacity }) => {
  if (opacity <= 0) return null;
  const n = (p: Pt): Pt => { const l = Math.hypot(p[0], p[1]); return [p[0] / l, p[1] / l]; };
  const A = n(a), B = n(b);
  return <path d={`M ${F[0] + A[0] * k} ${F[1] + A[1] * k} L ${F[0] + (A[0] + B[0]) * k} ${F[1] + (A[1] + B[1]) * k} L ${F[0] + B[0] * k} ${F[1] + B[1] * k}`} stroke={C.ink} strokeWidth={6} fill="none" opacity={opacity} />;
};

/** Slanted radius of the big circle with its length label. */
const Radius: React.FC<{ fr?: Fr; p: number; tex: string; width?: number; color?: string }> = ({ fr = FIG, p, tex, width = 10, color = VIOLET }) => {
  const g = geo(fr);
  const a = (-28 * Math.PI) / 180;
  const e: Pt = [g.cx + g.R * Math.cos(a), g.cy + g.R * Math.sin(a)];
  return (
    <>
      <Stage><Ln a={[g.cx, g.cy]} b={e} p={p} color={color} width={width} /></Stage>
      <TL p={[g.cx + (g.R * Math.cos(a)) / 2 - 18, g.cy + (g.R * Math.sin(a)) / 2 - 44]} tex={tex} color={color} opacity={p} />
    </>
  );
};

const CardRow: React.FC<{ y: number; start: number; letter: string; tex: string; tag: React.ReactNode; bad?: number }> = ({ y, start, letter, tex, tag, bad = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PANEL, top: y, width: 880, height: 150, background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 28, padding: '0 36px', ...fadeUp(f, start) }}>
      <div style={{ width: 84, height: 84, borderRadius: '50%', background: bad > 0 ? RED : C.muted, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{letter}</div>
      <div style={{ whiteSpace: 'nowrap' }}>
        <Tex tex={tex} size={56} />
        <div style={{ fontSize: 44, fontWeight: 700, color: C.muted, marginTop: 2 }}>{tag}</div>
      </div>
      {bad > 0 && <div style={{ marginLeft: 'auto', fontSize: 80, fontWeight: 900, color: RED, opacity: bad }}>✗</div>}
    </div>
  );
};

const tint = (f: number, a: number, b: number) => ease(f, a, 14) * (1 - ease(f, b, 14));

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (t: number) => ease(f, at(scene, 0, t), 22);
  const g = geo(FIG);
  return (
    <>
      <Stage>
        <Fig />
        <Ci cx={g.cx} cy={g.cy} r={g.R} p={L(0.05)} color={BLUE} width={12} />
        <Poly pts={g.sq} progress={L(0.25)} color={BLUE} width={12} />
        <Ci cx={g.cx} cy={g.cy} r={g.h} p={L(0.45)} color={AMBER} width={12} />
        <Poly pts={g.di} progress={L(0.65)} color={AMBER} width={12} />
      </Stage>
      <Text x={PANEL} y={330} w={880} size={80} weight={900} style={fadeUp(f, 4)}>
        How much of it is <span style={{ color: GRAY }}>gray</span>?
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0, d = 24) => ease(f, at(scene, i, t), d);
  const pr = 1 + 0.5 * pulse(f, at(scene, 1, 0.5), 30);
  const gp = pulse(f, at(scene, 4, 0.35), 40);
  const g = geo(FIG);
  return (
    <>
      <div style={{ position: 'absolute', left: PANEL, top: 110, width: 880, background: C.card, borderRadius: 32, padding: '28px 40px', fontSize: 44, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        The largest circle has <Mark on={at(scene, 1, 0.6)}>radius 4</Mark>. A square has its <Mark on={at(scene, 2, 0.1)}>corners on it</Mark>, a circle <Mark on={at(scene, 2, 0.6)}>touches the sides</Mark> of that square, and a smaller square has its <Mark on={at(scene, 3, 0.2)}>corners on that circle</Mark>, as shown. What is the <Mark on={at(scene, 4, 0.2)}>total shaded area</Mark>?
      </div>
      <Choices x={PANEL} y={590} start={(i) => at(scene, 5, 0.15 + i * 0.1)} />
      <Stage>
        <Fig outer={0.5 * gp} inner={0.5 * gp} />
        <Ci cx={g.cx} cy={g.cy} r={g.R} p={L(1, 0, 20)} color={BLUE} width={12} />
        <Poly pts={g.sq} progress={L(2, 0.05)} color={BLUE} width={12} />
        <Ci cx={g.cx} cy={g.cy} r={g.h} p={L(2, 0.55)} color={AMBER} width={12} />
        <Poly pts={g.di} progress={L(3, 0.1)} color={AMBER} width={12} />
      </Stage>
      <Radius p={L(1, 0.3, 14)} tex="4" width={10 * pr} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mini: Fr = { cx: 1250, cy: 330, k: 28 };
  const mini2: Fr = { cx: 1660, cy: 330, k: 28 };
  const chips: [string, string][] = [['circle', BLUE], ['square', BLUE], ['circle', AMBER], ['square', AMBER]];
  const sp = ease(f, at(scene, 0, 0.35), 20);
  const g1 = geo(mini), g2 = geo(mini2);
  return (
    <>
      <Stage>
        <Fig outer={ease(f, at(scene, 0, 0.1), 14)} inner={ease(f, at(scene, 0, 0.5), 14)} />
        <g opacity={sp}>
          <Part fr={mini} kind="outer" color={BLUE} op={0.4} />
          <Ci cx={g1.cx} cy={g1.cy} r={g1.R} />
          <Poly pts={g1.sq} color={C.ink} width={5} />
          <Part fr={mini2} kind="inner" color={AMBER} op={0.45} />
          <Ci cx={g2.cx} cy={g2.cy} r={g2.h * 1.0} />
          <Poly pts={g2.di} color={C.ink} width={5} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: PANEL, top: 560, display: 'flex', gap: 14, ...fadeUp(f, at(scene, 1, 0.1)) }}>
        {chips.map(([n, col], i) => (
          <span key={i} style={{ opacity: ease(f, at(scene, 1, 0.15 + i * 0.17), 8), background: col, color: '#fff', borderRadius: 999, padding: '6px 22px', fontSize: 46, fontWeight: 900, whiteSpace: 'nowrap' }}>{n} ?</span>
        ))}
      </div>
    </>
  );
};

const makePause = (seconds: number, variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage><Fig /></Stage>
      <Radius p={1} tex={variant ? '10' : '4'} />
      {variant ? (
        <>
          <Text x={PANEL} y={110} w={880} size={52} style={fadeUp(f, 6)}>Same picture. Total shaded area = ?</Text>
          <Countdown scene={scene} seconds={seconds} x={1440} y={560} tick={TICK} />
        </>
      ) : (
        <>
          <Countdown scene={scene} seconds={seconds} x={1440} y={365} tick={TICK} />
          <Choices x={PANEL} y={635} start={() => 0} />
        </>
      )}
    </>
  );
};

const SolBig: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(FIG);
  const L = (i: number, t = 0, d = 16) => ease(f, at(scene, i, t), d);
  const disk = L(0, 0.4) * (1 - L(2, 0.2));
  const tri = L(2, 0.35);
  const d = L(1, 0.15, 20);
  const half: Pt[] = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([a, b]) => [g.cx + (a * g.h) / 2 + a * 4, g.cy + (b * g.h) / 2 + b * 4] as Pt);
  const tris: Pt[][] = [
    [[g.cx, g.cy], g.sq[0], g.sq[1]], [[g.cx, g.cy], g.sq[1], g.sq[2]], [[g.cx, g.cy], g.sq[2], g.sq[3]], [[g.cx, g.cy], g.sq[3], g.sq[0]],
  ];
  return (
    <>
      <Stage>
        <Fig outer={L(4, 0.2, 20)} under={<circle cx={g.cx} cy={g.cy} r={g.R} fill={BLUE} opacity={0.22 * disk} />} />
        {tris.map((t, i) => <Poly key={i} pts={t} color="none" width={0} fill={[AMBER, GREEN, AMBER, GREEN][i]} fillOpacity={0.3 * tri} progress={tri} />)}
        <Ln a={g.sq[0]} b={g.sq[2]} p={d} color={C.ink} width={6} />
        <Ln a={g.sq[1]} b={g.sq[3]} p={d} color={C.ink} width={6} />
        <RightMark F={[g.cx, g.cy]} a={[-1, -1]} b={[1, -1]} opacity={tri} />
      </Stage>
      <Radius p={L(0, 0.5, 14) * (1 - L(1, 0.1, 10))} tex="4" />
      {half.map((p, i) => <TL key={i} p={p} tex="4" color={VIOLET} opacity={L(1, 0.55, 10)} size={52} />)}
      <Eq y={130} start={at(scene, 0, 0.3)} tex={'\\pi \\times 4 \\times 4 = 16\\pi'} color={BLUE} />
      <Eq y={250} start={at(scene, 3, 0.15)} tex={'\\dfrac12 \\times 4 \\times 4 = 8'} />
      <Eq y={395} start={at(scene, 3, 0.55)} tex={'4 \\times 8 = 32'} />
      <Eq y={530} start={at(scene, 4, 0.3)} tex={'16\\pi - 32'} color={BLUE} size={72} />
    </>
  );
};

const SolSmall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(FIG);
  const L = (i: number, t = 0, d = 16) => ease(f, at(scene, i, t), d);
  const top: [Pt, Pt] = [g.sq[0], g.sq[1]];
  const l1 = L(0, 0.2, 18) * (1 - L(1, 0.05, 10));
  const cut = L(1, 0.35, 18);
  const dc = L(3, 0.1, 18);
  const labs: Pt[] = [[g.cx + g.h / 2, g.cy - 34], [g.cx - g.h / 2, g.cy - 52], [g.cx + 40, g.cy + g.h / 2], [g.cx + 40, g.cy - g.h / 2]];
  return (
    <>
      <Stage>
        <Fig outer={1} inner={L(5, 0.35, 20)} />
        <Ln a={top[0]} b={top[1]} p={l1} color={GREEN} width={14} />
        <Ln a={[g.cx - g.h, g.cy]} b={[g.cx + g.h, g.cy]} p={l1} color={VIOLET} width={14} />
        {/* the big square cut into four r-by-r squares */}
        <Ln a={[g.cx, g.sq[0][1]]} b={[g.cx, g.sq[2][1]]} p={cut} color={GRAY} width={6} dash="14 10" />
        <Ln a={[g.sq[0][0], g.cy]} b={[g.sq[1][0], g.cy]} p={cut} color={GRAY} width={6} dash="14 10" />
        <Ln a={[g.cx, g.cy]} b={[g.cx + g.h, g.cy]} p={L(1, 0.15, 14)} color={VIOLET} width={12} />
        <Ln a={[g.cx - g.h, g.cy]} b={[g.cx + g.h, g.cy]} p={dc} color={AMBER} width={8} opacity={0.0} />
        <Ln a={[g.cx, g.cy - g.h]} b={[g.cx, g.cy + g.h]} p={dc} color={AMBER} width={8} />
        <Ln a={[g.cx - g.h, g.cy]} b={[g.cx, g.cy]} p={dc} color={AMBER} width={8} />
        <Ln a={[g.cx, g.cy]} b={[g.cx + g.h, g.cy]} p={dc} color={AMBER} width={8} />
      </Stage>
      <TL p={[g.cx + g.h / 2, g.cy - 52]} tex="r" color={VIOLET} opacity={L(1, 0.2, 10)} />
      {labs.slice(1).map((p, i) => <TL key={i} p={p} tex="r" color={VIOLET} opacity={L(3, 0.5, 10)} size={52} />)}
      <Eq y={110} start={0} tex={'16\\pi - 32'} color={BLUE} />
      <Eq y={205} start={at(scene, 1, 0.55)} tex={'r \\times r = \\dfrac14 \\times \\text{side} \\times \\text{side}'} size={56} />
      <Eq y={345} start={at(scene, 2, 0.15)} tex={'\\dfrac14 \\times 32 = 8'} />
      <Eq y={365} x={1480} start={at(scene, 2, 0.6)} tex={'\\pi \\times 8 = 8\\pi'} color={AMBER} />
      <Eq y={500} start={at(scene, 4, 0.1)} tex={'\\dfrac12 \\times 8 = 4'} />
      <Eq y={520} x={1480} start={at(scene, 4, 0.55)} tex={'4 \\times 4 = 16'} />
      <Eq y={670} start={at(scene, 5, 0.3)} tex={'8\\pi - 16'} color={AMBER} size={72} />
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const done = at(scene, 1, 0.85);
  return (
    <>
      <Stage><Fig outer={1} inner={1} /></Stage>
      <Eq y={120} start={at(scene, 0, 0.1)} tex={'16\\pi - 32'} color={BLUE} size={72} />
      <Eq y={240} start={at(scene, 0, 0.5)} tex={'+\\;\\; 8\\pi - 16'} color={AMBER} size={72} />
      <div style={{ position: 'absolute', left: PANEL, top: 350, width: 520, height: 6, background: C.ink, borderRadius: 3, opacity: ease(f, at(scene, 0, 0.8), 10) }} />
      <Eq y={400} start={at(scene, 1, 0.05)} tex={'24\\pi - 48'} color={C.green} size={90} />
      <Choices x={PANEL} y={590} start={(i) => at(scene, 1, 0.3 + i * 0.05)} hi={2} hiStart={done} />
      <Sequence from={done} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Confetti x={1700} y={330} start={done} seed={5} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(FIG);
  const L = (i: number, t = 0, d = 16) => ease(f, at(scene, i, t), d);
  const fold = L(2, 0.25, 40);
  const s = Math.cos(Math.PI * fold);
  const corners: [number, number][] = [[1, -1], [1, 1], [-1, 1], [-1, -1]];
  const foldTris = corners.map(([sx, sy]) => {
    const Fp: Pt = [g.cx + (sx * g.h) / 2, g.cy + (sy * g.h) / 2];
    const Cp: Pt = [g.cx + sx * g.h, g.cy + sy * g.h];
    const Cn: Pt = [Fp[0] + (Cp[0] - Fp[0]) * s, Fp[1] + (Cp[1] - Fp[1]) * s];
    return [[g.cx + sx * g.h, g.cy], [g.cx, g.cy + sy * g.h], Cn] as Pt[];
  });
  // L5: a shrunk copy of the big circle and square turns 45 degrees and lands on the inner pair
  const cp = L(4, 0.1, 50);
  const scale = 1 - cp * (1 - 1 / S2);
  const rot = 45 * cp;
  const inner = L(5, 0.45, 20);
  return (
    <>
      <Stage>
        <Fig outer={1} inner={inner} />
        <g opacity={1 - L(5, 0.1, 12)}>{foldTris.map((t, i) => <Poly key={i} pts={t} color={AMBER} width={6} fill={AMBER} fillOpacity={0.35} progress={L(2, 0.05, 10)} />)}</g>
        {g.di.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={16 * ease(f, at(scene, 1, 0.3 + i * 0.12), 8)} fill={AMBER} stroke="#fff" strokeWidth={3} />)}
        {cp > 0 && (
          <g transform={`translate(${g.cx} ${g.cy}) rotate(${rot}) scale(${scale}) translate(${-g.cx} ${-g.cy})`} opacity={Math.min(1, cp * 6) * (1 - ease(f, at(scene, 4, 0.95), 10))}>
            <circle cx={g.cx} cy={g.cy} r={g.R} fill="none" stroke={VIOLET} strokeWidth={9} vectorEffect="non-scaling-stroke" />
            <path d={path(g.sq)} fill="none" stroke={VIOLET} strokeWidth={9} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </g>
        )}
      </Stage>
      <Eq y={110} start={0} tex={'16\\pi - 32'} color={BLUE} />
      <Eq y={230} x={PANEL} start={at(scene, 3, 0.4)} tex={'\\text{big square} = 2 \\times \\text{small square}'} size={52} />
      <Pill x={PANEL} y={350} color={VIOLET} style={{ ...fadeUp(f, at(scene, 4, 0.3)), fontSize: 44 }}>shrunk copy</Pill>
      <Eq y={450} start={at(scene, 5, 0.2)} tex={'\\dfrac12 \\times (16\\pi - 32) = 8\\pi - 16'} color={AMBER} />
      <Eq y={600} start={at(scene, 6, 0.3)} tex={'24\\pi - 48'} color={C.green} size={90} />
      <Pill x={PANEL} y={750} color={C.primary} style={{ ...fadeUp(f, at(scene, 7, 0.4)), fontSize: 38 }}>nested shapes → look for a shrunk copy</Pill>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(FIG);
  const L = (i: number, t = 0, d = 14) => ease(f, at(scene, i, t), d);
  const a = L(0, 0.1), b = L(1, 0.1), dd = L(2, 0.1), e = L(3, 0.1), fin = L(4, 0.2);
  return (
    <>
      <Stage>
        <Fig
          gray={1 - 0.6 * (a + b + dd) * (1 - fin)}
          outer={b * (1 - L(2, 0.05))}
          inner={a * (1 - L(1, 0.05))}
          under={<circle cx={g.cx} cy={g.cy} r={g.h} fill={AMBER} opacity={0.4 * dd * (1 - L(3, 0.05))} />}
          over={<Ci cx={g.cx} cy={g.cy} r={g.h} p={fin} color={VIOLET} width={12} />}
        />
      </Stage>
      <CardRow y={110} start={at(scene, 0, 0)} letter="A" tex={'8\\pi - 16'} tag="the inner gray part only" bad={L(0, 0.5)} />
      <CardRow y={285} start={at(scene, 1, 0)} letter="B" tex={'16\\pi - 32'} tag="the outer gray part only" bad={L(1, 0.5)} />
      <CardRow y={460} start={at(scene, 2, 0)} letter="D" tex={'24\\pi - 32'} tag="small square not cut out" bad={L(2, 0.6)} />
      <CardRow y={635} start={at(scene, 3, 0)} letter="E" tex={'32\\pi - 48'} tag={<>used <Tex tex="16\pi" size={44} /> for both circles</>} bad={L(3, 0.7) * (e > 0 ? 1 : 0)} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage><Fig /></Stage>
      <Radius p={ease(f, at(scene, 0, 0.35), 14)} tex="10" />
      <Text x={PANEL} y={330} w={880} size={64} weight={900} style={fadeUp(f, at(scene, 0, 0.3))}>
        Same picture,<br />radius <span style={{ color: VIOLET }}>10</span>.
      </Text>
      <Text x={PANEL} y={520} w={880} size={56} style={fadeUp(f, at(scene, 0, 0.6))}>Total shaded area = ?</Text>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(FIG);
  const L = (i: number, t = 0, d = 16) => ease(f, at(scene, i, t), d);
  const done = at(scene, 3, 0.85);
  const d = L(0, 0.55, 20);
  return (
    <>
      <Stage>
        <Fig outer={L(1, 0.5)} inner={L(2, 0.5)} />
        <Ln a={g.sq[0]} b={g.sq[2]} p={d} color={C.ink} width={6} />
        <Ln a={g.sq[1]} b={g.sq[3]} p={d} color={C.ink} width={6} />
      </Stage>
      <Radius p={L(0, 0.1, 12) * (1 - d)} tex="10" />
      <Eq y={120} start={at(scene, 0, 0.1)} tex={'\\pi \\times 10 \\times 10 = 100\\pi'} color={BLUE} />
      <Eq y={235} start={at(scene, 0, 0.6)} tex={'\\dfrac12 \\times 10 \\times 10 = 50'} />
      <Eq y={380} start={at(scene, 1, 0.1)} tex={'4 \\times 50 = 200'} />
      <Eq y={480} start={at(scene, 1, 0.6)} tex={'100\\pi - 200'} color={BLUE} size={64} />
      <Eq y={580} start={at(scene, 2, 0.45)} tex={'50\\pi - 100'} color={AMBER} size={64} />
      <Eq y={700} start={at(scene, 3, 0.05)} tex={'150\\pi - 300'} color={C.green} size={90} />
      <Sequence from={done} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Confetti x={1750} y={700} start={done} seed={9} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(FIG);
  const L = (i: number, t = 0, d = 16) => ease(f, at(scene, i, t), d);
  const r3 = g.R / 2, h3 = r3 / S2;
  const sq3: Pt[] = [[g.cx - h3, g.cy - h3], [g.cx + h3, g.cy - h3], [g.cx + h3, g.cy + h3], [g.cx - h3, g.cy + h3]];
  const one = L(0, 0.3, 18) * (1 - L(1, 0.05, 10));
  const two = L(1, 0.3, 18) * (1 - L(2, 0.05, 10));
  const three = L(2, 0.1, 30);
  const card = (y: number, start: number, title: string, rule: string, col: string) => (
    <div style={{ position: 'absolute', left: PANEL, top: y, width: 880, height: 190, background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', padding: '22px 40px', ...fadeUp(f, start) }}>
      <div style={{ fontSize: 44, fontWeight: 800, color: col }}>{title}</div>
      <div style={{ fontSize: 64, fontWeight: 900, marginTop: 4 }}>{rule}</div>
    </div>
  );
  return (
    <>
      <Stage>
        <Fig />
        <Ln a={g.sq[0]} b={g.sq[2]} p={one} color={AMBER} width={14} />
        <Ln a={[g.cx - g.h, g.cy]} b={[g.cx + g.h, g.cy]} p={two} color={VIOLET} width={14} />
        <Ln a={g.sq[3]} b={g.sq[2]} p={two} color={GREEN} width={14} />
        <Ci cx={g.cx} cy={g.cy} r={r3} p={three} color={VIOLET} width={7} dash="14 9" />
        <Poly pts={sq3} progress={three} color={VIOLET} width={7} dashed />
      </Stage>
      {card(110, at(scene, 0, 0.1), 'Square inside a circle', 'diagonal = diameter', AMBER)}
      {card(335, at(scene, 1, 0.1), 'Circle inside a square', 'side = diameter', GREEN)}
      {card(560, at(scene, 2, 0.1), 'One more pair in the middle', '…and keep going!', VIOLET)}
      <SignOff start={at(scene, 2, 0.62)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, false),
  'sol1-big': SolBig,
  'sol1-small': SolSmall,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(5, true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the four nested shapes with the radius 4, gray parts, no diagonals, no areas.
export const Thumb: React.FC = () => {
  const fr: Fr = { cx: 340, cy: 320, k: 72 };
  const g = geo(fr);
  const a = (-28 * Math.PI) / 180;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={["What's", <span style={{ color: C.red }}>Shaded?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Fig fr={fr} />
        <line x1={g.cx} y1={g.cy} x2={g.cx + g.R * Math.cos(a)} y2={g.cy + g.R * Math.sin(a)} stroke={VIOLET} strokeWidth={9} strokeLinecap="round" />
        <text x={g.cx + 150} y={g.cy - 112} fontSize={72} fontWeight={900} fill={VIOLET} stroke="#f6f7fb" strokeWidth={10} paintOrder="stroke">4</text>
      </svg>
    </ThumbFrame>
  );
};
