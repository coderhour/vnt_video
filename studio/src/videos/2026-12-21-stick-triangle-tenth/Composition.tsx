import { Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { NUNITO } from '../../lib/fonts';
import { Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Choices, Mark, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-21-stick-triangle-tenth';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = '#0cc281'; // left piece / x-wall
const PURPLE = '#7b61ff'; // middle piece / slanted wall
const ORANGE = '#f59f0a'; // right piece / y-wall
const COL = [GREEN, PURPLE, ORANGE];
const RED = C.red;
const GREY = '#9aa3b5';
const OKG = C.green;

// ---------- geometry (maths coordinates, y up; numbers checked in verify.py) ----------
type M = (x: number, y: number) => Pt;
const M0: M = (x, y) => [260 + 680 * x, 800 - 680 * y];
const tp = (ps: Pt[], m: M): Pt[] => ps.map((p) => m(p[0], p[1]));
const pathOf = (ps: Pt[]) => `M ${ps.map((p) => p.join(' ')).join(' L ')} Z`;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpPt = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const centroid = (ps: Pt[]): Pt => [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];

const BIG: Pt[] = [[0, 0], [0, 1], [1, 1]];
const COPY: Pt[] = [[0.1, 0.2], [0.1, 0.9], [0.8, 0.9]];
const HEX: Pt[] = [[0.1, 0.5], [0.4, 0.5], [0.5, 0.6], [0.5, 0.9], [0.4, 0.9], [0.1, 0.6]];
const CORN_R: Pt[] = [[0.5, 0.6], [0.5, 0.9], [0.8, 0.9]]; // x >= 1/2 (left piece too long)
const CORN_M: Pt[] = [[0.1, 0.6], [0.1, 0.9], [0.4, 0.9]]; // y - x >= 1/2 (middle too long)
const CORN_B: Pt[] = [[0.1, 0.2], [0.1, 0.5], [0.4, 0.5]]; // 1 - y >= 1/2 (right too long)
const MID: Pt[] = [[0, 0.5], [0.5, 0.5], [0.5, 1]];
const TINY: Pt[][] = [[[0, 0.5], [0.1, 0.5], [0.1, 0.6]], [[0.4, 0.5], [0.5, 0.5], [0.5, 0.6]], [[0.4, 0.9], [0.5, 0.9], [0.5, 1]]];
const VCOPY: Pt[] = [[0.2, 0.4], [0.2, 0.8], [0.6, 0.8]];
const VCORN: Pt[][] = [[[0.5, 0.7], [0.5, 0.8], [0.6, 0.8]], [[0.2, 0.7], [0.2, 0.8], [0.3, 0.8]], [[0.2, 0.4], [0.2, 0.5], [0.3, 0.5]]];
const GSOFT = 'rgba(12, 194, 129, 0.30)';

// ---------- small helpers ----------
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; opacity?: number; center?: boolean }> = ({ x, y, tex, start, size = 56, color = C.ink, opacity = 1, center = false }) => {
  const f = useCurrentFrame();
  if (opacity <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center ? 0 : x, right: center ? 0 : undefined, top: y, display: 'flex', justifyContent: center ? 'center' : 'flex-start', whiteSpace: 'nowrap', opacity, ...fadeUp(f, start) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; opacity?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, color = C.ink, size = 46, opacity = 1, w, center, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      {children}
    </div>
  );
};
const Pg: React.FC<{ pts: Pt[]; fill?: string; fo?: number; stroke?: string; sw?: number; op?: number; dash?: string }> = ({ pts, fill = 'none', fo = 1, stroke = 'none', sw = 5, op = 1, dash }) =>
  op <= 0 ? null : <path d={pathOf(pts)} fill={fill} fillOpacity={fo} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash} opacity={op} />;
const Ln: React.FC<{ a: Pt; b: Pt; color?: string; sw?: number; op?: number; dash?: string; prog?: number }> = ({ a, b, color = C.ink, sw = 4, op = 1, dash, prog = 1 }) => {
  if (op <= 0 || prog <= 0) return null;
  const e = lerpPt(a, b, prog);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={sw} strokeLinecap="round" strokeDasharray={dash} opacity={op} />;
};
const T: React.FC<{ x: number; y: number; size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number; op?: number; halo?: boolean; children: React.ReactNode }> = ({ x, y, size = 48, fill = C.ink, anchor = 'middle', weight = 900, op = 1, halo = true, children }) =>
  op <= 0 ? null : (
    <text x={x} y={y} fontFamily={NUNITO} fontSize={size} fontWeight={weight} fill={fill} textAnchor={anchor} dominantBaseline="middle" opacity={op} stroke={halo ? C.bg : 'none'} strokeWidth={halo ? 8 : 0} paintOrder="stroke">
      {children}
    </text>
  );
const Dot: React.FC<{ p: Pt; r?: number; color?: string; op?: number }> = ({ p, r = 15, color = C.ink, op = 1 }) =>
  op <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={4} opacity={op} />;
/** A dimension bracket between screen points a and b, pushed (dx, dy) away; label at the middle pushed (lx, ly) further. */
const Bracket: React.FC<{ a: Pt; b: Pt; dx: number; dy: number; lx: number; ly: number; label: string; op: number; color?: string; size?: number }> = ({ a, b, dx, dy, lx, ly, label, op, color = C.ink, size = 48 }) => {
  if (op <= 0) return null;
  const A: Pt = [a[0] + dx, a[1] + dy], B: Pt = [b[0] + dx, b[1] + dy];
  const nx = dx === 0 && dy === 0 ? 0 : -dy / Math.hypot(dx, dy), ny = dx === 0 && dy === 0 ? 0 : dx / Math.hypot(dx, dy);
  void nx; void ny;
  const tk = 14;
  const ux = dx / (Math.hypot(dx, dy) || 1), uy = dy / (Math.hypot(dx, dy) || 1);
  return (
    <g opacity={op}>
      <Ln a={A} b={B} color={color} sw={6} />
      <Ln a={[A[0] - ux * tk, A[1] - uy * tk]} b={[A[0] + ux * tk, A[1] + uy * tk]} color={color} sw={6} />
      <Ln a={[B[0] - ux * tk, B[1] - uy * tk]} b={[B[0] + ux * tk, B[1] + uy * tk]} color={color} sw={6} />
      <T x={(A[0] + B[0]) / 2 + lx} y={(A[1] + B[1]) / 2 + ly} size={size} fill={color}>{label}</T>
    </g>
  );
};
const Okay: React.FC<{ x: number; y: number; r?: number; op?: number }> = ({ x, y, r = 27, op = 1 }) => (
  <g opacity={op}>
    <circle cx={x} cy={y} r={r} fill={OKG} />
    <path d={`M ${x - r * 0.45} ${y + r * 0.04} L ${x - r * 0.11} ${y + r * 0.37} L ${x + r * 0.48} ${y - r * 0.37}`} stroke="#fff" strokeWidth={r * 0.22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
const Cross: React.FC<{ x: number; y: number; r?: number; op?: number }> = ({ x, y, r = 27, op = 1 }) => (
  <g opacity={op}>
    <circle cx={x} cy={y} r={r} fill={RED} />
    <path d={`M ${x - r * 0.4} ${y - r * 0.4} L ${x + r * 0.4} ${y + r * 0.4} M ${x + r * 0.4} ${y - r * 0.4} L ${x - r * 0.4} ${y + r * 0.4}`} stroke="#fff" strokeWidth={r * 0.22} fill="none" strokeLinecap="round" />
  </g>
);
const Badge: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, background: OKG, color: '#fff', borderRadius: 999, padding: '10px 50px', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {children}
        </div>
      )}
    </>
  );
};

