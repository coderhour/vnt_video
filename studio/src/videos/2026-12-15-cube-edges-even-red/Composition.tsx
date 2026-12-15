import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-cube-edges-even-red';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = '#ef4343';
const GREY = '#c8ccd2';
const MUT = '#8d9ab3';
const AMB = C.amber;
const BLU = C.blue;

// ---------- generic wireframe figure (cube or prism) ----------
type Pt = [number, number];
type Pts = Record<string, Pt>;
type G = { x: number; y: number; k: number };
type Edge = [string, string];
type Seg = [string, string, number, number?, string?]; // a, b, start, end, colour
const G0: G = { x: 420, y: 760, k: 1 };
const cubePts = (g: G): Pts => {
  const o: Pts = {};
  for (let c = 0; c < 8; c++) {
    const x = c & 1, y = (c >> 1) & 1, z = (c >> 2) & 1;
    o[`${x}${y}${z}`] = [g.x + g.k * (320 * x + 150 * y), g.y - g.k * (110 * y + 320 * z)];
  }
  return o;
};
const CUBE_E: Edge[] = (() => {
  const o: Edge[] = [];
  for (let c = 0; c < 8; c++) for (let b = 0; b < 3; b++) {
    const d = c ^ (1 << b);
    if (d > c) { const k = (n: number) => `${n & 1}${(n >> 1) & 1}${(n >> 2) & 1}`; o.push([k(c), k(d)]); }
  }
  return o;
})();
const FACE: Record<string, string[]> = {
  top: ['001', '101', '111', '011'], bottom: ['000', '100', '110', '010'], front: ['000', '100', '101', '001'],
  back: ['010', '110', '111', '011'], left: ['000', '010', '011', '001'], right: ['100', '110', '111', '101'],
};
const fe = (f: string[]): Edge[] => f.map((c, i) => [c, f[(i + 1) % f.length]] as Edge);
/** Staggered red segments. */
const seq = (es: Edge[], start: number, gap = 0, end?: number, col?: string): Seg[] => es.map(([a, b], i) => [a, b, start + i * gap, end, col]);

const vis = (f: number, s: number, e?: number) => ease(f, s, 8) * (e === undefined ? 1 : 1 - ease(f, e - 8, 8));
const ptsOf = (pts: Pts, k: string) => pts[k];

