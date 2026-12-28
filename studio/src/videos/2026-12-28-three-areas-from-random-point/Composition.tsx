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
import WORDS from './words.json';

export const SLUG = '2026-12-28-three-areas-from-random-point';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INK = C.ink;
const G = '#0cc281'; // PBC (bottom)
const V = '#7b61ff'; // PAB (left)
const BL = '#2f8fe8'; // PCA (right)
const COL = [G, V, BL];
const R = C.red;
const GR = C.green;

// ---------- spoken-word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (word timing). */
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

// ---------- geometry (screen px, y down; total area 12 = 600 px of height for PBC, 50 px per unit) ----------
const A: Pt = [480, 180];
const B: Pt = [240, 780];
const Cc: Pt = [1000, 780];
const MAB: Pt = [360, 480];
const MBC: Pt = [620, 780];
const MCA: Pt = [740, 480];
const U = 50;
/** dot whose areas are (PBC, PAB, PCA) = (b, l, r), summing to 12 */
const S = (b: number, l: number, r: number): Pt => [(b * A[0] + r * B[0] + l * Cc[0]) / 12, (b * A[1] + r * B[1] + l * Cc[1]) / 12];
const WINNER = S(3, 4, 5);
const LOSER_AREAS = [2, 3, 7];
const LOSER = S(2, 3, 7);
const MIDDLE = S(4, 4, 4);
const BORDER = S(6, 2, 4);
const PARTNER = S(9, 2, 1);
const mixp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const cen = (p: Pt[]): Pt => [(p[0][0] + p[1][0] + p[2][0]) / 3, (p[0][1] + p[1][1] + p[2][1]) / 3];
const triArea = (a: Pt, b: Pt, c: Pt) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2;
/** (PBC, PAB, PCA) areas of the pieces for dot p, total 12 */
const areasOf = (p: Pt): number[] => {
  const k = 12 / triArea(A, B, Cc);
  return [triArea(p, B, Cc) * k, triArea(p, A, B) * k, triArea(p, Cc, A) * k];
};
const GC = cen([A, B, Cc]);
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
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; fill?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, fill = true, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.85 + 0.15 * pop(f, start, 30)})`, transformOrigin: '0 50%', background: fill ? color : C.card, color: fill ? '#fff' : color, border: fill ? 'none' : `4px solid ${color}`, borderRadius: 999, padding: fill ? '8px 28px' : '4px 24px', fontSize: Math.max(size, 48), fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  );
};
const Rw: React.FC<{ x?: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ x = 1090, y, tex, start, end, size = 58, color }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 18}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; w?: number; size?: number; border?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w = 780, size = 48, border, style, children }) => (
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

// ---------- the main figure ----------
const NORM: Pt[] = [[0, 1], [-0.929, -0.371], [0.756, -0.655]]; // outward normals of BC, AB, CA
const SIDE_MID: Pt[] = [MBC, MAB, MCA];
type FigProps = {
  P: Pt;
  /** area numbers (PBC, PAB, PCA); slivers (area <= 2.5) are written outside their side */
  nums?: (string | null)[];
  nop?: number[];
  tints?: number[];
  tcol?: string[];
  lift?: number;
  seg?: number;
  segOp?: number;
  dot?: number;
  dotR?: number;
  dotCol?: string;
  pLab?: number;
  verts?: number;
  under?: React.ReactNode;
  children?: React.ReactNode;
};
const Fig: React.FC<FigProps> = ({ P, nums, nop = [1, 1, 1], tints = [0, 0, 0], tcol = COL, lift = 0, seg = 1, segOp = 1, dot = 1, dotR = 16, dotCol = INK, pLab = 0, verts = 1, under, children }) => {
  const pieces: Pt[][] = [[P, B, Cc], [P, A, B], [P, Cc, A]];
  const ar = areasOf(P);
  return (
    <Stage>
      <Poly pts={[A, B, Cc]} fill="#ffffff" />
      {pieces.map((pc, i) => {
        const c = cen(pc);
        const d = Math.hypot(c[0] - GC[0], c[1] - GC[1]) || 1;
        const sh: Pt = [((c[0] - GC[0]) / d) * lift * 34, ((c[1] - GC[1]) / d) * lift * 34];
        return (
          <g key={i} transform={`translate(${sh[0]},${sh[1]})`}>
            <Poly pts={pc} fill={tcol[i]} opacity={0.22 * tints[i]} stroke={lift > 0 ? COL[i] : undefined} width={6} />
          </g>
        );
      })}
      {under}
      <Poly pts={[A, B, Cc]} fill="none" stroke={INK} width={8} />
      {segOp * (1 - lift) > 0 && [A, B, Cc].map((q, i) => <Ln key={i} a={P} b={q} color={INK} width={6} p={seg} opacity={segOp * (1 - lift)} />)}
      {children}
      {dot > 0 && <circle cx={P[0]} cy={P[1]} r={dotR} fill={dotCol} stroke="#fff" strokeWidth={4} opacity={dot} />}
      <STxt x={P[0] + 34} y={P[1] - 50} size={50} o={pLab}>P</STxt>
      {verts > 0 && (
        <>
          <STxt x={A[0] + 46} y={A[1] - 30} size={50} o={verts}>A</STxt>
          <STxt x={B[0] - 46} y={B[1] + 26} size={50} o={verts}>B</STxt>
          <STxt x={Cc[0] + 44} y={Cc[1] + 26} size={50} o={verts}>C</STxt>
        </>
      )}
      {nums &&
        pieces.map((pc, i) => {
          const txt = nums[i];
          if (txt === null || txt === undefined || nop[i] <= 0) return null;
          if (ar[i] > 2.5) {
            const c = cen(pc);
            return <STxt key={i} x={c[0]} y={c[1]} o={nop[i]} color={COL[i]} size={54}>{txt}</STxt>;
          }
          if (i === 0) return <STxt key={i} x={620} y={813} o={nop[i]} color={COL[i]} size={54}>{txt}</STxt>;
          const n = NORM[i];
          const m = SIDE_MID[i];
          const hw = txt.length * 15;
          const off = 34 + hw * Math.abs(n[0]) + 30 * Math.abs(n[1]);
          return (
            <g key={i}>
              <Ln a={[m[0] + n[0] * 6, m[1] + n[1] * 6]} b={[m[0] + n[0] * (off - hw * Math.abs(n[0]) - 4), m[1] + n[1] * (off - 30 * Math.abs(n[1]) - 4)]} color={COL[i]} width={5} opacity={nop[i]} />
              <STxt x={m[0] + n[0] * off} y={m[1] + n[1] * off} o={nop[i]} color={COL[i]} size={54}>{txt}</STxt>
            </g>
          );
        })}
    </Stage>
  );
};
const roundNums = (P: Pt) => areasOf(P).map((v) => String(Math.round(v)));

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
  const px = (b * b + c * c - a * a) / (2 * c);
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
/** sticks end to end inside one 12-unit bar */
const SumBar: React.FC<{ x: number; y: number; sticks: number[]; cols?: string[]; ops?: number[]; o?: number; tickAt?: number }> = ({ x, y, sticks, cols = COL, ops, o = 1, tickAt }) => {
  const id = `bar${x}-${y}`;
  let cx = x;
  return (
    <g opacity={o}>
      <clipPath id={id}><rect x={x} y={y} width={12 * U} height={34} rx={17} /></clipPath>
      <g clipPath={`url(#${id})`}>
        {sticks.map((s, i) => {
          const r = <rect key={i} x={cx} y={y} width={s * U} height={34} fill={cols[i]} opacity={ops ? ops[i] : 1} />;
          cx += s * U;
          return r;
        })}
      </g>
      <rect x={x} y={y} width={12 * U} height={34} fill="none" stroke={INK} strokeWidth={5} rx={17} />
      {tickAt !== undefined && <Ln a={[x + tickAt * U, y - 24]} b={[x + tickAt * U, y + 58]} color={INK} width={7} />}
    </g>
  );
};

