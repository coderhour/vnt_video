import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-ball-in-cut-off-cone-ring';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INK = '#333';
const GREEN = C.primary;
const PURP = C.violet;
const ORANGE = '#f97316';
const RED = C.red;
const OK = C.green;
const GREY = '#9aa1b0';
const PX = 1010;
const NEVER = 1e9;

type V = [number, number];
type Tf = (p: V) => V;

// ---------- word timing (words.json) ----------

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i; throws when the phrase is not spoken there. */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const mk = (s: Scene) => ({
  l: (i: number, t = 0) => at(s, i, t),
  w: (i: number, phrase: string, skip = 0, off = 0, nth = 0) => wf(s, i, phrase, skip, off, nth),
  q: (i: number, words: string) => sq(s, i, words),
  e: (i: number) => lineEnd(s, i),
});
const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
const lerp = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// ---------- flat slice geometry (maths plane, y up) ----------

type Geo = { A: V; B: V; C: V; D: V; O: V; r: number; P: V; Q: V; R: V; S: V; T: Tf };
const mkGeo = (a: number, b: number, T: Tf): Geo => {
  const h = 2 * Math.sqrt(a * b);
  const t = a / (a + b);
  const sx = -a - t * (b - a);
  const sy = h * (1 - t);
  return { A: [-a, h], B: [a, h], C: [b, 0], D: [-b, 0], O: [0, h / 2], r: h / 2, P: [0, h], Q: [-sx, sy], R: [0, 0], S: [sx, sy], T };
};
const TM: Tf = ([x, y]) => [500 + 20 * x, 700 - 20 * y];
const TV: Tf = ([x, y]) => [500 + 33 * x, 720 - 33 * y];
const G = mkGeo(5, 20, TM);
const GV = mkGeo(4, 12, TV);
const pts = (g: Geo, ...p: V[]) => p.map((q) => g.T(q).join(',')).join(' ');

const Sg: React.FC<{ g: Geo; a: V; b: V; color?: string; w?: number; op?: number; p?: number; dash?: string }> = ({ g, a, b, color = INK, w = 10, op = 1, p = 1, dash }) => {
  if (op <= 0 || p <= 0) return null;
  const [x1, y1] = g.T(a), [x2, y2] = g.T(lerp(a, b, p));
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op} />;
};
const Tk: React.FC<{ g: Geo; a: V; b: V; n: number; color: string; op?: number; at?: number }> = ({ g, a, b, n, color, op = 1, at: tt = 0.5 }) => {
  if (op <= 0) return null;
  const A = g.T(a), B = g.T(b);
  const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy);
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const m: V = [A[0] + dx * tt, A[1] + dy * tt];
  return (
    <g opacity={op}>
      {Array.from({ length: n }, (_, i) => {
        const o = (i - (n - 1) / 2) * 16;
        const cx = m[0] + ux * o, cy = m[1] + uy * o;
        return <line key={i} x1={cx - nx * 17} y1={cy - ny * 17} x2={cx + nx * 17} y2={cy + ny * 17} stroke={color} strokeWidth={7} strokeLinecap="round" />;
      })}
    </g>
  );
};
const T: React.FC<{ g: Geo; at: V; dx?: number; dy?: number; s: string; color?: string; op?: number; size?: number }> = ({ g, at: p, dx = 0, dy = 0, s, color = INK, op = 1, size = 56 }) => {
  if (op <= 0) return null;
  const [x, y] = g.T(p);
  return <Tx x={x + dx} y={y + dy} s={s} color={color} op={op} size={size} />;
};
const Tx: React.FC<{ x: number; y: number; s: string; color?: string; op?: number; size?: number }> = ({ x, y, s, color = INK, op = 1, size = 56 }) => {
  if (op <= 0) return null;
  return (
    <text x={x} y={y} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" fill={color} opacity={op} paintOrder="stroke" stroke="#fff" strokeWidth={12} strokeLinejoin="round">{s}</text>
  );
};
const Dot: React.FC<{ g: Geo; at: V; color?: string; op?: number; r?: number }> = ({ g, at: p, color = GREEN, op = 1, r = 13 }) => {
  if (op <= 0) return null;
  const [x, y] = g.T(p);
  return <circle cx={x} cy={y} r={r * (0.5 + 0.5 * op)} fill={color} stroke="#fff" strokeWidth={4} opacity={op} />;
};
const RM: React.FC<{ g: Geo; at: V; to1: V; to2: V; op: number; size?: number }> = ({ g, at: p, to1, to2, op, size = 26 }) => {
  if (op <= 0) return null;
  const c = g.T(p), a = g.T(to1), b = g.T(to2);
  const u = (q: V): V => { const d = Math.hypot(q[0] - c[0], q[1] - c[1]); return [(q[0] - c[0]) / d, (q[1] - c[1]) / d]; };
  const ua = u(a), ub = u(b);
  const p1: V = [c[0] + ua[0] * size, c[1] + ua[1] * size], p3 = [c[0] + ub[0] * size, c[1] + ub[1] * size];
  const p2: V = [p1[0] + ub[0] * size, p1[1] + ub[1] * size];
  return <polyline points={`${p1} ${p2} ${p3}`} fill="none" stroke={INK} strokeWidth={6} opacity={op} />;
};

type LS = { A?: number; D?: number; pq?: [number, number, number, number]; nm?: [number, number, number, number]; circle?: number; dim?: number; pulse?: number };
const Fs: React.FC<{ g?: Geo; L?: LS; op?: number; under?: React.ReactNode; children?: React.ReactNode }> = ({ g = G, L: l = {}, op = 1, under, children }) => {
  const { A = 0, D = 0, pq = [0, 0, 0, 0], nm = pq, circle = 1, dim = 1, pulse: pu = 0 } = l;
  const cp = g.T(g.O);
  const U = Math.abs(g.T([1, 0])[0] - g.T([0, 0])[0]);
  if (op <= 0) return null;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: op }}>
      <circle cx={cp[0]} cy={cp[1]} r={g.r * U} fill="rgba(123,97,255,0.10)" stroke={PURP} strokeWidth={8 + 6 * pu} opacity={circle * dim} />
      {under}
      <polygon points={pts(g, g.A, g.B, g.C, g.D)} fill="none" stroke={INK} strokeWidth={10} strokeLinejoin="round" opacity={dim} />
      <T g={g} at={g.A} dx={-34} dy={-42} s="A" op={A} />
      <T g={g} at={g.D} dx={-36} dy={42} s="D" op={D} />
      {([['P', g.P, 0, -42], ['Q', g.Q, 44, 0], ['R', g.R, 0, 46], ['S', g.S, -44, 0]] as [string, V, number, number][]).map(([s, p, dx, dy], i) => (
        <g key={s}>
          <Dot g={g} at={p} op={pq[i]} />
          <T g={g} at={p} dx={dx} dy={dy} s={s} color={GREEN} op={nm[i]} />
        </g>
      ))}
      {children}
    </svg>
  );
};
/** The dashed center / fold line. */
const Mid: React.FC<{ g?: Geo; op?: number }> = ({ g = G, op = 1 }) => <Sg g={g} a={[0, -0.7]} b={[0, 2 * g.r + 0.7]} color={GREY} w={6} dash="14 12" op={op} />;
/** Bracket under the horizontal through S, from S to the center line, with its total. */
const Sum: React.FC<{ g: Geo; s: string; op: number }> = ({ g, s, op }) => {
  const [x1, y] = g.T(g.S), x2 = g.T([0, 0])[0];
  return (
    <g opacity={op}>
      <polyline points={`${x1},${y + 72} ${x1},${y + 88} ${x2},${y + 88} ${x2},${y + 72}`} fill="none" stroke={GREEN} strokeWidth={6} strokeLinejoin="round" />
      <Tx x={(x1 + x2) / 2} y={y + 126} s={s} color={GREEN} size={56} />
    </g>
  );
};
const ALLPQ: [number, number, number, number] = [1, 1, 1, 1];

