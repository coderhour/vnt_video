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

export const SLUG = '2026-12-15-tetrahedra-in-27-dots';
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
const CHOICES = ['2', '16', '18', '20', '24'];

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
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

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene);
  const pl = pulse(f, a(0, 0.55), a(0, 0.75));
  const lit = ease(f, a(1, 0.1), 10);
  const edges = ease(f, a(1, 0.25), 40);
  const ticks = ease(f, a(1, 0.65), 10);
  const inG = (p: V3) => GREEN_TET.some((q) => same(p, q));
  return (
    <>
      <Stage>
        <Bars />
        <Tet q={GREEN_TET} color={GR} w={9} prog={edges} ticks={ticks} />
        <Dots r={11} st={(p) => ({ r: 11 * (1 + 0.45 * pl) + (inG(p) ? 4 * lit : 0), c: inG(p) && lit > 0.5 ? GR : undefined })} />
      </Stage>
      <Text x={RX} y={170} w={630} size={150} weight={900} color={VI} style={fadeUp(f, 4)}>27</Text>
      <Tx y={350} start={10} size={60} color={C.muted}>dots</Tx>
      <PillX y={560} start={a(1, 0.7)} color={VI}>how many ways?</PillX>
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
        How many <Mark on={a(3, 0.4)}>regular tetrahedra</Mark> have all 4 corners among them?
      </Card>
      <ChoiceRow x={RX} y={700} items={CHOICES.map((c, i) => ({ label: c, start: 6, hl: a(4, 0.1 + i * 0.17) }))} />
    </>
  );
};

const TetIcon: React.FC<{ f: number; scene: Scene }> = ({ f, scene }) => {
  const a = L(scene);
  const T: Pt = [1560, 270], A: Pt = [1340, 560], B: Pt = [1500, 680], Cc: Pt = [1780, 540];
  const tint = (d: number) => ease(f, a(0, d), 10);
  const E: [Pt, Pt][] = [[T, A], [T, B], [T, Cc], [A, B], [B, Cc], [A, Cc]];
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <polygon points={[T, A, B].map((p) => p.join(',')).join(' ')} fill={GR} opacity={0.28 * tint(0.1)} />
      <polygon points={[T, B, Cc].map((p) => p.join(',')).join(' ')} fill={VI} opacity={0.28 * tint(0.3)} />
      <polygon points={[T, A, Cc].map((p) => p.join(',')).join(' ')} fill={AMBER} opacity={0.22 * tint(0.5)} />
      <polygon points={[A, B, Cc].map((p) => p.join(',')).join(' ')} fill={C.blue} opacity={0.22 * tint(0.7)} />
      {E.map(([p, q], i) => {
        const fl = pulse(f, a(1, 0.1 + i * 0.12), a(1, 0.2 + i * 0.12));
        return <Ed key={i} a={p} b={q} color={fl > 0.2 ? C.red : C.ink} w={7 + 6 * fl} dash={i === 5 ? '14 12' : undefined} />;
      })}
      {E.map(([p, q], i) => <Ticks key={i} a={p} b={q} color={C.ink} o={ease(f, a(1, 0.1 + i * 0.12), 8)} />)}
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
      <TetIcon f={f} scene={scene} />
      <Tx y={130} start={a(0, 0.05)} size={56} color={VI}>4 equal triangles</Tx>
      <Tx y={780} start={a(1, 0.1)} size={56} color={GR}>all 6 edges equal</Tx>
    </>
  );
};

const makePause = (prompt: string, hideCenter: boolean, px = 960): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        {!hideCenter && <Bars />}
        <Dots hide={hideCenter ? [1, 1, 1] : undefined} />
        {hideCenter && <Ring p={P([1, 1, 1])} color={C.muted} r={20} w={5} dash="8 7" />}
      </Stage>
      <Text x={px} y={125} w={1100} size={52} align="center" weight={800} style={fadeUp(f, 6)}>{prompt}</Text>
      <Countdown scene={scene} seconds={5} x={1560} y={480} tick={TICK} />
    </>
  );
};