// ---------- question card + choices ----------
const CH = [T`\dfrac18`, T`\dfrac14`, T`\dfrac13`, T`\dfrac12`, T`\dfrac34`];
const ChoiceRow: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10 }}>
    {CH.map((c, i) => (
      <div key={i} style={{ background: C.card, borderRadius: 18, padding: '6px 16px', display: 'flex', alignItems: 'center', gap: 8, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: '6px solid transparent' }}>
        <span style={{ color: C.muted, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
        <Tex tex={c} size={68} />
      </div>
    ))}
  </div>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const P = pathP(f, [[0, WINNER], [t(0, 0.55), BORDER], [t(1, 0.1), LOSER], [t(1, 0.8), MIDDLE], [scene.frames, MIDDLE]]);
  const tint = ease(f, wf(scene, 0, 'areas', 0, -6), 16);
  const lift = ease(f, wf(scene, 0, 'sides', 0, -4), 16);
  const P0: Pt = [1200, 640];
  const P1: Pt = [1520, 640];
  const P2: Pt = [1200, 400];
  return (
    <>
      <Fig P={P} tints={[tint, tint, tint]} />
      <Stage>
        <Poly pts={[P0, P1, P2]} fill="none" stroke="#b9bfcc" width={9} dash="18 16" opacity={lift} />
        <Ln a={P0} b={P1} color={G} width={22} opacity={lift} />
        <Ln a={P0} b={P2} color={V} width={22} opacity={lift} />
        <Ln a={P1} b={P2} color={BL} width={22} opacity={lift} />
        <STxt x={1285} y={560} size={110} color={C.muted} o={lift}>?</STxt>
      </Stage>
      <Tag x={1110} y={720} start={wf(scene, 1, 'yes', 0, -8)} color={GR} size={52}>Mostly yes?</Tag>
      <Tag x={1475} y={720} start={wf(scene, 1, 'no', 0, -8)} color={R} size={52}>Mostly no?</Tag>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const drop = ease(f, wf(scene, 0, 'point'), 16);
  const P = mixp([A[0], 90], WINNER, drop);
  const join = ease(f, wf(scene, 1, 'join'), 22);
  const lightPAB = ease(f, wf(scene, 1, 'p a b'), 12);
  const lightPBC = ease(f, wf(scene, 1, 'p b c'), 12);
  const lightPCA = ease(f, wf(scene, 1, 'p c a'), 12);
  return (
    <>
      <Fig P={P} dot={drop} pLab={drop} seg={Math.max(0.001, join)} segOp={join > 0 ? 1 : 0} tints={[lightPBC, lightPAB, lightPCA]} />
      <Card x={1070} y={98} w={810} size={48} style={{ ...fadeUp(f, 0), padding: '14px 32px', lineHeight: 1.25 }}>
        A point P is chosen <Mark on={wf(scene, 0, 'random')}>at random</Mark><br />inside triangle ABC. What is the<br />probability that the <Mark on={wf(scene, 2, 'areas')}>areas</Mark> of<br />triangles PAB, PBC and PCA can<br />be the <Mark on={wf(scene, 2, 'side')}>side lengths of a<br />triangle</Mark>? (A triangle needs each<br />side shorter than the sum of the<br />other two.)
      </Card>
      <div style={fadeUp(f, 0)}>
        <ChoiceRow x={1090} y={632} />
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const P = pathP(f, [[0, LOSER], [t(3, 0), LOSER], [wf(scene, 3, "they're"), WINNER]]);
  const inLoser = f < t(3, 0);
  const nums = inLoser ? ['2', '3', '7'] : ['3', '4', '5'];
  const nop = inLoser
    ? [ease(f, wf(scene, 2, 'two'), 8), ease(f, wf(scene, 2, 'three'), 8), ease(f, wf(scene, 2, 'seven'), 8)]
    : [ease(f, wf(scene, 3, 'three'), 8), ease(f, wf(scene, 3, 'four'), 8), ease(f, wf(scene, 3, 'five'), 8)];
  const st = inLoser ? [2, 3, 7] : [3, 4, 5];
  const tint = ease(f, wf(scene, 0, 'area'), 14);
  const fold = ease(f, wf(scene, 3, 'beats'), 22);
  const barsGone = 1 - ease(f, t(2, 0), 8);
  const barNames = ['PBC', 'PAB', 'PCA'];
  return (
    <>
      <Fig P={P} nums={nums} nop={nop} tints={[tint, tint, tint]} />
      <Stage>
        {barNames.map((n, i) => {
          return <rect key={i} x={1100} y={260 + 90 * i} width={LOSER_AREAS[i] * U * ease(f, wf(scene, 0, 'cut') + 16 * i, 16)} height={34} rx={17} fill={COL[i]} opacity={barsGone} />;
        })}
        <Bench x={1150} y={520} sticks={st} fold={inLoser ? 0 : fold} o={f >= (inLoser ? wf(scene, 2, 'two', 0, 0, 1) : wf(scene, 3, 'three', 0, 0, 1)) ? 1 : 0} />
        {inLoser && <Cross x={1150 + 7 * U + 75} y={543} o={ease(f, wf(scene, 2, 'short'), 8)} />}
        {!inLoser && <Tick x={1150 + 330} y={440} o={ease(f, wf(scene, 3, 'five', 0, 0, 1) + 10, 10)} />}
      </Stage>
      {barNames.map((n, i) => (
        <Lab key={i} x={1640} y={277 + 90 * i} o={ease(f, wf(scene, 0, 'cut') + 16 * i + 10, 10) * barsGone}>
          <span style={{ fontSize: 48, color: COL[i] }}>area of {n}</span>
        </Lab>
      ))}
      <Tag x={1090} y={100} start={wf(scene, 1, 'twelve', 0, -12)} color={V}>whole area = 12</Tag>
      <Rw x={1150} y={200} tex={T`2+3=5<7`} start={wf(scene, 2, 'plus')} end={t(3, 0.05)} color={R} />
      <Rw x={1150} y={200} tex={T`3+4=7>5`} start={wf(scene, 3, 'plus')} color={GR} />
      <Card x={1080} y={640} w={780} size={48} border={V} style={fadeUp(f, wf(scene, 4, 'longest', 0, -6))}>
        <div style={{ fontWeight: 800 }}>Win: longest stick &lt; the other two together</div>
      </Card>
    </>
  );
};

const makePause = (P: Pt, nums: string[], prompt: React.ReactNode, choices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig P={P} pLab={choices ? 1 : 0} nums={nums} tints={[1, 1, 1]} />
      <Card x={1070} y={98} w={810} size={48} style={{ ...fadeUp(f, 0), padding: '14px 32px', lineHeight: 1.25 }}>{prompt}</Card>
      {choices && <div style={fadeUp(f, 0)}><ChoiceRow x={1090} y={384} /></div>}
      <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.5)', transformOrigin: '0 0' }}>
        <Countdown scene={scene} seconds={5} x={2860} y={choices ? 1432 : 1300} tick={TICK} />
      </div>
    </>
  );
};

const Sol1Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const L1 = scene.lines[1].from;
  const keys: [number, Pt][] = [[L1 + 32, WINNER], [L1 + 52, LOSER], [L1 + 84, LOSER], [L1 + 104, MIDDLE], [L1 + 128, MIDDLE], [L1 + 148, BORDER]];
  const P = pathP(f, keys);
  const Pn = pathP(f + 2, keys);
  const moving = Math.hypot(Pn[0] - P[0], Pn[1] - P[1]) > 0.05;
  const lift = ease(f, wf(scene, 0, 'together'), 14) * (1 - ease(f, wf(scene, 0, 'fill'), 14));
  const sd = areasOf(P);
  const showNums = f >= wf(scene, 1, 'sticks') && !moving;
  return (
    <>
      <Fig P={P} tints={[1, 1, 1]} lift={lift} nums={roundNums(P)} nop={[showNums ? 1 : 0, showNums ? 1 : 0, showNums ? 1 : 0]} />
      <Stage>
        <SumBar x={1100} y={650} sticks={sd} o={ease(f, wf(scene, 1, 'sticks'), 12)} />
      </Stage>
      <Card x={1080} y={200} w={780} border={G} size={50} style={{ opacity: ease(f, wf(scene, 1, 'whole'), 12), fontWeight: 800 }}>
        <span style={{ color: G }}>PBC</span> + <span style={{ color: V }}>PAB</span> + <span style={{ color: BL }}>PCA</span> = 12
      </Card>
    </>
  );
};

