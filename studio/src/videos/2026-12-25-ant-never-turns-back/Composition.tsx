import { staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-ant-never-turns-back';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const BLU = C.blue;
const ORG = '#f97316';
const NEU = '#9aa5bd';
const EDGE = '#9aa5bd';
const EDGE_BACK = '#cdd3e0';
const MUTE = '#c3c8d6';

const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- building blocks ----------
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

const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 90 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, width: size, height: size, borderRadius: '50%', background: RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900 }}>✕</div>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; children: React.ReactNode; color?: string; size?: number; no?: boolean }> = ({ x, y, start, children, color = OK, size = 56, no = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const col = no ? RED : color;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color: col, opacity: ease(f, start, 8) }}>
      <svg width={64} height={64} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={col} />
        {no ? <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} strokeLinecap="round" /> : <path d="M14 28 L24 38 L41 17" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      </svg>
      {children}
    </div>
  );
};

/** Diagonal red strike through something at (x, y) of width w. */
const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w * ease(f, start, 10), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-6deg)', transformOrigin: 'left center' }} />;
};

const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; children: React.ReactNode }> = ({ x = 60, y = 170, w, sz, start = 0, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, opacity: ease(f, start, 8) }}>
      {children}
    </div>
  );
};

const CHOICES: [string, string][] = [['A', '12'], ['B', '18'], ['C', '24'], ['D', '30'], ['E', '36']];
const ChoiceRow: React.FC<{ cx: number; y: number; size: number; start?: number }> = ({ cx, y, size, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: cx, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', opacity: ease(f, start, 6), transform: 'translateX(-50%)' }}>
      {CHOICES.map(([l, v]) => (
        <div key={l} style={{ background: C.card, borderRadius: 18, padding: '8px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
          <span style={{ color: VIO, marginRight: 10 }}>{l}</span>
          {v}
        </div>
      ))}
    </div>
  );
};

// ---------- figures (cube and prism share one drawing component) ----------
type Pt = [number, number];
type Seg = { a: string; b: string; t: number; col?: string; dash?: boolean; off?: boolean; n?: number; hop?: number; side?: number; bf?: number };
type Pos = Record<string, Pt>;

const CUBE: Pos = { A: [180, 720], B: [580, 720], C: [748, 600], D: [348, 600], E: [180, 320], F: [580, 320], G: [748, 200], H: [348, 200] };
const CUBE_EDGES: [string, string][] = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'], ['E', 'F'], ['F', 'G'], ['G', 'H'], ['H', 'E'], ['A', 'E'], ['B', 'F'], ['C', 'G'], ['D', 'H']];
const CUBE_BACK = new Set(['AD', 'CD', 'DH']);
const CUBE_LET: Pos = { A: [-42, 38], B: [42, 38], C: [46, 4], D: [32, -40], E: [-46, 0], F: [40, 30], G: [46, -10], H: [-6, -46] };
const PRISM: Pos = { P: [520, 700], Q: [920, 700], R: [760, 560], S: [520, 360], T: [920, 360], U: [760, 220] };
const PRISM_EDGES: [string, string][] = [['P', 'Q'], ['Q', 'R'], ['R', 'P'], ['S', 'T'], ['T', 'U'], ['U', 'S'], ['P', 'S'], ['Q', 'T'], ['R', 'U']];
const PRISM_BACK = new Set(['RU']);
const PRISM_LET: Pos = { P: [-44, 34], Q: [44, 34], R: [44, -8], S: [-46, -6], T: [46, -6], U: [0, -48] };

const ek = (a: string, b: string) => [a, b].sort().join('');

/** Build the segments of a walk like "ABCGHDA": move i starts at t0 + i*dt. Edges used twice get parallel strokes. */
const mk = (path: string, t0: number, dt: number, o: { col?: string | ((i: number) => string); dash?: boolean; n?: boolean; hop?: number; off?: boolean } = {}): Seg[] => {
  const keys = path.slice(0, -1).split('').map((c, i) => ek(c, path[i + 1]));
  return keys.map((k, i) => ({
    a: path[i], b: path[i + 1], t: t0 + i * dt,
    col: typeof o.col === 'function' ? o.col(i) : o.col, dash: o.dash, n: o.n ? i + 1 : undefined, hop: o.hop,
    off: o.off || keys.filter((x) => x === k).length > 1,
  }));
};

/** Last move of a walk drawn on its own side, so two walks on the same edge stay visible. */
const sd = (segs: Seg[], side: number): Seg[] => segs.map((x, i) => (i === segs.length - 1 ? { ...x, side } : x));

type AntPos = { c: string; c2?: string; p?: number; dx?: number };
/** Where the ant is while it walks `path`, move i starting at t0 + i*dt. */
const antAlong = (f: number, path: string, t0: number, dt: number, hop = 14): AntPos => {
  let i = 0;
  for (let k = 0; k < path.length - 1; k++) if (f >= t0 + k * dt) i = k;
  if (f < t0) return { c: path[0] };
  return { c: path[i], c2: path[i + 1], p: ease(f, t0 + i * dt, hop) };
};

const AntIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 80 80">
    <g stroke="#3b2a22" strokeWidth={3.5} strokeLinecap="round" fill="none">
      <path d="M30 36 L22 24 M40 38 L40 22 M50 36 L58 24 M30 44 L22 56 M40 42 L40 58 M50 44 L58 56" />
      <path d="M14 30 L8 20 M18 28 L18 16" />
    </g>
    <ellipse cx={56} cy={40} rx={17} ry={12} fill="#3b2a22" />
    <ellipse cx={36} cy={40} rx={10} ry={8} fill="#3b2a22" />
    <circle cx={20} cy={40} r={9} fill="#3b2a22" />
    <circle cx={17} cy={37} r={2.6} fill="#fff" />
  </svg>
);

const HouseIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 64 64">
    <path d="M8 32 L32 10 L56 32 Z" fill={RED} />
    <rect x={14} y={30} width={36} height={26} rx={3} fill={GRN} />
    <rect x={27} y={40} width={11} height={16} rx={2} fill="#fff" />
  </svg>
);