const ORDER: V3[] = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 0, 1], [0, 0, 1]];

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene);
  const stepA = a(5, 0.3), stepB = a(5, 0.97);
  const si = f < stepA ? 0 : Math.min(7, Math.floor(((f - stepA) / (stepB - stepA)) * 8));
  const cur = ORDER[si];
  const cubeOn = ease(f, a(0, 0.1), 26) * (1 - ease(f, a(7, 0), 10));
  const littleOut = 1 - ease(f, a(7, 0), 10);
  const picks: [V3, number][] = [[[0, 0, 0], a(1, 0.05)], [[1, 1, 0], a(1, 0.35)], [[1, 0, 1], a(1, 0.55)], [[0, 1, 1], a(1, 0.75)]];
  const pickAt = (p: V3) => picks.find(([q]) => same(q, p))?.[1];
  const curCorners = cubeCorners(cur, 1);
  const inCur = (p: V3) => curCorners.some((q) => same(q, p));
  const dim = 0.28 + 0.72 * ease(f, a(7, 0), 10);
  const purpOn = ease(f, a(4, 0.1), 36);
  const greenOn = ease(f, a(2, 0.05), 48);
  const faceCols: [V3[], number][] = [[face(2, 0), a(1, 0.35)], [face(1, 0), a(1, 0.55)], [face(0, 0), a(1, 0.75)]];
  const gEdges = pairs(GREEN_TET);
  const faceFade = 1 - ease(f, a(2, 0), 8);
  const bigOn = ease(f, a(7, 0.05), 30);
  const bigT = ease(f, a(7, 0.35), 40);
  const stepping = f >= stepA;
  const ghosts = stepping ? ORDER.slice(0, si) : [];
  const dotSt = (p: V3): DotSt => {
    const inC = inCur(p);
    const pk = pickAt(p);
    let c: string | undefined;
    if (f < a(4, 0)) {
      if (pk !== undefined && f >= pk) c = GR;
    } else if (littleOut > 0.5 && inC) {
      const rel: V3 = [p[0] - cur[0], p[1] - cur[1], p[2] - cur[2]];
      c = (rel[0] + rel[1] + rel[2]) % 2 === 0 ? GR : VI;
    }
    if (f >= a(7, 0.35) && BIG_G.some((q) => same(q, p))) c = GR;
    if (f >= a(7, 0.35) && BIG_P.some((q) => same(q, p))) c = VI;
    const lit = inC && littleOut > 0.5;
    const pop1 = pk !== undefined && f >= pk && f < a(4, 0) ? 1 + 0.4 * pulse(f, pk, pk + 12) : 1;
    return { c, o: lit || (pk !== undefined && f >= pk && f < a(4, 0)) ? 1 : dim, r: 11 * pop1 + (lit ? 3 : 0) };
  };
  const counter = stepping && f < a(7, 0.5) ? si + 1 : 0;
  const pickRing = (p: V3) => { const s = pickAt(p); return s === undefined ? 0 : pulse(f, s, s + 14) * (f < a(2, 0) ? 1 : 0); };
  return (
    <>
      <Stage>
        {/* little cube outline (ghosts left behind while it steps) */}
        {ghosts.map((g, i) => <CubeO key={i} o={g} k={1} color={C.muted} w={3} op={0.3 * littleOut} />)}
        <CubeO o={cur} k={1} color={C.ink} w={4.5} op={littleOut} prog={cubeOn > 0 ? cubeOn : 0} />
        {faceCols.map(([q, s], i) => <Face key={i} q={q} color={GR} o={0.2 * ease(f, s, 10) * faceFade} />)}
        {gEdges.map(([p, q], i) => {
          const pulseF = pulse(f, a(2, 0.1 + i * 0.13), a(2, 0.2 + i * 0.13));
          return si === 0 ? <Face key={i} q={faceOfEdge(p, q)} color={GR} o={0.3 * pulseF} /> : null;
        })}
        {f < a(2, 0) && picks.slice(1).map(([p, s], i) => <Ed key={i} a={P([0, 0, 0])} b={P(p)} color={GR} w={6} prog={ease(f, s, 14)} dash="12 10" />)}
        <Tet q={sh(GREEN_TET, cur)} color={GR} w={8} prog={si === 0 ? greenOn : 1} ticks={si === 0 ? ease(f, a(3, 0.3), 10) : 0} o={littleOut * (f >= a(2, 0.05) ? 1 : 0)} />
        <Tet q={sh(PURP_TET, cur)} color={VI} w={8} prog={si === 0 ? purpOn : 1} ticks={si === 0 ? ease(f, a(4, 0.5), 10) : 0} o={littleOut * (f >= a(4, 0.1) ? 1 : 0)} />
        {/* big cube */}
        <CubeO o={[0, 0, 0]} k={2} color={C.ink} w={4.5} op={bigOn} prog={bigOn} />
        <Tet q={BIG_G} color={GR} w={8} prog={bigT} o={bigT > 0 ? 1 : 0} />
        <Tet q={BIG_P} color={VI} w={8} prog={ease(f, a(7, 0.6), 40)} o={f >= a(7, 0.6) ? 1 : 0} />
        <Dots st={dotSt} />
        {ORDER.slice(0, 1).map((p, i) => <Ring key={i} p={P(p)} color={GR} o={pickRing([0, 0, 0])} r={30} />)}
        {picks.slice(1).map(([p], i) => <Ring key={i} p={P(p)} color={GR} o={pickRing(p)} r={30} />)}
        <SLbl p={[445, 805]} text="(0, 0, 0)" color={GR} o={ease(f, picks[0][1], 8) * (f < a(2, 0) ? 1 : 0)} />
      </Stage>
      <Tx y={130} start={a(0, 0.1)} size={56} out={a(5, 0)}>one little cube</Tx>
      <Tx y={220} start={a(1, 0.05)} size={52} color={GR} out={a(5, 0)}>pick one corner</Tx>
      <Tx y={300} start={a(1, 0.45)} size={52} out={a(5, 0)}>3 corners across the faces</Tx>
      <Tx y={470} start={a(2, 0.3)} size={52} out={a(5, 0)}>6 edges, 1 per face</Tx>
      <PillX y={580} start={a(3, 0.35)} color={GR} out={a(5, 0)}>regular!</PillX>
      <PillX y={690} start={a(4, 0.55)} color={VI} out={a(5, 0)}>2 per cube</PillX>
      {counter > 0 && (
        <div style={{ position: 'absolute', left: RX, top: 130, fontSize: 130, fontWeight: 900, color: VI, opacity: 1 - ease(f, a(7, 0), 10) }}>×{counter}</div>
      )}
      <Tx y={300} start={a(5, 0.3)} size={52} out={a(7, 0)}>little cubes</Tx>
      <Eq y={400} start={a(6, 0.15)} size={72} tex="8\times 2=16" />
      <Eq y={490} start={a(7, 0.35)} size={72} tex="+\,2" color={VI} />
      <Tx y={500} x={RX + 150} start={a(7, 0.4)} w={480} size={48} color={C.muted}>the big cube</Tx>
      <Eq y={610} start={a(8, 0.15)} size={72} tex="16+2=18\,\textcolor{#f59f0a}{?}" />
      <PillX y={730} start={a(8, 0.5)} color={AMBER} rot={Math.sin(f * 0.5) * 4 * (f > a(8, 0.5) ? 1 : 0)}>tilted?</PillX>
    </>
  );
};

