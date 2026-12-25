import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Text } from '../../lib/ui';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-square-loses-three-sides';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INK = '#2b3245';
const FREE = '#9aa1b2';
const AMBER = C.amber;
const FROZEN = '#7f93bd';
const SWING = '#7b61ff';
const RIGHT = '#0cc281';
const BAD = C.red;
const GOOD = C.green;
const PX = 940; // right panel x
const S3 = Math.sqrt(3);
const S2 = Math.sqrt(2);

// ---------- maths helpers (maths coords, y up; screen = mk(ox, oy, s)) ----------
const mk = (ox: number, oy: number, s: number) => (x: number, y: number): Pt => [ox + s * x, oy - s * y];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const poly = (pts: Pt[]) => pts.map((p) => `${p[0]},${p[1]}`).join(' ');
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
const scl = (a: Pt, k: number): Pt => [a[0] * k, a[1] * k];
const len = (a: Pt) => Math.hypot(a[0], a[1]);
const unit = (a: Pt): Pt => scl(a, 1 / len(a));
const rotd = (v: Pt, deg: number): Pt => {
  const t = (deg * Math.PI) / 180;
  return [v[0] * Math.cos(t) - v[1] * Math.sin(t), v[0] * Math.sin(t) + v[1] * Math.cos(t)];
};
const cross = (a: Pt, b: Pt) => a[0] * b[1] - a[1] * b[0];
const dot = (a: Pt, b: Pt) => a[0] * b[0] + a[1] * b[1];
const keyed = (f: number, ks: [number, number][]) => {
  // piecewise-linear on [frame, value] keys, eased in each leg
  if (f <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) {
    if (f <= ks[i][0]) return lerp(ks[i - 1][1], ks[i][1], ease(f, ks[i - 1][0], ks[i][0] - ks[i - 1][0]));
  }
  return ks[ks.length - 1][1];
};

// generic figure (maths coords)
const GA: Pt = [0, 0];
const GB: Pt = [0.4, 1.9596];
const GC: Pt = [2.35, 1.5152];
const GD: Pt = [3.6555, 0];
const GEN = [GA, GB, GC, GD];
const GM = mk(140, 560, 150);
const BEST: Pt[] = [[0, 0], [1, S3], [3, S3], [4, 0]];

// stick pose from the angles of AB and BC (DA kept level: CD closes it)
const pose = (t1: number, t2: number): Pt[] => {
  const B: Pt = rotd([2, 0], t1);
  const C: Pt = add(B, rotd([2, 0], t2));
  const th3 = (Math.asin(Math.max(-1, Math.min(1, -C[1] / 2))) * 180) / Math.PI;
  const D: Pt = add(C, rotd([2, 0], th3));
  return [[0, 0], B, C, D];
};

// ---------- drawing pieces ----------
const Lab: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number }> = ({ p, text, color = INK, size = 52, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={10}>
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color?: string; width?: number; opacity?: number; dash?: string; t?: number }> = ({ a, b, color = INK, width = 8, opacity = 1, dash, t = 1 }) =>
  opacity <= 0 || t <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], t)} y2={lerp(a[1], b[1], t)} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash} opacity={opacity} />;

const Dot: React.FC<{ p: Pt; r?: number; color?: string; opacity?: number }> = ({ p, r = 11, color = INK, opacity = 1 }) =>
  opacity <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={opacity} />;

