import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Mark } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { NUNITO } from '../../lib/fonts';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-commuting-shuffles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MUT = '#8d9ab3';
const AF = 'rgba(245, 159, 10, 0.22)';
const VF = 'rgba(123, 97, 255, 0.14)';
const RF = 'rgba(239, 67, 67, 0.12)';

type XY = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const pol = (cx: number, cy: number, r: number, deg: number): XY => [cx + r * Math.cos(rad(deg)), cy + r * Math.sin(rad(deg))];

// ---------- generic building blocks ----------
const Layer: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start: number; end?: number; center?: boolean }> = ({ x, y, tex, size = 60, color = C.ink, start, end = INF, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - p) * 18}px)`, opacity: p * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Two renderings of one row stacked exactly; the second fades in at `swap`. */
const TexSwap: React.FC<{ x: number; y: number; a: string; b: string; size?: number; start: number; swap: number; colorB?: string }> = ({ x, y, a, b, size = 56, start, swap, colorB = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 12);
  const s = ease(f, swap, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'grid', whiteSpace: 'nowrap', opacity: p, transform: `translateY(${(1 - p) * 18}px)` }}>
      <div style={{ gridArea: '1 / 1', opacity: 1 - s }}><Tex tex={a} size={size} /></div>
      <div style={{ gridArea: '1 / 1', opacity: s }}><Tex tex={b} size={size} color={colorB} /></div>
    </div>
  );
};

const PillAt: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 44, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.08, p)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; letter: string; value: string; start: number }> = ({ x, y, letter, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', lineHeight: 1.05, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <div style={{ fontSize: 56 }}>{letter}</div>
      <div style={{ fontSize: 100 }}>{value}</div>
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CheckMark: React.FC<{ x: number; y: number; start: number; r?: number; color?: string; cross?: boolean }> = ({ x, y, start, r = 30, color = OK, cross = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x - r - 4, top: y - r - 4, overflow: 'visible' }} width={2 * r + 8} height={2 * r + 8} viewBox={`${-r - 4} ${-r - 4} ${2 * r + 8} ${2 * r + 8}`}>
      <g transform={`scale(${pop(f, start)})`}>
        <circle r={r} fill={cross ? RED : color} />
        {cross ? (
          <path d={`M ${-r * 0.4} ${-r * 0.4} L ${r * 0.4} ${r * 0.4} M ${r * 0.4} ${-r * 0.4} L ${-r * 0.4} ${r * 0.4}`} stroke="#fff" strokeWidth={r * 0.28} strokeLinecap="round" />
        ) : (
          <path d={`M ${-r * 0.5} 0 L ${-r * 0.1} ${r * 0.4} L ${r * 0.55} ${-r * 0.4}`} stroke="#fff" strokeWidth={r * 0.28} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        )}
      </g>
    </svg>
  );
};

const ChoiceRow: React.FC<{ cx: number; y: number; start: (i: number) => number; hl?: number; size?: number }> = ({ cx, y, start, hl = -1, size = 46 }) => {
  const f = useCurrentFrame();
  const items = ['96', '105', '120', '144', '576'];
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 20 }}>
      {items.map((t, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: hl === i ? 'rgba(239,67,67,0.12)' : '#fff', border: `4px solid ${hl === i ? RED : 'transparent'}`, borderRadius: 18, padding: '8px 22px', display: 'flex', alignItems: 'center', gap: 12, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: MUT, fontSize: 36 }}>{'ABCDE'[i]}</span>
          {t}
        </div>
      ))}
    </div>
  );
};

// ---------- arrow pictures ----------
const headPts = (ex: number, ey: number, tx: number, ty: number, hl: number, hw: number) => {
  const nx = -ty, ny = tx;
  return `${ex},${ey} ${ex - tx * hl + (nx * hw) / 2},${ey - ty * hl + (ny * hw) / 2} ${ex - tx * hl - (nx * hw) / 2},${ey - ty * hl - (ny * hw) / 2}`;
};

type Pos = Record<number, XY>;
const P4 = (cx: number, cy: number, r: number): Pos => ({ 1: [cx, cy - r], 2: [cx + r, cy], 3: [cx, cy + r], 4: [cx - r, cy] });

/** Straight (or bent) arrow from point a to point b, leaving a gap at both ends for the chips. */
const Arr: React.FC<{ a: XY; b: XY; nr: number; gap?: number; color?: string; p?: number; bend?: number; w?: number; o?: number }> = ({ a, b, nr, gap, color = GRN, p = 1, bend = 0, w = 7, o = 1 }) => {
  if (p <= 0 || o <= 0) return null;
  const g = gap ?? nr + 8;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;
  const sx = a[0] + ux * g, sy = a[1] + uy * g;
  const ex = b[0] - ux * (g + 2), ey = b[1] - uy * (g + 2);
  const mx = (sx + ex) / 2 - uy * bend * len, my = (sy + ey) / 2 + ux * bend * len;
  const tl = Math.hypot(ex - mx, ey - my) || 1;
  return (
    <g opacity={o}>
      <path d={`M ${sx} ${sy} Q ${mx} ${my} ${ex} ${ey}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, p)} />
      {p >= 0.97 && <polygon points={headPts(ex, ey, (ex - mx) / tl, (ey - my) / tl, w * 3.4, w * 2.8)} fill={color} />}
    </g>
  );
};