const SUMS: [number, string][] = [[1, '1+0+0'], [2, '1+1+0'], [3, '1+1+1'], [4, '4+0+0'], [5, '4+1+0'], [6, '4+1+1'], [8, '4+4+0'], [9, '4+4+1'], [12, '4+4+4']];
const par = (p: V3) => (parity(p) === 0 ? TEAL : AMBER);

const Sol2L: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene);
  const O: V3 = [0, 0, 0], B: V3 = [2, 1, 0];
  const dOn = ease(f, a(1, 0.1), 18);
  const dOut = 1 - ease(f, a(2, 0), 10);
  const recol = ease(f, a(4, 0.25), 14);
  const chipsO = f < a(5, 0) ? 1 : f < a(8, 0) ? 0 : 1;
  const chipFade = f >= a(5, 0) ? (f < a(8, 0) ? 1 - ease(f, a(5, 0), 8) : ease(f, a(8, 0), 10)) : 1;
  void chipsO;
  const pair1 = ease(f, a(6, 0.1), 12) * (1 - ease(f, a(7, 0), 8));
  const pair2 = ease(f, a(6, 0.55), 12) * (1 - ease(f, a(7, 0), 8));
  const tri = ease(f, a(7, 0.05), 16);
  const glow = ease(f, a(7, 0.5), 10);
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
        {/* examples */}
        <Ed a={P(O)} b={P([1, 0, 0])} color={C.red} w={7} prog={pair1} o={pair1} />
        <Ed a={P(O)} b={P([1, 1, 0])} color={TEAL} w={7} prog={pair2} o={pair2} />
        <Ed a={P(O)} b={P([1, 0, 0])} color={C.muted} w={4} prog={tri} o={tri} />
        <Ed a={P([1, 0, 0])} b={P([1, 1, 0])} color={C.muted} w={4} prog={tri} o={tri} />
        <Ed a={P(O)} b={P([1, 1, 0])} color={TEAL} w={5 + 6 * glow} prog={tri} o={tri} />
        {pair1 + pair2 + tri > 0 && <Dots only={[[0, 0, 0], [1, 0, 0], [1, 1, 0]]} st={(p) => ({ c: recol > 0.5 ? par(p) : undefined, r: 14 })} />}
      </Stage>
      <Tx y={130} start={a(0, 0.2)} size={52} out={a(1, 0)} color={VI}>every edge length</Tx>
      <Eq y={150} start={a(1, 0.1)} size={56} tex="\Delta x=2" out={a(2, 0)} />
      <Eq y={240} start={a(1, 0.35)} size={56} tex="\Delta y=1" out={a(2, 0)} />
      <Eq y={330} start={a(1, 0.6)} size={56} tex="\Delta z=0" out={a(2, 0)} />
      <Eq y={150} start={a(2, 0.15)} size={48} tex="0^2=0,\;1^2=1,\;2^2=4" out={a(5, 0)} />
      <Eq y={240} start={a(2, 0.6)} size={56} tex="d^2=\square+\square+\square" out={a(5, 0)} />
      <div style={{ opacity: chipFade }}>
        {SUMS.map(([n, p], i) => (
          <SumChip key={n} x={RX + col(i)} y={top(i)} n={n} parts={p} start={a(3, 0.1 + i * 0.08)} strike={strikes.includes(n) ? a(8, 0.3 + strikes.indexOf(n) * 0.1) : undefined} />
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
      <Eq y={150} start={a(5, 0.2)} size={56} tex="\text{odd}^2=\text{odd}" out={a(6, 0)} />
      <Eq y={240} start={a(5, 0.5)} size={56} tex="\text{even}^2=\text{even}" out={a(6, 0)} />
      <Eq y={350} start={a(5, 0.75)} size={52} color={C.muted} tex="1^2=1,\;0^2=0,\;2^2=4" out={a(6, 0)} />
      <Tx y={130} start={a(6, 0.1)} size={48} color={AMBER} out={a(8, 0)}>different colors</Tx>
      <Eq y={200} start={a(6, 0.2)} size={56} tex="d^2=1\;\text{(odd)}" out={a(8, 0)} />
      <Tx y={340} start={a(6, 0.55)} size={48} color={TEAL} out={a(8, 0)}>same color</Tx>
      <Eq y={410} start={a(6, 0.65)} size={56} tex="d^2=2\;\text{(even)}" out={a(8, 0)} />
      <Tx y={560} start={a(7, 0.2)} size={52} out={a(8, 0)}>two corners match, so that edge is <span style={{ color: TEAL }}>even</span></Tx>
    </>
  );
};

const Sol2C: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene);
  const ax = ease(f, a(0, 0.2), 30);
  const arrowsOut = 1 - ease(f, a(2, 0), 10);
  const dash = ease(f, a(1, 0.1), 14);
  const dotsPar = (p: V3): DotSt => {
    let o = 1;
    if (f >= a(9, 0.05)) o = p.every((v) => v !== 1) ? 1 : 1 - 0.88 * ease(f, a(9, 0.05), 16);
    const big = p.every((v) => v !== 1);
    return { c: f >= a(4, 0) ? par(p) : undefined, o, r: 11 + (big && f >= a(9, 0.1) ? 4 * ease(f, a(9, 0.1), 10) : 0) };
  };
  const cubeOn = ease(f, a(5, 0.15), 24) * (1 - ease(f, a(7, 0), 10));
  const gOn = ease(f, a(5, 0.5), 30) * (1 - ease(f, a(7, 0), 10));
  const pOn = ease(f, a(6, 0.2), 30) * (1 - ease(f, a(7, 0), 10));
  const flat = ease(f, a(8, 0.3), 14) * (1 - ease(f, a(9, 0.1), 10));
  const bigCube = ease(f, a(9, 0.15), 24);
  const bigG = ease(f, a(10, 0.05), 30);
  const bigP = ease(f, a(10, 0.2), 30);
  // number line (line 3)
  const NX = [1340, 1570, 1800];
  const tok = (i: number) => ease(f, a(3, 0.12 + i * 0.16), 16);
  const bounce = f >= a(3, 0.6) ? Math.abs(Math.sin((f - a(3, 0.6)) * 0.35)) * 40 * (1 - ease(f, a(3, 0.6), 60)) : 0;
  const xOn = ease(f, a(3, 0.75), 8);
  const nlOut = 1 - ease(f, a(4, 0), 10);
  return (
    <>
      <Stage>
        <Arrow a={P([0, 0, 0])} b={P([2, 0, 0])} color={C.blue} prog={ax} o={ax * arrowsOut} />
        <Arrow a={P([0, 0, 0])} b={P([0, 2, 0])} color={C.blue} prog={ax} o={ax * arrowsOut} />
        <Arrow a={P([0, 0, 0])} b={P([0, 0, 2])} color={C.blue} prog={ax} o={ax * arrowsOut} />
        <Ed a={P([2, 0, 0])} b={P([0, 2, 0])} color={C.red} w={6} prog={dash} o={dash * arrowsOut} dash="12 10" />
        <CubeO o={[0, 0, 0]} k={1} color={C.ink} w={4.5} op={cubeOn} prog={cubeOn} />
        <Tet q={GREEN_TET} color={GR} w={8} prog={gOn} o={gOn > 0 ? 1 : 0} />
        <Tet q={PURP_TET} color={VI} w={8} prog={pOn} o={pOn > 0 ? 1 : 0} />
        <CubeO o={[0, 0, 0]} k={2} color={C.ink} w={4.5} op={bigCube} prog={bigCube} />
        <Tet q={BIG_G} color={GR} w={8} prog={bigG} o={bigG > 0 ? 1 : 0} />
        <Tet q={BIG_P} color={VI} w={8} prog={bigP} o={bigP > 0 ? 1 : 0} />
        <Face q={[[1, 0, 0], [1, 2, 0], [1, 2, 2], [1, 0, 2]]} color={C.red} o={0.16 * flat} />
        {flat > 0 && <polygon points={([[1, 0, 0], [1, 2, 0], [1, 2, 2], [1, 0, 2]] as V3[]).map((q) => P(q).join(',')).join(' ')} fill="none" stroke={C.red} strokeWidth={5} strokeDasharray="14 10" opacity={flat} />}
        <Dots st={dotsPar} />
        {ALL.filter((q) => q[0] === 1).map((q, i) => <Ring key={i} p={P(q)} color={C.red} o={flat} r={20} w={5} />)}
        <SLbl p={[P([1, 0, 0])[0] + 30, 835]} text="x = 1" color={C.red} o={flat} />
      </Stage>
      {/* chips */}
      <SumChip x={RX} y={130} n={4} parts="4+0+0" start={a(0, 0.1)} strike={a(1, 0.8)} color={C.red} out={a(4, 0)} />
      <Eq y={215} start={a(1, 0.3)} size={56} tex="d^2=8,\ \text{not }4" color={C.red} out={a(2, 0)} />
      <SumChip x={RX} y={300} n={6} parts="4+1+1" start={a(2, 0.15)} strike={a(3, 0.85)} color={C.red} out={a(4, 0)} />
      <SumChip x={RX + 320} y={300} n={12} parts="4+4+4" start={a(2, 0.4)} strike={a(3, 0.9)} color={C.red} out={a(4, 0)} w={310} />
      <Tx y={400} start={a(2, 0.65)} size={52} color={VI} out={a(3, 0)}>no 0 in any of them</Tx>
      {/* number line */}
      <div style={{ opacity: nlOut }}>
        <Tx y={420} start={a(3, 0.05)} size={48} color={C.muted}>x-values of the 4 corners</Tx>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ease(f, a(3, 0.05), 10) }}>
          <line x1={1270} y1={720} x2={1870} y2={720} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
          {NX.map((x, i) => (
            <g key={i}>
              <circle cx={x} cy={720} r={36} fill={C.card} stroke={C.muted} strokeWidth={5} />
              <text x={x} y={792} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle">{i}</text>
              {tok(i) > 0 && <circle cx={x} cy={720 - (1 - tok(i)) * 120} r={26} fill={VI} opacity={tok(i)} />}
            </g>
          ))}
          {tok(0) > 0 && f >= a(3, 0.6) && (
            <g>
              <circle cx={1570} cy={575 - bounce} r={26} fill={VI} opacity={ease(f, a(3, 0.6), 8)} />
              <XM p={[1570 + 80, 575 - bounce]} o={xOn} s={28} />
            </g>
          )}
        </svg>
      </div>
      <SumChip x={RX} y={130} n={2} parts="1+1+0" start={a(4, 0.1)} out={a(7, 0)} />
      <Tx y={230} start={a(4, 0.4)} size={48} color={C.muted} out={a(7, 0)}>each step is 0 or 1</Tx>
      <Tx y={330} start={a(5, 0.3)} size={52} out={a(7, 0)}>all 4 fit in one little cube</Tx>
      <PillX y={560} start={a(6, 0.55)} color={TEAL} out={a(7, 0)}>4 even corners</PillX>
      <PillX y={650} start={a(6, 0.7)} color={AMBER} out={a(7, 0)}>4 odd corners</PillX>
      <Tx y={760} start={a(6, 0.85)} size={52} color={GR} out={a(7, 0)}>2 per cube ✓</Tx>
      <SumChip x={RX} y={130} n={8} parts="4+4+0" start={a(7, 0.15)} />
      <Tx y={230} start={a(8, 0.1)} size={48} color={C.red} out={a(9, 0)}>a 1 can't change by 2, so all 4 corners keep it: one flat plane ✗</Tx>
      <Tx y={230} start={a(9, 0.2)} size={52} out={a(10, 0)}>only 0s and 2s: the big cube's corners</Tx>
      <Eq y={200} start={a(10, 0.3)} size={72} tex="16+2=18" />
      <Badge x={1560} y={410} value="C · 18" start={a(10, 0.92)} />
      <Card y={560} start={a(11, 0.1)} border={VI}>
        <span style={{ color: VI, fontWeight: 900 }}>Pick it when</span> you must be sure nothing tilted hides.
      </Card>
    </>
  );
};

