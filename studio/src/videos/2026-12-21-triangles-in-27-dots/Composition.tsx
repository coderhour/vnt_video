import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { NUNITO } from '../../lib/fonts';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-21-triangles-in-27-dots';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry: oblique projection, z up, y = depth ----------
type V3 = [number, number, number];
type PF = (p: V3) => Pt;
const mk = (ox: number, oy: number, s: number): PF => (p) => [ox + s * (210 * p[0] + 95 * p[1]), oy - s * (210 * p[2] + 60 * p[1])];
const P = mk(560, 760, 1);
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const same = (a: V3, b: V3) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
const sh = (q: V3[], o: V3) => q.map((p) => add(p, o));

const ALL: V3[] = [];
for (const y of [2, 1, 0]) for (const z of [2, 1, 0]) for (const x of [0, 1, 2]) ALL.push([x, y, z]);

const GREEN_TET: V3[] = [[0, 0, 0], [1, 1, 0], [1, 0, 1], [0, 1, 1]];
const PURP_TET: V3[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 1]];
const BIG_G: V3[] = [[0, 0, 0], [2, 2, 0], [2, 0, 2], [0, 2, 2]];
const BIG_P: V3[] = [[2, 0, 0], [0, 2, 0], [0, 0, 2], [2, 2, 2]];
const TEAL = '#0ea5a4';
const AMBER = C.amber;
const parity = (p: V3) => (p[0] + p[1] + p[2]) % 2;
const GR = C.primary;
const VI = C.violet;

const NEIGH: [V3, V3][] = [];
for (const p of ALL) for (let i = 0; i < 3; i++) if (p[i] < 2) { const q = [...p] as V3; q[i] += 1; NEIGH.push([p, q]); }

const pairs = <T,>(q: T[]): [T, T][] => {
  const o: [T, T][] = [];
  for (let i = 0; i < q.length; i++) for (let j = i + 1; j < q.length; j++) o.push([q[i], q[j]]);
  return o;
};
const cubeCorners = (o: V3, k: number): V3[] => {
  const o2: V3[] = [];
  for (const a of [0, 1]) for (const b of [0, 1]) for (const c of [0, 1]) o2.push(add(o, [a * k, b * k, c * k]));
  return o2;
};
const cubeEdges = (o: V3, k: number): [V3, V3][] => pairs(cubeCorners(o, k)).filter(([a, b]) => a.filter((v, i) => v !== b[i]).length === 1);
const face = (axis: number, v: number): V3[] => {
  const mkp = (a: number, b: number): V3 => {
    const p: V3 = [0, 0, 0];
    p[axis] = v;
    p[(axis + 1) % 3] = a;
    p[(axis + 2) % 3] = b;
    return p;
  };
  return [mkp(0, 0), mkp(1, 0), mkp(1, 1), mkp(0, 1)];
};
const faceOfEdge = (a: V3, b: V3) => {
  const ax = [0, 1, 2].find((i) => a[i] === b[i]) as number;
  return face(ax, a[ax]);
};

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// ---------- svg drawing helpers (inside <Stage>) ----------
const Ed: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; prog?: number; dash?: string }> = ({ a, b, color, w = 7, o = 1, prog = 1, dash }) =>
  o <= 0 || prog <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * prog} y2={a[1] + (b[1] - a[1]) * prog} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />
  );

const Ticks: React.FC<{ a: Pt; b: Pt; color: string; o: number }> = ({ a, b, color, o }) => {
  if (o <= 0) return null;
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const dx = (b[0] - a[0]) / L, dy = (b[1] - a[1]) / L;
  return (
    <g opacity={o} stroke={color} strokeWidth={5} strokeLinecap="round">
      {[-7, 7].map((s) => (
        <line key={s} x1={mx + dx * s - dy * 14} y1={my + dy * s + dx * 14} x2={mx + dx * s + dy * 14} y2={my + dy * s - dx * 14} />
      ))}
    </g>
  );
};

const Tet: React.FC<{ q: V3[]; pf?: PF; color: string; w?: number; prog?: number; o?: number; ticks?: number; dash?: string }> = ({ q, pf = P, color, w = 7, prog = 1, o = 1, ticks = 0, dash }) => (
  <g>
    {pairs(q).map(([a, b], i) => (
      <Ed key={i} a={pf(a)} b={pf(b)} color={color} w={w} o={o} prog={clamp01(prog * 6 - i)} dash={dash} />
    ))}
    {ticks > 0 && pairs(q).map(([a, b], i) => <Ticks key={i} a={pf(a)} b={pf(b)} color={color} o={ticks * o} />)}
  </g>
);

const CubeO: React.FC<{ o: V3; k: number; pf?: PF; color?: string; w?: number; op?: number; prog?: number }> = ({ o, k, pf = P, color = C.muted, w = 3.5, op = 1, prog = 1 }) => (
  <g>
    {cubeEdges(o, k).map(([a, b], i) => (
      <Ed key={i} a={pf(a)} b={pf(b)} color={color} w={w} o={op} prog={clamp01(prog * 12 - i)} />
    ))}
  </g>
);

const Face: React.FC<{ q: V3[]; pf?: PF; color: string; o: number }> = ({ q, pf = P, color, o }) =>
  o <= 0 ? null : <polygon points={q.map((p) => pf(p).join(',')).join(' ')} fill={color} opacity={o} />;

const Bars: React.FC<{ o?: number; hide?: V3 }> = ({ o = 1, hide }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {NEIGH.filter(([a, b]) => !hide || (!same(a, hide) && !same(b, hide))).map(([a, b], i) => (
        <Ed key={i} a={P(a)} b={P(b)} color="#c3c9d8" w={3.5} />
      ))}
    </g>
  );

type DotSt = { c?: string; o?: number; r?: number };
const baseCol = (p: V3) => (p[1] === 2 ? '#a9b0c0' : p[1] === 1 ? '#7f889c' : '#4f576b');
const Dots: React.FC<{ pf?: PF; st?: (p: V3) => DotSt | undefined; hide?: V3; only?: V3[]; r?: number }> = ({ pf = P, st, hide, only, r = 11 }) => (
  <g>
    {ALL.filter((p) => (!hide || !same(p, hide)) && (!only || only.some((q) => same(q, p)))).map((p, i) => {
      const s = st?.(p) ?? {};
      const [x, y] = pf(p);
      return <circle key={i} cx={x} cy={y} r={s.r ?? r} fill={s.c ?? baseCol(p)} opacity={s.o ?? 1} />;
    })}
  </g>
);

const Ring: React.FC<{ p: Pt; color: string; o?: number; r?: number; w?: number; dash?: string }> = ({ p, color, o = 1, r = 24, w = 6, dash }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={w} opacity={o} strokeDasharray={dash} />;

const XM: React.FC<{ p: Pt; o: number; s?: number; color?: string }> = ({ p, o, s = 26, color = C.red }) =>
  o <= 0 ? null : (
    <path d={`M${p[0] - s} ${p[1] - s} L${p[0] + s} ${p[1] + s} M${p[0] + s} ${p[1] - s} L${p[0] - s} ${p[1] + s}`} stroke={color} strokeWidth={10} strokeLinecap="round" opacity={o} />
  );

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; o?: number; w?: number; prog?: number }> = ({ a, b, color, o = 1, w = 7, prog = 1 }) => {
  if (o <= 0 || prog <= 0) return null;
  const e: Pt = [a[0] + (b[0] - a[0]) * prog, a[1] + (b[1] - a[1]) * prog];
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const dx = (b[0] - a[0]) / L, dy = (b[1] - a[1]) / L;
  return (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} />
      <path d={`M${e[0] - dx * 22 - dy * 12} ${e[1] - dy * 22 + dx * 12} L${e[0]} ${e[1]} L${e[0] - dx * 22 + dy * 12} ${e[1] - dy * 22 - dx * 12}`} />
    </g>
  );
};

const SLbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