const Fig: React.FC<{
  pos: Pos; edges: [string, string][]; back: Set<string>; lets: Pos; letters?: boolean;
  sc?: number; tx?: number; ty?: number; segs?: Seg[]; glow?: Record<string, string>; dots?: Record<string, string>; rings?: Record<string, string>;
  ant?: AntPos | null; house?: number; faces?: { cs: string; t: number; col: string }[]; edgeStart?: Record<string, number>; appear?: Record<string, number>;
}> = ({ pos, edges, back, lets, letters = true, sc = 1, tx = 0, ty = 0, segs = [], glow = {}, dots = {}, rings = {}, ant = null, house, faces = [], edgeStart = {}, appear = {} }) => {
  const f = useCurrentFrame();
  const P = (c: string): Pt => [tx + pos[c][0] * sc, ty + pos[c][1] * sc];
  const r = Math.max(12, 18 * sc);
  const ls = Math.max(0.78, sc);
  const sw = Math.max(5, 8 * sc);
  const aw = Math.max(7, 12 * sc);
  const offd = Math.max(6, 10 * sc);
  const antSize = Math.max(54, 78 * sc);
  let antXY: Pt | null = null;
  if (ant) {
    const A = P(ant.c);
    const B = ant.c2 ? P(ant.c2) : A;
    const p = ant.p ?? 0;
    antXY = [A[0] + (B[0] - A[0]) * p + (ant.dx ?? 0), A[1] + (B[1] - A[1]) * p - Math.sin(Math.PI * p) * 10];
  }
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {faces.map((fc, i) => {
          if (f < fc.t) return null;
          return <polygon key={i} points={fc.cs.split('').map((c) => P(c).join(',')).join(' ')} fill={fc.col} opacity={0.22 * ease(f, fc.t, 12)} />;
        })}
        {edges.map(([a, b]) => {
          const k = ek(a, b);
          if (appear[k] !== undefined && f < appear[k]) return null;
          const A = P(a), B = P(b);
          return <line key={k} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={back.has(k) ? EDGE_BACK : EDGE} strokeWidth={sw} strokeLinecap="round" opacity={appear[k] === undefined ? 1 : ease(f, appear[k], 10)} />;
        })}
        {edges.map(([a, b]) => {
          const k = ek(a, b);
          if (!glow[k] || f < (edgeStart[k] ?? 0)) return null;
          const A = P(a), B = P(b);
          return <line key={`g${k}`} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={glow[k]} strokeWidth={sw * 2.2} strokeLinecap="round" opacity={ease(f, edgeStart[k] ?? 0, 10)} />;
        })}
        {segs.map((s, i) => {
          if (f < s.t) return null;
          const col = s.col ?? ORG;
          const A = P(s.a), B = P(s.b);
          const dx = B[0] - A[0], dy = B[1] - A[1];
          const len = Math.hypot(dx, dy);
          const u: Pt = [dx / len, dy / len];
          const nrm: Pt = [-u[1], u[0]];
          const o = s.side ? s.side * offd : s.off ? offd : 0;
          const A2: Pt = [A[0] + nrm[0] * o, A[1] + nrm[1] * o];
          const B2: Pt = [B[0] + nrm[0] * o, B[1] + nrm[1] * o];
          const p = ease(f, s.t, s.hop ?? 14);
          const E: Pt = [A2[0] + (B2[0] - A2[0]) * p, A2[1] + (B2[1] - A2[1]) * p];
          const tip: Pt = p >= 0.99 ? [B2[0] - u[0] * (r + 3), B2[1] - u[1] * (r + 3)] : E;
          const hs = Math.max(16, 26 * sc);
          const base: Pt = [tip[0] - u[0] * hs, tip[1] - u[1] * hs];
          const mid: Pt = [A2[0] + (B2[0] - A2[0]) * (s.bf ?? 0.4) + nrm[0] * 30, A2[1] + (B2[1] - A2[1]) * (s.bf ?? 0.4) + nrm[1] * 30];
          return (
            <g key={i}>
              <line x1={A2[0]} y1={A2[1]} x2={tip[0] - u[0] * 4} y2={tip[1] - u[1] * 4} stroke={col} strokeWidth={aw} strokeLinecap="round" strokeDasharray={s.dash ? `${14 * Math.max(sc, 0.6)} ${12 * Math.max(sc, 0.6)}` : undefined} />
              {p > 0.12 && <polygon points={`${tip[0]},${tip[1]} ${base[0] + nrm[0] * hs * 0.5},${base[1] + nrm[1] * hs * 0.5} ${base[0] - nrm[0] * hs * 0.5},${base[1] - nrm[1] * hs * 0.5}`} fill={col} />}
              {s.n !== undefined && p > 0.6 && (
                <g>
                  <circle cx={mid[0]} cy={mid[1]} r={17} fill="#fff" stroke={col} strokeWidth={3} />
                  <text x={mid[0]} y={mid[1] + 1} fontSize={22} fontWeight={900} fill={col} textAnchor="middle" dominantBaseline="middle">{s.n}</text>
                </g>
              )}
            </g>
          );
        })}
        {Object.keys(pos).map((c) => {
          const [x, y] = P(c);
          const rg = rings[c];
          return (
            <g key={c}>
              {rg && <circle cx={x} cy={y} r={r + 12 * Math.max(sc, 0.6)} fill="none" stroke={rg} strokeWidth={8 * Math.max(sc, 0.6)} />}
              <circle cx={x} cy={y} r={r} fill={dots[c] ?? NEU} stroke="#fff" strokeWidth={4 * Math.max(sc, 0.6)} />
            </g>
          );
        })}
      </svg>
      {letters && Object.keys(pos).map((c) => {
        const [x, y] = P(c);
        const lh = Math.hypot(lets[c][0], lets[c][1]) || 1, push = rings[c] ? 14 : 0;
        return (
          <div key={c} style={{ position: 'absolute', left: x + lets[c][0] * ls + (lets[c][0] / lh) * push, top: y + lets[c][1] * ls + (lets[c][1] / lh) * push, transform: 'translate(-50%, -50%)', fontSize: 48 * ls, fontWeight: 900, color: dots[c] && dots[c] !== NEU ? dots[c] : C.ink }}>{c}</div>
        );
      })}
      {house !== undefined && f >= house && (
        <div style={{ position: 'absolute', left: P('A')[0] - 132 * ls, top: P('A')[1] + 38 * ls - 28 * ls, opacity: ease(f, house, 10), transform: `scale(${pop(f, house)})` }}><HouseIcon size={56 * ls} /></div>
      )}
      {antXY && (
        <div style={{ position: 'absolute', left: antXY[0] - antSize / 2, top: antXY[1] - antSize / 2 - antSize * 0.35, width: antSize, height: antSize }}>
          <AntIcon size={antSize} />
        </div>
      )}
    </div>
  );
};

type CubeProps = Omit<React.ComponentProps<typeof Fig>, 'pos' | 'edges' | 'back' | 'lets'>;
const Cube: React.FC<CubeProps> = (p) => <Fig pos={CUBE} edges={CUBE_EDGES} back={CUBE_BACK} lets={CUBE_LET} {...p} dots={{ A: GRN, ...p.dots }} rings={{ A: GRN, ...p.rings }} />;
type PrismProps = CubeProps;
const Prism: React.FC<PrismProps> = (p) => <Fig pos={PRISM} edges={PRISM_EDGES} back={PRISM_BACK} lets={PRISM_LET} {...p} dots={{ P: GRN, ...p.dots }} rings={{ P: GRN, ...p.rings }} />;

/** Position of a cube corner on the full-size figure. */
const cp = (c: string, sc = 1, tx = 0, ty = 0): Pt => [tx + CUBE[c][0] * sc, ty + CUBE[c][1] * sc];