const Fig: React.FC<{
  pts: Pts; edges: Edge[]; red?: Seg[]; glow?: Seg[]; col?: Seg[]; dashed?: Seg[]; ends?: Seg[];
  tags?: [string, string, number, string, number?, number?][]; // a, b, start, label, end, t along the edge
  badges?: [string, string, number, number?][]; rings?: [string, number, number?, string?][];
  faces?: [string[], number, number?, string?][]; checker?: number; sw?: number; w?: number; h?: number; show?: number;
}> = ({ show = -100, pts, edges, red = [], glow = [], col = [], dashed = [], ends = [], tags = [], badges = [], rings = [], faces = [], checker, sw = 1, w = 1920, h = 1080 }) => {
  const f = useCurrentFrame();
  const all = Object.values(pts);
  const cx = all.reduce((s, p) => s + p[0], 0) / all.length, cy = all.reduce((s, p) => s + p[1], 0) / all.length;
  const part = (a: Pt, b: Pt, p: number): Pt => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  const line = (s: Seg, i: number, width: number, color: string, extra?: React.SVGProps<SVGLineElement>) => {
    const A = pts[s[0]], B = pts[s[1]];
    if (f < s[2]) return null;
    const e = part(A, B, ease(f, s[2], 12));
    return <line key={i} x1={A[0]} y1={A[1]} x2={e[0]} y2={e[1]} stroke={s[4] ?? color} strokeWidth={width} strokeLinecap="round" opacity={vis(f, s[2], s[3])} {...extra} />;
  };
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, show, 8) }} width={w} height={h}>
      {faces.map(([fc, s, e, c], i) => f >= s && (
        <polygon key={i} points={fc.map((k) => pts[k].join(',')).join(' ')} fill={c ?? 'rgba(123,97,255,0.14)'} opacity={vis(f, s, e)} />
      ))}
      {edges.map(([a, b], i) => <line key={i} x1={pts[a][0]} y1={pts[a][1]} x2={pts[b][0]} y2={pts[b][1]} stroke={GREY} strokeWidth={9 * sw} strokeLinecap="round" />)}
      {glow.map((s, i) => line(s, i, 30 * sw, 'rgba(12,194,129,0.35)'))}
      {col.map((s, i) => line(s, i, 13 * sw, GRN))}
      {red.map((s, i) => line(s, i, 14 * sw, RED))}
      {dashed.map((s, i) => line(s, i, 6 * sw, MUT, { strokeDasharray: '14 12' }))}
      {ends.map(([a, b, s, e], i) => {
        if (f < s) return null;
        const A = pts[a], B = pts[b];
        return [0.16, 0.84].map((t, j) => { const p = part(A, B, t); return <circle key={`${i}${j}`} cx={p[0]} cy={p[1]} r={11} fill={AMB} stroke="#fff" strokeWidth={3} opacity={vis(f, s + j * 4, e)} />; });
      })}
      {tags.map(([a, b, s, label, e, t = 0.5], i) => {
        if (f < s) return null;
        const p = part(pts[a], pts[b], t);
        return (
          <g key={i} transform={`translate(${p[0]} ${p[1]}) scale(${pop(f, s)})`} opacity={vis(f, s, e)}>
            <circle r={27 * sw} fill={VIO} stroke="#fff" strokeWidth={4} />
            <text textAnchor="middle" y={13 * sw} fontSize={36 * sw} fontWeight={900} fill="#fff">{label}</text>
          </g>
        );
      })}
      {Object.entries(pts).map(([k, p]) => {
        if (checker !== undefined && f >= checker) {
          const light = k.split('').reduce((s, c) => s + +c, 0) % 2 === 0;
          const r = 22 * sw;
          return <circle key={k} cx={p[0]} cy={p[1]} r={r} fill={light ? '#fff' : '#333'} stroke="#333" strokeWidth={5} opacity={ease(f, checker, 10)} />;
        }
        return <circle key={k} cx={p[0]} cy={p[1]} r={12 * sw} fill="#9aa3b5" />;
      })}
      {rings.map(([k, s, e, c], i) => f >= s && (
        <circle key={i} cx={pts[k][0]} cy={pts[k][1]} r={34 * sw} fill="none" stroke={c ?? MUT} strokeWidth={7} opacity={vis(f, s, e)} />
      ))}
      {badges.map(([k, t, s, e], i) => {
        if (f < s) return null;
        const p = pts[k];
        let dx = p[0] - cx, dy = p[1] - cy;
        const n = Math.hypot(dx, dy) || 1;
        dx = (dx / n) * 56; dy = (dy / n) * 56;
        const bad = t.includes('✗');
        const q = t === '?';
        const colr = bad ? RED : q ? VIO : OK;
        return (
          <g key={i} transform={`translate(${p[0] + dx} ${p[1] + dy}) scale(${Math.min(1.1, pop(f, s))})`} opacity={vis(f, s, e)}>
            <circle r={bad ? 40 : 34} fill={colr} stroke="#fff" strokeWidth={4} />
            <text textAnchor="middle" y={bad ? 13 : 15} fontSize={bad ? 40 : 46} fontWeight={900} fill="#fff">{t}</text>
          </g>
        );
      })}
    </svg>
  );
};

const Cube: React.FC<Omit<React.ComponentProps<typeof Fig>, 'pts' | 'edges'> & { g?: G }> = ({ g = G0, ...rest }) => <Fig pts={cubePts(g)} edges={CUBE_E} {...rest} />;

const Walker: React.FC<{ pts: Pts; path: string[]; start: number; step: number; end?: number }> = ({ pts, path, start, step, end }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const n = path.length - 1;
  const t = f - start;
  const i = Math.min(n - 1, Math.floor(t / step));
  const u = Math.min(1, Math.max(0, (t - i * step) / Math.min(14, step - 4)));
  const e = u * u * (3 - 2 * u);
  const A = pts[path[i]], B = pts[path[i + 1]];
  return <circle cx={A[0] + (B[0] - A[0]) * e} cy={A[1] + (B[1] - A[1]) * e} r={20} fill={VIO} stroke="#fff" strokeWidth={5} opacity={vis(f, start, end)} style={{ filter: 'drop-shadow(0 4px 8px rgba(30,40,80,0.35))' }} />;
};
const WalkerSvg: React.FC<React.ComponentProps<typeof Walker>> = (p) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}><Walker {...p} /></svg>
);

