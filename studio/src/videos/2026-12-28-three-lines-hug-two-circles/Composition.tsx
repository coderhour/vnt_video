import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-three-lines-hug-two-circles';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths units, y up, tip P at the origin) ----------
const geo = (r: number, R: number, xe: number, ne: number) => {
  const s = (R - r) / (R + r); // sin of the half tip angle
  const a = Math.asin(s);
  const t = Math.tan(a);
  const d1 = r / s;
  const d2 = R / s;
  const nx = d1 + r;
  return {
    r, R, s, a, t, d1, d2, nx, xe, ne,
    O1: [d1, 0] as Pt, O2: [d2, 0] as Pt, N: [nx, 0] as Pt,
    Q: [nx, nx * t] as Pt, Q2: [nx, -nx * t] as Pt,
    T1: [d1 - r * s, r * Math.cos(a)] as Pt, T1b: [d1 - r * s, -r * Math.cos(a)] as Pt,
    T2: [d2 - R * s, R * Math.cos(a)] as Pt,
  };
};
type G = ReturnType<typeof geo>;
const G1 = geo(1, 3, 5.6, 2.5);
const GV = geo(4, 36, 18, 14);
const R3 = Math.sqrt(3);

type Map = (p: Pt) => Pt;
type VP = [number, number, number];
const view = (ox: number, oy: number, k: number): Map => (p) => [ox + p[0] * k, oy - p[1] * k];
const vmap = (v: VP) => view(v[0], v[1], v[2]);
const lerpV = (a: VP, b: VP, t: number): VP => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const FULLP: VP = [60, 510, 92];
const ZOOMP: VP = [130, 510, 180];
const VFULLP: VP = [60, 510, 8];
const VZOOMP: VP = [120, 510, 26];
const FULL = vmap(FULLP);
const ZOOM = vmap(ZOOMP);
const unit = (m: Map) => Math.hypot(m([1, 0])[0] - m([0, 0])[0], m([1, 0])[1] - m([0, 0])[1]);
const CLIPZ: [number, number, number, number] = [40, 190, 920, 835];

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws when the phrase is not spoken. */
const wf = (s: Scene, i: number, phrase: string, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) return s.lines[i].from + ws[k][1] + off;
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const mix = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const deg = (x: number) => (x * Math.PI) / 180;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- drawing helpers (pixels, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 8, o = 1, dash, p = 1 }) => {
  if (o <= 0 || p <= 0) return null;
  const e = mix(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke="#ffffff" strokeWidth={10} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 9, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);
const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 28 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={8} opacity={o} />);

const Tri: React.FC<{ pts: Pt[]; fill?: string; fo?: number; stroke?: string; w?: number; o?: number }> = ({ pts, fill = 'none', fo = 0.25, stroke = 'none', w = 6, o = 1 }) =>
  o <= 0 ? null : <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} fillOpacity={fo} stroke={stroke} strokeWidth={w} strokeLinejoin="round" opacity={o} />;

