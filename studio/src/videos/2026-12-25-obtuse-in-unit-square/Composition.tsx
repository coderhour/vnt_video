import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, mulberry32, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Choices, Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-obtuse-in-unit-square';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type V = [number, number];
type M = { ox: number; oy: number; S: number };
const MAIN: M = { ox: 180, oy: 765, S: 570 };
const px = (m: M, x: number, y: number): V => [m.ox + m.S * x, m.oy - m.S * y];
const P = (m: M, pts: V[]) => pts.map(([x, y]) => px(m, x, y).join(',')).join(' ');
const NEVER = 1e9;
const PX = 960;

const BLUE = C.blue;
const AMB = '#f59e0b';
const GREEN = C.primary;
const PURP = C.violet;
const RED = C.red;
const OK = C.green;
const SQ = '#e9ecf4';
const GREY = '#cdd2de';
const QBLUE = '#cfe0fb';
const SLICE = '#5fd6a8';
const PURF = '#d9d2ff';

// ---------- small helpers ----------

const Lbl: React.FC<{ x: number; y: number; tex: string; op?: number; size?: number; color?: string; halo?: boolean }> = ({ x, y, tex, op = 1, size = 52, color = C.ink, halo = true }) => {
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: op, whiteSpace: 'nowrap', ...(halo && { background: 'rgba(255,255,255,0.88)', borderRadius: 14, padding: '0 8px' }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Txt: React.FC<{ x: number; y: number; op?: number; size?: number; color?: string; children: React.ReactNode; w?: number; align?: 'left' | 'center' }> = ({ x, y, op = 1, size = 48, color = C.ink, children, w, align = 'center' }) => {
  if (op <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, transform: align === 'center' ? 'translate(-50%, -50%)' : undefined, opacity: op, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color }}>{children}</div>;
};

/** Maths row in the right panel. */
const R: React.FC<{ y: number; tex: string; start: number; end?: number; x?: number; size?: number; color?: string }> = ({ y, tex, start, end = NEVER, x = PX, size = 52, color = C.ink }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const arcPath = (c: V, r: number, a0: number, a1: number) => {
  const p = (a: number) => `${c[0] + r * Math.cos((a * Math.PI) / 180)} ${c[1] + r * Math.sin((a * Math.PI) / 180)}`;
  return `M ${p(a0)} A ${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${p(a1)}`;
};
const Arc: React.FC<{ c: V; r: number; a0: number; a1: number; color: string; w?: number; op?: number }> = ({ c, r, a0, a1, color, w = 8, op = 1 }) =>
  op <= 0 ? null : <path d={arcPath(c, r, a0, a1)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={op} />;

const RightMark: React.FC<{ at: V; to1: V; to2: V; size?: number; op?: number; color?: string }> = ({ at: p, to1, to2, size = 32, op = 1, color = C.ink }) => {
  if (op <= 0) return null;
  const u = (t: V): V => { const d = Math.hypot(t[0] - p[0], t[1] - p[1]) || 1; return [(t[0] - p[0]) / d, (t[1] - p[1]) / d]; };
  const a = u(to1), b = u(to2);
  return <path d={`M ${p[0] + a[0] * size} ${p[1] + a[1] * size} L ${p[0] + (a[0] + b[0]) * size} ${p[1] + (a[1] + b[1]) * size} L ${p[0] + b[0] * size} ${p[1] + b[1] * size}`} fill="none" stroke={color} strokeWidth={5} opacity={op} />;
};

const Seg: React.FC<{ a: V; b: V; color?: string; w?: number; dash?: string; draw?: number; op?: number }> = ({ a, b, color = C.ink, w = 8, dash, draw = 1, op = 1 }) =>
  draw <= 0 || op <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * draw} y2={a[1] + (b[1] - a[1]) * draw} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op} />;

const Dot: React.FC<{ p: V; r?: number; color?: string; op?: number; ring?: number }> = ({ p, r = 14, color = RED, op = 1, ring = 0 }) =>
  op <= 0 ? null : (
    <g opacity={op}>
      {ring > 0 && <circle cx={p[0]} cy={p[1]} r={r + 26 * ring} fill="none" stroke={color} strokeWidth={6} opacity={1 - ring} />}
      <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={4} />
    </g>
  );

const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 8));

// ---------- the map ----------

type MP = {
  m?: M;
  draw?: number; // outline
  fill?: number; // pale fill
  blue?: number; // pale tint above the line
  quarter?: number;
  grey?: number;
  slice?: number;
  purple?: number;
  hatch?: number;
  line?: number; // draw progress of x+y=1
  arc?: number; // angle 0..90 of the traced arc
  arcColor?: string;
};

const MapG: React.FC<MP> = ({ m = MAIN, draw = 1, fill = 0, blue = 0, quarter = 0, grey = 0, slice = 0, purple = 0, hatch = 0, line = 0, arc = 0, arcColor = PURP }) => {
  const p = (x: number, y: number) => px(m, x, y);
  const a10 = p(1, 0), a01 = p(0, 1), o = p(0, 0), a11 = p(1, 1);
  const S = m.S;
  const sq = `M ${o.join(' ')} L ${a10.join(' ')} L ${a11.join(' ')} L ${a01.join(' ')} Z`;
  const quart = `M ${o.join(' ')} L ${a10.join(' ')} A ${S} ${S} 0 0 0 ${a01.join(' ')} Z`;
  const sliceP = `M ${a10.join(' ')} A ${S} ${S} 0 0 0 ${a01.join(' ')} Z`;
  const outside = `M ${a10.join(' ')} L ${a11.join(' ')} L ${a01.join(' ')} A ${S} ${S} 0 0 1 ${a10.join(' ')} Z`;
  const tri = `M ${o.join(' ')} L ${a10.join(' ')} L ${a01.join(' ')} Z`;
  const up = `M ${a10.join(' ')} L ${a11.join(' ')} L ${a01.join(' ')} Z`;
  const ang = (arc * Math.PI) / 180;
  return (
    <>
      <defs>
        <pattern id="hatch-obt" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="26" height="26" fill="#fde2e2" />
          <line x1="0" y1="0" x2="0" y2="26" stroke={RED} strokeWidth="9" />
        </pattern>
      </defs>
      {draw > 0 && <path d={sq} fill="#fff" opacity={Math.min(1, draw * 3)} />}
      {fill > 0 && <path d={sq} fill={SQ} opacity={fill} />}
      {blue > 0 && <path d={up} fill={QBLUE} opacity={blue} />}
      {purple > 0 && <path d={outside} fill={PURF} opacity={purple} />}
      {quarter > 0 && <path d={quart} fill={QBLUE} opacity={quarter} />}
      {grey > 0 && <path d={tri} fill={GREY} opacity={grey} />}
      {hatch > 0 && <path d={tri} fill="url(#hatch-obt)" opacity={hatch} />}
      {slice > 0 && <path d={sliceP} fill={SLICE} opacity={slice} />}
      {line > 0 && <Seg a={a10} b={a01} w={9} draw={line} />}
      {arc > 0 && <path d={`M ${a10.join(' ')} A ${S} ${S} 0 0 0 ${p(Math.cos(ang), Math.sin(ang)).join(' ')}`} fill="none" stroke={arcColor} strokeWidth={10} strokeLinecap="round" />}
      <path d={sq} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
    </>
  );
};