// ---------- text pieces ----------
const T: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translate(${center ? '-50%' : '0'}, ${(1 - p) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: p * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.08, p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
type Part = [string, number, string?];
const Say: React.FC<{ x: number; y: number; parts: Part[]; size?: number; end?: number; color?: string }> = ({ x, y, parts, size = 56, end = INF, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'baseline', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, c], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)`, fontSize: size, fontWeight: 800, lineHeight: 1.15, color: c ?? color }}>{t}</span>
      ))}
    </div>
  );
};
const Stamp: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - 54, top: y - 54, width: 108, height: 108, borderRadius: '50%', border: `10px solid ${RED}`, color: RED, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 78, fontWeight: 900, background: '#fff', transform: `rotate(-10deg) scale(${Math.min(1.12, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7) }}>✗</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

// ---------- question card and choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; s1?: number; s2?: number; s3?: number; size?: number }> = ({ x, y, w, s1 = -10, s2 = -10, s3 = -10, size = 48 }) => {
  const f = useCurrentFrame();
  const sp = (s: number, t: string) => <span style={{ opacity: ease(f, s, 10) }}>{t} </span>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 700, lineHeight: 1.35, opacity: ease(f, s1 - 4, 8) }}>
      {sp(s1, "Some of a cube's 12 edges are colored red, maybe none, maybe all.")}
      {sp(s2, 'At every corner, an even number of its 3 edges must be red.')}
      {sp(s3, 'How many ways can this be done?')}
    </div>
  );
};
const CHOICES = ['16', '32', '64', '128', '4096'];
const ChoiceRow: React.FC<{ x: number; y: number; w?: number; pulses?: number[]; start?: number; greenAt?: number }> = ({ x, y, w = 880, pulses = [], start = 0, greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 14, opacity: ease(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: 50, fontWeight: 800, lineHeight: 1.2, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : MUT, marginRight: 8 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- shared cube patterns ----------
const TOP4 = fe(FACE.top);
const EX_RED: Edge[] = [['000', '100'], ['100', '101'], ['101', '001'], ['001', '011'], ['011', '111'], ['111', '110'], ['110', '010'], ['010', '000']];
const SAME = (es: Edge[], start: number, end?: number): Seg[] => es.map(([a, b]) => [a, b, start, end]);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const order = ['000', '100', '110', '010', '001', '101', '111', '011'];
  return (
    <>
      <Cube red={seq(TOP4, 0, 3)} badges={order.map((k, i) => [k, k[2] === '1' ? '2' : '0', 6 + i * 14] as [string, string, number])} />
      <Chip x={1000} y={260} start={L1 + 4} color={GRN} size={74}>More than 50?</Chip>
      <Chip x={1000} y={420} start={L1 + 36} color={VIO} size={74}>Fewer?</Chip>
      <Chip x={1000} y={600} start={L1 + 66} color={AMB} size={60}>Guess now!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 0), L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const flash: Seg[] = CUBE_E.map(([a, b], i) => [a, b, L1 + 2 + i * 13, L1 + 2 + i * 13 + 16, VIO]);
  const n = Math.max(0, Math.min(12, Math.floor((f - (L1 + 2)) / 13) + 1));
  const corner: Seg[] = [['000', '100', L2 + 10, L3 - 4, VIO], ['000', '010', L2 + 20, L3 - 4, VIO], ['000', '001', L2 + 30, L3 - 4, VIO]];
  const pulses = [L4 + 8, L4 + 70, L4 + 130, L5 + 6, L5 + 80];
  return (
    <>
      <Cube glow={[]} col={[...flash, ...corner]} rings={[['000', L2 + 4, L3, VIO]]} />
      {f >= L1 && f < L2 && <T x={420} y={170} start={L1} end={L2} center size={64} color={VIO}>{n} edges</T>}
      <QCard x={1000} y={120} w={880} />
      <ChoiceRow x={1000} y={560} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Inset: React.FC<{ x: number; y: number; on: [boolean, boolean, boolean]; start: number; label: string; bad: boolean }> = ({ x, y, on, start, label, bad }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const k = 0.5;
  const ends: Pt[] = [[x + 320 * k * 0.9, y], [x + 150 * k * 1.2, y - 110 * k * 1.2], [x, y - 320 * k * 0.8]];
  const col = bad ? RED : OK;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {ends.map((e, i) => <line key={i} x1={x} y1={y} x2={e[0]} y2={e[1]} stroke={on[i] ? RED : GREY} strokeWidth={on[i] ? 14 : 9} strokeLinecap="round" />)}
        <circle cx={x} cy={y} r={14} fill="#9aa3b5" />
      </svg>
      <div style={{ position: 'absolute', left: x - 20, top: y + 30, fontSize: 64, fontWeight: 900, color: col, whiteSpace: 'nowrap', transform: `scale(${Math.min(1.08, pop(f, start))})`, transformOrigin: '0 50%' }}>{label}</div>
    </div>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 2);
  const X = [1030, 1250, 1470, 1690];
  return (
    <>
      <Cube rings={[['000', at(scene, 1, 0.1), undefined, VIO]]} col={[['000', '100', at(scene, 1, 0.15), undefined, VIO], ['000', '010', at(scene, 1, 0.2), undefined, VIO], ['000', '001', at(scene, 1, 0.25), undefined, VIO]]} />
      <T x={1000} y={180} start={at(scene, 1)} size={56} weight={900}>Edges at one corner</T>
      <Inset x={X[0]} y={600} on={[false, false, false]} start={at(scene, 1, 0.35)} label="0 ✓" bad={false} />
      <Inset x={X[1]} y={600} on={[true, false, true]} start={at(scene, 1, 0.7)} label="2 ✓" bad={false} />
      <Inset x={X[2]} y={600} on={[false, true, false]} start={L1 + 6} label="1 ✗" bad />
      <Inset x={X[3]} y={600} on={[true, true, true]} start={at(scene, 2, 0.55)} label="3 ✗" bad />
    </>
  );
};

// ---------- try1 ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Cube g={{ x: 70, y: 660, k: 0.62 }} sw={0.7} />
    <QCard x={420} y={100} w={960} />
    <ChoiceRow x={420} y={500} w={960} />
    <Countdown scene={scene} seconds={5} x={1640} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: loops ----------
const LOOP_PATH = ['000', '100', '101', '001', '011', '111', '110', '010', '000'];
const SolLoops: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const pts = cubePts(G0);
  const s1 = 22, w1 = L1 + 8;
  const w4 = L4 + 12, s4 = 26;
  const pulse: Seg[] = [
    ...LOOP_PATH.slice(0, -1).map((a, i) => [a, LOOP_PATH[i + 1], w1 + i * s1, w1 + (i + 1) * s1 + 8, VIO] as Seg),
  ];
  return (
    <>
      <Cube red={seq(EX_RED, 4, 4)} glow={[...pulse, ...EX_RED.map(([a, b]) => [a, b, L2, L3] as Seg)]} checker={L4 - 4} />
      <WalkerSvg pts={pts} path={LOOP_PATH} start={w1} step={s1} end={L2 + 20} />
      <WalkerSvg pts={pts} path={LOOP_PATH} start={w4} step={s4} end={L4 + 237} />
      <T x={1000} y={200} start={L1 + 6} end={L2} size={52} color={VIO}>one red edge to leave by</T>
      <T x={1000} y={200} start={L2 + 10} end={L3} size={72} weight={900} color={GRN}>closed loop</T>
      <T x={1000} y={200} start={L3 + 10} end={L4} size={56} weight={900}>≤ 2 red per corner</T>
      <T x={1000} y={300} start={at(scene, 3, 0.45)} end={L4} size={56} weight={900} color={RED}>→ ≤ 8 red edges</T>
      <T x={1000} y={420} start={at(scene, 3, 0.7)} end={L4} size={56} color={MUT}>8 corners × 2 ÷ 2 = 8</T>
      <T x={1000} y={200} start={L4 + 8} size={56} weight={900}>○ light  ● dark corner</T>
      <T x={1000} y={300} start={L4 + 70} size={56} weight={900} color={VIO}>light → dark → light</T>
      <T x={1000} y={420} start={at(scene, 4, 0.55)} size={60} weight={900} color={GRN}>even number of edges</T>
    </>
  );
};

// ---------- sol1-four ----------
const TILE_POS: [number, number][] = [[1020, 640], [1320, 640], [1620, 640], [1020, 830], [1320, 830], [1620, 830]];
const FACES6 = ['top', 'bottom', 'front', 'back', 'left', 'right'];
const SolFour: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const t0 = L1 + 36, gap = 17;
  const cnt = Math.max(0, Math.min(6, Math.floor((f - t0) / gap) + 1));
  return (
    <>
      <Cube red={seq(TOP4, L1 + 4, 4)} />
      <Chip x={1000} y={170} start={at(scene, 0, 0.5)} color={GRN} size={52}>0 red edges: 1</Chip>
      {FACES6.map((fc, i) => (
        <Cube key={fc} show={t0 + i * gap - 4} g={{ x: TILE_POS[i][0], y: TILE_POS[i][1] - 40, k: 0.3 }} sw={0.55} red={seq(fe(FACE[fc]), t0 + i * gap, 3)} />
      ))}
      {cnt > 0 && <T x={1700} y={300} start={t0} size={80} weight={900} color={VIO}>×{cnt}</T>}
      <Chip x={1000} y={290} start={at(scene, 1, 0.6)} color={GRN} size={52}>4 red edges: 6</Chip>
    </>
  );
};

// ---------- sol1-six ----------
const SIX_A: Edge[] = [['001', '101'], ['001', '011'], ['101', '111'], ['010', '011'], ['110', '111'], ['010', '110']];
const SIX_B: Edge[] = [['100', '101'], ['101', '001'], ['001', '011'], ['011', '010'], ['010', '110'], ['110', '100']];
const SolSix: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const c12 = Math.max(0, Math.min(12, Math.floor((f - (L2 + 14)) / 5) + 1));
  const c4 = Math.max(0, Math.min(4, Math.floor((f - (L3 + 90)) / 16) + 1));
  return (
    <>
      <Cube
        faces={[[FACE.top, L1 + 4, L2 + 40, 'rgba(60,131,246,0.16)'], [FACE.back, L1 + 4, L2 + 40, 'rgba(245,159,10,0.18)']]}
        red={[...seq(SIX_A, L1 + 14, 12, L3 - 2), ...seq(SIX_B, L3 + 24, 10, L4 - 2),
          ...(f >= L4 ? [['100', '101', L4 + 70, undefined] as Seg] : [])]}
        glow={[['000', '100', L2 + 4, L3 - 2, 'rgba(245,159,10,0.5)']]}
        dashed={[['000', '111', L3 + 4, L4 - 2]]}
        rings={[['000', L1 + 4, L3, MUT], ['100', L1 + 4, L3, MUT], ['000', L3 + 4, L4, MUT], ['111', L3 + 4, L4, MUT], ['000', L4 + 4, undefined, MUT], ['110', L4 + 4, undefined, MUT]]}
        badges={[['100', '1 ✗', L4 + 84]]}
      />
      <T x={1000} y={170} start={8} size={56} weight={900}>6 red edges, skips 2 corners</T>
      <Chip x={1000} y={730} start={at(scene, 0, 0.45)} end={L1} color={AMB} size={56}>2 loops: 4 + 4 = 8 &gt; 6</Chip>
      <Chip x={1000} y={290} start={L2 + 70} color={GRN} size={50}>6 red, around 2 faces: 12</Chip>
      {c12 > 0 && <T x={1760} y={292} start={L2 + 14} size={72} weight={900} color={VIO}>×{c12}</T>}
      <Chip x={1000} y={410} start={L3 + 150} color={GRN} size={50}>6 red, zig-zag: 4</Chip>
      {c4 > 0 && <T x={1760} y={412} start={L3 + 90} size={72} weight={900} color={VIO}>×{c4}</T>}
      <T x={1000} y={560} start={L4 + 70} size={60} weight={900} color={RED}>✗ fails: that corner has 1</T>
    </>
  );
};

