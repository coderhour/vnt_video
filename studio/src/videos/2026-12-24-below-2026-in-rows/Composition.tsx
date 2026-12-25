import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-below-2026-in-rows';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const GRN = C.primary;
const MET = '#8d9ab3';
const EDGE = '#cfd4e2';

// ---------- building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- tiles and the rows grid ----------
type TileStyle = { fill?: string; border?: string; color?: string; dash?: boolean };
const Tile: React.FC<{ x: number; y: number; txt: React.ReactNode; w?: number; h?: number; size?: number; st?: TileStyle; op?: number; sc?: number }> = ({ x, y, txt, w = 84, h = 84, size = 48, st = {}, op = 1, sc = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 14, background: st.fill ?? '#fff', border: `5px ${st.dash ? 'dashed' : 'solid'} ${st.border ?? EDGE}`, color: st.color ?? C.ink,
    fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', opacity: op, transform: `scale(${sc})` }}>{txt}</div>
);
const lit = (c: string): TileStyle => ({ fill: c + '28', border: c, color: C.ink });
const solid = (c: string): TileStyle => ({ fill: c, border: c, color: '#fff' });

/** Row r (1-based) and column c of the number n in the triangle. */
const rc = (n: number) => {
  const r = Math.ceil((Math.sqrt(8 * n + 1) - 1) / 2);
  return { r, c: n - (r * (r - 1)) / 2 };
};
type GridGeo = { x0: number; y0: number; P: number; Py?: number; r0: number; tile: number };
const gx = (g: GridGeo, c: number) => g.x0 + (c - 1) * g.P;
const gy = (g: GridGeo, r: number) => g.y0 + (r - g.r0) * (g.Py ?? g.P);
const cx = (g: GridGeo, n: number) => gx(g, rc(n).c) + g.tile / 2;
const cy = (g: GridGeo, n: number) => gy(g, rc(n).r) + g.tile / 2;

const Grid: React.FC<{ g: GridGeo; r1: number; appear?: (r: number) => number; style?: (n: number, f: number) => TileStyle | undefined; labels?: boolean; labelAt?: (r: number) => number; labelColor?: (r: number, f: number) => string; dots?: number; op?: number }> = ({
  g, r1, appear = () => 0, style, labels = true, labelAt, labelColor, dots, op = 1,
}) => {
  const f = useCurrentFrame();
  const out: React.ReactNode[] = [];
  for (let r = g.r0; r <= r1; r++) {
    const a = appear(r);
    const o = ease(f, a, 10) * op;
    if (labels) out.push(<div key={`l${r}`} style={{ position: 'absolute', left: g.x0 - 170, top: gy(g, r) + (g.tile - 56) / 2, width: 150, textAlign: 'right', fontSize: 48, fontWeight: 800, color: labelColor ? labelColor(r, f) : C.muted, opacity: labelAt ? ease(f, labelAt(r), 8) : o, whiteSpace: 'nowrap' }}>Row {r}</div>);
    for (let c = 1; c <= r; c++) {
      const n = (r * (r - 1)) / 2 + c;
      out.push(<Tile key={n} x={gx(g, c)} y={gy(g, r) + (1 - o) * 14} txt={n} w={g.tile} h={g.tile} st={style?.(n, f)} op={o} />);
    }
  }
  if (dots !== undefined) out.push(<div key="dots" style={{ position: 'absolute', left: g.x0 + 8, top: gy(g, r1 + 1) - 10, fontSize: 64, fontWeight: 900, color: C.muted, lineHeight: 1, opacity: ease(f, dots, 12) * op }}>⋮</div>);
  return <>{out}</>;
};
const GEO: GridGeo = { x0: 300, y0: 140, P: 94, r0: 1, tile: 84 };

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; color?: string; end?: number }> = ({ x1, y1, x2, y2, start, color = MET, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
  const ex = x1 + dx * p, ey = y1 + dy * p;
  const ux = dx / L, uy = dy / L;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeWidth={7} strokeLinecap="round" />
      {p > 0.6 && <path d={`M ${ex - ux * 22 - uy * 14} ${ey - uy * 22 + ux * 14} L ${ex} ${ey} L ${ex - ux * 22 + uy * 14} ${ey - uy * 22 - ux * 14}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};

/** The 2026 tile with an empty ? tile straight under it. */
const Strip2026: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; top?: string; q?: React.ReactNode; qStyle?: TileStyle }> = ({ x, y, start, end = INF, w = 200, top = '2026', q = '?', qStyle }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <>
      <Tile x={x} y={y} w={w} txt={top} size={64} st={lit(VIO)} op={o} />
      <Tile x={x} y={y + 120} w={w} txt={q} size={64} st={qStyle ?? { dash: true, border: VIO, color: VIO }} op={o} />
    </>
  );
};

const CHOICES = ['2088', '2089', '2090', '2091', '2154'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: number; pulses?: number[]; greenAt?: number; end?: number }> = ({ x, y, size = 48, start = 0, pulses = [], greenAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ w: number; y?: number; sz: number }> = ({ w, y = 150, sz }) => (
  <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36 }}>
    Whole numbers fill rows of 1, 2, 3, … numbers, each row starting at the left. What number is directly below 2026?
  </div>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  const t = at(scene, 0, 0.45);
  return (
    <>
      <Grid g={GEO} r1={5} appear={(r) => 6 + r * 8} dots={52} />
      <Strip2026 x={1250} y={190} start={t} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const r1 = at(scene, 1, 0.62), r2 = at(scene, 1, 0.85);
  const cnt = at(scene, 2, 0.08);
  const step = 7;
  const cur = f >= cnt ? Math.min(15, 1 + Math.floor((f - cnt) / step)) : 0;
  return (
    <>
      <Grid g={GEO} r1={5} dots={0}
        labelColor={(r, ff) => ((r === 1 && ff >= r1 && ff < r1 + 40) || (r === 2 && ff >= r2 && ff < r2 + 40) ? VIO : C.muted)}
        style={(n, ff) => (cnt > 0 && ff >= cnt && n === cur && ff < L4 ? lit(VIO) : undefined)} />
      <Strip2026 x={1250} y={190} start={0} />
      <Label x={1430} y={430} start={0} size={52} color={C.ink}>What number is directly below 2026?</Label>
      <ChoiceRow x={60} y={700} size={52} start={L5 - 4} pulses={[0.07, 0.24, 0.43, 0.59, 0.78].map((t, i) => at(scene, 4, t) + i * 0)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = at(scene, 0, 0.5), b = at(scene, 0, 0.78), L2 = at(scene, 1);
  const hi = (n: number): TileStyle | undefined => (n === 5 && f >= a - 10 ? lit(VIO) : n === 8 && f >= b ? lit(OK) : undefined);
  const g = ease(f, L2, 40) * 0.4;
  return (
    <>
      <Grid g={GEO} r1={5} dots={0} style={hi} />
      {[5, 8].map((n) => <div key={n} style={{ position: 'absolute', left: n === 5 ? 580 : 674, top: cy(GEO, n) - 2, width: n === 5 ? 220 : 126, height: 4, background: MET, opacity: 0.5 * ease(f, a, 10) }} />)}
      <Arrow x1={800} y1={cy(GEO, 5)} x2={800} y2={cy(GEO, 8)} start={a} color={VIO} />
      <Label x={830} y={(cy(GEO, 5) + cy(GEO, 8)) / 2 - 29} start={a + 6} size={48} color={VIO} center={false}>one row down</Label>
      <Win from={L2} to={INF}>
        <Tile x={640} y={gy(GEO, 6) + 40 + 40 + g * 150} w={160} txt="2026" size={52} st={lit(VIO)} op={ease(f, L2 + 30, 12)} />
        <Label x={830} y={gy(GEO, 6) + 60 + g * 150} start={L2 + 34} size={48} color={C.muted} center={false}>far, far away</Label>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} />
    <ChoiceRow x={60} y={560} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: how big is the jump ----------
const JG: GridGeo = { x0: 620, y0: 150, P: 170, Py: 190, r0: 3, tile: 100 };
const HOP = 12;
const Hopper: React.FC<{ g: GridGeo; hops: [number, number][] }> = ({ g, hops }) => {
  const f = useCurrentFrame();
  if (f < hops[0][0] - 10) return null;
  let k = 0;
  for (let i = 0; i < hops.length; i++) if (f >= hops[i][0]) k = i;
  const prev = hops[Math.max(0, k - 1)][1], nxt = hops[k][1];
  const p = k === 0 ? 1 : ease(f, hops[k][0], HOP);
  const x = cx(g, prev) + (cx(g, nxt) - cx(g, prev)) * p;
  const y = cy(g, prev) + (cy(g, nxt) - cy(g, prev)) * p - 70 - 50 * Math.sin(Math.PI * p) * (k === 0 ? 0 : 1);
  return <div style={{ position: 'absolute', left: x - 22, top: y - 22, width: 44, height: 44, borderRadius: '50%', background: VIO, border: '5px solid #fff', boxShadow: '0 4px 12px rgba(30,40,80,0.25)', opacity: ease(f, hops[0][0] - 10, 8) }} />;
};

const Jump: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 0), L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const hops: [number, number][] = [[L3 + 4, 8], [at(scene, 2, 0.6), 9], [at(scene, 2, 0.84), 10], [at(scene, 3, 0.4), 11], [at(scene, 3, 0.62), 12]];
  const style = (n: number, ff: number): TileStyle | undefined => {
    if ((n === 9 || n === 10) && ff >= hops[n - 8][0]) return lit(VIO);
    if ((n === 11 || n === 12) && ff >= hops[n - 8][0]) return lit(AMB);
    if (n === 8 && ff >= L3) return lit(GRN);
    return undefined;
  };
  const arrows: [number, number, number][] = [[4, 7, L1], [5, 8, at(scene, 0, 0.4)], [6, 9, at(scene, 0, 0.75)], [7, 11, L2 + 40], [8, 12, at(scene, 1, 0.5)]];
  const slide = ease(f, L5 + 8, 30);
  const sx = (k: number) => 620 + k * 170;
  const mv = (n: number, k: number, color: string) => {
    const x0 = gx(JG, rc(n).c), y0 = gy(JG, rc(n).r);
    return <Tile key={n} x={x0 + (sx(k) - x0) * slide} y={y0 + (670 - y0) * slide} w={100} h={100} txt={n} st={lit(color)} op={ease(f, L5, 8) * 1} />;
  };
  return (
    <>
      <Grid g={JG} r1={5} dots={INF} style={style} />
      {arrows.map(([a, b, s]) => (
        <Arrow key={a} x1={cx(JG, a)} y1={cy(JG, a) + 54} x2={cx(JG, b)} y2={cy(JG, b) - 58} start={s} color={a < 7 ? MET : AMB} end={L5} />
      ))}
      {[[4, L2 + 8, '+3'], [5, L2 + 16, '+3'], [6, L2 + 24, '+3'], [7, at(scene, 1, 0.62), '+4'], [8, at(scene, 1, 0.7), '+4']].map(([a, s, t]) => (
        <Chip key={a as number} x={cx(JG, a as number) + 8} y={cy(JG, a as number) + 62} start={s as number} end={L5} color={(a as number) < 7 ? MET : AMB} soft size={48}>{t}</Chip>
      ))}
      <Hopper g={JG} hops={hops} />
      <Eq x={1300} y={380} start={at(scene, 3, 0.8)} end={L5} tex={T`2 + 2 = 4`} size={64} />
      <Win from={L5} to={INF}>
        {[[9, 0, VIO], [10, 1, VIO], [11, 2, AMB], [12, 3, AMB]].map(([n, k, c]) => mv(n as number, k as number, c as string))}
        <Label x={sx(0.5) + 50} y={785} start={L5 + 14} size={48} color={VIO}>rest of row 4</Label>
        <Label x={sx(2.5) + 50} y={785} start={L5 + 20} size={48} color={AMB}>start of row 5</Label>
        <Label x={sx(3) + 130} y={690} start={L5 + 36} size={48} color={C.ink} center={false}>one full row</Label>
      </Win>
      <Win from={L6} to={INF}>
        <div style={{ position: 'absolute', left: 1250, top: 150, width: 620, boxSizing: 'border-box', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 28, padding: '24px 32px', fontSize: 56, fontWeight: 900, lineHeight: 1.25, textAlign: 'center' }}>
          jump down
          <div style={{ color: GRN, fontSize: 48, whiteSpace: 'nowrap' }}>= length of your row</div>
        </div>
      </Win>
    </>
  );
};

// ---------- solution 1: which row ----------
const Row: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 0), L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const ends = [1, 3, 6, 10, 15];
  const style = (n: number, ff: number): TileStyle | undefined => (ends.includes(n) && ff >= at(scene, 0, [0.40, 0.48, 0.55, 0.64, 0.71][ends.indexOf(n)]) ? lit(GRN) : undefined);
  const sums = [T`1`, T`1+2`, T`1+2+3`, T`1+2+3+4`, T`1+2+3+4+5`];
  const sP = 66;
  const sx0 = 1330, sy0 = 190;
  const turn = ease(f, at(scene, 1, 0.45), 30);
  const row2 = L5 + 0;
  const stripX = 200, stripW = 1520;
  const x2026 = stripX + 20 + (9 / 63) * (stripW - 40 - 160);
  void row2;
  return (
    <>
      <Win from={0} to={L3}>
        <Grid g={GEO} r1={5} dots={INF} style={style} />
        {sums.map((s, i) => <Eq key={i} x={GEO.x0 + (i + 1) * GEO.P + 24} y={gy(GEO, i + 1) + 4} start={at(scene, 0, 0.83 + 0.03 * i)} tex={s} size={48} />)}
      </Win>
      <Win from={L2} to={L3}>
        {Array.from({ length: 5 }, (_, i) => Array.from({ length: i + 1 }, (_, j) => (
          <div key={`a${i}${j}`} style={{ position: 'absolute', left: sx0 + j * sP, top: sy0 + i * sP, width: 50, height: 50, borderRadius: '50%', background: VIO }} />
        )))}
        {Array.from({ length: 5 }, (_, i) => Array.from({ length: 5 - i }, (_, j) => (
          <div key={`b${i}${j}`} style={{ position: 'absolute', left: sx0 + (1 + i + j) * sP + (1 - turn) * 160, top: sy0 + i * sP, width: 50, height: 50, borderRadius: '50%', background: AMB, opacity: turn }} />
        )))}
        <Eq x={sx0 + 3 * sP} y={sy0 + 5 * sP + 20} center start={at(scene, 1, 0.7)} tex={T`5 \times 6`} size={64} />
      </Win>
      <Label x={960} y={128} start={L3} end={L5} size={40} color={C.muted}>row 60 ends:</Label>
      <Label x={960} y={288} start={L4} end={L5} size={40} color={C.muted}>row 63 ends:</Label>
      <Eq x={960} y={170} center start={L3} end={L5} tex={T`60 \times 61 \div 2 = 1830`} size={72} />
      <Eq x={960} y={330} center start={L4} end={L5} tex={T`63 \times 64 \div 2 = 2016`} size={72} />
      <Win from={L5} to={INF}>
        <Label x={960} y={200} start={L5} size={56} color={VIO}>row 64: 2017 … 2080</Label>
        <div style={{ position: 'absolute', left: stripX, top: 300, width: stripW, height: 130, boxSizing: 'border-box', borderRadius: 24, border: `5px solid ${VIO}`, background: VIO + '14' }} />
        <Tile x={stripX + 20} y={320} w={160} txt="2017" size={52} />
        <Tile x={stripX + stripW - 180} y={320} w={160} txt="2080" size={52} op={ease(f, at(scene, 4, 0.4), 10)} />
        <Tile x={x2026} y={320} w={160} txt="2026" size={52} st={lit(VIO)} op={ease(f, at(scene, 4, 0.72), 10)} />
        <Eq x={960} y={500} center start={L5} end={L6} tex={T`2016 + 64 = 2080`} size={72} />
        <Eq x={960} y={500} center start={L6} end={L7} tex={T`2026 + 64 =`} size={72} />
        <Eq x={960} y={500} center start={L7} tex={T`2026 + 64 = 2090`} size={72} />
        <Tile x={x2026} y={600} w={160} txt="?" size={52} st={{ dash: true, border: VIO, color: VIO }} op={ease(f, L6, 10) * (f < L7 ? 1 : 0)} />
        <Tile x={x2026} y={600} w={160} txt="2090" size={52} st={lit(OK)} op={f >= L7 ? ease(f, L7, 8) : 0} sc={f >= L7 ? pop(f, L7) : 1} />
        <Chip x={x2026 + 80} y={740} center start={L7} color={OK} size={64}>C ✓</Chip>
        <Confetti x={x2026 + 80} y={680} start={L7} seed={7} />
      </Win>
      <Chime start={at(scene, 6, 0.95)} />
    </>
  );
};

// ---------- solution 2: same place, next row ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const x0 = 220, W = 1500, s = W / 65;
  const px = x0 + 9.5 * s;
  const y64 = 330, y65 = 520;
  const tick = (i: number) => <div key={i} style={{ position: 'absolute', left: x0 + i * s + 2, top: y64 + 6, width: s - 4, height: 68, borderRadius: 4, background: VIO, opacity: ease(f, at(scene, 1, 0.45) + i * 3, 6) }} />;
  return (
    <>
      <div style={{ position: 'absolute', left: x0, top: y64, width: (W * 64) / 65, height: 80, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${EDGE}`, background: '#fff' }} />
      <div style={{ position: 'absolute', left: x0, top: y65, width: W, height: 80, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${EDGE}`, background: '#fff' }} />
      <Label x={x0 + 4} y={y64 - 66} start={0} size={48} color={C.muted} center={false}>Row 64</Label>
      <Label x={x0 + W - 190} y={y65 - 66} start={0} size={48} color={C.muted} center={false}>Row 65</Label>
      <Win from={L2 - 2} to={INF}>
        <Tile x={20} y={y64 - 2} w={180} txt="2016" size={52} />
        <Label x={20} y={y64 + 90} start={L2 + 4} size={48} color={C.muted} center={false}>row 63 ends</Label>
        {Array.from({ length: 10 }, (_, i) => tick(i))}
        <Tile x={px - 90} y={y64 - 170} w={180} txt="2026" size={52} st={lit(VIO)} op={ease(f, at(scene, 1, 0.75), 10)} />
        <div style={{ position: 'absolute', left: px - 3, top: y64 - 80, width: 6, height: 78, background: VIO, opacity: ease(f, at(scene, 1, 0.75), 10) }} />
      </Win>
      <Win from={L2} to={L5}>
        <Label x={px + 260} y={y64 - 160} start={at(scene, 1, 0.8)} size={48} color={VIO} center={false}>place 10</Label>
      </Win>
      <Win from={L3} to={INF}>
        <div style={{ position: 'absolute', left: x0 + 9 * s, top: y65 + 4, width: s, height: 72, background: VIO, borderRadius: 4, transform: `scaleY(${1 + 0.1 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - L3 - 20) / 30)))})` }} />
        <div style={{ position: 'absolute', left: px - 3, top: y65 + 84, width: 6, height: 40, background: VIO }} />
        <Tile x={px - 90} y={y65 + 120} w={180} txt="?" size={52} st={{ dash: true, border: VIO, color: VIO }} op={f < at(scene, 3, 0.9) ? 1 : 0} />
        <Tile x={px - 90} y={y65 + 120} w={180} txt="2090" size={52} st={lit(OK)} op={f >= at(scene, 3, 0.9) ? ease(f, at(scene, 3, 0.9), 8) : 0} />
        <Label x={px + 260} y={y65 + 128} start={L3 + 10} size={48} color={VIO} center={false}>place 10</Label>
      </Win>
      <Win from={L4} to={INF}>
        <Tile x={x0 + (W * 64) / 65 - 180} y={y64 - 2} w={180} txt="2080" size={52} st={lit(GRN)} />
      </Win>
      <Eq x={1060} y={745} center start={at(scene, 3, 0.45)} tex={T`2080 + 10 = 2090`} size={64} />
      <Chip x={1620} y={150} center start={L5} color={GRN} soft size={52}>double check</Chip>
      <Chime start={at(scene, 3, 0.9)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tg: TileStyle | undefined = undefined;
  void tg;
  const mini: GridGeo = { x0: 760, y0: 150, P: 94, r0: 1, tile: 84 };
  const miniStyle = (n: number): TileStyle | undefined => (n === 5 ? lit(VIO) : n === 8 ? lit(OK) : undefined);
  const bx = 300, by = 540, bw = 1100;
  const topX = (k: number) => 300 + k * 190;
  return (
    <>
      <Card x={160} y={130} w={1600} h={440} start={L(0)} end={L(2)} />
      <Label x={220} y={150} start={L(0)} end={L(1)} size={56} color={RED} center={false}>Choice B: 2089</Label>
      <Eq x={220} y={260} start={L(0, 0.2)} end={L(1)} tex={T`2026 + 63`} size={72} color={RED} />
      <Chip x={220} y={400} start={L(0, 0.55)} end={L(1)} color={AMB} size={52} soft>63 = row 63, the row above</Chip>
      <Label x={220} y={150} start={L(1)} end={L(2)} size={56} color={RED} center={false}>Choice D: 2091</Label>
      <Eq x={220} y={260} start={L(1, 0.2)} end={L(2)} tex={T`2026 + 65`} size={72} color={RED} />
      <Chip x={220} y={400} start={L(1, 0.55)} end={L(2)} color={AMB} size={52} soft>65 = row 65, the row below</Chip>

      <Win from={L(2)} to={L(3)}>
        <Grid g={mini} r1={5} dots={INF} style={miniStyle} labels={false} />
        <Label x={670} y={gy(mini, 3) + 14} start={L(2, 0.15)} size={48} color={C.muted}>row 3</Label>
        {[5, 8].map((n) => <div key={n} style={{ position: 'absolute', left: 1140, top: cy(mini, n) - 2, width: 100, height: 4, background: MET, opacity: 0.5 * ease(f, L(2, 0.3), 10) }} />)}
        <Arrow x1={1180} y1={cy(mini, 5)} x2={1180} y2={cy(mini, 8)} start={L(2, 0.3)} color={VIO} />
        <Eq x={500} y={500} center start={L(2, 0.5)} tex={T`5 + 3 = 8`} size={72} />
        <Chip x={500} y={620} center start={L(2, 0.8)} color={OK} size={52}>✓ it works</Chip>
      </Win>

      <Card x={160} y={130} w={1600} h={600} start={L(3)} end={L(5)} />
      <Label x={220} y={150} start={L(3)} end={L(5)} size={56} color={RED} center={false}>Choice E: 2154</Label>
      <Eq x={220} y={250} start={L(3, 0.3)} end={L(5)} tex={T`2026 + 64 + 64`} size={72} color={RED} />
      <Win from={L(4)} to={L(5)}>
        <div style={{ position: 'absolute', left: bx, top: by, width: bw, height: 80, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${EDGE}`, background: '#fff' }} />
        <Label x={bx} y={by - 66} start={L(4)} size={48} color={C.muted} center={false}>Row 65</Label>
        <Tile x={bx + bw - 170} y={by - 2} w={170} txt="2145" size={52} st={lit(GRN)} op={ease(f, L(4, 0.55), 8)} />
        <Tile x={bx + bw + 60} y={by - 2} w={170} txt="2154" size={52} st={{ border: RED, fill: RED + '1a', dash: true }} op={ease(f, L(4, 0.8), 8)} />
        <Label x={bx + bw + 145} y={by + 90} start={L(4, 0.82)} size={48} color={RED}>off the end</Label>
      </Win>

      <Win from={L(5)} to={INF}>
        <Label x={960} y={150} start={L(5)} size={52} color={C.muted}>Choice A: right row, wrong place</Label>
        {[2024, 2025, 2026, 2027, 2028].map((n, k) => <Tile key={n} x={topX(k) + 100} y={250} w={170} txt={n} size={52} st={n === 2024 ? lit(RED) : n === 2026 ? lit(VIO) : undefined} />)}
        {[2088, 2089, 2090, 2091, 2092].map((n, k) => <Tile key={n} x={topX(k) + 100} y={440} w={170} txt={n} size={52} st={n === 2088 ? { border: RED, fill: RED + '1a' } : n === 2090 ? lit(OK) : undefined} op={ease(f, L(5, 0.3), 10)} />)}
        <Label x={topX(0) + 185} y={340} start={L(5, 0.7)} size={48} color={RED}>2088 sits under 2024</Label>
        <Label x={topX(2) + 185} y={540} start={L(5, 0.85)} size={48} color={OK}>right spot</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Label x={960} y={190} start={0} size={64} color={C.muted}>Same rows. What is directly below 1000?</Label>
      <Tile x={760} y={330} w={400} h={110} txt="1000" size={72} st={lit(VIO)} op={ease(f, at(scene, 0, 0.55), 10)} />
      <Tile x={760} y={480} w={400} h={110} txt="?" size={72} st={{ dash: true, border: VIO, color: VIO }} op={ease(f, at(scene, 0, 0.7), 10)} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Label x={760} y={190} start={0} size={60} color={C.muted}>What is directly below 1000?</Label>
    <Tile x={460} y={330} w={400} h={110} txt="1000" size={72} st={lit(VIO)} />
    <Tile x={460} y={480} w={400} h={110} txt="?" size={72} st={{ dash: true, border: VIO, color: VIO }} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 0), L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const sx = 220, sw = 1500, x1000 = sx + 20 + (9 / 44) * (sw - 40 - 160);
  return (
    <>
      <Eq x={960} y={150} center start={L1} tex={T`44 \times 45 \div 2 = 990`} size={72} />
      <Win from={L2} to={INF}>
        <Label x={960} y={300} start={L2} size={56} color={VIO}>row 45: 991 … 1035</Label>
        <div style={{ position: 'absolute', left: sx, top: 390, width: sw, height: 130, boxSizing: 'border-box', borderRadius: 24, border: `5px solid ${VIO}`, background: VIO + '14' }} />
        <Tile x={sx + 20} y={410} w={160} txt="991" size={52} />
        <Eq x={1350} y={560} center start={at(scene, 1, 0.35)} tex={T`990 + 45 = 1035`} size={64} />
        <Tile x={sx + sw - 180} y={410} w={160} txt="1035" size={52} op={ease(f, at(scene, 1, 0.35), 10)} />
        <Tile x={x1000} y={410} w={160} txt="1000" size={52} st={lit(VIO)} op={ease(f, at(scene, 1, 0.7), 10)} />
        <Eq x={x1000 + 80} y={560} center start={L3} tex={T`1000 + 45`} size={64} />
        <Tile x={x1000} y={680} w={160} txt="?" size={52} st={{ dash: true, border: VIO, color: VIO }} op={f < L4 ? ease(f, L3, 10) : 0} />
        <Tile x={x1000} y={680} w={160} txt="1045" size={52} st={lit(OK)} op={f >= L4 ? ease(f, L4, 8) : 0} sc={f >= L4 ? pop(f, L4) : 1} />
        <Confetti x={x1000 + 80} y={700} start={L4} seed={11} />
      </Win>
      <Chime start={at(scene, 3, 0.95)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 0), L2 = at(scene, 1), L3 = at(scene, 2);
  const hops: [number, number][] = [[L1 + 20, 8], [at(scene, 0, 0.45), 9], [at(scene, 0, 0.6), 10], [at(scene, 0, 0.75), 11], [at(scene, 0, 0.9), 12]];
  const style = (n: number, ff: number): TileStyle | undefined => (n === 8 ? lit(GRN) : n >= 9 && n <= 12 && ff >= hops[n - 8][0] ? lit(n < 11 ? VIO : AMB) : undefined);
  return (
    <>
      <Win from={0} to={L2 + 40}>
        <Grid g={JG} r1={5} dots={INF} style={style} />
        <Hopper g={JG} hops={hops} />
      </Win>
      <Label x={960} y={260} start={L2} end={L3 + 600} size={72} weight={900} color={GRN}>find the row</Label>
      <Label x={960} y={380} start={L2 + 14} end={L3 + 600} size={72} weight={900} color={VIO}>→ know the jump</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-jump': Jump,
  'sol1-row': Row,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): rows 1 to 5 fading out, a big 2026 tile with ? under it. No row number, no jump arrow, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['One Row', <span key="g" style={{ color: RED }}>Down</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      {[1, 2, 3, 4, 5].map((r) => Array.from({ length: r }, (_, j) => (
        <div key={`${r}-${j}`} style={{ position: 'absolute', left: 20 + j * 68, top: 10 + (r - 1) * 68, width: 58, height: 58, boxSizing: 'border-box', borderRadius: 12, background: '#fff', border: `5px solid ${EDGE}`, opacity: 0.8 - (r - 1) * 0.14 }} />
      )))}
      <div style={{ position: 'absolute', left: 390, top: 90, width: 250, height: 150, boxSizing: 'border-box', borderRadius: 24, background: VIO + '28', border: `8px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900 }}>2026</div>
      <div style={{ position: 'absolute', left: 390, top: 290, width: 250, height: 150, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `8px dashed ${VIO}`, color: VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900 }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