// ---------- 3D view (tilted a little from above) ----------

type K3 = { s: number; a: number; b: number; h: number; rr: number; ry: number; br: number; bc: number; oy: number; ox?: number };
/** Frustum with radii a (top) and b (bottom) around its inscribed ball. */
const mk3 = (a: number, b: number, s: number, oy: number): K3 => {
  const h = 2 * Math.sqrt(a * b);
  return { s, a, b, h, rr: (2 * a * b) / (a + b), ry: (h * b) / (a + b), br: h / 2, bc: h / 2, oy };
};
const KM = mk3(5, 20, 20, 700);
// Before the pauses the solid is off scale on purpose, so no labelled radius measures the ring (asserted in verify.py).
const KQ = mk3(14, 20, 14.5, 690);
const KVQ = mk3(7.2, 12, 24, 680);
const p3 = (k: K3, x: number, y: number, z: number): V => [(k.ox ?? 500) + k.s * x, k.oy - k.s * (0.96 * y - 0.28 * z)];
const ell = (k: K3, y: number, r: number) => {
  const [cx, cy] = p3(k, 0, y, 0);
  return { cx, cy, rx: k.s * r, ry: 0.28 * k.s * r };
};
const arc = (e: { cx: number; cy: number; rx: number; ry: number }, front: boolean) => `M ${e.cx - e.rx} ${e.cy} A ${e.rx} ${e.ry} 0 0 ${front ? 0 : 1} ${e.cx + e.rx} ${e.cy}`;

type L3 = { ball?: number; ballDy?: number; ghost?: number; lid?: number; frontOp?: number; ring?: number; ringFill?: number; glow?: number; rot?: number; top?: number; bot?: number; side?: number; plane?: number };
const Core: React.FC<{ k: K3; L?: L3; sw?: number; ringW?: number; ballW?: number }> = ({ k, L: l = {}, sw = 10, ringW = 14, ballW = 8 }) => {
  const { ball = 1, ballDy = 0, ghost = 0, lid = 0, frontOp = 1, ring = 0, ringFill = 0, glow = 0, rot = 0, top = 0, bot = 0, side = 0, plane = 0 } = l;
  const bot3 = ell(k, 0, k.b), top3 = ell(k, k.h, k.a), rg = ell(k, k.ry, k.rr);
  const [bx, by] = p3(k, 0, k.bc, 0);
  const sideL = `M ${bot3.cx - bot3.rx} ${bot3.cy} L ${top3.cx - top3.rx} ${top3.cy}`;
  const sideR = `M ${bot3.cx + bot3.rx} ${bot3.cy} L ${top3.cx + top3.rx} ${top3.cy}`;
  return (
    <g>
      <ellipse cx={bot3.cx} cy={bot3.cy} rx={bot3.rx} ry={bot3.ry} fill="rgba(60,131,246,0.07)" />
      <circle cx={bx} cy={by + ballDy} r={k.s * k.br} fill="rgba(123,97,255,0.10)" stroke={PURP} strokeWidth={ballW} opacity={ball * (1 - 0.75 * ghost)} />
      {lid > 0 && <ellipse cx={top3.cx} cy={top3.cy} rx={top3.rx} ry={top3.ry} fill="rgba(60,131,246,0.22)" opacity={lid} />}
      {plane > 0 && <polygon points={[p3(k, -k.a, k.h, 0), p3(k, k.a, k.h, 0), p3(k, k.b, 0, 0), p3(k, -k.b, 0, 0)].map((p) => p.join(',')).join(' ')} fill="rgba(60,131,246,0.25)" stroke="#3c83f6" strokeWidth={6} opacity={plane} />}
      <path d={arc(bot3, false)} fill="none" stroke={INK} strokeWidth={sw * 0.7} strokeDasharray="14 12" opacity={0.7} />
      <path d={arc(top3, false)} fill="none" stroke={INK} strokeWidth={sw * 0.7} strokeDasharray="14 12" opacity={0.7} />
      <path d={sideL} fill="none" stroke={INK} strokeWidth={sw} strokeLinecap="round" />
      <path d={sideR} fill="none" stroke={INK} strokeWidth={sw} strokeLinecap="round" />
      <path d={arc(bot3, true)} fill="none" stroke={INK} strokeWidth={sw} strokeLinecap="round" opacity={frontOp} />
      <path d={arc(top3, true)} fill="none" stroke={INK} strokeWidth={sw} strokeLinecap="round" opacity={frontOp} />
      {top > 0 && <ellipse cx={top3.cx} cy={top3.cy} rx={top3.rx} ry={top3.ry} fill="rgba(12,194,129,0.25)" stroke={GREEN} strokeWidth={14} opacity={top} />}
      {bot > 0 && <ellipse cx={bot3.cx} cy={bot3.cy} rx={bot3.rx} ry={bot3.ry} fill="rgba(12,194,129,0.20)" stroke={GREEN} strokeWidth={14} opacity={bot} />}
      {side > 0 && <path d={`${sideL} ${sideR}`} fill="none" stroke={GREEN} strokeWidth={18} strokeLinecap="round" opacity={side} />}
      {ringFill > 0 && <ellipse cx={rg.cx} cy={rg.cy} rx={rg.rx} ry={rg.ry} fill="rgba(12,194,129,0.30)" opacity={ringFill} />}
      {ring > 0 && (
        <ellipse cx={rg.cx} cy={rg.cy} rx={rg.rx} ry={rg.ry} fill="none" stroke={GREEN} strokeWidth={ringW + 8 * glow} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ring} strokeLinecap="round" transform={`rotate(${rot} ${rg.cx} ${rg.cy})`} />
      )}
    </g>
  );
};
const Fig3: React.FC<{ k?: K3; L?: L3; op?: number; children?: React.ReactNode }> = ({ k = KM, L, op = 1, children }) => {
  if (op <= 0) return null;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: op }}>
      <Core k={k} L={L} />
      {children}
    </svg>
  );
};