// ---------- sol1-eight ----------
const U_RED: Edge[] = [['000', '010'], ['100', '110'], ['000', '001'], ['100', '101'], ['001', '101'], ['010', '011'], ['110', '111'], ['011', '111']];
const SolEight: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const tint1 = 'rgba(123,97,255,0.16)', tint2 = 'rgba(245,159,10,0.2)';
  const pairs: [string, string][] = [['top', 'bottom'], ['left', 'right'], ['front', 'back']];
  const p0 = L4 + 20, pg = 56;
  const f = useCurrentFrame();
  const c3 = Math.max(0, Math.min(3, Math.floor((f - p0) / pg) + 1));
  return (
    <>
      <Cube
        faces={[
          ...['bottom', 'front', 'back'].map((k, i) => [FACE[k], 8 + i * 12, L1, tint1] as [string[], number, number, string]),
          ...['top', 'left', 'right'].map((k, i) => [FACE[k], L1 + 4 + i * 8, L4 - 4, tint2] as [string[], number, number, string]),
        ]}
        red={[...seq(U_RED, 24, 6, L4 - 4), ...pairs.flatMap(([a, b], i) => seq([...fe(FACE[a]), ...fe(FACE[b])], p0 + i * pg, 0, i < 2 ? p0 + (i + 1) * pg - 2 : undefined))]}
      />
      <T x={1000} y={170} start={L1 + 10} end={L4} size={56} weight={900} color={VIO}>same loop, 2 U shapes</T>
      <T x={1000} y={290} start={L2 + 30} size={60} weight={900}>6 × 2 = 12 U shapes</T>
      <T x={1000} y={400} start={L3 + 20} size={60} weight={900}>12 ÷ 2 = 6</T>
      <Chip x={1000} y={510} start={L3 + 80} color={GRN} size={50}>8 red, one loop: 6</Chip>
      {c3 > 0 && <T x={1720} y={620} start={p0} size={72} weight={900} color={VIO}>×{c3}</T>}
      <Chip x={1000} y={620} start={at(scene, 4, 0.85)} color={GRN} size={50}>8 red, two squares: 3</Chip>
    </>
  );
};

