import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-circle-through-two-corners';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = '#333333';
const SQF = 'rgba(123, 97, 255, 0.18)';

// ---------- text / layout building blocks (same family as the other builds) ----------
const Eq: React.FC<{ x: number; y: number; parts: [React.ReactNode, number][]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 56, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 6, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.86, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const W = (t: string) => <span>{t}</span>;

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** A label centred (or left/right aligned) on a point, optional pale pill so figure lines don't cross the text. */
const Tx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; pill?: boolean; align?: 'center' | 'left' | 'right'; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 900, pill = false, align = 'center', w: width, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const tx = align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width, transform: `translate(${tx}, -50%)`, whiteSpace: width ? 'normal' : 'nowrap', lineHeight: 1.2, textAlign: align, fontSize: size, fontWeight: weight, color,
      opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), background: pill ? 'rgba(246,247,251,0.94)' : undefined, padding: pill ? '0 12px' : undefined, borderRadius: pill ? 14 : undefined }}>
      {children}
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; dim?: number; dimAt?: number; children: React.ReactNode }> = ({ from = 0, to = INF, dim = 0, dimAt = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * (1 - dim * ease(f, dimAt, 10));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 3 ? 76 : value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- figure primitives (units: circle radius 5 = 5 units; y up) ----------
type Geo = { ox: number; oy: number; k: number };
type U = [number, number];
const px = (g: Geo, p: U): U => [g.ox + p[0] * g.k, g.oy - p[1] * g.k];
const G0: Geo = { ox: 0, oy: 0, k: 1 };
const pp = (X: number, Y: number): U => [X, -Y]; // pixel point for a G0 primitive
const pls = (f: number, ps: number[] = [], dur = 26) => Math.max(0, ...ps.map((p) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p) / dur)))));

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>{children}</svg>
);