// ---------- html helpers (right panel x >= 1250) ----------
const RX = 1250;
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = RX, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tx: React.FC<{ y: number; start: number; x?: number; w?: number; size?: number; color?: string; out?: number; weight?: number; children: React.ReactNode }> = ({ y, start, x = RX, w = 630, size = 52, color = C.ink, out, weight = 800, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, lineHeight: 1.25, ...s, opacity: o }}>
      {children}
    </div>
  );
};

const PillX: React.FC<{ x?: number; y: number; start: number; color: string; out?: number; rot?: number; children: React.ReactNode }> = ({ x = RX, y, start, color, out, rot = 0, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '10px 32px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', ...s, opacity: o, transform: `${s.transform} rotate(${rot}deg)` }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; fs?: number; children: React.ReactNode }> = ({ x = RX, y, w = 630, start, out, border, fs = 52, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 30px', border: border ? `6px solid ${border}` : undefined, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', fontSize: fs, fontWeight: 700, lineHeight: 1.3, ...s, opacity: o }}>
      {children}
    </div>
  );
};

/** Chip "n = a + b + c", struck through from `strike` on. */
const SumChip: React.FC<{ x: number; y: number; n: number; parts: string; start: number; strike?: number; out?: number; color?: string; w?: number }> = ({ x, y, n, parts, start, strike, out, color = C.muted, w = 300 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const st = strike === undefined ? 0 : ease(f, strike, 10);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 70, boxSizing: 'border-box', background: C.card, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...s, opacity: o * (1 - 0.6 * st) }}>
      <span style={{ fontSize: 46, fontWeight: 800, letterSpacing: -0.5 }}>{n} = {parts}</span>
      <div style={{ position: 'absolute', left: 14, top: 33, height: 7, width: (w - 28) * st, background: color, borderRadius: 4 }} />
    </div>
  );
};

type ChoiceSt = { label: string; wrong?: number; right?: number; start: number; hl?: number };
const ChoiceRow: React.FC<{ x: number; y: number; items: ChoiceSt[]; w?: number }> = ({ x, y, items, w = 650 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
      {items.map((c, i) => {
        const wrong = c.wrong === undefined ? 0 : ease(f, c.wrong, 8);
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const bg = right > 0 ? C.green : wrong > 0 ? C.red : C.card;
        const fg = right > 0 || wrong > 0 ? '#fff' : C.ink;
        const hl = c.hl === undefined ? 0 : pulse(f, c.hl, c.hl + 16);
        return (
          <div key={i} style={{ ...fadeUp(f, c.start, 10), outline: hl > 0.02 ? `${6 * hl}px solid ${VI}` : undefined, background: bg, color: fg, borderRadius: 18, padding: '10px 14px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.6, fontSize: 34, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c.label}
          </div>
        );
      })}
    </div>
  );
};
const CHOICES = ['64', '72', '80', '88', '96'];
const NAVY = '#1e3a8a';
const SM: V3[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const BG: V3[] = [[2, 0, 0], [0, 2, 0], [0, 0, 2]];
const T1: V3[] = [[0, 1, 2], [2, 0, 1], [1, 2, 0]];
const T2: V3[] = [[1, 0, 2], [2, 1, 0], [0, 2, 1]];
const HEX: V3[] = [[0, 1, 2], [1, 0, 2], [2, 0, 1], [2, 1, 0], [1, 2, 0], [0, 2, 1]];
const SQ2 = '√2';

const Badge: React.FC<{ x: number; y: number; value: string; start: number; out?: number }> = ({ x, y, value, start, out }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 170, top: y - 85, width: 340, height: 170, borderRadius: 85, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {value}
        </div>
      )}
    </>
  );
};

const L = (scene: Scene) => (i: number, t = 0) => at(scene, i, t);
const Tri: React.FC<{ q: V3[]; pf?: PF; color: string; w?: number; prog?: number; o?: number; ticks?: number; dash?: string }> = ({ q, pf = P, color, w = 8, prog = 1, o = 1, ticks = 0, dash }) => (
  <g>
    {pairs(q).map(([a, b], i) => <Ed key={i} a={pf(a)} b={pf(b)} color={color} w={w} o={o} prog={clamp01(prog * 3 - i)} dash={dash} />)}
    {ticks > 0 && pairs(q).map(([a, b], i) => <Ticks key={i} a={pf(a)} b={pf(b)} color={color} o={ticks * o} />)}
  </g>
);
const flipTri = (o: V3, k: number, off: V3): V3[] => {
  const c: V3 = [o[0] + k * off[0], o[1] + k * off[1], o[2] + k * off[2]];
  return [0, 1, 2].map((i) => { const n: V3 = [...c]; n[i] = 2 * o[i] + k - c[i]; return n; });
};
const cornerOf = (o: V3, k: number, off: V3): V3 => [o[0] + k * off[0], o[1] + k * off[1], o[2] + k * off[2]];
const stepIdx = (f: number, s: number, e: number) => (f < s ? -1 : Math.min(7, Math.floor(((f - s) / (e - s)) * 8)));
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const away = (m: Pt, c: Pt, d: number): Pt => {
  const l = Math.hypot(m[0] - c[0], m[1] - c[1]) || 1;
  return [m[0] + ((m[0] - c[0]) / l) * d, m[1] + ((m[1] - c[1]) / l) * d];
};
const cen = (q: V3[], pf: PF = P): Pt => {
  const ps = q.map((p) => pf(p));
  return [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];
};
/** √ labels on each side of a drawn triangle. */
const SideLbls: React.FC<{ text: string; color: string; o: number }> = ({ text, color, o }) => (
  <g>
    {[[740, 785], [560, 615], [735, 600]].map((p, i) => <SLbl key={i} p={p as Pt} text={text} color={color} o={o} size={48} />)}
  </g>
);

const FADE_BASE = 0.28;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene);
  const pl = pulse(f, a(0, 0.3), a(0, 0.5));
  const tri = ease(f, a(0, 0.62), 24);
  const wob = Math.sin(f * 0.25) * 3 * (f > a(1, 0.4) ? 1 : 0);
  const inG = (p: V3) => SM.some((q) => same(p, q));
  const chip = (x: number, label: string, big: boolean, st: number) => (
    <div style={{ position: 'absolute', left: x, top: 420, width: 290, height: 250, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, ...fadeUp(f, st), transform: `${fadeUp(f, st).transform ?? ''} rotate(${big ? -wob : wob}deg)` }}>
      <svg width={150} height={110} viewBox="0 0 150 110">
        {big ? <polygon points="75,6 142,104 8,104" fill="none" stroke={NAVY} strokeWidth={9} strokeLinejoin="round" /> : <polygon points="75,52 108,104 42,104" fill="none" stroke={GR} strokeWidth={9} strokeLinejoin="round" />}
      </svg>
      <span style={{ fontSize: 56, fontWeight: 900, color: big ? NAVY : GR }}>{label}</span>
    </div>
  );
  return (
    <>
      <Stage>
        <Bars />
        <Tri q={SM} color={GR} w={10} prog={tri} o={tri > 0 ? 1 : 0} ticks={ease(f, a(0, 0.85), 10)} />
        <Dots r={11} st={(p) => ({ r: 11 * (1 + 0.45 * pl) + (inG(p) && tri > 0.5 ? 4 : 0), c: inG(p) && tri > 0.5 ? GR : undefined })} />
      </Stage>
      <Text x={RX} y={150} w={630} size={150} weight={900} color={VI} style={fadeUp(f, 4)}>27</Text>
      <Tx y={330} start={10} size={60} color={C.muted}>dots</Tx>
      {chip(RX, 'tiny?', false, a(1, 0.15))}
      <Tx x={RX + 300} y={480} w={80} size={110} color={C.amber} start={a(1, 0.3)}>?</Tx>
      {chip(RX + 390, 'big?', true, a(1, 0.45))}
    </>
  );
};