// ---------- sol1-total ----------
const SolTotal: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const vals = ['1', '6', '12', '4', '6', '3'];
  const fr = [0.3, 0.42, 0.52, 0.66, 0.78, 0.9];
  const cols = [MUT, GRN, GRN, VIO, GRN, VIO];
  let x = 360;
  return (
    <>
      {vals.map((v, i) => {
        const cx = x;
        x += 100 + v.length * 60 + 30;
        return (
          <span key={i}>
            <Chip x={cx} y={300} start={at(scene, 0, fr[i])} color={cols[i]} size={100}>{v}</Chip>
            {i < 5 && <T x={cx + 50 + v.length * 60 + 28} y={304} start={at(scene, 0, fr[i + 1] - 0.05)} size={90} color={MUT}>+</T>}
          </span>
        );
      })}
      <T x={960} y={520} start={L1 + 6} center size={170} weight={900} color={OK}>= 32</T>
      <Chip x={960} y={760} center start={L1 + 70} color={OK} size={64}>B ✓</Chip>
      <Chime start={at(scene, 1, 1)} />
    </>
  );
};

// ---------- solution 2 ----------
const FREE: Edge[] = [...TOP4, ['000', '100']];
const SolFree: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  return (
    <>
      <Cube
        glow={FREE.map(([a, b], i) => [a, b, L1 + 24 + i * 16] as Seg)}
        red={[['001', '101', L2 + 36], ['011', '111', L2 + 46], ['001', '011', L2 + 56], ['000', '100', L2 + 66]]}
      />
      <Chip x={1000} y={200} start={at(scene, 0, 0.55)} color={GRN} size={64}>free</Chip>
      <Chip x={1240} y={200} start={at(scene, 0, 0.8)} color={VIO} size={64}>forced</Chip>
      <T x={1000} y={380} start={L2 + 2} size={72} weight={900} color={GRN}>5 free edges</T>
      <T x={1000} y={500} start={L2 + 70} size={52} color={MUT}>an example: 4 of them red</T>
    </>
  );
};