const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o: number }> = ({ p, q, n, color, o }) => {
  if (o <= 0) return null;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / len;
  const uy = (q[1] - p[1]) / len;
  const mx = (p[0] + q[0]) / 2;
  const my = (p[1] + q[1]) / 2;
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

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 22 }) => {
  if (o <= 0) return null;
  const n = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const d1 = n(t, toward);
  const d2 = n(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

/** Angle arc at c from maths angle a0 to a1 (degrees, ccw from +x). */
const Arc: React.FC<{ c: Pt; a0: number; a1: number; rad: number; color: string; o?: number; w?: number }> = ({ c, a0, a1, rad, color, o = 1, w = 8 }) => {
  if (o <= 0) return null;
  const p = (a: number): Pt => [c[0] + rad * Math.cos(deg(a)), c[1] - rad * Math.sin(deg(a))];
  const s = p(a0);
  const e = p(a1);
  return <path d={`M ${s[0]} ${s[1]} A ${rad} ${rad} 0 0 ${a1 > a0 ? 0 : 1} ${e[0]} ${e[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};

/** Bracket parallel to p→q, pushed `off` px to the side (screen +y when off > 0 for a horizontal pq). */
const Brace: React.FC<{ a: Pt; b: Pt; off: number; color: string; o?: number; p?: number }> = ({ a, b, off, color, o = 1, p = 1 }) => {
  if (o <= 0) return null;
  const A: Pt = [a[0], a[1] + off];
  const B: Pt = [b[0], b[1] + off];
  const e = mix(A, B, p);
  const sg = off > 0 ? -1 : 1;
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      <line x1={A[0]} y1={A[1]} x2={e[0]} y2={e[1]} />
      <line x1={A[0]} y1={A[1]} x2={A[0]} y2={A[1] + 18 * sg} />
      {p >= 1 && <line x1={B[0]} y1={B[1]} x2={B[0]} y2={B[1] + 18 * sg} />}
    </g>
  );
};

// ---------- the snowman ----------
type SnowP = {
  g: G;
  m: Map;
  hat?: number; // fill of the hat triangle
  ol?: number; // green outline of the hat, drawn on
  lines?: number; // the three tangent lines, drawn on
  face?: number;
  head?: number;
  body?: number;
  up?: [number, number]; // radii drawn straight up (the bank figure)
  upText?: [string, string];
  hlOuter?: number;
  hlNeck?: number;
  hlHat?: number;
  hatS?: number;
  solid?: boolean;
  clip?: [number, number, number, number];
  lo?: [number, number];
  lo2?: [number, number];
  lead?: boolean; // short leader from the first radius to its label
  lsize?: number;
  lineW?: number;
  children?: React.ReactNode;
};

const Snow: React.FC<SnowP> = ({ g, m, hat = 0, ol = 0, lines = 1, face = 0, head = 1, body = 1, up = [0, 0], upText = ['1', '3'], hlOuter = 0, hlNeck = 0, hlHat = 0, hatS = 1, solid, clip, lo = [42, 0], lo2, lead, lsize = 54, lineW = 6, children }) => {
  const k = unit(m);
  const P = m([0, 0]);
  const O1 = m(g.O1);
  const O2 = m(g.O2);
  const hq = m([g.nx * hatS, g.nx * g.t * hatS]);
  const hq2 = m([g.nx * hatS, -g.nx * g.t * hatS]);
  const tl = (x: number): Pt => [x, x * g.t];
  const bl = (x: number): Pt => [x, -x * g.t];
  const hatPath = `M ${P[0]} ${P[1]} L ${hq[0]} ${hq[1]} L ${hq2[0]} ${hq2[1]} Z`;
  const eye = (sgn: number) => m([g.d1 - 0.25 * g.r, sgn * 0.28 * g.r]);
  const nose = m([g.d1 + 0.1 * g.r, 0]);
  const up1: Pt = m([g.d1, g.r]);
  const up2: Pt = m([g.d2, g.R]);
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const body_ = (
    <>
      <circle cx={O2[0]} cy={O2[1]} r={g.R * k} fill={C.ink} fillOpacity={0.06 * body} stroke={C.ink} strokeOpacity={body} strokeWidth={7} />
      <circle cx={O1[0]} cy={O1[1]} r={g.r * k} fill={C.violet} fillOpacity={0.14 * head} stroke={C.violet} strokeOpacity={head} strokeWidth={7} />
      {hat > 0 && <path d={hatPath} fill={C.primary} fillOpacity={(solid ? 0.55 : 0.2) * hat} />}
      {hlHat > 0 && <path d={hatPath} fill="none" stroke={C.amber} strokeWidth={16} strokeLinejoin="round" opacity={hlHat} />}
      {ol > 0 && <path d={hatPath} fill="none" stroke={solid ? C.ink : C.primary} strokeWidth={solid ? 13 : 9} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ol} />}
      <Seg a={m(tl(-0.25))} b={m(tl(g.xe))} color={C.ink} w={lineW} p={lines} />
      <Seg a={m(bl(-0.25))} b={m(bl(g.xe))} color={C.ink} w={lineW} p={lines} />
      <Seg a={m([g.nx, -g.ne])} b={m([g.nx, g.ne])} color={C.ink} w={lineW} p={lines} />
      <Seg a={m(tl(0))} b={m(tl(g.xe))} color={C.amber} w={lineW + 8} o={hlOuter} />
      <Seg a={m(bl(0))} b={m(bl(g.xe))} color={C.amber} w={lineW + 8} o={hlOuter} />
      <Seg a={m([g.nx, -g.ne])} b={m([g.nx, g.ne])} color={C.amber} w={lineW + 8} o={hlNeck} />
      {face > 0 && (
        <g opacity={face}>
          <circle cx={eye(1)[0]} cy={eye(1)[1]} r={0.1 * g.r * k} fill={C.ink} />
          <circle cx={eye(-1)[0]} cy={eye(-1)[1]} r={0.1 * g.r * k} fill={C.ink} />
          <circle cx={nose[0]} cy={nose[1]} r={0.13 * g.r * k} fill="#f97316" />
        </g>
      )}
      <Seg a={O1} b={up1} color={C.violet} w={7} p={up[0]} />
      <Seg a={O2} b={up2} color={C.ink} w={7} p={up[1]} />
      {lead && up[0] > 0.9 && <Seg a={mid(O1, up1)} b={[mid(O1, up1)[0] + lo[0] * 0.55, mid(O1, up1)[1] + lo[1] * 0.55]} color={C.violet} w={4} />}
      <Dot p={O1} color={C.violet} r={9} o={up[0]} />
      <Dot p={O2} color={C.ink} r={9} o={up[1]} />
      <Lbl p={[mid(O1, up1)[0] + lo[0], mid(O1, up1)[1] + lo[1]]} text={upText[0]} color={C.violet} size={lsize} o={up[0] > 0.9 ? 1 : 0} />
      <Lbl p={[mid(O2, up2)[0] + (lo2 ?? lo)[0], mid(O2, up2)[1] + (lo2 ?? lo)[1]]} text={upText[1]} size={lsize} o={up[1] > 0.9 ? 1 : 0} />
      {children}
    </>
  );
  if (!clip) return body_;
  // soft right edge: the body fades out instead of ending in a hard rectangle
  const id = `mk${clip.join('_')}`;
  const fx = clip[2] - 140;
  return (
    <>
      <defs>
        <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1={fx} y1={0} x2={clip[2]} y2={0}>
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}>
          <rect x={clip[0]} y={clip[1]} width={fx - clip[0]} height={clip[3] - clip[1]} fill="#fff" />
          <rect x={fx} y={clip[1]} width={clip[2] - fx} height={clip[3] - clip[1]} fill={`url(#${id}g)`} />
        </mask>
      </defs>
      <g mask={`url(#${id})`}>{body_}</g>
    </>
  );
};

// turn from upright (p = 0, the intro pose) to lying on its side (p = 1, full view)
const upT = (p: number) => {
  const sc = lerp(66 / 92, 1, p);
  return `translate(${lerp(960, 60, p)} ${lerp(205, 510, p)}) rotate(${90 * (1 - p)}) scale(${sc}) translate(-60 -510)`;
};

// ---------- panel helpers ----------
const PX = 980;

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; tail?: string; tailAt?: number }> = ({ y, tex, start, x = PX, size = 52, color = C.ink, out, tail, tailAt = 0 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
      {/* the result waits for its word */}
      {tail && (
        <span style={{ marginLeft: size * 0.28, opacity: ease(f, tailAt, 8) }}>
          <Tex tex={tail} size={size} color={color} />
        </span>
      )}
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number; out?: number }> = ({ x, y, w, h, start, out }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${C.green}`, borderRadius: 20, opacity: ease(f, start, 12) * o }} />;
};

const Tag: React.FC<{ x: number; y: number; color: string; start: number; size?: number; out?: number; children: React.ReactNode }> = ({ x, y, color, start, size = 46, out, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: C.card, border: `6px solid ${color}`, color, borderRadius: 24, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', ...s, opacity: (s.opacity as number) * o }}>
      {children}
    </div>
  );
};

const CHOICES = ['\\sqrt3', '2\\sqrt3', '3\\sqrt3', '4\\sqrt3', '6\\sqrt3'];
const Chips: React.FC<{ x: number; y: number; start: (i: number) => number; states?: { wrong?: number; right?: number }[]; size?: number; w?: number; show?: number }> = ({ x, y, start, states = [], size = 48, w = 960, show }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      {CHOICES.map((c, i) => {
        const st = states[i] ?? {};
        const wrong = st.wrong === undefined ? 0 : ease(f, st.wrong, 8);
        const right = st.right === undefined ? 0 : ease(f, st.right, 8);
        const lit = ease(f, start(i) + 2, 8) * (1 - ease(f, start(i) + 40, 12) * 0.9);
        const bg = right > 0 ? C.green : wrong > 0 ? C.red : C.card;
        const fg = right > 0 || wrong > 0 ? '#fff' : C.ink;
        return (
          <div key={i} style={{ ...fadeUp(f, show ?? start(i), 10), background: bg, color: fg, borderRadius: 18, padding: '8px 10px 16px', display: 'flex', alignItems: 'center', gap: 8, boxShadow: lit > 0.3 ? `0 0 0 6px ${C.primary}` : '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.6, fontSize: 30, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={fg} />
          </div>
        );
      })}
    </div>
  );
};

/** HTML bar of n blocks, appears block by block. `from..n` blocks are lit in `hlc` when hl > 0. */
const Bar: React.FC<{ x: number; y: number; n: number; w: number; color: string; start: number; hlFrom?: number; hl?: number; hlc?: string }> = ({ x, y, n, w, color, start, hlFrom = 0, hl = 0, hlc = C.amber }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex' }}>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} style={{ width: w - 10, height: 66, marginRight: 10, borderRadius: 14, background: i >= hlFrom && hl > 0 ? hlc : color, opacity: ease(f, start + i * 7, 8) }} />
      ))}
    </div>
  );
};

const PromptCard: React.FC<{ children: React.ReactNode; x?: number; y?: number; w?: number; size?: number }> = ({ children, x = 960, y = 120, w = 920, size = 44 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '34px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {children}
    </div>
  );
};
const T = (s: string, size = 46) => <Tex tex={s} size={size} />;

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hl = pulse(f, at(scene, 1, 0.1), at(scene, 1, 0.55));
  return (
    <>
      <Stage>
        <g transform={upT(0)}>
          <Snow g={G1} m={FULL} hat={1} ol={ease(f, 0, 1)} lines={1} face={1} hlHat={hl} />
        </g>
      </Stage>
      <Tag x={1140} y={290} color={C.violet} start={at(scene, 1, 0.3)} size={72}>
        Area = ?
      </Tag>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = ease(f, 4, 26);
  const g = G1;
  const hat = f < at(scene, 3, 0) ? 1 - ease(f, 2, 12) : ease(f, at(scene, 3, 0.1), 16);
  const up: [number, number] = [ease(f, wf(scene, 0, 'one'), 12), ease(f, wf(scene, 0, 'three'), 12)];
  const tc = pulse(f, wf(scene, 0, 'touch'), wf(scene, 0, 'outside', 24));
  const face = 1 - ease(f, 4, 14);
  return (
    <>
      <Stage>
        <g transform={upT(p)}>
          <Snow g={g} m={FULL} hat={hat} ol={hat > 0 ? 1 : 0} face={face} up={up} hlOuter={pulse(f, wf(scene, 1, 'tangent'), at(scene, 1, 0.9))} hlNeck={pulse(f, wf(scene, 2, 'tangent'), at(scene, 2, 0.9))}>
            <Ring p={FULL(g.N)} color={C.red} o={tc} r={40} />
            <Dot p={FULL(g.N)} color={C.red} r={12} o={tc} />
          </Snow>
        </g>
      </Stage>
      <PromptCard x={940} y={100} w={940} size={48}>
        Circles with <Mark on={wf(scene, 0, 'radii')}>radii {T('1', 48)} and {T('3', 48)}</Mark> are externally tangent. Their <Mark on={wf(scene, 1, 'two')}>two common tangent lines that do not pass between them</Mark>, together with <Mark on={wf(scene, 2, 'third')}>the common tangent line through the point where they touch</Mark>, form a triangle. <Mark on={wf(scene, 3, 'what')}>What is its area?</Mark>
      </PromptCard>
      <Chips x={940} y={700} show={8} start={(i) => [wf(scene, 4, 'choice a'), wf(scene, 4, 'choice b'), wf(scene, 5, 'choice c'), wf(scene, 5, 'choice d'), wf(scene, 6, 'choice e')][i]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const T1 = FULL(g.T1);
  const T1b = FULL(g.T1b);
  const N = FULL(g.N);
  const s = [at(scene, 0, 0.12), at(scene, 0, 0.42), at(scene, 0, 0.72)];
  const gl = pulse(f, at(scene, 1, 0.05), at(scene, 1, 0.4));
  const tr = ease(f, at(scene, 1, 0.5), 30);
  return (
    <>
      <Stage>
        <Snow g={g} m={FULL} hat={0} lines={1} up={[1, 1]} hlHat={0}>
          <Dot p={T1} color={C.red} r={14} o={ease(f, s[0], 6)} />
          <Ring p={T1} color={C.red} o={pulse(f, s[0], s[0] + 24)} />
          <Dot p={N} color={C.red} r={14} o={ease(f, s[1], 6)} />
          <Ring p={N} color={C.red} o={pulse(f, s[1], s[1] + 24)} />
          <Dot p={T1b} color={C.red} r={14} o={ease(f, s[2], 6)} />
          <Ring p={T1b} color={C.red} o={pulse(f, s[2], s[2] + 24)} />
          <Seg a={FULL([0, 0])} b={FULL(g.Q)} color={C.primary} w={12} p={tr} />
          <Seg a={FULL(g.Q)} b={FULL(g.Q2)} color={C.primary} w={12} p={Math.max(0, tr * 2 - 1) * 1} />
          <Seg a={FULL(g.Q2)} b={FULL([0, 0])} color={C.primary} w={12} p={Math.max(0, tr * 3 - 2)} />
          <Ring p={FULL(g.O1)} color={C.amber} o={gl} r={50} />
          <Ring p={FULL(g.O2)} color={C.amber} o={gl} r={90} />
        </Snow>
      </Stage>
      <Text x={980} y={170} w={880} size={50} weight={800} style={fadeUp(f, at(scene, 0, 0.05))}>
        A tangent line touches the circle at one point.
      </Text>
      <Text x={980} y={330} w={880} size={50} weight={800} color={C.violet} style={fadeUp(f, at(scene, 1, 0.1))}>
        We know both radii.
      </Text>
      <Tag x={980} y={460} color={C.red} start={at(scene, 1, 0.55)} size={64}>
        Area of the hat = ?
      </Tag>
      <Chips x={940} y={674} start={() => 0} />
    </>
  );
};

const makePause = (v: 'a' | 'b'): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const g = v === 'a' ? G1 : GV;
  const m = v === 'a' ? FULL : vmap(VFULLP);
  return (
    <>
      <Stage>
        <Snow g={g} m={m} hat={1} ol={1} up={[1, 1]} upText={v === 'a' ? ['1', '3'] : ['4', '36']} lsize={v === 'a' ? 54 : 48} lo={v === 'a' ? [42, 0] : [-28, 76]} lo2={v === 'a' ? undefined : [-44, 0]} lead={v === 'b'} />
      </Stage>
      <Text x={980} y={v === 'a' ? 82 : 110} w={880} size={50} weight={800} align="left" style={fadeUp(f, 6)}>
        {v === 'a' ? 'Area of the hat?' : 'Radii 4 and 36: area of the hat?'}
      </Text>
      <Countdown scene={scene} seconds={5} x={1420} y={v === 'a' ? 415 : 440} tick={TICK} />
      {v === 'a' && <Chips x={940} y={674} start={() => 0} />}
    </>
  );
};

// ----- solution 1: the tip -----
const SolTip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const m = FULL;
  const P = m([0, 0]);
  const [O1, O2, T1, T2] = [g.O1, g.O2, g.T1, g.T2].map(m) as Pt[];
  const upFade = 1 - ease(f, at(scene, 2, 0.05), 10);
  const cp = ease(f, at(scene, 1, 0.1), 30);
  const x = f - at(scene, 1, 0.5);
  const ph = x < 0 ? 0 : x < 30 ? x / 30 : x < 60 ? (60 - x) / 30 : 0;
  const s = 1 - 2 * ph;
  const r1 = ease(f, at(scene, 2, 0.3), 14);
  const r2 = ease(f, at(scene, 2, 0.58), 14);
  const tri = ease(f, at(scene, 3, 0.1), 12);
  const sc = 1 + 2 * ease(f, at(scene, 3, 0.5), 40);
  const sm = (p: Pt): Pt => [P[0] + (p[0] - P[0]) * sc, P[1] + (p[1] - P[1]) * sc];
  const L = at(scene, 5, 0.1);
  const four = wf(scene, 5, 'four');
  const two = at(scene, 6, 0.88);
  const blk = 170;
  const bx = 1330;
  return (
    <>
      <Stage>
        <Snow g={g} m={m} hat={0} ol={ease(f, 0, 1)} lines={1} up={[upFade, upFade]}>
          <Ring p={P} color={C.red} o={pulse(f, 8, at(scene, 0, 0.45)) + pulse(f, at(scene, 0, 0.55), at(scene, 0, 0.9))} r={34} />
          <Dot p={P} color={C.red} r={11} o={ease(f, 8, 6)} />
          <Brace a={P} b={O1} off={70} color={C.red} o={ease(f, at(scene, 0, 0.3), 10) } />
          <Lbl p={[(P[0] + O1[0]) / 2, P[1] + 125]} text={f < two ? '?' : '2'} color={f < two ? C.red : C.green} o={ease(f, at(scene, 0, 0.3), 10)} />
          <Seg a={m([-0.3, 0])} b={m([8.6, 0])} color={C.muted} w={5} dash="14 10" p={cp} />
          {ph > 0 && (
            <g transform={`translate(0 ${P[1]}) scale(1 ${s}) translate(0 ${-P[1]})`}>
              <Seg a={m([-0.25, 0.25 * g.t])} b={m([g.xe, -g.xe * g.t])} color={C.amber} w={0} />
              <Seg a={m([0, 0])} b={m([g.xe, -g.xe * g.t])} color={C.amber} w={13} o={0.9} />
            </g>
          )}
          <Seg a={O1} b={T1} color={C.violet} w={7} p={r1} />
          <Seg a={O2} b={T2} color={C.ink} w={7} p={r2} />
          <RightMark at={T1} toward={O1} along={P} o={r1} />
          <RightMark at={T2} toward={O2} along={P} o={r2} />
          <Lbl p={[(T1[0] + O1[0]) / 2 + 46, (T1[1] + O1[1]) / 2 + 6]} text="1" color={C.violet} o={r1 > 0.9 ? 1 : 0} />
          <Lbl p={[(T2[0] + O2[0]) / 2 - 42, (T2[1] + O2[1]) / 2]} text="3" o={r2 > 0.9 ? 1 : 0} />
          <Tri pts={[P, T1, O1]} fill={C.violet} fo={0.3} o={tri} />
          <Tri pts={[P, T2, O2]} fill={C.ink} fo={0.12} o={tri} />
          <Arc c={P} a0={0} a1={30} rad={80} color={C.red} o={pulse(f, at(scene, 3, 0.3), at(scene, 3, 0.75))} />
          {sc > 1.001 && <Tri pts={[P, sm(T1), sm(O1)]} stroke={C.amber} w={7} o={Math.min(1, (sc - 1) * 6)} />}
          <Brace a={O1} b={O2} off={62} color={C.amber} o={ease(f, at(scene, 5, 0.05), 10)} />
          <Lbl p={[(O1[0] + O2[0]) / 2 + 66, O1[1] + 120]} text={f < four ? '1 + 3' : '1 + 3 = 4'} color={C.amber} size={52} o={ease(f, at(scene, 5, 0.2), 10)} />
        </Snow>
      </Stage>
      <Eq y={130} start={at(scene, 4, 0.12)} tex={'3 = 3 \\times 1'} />
      <Text x={PX} y={240} w={340} size={48} weight={800} style={fadeUp(f, at(scene, 4, 0.45))}>
        small distance
      </Text>
      <Text x={PX} y={340} w={340} size={48} weight={800} style={fadeUp(f, at(scene, 4, 0.62))}>
        big distance
      </Text>
      <Bar x={bx} y={228} n={1} w={blk} color={C.violet} start={at(scene, 4, 0.45)} />
      <Bar x={bx} y={328} n={3} w={blk} color={C.ink} start={at(scene, 4, 0.62)} hlFrom={1} hl={ease(f, L, 8)} />
      <div style={{ position: 'absolute', left: bx + blk, top: 412, width: 2 * blk - 10, ...fadeUp(f, four), textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.amber, borderTop: `6px solid ${C.amber}`, paddingTop: 4 }}>4</div>
      <Eq y={500} start={at(scene, 6, 0.3)} size={50} tex={'1\\text{ block} + 4 = 3\\text{ blocks}'} />
      <Eq y={585} start={at(scene, 6, 0.66)} size={50} tex={'4 = 2\\text{ blocks}'} />
      <Eq y={670} start={two} size={54} tex={'1\\text{ block} = 2'} />
      <Boxed x={PX - 24} y={650} w={420} h={104} start={two + 6} />
    </>
  );
};

// ----- solution 1: the angle (zoom) -----
const SolAngle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const m = ZOOM;
  const [P, O1, T1, T1b, F] = [[0, 0] as Pt, g.O1, g.T1, g.T1b, [1, R3] as Pt].map(m) as Pt[];
  const head = 1 - 0.7 * ease(f, at(scene, 1, 0.1), 10);
  const t0 = ease(f, 6, 10);
  const flip = ease(f, at(scene, 1, 0.1), 30);
  const sFlip = 1 - 2 * flip;
  const flipOut = 1 - ease(f, at(scene, 3, 0.05), 10);
  const mirror = ease(f, at(scene, 3, 0.1), 30);
  const sMir = 1 - 2 * mirror;
  const o60 = [ease(f, at(scene, 2, 0.17), 8), ease(f, at(scene, 2, 0.24), 8), ease(f, at(scene, 2, 0.31), 8)];
  const split = ease(f, wf(scene, 2, 'half'), 10);
  const thirty = wf(scene, 2, 'thirty');
  return (
    <>
      <Stage>
        <Snow g={g} m={m} lines={1} ol={1} head={head} clip={CLIPZ}>
          {/* mirror image of the small triangle across the centre line */}
          {mirror > 0 && (
            <g transform={`translate(0 ${P[1]}) scale(1 ${sMir}) translate(0 ${-P[1]})`}>
              <Tri pts={[P, T1, O1]} fill={C.violet} fo={0.2} stroke={C.violet} w={5} />
            </g>
          )}
          {/* flipped copy over the top line (hinge = line from the tip through T1) */}
          <g opacity={flipOut}>
            {flip > 0 && (
              <g transform={`translate(${P[0]} ${P[1]}) rotate(-30) scale(1 ${sFlip}) rotate(30) translate(${-P[0]} ${-P[1]})`}>
                <Tri pts={[P, T1, O1]} fill={C.amber} fo={0.25} stroke={C.amber} w={6} />
              </g>
            )}
          </g>
          <Tri pts={[P, T1, O1]} fill={C.violet} fo={0.3} stroke={C.violet} w={7} o={t0} />
          <RightMark at={T1} toward={O1} along={P} o={t0} />
          <Lbl p={[(P[0] + O1[0]) / 2 + 92, P[1] + 46]} text="2" size={52} o={t0} />
          <Lbl p={[(T1[0] + O1[0]) / 2 + 40, (T1[1] + O1[1]) / 2 + 4]} text="1" color={C.violet} o={t0} />
          {/* flipped: side F-O1 is straight through T1 */}
          <Seg a={O1} b={F} color={C.amber} w={7} p={flip * flipOut} o={flipOut} />
          <Lbl p={[560, 374]} text="1 + 1 = 2" color={C.amber} size={48} o={ease(f, at(scene, 1, 0.55), 10) * flipOut} />
          <Lbl p={[(P[0] + F[0]) / 2 - 42, (P[1] + F[1]) / 2 - 6]} text="2" color={C.amber} o={ease(f, at(scene, 1, 0.8), 10) * flipOut} />
          {/* 60 degree corners */}
          <Lbl p={[F[0], F[1] + 70]} text="60°" color={C.amber} o={o60[0] * flipOut} />
          <Lbl p={[O1[0] - 88, O1[1] - 46]} text="60°" color={C.amber} o={o60[1] * flipOut} />
          <Lbl p={[P[0] + 130, P[1] - 70]} text="60°" color={C.amber} o={o60[2] * (1 - split)} />
          <Arc c={P} a0={0} a1={30} rad={90} color={C.red} o={split} />
          <Lbl p={[P[0] + 152, P[1] - 36]} text="30°" color={C.red} size={48} o={ease(f, thirty, 8)} />
          <Arc c={P} a0={-30} a1={0} rad={90} color={C.red} o={mirror} />
          <Lbl p={[P[0] + 152, P[1] + 40]} text="30°" color={C.red} size={48} o={ease(f, at(scene, 3, 0.45), 10)} />
        </Snow>
      </Stage>
      <Eq y={150} start={at(scene, 1, 0.45)} tex={'1 + 1 = 2'} />
      <Eq y={250} start={thirty} tex={'60^\\circ \\div 2 = 30^\\circ'} />
      <Eq y={400} start={at(scene, 3, 0.5)} tex={'30^\\circ + 30^\\circ'} tail="= 60^\circ" tailAt={wf(scene, 3, 'sixty')} />
      <Boxed x={PX - 24} y={382} w={470} h={104} start={wf(scene, 3, 'sixty', 6)} />
    </>
  );
};

// ----- solution 1: the area (zoom) -----
const SolArea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const m = ZOOM;
  const [P, N, Q, Q2, O1] = [[0, 0] as Pt, g.N, g.Q, g.Q2, g.O1].map(m) as Pt[];
  const T1 = m(g.T1);
  const half = ease(f, at(scene, 0, 0.2), 14);
  const gl = 0.6 + 0.4 * Math.abs(Math.sin(f * 0.15));
  const out2 = at(scene, 2, 0.0);
  const out6 = at(scene, 6, 0.0);
  const tk = ease(f, at(scene, 1, 0.55), 10);
  return (
    <>
      <Stage>
        <Snow g={g} m={m} hat={0.25} ol={1} lines={1} head={0.4} clip={CLIPZ}>
          <Tri pts={[P, Q, N]} fill={C.amber} fo={0.28 * half * gl} />
          <Tri pts={[P, N, Q2]} fill={C.blue} fo={0.28 * half * gl} />
          <RightMark at={N} toward={Q} along={P} o={ease(f, at(scene, 0, 0.05), 8)} s={26} />
          <Lbl p={[Q[0] - 70, Q[1] + 76]} text="60°" color={C.red} size={48} o={ease(f, at(scene, 1, 0.3), 8) * (1 - ease(f, out6, 8))} />
          <Lbl p={[Q2[0] - 70, Q2[1] - 76]} text="60°" color={C.red} size={48} o={ease(f, at(scene, 1, 0.4), 8) * (1 - ease(f, out6, 8))} />
          <Ticks p={P} q={mix(P, Q, 0.5)} n={3} color={C.red} o={tk} />
          <Ticks p={P} q={mix(P, Q2, 0.5)} n={3} color={C.red} o={tk} />
          <Ticks p={Q} q={mix(Q, Q2, 0.34)} n={3} color={C.red} o={tk} />
          <Lbl p={[(P[0] + O1[0]) / 2, P[1] - 42]} text="2" color={C.violet} o={ease(f, at(scene, 2, 0.41), 8) * (1 - ease(f, out6, 8))} />
          <Lbl p={[(O1[0] + N[0]) / 2, P[1] - 42]} text="1" color={C.violet} o={ease(f, at(scene, 2, 0.76), 8) * (1 - ease(f, out6, 8))} />
          <Brace a={P} b={N} off={62} color={C.green} o={ease(f, at(scene, 2, 0.86), 10) * (1 - ease(f, out6, 8))} />
          <Lbl p={[(P[0] + N[0]) / 2, P[1] + 118]} text="3" color={C.green} o={ease(f, at(scene, 2, 0.92), 10) * (1 - ease(f, out6, 8))} />
          <Lbl p={[N[0] + 56, (N[1] + Q[1]) / 2]} text="x" color={C.blue} o={ease(f, at(scene, 3, 0.5), 8) * (1 - ease(f, out6, 8))} />
          <Lbl p={[N[0] + 56, (N[1] + Q2[1]) / 2]} text="x" color={C.blue} o={ease(f, at(scene, 3, 0.54), 8) * (1 - ease(f, out6, 8))} />
          <Lbl p={[(P[0] + Q[0]) / 2 - 56, (P[1] + Q[1]) / 2 - 36]} text="2x" color={C.blue} o={ease(f, at(scene, 3, 0.9), 8) * (1 - ease(f, out6, 8))} />
          <Lbl p={[N[0] + 80, N[1]]} text="2√3" color={C.red} size={50} o={ease(f, at(scene, 5, 0.85), 8) * (1 - ease(f, out6, 8))} />
        </Snow>
      </Stage>
      <Eq y={130} start={at(scene, 0, 0.6)} out={out2} size={50} tex={'180^\\circ - 60^\\circ'} tail="= 120^\circ" tailAt={wf(scene, 0, 'one hundred')} />
      <Eq y={215} start={at(scene, 1, 0.1)} out={out2} size={50} tex={'120^\\circ \\div 2 = 60^\\circ'} />
      <Eq y={130} start={at(scene, 2, 0.76)} out={out6} tex="2 + 1" tail="= 3" tailAt={at(scene, 2, 0.92)} />
      <Eq y={215} start={at(scene, 3, 0.88)} out={out6} tex={'\\text{side} = 2x'} />
      <Eq y={300} start={at(scene, 4, 0.1)} out={out6} tex={'x^2 + 3^2 = (2x)^2'} />
      <Eq y={385} start={at(scene, 4, 0.4)} out={out6} tex={'x^2 + 9 = 4x^2'} />
      <Eq y={470} start={at(scene, 4, 0.7)} out={out6} tex={'9 = 3x^2'} />
      <Eq y={555} start={at(scene, 5, 0.1)} out={out6} tex={'x^2 = 3'} />
      <Eq y={640} start={at(scene, 5, 0.38)} out={out6} tex={'x = \\sqrt3'} />
      <Eq y={725} start={at(scene, 5, 0.8)} out={out6} tex={'2x = 2\\sqrt3'} />
      <Eq y={322} start={at(scene, 6, 0.1)} size={58} tex={'\\dfrac12 \\times 2\\sqrt3 \\times 3'} tail="= 3\sqrt3" tailAt={at(scene, 6, 0.66)} />
      <Boxed x={PX - 24} y={302} w={800} h={190} start={at(scene, 6, 0.72)} />
      <Answer x={1620} y={630} value="C" start={at(scene, 6, 1)} chime={CHIME} />
      <Pill x={1550} y={764} color={C.green} style={{ ...fadeUp(f, at(scene, 6, 1)), fontSize: 48, position: 'absolute' }}>
        3√3
      </Pill>
    </>
  );
};

// ----- solution 2: slide a line -----
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const zt = ease(f, at(scene, 5, 0.0), 24);
  const m = vmap(lerpV(FULLP, ZOOMP, zt));
  const [P, O1, O2, T1, T1b, T2, Q, Q2, N] = [[0, 0] as Pt, g.O1, g.O2, g.T1, g.T1b, g.T2, g.Q, g.Q2, g.N].map(m) as Pt[];
  const nrm: Pt = [g.s, -Math.cos(g.a)];
  const dir: Pt = [Math.cos(g.a), g.s];
  const t = ease(f, at(scene, 1, 0.2), 40);
  const sl = (u: number): Pt => m([nrm[0] * t + dir[0] * u, nrm[1] * t + dir[1] * u]);
  const Zp: Pt = [g.d2 - 2 * g.s, 2 * Math.cos(g.a)];
  const Z = m(Zp);
  const out5 = at(scene, 5, 0);
  const out8 = at(scene, 8, 0);
  const slidShow = 1 - ease(f, at(scene, 5, 0.0), 10);
  const r2 = ease(f, at(scene, 2, 0.12), 14);
  const tri = ease(f, at(scene, 3, 0.05), 12);
  const arcO = ease(f, at(scene, 4, 0.35), 8);
  const sh = ease(f, at(scene, 4, 0.6), 40);
  const three = ease(f, at(scene, 5, 0.5), 12);
  const hts = ease(f, at(scene, 6, 0.08), 14);
  const solid = zt > 0.5;
  const tone = [C.amber, C.blue, C.violet];
  return (
    <>
      <Stage>
        <Snow g={g} m={m} hat={0.12} ol={1} lines={1} head={zt > 0.5 ? 0.4 : 1} clip={zt > 0 ? CLIPZ : undefined}>
          {/* the slid line */}
          <g opacity={slidShow}>
            <Seg a={sl(-0.3)} b={sl(g.d2 * Math.cos(g.a))} color={C.amber} w={11} o={ease(f, at(scene, 1, 0.1), 8)} />
            <Seg a={O1} b={T1} color={C.violet} w={6} dash="12 9" o={ease(f, at(scene, 1, 0.65), 8)} />
            <Lbl p={[(O1[0] + T1[0]) / 2 + 44, (O1[1] + T1[1]) / 2]} text="1" color={C.violet} o={ease(f, at(scene, 1, 0.7), 8)} />
            <Seg a={O2} b={Z} color={C.violet} w={9} p={r2} />
            <Seg a={Z} b={T2} color={C.ink} w={9} p={r2} />
            <Lbl p={[(Z[0] + T2[0]) / 2 - 38, (Z[1] + T2[1]) / 2 + 14]} text="1" size={52} o={ease(f, at(scene, 2, 0.62), 8)} />
            <Lbl p={[(O2[0] + Z[0]) / 2 + 44, (O2[1] + Z[1]) / 2]} text="2" color={C.violet} size={52} o={ease(f, at(scene, 2, 0.9), 8)} />
            <Tri pts={[O1, Z, O2]} fill={C.violet} fo={0.25} o={tri} />
            <RightMark at={Z} toward={O1} along={O2} o={tri} />
            <Brace a={O1} b={O2} off={62} color={C.amber} o={ease(f, at(scene, 3, 0.4), 10)} />
            <Lbl p={[(O1[0] + O2[0]) / 2 + 66, O1[1] + 118]} text="1 + 3 = 4" color={C.amber} size={52} o={ease(f, at(scene, 3, 0.5), 10)} />
            <Arc c={O1} a0={0} a1={30} rad={70} color={C.red} o={arcO} />
            <Lbl p={[O1[0] + 154, O1[1] - 30]} text="30°" color={C.red} size={48} o={arcO} />
            {sh > 0 && <g transform={`translate(${(P[0] - O1[0]) * sh} 0)`}><Arc c={O1} a0={0} a1={30} rad={70} color={C.amber} o={1} w={10} /></g>}
            {sh > 0.95 && <Lbl p={[P[0] + 44, P[1] - 92]} text="30°" color={C.amber} size={48} />}
          </g>
          {/* zoom: three triangles from the small centre */}
          <Tri pts={[O1, P, Q]} fill={tone[0]} fo={0.28} o={ease(f, at(scene, 5, 0.6), 14)} />
          <Tri pts={[O1, Q, Q2]} fill={tone[1]} fo={0.28} o={ease(f, at(scene, 5, 0.7), 14)} />
          <Tri pts={[O1, Q2, P]} fill={tone[2]} fo={0.28} o={ease(f, at(scene, 5, 0.8), 14)} />
          <Seg a={O1} b={P} color={C.ink} w={5} o={three} />
          <Seg a={O1} b={Q} color={C.ink} w={5} o={three} />
          <Seg a={O1} b={Q2} color={C.ink} w={5} o={three} />
          <Ticks p={P} q={mix(P, Q, 0.5)} n={3} color={C.red} o={zt > 0.9 ? ease(f, at(scene, 5, 0.3), 8) : 0} />
          <Ticks p={P} q={mix(P, Q2, 0.5)} n={3} color={C.red} o={zt > 0.9 ? ease(f, at(scene, 5, 0.3), 8) : 0} />
          <Ticks p={Q} q={mix(Q, Q2, 0.34)} n={3} color={C.red} o={zt > 0.9 ? ease(f, at(scene, 5, 0.3), 8) : 0} />
          <Arc c={P} a0={-30} a1={30} rad={100} color={C.red} o={zt > 0.9 ? ease(f, at(scene, 5, 0.15), 8) : 0} />
          {/* three heights, each 1 */}
          {[T1, T1b, N].map((T, i) => (
            <g key={i}>
              <Seg a={O1} b={T} color={C.violet} w={7} p={hts} o={solid ? 1 : 0} />
              <RightMark at={T} toward={O1} along={i === 2 ? Q : P} o={solid ? hts : 0} />
              <Lbl p={[(O1[0] + T[0]) / 2 + (i === 2 ? 0 : -44), (O1[1] + T[1]) / 2 + (i === 2 ? -44 : i === 0 ? -6 : 6)]} text="1" color={C.violet} o={solid && hts > 0.9 ? 1 : 0} />
            </g>
          ))}
        </Snow>
      </Stage>
      <Tag x={PX} y={130} color={C.amber} start={at(scene, 0, 0.3)} out={out5} size={50}>
        Slide a line
      </Tag>
      <Eq y={235} start={at(scene, 2, 0.4)} out={out5} tex="3 - 1" tail="= 2" tailAt={wf(scene, 2, 'two')} />
      <Eq y={325} start={at(scene, 3, 0.45)} out={out5} tex={'1 + 3 = 4'} />
      <Eq y={415} start={at(scene, 4, 0.1)} out={out5} tex={'2 \\text{ is half of } 4'} />
      <Tag x={PX} y={510} color={C.red} start={at(scene, 4, 0.7)} out={out5} size={48}>
        parallel lines, same angle
      </Tag>
      <Eq y={150} start={at(scene, 5, 0.3)} out={out8} tex={'2 \\times 30^\\circ = 60^\\circ'} />
      <Eq y={250} start={at(scene, 6, 0.4)} out={out8} size={48} tex={'3 \\times \\left(\\dfrac12 \\cdot \\text{side} \\cdot 1\\right)'} />
      <Eq y={395} start={at(scene, 6, 0.85)} out={out8} size={48} tex={'= \\dfrac12 \\cdot \\text{side} \\cdot 3'} />
      <Eq y={560} start={at(scene, 7, 0.25)} out={out8} size={50} tex={'\\text{height } 3 \\Rightarrow \\text{side } 2\\sqrt3'} />
      <Eq y={650} start={at(scene, 7, 0.6)} out={out8} size={52} tex={'\\dfrac12 \\times 2\\sqrt3 \\times 3'} tail="= 3\sqrt3 \; \checkmark" tailAt={at(scene, 7, 0.78)} />
      <Tag x={PX} y={200} color={C.violet} start={at(scene, 8, 0.1)} size={48}>
        Find the tip → you get lengths
      </Tag>
      <Tag x={PX} y={350} color={C.amber} start={at(scene, 8, 0.45)} size={48}>
        Slide a line → you get the angle
      </Tag>
    </>
  );
};

// ----- traps -----
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  // zoom view, eased out to the full view for card D and back for card E
  const u = 1 - ease(f, at(scene, 2, 0.0), 24) + ease(f, at(scene, 3, 0.0), 24);
  const m = vmap(lerpV(FULLP, ZOOMP, u));
  const [P, O1, O2, Q, Q2, N] = [[0, 0] as Pt, g.O1, g.O2, g.Q, g.Q2, g.N].map(m) as Pt[];
  const card = (i: number) => ease(f, at(scene, i, 0.0), 10) * (i < 3 ? 1 - ease(f, at(scene, i + 1, 0.0), 8) : 1);
  const Rc = { x: 960, w: 900 };
  const Card: React.FC<{ i: number; head: string; children: React.ReactNode }> = ({ i, head, children }) => (
    <div style={{ position: 'absolute', left: Rc.x, top: 150, width: Rc.w, opacity: card(i), background: C.card, border: `7px solid ${C.red}`, borderRadius: 32, padding: '26px 40px 34px', boxShadow: '0 10px 34px rgba(239,67,67,0.14)' }}>
      <div style={{ fontSize: 50, fontWeight: 900, color: C.red, marginBottom: 14 }}>{head}</div>
      {children}
    </div>
  );
  const note = (t: string) => <div style={{ fontSize: 48, fontWeight: 800, color: C.red, marginTop: 14 }}>{t}</div>;
  const rect = [m([0, R3]), m([3, -R3])];
  // A: the three triangles around the small center come back, one stays lit
  const tone = [C.amber, C.blue, C.violet];
  const lit = ease(f, wf(scene, 0, 'one'), 10);
  const triO = (j: number) => ease(f, at(scene, 0, 0.1 + 0.1 * j), 12) * card(0);
  const triF = (j: number) => (j === 0 ? 0.28 + 0.3 * lit : 0.28 * (1 - 0.75 * lit));
  return (
    <>
      <Stage>
        <Snow g={g} m={m} hat={0.12} ol={1} lines={1} head={u > 0.5 ? 0.5 : 1} clip={u > 0.001 ? CLIPZ : undefined}>
          {[[O1, P, Q], [O1, Q, Q2], [O1, Q2, P]].map((pts, j) => (
            <Tri key={j} pts={pts} fill={tone[j]} fo={triF(j)} o={triO(j)} />
          ))}
          {/* B: the neck side of the hat */}
          <Seg a={Q} b={Q2} color={C.amber} w={18} o={card(1)} />
          <Lbl p={[N[0] + 84, N[1]]} text="2√3" color={C.red} size={50} o={card(1) * ease(f, wf(scene, 1, 'two'), 8)} />
          {/* D: the distance between the centers */}
          <Seg a={O1} b={O2} color={C.amber} w={16} o={card(2)} />
          <Dot p={O1} color={C.violet} r={11} o={card(2)} />
          <Dot p={O2} color={C.ink} r={11} o={card(2)} />
          <Lbl p={[(O1[0] + O2[0]) / 2, O1[1] - 56]} text="4" color={C.red} o={card(2) * ease(f, wf(scene, 2, 'side'), 8)} />
          {/* E: the box around the hat */}
          <rect x={rect[0][0]} y={rect[0][1]} width={rect[1][0] - rect[0][0]} height={rect[1][1] - rect[0][1]} fill={C.red} fillOpacity={0.1 * card(3)} stroke={C.red} strokeOpacity={card(3)} strokeWidth={6} strokeDasharray="14 10" />
        </Snow>
      </Stage>
      <Card i={0} head="Choice A">
        <Tex tex={'\\dfrac12 \\times 2\\sqrt3 \\times 1 = \\sqrt3'} size={52} />
        {note('only 1 of the 3 triangles')}
      </Card>
      <Card i={1} head="Choice B">
        <Tex tex={'\\text{side} = 2\\sqrt3'} size={52} />
        {note('but we want the area')}
      </Card>
      <Card i={2} head="Choice D">
        <Tex tex={'\\text{side} = 4 \\; ?'} size={52} />
        <div style={{ height: 14 }} />
        <Tex tex={'\\dfrac{\\sqrt3}{4} \\times 4^2 = 4\\sqrt3'} size={52} />
        {note('but 4 is the center distance')}
      </Card>
      <Card i={3} head="Choice E">
        <Tex tex={'2\\sqrt3 \\times 3 = 6\\sqrt3'} size={52} />
        {note('no ½: the hat is half the box')}
      </Card>
    </>
  );
};

// ----- variant -----
const MV = vmap(VFULLP);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GV;
  const up: [number, number] = [ease(f, wf(scene, 0, 'four'), 12), ease(f, wf(scene, 0, 'thirty'), 12)];
  const hat = ease(f, at(scene, 1, 0.1), 16);
  return (
    <>
      <Stage>
        <Snow g={g} m={MV} hat={hat} ol={hat > 0 ? 1 : 0} lines={1} up={up} upText={['4', '36']} lsize={48} lo={[-28, 76]} lo2={[-44, 0]} lead />
      </Stage>
      <PromptCard y={150}>
        Now the <Mark on={wf(scene, 0, 'radii')}>radii are {T('4', 48)} and {T('36', 48)}</Mark>, and the circles still touch. The same three lines make a triangle. <Mark on={wf(scene, 1, 'what')}>What is its area?</Mark>
      </PromptCard>
      <Tag x={980} y={560} color={C.red} start={at(scene, 1, 0.55)} size={64}>
        Area of the hat = ?
      </Tag>
    </>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GV;
  const zt = ease(f, at(scene, 2, 0.0), 24);
  const m = vmap(lerpV(VFULLP, VZOOMP, zt));
  const [P, O1, O2, T1, T2, N, Q, Q2] = [[0, 0] as Pt, g.O1, g.O2, g.T1, g.T2, g.N, g.Q, g.Q2].map(m) as Pt[];
  const up = 1 - ease(f, at(scene, 0, 0.1), 10);
  const rp = ease(f, at(scene, 0, 0.12), 14);
  const blk = 60;
  const bx = 1330;
  const out6 = at(scene, 6, 0);
  const out5 = at(scene, 5, 0);
  const half = ease(f, at(scene, 3, 0.1), 16);
  const sA = ease(f, at(scene, 2, 0.2), 8);
  const L1 = ease(f, at(scene, 1, 0.45), 10);
  const out2 = at(scene, 2, 0.3); // the row "1 block = 5" stays 2 s
  // side-by-side panel triangles in the same pose: tip left, near leg along the bottom, far leg up
  const k = 30;
  const by = 520;
  const sx = 1010;
  const bgx = 1240;
  const sm: Pt[] = [[sx, by], [sx + 3 * k, by], [sx + 3 * k, by - 4 * k]];
  const bg: Pt[] = [[bgx, by], [bgx + 9 * k, by], [bgx + 9 * k, by - 12 * k]];
  const pnl = ease(f, at(scene, 3, 0.5), 14);
  return (
    <>
      <Stage>
        <Snow g={g} m={m} hat={0} ol={zt} lines={1} up={[up, up]} upText={['4', '36']} lsize={48} lo={[-28, 76]} lo2={[-44, 0]} lead head={zt > 0.5 ? 0.5 : 1} clip={zt > 0 ? CLIPZ : undefined}>
          <Seg a={O1} b={T1} color={C.violet} w={7} p={rp} />
          <Seg a={O2} b={T2} color={C.ink} w={7} p={rp} o={1 - zt} />
          <RightMark at={T1} toward={O1} along={P} o={rp} s={18} />
          <RightMark at={T2} toward={O2} along={P} o={rp} s={18} />
          <Tri pts={[P, T1, O1]} fill={C.violet} fo={0.3} o={sA} />
          <Lbl p={[(P[0] + O1[0]) / 2 + 24, P[1] + 50]} text="5" color={C.violet} o={ease(f, wf(scene, 2, 'five'), 8)} />
          <Lbl p={[(T1[0] + O1[0]) / 2 + 46, (T1[1] + O1[1]) / 2]} text="4" color={C.violet} o={ease(f, wf(scene, 2, 'four'), 8)} />
          <Lbl p={[(P[0] + T1[0]) / 2 - 36, (P[1] + T1[1]) / 2 - 24]} text="3" color={C.red} o={ease(f, wf(scene, 2, 'three'), 8)} />
          <Tri pts={[P, Q, N]} fill={C.green} fo={0.18} stroke={C.green} w={10} o={half * zt} />
          <RightMark at={N} toward={Q} along={P} o={ease(f, at(scene, 4, 0.5), 8) * zt} s={20} />
          <Arc c={P} a0={0} a1={Math.atan(g.t) * 180 / Math.PI} rad={90} color={C.red} o={pulse(f, at(scene, 4, 0.1), at(scene, 4, 0.5)) * zt} />
          <Brace a={P} b={N} off={150} color={C.amber} o={ease(f, at(scene, 5, 0.1), 10) * zt * (1 - ease(f, out6, 8))} />
          <Lbl p={[(P[0] + N[0]) / 2 - 42, P[1] + 200]} text="9" color={C.amber} o={ease(f, wf(scene, 5, 'nine'), 10) * zt * (1 - ease(f, out6, 8))} />
          <Lbl p={[N[0] - 62, (N[1] + Q[1]) / 2]} text="12" color={C.green} o={ease(f, wf(scene, 6, 'twelve'), 8) * zt} />
          <Lbl p={[N[0] - 62, (N[1] + Q2[1]) / 2]} text="12" color={C.green} o={ease(f, wf(scene, 6, 'twelve', 8), 8) * zt} />
          <Lbl p={[N[0] + 78, N[1]]} text="24" color={C.green} o={ease(f, at(scene, 6, 0.88), 8) * zt} />
        </Snow>
      </Stage>
      <Stage>
          <g opacity={pnl}>
            <Tri pts={sm} fill={C.violet} fo={0.28} stroke={C.violet} w={6} />
            <Tri pts={bg} fill={C.green} fo={0.18} stroke={C.green} w={6} />
          </g>
          <Lbl p={[sm[0][0] + 1.5 * k, by + 40]} text="3" color={C.red} o={pnl} />
          <Lbl p={[sm[1][0] + 40, by - 2 * k]} text="4" color={C.violet} o={pnl} />
          <Lbl p={[bg[0][0] + 4.5 * k, by + 40]} text="9" color={C.amber} o={pnl * ease(f, wf(scene, 5, 'nine'), 8)} />
          <Lbl p={[bg[1][0] + 48, by - 6 * k]} text="12" color={C.green} o={pnl * ease(f, wf(scene, 6, 'twelve'), 8)} />
      </Stage>
      <Eq y={130} start={at(scene, 0, 0.3)} out={out2} tex={'36 = 9 \\times 4'} />
      <div style={{ opacity: 1 - ease(f, out2, 10) }}>
        <Text x={PX} y={238} w={340} size={48} weight={800} style={fadeUp(f, at(scene, 0, 0.5))}>
          small distance
        </Text>
        <Text x={PX} y={338} w={340} size={48} weight={800} style={fadeUp(f, at(scene, 0, 0.62))}>
          big distance
        </Text>
        <Bar x={bx} y={226} n={1} w={blk} color={C.violet} start={at(scene, 0, 0.5)} />
        <Bar x={bx} y={326} n={9} w={blk} color={C.ink} start={at(scene, 0, 0.62)} hlFrom={1} hl={L1} />
        <Eq y={450} start={at(scene, 1, 0.15)} size={50} tex="4 + 36 = 40" tail="= 8\text{ blocks}" tailAt={wf(scene, 1, 'eight')} />
        <Eq y={545} start={at(scene, 1, 0.88)} size={54} tex={'1\\text{ block} = 5'} />
      </div>
      <Eq y={130} start={at(scene, 2, 0.72)} out={at(scene, 3, 0.4)} size={50} tex="5^2 - 4^2 = 9" tail="= 3^2" tailAt={wf(scene, 2, 'three')} />
      <Eq y={640} start={at(scene, 5, 0.18)} out={out6} size={52} tex="5 + 4" tail="= 9" tailAt={wf(scene, 5, 'nine')} />
      <Eq y={725} start={at(scene, 5, 0.68)} out={out6} size={52} tex={'9 = 3 \\times 3'} />
      <Eq y={640} start={at(scene, 6, 0.2)} out={at(scene, 7, 0)} size={52} tex="3 \times 4" tail="= 12" tailAt={wf(scene, 6, 'twelve')} />
      <Eq y={725} start={at(scene, 6, 0.74)} out={at(scene, 7, 0)} size={52} tex="12 + 12" tail="= 24" tailAt={at(scene, 6, 0.88)} />
      <Eq y={640} start={at(scene, 7, 0.1)} size={54} tex={'\\dfrac12 \\times 24 \\times 9'} tail="= 108" tailAt={at(scene, 7, 0.68)} />
      <Boxed x={PX - 24} y={618} w={556} h={184} start={at(scene, 7, 0.72)} />
      <Answer x={1710} y={700} value="108" start={at(scene, 7, 1)} chime={CHIME} />
      <Tag x={PX} y={130} color={C.red} start={at(scene, 4, 0.1)} out={out5} size={48}>
        same tip angle
      </Tag>
      <Confetti x={1700} y={600} start={at(scene, 7, 1)} seed={5} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const m = FULL;
  const [P, O1, T1, T2, O2] = [[0, 0] as Pt, g.O1, g.T1, g.T2, g.O2].map(m) as Pt[];
  const r1 = ease(f, at(scene, 0, 0.3), 16);
  const sc = 1 + 2 * ease(f, at(scene, 1, 0.3), 40);
  const sm = (p: Pt): Pt => [P[0] + (p[0] - P[0]) * sc, P[1] + (p[1] - P[1]) * sc];
  return (
    <>
      <Stage>
        <Snow g={g} m={m} hat={0.2} ol={1} lines={1}>
          <Seg a={O1} b={T1} color={C.violet} w={8} p={r1} />
          <RightMark at={T1} toward={O1} along={P} o={r1} />
          <Tri pts={[P, T1, O1]} fill={C.violet} fo={0.3} o={r1} />
          {sc > 1.001 && <Tri pts={[P, sm(T1), sm(O1)]} stroke={C.amber} w={7} o={Math.min(1, (sc - 1) * 6)} />}
          <Seg a={O2} b={T2} color={C.ink} w={8} o={ease(f, at(scene, 1, 0.7), 10)} />
        </Snow>
      </Stage>
      <Tag x={PX} y={180} color={C.violet} start={at(scene, 0, 0.2)} size={48}>
        Radius ⟂ tangent line
      </Tag>
      <Tag x={PX} y={330} color={C.amber} start={at(scene, 1, 0.2)} size={48}>
        Similar triangles → the tip
      </Tag>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.3)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('a'),
  'sol1-tip': SolTip,
  'sol1-angle': SolAngle,
  'sol1-area': SolArea,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause('b'),
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the upright snowman with its hat, radii 1 and 3, a big red "?"; no angles, no answer.
const UP: Map = (p) => [250 + 62 * p[1], 40 + 62 * p[0]];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Hat', <span style={{ color: C.red }}>size?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Snow g={G1} m={UP} hat={1} ol={1} lines={1} up={[1, 1]} solid lo={[84, 8]} lo2={[0, -44]} lsize={60} lineW={7} />
      <line x1={470} y1={112} x2={312} y2={96} stroke={C.red} strokeWidth={8} strokeLinecap="round" />
      <text x={550} y={130} fill={C.red} fontFamily={NUNITO} fontWeight={900} fontSize={220} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke="#fff" strokeWidth={12}>
        ?
      </text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