/** The two given radii, as labelled arrows. */
const Radii: React.FC<{ k: K3; top: string; bot: string; oT?: number; oB?: number }> = ({ k, top, bot, oT = 1, oB = 1 }) => {
  const arrow = (y: number, r: number, s: string, o: number, dy: number) => {
    const [x1, y1] = p3(k, 0, y, 0), x2 = x1 + k.s * r;
    return (
      <g opacity={o}>
        <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * o} y2={y1} stroke={ORANGE} strokeWidth={9} strokeLinecap="round" />
        <circle cx={x2} cy={y1} r={12} fill={ORANGE} />
        <Tx x={(x1 + x2) / 2} y={y1 + dy} s={s} color={ORANGE} size={56} />
      </g>
    );
  };
  return <>{arrow(0, k.b, bot, oB, 36)}{arrow(k.h, k.a, top, oT, -46)}</>;
};
const Note: React.FC = () => <text x={500} y={810} fontFamily={NUNITO} fontWeight={800} fontSize={48} textAnchor="middle" dominantBaseline="central" fill={C.muted}>not to scale</text>;

// ---------- panel pieces ----------

const R: React.FC<{ y: number; tex: string; start: number; end?: number; x?: number; size?: number; color?: string }> = ({ y, tex, start, end = NEVER, x = PX, size = 56, color = INK }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', color, ...s, opacity: o }}><Tex tex={tex} size={size} color={color} /></div>;
};
const Chip: React.FC<{ x?: number; y: number; start: number; end?: number; color: string; bg?: string; size?: number; glow?: number; children: React.ReactNode }> = ({ x = PX, y, start, end = NEVER, color, bg = C.card, size = 52, glow = 0, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, background: bg, border: `6px solid ${color}`, borderRadius: 30, padding: '12px 30px', fontSize: size, fontWeight: 900, lineHeight: 1.2, boxShadow: `0 10px 30px rgba(30,40,80,0.08), 0 0 ${50 * glow}px ${color}`, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', ...s, opacity: o }}>{children}</div>;
};
const Badge: React.FC<{ x: number; y: number; start: number; end?: number; chime: number; letter: string; tex: string }> = ({ x, y, start, end = NEVER, chime, letter, tex }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 12) * (1 - ease(f, end - 6, 8));
  return (
    <>
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, background: OK, color: '#fff', borderRadius: 36, padding: '8px 40px', boxShadow: '0 12px 30px rgba(33,196,93,0.35)', opacity: s, transform: `scale(${0.85 + 0.15 * s})`, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
          {letter && <span style={{ fontSize: 84, fontWeight: 900 }}>{letter}</span>}
          <Tex tex={tex} size={80} color="#fff" />
        </div>
      )}
    </>
  );
};
const Prompt: React.FC<{ y: number; w?: number; size?: number; start?: number; children: React.ReactNode }> = ({ y, w = 870, size = 48, start = -60, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: PX, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 24px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>{children}</div>;
};
const CHS = ['16', '64', '100', '225', '289'];
const Choices: React.FC<{ y: number; size?: number; mark?: { i: number; color: string; from: number } }> = ({ y, size = 48, mark }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX, top: y, width: 870, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
      {CHS.map((c, i) => {
        const m = mark && mark.i === i ? ease(f, mark.from, 10) : 0;
        return (
          <div key={i} style={{ background: m > 0 ? mark!.color : C.card, color: m > 0 ? '#fff' : INK, borderRadius: 18, padding: '2px 8px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ color: m > 0 ? '#fff' : C.muted, fontSize: 48 }}>{'ABCDE'[i]}</span>
            <Tex tex={`${c}\\pi`} size={size} color={m > 0 ? '#fff' : INK} />
          </div>
        );
      })}
    </div>
  );
};
const QTEXT = 'A frustum has bottom radius 20 and top radius 5. A sphere inside it touches both bases and the slanted side. What is the area of the circle where the sphere touches the slanted side?';
const QCard: React.FC<{ start?: number }> = ({ start = -60 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0, ...fadeUp(f, start) }}>
      <Prompt y={110}>{QTEXT}</Prompt>
      <Choices y={525} />
    </div>
  );
};
/** Heading + a half-size countdown ring, under the question card. */
const PauseRow: React.FC<{ scene: Scene }> = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: PX, top: 700, fontSize: 64, fontWeight: 900, lineHeight: 1.3, whiteSpace: 'nowrap' }}>Pause &amp; try it<span style={{ color: GREEN }}>!</span></div>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.5)', transformOrigin: '1700px 742px' }}>
      <Countdown scene={scene} seconds={5} x={1700} y={772} tick={TICK} label={<></>} />
    </div>
  </>
);
const VTEXT = 'A frustum has top radius 4 and bottom radius 12. A sphere inside it touches the top, the bottom and the slanted side. What is the area of the circle where it touches the slanted side?';

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { l, w } = mk(scene);
  const drop = ease(f, 0, 45);
  const lid = ease(f, w(0, 'lampshade'), 14);
  const tr = ease(f, l(1, 0.05), 70);
  const glow = pulse(f, l(1, 0.05), NEVER) * (0.5 + 0.5 * Math.sin(f / 5));
  const qm = ease(f, w(1, 'big'), 10);
  const [rx, ry] = p3(KQ, KQ.rr, KQ.ry, 0);
  return (
    <>
    <Fig3 k={KQ} L={{ ball: ease(f, 0, 8), ballDy: -90 * (1 - drop), lid, ring: tr, ringFill: tr * 0.5, glow }}>
      <Tx x={rx + 80} y={ry} s="?" color={GREEN} op={qm} size={110} />
      <Note />
    </Fig3>
    <QCard start={l(1, 0)} />
    </>
  );
};