const Tick: React.FC<{ a: Pt; b: Pt; n?: number; color?: string; opacity?: number }> = ({ a, b, n = 1, color = INK, opacity = 1 }) => {
  if (opacity <= 0) return null;
  const m = mix(a, b, 0.5);
  const u = unit(sub(b, a));
  const nrm: Pt = [-u[1], u[0]];
  return (
    <g opacity={opacity}>
      {Array.from({ length: n }, (_, i) => {
        const c = add(m, scl(u, (i - (n - 1) / 2) * 12));
        return <line key={i} x1={c[0] - nrm[0] * 14} y1={c[1] - nrm[1] * 14} x2={c[0] + nrm[0] * 14} y2={c[1] + nrm[1] * 14} stroke={color} strokeWidth={5} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Right-angle mark at p between the directions toward a and b (screen points). */
const RightMark: React.FC<{ p: Pt; a: Pt; b: Pt; k?: number; color?: string; opacity?: number }> = ({ p, a, b, k = 28, color = RIGHT, opacity = 1 }) => {
  if (opacity <= 0) return null;
  const ua = scl(unit(sub(a, p)), k);
  const ub = scl(unit(sub(b, p)), k);
  return <polygon points={poly([p, add(p, ua), add(add(p, ua), ub), add(p, ub)])} fill={color} fillOpacity={0.25} stroke={color} strokeWidth={5} opacity={opacity} />;
};

/** Angle sector at p from direction a to b (screen points). */
const Sector: React.FC<{ p: Pt; a: Pt; b: Pt; r?: number; color: string; opacity?: number; fill?: number }> = ({ p, a, b, r = 60, color, opacity = 1, fill = 0.35 }) => {
  if (opacity <= 0) return null;
  const ta = Math.atan2(a[1] - p[1], a[0] - p[0]);
  let d = Math.atan2(b[1] - p[1], b[0] - p[0]) - ta;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const pa = [p[0] + r * Math.cos(ta), p[1] + r * Math.sin(ta)];
  const pb = [p[0] + r * Math.cos(ta + d), p[1] + r * Math.sin(ta + d)];
  return <path d={`M ${p[0]} ${p[1]} L ${pa[0]} ${pa[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${pb[0]} ${pb[1]} Z`} fill={color} fillOpacity={fill} stroke={color} strokeWidth={4} opacity={opacity} />;
};

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; width?: number; opacity?: number }> = ({ a, b, color, width = 9, opacity = 1 }) => {
  if (opacity <= 0) return null;
  const u = unit(sub(b, a));
  const n: Pt = [-u[1], u[0]];
  const h = 28;
  return (
    <g opacity={opacity}>
      <line x1={a[0]} y1={a[1]} x2={b[0] - u[0] * 10} y2={b[1] - u[1] * 10} stroke={color} strokeWidth={width} strokeLinecap="round" />
      <polygon points={poly([b, [b[0] - u[0] * h + n[0] * h * 0.6, b[1] - u[1] * h + n[1] * h * 0.6], [b[0] - u[0] * h - n[0] * h * 0.6, b[1] - u[1] * h - n[1] * h * 0.6]])} fill={color} />
    </g>
  );
};

type ShapeProps = {
  P: Pt[]; draw?: number; fill?: number; fillColor?: string; names?: string; nameOp?: number; twos?: number; free?: string | null; freeOp?: number; freeGlow?: number; opacity?: number; thick?: number; freeColor?: string; twoColor?: string; twoOff?: number;
};
/** The stick shape: sides 0..n-2 thick (length 2), last side dashed free. `draw` = number of thick sides drawn so far. */
const Shape: React.FC<ShapeProps> = ({ P, draw, fill = 0.22, fillColor = AMBER, names = 'ABCD', nameOp = 1, twos = 1, free = null, freeOp = 1, freeGlow = 0, opacity = 1, thick = 11, freeColor = FREE, twoColor = INK, twoOff = -1 }) => {
  const n = P.length;
  const dr = draw ?? n - 1;
  const cen: Pt = [P.reduce((s, p) => s + p[0], 0) / n, P.reduce((s, p) => s + p[1], 0) / n];
  const out = (p: Pt, d: number): Pt => add(p, scl(unit(sub(p, cen)), d));
  const full = dr >= n - 1;
  return (
    <g opacity={opacity}>
      {fill > 0 && full && <polygon points={poly(P)} fill={fillColor} fillOpacity={fill} />}
      {Array.from({ length: n - 1 }, (_, i) => <Seg key={i} a={P[i]} b={P[i + 1]} color={INK} width={thick} t={Math.max(0, Math.min(1, dr - i))} />)}
      <Seg a={P[n - 1]} b={P[0]} color={freeColor} width={7} dash="16 12" opacity={freeOp * (full ? 1 : 0)} />
      {freeGlow > 0 && <Seg a={P[n - 1]} b={P[0]} color={C.blue} width={16} opacity={freeGlow * 0.55} />}
      {Array.from({ length: n - 1 }, (_, i) => i === twoOff ? null : (
        <Lab key={i} p={out(mix(P[i], P[i + 1], 0.5), 44)} text="2" color={twoColor} opacity={twos * Math.max(0, Math.min(1, (dr - i - 0.4) / 0.6))} />
      ))}
      {free && <Lab p={out(mix(P[n - 1], P[0], 0.5), 62)} text={free} color={C.muted} size={46} opacity={freeOp * (full ? 1 : 0)} />}
      {names.split('').map((ch, i) => <Lab key={i} p={out(P[i], 46)} text={ch} opacity={nameOp * (dr >= i - 0.01 ? 1 : 0)} />)}
    </g>
  );
};

const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; opacity?: number }> = ({ x, y, tex, size = 52, color = INK, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity, background: 'rgba(246,247,251,0.9)', borderRadius: 14, padding: '2px 10px', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

/** A maths row on the right panel: fades up at `start`, out at `fadeAt`. */
const Eq: React.FC<{ y: number; start: number; tex: string; size?: number; color?: string; fadeAt?: number; x?: number; box?: string }> = ({ y, start, tex, size = 52, color, fadeAt, x = PX, box }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  const op = p * (fadeAt === undefined ? 1 : 1 - ease(f, fadeAt, 12));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - p) * 22, opacity: op, whiteSpace: 'nowrap', ...(box && { border: `5px solid ${box}`, borderRadius: 22, padding: '4px 22px', marginLeft: -27 }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; color: string; start: number; fadeAt?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, start, fadeAt, size = 40, children }) => {
  const f = useCurrentFrame();
  const op = ease(f, start, 10) * (fadeAt === undefined ? 1 : 1 - ease(f, fadeAt, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: op, transform: `scale(${0.85 + 0.15 * pop(f, start)})`, transformOrigin: 'left center' }}>
      {children}
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; start: number; fadeAt?: number; color?: string; size?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, fadeAt, color = C.muted, size = 42, w = 900, children }) => {
  const f = useCurrentFrame();
  return (
    <Text x={x} y={y} w={w} size={size} weight={800} color={color} style={{ ...fadeUp(f, start), opacity: ease(f, start, 14) * (fadeAt === undefined ? 1 : 1 - ease(f, fadeAt, 12)) }}>
      {children}
    </Text>
  );
};

const ChimeAt: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const ANSWER_TEX = ['4', '2+2\\sqrt2', '3\\sqrt3', '4\\sqrt2', '6\\sqrt3'];
const ChoiceRow: React.FC<{ x: number; y: number; lit: (i: number) => number; size?: number; strike?: number[]; good?: number }> = ({ x, y, lit, size = 48, strike = [], good = -1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10 }}>
      {ANSWER_TEX.map((t, i) => {
        const p = ease(f, lit(i), 10);
        const st = strike.includes(i);
        return (
          <div key={i} style={{ background: C.card, borderRadius: 18, position: 'relative', padding: '10px 14px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: 0.35 + 0.65 * p, transform: `scale(${1 + 0.06 * p * (1 - ease(f, lit(i) + 12, 10))})`, border: i === good ? `5px solid ${GOOD}` : '5px solid transparent' }}>
            {st && <div style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 7, marginTop: -3, background: BAD, borderRadius: 4 }} />}
            <span style={{ color: C.muted, fontSize: 30, marginRight: 8 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={size} color={st ? BAD : INK} />
          </div>
        );
      })}
    </div>
  );
};

const AnswerBadge: React.FC<{ x: number; y: number; start: number; text: string }> = ({ x, y, start, text }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, background: GOOD, color: '#fff', borderRadius: 40, padding: '14px 44px', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {text}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; children?: React.ReactNode; opacity?: number }> = ({ x, y, w, h, children, opacity = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity }}>{children}</div>
);

const GenFig: React.FC<{ M?: (x: number, y: number) => Pt; draw?: number; twos?: number; free?: string | null; freeGlow?: number; fill?: number; opacity?: number; names?: string }> = ({ M = GM, ...rest }) => (
  <Shape P={GEN.map((p) => M(p[0], p[1]))} free={null} {...rest} />
);

// =============== scenes ===============
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const M = mk(560, 740, 200);
  const a = keyed(f, [[at(scene, 1, 0.45), 90], [at(scene, 1, 0.9), 80]]);
  const ca = Math.cos((a * Math.PI) / 180);
  const sa = Math.sin((a * Math.PI) / 180);
  const P = [M(-1 - 2 * ca, 0), M(-1, 2 * sa), M(1, 2 * sa), M(1 + 2 * ca, 0)];
  const st = ease(f, at(scene, 1, 0.05), 10);
  const strike = ease(f, at(scene, 1, 0.3), 10);
  const up = ease(f, at(scene, 1, 0.7), 12);
  return (
    <>
      <Stage>
        <Shape P={P} draw={ease(f, 2, 22) * 3} names="" free="free" twos={ease(f, 22, 10)} />
        <Arrow a={[1080, 700]} b={[1080, 560]} color={GOOD} opacity={up} />
      </Stage>
      <div style={{ position: 'absolute', left: 1000, top: 270, opacity: st, transform: `scale(${0.85 + 0.15 * pop(f, at(scene, 1, 0.05))})`, transformOrigin: 'left center' }}>
        <div style={{ position: 'relative', background: C.card, border: `6px solid ${BAD}`, borderRadius: 28, padding: '14px 40px', fontSize: 66, fontWeight: 900, whiteSpace: 'nowrap', color: INK }}>
          Square = biggest?
          <div style={{ position: 'absolute', left: 20, top: '50%', height: 9, width: `${strike * 100 - 4}%`, background: BAD, borderRadius: 5 }} />
        </div>
      </div>
      <Tag x={1120} y={600} color={GOOD} start={at(scene, 1, 0.75)}>area ↑</Tag>
    </>
  );
};

const QCard: React.FC<{ f: number; marks: number[] }> = ({ f, marks }) => {
  void f;
  return (
    <Card x={900} y={110} w={960} h={410}>
      <Note x={36} y={22} start={0} size={46} color={INK} w={880}>Quadrilateral <b>ABCD</b></Note>
      <div style={{ position: 'absolute', left: 36, top: 96 }}><Tex tex="AB=BC=CD=2" size={64} /></div>
      <Note x={36} y={200} start={0} size={46} color={INK} w={880}>DA can be any length</Note>
      <div style={{ position: 'absolute', left: 36, top: 290 }}><span style={{ fontSize: 52, fontWeight: 800 }}>Largest possible area <span style={{ color: AMBER }}>= ?</span></span></div>
    </Card>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const draw = ease(f, at(scene, 0, 0.12), 60) * 3;
  const glow = keyed(f, [[at(scene, 1, 0.1), 0], [at(scene, 1, 0.3), 1], [at(scene, 2, 0), 1], [at(scene, 2, 0.1), 0]]);
  const pulse = 0.12 + 0.1 * Math.sin(Math.max(0, f - at(scene, 2, 0.1)) / 5) * ease(f, at(scene, 2, 0.05), 6) * (1 - ease(f, at(scene, 3, 0), 8));
  const dArrow = ease(f, at(scene, 1, 0.3), 12);
  const D = GM(GD[0], GD[1]);
  return (
    <>
      <Stage>
        <GenFig draw={draw} free={null} twos={ease(f, at(scene, 0, 0.6), 10)} freeGlow={glow} fill={draw >= 3 ? 0.12 + Math.max(0, pulse) : 0} />
        <Arrow a={[D[0] + 20, D[1] + 80]} b={[D[0] + 150, D[1] + 80]} color={C.blue} opacity={dArrow} />
        <Arrow a={[D[0] + 150, D[1] + 80]} b={[D[0] + 20, D[1] + 80]} color={C.blue} opacity={dArrow} />
        <Lab p={[GM(1.8, 0)[0], GM(1.8, 0)[1] + 80]} text="any length" size={44} color={C.blue} opacity={ease(f, at(scene, 1, 0.3), 12)} />
      </Stage>
      <QCard f={f} marks={[at(scene, 1, 0.1), at(scene, 2, 0.1)]} />
      <ChoiceRow x={PX - 30} y={580} lit={(i) => (i < 3 ? at(scene, 3, 0.25 + 0.25 * i) : at(scene, 4, 0.1 + 0.4 * (i - 3)))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const M = mk(180, 660, 140);
  const t1 = keyed(f, [[at(scene, 0, 0.45), 90], [at(scene, 0, 0.62), 78.46], [at(scene, 0, 0.82), 30]]);
  const t2 = keyed(f, [[at(scene, 0, 0.45), 0], [at(scene, 0, 0.62), -12.84], [at(scene, 0, 0.82), 0]]);
  const lift = ease(f, 8, 12);
  const P = pose(t1, t2).map((p) => M(p[0], p[1] + 0.12 * lift * 0));
  const stretch = ease(f, at(scene, 1, 0.1), 16);
  return (
    <>
      <Stage>
        <Shape P={P} free="any length" freeGlow={stretch * 0.6} />
        <Dot p={P[1]} opacity={lift} color={SWING} r={15} />
        <Dot p={P[2]} opacity={lift} color={SWING} r={15} />
      </Stage>
      <Tag x={1200} y={250} color={SWING} start={at(scene, 0, 0.1)}>hinges at B and C</Tag>
      <Tag x={1200} y={500} color={C.blue} start={at(scene, 1, 0.1)}>most area = ?</Tag>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const M5 = mk(160, 700, 120);
  const pent = [M5(0, 0), M5(0.3, 1.9774), M5(2.2, 2.6019), M5(4, 1.7301), M5(5.0033, 0)];
  return (
    <>
      <Stage>{variant ? <Shape P={pent} names="ABCDE" free="any length" /> : <GenFig free="any length" />}</Stage>
      {!variant && <ChoiceRow x={PX - 30} y={150} lit={() => 0} />}
      <Text x={1390} y={variant ? 160 : 270} w={900} size={60} weight={900} align="center" style={fadeUp(f, 6)}>
        {variant ? 'largest area = ?' : 'largest area = ?'}
      </Text>
      <Countdown scene={scene} seconds={5} x={1390} y={variant ? 640 : 640} tick={TICK} />
    </>
  );
};

// ----- Solution 1: swing -----
const SWING_SGN1 = Math.sign(cross(unit(sub(GA, GC)), unit(sub(GD, GC))));
const swungD = (phi: number): Pt => add(GC, scl(rotd(unit(sub(GA, GC)), SWING_SGN1 * phi), 2));
const SWING_SGN2 = Math.sign(cross(unit(sub(GD, GB)), unit(sub(GA, GB))));
const swungA = (phi: number): Pt => add(GB, scl(rotd(unit(sub(GD, GB)), SWING_SGN2 * phi), 2));
const SM = mk(260, 560, 150);
const s2 = (p: Pt) => SM(p[0], p[1]);
const PHI0 = (Math.acos(dot(unit(sub(GA, GC)), unit(sub(GD, GC)))) * 180) / Math.PI;
const PHI0B = (Math.acos(dot(unit(sub(GD, GB)), unit(sub(GA, GB)))) * 180) / Math.PI;

const Sol1Swing: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l4 = at(scene, 4, 0);
  const one = 1 - ease(f, l4 - 2, 12);
  const two = ease(f, l4 - 2, 12);
  // swing 1 (C D about C)
  const wig = f < at(scene, 1, 0) ? 10 * Math.sin(f / 7) * ease(f, at(scene, 0, 0.5), 10) : 0;
  const phi = f < at(scene, 1, 0) ? PHI0 + wig : keyed(f, [[at(scene, 2, 0.08), PHI0], [at(scene, 2, 0.28), 45], [at(scene, 2, 0.58), 130], [at(scene, 2, 0.82), 90]]);
  const D1 = swungD(phi);
  const A = GA, B = GB, Cc = GC;
  const foot = (() => {
    const u = unit(sub(Cc, A));
    return add(A, scl(u, dot(sub(D1, A), u)));
  })();
  const beyond = dot(sub(foot, A), unit(sub(Cc, A))) > len(sub(Cc, A));
  const settled = ease(f, at(scene, 2, 0.8), 8);
  const hOp = ease(f, at(scene, 1, 0.35), 12);
  // swing 2 (A B about B)
  const phi2 = keyed(f, [[at(scene, 4, 0.2), PHI0B], [at(scene, 4, 0.4), 45], [at(scene, 4, 0.62), 130], [at(scene, 4, 0.8), 90]]);
  const A2 = swungA(phi2);
  const P1 = [s2(A), s2(B), s2(Cc), s2(D1)];
  const P2 = [s2(A2), s2(B), s2(Cc), s2(GD)];
  const lt = at(scene, 5, 0.3);
  return (
    <>
      <Stage>
        <g opacity={one}>
          <polygon points={poly([s2(A), s2(B), s2(Cc)])} fill={FROZEN} fillOpacity={0.4 * ease(f, at(scene, 0, 0.35), 12)} />
          <polygon points={poly([s2(A), s2(Cc), s2(D1)])} fill={AMBER} fillOpacity={0.28 * ease(f, at(scene, 1, 0), 12)} />
          <Shape P={P1} fill={0} twos={1} names="AB D" twoOff={2} />
          <Lab p={add(mix(s2(Cc), s2(D1), 0.5), scl(unit(sub(Mixpt(s2(A), s2(Cc), s2(D1)), mix(s2(Cc), s2(D1), 0.5))), 40))} text="2" />
          <Lab p={add(s2(Cc), [-12, -48])} text="C" />
          <Seg a={s2(A)} b={s2(Cc)} color={SWING} width={7} t={ease(f, at(scene, 0, 0.2), 16)} />
          <Seg a={s2(Cc)} b={s2(Cc)} t={0} />
          {hOp > 0 && beyond && <Seg a={s2(Cc)} b={s2(foot)} color={C.muted} width={5} dash="10 8" opacity={hOp * (1 - settled)} />}
          <Seg a={s2(D1)} b={s2(foot)} color={RIGHT} width={7} dash="12 9" opacity={hOp} />
          <RightMark p={s2(Cc)} a={s2(A)} b={s2(D1)} opacity={settled} />
          <Lab p={mix(s2(Cc), s2(A), 0.5)} text="" />
        </g>
        <g opacity={two * (1 - 0.7 * ease(f, at(scene, 5, 0.3), 12))}>
          <polygon points={poly([s2(B), s2(Cc), s2(GD)])} fill={FROZEN} fillOpacity={0.4 * ease(f, at(scene, 4, 0.1), 12)} />
          <polygon points={poly([s2(A2), s2(B), s2(GD)])} fill={AMBER} fillOpacity={0.28} />
          <Shape P={P2} fill={0} />
          <Seg a={s2(B)} b={s2(GD)} color={SWING} width={7} t={ease(f, at(scene, 4, 0.05), 14)} />
          <RightMark p={s2(B)} a={s2(A2)} b={s2(GD)} opacity={ease(f, at(scene, 4, 0.82), 8)} />
        </g>
        <g opacity={ease(f, lt, 14) * 0.0} />
      </Stage>
      <Tag x={s2(Mixpt(A, B, Cc))[0] - 70} y={s2(Mixpt(A, B, Cc))[1] - 30} color={FROZEN} start={at(scene, 0, 0.4)} fadeAt={l4} size={38}>frozen</Tag>
      <Tag x={PX} y={150} color={C.blue} start={at(scene, 1, 0.3)} fadeAt={l4} size={38}>area = ½ · AC · height</Tag>
      <Tag x={PX} y={250} color={GOOD} start={at(scene, 2, 0.84)} fadeAt={l4} size={42}>height = 2 (max)</Tag>
      <Eq y={350} start={at(scene, 3, 0.3)} tex="\angle ACD=90^\circ" box={RIGHT} fadeAt={undefined} />
      <Eq y={470} start={at(scene, 5, 0.1)} tex="\angle ABD=90^\circ" box={RIGHT} />
      <Tag x={PX + 40} y={590} color={GOOD} start={at(scene, 5, 0.55)} size={46}>both!</Tag>
    </>
  );
};
const Mixpt = (a: Pt, b: Pt, c: Pt): Pt => [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];

// ----- Solution 1: the centre -----
const BM = mk(140, 560, 150);
const bp = BEST.map((p) => BM(p[0], p[1]));
const [bA, bB, bC, bD] = bp;
const bO = BM(2, 0);

const Sol1Center: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const inA = ease(f, 0, 14);
  const dotO = ease(f, at(scene, 0, 0.25), 10);
  const glow1 = keyed(f, [[at(scene, 0, 0.45), 0], [at(scene, 0, 0.55), 1], [at(scene, 0, 0.75), 0.3], [at(scene, 0, 0.8), 1], [at(scene, 0, 1), 0.2]]);
  const t1 = ease(f, at(scene, 0, 0.5), 12);
  const t2 = ease(f, at(scene, 0, 0.8), 12);
  const diagOp = 1 - ease(f, at(scene, 3, 0.1), 14);
  const insetOp = ease(f, at(scene, 1, 0.05), 12) * (1 - ease(f, at(scene, 2, 0), 12));
  // inset rectangle A–C–D–C'' around its own centre
  const IM = mk(1350, 480, 120);
  const ip = (x: number, y: number) => IM(x - 2, y);
  const iA = ip(0, 0), iC = ip(3, S3), iD = ip(4, 0), iC2 = ip(1, -S3), iO = ip(2, 0);
  const copy = ease(f, at(scene, 1, 0.25), 18);
  const dg = ease(f, at(scene, 1, 0.6), 14);
  const tk = ease(f, at(scene, 1, 0.85), 10);
  const l2 = at(scene, 2, 0);
  const oa = ease(f, l2 + 4, 10);
  const ob = ease(f, at(scene, 2, 0.55), 10);
  const xl = ease(f, at(scene, 3, 0.1), 12);
  const tint = ease(f, at(scene, 3, 0.6), 14);
  const l4 = (i: number) => ease(f, at(scene, 4, 0.12 + 0.28 * i), 10) * (1 - ease(f, at(scene, 4, 0.12 + 0.28 * (i + 1)) - 4, 8) * (i < 2 ? 1 : 0)) * (1 - ease(f, at(scene, 5, 0), 10));
  const sec = ease(f, at(scene, 5, 0.1), 14);
  const arc = ease(f, at(scene, 5, 0.3), 14);
  const l6 = at(scene, 6, 0);
  const l7 = at(scene, 7, 0);
  const aha = ease(f, at(scene, 7, 0.55), 12);
  const flash = 1 + 0.05 * Math.sin(Math.min(1, Math.max(0, (f - at(scene, 7, 0.55)) / 24)) * Math.PI);
  // enlarged triangle (B O C) at right
  const EM = mk(1500, 810, 170);
  const eO = EM(0, 0), eB = EM(-1, S3), eC = EM(1, S3);
  const bigOp = ease(f, l6 + 6, 14);
  const colors = [C.blue, AMBER, C.violet];
  return (
    <>
      <Stage>
        <g opacity={inA} transform={`translate(${bO[0]} ${bO[1]}) scale(${flash}) translate(${-bO[0]} ${-bO[1]})`}>
          <g>
            <polygon points={poly([bA, bO, bB])} fill={colors[0]} fillOpacity={0.3 * tint} />
            <polygon points={poly([bB, bO, bC])} fill={colors[1]} fillOpacity={0.3 * tint} />
            <polygon points={poly([bC, bO, bD])} fill={colors[2]} fillOpacity={0.3 * tint} />
            <polygon points={poly(bp)} fill={AMBER} fillOpacity={0.18 * (1 - tint)} />
          </g>
          <Shape P={bp} fill={0} names="ABCD" twos={1} free={null} freeGlow={0} />
          <Seg a={bD} b={bA} color={FREE} width={7} dash="16 12" />
          {glow1 > 0 && <Seg a={bA} b={bD} color={C.blue} width={16} opacity={glow1 * 0.5} />}
          <polygon points={poly([bA, bC, bD])} fill={C.blue} fillOpacity={0.15 * t1 * (1 - ease(f, at(scene, 1, 0), 10))} />
          <polygon points={poly([bA, bB, bD])} fill={C.violet} fillOpacity={0.15 * t2 * (1 - ease(f, at(scene, 1, 0), 10))} />
          <Seg a={bA} b={bC} color={SWING} width={6} opacity={diagOp * ease(f, 4, 12)} />
          <Seg a={bB} b={bD} color={SWING} width={6} opacity={diagOp * ease(f, 4, 12)} />
          <RightMark p={bC} a={bA} b={bD} opacity={ease(f, 6, 10) * (1 - ease(f, at(scene, 3, 0.1), 10))} />
          <RightMark p={bB} a={bA} b={bD} opacity={ease(f, 10, 10) * (1 - ease(f, at(scene, 3, 0.1), 10))} />
          <Dot p={bO} opacity={dotO} color={C.blue} />
          <Lab p={[bO[0], bO[1] + 52]} text="O" opacity={dotO} color={C.blue} />
          {/* equal-length radii from O */}
          <Seg a={bO} b={bA} color={RIGHT} width={7} opacity={oa} />
          <Seg a={bO} b={bD} color={RIGHT} width={7} opacity={oa} />
          <Seg a={bO} b={bC} color={RIGHT} width={7} opacity={ease(f, l2 + 10, 10) + ease(f, at(scene, 3, 0.3), 10) > 0 ? Math.max(oa, 0) : 0} t={ease(f, l2 + 8, 10)} />
          <Seg a={bO} b={bB} color={RIGHT} width={7} opacity={ob} />
          <Tick a={bO} b={bA} opacity={oa * (1 - xl)} />
          <Tick a={bO} b={bC} opacity={oa * (1 - xl)} />
          <Tick a={bO} b={bD} opacity={oa * (1 - xl)} />
          <Tick a={bO} b={bB} opacity={ob * (1 - xl)} />
          {/* x labels */}
          <Lab p={[mix(bO, bA, 0.5)[0], bO[1] + 44]} text="x" color={RIGHT} opacity={xl * (1 - aha)} size={56} />
          <Lab p={[mix(bO, bD, 0.5)[0], bO[1] + 44]} text="x" color={RIGHT} opacity={xl * (1 - aha)} size={56} />
          <Lab p={add(mix(bO, bB, 0.5), [-34, 4])} text="x" color={RIGHT} opacity={xl * (1 - aha)} size={56} />
          <Lab p={add(mix(bO, bC, 0.5), [34, 4])} text="x" color={RIGHT} opacity={xl * (1 - aha)} size={56} />
          <Lab p={[mix(bO, bA, 0.5)[0], bO[1] + 44]} text="2" color={GOOD} opacity={aha} size={56} />
          <Lab p={[mix(bO, bD, 0.5)[0], bO[1] + 44]} text="2" color={GOOD} opacity={aha} size={56} />
          <Lab p={add(mix(bO, bB, 0.5), [-34, 4])} text="2" color={GOOD} opacity={aha} size={56} />
          <Lab p={add(mix(bO, bC, 0.5), [34, 4])} text="2" color={GOOD} opacity={aha} size={56} />
          {/* angles at O */}
          <Sector p={bO} a={bA} b={bB} r={70} color={colors[0]} opacity={sec} />
          <Sector p={bO} a={bB} b={bC} r={70} color={colors[1]} opacity={sec} />
          <Sector p={bO} a={bC} b={bD} r={70} color={colors[2]} opacity={sec} />
          {arc > 0 && <path d={`M ${bO[0] - 110 * arc} ${bO[1]} A ${110 * arc} ${110 * arc} 0 0 1 ${bO[0] + 110 * arc} ${bO[1]}`} fill="none" stroke={INK} strokeWidth={6} strokeDasharray="4 10" strokeLinecap="round" />}
        </g>
        {/* inset: the rectangle */}
        <g opacity={insetOp}>
          <polygon points={poly([iA, iC, iD])} fill={C.blue} fillOpacity={0.25} />
          <polygon points={poly([iA, iC, iD, iC2])} fill={C.violet} fillOpacity={0.15 * copy} />
          <polygon points={poly([iA, iC, iD])} fill="none" stroke={INK} strokeWidth={7} />
          <g opacity={copy}>
            <polyline points={poly([iA, iC2, iD])} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          </g>
          <Seg a={iA} b={iD} color={SWING} width={7} t={dg} />
          <Seg a={iC} b={iC2} color={SWING} width={7} t={dg} />
          <Dot p={iO} opacity={dg} color={C.blue} />
          {[[iA, iO], [iO, iD], [iC, iO], [iO, iC2]].map(([a, b], i) => <Tick key={i} a={a} b={b} opacity={tk} />)}
        </g>
        {/* enlarged triangle */}
        <g opacity={bigOp}>
          <polygon points={poly([eO, eB, eC])} fill={colors[1]} fillOpacity={0.3} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <Tick a={eO} b={eB} opacity={1} color={RIGHT} />
          <Tick a={eO} b={eC} opacity={1} color={RIGHT} />
          <Lab p={add(mix(eO, eB, 0.5), [-44, 0])} text={aha > 0.5 ? '2' : 'x'} color={aha > 0.5 ? GOOD : RIGHT} size={56} />
          <Lab p={add(mix(eO, eC, 0.5), [44, 0])} text={aha > 0.5 ? '2' : 'x'} color={aha > 0.5 ? GOOD : RIGHT} size={56} />
          <Lab p={[eO[0], eB[1] - 44]} text="2" size={56} />
          <Sector p={eO} a={eB} b={eC} r={70} color={colors[1]} opacity={ease(f, l6 + 14, 10)} />
          <Sector p={eB} a={eO} b={eC} r={60} color={C.red} fill={0.25} opacity={ease(f, at(scene, 6, 0.55), 10)} />
          <Sector p={eC} a={eB} b={eO} r={60} color={C.red} fill={0.25} opacity={ease(f, at(scene, 6, 0.55), 10)} />
        </g>
      </Stage>
      <TexAt x={eO[0]} y={eO[1] - 100} tex="60^\circ" size={48} opacity={bigOp * ease(f, l6 + 14, 10)} />
      <TexAt x={eB[0] + 70} y={eB[1] + 62} tex={aha > 0.5 ? '60^\\circ' : '?'} size={46} opacity={bigOp * ease(f, at(scene, 6, 0.55), 10)} />
      <TexAt x={eC[0] - 70} y={eC[1] + 62} tex={aha > 0.5 ? '60^\\circ' : '?'} size={46} opacity={bigOp * ease(f, at(scene, 6, 0.55), 10)} />
      <Tag x={1040} y={180} color={C.blue} start={at(scene, 1, 0.25)} fadeAt={at(scene, 2, 0)} size={38}>rectangle from 2 triangles</Tag>
      <Eq y={190} start={oa > 0 ? l2 + 8 : 9999} tex="OA=OC=OD" fadeAt={at(scene, 4, 0)} />
      <Eq y={280} start={at(scene, 2, 0.55)} tex="\;\;=OB" fadeAt={at(scene, 4, 0)} />
      <TriChips scene={scene} bp={[bA, bB, bC, bD, bO]} l4={l4} />
      <Eq y={190} start={at(scene, 5, 0.45)} tex="180^\circ\div3=60^\circ" />
      <Eq y={280} start={at(scene, 6, 0.1)} tex="180^\circ-60^\circ=120^\circ" />
      <Eq y={370} start={at(scene, 7, 0.1)} tex="120^\circ\div2=60^\circ" />
      <Tag x={PX} y={470} color={GOOD} start={at(scene, 7, 0.55)} size={50}>x = 2</Tag>
      {aha > 0 && <Stage><Confetti x={1500} y={520} start={at(scene, 7, 0.6)} seed={7} /></Stage>}
      <Note x={PX} y={200} start={at(scene, 4, 0.7)} fadeAt={at(scene, 5, 0)} color={GOOD} size={50}>all identical!</Note>
    </>
  );
};

const TriChips: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; bp: Pt[]; l4: (i: number) => number }> = ({ bp, l4 }) => {
  const [A, B, Cc, D, O] = bp;
  const cents = [Mixpt(A, O, B), Mixpt(B, O, Cc), Mixpt(Cc, O, D)];
  return (
    <>
      {cents.map((c, i) => (
        <TexAt key={i} x={c[0]} y={c[1] + (i === 1 ? 20 : 30)} tex="x,x,2" size={48} color={INK} opacity={l4(i)} />
      ))}
    </>
  );
};

const Sol1Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tri = ease(f, 0, 14);
  const EM = mk(1270, 745, 155);
  const eA = EM(-1, 0), eB = EM(1, 0), eT = EM(0, S3), eF = EM(0, 0);
  const cut = ease(f, at(scene, 0, 0.35), 14);
  const sq = ease(f, at(scene, 3, 0), 12);
  const cents = [Mixpt(bA, bO, bB), Mixpt(bB, bO, bC), Mixpt(bC, bO, bD)];
  const land = (i: number) => ease(f, at(scene, 3, 0.05 + 0.15 * i), 12);
  const colors = [C.blue, AMBER, C.violet];
  return (
    <>
      <Stage>
        <polygon points={poly([bA, bO, bB])} fill={colors[0]} fillOpacity={0.3} />
        <polygon points={poly([bB, bO, bC])} fill={colors[1]} fillOpacity={0.3} />
        <polygon points={poly([bC, bO, bD])} fill={colors[2]} fillOpacity={0.3} />
        <Shape P={bp} fill={0} names="ABCD" twos={0} free={null} />
        <Seg a={bO} b={bB} color={RIGHT} width={7} />
        <Seg a={bO} b={bC} color={RIGHT} width={7} />
        <Dot p={bO} color={C.blue} />
        <g opacity={tri}>
          <polygon points={poly([eA, eB, eT])} fill={colors[1]} fillOpacity={0.3} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <Seg a={eT} b={eF} color={SWING} width={7} dash="12 9" t={cut} />
          <RightMark p={eF} a={eB} b={eT} k={26} opacity={cut} />
          <Lab p={mix(eF, eB, 0.5).map((v, i) => (i ? v + 44 : v)) as Pt} text="1" opacity={cut} size={56} />
          <Lab p={add(mix(eB, eT, 0.5), [48, -10])} text="2" size={56} opacity={ease(f, 8, 10)} />
          <Lab p={add(mix(eT, eF, 0.5), [-34, 0])} text="h" color={SWING} size={56} opacity={cut} />
        </g>
      </Stage>
      <Eq y={130} start={at(scene, 1, 0.1)} tex="h^2=2^2-1^2=4-1=3" size={50} />
      <Eq y={215} start={at(scene, 1, 0.6)} tex="h=\sqrt3" box={SWING} size={52} />
      <Eq y={320} start={at(scene, 2, 0.1)} tex="\dfrac12\cdot2\cdot\sqrt3=\sqrt3" size={50} />
      {cents.map((c, i) => <TexAt key={i} x={c[0]} y={c[1] + 24} tex="\sqrt3" size={50} color={INK} opacity={land(i)} />)}
      <Eq x={140} y={640} start={at(scene, 3, 0.3)} tex="3\cdot\sqrt3=3\sqrt3" size={60} />
      <AnswerBadge x={1580} y={460} start={at(scene, 3, 0.85)} text="C · 3√3" />
      <ChimeAt start={at(scene, 3, 1)} />
      <div style={{ opacity: sq * 0 }} />
    </>
  );
};

// ----- Solution 2: the mirror -----
const MM = mk(160, 470, 130);
const R6 = 280;
const HC: Pt = [440, 520]; // hexagon centre
const hexP = (k: number): Pt => [HC[0] + R6 * Math.cos((k * Math.PI) / 3), HC[1] - R6 * Math.sin((k * Math.PI) / 3)]; // k=0 right
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = at(scene, 3, 0);
  const gen = 1 - ease(f, l3 - 2, 14);
  const hex = ease(f, l3 - 2, 14);
  const flip = ease(f, at(scene, 1, 0.05), 22);
  const P = GEN.map((p) => MM(p[0], p[1]));
  const Pr = GEN.map((p) => MM(p[0], -p[1] * flip));
  const mirror = keyed(f, [[at(scene, 0, 0.2), 0], [at(scene, 0, 0.5), 1], [at(scene, 1, 0.1), 0.5]]) * (1 - ease(f, at(scene, 2, 0), 12));
  const count = Math.min(6, Math.floor(((f - at(scene, 1, 0.5)) / (at(scene, 1, 0.95) - at(scene, 1, 0.5))) * 6) + 1);
  const l4 = at(scene, 4, 0);
  const diag = ease(f, l4 + 6, 24);
  const l5 = at(scene, 5, 0);
  const lowerFade = 1 - ease(f, at(scene, 5, 0.3), 14);
  const hexTint = ease(f, l4 + 20, 14) * lowerFade;
  const l6 = at(scene, 6, 0);
  const cardOp = ease(f, at(scene, 2, 0.1), 14) * (1 - ease(f, l3, 10));
  const cmp = ease(f, at(scene, 7, 0.1), 14);
  const sideGlow = (i: number) => ease(f, at(scene, 5, 0.45 + 0.15 * i), 8) * (1 - ease(f, at(scene, 5, 0.45 + 0.15 * (i + 1)) , 8));
  const hv = [0, 1, 2, 3, 4, 5].map(hexP);
  // upper half = D(0) C(1) B(2) A(3)... names: A at left (k=3), B k=2, C k=1, D k=0
  const names = ['D', 'C', 'B', 'A'];
  const tri = [0, 1, 2, 3, 4, 5].map((k) => Mixpt(HC, hv[k], hv[(k + 1) % 6]));
  return (
    <>
      <Stage>
        <g opacity={gen}>
          <polygon points={poly(Pr)} fill={AMBER} fillOpacity={0.14 * flip} />
          <polygon points={poly(P)} fill={AMBER} fillOpacity={0.22} />
          {flip > 0 && <Shape P={[Pr[0], Pr[1], Pr[2], Pr[3]]} fill={0} names="" twos={flip} free={null} freeOp={0} />}
          <Shape P={P} fill={0} names="ABCD" twos={1} free={null} freeOp={1 - ease(f, at(scene, 1, 0.05), 10) * 0.7} />
          {mirror > 0 && <rect x={P[0][0] - 20} y={P[0][1] - 9} width={P[3][0] - P[0][0] + 40} height={18} rx={9} fill={C.blue} opacity={0.35 * mirror * (0.7 + 0.3 * Math.sin(f / 4))} />}
          <Lab p={[mix(P[0], P[3], 0.5)[0], P[0][1] + 42]} text="free" size={44} color={C.blue} opacity={mirror * (1 - ease(f, at(scene, 1, 0.02), 6))} />
          {flip > 0 && <>
            <Lab p={add(Pr[1], [-34, 40])} text="B′" opacity={flip} size={48} color={C.muted} />
            <Lab p={add(Pr[2], [34, 40])} text="C′" opacity={flip} size={48} color={C.muted} />
          </>}
        </g>
        <g opacity={hex}>
          <circle cx={HC[0]} cy={HC[1]} r={R6} fill="none" stroke={C.blue} strokeWidth={5} strokeDasharray="14 10" opacity={ease(f, l3, 14)} />
          <polygon points={poly(hv)} fill={AMBER} fillOpacity={0.12} />
          <polygon points={poly([hv[0], hv[1], hv[2], hv[3]])} fill={AMBER} fillOpacity={0.2 * hexTint * 0 + 0.2 * (1 - hexTint)} />
          <polygon points={poly([hv[3], hv[4], hv[5], hv[0]])} fill={AMBER} fillOpacity={0.2 * lowerFade * (1 - hexTint)} />
          {tri.map((c, i) => <polygon key={i} points={poly([HC, hv[i], hv[(i + 1) % 6]])} fill={[C.blue, AMBER, C.violet][i % 3]} fillOpacity={0.28 * hexTint * (i < 3 ? 1 : lowerFade)} />)}
          {/* lower half */}
          <g opacity={lowerFade}>
            {[3, 4, 5].map((k) => <Seg key={k} a={hv[k]} b={hv[(k + 1) % 6]} color={INK} width={11} />)}
          </g>
          {[0, 1, 2].map((k) => <Seg key={k} a={hv[k]} b={hv[k + 1]} color={INK} width={11} />)}
          <Seg a={hv[3]} b={hv[0]} color={FREE} width={7} dash="16 12" opacity={1 - ease(f, l5, 6) * 0} />
          {[0, 1, 2, 3, 4, 5].map((k) => <Tick key={k} a={hv[k]} b={hv[(k + 1) % 6]} opacity={ease(f, l3 + 10, 10) * (k < 3 ? 1 : lowerFade)} />)}
          {/* long diagonals */}
          {[[1, 4], [2, 5]].map(([a, b], i) => <Seg key={i} a={hv[a]} b={hv[b]} color={SWING} width={5} t={diag} opacity={lowerFade} />)}
          {[0, 1, 2].map((k) => <Seg key={k} a={hv[k]} b={hv[k + 1]} color={AMBER} width={11} opacity={sideGlow(k) * 0.9} />)}
          {names.map((n, i) => <Lab key={n} p={add(hv[i], scl(unit(sub(hv[i], HC)), 48))} text={n} />)}
        </g>
        {/* counting 1-6 around the six sides */}
        {f >= at(scene, 1, 0.5) && f < at(scene, 2, 0) && (
          <g opacity={gen}>
            <Lab p={[1110, 520]} text="" />
          </g>
        )}
      </Stage>
      {/* sides count */}
      {flip > 0.9 && f < l3 && (
        <>
          <Tag x={PX + 60} y={240} color={C.blue} start={at(scene, 1, 0.5)} size={44}>{`${Math.max(1, count)} of 6 sides, all 2`}</Tag>
          <Tag x={PX + 60} y={340} color={GOOD} start={at(scene, 1, 0.9)} size={46}>area × 2</Tag>
        </>
      )}
      {/* fact card */}
      <Card x={PX} y={130} w={900} h={620} opacity={cardOp}>
        <Note x={30} y={26} start={at(scene, 2, 0.12)} size={46} color={INK} w={840}>Fixed sides → biggest when all corners are on one circle</Note>
        <svg viewBox="0 0 900 620" style={{ position: 'absolute', left: 0, top: 0, width: 900, height: 620 }}>
          <g opacity={ease(f, at(scene, 2, 0.5), 14)}>
            {(() => {
              const m = mk(230, 480, 70);
              const L = [m(0, 0), m(0.6, 1.4), m(2.2, 1.6), m(3, 0.3), m(2.4, -1.5), m(0.7, -1.4)].map((p, i) => p);
              return <polygon points={poly(L)} fill={AMBER} fillOpacity={0.2} stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
            })()}
            <circle cx={680} cy={440} r={120} fill="none" stroke={C.blue} strokeWidth={6} strokeDasharray="14 10" />
          </g>
          <Lab p={[680, 590]} text="one circle?" size={40} color={C.muted} opacity={ease(f, at(scene, 2, 0.6), 12)} />
        </svg>
      </Card>
      {/* hexagon rows */}
      {tri.slice(0, 6).map((c, i) => <TexAt key={i} x={c[0]} y={c[1]} tex="\sqrt3" size={48} opacity={ease(f, l4 + 28 + i * 3, 10) * (i < 3 ? 1 : lowerFade)} />)}
      <Tag x={PX} y={140} color={C.blue} start={at(scene, 3, 0.45)} fadeAt={l4} size={42}>regular hexagon</Tag>
      <Eq y={150} start={at(scene, 4, 0.55)} tex="6\cdot\sqrt3=6\sqrt3" size={56} />
      <Tag x={PX + 460} y={158} color={FREE} start={at(scene, 4, 0.7)} size={36}>hexagon</Tag>
      <Eq y={430} start={l6 + 6} tex="6\sqrt3\div2=3\sqrt3" size={60} color={GOOD} box={GOOD} />
      <Note x={PX} y={260} start={at(scene, 5, 0.5)} color={INK} size={46}>each half: 3 whole sides</Note>
      <ChimeAt start={at(scene, 6, 1)} />
      <Card x={PX - 20} y={540} w={940} h={230} opacity={cmp}>
        <div style={{ position: 'absolute', left: 30, top: 24, fontSize: 44, fontWeight: 800 }}><span style={{ color: SWING }}>No fact needed</span> → swing the sides</div>
        <div style={{ position: 'absolute', left: 30, top: 110, fontSize: 44, fontWeight: 800 }}><span style={{ color: C.blue }}>One free side</span> → mirror it</div>
      </Card>
    </>
  );
};