const AXES_O: Pt = [300, 780];
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene);
  const ax = ease(f, a(1, 0.2), 20);
  return (
    <>
      <Stage>
        <Bars />
        <Dots />
        <Arrow a={AXES_O} b={[AXES_O[0] + 130, AXES_O[1]]} color={C.blue} prog={ax} o={ax} />
        <Arrow a={AXES_O} b={[AXES_O[0] + 100, AXES_O[1] - 63]} color={C.blue} prog={ax} o={ax} />
        <Arrow a={AXES_O} b={[AXES_O[0], AXES_O[1] - 140]} color={C.blue} prog={ax} o={ax} />
        <SLbl p={[AXES_O[0] + 170, AXES_O[1] + 8]} text="x" color={C.blue} o={ax} />
        <SLbl p={[AXES_O[0] + 135, AXES_O[1] - 85]} text="y" color={C.blue} o={ax} />
        <SLbl p={[AXES_O[0], AXES_O[1] - 190]} text="z" color={C.blue} o={ax} />
      </Stage>
      <Card y={120} start={2} fs={48}>
        <Mark on={a(1, 0.3)}>27 points</Mark> <Tex tex="(x,\,y,\,z)" size={48} />
        <div style={{ height: 8 }} />
        <span style={{ whiteSpace: 'nowrap' }}><Tex tex="x,\,y,\,z" size={48} /> are each <Mark on={a(2, 0.5)}><Tex tex="0,\,1" size={48} /> or <Tex tex="2" size={48} /></Mark></span>
      </Card>
      <Card y={420} start={4} fs={48}>
        How many <Mark on={a(3, 0.4)}>equilateral triangles</Mark> have all 3 corners among them?
      </Card>
      <ChoiceRow x={RX} y={700} items={CHOICES.map((c, i) => ({ label: c, start: 6, hl: a(4, 0.1 + i * 0.17) }))} />
    </>
  );
};

const EquiIcon: React.FC<{ f: number; scene: Scene }> = ({ f, scene }) => {
  const a = L(scene);
  const cx = 1570, cy = 470, R = 230;
  const base: [number, number][] = [90, 210, 330].map((d) => [R * Math.cos((d * Math.PI) / 180), R * Math.sin((d * Math.PI) / 180)]);
  const t = ease(f, a(0, 0.55), 40);
  const ry = t * 0.95 + Math.sin(f * 0.05) * 0.1 * t, rx = t * 0.55;
  const proj = (p: [number, number]): Pt => {
    let x = p[0], y = -p[1], z = 0;
    const x1 = x * Math.cos(ry) + z * Math.sin(ry), z1 = -x * Math.sin(ry) + z * Math.cos(ry);
    x = x1; z = z1;
    const y1 = y * Math.cos(rx) - z * Math.sin(rx), z2 = y * Math.sin(rx) + z * Math.cos(rx);
    y = y1; z = z2;
    const k = 1 / (1 - z / 1600);
    return [cx + x * k, cy + y * k];
  };
  const pts = base.map(proj);
  const E: [Pt, Pt][] = [[pts[0], pts[1]], [pts[1], pts[2]], [pts[2], pts[0]]];
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={GR} opacity={0.22 * ease(f, a(0, 0.1), 10)} />
      {E.map(([p, q], i) => <Ed key={i} a={p} b={q} color={GR} w={9} prog={ease(f, a(0, 0.1 + i * 0.1), 12)} />)}
      {E.map(([p, q], i) => <Ticks key={i} a={p} b={q} color={C.ink} o={ease(f, a(0, 0.3 + i * 0.08), 8)} />)}
    </svg>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene);
  return (
    <>
      <Stage>
        <Bars o={0.5} />
        <Dots st={() => ({ o: 0.45 })} />
      </Stage>
      <EquiIcon f={f} scene={scene} />
      <Tx y={90} start={a(0, 0.05)} size={56} color={GR}>3 equal sides</Tx>
      <Tx y={160} start={a(0, 0.5)} size={56} color={VI}>any tilt</Tx>
    </>
  );
};

const makePause = (prompt: string, noCorners: boolean, px = 960): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        {!noCorners && <Bars />}
        <Dots only={noCorners ? ALL.filter(isMidDot) : undefined} />
      </Stage>
      <Text x={px} y={125} w={1100} size={52} align="center" weight={800} style={fadeUp(f, 6)}>{prompt}</Text>
      <Countdown scene={scene} seconds={5} x={1560} y={480} tick={TICK} />
    </>
  );
};
const isCorner = (p: V3) => p.every((v) => v !== 1);
const isMidDot = (p: V3) => !isCorner(p);