/** A small whole cone whose tip slides off: what "frustum" means. */
const MiniCone: React.FC<{ op: number; lift: number }> = ({ op, lift }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: op }}>
    <path d="M 1270 820 L 1331 730 A 49 9 0 0 0 1429 730 L 1490 820 A 110 20 0 0 1 1270 820" fill="rgba(60,131,246,0.12)" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M 1331 730 L 1380 658 L 1429 730 A 49 9 0 0 1 1331 730" fill="rgba(249,115,22,0.22)" stroke={ORANGE} strokeWidth={8} strokeLinejoin="round" transform={`translate(${170 * lift} 0)`} />
  </svg>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { l, w, q } = mk(scene);
  const tipOn = ease(f, w(1, 'cone'), 14);
  const lift = ease(f, w(1, 'cut off'), 30);
  const [wT, wB] = [w(1, 'twenty', 0, 0, 0), w(1, 'five')];
  const [tTop, tBot, tSide] = q(2, 'top bottom slanted');
  const fl = (t: number, n: number) => pulse(f, t, t + n);
  const ringIn = ease(f, w(3, 'touch'), 40);
  return (
    <>
      <Fig3 k={KQ} L={{ top: fl(tTop, 22), bot: fl(tBot, 22), side: fl(tSide, 22), ring: ringIn, ringFill: ease(f, w(3, 'circle'), 16) * 0.6 }}>
        <Radii k={KQ} top="5" bot="20" oT={ease(f, wB, 12)} oB={ease(f, wT, 12)} />
        <Note />
      </Fig3>
      <QCard />
      <MiniCone op={tipOn * (1 - ease(f, l(2, 0), 10))} lift={lift} />
      <Chip y={650} start={l(0, 0.1)} end={l(1, 0)} color={PURP} bg="rgba(123,97,255,0.10)" size={56}><span>Hi, I&apos;m Vantee</span></Chip>
      <Chip y={650} start={w(3, 'area')} color={GREEN} bg="rgba(12,194,129,0.12)" size={56}><span>area = ?</span></Chip>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w } = mk(scene);
  const cl = ease(f, w(0, 'center'), 12), ar = ease(f, w(0, 'ring'), 14);
  const [rx, ry] = p3(KQ, KQ.rr, KQ.ry, 0);
  return (
    <>
      <Fig3 k={KQ} L={{ ring: 1, ringFill: 0.4 }}>
        <Radii k={KQ} top="5" bot="20" />
        <Note />
        <line x1={500} y1={p3(KQ, 0, KQ.h, 0)[1] - 20} x2={500} y2={KQ.oy + 20} stroke={GREY} strokeWidth={6} strokeDasharray="14 12" opacity={cl} />
        <line x1={500} y1={ry} x2={500 + (rx - 500) * ar} y2={ry} stroke={ORANGE} strokeWidth={10} strokeLinecap="round" />
        <polyline points={`${rx - 26},${ry - 16} ${rx},${ry} ${rx - 26},${ry + 16}`} fill="none" stroke={ORANGE} strokeWidth={10} strokeLinecap="round" opacity={ar > 0.95 ? 1 : 0} />
        <Tx x={rx + 100} y={ry} s="r = ?" color={ORANGE} op={ar} size={64} />
      </Fig3>
      <QCard />
      <R y={650} tex="\text{area}=\pi r^2" start={w(1, 'multiply')} size={64} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Fig3 k={KQ} L={{ ring: 1, ringFill: 0.4 }}><Radii k={KQ} top="5" bot="20" /><Note /></Fig3>
    <QCard />
    <PauseRow scene={scene} />
  </>
);

const SolSlice: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { l, w, q } = mk(scene);
  const m = ease(f, 6, 40), mix = (a: number, b: number) => a + (b - a) * m;
  const k = mk3(mix(KQ.a, KM.a), 20, mix(KQ.s, KM.s), mix(KQ.oy, KM.oy)); // eases to the true shape
  const plane = ease(f, w(0, 'slice'), 16);
  const t1 = ease(f, l(1, 0), 16), t3 = ease(f, l(3, 0), 16), t4 = ease(f, l(4, 0), 16);
  const op3 = 1 - t1 + t3 * (1 - t4), opF = t1 * (1 - t3) + t4;
  const wa = q(2, 'corner a')[1], wd = q(2, 'corner a corner d')[3];
  const pqs = q(2, 'p q r s');
  const spin = ease(f, w(3, 'traces'), 100);
  const u = spin * 2 * Math.PI;
  const rg = ell(KM, 16, 8);
  const sx = rg.cx + rg.rx * Math.cos(Math.PI + u), sy = rg.cy + rg.ry * Math.sin(Math.PI + u);
  const e = (t: number) => ease(f, t, 10);
  return (
    <>
      <Fig3 k={k} op={op3} L={{ plane: plane * (1 - 0.5 * t3), frontOp: 1 - 0.8 * plane * (1 - t3), ring: spin, rot: 180, ringFill: 0 }}>
        {t3 > 0 && <Dot3 x={sx} y={sy} op={t3} />}
      </Fig3>
      <Fs op={opF} L={{ A: e(wa), D: e(wd), pq: [e(pqs[0]), e(pqs[1]), e(pqs[2]), e(pqs[3])] }}>
        <Mid op={ease(f, l(4, 0), 10)} />
        <Sg g={G} a={G.S} b={[0, 16]} color={GREEN} w={12} op={ease(f, l(4, 0.3), 12)} />
        <T g={G} at={[-4, 16]} dy={50} s="?" color={ORANGE} op={ease(f, l(4, 0.5), 12)} size={60} />
      </Fs>
      <Chip y={200} start={10} end={w(0, 'slice')} color={GREY} size={52}><span>now drawn to scale</span></Chip>
      <Chip y={200} start={w(0, 'slice')} color={INK} size={52}><span>cut through the middle</span></Chip>
      <Chip y={340} start={w(3, 'spin')} end={l(4, 0)} color={PURP} bg="rgba(123,97,255,0.10)" size={52}><span>S traces the ring</span></Chip>
      <Chip y={340} start={w(4, 'far')} color={GREEN} bg="rgba(12,194,129,0.12)" size={52}><span>ring radius = ?</span></Chip>
    </>
  );
};
const Dot3: React.FC<{ x: number; y: number; op: number }> = ({ x, y, op }) => (
  <g opacity={op}>
    <circle cx={x} cy={y} r={15} fill={GREEN} stroke="#fff" strokeWidth={4} />
    <Tx x={x - 46} y={y} s="S" color={GREEN} />
  </g>
);