/** Axis names and ticks 0 and 1. */
const MapLabels: React.FC<{ m?: M; op?: number; ticks?: boolean }> = ({ m = MAIN, op = 1, ticks = true }) => (
  <>
    <Lbl x={m.ox + m.S + 50} y={m.oy - 10} tex="x" op={op} halo={false} color={BLUE} />
    <Lbl x={m.ox} y={m.oy - m.S - 48} tex="y" op={op} halo={false} color={AMB} />
    {ticks && <Lbl x={m.ox - 34} y={m.oy + 34} tex="0" op={op} halo={false} size={48} />}
    {ticks && <Lbl x={m.ox + m.S} y={m.oy + 38} tex="1" op={op} halo={false} size={48} />}
    {ticks && <Lbl x={m.ox - 34} y={m.oy - m.S} tex="1" op={op} halo={false} size={48} />}
  </>
);

// ---------- triangle figures ----------

const triPts = (x0: number, y0: number, S: number, x: number, y: number) => {
  const a = (1 + x * x - y * y) / 2;
  const h = Math.sqrt(x * x - a * a);
  return { L: [x0, y0] as V, Rr: [x0 + S, y0] as V, A: [x0 + a * S, y0 - h * S] as V };
};

const SideLabel: React.FC<{ p: V; q: V; c: V; tex: string; color: string; op?: number; off?: number; size?: number }> = ({ p, q, c, tex, color, op = 1, off = 46, size = 60 }) => {
  const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
  let nx = -(q[1] - p[1]), ny = q[0] - p[0];
  const d = Math.hypot(nx, ny);
  nx /= d; ny /= d;
  if ((mx - c[0]) * nx + (my - c[1]) * ny < 0) { nx = -nx; ny = -ny; }
  return <Lbl x={mx + nx * off} y={my + ny * off} tex={tex} color={color} op={op} halo={false} size={size} />;
};

const Tri: React.FC<{ x0: number; y0: number; S: number; x: number; y: number; color: string; op?: number; showArc?: boolean; labels?: boolean; baseLabel?: boolean }> = ({ x0, y0, S, x, y, color, op = 1, showArc = false, labels = true, baseLabel = true }) => {
  const { L, Rr, A } = triPts(x0, y0, S, x, y);
  const cen: V = [(L[0] + Rr[0] + A[0]) / 3, (L[1] + Rr[1] + A[1]) / 3];
  const aL = (Math.atan2(L[1] - A[1], L[0] - A[0]) * 180) / Math.PI;
  const aR = (Math.atan2(Rr[1] - A[1], Rr[0] - A[0]) * 180) / Math.PI;
  return (
    <>
      <Stage>
        <g opacity={op}>
          <polygon points={`${L} ${Rr} ${A}`} fill={color} fillOpacity={0.16} stroke={color} strokeWidth={9} strokeLinejoin="round" />
          {showArc && <Arc c={A} r={56} a0={aR} a1={aL} color={color} w={9} />}
        </g>
      </Stage>
      {labels && (
        <>
          <SideLabel p={L} q={A} c={cen} tex="x" color={BLUE} op={op} />
          <SideLabel p={Rr} q={A} c={cen} tex="y" color={AMB} op={op} />
          {baseLabel && <SideLabel p={L} q={Rr} c={cen} tex="1" color={C.ink} op={op} />}
        </>
      )}
    </>
  );
};

// ---------- cards, chips, sliders ----------