const TAGS_ALL: [string, string, number, string, number?, number?][] = [];
const SolForced: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const t1 = L1 + 10, t2 = L1 + 56, t3 = L1 + 100, t4 = L1 + 140;
  const tFL = L2 + 20, tBL = L3 + 12, tBR = L3 + 76;
  const redBase: Seg[] = SAME([['001', '101'], ['011', '111'], ['001', '011'], ['000', '100']], 0);
  const forcedRed: Seg[] = [['100', '101', t2], ['110', '111', t4], ['000', '010', tFL + 20], ['010', '110', tBL + 30]];
  const tags: typeof TAGS_ALL = [
    ['000', '001', t1, '1'], ['100', '101', t2, '2'], ['010', '011', t3, '3'], ['110', '111', t4, '4'],
    ['000', '010', tFL + 20, '5', undefined, 0.3], ['010', '110', tBL + 30, '6', undefined, 0.25], ['100', '110', tBR + 14, '7'],
  ];
  return (
    <>
      <Cube
        red={[...redBase, ...forcedRed]}
        tags={tags}
        badges={[
          ['001', '2', at(scene, 0, 0.3)], ['101', '1 ✗', at(scene, 0, 0.5), t2 + 4], ['011', '2', at(scene, 0, 0.65)], ['111', '1 ✗', at(scene, 0, 0.8), t4 + 4],
          ['101', '2', t2 + 4], ['111', '2', t4 + 4],
          ['000', '1 ✗', tFL - 6, tFL + 28], ['000', '2', tFL + 28],
          ['010', '1 ✗', tBL - 6, tBL + 36], ['010', '2', tBL + 36],
          ['110', '2', tBR - 4],
        ]}
      />
      <T x={1000} y={170} start={at(scene, 1, 0.1)} end={L2} size={52} weight={900} color={RED}>one red on top → vertical red</T>
      <T x={1000} y={260} start={at(scene, 1, 0.55)} end={L2} size={52} weight={900} color={GRN}>zero or two → stays grey</T>
      <T x={1000} y={170} start={L2 + 8} size={52} weight={900}>1 red so far → forced red</T>
      <T x={1000} y={260} start={L3 + 8} size={52} weight={900} color={VIO}>forced edges 1 to 7</T>
    </>
  );
};

