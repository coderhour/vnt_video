import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-lopsided-triangle-dots';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // inside dots
const OK = C.green;
const VIO = C.violet;
const AMB = '#f59e0b'; // edge dots
const RED = C.red;
const BLU = C.blue;
const GREY = '#c9cedb';
const FAINT = '#dde1ea';
const FILL = 'rgba(123, 97, 255, 0.12)';
const COPY = 'rgba(12, 194, 129, 0.20)';
const HALO = { paintOrder: 'stroke' as const, stroke: '#f6f7fb', strokeWidth: 9, strokeLinejoin: 'round' as const };

// ---------- helpers ----------
const vis = (f: number, a: number, b = INF) => ease(f, a, 8) * (1 - ease(f, b - 8, 8));
const pls = (f: number, t0: number, dur = 28) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t0) / dur)));
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const seqAt = (f: number, t0: number, seq: number[], per = 6) => seq[Math.max(0, Math.min(seq.length - 1, Math.floor((f - t0) / per)))];
const rng = (a: number, b: number) => (a <= b ? range(b - a + 1).map((i) => a + i) : range(a - b + 1).map((i) => a - i));

type Geo = { u: number; ox: number; oy: number };
type Pt = [number, number];
const X = (g: Geo, x: number) => g.ox + g.u * x;
const Y = (g: Geo, y: number) => g.oy - g.u * y;
const tri = (a: number, w = 30, h = 12): Pt[] => [[0, 0], [w, 0], [a, h]];
/** Lattice points strictly between the ends of the slanted edges of (0,0),(30,0),(a,12). */
const edgeDots = (a: number, side: 'L' | 'R'): Pt[] => {
  const dx = side === 'L' ? a : 30 - a;
  const h = gcd(dx, 12);
  return range(Math.max(0, h - 1)).map((i) => {
    const k = i + 1;
    return side === 'L' ? ([(a / h) * k, (12 / h) * k] as Pt) : ([30 + ((a - 30) / h) * k, (12 / h) * k] as Pt);
  });
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);

type Over = { fill?: string; r?: number; stroke?: string; sw?: number };
const Grid: React.FC<{ g: Geo; nx: number; ny: number; r?: number; fill?: string; over?: (x: number, y: number) => Over | undefined; from?: number }> = ({ g, nx, ny, r = 5, fill = GREY, over, from = 0 }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const o = ease(f, from, 8);
  return (
    <g opacity={o}>
      {range(ny + 1).flatMap((y) => range(nx + 1).map((x) => {
        const ov = over?.(x, y);
        return <circle key={`${x},${y}`} cx={X(g, x)} cy={Y(g, y)} r={ov?.r ?? r} fill={ov?.fill ?? fill} stroke={ov?.stroke} strokeWidth={ov?.sw} />;
      }))}
    </g>
  );
};

const Poly: React.FC<{ g: Geo; pts: Pt[]; fill?: string; stroke?: string; sw?: number; dash?: string; start?: number; end?: number; rot?: [number, number, number] }> = ({ g, pts, fill = 'none', stroke, sw = 6, dash, start = 0, end = INF, rot }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  return (
    <polygon points={pts.map(([x, y]) => `${X(g, x)},${Y(g, y)}`).join(' ')} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash} opacity={o}
      transform={rot ? `rotate(${rot[0]} ${X(g, rot[1])} ${Y(g, rot[2])})` : undefined} />
  );
};

const Ln: React.FC<{ g: Geo; a: Pt; b: Pt; color?: string; sw?: number; dash?: string; start?: number; end?: number; draw?: number; glow?: number }> = ({ g, a, b, color = VIO, sw = 6, dash, start = 0, end = INF, draw = 0, glow }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  const p = draw ? ease(f, start, draw) : 1;
  const x1 = X(g, a[0]), y1 = Y(g, a[1]);
  const x2 = x1 + (X(g, b[0]) - x1) * p, y2 = y1 + (Y(g, b[1]) - y1) * p;
  const gl = glow === undefined ? 0 : pls(f, glow, 40);
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={sw + gl * 6} strokeDasharray={dash} strokeLinecap="round" opacity={o} />;
};

