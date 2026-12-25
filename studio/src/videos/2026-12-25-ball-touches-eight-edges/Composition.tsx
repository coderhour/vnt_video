import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-ball-touches-eight-edges';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const BALL = C.primary;
const STICK = C.violet;
const ORANGE = '#f59e0b';
const RED = C.red;
const OK = C.green;
const SQC = ['#3c83f6', '#e056c7', '#f59e0b']; // base square, upright 1, upright 2
const NEVER = 99999;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const poly = (pts: Pt[]) => pts.map((p) => `${p[0]},${p[1]}`).join(' ');
const bump = (f: number, a: number, b: number, d = 10) => ease(f, a, d) * (1 - ease(f, b, d));
const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const cl01 = (x: number) => Math.max(0, Math.min(1, x));

// ---------- the 3D view (orthographic, turned 25 deg, seen from 20 deg above; same formula as the brief / verify.py) ----------
type V3 = [number, number, number];
const C25 = Math.cos((25 * Math.PI) / 180);
const S25 = Math.sin((25 * Math.PI) / 180);
const C20 = Math.cos((20 * Math.PI) / 180);
const S20 = Math.sin((20 * Math.PI) / 180);
const H = 3 * Math.SQRT2;

type Vw = { k: number; P: (p: V3) => Pt };
const mkView = (k: number, ox: number, oy: number): Vw => ({ k, P: (p) => [ox + k * (p[0] * C25 - p[1] * S25), oy - k * (p[2] * C20 + (p[0] * S25 + p[1] * C25) * S20)] });

const F: V3 = [-3, -3, 0], RT: V3 = [3, -3, 0], BK: V3 = [3, 3, 0], LF: V3 = [-3, 3, 0], TOP: V3 = [0, 0, H], BOT: V3 = [0, 0, -H];
const O3: V3 = [0, 0, 0];
const mid3 = (a: V3, b: V3, t = 0.5): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
// the eight sticks: 0 front-right, 1 right-back, 2 back-left, 3 left-front, 4 top-front, 5 top-right, 6 top-back, 7 top-left
const PYR: [V3, V3][] = [[F, RT], [RT, BK], [BK, LF], [LF, F], [TOP, F], [TOP, RT], [TOP, BK], [TOP, LF]];
const HID = [1, 2, 6];
const LOW: [V3, V3][] = [[BOT, F], [BOT, RT], [BOT, LF], [BOT, BK]]; // lower copy (the 4th, bottom-back, is hidden)
const TP: V3[] = PYR.map(([a, b]) => mid3(a, b));
const TOPF: V3[][] = [[TOP, F, RT], [TOP, RT, BK], [TOP, BK, LF], [TOP, LF, F]];
const BOTF: V3[][] = [[BOT, F, RT], [BOT, RT, BK], [BOT, BK, LF], [BOT, LF, F]];
const SQ_BASE: V3[] = [F, RT, BK, LF];
const SQ_UP1: V3[] = [TOP, F, BOT, BK];
const SQ_UP2: V3[] = [TOP, LF, BOT, RT];

const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; opacity?: number; bg?: boolean }> = ({ x, y, tex, size = 54, color = C.ink, opacity = 1, bg = true }) =>
  opacity <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity, background: bg ? 'rgba(246,247,251,0.9)' : undefined, borderRadius: 14, padding: '2px 10px', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 12, o = 1 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={3.5} opacity={o} />;

const Seg: React.FC<{ a: Pt; b: Pt; color: string; width?: number; opacity?: number; dash?: string; t?: number }> = ({ a, b, color, width = 7, opacity = 1, dash, t = 1 }) =>
  opacity <= 0 || t <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], t)} y2={lerp(a[1], b[1], t)} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash} opacity={opacity} />
  );

const Pulse: React.FC<{ p: Pt; start: number; color: string; dur?: number }> = ({ p, start, color, dur = 36 }) => {
  const f = useCurrentFrame();
  const t = (f - start) / dur;
  if (t < 0 || t > 1) return null;
  return <circle cx={p[0]} cy={p[1]} r={14 + 40 * t} fill="none" stroke={color} strokeWidth={7} opacity={1 - t} />;
};

const RightMark: React.FC<{ v: Pt; a: Pt; b: Pt; size?: number; color?: string; opacity?: number }> = ({ v, a, b, size = 26, color = C.ink, opacity = 1 }) => {
  const la = Math.hypot(a[0] - v[0], a[1] - v[1]) || 1;
  const lb = Math.hypot(b[0] - v[0], b[1] - v[1]) || 1;
  const p1: Pt = [v[0] + ((a[0] - v[0]) / la) * size, v[1] + ((a[1] - v[1]) / la) * size];
  const p3: Pt = [v[0] + ((b[0] - v[0]) / lb) * size, v[1] + ((b[1] - v[1]) / lb) * size];
  const p2: Pt = [p1[0] + p3[0] - v[0], p1[1] + p3[1] - v[1]];
  return opacity <= 0 ? null : <polyline points={poly([p1, p2, p3])} fill="none" stroke={color} strokeWidth={4.5} opacity={opacity} strokeLinejoin="round" />;
};

const Tick: React.FC<{ p: Pt; q: Pt; color?: string; opacity?: number; len?: number }> = ({ p, q, color = RED, opacity = 1, len = 15 }) => {
  const m = mid(p, q);
  const d: Pt = [q[0] - p[0], q[1] - p[1]];
  const l = Math.hypot(d[0], d[1]) || 1;
  const n: Pt = [-d[1] / l, d[0] / l];
  return opacity <= 0 ? null : <line x1={m[0] - n[0] * len} y1={m[1] - n[1] * len} x2={m[0] + n[0] * len} y2={m[1] + n[1] * len} stroke={color} strokeWidth={6} strokeLinecap="round" opacity={opacity} />;
};

const BallC: React.FC<{ c: Pt; rad: number; id: string; o?: number; glow?: number; fillO?: number }> = ({ c, rad, id, o = 1, glow = 0, fillO = 1 }) =>
  o <= 0 || rad <= 0 ? null : (
    <g opacity={o}>
      <defs>
        <radialGradient id={id} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.8 * fillO} />
          <stop offset="0.55" stopColor={BALL} stopOpacity={0.22 * fillO} />
          <stop offset="1" stopColor={BALL} stopOpacity={0.4 * fillO} />
        </radialGradient>
      </defs>
      {glow > 0 && <circle cx={c[0]} cy={c[1]} r={rad + 8} fill="none" stroke={BALL} strokeWidth={22} opacity={0.35 * glow} />}
      <circle cx={c[0]} cy={c[1]} r={rad} fill={`url(#${id})`} stroke={BALL} strokeWidth={6 + 3 * glow} />
    </g>
  );

const QMark: React.FC<{ c: Pt; o?: number; size?: number }> = ({ c, o = 1, size = 130 }) =>
  o <= 0 ? null : (
    <text x={c[0]} y={c[1]} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={size} fill={BALL} opacity={0.9 * o} paintOrder="stroke" stroke="#fff" strokeWidth={10}>?</text>
  );

// ---------- the pyramid / octahedron figure ----------
type FigP = {
  v: Vw; id: string; o?: number; ballS?: number; ballGlow?: number; shim?: number; q?: number; fill?: number; under?: React.ReactNode;
  sc?: string[]; glow?: number[]; glowCol?: string; w?: number; low?: number; lowD?: number; lowO?: number; lowCol?: string; trace?: number;
};

const Fig3D: React.FC<FigP> = ({ v, id, o = 1, ballS = 0, ballGlow = 0, shim = 0, q = 0, fill = 0, under, sc, glow, glowCol = ORANGE, w = 1, low = 0, lowD = 0, lowO = 1, lowCol = '#9aa3c7', trace = 12 }) => {
  if (o <= 0) return null;
  const { P, k } = v;
  const O = P(O3);
  const dz = (p: V3): V3 => [p[0], p[1], p[2] - lowD];
  const dash = '16 12';
  const showLow = low > 0;
  return (
    <g opacity={o}>
      {fill > 0 && (
        <g opacity={fill}>
          <polygon points={poly(SQ_BASE.map(P))} fill="rgba(60,131,246,0.06)" />
          {TOPF.map((fc, i) => <polygon key={i} points={poly(fc.map(P))} fill="rgba(123,97,255,0.09)" />)}
        </g>
      )}
      {under}
      {ballS > 0 && <BallC c={O} rad={3 * k * ballS} id={id} glow={ballGlow} />}
      {shim > 0 && <circle cx={O[0]} cy={O[1]} r={3 * k * Math.max(ballS, 0.001) + 14} fill="none" stroke={BALL} strokeWidth={16} opacity={0.4 * shim} />}
      {showLow && (
        <g opacity={low * lowO}>
          {LOW.map(([a, b], i) => <Seg key={i} a={P(dz(a))} b={P(dz(b))} color={lowCol} width={9 * w} dash={i === 3 ? dash : undefined} opacity={0.95} />)}
          {lowD > 0.02 && [[F, RT], [RT, BK], [BK, LF], [LF, F]].map(([a, b], i) => <Seg key={`b${i}`} a={P(dz(a as V3))} b={P(dz(b as V3))} color={lowCol} width={9 * w} dash={i === 1 || i === 2 ? dash : undefined} />)}
        </g>
      )}
      {PYR.map(([a, b], i) => {
        const g = glow?.[i] ?? 0;
        const col = sc?.[i] ?? STICK;
        const t = cl01(trace - i);
        return (
          <g key={i}>
            {g > 0 && <Seg a={P(a)} b={P(b)} color={glowCol} width={28 * w} opacity={0.5 * g} />}
            <Seg a={P(a)} b={P(b)} color={col} width={(HID.includes(i) ? 9 : 12) * w} dash={HID.includes(i) ? dash : undefined} t={t} />
          </g>
        );
      })}
      <QMark c={O} o={q} />
    </g>
  );
};