// ----- traps -----
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const M = mk(250, 700, 150);
  const w = (i: number, a = 0, d = 12) => ease(f, at(scene, i, a), d);
  const out = (i: number) => 1 - ease(f, at(scene, i, 0) - 8, 8);
  // square A B C D
  const sq = [M(0, 0), M(0, 2), M(2, 2), M(2, 0)];
  // choice B: C D turned about C (square coords)
  const dB = (t: number): Pt => {
    const u = scl(unit([-1, -1]), 1);
    void u;
    return add([2, 2], rotd([0, -2], 45 * t));
  };
  const t1 = ease(f, at(scene, 1, 0.12), 26);
  const D1 = dB(t1);
  const PB = [M(0, 0), M(0, 2), M(2, 2), M(D1[0], D1[1])];
  const hexTo = (k: number) => hexP(k);
  const lowerStrike = ease(f, at(scene, 3, 0.55), 12);
  const l5 = at(scene, 5, 0);
  const best = ease(f, l5 - 2, 14);
  const BP = BEST.map((p) => mk(210, 700, 150)(p[0], p[1]));
  const hc: Pt = [450, 470];
  const hv2 = [0, 1, 2, 3, 4, 5].map((k): Pt => [hc[0] + 230 * Math.cos((k * Math.PI) / 3), hc[1] - 230 * Math.sin((k * Math.PI) / 3)]);
  void hexTo;
  return (
    <>
      <Stage>
        {/* A: the square */}
        <g opacity={w(0, 0, 10) * out(1)}>
          <Shape P={sq} fill={0.2} twos={1} free={null} />
          <Seg a={sq[0]} b={sq[2]} color={SWING} width={7} t={w(0, 0.3, 14)} />
          <Sector p={sq[2]} a={sq[0]} b={sq[3]} r={70} color={BAD} opacity={w(0, 0.5, 10)} />
        </g>
        {/* B: one swing */}
        <g opacity={w(1, 0, 10) * out(3)}>
          <polygon points={poly([PB[0], PB[1], PB[2]])} fill={FROZEN} fillOpacity={0.4} />
          <polygon points={poly([PB[0], PB[2], PB[3]])} fill={AMBER} fillOpacity={0.28} />
          <Shape P={PB} fill={0} twos={1} free={null} />
          <Seg a={PB[0]} b={PB[2]} color={SWING} width={6} />
          <RightMark p={PB[2]} a={PB[0]} b={PB[3]} opacity={ease(f, at(scene, 1, 0.4), 10)} />
          <Seg a={PB[1]} b={PB[3]} color={SWING} width={6} t={w(2, 0.05, 14)} />
          <Sector p={PB[1]} a={PB[0]} b={PB[3]} r={80} color={BAD} opacity={w(2, 0.25, 10)} />
        </g>
        {/* E: the whole hexagon */}
        <g opacity={w(3, 0, 12) * out(4)}>
          <polygon points={poly(hv2)} fill={BAD} fillOpacity={0.14} stroke={BAD} strokeWidth={9} strokeLinejoin="round" />
          <polygon points={poly([hv2[3], hv2[4], hv2[5], hv2[0]])} fill={FREE} fillOpacity={0.35 * lowerStrike} />
          <Seg a={hv2[3]} b={hv2[0]} color={FREE} width={7} dash="14 10" />
          <Seg a={hv2[4]} b={hv2[5]} color={BAD} width={9} t={lowerStrike} />
          <Seg a={hv2[3]} b={hv2[5]} color={BAD} width={9} t={lowerStrike} />
          <Seg a={hv2[4]} b={hv2[0]} color={BAD} width={9} t={lowerStrike} />
          <Lab p={[hc[0], hc[1] + 120]} text="lower half" size={44} color={BAD} opacity={lowerStrike} />
        </g>
        {/* final: best shape */}
        <g opacity={best}>
          <Shape P={BP} fill={0.22} names="ABCD" twos={1} free={null} />
        </g>
      </Stage>
      {/* cards, one at a time */}
      <Tag x={PX} y={130} color={BAD} start={at(scene, 0, 0.05)} fadeAt={at(scene, 1, 0) - 8} size={48}>A · 4</Tag>
      <Eq y={230} start={at(scene, 0, 0.4)} tex="\angle ACD=45^\circ" fadeAt={at(scene, 1, 0) - 8} color={BAD} />
      <Eq y={330} start={at(scene, 0, 0.62)} tex="2\times2=4" fadeAt={at(scene, 1, 0) - 8} />
      <Tag x={PX} y={130} color={BAD} start={at(scene, 1, 0.05)} fadeAt={at(scene, 3, 0) - 8} size={48}>B · 2+2√2</Tag>
      <Eq y={215} start={at(scene, 1, 0.22)} tex="AC=\sqrt{2^2+2^2}=2\sqrt2" size={46} fadeAt={at(scene, 3, 0) - 8} />
      <Eq y={295} start={at(scene, 1, 0.42)} tex="\triangle ABC=\dfrac12\cdot2\cdot2=2" size={46} fadeAt={at(scene, 3, 0) - 8} />
      <Eq y={430} start={at(scene, 1, 0.62)} tex="\triangle ACD=\dfrac12\cdot2\sqrt2\cdot2=2\sqrt2" size={46} fadeAt={at(scene, 3, 0) - 8} />
      <Eq y={565} start={at(scene, 1, 0.84)} tex="2+2\sqrt2" size={56} fadeAt={at(scene, 3, 0) - 8} />
      <Eq y={655} start={at(scene, 2, 0.15)} tex="\angle ABD<90^\circ" size={52} color={BAD} fadeAt={at(scene, 3, 0) - 8} />
      <Tag x={PX} y={755} color={GOOD} start={at(scene, 2, 0.5)} fadeAt={at(scene, 3, 0) - 8} size={44}>area ↑ still possible</Tag>
      <Tag x={PX} y={130} color={BAD} start={at(scene, 3, 0.05)} fadeAt={at(scene, 4, 0) - 8} size={48}>E · 6√3</Tag>
      <Eq y={240} start={at(scene, 3, 0.5)} tex="6\sqrt3\div2" size={56} fadeAt={at(scene, 4, 0) - 8} color={BAD} />
      <Tag x={PX} y={130} color={BAD} start={at(scene, 4, 0.05)} fadeAt={l5 - 8} size={48}>D · 4√2</Tag>
      <Eq y={230} start={at(scene, 4, 0.3)} tex="(4\sqrt2)^2=16\cdot2=32" size={50} fadeAt={l5 - 8} />
      <Eq y={320} start={at(scene, 4, 0.5)} tex="(3\sqrt3)^2=9\cdot3=27" size={50} fadeAt={l5 - 8} />
      <Eq y={420} start={at(scene, 4, 0.75)} tex="32>27" size={60} color={BAD} fadeAt={l5 - 8} />
      <Tag x={PX} y={130} color={GOOD} start={at(scene, 5, 0.05)} size={48}>C · 3√3 is the limit</Tag>
      <Eq y={240} start={at(scene, 5, 0.2)} tex="4<2+2\sqrt2<3\sqrt3" size={56} />
      <Eq y={350} start={at(scene, 5, 0.45)} tex="3\sqrt3\ \Big|\ \text{limit}" size={52} color={GOOD} />
      <Eq y={450} start={at(scene, 5, 0.6)} tex="4\sqrt2<6\sqrt3" size={52} />
      <div style={{ opacity: ease(f, at(scene, 5, 0.75), 10) }}><ChoiceRow x={PX - 30} y={600} lit={() => 0} strike={[3]} good={2} /></div>
    </>
  );
};

