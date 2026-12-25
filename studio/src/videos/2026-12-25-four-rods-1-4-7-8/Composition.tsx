import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { Text } from '../../lib/ui';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-four-rods-1-4-7-8';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INK = '#2b3245';
const GRN = C.primary; // triangle ABD (1, 8)
const PUR = C.violet; // triangle BCD (4, 7)
const AMBER = C.amber;
const BAD = C.red;
const GOOD = C.green;
const BLUE = C.blue;
const PX = 930;

// ---------- helpers (maths coords y up; screen = mk(ox, oy, s)) ----------
const mk = (ox: number, oy: number, s: number) => (x: number, y: number): Pt => [ox + s * x, oy - s * y];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const poly = (pts: Pt[]) => pts.map((p) => `${p[0]},${p[1]}`).join(' ');
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
const scl = (a: Pt, k: number): Pt => [a[0] * k, a[1] * k];
const len = (a: Pt) => Math.hypot(a[0], a[1]);
const unit = (a: Pt): Pt => scl(a, 1 / len(a));
const cen = (P: Pt[]): Pt => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
const keyed = (f: number, ks: [number, number][]) => {
  if (f <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (f <= ks[i][0]) return lerp(ks[i - 1][1], ks[i][1], ease(f, ks[i - 1][0], ks[i][0] - ks[i - 1][0]));
  return ks[ks.length - 1][1];
};
/** Label spot: midpoint of side i->j pushed d px along the side's outward perpendicular. */
const sideOut = (P: Pt[], i: number, j: number, d: number): Pt => {
  const m = mix(P[i], P[j], 0.5), t = unit(sub(P[j], P[i])), c = cen(P);
  let n: Pt = [-t[1], t[0]];
  if (n[0] * (m[0] - c[0]) + n[1] * (m[1] - c[1]) < 0) n = scl(n, -1);
  return add(m, scl(n, d));
};
const rad = (d: number) => (d * Math.PI) / 180;

/** The two points at distance r from p and s from q. */
const meet = (p: Pt, r: number, q: Pt, s: number): Pt[] => {
  const d = len(sub(q, p));
  const a = (d * d + r * r - s * s) / (2 * d);
  const h = Math.sqrt(Math.max(0, r * r - a * a));
  const u = unit(sub(q, p));
  return [add(add(p, scl(u, a)), scl([u[1], -u[0]], h)), add(add(p, scl(u, a)), scl([-u[1], u[0]], h))];
};
/** Main frame: A at 0, D on +x (8), angle A = deg; C recomputed so every rod keeps its length. */
const bendF = (deg: number): Pt[] => {
  const B: Pt = [Math.cos(rad(deg)), Math.sin(rad(deg))];
  const D: Pt = [8, 0];
  const C0 = meet(B, 4, D, 7).sort((a, b) => b[1] - a[1])[0];
  return [[0, 0], B, C0, D];
};
/** Variant: B at 0, C at (11, 0), angle B = deg; D on the far side of AC. */
const varF = (deg: number): Pt[] => {
  const A: Pt = [3 * Math.cos(rad(deg)), 3 * Math.sin(rad(deg))];
  const Cc: Pt = [11, 0];
  const D = meet(A, 9, Cc, 7).sort((a, b) => b[1] - a[1])[0];
  return [A, [0, 0], Cc, D];
};
const F1: Pt[] = [[0, 0], [-0.7308, 0.6827], [2, 3.6056], [8, 0]];
const F2: Pt[] = [[0, 0], [0, 1], [2.4, 4.2], [8, 0]];
const SIDES = ['1', '4', '7', '8'];
const GM = mk(160, 760, 105);
const toS = (P: Pt[], M: (x: number, y: number) => Pt) => P.map((p) => M(p[0], p[1]));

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

const RightMark: React.FC<{ p: Pt; a: Pt; b: Pt; k?: number; color?: string; opacity?: number }> = ({ p, a, b, k = 30, color = GOOD, opacity = 1 }) => {
  if (opacity <= 0) return null;
  const ua = scl(unit(sub(a, p)), k);
  const ub = scl(unit(sub(b, p)), k);
  return <polygon points={poly([p, add(p, ua), add(add(p, ua), ub), add(p, ub)])} fill={color} fillOpacity={0.3} stroke={color} strokeWidth={5} opacity={opacity} />;
};

const Arc: React.FC<{ c: Pt; r: number; a0: number; a1: number; color?: string; opacity?: number; t?: number }> = ({ c, r, a0, a1, color = C.muted, opacity = 1, t = 1 }) => {
  if (opacity <= 0 || t <= 0) return null;
  const e = a0 + (a1 - a0) * t;
  const P = (a: number) => [c[0] + r * Math.cos(rad(a)), c[1] - r * Math.sin(rad(a))];
  const s = P(a0), q = P(e);
  return <path d={`M ${s[0]} ${s[1]} A ${r} ${r} 0 ${Math.abs(e - a0) > 180 ? 1 : 0} ${e > a0 ? 0 : 1} ${q[0]} ${q[1]}`} fill="none" stroke={color} strokeWidth={5} strokeDasharray="4 12" strokeLinecap="round" opacity={opacity} />;
};

type QuadProps = {
  P: Pt[]; nums?: string[]; names?: boolean; numOp?: number; nameOp?: number; fill?: number; fillColor?: string; hi?: number[]; hinge?: number; opacity?: number; draw?: number; thick?: number; numSize?: number; numColor?: string; stroke?: string;
};
/** Four rods with side numbers and corner letters (outside the shape). */
const Quad: React.FC<QuadProps> = ({ P, nums = SIDES, names = true, numOp = 1, nameOp = 1, fill = 0.2, fillColor = AMBER, hi = [], hinge = 0, opacity = 1, draw = 4, thick = 11, numSize = 52, numColor = INK, stroke = INK }) => {
  const c = cen(P);
  const out = (p: Pt, d: number): Pt => add(p, scl(unit(sub(p, c)), d));
  return (
    <g opacity={opacity}>
      {fill > 0 && draw >= 4 && <polygon points={poly(P)} fill={fillColor} fillOpacity={fill} />}
      {P.map((p, i) => {
        const q = P[(i + 1) % 4];
        return (
          <g key={i}>
            {(hi[i] ?? 0) > 0 && <Seg a={p} b={q} color={BLUE} width={thick + 14} opacity={0.5 * hi[i]} t={Math.max(0, Math.min(1, draw - i))} />}
            <Seg a={p} b={q} color={stroke} width={thick} t={Math.max(0, Math.min(1, draw - i))} />
          </g>
        );
      })}
      {P.map((p, i) => {
        const q = P[(i + 1) % 4];
        return <Lab key={i} p={sideOut(P, i, (i + 1) % 4, 46)} text={nums[i]} size={numSize} color={numColor} opacity={numOp * (draw - i > 0.5 ? 1 : 0) * (1 + 0.0 * (hi[i] ?? 0))} />;
      })}
      {names && P.map((p, i) => <Lab key={i} p={out(p, 50)} text={'ABCD'[i]} size={48} color={C.muted} opacity={nameOp * (draw >= i ? 1 : 0)} />)}
      {hinge > 0 && P.map((p, i) => <Dot key={i} p={p} r={15} color={PUR} opacity={hinge} />)}
    </g>
  );
};

const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; opacity?: number }> = ({ x, y, tex, size = 52, color = INK, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity, background: 'rgba(246,247,251,0.9)', borderRadius: 14, padding: '2px 10px', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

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

const CH = ['14', '16', '18', '30', '36'];
/** Choice row. `lit(i)` = frame where choice i is read (it pulses, then settles: none is kept). */
const ChoiceRow: React.FC<{ x: number; y: number; lit?: (i: number) => number; show?: number; good?: number; strike?: number[] }> = ({ x, y, lit, show = 0, good = -1, strike = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: ease(f, show, 10) }}>
      {CH.map((t, i) => {
        const s = lit ? lit(i) : -999;
        const h = ease(f, s, 8) * (1 - ease(f, s + 26, 10));
        return (
          <div key={i} style={{ background: C.card, borderRadius: 18, padding: '10px 22px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.1 * h})`, border: i === good ? `5px solid ${GOOD}` : `5px solid ${h > 0.05 ? PUR : 'transparent'}`, textDecoration: strike.includes(i) ? 'line-through' : undefined, textDecorationColor: BAD, textDecorationThickness: 5 }}>
            <span style={{ color: C.muted, fontSize: 30, marginRight: 8 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={48} color={INK} />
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

const Card: React.FC<{ x: number; y: number; w: number; h: number; children?: React.ReactNode; border?: string }> = ({ x, y, w, h, children, border }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: border ? `6px solid ${border}` : undefined, boxSizing: 'border-box' }}>{children}</div>
);

// ---------- the two intro frames, reused in sol1-fit[6] ----------
const M1 = mk(190, 700, 88);
const M2 = mk(1030, 700, 88);
const TwoFrames: React.FC<{ q?: number; pulse?: number; marks?: number; win?: number; lt?: number; op?: number }> = ({ q = 0, pulse = 0, marks = 0, win = 0, lt = 0, op = 1 }) => {
  const P1 = toS(F1, M1), P2 = toS(F2, M2);
  const th = 11 + 8 * pulse;
  return (
    <>
      <Stage>
        <g opacity={op}>
          <Quad P={P1} names={false} thick={th} />
          <Quad P={P2} names={false} thick={th} />
          <Lab p={cen(P1)} text="?" size={150} color={PUR} opacity={q} />
          <Lab p={cen(P2)} text="?" size={150} color={PUR} opacity={q} />
          <RightMark p={P1[1]} a={P1[0]} b={P1[2]} opacity={marks} />
          <RightMark p={P2[0]} a={P2[1]} b={P2[3]} opacity={marks} />
          <RightMark p={P2[2]} a={P2[1]} b={P2[3]} opacity={marks} />
          <Lab p={[510, 790]} text="area < 18" size={56} color={C.muted} opacity={lt} />
          <Lab p={[1360, 790]} text="18 ✓" size={64} color={GOOD} opacity={win} />
        </g>
      </Stage>
      <div style={{ opacity: op }}>
        <Text x={510} y={150} w={500} align="center" size={60} weight={900}>Frame 1</Text>
        <Text x={1380} y={150} w={500} align="center" size={60} weight={900}>Frame 2</Text>
      </div>
    </>
  );
};

// =============== scenes ===============
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0, 0), l1 = at(scene, 1, 0);
  const pulse = Math.max(0, Math.sin((f - l0) / 6)) * (f < l1 ? 1 : 0) * ease(f, 12, 8);
  return <TwoFrames pulse={pulse} q={ease(f, l1 + 6, 10)} />;
};

const QCard: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const hl = (i: number) => ease(f, at(scene, 1, 0.1 + 0.2 * i), 8) * (1 - ease(f, at(scene, 1, 0.3 + 0.2 * i), 10));
  const parts = ['AB=1', 'BC=4', 'CD=7', 'DA=8'];
  const goal = ease(f, at(scene, 2, 0.1), 10);
  return (
    <Card x={PX} y={115} w={930} h={430}>
      <Note x={36} y={24} start={0} size={46} color={INK} w={860}>Quadrilateral <b>ABCD</b></Note>
      <div style={{ position: 'absolute', left: 26, top: 100, display: 'flex', flexWrap: 'wrap', width: 700, rowGap: 8, whiteSpace: 'nowrap' }}>
        {parts.map((t, i) => (
          <div key={i} style={{ width: 320, whiteSpace: 'nowrap', flexShrink: 0, padding: '0 10px', borderRadius: 18, background: `rgba(60,131,246,${0.22 * hl(i)})`, outline: hl(i) > 0.1 ? `4px solid ${BLUE}` : '4px solid transparent' }}>
            <Tex tex={t} size={50} />
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 36, top: 270, fontSize: 54, fontWeight: 800, color: INK }}>
        What is the <span style={{ background: `rgba(245,159,10,${0.35 * goal})`, borderRadius: 14, padding: '0 10px' }}>largest possible area</span> of <b>ABCD</b>?
      </div>
    </Card>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = toS(bendF(120), GM);
  const draw = ease(f, 6, 60) * 4;
  const hl = (i: number) => ease(f, at(scene, 1, 0.1 + 0.2 * i), 8) * (1 - ease(f, at(scene, 1, 0.3 + 0.2 * i), 10));
  const pulse = 0.04 + 0.08 * Math.max(0, Math.sin((f - at(scene, 2, 0.1)) / 6)) * (f > at(scene, 2, 0.05) && f < at(scene, 3, 0) ? 1 : 0);
  return (
    <>
      <Stage>
        <Quad P={P} draw={draw} fill={0.12 + pulse} hi={[0, 1, 2, 3].map(hl)} numOp={ease(f, 20, 20)} nameOp={ease(f, 40, 20)} />
      </Stage>
      <QCard scene={scene} />
      <ChoiceRow x={PX} y={560} show={at(scene, 3, 0)} lit={(i) => at(scene, 3, 0.1 + 0.17 * i)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const deg = keyed(f, [[8, 120], [at(scene, 0, 0.6), 70], [at(scene, 0, 0.95), 125]]);
  const P = toS(bendF(deg), GM);
  const dots = ease(f, at(scene, 0, 0.25), 12);
  const glow = Math.max(0, Math.sin((f - at(scene, 1, 0.05)) / 6)) * (f > at(scene, 1, 0) ? 1 : 0);
  return (
    <>
      <Stage>
        <Quad P={P} hinge={dots} fill={0.2 + 0.12 * glow} />
      </Stage>
      <Tag x={PX} y={200} color={PUR} start={at(scene, 0, 0.3)} fadeAt={at(scene, 1, 0)}>round hinges at the corners</Tag>
      <Tag x={PX} y={330} color={BLUE} start={at(scene, 1, 0.3)} size={52}>largest area = ?</Tag>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const VM = mk(220, 700, 75);
  return (
    <>
      <Stage>
        {variant ? <Quad P={toS(varF(115), VM)} nums={['3', '11', '7', '9']} /> : <Quad P={toS(bendF(120), GM)} />}
      </Stage>
      {!variant && <ChoiceRow x={PX} y={115} />}
      {variant && <Text x={1390} y={90} w={900} align="center" size={50} weight={800} color={C.muted}>AB = 3, BC = 11, CD = 7, DA = 9</Text>}
      <Text x={1390} y={variant ? 170 : 225} w={900} size={60} weight={900} align="center" style={fadeUp(f, 6)}>largest area = ?</Text>
      <Countdown scene={scene} seconds={5} x={1390} y={600} tick={TICK} />
    </>
  );
};

// ----- Solution 1 -----
/** Enlarged triangle: base from `bl` to `br` (screen), the swinging rod from `bl`. */
const Sol1Small: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const G = toS(bendF(120), GM);
  const [A, B, Cc, D] = G;
  const nrm = (() => { const u = unit(sub(D, B)); const n: Pt = [-u[1], u[0]]; return (n[0] * (Cc[0] - B[0]) + n[1] * (Cc[1] - B[1])) > 0 ? n : scl(n, -1); })();
  const shift = 26 * ease(f, at(scene, 1, 0.6), 18);
  const sg = scl(nrm, -shift), sp = scl(nrm, shift);
  const gv = 1 - ease(f, at(scene, 2, 0.02), 14);
  const zoom = ease(f, at(scene, 2, 0.02), 14);
  // enlarged green triangle
  const ZA: Pt = [230, 650], ZD: Pt = [1110, 650], R = 110;
  const phi = keyed(f, [[at(scene, 2, 0.1), 120], [at(scene, 2, 0.4), 50], [at(scene, 2, 0.7), 150], [at(scene, 3, 0.35), 105], [at(scene, 3, 0.6), 65], [at(scene, 4, 0.2), 65], [at(scene, 4, 0.55), 90]]);
  const ZB: Pt = [ZA[0] + R * Math.cos(rad(phi)), ZA[1] - R * Math.sin(rad(phi))];
  const foot: Pt = [ZB[0], ZA[1]];
  const hOp = ease(f, at(scene, 3, 0.3), 12);
  const upright = ease(f, at(scene, 4, 0.55), 8);
  const triOp = ease(f, at(scene, 1, 0.45), 14);
  const cutDraw = ease(f, at(scene, 0, 0.55), 30);
  const swap = f > at(scene, 1, 0.45) ? 1 : 0;
  const tri = (pts: Pt[], color: string, sh: Pt, labs: string[]) => {
    const c = cen(pts);
    return (
      <g transform={`translate(${sh[0]} ${sh[1]})`}>
        <polygon points={poly(pts)} fill={color} fillOpacity={0.3 * triOp} />
        {pts.map((p, i) => {
          const q = pts[(i + 1) % 3];
          const shared = labs[i] === '';
          return (
            <g key={i}>
              <Seg a={p} b={q} color={INK} width={shared ? 7 : 11} dash={shared ? '16 10' : undefined} />
              <Lab p={add(mix(p, q, 0.5), scl(unit(sub(mix(p, q, 0.5), c)), 44))} text={labs[i]} />
            </g>
          );
        })}
      </g>
    );
  };
  return (
    <>
      <Stage>
        <g opacity={gv}>
          {swap === 0 && <Quad P={G} fill={0.2} />}
          {swap === 0 && <Seg a={B} b={D} color={INK} width={7} dash="16 10" t={cutDraw} opacity={0.35 + 0.65 * ease(f, at(scene, 1, 0.05), 10)} />}
          {swap === 1 && (
            <>
              {tri([A, B, D], GRN, sg, ['1', '', '8'])}
              {tri([B, Cc, D], PUR, sp, ['4', '7', ''])}
            </>
          )}
        </g>
        <g opacity={zoom}>
          <polygon points={poly([ZA, ZB, ZD])} fill={GRN} fillOpacity={0.3} />
          <Arc c={ZA} r={R} a0={0} a1={180} t={1} opacity={0.9} />
          <Seg a={ZA} b={ZD} width={11} />
          <Seg a={ZA} b={ZB} width={11} color={AMBER} />
          <Seg a={ZB} b={ZD} width={7} dash="16 10" />
          <Seg a={ZB} b={foot} color={GRN} width={7} dash="10 8" opacity={hOp} />
          <RightMark p={ZA} a={ZD} b={ZB} opacity={upright} />
          <Dot p={ZB} r={14} color={AMBER} />
          <Lab p={mix(ZA, ZD, 0.5).map((v, i) => v + (i ? 50 : 0)) as Pt} text="8" />
          <Lab p={sideOut([ZA, ZB, ZD], 0, 1, 44)} text="1" />
          <Lab p={[ZA[0] - 8, ZA[1] + 52]} text="A" color={C.muted} size={46} />
          <Lab p={[ZD[0] + 10, ZD[1] + 52]} text="D" color={C.muted} size={46} />
          <Lab p={add(ZB, [0, -50])} text="B" color={C.muted} size={46} />
          <Lab p={[(ZB[0] + 0) + 30, mix(ZB, foot, 0.5)[1]]} text="h" color={GRN} size={52} opacity={hOp} />
        </g>
      </Stage>
      <Tag x={PX + 150} y={130} color={GRN} start={at(scene, 1, 0.5)} fadeAt={at(scene, 2, 0)} size={40}>sides 1 and 8</Tag>
      <Tag x={PX + 150} y={230} color={PUR} start={at(scene, 1, 0.6)} fadeAt={at(scene, 2, 0)} size={40}>sides 4 and 7</Tag>
      <Eq x={1230} y={190} start={at(scene, 3, 0.45)} tex="h\le 1" size={64} fadeAt={at(scene, 4, 0.45)} />
      <Eq x={1230} y={190} start={at(scene, 4, 0.6)} tex="h=1" size={64} color={GRN} />
      <Eq x={1230} y={340} start={at(scene, 5, 0.25)} tex="\dfrac12\cdot 8\cdot 1=4" size={60} />
      <Tag x={1230} y={500} color={GRN} start={at(scene, 5, 0.6)} size={46}>green triangle ≤ 4</Tag>
    </>
  );
};

const PHIC = (() => { const g = bendF(120); const u = unit(sub(g[3], g[2])); const v = unit(sub(g[1], g[2])); return (Math.acos(u[0] * v[0] + u[1] * v[1]) * 180) / Math.PI; })();
const Sol1Big: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ZC: Pt = [260, 730], ZD: Pt = [960, 730], R = 400;
  const phi = keyed(f, [[at(scene, 0, 0.25), Math.min(PHIC, 112)], [at(scene, 0, 0.5), 40], [at(scene, 0, 0.75), 115], [at(scene, 1, 0.1), 90]]);
  const ZB: Pt = [ZC[0] + R * Math.cos(rad(phi)), ZC[1] - R * Math.sin(rad(phi))];
  const up = ease(f, at(scene, 1, 0.12), 8);
  return (
    <>
      <Stage>
        <polygon points={poly([ZC, ZB, ZD])} fill={PUR} fillOpacity={0.28} />
        <Arc c={ZC} r={R} a0={0} a1={120} opacity={ease(f, at(scene, 0, 0.2), 14)} />
        <Seg a={ZC} b={ZD} width={11} />
        <Seg a={ZC} b={ZB} width={11} color={AMBER} />
        <Seg a={ZB} b={ZD} width={7} dash="16 10" />
        <RightMark p={ZC} a={ZD} b={ZB} k={36} opacity={up} />
        <Dot p={ZB} r={14} color={AMBER} />
        <Lab p={[ZC[0] + 350, ZC[1] + 52]} text="7" />
        <Lab p={[ZC[0] - 8, ZC[1] + 52]} text="C" color={C.muted} size={46} opacity={1} />
        <Lab p={add(ZB, [0, -48])} text="B" color={C.muted} size={46} />
        <Lab p={[ZD[0] + 8, ZD[1] + 52]} text="D" color={C.muted} size={46} />
        <Lab p={mix(ZC, ZB, 0.5).map((v, i) => v + (i ? 0 : -46)) as Pt} text="4" opacity={ease(f, 8, 10)} />
      </Stage>
      <Eq x={1140} y={190} start={at(scene, 1, 0.3)} tex="\dfrac12\cdot 7\cdot 4=14" size={60} />
      <Tag x={1140} y={350} color={PUR} start={at(scene, 1, 0.7)} size={46}>purple triangle ≤ 14</Tag>
      <Tag x={1140} y={440} color={GRN} start={0} size={40}>green triangle ≤ 4</Tag>
      <Eq x={1140} y={550} start={at(scene, 2, 0.25)} tex="4+14=18" size={64} />
      <Eq x={1140} y={660} start={at(scene, 2, 0.6)} tex="\text{area}\le 18" size={64} box={AMBER} />
      <Note x={1140} y={790} start={at(scene, 2, 0.8)} size={36} w={740}>a dent only makes the area smaller</Note>
    </>
  );
};

// ----- sol1-fit -----
const FM = mk(140, 640, 80);
const NF: Pt = [1 / Math.sqrt(65), 8 / Math.sqrt(65)]; // unit normal to BD, toward C
const Sol1Fit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gap = 0.9 * (1 - keyed(f, [[at(scene, 4, 0.4), 0], [at(scene, 4, 0.75), 1]]));
  const sn = ease(f, at(scene, 4, 0.75), 6) * (1 - ease(f, at(scene, 4, 0.75) + 6, 8)); // small snap flash
  const [A, B, Cc, D] = F2;
  const g = (P: Pt[], s: number) => P.map((p) => FM(p[0] + s * NF[0] * gap, p[1] + s * NF[1] * gap));
  const GP = g([A, B, D], -1);
  const PP = g([B, Cc, D], 1);
  const glow = ease(f, at(scene, 1, 0.1), 10) * (1 - ease(f, at(scene, 4, 0.4), 10));
  const root = ease(f, at(scene, 2, 0.9), 8);
  const toFrames = ease(f, at(scene, 6, 0.2), 14);
  const stageOp = 1 - toFrames;
  const mid = (P: Pt[], i: number, j: number, _k: number, d: number) => sideOut(P, i, j, d + 4);
  const done = at(scene, 5, 0.95);
  const qOp = ease(f, at(scene, 0, 0.45), 10) * (1 - ease(f, at(scene, 2, 0.05), 8));
  const face = gap > 0.45 ? 1 : -1;
  const nS: Pt = [NF[0], -NF[1]];
  return (
    <>
      <div style={{ opacity: stageOp }}>
        <Stage>
          <polygon points={poly(GP)} fill={GRN} fillOpacity={0.3} />
          <polygon points={poly(PP)} fill={PUR} fillOpacity={0.3} />
          {[GP, PP].map((P, k) => P.map((p, i) => <Seg key={`${k}${i}`} a={p} b={P[(i + 1) % 3]} width={i === (k ? 2 : 1) ? 7 : 11} dash={i === (k ? 2 : 1) ? '16 10' : undefined} />))}
          <Seg a={GP[1]} b={GP[2]} color={BLUE} width={20} opacity={0.5 * glow + 0.5 * sn} />
          <Seg a={PP[0]} b={PP[2]} color={BLUE} width={20} opacity={0.5 * glow + 0.5 * sn} />
          <RightMark p={GP[0]} a={GP[1]} b={GP[2]} opacity={ease(f, at(scene, 0, 0.1), 10)} />
          <RightMark p={PP[1]} a={PP[0]} b={PP[2]} opacity={ease(f, at(scene, 0, 0.1), 10)} />
          <Lab p={mid(GP, 0, 1, 0, 42)} text="1" />
          <Lab p={mid(GP, 2, 0, 0, 42)} text="8" />
          <Lab p={mid(PP, 0, 1, 0, 42)} text="4" />
          <Lab p={mid(PP, 1, 2, 0, 42)} text="7" />
          <Lab p={FM(4.1, 0.6)} text="?" size={170} color={PUR} opacity={qOp} />
          <Lab p={add(mix(GP[1], GP[2], 0.5), scl(nS, 42))} text="√65" color={BLUE} size={48} opacity={root * (face > 0 ? 1 : 0)} />
          <Lab p={add(mix(PP[0], PP[2], 0.5), scl(nS, -42 * face))} text="√65" color={BLUE} size={48} opacity={ease(f, at(scene, 3, 0.9), 8)} />
        </Stage>
        <Tag x={PX} y={90} color={AMBER} start={at(scene, 0, 0.3)} fadeAt={at(scene, 6, 0.2)} size={42}>ceiling: 18</Tag>
        <Eq y={190} start={at(scene, 2, 0.2)} tex="1^2+8^2=65" size={56} color={GRN} fadeAt={at(scene, 6, 0.2)} />
        <Eq y={300} start={at(scene, 3, 0.2)} tex="4^2+7^2=16+49=65" size={56} color={PUR} fadeAt={at(scene, 6, 0.2)} />
        <Eq y={420} start={at(scene, 4, 0.1)} tex="BD=\sqrt{65}" size={64} box={BLUE} fadeAt={at(scene, 6, 0.2)} />
        <Eq y={540} start={at(scene, 5, 0.15)} tex="4+14=18" size={64} fadeAt={at(scene, 6, 0.2)} />
        <div style={{ opacity: 1 - toFrames }}>
          <ChoiceRow x={PX} y={680} show={at(scene, 5, 0.1)} good={f >= done ? 2 : -1} />
        </div>
      </div>
      <TwoFrames op={toFrames} marks={ease(f, at(scene, 6, 0.45), 10)} win={ease(f, at(scene, 6, 0.7), 10)} lt={ease(f, at(scene, 6, 0.3), 10)} />
      <ChimeAt start={done} />
    </>
  );
};

// ----- Solution 2 -----
const CM = mk(150, 540, 75);
const CC = CM(4, 0.5);
const CR = (Math.sqrt(65) / 2) * 75;
const Sol2Circle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = toS(F2, CM);
  const draw = ease(f, 4, 40) * 4;
  const circ = ease(f, at(scene, 1, 0.15), 40);
  const dots = ease(f, at(scene, 1, 0.55), 12);
  const pul = 1 + 0.35 * Math.max(0, Math.sin((f - at(scene, 1, 0.6)) / 5));
  const diam = ease(f, at(scene, 2, 0.4), 16);
  const marks = ease(f, at(scene, 2, 0.75), 10);
  const C2 = 2 * Math.PI * CR;
  return (
    <>
      <Stage>
        <circle cx={CC[0]} cy={CC[1]} r={CR} fill="none" stroke={BLUE} strokeWidth={7} strokeDasharray={`${C2 * circ} ${C2}`} transform={`rotate(-90 ${CC[0]} ${CC[1]})`} opacity={0.9} />
        <Quad P={P} draw={draw} nameOp={ease(f, 30, 10)} />
        <Seg a={P[1]} b={P[3]} color={BLUE} width={7} dash="14 10" t={diam} />
        {P.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={20 * pul} fill="none" stroke={BLUE} strokeWidth={6} opacity={dots * (1 - ease(f, at(scene, 2, 0.5), 10) * 0.5)} />)}
        <RightMark p={P[0]} a={P[1]} b={P[3]} opacity={marks} />
        <RightMark p={P[2]} a={P[1]} b={P[3]} opacity={marks} />
      </Stage>
      <Tag x={PX + 40} y={150} color={BLUE} start={at(scene, 1, 0.5)} size={44}>largest area:</Tag>
      <Tag x={PX + 40} y={240} color={BLUE} start={at(scene, 1, 0.6)} size={44}>corners on one circle</Tag>
      <Tag x={PX + 40} y={400} color={GOOD} start={at(scene, 2, 0.6)} size={44}>BD = diameter</Tag>
      <Note x={PX + 40} y={510} start={at(scene, 2, 0.8)} size={42} color={INK} w={820}>right angles at A and C</Note>
    </>
  );
};

const Sol2Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = toS(F2, CM);
  const tip = ease(f, at(scene, 4, 0), 14);
  const rowsOp = 1 - tip;
  const X2 = 1380;
  return (
    <>
      <Stage>
        <g opacity={0.75 * rowsOp}>
          <circle cx={CC[0]} cy={CC[1]} r={CR} fill="none" stroke={BLUE} strokeWidth={7} />
          <Quad P={P} />
        </g>
      </Stage>
      <div style={{ opacity: rowsOp }}>
        <Tag x={PX} y={50} color={C.muted} start={at(scene, 0, 0.05)} size={32}>Brahmagupta's formula</Tag>
        <Eq y={125} start={at(scene, 0, 0.3)} tex="s=\dfrac{1+4+7+8}{2}=\dfrac{20}{2}=10" size={52} />
        <Eq y={275} start={at(scene, 0, 0.75)} tex="\text{area}=\sqrt{(s-a)(s-b)(s-c)(s-d)}" size={48} />
        <Eq y={375} start={at(scene, 1, 0.3)} tex="10-1=9" size={52} />
        <Eq x={X2} y={375} start={at(scene, 1, 0.45)} tex="10-4=6" size={52} />
        <Eq y={455} start={at(scene, 1, 0.6)} tex="10-7=3" size={52} />
        <Eq x={X2} y={455} start={at(scene, 1, 0.75)} tex="10-8=2" size={52} />
        <Eq y={545} start={at(scene, 2, 0.1)} tex="9\cdot 6\cdot 3\cdot 2" size={52} />
        <Eq y={625} start={at(scene, 2, 0.4)} tex="(9\cdot 6)\cdot(3\cdot 2)=54\cdot 6=324" size={52} />
        <Eq y={720} start={at(scene, 3, 0.2)} tex="\sqrt{324}=18" size={56} box={GOOD} />
        <Eq x={X2 + 100} y={730} start={at(scene, 3, 0.6)} tex="18\cdot 18=324" size={48} />
      </div>
      {tip > 0 && (
        <div style={{ opacity: tip }}>
          <Card x={140} y={180} w={780} h={400} border={GOOD}>
            <Text x={40} y={34} w={700} size={44} weight={800} color={C.muted}>squares match</Text>
            <Text x={40} y={110} w={700} size={80} weight={900} color={GOOD}>cut into triangles</Text>
          </Card>
          <Card x={1000} y={180} w={780} h={400} border={AMBER}>
            <Text x={40} y={34} w={700} size={44} weight={800} color={C.muted}>squares don't match</Text>
            <Text x={40} y={110} w={700} size={80} weight={900} color={AMBER}>use the formula</Text>
          </Card>
        </div>
      )}
    </>
  );
};

// ----- traps -----
const TM = mk(150, 650, 85);
const inter = (a: Pt, b: Pt, c: Pt, d: Pt): Pt => {
  const r = sub(b, a), s = sub(d, c);
  const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / (r[0] * s[1] - r[1] * s[0]);
  return add(a, scl(r, t));
};
const TCard: React.FC<{ start: number; end: number; head: string; rows: [number, string, number][]; strike?: number; w?: number }> = ({ start, end, head, rows, strike }) => {
  const f = useCurrentFrame();
  const op = ease(f, start, 10) * (1 - ease(f, end, 10));
  if (op <= 0) return null;
  return (
    <div style={{ opacity: op }}>
      <Card x={PX} y={110} w={930} h={720} border={BAD}>
        <div style={{ position: 'absolute', left: 36, top: 26, fontSize: 64, fontWeight: 900, color: BAD, textDecoration: strike !== undefined && f > strike ? 'line-through' : undefined, textDecorationThickness: 7 }}>{head}</div>
      </Card>
      {rows.map(([s, t, y], i) => <Eq key={i} x={PX + 40} y={y + 20} start={s} tex={t} size={56} />)}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const G = toS(bendF(120), TM);
  const [A, B, Cc, D] = G;
  const X = inter(A, Cc, B, D);
  const v = (i: number, a = 0, b = 1) => ease(f, at(scene, i, a), 12) * (1 - ease(f, at(scene, i + 1, b - 1), 12));
  void v;
  const view1 = 1 - ease(f, at(scene, 4, 0), 12) * (1 - ease(f, at(scene, 6, 0), 12));
  const view2 = ease(f, at(scene, 4, 0), 12) * (1 - ease(f, at(scene, 6, 0), 12));
  const L = (i: number) => (f >= at(scene, i, 0) && f < at(scene, i + 1, 0) ? 1 : 0);
  const tr = (pts: Pt[], color: string, o: number, dash?: string) => (
    <g opacity={o}>
      <polygon points={poly(pts)} fill={dash ? 'none' : color} fillOpacity={0.3} stroke={color} strokeWidth={dash ? 8 : 6} strokeDasharray={dash} strokeLinejoin="round" />
    </g>
  );
  // right-triangle view: legs 8 (DA) and 7 (CD)
  const RD: Pt = [640, 720], RA: Pt = [RD[0] - 8 * 55, RD[1]], RC: Pt = [RD[0], RD[1] - 7 * 55];
  const u = unit(sub(RC, RA));
  const reach = add(RA, scl(u, 5 * 55));
  const nU = (() => { const n: Pt = [-u[1], u[0]]; return n[0] * (RD[0] - RA[0]) + n[1] * (RD[1] - RA[1]) > 0 ? scl(n, -1) : n; })();
  const rodB = add(RA, scl(u, 55));
  return (
    <>
      <Stage>
        <g opacity={view1}>
          <Quad P={G} fill={0.1} numOp={0.9} />
          {tr([B, Cc, D], PUR, L(0) + L(6) * 0, undefined)}
          {tr([A, B, D], GRN, L(0), '14 10')}
          <Lab p={cen([A, B, D])} text="+4" color={GRN} size={60} opacity={L(0) * ease(f, at(scene, 0, 0.5), 10)} />
          {tr([A, B, Cc], AMBER, L(1) + L(2), undefined)}
          {tr([B, Cc, D], PUR, L(1) + L(2), undefined)}
          <polygon points={poly([B, X, Cc])} fill={BAD} fillOpacity={0.55 * L(2) * ease(f, at(scene, 2, 0.05), 10)} />
          <Seg a={B} b={Cc} color={BAD} width={14} opacity={L(2) * ease(f, at(scene, 2, 0.15), 10)} />
          <Lab p={[190, 255]} text="used twice" color={BAD} size={48} opacity={L(2) * ease(f, at(scene, 2, 0.3), 10)} />
          <Lab p={add(mix(A, D, 0.5), [0, 120])} text="never used" color={BAD} size={48} opacity={L(2) * ease(f, at(scene, 2, 0.7), 10)} />
          <Seg a={A} b={Cc} color={INK} width={7} dash="16 10" opacity={L(3)} t={ease(f, at(scene, 3, 0.1), 16)} />
          {tr([A, B, Cc], AMBER, L(3), undefined)}
          {tr([A, Cc, D], GRN, L(3), undefined)}
          <Seg a={B} b={D} color={INK} width={7} dash="16 10" opacity={L(6)} />
        </g>
        <g opacity={view2}>
          <polygon points={poly([RA, RC, RD])} fill={BAD} fillOpacity={0.15} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          <RightMark p={RD} a={RA} b={RC} />
          <Lab p={[mix(RA, RD, 0.5)[0], RD[1] + 50]} text="8" />
          <Lab p={[RD[0] + 50, mix(RC, RD, 0.5)[1]]} text="7" />
          <Lab p={add(add(RA, scl(u, 7.6 * 55)), scl(nU, 56))} text="AC" color={BAD} />
          <g opacity={ease(f, at(scene, 5, 0.1), 10)}>
            <Seg a={RA} b={rodB} color={GRN} width={14} />
            <Seg a={rodB} b={reach} color={PUR} width={14} />
            <Seg a={reach} b={RC} color={BAD} width={8} dash="10 10" />
            <Lab p={add(mix(RA, rodB, 0.5), scl(nU, 52))} text="1" color={GRN} size={48} />
            <Lab p={add(mix(rodB, reach, 0.5), scl(nU, 52))} text="4" color={PUR} size={48} />
            <Dot p={reach} r={13} color={BAD} />
          </g>
          <Lab p={add(RA, [-10, 50])} text="A" color={C.muted} size={46} />
          <Lab p={add(RC, [0, -46])} text="C" color={C.muted} size={46} />
          <Lab p={add(RD, [46, 46])} text="D" color={C.muted} size={46} />
        </g>
      </Stage>
      <Tag x={cen([A, B, D])[0] - 70} y={A[1] + 105} color={BAD} start={at(scene, 6, 0.5)} size={44}>no ½</Tag>
      <Tag x={cen([B, Cc, D])[0] - 20} y={cen([B, Cc, D])[1] - 40} color={BAD} start={at(scene, 6, 0.65)} size={44}>no ½</Tag>
      <div style={{ position: 'absolute', left: 420, top: 26, background: GOOD, color: '#fff', borderRadius: 999, padding: '4px 24px', fontSize: 40, fontWeight: 900 }}>18</div>
      <TCard start={at(scene, 0, 0)} end={at(scene, 1, 0)} head="A   14" rows={[[at(scene, 0, 0.25), '\\dfrac12\\cdot 4\\cdot 7=14', 210]]} />
      <TCard start={at(scene, 1, 0)} end={at(scene, 3, 0)} head="B   16" rows={[[at(scene, 1, 0.2), '\\dfrac12\\cdot 1\\cdot 4=2', 210], [at(scene, 1, 0.45), '\\dfrac12\\cdot 4\\cdot 7=14', 360], [at(scene, 1, 0.75), '2+14=16', 505]]} />
      <TCard start={at(scene, 3, 0)} end={at(scene, 6, 0)} head="D   30" strike={at(scene, 5, 0.75)} rows={[[at(scene, 3, 0.3), '\\dfrac12\\cdot 1\\cdot 4=2', 205], [at(scene, 3, 0.55), '\\dfrac12\\cdot 7\\cdot 8=28', 350], [at(scene, 3, 0.8), '2+28=30', 485], [at(scene, 4, 0.25), 'AC^2=49+64=113', 565], [at(scene, 4, 0.6), '113>100,\\ \\text{so } AC>10', 640], [at(scene, 5, 0.5), '1+4=5<10', 725]]} />
      <TCard start={at(scene, 6, 0)} end={at(scene, 7, 0) + 1000} head="E   36" rows={[[at(scene, 6, 0.2), '1\\cdot 8+4\\cdot 7=8+28=36', 210]]} />
    </>
  );
};

// ----- variant -----
const VM = mk(200, 700, 75);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = toS(varF(115), VM);
  const hl = (i: number) => ease(f, at(scene, 0, 0.35 + 0.15 * i), 8) * (1 - ease(f, at(scene, 0, 0.5 + 0.15 * i), 10));
  const goal = ease(f, at(scene, 1, 0.15), 10);
  return (
    <>
      <Stage>
        <Quad P={P} nums={['3', '11', '7', '9']} hi={[0, 1, 2, 3].map(hl)} draw={ease(f, 4, 30) * 4} />
      </Stage>
      <Card x={PX + 60} y={110} w={870} h={500}>
        <div style={{ position: 'absolute', left: 36, top: 26, fontSize: 48, fontWeight: 800, color: INK, width: 800, lineHeight: 1.3 }}>
          Quadrilateral <b>ABCD</b> has
        </div>
        <div style={{ position: 'absolute', left: 36, top: 100, whiteSpace: 'nowrap' }}><Tex tex="AB=3,\ BC=11" size={50} /></div>
        <div style={{ position: 'absolute', left: 36, top: 175, whiteSpace: 'nowrap' }}><Tex tex="CD=7,\ DA=9" size={50} /></div>
        <div style={{ position: 'absolute', left: 36, top: 280, fontSize: 52, fontWeight: 800, width: 800, lineHeight: 1.3 }}>
          What is its <span style={{ background: `rgba(245,159,10,${0.35 * goal})`, borderRadius: 14, padding: '0 10px' }}>largest possible area</span>?
        </div>
      </Card>
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const deg = keyed(f, [[at(scene, 2, 0.35), 115], [at(scene, 2, 0.6), 90]]);
  const P = toS(varF(deg), VM);
  const [A, B, Cc, D] = P;
  const bd = ease(f, at(scene, 0, 0.1), 16) * (1 - ease(f, at(scene, 1, 0.05), 10));
  const ac = ease(f, at(scene, 1, 0.1), 16);
  const marks = ease(f, at(scene, 2, 0.65), 10);
  const done = at(scene, 4, 0.97);
  const t3 = ease(f, at(scene, 3, 0.05), 14);
  return (
    <>
      <Stage>
        <polygon points={poly([A, B, Cc])} fill={GRN} fillOpacity={0.3 * t3} />
        <polygon points={poly([A, Cc, D])} fill={PUR} fillOpacity={0.3 * t3} />
        <Quad P={P} nums={['3', '11', '7', '9']} fill={0.15 * (1 - t3)} />
        <Seg a={B} b={D} color={INK} width={7} dash="16 10" opacity={bd} />
        <Seg a={A} b={Cc} color={INK} width={7} dash="16 10" t={ac} />
        <RightMark p={B} a={A} b={Cc} opacity={marks} />
        <RightMark p={D} a={A} b={Cc} opacity={marks} />
      </Stage>
      <Eq x={1100} y={120} start={at(scene, 0, 0.4)} tex="3^2+9^2=90" size={56} fadeAt={at(scene, 1, 0.05)} />
      <Eq x={1100} y={230} start={at(scene, 0, 0.75)} tex="11^2+7^2=170" size={56} fadeAt={at(scene, 1, 0.05)} />
      <Eq x={1100} y={340} start={at(scene, 0, 0.9)} tex="90\ne 170" size={64} color={BAD} fadeAt={at(scene, 1, 0.05)} />
      <Eq x={1100} y={120} start={at(scene, 1, 0.45)} tex="3^2+11^2=9+121=130" size={52} fadeAt={at(scene, 3, 0.1)} />
      <Eq x={1100} y={230} start={at(scene, 2, 0.1)} tex="7^2+9^2=49+81=130" size={52} fadeAt={at(scene, 3, 0.1)} />
      <Eq x={1100} y={340} start={at(scene, 2, 0.5)} tex="130=130" size={64} color={GOOD} box={GOOD} fadeAt={at(scene, 3, 0.1)} />
      <Eq x={1100} y={130} start={at(scene, 3, 0.25)} tex="\dfrac12\cdot 3\cdot 11=\dfrac{33}{2}" size={50} fadeAt={at(scene, 4, 0.6)} />
      <Eq x={1100} y={290} start={at(scene, 3, 0.65)} tex="\dfrac12\cdot 7\cdot 9=\dfrac{63}{2}" size={50} fadeAt={at(scene, 4, 0.6)} />
      <Eq x={1100} y={440} start={at(scene, 4, 0.1)} tex="\dfrac{33+63}{2}=\dfrac{96}{2}" size={52} />
      <AnswerBadge x={1480} y={680} start={done - 4} text="48" />
      <ChimeAt start={done} />
    </>
  );
};

// ----- recap -----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 2, 0.0));
  const RA: Pt = [300, 700], RB: Pt = [900, 700], R = 300;
  const phi = keyed(f, [[8, 140], [at(scene, 0, 0.35), 45], [at(scene, 0, 0.6), 130], [at(scene, 0, 0.85), 90]]);
  const top: Pt = [RA[0] + R * Math.cos(rad(phi)), RA[1] - R * Math.sin(rad(phi))];
  const one = 1 - ease(f, at(scene, 1, 0), 12);
  const two = ease(f, at(scene, 1, 0), 12);
  const P = toS(F2, CM);
  return (
    <>
      <div style={{ opacity: out }}>
        <Stage>
          <g opacity={one}>
            <polygon points={poly([RA, top, RB])} fill={AMBER} fillOpacity={0.25} />
            <Seg a={RA} b={RB} width={11} />
            <Seg a={RA} b={top} width={11} color={PUR} />
            <Seg a={top} b={RB} width={7} dash="16 10" />
            <RightMark p={RA} a={RB} b={top} opacity={ease(f, at(scene, 0, 0.85), 8)} />
            <Dot p={top} r={14} color={PUR} />
          </g>
          <g opacity={two}>
            <circle cx={CC[0]} cy={CC[1]} r={CR} fill="none" stroke={BLUE} strokeWidth={5} opacity={0.35} />
            <Quad P={P} />
            <RightMark p={P[0]} a={P[1]} b={P[3]} />
            <RightMark p={P[2]} a={P[1]} b={P[3]} />
          </g>
        </Stage>
        <Tag x={PX + 40} y={200} color={GOOD} start={at(scene, 0, 0.85)} fadeAt={at(scene, 1, 0)} size={46}>two sides + right angle</Tag>
        <Eq x={PX + 40} y={320} start={at(scene, 1, 0.45)} tex="1^2+8^2=4^2+7^2" size={64} box={GOOD} />
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-small': Sol1Small,
  'sol1-big': Sol1Big,
  'sol1-fit': Sol1Fit,
  'sol2-circle': Sol2Circle,
  'sol2-formula': Sol2Formula,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-25-four-rods-1-4-7-8-thumb`): the generic frame with hinge dots, a faint squashed ghost behind it.
export const Thumb: React.FC = () => {
  const M = mk(60, 570, 72);
  const P = toS(bendF(120), M);
  const Gh = toS(bendF(70), M);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Stretch or', <span key="a" style={{ color: C.red }}>squash?</span>]}>
      <svg viewBox="0 0 660 720" style={{ width: '100%', height: '100%' }}>
        <polygon points={poly(Gh)} fill="none" stroke={C.muted} strokeWidth={8} strokeDasharray="18 12" strokeLinejoin="round" opacity={0.5} />
        <Quad P={P} names={false} fill={0.3} thick={16} numSize={58} hinge={1} />
      </svg>
    </ThumbFrame>
  );
};