/** Filled 3D polygon. */
const Poly3: React.FC<{ v: Vw; pts: V3[]; color: string; o: number; stroke?: boolean }> = ({ v, pts, color, o, stroke = false }) =>
  o <= 0 ? null : <polygon points={poly(pts.map(v.P))} fill={color} fillOpacity={0.4 * o} stroke={stroke ? color : 'none'} strokeWidth={6} strokeOpacity={o} strokeLinejoin="round" />;

// ---------- small shared pieces ----------
const card = (): React.CSSProperties => ({ background: C.card, borderRadius: 30, padding: '28px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' });

const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; m: number[]; style?: React.CSSProperties }> = ({ x = 60, y = 120, w = 960, size = 42, m, style }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, ...card(), fontSize: size, fontWeight: 600, lineHeight: 1.42, ...style }}>
    A pyramid has a <Mark on={m[0]}>square base</Mark>, and <Mark on={m[1]}>all eight of its edges have length 6</Mark>. A ball touches all eight <Mark on={m[2]}>edges</Mark>. <Mark on={m[3]}>What is the radius of the ball?</Mark>
  </div>
);

const CHOICES = ['\\sqrt6', '3', '2\\sqrt3', '3\\sqrt2', '3\\sqrt3'];
const ChoiceRow: React.FC<{ x: number; y: number; w?: number; start: (i: number) => number; green?: number; size?: number }> = ({ x, y, w = 900, start, green = 0, size = 50 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 14 }}>
      {CHOICES.map((c, i) => {
        const g = i === 1 ? green : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: g > 0 ? OK : C.card, color: g > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '8px 22px', fontSize: 40, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: g > 0 ? '#fff' : C.muted, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={g > 0 ? '#fff' : C.ink} />
          </div>
        );
      })}
    </div>
  );
};

const Eq: React.FC<{ y: number; start: number; tex: string; size?: number; color?: string; fadeAt?: number; x?: number; box?: string; o?: number }> = ({ y, start, tex, size = 52, color, fadeAt, x = 1000, box, o = 1 }) => {
  const f = useCurrentFrame();
  const op = ease(f, start, 14) * (fadeAt === undefined ? 1 : 1 - ease(f, fadeAt, 12)) * o;
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - ease(f, start, 14)) * 22, opacity: op, whiteSpace: 'nowrap', ...(box && { border: `5px solid ${box}`, borderRadius: 22, padding: '4px 22px', marginLeft: -27 }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const ChimeAt: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const BBadge: React.FC<{ x: number; y: number; start: number; label?: string }> = ({ x, y, start, label = 'B' }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 70, top: y - 70, width: 140, height: 140, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>{label}</div>
  );
};

/** Trap title tag: "Choice A  √6" with a red cross. */
const TrapTag: React.FC<{ letter: string; tex: string; start: number; fadeAt: number }> = ({ letter, tex, start, fadeAt }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, fadeAt, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 960, top: 120, opacity: o, display: 'flex', alignItems: 'center', gap: 20, ...card(), border: `5px solid ${RED}`, padding: '10px 30px' }}>
      <span style={{ fontSize: 44, fontWeight: 900, color: RED }}>Choice {letter}</span>
      <Tex tex={tex} size={60} color={RED} />
      <span style={{ fontSize: 60, fontWeight: 900, color: RED }}>✗</span>
    </div>
  );
};

const Lbl: React.FC<{ x: number; y: number; t: string; color?: string; size?: number; o?: number }> = ({ x, y, t, color = C.ink, size = 52, o = 1 }) =>
  o <= 0 ? null : <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={size} fill={color} opacity={o} paintOrder="stroke" stroke={C.bg} strokeWidth={9}>{t}</text>;