// ----- variant -----
const VM = mk(160, 700, 120);
const PENT = [VM(0, 0), VM(0.3, 1.9774), VM(2.2, 2.6019), VM(4, 1.7301), VM(5.0033, 0)];
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const draw = ease(f, 10, 70) * 4;
  const mir = keyed(f, [[at(scene, 1, 0.15), 0], [at(scene, 1, 0.3), 1], [at(scene, 1, 0.8), 0.4]]);
  return (
    <>
      <Stage>
        <Shape P={PENT} names="ABCDE" draw={draw} free="any length" twos={ease(f, at(scene, 0, 0.5), 10)} freeGlow={mir * 0.5} twoColor={INK} />
        {mir > 0 && <rect x={PENT[0][0] - 20} y={PENT[0][1] - 9} width={PENT[4][0] - PENT[0][0] + 40} height={18} rx={9} fill={C.blue} opacity={0.35 * mir * (0.7 + 0.3 * Math.sin(f / 4))} />}
      </Stage>
      <Tag x={PX + 40} y={160} color={SWING} start={at(scene, 0, 0.3)} size={44}>four sides of 2</Tag>
      <Eq y={260} start={at(scene, 0, 0.55)} tex="AB=BC=CD=DE=2" size={56} />
      <Eq y={400} start={at(scene, 1, 0.1)} tex="\text{area}=?" size={64} />
    </>
  );
};