const PromptCard: React.FC<{ x: number; y: number; w: number; size?: number; third?: React.ReactNode; marks?: number[]; opacity?: number }> = ({ x, y, w, size = 46, third = '1', marks = [NEVER, NEVER, NEVER], opacity = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 24px rgba(30,40,80,0.07)', opacity }}>
    Two numbers <Mark on={marks[0]}>x and y</Mark> are chosen at random <Mark on={marks[0] + 8}>between 0 and 1</Mark>. What is the probability that x, y and {third} are the side lengths of an <Mark on={marks[2]}>obtuse triangle</Mark>?
  </div>
);

const CHOICES = ['1-\\dfrac\\pi4', '\\dfrac\\pi4-\\dfrac12', '\\dfrac12', '\\dfrac\\pi2-1', '\\dfrac\\pi4'];

const Sliders: React.FC<{ x0: number; w?: number; y1: number; y2: number; xv: number; yv: number; op?: number }> = ({ x0, w = 600, y1, y2, xv, yv, op = 1 }) => (
  <>
    <Stage>
      <g opacity={op}>
        {[[y1, xv, BLUE], [y2, yv, AMB]].map(([y, v, c], i) => (
          <g key={i}>
            <line x1={x0} y1={y as number} x2={x0 + w} y2={y as number} stroke={C.line} strokeWidth={16} strokeLinecap="round" />
            <circle cx={x0} cy={y as number} r={9} fill={C.muted} />
            <circle cx={x0 + w} cy={y as number} r={9} fill={C.muted} />
            <circle cx={x0 + (v as number) * w} cy={y as number} r={22} fill={c as string} stroke="#fff" strokeWidth={5} />
          </g>
        ))}
      </g>
    </Stage>
    <Lbl x={x0 - 60} y={y1} tex="x" color={BLUE} op={op} halo={false} />
    <Lbl x={x0 - 60} y={y2} tex="y" color={AMB} op={op} halo={false} />
    {[y1, y2].map((y, i) => (
      <div key={i}>
        <Lbl x={x0} y={y + 46} tex="0" size={48} op={op} halo={false} />
        <Lbl x={x0 + w} y={y + 46} tex="1" size={48} op={op} halo={false} />
      </div>
    ))}
  </>
);

/** The two tests as chips on top through solution 1. */
const TopChips: React.FC<{ g1?: number; g2?: number; c1?: number; c2?: number; from?: number }> = ({ g1 = 0, g2 = 0, c1 = 0, c2 = 0, from = 0 }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 12);
  const chip = (x: number, label: string, g: number, c: number) => (
    <div style={{ position: 'absolute', left: x, top: 34, opacity: o, transform: `scale(${1 + 0.1 * g})`, transformOrigin: 'left center', display: 'flex', alignItems: 'center', gap: 14, background: c > 0 ? 'rgba(33,196,93,0.16)' : C.card, border: `5px solid ${c > 0 ? OK : g > 0.1 ? GREEN : C.line}`, borderRadius: 999, padding: '6px 26px 6px 14px', fontSize: 38, fontWeight: 800, boxShadow: g > 0.1 ? '0 0 0 8px rgba(12,194,129,0.25)' : '0 4px 16px rgba(30,40,80,0.06)', whiteSpace: 'nowrap' }}>
      <svg width={44} height={44} viewBox="0 0 54 54">
        <rect x={3} y={3} width={48} height={48} rx={12} fill={c > 0 ? OK : '#fff'} stroke={c > 0 ? OK : C.muted} strokeWidth={5} />
        {c > 0 && <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={c} />}
      </svg>
      {label}
    </div>
  );
  return <>{chip(640, '1. a triangle', g1, c1)}{chip(980, '2. obtuse', g2, c2)}</>;
};

const RedCard: React.FC<{ y?: number; start: number; end?: number; letter: string; tex: string; note: string; size?: number }> = ({ y = 160, start, end = NEVER, letter, tex, note, size = 62 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: PX, top: y, width: 870, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 30, padding: '26px 30px 16px', boxShadow: '0 10px 30px rgba(30,40,80,0.08)', ...s, opacity: o }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <div style={{ width: 80, height: 80, borderRadius: '50%', background: RED, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{letter}</div>
        <Tex tex={tex} size={size} />
      </div>
      <div style={{ fontSize: 42, fontWeight: 800, color: RED, marginTop: 12 }}>{note}</div>
    </div>
  );
};

// ---------- intro ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const S = 560, y0 = 640;
  const c = (i: number, x: number, label: string, col: string) => (
    <div style={{ position: 'absolute', left: x, top: 720, transform: 'translateX(-50%)' }}>
      <div style={{ ...fadeUp(f, l(1, 0.2 + 0.12 * i)), background: C.card, border: `6px solid ${col}`, borderRadius: 999, padding: '8px 44px', fontSize: 58, fontWeight: 900, color: col, boxShadow: '0 8px 24px rgba(30,40,80,0.08)' }}>{label}</div>
    </div>
  );
  return (
    <>
      <Tri x0={170} y0={y0} S={S} x={0.5} y={0.75} color={GREEN} />
      <Tri x0={1000} y0={y0} S={S} x={0.9} y={0.85} color={PURP} />
      {c(0, 450, 'Obtuse', GREEN)}
      {c(1, 1280, 'Acute', PURP)}
      <Txt x={865} y={470} size={170} color={C.muted} op={ease(f, l(1, 0.4), 12)}>?</Txt>
    </>
  );
};

// ---------- question ----------

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const sl = ease(f, l(1, 0.5), 14);
  return (
    <>
      <PromptCard x={250} y={110} w={1450} marks={[l(1, 0.55), 0, l(2, 0.55)]} opacity={ease(f, 0, 10)} />
      <Sliders x0={420} y1={400} y2={510} xv={0.35} yv={0.7} op={sl} />
      <Choices x={190} y={650} start={(i) => l(2, 0.6 + i * 0.05)} items={CHOICES.map((c, i) => <Tex key={i} tex={c} size={50} />)} />
    </>
  );
};

// ---------- asked ----------

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const xv = 0.35 + (0.8 - 0.35) * ease(f, l(0, 0.15), 22);
  const yv = 0.7 + (0.2 - 0.7) * ease(f, l(0, 0.55), 22);
  const o1 = ease(f, l(1, 0.05), 12);
  const S = 500, x0 = 280, y0 = 770;
  const { A } = triPts(x0, y0, S, 0.5, 0.75);
  const box = (y: number, label: string, st: number) => (
    <div style={{ position: 'absolute', left: 1230, top: y, display: 'flex', alignItems: 'center', gap: 22, fontSize: 52, fontWeight: 800, ...fadeUp(f, st) }}>
      <svg width={64} height={64} viewBox="0 0 54 54"><rect x={3} y={3} width={48} height={48} rx={12} fill="#fff" stroke={C.muted} strokeWidth={5} /></svg>
      {label}
    </div>
  );
  return (
    <>
      <Sliders x0={330} w={560} y1={190} y2={310} xv={xv} yv={yv} />
      <Tri x0={x0} y0={y0} S={S} x={0.5} y={0.75} color={GREEN} op={o1} showArc labels={false} />
      <Lbl x={A[0]} y={A[1] - 78} tex=">90^\circ" color={GREEN} op={o1} halo={false} />
      <Stage>
        <g opacity={o1}>
          <Seg a={[1050, y0]} b={[1050, y0 - 230]} />
          <Seg a={[1050, y0]} b={[1310, y0]} />
          <RightMark at={[1050, y0]} to1={[1050, y0 - 230]} to2={[1310, y0]} size={46} />
        </g>
      </Stage>
      <Lbl x={1150} y={y0 - 90} tex="90^\circ" op={o1} halo={false} />
      {box(480, '1. a triangle', l(2, 0.1))}
      {box(600, '2. obtuse', l(2, 0.5))}
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <PromptCard x={200} y={120} w={1080} size={40} />
    <Countdown scene={scene} seconds={5} x={1560} y={400} tick={TICK} />
    <Choices x={190} y={560} start={() => 0} items={CHOICES.map((c, i) => <Tex key={i} tex={c} size={50} />)} />
  </>
);