/** Flat equilateral face (side 6) with base centre (cx, cy), k px per unit. */
const faceGeo = (cx: number, cy: number, k: number) => ({ L: [cx - 3 * k, cy] as Pt, R: [cx + 3 * k, cy] as Pt, T: [cx, cy - 3 * Math.sqrt(3) * k] as Pt });

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = mkView(100, 560, 500);
  const br = 1 + 0.05 * Math.sin(f / 12);
  const chip = pop(f, at(scene, 0, 0.22));
  const cross = ease(f, at(scene, 0, 0.4), 8);
  return (
    <>
      <Stage>
        <Fig3D v={v} id="gi" ballS={br} q={1} w={1.1} />
      </Stage>
      {chip > 0 && (
        <div style={{ position: 'absolute', left: 1290, top: 290, width: 200, textAlign: 'center', ...card(), padding: '20px 10px', transform: `scale(${chip})` }}>
          <Tex tex="\sqrt6" size={110} />
        </div>
      )}
      <Stage>
        {cross > 0 && (
          <g opacity={cross}>
            <line x1={1285} y1={285} x2={1495} y2={435} stroke={RED} strokeWidth={14} strokeLinecap="round" />
            <line x1={1495} y1={285} x2={1285} y2={435} stroke={RED} strokeWidth={14} strokeLinecap="round" />
          </g>
        )}
      </Stage>
      <Pill x={1130} y={560} color={STICK} style={{ ...fadeUp(f, at(scene, 0, 0.6)), fontSize: 52 }}>
        one small word…
      </Pill>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = mkView(72, 1440, 470);
  const { P } = v;
  const fb = bump(f, at(scene, 0, 0.3), at(scene, 0, 0.5), 8);
  const s0 = at(scene, 0, 0.55);
  const per = Math.round(scene.lines[0].frames * 0.04);
  const glow = PYR.map((_, i) => ease(f, s0 + i * per, 8) * 0.6);
  const lab = ease(f, at(scene, 0, 0.85), 12);
  const pulse = 1 + 0.06 * bump(f, at(scene, 1, 0.05), at(scene, 1, 0.5), 10);
  const fq = ease(f, at(scene, 1, 0.1), 10);
  const mB = mid(P(F), P(RT));
  const mS = mid(P(TOP), P(F));
  return (
    <>
      <Stage>
        <Fig3D v={v} id="gq" glow={glow} ballS={fq > 0 ? pulse : 0} q={fq} under={<Poly3 v={v} pts={SQ_BASE} color={BALL} o={fb} />} />
      </Stage>
      <Tx x={mB[0] + 6} y={mB[1] + 50} tex="6" size={58} opacity={lab} bg={false} />
      <Tx x={mS[0] - 44} y={mS[1] - 4} tex="6" size={58} opacity={lab} />
      <Pill x={1200} y={720} color={STICK} style={{ opacity: lab, fontSize: 40 }}>8 edges, all 6</Pill>
      <QCard m={[at(scene, 0, 0.1), at(scene, 0, 0.5), at(scene, 1, 0.1), at(scene, 1, 0.5)]} style={{ ...fadeUp(f, 0, 1) }} />
      <Pill x={1480} y={125} color={BALL} style={{ opacity: ease(f, at(scene, 1, 0.55), 12), fontSize: 46 }}>radius = ?</Pill>
      <ChoiceRow x={60} y={560} w={960} start={(i) => at(scene, 2, 0.12 + 0.17 * i)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = mkView(85, 1380, 540);
  const glow = PYR.map((_, i) => bump(f, at(scene, 0, 0.25 + 0.01 * i), at(scene, 0, 0.5), 8));
  const faces = 0.9 * ease(f, at(scene, 0, 0.55), 8) * (1 - ease(f, at(scene, 0, 0.9), 14));
  const br = 1 + 0.04 * Math.sin(f / 12);
  const sh = bump(f, at(scene, 1, 0.3), at(scene, 1, 0.95), 14) * (0.6 + 0.4 * Math.sin(f / 5));
  return (
    <>
      <Stage>
        <Fig3D v={v} id="ga" ballS={br} q={1} glow={glow} fill={faces} shim={sh} under={<g opacity={faces}>{TOPF.map((fc, i) => <Poly3 key={i} v={v} pts={fc} color={STICK} o={faces} />)}<Poly3 v={v} pts={SQ_BASE} color="#3c83f6" o={faces} /></g>} />
      </Stage>
      <QCard w={900} m={[NEVER, NEVER, at(scene, 0, 0.2), NEVER]} />
      <Pill x={60} y={520} color={STICK} style={{ ...fadeUp(f, at(scene, 2, 0.45)), fontSize: 42 }}>
        same distance to all 8 sticks = radius
      </Pill>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = mkView(80, 500, 500);
  const mB = mid(v.P(F), v.P(RT));
  const mS = mid(v.P(TOP), v.P(F));
  const br = 1 + 0.04 * Math.sin(f / 12);
  return (
    <>
      <Stage>
        <Fig3D v={v} id="gp1" ballS={br} q={1} />
      </Stage>
      <Tx x={mB[0] + 6} y={mB[1] + 50} tex="6" size={58} bg={false} />
      <Tx x={mS[0] - 44} y={mS[1] - 4} tex="6" size={58} />
      <Text x={1440} y={105} w={880} size={42} align="center" style={fadeUp(f, 6)}>
        Square base, all 8 edges = 6.<br />A ball touches all 8 edges. Radius?
      </Text>
      <ChoiceRow x={1010} y={235} w={880} start={(i) => 8 + i * 4} size={44} />
      <Countdown scene={scene} seconds={5} x={1400} y={595} tick={TICK} />
    </>
  );
};

const Sol1Center: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = mkView(80, 470, 500);
  const { P } = v;
  const g0 = ease(f, at(scene, 0, 0.2), 10) * (1 - ease(f, at(scene, 1, 0.0), 14) * 0.4);
  const glow = PYR.map((_, i) => (i < 4 ? g0 : 0));
  // dot slides along the axis
  const z1 = lerp(H, 1.7, ease(f, at(scene, 1, 0.3), 40));
  const z1b = lerp(z1, 2.7, ease(f, at(scene, 1, 0.75), 20));
  const zdot = lerp(z1b, 0, ease(f, at(scene, 2, 0.1), 26));
  const axis = ease(f, at(scene, 1, 0.1), 22);
  const dotO = ease(f, at(scene, 1, 0.25), 8);
  const D: V3 = [0, 0, zdot];
  const mids: V3[] = [[0, -3, 0], [3, 0, 0], [0, 3, 0], [-3, 0, 0]];
  const segO = ease(f, at(scene, 1, 0.3), 10);
  const Op = P(O3);
  // right panel
  const sq = (cx: number, cy: number, k: number): Pt[] => [[cx - 3 * k, cy - 3 * k], [cx + 3 * k, cy - 3 * k], [cx + 3 * k, cy + 3 * k], [cx - 3 * k, cy + 3 * k]];
  const sqO = ease(f, at(scene, 3, 0.05), 12) * (1 - ease(f, at(scene, 5, 0.0), 12));
  const SQ = sq(1430, 300, 48);
  const sl = ease(f, at(scene, 4, 0.05), 14);
  const K = 50;
  const SB = 740, SX = 1430;
  const BL: Pt = [SX - 3 * Math.SQRT2 * K, SB], BR: Pt = [SX + 3 * Math.SQRT2 * K, SB], TPt: Pt = [SX, SB - 3 * Math.SQRT2 * K], Oc: Pt = [SX, SB];
  const hDone = ease(f, at(scene, 6, 0.1), 12);
  const spokes = 5 * ease(f, at(scene, 6, 0.4), 70);
  const corners: V3[] = [F, RT, BK, LF, TOP];
  return (
    <>
      <Stage>
        <Fig3D v={v} id="gs1" glow={glow} under={<Poly3 v={v} pts={[O3, RT, TOP]} color={STICK} o={sl} stroke />} />
        <Seg a={P(TOP)} b={P(O3)} color={C.muted} width={6} dash="12 9" t={axis} />
        {mids.map((m, i) => <Seg key={i} a={P(D)} b={P(m)} color={BALL} width={6} t={segO} opacity={zdot > 0.05 ? 1 : 0.0} />)}
        {corners.map((c, i) => <Seg key={`c${i}`} a={Op} b={P(c)} color={ORANGE} width={7} t={cl01(spokes - i)} />)}
        <Dot p={P(D)} color={BALL} r={14} o={dotO} />
        {f > at(scene, 2, 0.5) && <Pulse p={Op} start={at(scene, 2, 0.5)} color={BALL} />}
        {/* flat base square */}
        <g opacity={sqO}>
          <polygon points={poly(SQ)} fill="rgba(60,131,246,0.1)" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
          <Seg a={SQ[3]} b={SQ[1]} color={STICK} width={8} />
          <Seg a={[1430, 300]} b={SQ[3]} color={ORANGE} width={11} opacity={ease(f, at(scene, 3, 0.55), 10)} />
          <Dot p={[1430, 300]} color={BALL} r={13} />
        </g>
        {/* corner slice */}
        <g opacity={sl}>
          <polygon points={poly([BL, BR, TPt])} fill="rgba(123,97,255,0.06)" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <polygon points={poly([Oc, BR, TPt])} fill={STICK} fillOpacity={0.2} />
          <Seg a={Oc} b={TPt} color={C.ink} width={6} dash="12 9" />
          <RightMark v={Oc} a={BR} b={TPt} size={26} />
          <Dot p={Oc} color={BALL} r={13} />
        </g>
      </Stage>
      <Tx x={1590} y={590} tex="6" size={56} color={C.ink} opacity={sl * ease(f, at(scene, 4, 0.4), 10)} />
      <Tx x={Op[0] - 36} y={Op[1] + 36} tex="O" size={60} color={BALL} opacity={ease(f, at(scene, 2, 0.35), 10)} bg={false} />
      <Tx x={1700} y={150} tex="6\sqrt2" size={58} color={C.ink} opacity={sqO * ease(f, at(scene, 3, 0.35), 10)} />
      <Tx x={1212} y={440} tex="3\sqrt2" size={56} color={ORANGE} opacity={sqO * ease(f, at(scene, 3, 0.65), 10)} />
      <Tx x={1536} y={785} tex="3\sqrt2" size={52} color={ORANGE} opacity={sl * ease(f, at(scene, 4, 0.45), 10)} bg={false} />
      <Tx x={Oc[0] - 14} y={785} tex="O" size={52} color={BALL} opacity={sl} bg={false} />
      <Tx x={1357} y={700} tex={hDone > 0.5 ? '3\\sqrt2' : '?'} size={50} color={hDone > 0.5 ? OK : RED} opacity={sl * ease(f, at(scene, 4, 0.7), 10)} bg={false} />
      <Eq y={105} start={at(scene, 5, 0.12)} tex="6^2=36" size={54} />
      <Eq y={195} start={at(scene, 5, 0.38)} tex="(3\sqrt2)^2=9\cdot2=18" size={54} color={ORANGE} />
      <Eq y={285} start={at(scene, 5, 0.7)} tex="36-18=18" size={54} />
      <Eq y={400} start={at(scene, 6, 0.1)} tex="\sqrt{18}=3\sqrt2" size={60} color={OK} box={OK} />
    </>
  );
};

const Sol1Edges: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = mkView(80, 470, 500);
  const { P } = v;
  const Op = P(O3);
  const tri0 = ease(f, at(scene, 0, 0.1), 14);
  const out = ease(f, at(scene, 0, 0.45), 20);
  const idx = Math.min(7, Math.floor(8 * ease(f, at(scene, 1, 0.08), Math.round(scene.lines[1].frames * 0.8))));
  const stepOn = bump(f, at(scene, 1, 0.0), at(scene, 2, 0.0), 6);
  // pulled-out stick triangle (tip = O at the bottom)
  const tL: Pt = [1220, 470], tR: Pt = [1580, 470], tO: Pt = [1400, 650], tM: Pt = [1400, 470];
  const tOut = out * (1 - ease(f, at(scene, 3, 0.0), 10));
  const hh = ease(f, at(scene, 2, 0.1), 18);
  const radii = ease(f, at(scene, 2, 0.45), 40);
  const sqO = ease(f, at(scene, 3, 0.1), 12);
  const SC: Pt = [1400, 380], k = 40;
  const sqP: Pt[] = [[SC[0] - 3 * k, SC[1] - 3 * k], [SC[0] + 3 * k, SC[1] - 3 * k], [SC[0] + 3 * k, SC[1] + 3 * k], [SC[0] - 3 * k, SC[1] + 3 * k]];
  const bs = ease(f, at(scene, 4, 0.08), 40);
  const ballGlow = bump(f, at(scene, 4, 0.45), at(scene, 4, 0.75), 10);
  const dots = (i: number) => pop(f, at(scene, 4, 0.5 + 0.04 * i));
  const stick0: [V3, V3] = PYR[4]; // top-front
  return (
    <>
      <Stage>
        <Fig3D v={v} id="gs2" ballS={bs} ballGlow={ballGlow} under={
          <>
            <Poly3 v={v} pts={[O3, stick0[0], stick0[1]]} color={ORANGE} o={tri0 * (1 - ease(f, at(scene, 1, 0.0), 6))} />
            <Poly3 v={v} pts={[O3, PYR[idx][0], PYR[idx][1]]} color={ORANGE} o={stepOn} />
          </>
        } />
        {PYR.map((_, i) => <Seg key={i} a={Op} b={P(TP[i])} color={BALL} width={6} t={cl01(radii * 8 - i)} opacity={0.9} />)}
        {TP.map((p, i) => <Dot key={`d${i}`} p={P(p)} color={BALL} r={13 * dots(i)} o={bs > 0.9 ? 1 : 0} />)}
        <Dot p={Op} color={BALL} r={14} />
        {/* stick triangle */}
        <g opacity={tOut}>
          <polygon points={poly([tL, tR, tO])} fill={ORANGE} fillOpacity={0.25} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
          <Seg a={tL} b={tR} color={STICK} width={12} />
          <Seg a={tM} b={tO} color={BALL} width={8} dash="12 9" t={hh} />
          <RightMark v={tM} a={tL} b={tO} size={24} opacity={hh} />
          <Dot p={tO} color={BALL} r={13} />
        </g>
        {/* flat base square */}
        <g opacity={sqO}>
          <polygon points={poly(sqP)} fill="rgba(60,131,246,0.1)" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
          <Seg a={sqP[3]} b={sqP[2]} color={STICK} width={12} />
          <Seg a={SC} b={[SC[0], sqP[3][1]]} color={BALL} width={8} />
          <Dot p={SC} color={BALL} r={13} />
        </g>
        <Pulse p={Op} start={at(scene, 4, 0.5)} color={BALL} />
      </Stage>
      <Tx x={Op[0] - 36} y={Op[1] + 36} tex="O" size={60} color={BALL} bg={false} />
      <Tx x={1230} y={575} bg={false} tex="3\sqrt2" size={52} color={ORANGE} opacity={tOut} />
      <Tx x={1570} y={575} bg={false} tex="3\sqrt2" size={52} color={ORANGE} opacity={tOut} />
      <Tx x={1400} y={425} bg={false} tex="6" size={56} opacity={tOut} />
      <Tx x={1434} y={535} bg={false} tex="h" size={56} color={BALL} opacity={hh * tOut} />
      <div style={{ position: 'absolute', left: 1330, top: 270, opacity: stepOn * (1 - tOut * 0), ...card(), padding: '4px 26px' }}>
        <span style={{ fontSize: 56, fontWeight: 900, color: ORANGE }}>{idx + 1}</span>
        <span style={{ fontSize: 40, fontWeight: 800, color: C.muted }}> of 8</span>
      </div>
      <Tx x={1440} y={430} tex="3" size={56} color={BALL} opacity={sqO * ease(f, at(scene, 3, 0.94), 8)} />
      <Eq x={1310} y={545} start={at(scene, 3, 0.75)} tex={f >= at(scene, 3, 0.92) ? '6\\div2=3' : '6\\div2'} size={56} />
      <Eq x={1340} y={630} start={at(scene, 3, 0.97)} tex="h=3" size={58} color={BALL} />
      <Eq x={1330} y={715} start={at(scene, 4, 0.55)} tex="r=3" size={64} color={OK} box={OK} />
      {f > at(scene, 4, 0.5) && <Stage><Confetti x={Op[0]} y={Op[1]} start={at(scene, 4, 0.5)} seed={7} /></Stage>}
      <BBadge x={1670} y={740} start={at(scene, 5, 0.1)} />
      <ChimeAt start={at(scene, 5, 0.97)} />
    </>
  );
};

const Sol1Only: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = mkView(80, 470, 500);
  const { P } = v;
  const Op = P(O3);
  const offF = [0.5, 0.5, 0.5, 0.5, 0.42, 0.42, 0.42, 0.42];
  const slide = ease(f, at(scene, 2, 0.1), 34);
  const tpts: V3[] = PYR.map(([a, b], i) => mid3(a, b, lerp(offF[i], 0.5, slide)));
  const half = (i: number) => ease(f, at(scene, 0, 0.2 + 0.08 * (i - 4)), 10) * (1 - ease(f, at(scene, 1, 0.0), 12) * 0.7);
  const inset = ease(f, at(scene, 0, 0.35), 14) * (1 - ease(f, at(scene, 1, 0.0), 10));
  const faceO = ease(f, at(scene, 1, 0.0), 12) * (1 - ease(f, at(scene, 3, 0.0), 10));
  const bs = ease(f, at(scene, 3, 0.15), 30);
  // inset: circle + two tangents
  const IC: Pt = [1450, 320], IR = 70, IP: Pt = [1730, 320];
  const phi = Math.acos(IR / (IP[0] - IC[0]));
  const T1: Pt = [IC[0] + IR * Math.cos(phi), IC[1] - IR * Math.sin(phi)];
  const T2: Pt = [IC[0] + IR * Math.cos(phi), IC[1] + IR * Math.sin(phi)];
  // flat face
  const { L, R, T } = faceGeo(1430, 750, 56);
  const dAB = mid(L, R), dBC = mid(R, T), dCA = mid(T, L);
  const XC = '#3c83f6', YC = '#e056c7', ZC = '#14b8c4';
  const lab = (p: Pt, q: Pt, t: string, c: string) => {
    const m = mid(p, q);
    const d: Pt = [q[0] - p[0], q[1] - p[1]];
    const l = Math.hypot(d[0], d[1]);
    const n: Pt = [d[1] / l, -d[0] / l];
    const cen: Pt = [(L[0] + R[0] + T[0]) / 3, (L[1] + R[1] + T[1]) / 3];
    const sgn = (m[0] - cen[0]) * n[0] + (m[1] - cen[1]) * n[1] > 0 ? 1 : -1;
    return <Lbl x={m[0] + sgn * n[0] * 46} y={m[1] + sgn * n[1] * 46} t={t} color={c} size={54} o={faceO * ease(f, at(scene, 1, 0.3), 10)} />;
  };
  return (
    <>
      <Stage>
        <Fig3D v={v} id="gs3" ballS={bs} />
        {[4, 5, 6, 7].map((i) => <Seg key={i} a={P(PYR[i][0])} b={P(tpts[i])} color={ORANGE} width={22} opacity={half(i) * 0.9} />)}
        {tpts.map((p, i) => <Dot key={i} p={P(p)} color={BALL} r={12} o={ease(f, at(scene, 0, 0.1), 8)} />)}
        <Dot p={Op} color={BALL} r={0} />
        {/* inset: two equal tangents */}
        <g opacity={inset}>
          <circle cx={IC[0]} cy={IC[1]} r={IR} fill={BALL} fillOpacity={0.2} stroke={BALL} strokeWidth={6} />
          <Seg a={IP} b={T1} color={ORANGE} width={8} />
          <Seg a={IP} b={T2} color={ORANGE} width={8} />
          <Tick p={IP} q={T1} />
          <Tick p={IP} q={T2} />
          <Dot p={IP} color={STICK} r={12} />
          <Dot p={T1} color={BALL} r={9} />
          <Dot p={T2} color={BALL} r={9} />
        </g>
        {/* flat face */}
        <g opacity={faceO}>
          <polygon points={poly([L, R, T])} fill={STICK} fillOpacity={0.1} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
          <Seg a={L} b={dAB} color={XC} width={12} /><Seg a={dAB} b={R} color={YC} width={12} />
          <Seg a={R} b={dBC} color={YC} width={12} /><Seg a={dBC} b={T} color={ZC} width={12} />
          <Seg a={T} b={dCA} color={ZC} width={12} /><Seg a={dCA} b={L} color={XC} width={12} />
          <Dot p={dAB} color={BALL} r={12} /><Dot p={dBC} color={BALL} r={12} /><Dot p={dCA} color={BALL} r={12} />
        </g>
        {lab(L, dAB, 'x', XC)}{lab(dAB, R, 'y', YC)}{lab(R, dBC, 'y', YC)}{lab(dBC, T, 'z', ZC)}{lab(T, dCA, 'z', ZC)}{lab(dCA, L, 'x', XC)}
      </Stage>
      <Text x={1280} y={420} w={360} size={38} weight={800} color={C.muted} align="center" style={{ opacity: inset }}>two tangents from a point are equal</Text>
      <Eq y={95} start={at(scene, 1, 0.3)} tex="x+y=6" size={54} fadeAt={at(scene, 3, 0.0)} />
      <Eq y={170} start={at(scene, 1, 0.5)} tex="y+z=6" size={54} fadeAt={at(scene, 3, 0.0)} />
      <Eq y={245} start={at(scene, 1, 0.7)} tex="x+z=6" size={54} fadeAt={at(scene, 3, 0.0)} />
      <Eq y={330} start={at(scene, 2, 0.5)} tex="x=y=z=3" size={60} color={OK} box={OK} fadeAt={at(scene, 3, 0.0)} />
      <Pill x={1000} y={330} color={BALL} style={{ ...fadeUp(f, at(scene, 3, 0.5)), fontSize: 46 }}>one ball through all 8 middles</Pill>
    </>
  );
};

