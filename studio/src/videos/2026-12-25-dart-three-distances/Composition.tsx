import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, mulberry32, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Confetti, Mark } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-dart-three-distances';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INK = C.ink;
const G = '#0cc281'; // bottom stick
const V = '#7b61ff'; // left stick
const BL = '#2f8fe8'; // right stick
const COL = [G, V, BL];
const R = C.red;
const GR = C.green;
const LOSE = 'rgba(239,67,67,0.18)';
const WIN = 'rgba(33,196,93,0.25)';

// ---------- geometry (screen px, y down, 50 px per unit, height 12 = 600 px) ----------
const A: Pt = [620, 180];
const B: Pt = [273.6, 780];
const Cc: Pt = [966.4, 780];
const MAB: Pt = [446.8, 480];
const MBC: Pt = [620, 780];
const MCA: Pt = [793.2, 480];
const U = 50;
/** dot for sticks (bottom, left, right) summing to 12 */
const S = (b: number, l: number, r: number): Pt => [620 + ((l - r) / 12) * 346.4, 780 - U * b];
const WINNER = S(3, 4, 5);
const LOSER = S(2, 3, 7);

const mixp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const proj = (p: Pt, a: Pt, b: Pt): Pt => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
  return [a[0] + t * dx, a[1] + t * dy];
};
const feetOf = (p: Pt): Pt[] => [proj(p, B, Cc), proj(p, B, A), proj(p, Cc, A)]; // bottom, left, right
const SIDES: [Pt, Pt][] = [[B, Cc], [B, A], [Cc, A]];
const reflect = (p: Pt, q: Pt, r: Pt): Pt => {
  const f = proj(p, q, r);
  return [2 * f[0] - p[0], 2 * f[1] - p[1]];
};
const strip = (s: string) => s.replace(/<[^>]*>/g, '        ');
/** frame (scene-relative) at which `phrase` is spoken in line i */
const W = (scene: Scene, i: number, phrase: string, after = 0) => {
  const l = scene.lines[i];
  const tx = strip(l.text);
  let k = tx.indexOf(phrase);
  for (let n = 0; n < after && k >= 0; n++) k = tx.indexOf(phrase, k + 1);
  if (k < 0) throw new Error(`phrase not found: ${phrase}`);
  return l.from + Math.round(l.frames * (0.06 + 0.88 * (k / tx.length)));
};
/** dot position along keyframes [frame, point], eased between them */
const pathP = (f: number, keys: [number, Pt][]): Pt => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (f <= keys[i][0]) {
      const k = (f - keys[i - 1][0]) / Math.max(1, keys[i][0] - keys[i - 1][0]);
      return mixp(keys[i - 1][1], keys[i][1], k * k * (3 - 2 * k));
    }
  }
  return keys[keys.length - 1][1];
};
const pulse = (f: number, a: number, len = 36) => Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / len))));
const units = (p: Pt) => feetOf(p).map((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) / U);

// ---------- primitives ----------
const Ln: React.FC<{ a: Pt; b: Pt; color?: string; width?: number; p?: number; opacity?: number; dash?: string }> = ({ a, b, color = INK, width = 7, p = 1, opacity = 1, dash }) =>
  p <= 0 || opacity <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash} opacity={opacity} />;
const Poly: React.FC<{ pts: Pt[]; fill: string; opacity?: number; stroke?: string; width?: number; dash?: string }> = ({ pts, fill, opacity = 1, stroke, width = 7, dash }) =>
  opacity <= 0 ? null : <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} opacity={opacity} stroke={stroke} strokeWidth={stroke ? width : 0} strokeLinejoin="round" strokeDasharray={dash} />;
const STxt: React.FC<{ x: number; y: number; o?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, o = 1, size = 54, color = INK, children }) =>
  o <= 0 ? null : (
    <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={size} fill={color} stroke={C.bg} strokeWidth={size * 0.22} paintOrder="stroke" opacity={o} strokeLinejoin="round">
      {children}
    </text>
  );