// ---------- solution 1 ----------

const DOTS = (() => {
  const r = mulberry32(11);
  const a: { p: V; t: number }[] = [];
  for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) a.push({ p: [(i + 0.5 + (r() - 0.5) * 0.7) / 12, (j + 0.5 + (r() - 0.5) * 0.7) / 12], t: r() });
  return a;
})();

const SolMap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const m = MAIN;
  const d = ease(f, 0, 40);
  const dash = ease(f, l(1, 0.1), 30);
  const dotOp = ease(f, l(1, 0.55), 10);
  const fill = ease(f, l(2, 0.45), 24);
  const sc = (t: number) => ease(f, l(2, 0.02 + 0.3 * t), 8) * (1 - fill);
  const dt = px(m, 0.5, 0.75);
  return (
    <>
      <Stage>
        <MapG m={m} draw={d} fill={fill} />
        <Seg a={px(m, 0.5, 0)} b={dt} dash="14 12" color={BLUE} w={6} draw={dash} />
        <Seg a={px(m, 0, 0.75)} b={dt} dash="14 12" color={AMB} w={6} draw={dash} />
        {DOTS.map((q, i) => { const s = sc(q.t); const [cx, cy] = px(m, q.p[0], q.p[1]); return s > 0 ? <circle key={i} cx={cx} cy={cy} r={8} fill={PURP} opacity={s * 0.8} /> : null; })}
        <Dot p={dt} op={dotOp} />
      </Stage>
      <MapLabels m={m} op={ease(f, l(0, 0.35), 12)} />
      <Lbl x={m.ox + m.S * 0.5} y={m.oy + 40} tex="1/2" op={dash} halo={false} size={48} />
      <Lbl x={m.ox - 56} y={m.oy - m.S * 0.75} tex="3/4" op={dash} halo={false} size={48} />
      <Lbl x={m.ox + m.S * 0.25} y={m.oy - 40} tex="1" op={ease(f, l(2, 0.55), 10)} />
      <Lbl x={m.ox + 40} y={m.oy - m.S * 0.5} tex="1" op={ease(f, l(2, 0.55), 10)} />
      <R y={200} tex="\text{area}=1\times1=1" start={l(2, 0.55)} />
      <R y={380} tex="\text{probability}=\text{winning area}" start={l(3, 0.2)} size={56} />
      <TopChips from={l(0, 0.5)} />
    </>
  );
};

const SolTriangle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const m = MAIN;
  const base: V = [1000, 330], base2: V = [1500, 330];
  const o0 = ease(f, l(0, 0.35), 12);
  const sw = ease(f, l(1, 0.05), 40);
  const ang = (a: number, b: number) => (a + (b - a) * sw);
  const aL = (ang(0, 62) * Math.PI) / 180, aR = (ang(180, 118) * Math.PI) / 180;
  const tipL: V = [base[0] + 150 * Math.cos(aL), base[1] + 150 * Math.sin(aL)];
  const tipR: V = [base2[0] + 200 * Math.cos(aR), base2[1] + 200 * Math.sin(aR)];
  const lineP = ease(f, l(2, 0.15), 40);
  const grey = ease(f, l(2, 0.55), 16);
  const blue = ease(f, l(3, 0.1), 20);
  const dt = px(m, 0.5, 0.75);
  return (
    <>
      <Stage>
        <MapG m={m} fill={1} blue={blue} grey={grey} line={lineP} />
        <Dot p={dt} />
        <g opacity={o0}>
          <Seg a={base} b={base2} w={10} />
          <Seg a={base} b={tipL} w={10} color={BLUE} op={sw > 0 ? 1 : 0} draw={1} />
          <Seg a={base2} b={tipR} w={10} color={AMB} op={sw > 0 ? 1 : 0} draw={1} />
        </g>
      </Stage>
      <MapLabels m={m} />
      <Lbl x={1250} y={282} tex="1" op={o0} halo={false} />
      <R y={150} tex="x<1,\ y<1" start={l(0, 0.4)} />
      <R y={560} tex="x+y>1" start={l(1, 0.55)} size={64} />
      <Lbl x={605} y={430} tex="x+y=1" op={ease(f, l(2, 0.5), 10)} />
      <Txt x={376} y={658} size={48} color={C.muted} op={grey}>too short</Txt>
      <Lbl x={643} y={275} tex="\dfrac12" size={56} op={blue} />
      <TopChips g1={pulse(f, l(0, 0.05), l(0, 0.9))} />
    </>
  );
};

/** hinge geometry: pivot, arm lengths in px */
const HP: V = [280, 700];
const AX = 240, AY = 360;
const hingeEnds = (th: number) => {
  const t = (th * Math.PI) / 180;
  return { e1: [HP[0] + AX, HP[1]] as V, e2: [HP[0] + AY * Math.cos(t), HP[1] - AY * Math.sin(t)] as V };
};
const TH = (Math.acos((0.25 + 0.5625 - 1) / (2 * 0.5 * 0.75)) * 180) / Math.PI; // 104.48