const ORDER: V3[] = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 0, 1], [0, 0, 1]];

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene);
  const O: V3 = [0, 0, 0];
  const s3 = a(3, 0.3), e3 = a(3, 0.97);
  const s4 = a(4, 0.1), e4 = a(4, 0.75);
  const s5 = a(5, 0.5), e5 = a(5, 0.97);
  const i3 = stepIdx(f, s3, e3), i4 = stepIdx(f, s4, e4), i5 = stepIdx(f, s5, e5);
  const inL4 = f >= a(4, 0) && f < a(5, 0);
  const cubeO: V3 = inL4 && i4 >= 0 ? ORDER[i4] : O;
  const littleOut = 1 - ease(f, a(5, 0), 10);
  const cubeOn = ease(f, a(0, 0.1), 26) * littleOut;
  const bigOn = ease(f, a(5, 0.05), 24);
  const picks: [V3, number][] = [[O, a(1, 0.05)], [[1, 0, 0], a(1, 0.3)], [[0, 1, 0], a(1, 0.5)], [[0, 0, 1], a(1, 0.7)]];
  const pickAt = (p: V3) => picks.find(([q]) => same(q, p))?.[1];
  const faceT: [V3, V3, number][] = [[[1, 0, 0], [0, 1, 0], a(2, 0.1)], [[1, 0, 0], [0, 0, 1], a(2, 0.3)], [[0, 1, 0], [0, 0, 1], a(2, 0.5)]];
  const greenOn = ease(f, a(2, 0.05), 48);
  const lblO = ease(f, a(2, 0.55), 10) * (1 - ease(f, a(3, 0.05), 8));
  const oneO = ease(f, a(1, 0.75), 10) * (1 - ease(f, a(2, 0.5), 8));
  const curCorners = cubeCorners(cubeO, 1);
  const dim = f >= a(5, 0) ? FADE_BASE + (1 - FADE_BASE) * ease(f, a(5, 0), 12) : FADE_BASE;
  const dotSt = (p: V3): DotSt => {
    const inC = curCorners.some((q) => same(q, p));
    const pk = pickAt(p);
    let c: string | undefined;
    if (f < a(3, 0) && pk !== undefined && f >= pk) c = GR;
    if (f >= a(5, 0.1) && BG.some((q) => same(q, p))) c = NAVY;
    if (f >= a(5, 0.1) && same(p, O)) c = NAVY;
    const lit = inC && littleOut > 0.5;
    const pk1 = pk !== undefined && f >= pk && f < a(3, 0);
    return { c, o: lit || pk1 ? 1 : dim, r: 11 * (pk1 ? 1 + 0.4 * pulse(f, pk, pk + 12) : 1) + (lit ? 3 : 0) };
  };
  const counter = i3 >= 0 && f < a(4, 0) ? i3 + 1 : i4 >= 0 && inL4 ? i4 + 1 : i5 >= 0 && f < a(6, 0) ? i5 + 1 : 0;
  const counterCol = f < a(4, 0) ? GR : f < a(5, 0) ? C.ink : NAVY;
  const bigFlip = (off: V3) => flipTri(O, 2, off);
  const bigGhosts = f >= a(5, 0.5) && f < a(6, 0) ? ORDER.slice(0, Math.max(0, i5)) : [];
  const bigCurOff = i5 >= 0 && f < a(6, 0) ? ORDER[i5] : O;
  const bigT = ease(f, a(5, 0.2), 36);
  const smallGhosts = i3 >= 0 && f < a(4, 0) ? ORDER.slice(0, Math.max(0, i3)) : [];
  const smallCurOff = i3 >= 0 ? ORDER[i3] : O;
  const smallVis = f >= a(2, 0.05) && f < a(4, 0);
  const cutTint = ease(f, a(3, 0.05), 14) * (1 - ease(f, s3, 8));
  const ghosts4 = inL4 && i4 >= 0 ? ORDER.slice(0, i4) : [];
  const bigLbl = ease(f, a(6, 0.2), 10) * (1 - ease(f, a(7, 0.0), 1));
  return (
    <>
      <Stage>
        {ghosts4.map((g, i) => <CubeO key={i} o={g} k={1} color={C.muted} w={3} op={0.3} />)}
        <CubeO o={cubeO} k={1} color={C.ink} w={4.5} op={littleOut} prog={cubeOn > 0 ? cubeOn : 0} />
        <CubeO o={O} k={2} color={C.ink} w={4.5} op={bigOn} prog={bigOn} />
        {faceT.map(([p, q, s], i) => <Face key={i} q={faceOfEdge(p, q)} color={GR} o={0.3 * pulse(f, s, s + 14)} />)}
        {f < a(2, 0) && picks.slice(1).map(([p, s], i) => <Ed key={i} a={P(O)} b={P(p)} color={GR} w={6} prog={ease(f, s, 14)} dash="12 10" />)}
        <Face q={SM} color={GR} o={0.25 * cutTint} />
        {smallGhosts.map((o, i) => <Tri key={i} q={flipTri(O, 1, o)} color={GR} w={4} o={0.2} />)}
        {f >= a(2, 0.05) && f < a(3, 0.3) && <Tri q={SM} color={GR} w={8} prog={greenOn} ticks={ease(f, a(2, 0.7), 10)} />}
        {smallVis && f >= s3 && <Tri q={flipTri(O, 1, smallCurOff)} color={GR} w={9} />}
        {bigGhosts.map((o, i) => <Tri key={i} q={bigFlip(o)} color={NAVY} w={4} o={0.16} />)}
        {f >= a(5, 0.2) && f < a(6, 0) && <Tri q={bigFlip(bigCurOff)} color={NAVY} w={9} prog={i5 >= 0 ? 1 : bigT} />}
        {f >= a(6, 0) && <Tri q={BG} color={NAVY} w={9} />}
        <Dots st={dotSt} />
        {picks.map(([p, s], i) => <Ring key={i} p={P(p)} color={GR} o={pulse(f, s, s + 14) * (f < a(2, 0) ? 1 : 0)} r={30} />)}
        {i3 >= 0 && f < a(4, 0) && <Ring p={P(cornerOf(O, 1, smallCurOff))} color={GR} o={0.9} r={26} />}
        {i5 >= 0 && f < a(6, 0) && <Ring p={P(cornerOf(O, 2, bigCurOff))} color={NAVY} o={0.9} r={28} />}
        <SLbl p={[445, 805]} text="(0, 0, 0)" color={GR} o={ease(f, picks[0][1], 8) * (f < a(2, 0) ? 1 : 0)} />
        <SLbl p={[P([0.5, 0, 0])[0], P([0.5, 0, 0])[1] + 34]} text="1" color={GR} o={oneO} />
        <SLbl p={[P([0, 0.5, 0])[0] - 34, P([0, 0.5, 0])[1]]} text="1" color={GR} o={oneO} />
        <SLbl p={[P([0, 0, 0.5])[0] - 34, P([0, 0, 0.5])[1]]} text="1" color={GR} o={oneO} />
        <SideLbls text={SQ2} color={GR} o={lblO} />
        <SLbl p={away(mid(P([2, 0, 0]), P([0, 0, 2])), cen(BG), 52)} text={'2√2'} color={NAVY} o={bigLbl} />
      </Stage>
      <Tx y={130} start={a(0, 0.1)} size={56} out={a(3, 0)}>one little cube</Tx>
      <Tx y={220} start={a(1, 0.05)} size={52} color={GR} out={a(2, 0.3)}>pick one corner</Tx>
      <Tx y={300} start={a(1, 0.4)} size={52} out={a(2, 0.3)}>3 neighbors, 1 step each</Tx>
      <Tx y={220} start={a(2, 0.4)} size={52} out={a(3, 0)}>3 equal sides</Tx>
      <PillX y={310} start={a(2, 0.7)} color={GR} out={a(3, 0)}>equilateral!</PillX>
      {counter > 0 && <div style={{ position: 'absolute', left: RX, top: 130, fontSize: 130, fontWeight: 900, color: counterCol }}>×{counter}</div>}
      <PillX y={330} start={a(3, 0.85)} color={GR} out={a(4, 0)}>8 per cube</PillX>
      <Eq y={330} start={a(4, 0.8)} size={72} tex="8\times 8=64" />
      <PillX y={440} x={RX} start={a(5, 0.4)} color={NAVY} out={a(6, 0)}>8 corners → 8</PillX>
      <Eq y={540} start={a(6, 0.55)} size={72} tex="64+8=72" out={undefined} />
      <Eq y={540} start={a(7, 0.05)} size={72} tex="\textcolor{#f59f0a}{?}" x={RX + 440} />
      <PillX y={680} start={a(7, 0.4)} color={AMBER} rot={Math.sin(f * 0.5) * 4 * (f > a(7, 0.4) ? 1 : 0)}>tilted?</PillX>
    </>
  );
};

// ---------- sol1-hex ----------
const IC: Pt = [1560, 340];
const IR = 150;
const hexPt = (i: number): Pt => [IC[0] + IR * Math.cos(-Math.PI / 2 + (i * Math.PI) / 3), IC[1] + IR * Math.sin(-Math.PI / 2 + (i * Math.PI) / 3)];
const hexIdx = (p: V3) => HEX.findIndex((q) => same(q, p));
const orderHex = (pts: V3[]): V3[] => {
  const out = [pts[0]];
  const left = pts.slice(1);
  while (left.length) {
    const last = out[out.length - 1];
    const k = left.findIndex((q) => (q[0] - last[0]) ** 2 + (q[1] - last[1]) ** 2 + (q[2] - last[2]) ** 2 === 2);
    out.push(left.splice(k < 0 ? 0 : k, 1)[0]);
  }
  return out;
};
const DIAGS: [V3, V3][] = [[[0, 0, 0], [2, 2, 2]], [[2, 0, 0], [0, 2, 2]], [[0, 2, 0], [2, 0, 2]], [[2, 2, 0], [0, 0, 2]]];
const sliceOf = (d: [V3, V3]): V3[] => {
  const v = [d[1][0] - d[0][0], d[1][1] - d[0][1], d[1][2] - d[0][2]];
  const pts: V3[] = [];
  for (const x of [0, 1, 2]) for (const y of [0, 1, 2]) for (const z of [0, 1, 2]) {
    const p: V3 = [x, y, z];
    if (p.filter((c) => c === 1).length === 1 && (x - 1) * v[0] + (y - 1) * v[1] + (z - 1) * v[2] === 0) pts.push(p);
  }
  return orderHex(pts);
};

const Mini: React.FC<{ ox: number; oy: number; d: [V3, V3]; o: number }> = ({ ox, oy, d, o }) => {
  const pf = mk(ox, oy, 0.4);
  const sl = sliceOf(d);
  return (
    <g opacity={o}>
      <CubeO o={[0, 0, 0]} k={2} pf={pf} color={C.muted} w={3} />
      <Face q={sl} pf={pf} color={VI} o={0.4} />
      <Ed a={pf(d[0])} b={pf(d[1])} color={C.ink} w={4} dash="9 8" />
      <Dots pf={pf} r={5} />
    </g>
  );
};