// ---------- the stick ----------
const Stick: React.FC<{
  x0: number; y: number; w: number; a: number; b: number; h?: number; gap?: number; opacity?: number; neutral?: number;
  labels?: React.ReactNode[]; lsize?: number; marks?: { v: number; label: string }[]; ruler?: number; redLast?: boolean; crack?: number;
}> = ({ x0, y, w, a, b, h = 50, gap = 0, opacity = 1, neutral = 0, labels = [], lsize = 46, marks = [], ruler, redLast, crack = 0 }) => {
  if (opacity <= 0) return null;
  const bounds = [0, a, b, 1];
  return (
    <div style={{ opacity }}>
      <Stage>
        {[0, 1, 2].map((i) => {
          const px = x0 + bounds[i] * w + (i - 1) * gap;
          const pw = (bounds[i + 1] - bounds[i]) * w;
          return (
            <g key={i}>
              <rect x={px + 1} y={y} width={Math.max(0, pw - 2)} height={h} rx={10} fill={GREY} opacity={neutral} />
              <rect x={px + 1} y={y} width={Math.max(0, pw - 2)} height={h} rx={10} fill={COL[i]} opacity={1 - neutral} stroke={redLast && i === 2 ? RED : 'none'} strokeWidth={8} />
            </g>
          );
        })}
        {ruler && Array.from({ length: Math.round(1 / ruler) + 1 }, (_, k) => k * ruler).map((v, k) => (
          <Ln key={k} a={[x0 + v * w, y + h + 8]} b={[x0 + v * w, y + h + 26]} color={C.muted} sw={4} />
        ))}
        {marks.map((m, i) => (
          <g key={i}>
            <Ln a={[x0 + m.v * w, y - 10]} b={[x0 + m.v * w, y + h + 8]} color={C.ink} sw={6} />
            <T x={x0 + m.v * w} y={y - 34} size={46}>{m.label}</T>
          </g>
        ))}
        {crack > 0 && [a, b].map((v, i) => (
          <path key={i} d={`M ${x0 + v * w + (i === 0 ? 0 : gap) - 14} ${y - 22} l 14 18 l -14 18 l 14 18 l -14 18 l 14 18`} stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={crack} />
        ))}
      </Stage>
      {labels.map((l, i) =>
        l === null || l === undefined ? null : (
          <div key={i} style={{ position: 'absolute', left: x0 + ((bounds[i] + bounds[i + 1]) / 2) * w + (i - 1) * gap, top: y - 8, transform: 'translate(-50%, -100%)', fontSize: lsize, fontWeight: 900, color: i === 2 && redLast ? RED : COL[i], whiteSpace: 'nowrap' }}>
            {l}
          </div>
        ),
      )}
    </div>
  );
};
const PANEL = { x0: 1080, y: 170, w: 740 };

// ---------- the plane ----------
const TicksAxes: React.FC<{ m: M; op?: number; labs?: number; size?: number }> = ({ m, op = 1, labs = 1, size = 48 }) => (
  <g opacity={op}>
    {[0, 0.5, 1].map((v) => (
      <g key={v}>
        <T x={m(v, 0)[0]} y={m(0, 0)[1] + 28} size={size} fill={C.muted} weight={800} halo={false} op={labs}>{v === 0 ? '0' : v === 1 ? '1' : '1/2'}</T>
        <T x={m(0, 0)[0] - 18} y={m(0, v)[1] + (v === 1 ? 34 : 0)} size={size} fill={C.muted} weight={800} anchor="end" halo={false} op={labs}>{v === 0 ? '' : v === 1 ? '1' : '1/2'}</T>
      </g>
    ))}
  </g>
);
/** unit square (faint), big triangle (top half), diagonal. `bottom` dims the lower half. */
const Base: React.FC<{ m: M; sq?: number; tri?: number; diag?: number; bottom?: number; glow?: number }> = ({ m, sq = 1, tri = 1, diag = 1, bottom = 1, glow = 0 }) => (
  <>
    <Pg pts={tp([[0, 0], [1, 0], [1, 1], [0, 1]], m)} fill={GREY} fo={0.1 * bottom} stroke={C.ink} sw={5} op={sq} />
    <Pg pts={tp(BIG, m)} fill={C.blue} fo={0.16} stroke={C.blue} sw={5 + 6 * glow} op={tri} />
    <Ln a={m(0, 0)} b={m(1, 1)} color={C.ink} sw={6} prog={diag} />
  </>
);
const Corner: React.FC<{ pts: Pt[]; m: M; start: number; f: number; shift?: number; dir?: Pt }> = ({ pts, m, start, f, shift = 0, dir = [0, 0] }) => {
  const p = ease(f, start, 14);
  const pp = pts.map((q): Pt => [q[0] + dir[0] * shift, q[1] + dir[1] * shift]);
  return <Pg pts={tp(pp, m)} fill={RED} fo={0.38 * p} stroke={RED} sw={5} op={p} />;
};