const Sol1Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const X = 700; // bar x, 12 units = 600 px
  const Y = 420;
  const phase = f < t(1, 0) ? 0 : f < wf(scene, 2, 'every') ? 1 : 2;
  const others = phase === 1 ? ease(f, wf(scene, 1, 'other'), 10) : 0;
  return (
    <>
      <Stage>
        {phase < 2
          ? <SumBar x={X} y={Y} sticks={[6.8, 3, 2.2]} cols={[V, BL, G]} ops={[ease(f, wf(scene, 0, 'one'), 12), others, others]} />
          : <SumBar x={X} y={Y} sticks={[4, 3.5, 4.5]} />}
        {phase === 1 && <Bench x={X} y={620} sticks={[2.2, 6.8, 3]} o={ease(f, wf(scene, 1, 'less'), 10)} />}
        <Ln a={[X + 300, Y - 40]} b={[X + 300, Y + 74]} color={INK} width={8} />
        <Cross x={X + 6.8 * U + 80} y={643} o={phase === 1 ? ease(f, wf(scene, 1, 'so'), 8) : 0} />
        <Tick x={X + 300} y={Y + 160} o={phase === 2 ? ease(f, wf(scene, 2, 'triangle'), 10) : 0} />
      </Stage>
      <Lab x={X + 300} y={Y - 80} o={ease(f, wf(scene, 0, 'six'), 8)}><span style={{ fontSize: 56 }}>6</span></Lab>
      <Lab x={X + 170} y={Y + 115} o={phase < 2 ? ease(f, wf(scene, 0, 'or'), 10) : 0}><span style={{ fontSize: 56, color: V }}>&ge; 6</span></Lab>
      <Lab x={X + 470} y={Y + 115} o={phase === 1 ? ease(f, wf(scene, 1, 'less'), 10) : 0}><span style={{ fontSize: 56, color: BL }}>&le; 6</span></Lab>
      <Rw x={X} y={620} tex={T`12-(\text{under }6)>6`} start={wf(scene, 2, 'more')} end={t(3, 0.0)} size={58} />
      <Card x={640} y={150} w={780} border={V} size={56} style={{ ...fadeUp(f, wf(scene, 3, 'every')), fontWeight: 800, textAlign: 'center' }}>every stick &lt; 6</Card>
      <Tag x={1440} y={168} start={wf(scene, 3, 'half')} color={V}>half of 12</Tag>
    </>
  );
};

