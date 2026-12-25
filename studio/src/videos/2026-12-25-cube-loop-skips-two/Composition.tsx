import { staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-cube-loop-skips-two';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const PUR = C.violet;
const GRN = C.primary;
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const BLU = C.blue;
const LOOP = '#f57c1f'; // the one highlight color for a loop
const NEU = '#5b6b8c';
const EDGE = '#b3bbcd';
const FACE = 'rgba(245,159,10,0.30)';
const PALE = 'rgba(138,145,160,0.16)';

const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- small building blocks ----------
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; center?: boolean; color?: string }> = ({ x, y, tex, start, size = 72, center = true, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', opacity: ease(f, start, 8), fontWeight: 800 }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, color, size = 56, center = true, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, weight = 800, center = true, w, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center && w ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string; glow?: number }> = ({ x, y, w, h, start, color = RED, glow = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: glow > 0 ? `0 0 ${40 * glow}px ${10 * glow}px ${color}55` : '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Tick: React.FC<{ x: number; y: number; start: number; children: React.ReactNode; color?: string; size?: number }> = ({ x, y, start, children, color = OK, size = 56 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, opacity: ease(f, start, 8) }}>
      <svg width={64} height={64} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={color} /><path d="M14 28 L24 38 L41 17" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {children}
    </div>
  );
};

const Bad: React.FC<{ x: number; y: number; start: number; children: React.ReactNode; size?: number }> = ({ x, y, start, children, size = 56 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color: RED, opacity: ease(f, start, 8) }}>
      <div style={{ width: 64, height: 64, borderRadius: '50%', background: RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40 }}>✕</div>
      {children}
    </div>
  );
};

// ---------- the cube ----------
const CODE: Record<string, [number, number, number]> = {
  A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0], E: [0, 0, 1], F: [1, 0, 1], G: [1, 1, 1], H: [0, 1, 1],
};
const CORNERS = Object.keys(CODE);
const BASE: Record<string, [number, number]> = Object.fromEntries(
  CORNERS.map((k) => { const [x, y, z] = CODE[k]; return [k, [180 + 400 * (x + 0.42 * y), 720 - 400 * (z + 0.3 * y)]]; }),
);
const COLOR_OF: Record<string, string> = Object.fromEntries(CORNERS.map((k) => [k, (CODE[k][0] + CODE[k][1] + CODE[k][2]) % 2 === 0 ? PUR : GRN]));
const ek = (a: string, b: string) => (a < b ? a + b : b + a);
const nb = (a: string, b: string) => CODE[a].filter((v, i) => v !== CODE[b][i]).length === 1;
const EDGES: string[] = [];
CORNERS.forEach((a) => CORNERS.forEach((b) => { if (a < b && nb(a, b)) EDGES.push(a + b); }));
const HIDDEN = new Set(['AD', 'CD', 'DH']);
const FACES: Record<string, string[]> = { front: ['A', 'B', 'F', 'E'], right: ['B', 'C', 'G', 'F'], top: ['E', 'F', 'G', 'H'], back: ['C', 'D', 'H', 'G'], left: ['D', 'A', 'E', 'H'], bottom: ['A', 'B', 'C', 'D'] };
const comp = (c: string) => CORNERS.find((k) => CODE[k].every((v, i) => v !== CODE[c][i]))!;
const antiEdge = (e: string) => ek(comp(e[0]), comp(e[1]));

// the unique 6-corner loop that skips u and v (a Hamiltonian cycle of the rest), or null
const loopFor = (u: string, v: string): string[] | null => {
  const rest = CORNERS.filter((c) => c !== u && c !== v);
  const go = (path: string[]): string[] | null => {
    if (path.length === 6) return nb(path[5], path[0]) ? path : null;
    for (const c of rest) if (!path.includes(c) && nb(path[path.length - 1], c)) { const r = go([...path, c]); if (r) return r; }
    return null;
  };
  return go([rest[0]]);
};
const BOOK = ['A', 'B', 'F', 'G', 'H', 'E'];
const ZIG = ['A', 'B', 'C', 'G', 'H', 'E'];
const OPP: [string, string][] = [['A', 'G'], ['B', 'H'], ['C', 'E'], ['D', 'F']];
// the 12 edges, skipped-edge order (CD first)
const ORDER = ['CD', 'BC', 'AB', 'AD', 'AE', 'BF', 'CG', 'DH', 'EF', 'FG', 'GH', 'EH'];
const pairOf = (s: string): [string, string] => [s[0], s[1]];

type Path = { seq: string[]; p: number; color?: string; w?: number; op?: number }; // p = edges drawn (float), seq closes back to start

type CubeProps = {
  tx?: number; ty?: number; sc?: number;
  colors?: boolean; // color corners purple/green
  skip?: string[]; // hollow + cross
  edges?: Record<string, { color: string; w: number }>;
  faded?: string[]; // edge keys faded
  faces?: Record<string, string>; // face name -> fill
  paths?: Path[];
  rings?: Record<string, string>;
  dot?: { c: string; d: string; p: number } | null; // dot moving from corner c to d
  r?: number;
  op?: number;
  dashed?: [string, string][]; // dashed grey lines between corner pairs (not cube edges)
  pulse?: Record<string, number>; // corner -> 0..1 extra ring
  vis?: string[]; // corners hidden unless in this list (undefined = all)
};