const QTEXT_CUBE = 'An ant starts at corner A of a cube. Each move, it walks along one edge to a neighboring corner, and it never goes straight back along the edge it just used. In how many different ways can the ant make exactly 6 moves and end at A?';

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const wig = f >= L1 ? Math.sin((f - L1) * 0.6) * 10 : 0;
  return (
    <>
      <Cube ant={{ c: 'A', dx: wig }} />
      <Card x={940} y={190} w={460} h={380} start={at(scene, 0, 0.35)} color={RED} />
      <Label x={1170} y={235} start={at(scene, 0, 0.4)} size={190} color={RED} weight={900}>24</Label>
      <Cross x={1390} y={200} start={at(scene, 0, 0.75)} />
      <Label x={1170} y={450} start={at(scene, 0, 0.8)} size={64} color={RED} weight={900}>wrong</Label>
      <Card x={1450} y={190} w={400} h={380} start={L1 + 4} color={AMB} />
      <Label x={1650} y={225} start={L1 + 8} size={230} color={AMB} weight={900}>?</Label>
      <Label x={1650} y={450} start={at(scene, 1, 0.5)} size={52} color={AMB} weight={900}>a sneaky walk</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tAB = at(scene, 1, 0.6), tBA = at(scene, 2, 0.6);
  const ant = antAlong(f, 'AB', tAB, 20, 16);
  const segs: Seg[] = [
    { a: 'A', b: 'B', t: tAB, off: f >= tBA, hop: 16 },
    { a: 'B', b: 'A', t: tBA, col: RED, dash: true, off: true, hop: 14 },
  ];
  return (
    <>
      <Cube segs={segs} ant={ant} />
      <Cross x={cp('B')[0] - 105} y={cp('B')[1] - 30} start={tBA + 14} size={80} />
      <QCard x={900} y={170} w={980} sz={44} start={0}>
        An ant starts at <Mark on={at(scene, 1, 0.3)}>corner A</Mark> of a cube. Each move, it walks along <Mark on={at(scene, 1, 0.55)}>one edge</Mark> to a neighboring corner, and it <Mark on={at(scene, 2, 0.35)}>never goes straight back</Mark> along the edge it just used. In how many different ways can the ant make <Mark on={at(scene, 3, 0.5)}>exactly 6 moves</Mark> and <Mark on={at(scene, 3, 0.85)}>end at A</Mark>?
      </QCard>
      <ChoiceRow cx={1390} y={690} size={46} start={0} />
    </>
  );
};

// ---------- asked ----------
const LOOP1 = 'ABCGHDA';
const LOOP2 = 'ADHGCBA';
const Strip: React.FC<{ path: string; t0: number; dt: number; y: number; color: string }> = ({ path, t0, dt, y, color }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 930, top: y, display: 'flex', gap: 14, alignItems: 'center', fontSize: 58, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {path.split('').map((c, i) => (
        <div key={i} style={{ display: 'flex', gap: 14, alignItems: 'center', opacity: ease(f, t0 + i * dt - 6, 8) }}>
          {i > 0 && <span style={{ color: MUTE }}>→</span>}
          <span style={{ color }}>{c}</span>
        </div>
      ))}
    </div>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = at(scene, 0, 0.3), dt = Math.round(scene.lines[0].frames * 0.55 / 6);
  const u0 = at(scene, 1, 0.12), du = Math.round(scene.lines[1].frames * 0.6 / 6);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L2}>
        <Cube segs={mk(LOOP1, t0, dt, { col: ORG })} ant={antAlong(f, LOOP1, t0, dt)} house={at(scene, 0, 0.02)} />
      </Win>
      <Win from={L2}>
        <Cube segs={mk(LOOP2, u0, du, { col: BLU })} ant={antAlong(f, LOOP2, u0, du)} house={0} />
      </Win>
      <Strip path={LOOP1} t0={t0} dt={dt} y={200} color={ORG} />
      <Label x={1360} y={285} start={at(scene, 1, 0.05)} size={86} color={RED} weight={900}>≠</Label>
      <Strip path={LOOP2} t0={u0} dt={du} y={400} color={BLU} />
      <Tick x={1320} y={560} start={at(scene, 2, 0.1)}>visit a corner twice</Tick>
      <Tick x={1320} y={660} start={at(scene, 2, 0.5)} no>turn straight back</Tick>
      {f < 0 && L3}
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1230} sz={48}>{QTEXT_CUBE}</QCard>
    <ChoiceRow cx={675} y={590} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: split ----------
const SolSplit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const outs = [['B', 'D', 'E'], ['D', 'E', 'B'], ['E', 'B', 'D']];
  const homes: string[][] = [['D', 'E'], ['B', 'E'], ['B', 'D']];
  const edgesA = { AB: GRN, AD: GRN, AE: GRN };
  const segs: Seg[] = [
    ...['B', 'D', 'E'].map((c, i) => ({ a: 'A', b: c, t: L(2, 0.08 + 0.05 * i), off: true } as Seg)),
    ...['B', 'D', 'E'].map((c, i) => ({ a: c, b: 'A', t: L(2, 0.35 + 0.08 * i), col: BLU, off: true } as Seg)),
  ];
  const pulse = f >= L(2) ? 1 + 0.05 * Math.sin((f - L(2)) * 0.25) : 1;
  void outs;
  return (
    <>
      <Win from={0} to={L(2)}><Cube glow={edgesA} edgeStart={{ AB: L(0, 0.3), AD: L(0, 0.4), AE: L(0, 0.5) }} ant={{ c: 'A' }} house={0} /></Win>
      <Win from={L(2)}><Cube segs={segs} ant={{ c: 'A' }} house={0} /></Win>
      <div style={{ position: 'absolute', left: 0, top: 0, transform: `scale(${pulse})`, transformOrigin: '1150px 215px' }}>
        <Chip x={1150} y={185} start={L(1, 0.25)} color={GRN} size={48}>different edges</Chip>
      </div>
      <Chip x={1650} y={185} start={L(1, 0.6)} color={VIO} size={48}>same edge</Chip>
      {['B', 'D', 'E'].flatMap((o, r) => homes[r].map((h, c) => (
        <Chip key={o + h} x={1065 + c * 400} y={300 + r * 95} start={L(2, 0.1 + 0.11 * (r * 2 + c))} color={r === 0 ? GRN : r === 1 ? VIO : AMB} size={40} soft>{`out ${o}, home ${h}`}</Chip>
      )))}
      <Eq x={1250} y={620} tex={T`3 \times 2 = 6 \text{ pairs}`} start={L(2, 0.78)} size={74} />
    </>
  );
};