const Sol1Cut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const onLine: Pt = [WINNER[0], 480];
  const above: Pt = [WINNER[0], 430];
  const P = pathP(f, [[wf(scene, 1, 'on'), WINNER], [wf(scene, 1, 'above'), onLine], [wf(scene, 1, 'above') + 16, onLine], [wf(scene, 1, 'above') + 34, above]]);
  const isAbove = f > wf(scene, 1, 'above') + 14;
  const line = ease(f, wf(scene, 1, 'when'), 16);
  const piece = 1 - ease(f, t(2, 0), 10);
  const corner = ease(f, wf(scene, 2, 'top'), 16);
  const rc = ease(f, wf(scene, 4, 'corner c', 1), 16); // "corner c"
  const lc = ease(f, wf(scene, 4, 'corner b', 1), 16); // "corner b"
  const tri = ease(f, wf(scene, 6, 'leaves'), 20);
  const rain = f - t(7, 0.05);
  const rnd = mulberry32(2026);
  const dots = Array.from({ length: 72 }, () => {
    let r = rnd();
    let s = rnd();
    if (r + s > 1) { r = 1 - r; s = 1 - s; }
    const p: Pt = [A[0] + r * (B[0] - A[0]) + s * (Cc[0] - A[0]), A[1] + r * (B[1] - A[1]) + s * (Cc[1] - A[1])];
    return { p, win: areasOf(p).every((v) => v < 6) };
  });
  const midPulse = pulse(f, wf(scene, 5, 'touch'), 40);
  const fadeQ = 1 - ease(f, t(7, 0), 10);
  const hOn = ease(f, t(0, 0.1), 14) * (1 - ease(f, t(2, 0), 10));
  const ft: Pt = [P[0], 780];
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
      <Fig P={P} pLab={0} tints={[piece, 0, 0]} tcol={[isAbove ? R : G, V, BL]} dot={1 - ease(f, t(3, 0), 10)} segOp={f < t(2, 0) ? 1 : 0} under={cornersPolys}>
        <Ln a={B} b={Cc} color={G} width={16} opacity={hOn} />
        <Ln a={P} b={ft} color={INK} width={6} dash="12 10" opacity={hOn} />
        <Ln a={MAB} b={MCA} color={INK} width={8} p={line} />
        {rc > 0 && <Ln a={MCA} b={MBC} color={INK} width={8} p={rc} />}
        {lc > 0 && <Ln a={MAB} b={MBC} color={INK} width={8} p={lc} />}
        {[MAB, MBC, MCA].map((m, i) => <circle key={i} cx={m[0]} cy={m[1]} r={12 + 12 * midPulse} fill={INK} opacity={ease(f, wf(scene, 5, 'touch'), 8)} />)}
        {dots.map((d, i) => rain > i * 3 ? <circle key={i} cx={d.p[0]} cy={d.p[1]} r={10} fill={d.win ? GR : R} stroke="#fff" strokeWidth={3} opacity={Math.min(1, (rain - i * 3) / 6)} /> : null)}
      </Fig>
      <Tag x={1090} y={110} start={wf(scene, 1, 'half')} end={t(2, 0)} color={V} size={52}>½ area → ½ height</Tag>
      <Tag x={500} y={512} start={wf(scene, 2, 'half')} end={t(4, 0)} color={C.violet}>½ base</Tag>
      <Tag x={630} y={262} start={wf(scene, 2, 'half', 0, 0, 1)} end={t(4, 0)} color={C.violet}>½ height</Tag>
      <Lab x={527} y={405} o={ease(f, wf(scene, 3, 'over'), 10) * fadeQ}><span style={{ fontSize: 60, color: R }}>1/4</span></Lab>
      <Lab x={787} y={690} o={ease(f, wf(scene, 5, 'one'), 10) * fadeQ}><span style={{ fontSize: 60, color: R }}>1/4</span></Lab>
      <Lab x={407} y={690} o={ease(f, wf(scene, 5, 'over'), 10) * fadeQ}><span style={{ fontSize: 60, color: R }}>1/4</span></Lab>
      <Rw y={110} tex={T`\dfrac12\times\dfrac12=\dfrac14`} start={wf(scene, 3, 'one')} end={t(4, 0)} size={72} />
      <Tag x={1090} y={150} start={wf(scene, 4, 'corner c', 1)} end={t(6, 0)} color={V}>PAB too big near C</Tag>
      <Tag x={1090} y={260} start={wf(scene, 4, 'corner b', 1)} end={t(6, 0)} color={BL}>PCA too big near B</Tag>
      <Rw y={110} tex={T`\dfrac14+\dfrac14+\dfrac14=\dfrac34`} start={wf(scene, 6, 'three')} size={72} color={R} />
      <Rw y={320} tex={T`1-\dfrac34=\dfrac14`} start={wf(scene, 6, 'leaves')} size={72} color={GR} />
      <Badge x={1090} y={550} start={wf(scene, 7, 'answer')}>B · 1/4</Badge>
      <Chime at={lineEnd(scene, 7)} />
      <Confetti x={1450} y={700} start={lineEnd(scene, 7)} seed={5} />
    </>
  );
};