const SolHinge: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const toNinety = ease(f, l(1, 0.05), 24);
  const open = ease(f, l(3, 0.2), 50);
  let th = TH;
  if (f >= l(1, 0)) th = TH + (90 - TH) * toNinety;
  if (f >= l(3, 0)) th = 90 + (TH - 90) * open;
  const { e1, e2 } = hingeEnds(th);
  const gapOp = f < l(1, 0) ? 1 : f < l(2, 0.3) ? 0 : ease(f, l(2, 0.3), 10);
  const m: M = { ox: 1660, oy: 830, S: 160 };
  const dt = px(m, 0.5, 0.75);
  const sq = th < 90.5 && th > 89.5;
  return (
    <>
      <Stage>
        <Seg a={e1} b={e2} w={8} dash={f >= l(1, 0) && f < l(3, 0) ? '16 12' : undefined} op={gapOp} color={C.ink} />
        <Seg a={HP} b={e1} w={12} color={BLUE} />
        <Seg a={HP} b={e2} w={12} color={AMB} />
        <Arc c={HP} r={78} a0={-th} a1={0} color={GREEN} w={10} op={sq ? 0 : 1} />
        <RightMark at={HP} to1={e1} to2={e2} size={44} op={sq ? 1 : 0} />
        <circle cx={HP[0]} cy={HP[1]} r={12} fill={C.ink} />
        <MapG m={m} fill={1} grey={1} line={1} />
        <Dot p={dt} r={11} ring={pulse(f, l(5, 0.8), l(5, 1))} />
      </Stage>
      <Lbl x={(HP[0] + e1[0]) / 2} y={HP[1] + 44} tex="x" color={BLUE} halo={false} />
      <Lbl x={(HP[0] + e2[0]) / 2 - 52} y={(HP[1] + e2[1]) / 2} tex="y" color={AMB} halo={false} />
      <SideLabel p={e1} q={e2} c={HP} tex="1" color={C.ink} op={gapOp * (th > 100 ? 1 : 0)} />
      <Lbl x={HP[0] + 106} y={HP[1] - 70} tex="90^\circ" op={sq ? 1 : 0} halo={false} size={48} />
      <Lbl x={105} y={650} tex=">90^\circ" color={GREEN} op={ease(f, l(3, 0.5), 10)} />
      <R y={150} tex="\text{gap}^2=x^2+y^2" start={l(2, 0.35)} />
      <R y={232} tex="1^2=1" start={l(4, 0.05)} />
      <R y={312} tex="x^2+y^2<1" start={l(4, 0.5)} size={60} />
      <R y={420} tex="\left(\dfrac12\right)^2+\left(\dfrac34\right)^2=\dfrac14+\dfrac9{16}" start={l(5, 0.1)} size={48} />
      <R y={620} tex="\dfrac4{16}+\dfrac9{16}=\dfrac{13}{16}<1" start={l(5, 0.45)} size={52} />
      <Lbl x={1560} y={685} tex="\checkmark" size={100} color={OK} halo={false} op={ease(f, l(5, 0.85), 10)} />
      <TopChips g2={pulse(f, l(0, 0), l(5, 1))} />
    </>
  );
};