// ---------- Scene: intro ----------
const triPts = (a: number, b: number, c: number, s: number): Pt[] => {
  // sides: A-B = c (base), A-C = b, B-C = a
  const cx = (b * b + c * c - a * a) / (2 * c), cy = Math.sqrt(Math.max(0, b * b - cx * cx));
  return [[0, 0], [c * s, 0], [cx * s, -cy * s]];
};
const HookCards: React.FC<{ x: number; y: number; f: number; start: number; q?: [string, string]; tick?: number; ok?: number }> = ({ x, y, f, start, q = ['?', '?'], ok = 0 }) => {
  const p = ease(f, start, 16);
  const W = 760, H = 440, G = 120;
  const tri = triPts(0.34, 0.36, 0.3, 560);
  const bars = [0.2, 0.45, 0.35];
  const bx = 70, bw = 620;
  return (
    <Stage>
      <g opacity={p} transform={`translate(0 ${(1 - p) * 20})`}>
        {[0, 1].map((k) => (
          <rect key={k} x={x + k * (W + G)} y={y} width={W} height={H} rx={36} fill={C.card} stroke={k === 1 && ok > 0 ? OKG : C.line} strokeWidth={k === 1 && ok > 0 ? 10 : 4} />
        ))}
        <T x={x + W / 2} y={y + 56} size={54} halo={false}>Triangle?</T>
        <T x={x + W + G + W / 2} y={y + 56} size={54} halo={false}>No piece under 1/10?</T>
        {/* left: pieces form a triangle */}
        <g transform={`translate(${x + 100} ${y + 330})`}>
          <Ln a={tri[0]} b={tri[1]} color={COL[2]} sw={20} />
          <Ln a={tri[0]} b={tri[2]} color={COL[0]} sw={20} />
          <Ln a={tri[1]} b={tri[2]} color={COL[1]} sw={20} />
        </g>
        {/* right: pieces over a ruler */}
        <g transform={`translate(${x + W + G + bx} ${y + 190})`}>
          {bars.map((v, i) => {
            const x0 = bars.slice(0, i).reduce((s, q2) => s + q2, 0) * bw + i * 16;
            return <rect key={i} x={x0} y={0} width={v * bw} height={52} rx={10} fill={COL[i]} />;
          })}
          <Ln a={[0, 100]} b={[bw + 32, 100]} color={C.muted} sw={5} />
          {Array.from({ length: 11 }, (_, k) => (
            <Ln key={k} a={[(k * bw) / 10, 100]} b={[(k * bw) / 10, k === 1 ? 134 : 120]} color={k === 1 ? RED : C.muted} sw={k === 1 ? 8 : 4} />
          ))}
          <T x={bw / 10} y={172} size={52} fill={RED} halo={false}>≥ 1/10</T>
        </g>
        {/* chance */}
        {[0, 1].map((k) => (
          <T key={k} x={x + k * (W + G) + W / 2} y={y + H - 38} size={q[k].length > 2 ? 60 : 78} fill={k === 1 && ok > 0 ? OKG : PURPLE} halo={false}>{q[k]}</T>
        ))}
        <circle cx={x + W + G / 2} cy={y + H / 2} r={52} fill={PURPLE} />
        <T x={x + W + G / 2} y={y + H / 2 + 2} size={50} fill="#fff" halo={false}>VS</T>
        <Okay x={x + 2 * W + G - 52} y={y + 56} r={34} op={ok} />
      </g>
    </Stage>
  );
};
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const snap = at(scene, 0, 0.5);
  const l2 = at(scene, 1, 0.0);
  const s2 = ease(f, l2 + 4, 24);
  const gap = ease(f, snap, 16) * 20;
  const x0 = lerp(360, 610, s2), w = lerp(1200, 700, s2), y = lerp(440, 190, s2);
  const g = gap;
  const pulse = 1 + 0.06 * Math.sin(((f - at(scene, 1, 0.75)) / 30) * 2 * Math.PI);
  return (
    <>
      <Stick x0={x0} y={y} w={w} a={0.24} b={0.68} gap={g * (1 - 0.4 * s2)} neutral={1 - ease(f, snap, 8)} crack={ease(f, snap - 6, 6) * (1 - s2)} />
      <HookCards x={140} y={290} f={f} start={l2 + 14} />
      <Tag x={0} y={760} w={1920} center start={at(scene, 1, 0.72)} size={60} color={PURPLE}>
        <span style={{ display: 'inline-block', transform: `scale(${pulse})` }}>Guess now!</span>
      </Tag>
    </>
  );
};

// ---------- Scene: question ----------
const PROMPT = 'A stick of length 1 is broken at 2 random points, chosen independently. What is the probability that the 3 pieces can be the sides of a ';
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number) => at(scene, 2, 0.1 + 0.13 * i);
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 120, width: 1720, height: 480, background: C.card, borderRadius: 36, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) }} />
      <Text x={150} y={140} w={600} size={42} color={C.primary} weight={900} style={fadeUp(f, 4)}>Question</Text>
      <Text x={150} y={200} w={1640} size={48} weight={700} style={{ ...fadeUp(f, 8), lineHeight: 1.4 }}>
        {PROMPT}
        <Mark on={at(scene, 1, 0.1)}>triangle</Mark>, AND each piece is <Mark on={at(scene, 1, 0.5)}>at least 1/10 long</Mark>?
      </Text>
      <Stick x0={360} y={470} w={1200} a={0.28} b={0.66} opacity={ease(f, at(scene, 0, 0.5), 14)} />
      <Choices x={160} y={660} start={c} items={['\\dfrac3{20}', '\\dfrac{11}{50}', '\\dfrac14', '\\dfrac{37}{100}', '\\dfrac{49}{100}'].map((t) => <Tex key={t} tex={t} size={56} />)} />
    </>
  );
};