const Lab: React.FC<{ x: number; y: number; o?: number; children: React.ReactNode }> = ({ x, y, o = 1, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: o, fontWeight: 900, whiteSpace: 'nowrap', lineHeight: 1, textShadow: `0 0 6px ${C.bg}, 0 0 6px ${C.bg}, 0 0 10px ${C.bg}` }}>{children}</div>
  );
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; fill?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, fill = true, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.85 + 0.15 * pop(f, start, 30)})`, transformOrigin: '0 50%', background: fill ? color : C.card, color: fill ? '#fff' : color, border: fill ? 'none' : `4px solid ${color}`, borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  );
};
const Rw: React.FC<{ x?: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ x = 1090, y, tex, start, end, size = 56, color }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 18}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; w?: number; size?: number; border?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w = 780, size = 42, border, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '24px 36px', fontSize: size, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `5px solid ${border}` : undefined, ...style }}>{children}</div>
);
const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Badge: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})`, transformOrigin: '0 50%', background: C.green, color: '#fff', borderRadius: 999, padding: '10px 44px', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{children}</div>
  );
};
const Cross: React.FC<{ x: number; y: number; o?: number; size?: number }> = ({ x, y, o = 1, size = 70 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={R} strokeWidth={14} strokeLinecap="round">
      <line x1={x - size / 2} y1={y - size / 2} x2={x + size / 2} y2={y + size / 2} />
      <line x1={x + size / 2} y1={y - size / 2} x2={x - size / 2} y2={y + size / 2} />
    </g>
  );
const Tick: React.FC<{ x: number; y: number; o?: number }> = ({ x, y, o = 1 }) =>
  o <= 0 ? null : <path d={`M${x - 30} ${y} L${x - 8} ${y + 24} L${x + 32} ${y - 26}`} stroke={GR} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
const Bracket: React.FC<{ x: number; y1: number; y2: number; o?: number; color?: string; side?: 1 | -1 }> = ({ x, y1, y2, o = 1, color = INK, side = 1 }) =>
  o <= 0 ? null : <path d={`M${x} ${y1} H${x + 14 * side} V${y2} H${x}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;

// ---------- the main figure ----------
type FigProps = {
  P: Pt;
  labels?: (string | null)[];
  lop?: number[];
  lcol?: string[];
  lshift?: Pt[];
  seg?: number;
  segOp?: number;
  rights?: number;
  dot?: number;
  dotR?: number;
  /** opacity of the "P" beside the dot */
  pLab?: number;
  pulseS?: number[];
  under?: React.ReactNode;
  children?: React.ReactNode;
  outline?: string;
};
const Fig: React.FC<FigProps> = ({ P, labels, lop, lcol, lshift, seg = 1, segOp = 1, rights = 1, dot = 1, dotR = 16, pLab = 0, pulseS = [0, 0, 0], under, children, outline = INK }) => {
  const ft = feetOf(P);
  return (
    <Stage>
      <Poly pts={[A, B, Cc]} fill="#ffffff" />
      {under}
      <Poly pts={[A, B, Cc]} fill="none" stroke={outline} width={8} />
      {segOp > 0 && ft.map((q, i) => <Ln key={i} a={P} b={q} color={lcol ? lcol[i] : COL[i]} width={8 + 8 * pulseS[i]} p={seg} opacity={segOp} />)}
      {rights > 0 &&
        seg >= 1 &&
        ft.map((q, i) => {
          const [a, b] = SIDES[i];
          const far = Math.hypot(q[0] - a[0], q[1] - a[1]) > Math.hypot(q[0] - b[0], q[1] - b[1]) ? a : b;
          const dl = Math.hypot(far[0] - q[0], far[1] - q[1]);
          const u: Pt = [(far[0] - q[0]) / dl, (far[1] - q[1]) / dl];
          const dp = Math.hypot(P[0] - q[0], P[1] - q[1]);
          if (dp < 30) return null;
          const nn: Pt = [(P[0] - q[0]) / dp, (P[1] - q[1]) / dp];
          const s = 22;
          const pts = [[q[0] + u[0] * s, q[1] + u[1] * s], [q[0] + u[0] * s + nn[0] * s, q[1] + u[1] * s + nn[1] * s], [q[0] + nn[0] * s, q[1] + nn[1] * s]];
          return <polyline key={i} points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={5} opacity={rights * segOp} />;
        })}
      {children}
      {dot > 0 && <circle cx={P[0]} cy={P[1]} r={dotR} fill={INK} stroke="#fff" strokeWidth={4} opacity={dot} />}
      <STxt x={P[0] + 34} y={P[1] - 56} size={50} o={pLab}>P</STxt>
      {labels &&
        ft.map((q, i) => {
          if (labels[i] === null || labels[i] === undefined) return null;
          const [a, b] = SIDES[i];
          const far = Math.hypot(q[0] - a[0], q[1] - a[1]) > Math.hypot(q[0] - b[0], q[1] - b[1]) ? a : b;
          const dl = Math.hypot(far[0] - q[0], far[1] - q[1]);
          const u: Pt = [(far[0] - q[0]) / dl, (far[1] - q[1]) / dl];
          const m = mixp(P, q, 0.5);
          return (
            <STxt key={i} x={m[0] + u[0] * 46 + (lshift ? lshift[i][0] : 0)} y={m[1] + u[1] * 46 + (lshift ? lshift[i][1] : 0)} o={(lop ? lop[i] : 1) * segOp} color={lcol ? lcol[i] : COL[i]} size={54 + 12 * pulseS[i]}>
              {labels[i]}
            </STxt>
          );
        })}
    </Stage>
  );
};

/** sticks at 50 px/unit: the two short ones end to end above the longest. `fold` turns them into their triangle, `flat` squashes it. */
const Bench: React.FC<{ x: number; y: number; sticks: number[]; fold?: number; o?: number }> = ({ x, y, sticks, fold = 0, o = 1 }) => {
  if (o <= 0) return null;
  const idx = [0, 1, 2].sort((a, b) => sticks[b] - sticks[a]);
  const [L, s1, s2] = idx;
  const len = (i: number) => sticks[i] * U;
  const bar = (i: number, bx: number, by: number) => <rect x={bx} y={by} width={Math.max(len(i), 2)} height={30} rx={15} fill={COL[i]} />;
  const a = sticks[s1];
  const b = sticks[s2];
  const c = sticks[L];
  const px = (b * b + c * c - a * a) / (2 * c); // apex above the long side (|P0 apex| = b, |P1 apex| = a)
  const ph = Math.sqrt(Math.max(0, b * b - px * px));
  const T0: Pt = [0, 0];
  const T1: Pt = [c * U, 0];
  const T2: Pt = [px * U, -ph * U];
  return (
    <g transform={`translate(${x},${y})`} opacity={o}>
      <g opacity={1 - fold}>
        {bar(s1, 0, 0)}
        {bar(s2, len(s1), 0)}
        {bar(L, 0, 46)}
      </g>
      {fold > 0 && (
        <g opacity={fold} transform="translate(0,46)">
          <Ln a={T0} b={T1} color={COL[L]} width={26} />
          <Ln a={T0} b={T2} color={COL[s2]} width={26} />
          <Ln a={T1} b={T2} color={COL[s1]} width={26} />
        </g>
      )}
    </g>
  );
};
/** the three sticks end to end in one bar */
const SumBar: React.FC<{ x: number; y: number; sticks: number[]; o?: number; tickAt?: number }> = ({ x, y, sticks, o = 1, tickAt }) => {
  let cx = x;
  return (
    <g opacity={o}>
      {sticks.map((s, i) => {
        const r = <rect key={i} x={cx} y={y} width={s * U} height={34} fill={COL[i]} rx={i === 0 ? 17 : 0} />;
        cx += s * U;
        return r;
      })}
      <rect x={x} y={y} width={12 * U} height={34} fill="none" stroke={INK} strokeWidth={5} rx={17} />
      {tickAt !== undefined && <Ln a={[x + tickAt * U, y - 24]} b={[x + tickAt * U, y + 58]} color={INK} width={7} />}
    </g>
  );
};

// ---------- question card + choices ----------
const CH = [String.raw`\dfrac18`, String.raw`\dfrac16`, String.raw`\dfrac14`, String.raw`\dfrac13`, String.raw`\dfrac12`];
const ChoiceRow: React.FC<{ x: number; y: number; hl?: number[]; ring?: number }> = ({ x, y, hl = [], ring = 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12 }}>
    {CH.map((c, i) => (
      <div key={i} style={{ background: hl[i] ? C.primarySoft : C.card, borderRadius: 18, padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 8, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: ring > 0 && i === 2 ? `6px solid ${GR}` : '6px solid transparent', transform: `scale(${hl[i] ? 1.06 : 1})` }}>
        <span style={{ color: C.muted, fontSize: 30, fontWeight: 800 }}>{'ABCDE'[i]}</span>
        <Tex tex={c} size={52} />
      </div>
    ))}
  </div>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const P = pathP(f, [[0, WINNER], [t(0, 0.55), S(6, 2, 4)], [t(1, 0.1), LOSER], [t(1, 0.8), S(4, 4, 4)], [scene.frames, S(4, 4, 4)]]);
  const grow = ease(f, W(scene, 0, 'hree sticks') - 6, 18);
  const lift = ease(f, W(scene, 0, 'triangle') - 4, 16);
  const P0: Pt = [1200, 640];
  const P1: Pt = [1520, 640];
  const P2: Pt = [1200, 400];
  return (
    <>
      <Fig P={P} seg={Math.max(0.001, grow)} segOp={grow > 0 ? 1 : 0} dot={1} />
      <Stage>
        <Poly pts={[P0, P1, P2]} fill="none" stroke="#b9bfcc" width={9} dash="18 16" opacity={lift} />
        <Ln a={P0} b={P1} color={G} width={22} opacity={lift} />
        <Ln a={P0} b={P2} color={V} width={22} opacity={lift} />
        <Ln a={P1} b={P2} color={BL} width={22} opacity={lift} />
        <STxt x={1285} y={560} size={110} color={C.muted} o={lift}>?</STxt>
      </Stage>
      <Tag x={1080} y={720} start={t(1, 0.45)} color={GR} size={52}>Mostly yes?</Tag>
      <Tag x={1450} y={720} start={t(1, 0.7)} color={R} size={52}>Mostly no?</Tag>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const drop = ease(f, W(scene, 0, 'Point P'), 16);
  const P = mixp([620, 100], WINNER, drop);
  const sticks = ease(f, W(scene, 1, 'three distances'), 22);
  const hl = [0, 1, 2, 3, 4].map((i) => (f >= t(2, 0.0) && f < t(2, 1) && sticks > 0.99 && i === 2 && false ? 1 : 0));
  return (
    <>
      <Fig P={P} dot={drop} pLab={drop} seg={Math.max(0.001, sticks)} segOp={sticks > 0 ? 1 : 0} rights={1} />
      <Card x={1080} y={150} w={790} size={42} style={fadeUp(f, 4)}>
        <Mark on={W(scene, 0, 'chosen at random')}>Point P is chosen at random</Mark> inside an <Mark on={W(scene, 0, 'equilateral')}>equilateral triangle</Mark>. What's the probability that its three distances to the sides can be the <Mark on={W(scene, 1, 'side lengths')}>side lengths of a triangle</Mark>?
      </Card>
      <div style={fadeUp(f, 8)}>
        <ChoiceRow x={1080} y={600} hl={hl} />
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const P = pathP(f, [[0, LOSER], [t(3, 0.1), LOSER], [t(3, 0.55), WINNER]]);
  const foot = feetOf(LOSER)[0];
  const slant = ease(f, t(0, 0.1), 10) * (1 - ease(f, t(0, 0.4), 10));
  const swing = ease(f, t(0, 0.4), 12);
  const sticksIn = ease(f, t(0, 0.62), 16);
  const inLoser = f < t(3, 0.1);
  const labelOp = inLoser ? ease(f, t(2, 0.2), 10) : ease(f, t(3, 0.55), 10);
  const labels = inLoser ? ['2', '3', '7'] : ['3', '4', '5'];
  const st = inLoser ? [2, 3, 7] : [3, 4, 5];
  const bracket = ease(f, t(1, 0.2), 14);
  const fold = ease(f, t(3, 0.62), 22);
  return (
    <>
      <Fig P={P} labels={labels} lop={[labelOp, labelOp, labelOp]} seg={Math.max(0.001, f < t(0, 0.6) ? 0.001 : sticksIn)} segOp={f < t(0, 0.4) ? 0 : 1} rights={f < t(0, 0.4) ? 0 : 1}>
        <Ln a={LOSER} b={[foot[0] + 130, 780]} color={R} width={7} dash="14 12" opacity={slant} />
        <Ln a={LOSER} b={mixp([foot[0] + 130, 780], foot, swing)} color={G} width={8} opacity={f >= t(0, 0.4) && f < t(0, 0.62) ? 1 : 0} />
        <Bracket x={985} y1={180} y2={780} o={bracket} />
      </Fig>
      <Lab x={1055} y={480} o={bracket}><span style={{ fontSize: 64, color: INK }}>12</span></Lab>
      <Stage>
        <Bench x={1150} y={520} sticks={st} fold={inLoser ? 0 : fold} o={f >= t(2, 0.5) ? 1 : 0} />
        {inLoser && <Cross x={1150 + 7 * U + 40} y={535} o={ease(f, t(2, 0.75), 8)} />}
        {!inLoser && <Tick x={1150 + 330} y={440} o={ease(f, t(3, 0.85), 10)} />}
      </Stage>
      <Rw x={1150} y={190} tex={String.raw`2+3=5<7`} start={t(2, 0.55)} end={t(3, 0.05)} color={R} />
      <Rw x={1150} y={190} tex={String.raw`3+4=7>5`} start={t(3, 0.7)} color={GR} />
      <Card x={1080} y={610} w={780} size={42} border={V} style={fadeUp(f, t(4, 0.35))}>
        <div style={{ fontWeight: 800 }}>Win: longest stick &lt; the other two together</div>
      </Card>
    </>
  );
};

const makePause = (P: Pt, prompt: React.ReactNode): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig P={P} pLab={1} />
      <Card x={1080} y={110} style={fadeUp(f, 4)}>{prompt}</Card>
      <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.5)', transformOrigin: '0 0' }}>
        <Countdown scene={scene} seconds={5} x={2860} y={1230} tick={TICK} />
      </div>
    </>
  );
};

const Sol1Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const keys: [number, Pt][] = [[t(5, 0.12), WINNER], [t(5, 0.27), S(2, 3, 7)], [t(5, 0.42), S(2, 3, 7)], [t(5, 0.55), S(4, 4, 4)], [t(5, 0.7), S(4, 4, 4)], [t(5, 0.83), S(6, 2, 4)]];
  const P = pathP(f, keys);
  const moving = Math.abs(pathP(f + 1, keys)[1] - P[1]) > 0.01; // labels only at the whole-number stops
  const corners = ease(f, t(1, 0.45), 20);
  const tint = ease(f, t(1, 0.75), 16);
  const hp = pulse(f, t(0, 0.55), 40);
  const sIdx = [0, 1, 2].map((i) => pulse(f, t(2, 0.1 + 0.25 * i), 30));
  const sd = units(P);
  const sideLab: Pt[] = [[620, 806], [385, 460], [855, 460]];
  return (
    <>
      <Fig P={P} labels={moving ? undefined : f >= t(3, 0) && f < t(5, 0) ? ['b', 'l', 'r'] : sd.map((v) => String(Math.round(v)))} pLab={ease(f, t(1, 0), 10) * (1 - ease(f, t(4, 0), 10))} under={<>
        <Poly pts={[P, B, Cc]} fill={G} opacity={0.22 * tint} />
        <Poly pts={[P, A, B]} fill={V} opacity={0.22 * tint} />
        <Poly pts={[P, Cc, A]} fill={BL} opacity={0.22 * tint} />
      </>}>
        {corners > 0 && [A, B, Cc].map((c, i) => <Ln key={i} a={P} b={c} color={INK} width={5} p={corners} opacity={0.8} />)}
        {SIDES.map(([a, b], i) => <Ln key={i} a={a} b={b} color={COL[i]} width={16} opacity={sIdx[i]} />)}
        <Bracket x={985} y1={180} y2={780} o={1} color={INK} />
        <SumBar x={1100} y={650} sticks={sd} o={ease(f, t(5, 0.2), 12)} />
      </Fig>
      <Lab x={1055} y={480} o={1}><span style={{ fontSize: 64, color: INK, transform: `scale(${1 + 0.25 * hp})`, display: 'inline-block' }}>12</span></Lab>
      {sideLab.map((p, i) => <Lab key={i} x={p[0]} y={p[1]} o={ease(f, t(2, 0.1), 8) * (1 - ease(f, t(5, 0.0), 8))}><span style={{ fontSize: 50, color: COL[i] }}>s</span></Lab>)}
      <Rw x={1130} y={110} tex={String.raw`2+3+7=12`} start={t(0, 0.1)} end={t(1, 0.3)} />
      <Rw x={1130} y={200} tex={String.raw`3+4+5=12`} start={t(0, 0.3)} end={t(1, 0.3)} />
      <Tag x={1130} y={300} start={t(0, 0.8)} end={t(1, 0.3)} color={V} size={48}>luck?</Tag>
      <Rw x={1180} y={110} tex={String.raw`\dfrac12 s\cdot\textcolor{#0cc281}{b}+\dfrac12 s\cdot\textcolor{#7b61ff}{l}+\dfrac12 s\cdot\textcolor{#2f8fe8}{r}`} start={t(3, 0.5)} end={t(5, 0.0)} size={50} />
      <Rw x={1180} y={250} tex={String.raw`=\dfrac12 s\,(b+l+r)`} start={t(3, 0.85)} end={t(5, 0.0)} size={54} />
      <Rw x={1180} y={400} tex={String.raw`\dfrac12 s\cdot 12`} start={t(4, 0.6)} end={t(5, 0.0)} size={54} />
      <Tag x={1520} y={420} start={t(4, 0.8)} end={t(5, 0.0)} color={GR} size={40}>same area</Tag>
      <Card x={1080} y={200} w={780} border={G} style={{ opacity: ease(f, t(5, 0.05), 12), fontSize: 50, fontWeight: 800 }}>
        three sticks = height = 12
      </Card>
      <Chime at={t(5, 0.92)} />
    </>
  );
};

const Sol1Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const X = 700; // bar x, 12 units = 600 px
  const Y = 420;
  const phase = f < t(1, 0) ? 0 : f < t(2, 0) ? 1 : 2;
  const seg0 = phase === 2 ? [4, 3.5, 4.5] : [6.8, 0, 0];
  return (
    <>
      <Stage>
        <rect x={X} y={Y} width={600} height={34} rx={17} fill="none" stroke={INK} strokeWidth={5} />
        {phase < 2 && <rect x={X} y={Y} width={6.8 * U} height={34} rx={17} fill={V} opacity={ease(f, 0, 12)} />}
        {phase === 1 && <rect x={X + 6.8 * U} y={Y} width={5.2 * U} height={34} fill={BL} opacity={ease(f, t(1, 0.1), 10)} />}
        {phase === 2 && (<>
          <rect x={X} y={Y} width={seg0[0] * U} height={34} rx={17} fill={G} />
          <rect x={X + seg0[0] * U} y={Y} width={seg0[1] * U} height={34} fill={V} />
          <rect x={X + (seg0[0] + seg0[1]) * U} y={Y} width={seg0[2] * U} height={34} fill={BL} />
        </>)}
        <Ln a={[X + 300, Y - 40]} b={[X + 300, Y + 74]} color={INK} width={8} />
        <Cross x={X + 520} y={Y + 170} o={phase === 1 ? ease(f, t(1, 0.6), 8) : 0} />
        <Tick x={X + 300} y={Y + 160} o={phase === 2 ? ease(f, t(2, 0.8), 10) : 0} />
      </Stage>
      <Lab x={X + 300} y={Y - 80} o={1}><span style={{ fontSize: 56 }}>6</span></Lab>
      <Lab x={X + 300} y={Y + 140} o={phase === 0 ? ease(f, t(0, 0.5), 10) : 0}><span style={{ fontSize: 56, color: V }}>6 or longer: &ge; 6</span></Lab>
      <Lab x={X + 540} y={Y + 76} o={phase === 1 ? ease(f, t(1, 0.3), 10) : 0}><span style={{ fontSize: 56, color: BL }}>&le; 6</span></Lab>
      <Rw x={700} y={620} tex={String.raw`12-(\text{under }6)>6`} start={t(2, 0.5)} end={t(3, 0.0)} size={54} />
      <Card x={640} y={150} w={780} border={V} style={{ ...fadeUp(f, t(3, 0.2)), fontSize: 54, fontWeight: 800, textAlign: 'center' }}>every stick &lt; 6</Card>
      <Tag x={1440} y={168} start={t(3, 0.6)} color={V} size={44}>half of 12</Tag>
    </>
  );
};