const SolCircle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const m = MAIN;
  const o = px(m, 0, 0), dt = px(m, 0.5, 0.75), fx = px(m, 0.5, 0);
  const seg = ease(f, l(0, 0.4), 24);
  const legs = ease(f, l(1, 0.15), 26);
  const sw = ease(f, l(3, 0.1), 80);
  const ang = (sw * Math.PI) / 2;
  const q = ease(f, l(4, 0.15), 14);
  const beat = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - l(4, 0.15)) / 26)));
  const radEnd = px(m, Math.cos(ang), Math.sin(ang));
  return (
    <>
      <Stage>
        <MapG m={m} fill={1} quarter={q} grey={1} line={1} arc={sw * 90} />
        <Seg a={o} b={dt} color={PURP} w={10} draw={seg} />
        <Seg a={o} b={fx} color={BLUE} w={10} draw={Math.min(1, legs * 2)} />
        <Seg a={fx} b={dt} color={AMB} w={10} draw={Math.max(0, legs * 2 - 1)} />
        <RightMark at={fx} to1={o} to2={dt} size={30} op={ease(f, l(1, 0.7), 8)} />
        <Seg a={o} b={radEnd} color={PURP} w={10} op={sw > 0 ? 1 : 0} />
        {beat > 0 && <path d={`M ${px(m, 1, 0).join(' ')} A ${m.S} ${m.S} 0 0 0 ${px(m, 0, 1).join(' ')}`} fill="none" stroke={PURP} strokeWidth={10 + 12 * beat} strokeLinecap="round" opacity={0.5 + 0.5 * beat} />}
        <Dot p={dt} />
      </Stage>
      <MapLabels m={m} />
      <Lbl x={m.ox + m.S * 0.25} y={m.oy + 40} tex="x" color={BLUE} op={ease(f, l(1, 0.5), 10)} halo={false} />
      <Lbl x={m.ox + m.S * 0.5 + 44} y={m.oy - m.S * 0.22} tex="y" color={AMB} op={ease(f, l(1, 0.6), 10)} halo={false} />
      <Lbl x={285} y={425} tex="\text{distance}" size={48} op={ease(f, l(2, 0.1), 10)} />
      <Lbl x={287} y={340} tex="\text{radius }1" size={48} op={ease(f, l(4, 0.4), 10)} />
      <R y={170} tex="x^2+y^2=\text{distance}^2" start={l(2, 0.1)} />
      <TopChips g2={pulse(f, l(0, 0), l(4, 1))} />
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const m = MAIN;
  const sl = ease(f, l(0, 0.35), 20);
  const flash = pulse(f, l(1, 0.1), l(1, 0.5));
  const e = (a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 8));
  const ends = pulse(f, l(2, 0.55), l(2, 0.95));
  const ansB = ease(f, l(3, 0.5), 12);
  return (
    <>
      <Stage>
        <MapG m={m} fill={1} quarter={1} grey={1} slice={sl} line={1} arc={90} />
        <Dot p={px(m, 1, 0)} r={12} color={PURP} ring={ends} />
        <Dot p={px(m, 0, 1)} r={12} color={PURP} ring={ends} />
        {/* the whole circle, as a small picture */}
        <g opacity={flash}>
          <circle cx={1650} cy={270} r={120} fill="none" stroke={PURP} strokeWidth={8} strokeDasharray="14 10" />
        </g>
        <path d="M 1650 270 L 1770 270 A 120 120 0 0 0 1650 150 Z" fill={QBLUE} stroke={PURP} strokeWidth={6} opacity={ease(f, l(1, 0.35), 10) * (1 - ease(f, l(2, 0), 8))} />
      </Stage>
      <MapLabels m={m} />
      <Lbl x={m.ox + m.S * 0.5} y={m.oy - 40} tex="1" op={e(l(2, 0.1), l(3, 0))} />
      <Lbl x={m.ox + 40} y={m.oy - m.S * 0.5} tex="1" op={e(l(2, 0.1), l(3, 0))} />
      <R y={170} tex="\pi\cdot1^2=\pi" start={l(1, 0.1)} end={l(2, 0)} />
      <R y={300} tex="\dfrac14\cdot\pi=\dfrac\pi4" start={l(1, 0.5)} end={l(2, 0)} />
      <R y={150} tex="\text{quarter circle}=\dfrac\pi4" start={l(2, 0.05)} size={52} />
      <R y={283} tex="\dfrac12\cdot1\cdot1=\dfrac12" start={l(2, 0.3)} />
      <R y={432} tex="\dfrac\pi4-\dfrac12" start={l(3, 0.3)} size={66} color={OK} />
      <div style={{ position: 'absolute', left: PX - 10, top: 640, display: 'flex', gap: 6, opacity: ease(f, l(0, 0.5), 10) }}>
        {CHOICES.map((c, i) => {
          const hit = i === 1 ? ansB : 0;
          return (
            <div key={i} style={{ background: hit > 0.5 ? 'rgba(33,196,93,0.2)' : C.card, border: `5px solid ${hit > 0.5 ? OK : 'transparent'}`, borderRadius: 18, padding: '12px 10px', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
              <span style={{ color: hit > 0.5 ? OK : C.muted, fontSize: 36, fontWeight: 900 }}>{'ABCDE'[i]}</span>
              <Tex tex={c} size={48} />
            </div>
          );
        })}
      </div>
      <Chime at={l(3, 0.95)} />
      <TopChips c1={ease(f, l(0, 0.45), 10)} c2={ease(f, l(0, 0.7), 10)} />
    </>
  );
};

// ---------- solution 2 ----------

const CC: V = [520, 480];
const RR = 320;

const Quarter: React.FC<{ rot: number; op?: number; slice?: number; grey?: number; dim?: number }> = ({ rot, op = 1, slice = 1, grey = 1, dim = 1 }) => {
  const [cx, cy] = CC;
  return (
    <g transform={`rotate(${-rot} ${cx} ${cy})`} opacity={op * dim}>
      <path d={`M ${cx} ${cy} L ${cx + RR} ${cy} A ${RR} ${RR} 0 0 0 ${cx} ${cy - RR} Z`} fill={QBLUE} />
      <path d={`M ${cx + RR} ${cy} A ${RR} ${RR} 0 0 0 ${cx} ${cy - RR} Z`} fill={SLICE} opacity={slice} />
      <path d={`M ${cx} ${cy} L ${cx + RR} ${cy} L ${cx} ${cy - RR} Z`} fill={GREY} opacity={grey} />
      <path d={`M ${cx + RR} ${cy} L ${cx} ${cy - RR}`} stroke={C.ink} strokeWidth={6} />
    </g>
  );
};

const SolFour: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const turn = (k: number) => ease(f, l(0, 0.18 + 0.24 * (k - 1)), 22);
  const [cx, cy] = CC;
  const circGlow = pulse(f, l(1, 0.1), l(1, 0.95));
  const sqGlow = pulse(f, l(2, 0.2), l(3, 0));
  const greyOp = 1 - ease(f, l(3, 0.1), 14);
  const sliceOp = ease(f, l(3, 0.1), 14);
  const dim = 1 - 0.8 * ease(f, l(4, 0.05), 14);
  // copy k (1..3) sits on copy 0 and turns by 90k degrees; copy k+1 starts from where copy k ended
  const r1 = 90 * turn(1), r2 = 90 + 90 * turn(2), r3 = 180 + 90 * turn(3);
  const lit = (k: number) => (f >= l(4, 0.05) && k !== 0 ? dim : 1);
  const showSlice = f >= l(3, 0.1) ? sliceOp : 1;
  const greyAll = f >= l(3, 0.1) ? greyOp : 1;
  return (
    <>
      <Stage>
        <Quarter rot={0} dim={lit(0)} slice={showSlice} grey={greyAll} />
        <Quarter rot={f < l(0, 0.18) ? 0 : r1} op={f < l(0, 0.18) ? 0 : 1} dim={lit(1)} slice={showSlice} grey={greyAll} />
        <Quarter rot={f < l(0, 0.42) ? 90 : r2} op={f < l(0, 0.42) ? 0 : 1} dim={lit(2)} slice={showSlice} grey={greyAll} />
        <Quarter rot={f < l(0, 0.66) ? 180 : r3} op={f < l(0, 0.66) ? 0 : 1} dim={lit(3)} slice={showSlice} grey={greyAll} />
        <circle cx={cx} cy={cy} r={RR} fill="none" stroke={PURP} strokeWidth={8 + 10 * circGlow} opacity={0.35 + 0.65 * circGlow} />
        {sqGlow > 0 && <polygon points={`${cx + RR},${cy} ${cx},${cy - RR} ${cx - RR},${cy} ${cx},${cy + RR}`} fill="none" stroke={AMB} strokeWidth={8 + 10 * sqGlow} strokeLinejoin="round" opacity={sqGlow} />}
      </Stage>
      <R y={170} tex="\text{circle}=\pi" start={l(1, 0.3)} end={l(5, 0)} />
      <R y={300} tex="4\times\dfrac12=2" start={l(2, 0.5)} end={l(5, 0)} />
      <R y={440} tex="\text{four slices}=\pi-2" start={l(3, 0.3)} end={l(5, 0)} />
      <R y={580} tex="\dfrac{\pi-2}4=\dfrac\pi4-\dfrac24=\dfrac\pi4-\dfrac12" start={l(4, 0.25)} end={l(5, 0)} size={50} color={OK} />
      <Chime at={l(4, 0.95)} />
      {[['Four copies', 170], ['Cut and subtract', 380]].map(([t, y], i) => (
        <div key={i} style={{ position: 'absolute', left: PX, top: y as number, width: 800, boxSizing: 'border-box', textAlign: 'center', background: C.card, border: `6px solid ${i === 0 ? PURP : GREEN}`, borderRadius: 30, padding: '22px 30px', fontSize: 64, fontWeight: 900, boxShadow: '0 10px 30px rgba(30,40,80,0.08)', ...fadeUp(f, l(5, 0.1 + 0.25 * i)) }}>{t}</div>
      ))}
    </>
  );
};