const Seg: React.FC<{ g: Geo; a: U; b: U; start?: number; end?: number; color?: string; w?: number; dash?: string; dur?: number; pulse?: number[]; op?: number }> = ({
  g, a, b, start = -99, end = INF, color = INK, w: sw = 6, dash, dur = 14, pulse, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const A = px(g, a), B = px(g, b);
  const p = ease(f, start, dur);
  const x2 = A[0] + (B[0] - A[0]) * p, y2 = A[1] + (B[1] - A[1]) * p;
  const pl = pls(f, pulse);
  const o = op * (1 - ease(f, end - 7, 7));
  return (
    <>
      {pl > 0.02 && <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={AMB} strokeWidth={sw + 16} strokeLinecap="round" opacity={0.5 * pl} />}
      <line x1={A[0]} y1={A[1]} x2={x2} y2={y2} stroke={color} strokeWidth={sw} strokeDasharray={dash} strokeLinecap="round" opacity={o} />
    </>
  );
};

const Dt: React.FC<{ g: Geo; p: U; start?: number; end?: number; color?: string; r?: number; ring?: boolean }> = ({ g, p, start = -99, end = INF, color = INK, r = 9, ring = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = px(g, p);
  const s = Math.max(0, pop(f, start));
  return <circle cx={x} cy={y} r={r * s} fill={ring ? '#fff' : color} stroke={ring ? color : '#fff'} strokeWidth={ring ? 5 : 2} opacity={1 - ease(f, end - 7, 7)} />;
};
/** A ring that swells and fades on `ps` (corner / point flashes). */
const Flash: React.FC<{ g: Geo; p: U; ps: number[]; color?: string; r?: number }> = ({ g, p, ps, color = AMB, r = 14 }) => {
  const f = useCurrentFrame();
  const pl = pls(f, ps, 30);
  if (pl < 0.02) return null;
  const [x, y] = px(g, p);
  return <circle cx={x} cy={y} r={r * (1 + 1.2 * pl)} fill="none" stroke={color} strokeWidth={7} opacity={pl} />;
};

const Rc: React.FC<{ g: Geo; x0: number; y0: number; x1: number; y1: number; start?: number; end?: number; fill?: string; fillOp?: number; stroke?: string; w?: number; dash?: string; op?: number; pulse?: number[] }> = ({
  g, x0, y0, x1, y1, start = -99, end = INF, fill, fillOp = 0.18, stroke, w: sw = 5, dash, op = 1, pulse,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [ax, ay] = px(g, [x0, y1]);
  const pl = pls(f, pulse);
  return (
    <rect x={ax} y={ay} width={(x1 - x0) * g.k} height={(y1 - y0) * g.k} rx={2} fill={fill ?? 'none'} fillOpacity={fillOp + 0.3 * pl} stroke={stroke ?? 'none'} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round"
      opacity={op * ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />
  );
};

const Poly: React.FC<{ g: Geo; pts: U[]; start?: number; end?: number; fill: string; fillOp?: number; pulse?: number[] }> = ({ g, pts, start = -99, end = INF, fill, fillOp = 0.2, pulse }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pl = pls(f, pulse);
  return <polygon points={pts.map((p) => px(g, p).join(',')).join(' ')} fill={fill} fillOpacity={(fillOp + 0.3 * pl) * ease(f, start, 10)} opacity={1 - ease(f, end - 7, 7)} />;
};

/** Right-angle mark at vertex v (units), arms along unit directions d1, d2 (y up). */
const Ra: React.FC<{ g: Geo; v: U; d1: U; d2: U; start?: number; end?: number; color?: string; s?: number }> = ({ g, v, d1, d2, start = -99, end = INF, color = INK, s = 24 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = px(g, v);
  const a: U = [x + d1[0] * s, y - d1[1] * s];
  const b: U = [x + (d1[0] + d2[0]) * s, y - (d1[1] + d2[1]) * s];
  const c: U = [x + d2[0] * s, y - d2[1] * s];
  return <polyline points={`${a.join(',')} ${b.join(',')} ${c.join(',')}`} fill="none" stroke={color} strokeWidth={4} opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />;
};

/** A short tick across a segment at unit point p (segment direction dir, y up). */
const Tk: React.FC<{ g: Geo; p: U; dir: U; start?: number; color?: string }> = ({ g, p, dir, start = -99, color = INK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const [x, y] = px(g, p);
  const nx = dir[1], ny = dir[0]; // perpendicular (screen: y flipped)
  return <line x1={x - nx * 14} y1={y - ny * 14} x2={x + nx * 14} y2={y + ny * 14} stroke={color} strokeWidth={6} strokeLinecap="round" opacity={ease(f, start, 8)} />;
};


const TXT = (s: string) => <span>{s}</span>;
export const SLUG_ = SLUG;
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 12;

// ---------- the figure (units: bottom-left corner = (0,0), y up; the circle touches the top at (W/2, H)) ----------
const rad = (W: number, H: number) => (W * W / 4 + H * H) / (2 * H);
const morph = (f: number, at0: number, a: number, b: number, dur = 30) => a + (b - a) * ease(f, at0, dur);

type SP = {
  g: Geo; W?: number; H: number; circOp?: number; circFill?: number; ctr?: number; cdash?: number; mid?: number; kseg?: number; topseg?: number;
  rd?: number; ra?: number; lab?: number; half?: [React.ReactNode, number]; kt?: [React.ReactNode, number]; tt?: [React.ReactNode, number];
  ht?: [React.ReactNode, number]; hp?: U; kr?: boolean; kY?: number; sideLab?: [string, number]; fc?: number[]; ft?: number[]; labTxt?: string; sq?: boolean; ns?: number; pill?: boolean;
};
const Sol: React.FC<SP> = ({ g, W = 8, H, circOp = 1, circFill = 0, ctr = INF, cdash = INF, mid = INF, kseg = INF, topseg = INF, rd = INF, ra = INF, lab = INF, half, kt, tt, ht, hp, kr = false, kY, sideLab, fc, ft, labTxt = '8', ns, pill = true }) => {
  const f = useCurrentFrame();
  const r = rad(W, H), cx = W / 2, cy = H - r;
  const L = (x: number, y: number) => px(g, [x, y]);
  const [ccx, ccy] = L(cx, cy);
  const labY = W > 8 ? 1.4 : 0.65;
  return (
    <>
      <Svg>
        <circle cx={ccx} cy={ccy} r={r * g.k} fill={VIO} fillOpacity={circFill} stroke={VIO} strokeWidth={6} opacity={circOp} />
        <Rc g={g} x0={0} y0={0} x1={W} y1={H} stroke={INK} w={6} />
        <Poly g={g} pts={[[0, 0], [cx, 0], [cx, cy]]} start={rd} fill={GRN} fillOp={0.2} />
        <Seg g={g} a={[cx, 0]} b={[cx, H]} start={mid} color={AMB} w={5} dash="12 9" />
        <Seg g={g} a={[cx, cy]} b={[0, 0]} start={cdash} color={AMB} w={5} dash="12 9" />
        <Seg g={g} a={[cx, cy]} b={[W, 0]} start={cdash} color={AMB} w={5} dash="12 9" />
        <Seg g={g} a={[cx, 0]} b={[cx, cy]} start={kseg} color={INK} w={8} />
        <Seg g={g} a={[cx, cy]} b={[cx, H]} start={topseg} color={VIO} w={8} />
        <Seg g={g} a={[cx, cy]} b={[0, 0]} start={rd} color={GRN} w={8} />
        <Seg g={g} a={[0, 0]} b={[cx, 0]} start={rd} color={GRN} w={8} />
        <Ra g={g} v={[cx, 0]} d1={[0, 1]} d2={[-1, 0]} start={ra} color={INK} />
        <Dt g={g} p={[cx, cy]} start={ctr} color={VIO} r={11} />
        <Flash g={g} p={[0, 0]} ps={fc ?? []} />
        <Flash g={g} p={[W, 0]} ps={fc ?? []} />
        <Flash g={g} p={[cx, H]} ps={ft ?? []} />
      </Svg>
      <Tx x={L(cx, -labY)[0]} y={L(cx, -labY)[1]} start={lab} size={52} pill>{labTxt}</Tx>
      {half && <Tx x={L(cx / 2, -labY)[0]} y={L(cx / 2, -labY)[1]} start={half[1]} size={48} color={GRN} pill={pill}>{half[0]}</Tx>}
      {kt && <Tx x={L(cx + (kr ? 0.25 : -0.25), 0)[0]} y={L(cx, kY ?? cy / 2)[1]} start={kt[1]} size={52} align={kr ? 'left' : 'right'} pill={pill}>{kt[0]}</Tx>}
      {tt && <Tx x={L(cx + 0.25, (cy + H) / 2)[0]} y={L(cx, (cy + H) / 2)[1]} start={tt[1]} size={52} color={VIO} align="left" pill>{tt[0]}</Tx>}
      {ht && <Tx x={L(...(hp ?? [cx / 2 - 0.5, cy / 2 + 0.55]))[0]} y={L(...(hp ?? [cx / 2 - 0.5, cy / 2 + 0.55]))[1]} start={ht[1]} size={52} color={GRN} pill={pill}>{ht[0]}</Tx>}
      {sideLab && <Tx x={L(-0.55, H * 0.72)[0]} y={L(-0.55, H * 0.72)[1]} start={sideLab[1]} size={52} align="right" pill>{sideLab[0]}</Tx>}
      {ns !== undefined && <Tx x={L(0, H)[0]} y={L(0, H)[1] - 24} start={-99} end={ns} size={34} color={C.muted} weight={700} align="left">not to scale</Tx>}
    </>
  );
};

// ---------- question card + choices ----------
const CH = ['16π', '20π', '25π', '32π', '64π'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; width: number; start?: number; m?: { c?: number; s?: number; t?: number; a?: number } }> = ({ x, y, width, start = 0, m = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 10) }}>
      A circle passes through {mk(m.c ?? INF, 'two corners')} of a square with {mk(m.s ?? INF, <>side <Tex tex="8" size={48} /></>)} and {mk(m.t ?? INF, 'touches the opposite side')} of the square at one point. What is {mk(m.a ?? INF, 'the area of the circle')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; pulses?: number[]; greenAt?: number }> = ({ x, y, start = 0, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: 48, fontWeight: 800,
            boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 10 }}>{LET[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const GI: Geo = { ox: 696, oy: 740, k: 66 };
const HOFF = 6.8;
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Sol g={GI} H={HOFF} ns={INF} lab={at(scene, 0, 0.05)} fc={[at(scene, 0, 0.1), at(scene, 0, 0.14)]} ft={[at(scene, 0, 0.4)]} />
    <Tx x={696 + 4 * 66} y={740 - 4.7 * 66} start={at(scene, 0, 0.62)} size={150} color={VIO}>?</Tx>
  </>
);

// ---------- question ----------
const GQ: Geo = { ox: 110, oy: 650, k: 44 };
const Question: SceneComponent = ({ scene }) => {
  const c0 = at(scene, 1);
  return (
    <>
      <Sol g={GQ} H={HOFF} ns={INF} lab={-99} circFill={ease(useCurrentFrame(), at(scene, 3), 20) * 0.12} fc={[at(scene, 1, 0.55)]} ft={[at(scene, 2, 0.5)]} />
      <QCard x={560} y={150} width={1300} start={c0} m={{ c: at(scene, 1, 0.5), s: at(scene, 1, 0.2), t: at(scene, 2, 0.2), a: at(scene, 3, 0.15) }} />
      <ChoiceRow x={560} y={560} start={at(scene, 4, 0) - 6} pulses={[at(scene, 4, 0.2), at(scene, 4, 0.48), at(scene, 4, 0.76), at(scene, 5, 0.1), at(scene, 5, 0.55)]} />
    </>
  );
};

// ---------- asked ----------
const GA: Geo = { ox: 1180, oy: 700, k: 52 };
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Sol g={GA} H={HOFF} ns={INF} lab={-99} circFill={0.12} ctr={at(scene, 1, 0.25)} fc={[at(scene, 0, 0.3), at(scene, 0, 0.36)]} ft={[at(scene, 0, 0.72), at(scene, 0, 0.78)]} />
    <Chip x={60} y={190} start={at(scene, 0, 0.1)} color={AMB} soft size={48}>Through both bottom corners</Chip>
    <Chip x={60} y={290} start={at(scene, 0, 0.6)} color={AMB} soft size={48}>Touches the top once</Chip>
    <Chip x={60} y={420} start={at(scene, 1, 0.1)} color={GRN} size={52}>Need: the radius r</Chip>
    <Tx x={GA.ox + 4 * 52} y={GA.oy - (HOFF - rad(8, HOFF)) * 52 - 56} start={at(scene, 1, 0.3)} size={52} color={VIO} pill>center?</Tx>
  </>
);

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Sol g={{ ox: 100, oy: 700, k: 36 }} H={HOFF} ns={INF} lab={-99} />
    <QCard x={480} y={170} width={900} start={-99} />
    <ChoiceRow x={480} y={600} start={-99} />
    <Countdown scene={scene} seconds={5} x={1650} y={590} tick={TICK} />
  </>
);

// ---------- the solution figure ----------
const GS: Geo = { ox: 160, oy: 700, k: 60 };
const SolCenter: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const m = L(0, 0.55);
  return (
    <>
      <Sol g={GS} H={HOFF} ns={INF} lab={0} circFill={0.08} ctr={L(0, 0.2)} cdash={L(0, 0.3)} mid={m}
        half={['4', L(1, 0.35)]} kseg={L(2, 0.5)} kt={['k', L(2, 0.7)]} topseg={L(3, 0.55)} tt={['8 − k', L(3, 0.7)]} />
      <Chip x={800} y={230} start={L(0, 0.35)} end={L(1)} color={AMB} soft size={52}>equally far from both corners</Chip>
      <Chip x={800} y={230} start={L(1)} end={L(2)} color={GRN} soft size={52}>half of 8 is 4</Chip>
      <Chip x={800} y={230} start={L(2)} end={L(3)} color={INK} soft size={52}>height of the center: k</Chip>
      <Chip x={800} y={230} start={L(3)} color={VIO} soft size={52}>radius = 8 − k</Chip>
    </>
  );
};
const SolTriangle: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Sol g={GS} H={HOFF} ns={INF} lab={0} circFill={0.08} ctr={-99} cdash={-99} mid={-99} kseg={-99} topseg={-99} half={['4', L(1, 0.15)]} kt={['k', L(1, 0.4)]} kr tt={['8 − k', -99]}
        rd={L(0, 0.35)} ra={L(0, 0.75)} ht={['8 − k', L(1, 0.7)]} hp={[1.4, 2.6]} />
      <Chip x={800} y={230} start={L(0, 0.55)} color={GRN} size={56}>a right triangle!</Chip>
    </>
  );
};

// ---------- sol1-test ----------
const COLS = [860, 1060, 1300, 1560];
const SolTest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const mt = L(3, 0.78);
  const m0 = L(0, 0.6);
  const H = morph(f, m0, HOFF, 8);
  const after = mt + 26;
  const row = (h: number, i: number, y: number, ok: boolean) => {
    const vals = [String(h), String(8 - h), String(16 + h * h), String((8 - h) ** 2)];
    return (
      <>
        {vals.map((v, j) => <Eq key={j} x={COLS[j]} y={y} center parts={[[v, L(i, 0.1 + 0.2 * j + (j === 3 ? 0.05 : 0))]]} color={ok && j >= 2 ? OK : C.ink} lastColor={ok && j >= 2 ? OK : undefined} />)}
        <Tx x={1700} y={y + 40} start={L(i, 0.88)} size={64} color={ok ? OK : RED} align="left">{ok ? '✓' : '✗'}</Tx>
      </>
    );
  };
  return (
    <>
      <Sol g={GS} H={H} ns={m0} lab={0} circOp={ease(f, mt, 24)} mid={L(0, 0.5)} ctr={after} rd={after} kseg={after} half={['4', after]} kt={['3', after]} kr ht={['5', after + 8]} hp={[0.5, 2.5]} ra={after + 10} />
      <Svg>
        <Dt g={GS} p={[4, 1]} start={L(1, 0.3)} end={L(2)} color={RED} r={13} />
        <Dt g={GS} p={[4, 2]} start={L(2, 0.3)} end={L(3)} color={RED} r={13} />
        <Dt g={GS} p={[4, 3]} start={L(3, 0.35)} color={OK} r={13} />
      </Svg>
      <Tx x={COLS[0]} y={190} start={L(0, 0.55)} size={44} color={C.muted}>height k</Tx>
      <Tx x={COLS[1]} y={190} start={L(0, 0.65)} size={44} color={C.muted}>radius</Tx>
      <Tx x={COLS[2]} y={190} start={L(0, 0.35)} size={44} color={C.muted}><Tex tex={T`4^2 + k^2`} size={44} color={C.muted} /></Tx>
      <Tx x={COLS[3]} y={190} start={L(0, 0.8)} size={44} color={C.muted}><Tex tex={T`\text{radius}^2`} size={44} color={C.muted} /></Tx>
      {row(1, 1, 270, false)}
      {row(2, 2, 350, false)}
      {row(3, 3, 430, true)}
      <Chip x={800} y={525} start={L(4, 0.2)} end={L(5)} color={VIO} soft size={46}>center up ↑</Chip>
      <Chip x={800} y={625} start={L(4, 0.4)} end={L(5)} color={AMB} soft size={40}>corner segment longer</Chip>
      <Chip x={1390} y={625} start={L(4, 0.62)} end={L(5)} color={GRN} soft size={40}>top segment shorter</Chip>
      <Eq x={800} y={520} parts={[[T`r = 5`, L(5, 0.15)]]} />
      <Eq x={800} y={600} parts={[[T`\pi \times 5^2`, L(5, 0.6)]]} />
      <ChoiceRow x={800} y={750} start={-99} greenAt={L(6)} />
      <Confetti x={1640} y={620} start={L(6)} seed={5} />
      <Badge x={1640} y={620} value="25π" start={L(6)} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const RX = 780;
  return (
    <>
      <Sol g={GS} H={8} lab={0} circFill={0.08} ctr={-99} mid={-99} kseg={-99} topseg={-99} rd={-99} ra={-99} half={['4', -99]} kt={['k', -99]} ht={['8 − k', -99]} hp={[1.4, 2.8]} kr tt={['8 − k', -99]} />
      <Chip x={RX} y={150} start={L(0, 0.35)} color={GRN} soft size={48}>no luck? use algebra</Chip>
      <Eq x={RX} y={240} parts={[[T`4^2 + k^2 = (8 - k)^2`, L(1, 0.35)]]} />
      <Eq x={RX} y={320} parts={[[T`(8 - k)^2 = 64 - 16k + k^2`, L(2, 0.5)]]} />
      <Eq x={RX} y={400} parts={[[T`16 + \textcolor{#7b61ff}{\cancel{k^2}} = 64 - 16k + \textcolor{#7b61ff}{\cancel{k^2}}`, L(3, 0.2)]]} />
      <Eq x={RX} y={480} parts={[[T`16 = 64 - 16k`, L(3, 0.7)]]} />
      <Eq x={RX} y={560} parts={[[T`16k = 48`, L(4, 0.2)], [T`{}\;\Rightarrow\; k = 3`, L(4, 0.4)]]} lastColor={OK} />
      <Eq x={RX} y={640} parts={[[T`r = 8 - 3 = 5`, L(4, 0.8)]]} lastColor={OK} />
      <div style={{ position: 'absolute', left: RX, top: 720, width: 1090, boxSizing: 'border-box', whiteSpace: 'nowrap', background: '#fff', border: `5px solid ${GRN}`, borderRadius: 28, padding: '10px 32px', fontSize: 44, fontWeight: 800, lineHeight: 1.25, opacity: ease(f, L(5, 0.35), 10) }}>
        <span style={{ color: GRN, fontWeight: 900 }}>When to use it: </span>the numbers may not be whole
      </div>
    </>
  );
};

// ---------- traps ----------
const GT: Geo = { ox: 140, oy: 640, k: 45 };
const GT2: Geo = { ox: 224, oy: 556, k: 24 };
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const RX = 800;
  const Hd = (letter: string, val: string, a: number, b: number) => (
    <Chip x={RX} y={150} start={a} end={b} color={RED} size={56}>{letter} &nbsp;{val}</Chip>
  );
  const circ = (g: Geo, cxu: number, cyu: number, r: number, a: number, b: number) => {
    if (f < a || f >= b) return null;
    const [x, y] = px(g, [cxu, cyu]);
    return <circle cx={x} cy={y} r={r * g.k} fill={RED} fillOpacity={0.08 * ease(f, a, 10)} stroke={RED} strokeWidth={6} opacity={ease(f, a, 8) * (1 - ease(f, b - 7, 7))} />;
  };
  const sq = (g: Geo) => <Rc g={g} x0={0} y0={0} x1={8} y1={8} stroke={INK} w={6} />;
  const s2 = Math.sqrt(32);
  const capPath = () => {
    const a = px(GT, [0, 8]), b = px(GT, [8, 8]);
    return `M ${a[0]} ${a[1]} A ${s2 * GT.k} ${s2 * GT.k} 0 0 1 ${b[0]} ${b[1]}`;
  };
  const E0 = L(2), D0 = L(3), B0 = L(4);
  return (
    <>
      <Svg>
        {/* A */}
        {f < E0 && sq(GT)}
        {circ(GT, 4, 4, 4, L(0, 0.3), E0)}
        <Seg g={GT} a={[4, 4]} b={[8, 4]} start={L(0, 0.45)} end={E0} color={GRN} w={7} />
        <Dt g={GT} p={[0, 0]} start={L(1, 0.35)} end={E0} color={RED} r={14} />
        <Dt g={GT} p={[8, 0]} start={L(1, 0.35)} end={E0} color={RED} r={14} />
        <Dt g={GT} p={[0, 8]} start={L(1, 0.35)} end={E0} color={RED} r={14} />
        <Dt g={GT} p={[8, 8]} start={L(1, 0.35)} end={E0} color={RED} r={14} />
        {/* E: r = 8, smaller scale */}
        {f >= E0 && f < D0 && sq(GT2)}
        {circ(GT2, 4, 4, 8, E0 + 6, D0)}
        <Seg g={GT2} a={[4, 4]} b={[12, 4]} start={E0 + 12} end={D0} color={GRN} w={7} />
        {/* D */}
        {f >= D0 && f < B0 && sq(GT)}
        {circ(GT, 4, 4, s2, D0 + 6, B0)}
        {f >= L(3, 0.55) && f < B0 && <path d={capPath()} fill="none" stroke={AMB} strokeWidth={14} strokeLinecap="round" opacity={0.35 + 0.65 * pls(f, [L(3, 0.55), L(3, 0.8)], 24)} />}
        {/* B */}
        {f >= B0 && sq(GT)}
        {circ(GT, 4, 2, Math.sqrt(20), B0 + 4, INF)}
        <Seg g={GT} a={[4, 2]} b={[0, 0]} start={L(4, 0.5)} color={GRN} w={7} />
        <Seg g={GT} a={[4, 2]} b={[4, 8]} start={L(5, 0.2)} color={VIO} w={7} />
        <Seg g={GT} a={[0, 0]} b={[4, 0]} start={L(4, 0.5)} color={INK} w={6} />
        <Seg g={GT} a={[4, 0]} b={[4, 2]} start={L(4, 0.5)} color={INK} w={6} />
        <Dt g={GT} p={[4, 2]} start={B0 + 4} color={INK} r={9} />
      </Svg>
      <Tx x={px(GT, [6, 4])[0]} y={px(GT, [6, 4])[1] - 34} start={L(0, 0.45)} end={E0} size={52} color={GRN} pill>4</Tx>
      <Tx x={px(GT2, [8, 4])[0]} y={px(GT2, [8, 4])[1] - 34} start={E0 + 12} end={D0} size={52} color={GRN} pill>8</Tx>
      {Hd('A', '16π', -99, E0)}
      {Hd('E', '64π', E0, D0)}
      {Hd('D', '32π', D0, B0)}
      {Hd('B', '20π', B0, INF)}
      <Eq x={RX} y={250} end={E0} parts={[[T`\pi \times 4^2 = 16\pi`, L(0, 0.6)]]} />
      <Chip x={RX} y={350} start={L(1, 0.35)} end={E0} color={RED} soft size={46}>misses all four corners</Chip>
      <Eq x={RX} y={250} end={D0} parts={[[T`\pi \times 8^2 = 64\pi`, E0 + 20]]} />
      <Chip x={RX} y={350} start={L(2, 0.5)} end={D0} color={RED} soft size={46}>far too big</Chip>
      <Eq x={RX} y={250} end={B0} parts={[[T`r^2 = 4^2 + 4^2 = 32`, L(3, 0.3)]]} />
      <Chip x={RX} y={350} start={L(3, 0.55)} end={B0} color={RED} soft size={46}>pokes out past the top</Chip>
      <Eq x={RX} y={250} parts={[[T`4^2 + 2^2`, L(4, 0.5)], [T`= 20`, L(4, 0.6)]]} />
      <Eq x={RX} y={340} parts={[[T`6^2 = 36`, L(5, 0.4)]]} />
      <Tx x={px(GT, [2, -0.7])[0]} y={px(GT, [2, -0.7])[1]} start={L(4, 0.5)} size={46} color={INK} pill>4</Tx>
      <Tx x={px(GT, [4.25, 1])[0]} y={px(GT, [4.25, 1])[1]} start={L(4, 0.5)} size={46} color={INK} pill align="left">2</Tx>
      <Tx x={px(GT, [4.25, 5])[0]} y={px(GT, [4.25, 5])[1]} start={L(5, 0.2)} size={52} color={VIO} pill align="left">6</Tx>
      <Tx x={RX + 360} y={380} start={L(5, 0.75)} size={64} color={RED} align="left">≠ 20</Tx>
    </>
  );
};