const Sol1Cut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const P = pathP(f, [[0, WINNER], [t(0, 0.35), WINNER], [t(0, 0.8), S(7, 2, 3)]]);
  const above = f > t(0, 0.62);
  const line = ease(f, t(0, 0.15), 16);
  const corner = ease(f, t(1, 0.05), 16);
  const rc = ease(f, W(scene, 3, 'right corner'), 16);
  const lc = ease(f, W(scene, 3, 'left corner') , 16);
  const tri = ease(f, t(5, 0.55), 20);
  const rain = f - t(6, 0.05);
  const rnd = mulberry32(2026);
  const dots = Array.from({ length: 72 }, () => {
    let r = rnd();
    let s = rnd();
    if (r + s > 1) { r = 1 - r; s = 1 - s; }
    const p: Pt = [A[0] + r * (B[0] - A[0]) + s * (Cc[0] - A[0]), A[1] + r * (B[1] - A[1]) + s * (Cc[1] - A[1])];
    const dd = units(p);
    return { p, win: dd.every((v) => v < 6) };
  });
  const midPulse = pulse(f, t(4, 0.55), 40);
  const lost = ease(f, t(5, 0.0), 10);
  const cornersPolys = (
    <>
      <Poly pts={[A, MAB, MCA]} fill={R} opacity={0.18 * corner} />
      <Poly pts={[Cc, MCA, MBC]} fill={R} opacity={0.18 * rc} />
      <Poly pts={[B, MAB, MBC]} fill={R} opacity={0.18 * lc} />
      <Poly pts={[MAB, MBC, MCA]} fill={GR} opacity={0.25 * tri} />
    </>
  );
  return (
    <>
      <Fig P={P} pLab={1 - ease(f, t(1, 0), 10)} lcol={[above ? R : G, V, BL]} dot={f < t(6, 0.0) ? 1 : 0} segOp={f < t(5, 0.0) ? 1 : 0} under={cornersPolys}>
        <Ln a={MAB} b={MCA} color={INK} width={8} p={line} />
        {rc > 0 && <Ln a={MCA} b={MBC} color={INK} width={8} p={rc} />}
        {lc > 0 && <Ln a={MAB} b={MBC} color={INK} width={8} p={lc} />}
        {[MAB, MBC, MCA].map((m, i) => <circle key={i} cx={m[0]} cy={m[1]} r={12 + 12 * midPulse} fill={INK} opacity={ease(f, t(4, 0.55), 8)} />)}
        <Bracket x={235} y1={480} y2={780} o={ease(f, t(0, 0.3), 10)} side={-1} />
        {dots.map((d, i) => rain > i * 3 ? <circle key={i} cx={d.p[0]} cy={d.p[1]} r={10} fill={d.win ? GR : R} stroke="#fff" strokeWidth={3} opacity={Math.min(1, (rain - i * 3) / 6)} /> : null)}
      </Fig>
      <Lab x={185} y={630} o={ease(f, t(0, 0.35), 10)}><span style={{ fontSize: 60 }}>6</span></Lab>
      <Tag x={525} y={505} start={t(1, 0.55)} end={t(3, 0)} color={C.violet} size={40}>½ base</Tag>
      <Tag x={760} y={300} start={t(1, 0.75)} end={t(3, 0)} color={C.violet} size={40}>½ height</Tag>
      <Lab x={620} y={310} o={ease(f, t(2, 0.75), 10) * (1 - ease(f, t(6, 0), 10))}><Tex tex={String.raw`\dfrac14`} size={60} color={R} /></Lab>
      <Lab x={793} y={690} o={ease(f, t(4, 0.1), 10) * (1 - ease(f, t(6, 0), 10))}><Tex tex={String.raw`\dfrac14`} size={56} color={R} /></Lab>
      <Lab x={447} y={690} o={ease(f, t(4, 0.3), 10) * (1 - ease(f, t(6, 0), 10))}><Tex tex={String.raw`\dfrac14`} size={56} color={R} /></Lab>
      <Rw y={150} tex={String.raw`\dfrac12\times\dfrac12=\dfrac14`} start={t(2, 0.3)} end={t(4, 0)} size={64} />
      <Rw y={150} tex={String.raw`\dfrac14+\dfrac14+\dfrac14=\dfrac34`} start={t(5, 0.1)} size={56} color={R} />
      <Rw y={330} tex={String.raw`1-\dfrac34=\dfrac14`} start={t(5, 0.6)} size={64} color={GR} />
      <Badge x={1090} y={520} start={t(6, 0.9)}>C · 1/4</Badge>
      <Chime at={t(6, 0.95)} />
      <Confetti x={1450} y={700} start={t(6, 0.95)} seed={5} />
      {void lost}
    </>
  );
};