// ---------- traps ----------

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const m = MAIN;
  const t = (i: number) => l(i, 0);
  const in_ = (a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b - 6, 8));
  const dt1 = px(m, 0.5, 0.75), dt2 = px(m, 0.75, 0.5);
  const purple = in_(t(0) + 6, t(2));
  const regions = in_(t(1), t(2));
  const upper = in_(t(2), t(3));
  const slice = f >= t(3) && f < t(5) ? ease(f, t(3), 10) : 0;
  const quarter = ease(f, t(5), 12);
  const hatch = ease(f, t(5) + 20, 14);
  const mirror = ease(f, t(4) + 4, 26);
  const flip = ease(f, t(4) + 40, 40);
  const flipP: V = [dt1[0] + (dt2[0] - dt1[0]) * flip, dt1[1] + (dt2[1] - dt1[1]) * flip];
  const reg = regions;
  return (
    <>
      <Stage>
        <MapG m={m} fill={1} purple={Math.max(purple, reg)} grey={reg} slice={Math.max(reg, slice)} blue={upper} quarter={quarter} hatch={hatch} arc={90} line={reg > 0 || upper > 0 || f >= t(4) ? 1 : 0} />
        {f >= t(5) && f < t(6) && <path d={`M ${px(m, 1, 0).join(' ')} A ${m.S} ${m.S} 0 0 0 ${px(m, 0, 1).join(' ')}`} fill="none" stroke={PURP} strokeWidth={10} />}
        {mirror > 0 && <Seg a={px(m, 0, 0)} b={px(m, 1, 1)} dash="16 12" color={RED} w={7} draw={mirror} op={1 - quarter} />}
        {mirror > 0 && <Dot p={dt1} op={mirror * (1 - quarter)} />}
        {flip > 0 && <Dot p={flipP} color={AMB} op={mirror * (1 - quarter)} />}
      </Stage>
      <MapLabels m={m} />
      <Txt x={657} y={275} size={52} color="#5b43d6" op={purple * (1 - reg)}>acute</Txt>
      <Txt x={376} y={622} size={54} color={C.muted} op={reg}>50%</Txt>
      <Txt x={526} y={419} size={54} color="#0a8a5c" op={reg}>29%</Txt>
      <Txt x={680} y={265} size={50} color="#5b43d6" op={reg}>21%</Txt>
      <Lbl x={845} y={215} tex="y=x" op={mirror * (1 - hatch)} size={48} halo={false} color={RED} />
      <Lbl x={dt1[0] - 135} y={dt1[1]} tex="\left(\dfrac12,\dfrac34\right)" size={48} op={mirror * (1 - quarter)} />
      <Lbl x={855} y={dt2[1] + 45} tex="\left(\dfrac34,\dfrac12\right)" halo={false} size={48} op={flip * (1 - quarter)} />
      <Lbl x={530} y={415} tex="\times2" size={72} op={slice * (f < t(4) ? 1 : 0)} />
      <div style={{ position: 'absolute', left: 385, top: 635, transform: 'translate(-50%,-50%)', background: 'rgba(255,255,255,0.92)', borderRadius: 14, padding: '2px 16px', fontSize: 50, fontWeight: 900, color: RED, opacity: hatch }}>too short</div>

      {/* A */}
      <RedCard start={t(0) + 4} end={t(1)} letter="A" tex="1-\dfrac\pi4" note="the corner outside the curve" />
      {/* A figure: a small acute triangle */}
      <div style={{ opacity: in_(t(0) + 20, t(1)) }}>
        <Tri x0={1030} y0={730} S={300} x={0.9} y={0.85} color={PURP} />
        <Txt x={1620} y={620} size={64} color={PURP}>acute</Txt>
      </div>
      {/* the percents */}
      <div style={{ position: 'absolute', left: PX, top: 170, width: 880, opacity: in_(t(1), t(2)) }}>
        <div style={{ fontSize: 44, fontWeight: 800, color: C.muted, marginBottom: 14 }}>about</div>
        {[['no triangle', '50%', GREY], ['Obtuse', '29%', SLICE], ['Acute', '21%', PURF]].map(([name, pc, col], i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 22, background: C.card, borderRadius: 24, padding: '12px 28px', marginBottom: 18, fontSize: 56, fontWeight: 900, boxShadow: '0 6px 20px rgba(30,40,80,0.07)', ...(i === 1 ? { border: `6px solid ${OK}` } : { border: '6px solid transparent' }) }}>
            <div style={{ width: 54, height: 54, borderRadius: 14, background: col as string, border: '4px solid rgba(0,0,0,0.12)' }} />
            <span style={{ flex: 1 }}>{name}</span>
            <span>about {pc}</span>
            {i === 1 && <span style={{ color: OK, opacity: ease(f, t(1) + 90, 10) }}>✓</span>}
          </div>
        ))}
      </div>
      <RedCard start={t(2) + 4} end={t(3)} letter="C" tex="\dfrac12" note="any triangle: skips the obtuse test" size={72} />
      <RedCard start={t(3) + 4} end={t(5)} letter="D" tex="2\left(\dfrac\pi4-\dfrac12\right)=\dfrac\pi2-1" note="counts the slice twice" size={56} />
      <div style={{ position: 'absolute', left: PX, top: 610, width: 870, fontSize: 46, fontWeight: 800, color: C.ink, opacity: in_(t(4) + 6, t(5)) }}>
        Swapping x and y flips a dot over the mirror line. The slice already has both sides.
      </div>
      <RedCard start={t(5) + 4} letter="E" tex="\dfrac\pi4" note="the whole quarter circle: forgets the sides must meet" size={72} />
    </>
  );
};