const Sol2Spots: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const CORNER = S(11.4, 0.3, 0.3);
  const slide0 = wf(scene, 4, 'border');
  const Pp = pathP(f, [
    [t(1, 0.0), WINNER], [wf(scene, 1, 'at') + 20, MIDDLE], [t(2, 0.0), MIDDLE], [wf(scene, 2, 'to'), CORNER], [t(3, 0.0), CORNER], [wf(scene, 3, 'what') + 24, BORDER],
    [slide0, BORDER], [slide0 + 26, S(6, 6, 0)], [slide0 + 52, S(6, 0, 6)],
  ]);
  const phase = f < t(2, 0) ? 1 : f < t(3, 0) ? 2 : 3;
  const st = [[4, 4, 4], [4, 4, 4], [11.4, 0.3, 0.3], [6, 2, 4]][phase];
  const sliding = f >= slide0;
  const nums = [['4', '4', '4'], ['4', '4', '4'], ['almost 12', 'tiny', 'tiny'], ['6', '2', '4']][phase];
  const nop = phase === 1
    ? [ease(f, wf(scene, 1, 'four'), 8), ease(f, wf(scene, 1, 'four', 0, 0, 1), 8), ease(f, wf(scene, 1, 'four', 0, 0, 2), 8)]
    : phase === 2
      ? [ease(f, wf(scene, 2, 'almost'), 8), ease(f, wf(scene, 2, 'other'), 8), ease(f, wf(scene, 2, 'other'), 8)]
      : [ease(f, wf(scene, 3, 'six'), 8), ease(f, wf(scene, 3, 'other'), 8), ease(f, wf(scene, 3, 'other'), 8)];
  const lines = ease(f, slide0, 30);
  const all = ease(f, wf(scene, 4, 'three'), 18);
  const icon = ease(f, wf(scene, 0, 'spin'), 12) * (1 - ease(f, t(1, 0.0), 8));
  return (
    <>
      <Fig P={Pp} dot={(f < t(1, 0) ? 0 : 1) * (1 - all)} segOp={(f < t(1, 0) ? 0 : 1) * (1 - all)} nums={sliding ? undefined : nums} nop={nop}>
        <Ln a={MAB} b={MCA} color={INK} width={8} p={lines} />
        {all > 0 && <><Ln a={MCA} b={MBC} color={INK} width={8} p={all} /><Ln a={MAB} b={MBC} color={INK} width={8} p={all} />{[MAB, MBC, MCA].map((m, i) => <circle key={i} cx={m[0]} cy={m[1]} r={13} fill={INK} opacity={all} />)}</>}
      </Fig>
      <Tag x={1090} y={110} start={wf(scene, 0, 'sticks')} color={V}>sticks add up to 12</Tag>
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: icon }} viewBox="0 0 1920 1080">
        <polygon points="1300,420 1500,420 1400,260" fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M1560 400 A 90 90 0 1 0 1470 250" fill="none" stroke={V} strokeWidth={9} strokeLinecap="round" />
        <polygon points="1470,222 1510,250 1462,276" fill={V} />
      </svg>
      <Stage>
        {f >= wf(scene, 1, 'areas') && f < slide0 && <Bench x={1150} y={500} sticks={st} fold={phase === 1 ? ease(f, wf(scene, 1, 'triangle', 0, -14), 20) : 0} />}
        {phase === 1 && f >= wf(scene, 1, 'triangle') && <Tick x={1150 + 330} y={440} o={ease(f, wf(scene, 1, 'triangle', 0, 6), 8)} />}
        {phase === 2 && f >= wf(scene, 2, 'no') && <Cross x={1310} y={498} o={ease(f, wf(scene, 2, 'no'), 8)} />}
      </Stage>
      <Rw x={1150} y={300} tex={T`2+4=6`} start={wf(scene, 3, 'add')} end={t(4, 0)} size={60} />
      <Tag x={1150} y={640} start={wf(scene, 3, 'triangle')} end={slide0} color={R}>flat: no triangle</Tag>
      <Tag x={1090} y={220} start={wf(scene, 4, 'border')} color={V}>the border: one stick = 6</Tag>
    </>
  );
};

// ---------- half turns ----------
type Flap = { tri: Pt[]; o: Pt };
const FLAPS: Flap[] = [
  { tri: [A, MAB, MCA], o: [550, 480] },
  { tri: [Cc, MCA, MBC], o: [680, 630] },
  { tri: [B, MAB, MBC], o: [490, 630] },
];
const FlapG: React.FC<{ flap: Flap; deg: number; children?: React.ReactNode }> = ({ flap, deg, children }) => (
  <g transform={`rotate(${deg} ${flap.o[0]} ${flap.o[1]})`}>
    <Poly pts={flap.tri} fill="#ece9ff" stroke={V} width={7} />
    {children}
  </g>
);