const Loop: React.FC<{ x: number; y: number; dir: number; rb: number; rl: number; color?: string; o?: number; w?: number }> = ({ x, y, dir, rb, rl, color = GRN, o = 1, w = 7 }) => {
  if (o <= 0) return null;
  const [cx, cy] = pol(x, y, rb + rl * 0.7, dir);
  const s = dir + 180 + 50, e = dir + 180 + 310;
  const [sx, sy] = pol(cx, cy, rl, s);
  const [ex, ey] = pol(cx, cy, rl, e);
  return (
    <g opacity={o}>
      <path d={`M ${sx} ${sy} A ${rl} ${rl} 0 1 1 ${ex} ${ey}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={headPts(ex, ey, -Math.sin(rad(e)), Math.cos(rad(e)), w * 3.6, w * 2.8)} fill={color} />
    </g>
  );
};

/** Clockwise arc arrow along a circle between two chips (angles in degrees). */
const ArcArrow: React.FC<{ cx: number; cy: number; r: number; a1: number; a2: number; color?: string; o?: number; p?: number; w?: number; rb: number }> = ({ cx, cy, r, a1, a2, color = GRN, o = 1, p = 1, w = 8, rb }) => {
  if (o <= 0 || p <= 0) return null;
  const gap = (((rb + 9) / r) * 180) / Math.PI;
  const s = a1 + gap, e = a2 - gap;
  const [sx, sy] = pol(cx, cy, r, s);
  const [ex, ey] = pol(cx, cy, r, e);
  return (
    <g opacity={o}>
      <path d={`M ${sx} ${sy} A ${r} ${r} 0 0 1 ${ex} ${ey}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, p)} />
      {p >= 0.97 && <polygon points={headPts(ex, ey, -Math.sin(rad(e)), Math.cos(rad(e)), w * 3.4, w * 2.8)} fill={color} />}
    </g>
  );
};

type Edge = { a: number; b: number; color?: string; p?: number; bend?: number; w?: number; o?: number };
type LoopD = { id: number; color?: string; o?: number };

const Node: React.FC<{ x: number; y: number; r: number; id?: number | string; fs?: number; fill?: string; stroke?: string; tc?: string; hl?: boolean; o?: number; s?: number }> = ({
  x, y, r, id, fs, fill = '#fff', stroke = '#aeb6c8', tc = C.ink, hl = false, o = 1, s = 1,
}) => {
  if (o <= 0 || s <= 0) return null;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
      {hl && <circle r={r + 11} fill="rgba(245, 159, 10, 0.4)" />}
      <circle r={r} fill={hl ? AF : fill} stroke={hl ? AMB : stroke} strokeWidth={r > 20 ? 5 : 3} />
      {id !== undefined && id !== '' && (
        <text textAnchor="middle" dominantBaseline="central" y={2} fontFamily={NUNITO} fontWeight={900} fontSize={fs ?? Math.round(r * 1.2)} fill={tc}>{id}</text>
      )}
    </g>
  );
};

/** One arrow picture: chips at `pos`, an arrow per edge, a small loop per fixed point. */
const Pic: React.FC<{ loopDir?: number; pos: Pos; edges?: Edge[]; loops?: LoopD[]; nr?: number; fs?: number; w?: number; hl?: number[]; plain?: boolean; o?: number; gap?: number; rl?: number }> = ({
  loopDir, pos, edges = [], loops = [], nr = 44, fs, w = 7, hl = [], plain = false, o = 1, gap, rl,
}) => {
  const ids = Object.keys(pos).map(Number);
  const cen: XY = [ids.reduce((s, i) => s + pos[i][0], 0) / ids.length, ids.reduce((s, i) => s + pos[i][1], 0) / ids.length];
  return (
    <g opacity={o}>
      {edges.map((e, i) => <Arr key={i} a={pos[e.a]} b={pos[e.b]} nr={nr} gap={gap} color={e.color} p={e.p} bend={e.bend} w={e.w ?? w} o={e.o} />)}
      {loops.map((l) => {
        const [px, py] = pos[l.id];
        const dir = loopDir ?? (Math.atan2(py - cen[1], px - cen[0]) * 180) / Math.PI;
        return <Loop key={l.id} x={px} y={py} dir={dir} rb={nr} rl={rl ?? Math.round(nr * 0.68)} color={l.color} o={l.o} w={w} />;
      })}
      {ids.map((i) => <Node key={i} x={pos[i][0]} y={pos[i][1]} r={nr} id={plain ? '' : i} fs={fs} hl={hl.includes(i)} />)}
    </g>
  );
};

// ---------- the shapes ----------
type Shape = { name: string; loops: number[]; edges: [number, number][] };
const SHAPES: Shape[] = [
  { name: 'do nothing', loops: [1, 2, 3, 4], edges: [] },
  { name: 'one swap', loops: [3, 4], edges: [[1, 2], [2, 1]] },
  { name: 'two swaps', loops: [], edges: [[1, 2], [2, 1], [3, 4], [4, 3]] },
  { name: 'three-cycle', loops: [4], edges: [[1, 2], [2, 3], [3, 1]] },
  { name: 'four-cycle', loops: [], edges: [[1, 2], [2, 3], [3, 4], [4, 1]] },
];
const SHAPE_PIC = (s: Shape, pos: Pos, bendSwap = 0.3, color = GRN, p = 1) => ({
  edges: s.edges.map(([a, b]): Edge => ({ a, b, color, p, bend: s.name.includes('swap') ? bendSwap : 0 })),
  loops: s.loops.map((id): LoopD => ({ id, color, o: p })),
});
const COUNTS = ['1', '6', '3', '8', '6'];
const KEEPS = ['24', '4', '8', '3', '4'];
const PRODS = ['1\\times24', '6\\times4', '3\\times8', '8\\times3', '6\\times4'];

// table geometry
const TY = (i: number) => 245 + 104 * i;
const CX = { icon: 200, label: 295, cnt: 640, keep: 790, prod: 915 };
const ICON = (cx: number, y: number): Pos => ({ 1: [cx - 84, y + 6], 2: [cx - 28, y + 6], 3: [cx + 28, y + 6], 4: [cx + 84, y + 6] });
const ICON_EDGES: Edge[][] = [
  [],
  [{ a: 1, b: 2, bend: 0.35 }, { a: 2, b: 1, bend: 0.35 }],
  [{ a: 1, b: 2, bend: 0.35 }, { a: 2, b: 1, bend: 0.35 }, { a: 3, b: 4, bend: 0.35 }, { a: 4, b: 3, bend: 0.35 }],
  [{ a: 1, b: 2 }, { a: 2, b: 3 }, { a: 3, b: 1, bend: 0.5 }],
  [{ a: 1, b: 2 }, { a: 2, b: 3 }, { a: 3, b: 4 }, { a: 4, b: 1, bend: 0.3 }],
];