const Cube: React.FC<CubeProps> = ({ tx = 0, ty = 0, sc = 1, colors = false, skip = [], edges = {}, faded = [], faces = {}, paths = [], rings = {}, dot = null, r = 20, op = 1, dashed = [], pulse = {} }) => {
  const P = (c: string): [number, number] => [tx + BASE[c][0] * sc, ty + BASE[c][1] * sc];
  const dash = (k: string) => (HIDDEN.has(k) ? `${14 * sc} ${14 * sc}` : undefined);
  const rr = r * sc;
  const dp = dot ? (() => { const A = P(dot.c), B = P(dot.d); return [A[0] + (B[0] - A[0]) * dot.p, A[1] + (B[1] - A[1]) * dot.p]; })() : null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: op }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {Object.entries(faces).map(([n, fill]) => (
          <polygon key={n} points={FACES[n].map((c) => P(c).join(',')).join(' ')} fill={fill} />
        ))}
        {EDGES.map((k) => {
          const A = P(k[0]), B = P(k[1]);
          return <line key={k} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={EDGE} strokeWidth={7 * sc} strokeLinecap="round" strokeDasharray={dash(k)} opacity={faded.includes(k) ? 0.28 : 1} />;
        })}
        {EDGES.map((k) => {
          const e = edges[k];
          if (!e) return null;
          const A = P(k[0]), B = P(k[1]);
          return <line key={`h${k}`} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={e.color} strokeWidth={e.w * sc} strokeLinecap="round" strokeDasharray={dash(k)} />;
        })}
        {paths.map((pa, pi) => pa.seq.map((c, i) => {
          const d = pa.seq[(i + 1) % pa.seq.length];
          const q = Math.max(0, Math.min(1, pa.p - i));
          if (q <= 0) return null;
          const A = P(c), B = P(d);
          const k = ek(c, d);
          return <line key={`${pi}-${i}`} x1={A[0]} y1={A[1]} x2={A[0] + (B[0] - A[0]) * q} y2={A[1] + (B[1] - A[1]) * q} stroke={pa.color ?? LOOP} strokeWidth={(pa.w ?? 16) * sc} strokeLinecap="round" strokeDasharray={dash(k)} opacity={pa.op ?? 1} />;
        }))}
        {dashed.map(([a, b]) => {
          const A = P(a), B = P(b);
          return <line key={a + b} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke="#8a91a0" strokeWidth={7 * sc} strokeLinecap="round" strokeDasharray={`${16 * sc} ${14 * sc}`} />;
        })}
        {CORNERS.map((c) => {
          const [x, y] = P(c);
          const hollow = skip.includes(c);
          const col = colors ? COLOR_OF[c] : NEU;
          return (
            <g key={c}>
              {rings[c] && <circle cx={x} cy={y} r={rr + 14 * sc} fill="none" stroke={rings[c]} strokeWidth={8 * sc} />}
              {pulse[c] > 0 && <circle cx={x} cy={y} r={rr + (10 + 22 * pulse[c]) * sc} fill="none" stroke={BLU} strokeWidth={6 * sc} opacity={1 - pulse[c]} />}
              <circle cx={x} cy={y} r={rr} fill={hollow ? '#fff' : col} stroke={hollow ? col : '#fff'} strokeWidth={hollow ? 6 * sc : 4 * sc} />
              {hollow && <text x={x} y={y + 1} fontSize={rr * 1.5} fontWeight={900} fill="#8a91a0" textAnchor="middle" dominantBaseline="middle">✕</text>}
            </g>
          );
        })}
        {dp && <circle cx={dp[0]} cy={dp[1]} r={rr * 0.62} fill="#fff" stroke="#333" strokeWidth={5 * sc} />}
      </svg>
    </div>
  );
};

// where to place the cube so its bbox center lands on (cx, cy) at scale s
const place = (cx: number, cy: number, s: number) => ({ tx: cx - 464 * s, ty: cy - 460 * s, sc: s });

// walk a dot along `seq` (open path), segment i starts at times[i], lasts hop frames
const walkDot = (f: number, seq: string[], times: number[], hop = 16) => {
  if (f < times[0]) return null;
  let i = 0;
  times.forEach((t, k) => { if (f >= t && k < seq.length - 1) i = k; });
  return { c: seq[i], d: seq[i + 1], p: ease(f, times[i], hop) };
};
const evenly = (t0: number, dt: number, n: number) => Array.from({ length: n }, (_, i) => t0 + i * dt);
// edges drawn so far for a walk (float count)
const walkProg = (f: number, times: number[], hop = 16) => times.reduce((a, t) => a + ease(f, t, hop), 0);