const Sol1Hex: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene);
  const diag = ease(f, a(0, 0.1), 30);
  const plane = ease(f, a(0, 0.55), 30);
  const glow = ease(f, a(1, 0.15), 12);
  const insetO = ease(f, a(1, 0.3), 14) * (1 - ease(f, a(4, 0), 10));
  const t1 = ease(f, a(2, 0.1), 30), t2 = ease(f, a(2, 0.5), 30);
  const lbl = ease(f, a(3, 0.1), 10) * (1 - ease(f, a(4, 0), 10));
  const miniO = (i: number) => ease(f, a(4, 0.08 + i * 0.2), 12) * (1 - ease(f, a(5, 0), 10));
  const isHex = (p: V3) => HEX.some((q) => same(p, q));
  const MO: Pt[] = [[1290, 470], [1590, 470], [1290, 760], [1590, 760]];
  const tinyScale = 1 + 0.14 * ease(f, a(6, 0.55), 12);
  return (
    <>
      <Stage>
        <CubeO o={[0, 0, 0]} k={2} color={C.muted} w={3.5} op={0.5 * ease(f, a(0, 0), 10)} />
        <Face q={HEX} color={VI} o={0.2 * plane} />
        <Ed a={P([0, 0, 0])} b={P([2, 2, 2])} color={C.ink} w={5} prog={diag} o={diag} dash="14 11" />
        <Tri q={T1} color={VI} w={9} prog={t1} o={t1 > 0 ? 1 : 0} />
        <Tri q={T2} color={VI} w={9} prog={t2} o={t2 > 0 ? 0.5 : 0} />
        <Dots st={(p) => (isHex(p) && glow > 0 ? { c: VI, r: 11 + 5 * glow } : same(p, [1, 1, 1]) && glow > 0 ? { c: C.ink, r: 11 + 3 * glow } : undefined)} />
        {HEX.map((p, i) => <Ring key={i} p={P(p)} color={VI} o={glow * 0.8} r={24} w={5} />)}
        {/* inset: the slice, face-on */}
        <g opacity={insetO}>
          <polygon points={HEX.map((_, i) => hexPt(i).join(',')).join(' ')} fill={VI} opacity={0.12} stroke={C.muted} strokeWidth={5} strokeLinejoin="round" />
          <Tri q={[0, 1, 2].map((k) => HEX[k * 2])} pf={(p) => hexPt(hexIdx(p))} color={VI} w={9} prog={t1} o={t1 > 0 ? 1 : 0} />
          <Tri q={[0, 1, 2].map((k) => HEX[k * 2 + 1])} pf={(p) => hexPt(hexIdx(p))} color={VI} w={9} prog={t2} o={t2 > 0 ? 0.5 : 0} />
          {HEX.map((_, i) => <circle key={i} cx={hexPt(i)[0]} cy={hexPt(i)[1]} r={15} fill={VI} />)}
          <circle cx={IC[0]} cy={IC[1]} r={12} fill={C.ink} />
          <SLbl p={away(mid(hexPt(0), hexPt(2)), IC, 52)} text={'√6'} color={VI} o={lbl} />
        </g>
        {MO.map(([ox, oy], i) => <Mini key={i} ox={ox} oy={oy} d={DIAGS[i]} o={miniO(i)} />)}
      </Stage>
      <Tx y={130} start={a(0, 0.15)} size={52} out={a(1, 0.2)}>a slice through the center</Tx>
      <Tx y={520} start={a(1, 0.5)} size={52} color={VI} out={a(3, 0)}>a regular hexagon</Tx>
      <Eq y={520} start={a(3, 0.15)} size={56} tex="\sqrt{2}<\sqrt{6}<2\sqrt{2}" out={a(4, 0)} />
      {[[212, GR], [368, VI], [424, NAVY]].map(([w, c], i) => (
        <div key={i} style={{ position: 'absolute', left: RX, top: 630 + i * 60, width: (w as number) * ease(f, a(3, 0.3 + i * 0.12), 14), height: 38, borderRadius: 19, background: c as string, opacity: 1 - ease(f, a(4, 0), 10) }} />
      ))}
      <Eq y={140} start={a(4, 0.05)} size={60} tex="4\text{ slices}\times 2=8" out={a(5, 0)} />
      <Eq y={200} start={a(5, 0.7)} size={80} tex="64+8+8=80" out={a(6, 0)} />
      <Badge x={1560} y={470} value="C · 80" start={a(5, 0.93)} out={a(6, 0)} />
      <div style={{ position: 'absolute', left: RX, top: 150, transform: `scale(${tinyScale})`, transformOrigin: 'left center' }}>
        <Card x={0} y={0} start={a(6, 0.15)} border={GR} w={420}>tiny: <Tex tex="64" size={56} /></Card>
      </div>
      <Card y={330} start={a(6, 0.35)} border={NAVY} w={520}>big: <Tex tex="8+8=16" size={56} /></Card>
      <PillX y={520} start={a(6, 0.7)} color={GR}>tiny wins!</PillX>
    </>
  );
};

// ---------- solution 2 ----------
const SUMS: [number, string][] = [[1, '1+0+0'], [2, '1+1+0'], [3, '1+1+1'], [4, '4+0+0'], [5, '4+1+0'], [6, '4+1+1'], [8, '4+4+0'], [9, '4+4+1'], [12, '4+4+4']];
const par = (p: V3) => (parity(p) === 0 ? TEAL : AMBER);