const BIGC: V3[] = [[0, 0, 0], [2, 0, 0], [2, 2, 0], [0, 2, 0], [0, 2, 2], [2, 2, 2], [2, 0, 2], [0, 0, 2]];
const inT = (q: V3[], p: V3) => q.some((x) => same(x, p));

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene);
  const s3 = a(3, 0.25), e3 = a(3, 0.97);
  const j = f < s3 ? -1 : Math.min(7, Math.floor(((f - s3) / (e3 - s3)) * 8));
  const e4 = f >= a(4, 0);
  const tA = ease(f, a(0, 0.15), 30) * (1 - ease(f, a(1, 0), 8));
  const ring = (i: number) => ease(f, a(4, 0.1 + 0.03 * i), 10);
  const lineOf = f < a(1, 0) ? 0 : f < a(2, 0) ? 1 : f < a(3, 0) ? 2 : f < a(4, 0) ? 3 : 4;
  return (
    <>
      <Stage>
        {lineOf === 1 && <Bars o={ease(f, a(1, 0.05), 12)} />}
        {lineOf === 0 && <CubeO o={[0, 0, 0]} k={2} color={C.ink} w={4} op={tA} prog={tA} />}
        {lineOf === 0 && <Tet q={BIG_G} color={GR} w={8} prog={tA} o={tA > 0 ? 1 : 0} />}
        {lineOf === 0 && <Tet q={BIG_P} color={VI} w={8} prog={ease(f, a(0, 0.5), 30)} o={f >= a(0, 0.5) ? 1 : 0} />}
        {lineOf === 3 && j >= 0 && <Tet q={inT(BIG_G, BIGC[j]) ? BIG_G : BIG_P} color={inT(BIG_G, BIGC[j]) ? GR : VI} w={8} />}
        {lineOf === 3 && BIGC.slice(0, Math.max(0, j + 1)).map((p, i) => <Ring key={i} p={P(p)} color={i === j ? C.red : C.muted} o={i === j ? 1 : 0.5} r={26} />)}
        {lineOf === 4 && <Tet q={BIG_G} color={GR} w={8} prog={ease(f, a(4, 0.05), 24)} />}
        {lineOf === 4 && <Tet q={BIG_P} color={VI} w={8} prog={ease(f, a(4, 0.2), 24)} />}
        {lineOf === 4 && BIGC.map((p, i) => <Ring key={i} p={P(p)} color={inT(BIG_G, p) ? GR : VI} o={ring(i)} r={26} />)}
        <Dots />
      </Stage>
      <ChoiceRow x={RX} y={120} items={CHOICES.map((c, i) => ({ label: c, start: 0, wrong: i === 0 ? a(0, 0.1) : i === 1 ? a(1, 0.1) : i === 3 ? a(2, 0.1) : i === 4 ? a(3, 0.1) : undefined }))} />
      <Card y={290} start={a(0, 0.2)} out={a(1, 0)} border={C.red}><span style={{ color: C.red, fontWeight: 900 }}>2</span> = big cube only</Card>
      <Card y={290} start={a(1, 0.2)} out={a(2, 0)} border={C.red}><span style={{ color: C.red, fontWeight: 900 }}>16</span> = little cubes only: <Tex tex="8\times 2" size={52} /></Card>
      <Card y={290} start={a(2, 0.2)} out={a(3, 0)} border={C.red}><span style={{ color: C.red, fontWeight: 900 }}>20</span> = 18 + 2 extra?</Card>
      <Card y={290} start={a(3, 0.2)} border={C.red}><span style={{ color: C.red, fontWeight: 900 }}>24</span> = <Tex tex="16+8" size={56} />, one per big corner</Card>
      {lineOf === 3 && j >= 0 && <div style={{ position: 'absolute', left: RX, top: 520, fontSize: 120, fontWeight: 900, color: C.red }}>×{j + 1}</div>}
      <Card y={500} start={a(4, 0.35)} border={C.green}>each one counted 4 times: <Tex tex="8\div 4=2" size={56} /></Card>
      <div style={{ opacity: 1 - ease(f, a(3, 0), 8) }}>
        {[1, 2, 3, 4, 5, 6, 8, 9, 12].map((n, i) => {
          const ok = n === 2 || n === 8;
          const st = a(2, 0.35 + i * 0.06);
          return (
            <div key={n} style={{ position: 'absolute', left: RX + (i % 5) * 128, top: 480 + Math.floor(i / 5) * 90, width: 112, height: 72, boxSizing: 'border-box', borderRadius: 16, background: C.card, border: `5px solid ${ok ? C.green : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, color: ok ? C.ink : C.muted, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, st, 8), opacity: ease(f, st, 8) * (ok ? 1 : 1 - 0.4 * ease(f, st + 14, 8)) }}>
              {n}
              {!ok && <div style={{ position: 'absolute', left: 8, right: 8, top: 29, height: 6, background: C.red, borderRadius: 3, opacity: ease(f, st + 14, 8) }} />}
            </div>
          );
        })}
        <Tx y={680} start={a(2, 0.85)} size={52} color={C.red}>no others</Tx>
      </div>
    </>
  );
};

const VarFig: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <Stage>
    {children}
    <Dots hide={[1, 1, 1]} />
    <Ring p={P([1, 1, 1])} color={C.muted} r={20} w={5} dash="8 7" />
  </Stage>
);

const Variant: SceneComponent = ({ scene }) => {
  const a = L(scene);
  return (
    <>
      <VarFig />
      <Card y={170} start={a(0, 0.15)}>
        <Tex tex="(1,\,1,\,1)" size={56} /> <span style={{ color: C.red, fontWeight: 900 }}>removed</span>
      </Card>
      <Card y={380} start={a(1, 0.1)} border={VI}>How many regular tetrahedra now?</Card>
    </>
  );
};

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene);
  const cubes: V3[] = ORDER;
  const out1 = 1 - ease(f, a(3, 0), 10);
  const cl = ease(f, a(1, 0.1), 12);
  const lost = ease(f, a(1, 0.55), 12);
  return (
    <>
      <VarFig>
        {f < a(1, 0) && cubes.map((o, i) => {
          const st = a(0, 0.05 + i * 0.1);
          const pl = pulse(f, st, a(0, 0.15 + i * 0.1));
          const stay = 0.4 * ease(f, st + 4, 6); // flashed cubes stay faint, so all 8 are on screen by the line's end
          return <CubeO key={i} o={o} k={1} color={VI} w={3 + 6 * pl} op={Math.max(pl, stay)} />;
        })}
        <g opacity={out1}>
          <CubeO o={[0, 0, 0]} k={1} color={C.ink} w={4} op={cl} />
          <Tet q={GREEN_TET} color={GR} w={8} prog={cl} o={cl > 0 ? 1 : 0} />
          <Tet q={PURP_TET.map((p) => p)} color={C.red} w={7} prog={cl} o={cl > 0 ? 0.9 : 0} dash="10 9" />
          <XM p={P([1, 1, 1])} o={ease(f, a(1, 0.35), 8)} s={30} />
        </g>
        <Tet q={BIG_G} color={GR} w={8} prog={ease(f, a(3, 0.05), 30)} o={f >= a(3, 0.05) ? 1 : 0} />
        <Tet q={BIG_P} color={VI} w={8} prog={ease(f, a(3, 0.2), 30)} o={f >= a(3, 0.2) ? 1 : 0} />
      </VarFig>
      <Tx y={130} start={a(0, 0.1)} size={52} out={a(3, 0)}>the center is shared by all 8 little cubes</Tx>
      <div style={{ position: 'absolute', left: RX, top: 320, fontSize: 84, fontWeight: 900, color: C.red, opacity: lost, transform: `scale(${0.8 + 0.2 * lost})`, transformOrigin: 'left center' }}>×8 lost</div>
      <Eq y={440} start={a(2, 0.35)} size={72} tex="16-8=8" />
      <Eq y={540} start={a(3, 0.6)} size={72} tex="8+2=10" />
      <Answer x={1560} y={760} value="10" start={a(3, 0.93)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene);
  const ps = mk(150, 700, 0.8);
  const pb = mk(580, 700, 0.8);
  const t1 = ease(f, a(0, 0.15), 26);
  const t2 = ease(f, a(0, 0.55), 26);
  return (
    <>
      <Stage>
        <CubeO o={[0, 0, 0]} k={1} pf={ps} color={C.ink} w={4} op={t1} prog={t1} />
        <Tet q={GREEN_TET} pf={ps} color={GR} w={7} prog={t1} o={t1 > 0 ? 1 : 0} />
        <Tet q={PURP_TET} pf={ps} color={VI} w={7} prog={ease(f, a(0, 0.3), 26)} o={f >= a(0, 0.3) ? 1 : 0} />
        <Dots pf={ps} r={9} only={cubeCorners([0, 0, 0], 1)} />
        <CubeO o={[0, 0, 0]} k={2} pf={pb} color={C.ink} w={4} op={t2} prog={t2} />
        <Tet q={BIG_G} pf={pb} color={GR} w={7} prog={t2} o={t2 > 0 ? 1 : 0} />
        <Tet q={BIG_P} pf={pb} color={VI} w={7} prog={ease(f, a(0, 0.7), 26)} o={f >= a(0, 0.7) ? 1 : 0} />
        <Dots pf={pb} r={9} only={cubeCorners([0, 0, 0], 2)} />
        <SLbl p={[272, 765]} text="little cube" o={ease(f, a(0, 0.2), 10)} />
        <SLbl p={[825, 765]} text="big cube" o={ease(f, a(0, 0.6), 10)} />
      </Stage>
      <Card y={170} start={a(1, 0.1)} border={GR}>count the cubes, <span style={{ color: GR, fontWeight: 900 }}>× 2</span></Card>
      <Card y={380} start={a(1, 0.5)} border={VI}>check every <span style={{ color: VI, fontWeight: 900 }}>edge length</span></Card>
      <SignOff start={a(2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('27 points: how many regular tetrahedra?', false),
  sol1: Sol1,
  'sol2-lengths': Sol2L,
  'sol2-cut': Sol2C,
  traps: Traps,
  variant: Variant,
  try2: makePause('Center removed: how many now?', true),
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap + the 27-dot grid with the little green tetrahedron; no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={["Think It's", <span style={{ color: C.red }}>16?</span>]}>
    <svg viewBox="500 170 740 640" style={{ width: '100%', height: '100%' }}>
      <Bars />
      <Tet q={PURP_TET} color={VI} w={9} o={0.3} />
      <Tet q={GREEN_TET} color={GR} w={15} />
      <Dots r={14} st={(p) => (GREEN_TET.some((q) => same(q, p)) ? { c: GR, r: 19 } : undefined)} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