const Sol2Glue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = mkView(70, 480, 430);
  const rise = ease(f, at(scene, 0, 0.18), 42);
  const lowD = 3.2 * (1 - rise);
  const nf = Math.floor(8 * ease(f, at(scene, 1, 0.12), Math.round(scene.lines[1].frames * 0.26)));
  const faceTints = ['#3c83f6', '#e056c7', '#f59e0b', '#14b8c4'];
  const allF = [...TOPF, ...BOTF];
  const e0 = at(scene, 1, 0.45);
  const glow = PYR.map((_, i) => bump(f, e0 + i * 4, e0 + i * 4 + 18, 5) * 0.8);
  const lglow = [0, 1, 2, 3].map((i) => bump(f, e0 + (8 + i) * 4, e0 + (8 + i) * 4 + 18, 5) * 0.8);
  const baseO = bump(f, at(scene, 2, 0.08), at(scene, 2, 0.4), 10) + 0.28 * ease(f, at(scene, 2, 0.4), 10);
  const u1O = bump(f, at(scene, 2, 0.45), at(scene, 2, 0.75), 10) + 0.28 * ease(f, at(scene, 2, 0.75), 10) + 0.4 * bump(f, at(scene, 3, 0.0), at(scene, 4, 0.0), 10);
  const u2O = bump(f, at(scene, 2, 0.75), at(scene, 3, 0.0) , 10) + 0.28 * ease(f, at(scene, 3, 0.0), 10);
  const { P } = v;
  const flatO = ease(f, at(scene, 3, 0.15), 12) * (1 - ease(f, at(scene, 4, 0.0), 10));
  const SC: Pt = [1400, 340], K = 40;
  const sqP: Pt[] = [[SC[0] - 3 * K, SC[1] - 3 * K], [SC[0] + 3 * K, SC[1] - 3 * K], [SC[0] + 3 * K, SC[1] + 3 * K], [SC[0] - 3 * K, SC[1] + 3 * K]];
  // L4: two flat squares and the triangles that slide
  const K2 = 34, Y2 = 450, XU = 1230, XB = 1630;
  const sq2 = (cx: number): Pt[] => [[cx - 3 * K2, Y2 - 3 * K2], [cx + 3 * K2, Y2 - 3 * K2], [cx + 3 * K2, Y2 + 3 * K2], [cx - 3 * K2, Y2 + 3 * K2]];
  const l4 = ease(f, at(scene, 4, 0.0), 12);
  const slideT = ease(f, at(scene, 4, 0.55), 36);
  const dx = lerp(0, XU - XB, slideT);
  const U = sq2(XU), B = sq2(XB);
  return (
    <>
      <Stage>
        <Fig3D v={v} id="gg" low={ease(f, at(scene, 0, 0.05), 6)} lowD={lowD} lowCol={STICK} glow={glow} w={1}
          under={
            <>
              {allF.map((fc, i) => <Poly3 key={i} v={v} pts={i < 4 ? fc : fc.map((p) => [p[0], p[1], p[2] - lowD] as V3)} color={faceTints[i % 4]} o={ease(f, at(scene, 1, 0.12) + i * 4, 6) * (i < nf ? 0.85 : 1) * (1 - ease(f, at(scene, 2, 0.0), 10) * 0.7)} />)}
              <Poly3 v={v} pts={SQ_BASE} color={SQC[0]} o={baseO} stroke />
              <Poly3 v={v} pts={SQ_UP1} color={SQC[1]} o={u1O} stroke />
              <Poly3 v={v} pts={SQ_UP2} color={SQC[2]} o={u2O} stroke />
            </>
          } />
        {lglow.map((g, i) => <Seg key={i} a={P(dz3(LOW[i][0], lowD))} b={P(dz3(LOW[i][1], lowD))} color={ORANGE} width={26} opacity={0.5 * g} />)}
        <Seg a={P(F)} b={P(BK)} color={OK} width={9} dash="12 9" opacity={ease(f, at(scene, 3, 0.55), 10) * (1 - ease(f, at(scene, 4, 0.0), 10))} />
        {/* L3: upright square pulled out flat */}
        <g opacity={flatO}>
          <polygon points={poly(sqP)} fill={SQC[1]} fillOpacity={0.2} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
          <Seg a={sqP[0]} b={sqP[2]} color={OK} width={8} dash="12 9" opacity={ease(f, at(scene, 3, 0.55), 10)} />
        </g>
        {/* L4 */}
        <g opacity={l4}>
          <polygon points={poly(U)} fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
          <polygon points={poly([U[0], U[1], U[2]])} fill={SQC[1]} fillOpacity={0.3} />
          <polygon points={poly([U[0], U[2], U[3]])} fill={SQC[1]} fillOpacity={0.3} />
          <Seg a={U[0]} b={U[2]} color={OK} width={8} />
          <polygon points={poly(B)} fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
          <g transform={`translate(${dx} 0)`}>
            <polygon points={poly([B[0], B[1], B[2]])} fill={SQC[0]} fillOpacity={0.4} stroke={SQC[0]} strokeWidth={5} />
            <polygon points={poly([B[0], B[2], B[3]])} fill={SQC[0]} fillOpacity={0.4} stroke={SQC[0]} strokeWidth={5} />
            <Seg a={B[0]} b={B[2]} color={OK} width={8} />
          </g>
        </g>
      </Stage>
      <Eq y={150} start={at(scene, 1, 0.36)} tex="4+4=8\text{ faces}" size={54} fadeAt={at(scene, 2, 0.0)} />
      <Eq y={250} start={at(scene, 1, 0.66)} tex="4+4+4=12\text{ edges}" size={54} fadeAt={at(scene, 2, 0.0)} />
      <Pill x={1000} y={370} color={STICK} style={{ ...fadeUp(f, at(scene, 1, 0.8)), fontSize: 46, whiteSpace: 'nowrap', opacity: ease(f, at(scene, 1, 0.8), 12) * (1 - ease(f, at(scene, 2, 0.0), 10)) }}>regular octahedron</Pill>
      <Pill x={1000} y={150} color={STICK} style={{ opacity: ease(f, at(scene, 2, 0.1), 12) * (1 - ease(f, at(scene, 3, 0.0), 10)), fontSize: 44, whiteSpace: 'nowrap' }}>one around the middle, two upright</Pill>
      <Tx x={SC[0]} y={sqP[0][1] - 44} tex="6" size={54} bg={false} opacity={flatO * ease(f, at(scene, 3, 0.2), 10)} />
      <Tx x={SC[0]} y={sqP[2][1] + 44} tex="6" size={54} bg={false} opacity={flatO * ease(f, at(scene, 3, 0.3), 10)} />
      <Tx x={sqP[0][0] - 44} y={SC[1]} tex="6" size={54} bg={false} opacity={flatO * ease(f, at(scene, 3, 0.4), 10)} />
      <Tx x={sqP[1][0] + 44} y={SC[1]} tex="6" size={54} bg={false} opacity={flatO * ease(f, at(scene, 3, 0.5), 10)} />
      <Tx x={sqP[2][0] + 72} y={sqP[2][1] + 36} bg={false} tex="6\sqrt2" size={54} color={OK} opacity={flatO * ease(f, at(scene, 3, 0.65), 10)} />
      <Tx x={XB + 110} y={Y2 - 150} tex="6\sqrt2" size={52} color={OK} opacity={l4 * ease(f, at(scene, 4, 0.1), 10)} />
      <Tx x={1430} y={650} tex="6,\ 6,\ 6\sqrt2" size={54} color={C.ink} opacity={l4 * ease(f, at(scene, 4, 0.3), 10)} />
      <Pill x={1100} y={720} color={OK} style={{ opacity: l4 * ease(f, at(scene, 4, 0.8), 12), fontSize: 44 }}>all three squares match!</Pill>
    </>
  );
};
const dz3 = (p: V3, d: number): V3 => [p[0], p[1], p[2] - d];