// ---------- solution 1: tree ----------
const BR = ['BCGHD', 'BFEHD', 'BFGHD', 'BFGCD'];
const Branch: React.FC<{ y: number; path: string; start: number; note?: string }> = ({ y, path, start, note }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const mid = (c: string, i: number) => i > 0 && i < 4;
  return (
    <div style={{ position: 'absolute', left: 930, top: y, display: 'flex', gap: 10, alignItems: 'center', fontSize: 54, fontWeight: 900, opacity: ease(f, start, 10), whiteSpace: 'nowrap' }}>
      {path.split('').map((c, i) => (
        <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {i > 0 && <span style={{ color: MUTE }}>→</span>}
          <span style={{ width: 70, height: 70, borderRadius: 18, background: mid(c, i) ? VIO : GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{c}</span>
        </div>
      ))}
      <svg width={64} height={64} viewBox="0 0 54 54" style={{ marginLeft: 16 }}><circle cx={27} cy={27} r={27} fill={OK} /><path d="M14 28 L24 38 L41 17" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {note && <span style={{ fontSize: 40, color: C.muted, marginLeft: 10 }}>{note}</span>}
    </div>
  );
};

const SolTree: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const slot = (c: string | null, i: number) => (
    <span key={i} style={{ width: 70, height: 70, borderRadius: 18, background: c ? GRN : 'transparent', border: c ? 'none' : '4px dashed #cfd4e1', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{c}</span>
  );
  const p2 = antAlong(f, 'ABCD', L(2, 0.15), 24);
  const p3 = antAlong(f, 'ABCDH', L(3, 0.05), 40);
  return (
    <>
      <Win from={0} to={L(2)}>
        <Cube segs={[
          { a: 'A', b: 'B', t: L(0, 0.2), n: 1 },
          { a: 'D', b: 'A', t: L(0, 0.6), col: BLU, n: 6 },
        ]} ant={{ c: 'A' }} house={0} />
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Cube segs={[{ a: 'A', b: 'B', t: -50, n: 1 }, ...mk('BCD', L(2, 0.15), 24).map((s, i) => ({ ...s, n: i + 2 }))]} rings={{ D: RED }} ant={p2} house={0} />
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Cube segs={[{ a: 'A', b: 'B', t: -50, n: 1 }, ...mk('BCD', -50, 1).map((s, i) => ({ ...s, n: i + 2 })), { a: 'D', b: 'H', t: L(3, 0.1), col: RED, dash: true, off: true }, { a: 'H', b: 'D', t: L(3, 0.45), col: RED, dash: true, off: true }]} ant={p3} house={0} />
        <Cross x={cp('H')[0] + 75} y={400} start={L(3, 0.7)} />
      </Win>
      <Win from={L(4)} to={L(5)}>
        <Cube segs={[...mk('ABCGHDA', L(4, 0.1), 28, { n: true })]} ant={antAlong(f, 'ABCGHDA', L(4, 0.1), 28)} house={0} />
      </Win>
      <Win from={L(5)} to={L(6)}>
        <Cube segs={[...mk('ABFE', L(5, 0.05), 24, { n: true }), { a: 'E', b: 'A', t: L(5, 0.3), col: RED, dash: true, off: true }, ...mk('EHDA', L(5, 0.5), 24).map((s, i) => ({ ...s, n: i + 4, col: ORG }))]} ant={antAlong(f, 'ABFEHDA', L(5, 0.05), 40)} house={0} />
        <Cross x={cp('E')[0] + 80} y={cp('E')[1] + 200} start={L(5, 0.38)} size={80} />
      </Win>
      <Win from={L(6)}>
        <Win from={0} to={L(6, 0.45)}><Cube segs={mk('ABFGHDA', L(6, 0.05), 14, { n: true })} ant={antAlong(f, 'ABFGHDA', L(6, 0.05), 14)} house={0} /></Win>
        <Win from={L(6, 0.45)}><Cube segs={mk('ABFGCDA', L(6, 0.5), 20, { n: true }).map((x, i) => (i === 4 ? { ...x, bf: 0.75 } : x))} ant={antAlong(f, 'ABFGCDA', L(6, 0.5), 20)} house={0} /></Win>
      </Win>
      {/* right panel */}
      <Win from={L(1)}>
        <div style={{ position: 'absolute', left: 930, top: 170, display: 'flex', gap: 10, alignItems: 'center', fontSize: 54, fontWeight: 900, opacity: ease(f, L(1), 10) }}>
          {slot('B', 0)}{[1, 2, 3].map((i) => (<div key={i} style={{ display: 'flex', gap: 10, alignItems: 'center' }}><span style={{ color: MUTE }}>→</span>{slot(null, i)}</div>))}<span style={{ color: MUTE }}>→</span>{slot('D', 9)}
        </div>
        <Chip x={1400} y={262} start={L(1, 0.6)} color={VIO} size={44}>4 moves from B to D</Chip>
      </Win>
      <Win from={L(2)} to={L(4)}>
        <Chip x={1400} y={400} start={L(2, 0.55)} color={RED} size={48}>too early, 2 moves left</Chip>
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Chip x={1400} y={500} start={L(3, 0.6)} color={RED} size={48}>out and back: straight back</Chip>
      </Win>
      <Win from={L(5)} to={L(6)}>
        <Chip x={1400} y={720} start={L(5, 0.4)} color={RED} size={44}>home too early: A→D→A turns back</Chip>
      </Win>
      <Branch y={340} path={BR[0]} start={L(4, 0.65)} note="" />
      <Branch y={440} path={BR[1]} start={L(5, 0.85)} />
      <Branch y={540} path={BR[2]} start={L(6, 0.4)} />
      <Branch y={640} path={BR[3]} start={L(6, 0.72)} />
      <Eq x={1400} y={740} tex={T`1 + 1 + 2 = 4`} start={L(6, 0.86)} size={72} color={OK} />
    </>
  );
};

// ---------- solution 1: loops ----------
const PAIRS: [string, string][] = [['B', 'D'], ['B', 'E'], ['D', 'B'], ['D', 'E'], ['E', 'B'], ['E', 'D']];
const SolLoops: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const step = Math.round(scene.lines[0].frames * 0.08);
  const t0 = L(0, 0.08);
  const k = Math.max(0, Math.min(5, Math.floor((f - t0) / step)));
  const [o, h] = PAIRS[k];
  const pulse = f >= L(1, 0.4) ? 1 + 0.06 * Math.sin((f - L(1, 0.4)) * 0.25) : 1;
  return (
    <>
      {f < L(1) && <Cube segs={[{ a: 'A', b: o, t: -50, off: true }, { a: h, b: 'A', t: -50, col: BLU, off: true }]} ant={{ c: 'A' }} house={0} />}
      {f >= L(1) && <Cube ant={{ c: 'A' }} house={0} />}
      <Win from={0} to={L(1)}>
        {PAIRS.map(([a, b], i) => (
          <Chip key={i} x={1065 + (i % 2) * 400} y={190 + Math.floor(i / 2) * 90} start={t0 + i * step} color={i < 2 ? GRN : i < 4 ? VIO : AMB} size={40} soft>{`out ${a}, home ${b}`}</Chip>
        ))}
        <Eq x={1250} y={500} tex={T`6 \times 4 = 24`} start={L(0, 0.62)} size={96} />
      </Win>
      <Win from={L(1)}>
        <Eq x={1250} y={230} tex={T`24`} start={L(1, 0.05)} size={200} color={VIO} />
        <Label x={1560} y={210} start={L(1, 0.3)} size={220} color={AMB} weight={900}>?</Label>
      </Win>
      <div style={{ position: 'absolute', left: 0, top: 0, transform: `scale(${pulse})`, transformOrigin: '1400px 590px' }}>
        <Chip x={1400} y={550} start={L(1, 0.35)} color={VIO} size={56}>same edge</Chip>
      </div>
    </>
  );
};

// ---------- solution 1: lollipop ----------
const Lolli: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 1 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg width={300 * size} height={380 * size} viewBox="0 0 300 380" style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) }}>
      <rect x={70} y={20} width={160} height={160} rx={10} fill={AMB} fillOpacity={0.25} stroke={ORG} strokeWidth={10} />
      <line x1={150} y1={180} x2={150} y2={350} stroke={VIO} strokeWidth={14} strokeLinecap="round" />
      <circle cx={150} cy={355} r={14} fill={GRN} />
    </svg>
  );
};