// ---------- sol2-last ----------
const SolLast: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const order = ['001', '101', '011', '111', '000', '010', '110'];
  const tagsAll: typeof TAGS_ALL = [
    ['000', '001', 0, '1'], ['100', '101', 0, '2'], ['010', '011', 0, '3'], ['110', '111', 0, '4'],
    ['000', '010', 0, '5', undefined, 0.3], ['010', '110', 0, '6', undefined, 0.25], ['100', '110', 0, '7'],
  ];
  return (
    <>
      <Cube
        red={SAME(EX_RED, -20)}
        tags={tagsAll}
        ends={EX_RED.map(([a, b], i) => [a, b, L1 + 40 + i * 10] as Seg)}
        badges={[['100', '?', 4, L2 + 4], ...order.map((k, i) => [k, '2', L2 + 6 + i * 14] as [string, string, number]), ['100', '2', L2 + 6 + 7 * 14 + 26] as [string, string, number]]}
      />
      <T x={1000} y={180} start={L1 + 70} size={52} weight={900}>red ends = 2 × red edges</T>
      <T x={1000} y={270} start={L1 + 118} size={60} weight={900} color={GRN}>→ even</T>
      <T x={1000} y={400} start={L3 + 20} size={46} weight={900}>each free choice → exactly 1 coloring</T>
      <Say x={1000} y={520} size={58} parts={[['2', L4 + 4], ['×', L4 + 10], ['2', L4 + 24], ['×', L4 + 30], ['2', L4 + 44], ['×', L4 + 50], ['2', L4 + 64], ['×', L4 + 70], ['2', L4 + 84], ['= 2⁵', L4 + 106, GRN], ['= 32', at(scene, 4, 0.82), OK]]} />
      <Chip x={1000} y={680} start={L5 + 20} color={VIO} size={52}>free first, then forced</Chip>
      <Chime start={at(scene, 4, 1)} />
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; start: number; end: number; letter: string }> = ({ y, start, end, letter }) => (
  <T x={1000} y={y} start={start} end={end} size={60} weight={900} color={MUT}>Choice {letter}</T>
);
const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  // card C cube animation
  const tTop = L2 + 70, tFront = L2 + 130;
  const FRONT_NEW: Edge[] = [['000', '100'], ['100', '101'], ['001', '000']];
  const SHARED: Edge = ['001', '101'];
  const allE = CUBE_E;
  const verts: Edge[] = [['000', '001'], ['100', '101'], ['010', '011'], ['110', '111']];
  const D7: Edge[] = [...verts, ['000', '010'], ['010', '110'], ['100', '110']];
  const E5: Edge[] = [['000', '100'], ['100', '110'], ['011', '111'], ['010', '011'], ['101', '111']];
  return (
    <>
      <Cube
        red={[
          ...seq(TOP4.filter(([a, b]) => !(a === SHARED[0] && b === SHARED[1])), tTop, 5, L3 - 4),
          ['001', '101', tTop, tFront + 24],
          ...seq(FRONT_NEW, tFront, 8, L3 - 4),
          // L3: all six faces flip -> every edge twice
          ...allE.map(([a, b], i) => [a, b, L3 + 8 + i * 3, L3 + 120] as Seg),
          // D
          ...seq(D7, L4 + 6, 8, L5 - 4),
          // E
          ...seq(E5, L5 + 6, 6),
        ]}
        glow={[['001', '101', tFront + 6, tFront + 40, 'rgba(245,159,10,0.5)']]}
        badges={[['001', '1 ✗', L4 + 92, L5 - 4], ['101', '1 ✗', L4 + 92, L5 - 4], ['011', '1 ✗', L4 + 92, L5 - 4], ['111', '1 ✗', L4 + 92, L5 - 4]]}
      />
      {/* A */}
      <TrapCard y={170} start={4} end={L2} letter="A" />
      <Say x={1000} y={260} size={58} end={L2} parts={[['12 − 8 = 4 free', at(scene, 0, 0.5), C.ink]]} />
      <Say x={1000} y={350} size={58} end={L2} parts={[['2⁴ = 16', at(scene, 0, 0.8), C.ink]]} />
      <Stamp x={1520} y={380} start={at(scene, 0, 0.92)} end={L2} />
      <T x={1000} y={470} start={L1 + 6} end={L2} size={50} weight={800} color={VIO} w={850}>the last corner checks itself</T>
      <T x={1000} y={540} start={at(scene, 1, 0.45)} end={L2} size={54} weight={900} color={GRN}>only 7 forced: 12 − 7 = 5</T>
      {/* C */}
      <TrapCard y={170} start={L2 + 4} end={L4} letter="C" />
      <T x={1000} y={260} start={L2 + 12} end={L3} size={50} color={MUT}>flip the edges around a face</T>
      <T x={1000} y={330} start={tFront + 30} end={L3} size={50} weight={900} color={AMB}>shared edge flips twice → grey</T>
      <Say x={1000} y={430} size={58} end={L3} parts={[['6 faces → 2⁶ = 64', at(scene, 2, 0.8), C.ink]]} />
      <Stamp x={1700} y={540} start={at(scene, 2, 0.92)} end={L3} />
      <T x={1000} y={260} start={L3 + 8} end={L4} size={46} weight={900} color={AMB}>all 6 faces: every edge twice → blank</T>
      <T x={1000} y={400} start={at(scene, 3, 0.55)} end={L4} size={58} weight={900} color={GRN}>each pattern twice: 64 ÷ 2 = 32</T>
      {/* D */}
      <TrapCard y={170} start={L4 + 4} end={L5} letter="D" />
      <T x={1000} y={260} start={L4 + 20} end={L5} size={50} color={VIO}>the 7 forced edges, all red</T>
      <Say x={1000} y={360} size={58} end={L5} parts={[['2⁷ = 128', at(scene, 4, 0.5), C.ink]]} />
      <Stamp x={1420} y={390} start={at(scene, 4, 0.7)} end={L5} />
      <T x={1000} y={470} start={L4 + 92} end={L5} size={50} weight={900} color={RED}>top corners: 1 red ✗</T>
      {/* E */}
      <TrapCard y={170} start={L5 + 4} end={INF} letter="E" />
      <Say x={1000} y={280} size={58} parts={[['2¹² = 4096', at(scene, 5, 0.45), C.ink]]} />
      <Stamp x={1560} y={310} start={at(scene, 5, 0.65)} />
      <T x={1000} y={400} start={at(scene, 5, 0.75)} size={52} weight={900} color={RED}>no rule at all</T>
    </>
  );
};