const Tangent: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { l, w } = mk(scene);
  const fold = ease(f, l(0, 0.1), 14);
  const flip = ease(f, l(0, 0.3), 45);
  const flipOp = ease(f, l(0, 0.25), 6) * (1 - ease(f, l(1, 0), 10));
  const half: V[] = [G.D, G.R, G.P, G.A];
  const fl = half.map((p): V => [p[0] * (1 - 2 * flip), p[1]]);
  const five = ease(f, w(1, 'five'), 10), tw = ease(f, w(1, 'twenty'), 10);
  const mir = ease(f, l(2, 0.1), 10);
  const sw = pulse(f, l(2, 0.5), l(3, 0));
  const t3 = ease(f, w(3, 'five'), 10), t4 = ease(f, w(3, 'twenty'), 10);
  return (
    <>
      <Fs L={{ A: 1, D: 1, pq: ALLPQ }}
        under={flipOp > 0 && <polygon points={pts(G, ...fl)} fill="rgba(249,115,22,0.35)" stroke={ORANGE} strokeWidth={6} strokeLinejoin="round" opacity={flipOp} />}>
        <Mid op={fold} />
        <Sg g={G} a={G.A} b={G.P} color={ORANGE} w={14} op={five} />
        <Sg g={G} a={G.D} b={G.R} color={ORANGE} w={14} op={tw} />
        <T g={G} at={[-2.5, 20]} dy={46} s="5" color={ORANGE} op={five} />
        <T g={G} at={[-10, 0]} dy={-46} s="20" color={ORANGE} op={tw} />
        <Sg g={G} a={G.A} b={G.O} color={GREY} w={6} dash="14 12" op={mir} />
        <Sg g={G} a={G.A} b={G.S} color={ORANGE} w={14} op={mir} />
        <Sg g={G} a={G.A} b={G.P} color={ORANGE} w={14 + 6 * sw} op={mir} />
        <Tk g={G} a={G.A} b={G.P} n={1} color={RED} op={mir} />
        <Tk g={G} a={G.A} b={G.S} n={1} color={RED} op={mir} />
        <T g={G} at={[-6.5, 18]} dx={-46} dy={-26} s="5" color={ORANGE} op={t3} />
        <Sg g={G} a={G.D} b={G.S} color={PURP} w={14} op={t3} />
        <Tk g={G} a={G.D} b={G.R} n={2} color={PURP} op={t3} />
        <Tk g={G} a={G.D} b={G.S} n={2} color={PURP} op={t3} at={0.35} />
        <T g={G} at={[-14, 8]} dx={-50} s="20" color={PURP} op={t4} />
      </Fs>
      <R y={150} tex="AP=5" start={w(1, 'five')} size={60} />
      <R y={250} tex="DR=20" start={w(1, 'twenty')} size={60} />
      <R y={350} tex="AS=5" start={w(3, 'five')} size={60} />
      <R y={450} tex="DS=20" start={w(3, 'twenty')} size={60} />
      <R y={580} tex="AD=5+20=25" start={w(4, 'twenty five')} size={64} />
    </>
  );
};

const Width: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { l, w } = mk(scene);
  const q = ease(f, l(0, 0.1), 10);
  const walk = ease(f, w(0, 'walk'), 90);
  const dot: V = lerp(G.A, G.S, walk);
  const [five, twenty] = [ease(f, w(2, 'five'), 12), ease(f, w(2, 'twenty'), 12)];
  const e1 = ease(f, w(3, 'fifteen'), 14), e2 = ease(f, w(3, 'three'), 12);
  const fin = ease(f, w(4, 'eight'), 12);
  return (
    <>
      <Fs L={{ A: 1, D: 1, pq: [0, 0, 0, 1] }}>
        <Mid />
        <Sg g={G} a={G.S} b={[0, 16]} color={GREY} w={6} dash="12 10" op={q} />
        <T g={G} at={[-4, 16]} dy={50} s="?" color={ORANGE} op={q * (1 - ease(f, w(3, 'three'), 8))} size={60} />
        <Sg g={G} a={[0, 20]} b={G.A} color={ORANGE} w={12} op={five} />
        <T g={G} at={[-2.5, 20]} dy={-46} s="5" color={ORANGE} op={five} size={52} />
        <Sg g={G} a={[0, 0]} b={G.D} color={ORANGE} w={12} op={twenty * (1 - e1)} />
        <T g={G} at={[-10, 0]} dy={48} s="20" color={ORANGE} op={twenty * (1 - e1)} size={52} />
        <Sg g={G} a={[-5, 0]} b={[-20, 0]} color={ORANGE} w={14} op={e1} />
        <T g={G} at={[-12.5, 0]} dy={-46} s="15" color={ORANGE} op={e1} size={52} />
        <Sg g={G} a={[-5, 16]} b={G.S} color={ORANGE} w={12} op={e2} />
        <T g={G} at={[-6.5, 16]} dy={46} s="3" color={ORANGE} op={e2} size={52} />
        <Sg g={G} a={[0, 16]} b={[-5, 16]} color={GREEN} w={12} op={fin} />
        <T g={G} at={[-2.5, 16]} dy={46} s="5" color={GREEN} op={fin} size={52} />
        <Sum g={G} s="8" op={fin} />
        {walk > 0 && walk < 1 && <Dot g={G} at={dot} color={ORANGE} />}
      </Fs>
      <R y={150} tex="AD=25" start={-20} end={w(1, 'one fifth')} size={64} />
      <R y={150} tex="\dfrac{5}{25}=\dfrac15" start={w(1, 'one fifth')} end={w(2, 'fifteen')} size={64} />
      <R y={150} tex="20-5=15" start={w(2, 'fifteen')} end={w(3, 'three')} size={64} />
      <R y={150} tex="\dfrac15\times15=3" start={w(3, 'three')} end={w(4, 'eight')} size={64} />
      <R y={150} tex="5+3=8" start={w(4, 'eight')} color={GREEN} size={72} />
    </>
  );
};

const Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { l, w, e } = mk(scene);
  const [rx, ry] = p3(KM, 8, 16, 0);
  const rad = ease(f, w(0, 'radius eight', 1), 14);
  const ghost = ease(f, l(2, 0.1), 16);
  return (
    <>
      <Fig3 L={{ ring: 1, ringFill: 0.4, ghost }}>
        <line x1={500} y1={ry} x2={500 + (rx - 500) * rad} y2={ry} stroke={ORANGE} strokeWidth={10} strokeLinecap="round" />
        <Tx x={rx + 70} y={ry} s="8" color={ORANGE} op={rad} size={70} />
      </Fig3>
      <R y={150} tex="8^2=64" start={w(0, 'squared')} size={64} />
      <R y={290} tex="\text{area}=64\pi" start={w(1, 'sixty four pi')} size={64} color={GREEN} />
      <Badge x={PX} y={430} start={w(1, 'sixty four pi')} chime={e(1)} letter="B" tex="64\pi" />
      <Chip y={620} start={l(2, 0.1)} color={PURP} bg="rgba(123,97,255,0.10)" size={52}><span>ball&apos;s size: not used</span></Chip>
    </>
  );
};