const SolLollipop: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const stick = (c: string, t = -50): Seg[] => [{ a: 'A', b: c, t, col: VIO, off: true }, { a: c, b: 'A', t: t === -50 ? -50 : t + 22, col: VIO, off: true }];
  const loopB = 'BCGFB';
  const t6 = L(6, 0.02);
  const seg3 = L(6, 0.3), seg4 = L(6, 0.6);
  const pb = 'ABCGFBA';
  void pb;
  return (
    <>
      <Win from={0} to={L(1)}>
        <Cube segs={[{ a: 'A', b: 'B', t: L(0, 0.45), col: VIO, off: true }, { a: 'B', b: 'A', t: L(0, 0.6), col: VIO, off: true }]} glow={{ AB: '#e8e2ff' }} ant={{ c: 'A' }} house={0} />
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Cube segs={[{ a: 'A', b: 'B', t: -50, col: VIO }]} rings={{ B: VIO }} ant={{ c: 'B' }} house={0} />
      </Win>
      <Win from={L(2)} to={L(4)}>
        <Cube segs={[{ a: 'A', b: 'B', t: -50, col: VIO }, ...mk('BCD', L(2, 0.1), 28),
          ...(f >= L(3) ? [{ a: 'D', b: 'C', t: L(3, 0.1), col: RED, dash: true, off: true } as Seg, { a: 'D', b: 'A', t: L(3, 0.45), col: ORG } as Seg, { a: 'A', b: 'B', t: L(3, 0.6), col: ORG, off: true } as Seg, { a: 'B', b: 'A', t: L(3, 0.78), col: RED, dash: true, off: true } as Seg] : []),
          ...(f >= L(2, 0.5) && f < L(3) ? [{ a: 'D', b: 'C', t: L(2, 0.5), col: NEU, dash: true, off: true } as Seg, { a: 'D', b: 'A', t: L(2, 0.65), col: NEU, dash: true } as Seg] : [])]}
          rings={{ B: VIO }} ant={antAlong(f, 'BCD', L(2, 0.1), 28)} house={0} />
        <Cross x={548} y={555} start={L(3, 0.3)} size={70} />
        <Cross x={380} y={780} start={L(3, 0.9)} size={70} />
      </Win>
      <Win from={L(4)} to={L(5)}>
        <Cube segs={[{ a: 'A', b: 'B', t: -50, col: VIO }, ...mk(loopB, L(4, 0.15), 30)]} faces={[{ cs: 'BCGF', t: L(4, 0.75), col: AMB }]} rings={{ B: VIO }} ant={antAlong(f, loopB, L(4, 0.15), 30)} house={0} />
      </Win>
      <Win from={L(5)} to={L(6)}>
        <Cube segs={[...stick('B', L(5, 0.05)).slice(0, 1).map((s) => ({ ...s, t: -50 })), ...mk(loopB, -50, 1), { a: 'B', b: 'A', t: L(5, 0.1), col: VIO, off: true }]} faces={[{ cs: 'BCGF', t: -50, col: AMB }]} ant={{ c: 'A' }} house={0} />
      </Win>
      <Win from={L(6)}>
        <Win from={0} to={seg3}>
          <Cube segs={[{ a: 'A', b: 'B', t: -50, col: VIO, off: true }, { a: 'B', b: 'A', t: -50, col: VIO, off: true }, ...mk('BFGCB', L(6, 0.02), 8, { hop: 8 })]} faces={[{ cs: 'BCGF', t: -50, col: AMB }]} ant={{ c: 'A' }} house={0} />
        </Win>
        <Win from={seg3} to={seg4}>
          <Cube segs={[...stick('D'), ...mk('DCGHD', seg3 + 6, 8, { hop: 8 })]} faces={[{ cs: 'DCGH', t: seg3, col: AMB }]} ant={{ c: 'A' }} house={0} />
        </Win>
        <Win from={seg4}>
          <Cube segs={[...stick('E'), ...mk('EFGHE', seg4 + 6, 8, { hop: 8 })]} faces={[{ cs: 'EFGH', t: seg4, col: AMB }]} ant={{ c: 'A' }} house={0} />
        </Win>
      </Win>
      {/* right panel */}
      <Label x={1400} y={300} start={L(0, 0.55)} size={200} color={AMB} weight={900}>{f < L(1) ? '?' : ''}</Label>
      <Win from={L(1)} to={L(2)}>
        <div style={{ position: 'absolute', left: 1000, top: 250, display: 'flex', gap: 10, alignItems: 'center', fontSize: 54, fontWeight: 900, opacity: ease(f, L(1), 10) }}>
          <span style={{ width: 70, height: 70, borderRadius: 18, background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>B</span>
          {[0, 1, 2].map((i) => <span key={i} style={{ display: 'flex', gap: 10, alignItems: 'center' }}><span style={{ color: MUTE }}>→</span><span style={{ width: 70, height: 70, borderRadius: 18, border: '4px dashed #cfd4e1' }} /></span>)}
          <span style={{ color: MUTE }}>→</span>
          <span style={{ width: 70, height: 70, borderRadius: 18, background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>B</span>
        </div>
        <Chip x={1400} y={370} start={L(1, 0.6)} color={VIO} size={48}>4 moves from B back to B</Chip>
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Chip x={1400} y={300} start={L(3, 0.3)} color={RED} size={46}>through C: straight back</Chip>
        <Chip x={1400} y={400} start={L(3, 0.8)} color={RED} size={46}>last move: straight back</Chip>
      </Win>
      <Win from={L(4)} to={L(5)}>
        <Chip x={1400} y={300} start={L(4, 0.5)} color={AMB} size={50}>a square!</Chip>
      </Win>
      <Win from={L(5)} to={L(6)}>
        <Lolli x={1180} y={190} start={L(5, 0.45)} />
        <Label x={1650} y={400} start={L(5, 0.55)} size={76} color={VIO} weight={900}>lollipop</Label>
      </Win>
      <Win from={L(6)}>
        <Chip x={1650} y={230} start={L(6, 0.15)} color={AMB} size={48}>2 directions</Chip>
        <Chip x={1650} y={330} start={L(6, 0.45)} color={VIO} size={48}>3 sticks</Chip>
        <Eq x={1650} y={450} tex={T`2 \times 3 = 6`} start={L(6, 0.8)} size={86} color={OK} />
      </Win>
      {f < 0 && t6}
    </>
  );
};

// ---------- solution 1: answer ----------
const SolAnswer: SceneComponent = ({ scene }) => {
  const e = lineEnd(scene, 0);
  return (
    <>
      <Card x={250} y={180} w={640} h={300} start={at(scene, 0, 0.15)} color={GRN} />
      <Card x={1030} y={180} w={640} h={300} start={at(scene, 0, 0.3)} color={VIO} />
      <Label x={570} y={215} start={at(scene, 0, 0.2)} size={50} color={GRN} weight={900}>different edges</Label>
      <Label x={570} y={300} start={at(scene, 0, 0.25)} size={140} color={GRN} weight={900}>24</Label>
      <Label x={1350} y={215} start={at(scene, 0, 0.35)} size={50} color={VIO} weight={900}>same edge</Label>
      <Label x={1350} y={300} start={at(scene, 0, 0.4)} size={140} color={VIO} weight={900}>6</Label>
      <Eq x={780} y={590} tex={T`24 + 6 = 30`} start={at(scene, 0, 0.55)} size={110} color={C.ink} />
      <Answer x={1480} y={660} value="D" start={e} chime={CHIME} />
      <Confetti x={1480} y={660} start={e} seed={3} />
    </>
  );
};

// ---------- solution 2: halves ----------
const SolHalves: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const t0 = L(0, 0.12), dt = 22;
  const path = 'ABCGHDA';
  const firstHalf = mk('ABCG', t0, dt, { n: true });
  const secondHalf = mk('GHDA', t0 + 3 * dt, dt, { col: BLU, n: false }).map((s, i) => ({ ...s, n: i + 4 }));
  return (
    <>
      <Win from={0} to={L(1)}>
        <Cube segs={[...firstHalf, ...secondHalf]} rings={{ G: VIO }} ant={antAlong(f, path, t0, dt)} house={0} />
        <Chip x={1380} y={250} start={L(0, 0.45)} color={ORG} size={52}>3 moves out</Chip>
        <Chip x={1380} y={350} start={L(0, 0.8)} color={BLU} size={52}>3 moves home</Chip>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Cube segs={[...mk('ABCG', -50, 1), ...mk('ADHG', L(1, 0.35), 22, { col: BLU })]} rings={{ G: VIO }} ant={{ c: 'A' }} house={0} />
        <Chip x={1380} y={250} start={L(1, 0.1)} color={BLU} size={52}>read it backwards</Chip>
        <Chip x={1380} y={350} start={L(1, 0.5)} color={VIO} size={52}>3 moves out from home</Chip>
      </Win>
      <Win from={L(2)}>
        <Cube segs={mk('ABCG', -50, 1)} ant={{ c: 'A' }} house={0} />
        <Chip x={1000} y={240} start={L(2, 0.25)} color={GRN} size={52}>3 choices</Chip>
        <Chip x={1320} y={240} start={L(2, 0.45)} color={VIO} size={52}>2</Chip>
        <Chip x={1520} y={240} start={L(2, 0.62)} color={AMB} size={52}>2</Chip>
        <Eq x={1350} y={420} tex={T`3 \times 2 \times 2 = 12`} start={L(2, 0.82)} size={88} color={OK} />
      </Win>
    </>
  );
};

// ---------- solution 2: ends ----------
const SolEnds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const diag: [string, string][] = [['A', 'C'], ['A', 'F'], ['A', 'H']];
  return (
    <>
      <Win from={0} to={L(1)}>
        <Cube dots={{ C: AMB, F: AMB, H: AMB }} rings={{ C: AMB, F: AMB, H: AMB }} ant={{ c: 'A' }} house={0} />
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          {diag.map(([a, b], i) => (
            <line key={i} x1={CUBE[a][0]} y1={CUBE[a][1]} x2={CUBE[b][0]} y2={CUBE[b][1]} stroke={AMB} strokeWidth={6} strokeDasharray="2 14" strokeLinecap="round" opacity={ease(f, L(0, 0.35 + 0.12 * i), 12)} />
          ))}
        </svg>
        <Label x={930} y={585} start={L(0, 0.45)} size={44} color={AMB} weight={900}>2 walks</Label>
        <Label x={665} y={415} start={L(0, 0.57)} size={38} color={AMB} weight={900}>2 walks</Label>
        <Label x={165} y={125} start={L(0, 0.69)} size={44} color={AMB} weight={900}>2 walks</Label>
        <Chip x={1380} y={250} start={L(0, 0.2)} color={AMB} size={54}>after 2 moves</Chip>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Cube segs={[...mk('ABC', L(1, 0.05), 22), { a: 'C', b: 'G', t: L(1, 0.4), col: VIO }, { a: 'C', b: 'D', t: L(1, 0.6), col: GRN }]} dots={{ G: VIO, D: GRN }} ant={antAlong(f, 'ABC', L(1, 0.05), 22)} house={0} />
        <Chip x={1380} y={250} start={L(1, 0.3)} color={VIO} size={52}>to the far corner G</Chip>
        <Chip x={1380} y={350} start={L(1, 0.55)} color={GRN} size={52}>next to home</Chip>
      </Win>
      <Win from={L(2)}>
        <Cube dots={{ G: VIO, B: GRN, D: GRN, E: GRN }} rings={{ G: VIO }} ant={{ c: 'A' }} house={0} />
        <Chip x={1050} y={210} start={L(2, 0.2)} color={VIO} size={52}>G: 6</Chip>
        <Chip x={1280} y={210} start={L(2, 0.4)} color={GRN} size={52}>B: 2</Chip>
        <Chip x={1500} y={210} start={L(2, 0.55)} color={GRN} size={52}>D: 2</Chip>
        <Chip x={1720} y={210} start={L(2, 0.7)} color={GRN} size={52}>E: 2</Chip>
        <Eq x={1380} y={380} tex={T`6 + 2 + 2 + 2 = 12`} start={L(2, 0.82)} size={80} color={OK} />
      </Win>
    </>
  );
};

// ---------- solution 2: join ----------
const SolJoin: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const six = ['C', 'C', 'F', 'F', 'H', 'H'];
  return (
    <>
      <Win from={0} to={L(1)}>
        <Cube segs={[...mk('ABCG', L(0, 0.2), 22), ...mk('ADHG', L(0, 0.4), 22, { col: BLU })]} rings={{ G: VIO }} ant={{ c: 'A' }} house={0} />
        <Chip x={1380} y={260} start={L(0, 0.7)} color={VIO} size={52}>both halves meet at G</Chip>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Win from={0} to={L(1, 0.5)}>
          <Cube segs={[...sd(mk('ABCG', -50, 1), 1), ...sd(mk('ADCG', -50, 1, { col: BLU }), -1)]} rings={{ G: VIO }} ant={{ c: 'A' }} house={0} />
          <Cross x={cp('G')[0] + 90} y={cp('G')[1] + 140} start={L(1, 0.1)} />
          <Chip x={1380} y={260} start={L(1, 0.1)} color={RED} size={50}>both arrive on C G</Chip>
        </Win>
        <Win from={L(1, 0.5)}>
          <Cube segs={[...mk('ABCG', -50, 1), ...mk('ADHG', -50, 1, { col: BLU })]} rings={{ G: VIO }} ant={{ c: 'A' }} house={0} />
          <Tick x={1380} y={260} start={L(1, 0.55)}>one on C G, one on H G</Tick>
        </Win>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Cube glow={{ CG: '#e8e2ff', FG: '#e8e2ff', GH: '#e8e2ff' }} rings={{ G: VIO }} ant={{ c: 'A' }} house={0} />
        <Label x={805} y={400} start={L(2, 0.15)} size={52} color={VIO} weight={900}>2</Label>
        <Label x={720} y={290} start={L(2, 0.25)} size={52} color={VIO} weight={900}>2</Label>
        <Label x={548} y={155} start={L(2, 0.35)} size={52} color={VIO} weight={900}>2</Label>
        {six.map((c, i) => {
          const grey = f >= L(2, 0.7) && i === 1;
          const pick = f >= L(2, 0.55) && i === 0;
          return <Chip key={i} x={1000 + i * 150} y={290} start={L(2, 0.2 + 0.06 * i)} color={grey ? MUTE : pick ? ORG : VIO} size={52} soft={!pick}>{`${c}G`}</Chip>;
        })}
        <Label x={1390} y={400} start={L(2, 0.8)} size={52} color={OK} weight={900}>4 stay</Label>
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Cube rings={{ G: VIO }} ant={{ c: 'A' }} house={0} />
        <Eq x={1380} y={300} tex={T`6 \times 4 = 24`} start={L(3, 0.3)} size={100} color={VIO} />
      </Win>
      <Win from={L(4)} to={L(5)}>
        <Cube segs={[...mk('ADCB', L(4, 0.2), 22), ...mk('AEFB', L(4, 0.3), 22, { col: BLU })]} rings={{ B: VIO }} ant={{ c: 'A' }} house={0} />
        <Chip x={1380} y={250} start={L(4, 0.5)} color={VIO} size={52}>either half first</Chip>
        <Chip x={1380} y={360} start={L(4, 0.75)} color={OK} size={56}>2 ways</Chip>
      </Win>
      <Win from={L(5)} to={L(6)}>
        <Cube dots={{ B: VIO, D: VIO, E: VIO }} ant={{ c: 'A' }} house={0} />
        <Eq x={1380} y={280} tex={T`3 \times 2 = 6`} start={L(5, 0.2)} size={90} />
        <Eq x={1380} y={430} tex={T`24 + 6 = 30`} start={L(5, 0.6)} size={100} color={OK} />
        <Tick x={1380} y={580} start={L(5, 0.85)}>30 again</Tick>
      </Win>
      <Win from={L(6)} to={L(7)}>
        <Cube segs={mk('ABCGFBA', L(6, 0.1), 22)} rings={{ G: VIO }} faces={[{ cs: 'BCGF', t: L(6, 0.4), col: AMB }]} ant={{ c: 'A' }} house={0} />
        <Card x={930} y={200} w={480} h={460} start={L(6, 0.1)} color={VIO} />
        <Card x={1440} y={200} w={420} h={460} start={L(6, 0.2)} color={GRN} />
        <Label x={1170} y={225} start={L(6, 0.15)} size={110} color={VIO} weight={900}>24</Label>
        <Label x={1650} y={225} start={L(6, 0.25)} size={110} color={GRN} weight={900}>6</Label>
        <Label x={1170} y={380} start={L(6, 0.55)} size={50} color={GRN} weight={900} w={440}>18 loops</Label>
        <Chip x={1170 + (1 - ease(f, L(6, 0.4), 18)) * 300} y={490} start={L(6, 0.4)} color={AMB} size={46}>+ 6 lollipops</Chip>
        <Label x={1650} y={400} start={L(6, 0.7)} size={50} color={GRN} weight={900} w={380}>6 loops</Label>
      </Win>
      <Win from={L(7)}>
        <Cube ant={{ c: 'A' }} house={0} />
        <Chip x={1380} y={280} start={L(7, 0.2)} color={GRN} size={50}>shapes: see every walk</Chip>
        <Chip x={1380} y={410} start={L(7, 0.6)} color={VIO} size={50}>halves: short lists</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TCUBE = { sc: 0.64, tx: 170, ty: 250 };
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const head = (start: number, txt: string) => <Chip x={960} y={185} start={start} color={RED} size={60}>{txt}</Chip>;
  const tc = { sc: TCUBE.sc, tx: TCUBE.tx, ty: TCUBE.ty };
  return (
    <>
      <Win from={0} to={t[1]}>
        <Card x={170} y={150} w={1580} h={640} start={0} />
        {head(2, 'Choice C · 24')}
        <Cube {...tc} segs={mk('ABCGHDA', at(scene, 0, 0.1), 12)} />
        <Eq x={1230} y={310} tex={T`24`} start={at(scene, 0, 0.25)} size={140} />
        <Label x={1230} y={470} start={at(scene, 0, 0.55)} size={54} color={RED} weight={900}>loops only</Label>
        <Lolli x={1480} y={290} start={at(scene, 0, 0.7)} size={0.55} />
        <Label x={1230} y={560} start={at(scene, 0, 0.75)} size={54} color={MUTE} weight={900}>+ 6 missing</Label>
      </Win>
      <Win from={t[1]} to={t[2]}>
        <Card x={170} y={150} w={1580} h={640} start={t[1]} />
        {head(t[1] + 4, 'Choice A · 12')}
        <Cube {...tc} segs={[...mk('ABCGHDA', at(scene, 1, 0.2), 12, { off: true }), ...mk('ADHGCBA', at(scene, 1, 0.5), 12, { col: BLU, off: true })]} />
        <Eq x={1230} y={300} tex={T`12 \text{ loops}`} start={at(scene, 1, 0.25)} size={100} />
        <Chip x={1230} y={470} start={at(scene, 1, 0.55)} color={VIO} size={60}>× 2 directions</Chip>
        <Label x={1230} y={580} start={at(scene, 1, 0.75)} size={50} color={RED} weight={900}>counted only once</Label>
      </Win>
      <Win from={t[2]} to={t[3]}>
        <Card x={170} y={150} w={1580} h={640} start={t[2]} />
        {head(t[2] + 4, 'Choice B · 18')}
        <Eq x={1100} y={310} tex={T`12 + 6 = 18`} start={at(scene, 2, 0.3)} size={110} />
        <Strike x={1100} y={418} w={640} start={at(scene, 2, 0.55)} />
        <Label x={1100} y={500} start={at(scene, 2, 0.65)} size={60} color={RED} weight={900}>the 12 needs × 2</Label>
        <Eq x={1100} y={600} tex={T`24 + 6 = 30`} start={at(scene, 2, 0.88)} size={80} color={OK} />
      </Win>
      <Win from={t[3]}>
        <Card x={170} y={150} w={1580} h={640} start={t[3]} />
        {head(t[3] + 4, 'Choice E · 36')}
        <Cube {...tc} segs={[...sd(mk('ABCG', at(scene, 3, 0.3), 10), 1), ...sd(mk('ADCG', at(scene, 3, 0.4), 10, { col: BLU }), -1)]} />
        <Eq x={1230} y={300} tex={T`6 \times 6 = 36`} start={at(scene, 3, 0.15)} size={110} />
        <Cross x={cp('G', TCUBE.sc, TCUBE.tx, TCUBE.ty)[0] + 70} y={cp('G', TCUBE.sc, TCUBE.tx, TCUBE.ty)[1] + 120} start={at(scene, 3, 0.7)} size={80} />
        <Label x={1230} y={480} start={at(scene, 3, 0.7)} size={54} color={RED} weight={900} w={800}>both halves arrive on C G: turning straight back</Label>
      </Win>
      {f < 0 && t[4]}
    </>
  );
};

// ---------- variant: triangle prism ----------
const VTEXT = 'An ant starts at corner P of a triangle prism. Each move, it walks along one edge to a neighboring corner, and never goes straight back along the edge it just used. In how many ways can it make exactly 5 moves and end at P?';
const PEDGES = ['PQ', 'QR', 'RP', 'ST', 'TU', 'US', 'PS', 'QT', 'RU'];

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tx = 840;
  const ev: Record<string, number> = {};
  PEDGES.forEach((e, i) => { ev[e] = L(0, 0.15 + 0.07 * i); });
  const tBA = L(1, 0.6);
  return (
    <>
      <QCard x={60} y={190} w={1130} sz={44}>
        An ant starts at <Mark on={L(1, 0.3)}>corner P</Mark> of a triangle prism. Each move, it walks along one edge to a neighboring corner, and never goes <Mark on={L(1, 0.7)}>straight back</Mark> along the edge it just used. In how many ways can it make <Mark on={L(2, 0.3)}>exactly 5 moves</Mark> and <Mark on={L(2, 0.7)}>end at P</Mark>?
      </QCard>
      <Prism tx={tx} appear={ev} segs={[{ a: 'P', b: 'Q', t: L(1, 0.4), off: f >= tBA }, { a: 'Q', b: 'P', t: tBA, col: RED, dash: true, off: true }]} ant={antAlong(f, 'PQ', L(1, 0.4), 20)} />
      <Cross x={PRISM.P[0] + tx + 200} y={PRISM.P[1] - 55} start={tBA + 14} size={80} />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={190} w={820} sz={42}>{VTEXT}</QCard>
    <Prism tx={380} ant={{ c: 'P' }} />
    <Countdown scene={scene} seconds={5} x={1660} y={600} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const e = lineEnd(scene, 5);
  const wins: [string, number, number, string][] = [
    ['PQTURP', L(0, 0.15), L(1), ORG],
    ['PQTUSP', L(1, 0.02), L(1, 0.25), ORG],
    ['PQRUSP', L(1, 0.25), L(1, 0.5), ORG],
    ['PRUTSP', L(1, 0.5), L(1, 0.75), BLU],
    ['PRQTSP', L(1, 0.75), L(2), BLU],
  ];
  const dt = 14;
  const rows: [number, string, string, string][] = [
    [L(0, 0.75), 'out Q, home R', '1', GRN], [L(1, 0.25), 'out Q, home S', '2', VIO], [L(1, 0.7), 'out R, home S', '2', BLU],
  ];
  return (
    <>
      {wins.map(([p, a, b, col], i) => (
        <Win key={i} from={a} to={i === 0 ? b : b}>
          <Prism segs={mk(p, a + 4, i ? 7 : dt, { col, hop: i ? 7 : undefined })} ant={antAlong(f, p, a + 4, i ? 7 : dt, i ? 7 : 12)} />
        </Win>
      ))}
      <Win from={L(2)} to={L(3)}><Prism ant={{ c: 'P' }} /></Win>
      <Win from={L(3)} to={L(4)}>
        <Win from={0} to={L(3, 0.55)}><Prism segs={[{ a: 'P', b: 'S', t: L(3, 0.05), col: VIO, off: true }, ...mk('STUS', L(3, 0.15), 18, { col: ORG }), { a: 'S', b: 'P', t: L(3, 0.45), col: VIO, off: true }]} ant={{ c: 'P' }} /></Win>
        <Win from={L(3, 0.55)}><Prism segs={[{ a: 'P', b: 'S', t: -50, col: VIO, off: true }, ...mk('SUTS', L(3, 0.6), 18, { col: BLU }), { a: 'S', b: 'P', t: L(3, 0.85), col: VIO, off: true }]} ant={{ c: 'P' }} /></Win>
      </Win>
      <Win from={L(4)}>
        <Prism segs={[...mk('PQRPQ', L(4, 0.1), 22), { a: 'Q', b: 'P', t: L(4, 0.62), col: RED, dash: true, off: true }]} ant={antAlong(f, 'PQRPQ', L(4, 0.1), 22)} />
        <Cross x={PRISM.P[0] + 240} y={PRISM.P[1] - 60} start={L(4, 0.7)} size={80} />
      </Win>
      {rows.map(([s, txt, n, col], i) => (
        <Win key={i} from={s - 1} to={L(4)}>
          <Chip x={1330} y={190 + i * 95} start={s} color={col} size={44} soft>{txt}</Chip>
          <Chip x={1640} y={190 + i * 95} start={s + 6} color={col} size={44}>{n}</Chip>
        </Win>
      ))}
      <Win from={L(2)} to={L(4)}>
        <Eq x={1380} y={500} tex={T`1 + 2 + 2 = 5`} start={L(2, 0.1)} size={80} />
        <Eq x={1380} y={620} tex={T`5 \times 2 = 10`} start={L(2, 0.55)} size={86} color={OK} />
      </Win>
      <Win from={L(3)}>
        <Chip x={1300} y={738} start={L(3, 0.6)} color={VIO} size={50}>2 lollipops</Chip>
      </Win>
      <Win from={L(4)} to={L(5)}>
        <Chip x={1450} y={300} start={L(4, 0.5)} color={RED} size={46}>stick to Q or R fails</Chip>
      </Win>
      <Win from={L(5)}>
        <Eq x={1400} y={300} tex={T`10 + 2 = 12`} start={L(5, 0.3)} size={100} />
        <Answer x={1650} y={650} value="12" start={e} chime={CHIME} />
        <Confetti x={1650} y={650} start={e} seed={7} />
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={L(1)}>
        <Cube sc={0.7} tx={140} ty={120} letters={false} segs={[...mk('ABCGHDA', L(0, 0.2), 10, { off: true }), ...mk('ADHGCBA', L(0, 0.45), 10, { col: BLU, off: true })]} />
        <Cube sc={0.7} tx={950} ty={120} letters={false} segs={[{ a: 'A', b: 'B', t: L(0, 0.55), col: VIO, off: true }, ...mk('BCGFB', L(0, 0.65), 10), { a: 'B', b: 'A', t: L(0, 0.75), col: VIO, off: true }]} faces={[{ cs: 'BCGF', t: L(0, 0.7), col: AMB }]} />
        <Label x={380} y={700} start={L(0, 0.2)} size={58} color={ORG} weight={900}>loops: both directions</Label>
        <Label x={1330} y={700} start={L(0, 0.6)} size={58} color={VIO} weight={900}>lollipops</Label>
      </Win>
      <SignOff start={L(1, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-split': SolSplit,
  'sol1-tree': SolTree,
  'sol1-loops': SolLoops,
  'sol1-lollipop': SolLollipop,
  'sol1-answer': SolAnswer,
  'sol2-halves': SolHalves,
  'sol2-ends': SolEnds,
  'sol2-join': SolJoin,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the cube, the ant on A with a house, one orange arrow A→B and a no-U-turn sign at B. No walk, no numbers, no choices.
export const Thumb: React.FC = () => {
  const sc = 1.0, tx = -130, ty = -135;
  const B = cp('B', sc, tx, ty);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Six moves', <span key="h" style={{ color: RED }}>home?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 640 }}>
        <Cube sc={sc} tx={tx} ty={ty} segs={[{ a: 'A', b: 'B', t: -50, hop: 1 }]} ant={{ c: 'A' }} house={-50} />
        <svg width={120} height={120} viewBox="0 0 120 120" style={{ position: 'absolute', left: B[0] - 70, top: B[1] - 150 }}>
          <circle cx={60} cy={60} r={52} fill="#fff" stroke={RED} strokeWidth={12} />
          <path d="M40 78 V48 a20 20 0 0 1 40 0 V78" fill="none" stroke="#333" strokeWidth={9} strokeLinecap="round" />
          <path d="M70 66 L80 80 L90 66" fill="none" stroke="#333" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M22 22 L98 98" stroke={RED} strokeWidth={12} strokeLinecap="round" />
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