// ---------- variant ----------
const GV: Geo = { ox: 1130, oy: 520, k: 22 };
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Sol g={GV} W={24} H={15} ns={INF} lab={L(0, 0.5)} labTxt="24" sideLab={['18', L(0, 0.75)]} circFill={0.08} fc={[L(1, 0.3)]} ft={[L(1, 0.55)]} />
      <Chip x={60} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
      <div style={{ position: 'absolute', left: 60, top: 280, width: 960, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', fontSize: 48, fontWeight: 700, lineHeight: 1.4, opacity: ease(useCurrentFrame(), L(0, 0.3), 10) }}>
        A rectangle is 24 wide and 18 tall. A circle goes through its two bottom corners and touches the top once.
        <span style={{ opacity: ease(useCurrentFrame(), L(1, 0.5), 10) }}> What is the area of the circle?</span>
      </div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Sol g={{ ox: 1150, oy: 740, k: 12 }} W={24} H={15} ns={INF} lab={-99} labTxt="24" sideLab={['18', -99]} />
    <Chip x={60} y={165} start={0} color={GRN} size={52}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 260, width: 1000, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', fontSize: 48, fontWeight: 700, lineHeight: 1.4 }}>
      A rectangle is 24 wide and 18 tall. A circle goes through its two bottom corners and touches the top once. What is the area of the circle?
    </div>
    <Countdown scene={scene} seconds={5} x={1650} y={480} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const GW: Geo = { ox: 1130, oy: 540, k: 21 };
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const mt = L(3, 0.75);
  const H = morph(f, mt, 15, 18);
  const RX = 60;
  const done = f >= mt + 20;
  return (
    <>
      <Sol g={GW} W={24} H={H} lab={-99} labTxt="24" circFill={0.08} ctr={-99} rd={L(0, 0.2)} ra={L(0, 0.3)} half={['12', L(0, 0.2)]} kt={[done ? '5' : 'k', L(0, 0.55)]} kr kY={2.8} tt={[done ? '13' : '18 − k', L(0, 0.8)]} topseg={L(0, 0.8)} kseg={L(0, 0.55)} />
      <Eq x={RX} y={160} parts={[[T`12^2 + k^2 = (18 - k)^2`, L(1, 0.4)]]} />
      <Eq x={RX} y={250} parts={[[T`144 + k^2 = 324 - 36k + k^2`, L(2, 0.3)]]} />
      <Eq x={RX} y={340} parts={[[T`144 = 324 - 36k`, L(2, 0.7)]]} />
      <Eq x={RX} y={430} parts={[[T`36k = 180`, L(3, 0.15)], [T`{}\;\Rightarrow\; k = 5`, L(3, 0.35)]]} lastColor={OK} />
      <Eq x={RX} y={520} parts={[[T`r = 18 - 5 = 13`, L(3, 0.7)]]} lastColor={OK} />
      <Eq x={RX} y={620} parts={[[T`\pi \times 13^2`, L(4, 0.35)]]} />
      <Confetti x={560} y={740} start={L(5)} seed={9} />
      <Badge x={560} y={740} value="169π" start={L(5)} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Sol g={GS} H={8} lab={INF} circFill={0.08} rd={-99} ra={-99} half={['half the side', L(0, 0.35)]} kt={['height k', L(0, 0.55)]} kseg={L(0, 0.55)} kr ht={['radius', L(0, 0.75)]} hp={[1.4, 2.7]} />
      <div style={{ position: 'absolute', left: 940, top: 240, width: 900, boxSizing: 'border-box', background: '#fff', border: `5px solid ${GRN}`, borderRadius: 28, padding: '20px 36px', fontSize: 52, fontWeight: 800, lineHeight: 1.3, opacity: ease(f, L(0, 0.05), 12) * (1 - ease(f, L(1) - 8, 8)) }}>
        Name the center's height, then draw a radius to a corner: a right triangle.
      </div>
      <SignOff start={L(1, 0.1)} text="Draw a square, then hunt for this circle. Have fun!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause1, 'sol1-center': SolCenter, 'sol1-triangle': SolTriangle, 'sol1-test': SolTest,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Pause2, 'variant-answer': VarAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail: the off-scale square and circle, "8" under the bottom, three marked points and a "?".
export const Thumb: React.FC = () => {
  const g: Geo = { ox: 138, oy: 386, k: 48 };
  const r = rad(8, HOFF), cy = HOFF - r;
  const P = (x: number, y: number) => px(g, [x, y]);
  const dot = (p: U, i: number) => <circle key={i} cx={p[0]} cy={p[1]} r={15} fill={AMB} stroke="#fff" strokeWidth={4} />;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How Big a', <span key="c" style={{ color: RED }}>CIRCLE?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <svg width={660} height={560} style={{ position: 'absolute', left: 0, top: 0 }}>
          <rect x={P(0, HOFF)[0]} y={P(0, HOFF)[1]} width={8 * g.k} height={HOFF * g.k} fill="none" stroke={INK} strokeWidth={8} rx={4} />
          <circle cx={P(4, cy)[0]} cy={P(4, cy)[1]} r={r * g.k} fill="rgba(123,97,255,0.10)" stroke={VIO} strokeWidth={8} />
          {[P(0, 0), P(8, 0), P(4, HOFF)].map(dot)}
        </svg>
        <div style={{ position: 'absolute', left: P(4, 0)[0] - 40, top: P(4, -0.1)[1], width: 80, textAlign: 'center', fontSize: 64, fontWeight: 900, color: INK, lineHeight: 1 }}>8</div>
        <div style={{ position: 'absolute', left: P(4, 0)[0] - 100, top: P(4, 5.2)[1], width: 200, textAlign: 'center', fontSize: 150, fontWeight: 900, color: VIO, lineHeight: 1 }}>?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