const Sol2Squares: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = mkView(70, 470, 430);
  const { P } = v;
  const Op = P(O3);
  const sc = [SQC[0], SQC[0], SQC[0], SQC[0], SQC[1], SQC[2], SQC[1], SQC[2]];
  const l0 = ease(f, at(scene, 0, 0.15), 14);
  const bs = ease(f, at(scene, 2, 0.1), 30);
  const lowO = 1 - 0.85 * bump(f, at(scene, 3, 0.35), at(scene, 3, 0.55), 12) - 0.0;
  const SC: Pt = [1400, 380], K = 40;
  const sqP: Pt[] = [[SC[0] - 3 * K, SC[1] - 3 * K], [SC[0] + 3 * K, SC[1] - 3 * K], [SC[0] + 3 * K, SC[1] + 3 * K], [SC[0] - 3 * K, SC[1] + 3 * K]];
  const sqO = ease(f, at(scene, 1, 0.1), 12) * (1 - ease(f, at(scene, 3, 0.0), 10));
  const done = at(scene, 2, 0.97);
  const leg = (y: number, c: string, t: string, s: number) => (
    <div style={{ position: 'absolute', left: 1000, top: y, opacity: ease(f, s, 12) * (1 - ease(f, at(scene, 1, 0.0), 10)), display: 'flex', alignItems: 'center', gap: 22, fontSize: 44, fontWeight: 800 }}>
      <div style={{ width: 54, height: 54, borderRadius: 12, background: c }} />
      {t}
    </div>
  );
  return (
    <>
      <Stage>
        <Fig3D v={v} id="gq2" low={1} lowO={lowO} lowCol="#b8bfd8" sc={sc} ballS={bs} ballGlow={bump(f, at(scene, 2, 0.3), at(scene, 2, 0.7), 8)}
          under={
            <>
              <Poly3 v={v} pts={SQ_BASE} color={SQC[0]} o={l0} stroke />
              <Poly3 v={v} pts={SQ_UP1} color={SQC[1]} o={l0} stroke />
              <Poly3 v={v} pts={SQ_UP2} color={SQC[2]} o={l0} stroke />
            </>
          } />
        <Dot p={Op} color={BALL} r={14} o={ease(f, at(scene, 0, 0.05), 8)} />
        <g opacity={sqO}>
          <polygon points={poly(sqP)} fill={SQC[0]} fillOpacity={0.18} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
          <Seg a={SC} b={[SC[0], sqP[3][1]]} color={BALL} width={8} />
          <Dot p={SC} color={BALL} r={13} />
        </g>
      </Stage>
      <Tx x={Op[0] - 36} y={Op[1] + 36} tex="O" size={60} color={BALL} opacity={ease(f, at(scene, 0, 0.05), 8)} bg={false} />
      {leg(130, SQC[0], 'base square: 4 sticks', at(scene, 0, 0.3))}
      {leg(215, SQC[1], 'upright square: 2 sticks', at(scene, 0, 0.5))}
      {leg(300, SQC[2], 'other upright: 2 sticks', at(scene, 0, 0.7))}
      <Tx x={1440} y={430} tex="3" size={56} color={BALL} opacity={sqO * ease(f, at(scene, 1, 0.55), 10)} />
      <Eq x={1310} y={575} start={at(scene, 1, 0.5)} tex="6\div2=3" size={56} fadeAt={at(scene, 3, 0.0)} />
      <Eq x={1330} y={680} start={at(scene, 2, 0.35)} tex="r=3" size={64} color={OK} box={OK} />
      <BBadge x={1670} y={720} start={at(scene, 2, 0.75)} />
      <ChimeAt start={done} />
      <div style={{ position: 'absolute', left: 1000, top: 140, width: 820, ...card(), border: `5px solid ${STICK}`, fontSize: 44, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, at(scene, 3, 0.2)) }}>
        Half of something more regular → Solution 2
      </div>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // A: side slice (true shape)
  const kA = 85, MA: Pt = [520, 540];
  const sA = (x: number, y: number): Pt => [MA[0] + kA * x, MA[1] - kA * y];
  const A_BL = sA(-3, 0), A_BR = sA(3, 0), A_TP = sA(0, H), A_O = sA(0, 0);
  const A_foot = sA(2, Math.SQRT2);
  const oA = ease(f, at(scene, 0, 0.05), 10) * (1 - ease(f, at(scene, 1, 0.0), 10));
  // C: one face
  const { L, R, T } = faceGeo(500, 700, 70);
  const cen: Pt = [500, 700 - (3 * Math.sqrt(3) * 70) / 3];
  const oC = ease(f, at(scene, 1, 0.05), 10) * (1 - ease(f, at(scene, 2, 0.0), 10));
  // D: corner slice
  const kD = 70, MD: Pt = [500, 520];
  const sD = (x: number, y: number): Pt => [MD[0] + kD * x, MD[1] - kD * y];
  const D_BL = sD(-3 * Math.SQRT2, 0), D_BR = sD(3 * Math.SQRT2, 0), D_TP = sD(0, 3 * Math.SQRT2), D_O = sD(0, 0);
  const oD = ease(f, at(scene, 2, 0.05), 10) * (1 - ease(f, at(scene, 4, 0.0), 10));
  const red = ease(f, at(scene, 3, 0.15), 10);
  // E: face with altitude
  const fE = faceGeo(500, 700, 70);
  const oE = ease(f, at(scene, 4, 0.05), 10);
  return (
    <>
      <Stage>
        <g opacity={oA}>
          <polygon points={poly([A_BL, A_BR, A_TP])} fill={STICK} fillOpacity={0.07} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <polygon points={poly([A_O, A_BR, A_TP])} fill={STICK} fillOpacity={0.18} />
          <circle cx={A_O[0]} cy={A_O[1]} r={Math.sqrt(6) * kA} fill={BALL} fillOpacity={0.2 * ease(f, at(scene, 0, 0.45), 12)} stroke={BALL} strokeWidth={7} strokeOpacity={ease(f, at(scene, 0, 0.45), 12)} />
          <Seg a={A_O} b={A_foot} color={BALL} width={8} t={ease(f, at(scene, 0, 0.3), 14)} />
          <RightMark v={A_O} a={A_BR} b={A_TP} size={24} />
          <Dot p={A_BL} color={STICK} r={13} o={ease(f, at(scene, 0, 0.6), 10)} />
          <Dot p={A_BR} color={STICK} r={13} o={ease(f, at(scene, 0, 0.6), 10)} />
          <Dot p={A_O} color={BALL} r={13} />
          <Dot p={A_foot} color={BALL} r={11} o={ease(f, at(scene, 0, 0.45), 8)} />
        </g>
        <g opacity={oC}>
          <polygon points={poly([L, R, T])} fill={STICK} fillOpacity={0.1} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
          <Seg a={cen} b={R} color={ORANGE} width={9} t={ease(f, at(scene, 1, 0.3), 14)} />
          <Dot p={cen} color={ORANGE} r={12} />
          <Seg a={[830, 430]} b={cen} color={C.muted} width={5} dash="10 9" opacity={ease(f, at(scene, 1, 0.55), 10)} />
          <Dot p={[830, 430]} color={BALL} r={14} />
        </g>
        <g opacity={oD}>
          <polygon points={poly([D_BL, D_BR, D_TP])} fill={STICK} fillOpacity={0.06} stroke="none" />
          <circle cx={D_O[0]} cy={D_O[1]} r={3 * Math.SQRT2 * kD} fill={BALL} fillOpacity={0.18 * ease(f, at(scene, 2, 0.25), 12)} stroke={BALL} strokeWidth={7} strokeOpacity={ease(f, at(scene, 2, 0.25), 12)} />
          <Seg a={D_BL} b={D_TP} color={lerpCol(red)} width={13} />
          <Seg a={D_BR} b={D_TP} color={lerpCol(red)} width={13} />
          <Seg a={D_BL} b={D_BR} color={C.ink} width={6} dash="12 9" />
          <Seg a={D_O} b={D_BR} color={ORANGE} width={8} t={ease(f, at(scene, 2, 0.4), 12)} />
          <Dot p={D_BL} color={ORANGE} r={13} o={ease(f, at(scene, 2, 0.55), 8)} />
          <Dot p={D_BR} color={ORANGE} r={13} o={ease(f, at(scene, 2, 0.55), 8)} />
          <Dot p={D_TP} color={ORANGE} r={13} o={ease(f, at(scene, 2, 0.55), 8)} />
          <Dot p={D_O} color={BALL} r={13} />
        </g>
        <g opacity={oE}>
          <polygon points={poly([fE.L, fE.R, fE.T])} fill={STICK} fillOpacity={0.1} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
          <Seg a={fE.T} b={[500, 700]} color={ORANGE} width={9} dash="12 9" t={ease(f, at(scene, 4, 0.2), 16)} />
          <RightMark v={[500, 700]} a={fE.R} b={fE.T} size={24} opacity={ease(f, at(scene, 4, 0.3), 10)} />
        </g>
      </Stage>
      {/* A */}
      <TrapTag letter="A" tex="\sqrt6" start={at(scene, 0, 0.1)} fadeAt={at(scene, 1, 0.0)} />
      <Tx x={MA[0] + 130} y={MA[1] + 50} tex="3" size={54} opacity={oA * ease(f, at(scene, 0, 0.1), 10)} bg={false} />
      <Tx x={MA[0] - 72} y={MA[1] - 100} bg={false} tex="3\sqrt2" size={54} color={ORANGE} opacity={oA * ease(f, at(scene, 0, 0.15), 10)} />
      <Tx x={MA[0] + 215} y={MA[1] - 190} tex="3\sqrt3" size={54} color={C.ink} opacity={oA * ease(f, at(scene, 0, 0.2), 10)} />
      <Tx x={A_foot[0] - 62} y={A_foot[1] + 58} tex="\sqrt6" size={54} color={BALL} opacity={oA * ease(f, at(scene, 0, 0.35), 10)} />
      <Text x={960} y={252} w={880} size={42} weight={800} color={C.muted} style={{ opacity: oA * ease(f, at(scene, 0, 0.24), 12) }}>same area two ways:<br />leg × leg = longest side × distance</Text>
      <Eq x={960} y={390} start={at(scene, 0, 0.28)} tex="\dfrac{3\cdot3\sqrt2}{3\sqrt3}=\sqrt6" size={52} fadeAt={at(scene, 1, 0.0)} />
      <Eq x={960} y={560} start={at(scene, 0, 0.75)} tex="\sqrt6\approx2.45<3" size={54} color={RED} fadeAt={at(scene, 1, 0.0)} />
      {/* C */}
      <TrapTag letter="C" tex="2\sqrt3" start={at(scene, 1, 0.1)} fadeAt={at(scene, 2, 0.0)} />
      <Tx x={cen[0] - 5} y={cen[1] + 78} bg={false} tex="2\sqrt3" size={56} color={ORANGE} opacity={oC * ease(f, at(scene, 1, 0.45), 10)} />
      <Tx x={845} y={375} tex="O" size={56} color={BALL} opacity={oC * ease(f, at(scene, 1, 0.55), 10)} bg={false} />
      <Text x={940} y={300} w={800} size={46} weight={800} color={C.muted} style={{ opacity: oC * ease(f, at(scene, 1, 0.65), 12) }}>O is behind the face, not in it</Text>
      {/* D */}
      <TrapTag letter="D" tex="3\sqrt2" start={at(scene, 2, 0.1)} fadeAt={at(scene, 4, 0.0)} />
      <Tx x={D_O[0] + 170} y={D_O[1] + 46} tex="3\sqrt2" size={54} color={ORANGE} opacity={oD * ease(f, at(scene, 2, 0.45), 10)} bg={false} />
      <Text x={960} y={290} w={880} size={46} weight={800} style={{ opacity: oD * ease(f, at(scene, 2, 0.6), 12) }}>the ball goes through all 5 corners</Text>
      <Text x={960} y={400} w={880} size={46} weight={800} color={RED} style={{ opacity: oD * ease(f, at(scene, 3, 0.3), 12) }}>but the sticks cut through the ball</Text>
      {/* E */}
      <TrapTag letter="E" tex="3\sqrt3" start={at(scene, 4, 0.1)} fadeAt={NEVER} />
      <Tx x={500} y={745} tex="6" size={54} opacity={oE * ease(f, at(scene, 4, 0.15), 10)} bg={false} />
      <Tx x={572} y={612} bg={false} tex="3\sqrt3" size={54} color={ORANGE} opacity={oE * ease(f, at(scene, 4, 0.35), 10)} />
      <Eq x={960} y={300} start={at(scene, 4, 0.45)} tex="\sqrt{6^2-3^2}=\sqrt{27}=3\sqrt3" size={50} />
      <Text x={960} y={420} w={880} size={44} weight={800} color={C.muted} style={{ opacity: oE * ease(f, at(scene, 4, 0.7), 12) }}>it starts at a corner, not at O</Text>
    </>
  );
};
const lerpCol = (t: number) => (t > 0.5 ? RED : STICK);