// ---------- question card ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; children: React.ReactNode }> = ({ x = 60, y = 170, w, sz, start = 0, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, opacity: ease(f, start, 8) }}>
      {children}
    </div>
  );
};
const CHOICES: [string, string][] = [['A', '4'], ['B', '8'], ['C', '12'], ['D', '16'], ['E', '24']];
const ChoiceRow: React.FC<{ cx: number; y: number; size: number; pulses?: number[]; start?: number }> = ({ cx, y, size, pulses = [], start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: cx, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', opacity: ease(f, start, 6), transform: 'translateX(-50%)' }}>
      {CHOICES.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 30)));
        return (
          <div key={l} style={{ background: C.card, border: `4px solid ${p > 0.05 ? PUR : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: PUR, marginRight: 10 }}>{l}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const QTEXT = 'A loop on a cube is a path along 6 of its 12 edges that visits 6 different corners and ends where it started. Loops that use the same 6 edges count as the same loop. How many loops are there?';

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const flash = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - at(scene, 0, 0.3)) / 26)));
  const draw = ease(f, at(scene, 0, 0.62), 60) * 6;
  const m = ease(f, L1, 24);
  const tx = 403 + (0 - 403) * m, ty = -90 + (0 + 90) * m, sc = 1.2 + (1 - 1.2) * m;
  const edges = flash > 0.02 ? Object.fromEntries(EDGES.map((k) => [k, { color: LOOP, w: 5 + 11 * flash }])) : {};
  return (
    <>
      <Cube tx={tx} ty={ty} sc={sc} edges={edges} paths={[{ seq: BOOK, p: draw }]} />
      <Card x={900} y={250} w={400} h={360} start={L1} color={BLU} />
      <Card x={1460} y={250} w={400} h={360} start={L1 + 6} color={LOOP} />
      <Label x={1100} y={290} start={L1 + 4} size={62} color={BLU} weight={900} w={360}>edges</Label>
      <Label x={1660} y={290} start={L1 + 10} size={62} color={LOOP} weight={900} w={360}>loops</Label>
      <Label x={1100} y={420} start={at(scene, 1, 0.45)} size={150} color={BLU} weight={900}>?</Label>
      <Label x={1660} y={420} start={at(scene, 1, 0.6)} size={150} color={LOOP} weight={900}>?</Label>
      <Label x={1380} y={380} start={at(scene, 1, 0.3)} size={120} color={C.muted} weight={900}>?</Label>
      <Chip x={1380} y={680} start={at(scene, 1, 0.8)} color={RED} size={60}>Guess!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulses = [0, 1, 2, 3, 4].map((i) => at(scene, 3, 0.7) + i * 9);
  const times = evenly(at(scene, 2, 0.35), 12, 6);
  const seq = [...BOOK, BOOK[0]];
  const dot = walkDot(f, seq, times, 11);
  const prog = walkProg(f, times, 11);
  return (
    <>
      <Cube paths={[{ seq: BOOK, p: Math.min(prog, 6), w: 12 }]} dot={dot} />
      <QCard x={915} y={170} w={930} sz={48} start={0}>
        A loop on a cube is a path along <Mark on={at(scene, 1, 0.45)}>6 of its 12 edges</Mark> that visits <Mark on={at(scene, 2, 0.15)}>6 different corners</Mark> and ends where it started. Loops that use the same 6 edges <Mark on={at(scene, 3, 0.3)}>count as the same loop</Mark>. <Mark on={at(scene, 3, 0.7)}>How many loops</Mark> are there?
      </QCard>
      <ChoiceRow cx={1380} y={700} size={52} start={0} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const a1 = at(scene, 0, 0.18), a2 = at(scene, 0, 0.55);
  const fwd = [...BOOK, 'A'];
  const bwd = ['G', 'F', 'B', 'A', 'E', 'H', 'G'];
  const d1 = walkDot(f, fwd, evenly(a1, 9, 6), 9);
  const d2 = f >= a2 ? walkDot(f, bwd, evenly(a2, 9, 6), 9) : null;
  const dot = f >= a2 ? d2 : d1;
  const bars = Array.from({ length: 6 }, (_, i) => i);
  return (
    <>
      <Cube paths={[{ seq: BOOK, p: 6, w: 12 }]} dot={f < L1 ? dot : null} />
      <Win from={0} to={L1}>
        <Chip x={1100} y={250} start={a1} color={PUR} size={50} soft>start here, go this way</Chip>
        <Label x={1380} y={380} start={at(scene, 0, 0.45)} size={110} color={C.muted} weight={900}>=</Label>
        <Chip x={1620} y={500} start={a2} color={PUR} size={50} soft>start there, go back</Chip>
        <Chip x={1380} y={700} start={at(scene, 0, 0.82)} color={OK} size={64}>same loop</Chip>
      </Win>
      <Win from={L1}>
        {bars.map((i) => (
          <div key={i} style={{ position: 'absolute', left: 920 + i * 150, top: 300 - 60 * ease(f, L1 + 4 + i * 5, 14), width: 110, height: 28, borderRadius: 14, background: LOOP, opacity: ease(f, L1 + i * 5, 8) }} />
        ))}
        <Label x={1350} y={420} start={at(scene, 1, 0.55)} size={80} color={C.ink} weight={900}>{'6 edges → 1 loop'}</Label>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1200} sz={48}>{QTEXT}</QCard>
    <ChoiceRow cx={660} y={500} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Skip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const a = at(scene, 0, 0.3), b = at(scene, 0, 0.5), c = at(scene, 0, 0.7);
  const out = 1 - ease(f, at(scene, 0, 0.92), 10);
  const loops: [string[], number][] = [[BOOK, a], [ZIG, b], [['A', 'D', 'H', 'G', 'F', 'B'], c]];
  const early = f < L1;
  const pulse = (t: number) => Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / 30))));
  return (
    <>
      {early ? (
        <Cube paths={loops.map(([seq, t], i) => ({ seq, p: ease(f, t, 22) * 6, w: 12, op: out * 0.75 + 0 * i }))} />
      ) : (
        <Cube paths={[{ seq: BOOK, p: 6 }]} skip={['C', 'D']} faded={['BC', 'CG', 'CD', 'AD', 'DH']}
          pulse={{ C: pulse(at(scene, 1, 0.7)), D: pulse(at(scene, 1, 0.7)) }} />
      )}
      <Eq x={1380} y={280} tex={T`8 - 6 = 2`} start={at(scene, 1, 0.3)} size={110} />
      <Label x={1380} y={470} start={at(scene, 1, 0.55)} size={64} color={BLU} weight={900}>skipped corners</Label>
      <Label x={1380} y={560} start={at(scene, 1, 0.75)} size={150} color={BLU} weight={900}>? ?</Label>
    </>
  );
};

const STRIP = ['A', 'B', 'F', 'G', 'H', 'E'];
const StripChip: React.FC<{ i: number; start: number; x?: number; y?: number; d?: number }> = ({ i, start, x = 940, y = 250, d = 120 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const col = COLOR_OF[STRIP[i]];
  return <div style={{ position: 'absolute', left: x + i * (d + 18), top: y, width: d, height: d, borderRadius: '50%', background: col, border: '5px solid #fff', boxShadow: '0 4px 14px rgba(30,40,80,0.15)', transform: `scale(${pop(f, start)})` }} />;
};

const Color: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const colored = f >= L(0, 0.2);
  const blinkT = L(0, 0.55);
  const k = f >= blinkT ? Math.floor((f - blinkT) / 5) : -1;
  const blink = k >= 0 && k < 12 ? { [EDGES[k]]: { color: '#333', w: 14 } } : {};
  const seq = ['A', 'B', 'F', 'G'];
  const wt = evenly(L(1, 0.12), Math.round(scene.lines[1].frames * 0.22), 3);
  const dot = f >= L(1) && f < L(2) ? walkDot(f, seq, wt, 12) : null;
  const prog = walkProg(f, wt, 12);
  const showPath = f >= L(1) && f < L(2);
  const chipT = [L(1, 0.1), L(1, 0.3), L(1, 0.55), L(1, 0.8), L(2, 0.35), L(2, 0.5)];
  return (
    <>
      <Cube colors={colored} edges={f < L(1) ? blink : {}} paths={showPath ? [{ seq: ['A', 'B', 'F', 'G'], p: prog, w: 12 }] : []} dot={dot} skip={[]} />
      <Win from={L(0, 0.55)} to={L(1)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <circle cx={1230} cy={400} r={60} fill={PUR} /><circle cx={1530} cy={400} r={60} fill={GRN} />
          <line x1={1300} y1={400} x2={1460} y2={400} stroke="#333" strokeWidth={14} strokeLinecap="round" />
        </svg>
        <Label x={1380} y={500} start={L(0, 0.6)} size={60} color={C.ink} weight={900}>every edge joins two colors</Label>
      </Win>
      {STRIP.map((_, i) => <StripChip key={i} i={i} start={chipT[i]} />)}
      <Win from={L(2, 0.6)}>
        <Eq x={1280} y={420} tex={T`3 \text{ purple} + 3 \text{ green}`} start={L(2, 0.65)} size={64} />
      </Win>
      <Win from={L(3)}>
        <Eq x={1060} y={520} tex={T`4 - 3 = 1`} start={L(3, 0.35)} size={90} color={PUR} />
        <Eq x={1610} y={520} tex={T`4 - 3 = 1`} start={L(3, 0.62)} size={90} color={GRN} />
        <Label x={1060} y={640} start={L(3, 0.35)} size={52} color={PUR} weight={900}>purple skipped</Label>
        <Label x={1610} y={640} start={L(3, 0.62)} size={52} color={GRN} weight={900}>green skipped</Label>
      </Win>
    </>
  );
};

const Across: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const second = f >= L(1);
  const a = ['AB', 'AD', 'AE', 'BF', 'EF', 'FG'];
  const pulse = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - L(1, 0.55)) / 30))));
  return (
    <>
      {!second ? (
        <Cube colors dashed={[['A', 'F']]} rings={f >= L(0, 0.15) ? { A: PUR, F: PUR } : {}} />
      ) : (
        <Cube colors skip={['A', 'F']} faded={a} rings={f >= L(1, 0.5) ? { B: RED } : {}} pulse={{ B: pulse }} edges={{ BC: { color: LOOP, w: 14 } }} />
      )}
      <Win from={0} to={L(1)}>
        <Label x={1380} y={300} start={L(0, 0.25)} size={64} color={PUR} weight={900}>both purple</Label>
        <Bad x={1380} y={430} start={L(0, 0.6)}>same color: not a pair</Bad>
      </Win>
      <Win from={L(1)}>
        <Label x={1380} y={300} start={L(1, 0.15)} size={60} color={C.ink} weight={900}>skip these two</Label>
        <Bad x={1380} y={420} start={L(1, 0.6)} size={60}>dead end</Bad>
        <Label x={1380} y={530} start={L(1, 0.7)} size={52} color={C.muted} weight={800}>one neighbor left</Label>
      </Win>
    </>
  );
};

const SMALL = (c: string) => place(c === 'L' ? 1120 : 1640, 440, 0.42);
const Pairs: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const second = f >= L(1);
  const nbrs = ['B', 'E', 'G'];
  const glow = nbrs.map((_, i) => ({ k: ek('F', nbrs[i]), t: L(0, 0.3 + 0.1 * i) }));
  const edges = Object.fromEntries(glow.filter((g) => f >= g.t).map((g) => [g.k, { color: PUR, w: 14 }]));
  const s1 = SMALL('L'), s2 = SMALL('R');
  return (
    <>
      <Cube colors rings={{ F: PUR }} edges={edges} dashed={f >= L(0, 0.72) ? [['F', 'D']] : []} op={second ? 0.25 : 1} />
      <Win from={L(0, 0.3)} to={L(1)}>
        <Label x={1380} y={300} start={L(0, 0.35)} size={60} color={GRN} weight={900}>3 green neighbors</Label>
        <Label x={1380} y={430} start={L(0, 0.78)} size={60} color={GRN} weight={900}>the 4th green: opposite</Label>
      </Win>
      <Win from={L(1)}>
        <Card x={880} y={190} w={480} h={440} start={L(1, 0.1)} color={BLU} />
        <Card x={1400} y={190} w={480} h={440} start={L(1, 0.4)} color={BLU} />
        <Label x={1120} y={215} start={L(1, 0.15)} size={48} color={BLU} weight={900} w={440}>ends of an edge</Label>
        <Label x={1640} y={215} start={L(1, 0.45)} size={48} color={BLU} weight={900} w={440}>opposite corners</Label>
        <Cube {...s1} colors skip={['C', 'D']} faded={['BC', 'CG', 'CD', 'AD', 'DH']} />
        <Cube {...s2} colors skip={['D', 'F']} dashed={[['D', 'F']]} faded={['AD', 'CD', 'DH', 'BF', 'EF', 'FG']} />
      </Win>
    </>
  );
};

const BOOKSKIP = { skip: ['C', 'D'], faded: ['BC', 'CG', 'CD', 'AD', 'DH'] };
const EdgeCase: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const stage = f < L(1) ? 0 : f < L(2) ? 1 : f < L(3) ? 2 : f < L(4) ? 3 : 4;
  const base = { colors: true, ...BOOKSKIP };
  const four = ['A', 'B', 'G', 'H'];
  const ringT = four.map((_, i) => L(2, 0.1 + 0.2 * i));
  const rings = Object.fromEntries(four.filter((_, i) => f >= ringT[i]).map((c) => [c, BLU]));
  const orange: Record<string, { color: string; w: number }> = {};
  four.forEach((c, i) => { if (f >= ringT[i] + 8) EDGES.filter((k) => k.includes(c) && ['AB', 'AE', 'BF', 'FG', 'GH', 'EH'].includes(k)).forEach((k) => { orange[k] = { color: LOOP, w: 16 }; }); });
  // slide
  const s0 = L(4, 0.1), span = Math.round(scene.lines[4].frames * 0.72);
  const idx = Math.max(0, Math.min(11, Math.floor(((f - s0) / span) * 12)));
  const sk = pairOf(ORDER[idx]);
  const lp = loopFor(sk[0], sk[1]) ?? BOOK;
  const faces: Record<string, string> = stage === 1 ? { front: FACE, top: FACE } : {};
  return (
    <>
      {stage < 4 ? (
        <Cube {...base} faces={faces} edges={stage === 1 ? { EF: { color: BLU, w: 16 } } : stage >= 2 ? orange : {}} rings={stage === 2 ? rings : {}} paths={stage === 3 ? [{ seq: BOOK, p: 6 }] : []} />
      ) : (
        <Cube colors skip={sk} faded={EDGES.filter((k) => sk.includes(k[0]) || sk.includes(k[1]))} paths={[{ seq: lp, p: 6 }]} />
      )}
      <Win from={0} to={L(1)}>
        <Label x={1380} y={320} start={L(0, 0.35)} size={60} weight={900} w={960}>skip the two ends of an edge</Label>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Label x={1380} y={320} start={L(1, 0.4)} size={60} color={BLU} weight={900} w={960}>two faces that share an edge</Label>
        <Label x={1380} y={440} start={L(1, 0.6)} size={56} color={C.muted} weight={900}>like an open book</Label>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Label x={1380} y={320} start={L(2, 0.1)} size={60} color={BLU} weight={900} w={800}>2 neighbors left at each</Label>
        <Label x={1380} y={470} start={L(2, 0.7)} size={56} color={LOOP} weight={900} w={800}>use both edges</Label>
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Label x={1380} y={320} start={L(3, 0.2)} size={64} color={LOOP} weight={900} w={800}>that is the whole loop</Label>
        <Label x={1380} y={450} start={L(3, 0.5)} size={52} color={C.muted} weight={900} w={800}>the spine edge stays out</Label>
      </Win>
      <Win from={L(4)}>
        <Label x={1380} y={250} start={L(4, 0.05)} size={56} color={BLU} weight={900} w={800}>slide the skipped edge</Label>
        <Chip x={1380} y={400} start={s0} color={LOOP} size={90} soft>{`${f >= s0 ? idx + 1 : 0} loops`}</Chip>
      </Win>
    </>
  );
};

const OppCase: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const fadeE = ['AD', 'BF', 'CD', 'FG', 'DH', 'EF'];
  const sk = ['D', 'F'];
  const draw = ease(f, L(2, 0.25), Math.round(scene.lines[2].frames * 0.5)) * 6;
  const s0 = L(3, 0.28), step = Math.round(scene.lines[3].frames * 0.15);
  const idx = f >= s0 ? Math.min(3, Math.floor((f - s0) / step)) : -1;
  const ppulse: Record<string, number> = {};
  ['A', 'B', 'C', 'G', 'H', 'E'].forEach((c, i) => { const t = L(1, 0.15 + 0.12 * i); if (f >= t && f < L(2)) ppulse[c] = Math.min(1, (f - t) / 20); });
  return (
    <>
      {f < L(3) ? (
        <Cube colors skip={sk} dashed={[['D', 'F']]} faded={f >= L(1) ? fadeE : []} paths={f >= L(2) ? [{ seq: ZIG, p: draw }] : []} pulse={ppulse} />
      ) : (
        <Cube colors skip={OPP[Math.max(0, idx)]} faded={EDGES.filter((k) => OPP[Math.max(0, idx)].some((c) => k.includes(c)))} paths={[{ seq: loopFor(...OPP[Math.max(0, idx)]) ?? ZIG, p: 6 }]} />
      )}
      <Win from={0} to={L(1)}>
        <Label x={1380} y={320} start={L(0, 0.3)} size={64} weight={900} w={800}>skip two opposite corners</Label>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Label x={1380} y={320} start={L(1, 0.2)} size={60} color={BLU} weight={900} w={800}>each corner touches one skipped corner</Label>
        <Label x={1380} y={540} start={L(1, 0.7)} size={60} color={LOOP} weight={900} w={800}>2 neighbors left: no choice</Label>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Label x={1380} y={320} start={L(2, 0.3)} size={64} color={LOOP} weight={900} w={800}>one zigzag loop</Label>
      </Win>
      <Win from={L(3)}>
        <Label x={1380} y={230} start={L(3, 0.1)} size={56} color={BLU} weight={900} w={800}>4 pairs of opposite corners</Label>
        {OPP.map((_, i) => (
          <Chip key={i} x={1130 + i * 150} y={400} start={s0 + i * step} color={LOOP} size={56} soft>{i + 1}</Chip>
        ))}
        {idx >= 3 && <Chip x={1380} y={560} start={s0 + 3 * step + 6} color={OK} size={80}>4 loops</Chip>}
      </Win>
    </>
  );
};

const CASE_CARD = (cx: number, start: number, title: string, children: React.ReactNode) => (
  <>
    <Card x={cx - 300} y={170} w={600} h={520} start={start} color={BLU} />
    <Label x={cx} y={190} start={start + 4} size={52} color={BLU} weight={900}>{title}</Label>
    {children}
  </>
);
const SolAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const a = place(480, 450, 0.55), b = place(1180, 450, 0.55);
  const third = f >= L(2);
  return (
    <>
      <Win from={0} to={L(2)}>
        {CASE_CARD(480, L(0, 0.1), 'ends of an edge', <Cube {...a} colors skip={['C', 'D']} faded={BOOKSKIP.faded} paths={[{ seq: BOOK, p: 6 }]} />)}
        {CASE_CARD(1180, L(0, 0.3), 'opposite corners', <Cube {...b} colors skip={['D', 'F']} faded={['AD', 'CD', 'DH', 'BF', 'EF', 'FG']} paths={[{ seq: ZIG, p: 6 }]} />)}
        <Label x={480} y={612} start={L(0, 0.55)} size={50} color={C.ink} weight={900}>12 pairs, 1 loop each</Label>
        <Label x={1180} y={612} start={L(0, 0.75)} size={50} color={C.ink} weight={900}>4 pairs, 1 loop each</Label>
        <Eq x={880} y={730} tex={T`12 + 4 = 16`} start={L(1, 0.35)} size={96} color={OK} />
      </Win>
      <Answer x={1720} y={420} value="D" start={lineEnd(scene, 1)} chime={CHIME} />
      <Confetti x={1720} y={420} start={lineEnd(scene, 1)} seed={7} />
      {third && (
        <>
          <Card x={100} y={230} w={560} h={380} start={L(2)} color={LOOP} />
          <Card x={880} y={230} w={560} h={380} start={L(2, 0.1)} color={BLU} />
          <Label x={380} y={260} start={L(2, 0.1)} size={64} color={LOOP} weight={900}>loops</Label>
          <Label x={1160} y={260} start={L(2, 0.2)} size={64} color={BLU} weight={900}>edges</Label>
          <Label x={380} y={370} start={L(2, 0.25)} size={170} color={LOOP} weight={900}>16</Label>
          <Label x={1160} y={370} start={L(2, 0.4)} size={170} color={BLU} weight={900}>12</Label>
          <Label x={770} y={350} start={L(2, 0.6)} size={120} color={OK} weight={900}>&gt;</Label>
          <Eq x={770} y={680} tex={T`16 > 12`} start={L(2, 0.7)} size={96} color={OK} />
        </>
      )}
    </>
  );
};

// ---------- solution 2 ----------
const Cut: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const face = { front: FACE, top: FACE, right: PALE, back: PALE, left: PALE, bottom: PALE };
  return (
    <>
      <Cube faces={f >= L(0, 0.35) ? face : {}} paths={[{ seq: BOOK, p: 6 }]} />
      <Win from={L(0, 0.4)} to={L(1)}>
        <Chip x={1380} y={300} start={L(0, 0.45)} color={AMB} size={80}>2 | 4</Chip>
        <Label x={1380} y={430} start={L(0, 0.6)} size={52} color={C.muted} weight={900}>two regions</Label>
      </Win>
      <Win from={L(1)}>
        {['1 | 5', '2 | 4', '3 | 3'].map((t, i) => (
          <Chip key={t} x={1130 + i * 250} y={260} start={L(1, 0.18 + 0.2 * i)} color={AMB} size={64} soft>{t}</Chip>
        ))}
        <Label x={1380} y={390} start={L(1, 0.35)} size={50} color={C.muted} weight={900}>at most 3 faces</Label>
        <Label x={1380} y={470} start={L(1, 0.7)} size={48} color={C.muted} weight={800}>3 | 3 is a tie: either side</Label>
      </Win>
      <Win from={L(2)}>
        <Eq x={1380} y={620} tex={T`\text{edges around the paint} = 6`} start={L(2, 0.35)} size={60} color={LOOP} />
      </Win>
    </>
  );
};

const FaceShape: React.FC<{ x: number; y: number; w?: number; color: string }> = ({ x, y, w = 190, color }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: w, background: color, border: `6px solid ${LOOP}`, boxSizing: 'border-box', borderRadius: 6 }} />
);

const Two: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const ns = [L(0, 0.35), L(0, 0.5), L(0, 0.65), L(0, 0.8)];
  const close = ease(f, L(1, 0.65), 25);
  const s0 = L(3, 0.25), span = Math.round(scene.lines[3].frames * 0.6);
  const idx = Math.max(0, Math.min(11, Math.floor(((f - s0) / span) * 12)));
  const spine = ORDER[idx];
  const anti = antiEdge(spine);
  const fc = Object.keys(FACES).filter((n) => FACES[n].includes(spine[0]) && FACES[n].includes(spine[1]));
  const lp = loopFor(anti[0], anti[1]) ?? BOOK;
  const labelPos: [number, number][] = [[380, 760], [640, 520], [380, 250], [110, 520]];
  return (
    <>
      <Win from={0} to={L(3)}>
        <Cube
          faces={f < L(1) ? { front: FACE } : { front: FACE, top: FACE }}
          paths={f >= L(2) ? [{ seq: BOOK, p: ease(f, L(2, 0.5), 40) * 6 }] : []}
          edges={f >= L(0) && f < L(1) ? Object.fromEntries(['AB', 'BF', 'EF', 'AE'].filter((_, i) => f >= ns[i]).map((k) => [k, { color: LOOP, w: 14 }])) : f >= L(1) ? { EF: { color: BLU, w: 18 } } : {}}
        />
      </Win>
      <Win from={0} to={L(1)}>
        {labelPos.map(([x, y], i) => <Label key={i} x={x} y={y} start={ns[i]} size={64} color={LOOP} weight={900}>{i + 1}</Label>)}
        <Bad x={1380} y={380} start={L(0, 0.85)} size={72}>4 sides: too short</Bad>
      </Win>
      <Win from={L(1)} to={L(3)}>
        <FaceShape x={980} y={480} color={FACE} />
        <FaceShape x={980} y={290 - (1 - close) * 60} color={FACE} />
        <div style={{ position: 'absolute', left: 980, top: 473, width: 190, height: 14, borderRadius: 7, background: BLU, opacity: ease(f, L(1, 0.65) + 22, 8) }} />
        <Label x={1075} y={680} start={L(1, 0.15)} size={48} color={C.muted} weight={900}>front</Label>
        <Label x={1075} y={225 - (1 - close) * 60} start={L(1, 0.15)} size={48} color={C.muted} weight={900}>top</Label>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Eq x={1560} y={330} tex={T`4 + 4 = 8`} start={L(1, 0.25)} size={84} />
        <Chip x={1540} y={500} start={L(1, 0.6)} color={BLU} size={44}>shared edge: counted twice</Chip>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Eq x={1560} y={300} tex={T`8 - 2 = 6`} start={L(2, 0.2)} size={110} color={OK} />
        <Tick x={1560} y={440} start={L(2, 0.4)}>works</Tick>
      </Win>
      <Win from={L(3)}>
        <Cube colors={false} faces={Object.fromEntries(fc.map((n) => [n, FACE]))} edges={{ [spine]: { color: BLU, w: 18 } }} paths={[{ seq: lp, p: 6 }]} />
        <Chip x={1380} y={330} start={s0} color={LOOP} size={90} soft>{`${f >= s0 ? idx + 1 : 0} loops`}</Chip>
        <Label x={1380} y={510} start={L(3, 0.3)} size={50} color={C.muted} weight={900}>one loop per shared edge</Label>
        <Label x={1380} y={620} start={L(3, 0.7)} size={48} color={C.muted} weight={800} w={800}>opposite faces don’t touch: two regions, not one</Label>
      </Win>
    </>
  );
};

const Three: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const st = f < L(1) ? 0 : f < L(2) ? 1 : f < L(3) ? 2 : f < L(4) ? 3 : 4;
  const row = { front: FACE, top: FACE, back: FACE };
  const around = { front: FACE, right: FACE, top: FACE };
  const other = { back: 'rgba(123,97,255,0.28)', left: 'rgba(123,97,255,0.28)', bottom: 'rgba(123,97,255,0.28)' };
  const faces = st === 0 ? row : st === 1 ? around : st === 2 ? (f >= L(2, 0.45) ? other : around) : st === 3 ? around : around;
  const edges: Record<string, { color: string; w: number }> = st === 0 ? { EF: { color: BLU, w: 18 }, GH: { color: BLU, w: 18 } } : st === 1 ? { BF: { color: BLU, w: 18 }, EF: { color: BLU, w: 18 }, FG: { color: BLU, w: 18 } } : {};
  const drawn = st === 0 ? [] : [{ seq: ZIG, p: st === 1 ? ease(f, L(1, 0.6), 40) * 6 : 6 }];
  return (
    <>
      <Cube faces={faces} edges={edges} paths={drawn} rings={st !== 2 ? {} : f >= L(2, 0.45) ? { D: PUR } : { F: AMB }} dashed={st === 2 && f >= L(2, 0.45) ? [['D', 'F']] : []} />
      <Win from={0} to={L(1)}>
        <Label x={1380} y={250} start={L(0, 0.15)} size={56} color={C.muted} weight={900}>3 faces in a row</Label>
        <Eq x={1380} y={380} tex={T`12 - 4 = 8`} start={L(0, 0.6)} size={100} color={RED} />
        <Bad x={1380} y={540} start={L(0, 0.85)}>too long</Bad>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Label x={1380} y={250} start={L(1, 0.1)} size={56} color={C.muted} weight={900}>3 faces around a corner</Label>
        <Eq x={1380} y={380} tex={T`12 - 6 = 6`} start={L(1, 0.5)} size={100} color={OK} />
        <Tick x={1380} y={540} start={L(1, 0.8)}>works</Tick>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Label x={1380} y={230} start={L(2, 0.05)} size={80} color={AMB} weight={900}>8 corners</Label>
        <Label x={1380} y={380} start={L(2, 0.35)} size={56} color={C.muted} weight={900}>keep the loop, paint the other side</Label>
        <Label x={1380} y={500} start={L(2, 0.55)} size={64} color={PUR} weight={900}>same loop</Label>
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Eq x={1380} y={280} tex={T`8 \div 2 = 4`} start={L(3, 0.35)} size={100} />
        <Eq x={1380} y={450} tex={T`12 + 4 = 16`} start={L(3, 0.75)} size={100} color={OK} />
      </Win>
      <Win from={L(4)}>
        <Chip x={1380} y={290} start={L(4, 0.15)} color={PUR} size={52} soft>{'visits corners → colors'}</Chip>
        <Chip x={1380} y={430} start={L(4, 0.6)} color={AMB} size={52} soft>{'surface → faces'}</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const head = (s: number, txt: string) => <Chip x={960} y={185} start={s} color={RED} size={60}>{txt}</Chip>;
  const sm = place(560, 520, 0.8);
  const card = (from: number, to: number, children: React.ReactNode) => (
    <Win from={from} to={to}>
      <Card x={170} y={150} w={1580} h={640} start={from} />
      {children}
    </Win>
  );
  const diag = f >= L(3, 0.7) && f < L(4);
  const faceDiag: [string, string][] = [['A', 'F'], ['B', 'E'], ['B', 'G'], ['C', 'F'], ['E', 'G'], ['F', 'H'], ['C', 'H'], ['D', 'G'], ['D', 'E'], ['A', 'H'], ['A', 'C'], ['B', 'D']];
  return (
    <>
      {card(0, L(1), <>
        {head(L(0, 0.05), 'Choice A · 4')}
        <Cube {...sm} colors skip={['D', 'F']} paths={[{ seq: ZIG, p: ease(f, L(0, 0.2), 30) * 6 }]} />
        <Label x={1280} y={330} start={L(0, 0.4)} size={64} color={RED} weight={900}>4 zigzag only</Label>
        <Eq x={1280} y={470} tex={T`4 + 12 = 16`} start={L(0, 0.75)} size={80} color={C.muted} />
      </>)}
      {card(L(1), L(2), <>
        {head(L(1, 0.05), 'Choice B · 8')}
        <Cube {...sm} colors skip={['D', 'F']} paths={[{ seq: ZIG, p: 6 }]} rings={{ F: RED, D: RED }} />
        <div style={{ position: 'absolute', left: 1280, top: 330, transform: 'translateX(-50%)', fontSize: 90, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, L(1, 0.3), 8) }}>
          <Tex tex={T`8 \times 1 = 8`} size={90} />
          <div style={{ position: 'absolute', left: -16, right: -16, top: '50%', height: 8, borderRadius: 4, background: RED, opacity: ease(f, L(1, 0.6), 8) }} />
        </div>
        <Label x={1280} y={480} start={L(1, 0.65)} size={52} color={RED} weight={900} w={760}>a corner and its opposite give the same loop</Label>
      </>)}
      {card(L(2), L(3), <>
        {head(L(2, 0.05), 'Choice C · 12')}
        <Cube {...sm} colors skip={['C', 'D']} faded={BOOKSKIP.faded} paths={[{ seq: BOOK, p: ease(f, L(2, 0.2), 30) * 6 }]} />
        <Label x={1280} y={330} start={L(2, 0.4)} size={64} color={RED} weight={900}>12 books only</Label>
        <Eq x={1280} y={470} tex={T`12 + 4 = 16`} start={L(2, 0.75)} size={80} color={C.muted} />
      </>)}
      {card(L(3), L(4), <>
        {head(L(3, 0.05), 'Choice E · 24')}
        <Cube {...sm} colors edges={f >= L(3, 0.3) ? Object.fromEntries(EDGES.map((k) => [k, { color: LOOP, w: 10 }])) : {}} dashed={diag ? faceDiag : []} />
        <Eq x={1280} y={320} tex={T`12 + 12 = 24`} start={L(3, 0.25)} size={90} />
        <Label x={1280} y={450} start={L(3, 0.45)} size={52} color={BLU} weight={900}>12 edges</Label>
        <Label x={1280} y={530} start={L(3, 0.75)} size={52} color={C.muted} weight={900}>12 face diagonals</Label>
      </>)}
      {card(L(4), INF, <>
        {head(L(4, 0.05), 'Choice E · 24')}
        <Cube {...sm} colors rings={{ A: PUR, F: PUR }} dashed={[['A', 'F']]} />
        <Label x={1280} y={330} start={L(4, 0.2)} size={64} color={PUR} weight={900}>both ends purple</Label>
        <Bad x={1280} y={470} start={L(4, 0.5)} size={60}>can’t skip both</Bad>
      </>)}
    </>
  );
};

// ---------- variant: nine dots ----------
const NAMES = ['TL', 'TM', 'TR', 'ML', 'C', 'MR', 'BL', 'BM', 'BR'];
const colOf = (n: string) => (['TL', 'TR', 'C', 'BL', 'BR'].includes(n) ? PUR : GRN);
const GE: [string, string][] = [['TL', 'TM'], ['TM', 'TR'], ['ML', 'C'], ['C', 'MR'], ['BL', 'BM'], ['BM', 'BR'], ['TL', 'ML'], ['ML', 'BL'], ['TM', 'C'], ['C', 'BM'], ['TR', 'MR'], ['MR', 'BR']];
const gpos = (n: string, ox: number, oy: number, d: number): [number, number] => {
  const i = NAMES.indexOf(n);
  return [ox + (i % 3) * d, oy + Math.floor(i / 3) * d];
};
type GProps = { ox: number; oy: number; d: number; colors?: boolean; lines?: [string, string][]; skip?: string[]; tint?: [number, number][]; r?: number; faded?: boolean; ring?: Record<string, string> };
const Grid: React.FC<GProps> = ({ ox, oy, d, colors = false, lines = [], skip = [], tint = [], r = 26, ring = {} }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
    {tint.map(([cx, cy]) => <rect key={`${cx}${cy}`} x={ox + cx * d} y={oy + cy * d} width={d} height={d} fill={FACE} />)}
    {GE.map(([a, b]) => { const A = gpos(a, ox, oy, d), B = gpos(b, ox, oy, d); return <line key={a + b} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={EDGE} strokeWidth={8} strokeLinecap="round" opacity={skip.includes(a) || skip.includes(b) ? 0.3 : 1} />; })}
    {lines.map(([a, b]) => { const A = gpos(a, ox, oy, d), B = gpos(b, ox, oy, d); return <line key={`o${a}${b}`} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={LOOP} strokeWidth={16} strokeLinecap="round" />; })}
    {NAMES.map((n) => {
      const [x, y] = gpos(n, ox, oy, d);
      const hollow = skip.includes(n);
      const col = colors ? colOf(n) : NEU;
      return (
        <g key={n}>
          {ring[n] && <circle cx={x} cy={y} r={r + 14} fill="none" stroke={ring[n]} strokeWidth={8} />}
          <circle cx={x} cy={y} r={r} fill={hollow ? '#fff' : col} stroke={hollow ? col : '#fff'} strokeWidth={hollow ? 6 : 4} />
          {hollow && <text x={x} y={y + 1} fontSize={r * 1.5} fontWeight={900} fill="#8a91a0" textAnchor="middle" dominantBaseline="middle">✕</text>}
        </g>
      );
    })}
  </svg>
);

const VTEXT = 'A loop follows the lines, visits 8 different dots and ends where it started. Loops that use the same lines are the same loop. How many loops are there?';
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56} center={false}>Your turn!</Chip>
    <QCard x={60} y={290} w={1000} sz={48}>
      A loop follows the lines, <Mark on={at(scene, 1, 0.4)}>visits 8 different dots</Mark> and ends where it started. Loops that use <Mark on={at(scene, 2, 0.1)}>the same lines</Mark> are the same loop. <Mark on={at(scene, 2, 0.7)}>How many loops</Mark> are there?
    </QCard>
    <Grid ox={1250} oy={300} d={250} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56} center={false}>Your turn!</Chip>
    <QCard x={60} y={290} w={820} sz={48}>{VTEXT}</QCard>
    <Grid ox={1000} oy={360} d={160} r={22} />
    <Countdown scene={scene} seconds={5} x={1660} y={590} tick={TICK} />
  </>
);

const OUTER: [string, string][] = [['TL', 'TM'], ['TM', 'TR'], ['TR', 'MR'], ['MR', 'BR'], ['BR', 'BM'], ['BM', 'BL'], ['BL', 'ML'], ['ML', 'TL']];
const SIX: [string, string][] = [['TL', 'TM'], ['TL', 'ML'], ['TR', 'TM'], ['TR', 'MR'], ['BR', 'MR'], ['BR', 'BM']];
const TWO: [string, string][] = [['ML', 'C'], ['BM', 'C']];
const VarSol: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const OX = 1000, OY = 300, D = 230;
  const stage = f < L(1) ? 0 : f < L(2) ? 1 : f < L(3) ? 2 : f < L(4) ? 3 : 4;
  const colors = f >= L(0, 0.3);
  const corners = ['TL', 'TR', 'BR', 'BL'];
  const k = f >= L(4, 0.3) ? Math.min(3, Math.floor((f - L(4, 0.3)) / Math.round(scene.lines[4].frames * 0.13))) : -1;
  const skip = stage === 0 ? [] : stage === 1 ? ['C'] : stage === 2 ? ['C'] : stage === 3 ? ['BL'] : k >= 0 ? [corners[k]] : ['BL'];
  const lines = stage === 2 ? OUTER : stage === 3 ? [...SIX, ...(f >= L(3, 0.55) ? TWO : [])] : [];
  const tint: [number, number][] = stage === 3 && f >= L(3, 0.85) ? [[0, 0], [1, 0], [1, 1]] : [];
  const kLines = stage === 4 && k >= 0 ? loopLines(corners[k]) : lines;
  return (
    <>
      <Grid ox={OX} oy={OY} d={D} colors={colors} skip={skip} lines={kLines} tint={stage === 4 && k >= 0 ? lShape(corners[k]) : tint} />
      <Win from={L(0, 0.5)} to={L(1)}>
        <Chip x={420} y={300} start={L(0, 0.5)} color={PUR} size={64}>5 purple</Chip>
        <Chip x={420} y={420} start={L(0, 0.7)} color={GRN} size={64}>4 green</Chip>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Eq x={420} y={330} tex={T`5 - 4 = 1`} start={L(1, 0.3)} size={100} color={PUR} />
        <Label x={420} y={480} start={L(1, 0.5)} size={56} color={PUR} weight={900}>skip 1 purple</Label>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Label x={420} y={330} start={L(2, 0.2)} size={60} weight={900}>skip the center</Label>
        <Chip x={420} y={470} start={L(2, 0.7)} color={OK} size={80}>1 loop</Chip>
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Label x={420} y={290} start={L(3, 0.1)} size={56} weight={900} w={640}>skip a corner</Label>
        <Label x={420} y={400} start={L(3, 0.55)} size={50} color={LOOP} weight={900} w={640}>the center closes the L</Label>
      </Win>
      <Win from={L(4)}>
        <Chip x={420} y={200} start={L(4, 0.2)} color={LOOP} size={70} soft>{`${Math.max(1, k + 1)} of 4`}</Chip>
        <Eq x={420} y={370} tex={T`4 + 1 = 5`} start={L(4, 0.6)} size={100} />
        <Answer x={420} y={680} value="5" start={lineEnd(scene, 4)} chime={CHIME} />
        <Confetti x={420} y={680} start={lineEnd(scene, 4)} seed={5} />
      </Win>
    </>
  );
};
// the 8-dot loop that skips one corner of the grid, as lines
const loopLines = (corner: string): [string, string][] => {
  const all = [...SIX, ...TWO];
  // rotate the picture 90 degrees clockwise k times: (col,row) -> (2-row, col)
  const idx = ['BL', 'TL', 'TR', 'BR'].indexOf(corner);
  const rotate = (n: string) => {
    let i = NAMES.indexOf(n);
    for (let t = 0; t < idx; t++) { const c = i % 3, r = Math.floor(i / 3); i = c * 3 + (2 - r); }
    return NAMES[i];
  };
  return all.map(([a, b]) => [rotate(a), rotate(b)] as [string, string]);
};
const lShape = (corner: string): [number, number][] => {
  const idx = ['BL', 'TL', 'TR', 'BR'].indexOf(corner);
  return [[0, 0], [1, 0], [1, 1]].map(([c, r]) => {
    let cc = c, rr = r;
    for (let t = 0; t < idx; t++) { const nc = 1 - rr, nr = cc; cc = nc; rr = nr; }
    return [cc, rr] as [number, number];
  });
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={L(2)}>
        <Cube colors paths={[{ seq: ZIG, p: 6 }]} skip={['D', 'F']} faded={['AD', 'CD', 'DH', 'BF', 'EF', 'FG']} />
        {['A', 'B', 'C', 'G', 'H', 'E'].map((c, i) => (
          <div key={c} style={{ position: 'absolute', left: 940 + i * 140, top: 230, width: 110, height: 110, borderRadius: '50%', background: COLOR_OF[c], border: '5px solid #fff', boxShadow: '0 4px 14px rgba(30,40,80,0.15)', opacity: ease(useCurrentFrame(), L(0, 0.15 + 0.1 * i), 8), transform: `scale(${pop(useCurrentFrame(), L(0, 0.15 + 0.1 * i))})` }} />
        ))}
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Card x={900} y={400} w={450} h={260} start={L(1, 0.1)} color={OK} />
        <Card x={1400} y={400} w={450} h={260} start={L(1, 0.4)} color={RED} />
        <Tick x={1125} y={430} start={L(1, 0.15)} size={44}>skip a pair</Tick>
        <Label x={1125} y={540} start={L(1, 0.2)} size={42} color={OK} weight={900} w={420}>one of each color</Label>
        <Bad x={1625} y={430} start={L(1, 0.5)} size={44}>never</Bad>
        <Label x={1625} y={540} start={L(1, 0.55)} size={42} color={RED} weight={900} w={420}>same color</Label>
      </Win>
      <SignOff start={L(2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-skip': Skip,
  'sol1-color': Color,
  'sol1-across': Across,
  'sol1-pairs': Pairs,
  'sol1-edge': EdgeCase,
  'sol1-opposite': OppCase,
  'sol1-answer': SolAnswer,
  'sol2-cut': Cut,
  'sol2-two': Two,
  'sol2-three': Three,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the cube with one loop in thick orange, every corner the same dark dot. No numbers, no choices.
export const Thumb: React.FC = () => {
  const s = 1.0, tx = -130, ty = -170;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Back', <span key="u" style={{ color: RED }}>Home?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 620 }}>
        <Cube tx={tx} ty={ty} sc={s} r={26} paths={[{ seq: BOOK, p: 6, w: 22 }]} />
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