const SOLID = '#e8f7ef';
const Sol2Spots: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const CORNER = S(11.4, 0.3, 0.3);
  const BORDER = S(6, 2, 4);
  const Pp = pathP(f, [
    [t(1, 0.0), WINNER], [t(1, 0.2), S(4, 4, 4)], [t(2, 0.05), S(4, 4, 4)], [t(2, 0.4), CORNER], [t(3, 0.05), CORNER], [t(3, 0.4), BORDER],
    [t(4, 0.15), BORDER], [t(4, 0.32), S(6, 6, 0)], [t(4, 0.5), S(6, 0, 6)],
  ]);
  const phase = f < t(1, 0.2) ? 0 : f < t(2, 0.4) ? 1 : f < t(3, 0.4) ? 2 : 3;
  const st = [[4, 4, 4], [4, 4, 4], [11.4, 0.3, 0.3], [6, 2, 4]][phase];
  const label = [['4', '4', '4'], ['4', '4', '4'], ['almost 12', 'tiny', 'tiny'], ['6', '2', '4']][phase];
  const settled = (phase === 1 && f > t(1, 0.3)) || (phase === 2 && f > t(2, 0.5)) || (phase === 3 && f > t(3, 0.5) && f < t(4, 0.15));
  const sliding = f >= t(4, 0.15);
  const lines = ease(f, t(4, 0.15), 30);
  const all = f >= t(4, 0.8);
  const foldIcon = ease(f, t(0, 0.55), 12) * (1 - ease(f, t(1, 0.0), 8));
  const shiftCorner: Pt[] | undefined = phase === 2 ? [[294, 0], [-90, -31], [90, -31]] : undefined;
  return (
    <>
      <Fig P={Pp} segOp={f < t(1, 0.2) ? 0 : 1} labels={sliding ? undefined : label} lop={[settled ? 1 : 0, settled ? 1 : 0, settled ? 1 : 0]} lshift={shiftCorner} dot={f < t(1, 0) ? 0 : 1} rights={sliding ? 0 : 1}>
        <Ln a={MAB} b={MCA} color={INK} width={8} p={lines} />
        {all && <><Ln a={MCA} b={MBC} color={INK} width={8} /><Ln a={MAB} b={MBC} color={INK} width={8} />{[MAB, MBC, MCA].map((m, i) => <circle key={i} cx={m[0]} cy={m[1]} r={13} fill={INK} />)}</>}
      </Fig>
      <Tag x={1090} y={110} start={t(0, 0.1)} color={V} size={48}>sticks = 12</Tag>
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: foldIcon }} viewBox="0 0 1920 1080">
        <polygon points="1300,300 1500,300 1500,420 1380,420 1300,380" fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <polygon points="1300,380 1380,420 1380,300" fill="#cfd5e6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      </svg>
      <Stage>
        {f >= t(1, 0.3) && f < t(4, 0.15) && <Bench x={1150} y={500} sticks={st} fold={phase <= 1 ? ease(f, t(1, 0.5), 20) : 0} />}
        {phase <= 1 && f >= t(1, 0.8) && <Tick x={1150 + 330} y={440} o={ease(f, t(1, 0.85), 8)} />}
        {phase === 2 && f >= t(2, 0.6) && <Cross x={1500} y={440} o={ease(f, t(2, 0.7), 8)} />}
      </Stage>
      <Rw x={1150} y={300} tex={String.raw`2+4=6`} start={t(3, 0.45)} end={t(4, 0.0)} size={60} />
      <Tag x={1090} y={760} start={t(4, 0.55)} color={V} size={40}>the border: one stick = 6</Tag>
    </>
  );
};