const Sol2L: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene);
  const O: V3 = [0, 0, 0], B: V3 = [2, 1, 0];
  const dOn = ease(f, a(1, 0.1), 18);
  const dOut = 1 - ease(f, a(2, 0), 10);
  const recol = ease(f, a(3, 0.3), 14);
  const chipFade = f < a(4, 0) ? 1 : f < a(6, 0) ? 1 - ease(f, a(4, 0), 8) : ease(f, a(6, 0), 10);
  const pair1 = ease(f, a(4, 0.45), 12) * (1 - ease(f, a(5, 0), 8));
  const pair2 = ease(f, a(4, 0.75), 12) * (1 - ease(f, a(5, 0), 8));
  const tri = ease(f, a(5, 0.05), 16) * (1 - ease(f, a(6, 0), 8));
  const glow = ease(f, a(5, 0.5), 10);
  const strikes = [1, 3, 5, 9];
  const col = (i: number) => (i % 2) * 320;
  const top = (i: number) => 330 + Math.floor(i / 2) * 80;
  return (
    <>
      <Stage>
        <Dots st={(p) => ({ c: recol > 0.5 ? par(p) : undefined, r: 11 })} />
        <Arrow a={P(O)} b={P([2, 0, 0])} color={C.blue} prog={dOn} o={dOn * dOut} />
        <Arrow a={P([2, 0, 0])} b={P(B)} color={C.blue} prog={dOn} o={dOn * dOut} />
        <SLbl p={[770, 815]} text="Δx = 2" color={C.blue} o={dOn * dOut} />
        <SLbl p={[1195, 700]} text="Δy = 1" color={C.blue} o={dOn * dOut} />
        <Ed a={P(O)} b={P([1, 0, 0])} color={C.red} w={7} prog={pair1} o={pair1} />
        <Ed a={P(O)} b={P([1, 1, 0])} color={TEAL} w={7} prog={pair2} o={pair2} />
        <Ed a={P(O)} b={P([1, 0, 0])} color={C.muted} w={4} prog={tri} o={tri} />
        <Ed a={P([1, 0, 0])} b={P([1, 1, 0])} color={C.muted} w={4} prog={tri} o={tri} />
        <Ed a={P(O)} b={P([1, 1, 0])} color={TEAL} w={5 + 6 * glow} prog={tri} o={tri} />
        {pair1 + pair2 + tri > 0 && <Dots only={[[0, 0, 0], [1, 0, 0], [1, 1, 0]]} st={(p) => ({ c: recol > 0.5 ? par(p) : undefined, r: 14 })} />}
      </Stage>
      <Tx y={130} start={a(0, 0.2)} size={52} out={a(1, 0)} color={VI}>every side length</Tx>
      <Eq y={150} start={a(1, 0.1)} size={56} tex="\Delta x=2" out={a(2, 0)} />
      <Eq y={240} start={a(1, 0.35)} size={56} tex="\Delta y=1" out={a(2, 0)} />
      <Eq y={330} start={a(1, 0.55)} size={56} tex="\Delta z=0" out={a(2, 0)} />
      <Eq y={430} start={a(1, 0.78)} size={48} tex="0^2=0,\;1^2=1,\;2^2=4" out={a(2, 0)} />
      <Eq y={150} start={a(2, 0.05)} size={48} tex="0^2=0,\;1^2=1,\;2^2=4" out={a(3, 0)} />
      <Eq y={240} start={a(2, 0.15)} size={56} tex="d^2=\square+\square+\square" out={a(4, 0)} />
      <div style={{ opacity: chipFade }}>
        {SUMS.map(([n, p], i) => (
          <SumChip key={n} x={RX + col(i)} y={top(i)} n={n} parts={p} start={a(2, 0.3 + i * 0.07)} strike={strikes.includes(n) ? a(6, 0.3 + strikes.indexOf(n) * 0.12) : undefined} />
        ))}
      </div>
      {recol > 0 && (
        <div style={{ opacity: recol }}>
          <Text x={60} y={330} w={440} size={52} weight={900}>x+y+z</Text>
          <div style={{ position: 'absolute', left: 60, top: 420, width: 32, height: 32, borderRadius: 16, background: TEAL }} />
          <Text x={110} y={405} w={380} size={52} weight={800} color={TEAL}>even</Text>
          <div style={{ position: 'absolute', left: 60, top: 500, width: 32, height: 32, borderRadius: 16, background: AMBER }} />
          <Text x={110} y={485} w={380} size={52} weight={800} color={AMBER}>odd</Text>
        </div>
      )}
      <Eq y={150} start={a(4, 0.1)} size={56} tex="\text{odd}^2=\text{odd}" out={a(5, 0)} />
      <Eq y={240} start={a(4, 0.25)} size={56} tex="\text{even}^2=\text{even}" out={a(5, 0)} />
      <Tx y={350} start={a(4, 0.45)} size={48} color={AMBER} out={a(5, 0)}>different colors</Tx>
      <Eq y={420} start={a(4, 0.55)} size={56} tex="d^2=1\;\text{(odd)}" out={a(5, 0)} />
      <Tx y={530} start={a(4, 0.75)} size={48} color={TEAL} out={a(5, 0)}>same color</Tx>
      <Eq y={600} start={a(4, 0.85)} size={56} tex="d^2=2\;\text{(even)}" out={a(5, 0)} />
      <Tx y={140} start={a(5, 0.2)} size={52} out={a(6, 0)}>two corners match, so that side is <span style={{ color: TEAL }}>even</span></Tx>
      <Tx y={770} start={a(6, 0.7)} size={52} color={GR}>left: 2, 4, 6, 8, 12</Tx>
    </>
  );
};

const NL = [1340, 1570, 1800];
const Sol2C: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene);
  const O: V3 = [0, 0, 0];
  const dash = ease(f, a(2, 0.2), 14);
  const aOut = 1 - ease(f, a(3, 0), 10);
  const cubeOn = ease(f, a(3, 0.05), 20) * (1 - ease(f, a(5, 0), 10));
  const triOn = ease(f, a(4, 0.1), 26) * (1 - ease(f, a(5, 0), 10));
  const slice = ease(f, a(5, 0.35), 14) * (1 - ease(f, a(6, 0.5), 10));
  const bigOn = ease(f, a(6, 0.6), 24);
  const bigT = ease(f, a(6, 0.75), 30);
  const x2 = ease(f, a(6, 0.1), 8) * (1 - ease(f, a(6, 0.5), 8));
  const tok = (i: number) => ease(f, a(1, 0.12 + i * 0.16), 16);
  const bounce = f >= a(1, 0.6) ? Math.abs(Math.sin((f - a(1, 0.6)) * 0.35)) * 40 * (1 - ease(f, a(1, 0.6), 60)) : 0;
  const xOn = ease(f, a(1, 0.75), 8);
  const nlOut = 1 - ease(f, a(2, 0), 10);
  const dotSt = (p: V3): DotSt => {
    let o = 1, c: string | undefined, r = 11;
    if (f >= a(3, 0.05) && f < a(5, 0)) {
      const inC = p.every((v) => v <= 1);
      o = inC ? 1 : 0.28;
      if (SM.some((q) => same(q, p)) && f >= a(3, 0.2)) { c = GR; r = 15; }
    }
    if (f >= a(5, 0.1) && f < a(6, 0.5)) o = p[0] === 1 ? 1 : 0.28;
    if (f >= a(6, 0.5)) { o = isCorner(p) ? 1 : 1 - 0.72 * ease(f, a(6, 0.5), 14); if (isCorner(p)) { c = NAVY; r = 15; } }
    return { c, o, r };
  };
  const SL: V3[] = [[1, 0, 0], [1, 2, 0], [1, 2, 2], [1, 0, 2]];
  return (
    <>
      <Stage>
        <Arrow a={P(O)} b={P([2, 0, 0])} color={C.blue} prog={ease(f, a(2, 0.1), 14)} o={ease(f, a(2, 0.1), 14) * aOut} />
        <Arrow a={P(O)} b={P([0, 2, 0])} color={C.blue} prog={ease(f, a(2, 0.2), 14)} o={ease(f, a(2, 0.2), 14) * aOut} />
        <Ed a={P([2, 0, 0])} b={P([0, 2, 0])} color={C.red} w={6} prog={dash} o={dash * aOut} dash="12 10" />
        <SLbl p={[865, 810]} text={'√8, not 2'} color={C.red} o={dash * aOut} />
        <CubeO o={O} k={1} color={C.ink} w={4.5} op={cubeOn} prog={cubeOn} />
        <Tri q={SM} color={GR} w={9} prog={triOn} o={triOn > 0 ? 1 : 0} />
        <Face q={SL} color={AMBER} o={0.2 * slice} />
        <CubeO o={O} k={2} color={C.ink} w={4.5} op={bigOn} prog={bigOn} />
        <Tri q={BG} color={NAVY} w={9} prog={bigT} o={bigT > 0 ? 1 : 0} />
        <Dots st={dotSt} />
        {ALL.filter((q) => q[0] === 1).map((q, i) => <Ring key={i} p={P(q)} color={AMBER} o={slice} r={20} w={5} />)}
        <SLbl p={[1050, 205]} text="x = 1" color={AMBER} o={slice} />
      </Stage>
      <SumChip x={RX} y={130} n={12} parts="4+4+4" start={a(0, 0.1)} strike={a(1, 0.85)} color={C.red} out={a(2, 0)} />
      <Tx y={230} start={a(0, 0.4)} size={52} color={VI} out={a(1, 0)}>every coordinate jumps by 2</Tx>
      <div style={{ opacity: nlOut }}>
        <Tx y={230} start={a(1, 0.05)} size={48} color={C.muted}>x-values of the 3 corners</Tx>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ease(f, a(1, 0.05), 10) }}>
          <line x1={1270} y1={620} x2={1870} y2={620} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
          {NL.map((x, i) => (
            <g key={i}>
              <circle cx={x} cy={620} r={36} fill={C.card} stroke={C.muted} strokeWidth={5} />
              <text x={x} y={692} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle">{i}</text>
              {tok(i) > 0 && <circle cx={x} cy={620 - (1 - tok(i)) * 120} r={26} fill={VI} opacity={tok(i)} />}
            </g>
          ))}
          {tok(0) > 0 && f >= a(1, 0.6) && (
            <g>
              <circle cx={1570} cy={475 - bounce} r={26} fill={VI} opacity={ease(f, a(1, 0.6), 8)} />
              <XM p={[1650, 475 - bounce]} o={xOn} s={28} />
            </g>
          )}
        </svg>
      </div>
      <SumChip x={RX} y={130} n={4} parts="4+0+0" start={a(2, 0.05)} strike={a(2, 0.85)} color={C.red} out={a(3, 0)} />
      <Eq y={230} start={a(2, 0.4)} size={56} tex="\sqrt{8}\ne 2" color={C.red} out={a(3, 0)} />
      <SumChip x={RX} y={130} n={2} parts="1+1+0" start={a(3, 0.05)} out={a(5, 0)} />
      <Tx y={230} start={a(3, 0.35)} size={48} color={C.muted} out={a(5, 0)}>each coordinate: two neighboring values</Tx>
      <Tx y={430} start={a(4, 0.2)} size={52} color={GR} out={a(5, 0)}>a corner cut!</Tx>
      <PillX y={520} start={a(4, 0.5)} color={GR} out={a(5, 0)}>64 ✓</PillX>
      <SumChip x={RX} y={130} n={8} parts="4+4+0" start={a(5, 0.05)} />
      <Tx y={230} start={a(5, 0.3)} size={48} color={AMBER} out={a(6, 0.5)}>a 1 can't jump by 2, so all 3 corners keep it</Tx>
      <Tx y={470} start={a(6, 0.05)} size={52} color={C.red} out={a(6, 0.5)}>the twelve problem ✗</Tx>
      <Tx y={230} start={a(6, 0.55)} size={52} out={a(7, 0)}>no 1s: only 0s and 2s</Tx>
      <PillX y={400} start={a(6, 0.8)} color={NAVY}>8 ✓</PillX>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
        <XM p={[1560, 600]} o={x2} s={50} />
      </svg>
    </>
  );
};