type Tbl = { rows: number[]; cnt?: number[]; kh?: number; k?: number[]; ph?: number; p?: number[]; g24?: number[]; glow?: number; cur?: number };
const NEVER = INF;
const Table: React.FC<Tbl> = ({ rows, cnt = [], kh = NEVER, k = [], ph = NEVER, p = [], g24 = [], glow = NEVER, cur = -1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 90, top: 115, width: 940, height: 620, borderRadius: 30, background: '#fff', boxShadow: '0 8px 24px rgba(30,40,80,0.08)', opacity: ease(f, rows[0] - 10, 10) }} />
      <Label x={CX.cnt} y={128} center size={34} color={MUT} start={rows[0]}>shuffles</Label>
      <Label x={CX.keep} y={128} center size={34} color={VIO} start={kh}>keepers</Label>
      <Label x={CX.prod} y={128} center size={34} color={GRN} start={ph}>pairs</Label>
      {SHAPES.map((s, i) => {
        const y = TY(i);
        const o = ease(f, rows[i], 12);
        const pos = ICON(CX.icon, y);
        const pic = { edges: ICON_EDGES[i], loops: s.loops.map((id): LoopD => ({ id })) };
        return (
          <div key={i}>
            {cur === i && <div style={{ position: 'absolute', left: 105, top: y - 48, width: 910, height: 96, borderRadius: 22, background: AF }} />}
            <Layer>
              <Pic pos={pos} edges={pic.edges} loops={pic.loops} nr={11} w={4} gap={14} rl={9} o={o} plain loopDir={-90} />
            </Layer>
            <div style={{ position: 'absolute', left: CX.label + 20, top: y - 28, fontSize: 40, fontWeight: 800, opacity: o, whiteSpace: 'nowrap' }}>{s.name}</div>
            {f >= glow && <div style={{ position: 'absolute', left: CX.prod - 62, top: y - 36, width: 124, height: 72, borderRadius: 36, background: AF, opacity: ease(f, glow, 10) }} />}
            <TexAt x={CX.cnt} y={y - 36} center tex={COUNTS[i]} size={56} start={cnt[i] ?? NEVER} />
            <TexAt x={CX.keep} y={y - 36} center tex={KEEPS[i]} size={56} color={VIO} start={k[i] ?? NEVER} />
            <TexSwap x={CX.prod - 56} y={y - 36} a={PRODS[i]} b="24" size={46} start={p[i] ?? NEVER} swap={g24[i] ?? NEVER} />
          </div>
        );
      })}
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const R = 150, nr = 44, cy = 440;
  const A = P4(560, cy, R);
  const B = P4(1360, cy, R);
  // token hop between two chips
  const hop = (pts: XY[], times: number[]): XY => {
    let cur = pts[0];
    for (let i = 1; i < pts.length; i++) {
      const t = ease(f, times[i - 1], 10);
      cur = [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t];
      if (t < 1) return cur;
    }
    return cur;
  };
  const tokenA = hop([A[1], A[2], A[3]], [L(0, 0.35), L(0, 0.68)]);
  const tokenB = hop([B[1], B[2], B[1]], [L(1, 0.25), L(1, 0.6)]);
  const arcs = (cx: number, p: number, act: number) =>
    range(4).map((i) => <ArcArrow key={i} cx={cx} cy={cy} r={R} a1={-90 + i * 90} a2={-90 + (i + 1) * 90} rb={nr} p={p} o={i === act ? 1 : 0.28} />);
  return (
    <>
      <Label x={560} y={140} center size={56} weight={900} start={-20}>swap, then step</Label>
      <Label x={1360} y={140} center size={56} weight={900} start={-20}>step, then swap</Label>
      <Layer>
        {/* left: swap 1<->2 (purple chord), then the step 2 -> 3 (green) */}
        {arcs(560, ease(f, L(0, 0.5), 12), 1)}
        <Arr a={A[1]} b={A[2]} nr={nr} color={VIO} p={ease(f, L(0, 0.12), 14)} bend={0.12} w={9} />
        <Arr a={A[2]} b={A[1]} nr={nr} color={VIO} p={ease(f, L(0, 0.12), 14)} bend={0.12} w={9} />
        <Pic pos={A} nr={nr} />
        <circle cx={tokenA[0]} cy={tokenA[1]} r={nr + 12} fill="none" stroke={AMB} strokeWidth={9} />
        {/* right: step 1 -> 2 (green), then swap 2 -> 1 (purple) */}
        {arcs(1360, ease(f, L(1, 0.08), 14), 0)}
        <Arr a={B[2]} b={B[1]} nr={nr} color={VIO} p={ease(f, L(1, 0.45), 14)} bend={0.16} w={9} />
        <Pic pos={B} nr={nr} />
        <circle cx={tokenB[0]} cy={tokenB[1]} r={nr + 12} fill="none" stroke={AMB} strokeWidth={9} />
      </Layer>
      <Label x={560} y={655} center size={60} start={L(0, 0.78)}>ends on <span style={{ color: RED, fontSize: 84 }}>3</span></Label>
      <Label x={1360} y={655} center size={60} start={L(1, 0.62)}>ends on <span style={{ color: RED, fontSize: 84 }}>1</span></Label>
      <Label x={960} y={380} center size={150} weight={900} color={RED} start={L(1, 0.8)}>≠</Label>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cols = [-195, -65, 65, 195].map((d) => 960 + d);
  const to = [2, 1, 4, 3];
  const top = 215, bot = 355;
  const box = (x: number, y: number, t: number, start: number, color = C.ink) => {
    const p = ease(f, start, 10);
    return (
      <div key={`${x}-${y}`} style={{ position: 'absolute', left: x - 42, top: y, width: 84, height: 84, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: `4px solid ${color === C.ink ? '#cfd4e2' : color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color, opacity: p }}>{t}</div>
    );
  };
  return (
    <>
      <Label x={960} y={125} center size={50} start={L(0, 0.02)}>
        all 24 <b>one-to-one</b> functions <Tex tex="\{1,2,3,4\}\to\{1,2,3,4\}" size={54} />
      </Label>
      {range(4).map((i) => box(cols[i], top, i + 1, L(0, 0.1)))}
      {range(4).map((i) => box(cols[i], bot, to[i], L(0, 0.2 + i * 0.05), VIO))}
      <Layer>
        {range(4).map((i) => (
          <Arr key={i} a={[cols[i], top + 84]} b={[cols[to[i] - 1], bot]} nr={0} gap={4} color={VIO} w={5} p={ease(f, L(0, 0.15 + i * 0.05), 14)} />
        ))}
      </Layer>
      <Label x={1290} y={265} size={40} color={RED} start={L(0, 0.5)}>no repeats</Label>
      <Label x={960} y={475} center size={50} start={L(0, 0.6)}>how many ordered pairs <Tex tex="(\sigma,\tau)" size={54} /> are the same either way?</Label>
      <div style={{ position: 'absolute', left: 960, top: 560, transform: 'translateX(-50%)', whiteSpace: 'nowrap', opacity: ease(f, L(0, 0.8), 12) }}>
        <Mark on={L(3, 0.35)}><Tex tex="\sigma(\tau(x))=\tau(\sigma(x))" size={66} /></Mark>
        <span style={{ fontSize: 44, fontWeight: 800, marginLeft: 20 }}>for every x</span>
      </div>
      <ChoiceRow cx={960} y={700} start={(i) => L(0, 0.9 + i * 0.02)} hl={-1} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Label x={650} y={140} center size={120} weight={700} color={MUT} start={L(0, 0.05)}>(</Label>
      <Label x={960} y={150} center size={90} weight={700} color={MUT} start={L(0, 0.25)}>,</Label>
      <Label x={1270} y={140} center size={120} weight={700} color={MUT} start={L(0, 0.25)}>)</Label>
      <PillAt x={780} y={170} center color={VIO} size={80} start={L(0, 0.12)}><Tex tex="\sigma" size={80} color="#fff" /></PillAt>
      <PillAt x={1140} y={170} center color={VIO} size={80} start={L(0, 0.25)}><Tex tex="\tau" size={80} color="#fff" /></PillAt>
      <Label x={960} y={300} center size={42} color={C.ink} start={L(0, 0.5)}>order matters · may be equal</Label>
      <TexAt x={960} y={440} center tex="x\xrightarrow{\ \tau\ }\tau(x)\xrightarrow{\ \sigma\ }\sigma(\tau(x))" size={62} start={L(1, 0.2)} />
      <Label x={960} y={555} center size={90} weight={900} color={GRN} start={L(1, 0.5)}>=</Label>
      <TexAt x={960} y={690} center tex="x\xrightarrow{\ \sigma\ }\sigma(x)\xrightarrow{\ \tau\ }\tau(\sigma(x))" size={62} start={L(1, 0.65)} />
    </>
  );
};

const PauseQ: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => (
  <>
    {variant ? (
      <>
        <Label x={960} y={120} center size={52} start={-20}>5 numbers: how many pairs give the same result either way?</Label>
        <TexAt x={960} y={205} center tex="\{1,2,3,4,5\}\to\{1,2,3,4,5\}" size={62} start={-20} />
      </>
    ) : (
      <>
        <TexAt x={960} y={105} center tex="\sigma(\tau(x))=\tau(\sigma(x))" size={60} start={-20} />
        <ChoiceRow cx={960} y={205} start={() => -20} />
      </>
    )}
    <Countdown scene={scene} seconds={5} x={960} y={600} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <PauseQ scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseQ scene={scene} variant />;

// ---------- Solution 1 ----------
const RuleCard: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ ...fadeUp(f, start, 12), position: 'absolute', left: 1290, top: 108, width: 580, boxSizing: 'border-box', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 24, padding: '10px 22px', fontSize: 38, fontWeight: 800, lineHeight: 1.2, textAlign: 'center' }}>
      <span style={{ color: VIO }}>τ works</span> ⇔ renamed picture = same picture
    </div>
  );
};

const SolArrows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pos = P4(600, 480, 190);
  const nr = 44;
  const e = (a: number, b: number, start: number, extra: Partial<Edge> = {}): Edge => ({ a, b, p: ease(f, start, 14), ...extra });
  const l1 = f >= L(1, 0) && f < L(4, 0);
  const l3 = ease(f, L(3, 0.1), 10);
  const hlOn = ease(f, L(1, 0.15), 10);
  const edges: Edge[] = [
    e(1, 2, L(0, 0.15), hlOn > 0 && f < L(4, 0) ? { color: AMB, w: 12 } : {}),
    e(2, 3, L(0, 0.35)),
    e(3, 1, L(0, 0.55)),
  ];
  // rename demo: labels slide to tau(k) = k+1 (1->2->3->1, 4 stays)
  const dem = f >= L(4, 0.1);
  const slide = ease(f, L(4, 0.2), 30);
  const tau: Record<number, number> = { 1: 2, 2: 3, 3: 1, 4: 4 };
  return (
    <>
      <TexAt x={700} y={430} center tex="\sigma" size={96} color={GRN} start={L(0, 0.05)} />
      <Layer>
        <Pic pos={pos} edges={edges} loops={[{ id: 4, o: ease(f, L(0, 0.75), 12) }]} nr={nr} hl={l1 ? [1, 2] : []} plain={dem} />
        {/* purple twin arrow tau(a) -> tau(b): sigma's arrow 2 -> 3 (tau: 1->2, 2->3) */}
        {f >= L(3, 0.1) && f < L(4, 0) && <Arr a={pos[2]} b={pos[3]} nr={nr} color={VIO} w={13} p={l3} bend={0.12} />}
        {dem &&
          [1, 2, 3, 4].map((k) => {
            const a = pos[k], b = pos[tau[k]];
            return <Node key={k} x={a[0] + (b[0] - a[0]) * slide} y={a[1] + (b[1] - a[1]) * slide} r={nr - 6} id={k} fill={VF} stroke={VIO} tc={VIO} />;
          })}
      </Layer>
      {/* a, b tags */}
      <Label x={470} y={200} size={64} color={AMB} start={L(1, 0.15)} end={L(3, 0.1)}><Tex tex="a" size={64} color={AMB} /></Label>
      <Label x={845} y={330} size={64} color={AMB} start={L(1, 0.2)} end={L(3, 0.1)}><Tex tex="b" size={64} color={AMB} /></Label>
      <Label x={840} y={500} size={56} color={VIO} start={L(3, 0.1)} end={L(4, 0)}><Tex tex="\tau(a)" size={56} color={VIO} /></Label>
      <Label x={660} y={700} size={56} color={VIO} start={L(3, 0.1)} end={L(4, 0)}><Tex tex="\tau(b)" size={56} color={VIO} /></Label>
      {/* right panel */}
      <Win from={L(1, 0)} to={L(4, 0)}>
        <TexAt x={1030} y={300} tex="\sigma:\ a\to b" size={64} start={L(1, 0.2)} />
        <TexAt x={1030} y={420} tex="\sigma(\tau(a))=\tau(\sigma(a))" size={56} start={L(2, 0.15)} />
        <TexAt x={1030} y={510} tex="\phantom{\sigma(\tau(a))}=\tau(b)" size={56} start={L(2, 0.65)} />
        <TexAt x={1030} y={640} tex="\sigma:\ \tau(a)\to\tau(b)" size={64} color={VIO} start={L(3, 0.2)} />
      </Win>
      <TexAt x={1000} y={330} tex="\tau:\ 1\to2,\ 2\to3,\ 3\to1,\ 4\to4" size={48} color={VIO} start={L(4, 0.05)} />
      <PillAt x={1230} y={470} center color={OK} size={50} start={L(4, 0.72)}>✓ same picture</PillAt>
      <RuleCard start={L(4, 0.5)} />
    </>
  );
};

const SolShapes: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const cur = f < L(1, 0) ? -1 : f < L(2, 0) ? 0 : f < L(3, 0) ? 1 : f < L(4, 0) ? 2 : f < L(5, 0) ? 3 : f < L(6, 0) ? 4 : -1;
  const note = (i: number, label: string, tex: string, start: number) => (
    <Win from={L(i, 0)} to={i === 6 ? INF : L(i + 1, 0)}>
      <Label x={1110} y={330} size={46} color={MUT} start={start}>{label}</Label>
      <TexAt x={1110} y={410} tex={tex} size={70} start={start + 6} />
    </Win>
  );
  return (
    <>
      <Table rows={[L(0, 0.15), L(0, 0.3), L(0, 0.45), L(0, 0.6), L(0, 0.75)]} cnt={[L(1, 0.55), L(2, 0.7), L(3, 0.75), L(4, 0.8), L(5, 0.75)]} cur={cur} />
      {note(1, 'every number loops', '1', L(1, 0.3))}
      {note(2, 'pick the pair', '\\dbinom{4}{2}=6', L(2, 0.45))}
      {note(3, "1's partner: 2, 3 or 4", '3', L(3, 0.45))}
      {note(4, 'pick it, then a direction', '4\\times2=8', L(4, 0.35))}
      {note(5, 'start at 1, order the other three', '3\\times2\\times1=6', L(5, 0.35))}
      <TexAt x={330} y={765} tex="1+6+3+8+6=24" size={58} start={L(6, 0.55)} />
      <CheckMark x={1075} y={795} start={L(6, 0.8)} />
    </>
  );
};

const KeepCard: React.FC<{ children: React.ReactNode; from: number; to?: number; y: number; start: number; color?: string }> = ({ children, from, to = INF, y, start, color = C.ink }) => (
  <Win from={from} to={to}>
    <Label x={1110} y={y} size={44} color={color} start={start}>{children}</Label>
  </Win>
);

const SolKeepers: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const cur = f < L(1, 0) ? -1 : f < L(2, 0) ? 0 : f < L(4, 0) ? 1 : f < L(6, 0) ? 2 : f < L(8, 0) ? 3 : 4;
  const sq = P4(1470, 430, 105);
  const nr = 44;
  const tri: Pos = { 1: [1470, 300], 2: [1575, 480], 3: [1365, 480], 4: [1730, 400] };
  const sh = (s: Shape, pos: Pos) => {
    const pc = SHAPE_PIC(s, pos, 0.2);
    return <Pic pos={pos} edges={pc.edges} loops={pc.loops} nr={nr} />;
  };
  const halo = (cx: number, cy: number, rx: number, ry: number, rot: number, color: string, start: number, end = INF) => {
    const p = ease(f, start, 12) * (1 - ease(f, end - 6, 6));
    return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={color} strokeWidth={8} strokeDasharray="14 10" opacity={p} transform={`rotate(${rot} ${cx} ${cy})`} />;
  };
  const rotPills = (labels: string[], y: number, s0: number) =>
    labels.map((t, i) => (
      <PillAt key={i} x={1115 + i * 190} y={y} color={VIO} size={36} soft start={s0 + i * 14}>
        {t}
      </PillAt>
    ));
  const flipMini = (s: Shape, pos: Pos, start: number) => {
    const rev = { ...s, edges: s.edges.map(([a, b]): [number, number] => [b, a]) };
    const pc = SHAPE_PIC(rev, pos, 0.2, RED);
    return (
      <Win from={start}>
        <Layer>
          <Pic pos={pos} edges={pc.edges} loops={pc.loops.filter((l) => pos[l.id])} nr={14} w={4} gap={18} rl={10} plain />
        </Layer>
      </Win>
    );
  };
  const m12: XY = [1522, 378];
  const m34: XY = [1418, 483];
  return (
    <>
      <Table
        rows={[-50, -50, -50, -50, -50]}
        cnt={[-50, -50, -50, -50, -50]}
        kh={L(0, 0.35)}
        k={[L(1, 0.7), L(3, 0.85), L(5, 0.85), L(7, 0.7), L(8, 0.88)]}
        cur={cur}
      />
      <RuleCard start={-30} />
      <Label x={1110} y={300} size={46} color={VIO} w={720} start={L(0, 0.4)} end={L(1, 0)}>keepers = renamings that keep the picture</Label>
      {/* four loops */}
      <Win from={L(1, 0)} to={L(2, 0)}>
        <Layer>{sh(SHAPES[0], sq)}</Layer>
        <Label x={1470} y={670} center size={46} start={L(1, 0.4)}>every number has a loop</Label>
      </Win>
      {/* one swap + two loops */}
      <Win from={L(2, 0)} to={L(4, 0)}>
        <Layer>
          {sh(SHAPES[1], sq)}
          {halo(m12[0], m12[1], 125, 58, 45, VIO, L(2, 0.3), L(3, 0))}
          {halo(m34[0], m34[1], 125, 58, 45, AMB, L(3, 0.1))}
        </Layer>
        <Label x={1110} y={700} size={40} color={MUT} start={L(2, 0.35)} end={L(3, 0)}>two-way arrow → two-way arrow</Label>
        <Label x={1110} y={655} size={44} color={VIO} start={L(2, 0.45)}>pair {'{1, 2}'}: stay or flip → 2</Label>
        <Label x={1110} y={715} size={44} color={AMB} start={L(3, 0.35)}>loops {'{3, 4}'}: stay or trade → 2</Label>
        <TexAt x={1110} y={765} tex="2\times2=4" size={56} color={OK} start={L(3, 0.8)} />
      </Win>
      {/* two swaps */}
      <Win from={L(4, 0)} to={L(6, 0)}>
        <Layer>
          {sh(SHAPES[2], sq)}
          {halo(m12[0], m12[1], 125, 58, 45, VIO, L(4, 0.2))}
          {halo(m34[0], m34[1], 125, 58, 45, VIO, L(4, 0.3))}
          <Arr a={m12} b={m34} nr={0} gap={50} color={AMB} w={6} bend={0.25} p={ease(f, L(4, 0.55), 12)} />
          <Arr a={m34} b={m12} nr={0} gap={50} color={AMB} w={6} bend={0.25} p={ease(f, L(4, 0.7), 12)} />
        </Layer>
        <Label x={1110} y={665} size={44} color={AMB} start={L(4, 0.45)}>keep or trade the pairs → 2</Label>
        <Label x={1110} y={715} size={44} color={VIO} start={L(5, 0.15)}>flip inside each pair: 2 × 2 = 4</Label>
        <TexAt x={1110} y={765} tex="2\times4=8" size={56} color={OK} start={L(5, 0.7)} />
      </Win>
      {/* three-cycle */}
      <Win from={L(6, 0)} to={L(8, 0)}>
        <Layer>
          {sh(SHAPES[3], tri)}
          {halo(1730, 400, 75, 75, 0, AMB, L(6, 0.45))}
        </Layer>
        <Label x={1750} y={490} center size={40} color={AMB} start={L(6, 0.55)} end={L(7, 0)}>only loop</Label>
        {rotPills(['0 steps', '1 step', '2 steps'], 600, L(7, 0.12))}
        <PillAt x={1115} y={715} color={RED} size={38} soft start={L(7, 0.62)}>a flip reverses →</PillAt>
        {flipMini(SHAPES[3], { 1: [1610, 710], 2: [1660, 785], 3: [1560, 785] }, L(7, 0.62))}
        <CheckMark x={1760} y={750} start={L(7, 0.78)} cross />
      </Win>
      {/* four-cycle */}
      <Win from={L(8, 0)}>
        <Layer>{sh(SHAPES[4], sq)}</Layer>
        {rotPills(['0 steps', '1 step', '2 steps', '3 steps'], 600, L(8, 0.3))}
        <PillAt x={1115} y={735} color={RED} size={38} soft start={L(8, 0.72)}>a flip reverses →</PillAt>
        {flipMini(SHAPES[4], P4(1630, 760, 44), L(8, 0.72))}
        <CheckMark x={1770} y={760} start={L(8, 0.85)} cross />
      </Win>
    </>
  );
};

const SolTotal: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const ps = [0.02, 0.27, 0.46, 0.65, 0.84].map((t) => L(1, t));
  const g = [0.05, 0.15, 0.25, 0.35, 0.45].map((t) => L(2, t));
  return (
    <>
      <Table rows={[-50, -50, -50, -50, -50]} cnt={[-50, -50, -50, -50, -50]} kh={-50} k={[-50, -50, -50, -50, -50]} ph={L(0, 0.5)} p={ps} g24={g} />
      <Label x={1110} y={300} size={46} color={MUT} w={720} start={L(0, 0.3)} end={L(2, 0.4)}>shuffles × keepers = pairs</Label>
      <TexAt x={1110} y={430} tex="24\times5=120" size={84} color={OK} start={L(2, 0.68)} />
      <Badge x={1480} y={690} letter="C" value="120" start={L(3, 0.8)} />
      <Chime start={L(3, 0.8)} />
    </>
  );
};

// ---------- Solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const colX = (c: number) => 360 + 240 * c;
  const rowY = (r: number) => 550 + 58 * r;
  const pairs: [number, number][] = [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]];
  const small = (a: number, b: number): Shape => ({ name: '', loops: [1, 2, 3, 4].filter((x) => x !== a && x !== b), edges: [[a, b], [b, a]] });
  const mp = (cx: number, cy: number): Pos => P4(cx, cy, 46);
  const big = P4(960, 300, 90);
  return (
    <>
      {/* L0: the five 24s glow */}
      <Win from={0} to={L(1, 0)}>
        <Table rows={[-50, -50, -50, -50, -50]} cnt={[-50, -50, -50, -50, -50]} kh={-50} k={[-50, -50, -50, -50, -50]} ph={-50} p={[-50, -50, -50, -50, -50]} g24={[-50, -50, -50, -50, -50]} glow={L(0, 0.3)} />
        <Label x={1110} y={400} size={56} color={AMB} weight={900} w={720} start={L(0, 0.55)}>every row: 24!</Label>
      </Win>
      {/* L1: one swap picture, 24 renamings fly out */}
      <Win from={L(1, 0)} to={L(2, 0.1)}>
        <Layer>
          <Pic pos={big} edges={[{ a: 1, b: 2, color: GRN, bend: 0.3 }, { a: 2, b: 1, color: GRN, bend: 0.3 }]} loops={[{ id: 3 }, { id: 4 }]} nr={34} fs={38} w={6} />
        </Layer>
        <Label x={1110} y={250} size={42} color={VIO} start={L(1, 0.1)} end={L(2, 0)}>rename it all 24 ways</Label>
      </Win>
      {/* chips: row-major grid (L1) -> columns (L2) */}
      <Win from={L(1, 0.2)} to={L(4, 0)}>
        {range(24).map((i) => {
          const r0 = Math.floor(i / 6), c0 = i % 6;
          const c1 = Math.floor(i / 4), r1 = i % 4;
          const fly = ease(f, L(1, 0.25) + i * 3, 22);
          const sort = ease(f, L(2, 0.35) + c1 * 12, 24);
          const x0 = colX(c0), y0 = rowY(r0);
          const x1 = colX(c1), y1 = rowY(r1);
          const fx = 960 + (x0 - 960) * fly, fy = 300 + (y0 - 300) * fly;
          const x = fx + (x1 - x0) * sort, y = fy + (y1 - y0) * sort;
          return (
            <div key={i} style={{ position: 'absolute', left: x - 50, top: y - 22, width: 100, height: 44, boxSizing: 'border-box', borderRadius: 14, background: VF, border: `3px solid ${VIO}`, color: VIO, fontSize: 34, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: fly }}>
              <Tex tex="\tau" size={36} color={VIO} />
            </div>
          );
        })}
      </Win>
      {/* L2: six column pictures */}
      <Win from={L(2, 0.05)} to={L(4, 0)}>
        <Layer>
          {pairs.map(([a, b], c) => {
            const s = small(a, b);
            const pc = SHAPE_PIC(s, mp(colX(c), 380), 0.3);
            const o = ease(f, L(2, 0.25) + c * 9, 10);
            return <Pic key={c} pos={mp(colX(c), 380)} edges={pc.edges} loops={pc.loops} nr={15} w={4} gap={19} rl={10} plain o={o} />;
          })}
        </Layer>
        {pairs.map(([a, b], c) => (
          <TexAt key={c} x={colX(c)} y={446} center tex={`\\{${a},${b}\\}`} size={46} color={GRN} start={L(2, 0.3) + c * 9} />
        ))}
      </Win>
      <Win from={L(2, 0.05)} to={L(4, 0)}>
        <Layer>
          {pairs.map((_, c) => (
            <rect key={c} x={colX(c) - 75} y={rowY(0) - 38} width={150} height={58 * 3 + 76} rx={18} fill="none" stroke={f >= L(3, 0.2) + c * 6 ? AMB : '#cfd4e2'} strokeWidth={5} opacity={ease(f, L(2, 0.8), 12)} />
          ))}
        </Layer>
      </Win>
      {/* L3: four each */}
      {pairs.map((_, c) => (
        <Label key={c} x={colX(c)} y={rowY(3) + 38} center size={44} color={AMB} start={L(3, 0.3) + c * 8} end={L(4, 0)}>4 each</Label>
      ))}
      {/* L4: 6 x 4 = 24 */}
      <Win from={L(4, 0)} to={L(5, 0)}>
        <TexAt x={960} y={290} center tex="6\times4=24" size={96} color={OK} start={L(4, 0.15)} />
        <Label x={960} y={440} center size={50} color={C.ink} start={L(4, 0.55)} w={1500}>same for every shape: shuffles × keepers = 24</Label>
      </Win>
      {/* L5: five shapes x 24 */}
      <Win from={L(5, 0)} to={L(6, 0)}>
        <TexAt x={960} y={330} center tex="5\text{ shapes}\times24=120" size={96} color={OK} start={L(5, 0.45)} />
      </Win>
      <Win from={L(5, 0)} to={L(6, 0)}>
        <Layer>
          {SHAPES.map((s, i) => {
            const pos = P4(360 + i * 300, 560, 55);
            const pc = SHAPE_PIC(s, pos, 0.3);
            return <Pic key={i} pos={pos} edges={pc.edges} loops={pc.loops} nr={16} w={4} gap={19} rl={12} plain o={ease(f, L(5, 0.1) + i * 8, 10)} />;
          })}
        </Layer>
        {SHAPES.map((_, i) => (
          <Label key={i} x={360 + i * 300} y={650} center size={44} color={GRN} weight={900} start={L(5, 0.2) + i * 8}>24</Label>
        ))}
      </Win>
      {/* L6: tip */}
      <Win from={L(6, 0)}>
        <div style={{ position: 'absolute', left: 260, top: 300, width: 1400, boxSizing: 'border-box', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 30, padding: '40px 50px', textAlign: 'center', fontSize: 62, fontWeight: 900, lineHeight: 1.25, boxShadow: '0 8px 24px rgba(30,40,80,0.08)', ...fadeUp(f, L(6, 0.15), 14) }}>
          Lots of shuffles?<br /><span style={{ color: GRN }}>Count the shapes.</span>
        </div>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ from: number; to?: number; color?: string; children: React.ReactNode }> = ({ from, to = INF, color = RED, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return (
    <div style={{ position: 'absolute', left: 240, top: 250, width: 1440, height: 540, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 8px 24px rgba(30,40,80,0.08)', opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)), transform: `translateY(${(1 - ease(f, from, 12)) * 20}px)` }}>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const hl = f < L(1, 0) ? 4 : f < L(3, 0) ? 3 : f < L(4, 0) ? 0 : 1;
  const sq = P4(0, 0, 0);
  void sq;
  const flipPos = P4(1380, 560, 90);
  const flipRev = SHAPES[4].edges.map(([a, b]): Edge => ({ a: b, b: a, color: RED }));
  return (
    <>
      <ChoiceRow cx={960} y={125} start={() => -20} hl={hl} />
      {/* E */}
      <TrapCard from={0} to={L(1, 0)}>
        <TexAt x={720} y={110} center tex="24\times24=576" size={90} start={L(0, 0.45)} />
        <Label x={720} y={290} center size={48} color={RED} start={L(0, 0.75)} w={1300}>every pair counts: no rule</Label>
      </TrapCard>
      {/* D */}
      <TrapCard from={L(1, 0)} to={L(3, 0)}>
        <TexAt x={720} y={60} center tex="24+24+24+24+\mathbf{48}=144" size={72} start={L(1, 0.45)} />
        <TexAt x={430} y={250} center tex="6\times4\ \to\ 6\times8" size={66} color={RED} start={L(2, 0.35)} />
        <Label x={430} y={370} center size={44} color={RED} start={L(2, 0.5)} w={800}>flips counted by mistake</Label>
        <CheckMark x={1290} y={330} start={L(2, 0.8)} cross />
      </TrapCard>
      <Win from={L(2, 0.2)} to={L(3, 0)}>
        <Layer>
          <Pic pos={flipPos} edges={flipRev} nr={30} fs={36} w={6} gap={36} />
        </Layer>
        <Label x={1380} y={690} center size={40} color={RED} start={L(2, 0.55)}>arrows reverse</Label>
      </Win>
      {/* A */}
      <TrapCard from={L(3, 0)} to={L(4, 0)}>
        <TexAt x={720} y={70} center tex="24\times4=96" size={90} start={L(3, 0.4)} />
        <Label x={720} y={290} center size={44} color={RED} start={L(3, 0.7)} w={1300}>one shape left out, like do nothing</Label>
      </TrapCard>
      <Win from={L(3, 0.4)} to={L(4, 0)}>
        {SHAPES.map((_, i) => (
          <PillAt key={i} x={420 + i * 240} y={600} color={i === 0 ? RED : GRN} size={50} soft={i === 0} start={L(3, 0.45) + i * 6}>24{i === 0 ? ' ✗' : ''}</PillAt>
        ))}
      </Win>
      {/* B */}
      <TrapCard from={L(4, 0)}>
        <TexAt x={720} y={50} center tex="(\sigma,\tau)\ \longleftrightarrow\ (\tau,\sigma)" size={72} start={L(4, 0.3)} />
        <Label x={720} y={200} center size={44} color={VIO} start={L(4, 0.55)} w={1300}>if one works, so does the other</Label>
        <TexAt x={720} y={310} center tex="\text{even}+24=\text{even}" size={72} start={L(5, 0.35)} />
        <Label x={720} y={450} center size={50} color={RED} start={L(5, 0.6)} w={1300}>105 is odd</Label>
        <CheckMark x={1140} y={480} start={L(5, 0.75)} cross />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VariantQ: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TexAt x={960} y={230} center tex="\{1,2,3,4,5\}\to\{1,2,3,4,5\}" size={84} start={L(0, 0.15)} />
      <Label x={960} y={370} center size={64} weight={900} color={GRN} start={L(0, 0.65)}>120 shuffles</Label>
      <Label x={960} y={520} center size={60} start={L(1, 0.15)} w={1500}>How many ordered pairs give the same result either way?</Label>
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const shapes = ['5', '4+1', '3+2', '3+1+1', '2+2+1', '2+1+1+1', '1+1+1+1+1'];
  const st = [L(0, 0.2), L(0, 0.45), L(0, 0.72), L(1, 0.08), L(1, 0.3), L(1, 0.52), L(1, 0.8)];
  return (
    <>
      {shapes.map((t, i) => {
        const col = i < 4 ? 0 : 1;
        const row = i < 4 ? i : i - 4;
        return <TexAt key={i} x={col === 0 ? 170 : 620} y={170 + row * 125} tex={t} size={72} start={st[i]} />;
      })}
      <Label x={1230} y={170} size={46} color={MUT} start={L(2, 0.1)}>7 shapes</Label>
      <TexAt x={1230} y={260} tex="7\times120=840" size={72} color={OK} start={L(2, 0.5)} />
      <Badge x={1500} y={600} letter="" value="840" start={L(2, 0.97)} />
      <Chime start={L(2, 0.97)} />
    </>
  );
};

// ---------- recap ----------
const RecapCard: React.FC<{ y: number; start: number; end?: number; head: string; color: string; children: React.ReactNode }> = ({ y, start, end = INF, head, color, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ ...fadeUp(f, start, 14), position: 'absolute', left: 180, top: y, width: 1560, height: 230, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, display: 'flex', alignItems: 'center', padding: '0 44px', fontSize: 56, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 8px 24px rgba(30,40,80,0.08)' }}>
      <div><span style={{ color, fontWeight: 900 }}>{head}</span> {children}</div>
    </div>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <RecapCard y={190} start={L(0, 0.35)} head="τ commutes with σ ⇔" color={GRN}>renaming by τ keeps σ's picture the same.</RecapCard>
      <RecapCard y={470} start={L(1, 0.3)} head="Each shape:" color={VIO}>as many pairs as shuffles (24 here). Count the shapes.</RecapCard>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-arrows': SolArrows,
  'sol1-shapes': SolShapes,
  'sol1-keepers': SolKeepers,
  'sol1-total': SolTotal,
  sol2: Sol2,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Pause2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the two orders side by side, no answer.
export const Thumb: React.FC = () => {
  const R = 92, nr = 27, cy = 300;
  const A = P4(124, cy, R);
  const B = P4(536, cy, R);
  const arc = (c: number, i: number) => <ArcArrow key={i} cx={c} cy={cy} r={R} a1={-90 + i * 90} a2={-90 + (i + 1) * 90} rb={nr} w={8} color={GRN} />;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Same', 'Either', <span key="w" style={{ color: VIO }}>Way?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 640 }}>
        <svg width={660} height={640} viewBox="0 0 660 640" style={{ position: 'absolute', left: 0, top: 0 }}>
          {arc(124, 1)}
          <Arr a={A[1]} b={A[2]} nr={nr} color={VIO} w={8} bend={0.2} />
          <Arr a={A[2]} b={A[1]} nr={nr} color={VIO} w={8} bend={0.2} />
          <Pic pos={A} nr={nr} fs={32} />
          {arc(536, 0)}
          <Arr a={B[2]} b={B[1]} nr={nr} color={VIO} w={8} />
          <Pic pos={B} nr={nr} fs={32} />
          <text x={330} y={312} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={110} fill={VIO}>=?</text>
        </svg>
        <div style={{ position: 'absolute', left: 124, top: 460, transform: 'translateX(-50%)' }}><Tex tex="\sigma\tau" size={84} /></div>
        <div style={{ position: 'absolute', left: 536, top: 460, transform: 'translateX(-50%)' }}><Tex tex="\tau\sigma" size={84} /></div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