const Sol2Spin: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const L1 = scene.lines[1].from;
  const L2 = scene.lines[2].from;
  const turn = (a: number, b: number, c: number, d: number) => 180 * (ease(f, a, b) - ease(f, c, d));
  const d0 = f < t(1, 0) + 30 ? turn(wf(scene, 0, 'half'), 28, t(1, 0.02), 18) : 0;
  const dC = turn(L1 + 18, 22, L1 + 48, 14);
  const dB = turn(L1 + 64, 22, L1 + 96, 16);
  const dT = f >= L2 ? turn(L2 + 36, 24, wf(scene, 2, 'spin'), 28) : 0;
  const inL2 = f >= L2;
  const degTop = inL2 ? dT : d0;
  const MW: Pt = PARTNER;
  const link = ease(f, wf(scene, 2, 'here', 0, -10), 12);
  const inL3 = f >= t(3, 0) && f < t(4, 0);
  const inL4 = f >= t(4, 0);
  const four = ease(f, wf(scene, 4, 'partners'), 14);
  const paint = ease(f, wf(scene, 4, 'one'), 16);
  const nums3 = ['9', '2', '1'];
  const nums2 = ['3', '4', '5'];
  const nop2 = [ease(f, wf(scene, 2, 'three'), 8), ease(f, wf(scene, 2, 'four'), 8), ease(f, wf(scene, 2, 'five'), 8)];
  const nop3 = [ease(f, wf(scene, 3, 'nine'), 8), ease(f, wf(scene, 3, 'two'), 8), ease(f, wf(scene, 3, 'one'), 8)];
  const numsGo = 1 - ease(f, wf(scene, 2, 'back'), 12); // 3, 4, 5 and their pieces leave as the corner spins back
  const showTop = degTop > 0.5 && degTop < 179.5 ? true : degTop >= 179.5 || degTop > 0.5;
  return (
    <>
      <Fig P={inL3 ? MW : WINNER} segOp={inL3 ? 1 : inL2 && !inL4 ? numsGo : 0} dot={0} nums={inL3 ? nums3 : inL2 && !inL4 ? nums2 : undefined} nop={inL3 ? nop3 : nop2.map((o) => o * numsGo)}
        under={<>
          {paint > 0 && <><Poly pts={FLAPS[0].tri} fill={R} opacity={0.18 * paint} /><Poly pts={FLAPS[1].tri} fill={R} opacity={0.18 * paint} /><Poly pts={FLAPS[2].tri} fill={R} opacity={0.18 * paint} /><Poly pts={[MAB, MBC, MCA]} fill={GR} opacity={0.3 * paint} /></>}
          <Poly pts={[MAB, MBC, MCA]} fill="none" stroke="#b9bfcc" width={5} />
        </>}>
        {showTop && degTop > 0.5 && <Ln a={MAB} b={MCA} color={INK} width={6} dash="12 10" />}
        {degTop > 0.5 && !inL3 && !inL4 && <FlapG flap={FLAPS[0]} deg={degTop}>{inL2 ? <circle cx={MW[0]} cy={MW[1]} r={16} fill={INK} stroke="#fff" strokeWidth={4} /> : null}</FlapG>}
        {dC > 0.5 && <FlapG flap={FLAPS[1]} deg={dC} />}
        {dB > 0.5 && <FlapG flap={FLAPS[2]} deg={dB} />}
        {inL2 && !inL3 && !inL4 && <circle cx={WINNER[0]} cy={WINNER[1]} r={16} fill={INK} stroke="#fff" strokeWidth={4} />}
        {inL2 && !inL3 && !inL4 && link > 0 && <><Ln a={WINNER} b={MW} color={INK} width={5} dash="12 12" opacity={link} /><circle cx={MW[0]} cy={MW[1]} r={16} fill={INK} stroke="#fff" strokeWidth={4} opacity={link} /></>}
        {inL3 && <circle cx={MW[0]} cy={MW[1]} r={16} fill={R} stroke="#fff" strokeWidth={4} />}
        {inL4 && (
          <>
            <circle cx={MW[0]} cy={MW[1]} r={16} fill={R} stroke="#fff" strokeWidth={4} />
            {[S(3, 8, 1), S(3, 2, 7)].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={16} fill={R} stroke="#fff" strokeWidth={4} opacity={four} />)}
            <circle cx={WINNER[0]} cy={WINNER[1]} r={18} fill={GR} stroke="#fff" strokeWidth={4} />
          </>
        )}
      </Fig>
      <Tag x={1090} y={150} start={wf(scene, 0, 'half')} end={t(1, 0)} color={V}>half turn</Tag>
      <Tag x={1090} y={150} start={wf(scene, 2, 'five')} end={t(3, 0)} color={GR}>winner: 3, 4, 5</Tag>
      <Tag x={1090} y={150} start={wf(scene, 1, 'four')} end={t(2, 0)} color={GR}>4 equal triangles</Tag>
      <Stage>
        {inL3 && <Bench x={1150} y={520} sticks={[9, 2, 1]} o={ease(f, wf(scene, 3, 'nine'), 8)} />}
        {inL3 && <Cross x={1150 + 9 * U + 80} y={543} o={ease(f, wf(scene, 3, 'loses', 0, -10), 8)} />}
      </Stage>
      <Tag x={1130} y={150} start={wf(scene, 4, 'one', 0, 0, 1)} end={t(5, 0)} color={V}>1 out of 4</Tag>
      <Rw x={1130} y={270} tex={T`\dfrac14`} start={wf(scene, 4, 'out')} end={t(5, 0)} size={96} color={GR} />
      <Tag x={1090} y={150} start={t(5, 0.0)} end={t(6, 0)} color={GR} fill={false}>Mostly yes?</Tag>
      <Tag x={1450} y={150} start={t(5, 0.0)} end={wf(scene, 5, 'no')} color={R} fill={false}>Mostly no?</Tag>
      <Tag x={1450} y={150} start={wf(scene, 5, 'no')} end={t(6, 0)} color={R}>Mostly no?</Tag>
      <Rw x={1130} y={290} tex={T`\dfrac34\ \text{lose}\quad\dfrac14\ \text{win}`} start={wf(scene, 5, 'losing')} end={t(6, 0)} size={72} />
      <Tag x={1090} y={510} start={wf(scene, 5, 'three')} end={t(6, 0)} color={V}>3 times as likely</Tag>
      <Card x={1080} y={150} w={780} border={V} size={48} style={{ ...fadeUp(f, wf(scene, 6, 'pick')), fontWeight: 800 }}>
        Use it when a few special spots show the border.
      </Card>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const tA = wf(scene, 5, 'one', 0, -14); // choice C's result stays up 2 s
  const ci = f >= tA ? 3 : f >= t(4) ? 2 : f >= t(2) ? 1 : 0;
  const cardTxt = ['E · 3/4', 'D · 1/2', 'C · 1/3', 'A · 1/8'];
  const corners = ease(f, wf(scene, 0, 'all'), 14) * (1 - ease(f, t(1, 0), 10));
  const cornersKeep = ease(f, wf(scene, 0, 'all'), 14) * (1 - ease(f, t(2, 0), 10));
  const middle = ease(f, wf(scene, 1, 'left'), 14) * (1 - ease(f, t(2, 0), 10));
  const barO = ease(f, wf(scene, 2, 'half'), 10) * (1 - ease(f, t(3, 0), 10));
  const oneLine = ease(f, wf(scene, 3, 'limits'), 14);
  const below = ease(f, wf(scene, 3, "isn't"), 14) * (1 - ease(f, wf(scene, 3, 'three'), 10));
  const three = ease(f, wf(scene, 3, 'three'), 14);
  const gone = 1 - ease(f, tA, 10);
  const partWin = ease(f, wf(scene, 4, 'winning'), 14) * gone;
  const parts = ease(f, wf(scene, 4, 'three', 0, 0, 1), 14) * gone;
  const below2 = ease(f, wf(scene, 6, 'really'), 14);
  const lineOn = (f >= t(3, 0) && f < t(4, 0)) || (f >= t(6, 0));
  const allLines = (f >= t(3, 0) && f < t(4, 0) && three > 0) || partWin > 0 || middle > 0 || cornersKeep > 0;
  return (
    <>
      <Fig P={WINNER} segOp={0} dot={0} under={<>
        <Poly pts={[A, MAB, MCA]} fill={R} opacity={0.18 * Math.max(cornersKeep, parts)} />
        <Poly pts={[Cc, MCA, MBC]} fill={R} opacity={0.18 * Math.max(cornersKeep, parts)} />
        <Poly pts={[B, MAB, MBC]} fill={R} opacity={0.18 * Math.max(cornersKeep, parts)} />
        <Poly pts={[MAB, MBC, MCA]} fill={GR} opacity={0.28 * Math.max(middle, partWin)} />
        {below > 0 && <Poly pts={[MAB, MCA, Cc, B]} fill={GR} opacity={0.25 * below} />}
        {below2 > 0 && <Poly pts={[MAB, MCA, Cc, B]} fill={GR} opacity={0.25 * below2} />}
      </>}>
        {(lineOn || allLines) && <Ln a={MAB} b={MCA} color={INK} width={7} p={f >= t(6, 0) ? 1 : f >= t(3, 0) ? oneLine : 1} />}
        {(allLines && (f < t(3, 0) || f >= t(4, 0) ? true : three > 0)) && <><Ln a={MCA} b={MBC} color={INK} width={7} p={f >= t(3, 0) && f < t(4, 0) ? three : 1} /><Ln a={MAB} b={MBC} color={INK} width={7} p={f >= t(3, 0) && f < t(4, 0) ? three : 1} /></>}
        {partWin > 0 && <Poly pts={[MAB, MBC, MCA]} fill="none" stroke={GR} width={7} />}
      </Fig>
      <Card x={1080} y={100} w={560} border={R} style={{ fontSize: 60, fontWeight: 900, textAlign: 'center', padding: '12px 24px' }}>
        <span style={{ color: R }}>{cardTxt[ci]}</span>
      </Card>
      <Rw x={1090} y={260} tex={T`\dfrac34`} start={wf(scene, 0, 'three')} end={t(1, 0)} size={96} color={R} />
      <Tag x={1290} y={280} start={wf(scene, 0, 'losing')} end={t(1, 0)} color={R}>losing</Tag>
      <Rw x={1090} y={290} tex={T`1-\dfrac34=\dfrac14`} start={wf(scene, 1, 'winning')} end={t(2, 0)} size={72} color={GR} />
      <Stage>
        <SumBar x={1100} y={300} sticks={[6]} cols={[V]} o={barO} />
        {[0, 1, 2, 3].map((i) => {
          const o = ease(f, i === 0 ? wf(scene, 4, 'winning') : wf(scene, 4, 'three', 0, 0, 1) + 8 * i, 8) * gone;
          return <rect key={i} x={1100 + i * 110} y={300} width={90} height={90} rx={18} fill={i === 0 ? GR : R} opacity={o} />;
        })}
      </Stage>
      <Lab x={1250} y={380} o={barO}><span style={{ fontSize: 56, color: V }}>6 of 12</span></Lab>
      <Lab x={400} y={620} o={below}><Tex tex={T`\dfrac34`} size={80} color={GR} /></Lab>
      <Tag x={1090} y={440} start={wf(scene, 3, "isn't")} end={t(4, 0)} color={R}>not the share of dots</Tag>
      <Tag x={1090} y={560} start={wf(scene, 3, 'three')} end={t(4, 0)} color={R}>three limits, not one</Tag>
      <Tag x={1090} y={440} start={wf(scene, 4, 'losing')} end={tA} color={V}>1 win vs 3 lose</Tag>
      <Rw x={1090} y={550} tex={T`\dfrac{1}{1+3}=\dfrac14`} start={wf(scene, 4, 'but')} end={tA} size={72} color={GR} />
      <Rw x={1090} y={270} tex={T`\dfrac12\times\dfrac12\times\dfrac12=\dfrac18`} start={wf(scene, 5, 'two')} end={t(6, 0)} size={72} color={R} />
      <Rw x={1090} y={290} tex={T`\dfrac34\ \text{stay under }6`} start={wf(scene, 6, 'three')} size={72} color={GR} />
      <Tag x={1090} y={510} start={wf(scene, 6, 'linked')} color={V}>linked: sum is always 12</Tag>
    </>
  );
};