const Sol2Ball: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { l, w } = mk(scene);
  const pu = pulse(f, l(0, 0.15), l(0, 0.6));
  const drop = ease(f, w(1, 'drop'), 20);
  const tri = ease(f, l(1, 0.5), 14);
  const fifteen = ease(f, w(1, 'fifteen'), 10);
  const hh = ease(f, l(2, 0.25), 10) * (1 - ease(f, w(3, 'twenty', 0, 0, 2), 6));
  const h20 = ease(f, w(3, 'height is twenty', 2), 10);
  const slide = ease(f, w(4, 'fills'), 30);
  const ten = ease(f, w(4, 'ten'), 12);
  const E: V = [-5, 0];
  const sx = -5 + 5 * slide;
  return (
    <>
      <Fs L={{ A: 1, D: 1, pulse: pu }}
        under={<polygon points={pts(G, G.A, E, G.D)} fill="rgba(60,131,246,0.28)" opacity={tri} />}>
        <Sg g={G} a={G.A} b={E} color={INK} w={9} p={drop} op={1 - slide} />
        <RM g={G} at={E} to1={G.A} to2={G.D} op={ease(f, l(1, 0.5), 8) * (1 - slide)} size={24} />
        <T g={G} at={[-12.5, 0]} dy={48} s="15" color={ORANGE} op={fifteen} size={52} />
        <T g={G} at={[-2.5, 0]} dy={48} s="5" color={ORANGE} op={ease(f, l(1, 0.85), 10)} size={52} />
        <T g={G} at={[-12.5, 10]} dx={-50} dy={-16} s="25" color={ORANGE} op={ease(f, w(2, 'twenty five'), 10)} size={52} />
        <T g={G} at={[-5, 10]} dx={-46} s="h" color={ORANGE} op={hh} size={52} />
        <T g={G} at={[-5, 10]} dx={-52} s="20" color={GREEN} op={h20 * (1 - slide)} size={52} />
        {slide > 0 && <Sg g={G} a={[sx, 0]} b={[sx, 20]} color={GREEN} w={14} />}
        <Sg g={G} a={G.O} b={G.R} color={PURP} w={10} op={ten} />
        <Sg g={G} a={G.O} b={G.P} color={PURP} w={10} op={ten} />
        <T g={G} at={[0, 5]} dx={50} s="10" color={PURP} op={ten} size={52} />
        <T g={G} at={[0, 15]} dx={50} s="10" color={PURP} op={ten} size={52} />
        <T g={G} at={[0, 10]} dx={-34} s="O" color={PURP} op={ten} size={52} />
      </Fs>
      <Chip y={150} start={l(0, 0.1)} end={l(1, 0)} color={PURP} bg="rgba(123,97,255,0.10)" size={56}><span>ball radius = ?</span></Chip>
      <R y={150} tex="20-5=15" start={w(1, 'fifteen')} end={l(2, 0)} size={64} />
      <R y={150} tex="15^2+h^2=25^2" start={l(2, 0.3)} size={60} />
      <R y={280} tex="h^2=625-225=400" start={w(3, 'six hundred')} size={60} />
      <R y={410} tex="h=20" start={w(3, 'height is twenty', 2)} color={GREEN} size={64} />
      <R y={540} tex="20\div2=10" start={w(4, 'ten')} color={PURP} size={64} />
    </>
  );
};