const T1_CORN: V3 = [1, 2, 0];
const Sol2Six: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene);
  const isMid = (p: V3) => p.filter((v) => v === 1).length === 1 && p.every((v) => v === 1 || v === 0 || v === 2);
  const mids = ALL.filter(isMid);
  const xc: V3[] = [[1, 0, 0], [1, 2, 0], [1, 0, 2], [1, 2, 2]];
  const yc: V3[] = [[0, 1, 2], [2, 1, 2]];
  const testO = ease(f, a(2, 0.55), 10) * (1 - ease(f, a(4, 0), 10));
  const zPlane = ease(f, a(3, 0.15), 12) * (1 - ease(f, a(4, 0), 10));
  const midO = ease(f, a(4, 0.1), 14);
  const xPulse = pulse(f, a(5, 0.1), a(5, 0.5)) + 0.4 * ease(f, a(5, 0.55), 8);
  const yPulse = pulse(f, a(6, 0.1), a(6, 0.5)) + 0.4 * ease(f, a(6, 0.55), 8);
  const pickX = ease(f, a(5, 0.5), 8), pickY = ease(f, a(6, 0.5), 8), pickZ = ease(f, a(7, 0.15), 8);
  const t1 = ease(f, a(7, 0.3), 30);
  const ghost = pulse(f, a(7, 0.05), a(7, 0.35));
  const dotSt = (p: V3): DotSt => {
    let o = 1, c: string | undefined, r = 11;
    if (f >= a(4, 0.1)) {
      const m = isMid(p);
      o = m ? 1 : 1 - 0.72 * midO;
      if (m && midO > 0.5) { c = VI; r = 11 + 4 * midO; }
    }
    return { c, o, r };
  };
  const slots = [0, 1, 2].map((r) => ({ lbl: 'xyz'[r], st: r === 0 ? a(1, 0.2) : a(2, 0.15 + (r - 1) * 0.15) }));
  const rowOut = 1 - ease(f, a(3, 0), 10);
  const sumRow = (y: number, tex: string, st: number, c = C.ink) => <Eq y={y} start={st} size={64} tex={tex} color={c} />;
  const zLevel2 = ALL.filter((p) => p[2] === 2);
  return (
    <>
      <Stage>
        <CubeO o={[0, 0, 0]} k={2} color={C.muted} w={3.5} op={0.5} />
        <Face q={HEX} color={VI} o={0.18 * ghost} />
        <Tri q={T1} color={VI} w={10} prog={t1} o={t1 > 0 ? 1 : 0} />
        <Dots st={dotSt} />
        {zLevel2.map((p, i) => <Ring key={i} p={P(p)} color={C.red} o={zPlane * 0.8} r={20} w={5} />)}
        <Ring p={P([1, 1, 0])} color={VI} o={testO} r={28} />
        {xc.map((p, i) => <Ring key={i} p={P(p)} color={VI} o={xPulse * (same(p, T1_CORN) ? 1 : 0.7)} r={26} />)}
        {yc.map((p, i) => <Ring key={i} p={P(p)} color={VI} o={yPulse * (same(p, [0, 1, 2]) ? 1 : 0.7)} r={26} />)}
        <Ring p={P(T1_CORN)} color={GR} o={pickX} r={32} w={8} />
        <Ring p={P([0, 1, 2])} color={GR} o={pickY} r={32} w={8} />
        <Ring p={P([2, 0, 1])} color={GR} o={pickZ} r={32} w={8} />
      </Stage>
      <SumChip x={RX} y={130} n={6} parts="4+1+1" start={a(0, 0.1)} out={a(8, 0)} />
      <Tx y={230} start={a(0, 0.4)} size={52} color={VI} out={a(1, 0)}>changes: 1, 1 and 2</Tx>
      <div style={{ opacity: rowOut }}>
        {slots.map((s, r) => (
          <div key={r} style={{ position: 'absolute', left: RX, top: 240 + r * 100, display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, s.st) }}>
            <span style={{ fontSize: 56, fontWeight: 900, width: 60 }}>{s.lbl}</span>
            {[0, 1, 2].map((v) => (
              <div key={v} style={{ width: 90, height: 78, borderRadius: 16, background: C.card, border: `5px solid ${VI}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: ease(f, s.st + 6 + v * 5, 8) }}>{v}</div>
            ))}
          </div>
        ))}
        <Tx y={560} start={a(2, 0.55)} size={52} color={VI}>two 1s in one corner, like (1, 1, 0)?</Tx>
      </div>
      <Tx y={240} start={a(3, 0.1)} size={52} color={C.red} out={a(4, 0)}>both others need z = 2: they match ✗</Tx>
      <Tx y={240} start={a(4, 0.15)} size={52} out={a(5, 0)}>one 1 per corner: 12 edge midpoints</Tx>
      <Tx y={240} start={a(5, 0.1)} size={48} color={C.muted} out={a(6, 0)}>x = 1 candidates</Tx>
      <Eq y={400} start={a(5, 0.6)} size={110} tex="4" color={VI} out={a(8, 0)} />
      <Tx y={240} start={a(6, 0.1)} size={48} color={C.muted} out={a(7, 0)}>y = 1: z must jump by 2</Tx>
      <Eq y={400} x={RX + 130} start={a(6, 0.6)} size={110} tex="\times\,2" color={VI} out={a(8, 0)} />
      <Tx y={240} start={a(7, 0.1)} size={52} color={GR} out={a(8, 0)}>the last corner is forced</Tx>
      <Eq y={560} start={a(7, 0.6)} size={72} tex="4\times 2=8\ \checkmark" color={GR} out={a(8, 0)} />
      {sumRow(150, '2\\to 64', a(8, 0.05), GR)}
      {sumRow(240, '6\\to 8', a(8, 0.2), VI)}
      {sumRow(330, '8\\to 8', a(8, 0.35), NAVY)}
      <Tx y={430} start={a(8, 0.5)} size={52} color={C.red}>4 and 12: none</Tx>
      <Card y={560} start={a(8, 0.6)} border={VI}>
        <span style={{ color: VI, fontWeight: 900 }}>Pick it when</span> you must be sure nothing else hides.
      </Card>
    </>
  );
};

// ---------- traps, variant, recap ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene);
  const lineOf = f < a(1, 0) ? 0 : f < a(2, 0) ? 1 : f < a(3, 0) ? 2 : 3;
  const card = (i: number, tex: string, note: string) => (
    <Card y={290} start={a(i, 0.2)} out={i < 3 ? a(i + 1, 0) : undefined} border={C.red}>
      <span style={{ color: C.red, fontWeight: 900 }}>{CHOICES[[0, 1, 3, 4][i]]}</span> = <Tex tex={tex} size={56} />
      <div style={{ fontSize: 44, color: C.muted, marginTop: 4 }}>{note}</div>
    </Card>
  );
  const t = (c: boolean) => (c ? 1 : 0);
  return (
    <>
      <Stage>
        <CubeO o={[0, 0, 0]} k={2} color={C.muted} w={3.5} op={0.5} />
        <Tri q={SM} color={GR} w={9} o={t(lineOf >= 0)} />
        <Tri q={BG} color={NAVY} w={9} o={t(lineOf >= 1)} prog={lineOf === 1 ? ease(f, a(1, 0.1), 24) : 1} />
        <Tri q={T1} color={VI} w={9} o={t(lineOf >= 2)} prog={lineOf === 2 ? ease(f, a(2, 0.1), 24) : 1} />
        <Dots />
      </Stage>
      <ChoiceRow x={RX} y={120} items={CHOICES.map((c, i) => ({ label: c, start: 0, wrong: i === 0 ? a(0, 0.1) : i === 1 ? a(1, 0.1) : i === 3 ? a(2, 0.1) : i === 4 ? a(3, 0.1) : undefined }))} />
      {card(0, '64', 'only side √2')}
      {card(1, '64+8', 'tilted ones left out')}
      {card(2, '64+8+16', 'one big kind twice')}
      {card(3, '64+16+16', 'both big kinds twice')}
      <Card y={560} start={a(3, 0.6)} border={C.green}><Tex tex="64+8+8=80" size={64} color={GR} /></Card>
    </>
  );
};

const VarFig: React.FC<{ children?: React.ReactNode; xs?: number }> = ({ children, xs = 0 }) => (
  <Stage>
    {children}
    <Dots only={ALL.filter(isMidDot)} />
    {ALL.filter(isCorner).map((p, i) => <XM key={i} p={P(p)} o={xs} s={16} />)}
  </Stage>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene);
  const fade = ease(f, a(0, 0.2), 24);
  return (
    <>
      <Stage>
        <Dots st={(p) => (isCorner(p) ? { o: 1 - 0.85 * fade, c: fade > 0.3 ? C.red : undefined } : undefined)} />
        {ALL.filter(isCorner).map((p, i) => <XM key={i} p={P(p)} o={ease(f, a(0, 0.25 + i * 0.05), 8)} s={18} />)}
      </Stage>
      <Card y={170} start={a(0, 0.15)}><span style={{ color: C.red, fontWeight: 900 }}>8 corner dots</span> removed</Card>
      <Card y={330} start={a(0, 0.5)} border={VI}>19 dots left</Card>
      <Card y={490} start={a(0, 0.75)} border={VI}>How many equilateral triangles?</Card>
    </>
  );
};

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene);
  const O: V3 = [0, 0, 0];
  const cuts: V3[] = SM.map((p) => p);
  const cutTri = (p: V3): V3[] => flipTri(O, 1, p);
  const flash = (i: number) => pulse(f, a(1, 0.15 + i * 0.2), a(1, 0.33 + i * 0.2));
  const l1 = f >= a(1, 0) && f < a(2, 0);
  const x0 = ease(f, a(0, 0.5), 10);
  const t1 = ease(f, a(2, 0.15), 28), t2 = ease(f, a(2, 0.4), 28);
  const big = f < a(1, 0);
  return (
    <>
      <VarFig xs={0}>
        {f < a(1, 0) && <CubeO o={O} k={2} color={C.muted} w={3.5} op={0.5} />}
        {big && <Tri q={BG} color={NAVY} w={9} o={0.4 + 0.6 * (1 - x0)} />}
        {l1 && <CubeO o={O} k={1} color={C.ink} w={4} op={1} />}
        {l1 && cuts.map((p, i) => <Tri key={i} q={cutTri(p)} color={C.red} w={9} o={flash(i)} />)}
        {l1 && <Ring p={P(O)} color={C.red} o={1} r={26} dash="8 7" />}
        {f >= a(2, 0) && <Tri q={T1} color={VI} w={9} prog={t1} o={t1 > 0 ? 1 : 0} />}
        {f >= a(2, 0) && <Tri q={T2} color={VI} w={9} prog={t2} o={t2 > 0 ? 0.5 : 0} />}
        {f >= a(3, 0) && <Tri q={T1} color={VI} w={9} />}
        {big && <XM p={P([1, 1, 0.5])} o={x0} s={50} />}
      </VarFig>
      <Tx y={110} start={a(0, 0.1)} size={52} out={a(1, 0)}>big corners are gone</Tx>
      <Eq y={210} start={a(0, 0.55)} size={80} tex="-8" color={C.red} out={a(3, 0)} />
      <Tx y={110} start={a(1, 0.1)} size={48} color={C.red} out={a(2, 0)}>cuts using this corner</Tx>
      <Eq y={340} start={a(1, 0.6)} size={72} tex="8\times 3=24" color={C.red} out={a(3, 0)} />
      <Eq y={460} start={a(2, 0.4)} size={80} tex="+8" color={VI} out={a(3, 0)} />
      <Eq y={150} start={a(3, 0.1)} size={64} tex="64-24=40" out={undefined} x={RX} />
      <Eq y={250} start={a(3, 0.5)} size={64} tex="40+8=48" />
      <Answer x={1560} y={560} value="48" start={a(3, 0.93)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene);
  const row = (y: number, tex: string, note: string, c: string, st: number) => (
    <>
      <Eq y={y} start={st} size={64} tex={tex} color={c} />
      <Tx y={y + 80} start={st + 4} size={44} color={C.muted} w={600}>{note}</Tx>
    </>
  );
  const gl = ease(f, a(1, 0.1), 24);
  return (
    <>
      <Stage>
        <CubeO o={[0, 0, 0]} k={2} color={C.muted} w={3.5} op={0.6} />
        <Tri q={SM} color={GR} w={10} prog={gl} o={f >= a(1, 0.1) ? 1 : 0} />
        <Tri q={T1} color={VI} w={10} prog={ease(f, a(1, 0.4), 24)} o={f >= a(1, 0.4) ? 1 : 0} />
        <Dots />
      </Stage>
      {row(120, '\\sqrt{2}\\to 64', 'corner cuts, every little cube', GR, a(0, 0.15))}
      {row(310, '2\\sqrt{2}\\to 8', 'corner cuts of the big cube', NAVY, a(0, 0.4))}
      {row(500, '\\sqrt{6}\\to 8', 'tilted, in the hexagon slices', VI, a(0, 0.65))}
      <SignOff start={a(2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('27 dots: how many equilateral triangles?', false),
  sol1: Sol1,
  'sol1-hex': Sol1Hex,
  'sol2-lengths': Sol2L,
  'sol2-cases': Sol2C,
  'sol2-six': Sol2Six,
  traps: Traps,
  variant: Variant,
  try2: makePause('Corners removed: how many now?', true),
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap + the 27-dot grid with a green corner cut and a purple tilted triangle; no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={["Think It's", <><span style={{ color: C.red }}>72</span>?</>]}>
    <svg viewBox="500 170 740 640" style={{ width: '100%', height: '100%' }}>
      <Bars />
      <Tri q={T1} color={VI} w={14} />
      <Tri q={SM} color={GR} w={15} />
      <Dots r={14} st={(p) => (SM.some((q) => same(q, p)) ? { c: GR, r: 19 } : T1.some((q) => same(q, p)) ? { c: VI, r: 19 } : undefined)} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