// ----- variant solution -----
const OC: Pt = [440, 540];
const U8 = 105;
const R8 = 1 / Math.sin(Math.PI / 8);
const oct = (k: number): Pt => [OC[0] + U8 * R8 * Math.cos((k * Math.PI) / 4), OC[1] - U8 * R8 * Math.sin((k * Math.PI) / 4)];
const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0, 0);
  const pent = 1 - ease(f, at(scene, 0, 0.55), 12);
  const octOp = ease(f, at(scene, 0, 0.55), 12);
  const flip = ease(f, at(scene, 0, 0.1), 22);
  const rotA = keyed(f, [[at(scene, 1, 0.08), 0], [at(scene, 1, 0.35), 22.5], [at(scene, 6, 0.05), 22.5], [at(scene, 6, 0.4), 0]]);
  const box = ease(f, at(scene, 1, 0.38), 16) * (1 - ease(f, at(scene, 6, 0.05), 12));
  const lower = 1 - ease(f, at(scene, 6, 0.5), 14);
  const upperAmber = 0.24;
  // pentagon -> flipped
  const VM2 = mk(240, 490, 95);
  const BY = 490;
  const pp = PENT.map((p) => [VM2((p[0] - 160) / 120, (700 - p[1]) / 120)[0], VM2((p[0] - 160) / 120, (700 - p[1]) / 120)[1]] as Pt);
  const ppFlip = pp.map((p) => [p[0], p[1] + (BY - p[1]) * 2 * flip] as Pt);
  const ov = [0, 1, 2, 3, 4, 5, 6, 7].map(oct);
  const half = 2.414 * 105 * 1; // box half-side px = (1+√2)*U8
  const bx = [OC[0] - half, OC[1] - half, OC[0] + half, OC[1] + half];
  const corners: Pt[][] = [
    [[bx[0], bx[1]], [bx[0] + S2 * U8, bx[1]], [bx[0], bx[1] + S2 * U8]],
    [[bx[2], bx[1]], [bx[2] - S2 * U8, bx[1]], [bx[2], bx[1] + S2 * U8]],
    [[bx[2], bx[3]], [bx[2] - S2 * U8, bx[3]], [bx[2], bx[3] - S2 * U8]],
    [[bx[0], bx[3]], [bx[0] + S2 * U8, bx[3]], [bx[0], bx[3] - S2 * U8]],
  ];
  const cornerOp = ease(f, at(scene, 1, 0.65), 14) * (1 - ease(f, at(scene, 6, 0.05), 12));
  const ang = (rotA * Math.PI) / 180;
  // enlarged corner on the right
  const EM = mk(1660, 720, 130);
  const e0 = EM(0, 0), e1 = EM(S2, 0), e2 = EM(0, S2);
  const enl = ease(f, at(scene, 2, 0.05), 14) * (1 - ease(f, at(scene, 6, 0.05), 10));
  const l5 = at(scene, 5, 0);
  const done = at(scene, 6, 1);
  const rotPt = (p: Pt): Pt => [OC[0] + (p[0] - OC[0]) * Math.cos(-ang) - (p[1] - OC[1]) * Math.sin(-ang), OC[1] + (p[0] - OC[0]) * Math.sin(-ang) + (p[1] - OC[1]) * Math.cos(-ang)];
  const rv = ov.map(rotPt);
  // upper half after rotation: octagon vertices k=0..4
  const vlab = ['E', 'D', 'C', 'B', 'A'];
  return (
    <>
      <Stage>
        <g opacity={pent * (1 - 0 * l0)}>
          <polygon points={poly(ppFlip.map((p, i) => p))} fill={AMBER} fillOpacity={0.1} />
          <Shape P={pp} fill={0.22} names="ABCDE" twos={1} free={null} />
          {flip > 0 && <Shape P={pp.map((p) => [p[0], BY + (BY - p[1]) * flip] as Pt)} fill={0.12} names="" twos={flip} free={null} freeOp={0} />}
        </g>
        <g opacity={octOp}>
          <circle cx={OC[0]} cy={OC[1]} r={U8 * R8} fill="none" stroke={C.blue} strokeWidth={5} strokeDasharray="14 10" opacity={ease(f, at(scene, 0, 0.7), 14) * (1 - ease(f, at(scene, 1, 0.1), 10))} />
          <polygon points={poly(rv)} fill={AMBER} fillOpacity={0.1 + 0 * lower} />
          <polygon points={poly(rv.slice(0, 5))} fill={AMBER} fillOpacity={upperAmber} />
          <polygon points={poly(rv.slice(4).concat([rv[0]]))} fill={AMBER} fillOpacity={0.1 * lower} />
          <polygon points={poly(rv)} fill="none" stroke={INK} strokeWidth={10} strokeLinejoin="round" opacity={1} />
          <Seg a={rv[4]} b={rv[0]} color={FREE} width={7} dash="16 12" />
          {/* box + corners */}
          <rect x={bx[0]} y={bx[1]} width={bx[2] - bx[0]} height={bx[3] - bx[1]} fill="none" stroke={C.blue} strokeWidth={7} opacity={box} />
          {corners.map((c, i) => (
            <g key={i} opacity={cornerOp}>
              <polygon points={poly(c)} fill={FREE} fillOpacity={0.45} stroke={INK} strokeWidth={4} />
              <RightMark p={c[0]} a={c[1]} b={c[2]} k={22} color={RIGHT} />
            </g>
          ))}
          {vlab.map((n, i) => <Lab key={n} p={add(rv[i], scl(unit(sub(rv[i], OC)), 46))} text={n} opacity={ease(f, at(scene, 0, 0.7), 10) * (1 - ease(f, at(scene, 1, 0.2), 8))} />)}
        </g>
        <g opacity={enl}>
          <polygon points={poly([e0, e1, e2])} fill={FREE} fillOpacity={0.45} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <RightMark p={e0} a={e1} b={e2} k={30} />
          <Lab p={[mix(e0, e1, 0.5)[0], e0[1] + 48]} text="a" color={SWING} size={56} />
          <Lab p={[e0[0] - 44, mix(e0, e2, 0.5)[1]]} text="a" color={SWING} size={56} />
          <Lab p={add(mix(e1, e2, 0.5), [58, 14])} text="2" size={56} />
        </g>
      </Stage>
      <Tag x={PX} y={130} color={C.blue} start={at(scene, 0, 0.65)} fadeAt={at(scene, 1, 0.1)} size={40}>corners on one circle</Tag>
      <Note x={PX} y={210} start={at(scene, 0, 0.3)} fadeAt={at(scene, 1, 0.1)} color={INK} size={44}>8 sides of 2</Note>
      <Eq y={150} start={at(scene, 2, 0.15)} tex="a^2+a^2=2^2=4" fadeAt={at(scene, 3, 0)} />
      <Eq y={235} start={at(scene, 2, 0.5)} tex="a^2=2" fadeAt={at(scene, 3, 0)} />
      <Eq y={320} start={at(scene, 2, 0.75)} tex="a=\sqrt2" fadeAt={at(scene, 3, 0)} box={SWING} />
      <Eq y={150} start={at(scene, 3, 0.2)} tex="\sqrt2+2+\sqrt2=2+2\sqrt2" fadeAt={at(scene, 6, 0)} />
      <Eq y={235} start={at(scene, 4, 0.1)} tex="(2+2\sqrt2)^2=4+8\sqrt2+8" size={50} fadeAt={at(scene, 6, 0)} />
      <Eq y={315} start={at(scene, 4, 0.6)} tex="\;\;=12+8\sqrt2" fadeAt={at(scene, 6, 0)} />
      <Eq y={410} start={at(scene, 5, 0.12)} tex="\dfrac12\cdot\sqrt2\cdot\sqrt2=1" size={46} fadeAt={at(scene, 6, 0)} />
      <Eq y={525} start={at(scene, 5, 0.5)} tex="12+8\sqrt2-4=8+8\sqrt2" size={48} fadeAt={at(scene, 6, 0)} />
      <Eq y={190} start={at(scene, 6, 0.35)} tex="(8+8\sqrt2)\div2=4+4\sqrt2" size={54} box={GOOD} />
      {/* top-of-box pieces */}
      <TexAt x={bx[0] + S2 * U8 * 0.5} y={bx[1] - 36} tex="\sqrt2" size={46} opacity={ease(f, at(scene, 3, 0.2), 10) * (1 - ease(f, at(scene, 6, 0.05), 10))} color={SWING} />
      <TexAt x={OC[0]} y={bx[1] - 36} tex="2" size={46} opacity={ease(f, at(scene, 3, 0.4), 10) * (1 - ease(f, at(scene, 6, 0.05), 10))} />
      <TexAt x={bx[2] - S2 * U8 * 0.5} y={bx[1] - 36} tex="\sqrt2" size={46} opacity={ease(f, at(scene, 3, 0.6), 10) * (1 - ease(f, at(scene, 6, 0.05), 10))} color={SWING} />
      <AnswerBadge x={1480} y={420} start={at(scene, 6, 0.78)} text="4 + 4√2" />
      <ChimeAt start={done} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 2, 0.0));
  const flip = ease(f, at(scene, 0, 0.25), 24);
  const hc: Pt = [560, 520];
  const R = 250;
  const hv = [0, 1, 2, 3, 4, 5].map((k): Pt => [hc[0] + R * Math.cos((k * Math.PI) / 3), hc[1] - R * Math.sin((k * Math.PI) / 3)]);
  const lowerMirror = hv.slice(3).concat([hv[0]]).map((p) => [p[0], hc[1] + (hc[1] - (hc[1] - (hc[1] - p[1]))) * 0 + (p[1] - hc[1]) * 0 + (hc[1] - p[1]) * -1] as Pt);
  void lowerMirror;
  const circle = ease(f, at(scene, 1, 0.05), 20);
  const upperOnly = ease(f, at(scene, 1, 0.5), 14);
  const lowerOp = flip * (1 - upperOnly);
  const lowerPts: Pt[] = [hv[3], hv[4], hv[5], hv[0]].map((p, i) => (i === 0 || i === 3 ? p : [p[0], hc[1] + (hc[1] - (2 * hc[1] - p[1])) * 0 + (hc[1] - (2 * hc[1] - p[1])) * 0 + (p[1] - hc[1]) * flip + (hc[1] - p[1]) * (1 - flip) * 0] as Pt));
  void lowerPts;
  const low = [hv[3], hv[4], hv[5], hv[0]].map((p, i) => (i === 0 || i === 3 ? p : ([p[0], hc[1] + (hc[1] - p[1]) * 0 + (p[1] - hc[1]) * flip] as Pt)));
  // mirror image of the upper half (B, C) grows down from DA: y' = hc - (y - hc)*(-1)*flip
  const mir: Pt[] = [hv[3], [hv[2][0], hc[1] + (hc[1] - hv[2][1]) * flip], [hv[1][0], hc[1] + (hc[1] - hv[1][1]) * flip], hv[0]];
  void low;
  return (
    <>
      <div style={{ opacity: out }}>
        <Stage>
          <circle cx={hc[0]} cy={hc[1]} r={R} fill="none" stroke={C.blue} strokeWidth={6} strokeDasharray="14 10" opacity={circle} />
          <polygon points={poly([hv[3], hv[2], hv[1], hv[0]])} fill={AMBER} fillOpacity={0.24} />
          <g opacity={lowerOp}>
            <polygon points={poly(mir)} fill={AMBER} fillOpacity={0.12} />
          </g>
          {[[3, 2], [2, 1], [1, 0]].map(([a, b], i) => <Seg key={i} a={hv[a]} b={hv[b]} color={INK} width={11} />)}
          <g opacity={lowerOp}>
            <Seg a={mir[0]} b={mir[1]} color={INK} width={11} />
            <Seg a={mir[1]} b={mir[2]} color={INK} width={11} />
            <Seg a={mir[2]} b={mir[3]} color={INK} width={11} />
          </g>
          <Seg a={hv[3]} b={hv[0]} color={FREE} width={7} dash="16 12" opacity={1 - ease(f, at(scene, 0, 0.55), 14) * 0.85} />
        </Stage>
        <Note x={PX + 20} y={200} start={at(scene, 0, 0.3)} color={INK} size={52}>mirror across the free side</Note>
        <Note x={PX + 20} y={310} start={at(scene, 1, 0.1)} color={INK} size={52}>corners on one circle</Note>
        <Tag x={PX + 20} y={440} color={GOOD} start={at(scene, 1, 0.55)} size={52}>÷ 2</Tag>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-swing': Sol1Swing,
  'sol1-center': Sol1Center,
  'sol1-area': Sol1Area,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-25-square-loses-three-sides-thumb`): the square dashed red behind, the amber three-stick shape leaned to 80° in front.
export const Thumb: React.FC = () => {
  const M = mk(330, 640, 210);
  const a = (80 * Math.PI) / 180;
  const ca = Math.cos(a), sa = Math.sin(a);
  const P = [M(-1 - 2 * ca, 0), M(-1, 2 * sa), M(1, 2 * sa), M(1 + 2 * ca, 0)];
  const Q = [M(-1, 0), M(-1, 2), M(1, 2), M(1, 0)];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Is Square', <span key="a" style={{ color: C.red }}>Best?</span>]}>
      <svg viewBox="0 0 660 720" style={{ width: '100%', height: '100%' }}>
        <polygon points={poly(Q)} fill="none" stroke={BAD} strokeWidth={9} strokeDasharray="22 14" strokeLinejoin="round" />
        <Shape P={P} fill={0.35} names="" twos={1} free={null} thick={16} />
        <Lab p={M(0, 1.05)} text="?" size={190} color={C.violet} />
      </svg>
    </ThumbFrame>
  );
};