// ---------- folding ----------
const foldM = (Q: Pt, d: Pt, s: number) => {
  const n: Pt = [-d[1], d[0]];
  const a = d[0] * d[0] + s * n[0] * n[0];
  const b = d[0] * d[1] + s * n[0] * n[1];
  const dd = d[1] * d[1] + s * n[1] * n[1];
  return `matrix(${a} ${b} ${b} ${dd} ${Q[0] - a * Q[0] - b * Q[1]} ${Q[1] - b * Q[0] - dd * Q[1]})`;
};
const unit = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};
type Flap = { tri: Pt[]; q: Pt; r: Pt };
const FLAPS: Flap[] = [
  { tri: [A, MAB, MCA], q: MAB, r: MCA },
  { tri: [Cc, MCA, MBC], q: MCA, r: MBC },
  { tri: [B, MAB, MBC], q: MAB, r: MBC },
];
const FlapG: React.FC<{ flap: Flap; s: number; fill?: string; children?: React.ReactNode }> = ({ flap, s, fill = '#ffffff', children }) => (
  <g transform={foldM(flap.q, unit(flap.q, flap.r), s)}>
    <Poly pts={flap.tri} fill={s < 0 ? '#b8d8c6' : fill} stroke={INK} width={7} />
    {children}
  </g>
);