// ---------- variant ----------
const VD = S(10, 1, 1);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const on = f >= t(2, 0.0);
  return (
    <>
      <Fig P={on ? VD : WINNER} segOp={on ? 1 : 0} dot={on ? 1 : 0} nums={['10', '1', '1']} nop={[ease(f, wf(scene, 2, 'ten'), 8), ease(f, wf(scene, 2, 'one'), 8), ease(f, wf(scene, 2, 'one', 0, 0, 1), 8)]} tints={[on ? 1 : 0, on ? 1 : 0, on ? 1 : 0]} />
      <Tag x={1090} y={100} start={t(0, 0.0)} color={V}>whole area = 12</Tag>
      <Tag x={1090} y={200} start={wf(scene, 0, 'new')} color={GR}>New test</Tag>
      <Card x={1080} y={305} w={780} border={V} size={48} style={{ ...fadeUp(f, wf(scene, 1, 'one')), fontWeight: 800 }}>
        one area &gt; 3 × (the other two together)
      </Card>
      <Rw x={1180} y={515} tex={T`1+1=2`} start={wf(scene, 2, 'plus')} size={60} />
      <Rw x={1180} y={605} tex={T`3\times2=6`} start={wf(scene, 2, 'three')} size={60} />
      <Rw x={1180} y={695} tex={T`10>6`} start={wf(scene, 2, 'ten', 0, 0, 1)} size={60} color={GR} />
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }} viewBox="0 0 1920 1080"><Tick x={1450} y={730} o={ease(f, wf(scene, 2, 'beats'), 10)} /></svg>
    </>
  );
};

const VarAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const L1: Pt = [420, 330];
  const L2: Pt = [610, 330];
  const CC1: Pt = [870, 630];
  const CC2: Pt = [810, 780];
  const BB1: Pt = [300, 630];
  const BB2: Pt = [430, 780];
  const line = ease(f, wf(scene, 2, 'over'), 16);
  const top = ease(f, wf(scene, 2, 'way'), 16);
  const others = ease(f, wf(scene, 4, 'three'), 16);
  const bar = ease(f, wf(scene, 0, 'twelve'), 12);
  const nine = ease(f, wf(scene, 0, 'nine'), 14);
  const three = ease(f, wf(scene, 0, 'share'), 14);
  const P9 = 9 * U;
  return (
    <>
      <Fig P={WINNER} segOp={0} dot={0} under={<>
        <Poly pts={[A, L1, L2]} fill={GR} opacity={0.3 * top} />
        <Poly pts={[Cc, CC1, CC2]} fill={GR} opacity={0.3 * others} />
        <Poly pts={[B, BB1, BB2]} fill={GR} opacity={0.3 * others} />
      </>}>
        <Ln a={L1} b={L2} color={INK} width={7} p={line} dash="14 10" />
        {others > 0 && <><Ln a={CC1} b={CC2} color={INK} width={7} p={others} dash="14 10" /><Ln a={BB1} b={BB2} color={INK} width={7} p={others} dash="14 10" /></>}
      </Fig>
      <Stage>
        <SumBar x={1100} y={210} sticks={[9 * nine, 3 * three]} cols={[V, C.muted]} o={bar} />
      </Stage>
      <Lab x={1100 + P9 / 2} y={175} o={nine}><span style={{ fontSize: 48, color: V }}>9</span></Lab>
      <Lab x={1100 + P9 + 75} y={175} o={three}><span style={{ fontSize: 48, color: C.muted }}>3</span></Lab>
      <Rw x={1130} y={280} tex={T`3\times3=9`} start={wf(scene, 1, 'times')} end={t(2, 0)} size={60} />
      <Tag x={1450} y={285} start={wf(scene, 1, 'border')} end={t(2, 0)} color={V}>border</Tag>
      <Rw x={1130} y={370} tex={T`\text{long stick}>9`} start={wf(scene, 1, 'long')} end={t(2, 0)} size={60} />
      <Rw x={1130} y={280} tex={T`9=\dfrac34\cdot12`} start={wf(scene, 2, 'nine')} end={t(3, 0)} size={72} />
      <Tag x={670} y={318} start={wf(scene, 3, 'quarter')} color={V}>1/4 base</Tag>
      <Tag x={600} y={212} start={wf(scene, 3, 'quarter', 0, 0, 1)} color={V}>1/4 height</Tag>
      <Rw x={1130} y={280} tex={T`\dfrac14\times\dfrac14=\dfrac1{16}`} start={wf(scene, 3, 'one', 0, 0, 1)} size={72} />
      <Rw x={1130} y={490} tex={T`9+9=18>12`} start={wf(scene, 4, 'both')} size={60} />
      <Rw x={1130} y={600} tex={T`3\times\dfrac1{16}=\dfrac3{16}`} start={wf(scene, 5, 'one')} size={72} color={GR} />
      <Chime at={lineEnd(scene, 5)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const lines = ease(f, wf(scene, 1, 'line'), 20);
  const mid = ease(f, wf(scene, 1, 'share'), 16);
  return (
    <>
      <Fig P={WINNER} segOp={0} dot={0} under={<Poly pts={[MAB, MBC, MCA]} fill={GR} opacity={0.3 * mid} />}>
        <Ln a={MAB} b={MCA} color={INK} width={7} p={lines} />
        <Ln a={MCA} b={MBC} color={INK} width={7} p={lines} />
        <Ln a={MAB} b={MBC} color={INK} width={7} p={lines} />
      </Fig>
      <Stage><SumBar x={1100} y={190} sticks={[4, 3.5, 4.5]} o={ease(f, wf(scene, 0, 'three'), 12)} tickAt={6} /></Stage>
      <Lab x={1400} y={128} o={ease(f, wf(scene, 0, 'half'), 10)}><span style={{ fontSize: 52 }}>half = 6</span></Lab>
      <Rw x={1100} y={300} tex={T`\text{limit}\to\text{line}`} start={wf(scene, 1, 'limit')} size={60} />
      <Rw x={1100} y={440} tex={T`\dfrac{\text{winners}}{\text{whole}}=\dfrac14`} start={wf(scene, 1, 'share')} size={72} color={GR} />
      <SignOff start={t(2, 0.1)} text="Happy solving!" />
    </>
  );
};

const PAUSE1 = <>Random point P in triangle ABC: what is the chance that the areas of PAB, PBC and PCA can be the sides of a triangle?</>;
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(WINNER, [], PAUSE1, true),
  'sol1-sum': Sol1Sum,
  'sol1-rule': Sol1Rule,
  'sol1-cut': Sol1Cut,
  'sol2-spots': Sol2Spots,
  'sol2-spin': Sol2Spin,
  traps: Traps,
  variant: Variant,
  try2: makePause(VD, ['10', '1', '1'], <>New test: one area is more than three times the other two together. What is the chance?</>, false),
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail: the dot with its three tinted pieces, a "?" on the dot. No numbers, midpoint lines or answer.
export const Thumb: React.FC = () => {
  const P = S(4.5, 2.7, 4.8);
  const ox = -150;
  const oy = -120;
  const sh = (p: Pt): Pt => [p[0] + ox, p[1] + oy];
  const pieces: Pt[][] = [[P, B, Cc], [P, A, B], [P, Cc, A]];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<div>What Are</div>, <div>the <span style={{ color: R }}>Odds?</span></div>]}>
      <svg viewBox="60 20 800 700" style={{ width: '100%', height: '100%' }}>
        {pieces.map((pc, i) => <polygon key={i} points={pc.map((p) => sh(p).join(',')).join(' ')} fill={COL[i]} opacity={0.4} />)}
        <polygon points={[A, B, Cc].map((p) => sh(p).join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
        {[A, B, Cc].map((q, i) => <Ln key={i} a={sh(P)} b={sh(q)} color={INK} width={9} />)}
        <circle cx={sh(P)[0]} cy={sh(P)[1]} r={26} fill={INK} stroke="#fff" strokeWidth={6} />
        <STxt x={sh(P)[0]} y={sh(P)[1] - 70} size={100} color={V}>?</STxt>
      </svg>
    </ThumbFrame>
  );
};