const Txt: React.FC<{ x: number; y: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number; start?: number; end?: number; halo?: boolean; children: React.ReactNode }> = ({ x, y, size = 48, color = C.ink, anchor = 'middle', weight = 800, start = 0, end = INF, halo = true, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  return <text x={x} y={y} fontSize={size} fontWeight={weight} fill={color} textAnchor={anchor} dominantBaseline="central" opacity={o} {...(halo ? HALO : {})}>{children}</text>;
};

const Dot: React.FC<{ cx: number; cy: number; r?: number; color: string; start?: number; end?: number; pulse?: number }> = ({ cx, cy, r = 9, color, start = 0, end = INF, pulse }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  const p = pulse === undefined ? 0 : pls(f, pulse);
  return (
    <g opacity={o}>
      {p > 0.02 && <circle cx={cx} cy={cy} r={r + 16 * p} fill="none" stroke={color} strokeWidth={5} opacity={0.6} />}
      <circle cx={cx} cy={cy} r={r * (1 + 0.35 * p)} fill={color} stroke="#fff" strokeWidth={3} />
    </g>
  );
};

const Chk: React.FC<{ cx: number; cy: number; s?: number; color?: string; start: number; end?: number }> = ({ cx, cy, s = 30, color = OK, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return <polyline points={`${cx - s * 0.5},${cy} ${cx - s * 0.1},${cy + s * 0.4} ${cx + s * 0.55},${cy - s * 0.45}`} fill="none" stroke={color} strokeWidth={s * 0.28} strokeLinecap="round" strokeLinejoin="round" transform={`translate(${cx} ${cy}) scale(${p}) translate(${-cx} ${-cy})`} opacity={vis(f, start, end)} />;
};
const Crs: React.FC<{ cx: number; cy: number; s?: number; color?: string; start: number; end?: number }> = ({ cx, cy, s = 28, color = RED, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <g transform={`translate(${cx} ${cy}) scale(${p})`} opacity={vis(f, start, end)} stroke={color} strokeWidth={s * 0.26} strokeLinecap="round">
      <line x1={-s / 2} y1={-s / 2} x2={s / 2} y2={s / 2} />
      <line x1={s / 2} y1={-s / 2} x2={-s / 2} y2={s / 2} />
    </g>
  );
};

// HTML pieces
const Lab: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, textAlign: center ? 'center' : 'left', whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: o }}>{children}</div>;
};
const TR: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 14}px)`, whiteSpace: 'nowrap', opacity: o }}><Tex tex={tex} size={size} color={color} /></div>;
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, center = false, soft = false, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: w ? 36 : 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }} />;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 200 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>;
};

// ---------- the main triangle figure ----------
const G1: Geo = { u: 32, ox: 90, oy: 620 };
const FigTri: React.FC<{ g: Geo; a: number; nx?: number; ny?: number; r?: number; over?: (x: number, y: number) => Over | undefined; ticks?: boolean; corners?: boolean; apexLabel?: string | null; start?: number; fill?: string; stroke?: string }> = ({ g, a, nx = 30, ny = 12, r = 5, over, ticks = false, corners = false, apexLabel = '(x, 12)', start = 0, fill = FILL, stroke = VIO }) => (
  <>
    <Poly g={g} pts={tri(a)} fill={fill} stroke={stroke} start={start} />
    <Grid g={g} nx={nx} ny={ny} r={r} over={over} from={start} />
    {[[0, 0], [30, 0], [a, 12]].map(([x, y], i) => <Dot key={i} cx={X(g, x)} cy={Y(g, y)} color={VIO} start={start} />)}
    {ticks && [0, 6, 12, 18, 24, 30].map((t) => <Txt key={t} x={X(g, t)} y={g.oy + 40} size={40} color={C.muted} start={start} halo={false}>{t}</Txt>)}
    {ticks && <Txt x={g.ox - 52} y={Y(g, 12)} size={40} color={C.muted} start={start} halo={false}>12</Txt>}
    {corners && <Txt x={X(g, 0) + 10} y={g.oy + 100} size={48} start={start}>(0, 0)</Txt>}
    {corners && <Txt x={X(g, 30) - 10} y={g.oy + 100} size={48} start={start}>(30, 0)</Txt>}
    {apexLabel && <Txt x={X(g, a)} y={Y(g, 12) - 38} size={48} start={start}>{apexLabel}</Txt>}
  </>
);

// prompt card + choices
const CHS: [string, string][] = [['A', '8'], ['B', '10'], ['C', '11'], ['D', '15'], ['E', '16']];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span style={{ whiteSpace: 'nowrap' }}>{children}</span> : <span style={{ whiteSpace: 'nowrap' }}><Mark on={on}>{children}</Mark></span>);
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; from?: number; instant?: boolean; children: React.ReactNode }> = ({ x, y, w, sz = 42, from = 0, instant = false, children }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.38, ...(instant ? {} : fadeUp(f, from, 8)) }}>{children}</div>;
};
type Marks = { o?: number; p?: number; q?: number; r?: number; w?: number; s?: number };
const MainPrompt: React.FC<{ m?: Marks }> = ({ m = {} }) => (
  <>
    For each integer x with {mk(m.r ?? INF, '0 ≤ x ≤ 30')}, consider the triangle with vertices {mk(m.o ?? INF, '(0,0)')}, {mk(m.p ?? INF, '(30,0)')}, and {mk(m.q ?? INF, '(x,12)')}. For how many values of x does this triangle have the {mk(m.w ?? INF, 'largest possible number')} of points with integer coordinates {mk(m.s ?? INF, 'strictly inside')} it?
  </>
);
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; lit?: number[]; instant?: boolean }> = ({ x, y, start = 0, lit = [], instant = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, ...(instant ? {} : fadeUp(f, start, 8)) }}>
      {CHS.map(([l, v], i) => {
        const p = lit[i] === undefined ? 0 : pls(f, lit[i], 30);
        const on = lit[i] !== undefined && f >= lit[i];
        return (
          <div key={i} style={{ background: C.card, border: `4px solid ${on ? VIO : 'transparent'}`, opacity: lit.length && !on ? 0.55 : 1, borderRadius: 18, padding: '4px 20px', fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: VIO }}>{l}</span> {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const PA: Geo = { u: 28, ox: 90, oy: 640 };
const PB: Geo = { u: 28, ox: 1000, oy: 640 };
const Pair: React.FC<{ start?: number; end?: number; pulse?: number; tags?: number; showQ?: boolean }> = ({ start = 0, end = INF, pulse, tags }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  const p = pulse === undefined ? 0 : pls(f, pulse, 50);
  return (
    <g opacity={o}>
      {([[PA, 1], [PB, 15]] as [Geo, number][]).map(([g, a], k) => (
        <g key={k}>
          <Poly g={g} pts={tri(a)} fill={FILL} stroke={VIO} />
          <Grid g={g} nx={30} ny={12} r={3} fill={FAINT} />
          {[[0, 0], [30, 0], [a, 12]].map(([x, y], i) => <Dot key={i} cx={X(g, x)} cy={Y(g, y)} r={8} color={VIO} />)}
          <Ln g={g} a={[a, 12]} b={[a, 0]} color={AMB} sw={5} dash="10 8" glow={pulse} />
          <Txt x={X(g, a) + 18} y={Y(g, 6)} size={48} color={AMB} anchor="start">12</Txt>
          <line x1={X(g, 0)} y1={g.oy + 34} x2={X(g, 30)} y2={g.oy + 34} stroke={AMB} strokeWidth={5 + 6 * p} strokeLinecap="round" />
          <line x1={X(g, 0)} y1={g.oy + 22} x2={X(g, 0)} y2={g.oy + 46} stroke={AMB} strokeWidth={5} strokeLinecap="round" />
          <line x1={X(g, 30)} y1={g.oy + 22} x2={X(g, 30)} y2={g.oy + 46} stroke={AMB} strokeWidth={5} strokeLinecap="round" />
          <Txt x={X(g, 15)} y={g.oy + 82} size={52} color={AMB}>30</Txt>
          <Txt x={X(g, a)} y={Y(g, 12) - 50} size={52}>{`x = ${a}`}</Txt>
          {tags !== undefined && <Txt x={X(g, 15)} y={g.oy + 150} size={60} color={VIO} start={tags}>{a === 1 ? 'lopsided' : 'balanced'}</Txt>}
        </g>
      ))}
    </g>
  );
};
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  return (
    <>
      <Svg>
        <Pair pulse={at(scene, 0, 0.3)} tags={L2 + 4} />
        <g transform={`translate(965 ${430}) scale(${1 + 0.12 * pls(f, L2 + 10, 40)})`} opacity={ease(f, L2 + 6, 10)}>
          <text x={0} y={0} fontSize={230} fontWeight={900} fill={VIO} textAnchor="middle" dominantBaseline="central">?</text>
        </g>
      </Svg>
    </>
  );
};

// ---------- question ----------
const GQ: Geo = { u: 26, ox: 100, oy: 790 };
const GP: Geo = { u: 22, ox: 100, oy: 820 };
const SmallFig: React.FC<{ g: Geo; a: number; pulses?: number[]; start?: number }> = ({ g, a, pulses = [], start = 0 }) => (
  <>
    <Poly g={g} pts={tri(a)} fill={FILL} stroke={VIO} sw={5} start={start} />
    <Grid g={g} nx={30} ny={12} r={3.2} fill={GREY} from={start} />
    {[[0, 0], [30, 0], [a, 12]].map(([x, y], i) => <Dot key={i} cx={X(g, x)} cy={Y(g, y)} r={8} color={VIO} start={start} pulse={pulses[i]} />)}
  </>
);
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const m: Marks = { o: at(scene, 1, 0.5), p: at(scene, 1, 0.68), q: at(scene, 1, 0.85), r: L3 + 6, w: at(scene, 3, 0.4), s: at(scene, 3, 0.75) };
  const lit = [0, 0.2, 0.4, 0.62, 0.82].map((t) => at(scene, 4, t));
  return (
    <>
      <Svg>
        <SmallFig g={GQ} a={20} start={0} pulses={[m.o!, m.p!, m.q!]} />
        <Txt x={X(GQ, 0)} y={GQ.oy + 30} size={40} color={C.muted} start={L3} halo={false}>0</Txt>
        <Txt x={X(GQ, 30)} y={GQ.oy + 30} size={40} color={C.muted} start={L3} halo={false}>30</Txt>
        {f >= L3 && <circle cx={X(GQ, 0)} cy={GQ.oy} r={8 + 16 * pls(f, L3 + 4)} fill="none" stroke={AMB} strokeWidth={5} opacity={pls(f, L3 + 4) > 0.01 ? 0.8 : 0} />}
        {f >= L3 && <circle cx={X(GQ, 30)} cy={GQ.oy} r={8 + 16 * pls(f, L3 + 14)} fill="none" stroke={AMB} strokeWidth={5} opacity={pls(f, L3 + 14) > 0.01 ? 0.8 : 0} />}
      </Svg>
      <QCard x={60} y={110} w={1800} sz={48} from={4}><MainPrompt m={m} /></QCard>
      <ChoiceRow x={1010} y={620} start={L2} lit={f >= L5 ? lit : []} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const seq = [...rng(20, 26), ...rng(25, 14), ...rng(15, 20)];
  const a = f < L2 ? seqAt(f, 8, seq, 5) : 20;
  const ex = { x: 14, y: 4 }; // inside dot
  const ed = { x: 19, y: 0 }; // bottom-edge dot
  return (
    <>
      <Svg>
        <FigTri g={G1} a={a} ticks corners apexLabel={null} />
        <Ln g={G1} a={[0, 12]} b={[30, 12]} color={AMB} sw={4} dash="14 10" start={0} end={L2} />
        <Txt x={X(G1, 30) - 90} y={Y(G1, 12) - 38} size={44} color={AMB} start={0} end={L2}>y = 12</Txt>
        <Txt x={X(G1, a)} y={Y(G1, 12) - 38} size={48} start={0} end={L2 - 4}>{`(x, 12)`}</Txt>
        {/* L2: one inside dot, one edge dot */}
        <Dot cx={X(G1, ex.x)} cy={Y(G1, ex.y)} r={11} color={GREY} start={L2 + 6} />
        <Chk cx={X(G1, ex.x) + 40} cy={Y(G1, ex.y) - 34} s={34} start={L2 + 12} />
        <Dot cx={X(G1, ed.x)} cy={Y(G1, ed.y)} r={11} color={AMB} start={L2 + 40} />
        <Crs cx={X(G1, ed.x) + 40} cy={Y(G1, ed.y) - 34} s={30} start={L2 + 46} />
      </Svg>
      <Lab x={X(G1, ex.x) + 78} y={Y(G1, ex.y) - 66} start={L2 + 14} size={48} color={OK}>inside</Lab>
      <Lab x={X(G1, ed.x) + 78} y={Y(G1, ed.y) - 66} start={L2 + 48} size={48} color={RED}>on an edge</Lab>
      <Lab x={PX} y={170} start={0} end={L2} size={72} color={VIO}>{`x = ${a}`}</Lab>
      <Chip x={PX} y={330} start={at(scene, 1, 0.55)} color={VIO} size={52} w={700}>How many x tie for the most?</Chip>
    </>
  );
};

// ---------- pause ----------
const PauseQ: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant = false }) => (
  <>
    {variant ? (
      <>
        <Svg>
          <Poly g={GV2} pts={tri(12, 24, 10)} fill={FILL} stroke={VIO} sw={5} />
          <Grid g={GV2} nx={24} ny={10} r={3.5} />
          {[[0, 0], [24, 0], [12, 10]].map(([x, y], i) => <Dot key={i} cx={X(GV2, x)} cy={Y(GV2, y)} r={8} color={VIO} />)}
        </Svg>
        <QCard x={60} y={125} w={1180} instant sz={46}><VariantPrompt /></QCard>
      </>
    ) : (
      <>
        <Svg><SmallFig g={GP} a={20} /></Svg>
        <QCard x={60} y={120} w={1300} instant><MainPrompt /></QCard>
        <ChoiceRow x={60} y={462} instant />
      </>
    )}
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);
const GV2: Geo = { u: 34, ox: 120, oy: 800 };
const Pause: SceneComponent = ({ scene }) => <PauseQ scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseQ scene={scene} variant />;

// ---------- solution 1: Pick ----------
const PX = 1140; // right panel
const Brace30: React.FC<{ g: Geo; start: number; glow?: number; end?: number }> = ({ g, start, glow, end = INF }) => {
  const f = useCurrentFrame();
  const p = glow === undefined ? 0 : pls(f, glow, 50);
  return (
    <>
      <Ln g={g} a={[0, 0]} b={[30, 0]} color={AMB} sw={5 + 6 * p} start={start} end={end} />
      <Txt x={X(g, 15)} y={g.oy + 62} size={56} color={AMB} start={start} end={end}>30</Txt>
    </>
  );
};
const SolPick: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L2, L3, L4, L5, L6] = [1, 2, 3, 4, 5].map((i) => at(scene, i));
  const seq = [...rng(20, 5), ...rng(6, 20)];
  const a = f < L3 ? 20 : seqAt(f, L3 + 30, seq, 6);
  const moving = f >= L3 + 20 && f < L4;
  return (
    <>
      <Svg>
        <FigTri g={G1} a={a} apexLabel={null} />
        <Ln g={G1} a={[0, 12]} b={[30, 12]} color={AMB} sw={4} dash="14 10" start={L3} end={L4} />
        <Txt x={X(G1, 30) - 90} y={Y(G1, 12) - 38} size={44} color={AMB} start={L3} end={L4}>y = 12</Txt>
        <Brace30 g={G1} start={L3} glow={L3 + 6} />
        <Ln g={G1} a={[a, 12]} b={[a, 0]} color={AMB} sw={5} dash="10 8" start={L3} glow={L3 + 6} />
        <Txt x={X(G1, a) + 18} y={Y(G1, 6)} size={52} color={AMB} anchor="start" start={L3}>12</Txt>
        <Txt x={X(G1, a)} y={Y(G1, 12) - 38} size={48} start={L3}>{moving ? `x = ${a}` : '(x, 12)'}</Txt>
      </Svg>
      <Chip x={PX} y={150} start={0} end={L2} color={VIO} size={64}>Pick's theorem</Chip>
      <TR x={PX} y={150} start={L2} tex={T`\text{Area} = I + \dfrac{B}{2} - 1`} size={60} />
      <Lab x={PX + 60} y={290} start={at(scene, 1, 0.45)} end={L4} size={44}>I = inside dots</Lab>
      <Lab x={PX + 60} y={350} start={at(scene, 1, 0.75)} end={L4} size={44}>B = edge dots</Lab>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <circle cx={PX + 28} cy={316} r={16} fill={GRN} opacity={vis(f, at(scene, 1, 0.45), L4)} />
        <circle cx={PX + 28} cy={376} r={16} fill={AMB} opacity={vis(f, at(scene, 1, 0.75), L4)} />
      </svg>
      <TR x={PX} y={285} start={L4} end={L6} tex={T`\dfrac{1}{2} \times 30 \times 12 = 180`} size={58} />
      <Chip x={PX} y={435} start={at(scene, 3, 0.7)} end={L6} color={OK} soft size={46}>for every x</Chip>
      <TR x={PX} y={505} start={L5} tex={T`180 = I + \dfrac{B}{2} - 1`} size={56} />
      <TR x={PX} y={660} start={at(scene, 4, 0.5)} tex={T`I = 181 - \dfrac{B}{2}`} size={56} color={GRN} />
      <Lab x={PX} y={300} start={L6} size={72} color={C.ink} w={700}><span style={{ color: AMB }}>B ↓</span> ⇒ <span style={{ color: GRN }}>I ↑</span></Lab>
      <Lab x={PX} y={400} start={at(scene, 5, 0.4)} size={46} color={C.ink} w={760}>fewer edge dots → more inside</Lab>
    </>
  );
};

// ---------- solution 1: edges ----------
const SolEdges: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L2, L3] = [1, 2].map((i) => at(scene, i));
  const a = 7;
  const t0 = at(scene, 0, 0.3), per = 3.2;
  const n = Math.max(0, Math.min(29, Math.floor((f - t0) / per) + 1));
  const over = (x: number, y: number): Over | undefined => (y === 0 && x >= 1 && x <= 29 && f >= t0 + (x - 1) * per ? { fill: AMB, r: 8 } : undefined);
  return (
    <>
      <Svg>
        <FigTri g={G1} a={a} ticks corners over={over} apexLabel="(x, 12)" />
        {[[0, 0], [30, 0], [a, 12]].map(([x, y], i) => <Dot key={i} cx={X(G1, x)} cy={Y(G1, y)} r={12} color={VIO} start={0} pulse={at(scene, 0, 0.05)} />)}
        <Ln g={G1} a={[0, 0]} b={[a, 12]} color={GRN} sw={9} start={L2} glow={L2 + 4} />
        <Ln g={G1} a={[30, 0]} b={[a, 12]} color={GRN} sw={9} start={L2} glow={L2 + 4} />
      </Svg>
      <Lab x={PX} y={150} start={at(scene, 0, 0.3)} size={44} color={C.muted}>bottom dots</Lab>
      <Lab x={PX} y={205} start={at(scene, 0, 0.3)} size={90} color={AMB}>{n}</Lab>
      <TR x={PX} y={350} start={at(scene, 0, 0.78)} tex={T`3 + 29 = 32`} size={68} />
      <Chip x={PX} y={460} start={at(scene, 0, 0.9)} color={OK} soft size={46}>for every x</Chip>
      <Lab x={480} y={440} start={L2 + 10} end={L3} size={44} color={GRN} center>no other dots?</Lab>
      <Lab x={900} y={320} start={L2 + 16} end={L3} size={44} color={GRN} center>no other dots?</Lab>
      <TR x={PX} y={535} start={L3} tex={T`\dfrac{32}{2} = 16`} size={62} />
      <TR x={PX} y={705} start={at(scene, 2, 0.45)} tex={T`I = 181 - 16 = 165`} size={62} color={GRN} />
    </>
  );
};

// ---------- solution 1: when does an edge hit a dot? ----------
const SolHit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L2, L3, L4, L5, L6, L7, L8] = [1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const seven = f >= L5 && f < L7;
  const a = seven ? 7 : f < 6 ? 7 : f < 12 ? 8 : 9;
  const leftD = seven ? [] : (f >= L3 + 40 ? [[3, 4]] : []).concat(f >= L3 + 70 ? [[6, 8]] : []);
  const rightD = seven ? [] : (f >= L7 + 50 ? [[23, 4]] : []).concat(f >= L7 + 70 ? [[16, 8]] : []);
  return (
    <>
      <Svg>
        <FigTri g={G1} a={a} apexLabel={null} />
        <Txt x={X(G1, a)} y={Y(G1, 12) - 38} size={48} start={0}>{`x = ${a}`}</Txt>
        {/* L2: left edge, 9 across, 12 up */}
        <Ln g={G1} a={[0, 12]} b={[0, 0]} color={VIO} sw={1} start={INF} />
        <Ln g={G1} a={[0, 0]} b={[a, 12]} color={VIO} sw={10} start={L2} end={Math.min(L3 + 160, L5)} />
        <Ln g={G1} a={[0, 0]} b={[9, 0]} color={BLU} sw={6} draw={14} start={L2 + 10} end={L3 - 4} />
        <Ln g={G1} a={[9, 0]} b={[9, 12]} color={BLU} sw={6} draw={14} start={L2 + 30} end={L3 - 4} />
        <Txt x={X(G1, 4.5)} y={G1.oy + 44} size={48} color={BLU} start={L2 + 14} end={L3 - 4}>9 across</Txt>
        <Txt x={X(G1, 9) + 18} y={Y(G1, 8.5)} size={48} color={BLU} anchor="start" start={L2 + 34} end={L3 - 4}>12 up</Txt>
        {/* L5-L7: a clean edge, x = 7 */}
        <Ln g={G1} a={[0, 0]} b={[7, 12]} color={VIO} sw={10} start={L5} end={L7} />
        <Ln g={G1} a={[0, 0]} b={[7, 0]} color={BLU} sw={6} draw={14} start={L5 + 10} end={L7} />
        <Ln g={G1} a={[7, 0]} b={[7, 12]} color={BLU} sw={6} draw={14} start={L5 + 24} end={L7} />
        <Txt x={X(G1, 3.5)} y={G1.oy + 44} size={48} color={BLU} start={L5 + 14} end={L7}>7 across</Txt>
        <Txt x={X(G1, 7) + 18} y={Y(G1, 8.5)} size={48} color={BLU} anchor="start" start={L5 + 28} end={L7}>12 up</Txt>
        {/* L3: three hops */}
        {[0, 1, 2].map((k) => <Ln key={k} g={G1} a={[3 * k, 4 * k]} b={[3 * k + 3, 4 * k + 4]} color={k === 1 ? BLU : '#d6409f'} sw={11} draw={12} start={L3 + 10 + k * 22} end={Math.min(L4 + 200, L5)} />)}
        <Ln g={G1} a={[0, 0]} b={[3, 0]} color={BLU} sw={6} draw={10} start={L3 + 100} end={L4} />
        <Ln g={G1} a={[3, 0]} b={[3, 4]} color={BLU} sw={6} draw={10} start={L3 + 112} end={L4} />
        <Txt x={X(G1, 1.5)} y={G1.oy + 44} size={48} color={BLU} start={L3 + 104} end={L4}>3</Txt>
        <Txt x={X(G1, 3) + 18} y={Y(G1, 2)} size={48} color={BLU} anchor="start" start={L3 + 116} end={L4}>4</Txt>
        {/* L7: right edge */}
        <Ln g={G1} a={[30, 0]} b={[a, 12]} color={VIO} sw={10} start={L7} />
        <Ln g={G1} a={[9, 0]} b={[30, 0]} color={BLU} sw={6} draw={14} start={L7 + 12} end={L8 + 400} />
        <Txt x={X(G1, 19.5)} y={G1.oy + 44} size={48} color={BLU} start={L7 + 16} end={L8 + 400}>30 − x across</Txt>
        <Ln g={G1} a={[9, 0]} b={[9, 12]} color={BLU} sw={6} draw={14} start={L7 + 30} end={L8 + 400} />
        <Txt x={X(G1, 9) + 18} y={Y(G1, 8.5)} size={48} color={BLU} anchor="start" start={L7 + 34} end={L8 + 400}>12 up</Txt>
        {leftD.concat(rightD).map(([dx, dy]) => <Dot key={`${dx},${dy}`} cx={X(G1, dx)} cy={Y(G1, dy)} r={10} color={AMB} />)}
        <Chk cx={PX + 680} cy={575} s={44} start={L8 + 40} />
      </Svg>
      <Lab x={PX} y={150} start={at(scene, 1, 0.55)} end={L4} size={46}>9 and 12 share 3</Lab>
      <Chip x={PX} y={240} start={at(scene, 2, 0.75)} end={L4} color={AMB} size={46}>2 dots</Chip>
      <Lab x={PX} y={150} start={L4} end={L5} size={44} color={C.muted}>across at height y:</Lab>
      <TR x={PX} y={210} start={at(scene, 3, 0.4)} end={L5} tex={T`\dfrac{x \cdot y}{12}`} size={72} />
      <Lab x={PX} y={150} start={L5} end={L6} size={52} w={700}>x shares no factor with 12 → never whole below the top</Lab>
      <TR x={PX} y={150} start={L6} tex={T`12 = \boxed{2} \times 2 \times \boxed{3}`} size={58} />
      <Lab x={PX} y={260} start={at(scene, 5, 0.5)} size={52} color={VIO}>x odd</Lab>
      <Lab x={PX} y={340} start={at(scene, 5, 0.8)} size={52} color={VIO}>x not a multiple of 3</Lab>
      <Lab x={PX} y={450} start={L7 + 6} size={48} w={700}>30 is a multiple of 2 and 3</Lab>
      <Lab x={PX} y={540} start={L8} size={52} w={600} color={C.ink}>30 − x passes exactly when x passes</Lab>
    </>
  );
};

// ---------- solution 1: count ----------
type Chp = { fill: string; text: string; stroke?: string };
const StripSvg: React.FC<{ n: number; pos: (i: number) => [number, number]; w: number; h: number; font: number; state: (i: number) => Chp; extra?: number }> = ({ n, pos, w, h, font, state, extra = 0 }) => (
  <>
    {range(n + 1 + extra).map((i) => {
      const s = state(i);
      const [px, py] = pos(i);
      return (
        <g key={i}>
          <rect x={px} y={py} width={w} height={h} rx={12} fill={s.fill} stroke={s.stroke} strokeWidth={s.stroke ? 4 : 0} />
          <text x={px + w / 2} y={py + h / 2 + 2} fontSize={font} fontWeight={800} fill={s.text} textAnchor="middle" dominantBaseline="central">{i}</text>
        </g>
      );
    })}
  </>
);
// 6 tiles per row: one row per block of 6
const SX0 = 100, SY0 = 130, SW = 90, SPX = 100;
const sPos = (i: number): [number, number] => [SX0 + (i % 6) * SPX, SY0 + Math.floor(i / 6) * SPX];
const WIN = [1, 5, 7, 11, 13, 17, 19, 23, 25, 29];
const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L2, L3, L4, L5, L6, L7] = [1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const pairEnd = L5 - 6;
  const dots15 = [[5, 4, L2 + 20], [10, 8, L2 + 36], [25, 4, L2 + 52], [20, 8, L2 + 68]] as [number, number, number][];
  const pt = (k: number) => at(scene, 4, 0.04 + 0.092 * k);
  const lit = (i: number) => { const k = WIN.indexOf(i); return k >= 0 && f >= pt(k); };
  const brk = [0, 1, 2, 3, 4];
  return (
    <>
      <Svg>
        <g opacity={vis(f, 0, pairEnd)}>
          <Poly g={PA} pts={tri(1)} fill={FILL} stroke={VIO} />
          <Grid g={PA} nx={30} ny={12} r={3} fill={FAINT} />
          <Poly g={PB} pts={tri(15)} fill={FILL} stroke={VIO} />
          <Grid g={PB} nx={30} ny={12} r={3} fill={FAINT} over={(x, y) => (dots15.some(([a, b, t]) => a === x && b === y && f >= t) ? { fill: AMB, r: 8, stroke: '#fff', sw: 2 } : undefined)} />
          {[[PA, 1], [PB, 15]].map(([g, a], k) => [[0, 0], [30, 0], [a as number, 12]].map(([x, y], i) => <Dot key={`${k}${i}`} cx={X(g as Geo, x)} cy={Y(g as Geo, y)} r={8} color={VIO} />))}
          <Txt x={X(PA, 1)} y={Y(PA, 12) - 50} size={52}>x = 1</Txt>
          <Txt x={X(PB, 15)} y={Y(PB, 12) - 50} size={52}>x = 15</Txt>
        </g>
        <Ln g={PA} a={[0, 0]} b={[1, 12]} color={OK} sw={9} start={0} end={pairEnd} glow={4} />
        <Ln g={PA} a={[30, 0]} b={[1, 12]} color={OK} sw={9} start={0} end={pairEnd} glow={10} />
        <Txt x={1330} y={330} size={44} color={AMB} anchor="end" start={L2 + 24} end={pairEnd}>shares 3, 2 dots</Txt>
        <Txt x={1500} y={330} size={44} color={AMB} anchor="start" start={L2 + 56} end={pairEnd}>shares 3, 2 dots</Txt>
        {/* L5-L6: strip */}
        <g opacity={ease(f, L5, 10)}>
          <StripSvg n={30} pos={sPos} w={SW} h={SW} font={52}
            state={(i) => (lit(i) ? { fill: GRN, text: '#fff' } : { fill: '#fff', text: C.muted, stroke: C.line })} />
        </g>
        {brk.map((k) => {
          const y1 = SY0 + k * SPX, y2 = y1 + SW, bx = SX0 + 6 * SPX + 6;
          const o = ease(f, at(scene, 5, 0.1 + k * 0.12), 10);
          return (
            <g key={k} opacity={o} stroke={VIO} strokeWidth={5} fill="none" strokeLinecap="round">
              <path d={`M${bx} ${y1} h14 V${y2} h-14`} />
              <text x={bx + 60} y={(y1 + y2) / 2} fontSize={56} fontWeight={900} fill={VIO} stroke="none" textAnchor="middle" dominantBaseline="central">2</text>
            </g>
          );
        })}
      </Svg>
      <Chip x={X(PA, 15)} y={700} start={at(scene, 0, 0.7)} end={pairEnd} color={OK} center size={60}>165 inside</Chip>
      <TR x={X(PB, 15)} y={645} start={L3} end={pairEnd} tex={T`B = 36`} size={54} center color={AMB} />
      <TR x={X(PB, 15)} y={710} start={at(scene, 2, 0.4)} end={pairEnd} tex={T`36 \div 2 = 18`} size={54} center />
      <TR x={X(PB, 15)} y={775} start={at(scene, 2, 0.72)} end={pairEnd} tex={T`181 - 18 = 163`} size={54} center />
      <Chip x={X(PA, 15)} y={140} start={L4} end={pairEnd} color={OK} center size={64}>Lopsided wins!</Chip>
      <Confetti x={X(PA, 15)} y={300} start={L4 + 4} seed={5} />
      <TR x={1300} y={380} start={at(scene, 5, 0.55)} end={L7} tex={T`2 \text{ per block} \times 5 \text{ blocks}`} size={62} center />
      <Badge x={1150} y={620} value="10" start={L7 - 2} size={190} />
      <Chip x={1290} y={570} start={L7 + 4} color={OK} size={72}>B  10 ✓</Chip>
      <Chime start={L7 + 22} />
    </>
  );
};

// ---------- solution 2: parallelogram ----------
const G2: Geo = { u: 34, ox: 100, oy: 620 };
const SolPar: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L2, L3, L4, L5, L6, L7, L8, L9] = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => at(scene, i));
  const stepAt = at(scene, 6, 0.5);
  const a = f < stepAt ? 9 : f < stepAt + 14 ? 8 : 7;
  const rotA = 180 * ease(f, 24, 120);
  const rowDots = (y: number) => {
    const L = (a * y) / 12, R = L + 30;
    return range(40).filter((x) => x > L && x < R);
  };
  const r1 = at(scene, 3, 0.1), r4 = at(scene, 3, 0.5);
  const diag = (a === 9 && f >= L7 + 30) ? [[23, 4], [16, 8]] : [];
  const over = (x: number, y: number): Over | undefined => {
    if (a === 9 && y === 1 && f >= r1 && f < L5 && rowDots(1).includes(x)) return { fill: GRN, r: 7 };
    if (a === 9 && y === 4 && f >= r4 && f < L5) {
      if (x === 3 || x === 33) return { fill: AMB, r: 9, stroke: '#fff', sw: 2 };
      if (rowDots(4).includes(x)) return { fill: GRN, r: 7 };
    }
    if (diag.some(([dx, dy]) => dx === x && dy === y) && f < stepAt) return { fill: AMB, r: 10, stroke: '#fff', sw: 2 };
    return undefined;
  };
  const par: Pt[] = [[0, 0], [30, 0], [a + 30, 12], [a, 12]];
  const flash = (k: number) => (f >= L5 + 40 + k * 26 && f < L5 + 100 + k * 26 ? 4 + 8 * pls(f, L5 + 40 + k * 26, 40) : 0);
  const tipAt = L9;
  return (
    <>
      <Svg>
        <Poly g={G2} pts={tri(a)} fill={FILL} stroke={VIO} />
        <Poly g={G2} pts={tri(a)} fill={COPY} stroke={GRN} sw={6} rot={[rotA, (30 + a) / 2, 6]} start={4} />
        <Poly g={G2} pts={par} stroke={VIO} sw={7} start={L2} />
        {f >= L3 && range(11).map((k) => {
          const y = k + 1, L = (a * y) / 12;
          return <line key={y} x1={X(G2, L)} y1={Y(G2, y)} x2={X(G2, L + 30)} y2={Y(G2, y)} stroke="#a5adc4" strokeWidth={2} opacity={ease(f, L3 + k * 4, 8) * (f < L5 ? 1 : 0.6)} />;
        })}
        <Grid g={G2} nx={39} ny={12} r={4} over={over} />
        {[[0, 0], [30, 0], [a, 12], [a + 30, 12]].map(([x, y], i) => <Dot key={i} cx={X(G2, x)} cy={Y(G2, y)} r={9} color={VIO} />)}
        <Brace30 g={G2} start={L2} end={tipAt} />
        <Ln g={G2} a={[a, 12.6]} b={[a + 30, 12.6]} color={AMB} sw={5} start={L2 + 6} end={tipAt} />
        <Txt x={X(G2, a + 15)} y={Y(G2, 12.6) - 38} size={56} color={AMB} start={L2 + 6} end={tipAt}>30</Txt>
        {/* L5: rows that lose a dot flash (apex 9: rows 4, 8) */}
        {a === 9 && [4, 8].map((y, k) => <line key={y} x1={X(G2, (a * y) / 12)} y1={Y(G2, y)} x2={X(G2, (a * y) / 12 + 30)} y2={Y(G2, y)} stroke={AMB} strokeWidth={flash(k)} strokeLinecap="round" opacity={flash(k) > 0 ? 0.85 : 0} />)}
        {/* L6: diagonal and halves */}
        <Poly g={G2} pts={[[30, 0], [a, 12], [0, 0]]} fill="rgba(123,97,255,0.16)" start={L6 + 20} />
        <Poly g={G2} pts={[[30, 0], [a + 30, 12], [a, 12]]} fill="rgba(12,194,129,0.20)" start={L6 + 20} />
        <Ln g={G2} a={[30, 0]} b={[a, 12]} color={RED} sw={7} draw={26} start={L6} />
        {a === 9 && diag.map(([dx, dy], i) => <Dot key={i} cx={X(G2, dx)} cy={Y(G2, dy)} r={10} color={AMB} start={L7 + 30 + i * 14} end={stepAt} />)}
        <Txt x={X(G2, 19.5)} y={Y(G2, 2.2)} size={46} color={AMB} start={L7 + 60} end={stepAt - 4}>neither half</Txt>
      </Svg>
      <Lab x={1470} y={140} start={L3 + 20} end={L5} size={46} color={C.muted}>rows y = 1 … 11</Lab>
      <Lab x={1470} y={230} start={at(scene, 3, 0.2)} end={L5} size={54} color={GRN}>row 1: 30 dots</Lab>
      <Lab x={1470} y={310} start={at(scene, 3, 0.62)} end={L5} size={54} color={GRN}>row 4: 29 dots</Lab>
      <TR x={1470} y={180} start={L5} tex={T`11 \times 30 = 330`} size={52} />
      <Lab x={1470} y={290} start={at(scene, 4, 0.6)} end={L6} size={46} color={AMB} w={400}>−1 for each row that loses a dot</Lab>
      <Lab x={1470} y={450} start={L6 + 40} end={L8} size={46} color={VIO} w={400}>spin 180°: the halves match</Lab>
      <TR x={1470} y={395} start={L8} tex={T`\dfrac{330}{2} = 165`} size={56} color={GRN} />
      <Lab x={1470} y={570} start={at(scene, 7, 0.55)} size={42} w={410} color={C.ink}>same rule: x shares nothing with 12</Lab>
      <Chip x={100} y={730} start={tipAt} w={1700} color={VIO} soft size={48}>Pick it when you forget Pick's theorem, or to double-check</Chip>
    </>
  );
};

// ---------- traps ----------
const TY = 170;
const TrapStrip: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const [L2, L3, L4, L5, L6] = [1, 2, 3, 4, 5].map((i) => at(scene, i));
  const state = (i: number): Chp => {
    const base: Chp = { fill: '#fff', text: C.muted, stroke: C.line };
    if (i === 31) return f >= L5 + 8 && f < L6 ? { fill: '#fff', text: RED, stroke: RED } : { fill: 'none', text: 'none' };
    if (f >= L6) return i % 2 === 0 ? { fill: 'rgba(245,158,11,0.25)', text: C.ink, stroke: AMB } : base;
    if (f >= L5) return base;
    if (f >= L3) {
      if (i === 5 || i === 25) return f >= L4 + 40 ? { fill: GRN, text: '#fff' } : { fill: 'rgba(239,67,67,0.18)', text: C.ink, stroke: RED };
      return base;
    }
    if (f >= at(scene, 0, 0.3) && i % 2 === 1) return { fill: VIO, text: '#fff' };
    return base;
  };
  const xs = [3, 9, 15, 21, 27];
  const c = (v: number): [number, number] => { const [px, py] = sPos(v); return [px + SW / 2, py + SW / 2]; };
  return (
    <>
      <StripSvg n={30} pos={sPos} w={SW} h={SW} font={52} state={state} extra={1} />
      {xs.map((v, k) => <Crs key={v} cx={c(v)[0]} cy={c(v)[1]} s={40} start={L2 + 22 + k * 14} end={L3} />)}
      {[5, 25].map((v, k) => <Crs key={v} cx={c(v)[0]} cy={c(v)[1]} s={40} start={L3 + 20 + k * 20} end={L4 + 40} />)}
      <Crs cx={c(31)[0]} cy={c(31)[1]} s={40} start={L5 + 20} end={L6} />
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const [L2, L3, L4, L5, L6] = [1, 2, 3, 4, 5].map((i) => at(scene, i));
  const CX = 1300, CY = 130, CH = 650;
  const title = (s: number, e: number, t: React.ReactNode) => <Lab x={CX} y={CY + 24} start={s} end={e} size={58} color={RED} center>{t}</Lab>;
  return (
    <>
      <Svg><TrapStrip scene={scene} /></Svg>
      <Card x={740} y={CY} w={1120} h={CH} start={0} end={L3} />
      <Card x={740} y={CY} w={1120} h={CH} start={L3} end={L5} />
      <Card x={740} y={CY} w={1120} h={CH} start={L5} end={L6} />
      <Card x={740} y={CY} w={1120} h={CH} start={L6} />
      {title(0, L3, <>D · 15: every odd x</>)}
      <Lab x={CX} y={CY + 170} start={at(scene, 0, 0.5)} end={L3} size={64} center color={VIO}>15 odd values</Lab>
      <Lab x={CX} y={CY + 300} start={L2 + 70} end={L3} size={52} center color={AMB} w={1000}>3, 9, 15, 21, 27 share 3 with 12</Lab>
      {title(L3, L5, <>A · 8: also crossed out 5, 25</>)}
      <Lab x={CX} y={CY + 130} start={L4 + 8} end={L5} size={52} center color={VIO}>30 has a 5</Lab>
      <Lab x={CX} y={CY + 230} start={L4 + 50} end={L5} size={52} center color={OK}>5 across, 12 up ✓</Lab>
      <Lab x={CX} y={CY + 330} start={L4 + 90} end={L5} size={52} center color={OK}>25 across, 12 up ✓</Lab>
      <Lab x={CX} y={CY + 450} start={L4 + 110} end={L5} size={58} center color={OK}>no shared factor</Lab>
      {title(L5, L6, <>C · 11: one step too far</>)}
      <Lab x={CX} y={CY + 250} start={L5 + 30} end={L6} size={64} center color={RED}>x ≤ 30, so 31 is out</Lab>
      {title(L6, INF, <>E · 16: every even x</>)}
      <Lab x={CX} y={CY + 170} start={L6 + 10} size={64} center color={AMB}>16 even values</Lab>
      <Lab x={CX} y={CY + 300} start={L6 + 60} size={46} center color={AMB} w={1080}>even x shares 2 with 12 → extra edge dots</Lab>
    </>
  );
};

// ---------- variant ----------
const GV: Geo = { u: 40, ox: 180, oy: 640 };
const VariantPrompt: React.FC<{ m?: { o?: number; p?: number; q?: number; r?: number } }> = ({ m = {} }) => (
  <>Corners {mk(m.o ?? INF, '(0, 0)')}, {mk(m.p ?? INF, '(24, 0)')}, {mk(m.q ?? INF, '(x, 10)')}; {mk(m.r ?? INF, '0 ≤ x ≤ 24')}. How many x give the most inside dots?</>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const m = { o: at(scene, 0, 0.42), p: at(scene, 0, 0.62), q: at(scene, 0, 0.84), r: L2 + 20 };
  return (
    <>
      <Svg>
        <Poly g={GV} pts={tri(12, 24, 10)} fill={FILL} stroke={VIO} />
        <Grid g={GV} nx={24} ny={10} r={5} />
        {[[0, 0, m.o], [24, 0, m.p], [12, 10, m.q]].map(([x, y, p], i) => <Dot key={i} cx={X(GV, x)} cy={Y(GV, y)} r={10} color={VIO} pulse={p} />)}
        <Txt x={X(GV, 0)} y={GV.oy + 52} size={48}>(0, 0)</Txt>
        <Txt x={X(GV, 24)} y={GV.oy + 52} size={48}>(24, 0)</Txt>
        <Txt x={X(GV, 12)} y={Y(GV, 10) - 40} size={48}>(x, 10)</Txt>
        <Txt x={X(GV, 0)} y={GV.oy + 110} size={44} color={C.muted} start={L2} halo={false}>0</Txt>
        <Txt x={X(GV, 24)} y={GV.oy + 110} size={44} color={C.muted} start={L2} halo={false}>24</Txt>
        {f >= L2 && [0, 24].map((x, k) => <circle key={x} cx={X(GV, x)} cy={GV.oy} r={10 + 18 * pls(f, L2 + 16 + k * 10)} fill="none" stroke={AMB} strokeWidth={5} opacity={pls(f, L2 + 16 + k * 10) > 0.01 ? 0.8 : 0} />)}
      </Svg>
      <QCard x={1220} y={140} w={660} from={4} sz={44}><VariantPrompt m={m} /></QCard>
    </>
  );
};

// ---------- variant answer ----------
const GA: Geo = { u: 24, ox: 120, oy: 560 };
const SolVar: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L2, L3, L4, L5] = [1, 2, 3, 4].map((i) => at(scene, i));
  const VX = 130, VP = 84, VY = 110, VW = 78, VPOS = (i: number): [number, number] => (i <= 12 ? [VX + i * VP, VY] : [VX + (i - 13) * VP, VY + 92]);
  const odd = f >= at(scene, 0, 0.4);
  const gone = (i: number) => (f >= L3 + 30 && (i === 9 || i === 19)) || (f >= at(scene, 0, 0.6) && (i === 5 || i === 15));
  const surv = [1, 3, 7, 11, 13, 17, 21, 23];
  const state = (i: number): Chp => {
    const g0: Chp = { fill: '#fff', text: C.muted, stroke: C.line };
    if (f >= L5) return surv.includes(i) ? { fill: GRN, text: '#fff' } : { fill: '#f1f2f6', text: '#b6bccb' };
    if (odd && i % 2 === 1) return gone(i) ? { fill: 'rgba(239,67,67,0.14)', text: C.ink, stroke: gone(i) && (i === 5 || i === 15) ? VIO : RED } : { fill: 'rgba(12,194,129,0.28)', text: C.ink, stroke: GRN };
    return g0;
  };
  return (
    <>
      <Svg>
        <Poly g={GA} pts={tri(12, 24, 10)} fill={FILL} stroke={VIO} sw={5} />
        <Grid g={GA} nx={24} ny={10} r={3.5} />
        {[[0, 0], [24, 0], [12, 10]].map(([x, y], i) => <Dot key={i} cx={X(GA, x)} cy={Y(GA, y)} r={8} color={VIO} />)}
        <Ln g={GA} a={[24, 0]} b={[12, 10]} color={BLU} sw={9} start={L2} end={L3} />
        <StripSvg n={24} pos={VPOS} w={VW} h={80} font={50} state={state} />
        {[5, 15].map((v, k) => <Crs key={v} cx={VPOS(v)[0] + VW / 2} cy={VPOS(v)[1] + 40} s={38} color={VIO} start={at(scene, 0, 0.62) + k * 14} end={L5} />)}
        {[9, 19].map((v, k) => <Crs key={v} cx={VPOS(v)[0] + VW / 2} cy={VPOS(v)[1] + 40} s={38} start={L3 + 30 + k * 16} end={L5} />)}
      </Svg>
      <TR x={780} y={330} start={at(scene, 0, 0.12)} tex={T`10 = 2 \times 5`} size={60} />
      <Lab x={780} y={410} start={at(scene, 0, 0.7)} size={48} color={VIO}>5 and 15: multiples of 5</Lab>
      <TR x={780} y={480} start={L2 + 8} tex={T`24 - x \text{ across}, \; 10 \text{ up}`} size={56} />
      <Lab x={780} y={560} start={at(scene, 1, 0.5)} size={48} color={BLU}>24 is not a multiple of 5</Lab>
      <Lab x={780} y={625} start={L3 + 10} size={46} color={RED} w={1050}>24 − x can't be a multiple of 5 → x ≠ 9, 19</Lab>
      <TR x={780} y={745} start={L4} tex={T`12 \text{ odd} - \{5, 15\} - \{9, 19\}`} size={56} />
      <Badge x={410} y={720} value="8" start={L5 + 6} size={190} />
      <Chime start={L5 + 36} />
    </>
  );
};

// ---------- recap ----------
const GR1: Geo = { u: 24, ox: 170, oy: 470 };
const GR2: Geo = { u: 24, ox: 1070, oy: 470 };
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Card x={100} y={130} w={860} h={560} start={0} color={VIO} />
      <Card x={1000} y={130} w={860} h={560} start={L2} color={AMB} />
      <Svg>
        <g opacity={vis(useCurrentFrame(), 4)}>
          <Poly g={GR1} pts={tri(1)} fill={FILL} stroke={VIO} sw={5} />
          <Grid g={GR1} nx={30} ny={12} r={3} fill={FAINT} />
          <Ln g={GR1} a={[0, 0]} b={[1, 12]} color={OK} sw={8} start={8} />
          <Ln g={GR1} a={[30, 0]} b={[1, 12]} color={OK} sw={8} start={8} />
        </g>
        <Poly g={GR2} pts={tri(7)} fill={FILL} stroke={VIO} sw={5} start={L2 + 4} />
        <Grid g={GR2} nx={30} ny={12} r={3} fill={FAINT} from={L2 + 4} />
        <Ln g={GR2} a={[0, 0]} b={[7, 12]} color={OK} sw={9} start={L2 + 10} />
        <Txt x={X(GR2, 12.5)} y={Y(GR2, 4.5)} size={42} color={BLU} start={L2 + 30}>7 across, 12 up</Txt>
      </Svg>
      <Lab x={530} y={500} start={4} w={760} size={50} center color={C.ink}>Same area → fewest edge dots = most inside</Lab>
      <Lab x={1430} y={500} start={L2 + 6} w={780} size={50} center color={C.ink}>Across and up share no factor → no dots between the ends</Lab>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-pick': SolPick,
  'sol1-edges': SolEdges,
  'sol1-hit': SolHit,
  'sol1-count': SolCount,
  sol2: SolPar,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': SolVar,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the lopsided (x = 1) and balanced (x = 15) triangles, same base, a "?" between. No counts, no answer.
export const Thumb: React.FC = () => {
  const gA: Geo = { u: 21, ox: 30, oy: 250 };
  const gB: Geo = { u: 21, ox: 30, oy: 625 };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ color: VIO }}>Lopsided</span>, 'or', <span key="b" style={{ color: GRN }}>Balanced?</span>]}>
      <svg width={700} height={660} viewBox="0 0 700 660" style={{ overflow: 'visible' }}>
        {([[gA, 1], [gB, 15]] as [Geo, number][]).map(([g, a], k) => (
          <g key={k}>
            <polygon points={tri(a).map(([x, y]) => `${X(g, x)},${Y(g, y)}`).join(' ')} fill={FILL} stroke={VIO} strokeWidth={8} strokeLinejoin="round" />
            {range(13).flatMap((y) => range(31).map((x) => <circle key={`${x},${y}`} cx={X(g, x)} cy={Y(g, y)} r={2.6} fill="#bfc5d6" />))}
            {tri(a).map(([x, y], i) => <circle key={i} cx={X(g, x)} cy={Y(g, y)} r={9} fill={VIO} stroke="#fff" strokeWidth={3} />)}
          </g>
        ))}
        <text x={350} y={312} fontSize={110} fontWeight={900} fill={AMB} textAnchor="middle" dominantBaseline="central" {...HALO}>?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