// ---------- variant ----------
const TET: Record<string, Pt> = { b0: [1.117, -2.135], b1: [2.099, -0.229], b2: [-3.216, -0.891], tip: [0, 3.255] };
const TEDGES: [string, string, boolean][] = [['b0', 'b2', false], ['b0', 'b1', false], ['b0', 'tip', false], ['b1', 'tip', false], ['b2', 'tip', false], ['b1', 'b2', true]];
const CUBE: Record<string, Pt> = {
  c000: [-0.967, -2.788], c001: [-0.967, 0.97], c010: [-2.658, -1.549], c011: [-2.658, 2.21],
  c100: [2.658, -2.21], c101: [2.658, 1.549], c110: [0.967, -0.97], c111: [0.967, 2.788],
};
const CUBE_SOLID = [['c000', 'c010'], ['c000', 'c001'], ['c001', 'c011'], ['c010', 'c011'], ['c100', 'c101'], ['c101', 'c111'], ['c000', 'c100'], ['c001', 'c101'], ['c011', 'c111']];
const CUBE_DASH = [['c100', 'c110'], ['c110', 'c111'], ['c010', 'c110']];
const DIAGS = [['c000', 'c110'], ['c000', 'c101'], ['c000', 'c011'], ['c110', 'c101'], ['c110', 'c011'], ['c101', 'c011']];
const CFACES = [['c000', 'c001', 'c010', 'c011'], ['c100', 'c101', 'c110', 'c111'], ['c000', 'c001', 'c100', 'c101'], ['c010', 'c011', 'c110', 'c111'], ['c000', 'c010', 'c100', 'c110'], ['c001', 'c011', 'c101', 'c111']];