// ---------- the pinned rule card ----------
const RuleCard: React.FC<{ start: number; op?: number; x?: number; y?: number }> = ({ start, op = 1, x = 1000, y = 250 }) => {
  const f = useCurrentFrame();
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 84, boxSizing: 'border-box', background: C.violetSoft, border: `4px solid ${PURPLE}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: (fadeUp(f, start).opacity as number) * op }}>
      <Tex tex={'\\text{each piece: }\\ge 1/10\\text{ and }<1/2'} size={54} />
    </div>
  );
};

// ---------- Scene: asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const S = 900, X = 130;
  const pc = [0.25, 0.35, 0.4];
  return (
    <>
      <Stage>
        {/* the three pieces, then the longest laid beside the other two end to end */}
        <rect x={X} y={170} width={pc[2] * S} height={50} rx={10} fill={COL[2]} />
        {[0, 1].map((i) => (
          <rect key={i} x={X + (i === 0 ? 0 : pc[0] * S) + 1} y={290} width={pc[i] * S - 2} height={50} rx={10} fill={COL[i]} opacity={ease(f, at(scene, 0, 0.3), 14)} />
        ))}
        <Okay x={X + 0.65 * S + 90} y={315} r={34} op={ease(f, at(scene, 0, 0.7), 10)} />
      </Stage>
      <Tag x={X + pc[2] * S + 30} y={155} start={at(scene, 0, 0.15)} size={46} color={COL[2]}>longest piece</Tag>
      <Tag x={X} y={355} start={at(scene, 0, 0.45)} size={46}>the other two, end to end: they reach past it</Tag>
      <Eq x={X} y={470} start={l1 + 10} size={60} tex={'\\text{other two}=1-\\text{piece}'} />
      <Eq x={X} y={570} start={at(scene, 1, 0.5)} size={60} tex={'\\text{piece}<1-\\text{piece}\\;\\Rightarrow\\;\\text{piece}<1/2'} />
      <RuleCard start={at(scene, 2, 0.2)} y={650} x={X} />
    </>
  );
};

// ---------- pause ----------
const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={100} y={150} w={1100} size={46} style={{ ...fadeUp(f, 4), lineHeight: 1.35 }}>
        {variant ? (
          <>Same stick, but every piece must be at least <b>1/5</b> long. What is the chance the pieces make a <b>triangle</b> AND pass this rule?</>
        ) : (
          <>What is the chance the 3 pieces make a <b>triangle</b>, AND each piece is at least <b>1/10</b> long?</>
        )}
      </Text>
      <Stick x0={100} y={440} w={900} a={0.28} b={0.66} opacity={ease(f, 8, 12)} ruler={variant ? 0.2 : undefined} />
      {!variant && <Choices x={100} y={600} start={() => 10} items={['\\dfrac3{20}', '\\dfrac{11}{50}', '\\dfrac14', '\\dfrac{37}{100}', '\\dfrac{49}{100}'].map((t) => <Tex key={t} tex={t} size={50} />)} />}
      <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
    </>
  );
};

// ---------- Scene: sol1-setup ----------
const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 1, 0), l3 = at(scene, 2, 0), l4 = at(scene, 3, 0);
  const m = M0;
  const s2 = ease(f, l2, 28);
  const hop = (t: number, a: Pt, b: Pt) => lerpPt(a, b, interpolate(f, [t, t + 22], [0, 1], clamp));
  const d1: Pt = [0.3, 0.7], d2: Pt = [0.75, 0.25], d3: Pt = [0.5, 0.85];
  let d = d1;
  if (f < l3) {
    const t1 = at(scene, 1, 0.45), t2 = at(scene, 1, 0.62), t3 = at(scene, 1, 0.8);
    if (f >= t3) d = hop(t3, d3, d1);
    else if (f >= t2) d = hop(t2, d2, d3);
    else if (f >= t1) d = hop(t1, d1, d2);
  }
  const lo = Math.min(d[0], d[1]), hi = Math.max(d[0], d[1]);
  const pm = m(d[0], d[1]);
  const x0 = lerp(360, PANEL.x0, s2), w = lerp(1200, PANEL.w, s2), y = lerp(430, PANEL.y, s2);
  const dimB = 1 - 0.7 * ease(f, l3 + 30, 24);
  return (
    <>
      <Stage>
        <g opacity={ease(f, l2 + 12, 16)}>
          <Base m={m} tri={ease(f, l3 + 4, 20)} diag={ease(f, l3 + 4, 24)} bottom={dimB} glow={ease(f, l4 + 20, 12) * (1 - ease(f, l4 + 110, 20))} />
          <TicksAxes m={m} />
          <T x={m(1, 0)[0] + 50} y={m(0, 0)[1] + 28} size={44} fill={C.ink}>x</T>
          <T x={m(0, 0)[0] - 26} y={m(0, 1)[1] - 24} size={44} fill={C.ink}>y</T>
          <Ln a={pm} b={m(d[0], 0)} color={C.muted} sw={4} dash="10 10" />
          <Ln a={pm} b={m(0, d[1])} color={C.muted} sw={4} dash="10 10" />
          <Dot p={pm} r={17} op={ease(f, l2 + 30, 8)} />
          <T x={m(d[0], 0)[0]} y={m(0, 0)[1] + 28} size={40} fill={C.ink} op={f < l3 + 20 ? 1 : 0}>x</T>
          <T x={m(0, 0)[0] - 18} y={m(0, d[1])[1]} size={40} fill={C.ink} anchor="end" op={f < l3 + 20 ? 1 : 0}>y</T>
        </g>
      </Stage>
      <Tag x={m(0.55, 0)[0]} y={m(0, 0.3)[1] - 40} start={l3 + 40} size={44} color={C.muted}>mirror image</Tag>
      <Stick x0={x0} y={y} w={w} a={lo} b={hi} labels={f >= l4 ? ['x', 'y − x', '1 − y'] : []} lsize={50} marks={f < l4 ? [{ v: d[0], label: 'x' }, { v: d[1], label: 'y' }] : []} />
      <RuleCard start={0} op={f >= l2 + 20 ? 1 : 0} />
      <Tag x={1000} y={380} start={l4 + 30} size={50} color={BLUE_TXT}>chance = share of this triangle's area</Tag>
    </>
  );
};
const BLUE_TXT = '#2c6fd6';

// ---------- Scene: sol1-shrink ----------
const Wall: React.FC<{ a: Pt; b: Pt; color: string; m: M; f: number; start: number; sw?: number }> = ({ a, b, color, m, f, start, sw = 9 }) => (
  <Ln a={m(a[0], a[1])} b={m(b[0], b[1])} color={color} sw={sw} prog={ease(f, start, 18)} />
);
const Shrink: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const s = (i: number, t = 0) => at(scene, i, t);
  const strips: { pts: Pt[]; from: number }[] = [
    { pts: [[0, 0], [0, 1], [0.1, 1], [0.1, 0.1]], from: s(1, 0.3) },
    { pts: [[0, 0.9], [0.9, 0.9], [1, 1], [0, 1]], from: s(2, 0.45) },
    { pts: [[0, 0], [0, 0.1], [0.9, 1], [1, 1]], from: s(3, 0.4) },
  ];
  return (
    <>
      <Stage>
        <Base m={m} />
        <TicksAxes m={m} />
        {strips.map((st, i) => <Pg key={i} pts={tp(st.pts, m)} fill={GREY} fo={0.4 * ease(f, st.from, 16)} op={ease(f, st.from, 16)} />)}
        <Pg pts={tp(COPY, m)} fill={GREEN} fo={0.32 * ease(f, s(4, 0.35), 18)} stroke={GREEN} sw={8} op={ease(f, s(4, 0.35), 18)} />
        <Wall a={[0.1, 0.1]} b={[0.1, 1]} color={GREEN} m={m} f={f} start={s(1, 0.2)} />
        <Wall a={[0, 0.9]} b={[0.9, 0.9]} color={ORANGE} m={m} f={f} start={s(2, 0.35)} />
        <Wall a={[0, 0.1]} b={[0.9, 1]} color={PURPLE} m={m} f={f} start={s(3, 0.3)} />
        <Bracket a={m(0.1, 0.9)} b={m(0.8, 0.9)} dx={0} dy={30} lx={0} ly={36} label="7/10" op={ease(f, s(5, 0.5), 14)} />
        <T x={m(0.1, 0)[0]} y={m(0, 0)[1] + 28} size={36} fill={GREEN} anchor="middle" halo={true} op={ease(f, s(1, 0.5), 10)}>1/10</T>
      </Stage>
      <Stick x0={PANEL.x0} y={PANEL.y} w={PANEL.w} a={0.3} b={0.7} labels={f >= s(0, 0.3) ? ['≥ 1/10', '≥ 1/10', '≥ 1/10'] : []} lsize={42} opacity={1} />
      <RuleCard start={0} />
      <Eq x={1000} y={360} start={s(1, 0.5)} size={54} color={GREEN} tex={'x\\ge 1/10'} />
      <Eq x={1000} y={435} start={s(2, 0.55)} size={54} color={ORANGE} tex={'1-y\\ge 1/10\\;\\Rightarrow\\;y\\le 9/10'} />
      <Eq x={1000} y={510} start={s(3, 0.5)} size={54} color={PURPLE} tex={'y-x\\ge 1/10'} />
      <Eq x={1000} y={590} start={s(6, 0.35)} size={54} tex={'\\text{area}\\times(7/10)^2'} />
      <Eq x={1000} y={680} start={s(7, 0.2)} size={60} color={OKG} tex={'(7/10)^2=49/100'} />
    </>
  );
};

// ---------- Scene: sol1-cut ----------
const Cut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const s = (i: number, t = 0) => at(scene, i, t);
  const apart = ease(f, s(6, 0.15), 24);
  const outward: Pt[] = [[1, 0], [-1, 1], [-0.4, -1]];
  const cs = [CORN_R, CORN_M, CORN_B];
  const starts = [s(1, 0.5), s(4, 0.2), s(4, 0.5)];
  const hexOn = ease(f, s(6, 0.55), 20);
  const stickOn = ease(f, s(5, 0), 12) * (1 - ease(f, s(6, 0), 12));
  const fin = s(7, 0.88);
  return (
    <>
      <Stage>
        <Base m={m} />
        <TicksAxes m={m} />
        <Pg pts={tp(COPY, m)} fill={GREEN} fo={0.22 * (1 - hexOn)} stroke={GREEN} sw={6} op={1 - hexOn} />
        {cs.map((pts, i) => <g key={i} transform={`translate(${outward[i][0] * 22 * apart} ${-outward[i][1] * 22 * apart})`}><Corner pts={pts} m={m} start={starts[i]} f={f} /></g>)}
        <Pg pts={tp(HEX, m)} fill={GREEN} fo={0.42} stroke={GREEN} sw={8} op={hexOn} />
        {/* walls: x = 1/2 (green), y - x = 1/2 (purple), y = 1/2 (orange) */}
        <Wall a={[0.5, 0.6]} b={[0.5, 0.9]} color={GREEN} m={m} f={f} start={s(1, 0.3)} />
        <Wall a={[0.1, 0.6]} b={[0.4, 0.9]} color={PURPLE} m={m} f={f} start={s(4, 0.1)} />
        <Wall a={[0.1, 0.5]} b={[0.4, 0.5]} color={ORANGE} m={m} f={f} start={s(4, 0.4)} />
        <Bracket a={m(0.5, 0.9)} b={m(0.8, 0.9)} dx={0} dy={-26} lx={130} ly={-64} label="3/10" op={ease(f, s(2, 0.4), 14) * (1 - apart)} />
        {[CORN_R, CORN_M, CORN_B].map((pts, i) => {
          const c = centroid(pts);
          const q = m(c[0], c[1]);
          return <T key={i} x={q[0] + outward[i][0] * 22 * apart} y={q[1] - outward[i][1] * 22 * apart + 2} size={46} fill={RED} op={ease(f, i === 0 ? s(3, 0.5) : s(4, 0.7), 10)}>9/100</T>;
        })}
      </Stage>
      <Stick x0={PANEL.x0} y={PANEL.y} w={PANEL.w} a={0.5} b={1} redLast labels={['1/2', '1/2', '0']} lsize={46} opacity={stickOn} />
      <RuleCard start={0} />
      <Tag x={1000} y={352} start={s(0, 0.5)} size={46}>Rule 2: each piece {'<'} 1/2</Tag>
      <Eq x={1000} y={410} start={s(1, 0.7)} size={54} color={RED} tex={'x\\ge 1/2:\\ \\text{too long}'} />
      <Eq x={1000} y={485} start={s(3, 0.45)} size={54} tex={'(3/10)^2=9/100'} />
      <Eq x={1000} y={560} start={s(6, 0.6)} size={56} tex={'49-3\\times 9=22'} />
      <Eq x={1000} y={635} start={s(7, 0.3)} size={60} color={OKG} tex={'22/100=11/50'} />
      <Badge x={1440} y={775} start={fin}>
        <span>B</span>
        <span>11/50</span>
      </Badge>
    </>
  );
};

// ---------- Scene: sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const s = (i: number, t = 0) => at(scene, i, t);
  const cardsOn = ease(f, s(9, 0), 14);
  const hexOn = ease(f, s(8, 0.3), 18);
  const midOn = ease(f, s(2, 0.6), 18);
  const tinyS = [s(5, 0.45), s(6, 0.45), s(6, 0.7)];
  const stickOn = ease(f, s(7, 0.1), 12) * (1 - ease(f, s(8, 0), 12));
  const halves = fadeTo(f, s(9, 0), 0, 8);
  return (
    <>
      <div style={{ opacity: halves }}>
        <Stage>
          <Base m={m} />
          <TicksAxes m={m} />
          <Pg pts={tp(MID, m)} fill={GREEN} fo={0.3 * midOn * (1 - hexOn)} stroke={GREEN} sw={6} op={midOn * (1 - hexOn)} />
          <Wall a={[0.5, 0.5]} b={[0.5, 1]} color={GREEN} m={m} f={f} start={s(1, 0.3)} />
          <Wall a={[0, 0.5]} b={[0.5, 0.5]} color={ORANGE} m={m} f={f} start={s(1, 0.55)} />
          <Wall a={[0, 0.5]} b={[0.5, 1]} color={PURPLE} m={m} f={f} start={s(2, 0.3)} />
          {[[0, 0.5], [0.5, 1], [0.5, 0.5]].map((p, i) => <Dot key={i} p={m(p[0], p[1])} r={11} op={ease(f, s(2, 0.55) + i * 5, 8)} />)}
          {TINY.map((pts, i) => <Corner key={i} pts={pts} m={m} start={tinyS[i]} f={f} />)}
          <Wall a={[0.1, 0.5]} b={[0.1, 0.6]} color={GREEN} m={m} f={f} start={s(5, 0.5)} sw={8} />
          <Wall a={[0.4, 0.5]} b={[0.5, 0.6]} color={PURPLE} m={m} f={f} start={s(6, 0.5)} sw={8} />
          <Wall a={[0.4, 0.9]} b={[0.5, 0.9]} color={ORANGE} m={m} f={f} start={s(6, 0.75)} sw={8} />
          <Pg pts={tp(HEX, m)} fill={GREEN} fo={0.42} stroke={GREEN} sw={8} op={hexOn} />
          <Bracket a={m(0, 0.5)} b={m(0.1, 0.5)} dx={0} dy={-26} lx={-10} ly={-34} label="1/10" op={ease(f, s(6, 0.12), 14)} size={44} />
          <Bracket a={m(0.5, 0.5)} b={m(0.5, 1)} dx={30} dy={0} lx={64} ly={0} label="1/2" op={ease(f, s(3, 0.3), 14) * (1 - hexOn)} size={48} />
        </Stage>
        <Stick x0={PANEL.x0} y={PANEL.y} w={PANEL.w} a={0.05} b={0.1} redLast labels={[null, null, '> 1/2']} lsize={46} opacity={stickOn} />
        <RuleCard start={0} />
        <Tag x={1000} y={352} start={s(0, 0.4)} size={46}>triangle rule alone</Tag>
        <Eq x={1000} y={420} start={s(3, 0.55)} size={60} tex={'(1/2)^2=1/4'} />
        <Tag x={1000} y={500} start={s(4, 0.2)} size={42} color={C.muted}>the famous broken-stick answer</Tag>
        <Eq x={1000} y={560} start={s(6, 0.55)} size={56} tex={'(1/10)^2=1/100'} />
        <Eq x={1000} y={640} start={s(8, 0.25)} size={56} tex={'1/4-3/100=22/100'} />
        <Eq x={1000} y={716} start={s(8, 0.7)} size={60} color={OKG} tex={'=11/50'} />
      </div>
      {cardsOn > 0 && (
        <>
          <div style={{ position: 'absolute', left: 0, top: 110, width: 1920, height: 710, background: C.bg, opacity: cardsOn }} />
          <HookCards x={140} y={200} f={f} start={s(9, 0)} q={['1/4', '49/100']} ok={ease(f, s(9, 0.65), 10)} />
          <Tag x={0} y={705} w={1920} center start={s(10, 0.3)} size={52} color={PURPLE}>Pick this way when you already know 1/4</Tag>
        </>
      )}
    </>
  );
};

// ---------- Scene: traps ----------
const TrapCard: React.FC<{ letter: string; value: string; y?: number; start: number; ok?: boolean }> = ({ letter, value, y = 170, start, ok }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1000, top: y, display: 'flex', alignItems: 'center', gap: 24, ...fadeUp(f, start) }}>
      <div style={{ width: 84, height: 84, borderRadius: 42, background: ok ? OKG : RED, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <Tex tex={value} size={72} color={ok ? OKG : RED} />
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const s = (i: number, t = 0) => at(scene, i, t);
  const L = [s(0), s(1), s(2), s(5)];
  const which = f < s(1) ? 0 : f < s(2) ? 1 : f < s(5) ? 2 : 3;
  const show = (k: number) => (which === k ? 1 : 0);
  const cs: Pt[][] = TINY;
  return (
    <>
      <Stage>
        <Base m={m} />
        <TicksAxes m={m} />
        {/* C: the middle triangle, no tiny corners cut */}
        <Pg pts={tp(MID, m)} fill={GREEN} fo={0.32 * show(0)} stroke={GREEN} sw={7} op={show(0)} />
        {/* E: the shrunk copy only */}
        <Pg pts={tp(COPY, m)} fill={GREEN} fo={0.3 * show(1)} stroke={GREEN} sw={7} op={show(1)} />
        {/* D: wrong wall at 6/10 */}
        <g opacity={show(2)}>
          <Pg pts={tp(COPY, m)} fill={GREEN} fo={0.2} stroke={GREEN} sw={6} />
          <Pg pts={tp([[0.6, 0.7], [0.6, 0.9], [0.8, 0.9]], m)} fill={RED} fo={0.35 * ease(f, s(3, 0.1), 14)} stroke={RED} sw={5} op={ease(f, s(3, 0.1), 14)} />
          <Ln a={m(0.5, 0.6)} b={m(0.5, 0.9)} color={GREEN} sw={9} prog={ease(f, s(2, 0.3), 16)} />
          <Ln a={m(0.6, 0.7)} b={m(0.6, 0.9)} color={RED} sw={9} dash="14 10" prog={ease(f, s(2, 0.5), 16)} />
          <T x={m(0.6, 0.7)[0] + 8} y={m(0.6, 0.7)[1] + 36} size={46} fill={RED} op={ease(f, s(3, 0.1), 10)}>6/10</T>
          <T x={m(0.5, 0.6)[0] - 12} y={m(0.5, 0.6)[1] + 36} size={46} fill={GREEN} op={ease(f, s(4, 0.4), 10)}>1/2</T>
          <Bracket a={m(0.6, 0.9)} b={m(0.8, 0.9)} dx={0} dy={-26} lx={0} ly={-60} label="2/10" op={ease(f, s(3, 0.45), 14)} color={RED} />
        </g>
        {/* A: the tiny corners, area not length */}
        <g opacity={show(3)}>
          <Pg pts={tp(MID, m)} fill={GREEN} fo={0.25} stroke={GREEN} sw={6} />
          {cs.map((pts, i) => <Pg key={i} pts={tp(pts, m)} fill={RED} fo={0.45 * ease(f, s(6, 0.2), 14)} stroke={RED} sw={5} op={ease(f, s(6, 0.2), 14)} />)}
        </g>
      </Stage>
      <RuleCard start={0} op={0} />
      {/* right panel */}
      <div style={{ opacity: show(0) }}>
        <TrapCard letter="C" value={'1/4'} start={L[0] + 6} />
        <Tag x={1000} y={330} start={s(0, 0.35)} size={52}>triangle rule only</Tag>
        <Tag x={1000} y={410} start={s(0, 0.6)} size={46} color={RED}>forgets the 1/10 rule</Tag>
      </div>
      <div style={{ opacity: show(1) }}>
        <TrapCard letter="E" value={'49/100'} start={L[1] + 6} />
        <Tag x={1000} y={330} start={s(1, 0.35)} size={52}>1/10 rule only</Tag>
        <Tag x={1000} y={410} start={s(1, 0.6)} size={46} color={RED}>forgets the triangle</Tag>
      </div>
      <div style={{ opacity: show(2) }}>
        <TrapCard letter="D" value={'37/100'} start={L[2] + 6} />
        <Eq x={1000} y={330} start={s(2, 0.45)} size={54} tex={'1/10+1/2=6/10\\ ?'} />
        <Eq x={1000} y={420} start={s(3, 0.5)} size={54} tex={'(2/10)^2=4/100'} />
        <Eq x={1000} y={510} start={s(4, 0.3)} size={54} color={RED} tex={'49/100-3\\times 4/100=37/100'} />
        <Tag x={1000} y={615} start={s(4, 0.6)} size={50} color={OKG}>x ≥ 1/2, not 6/10</Tag>
      </div>
      <div style={{ opacity: show(3) }}>
        <TrapCard letter="A" value={'3/20'} start={L[3] + 6} />
        <div style={{ position: 'absolute', left: 1000, top: 330, ...fadeUp(f, s(5, 0.4)) }}>
          <Tex tex={'1/4-1/10=3/20'} size={56} color={RED} />
          <div style={{ position: 'absolute', left: -10, right: -10, top: '52%', height: 8, background: RED, borderRadius: 4, transform: `scaleX(${ease(f, s(5, 0.65), 12)})`, transformOrigin: 'left' }} />
        </div>
        <Tag x={1000} y={420} start={s(5, 0.7)} size={44} color={RED}>a length, not an area</Tag>
        <Eq x={1000} y={510} start={s(6, 0.4)} size={58} color={OKG} tex={'1/4-3/100'} />
      </div>
    </>
  );
};

// ---------- Scene: variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 140, top: 150, width: 1640, height: 560, background: C.card, borderRadius: 36, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) }} />
      <Text x={200} y={175} w={1500} size={64} weight={900} color={PURPLE} style={fadeUp(f, 4)}>Your turn!</Text>
      <Text x={200} y={270} w={1520} size={54} weight={800} style={{ ...fadeUp(f, at(scene, 0, 0.2)), lineHeight: 1.3 }}>
        Every piece at least <Mark on={at(scene, 0, 0.55)}>1/5</Mark> long, and the pieces make a triangle. Chance = ?
      </Text>
      <Stick x0={360} y={520} w={1200} a={0.3} b={0.65} ruler={0.2} labels={['≥ 1/5', '≥ 1/5', '≥ 1/5']} lsize={44} opacity={ease(f, at(scene, 1, 0.1), 14)} />
    </>
  );
};

// ---------- Scene: variant-answer ----------
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const s = (i: number, t = 0) => at(scene, i, t);
  const stripsOn = ease(f, s(0, 0.25), 16);
  const first = f < s(4, 0);
  const fin = s(3, 0.9);
  return (
    <>
      <Stage>
        <Base m={m} />
        <TicksAxes m={m} />
        {[[[0, 0], [0, 1], [0.2, 1], [0.2, 0.2]], [[0, 0.8], [0.8, 0.8], [1, 1], [0, 1]], [[0, 0], [0, 0.2], [0.8, 1], [1, 1]]].map((pts, i) => (
          <Pg key={i} pts={tp(pts as Pt[], m)} fill={GREY} fo={0.4 * stripsOn} op={stripsOn} />
        ))}
        <Pg pts={tp(VCOPY, m)} fill={GREEN} fo={0.3} stroke={GREEN} sw={8} op={ease(f, s(0, 0.4), 18)} />
        <Wall a={[0.2, 0.2]} b={[0.2, 1]} color={GREEN} m={m} f={f} start={s(0, 0.15)} />
        <Wall a={[0, 0.8]} b={[0.8, 0.8]} color={ORANGE} m={m} f={f} start={s(0, 0.25)} />
        <Wall a={[0, 0.2]} b={[0.8, 1]} color={PURPLE} m={m} f={f} start={s(0, 0.35)} />
        <Bracket a={m(0.2, 0.8)} b={m(0.6, 0.8)} dx={0} dy={34} lx={0} ly={40} label="2/5" op={ease(f, s(0, 0.7), 14) * (1 - ease(f, s(2, 0.1), 10))} />
        {VCORN.map((pts, i) => <Corner key={i} pts={pts} m={m} start={i === 0 ? s(2, 0.3) : s(2, 0.65)} f={f} />)}
        <Wall a={[0.5, 0.7]} b={[0.5, 0.8]} color={GREEN} m={m} f={f} start={s(2, 0.2)} sw={8} />
        <Wall a={[0.2, 0.7]} b={[0.3, 0.8]} color={PURPLE} m={m} f={f} start={s(2, 0.55)} sw={8} />
        <Wall a={[0.2, 0.5]} b={[0.3, 0.5]} color={ORANGE} m={m} f={f} start={s(2, 0.6)} sw={8} />
        <Bracket a={m(0.5, 0.8)} b={m(0.6, 0.8)} dx={0} dy={-26} lx={0} ly={-34} label="1/10" op={ease(f, s(2, 0.45), 14)} size={44} />
      </Stage>
      <div style={{ opacity: first ? 1 : fadeTo(f, s(4, 0), 0, 8) }}>
        <Eq x={1000} y={200} start={s(0, 0.5)} size={56} tex={'1-3/5=2/5'} />
        <Eq x={1000} y={290} start={s(1, 0.3)} size={56} tex={'(2/5)^2=16/100'} />
        <Eq x={1000} y={380} start={s(2, 0.7)} size={56} tex={'(1/10)^2=1/100'} />
        <Eq x={1000} y={480} start={s(3, 0.2)} size={60} color={OKG} tex={'16-3=13'} />
      </div>
      <Eq x={1000} y={200} start={s(4, 0.2)} size={52} tex={'\\dfrac14-3\\left(\\dfrac15\\right)^2'} />
      <Eq x={1000} y={380} start={s(4, 0.6)} size={52} tex={'=\\dfrac{25}{100}-\\dfrac{12}{100}=\\dfrac{13}{100}'} />
      <Badge x={1440} y={700} start={fin}>
        <span>13</span>
        <span>/</span>
        <span>100</span>
      </Badge>
    </>
  );
};

// ---------- Scene: recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const U2 = 520;
  const m2: M = (x, y) => [680 + U2 * x, 780 - U2 * y];
  const icons = fadeTo(f, s(1, 0), 0, 10);
  const cornersP = [CORN_R, CORN_M, CORN_B];
  const pl = ease(f, s(1, 0.05), 14) * fadeTo(f, s(2, 0), 0, 10);
  return (
    <>
      <Stage>
        {/* L57: stick -> dot -> big triangle */}
        <g opacity={icons}>
          <g opacity={ease(f, s(0, 0.1), 12)}>
            {[0.3, 0.4, 0.3].map((v, i) => {
              const x0 = 160 + [0, 0.3, 0.7][i] * 480 + i * 8;
              return <rect key={i} x={x0} y={380} width={v * 480} height={44} rx={9} fill={COL[i]} />;
            })}
          </g>
          <T x={520} y={470} size={46} fill={C.muted} halo={false} op={ease(f, s(0, 0.1), 12)}>2 breaks</T>
          <path d="M 700 402 L 790 402 M 770 382 L 790 402 L 770 422" stroke={C.muted} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, s(0, 0.3), 10)} />
          <g opacity={ease(f, s(0, 0.4), 12)}>
            <Pg pts={tp([[0, 0], [1, 0], [1, 1], [0, 1]], (x, y) => [840 + 200 * x, 530 - 200 * y])} fill={GREY} fo={0.12} stroke={C.ink} sw={5} />
            <Dot p={[840 + 200 * 0.3, 530 - 200 * 0.7]} r={13} />
          </g>
          <T x={940} y={570} size={46} fill={C.muted} halo={false} op={ease(f, s(0, 0.4), 12)}>a dot</T>
          <path d="M 1080 402 L 1170 402 M 1150 382 L 1170 402 L 1150 422" stroke={C.muted} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, s(0, 0.6), 10)} />
          <g opacity={ease(f, s(0, 0.65), 12)}>
            <Pg pts={tp(BIG, (x, y) => [1260 + 400 * x, 590 - 400 * y])} fill={C.blue} fo={0.2} stroke={C.blue} sw={6} />
          </g>
          <T x={1460} y={630} size={46} fill={C.muted} halo={false} op={ease(f, s(0, 0.65), 12)}>this triangle</T>
        </g>
        {/* L58: the shrunk copy and its three red corners */}
        <g opacity={pl}>
          <Base m={m2} />
          <Pg pts={tp(COPY, m2)} fill={GREEN} fo={0.3} stroke={GREEN} sw={7} />
          {cornersP.map((pts, i) => <Corner key={i} pts={pts} m={m2} f={f} start={s(1, 0.5 + 0.12 * i)} />)}
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 0 }}>
        <Tag x={1240} y={300} start={s(1, 0.15)} size={50} color={GREEN} opacity={fadeTo(f, s(2, 0), 0, 10)}>smaller copy</Tag>
        <Tag x={1240} y={400} start={s(1, 0.5)} size={50} color={RED} opacity={fadeTo(f, s(2, 0), 0, 10)}>corner copies</Tag>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center', opacity: ease(f, s(2, 0.05), 12) * fadeTo(f, s(3, 0), 0, 6) }}>
        <div style={{ background: C.card, border: `5px solid ${PURPLE}`, borderRadius: 36, padding: '40px 70px', boxShadow: '0 10px 40px rgba(30,40,80,0.08)' }}>
          <Tex tex={'\\text{side}\\times k\\;\\Rightarrow\\;\\text{area}\\times k^2'} size={90} />
        </div>
      </div>
      <SignOff start={at(scene, 3, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-setup': Setup,
  'sol1-shrink': Shrink,
  'sol1-cut': Cut,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the snapped stick over two VS cards. No chances, no answer.
export const Thumb: React.FC = () => {
  const bounds = [0, 0.3, 0.72, 1];
  const x0 = 30, w = 560, h = 86;
  const tri = triPts(0.34, 0.36, 0.3, 640);
  const bars = [0.2, 0.45, 0.35];
  const jag = (x: number, dir: number): string => `M ${x} ${60} l ${dir * 10} 22 l ${-dir * 10} 22 l ${dir * 10} 22 l ${-dir * 10} 20`;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Which Is', <span style={{ color: PURPLE }}>Likelier?</span>]}>
      <svg viewBox="0 0 640 640" style={{ width: '100%', height: '100%' }}>
        {[0, 1, 2].map((i) => {
          const px = x0 + bounds[i] * w + (i - 1) * 22;
          return <rect key={i} x={px} y={60} width={(bounds[i + 1] - bounds[i]) * w} height={h} rx={14} fill={COL[i]} />;
        })}
        {[1, 2].map((i) => <path key={i} d={jag(x0 + bounds[i] * w + (i - 1) * 22 + 11 + (i === 1 ? 0 : 0), 1)} stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
        {[0, 1].map((k) => <rect key={k} x={k === 0 ? 10 : 360} y={250} width={270} height={350} rx={30} fill="#fff" stroke={C.line} strokeWidth={5} />)}
        <g transform="translate(48 520)">
          <Ln a={tri[0]} b={tri[1]} color={COL[2]} sw={20} />
          <Ln a={tri[0]} b={tri[2]} color={COL[0]} sw={20} />
          <Ln a={tri[1]} b={tri[2]} color={COL[1]} sw={20} />
        </g>
        <g transform="translate(378 330)">
          {bars.map((v, i) => <rect key={i} x={bars.slice(0, i).reduce((a, b) => a + b, 0) * 220 + i * 6} y={0} width={v * 220} height={46} rx={9} fill={COL[i]} />)}
          <Ln a={[0, 84]} b={[232, 84]} color={C.muted} sw={5} />
          {Array.from({ length: 11 }, (_, k) => <Ln key={k} a={[(k * 220) / 10, 84]} b={[(k * 220) / 10, k === 1 ? 118 : 104]} color={k === 1 ? RED : C.muted} sw={k === 1 ? 8 : 4} />)}
          <text x={118} y={200} fontSize={60} fontWeight={900} fill={RED} fontFamily={NUNITO} textAnchor="middle">≥ 1/10</text>
        </g>
        <circle cx={320} cy={425} r={36} fill={PURPLE} />
        <text x={320} y={427} fontSize={36} fontWeight={900} fill="#fff" fontFamily={NUNITO} textAnchor="middle" dominantBaseline="middle">VS</text>
      </svg>
    </ThumbFrame>
  );
};