// ---------- variant (triangular prism) ----------
const PR: Pts = { a: [420, 760], b: [820, 760], c: [670, 640], A: [420, 460], B: [820, 460], C: [670, 340] };
const PR_E: Edge[] = [['a', 'b'], ['b', 'c'], ['c', 'a'], ['A', 'B'], ['B', 'C'], ['C', 'A'], ['a', 'A'], ['b', 'B'], ['c', 'C']];
const PR_PTS_SMALL: Pts = Object.fromEntries(Object.entries(PR).map(([k, p]) => [k, [p[0] - 330, p[1] - 80] as Pt])) as Pts;
const Variant: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Fig pts={PR} edges={PR_E} />
      <T x={1000} y={190} start={at(scene, 0, 0.45)} size={60} weight={900}>6 corners, 9 edges</T>
      <T x={1000} y={290} start={at(scene, 0, 0.75)} size={60} weight={900} color={VIO}>3 at each corner</T>
      <div style={{ position: 'absolute', left: 1000, top: 420, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.35, opacity: ease(useCurrentFrame(), L1 + 6, 10) }}>
        Even number of red edges at every corner. How many ways?
      </div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig pts={PR_PTS_SMALL} edges={PR_E} />
    <div style={{ position: 'absolute', left: 520, top: 180, width: 760, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.35 }}>
      Even number of red edges at every corner. How many ways?
    </div>
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const free: Edge[] = [['A', 'B'], ['B', 'C'], ['C', 'A'], ['a', 'b']];
  const t = L1 + 10;
  return (
    <>
      <Fig
        pts={PR} edges={PR_E}
        glow={free.map(([a, b], i) => [a, b, 8 + i * 14] as Seg)}
        red={[['A', 'B', 70], ['B', 'C', 78], ['a', 'b', 86], ['a', 'A', t + 4], ['c', 'C', t + 84], ['b', 'c', L1 + 128]]}
        tags={[['a', 'A', t, '1'], ['b', 'B', t + 40, '2'], ['c', 'C', t + 80, '3'], ['a', 'c', L1 + 110, '4'], ['b', 'c', L1 + 128, '5', undefined, 0.3]]}
        badges={[['c', '2', L2 + 10]]}
      />
      <Chip x={1000} y={200} start={14} color={GRN} size={60}>free</Chip>
      <Chip x={1200} y={200} start={L1 + 8} color={VIO} size={60}>forced</Chip>
      <T x={1000} y={400} start={L3 + 20} size={72} weight={900}>4 free → 2⁴ = 16</T>
      <Chime start={at(scene, 3, 1)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const forced: Edge[] = [['000', '001'], ['100', '101'], ['010', '011'], ['110', '111'], ['000', '010'], ['010', '110'], ['100', '110']];
  return (
    <>
      <T x={1000} y={180} start={6} end={L2} w={850} size={58} weight={900}>Free edges first,<br />the odd-or-even rule<br />forces the rest.</T>
      <Cube
        col={[...FREE.map(([a, b], i) => [a, b, L1 + 6 + i * 8, undefined, GRN] as Seg), ...forced.map(([a, b], i) => [a, b, at(scene, 1, 0.45) + i * 8, undefined, VIO] as Seg)]}
      />
      <Chip x={1000} y={520} start={L1 + 8} color={GRN} size={56}>5 free</Chip>
      <Chip x={1280} y={520} start={at(scene, 1, 0.5)} color={VIO} size={56}>7 forced</Chip>
      <T x={1000} y={660} start={at(scene, 1, 0.78)} size={60} weight={900}>12 = 5 + 7 → 2⁵</T>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-loops': SolLoops,
  'sol1-four': SolFour,
  'sol1-six': SolSix,
  'sol1-eight': SolEight,
  'sol1-total': SolTotal,
  'sol2-free': SolFree,
  'sol2-forced': SolForced,
  'sol2-last': SolLast,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the zig-zag 6-loop on a big cube, 0/2 badges. No answer, no choices, no count.
const ZIG: Edge[] = SIX_B;
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['More Than', <span key="n"><span style={{ color: RED }}>50</span>?</span>]}>
    <div style={{ position: 'relative', width: 680, height: 640 }}>
      <Cube
        g={{ x: 100, y: 510, k: 0.95 }} sw={1.1} w={680} h={640}
        red={seq(ZIG, -100)}
        badges={Object.keys(cubePts(G0)).map((k) => [k, k === '000' || k === '111' ? '0' : '2', -100] as [string, string, number])}
      />
    </div>
  </ThumbFrame>
);

export type { Scene };