const Tet: React.FC<{ k: number; ox: number; oy: number; id: string; ballS?: number; q?: number; glow?: number[]; baseFlash?: number; w?: number }> = ({ k, ox, oy, id, ballS = 0, q = 0, glow = [], baseFlash = 0, w = 1 }) => {
  const p = (n: string): Pt => [ox + k * TET[n][0], oy - k * TET[n][1]];
  return (
    <g>
      <BallC c={[ox, oy]} rad={2 * k * ballS} id={id} />
      {baseFlash > 0 && <polygon points={poly([p('b0'), p('b1'), p('b2')])} fill={BALL} opacity={0.38 * baseFlash} />}
      {TEDGES.map(([a, b, hid], i) => (
        <g key={i}>
          {(glow[i] ?? 0) > 0 && <Seg a={p(a)} b={p(b)} color={ORANGE} width={28 * w} opacity={0.5 * glow[i]} />}
          <Seg a={p(a)} b={p(b)} color={STICK} width={(hid ? 9 : 12) * w} dash={hid ? '16 12' : undefined} />
        </g>
      ))}
      <QMark c={[ox, oy]} o={q} size={110} />
    </g>
  );
};

const CubeIcon: React.FC<{ k: number; ox: number; oy: number; o?: number }> = ({ k, ox, oy, o = 1 }) => {
  const p = (n: string): Pt => [ox + k * CUBE[n][0], oy - k * CUBE[n][1]];
  return (
    <g opacity={o}>
      {CUBE_SOLID.map(([a, b], i) => <Seg key={i} a={p(a)} b={p(b)} color={C.ink} width={5} />)}
      {CUBE_DASH.map(([a, b], i) => <Seg key={i} a={p(a)} b={p(b)} color={C.muted} width={4} dash="9 7" />)}
    </g>
  );
};