// ---------- variant ----------

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <PromptCard x={250} y={140} w={1450} third={<Mark on={l(1, 0.1)}><Tex tex="\tfrac32" size={56} /></Mark>} marks={[NEVER, NEVER, NEVER]} opacity={ease(f, 0, 10)} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <PromptCard x={200} y={120} w={1080} size={42} third={<Mark on={0}><Tex tex="\tfrac32" size={50} /></Mark>} />
    <Countdown scene={scene} seconds={5} x={1590} y={400} tick={TICK} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const m = MAIN;
  const lineP = ease(f, l(0, 0.35), 36);
  const d1 = ease(f, l(1, 0.1), 10), d2 = ease(f, l(1, 0.6), 10);
  const tri = ease(f, l(2, 0.1), 20);
  const arcO = ease(f, l(4, 0.3), 20);
  const fillG = ease(f, l(5, 0.1), 20);
  const ans = ease(f, l(6, 0.4), 14);
  const sqrt2 = ease(f, l(4, 0.15), 14);
  const A: V = px(m, 1, 0.5), B: V = px(m, 0.5, 1), Cc: V = px(m, 1, 1);
  const corner = `M ${A.join(' ')} L ${Cc.join(' ')} L ${B.join(' ')} Z`;
  const rad = m.S * 1.5;
  const at_ = (a: number): V => px(m, 1.5 * Math.cos((a * Math.PI) / 180), 1.5 * Math.sin((a * Math.PI) / 180));
  const a0 = at_(40), a1 = at_(50);
  return (
    <>
      <Stage>
        <MapG m={m} fill={1} />
        {fillG > 0 && <path d={corner} fill={SLICE} opacity={fillG} />}
        <Seg a={A} b={B} w={9} draw={lineP} />
        {tri > 0 && <path d={corner} fill="none" stroke={GREEN} strokeWidth={8} strokeLinejoin="round" opacity={tri} />}
        <Seg a={px(m, 0, 0)} b={Cc} w={7} dash="14 12" color={PURP} draw={sqrt2} />
        {arcO > 0 && <path d={`M ${a0.join(' ')} A ${rad} ${rad} 0 0 0 ${a1.join(' ')}`} fill="none" stroke={PURP} strokeWidth={10} strokeLinecap="round" opacity={arcO} />}
        <Dot p={A} op={d1} /><Dot p={B} op={d2} />
      </Stage>
      <MapLabels m={m} />
      <Lbl x={A[0] - 115} y={A[1] + 70} tex="\left(1,\dfrac12\right)" size={48} op={d1} />
      <Lbl x={B[0] - 75} y={B[1] + 80} tex="\left(\dfrac12,1\right)" size={48} op={d2} />
      <Lbl x={A[0] + 58} y={(A[1] + Cc[1]) / 2} tex="1/2" size={48} op={tri} halo={false} />
      <Lbl x={(B[0] + Cc[0]) / 2} y={Cc[1] - 40} tex="1/2" size={48} op={tri} halo={false} />
      <Lbl x={385} y={471} tex="\sqrt2" size={52} op={sqrt2} color={PURP} />
      <R y={150} tex="x+y>\dfrac32" start={l(0, 0.3)} end={l(3, 0)} />
      <R y={310} tex="1+\dfrac12=\dfrac32" start={l(1, 0.1)} end={l(3, 0)} />
      <R y={470} tex="1-\dfrac12=\dfrac12" start={l(2, 0.2)} end={l(3, 0)} />
      <R y={150} tex="x^2+y^2<\left(\dfrac32\right)^2=\dfrac94" start={l(3, 0.2)} size={50} />
      <R y={305} tex="x^2+y^2<1+1=2" start={l(4, 0.1)} />
      <R y={400} tex="2<\dfrac94=2\dfrac14" start={l(4, 0.5)} />
      <R y={580} tex={`\\dfrac12\\cdot\\dfrac12\\cdot\\dfrac12${ans > 0 ? '=\\dfrac18' : ''}`} start={l(5, 0.45)} size={60} />
      {ans > 0 && (
        <div style={{ position: 'absolute', left: PX + 640, top: 555, background: OK, color: '#fff', borderRadius: 36, padding: '20px 44px', boxShadow: '0 12px 30px rgba(33,196,93,0.35)', opacity: ans, transform: `scale(${0.85 + 0.15 * ans})` }}>
          <Tex tex="\dfrac18" size={84} color="#fff" />
        </div>
      )}
      <Chime at={l(6, 0.95)} />
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const m = MAIN;
  const card = (y: number, tex: string, name: string, col: string, st: number) => (
    <div style={{ position: 'absolute', left: PX, top: y, width: 870, boxSizing: 'border-box', background: C.card, border: `6px solid ${col}`, borderRadius: 30, padding: '14px 30px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 10px 30px rgba(30,40,80,0.08)', ...fadeUp(f, st) }}>
      <Tex tex={tex} size={64} />
      <span style={{ fontSize: 56, fontWeight: 900, color: col }}>{name}</span>
    </div>
  );
  return (
    <>
      <Stage>
        <MapG m={m} fill={1} quarter={1} grey={1} slice={1} line={1} arc={90} />
      </Stage>
      <MapLabels m={m} />
      <R y={170} tex="\dfrac\pi4-\dfrac12" start={l(0, 0.3)} size={80} color={OK} end={l(1, 0)} />
      <div style={{ position: 'absolute', left: PX, top: 160, fontSize: 52, fontWeight: 900, color: C.muted, ...fadeUp(f, l(1, 0.05)) }}>longest side 1</div>
      {card(260, 'x+y>1', 'triangle', BLUE, l(1, 0.25))}
      {card(430, 'x^2+y^2<1', 'obtuse', GREEN, l(1, 0.55))}
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-map': SolMap,
  'sol1-triangle': SolTriangle,
  'sol1-hinge': SolHinge,
  'sol1-circle': SolCircle,
  'sol1-answer': SolAnswer,
  'sol2-four': SolFour,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): an obtuse and an acute triangle on one shared base 1, sides x and y, a "?" at each top corner. No square, no arc, no answer.
export const Thumb: React.FC = () => {
  const x0 = 70, y0 = 470, S = 520;
  const o = triPts(x0, y0, S, 0.5, 0.75);
  const a = triPts(x0, y0, S, 0.9, 0.85);
  const t = (x: number, y: number, s: string, col: string, size = 76) => (
    <text x={x} y={y} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" fill={col} paintOrder="stroke" stroke="#fff" strokeWidth={12}>{s}</text>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Two', 'Random', <span key="s" style={{ color: C.red }}>Sides</span>]}>
      <svg viewBox="0 -20 660 560" style={{ width: '100%', height: '100%' }}>
        <polygon points={`${a.L} ${a.Rr} ${a.A}`} fill="rgba(123,97,255,0.12)" stroke={PURP} strokeWidth={11} strokeLinejoin="round" />
        <polygon points={`${o.L} ${o.Rr} ${o.A}`} fill="rgba(12,194,129,0.16)" stroke={GREEN} strokeWidth={11} strokeLinejoin="round" />
        {t(300, 520, '1', C.ink)}
        {t(158, 238, 'x', PURP)}
        {t(526, 248, 'y', PURP)}
        {t(o.A[0] + 62, o.A[1] - 30, '?', C.red, 110)}
        {t(a.A[0], a.A[1] - 52, '?', C.red, 110)}
      </svg>
    </ThumbFrame>
  );
};