const Sol2Fold: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const fs = (a: number, b: number, c: number, d: number) => 1 - 2 * ease(f, a, b) + 2 * ease(f, c, d);
  const s0 = fs(t(0, 0.12), 30, t(0, 0.72), 24);
  const s1 = fs(t(1, 0.05), 26, t(1, 0.3), 20);
  const s2 = fs(t(1, 0.45), 26, t(1, 0.7), 20);
  const s3 = fs(t(2, 0.35), 28, t(2, 0.6), 22);
  const sTop = f < t(2, 0) ? s0 : s3;
  const MW = reflect(WINNER, MAB, MCA);
  const MR = reflect(WINNER, MCA, MBC);
  const ML = reflect(WINNER, MAB, MBC);
  const winDot = f >= t(2, 0.0);
  const mirror = ease(f, t(2, 0.62), 10);
  const four = ease(f, t(4, 0.1), 14);
  const dots: [Pt, boolean][] = [[WINNER, true], [MW, false], [MR, false], [ML, false]];
  const paint = ease(f, t(4, 0.45), 16);
  const stkLab = f >= t(3, 0) && f < t(4, 0) ? ['9', '1', '2'] : f >= t(2, 0) && f < t(2, 0.35) ? ['3', '4', '5'] : undefined;
  return (
    <>
      <Fig P={f >= t(3, 0) && f < t(4, 0) ? MW : WINNER} segOp={winDot ? 1 : 0} dot={0} labels={stkLab} rights={winDot ? 1 : 0} under={<>
        {paint > 0 && <><Poly pts={FLAPS[0].tri} fill={R} opacity={0.18 * paint} /><Poly pts={FLAPS[1].tri} fill={R} opacity={0.18 * paint} /><Poly pts={FLAPS[2].tri} fill={R} opacity={0.18 * paint} /><Poly pts={[MAB, MBC, MCA]} fill={GR} opacity={0.25 * paint} /></>}
        <Poly pts={[MAB, MBC, MCA]} fill="none" stroke="#b9bfcc" width={5} />
      </>}>
        <Poly pts={[A, MAB, MCA]} fill="none" />
        {f < t(0, 0.1) || f >= t(5, 0) ? null : null}
        {/* flaps drawn only while folding so the base figure stays clean */}
        {(sTop < 0.98) && <FlapG flap={FLAPS[0]} s={sTop}>{f >= t(2, 0.3) && f < t(2, 1) ? <circle cx={MW[0]} cy={MW[1]} r={16} fill={INK} stroke="#fff" strokeWidth={4} /> : null}</FlapG>}
        {s1 < 0.98 && <FlapG flap={FLAPS[1]} s={s1} />}
        {s2 < 0.98 && <FlapG flap={FLAPS[2]} s={s2} />}
        {(f >= t(2, 0.0) ? [WINNER] : []).map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={16} fill={INK} stroke="#fff" strokeWidth={4} />)}
        {mirror > 0 && <><Ln a={WINNER} b={MW} color={INK} width={5} dash="12 12" opacity={mirror} /><circle cx={MW[0]} cy={MW[1]} r={16} fill={f >= t(4, 0.1) ? R : INK} stroke="#fff" strokeWidth={4} opacity={mirror} /></>}
        {four > 0 && [MR, ML].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={16} fill={R} stroke="#fff" strokeWidth={4} opacity={four} />)}
        {f >= t(4, 0.1) && <circle cx={WINNER[0]} cy={WINNER[1]} r={18} fill={GR} stroke="#fff" strokeWidth={4} />}
        
        <Ln a={A} b={A} width={0} />
        {dots.length === 0 ? null : null}
        <Ln a={MAB} b={MBC} color={INK} width={6} opacity={ease(f, t(1, 0.7), 10) * (1 - ease(f, t(2, 0), 10))} />
      </Fig>
      <Tag x={1090} y={150} start={t(1, 0.85)} end={t(2, 0.0)} color={GR} size={44}>4 equal triangles</Tag>
      <Stage><Cross x={1300} y={330} size={160} o={f >= t(3, 0.8) && f < t(4, 0) ? ease(f, t(3, 0.85), 8) : 0} /></Stage>
      <Tag x={1130} y={150} start={t(4, 0.4)} end={t(5, 0.0)} color={V} size={48}>1 out of 4</Tag>
      <Rw x={1130} y={250} tex={String.raw`\dfrac14`} start={t(4, 0.6)} end={t(5, 0.0)} size={80} color={GR} />
      <Tag x={1090} y={150} start={t(5, 0.3)} end={t(6, 0)} color={GR} size={50}>Mostly yes?</Tag>
      <Tag x={1450} y={150} start={t(5, 0.3)} end={t(6, 0)} color={R} size={50}>Mostly no!</Tag>
      <Rw x={1130} y={300} tex={String.raw`\dfrac34\ \text{lose}\quad\dfrac14\ \text{win}`} start={t(5, 0.5)} end={t(6, 0)} size={60} />
      <Tag x={1090} y={470} start={t(5, 0.8)} end={t(6, 0)} color={V} size={48}>3 times as likely</Tag>
      <Card x={1080} y={150} w={780} border={V} style={{ ...fadeUp(f, t(6, 0.2)), fontSize: 46, fontWeight: 800 }}>
        A few special spots show the border: use this way.
      </Card>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const ci = f >= t(5) ? 3 : f >= t(3) ? 2 : f >= t(2) ? 1 : 0;
  const cardTxt = ['E · 1/2', 'D · 1/3', 'A · 1/8', 'B · 1/6'];
  const top = ease(f, t(1, 0.1), 14) * (1 - ease(f, t(2, 0), 10));
  const three = ease(f, t(1, 0.62), 14);
  const parts = ease(f, t(2, 0.55), 14) * (1 - ease(f, t(3, 0), 10));
  const below = ease(f, t(4, 0.35), 14) * (1 - ease(f, t(5, 0), 10));
  const ctr: Pt = [620, 580];
  const heights: [Pt, Pt][] = [[A, MBC], [B, MCA], [Cc, MAB]];
  const hOn = ease(f, t(5, 0.1), 20);
  const lit = ease(f, t(5, 0.6), 12);
  const mid = ease(f, t(6, 0.45), 14);
  return (
    <>
      <Fig P={WINNER} segOp={0} dot={0} rights={0} under={<>
        <Poly pts={[A, MAB, MCA]} fill={R} opacity={0.18 * Math.max(top, f > t(1, 0.62) && f < t(2, 0) ? 1 : 0)} />
        {three > 0 && f < t(2, 0) && <><Poly pts={[Cc, MCA, MBC]} fill={R} opacity={0.18 * three} /><Poly pts={[B, MAB, MBC]} fill={R} opacity={0.18 * three} /></>}
        {parts > 0 && <><Poly pts={[A, MAB, MCA]} fill={R} opacity={0.18 * parts} /><Poly pts={[Cc, MCA, MBC]} fill={R} opacity={0.18 * parts} /><Poly pts={[B, MAB, MBC]} fill={R} opacity={0.18 * parts} /><Poly pts={[MAB, MBC, MCA]} fill={GR} opacity={0.3 * parts} /></>}
        {below > 0 && <Poly pts={[MAB, MCA, Cc, B]} fill={R} opacity={0.18 * below} />}
        {mid > 0 && <Poly pts={[MAB, MBC, MCA]} fill={GR} opacity={0.22 * mid} />}
      </>}>
        {f < t(2, 0) && <Ln a={MAB} b={MCA} color={INK} width={7} p={ease(f, t(1, 0.0), 12)} opacity={f >= t(1, 0) ? 1 : 0} />}
        {three > 0 && f < t(2, 0) && <><Ln a={MCA} b={MBC} color={INK} width={7} p={three} /><Ln a={MAB} b={MBC} color={INK} width={7} p={three} /></>}
        {parts > 0 && <><Ln a={MAB} b={MCA} color={INK} width={7} /><Ln a={MCA} b={MBC} color={INK} width={7} /><Ln a={MAB} b={MBC} color={INK} width={7} /></>}
        {below > 0 && <Ln a={MAB} b={MCA} color={INK} width={7} />}
        {hOn > 0 && heights.map(([a, b], i) => <Ln key={i} a={a} b={b} color={INK} width={5} p={hOn} dash="12 10" opacity={0.8} />)}
        {mid > 0 && <Poly pts={[MAB, MBC, MCA]} fill="none" stroke={GR} width={7} />}
        {lit > 0 && <Poly pts={[ctr, B, MBC]} fill={V} opacity={0.5 * lit} />}
        <Bracket x={235} y1={480} y2={780} o={ease(f, t(0, 0.4), 10) * (1 - ease(f, t(1, 0), 10))} side={-1} />
        <Bracket x={985} y1={180} y2={780} o={ease(f, t(0, 0.4), 10) * (1 - ease(f, t(1, 0), 10))} />
      </Fig>
      <Lab x={185} y={630} o={ease(f, t(0, 0.4), 10) * (1 - ease(f, t(1, 0), 10))}><span style={{ fontSize: 56, color: R }}>6</span></Lab>
      <Lab x={1055} y={480} o={ease(f, t(0, 0.4), 10) * (1 - ease(f, t(1, 0), 10))}><span style={{ fontSize: 64 }}>12</span></Lab>
      <Lab x={620} y={375} o={top}><Tex tex={String.raw`\dfrac14`} size={60} color={R} /></Lab>
      <Card x={1080} y={110} w={560} border={R} style={{ fontSize: 60, fontWeight: 900, textAlign: 'center', padding: '12px 24px' }}>
        <span key={ci} style={{ color: ci === 3 ? V : R }}>{cardTxt[ci]}</span>
      </Card>
      <Tag x={1080} y={300} start={t(1, 0.1)} end={t(2, 0)} color={R} size={44}>half the height, not half the area</Tag>
      <Tag x={1080} y={400} start={t(1, 0.62)} end={t(2, 0)} color={R} size={44}>three limits, not one</Tag>
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }} viewBox="0 0 1920 1080">
        {[0, 1, 2, 3].map((i) => {
          const o = ease(f, t(2, 0.15 + 0.08 * i), 8) * (1 - ease(f, t(2, 0.9), 10));
          return <rect key={i} x={1100 + i * 110} y={300} width={90} height={90} rx={18} fill={i === 0 ? GR : R} opacity={o} />;
        })}
      </svg>
      <Tag x={1080} y={440} start={t(2, 0.35)} end={t(3, 0)} color={V} size={42}>1 win vs 3 lose, but there are 4 parts</Tag>
      <Rw y={300} tex={String.raw`\dfrac12\times\dfrac12\times\dfrac12=\dfrac18`} start={t(3, 0.45)} end={t(4, 0.0)} size={60} color={R} />
      <Rw y={300} tex={String.raw`\dfrac34\ \text{stay short}`} start={t(4, 0.35)} end={t(5, 0)} size={58} color={R} />
      <Tag x={1080} y={490} start={t(4, 0.7)} end={t(5, 0)} color={V} size={42}>linked: sum is always 12</Tag>
      <Tag x={1080} y={300} start={t(5, 0.2)} color={V} size={42}>6 equal pieces, 1 piece</Tag>
      <Tag x={1080} y={420} start={t(6, 0.1)} color={V} size={42}>shortest, middle, longest</Tag>
      <Tag x={1080} y={540} start={t(6, 0.5)} color={GR} size={42}>each piece: winners and losers</Tag>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const VD = S(9, 1, 2);
  const on = f >= t(2, 0.0);
  return (
    <>
      <Fig P={on ? VD : WINNER} segOp={on ? 1 : 0} dot={on ? 1 : 0} rights={on ? 1 : 0} labels={['9', '1', '2']} lop={[1, 1, 1].map(() => ease(f, t(2, 0.2), 8))}>
        <Bracket x={985} y1={180} y2={780} o={1} />
      </Fig>
      <Lab x={1055} y={480}><span style={{ fontSize: 64 }}>12</span></Lab>
      <Tag x={1090} y={110} start={t(0, 0.4)} color={V} size={56}>New test</Tag>
      <Card x={1080} y={230} w={780} border={V} style={{ ...fadeUp(f, t(1, 0.2)), fontSize: 44, fontWeight: 800 }}>
        one distance &gt; 2 × (the other two together)
      </Card>
      <Rw x={1180} y={470} tex={String.raw`1+2=3`} start={t(2, 0.3)} size={58} />
      <Rw x={1180} y={560} tex={String.raw`2\times3=6`} start={t(2, 0.5)} size={58} />
      <Rw x={1180} y={650} tex={String.raw`9>6`} start={t(2, 0.7)} size={58} color={GR} />
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }} viewBox="0 0 1920 1080"><Tick x={1450} y={685} o={ease(f, t(2, 0.85), 10)} /></svg>
    </>
  );
};

const VarAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const top = ease(f, t(2, 0.3), 16);
  const others = ease(f, t(4, 0.2), 16);
  const L1: Pt = [504.5, 380];
  const L2: Pt = [735.5, 380];
  const bar = ease(f, 0, 12);
  const P8 = 8 * U;
  return (
    <>
      <Fig P={WINNER} segOp={0} dot={0} rights={0} under={<>
        <Poly pts={[A, L1, L2]} fill={GR} opacity={0.3 * top} />
        <Poly pts={[Cc, [850.9, 580], [735.5, 780]]} fill={GR} opacity={0.3 * others} />
        <Poly pts={[B, [389.1, 580], [504.5, 780]]} fill={GR} opacity={0.3 * others} />
      </>}>
        <Ln a={L1} b={L2} color={INK} width={7} p={top} dash="14 10" />
        {others > 0 && <><Ln a={[850.9, 580]} b={[735.5, 780]} color={INK} width={7} p={others} dash="14 10" /><Ln a={[389.1, 580]} b={[504.5, 780]} color={INK} width={7} p={others} dash="14 10" /></>}
        <Bracket x={1010} y1={380} y2={780} o={top} color={V} />
        <Bracket x={1010} y1={180} y2={380} o={top} color={GR} />
      </Fig>
      <Lab x={1055} y={580} o={top}><span style={{ fontSize: 56, color: V }}>8</span></Lab>
      <Lab x={1055} y={280} o={top}><span style={{ fontSize: 56, color: GR }}>4</span></Lab>
      <Stage>
        <g opacity={bar}>
          <rect x={1100} y={200} width={P8} height={34} rx={17} fill={V} />
          <rect x={1100 + P8} y={200} width={4 * U} height={34} rx={17} fill={C.muted} />
        </g>
      </Stage>
      <Lab x={1100 + P8 / 2} y={165} o={bar}><span style={{ fontSize: 44, color: V }}>8</span></Lab>
      <Lab x={1100 + P8 + 100} y={165} o={bar}><span style={{ fontSize: 44, color: C.muted }}>4</span></Lab>
      <Rw x={1130} y={270} tex={String.raw`2\times4=8`} start={t(1, 0.1)} end={t(3, 0)} size={58} />
      <Tag x={1450} y={280} start={t(1, 0.2)} end={t(3, 0)} color={V} size={38}>border</Tag>
      <Rw x={1130} y={360} tex={String.raw`\text{long stick}>8`} start={t(1, 0.6)} end={t(3, 0)} size={58} />
      <Rw x={1130} y={270} tex={String.raw`\dfrac{4}{12}=\dfrac13`} start={t(3, 0.25)} size={58} />
      <Rw x={1130} y={430} tex={String.raw`\dfrac13\times\dfrac13=\dfrac19`} start={t(3, 0.6)} size={58} />
      <Rw x={1130} y={590} tex={String.raw`8+8=16>12`} start={t(4, 0.1)} size={58} />
      <Rw x={1130} y={690} tex={String.raw`3\times\dfrac19=\dfrac39=\dfrac13`} start={t(5, 0.3)} size={60} color={GR} />
      <Chime at={t(5, 0.92)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const lines = ease(f, t(0, 0.6), 20);
  const mid = ease(f, t(1, 0.1), 16);
  return (
    <>
      <Fig P={WINNER} segOp={0} dot={0} rights={0} under={<Poly pts={[MAB, MBC, MCA]} fill={GR} opacity={0.3 * mid} />}>
        <Ln a={MAB} b={MCA} color={INK} width={7} p={lines} />
        <Ln a={MCA} b={MBC} color={INK} width={7} p={lines} />
        <Ln a={MAB} b={MBC} color={INK} width={7} p={lines} />
      </Fig>
      <Stage><SumBar x={1100} y={190} sticks={[4, 3.5, 4.5]} o={ease(f, t(0, 0.1), 12)} /></Stage>
      <Rw y={300} tex={String.raw`\text{limit}\to\text{line}`} start={t(0, 0.5)} size={56} />
      <Rw y={440} tex={String.raw`\dfrac{\text{winners}}{\text{whole}}=\dfrac14`} start={t(1, 0.4)} size={60} color={GR} />
      <SignOff start={t(2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(WINNER, <>Point P is chosen at random inside an equilateral triangle. What's the chance its three distances to the sides can be the side lengths of a triangle?</>),
  'sol1-sum': Sol1Sum,
  'sol1-rule': Sol1Rule,
  'sol1-cut': Sol1Cut,
  'sol2-spots': Sol2Spots,
  'sol2-fold': Sol2Fold,
  traps: Traps,
  variant: Variant,
  try2: makePause(S(9, 1, 2), <>New test: one distance is more than twice the other two together. What's the chance?</>),
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail: the dot and its three sticks, a "?" on the dot. No lengths, no midpoint lines, no answer.
export const Thumb: React.FC = () => {
  const P: Pt = [559.4, 555];
  const ft = feetOf(P);
  const ox = -120;
  const oy = -110;
  const sh = (p: Pt): Pt => [p[0] + ox, p[1] + oy];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<div>Will They</div>, <div><span style={{ color: R }}>Fit?</span></div>]}>
      <svg viewBox="110 30 780 700" style={{ width: '100%', height: '100%' }}>
        <polygon points={[A, B, Cc].map((p) => sh(p).join(',')).join(' ')} fill="#fff" stroke={INK} strokeWidth={11} strokeLinejoin="round" transform="translate(0,0)" />
        {ft.map((q, i) => <Ln key={i} a={sh(P)} b={sh(q)} color={COL[i]} width={20} />)}
        {ft.map((q, i) => {
          const [a, b] = SIDES[i];
          const far = Math.hypot(q[0] - a[0], q[1] - a[1]) > Math.hypot(q[0] - b[0], q[1] - b[1]) ? a : b;
          const dl = Math.hypot(far[0] - q[0], far[1] - q[1]);
          const u: Pt = [(far[0] - q[0]) / dl, (far[1] - q[1]) / dl];
          const dp = Math.hypot(P[0] - q[0], P[1] - q[1]);
          const nn: Pt = [(P[0] - q[0]) / dp, (P[1] - q[1]) / dp];
          const s = 28;
          const pts = [[q[0] + u[0] * s, q[1] + u[1] * s], [q[0] + u[0] * s + nn[0] * s, q[1] + u[1] * s + nn[1] * s], [q[0] + nn[0] * s, q[1] + nn[1] * s]].map((p) => sh(p as Pt).join(','));
          return <polyline key={i} points={pts.join(' ')} fill="none" stroke={INK} strokeWidth={7} />;
        })}
        <circle cx={sh(P)[0]} cy={sh(P)[1]} r={26} fill={INK} stroke="#fff" strokeWidth={6} />
        <STxt x={sh(P)[0]} y={sh(P)[1] - 66} size={100} color={V}>?</STxt>
      </svg>
    </ThumbFrame>
  );
};