const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const base = bump(f, at(scene, 0, 0.18), at(scene, 0, 0.3), 8);
  const e0 = at(scene, 0, 0.35);
  const glow = [0, 1, 2, 3, 4, 5].map((i) => ease(f, e0 + i * 10, 8) * 0.8);
  const k = 110, ox = 520, oy = 500;
  const mP: Pt = mid([ox + k * TET.b0[0], oy - k * TET.b0[1]], [ox + k * TET.b2[0], oy - k * TET.b2[1]]);
  const br = 1 + 0.05 * Math.sin(f / 12);
  const fq = ease(f, at(scene, 1, 0.0), 10);
  return (
    <>
      <Stage>
        <Tet k={k} ox={ox} oy={oy} id="gv" ballS={fq > 0 ? br : 0} q={fq} glow={glow} baseFlash={base} />
        <CubeIcon k={44} ox={1130} oy={700} o={ease(f, at(scene, 2, 0.5), 12)} />
      </Stage>
      <Tx x={mP[0] - 62} y={mP[1] + 56} bg={false} tex="4\sqrt2" size={56} opacity={ease(f, at(scene, 0, 0.7), 12)} />
      <div style={{ position: 'absolute', left: 1000, top: 150, width: 830, ...card(), fontSize: 44, fontWeight: 700, lineHeight: 1.5, ...fadeUp(f, 6) }}>
        A new pyramid with a <Mark on={at(scene, 0, 0.15)}>triangle base</Mark>:
        <div style={{ margin: '10px 0' }}><Tex tex="\text{6 edges, each }4\sqrt2" size={58} /></div>
      </div>
      <Pill x={1000} y={480} color={BALL} style={{ opacity: ease(f, at(scene, 1, 0.5), 12), fontSize: 46 }}>radius = ?</Pill>
      <Pill x={1285} y={670} color={STICK} style={{ opacity: ease(f, at(scene, 2, 0.5), 12), fontSize: 44 }}>Hint: cube</Pill>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const br = 1 + 0.04 * Math.sin(f / 12);
  return (
    <>
      <Stage>
        <Tet k={95} ox={440} oy={500} id="gp2" ballS={br} q={1} />
        <CubeIcon k={36} ox={1080} oy={355} />
      </Stage>
      <Text x={1390} y={115} w={880} size={42} align="center" style={fadeUp(f, 6)}>Triangle pyramid, 6 edges, each <Tex tex="4\sqrt2" size={50} /></Text>
      <Text x={1390} y={190} w={880} size={42} align="center" weight={800} style={fadeUp(f, 10)}>A ball touches all 6 edges. Radius?</Text>
      <Pill x={1200} y={330} color={STICK} style={{ opacity: ease(f, 14, 12), fontSize: 40 }}>Hint: cube</Pill>
      <Countdown scene={scene} seconds={5} x={1480} y={675} tick={TICK} />
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = 110, ox = 500, oy = 470;
  const p = (n: string): Pt => [ox + k * CUBE[n][0], oy - k * CUBE[n][1]];
  const corners = ['c000', 'c110', 'c101', 'c011'];
  const nd = 6 * ease(f, at(scene, 1, 0.15), Math.round(scene.lines[1].frames * 0.55));
  const faceO = ease(f, at(scene, 1, 0.75), 14);
  const bs = ease(f, at(scene, 3, 0.2), 30);
  const fc = CFACES.map((fa) => [fa.reduce((s, n) => s + p(n)[0], 0) / 4, fa.reduce((s, n) => s + p(n)[1], 0) / 4] as Pt);
  const dotPop = (i: number) => pop(f, at(scene, 3, 0.55 + 0.05 * i));
  const pulse = (n: number) => bump(f, at(scene, 4, 0.55 + 0.04 * n), at(scene, 4, 0.55 + 0.04 * n) + 14, 6);
  // flat face (panel)
  const SC: Pt = [1400, 360], K = 50;
  const sqP: Pt[] = [[SC[0] - 2 * K, SC[1] - 2 * K], [SC[0] + 2 * K, SC[1] - 2 * K], [SC[0] + 2 * K, SC[1] + 2 * K], [SC[0] - 2 * K, SC[1] + 2 * K]];
  const flat = ease(f, at(scene, 2, 0.1), 12);
  const done = at(scene, 5, 0.97);
  const cnt = Math.min(6, Math.ceil(nd - 0.001));
  return (
    <>
      <Stage>
        <polygon points={poly(['c000', 'c110', 'c101'].map(p))} fill={STICK} fillOpacity={0.1 * faceO} />
        <polygon points={poly(['c000', 'c101', 'c011'].map(p))} fill={STICK} fillOpacity={0.1 * faceO} />
        <polygon points={poly(['c110', 'c101', 'c011'].map(p))} fill={STICK} fillOpacity={0.1 * faceO} />
        <BallC c={[ox, oy]} rad={2 * k * bs} id="gva" />
        {CUBE_SOLID.map(([a, b], i) => <Seg key={i} a={p(a)} b={p(b)} color={C.ink} width={5} t={cl01(ease(f, 0, 30) * 12 - i)} />)}
        {CUBE_DASH.map(([a, b], i) => <Seg key={i} a={p(a)} b={p(b)} color={C.muted} width={4} dash="9 7" />)}
        {DIAGS.map(([a, b], i) => <Seg key={i} a={p(a)} b={p(b)} color={STICK} width={11} dash={i === 4 ? '16 12' : undefined} t={cl01(nd - i)} />)}
        {corners.map((n, i) => <Dot key={n} p={p(n)} color={ORANGE} r={15 * pop(f, at(scene, 0, 0.5 + 0.1 * i))} o={1} />)}
        {fc.map((c, i) => <Dot key={`f${i}`} p={c} color={BALL} r={13 * dotPop(i)} />)}
        {fc.map((c, i) => <circle key={`p${i}`} cx={c[0]} cy={c[1]} r={14 + 26 * pulse(i)} fill="none" stroke={BALL} strokeWidth={6} opacity={pulse(i) > 0 ? 1 - pulse(i) : 0} />)}
        <g opacity={flat}>
          <polygon points={poly(sqP)} fill={STICK} fillOpacity={0.1} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
          <Seg a={sqP[0]} b={sqP[2]} color={STICK} width={10} />
          <Dot p={SC} color={BALL} r={13} o={ease(f, at(scene, 4, 0.15), 8)} />
        </g>
      </Stage>
      <Pill x={1000} y={640} color={STICK} style={{ opacity: ease(f, at(scene, 1, 0.1), 10) * (1 - flat), fontSize: 44 }}>{`${Math.max(cnt, 1)} of 6 diagonals`}</Pill>
      <Eq y={110} start={at(scene, 2, 0.2)} tex="4^2+4^2=32=(4\sqrt2)^2" size={52} />
      <Tx x={sqP[2][0] + 70} y={sqP[2][1] + 36} bg={false} tex="4\sqrt2" size={52} color={STICK} opacity={flat * ease(f, at(scene, 2, 0.35), 10)} />
      <Tx x={SC[0]} y={sqP[2][1] + 42} tex="4" size={54} opacity={flat * ease(f, at(scene, 2, 0.6), 10)} bg={false} />
      <Tx x={sqP[0][0] - 44} y={SC[1]} tex="4" size={54} opacity={flat * ease(f, at(scene, 2, 0.6), 10)} bg={false} />
      <Eq x={1230} y={640} start={at(scene, 5, 0.78)} tex="r=4\div2=2" size={62} color={OK} box={OK} />
      <BBadge x={1810} y={680} start={done - 6} label="2" />
      <ChimeAt start={done} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = mkView(80, 470, 500);
  const { P } = v;
  const Op = P(O3);
  const out = fadeTo(f, at(scene, 2, 0.0));
  const m1 = ease(f, at(scene, 1, 0.05), 14);
  const mv = mkView(34, 1250, 330);
  const mo = mkView(34, 1680, 330);
  const km = 44;
  const cp = (n: string, cx: number, cy: number): Pt => [cx + km * CUBE[n][0], cy - km * CUBE[n][1]];
  const tp = (n: string, cx: number, cy: number): Pt => [cx + 40 * TET[n][0], cy - 40 * TET[n][1]];
  const cx2 = 1680, cy2 = 700, tx2 = 1250;
  const arrow = (y: number) => <text x={1465} y={y} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={80} fill={C.muted}>→</text>;
  return (
    <>
      <div style={{ opacity: out }}>
        <Stage>
          <Fig3D v={v} id="gr" w={1} />
          <Dot p={Op} color={BALL} r={14} o={ease(f, at(scene, 0, 0.2), 10)} />
          <g opacity={m1}>
            <Fig3D v={mv} id="gm1" w={0.5} />
            <Dot p={mv.P(O3)} color={BALL} r={9} />
            <Fig3D v={mo} id="gm2" w={0.5} low={1} lowCol={STICK} />
            <Dot p={mo.P(O3)} color={BALL} r={9} />
            {arrow(330)}
            {TEDGES.map(([a, b, h], i) => <Seg key={i} a={tp(a, tx2, cy2)} b={tp(b, tx2, cy2)} color={STICK} width={6} dash={h ? '9 7' : undefined} />)}
            <Dot p={[tx2, cy2]} color={BALL} r={9} />
            {CUBE_SOLID.map(([a, b], i) => <Seg key={`a${i}`} a={cp(a, cx2, cy2)} b={cp(b, cx2, cy2)} color={C.ink} width={5} />)}
            {CUBE_DASH.map(([a, b], i) => <Seg key={`b${i}`} a={cp(a, cx2, cy2)} b={cp(b, cx2, cy2)} color={C.muted} width={4} dash="9 7" />)}
            {DIAGS.map(([a, b], i) => <Seg key={`c${i}`} a={cp(a, cx2, cy2)} b={cp(b, cx2, cy2)} color={STICK} width={6} dash={i === 4 ? '9 7' : undefined} opacity={0.8} />)}
            <Dot p={[cx2, cy2]} color={BALL} r={9} />
            {arrow(700)}
          </g>
        </Stage>
        <Tx x={Op[0] - 36} y={Op[1] + 36} tex="O" size={60} color={BALL} opacity={ease(f, at(scene, 0, 0.2), 10)} bg={false} />
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-center': Sol1Center,
  'sol1-edges': Sol1Edges,
  'sol1-only': Sol1Only,
  'sol2-glue': Sol2Glue,
  'sol2-squares': Sol2Squares,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Pause2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the pyramid with a ball bulging out, one stick labelled 6, a "?" beside the ball. No center, no answer.
export const Thumb: React.FC = () => {
  const v = mkView(72, 330, 360);
  const mB = mid(v.P(F), v.P(RT));
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Where’s', 'the', <span key="h" style={{ color: C.red }}>Center?</span>]}>
      <svg viewBox="0 0 660 700" style={{ width: '100%', height: '100%' }}>
        <Fig3D v={v} id="gt" ballS={1} w={1.3} />
        <text x={mB[0] + 4} y={mB[1] + 70} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={68} fill={C.ink} paintOrder="stroke" stroke={C.bg} strokeWidth={10}>6</text>
        <text x={560} y={610} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={120} fill={C.red} paintOrder="stroke" stroke={C.bg} strokeWidth={12}>?</text>
      </svg>
    </ThumbFrame>
  );
};