const Sol2Turn: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { l, w } = mk(scene);
  const os = ease(f, l(0, 0.25), 14);
  const rm = ease(f, w(0, 'right angle'), 10);
  const o: V = [1740, 400];
  const k = 13;
  const turn = ease(f, w(1, 'quarter turn'), 40);
  const shrink = ease(f, l(3, 0.5), 30);
  const sc = 1 - 0.6 * shrink;
  const ang = 90 * turn;
  const showLabs1 = ease(f, w(1, 'fifteen'), 10) * (1 - ease(f, w(1, 'quarter turn'), 6));
  const showLabs2 = ease(f, l(2, 0.05), 10) * (1 - ease(f, l(3, 0.05), 6));
  const mid = ease(f, l(2, 0.5), 14);
  const eight = ease(f, w(3, 'eight'), 10);
  return (
    <>
      <Fs L={{ A: 1, D: 1, pq: [0, 0, 0, 1] }}>
        <Sg g={G} a={G.O} b={G.S} color={PURP} w={11} p={os} />
        <RM g={G} at={G.S} to1={G.O} to2={G.A} op={rm} size={24} />
        <T g={G} at={[-4, 13]} dx={24} dy={-36} s="10" color={PURP} op={os} size={52} />
        <T g={G} at={G.O} dx={34} s="O" color={PURP} size={52} />
        {mid > 0 && <Sg g={G} a={[1, 7]} b={[-7, 13]} color={ORANGE} w={9} op={mid * (1 - shrink)} />}
        <Sg g={G} a={G.O} b={[-8, 10]} color={ORANGE} w={10} op={eight} />
        <Sg g={G} a={[-8, 10]} b={G.S} color={ORANGE} w={10} op={eight} />
        <T g={G} at={[-4, 10]} dy={42} s="8" color={ORANGE} op={eight} size={52} />
        <T g={G} at={[-8, 12.4]} dx={32} s="6" color={ORANGE} op={eight} size={52} />
      </Fs>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, l(1, 0.1), 10) * (1 - ease(f, l(4, 0), 8)) }}>
        <g transform={`rotate(${ang} ${o[0]} ${o[1]})`}>
          <g transform={`translate(${o[0]} ${o[1]}) scale(${sc}) translate(${-o[0]} ${-o[1]})`}>
            <polygon points={`${o[0]},${o[1]} ${o[0] - 15 * k},${o[1]} ${o[0] - 15 * k},${o[1] + 20 * k}`} fill="rgba(249,115,22,0.14)" stroke="none" />
            <line x1={o[0]} y1={o[1]} x2={o[0] - 15 * k} y2={o[1]} stroke={GREY} strokeWidth={5} strokeDasharray="10 8" />
            <line x1={o[0] - 15 * k} y1={o[1]} x2={o[0] - 15 * k} y2={o[1] + 20 * k} stroke={GREY} strokeWidth={5} strokeDasharray="10 8" />
            <line x1={o[0]} y1={o[1]} x2={o[0] - 15 * k} y2={o[1] + 20 * k} stroke={ORANGE} strokeWidth={10} strokeLinecap="round" />
          </g>
        </g>
        <Tx x={o[0] - 7.5 * k} y={o[1] - 34} s="15" color={ORANGE} op={showLabs1} size={52} />
        <Tx x={o[0] - 15 * k - 44} y={o[1] + 10 * k} s="20" color={ORANGE} op={showLabs1} size={52} />
        <Tx x={o[0] - 10 * k} y={o[1] - 15 * k - 34} s="20" color={ORANGE} op={showLabs2} size={52} />
        <Tx x={o[0] + 52} y={o[1] - 7.5 * k} s="15" color={ORANGE} op={showLabs2} size={52} />
        <Tx x={o[0] - 7.5 * k + 56} y={o[1] + 10 * k + 16} s="25" color={ORANGE} op={showLabs1} size={52} />
        <Tx x={o[0] - 10 * k - 30} y={o[1] - 7.5 * k + 40} s="25" color={ORANGE} op={ease(f, l(2, 0.05), 10) * (1 - ease(f, l(3, 0.5), 6))} size={52} />
        <Tx x={o[0] - 4 * k - 26} y={o[1] - 3 * k + 38} s="10" color={ORANGE} op={ease(f, l(3, 0.5) + 24, 8)} size={52} />
      </svg>
      <Chip y={150} start={-20} end={l(1, 0)} color={PURP} bg="rgba(123,97,255,0.10)" size={56}><span>ball radius = 10</span></Chip>
      <R y={470} tex="20\text{ left},\;15\text{ up}" start={w(2, 'twenty across')} end={l(3, 0)} size={56} />
      <Chip y={600} start={w(2, 'same direction')} end={l(3, 0)} color={PURP} size={48}><span>same direction as the radius</span></Chip>
      <R y={420} tex="10=\dfrac25\times25" start={w(3, 'two fifths')} size={60} />
      <R y={600} tex="8\text{ left},\;6\text{ up}" start={w(3, 'eight')} color={ORANGE} size={60} />
      <R y={150} tex="8^2\pi=64\pi\;\checkmark" start={w(4, 'sixty four pi')} color={OK} size={64} />
      <Chip y={730} start={l(5, 0.2)} color={PURP} bg="rgba(123,97,255,0.10)" size={48}><span>ball or ring height? quarter turn</span></Chip>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { l, w } = mk(scene);
  const a = ease(f, w(0, 'radius four'), 12) * (1 - ease(f, l(1, 0), 8));
  const c = ease(f, w(1, 'uses ten', 1), 12) * (1 - ease(f, l(3, 0), 8));
  const cmp = ease(f, w(2, 'ring'), 12) * (1 - ease(f, l(3, 0), 8));
  const d = ease(f, w(3, 'fifteen'), 12) * (1 - ease(f, w(4, 'two hundred'), 8));
  const e = ease(f, w(4, 'seventeen'), 12);
  const out = ease(f, w(5, 'can'), 12);
  const { S } = G;
  const cw = (n: string, tex: string, color: string, from: number, end = NEVER, mark = true) => (
    <Chip y={140} start={from} end={end} color={color} bg="rgba(239,67,67,0.10)" size={48}>
      <span style={{ color: C.muted, fontSize: 48 }}>Choice {n}</span><Tex tex={tex} size={56} color={color} />{mark && <span style={{ color: RED }}>✗</span>}
    </Chip>
  );
  return (
    <>
      <Fs L={{ A: 1, D: 1, pq: [0, 0, 0, 1] }}>
        <Mid />
        <Sg g={G} a={[0, 20]} b={[0, 16]} color={RED} w={14} op={a} />
        <T g={G} at={[0, 18]} dx={44} s="4" color={RED} op={a} size={52} />
        <Sg g={G} a={[0, 16]} b={S} color={GREEN} w={10} op={Math.max(a, cmp)} />
        <T g={G} at={[-4, 16]} dy={46} s="8" color={GREEN} op={Math.max(a, cmp)} size={52} />
        <Sg g={G} a={[0, 10]} b={[-10, 10]} color={RED} w={14} op={c} />
        <T g={G} at={[-5, 10]} dy={46} s="10" color={RED} op={c} size={52} />
        <Sg g={G} a={[-5, 0]} b={[-20, 0]} color={RED} w={14} op={d} />
        <T g={G} at={[-12.5, 0]} dy={-46} s="15" color={RED} op={d} size={52} />
        <Dot g={G} at={[-17, 4]} color={RED} op={e} />
        <Sg g={G} a={[0, 4]} b={[-17, 4]} color={RED} w={12} op={e} />
        <T g={G} at={[-8.5, 4]} dy={46} s="17" color={RED} op={e} size={52} />
        <Sg g={G} a={[0, 10]} b={[-15, 10]} color={RED} w={12} op={out} />
        <T g={G} at={[-5, 10]} dy={-42} s="15" color={RED} op={out} size={52} />
      </Fs>
      {cw('A', '16\\pi', RED, w(0, 'sixteen'), l(1, 0))}
      <R y={290} tex="4^2\pi=16\pi" start={w(0, 'radius four')} end={l(1, 0)} color={RED} />
      <R y={420} tex="\dfrac15\times20=4" start={w(0, 'four', 0, 0, 1)} end={l(1, 0)} />
      {cw('C', '100\\pi', RED, w(1, 'one hundred'), l(3, 0))}
      <R y={290} tex="10^2\pi=100\pi" start={w(1, 'uses ten')} end={l(3, 0)} color={RED} />
      <R y={420} tex="8<10" start={w(2, 'above')} end={l(3, 0)} color={INK} size={64} />
      {cw('D', '225\\pi', RED, w(3, 'two hundred'), w(4, 'two hundred'))}
      <R y={290} tex="15^2\pi=225\pi" start={w(3, 'uses fifteen')} end={w(4, 'two hundred')} color={RED} />
      <R y={420} tex="20-5=15" start={w(3, 'twenty minus five')} end={w(4, 'two hundred')} />
      {cw('E', '289\\pi', RED, w(4, 'two hundred'))}
      <R y={290} tex="17^2\pi=289\pi" start={w(4, 'uses seventeen')} color={RED} />
      <R y={420} tex="20-3=17" start={w(4, 'one fifth')} />
      <R y={560} tex="15>10,\;17>10" start={w(5, 'can')} color={RED} size={64} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { l, w, q } = mk(scene);
  const [tTop, tBot, tSide] = q(1, 'top bottom slanted');
  const fl = (t: number) => pulse(f, t, t + 22);
  const [wF, wT] = [w(0, 'four'), w(0, 'twelve')];
  return (
    <>
      <Fig3 k={KVQ} L={{ top: fl(tTop), bot: fl(tBot), side: fl(tSide), ring: ease(f, l(2, 0.1), 40), ringFill: ease(f, l(2, 0.6), 16) * 0.6 }}>
        <Radii k={KVQ} top="4" bot="12" oT={ease(f, wF, 12)} oB={ease(f, wT, 12)} />
        <Note />
      </Fig3>
      <Prompt y={110} start={0}>{VTEXT}</Prompt>
      <Chip y={600} start={w(2, 'area')} color={GREEN} bg="rgba(12,194,129,0.12)" size={56}><span>area = ?</span></Chip>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Fig3 k={KVQ} L={{ ring: 1, ringFill: 0.4 }}><Radii k={KVQ} top="4" bot="12" /><Note /></Fig3>
    <Prompt y={110}>{VTEXT}</Prompt>
    <PauseRow scene={scene} />
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { l, w, e } = mk(scene);
  const g = GV;
  const ticks = ease(f, l(0, 0.1), 10);
  const split = ease(f, w(0, 'four'), 10), split2 = ease(f, w(0, 'twelve'), 10);
  const walk = ease(f, w(1, 'quarter'), 40);
  const dot: V = lerp(g.A, g.D, 0.25 * walk);
  const e1 = ease(f, w(2, 'eight'), 10), e2 = ease(f, w(2, 'two'), 10);
  const fin = ease(f, w(3, 'six'), 12);
  const bad = ease(f, w(4, 'walked'), 12);
  const bd: V = lerp(g.D, g.A, 0.25);
  return (
    <>
      <Fs g={g} L={{ A: 1, D: 1, pq: [0, 0, 0, 1] }}>
        <Mid g={g} />
        <Tk g={g} a={g.A} b={g.P} n={1} color={RED} op={ticks} />
        <Tk g={g} a={g.A} b={g.S} n={1} color={RED} op={ticks} />
        <Tk g={g} a={g.D} b={g.R} n={2} color={PURP} op={ticks} />
        <Tk g={g} a={g.D} b={g.S} n={2} color={PURP} op={ticks * (1 - bad)} at={0.35} />
        <T g={g} at={[-2, 13.86]} dy={-48} s="4" color={ORANGE} op={split} size={52} />
        <T g={g} at={[-5, 12.12]} dx={-46} dy={-22} s="4" color={ORANGE} op={split} size={52} />
        <T g={g} at={[-6, 0]} dy={-48} s="12" color={PURP} op={split2} size={52} />
        <T g={g} at={[-9, 5]} dx={-70} s="12" color={PURP} op={split2} size={52} />
        <Sg g={g} a={[-4, 10.39]} b={[-6, 10.39]} color={ORANGE} w={12} op={e2} />
        <T g={g} at={[-5, 10.39]} dy={46} s="2" color={ORANGE} op={e2} size={52} />
        <Sg g={g} a={[0, 10.39]} b={[-4, 10.39]} color={GREEN} w={12} op={fin} />
        <T g={g} at={[-2, 10.39]} dy={46} s="4" color={GREEN} op={fin} size={52} />
        <Sum g={g} s="6" op={fin} />
        <Sg g={g} a={[0, bd[1]]} b={bd} color={RED} w={12} op={bad} />
        <T g={g} at={[-3, bd[1]]} dy={-40} s="10" color={RED} op={bad} size={52} />
        {walk > 0 && <Dot g={g} at={dot} color={ORANGE} op={Math.min(1, walk * 4) * (1 - fin)} />}
        <Dot g={g} at={bd} color={RED} op={bad} />
      </Fs>
      <Chip y={150} start={4} end={w(0, 'sixteen')} color={GREY} size={52}><span>now drawn to scale</span></Chip>
      <R y={150} tex="4+12=16" start={w(0, 'sixteen')} end={w(1, 'one quarter')} size={64} />
      <R y={150} tex="\dfrac4{16}=\dfrac14" start={w(1, 'one quarter')} end={w(2, 'eight')} size={64} />
      <R y={150} tex="12-4=8" start={w(2, 'eight')} end={w(3, 'six')} size={64} />
      <R y={300} tex="\dfrac14\times8=2" start={w(2, 'two')} end={w(3, 'six')} size={64} />
      <R y={150} tex="4+2=6" start={w(3, 'six')} end={w(4, 'hundred')} size={64} />
      <R y={290} tex="6^2\pi=36\pi" start={w(3, 'thirty six')} end={w(4, 'hundred')} size={64} color={OK} />
      <Badge x={PX} y={440} start={w(3, 'thirty six')} end={w(4, 'hundred')} chime={e(3)} letter="" tex="36\pi" />
      <R y={150} tex="12-2=10" start={w(4, 'hundred')} color={RED} size={60} />
      <Chip y={280} start={w(4, 'hundred', 0, 8)} color={RED} bg="rgba(239,67,67,0.10)" size={56}><Tex tex="10^2\pi=100\pi" size={56} color={RED} /><span style={{ color: RED }}>✗</span></Chip>
      <Chip y={430} start={w(4, 'bottom')} color={PURP} size={48}><span>a quarter up from the bottom</span></Chip>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { l, w } = mk(scene);
  const t = ease(f, l(0, 0.3), 12);
  return (
    <>
      <Fs L={{ A: 1, D: 1, pq: ALLPQ }}>
        <Tk g={G} a={G.A} b={G.P} n={1} color={ORANGE} op={t} />
        <Tk g={G} a={G.A} b={G.S} n={1} color={ORANGE} op={t} />
        <Tk g={G} a={G.D} b={G.R} n={2} color={PURP} op={t} />
        <Tk g={G} a={G.D} b={G.S} n={2} color={PURP} op={t} at={0.35} />
      </Fs>
      <Chip y={200} start={w(1, 'slice')} color={INK} size={52}><span>slice</span></Chip>
      <Chip y={330} start={w(1, 'split')} color={ORANGE} bg="rgba(249,115,22,0.10)" size={52}><span>split 5 + 20</span></Chip>
      <Chip y={460} start={w(1, 'walk')} color={GREEN} bg="rgba(12,194,129,0.12)" size={52}><span>walk</span><Tex tex="\dfrac15" size={56} color={INK} /><span>of the way</span></Chip>
      <R y={660} tex="5+3=8" start={w(1, 'that fraction')} color={GREEN} size={64} />
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1,
  'sol1-slice': SolSlice, 'sol1-tangent': Tangent, 'sol1-width': Width, 'sol1-area': Area,
  'sol2-ball': Sol2Ball, 'sol2-turn': Sol2Turn, traps: Traps, variant: Variant, try2: Try2, 'variant-sol': VariantSol, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the ball in the cut-off cone, thick green ring. No numbers, letters or answer.
export const Thumb: React.FC = () => {
  const k: K3 = { ...KM, s: 15, ox: 325, oy: 440 };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Snug', <span key="h" style={{ color: C.red }}>Fit?</span>]}>
      <svg viewBox="0 0 650 650" style={{ width: '100%', height: '100%' }}>
        <Core k={k} L={{ ring: 1, ringFill: 0.35 }} sw={14} ringW={24} ballW={10} />
      </svg>
    </ThumbFrame>
  );
};
