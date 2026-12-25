import { Audio, Sequence, staticFile, useCurrentFrame, interpolate } from 'remotion';
import { clamp, ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer, Choices, Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-chords-through-one-dot';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const L = at;
const ORANGE = C.amber;
const GREY = '#9aa1b0';
const INK = '#333333';
const PUR = '#7b61ff';
const GRN = '#0cc281';
const RED = '#ef4343';

// ------------------------------------------------------------------ geometry (maths units, y up)
type Geo = { R: number; p: number; k: number };
const MAIN: Geo = { R: 13, p: 12, k: 25 };
const VAR: Geo = { R: 6, p: 4, k: 54 };
const OX = 420;
const OY = 480;
const rad = (d: number) => (d * Math.PI) / 180;
const sx = (g: Geo, x: number) => OX + g.k * x;
const sy = (g: Geo, y: number) => OY - g.k * y;
type Pt = [number, number];
/** chord through P at tilt t (deg from OP): a = right-hand (short piece) end, b = other end, f = foot of the perpendicular. */
const chord = (g: Geo, t: number) => {
  const c = Math.cos(rad(t));
  const s = Math.sin(rad(t));
  const b = g.p * c;
  const d = Math.sqrt(b * b + g.R * g.R - g.p * g.p);
  const a: Pt = [g.p + (-b + d) * c, (-b + d) * s];
  const e: Pt = [g.p + (-b - d) * c, (-b - d) * s];
  const f: Pt = [g.p - b * c, -b * s];
  return { a, b: e, f, len: 2 * Math.sqrt(g.R * g.R - (g.p * s) ** 2), dist: Math.abs(g.p * s) };
};
const lenAt = (g: Geo, t: number) => chord(g, t).len;
const tiltFor = (g: Geo, len: number) => (Math.asin(Math.sqrt(g.R * g.R - (len * len) / 4) / g.p) * 180) / Math.PI;
const P2 = (g: Geo, p: Pt) => `${sx(g, p[0])},${sy(g, p[1])}`;
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const pw = (f: number, xs: number[], ys: number[]) => interpolate(f, xs, ys, clamp);
const firstF = (fn: (f: number) => number, from: number, to: number, v: number) => {
  for (let f = from; f <= to; f++) if (fn(f) >= v) return f;
  return to + 1;
};
const wholes = (a: number, b: number) => range(b - a + 1).map((i) => a + i);

// ------------------------------------------------------------------ svg pieces
const Halo: React.CSSProperties = { paintOrder: 'stroke', stroke: '#fff', strokeWidth: 9, strokeLinejoin: 'round' };
const Lab: React.FC<{ x: number; y: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; op?: number; children: React.ReactNode }> = ({ x, y, size = 48, color = INK, anchor = 'middle', op = 1, children }) =>
  op <= 0.01 ? null : (
    <text x={x} y={y} fontSize={size} fontWeight={900} fill={color} textAnchor={anchor} opacity={op} style={Halo}>
      {children}
    </text>
  );

const Base: React.FC<{ g?: Geo; pLab?: Pt; op?: number; oLab?: boolean }> = ({ g = MAIN, pLab, op = 1, oLab = true }) => {
  const px = sx(g, g.p);
  const lab = pLab ?? (g === MAIN ? [775, 496] : [px + 22, 530]);
  return (
    <g opacity={op}>
      <circle cx={OX} cy={OY} r={g.R * g.k} fill="#fff" stroke={INK} strokeWidth={6} />
      <circle cx={OX} cy={OY} r={6} fill={GREY} />
      {oLab && <Lab x={OX - 30} y={OY + 48} size={40} color={GREY}>O</Lab>}
      <circle cx={px} cy={OY} r={9} fill={PUR} />
      <Lab x={lab[0]} y={lab[1]} color={PUR} anchor={g === MAIN ? 'start' : 'middle'}>P</Lab>
    </g>
  );
};

const Seg: React.FC<{ g: Geo; a: Pt; b: Pt; col: string; w?: number; op?: number; dash?: string; grow?: number; glow?: boolean }> = ({ g, a, b, col, w = 7, op = 1, dash, grow = 1, glow }) => {
  if (op <= 0.01) return null;
  const e: Pt = [a[0] + (b[0] - a[0]) * grow, a[1] + (b[1] - a[1]) * grow];
  return (
    <g opacity={op}>
      {glow && <line x1={sx(g, a[0])} y1={sy(g, a[1])} x2={sx(g, e[0])} y2={sy(g, e[1])} stroke={col} strokeOpacity={0.28} strokeWidth={w + 18} strokeLinecap="round" />}
      <line x1={sx(g, a[0])} y1={sy(g, a[1])} x2={sx(g, e[0])} y2={sy(g, e[1])} stroke={col} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
    </g>
  );
};

/** whole chord at tilt t (both pieces), optional partial draw from P. */
const Ch: React.FC<{ g?: Geo; t: number; col?: string; w?: number; op?: number; grow?: number; glow?: boolean }> = ({ g = MAIN, t, col = PUR, w = 7, op = 1, grow = 1, glow }) => {
  const c = chord(g, t);
  const P: Pt = [g.p, 0];
  return (
    <>
      <Seg g={g} a={P} b={c.a} col={col} w={w} op={op} grow={grow} glow={glow} />
      <Seg g={g} a={P} b={c.b} col={col} w={w} op={op} grow={grow} glow={glow} />
    </>
  );
};

const RightMark: React.FC<{ g: Geo; t: number; op?: number }> = ({ g, t, op = 1 }) => {
  const c = chord(g, t);
  if (c.dist < 0.4 || op <= 0.01) return null;
  const m = 0.8;
  const n = Math.hypot(c.f[0], c.f[1]);
  const v1: Pt = [-c.f[0] / n, -c.f[1] / n];
  const u: Pt = [Math.cos(rad(t)), Math.sin(rad(t))];
  const q1: Pt = [c.f[0] + m * v1[0], c.f[1] + m * v1[1]];
  const q2: Pt = [q1[0] + m * u[0], q1[1] + m * u[1]];
  const q3: Pt = [c.f[0] + m * u[0], c.f[1] + m * u[1]];
  return <polyline points={`${P2(g, q1)} ${P2(g, q2)} ${P2(g, q3)}`} fill="none" stroke={INK} strokeWidth={4} opacity={op} />;
};

const Tick: React.FC<{ g: Geo; at: Pt; dir: Pt; op?: number }> = ({ g, at: p, dir, op = 1 }) => {
  const n = Math.hypot(dir[0], dir[1]);
  const q: Pt = [-dir[1] / n, dir[0] / n];
  const h = 0.3;
  return <line x1={sx(g, p[0] - h * q[0])} y1={sy(g, p[1] - h * q[1])} x2={sx(g, p[0] + h * q[0])} y2={sy(g, p[1] + h * q[1])} stroke={INK} strokeWidth={5} opacity={op} />;
};

const Dot: React.FC<{ g: Geo; p: Pt; col: string; r?: number; op?: number }> = ({ g, p, col, r = 9, op = 1 }) => <circle cx={sx(g, p[0])} cy={sy(g, p[1])} r={r} fill={col} opacity={op} />;

const Poly: React.FC<{ g: Geo; pts: Pt[]; fill: string; op?: number }> = ({ g, pts, fill, op = 1 }) => <polygon points={pts.map((p) => P2(g, p)).join(' ')} fill={fill} opacity={op} />;

const Pulse: React.FC<{ x: number; y: number; f: number; a: number; b: number }> = ({ x, y, f, a, b }) => {
  if (f < a || f > b) return null;
  const k = (f - a) / 10;
  return <circle cx={x} cy={y} r={16 + 14 * Math.abs(Math.sin(k))} fill="none" stroke={PUR} strokeWidth={6} opacity={0.9} />;
};

// ------------------------------------------------------------------ panel (html) pieces
const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; center?: boolean }> = ({ x, y, start, end, tex, size = 56, color = INK, w = 960, center }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y + (1 - o) * 16, width: w, opacity: o, textAlign: center ? 'center' : 'left', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; w?: number; center?: boolean; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = INK, w = 960, center, weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y + (1 - o) * 16, width: w, opacity: o, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: weight, color, lineHeight: 1.25 }}>{children}</div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color, size = 56, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0.01) return null;
  const s = 0.85 + 0.15 * pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${s})`, transformOrigin: 'left center', background: color, color: '#fff', borderRadius: 999, padding: '10px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; children: React.ReactNode }> = ({ x, y, w, start, end, border = C.line, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - o) * 20, width: w, opacity: o, background: C.card, border: `5px solid ${border}`, borderRadius: 26, padding: '22px 34px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>{children}</div>
  );
};
const Badge: React.FC<{ x: number; y: number; start: number; text: string }> = ({ x, y, start, text }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0.01 && (
        <div style={{ position: 'absolute', left: x - 200, top: y - 70, width: 400, height: 140, borderRadius: 70, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 92, fontWeight: 900, transform: `scale(${s})` }}>{text}</div>
      )}
    </>
  );
};

const PROMPT = (n: { R: number; p: number }) => `Point P is ${n.p} units from the center of a circle with radius ${n.R}. How many chords of the circle pass through P and have a whole-number length?`;
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; markAt?: number; r?: number; p?: number; extra?: React.ReactNode }> = ({ x, y, w, size = 46, markAt, r = 13, p = 12, extra }) => {
  const f = useCurrentFrame();
  const txt = PROMPT({ R: r, p });
  const i = txt.indexOf('whole-number length');
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 26, padding: '26px 34px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 700, lineHeight: 1.3, opacity: ease(f, 0, 6) }}>
      {txt.slice(0, i)}
      {markAt === undefined ? 'whole-number length' : <Mark on={markAt}>whole-number length</Mark>}
      {txt.slice(i + 'whole-number length'.length)}
      {extra}
    </div>
  );
};

// ------------------------------------------------------------------ gauge (number line)
const Gauge: React.FC<{ lo: number; hi: number; ticks: number[]; labels: { v: number; row: number }[]; m: number; op?: number; flash?: (v: number) => number; y?: number }> = ({ lo, hi, ticks, labels, m, op = 1, flash, y = 700 }) => {
  const X = (v: number) => 900 + ((v - lo) / (hi - lo)) * 940;
  if (op <= 0.01) return null;
  return (
    <g opacity={op}>
      <line x1={X(lo)} y1={y} x2={X(hi)} y2={y} stroke={GREY} strokeWidth={6} strokeLinecap="round" />
      {ticks.map((v) => {
        const fl = flash ? flash(v) : 0;
        const lab = labels.some((l) => l.v === v);
        return <line key={v} x1={X(v)} y1={y - 12 - (lab ? 14 : 0) - 24 * fl} x2={X(v)} y2={y + 12 + (lab ? 14 : 0)} stroke={fl > 0.05 ? PUR : GREY} strokeWidth={3 + 4 * fl} />;
      })}
      {labels.map((l) => (
        <text key={l.v} x={X(v2(l.v))} y={y + 60 + l.row * 54} fontSize={48} fontWeight={800} fill={INK} textAnchor="middle">
          {l.v}
        </text>
      ))}
      <circle cx={X(m)} cy={y} r={15} fill={PUR} stroke="#fff" strokeWidth={4} />
      <path d={`M ${X(m)} ${y - 22} l -13 -24 l 26 0 z`} fill={PUR} />
    </g>
  );
};
const v2 = (v: number) => v;
const GX = (v: number, lo = 10, hi = 26) => 900 + ((v - lo) / (hi - lo)) * 940;
const GLAB10 = [10, 11, 12, 25, 26].map((v) => ({ v, row: v === 11 || v === 25 ? 1 : 0 }));
const TICKS10 = wholes(10, 26);

/** thin ghost chords (purple / green twins) for the given whole lengths */
const Ghosts: React.FC<{ lens: number[]; on: (v: number) => number; twins?: (v: number) => number; w?: number }> = ({ lens, on, twins, w = 2.5 }) => (
  <>
    {lens.map((v) => (
      <g key={v}>
        <Ch t={tiltFor(MAIN, v)} col={PUR} w={w} op={0.5 * on(v)} />
        {twins && <Ch t={-tiltFor(MAIN, v)} col={GRN} w={w} op={0.5 * twins(v)} />}
      </g>
    ))}
  </>
);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = 40 + 20 * Math.cos((2 * Math.PI * f) / 170);
  return (
    <>
      <Stage>
        <Base />
        <Ch t={t} w={8} />
      </Stage>
      <Chip x={1030} y={250} start={L(scene, 1, 0.15)} color={PUR} size={120}>11</Chip>
      <Chip x={1400} y={250} start={L(scene, 1, 0.3)} color={GRN} size={120}>26</Chip>
      <Say x={1380} y={520} start={L(scene, 1, 0.05)} size={64} w={980} center>Which one shows up more?</Say>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const hi = ease(f, L(scene, 1, 0.1), 10);
  const mid: Pt = [-9.2 / 2, 9.2 / 2];
  return (
    <>
      <Stage>
        <Base />
        <Ch t={30} col={hi > 0.5 ? PUR : GREY} w={hi > 0.5 ? 8 : 4} op={0.25 + 0.75 * Math.max(hi, ease(f, 0, 10) * 0.0)} />
        <Seg g={g} a={[0, 0]} b={[-9.19, 9.19]} col={GREY} w={5} />
        <Seg g={g} a={[0, 0]} b={[12, 0]} col={GREY} w={5} dash="10 8" />
        <Lab x={sx(g, mid[0]) - 30} y={sy(g, mid[1]) - 14} color={INK}>13</Lab>
        <Lab x={sx(g, 6)} y={OY + 56} color={INK}>12</Lab>
      </Stage>
      <QCard x={880} y={110} w={980} markAt={L(scene, 1, 0.25)} />
      <Choices x={880} y={470} start={(i) => L(scene, 2, 0.1 + i * 0.14)} items={['15', '16', '17', '30', '32']} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const l1 = L(scene, 1, 0);
  const t = f < l1 ? 30 : pw(f, [l1, l1 + 40, l1 + 120], [30, 60, 25]);
  const c30 = chord(g, 30);
  const ghosts = [55, 45, 35];
  return (
    <>
      <Stage>
        <Base />
        {f >= l1 && ghosts.map((gt) => <Ch key={gt} t={gt} col={PUR} w={2.5} op={0.4 * ease(f, l1 + 40 + (60 - gt) * 1.6, 6)} />)}
        <Ch t={t} w={8} />
        <Pulse x={sx(g, c30.a[0])} y={sy(g, c30.a[1])} f={f} a={0} b={70} />
        <Pulse x={sx(g, c30.b[0])} y={sy(g, c30.b[1])} f={f} a={0} b={70} />
        <Pulse x={sx(g, 12)} y={OY} f={f} a={70} b={150} />
        <Seg g={g} a={[-10.247, 8]} b={[10.247, 8]} col={GREY} w={6} op={win(f, L(scene, 0, 0.45), l1)} />
        <g opacity={win(f, L(scene, 0, 0.55), l1)}>
          <line x1={OX - 22} y1={sy(g, 8) - 22} x2={OX + 22} y2={sy(g, 8) + 22} stroke={RED} strokeWidth={8} strokeLinecap="round" />
          <line x1={OX - 22} y1={sy(g, 8) + 22} x2={OX + 22} y2={sy(g, 8) - 22} stroke={RED} strokeWidth={8} strokeLinecap="round" />
        </g>
      </Stage>
      <Say x={900} y={110} start={L(scene, 0, 0.1)} end={l1} size={52}>Both ends on the circle</Say>
      <Say x={900} y={210} start={L(scene, 0, 0.5)} end={l1} size={52} color={PUR}>and through P</Say>
      <Say x={900} y={140} start={l1 + 6} end={L(scene, 2, 0)} size={52}>every new tilt is a new chord</Say>
      <Chip x={900} y={420} start={L(scene, 2, 0.1)} color={C.amber} size={56}>how many tilts → whole length?</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Base />
      <Ch t={30} w={8} />
    </Stage>
    <QCard x={880} y={100} w={980} size={40} />
    <Choices x={880} y={390} start={() => 0} items={['15', '16', '17', '30', '32']} />
    {/* scaled to fit between the choices and a two-line caption */}
    <div style={{ position: 'absolute', left: 1380, top: 490, transform: 'scale(0.7)', transformOrigin: '0 0' }}>
      <Countdown scene={scene} seconds={5} x={0} y={260} tick={TICK} />
    </div>
  </>
);

// ============================================================ triangle labels (shared by sol1-long)
const TriLabels: React.FC<{ t: number; f: number; start: number; arrows?: number }> = ({ t, f, start, arrows = 0 }) => {
  const g = MAIN;
  const c = chord(g, t);
  const o = ease(f, start, 10);
  const mO: Pt = [c.b[0] / 2, c.b[1] / 2];
  const mH: Pt = [(c.f[0] + c.b[0]) / 2, (c.f[1] + c.b[1]) / 2];
  const mD: Pt = [c.f[0] / 2, c.f[1] / 2];
  return (
    <>
      <Poly g={g} pts={[[0, 0], c.f, c.b]} fill={C.violetSoft} op={o} />
      <Seg g={g} a={[0, 0]} b={c.b} col={GREY} w={5} op={o} />
      <Lab x={sx(g, mO[0]) - 24} y={sy(g, mO[1]) - 6} op={o} anchor="end">13</Lab>
      <Lab x={sx(g, mH[0]) + 34} y={sy(g, mH[1]) + 50} op={o} anchor="start" size={44}>½ chord</Lab>
      <Lab x={sx(g, mD[0]) + 22} y={sy(g, mD[1]) - 10} op={o} anchor="start" size={44} color={ORANGE}>distance</Lab>
      <Lab x={sx(g, mD[0]) + 50} y={sy(g, mD[1]) + 54} op={arrows} size={64} color={ORANGE}>↓</Lab>
      <Lab x={sx(g, mH[0]) - 90} y={sy(g, mH[1]) + 56} op={arrows} size={64} color={GRN}>↑</Lab>
    </>
  );
};

// ============================================================ sol1-long
export const SolLong: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const l2 = L(scene, 2, 0);
  const l4 = L(scene, 4, 0);
  const t = pw(f, [l2, l2 + 40, l4 + 40, l4 + 120], [0, 30, 30, 18]);
  const c = chord(g, t);
  const flat = f < l2 + 6;
  const rA = win(f, L(scene, 1, 0.05), L(scene, 1, 0.5));
  const rB = win(f, L(scene, 1, 0.5), L(scene, 2, 0));
  const draw = ease(f, 6, 50);
  const dOn = ease(f, l2 + 40, 14);
  return (
    <>
      <Stage>
        <Base pLab={flat ? [775, 446] : undefined} />
        <Ch t={t} w={8} grow={draw} />
        <Seg g={g} a={[0, 0]} b={[13, 0]} col={ORANGE} w={13} op={rA * 0.9} />
        <Seg g={g} a={[0, 0]} b={[-13, 0]} col={ORANGE} w={13} op={rB * 0.9} />
        <Lab x={sx(g, 6.5)} y={OY - 28} op={rA}>13</Lab>
        <Lab x={sx(g, -6.5)} y={OY - 28} op={rB}>13</Lab>
        <Lab x={OX} y={OY - 40} color={PUR} op={win(f, L(scene, 0, 0.35), L(scene, 1, 0))} size={52}>longest</Lab>
        {f >= l2 + 20 && (
          <>
            <Seg g={g} a={[0, 0]} b={c.f} col={ORANGE} w={5} dash="12 9" op={dOn} />
            <RightMark g={g} t={t} op={dOn} />
            <Tick g={g} at={[(c.f[0] + c.a[0]) / 2, (c.f[1] + c.a[1]) / 2]} dir={[c.a[0] - c.b[0], c.a[1] - c.b[1]]} op={dOn} />
            <Tick g={g} at={[(c.f[0] + c.b[0]) / 2, (c.f[1] + c.b[1]) / 2]} dir={[c.a[0] - c.b[0], c.a[1] - c.b[1]]} op={dOn} />
            <Dot g={g} p={c.f} col={INK} r={8} op={dOn} />
          </>
        )}
        {f >= L(scene, 3, 0) && <TriLabels t={t} f={f} start={L(scene, 3, 0.05)} arrows={win(f, l4 + 60)} />}
      </Stage>
      <TexAt x={900} y={150} start={L(scene, 1, 0.45)} end={L(scene, 2, 0)} tex={'13+13=26'} size={84} />
      <TexAt x={880} y={150} start={l4 + 4} tex={'\\text{distance}^2+(\\tfrac12\\text{ chord})^2=13^2'} size={52} w={990} />
    </>
  );
};

// ============================================================ sol1-short
export const SolShort: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const l1 = L(scene, 1, 0);
  const l3 = L(scene, 3, 0);
  const l4 = L(scene, 4, 0);
  const l5 = L(scene, 5, 0);
  const t = pw(f, [l3, l3 + 100], [50, 90]);
  const c = chord(g, t);
  const P: Pt = [12, 0];
  const radTri = 1 - ease(f, l1 + 4, 14);
  const t1 = ease(f, l1 + 6, 14) * (1 - ease(f, l4, 10));
  const top: Pt = [12, 5];
  const o4 = ease(f, l4 + 6, 10);
  const c50 = chord(g, 50);
  return (
    <>
      <Stage>
        <Base pLab={f > l3 + 90 ? [775, 524] : undefined} />
        <Ch t={f < l4 ? t : 90} w={8} />
        {/* first triangle (radius triangle) fades */}
        {f < l1 + 20 && <Poly g={g} pts={[[0, 0], c50.f, c50.b]} fill={C.violetSoft} op={radTri} />}
        <Poly g={g} pts={[[0, 0], c.f, P]} fill="rgba(245,159,10,0.22)" op={t1} />
        <Seg g={g} a={[0, 0]} b={P} col={GREY} w={6} op={t1} />
        <Seg g={g} a={[0, 0]} b={c.f} col={ORANGE} w={f < l1 ? 12 : 6} dash={f < l1 ? undefined : '12 9'} op={win(f, 4, l4)} />
        <RightMark g={g} t={t} op={win(f, l1 + 10, l4)} />
        <Dot g={g} p={c.f} col={INK} r={8} op={win(f, 4, l4)} />
        <Lab x={sx(g, 6)} y={OY - 18} op={t1 * ease(f, l1 + 20, 8)}>12</Lab>
        <Lab x={sx(g, c.f[0] / 2) + 26} y={sy(g, c.f[1] / 2) - 6} anchor="start" size={44} color={ORANGE} op={win(f, 4, l3 + 40)}>distance</Lab>
        <Lab x={775} y={720} color={PUR} anchor="start" op={win(f, l3 + 100, l5 + 200)}>shortest</Lab>
        {/* the triangle with the hypotenuse 13 */}
        <Poly g={g} pts={[[0, 0], P, top]} fill={C.violetSoft} op={o4} />
        <Seg g={g} a={[0, 0]} b={top} col={GREY} w={6} op={o4} />
        <Seg g={g} a={[0, 0]} b={P} col={GREY} w={6} op={o4} />
        <RightMark g={g} t={90} op={o4} />
        <Lab x={sx(g, 6)} y={OY + 56} op={o4}>12</Lab>
        <Lab x={sx(g, 6) - 34} y={sy(g, 2.5) - 20} op={o4}>13</Lab>
        <Lab x={775} y={417} anchor="start" size={44} op={o4 * (1 - ease(f, l5 + 20, 8))}>½ chord</Lab>
        <Lab x={775} y={417} anchor="start" op={ease(f, l5 + 20, 8)}>5</Lab>
      </Stage>
      <Say x={900} y={110} start={4} end={l1} size={54} color={ORANGE}>farthest = ?</Say>
      <TexAt x={900} y={110} start={L(scene, 2, 0.1)} end={l3} tex={'\\text{leg}\\le\\text{longest side}'} size={60} />
      <TexAt x={900} y={230} start={L(scene, 2, 0.55)} end={l3} tex={'\\text{distance}\\le12'} size={64} />
      <TexAt x={900} y={130} start={l4 + 4} tex={'13^2=169'} size={60} />
      <TexAt x={1260} y={130} start={l4 + 14} tex={'12^2=144'} size={60} />
      <TexAt x={900} y={250} start={L(scene, 4, 0.4)} tex={'(\\tfrac12\\text{ chord})^2=169-144=25'} size={56} w={980} />
      <TexAt x={900} y={380} start={L(scene, 5, 0.1)} tex={'\\tfrac12\\text{ chord}=5'} size={64} />
      <TexAt x={900} y={520} start={L(scene, 5, 0.55)} tex={'5+5=10'} size={80} color={C.green} />
    </>
  );
};

// ============================================================ sol1-turn
const TP = [0, 120, 200, 380, 392, 410, 550, 600, 736, 757, 774, 915, 935, 1010, 1030, 1117, 1135, 1230, 1250, 1346];
const TV = [90, 90, 85, 0, 90, 90, 0, 0, -90, 90, 73.95, 73.95, 90, 90, 0, 0, 78.99, 78.99, 0, 0];
const tLive = (f: number) => pw(f, TP, TV);
const mkV = (f: number) => lenAt(MAIN, tLive(f));
export const SolTurn: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const t = tLive(f);
  const l = (i: number, x = 0) => L(scene, i, x);
  const lens = wholes(11, 25);
  const fc2 = (v: number) => firstF(mkV, 410, 550, v);
  const fc3b = (v: number) => firstF((ff) => -lenAt(MAIN, tLive(ff)), 600, 736, -v); // length falls to v on the way back
  const ghostOn = (v: number) => (f >= fc2(v) ? ease(f, fc2(v), 6) : 0) * (1 - 0.85 * ease(f, l(4), 12));
  const twinOn = (v: number) => (f >= fc3b(v) ? ease(f, fc3b(v), 6) : 0) * (1 - 0.85 * ease(f, l(4), 12));
  const flash = (v: number) => {
    const a = f - fc2(v);
    const b = f - fc3b(v);
    return Math.max(0, a >= 0 ? 1 - a / 14 : 0, b >= 0 ? 1 - b / 14 : 0);
  };
  const pair = (f >= l(4) && f < l(5)) || (f >= l(6, 0) && f < 1230 + 20);
  const showPair = f >= l(4);
  const c = chord(g, t);
  const dOn = win(f, l(1, 0), l(3, 0.9)) * (f < 757 ? 1 : 0);
  const upGlow = win(f, l(5, 0.02), l(5, 0.4));
  const flatGlow = win(f, l(5, 0.45), l(5, 0.98));
  const ch6 = f >= l(6);
  return (
    <>
      <Stage>
        <Base pLab={f > 1030 && f < 1346 && Math.abs(t) < 5 ? [775, 446] : undefined} />
        <Ghosts lens={lens} on={ghostOn} twins={twinOn} />
        {ch6 && <Ch t={0} col={INK} w={6} op={0.9} />}
        {/* twins and the main chord */}
        {showPair && pair && <Ch t={-t} col={GRN} w={8} op={Math.abs(t) > 5 ? 1 : 0} />}
        <Ch t={t} w={8} glow={upGlow > 0.5 || flatGlow > 0.5} />
        {dOn > 0.01 && (
          <>
            <Seg g={g} a={[0, 0]} b={c.f} col={ORANGE} w={5} dash="12 9" op={dOn} />
            <Dot g={g} p={c.f} col={INK} r={7} op={dOn} />
          </>
        )}
        {showPair && f < l(5) && <Seg g={g} a={[0, 0]} b={[12, 0]} col={GREY} w={4} dash="10 8" op={win(f, l(4, 0.3), l(5))} />}
        {f >= l(4) && f < l(5) && (
          <>
            <Lab x={620} y={726} color={PUR} anchor="middle">12</Lab>
            <Lab x={620} y={256} color={GRN} anchor="middle">12</Lab>
          </>
        )}
        <Gauge lo={10} hi={26} ticks={TICKS10} labels={GLAB10} m={mkV(f)} op={ease(f, 0, 14)} flash={flash} />
        {/* x1 and x2 on the gauge */}
        <g opacity={win(f, l(5, 0.05), l(6, 0))}>
          <path d={`M ${GX(11) - 6} 640 v -22 h ${GX(25) - GX(11) + 12} v 22`} fill="none" stroke={C.violet} strokeWidth={6} />
          <text x={(GX(11) + GX(25)) / 2} y={590} fontSize={64} fontWeight={900} fill={PUR} textAnchor="middle">×2</text>
        </g>
        <text x={GX(10)} y={640} fontSize={56} fontWeight={900} fill={C.green} textAnchor="middle" opacity={win(f, l(5, 0.2), l(6, 0))}>×1</text>
        <text x={GX(26)} y={640} fontSize={56} fontWeight={900} fill={C.green} textAnchor="middle" opacity={win(f, l(5, 0.55), l(6, 0))}>×1</text>
        {f >= l(4) && f < l(5) && <circle cx={GX(12)} cy={700} r={26 + 8 * Math.sin(f / 5)} fill="none" stroke={PUR} strokeWidth={5} />}
      </Stage>
      <Say x={900} y={110} start={l(1, 0.1)} end={l(2, 0)} size={52}>distance shrinks, length grows</Say>
      <Say x={900} y={110} start={l(3, 0.1)} end={l(4, 0)} size={52} color={GRN}>the mirror image</Say>
      <Say x={900} y={110} start={l(4, 0.1)} end={l(5, 0)} size={52}>two mirror tilts, same length</Say>
      <Chip x={900} y={110} start={l(6, 0.1)} color={PUR} size={64}>11 → 2 chords</Chip>
      <Chip x={900} y={260} start={l(6, 0.55)} color={C.green} size={64}>26 → 1 chord</Chip>
    </>
  );
};

// ============================================================ sol1-count
const FAN = wholes(11, 25);
export const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const l2 = L(scene, 2, 0);
  const SX0 = 880;
  const CW = 38;
  const prog = ease(f, l1 + 10, l1 + 100 > l2 ? 100 : 100);
  const shown = (i: number) => (f >= l1 ? (prog * 15 > i ? 1 : 0) : 0);
  const cell = (n: number) => SX0 + (n - 1) * CW;
  return (
    <>
      <Stage>
        <Base />
        {FAN.map((v, i) => (
          <g key={v}>
            <Ch t={tiltFor(MAIN, v)} col={PUR} w={3} op={0.6 * shown(i)} />
            <Ch t={-tiltFor(MAIN, v)} col={GRN} w={3} op={0.6 * shown(i)} />
          </g>
        ))}
        <Ch t={90} col={INK} w={8} op={ease(f, l2 + 10, 10)} />
        <Ch t={0} col={INK} w={8} op={ease(f, l2 + 25, 10)} />
        {/* strip 1..25 */}
        <g opacity={ease(f, 4, 12)}>
          {range(25).map((i) => (
            <rect key={i} x={cell(i + 1) + 2} y={170} width={CW - 4} height={46} rx={6} fill={i < 10 ? '#eceef5' : C.violetSoft} stroke={i < 10 ? GREY : PUR} strokeWidth={2} />
          ))}
          {range(10).map((i) => (
            <g key={i} opacity={ease(f, L(scene, 0, 0.35) + i * 3, 8)}>
              <line x1={cell(i + 1) + 8} y1={176} x2={cell(i + 2) - 8} y2={210} stroke={RED} strokeWidth={5} strokeLinecap="round" />
              <line x1={cell(i + 1) + 8} y1={210} x2={cell(i + 2) - 8} y2={176} stroke={RED} strokeWidth={5} strokeLinecap="round" />
            </g>
          ))}
          <text x={cell(1) + CW / 2} y={262} fontSize={48} fontWeight={800} fill={INK} textAnchor="middle">1</text>
          <text x={cell(10) + CW / 2} y={140} fontSize={48} fontWeight={800} fill={INK} textAnchor="middle">10</text>
          <text x={cell(11) + CW / 2} y={262} fontSize={48} fontWeight={800} fill={INK} textAnchor="middle">11</text>
          <text x={cell(25) + CW / 2 - 8} y={262} fontSize={48} fontWeight={800} fill={INK} textAnchor="middle">25</text>
        </g>
        <g opacity={ease(f, L(scene, 0, 0.55), 10)}>
          <path d={`M ${cell(11) + 2} 296 v 14 h ${cell(26) - cell(11) - 4} v -14`} fill="none" stroke={PUR} strokeWidth={5} />
          <text x={(cell(11) + cell(26)) / 2} y={364} fontSize={48} fontWeight={800} fill={PUR} textAnchor="middle">11 to 25</text>
        </g>
      </Stage>
      <TexAt x={900} y={390} start={L(scene, 0, 0.7)} tex={'25-10=15\\text{ lengths}'} size={64} />
      <TexAt x={900} y={490} start={l1 + 6} tex={'15\\times2=30'} size={72} />
      <TexAt x={900} y={590} start={L(scene, 2, 0.25)} tex={'30+1+1'} size={80} />
      <TexAt x={900} y={590} start={L(scene, 2, 0.52)} tex={'\\phantom{30+1+1}=32'} size={80} />
      <Badge x={1220} y={768} start={L(scene, 2, 1)} text="E · 32" />
    </>
  );
};

// ============================================================ sol2
const T12 = 73.95;
const circPt = (deg: number, r: number): Pt => [r * Math.cos(rad(deg)), r * Math.sin(rad(deg))];
const inter = (a: Pt, b: Pt, c: Pt, d: Pt): Pt => {
  const x = (a[0] * b[1] - a[1] * b[0]) * (c[0] - d[0]) - (a[0] - b[0]) * (c[0] * d[1] - c[1] * d[0]);
  const y = (a[0] * b[1] - a[1] * b[0]) * (c[1] - d[1]) - (a[1] - b[1]) * (c[0] * d[1] - c[1] * d[0]);
  const den = (a[0] - b[0]) * (c[1] - d[1]) - (a[1] - b[1]) * (c[0] - d[0]);
  return [x / den, y / den];
};
const AnyCircle: React.FC<{ f: number; s: Scene2 }> = ({ f, s }) => {
  const r = 260;
  const A = circPt(150, r), B = circPt(-15, r), Cc = circPt(75, r), D = circPt(-110, r);
  const P = inter(A, B, Cc, D);
  const X = (p: Pt) => OX + p[0];
  const Y = (p: Pt) => OY - p[1];
  const ln = (p: Pt, q: Pt, col: string, w: number, op: number, dash?: string) => (
    <line x1={X(p)} y1={Y(p)} x2={X(q)} y2={Y(q)} stroke={col} strokeWidth={w} opacity={op} strokeLinecap="round" strokeDasharray={dash} />
  );
  const o = (i: number, x: number) => ease(f, L(s, i, x), 10);
  const tri = (a: Pt, b: Pt, c: Pt, fill: string, op: number) => <polygon points={[a, b, c].map((p) => `${X(p)},${Y(p)}`).join(' ')} fill={fill} opacity={op} />;
  // small arc at vertex V between directions to p and q
  const arc = (V: Pt, p: Pt, q: Pt, rr: number, col: string, op: number) => {
    const a1 = Math.atan2(-(p[1] - V[1]), p[0] - V[0]);
    const a2 = Math.atan2(-(q[1] - V[1]), q[0] - V[0]);
    const d = ((a2 - a1 + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;
    const sx0 = X(V) + rr * Math.cos(a1), sy0 = Y(V) + rr * Math.sin(a1);
    const ex = X(V) + rr * Math.cos(a1 + d), ey = Y(V) + rr * Math.sin(a1 + d);
    return <path d={`M ${sx0} ${sy0} A ${rr} ${rr} 0 0 ${d > 0 ? 1 : 0} ${ex} ${ey}`} fill="none" stroke={col} strokeWidth={5} opacity={op} />;
  };
  const oo = ease(f, L(s, 3, 0.0), 12);
  return (
    <g opacity={oo}>
      <circle cx={OX} cy={OY} r={r} fill="#fff" stroke={INK} strokeWidth={6} />
      {/* arc BC, seen by both A and D */}
      <path d={`M ${X(B)} ${Y(B)} A ${r} ${r} 0 0 0 ${X(Cc)} ${Y(Cc)}`} fill="none" stroke={PUR} strokeWidth={18} opacity={o(3, 0.5)} />
      {tri(P, A, Cc, 'rgba(123,97,255,0.18)', o(3, 0.35))}
      {tri(P, D, B, 'rgba(245,159,10,0.2)', o(3, 0.35))}
      {ln(A, B, PUR, 6, o(3, 0.05))}
      {ln(Cc, D, GRN, 6, o(3, 0.05))}
      {ln(A, Cc, GREY, 5, o(3, 0.25))}
      {ln(D, B, GREY, 5, o(3, 0.25))}
      {arc(A, P, Cc, 46, PUR, o(3, 0.5))}
      {arc(A, P, Cc, 62, PUR, o(3, 0.5))}
      {arc(D, P, B, 46, PUR, o(3, 0.5))}
      {arc(D, P, B, 62, PUR, o(3, 0.5))}
      {arc(P, A, Cc, 36, C.blue, o(3, 0.62))}
      {arc(P, D, B, 36, C.blue, o(3, 0.62))}
      <circle cx={X(P)} cy={Y(P)} r={9} fill={PUR} />
      <Lab x={X(P) + 20} y={Y(P) + 52} color={PUR} anchor="start">P</Lab>
      {[
        ['A', A, -34, 0],
        ['B', B, 34, 12],
        ['C', Cc, 0, -24],
        ['D', D, -22, 52],
      ].map(([n, p, dx, dy]) => (
        <Lab key={n as string} x={X(p as Pt) + (dx as number)} y={Y(p as Pt) + (dy as number) + 14} color={INK}>
          {n as string}
        </Lab>
      ))}
      <Lab x={OX + 190} y={OY + 300} size={44} color={GREY}>any circle</Lab>
    </g>
  );
};
type Scene2 = Parameters<typeof L>[0];

export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const l = (i: number, x = 0) => L(scene, i, x);
  const P: Pt = [12, 0];
  const inMain = f < l(3, 0) || f >= l(5, 0);
  const mainOp = f < l(3) ? 1 - ease(f, l(3), 10) : ease(f, l(5), 10);
  const c12 = chord(g, T12);
  const cF = chord(g, 0);
  const rows = [
    { t: 90, tex: '5+5=10', pr: '5\\times5=25' },
    { t: tiltFor(g, 10.25), tex: '4+6.25=10.25', pr: '4\\times6.25=25' },
    { t: tiltFor(g, 14.5), tex: '2+12.5=14.5', pr: '2\\times12.5=25' },
    { t: 0, tex: '1+25=26', pr: '1\\times25=25' },
  ];
  const ri = Math.min(3, Math.max(0, Math.floor((f - l(6, 0)) / ((l(7) - l(6)) / 5))));
  const t5 = rows[ri].t;
  const c5 = chord(g, t5);
  const flatNow = f >= l(1) && f < l(2) ? true : f >= l(5) && f < l(6);
  const noP = (f >= l(1) && f < l(3)) || (f >= l(5) && f < l(6));
  void noP;
  return (
    <>
      <Stage>
        <g opacity={mainOp}>
          <Base pLab={flatNow || (f >= l(6) && ri === 3) || (f >= l(8, 0.4) && f < l(9)) ? [775, 446] : undefined} />
          {/* L0 pose twelve */}
          {f < l(1) && (
            <>
              <Seg g={g} a={P} b={c12.a} col={ORANGE} w={9} />
              <Seg g={g} a={P} b={c12.b} col={PUR} w={9} />
            </>
          )}
          {/* L1: flat, 1 and 25 */}
          {f >= l(1) && f < l(2) && (
            <>
              <Seg g={g} a={P} b={cF.a} col={ORANGE} w={9} />
              <Seg g={g} a={P} b={cF.b} col={PUR} w={9} />
              <circle cx={sx(g, 12.5)} cy={OY} r={30} fill="none" stroke={RED} strokeWidth={5} opacity={ease(f, l(1, 0.2), 8)} />
              <line x1={sx(g, 12.5) + 20} y1={OY + 22} x2={885} y2={582} stroke={RED} strokeWidth={4} opacity={ease(f, l(1, 0.2), 8)} />
            </>
          )}
          {/* L5 */}
          {f >= l(5) && f < l(6) && (
            <>
              <Seg g={g} a={P} b={cF.a} col={ORANGE} w={9} />
              <Seg g={g} a={P} b={cF.b} col={PUR} w={9} />
            </>
          )}
          {f >= l(2) && f < l(3) && (
            <>
              <Seg g={g} a={P} b={c12.a} col={ORANGE} w={9} />
              <Seg g={g} a={P} b={c12.b} col={PUR} w={9} />
            </>
          )}
          {/* L6 table poses */}
          {f >= l(6) && f < l(7) && (
            <>
              <Seg g={g} a={P} b={c5.a} col={ORANGE} w={9} />
              <Seg g={g} a={P} b={c5.b} col={PUR} w={9} />
            </>
          )}
          {/* L7 twins */}
          {f >= l(7) && f < l(8) && (
            <>
              <Seg g={g} a={P} b={c12.a} col={ORANGE} w={9} />
              <Seg g={g} a={P} b={c12.b} col={PUR} w={9} />
              <Seg g={g} a={P} b={chord(g, -T12).a} col={ORANGE} w={9} op={ease(f, l(7, 0.35), 10)} />
              <Seg g={g} a={P} b={chord(g, -T12).b} col={GRN} w={9} op={ease(f, l(7, 0.35), 10)} />
            </>
          )}
          {/* L8 upright and flat */}
          {f >= l(8) && f < l(9) && (
            <>
              <Ch t={90} col={INK} w={9} />
              <Ch t={0} col={INK} w={9} op={ease(f, l(8, 0.45), 10)} />
              <Lab x={690} y={420} op={ease(f, l(8, 0.05), 8)}>5</Lab>
              <Lab x={690} y={566} op={ease(f, l(8, 0.1), 8)}>5</Lab>
            </>
          )}
          {/* L9 & L10: all chords */}
          {f >= l(9) && f < l(10) && (
            <>
              {FAN.map((v) => (
                <g key={v}>
                  <Ch t={tiltFor(g, v)} col={PUR} w={3} op={0.6 * ease(f, l(9, 0.0) + (v - 11) * 2, 6)} />
                  <Ch t={-tiltFor(g, v)} col={GRN} w={3} op={0.6 * ease(f, l(9, 0.0) + (v - 11) * 2, 6)} />
                </g>
              ))}
              <Ch t={90} col={INK} w={8} />
              <Ch t={0} col={INK} w={8} />
            </>
          )}
          {f >= l(10) && (
            <>
              <Ch t={T12} col={PUR} w={7} />
              <Ch t={-T12} col={GRN} w={7} />
            </>
          )}
        </g>
        {f >= l(3) && f < l(5, 0.15) && <AnyCircle f={f} s={scene} />}
        {inMain && f >= l(5) && f < l(6) && null}
      </Stage>
      <Say x={900} y={110} start={l(0, 0.15)} end={l(1)} size={50} color={ORANGE}>short piece</Say>
      <Say x={900} y={190} start={l(0, 0.3)} end={l(1)} size={50} color={PUR}>long piece</Say>
      <TexAt x={900} y={500} start={l(1, 0.25)} end={l(2)} tex={'13-12=1'} size={64} />
      <TexAt x={420} y={595} start={l(1, 0.55)} end={l(2)} tex={'13+12=25'} size={64} center w={500} />
      <Say x={900} y={110} start={l(2, 0.1)} end={l(3)} size={56} w={980}>piece × piece = same number</Say>
      <Say x={900} y={110} start={l(3, 0.5)} end={l(5)} size={52} color={PUR} w={980}>same arc BC → same angle</Say>
      <TexAt x={900} y={220} start={l(4, 0.1)} end={l(5)} tex={'\\dfrac{PA}{PD}=\\dfrac{PC}{PB}'} size={72} />
      <TexAt x={900} y={440} start={l(4, 0.5)} end={l(5)} tex={'PA\\times PB=PC\\times PD'} size={66} />
      <TexAt x={900} y={130} start={l(5, 0.05)} end={l(6)} tex={'1\\times25=25'} size={80} />
      <TexAt x={900} y={280} start={l(5, 0.5)} end={l(6)} tex={`\\textcolor{${ORANGE}}{\\text{short piece}}\\times\\textcolor{${PUR}}{\\text{long piece}}=25`} size={60} />
      {rows.map((r, i) => (
        <div key={i}>
          <TexAt x={880} y={110 + i * 88} start={l(6, 0.04 + i * 0.16)} end={l(7)} tex={r.pr + '\\;\\to\\;' + r.tex} size={50} w={990} />
        </div>
      ))}
      <Say x={900} y={490} start={l(6, 0.76)} end={l(7)} size={44} color={GREY} w={980}>bigger gap → bigger total</Say>
      <Say x={900} y={110} start={l(7, 0.1)} end={l(8)} size={52} w={980}>short piece up or down: same length</Say>
      <Say x={900} y={110} start={l(8, 0.05)} end={l(9)} size={52}>upright: 5 and 5</Say>
      <Say x={900} y={200} start={l(8, 0.5)} end={l(9)} size={52}>flat: 1 and 25</Say>
      <TexAt x={900} y={150} start={l(9, 0.25)} end={l(10)} tex={'2\\times15+2=32'} size={84} />
      <Say x={1660} y={160} start={l(9, 0.45)} end={l(10)} size={80} color={C.green}>✓</Say>
      <Card x={900} y={110} w={960} start={l(10, 0.05)} border={PUR}>
        <div style={{ fontSize: 46, fontWeight: 800 }}>
          <span style={{ color: PUR }}>Turn the chord</span> → see every length once, and its mirror
        </div>
      </Card>
      <Card x={900} y={380} w={960} start={l(10, 0.4)} border={ORANGE}>
        <div style={{ fontSize: 46, fontWeight: 800 }}>
          <span style={{ color: ORANGE }}>Two pieces</span> → you know both pieces of one chord
        </div>
      </Card>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, x = 0) => L(scene, i, x);
  const flash = win(f, l(1, 0.05), l(1, 0.95));
  const redPulse = 0.5 + 0.5 * Math.sin(f / 4);
  const card = (i: number, label: string, children: React.ReactNode) => (
    <Card x={900} y={110} w={960} start={l(i)} end={i < 4 ? l(i + 1) : undefined} border={RED}>
      <div style={{ display: 'inline-block', background: RED, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: 44, fontWeight: 900, marginBottom: 14 }}>{label}</div>
      <div>{children}</div>
    </Card>
  );
  const T = (tex: string, size = 54) => <div style={{ whiteSpace: 'nowrap', marginTop: 6 }}><Tex tex={tex} size={size} /></div>;
  return (
    <>
      <Stage>
        <Base />
        <Ch t={T12} col={PUR} w={7 + 4 * flash} glow={flash > 0.5} />
        <Ch t={-T12} col={GRN} w={7 + 4 * flash} glow={flash > 0.5} />
        {f >= l(4) && (
          <>
            <Ch t={90} col={RED} w={8} op={ease(f, l(4, 0.5), 8) * (0.5 + 0.5 * redPulse)} />
            <Ch t={0} col={RED} w={8} op={ease(f, l(4, 0.5), 8) * (0.5 + 0.5 * redPulse)} />
          </>
        )}
      </Stage>
      {card(0, 'Choice C', <>{T('10,\\,11,\\,\\ldots,\\,26')}{T('26-10+1=17\\text{ lengths}')}</>)}
      {card(2, 'Choice A', <>{T('11,\\,\\ldots,\\,25\\text{ once each}')}{T('=15')}</>)}
      {card(3, 'Choice B', <>{T('11,\\,\\ldots,\\,26\\text{ once each}')}{T('=16')}<div style={{ marginTop: 6, fontSize: 48, fontWeight: 800 }}><span style={{ color: RED, textDecoration: 'line-through' }}>10</span> left out</div></>)}
      {card(4, 'Choice D', <>{T('15\\times2=30')}</>)}
      <Say x={900} y={600} start={l(1, 0.1)} end={l(2)} size={64} color={RED}>one length, two chords</Say>
      <Say x={900} y={400} start={l(4, 0.55)} size={64} color={RED}>+ 2 missing</Say>
    </>
  );
};

// ============================================================ variant
const VCARD = (r: number) => <span key={r} />;
void VCARD;
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = VAR;
  const mid: Pt = [-2.12, 2.12];
  return (
    <>
      <Stage>
        <Base g={g} />
        <Ch g={g} t={30} w={8} />
        <Seg g={g} a={[0, 0]} b={[-4.24, 4.24]} col={GREY} w={5} />
        <Seg g={g} a={[0, 0]} b={[4, 0]} col={GREY} w={5} dash="10 8" />
        <Lab x={sx(g, mid[0]) - 30} y={sy(g, mid[1]) - 12}>6</Lab>
        <Lab x={sx(g, 2)} y={OY + 56}>4</Lab>
      </Stage>
      <QCard x={880} y={110} w={980} r={6} p={4} markAt={L(scene, 1, 0.3)} extra={
        <div style={{ marginTop: 14, opacity: ease(f, L(scene, 1, 0.55), 10), color: C.amber }}>
          ⚠ <span style={{ color: INK }}>Careful with the shortest one!</span>
        </div>
      } />
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Base g={VAR} />
      <Ch g={VAR} t={30} w={8} />
    </Stage>
    <QCard x={880} y={100} w={980} size={40} r={6} p={4} />
    <Countdown scene={scene} seconds={5} x={1380} y={600} tick={TICK} />
  </>
);

// ============================================================ variant-sol
export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = VAR;
  const l = (i: number, x = 0) => L(scene, i, x);
  const VX = (v: number) => 900 + ((v - 8.94) / (12 - 8.94)) * 940;
  const P: Pt = [4, 0];
  const top: Pt = [4, Math.sqrt(20)];
  const lens = [9, 10, 11];
  const upright = f >= l(1) && f < l(3);
  const gOn = ease(f, l(3, 0.45), 10);
  const mk = f < l(3, 0.5) ? 8.94 : pw(f, [l(4), l(4, 0.9)], [8.94, 12]);
  return (
    <>
      <Stage>
        <Base g={g} pLab={f < l(1) ? [sx(g, 4) + 24, OY - 24] : f >= l(5) ? [798, 496] : f >= l(4) ? [706, 497] : undefined} />
        {f < l(1) && <Ch g={g} t={0} w={8} grow={ease(f, 4, 30)} />}
        {f < l(1) && <Seg g={g} a={[0, 0]} b={[6, 0]} col={ORANGE} w={12} op={0.7 * win(f, 20, l(1))} />}
        {upright && (
          <>
            <Ch g={g} t={90} w={8} />
            <Poly g={g} pts={[[0, 0], P, top]} fill={C.violetSoft} op={ease(f, l(1, 0.1), 10) * (1 - ease(f, l(3, 0.6), 10))} />
            <Seg g={g} a={[0, 0]} b={top} col={GREY} w={6} op={ease(f, l(1, 0.1), 10)} />
            <Seg g={g} a={[0, 0]} b={P} col={GREY} w={6} op={ease(f, l(1, 0.1), 10)} />
            <RightMark g={g} t={90} op={ease(f, l(1, 0.1), 10)} />
            <Lab x={sx(g, 2)} y={OY + 56} op={ease(f, l(1, 0.15), 8)}>4</Lab>
            <Lab x={sx(g, 2) - 24} y={sy(g, 2.2) - 28} op={ease(f, l(1, 0.15), 8)}>6</Lab>
            <Lab x={sx(g, 4) + 16} y={sy(g, 2.2)} size={44} anchor="start" op={ease(f, l(1, 0.15), 8)}>½ chord</Lab>
          </>
        )}
        {f >= l(3, 0.5) && f < l(4) && <Ch g={g} t={90} w={8} col={RED} op={0.6} />}
        {f >= l(4) && (
          <>
            {lens.map((v, i) => (
              <g key={v}>
                <Ch g={g} t={tiltFor(g, v)} col={PUR} w={6} op={ease(f, l(4, 0.05 + i * 0.22), 8) * (f < l(5) ? 1 : 0.5)} />
                <Ch g={g} t={-tiltFor(g, v)} col={GRN} w={6} op={ease(f, l(4, 0.1 + i * 0.22), 8) * (f < l(5) ? 1 : 0.5)} />
              </g>
            ))}
            {f >= l(5) && <Ch g={g} t={0} col={INK} w={9} glow op={ease(f, l(5, 0.05), 8)} />}
          </>
        )}
        {f >= l(3, 0.55) && f < l(3, 0.9) + 0 && null}
        {gOn > 0.01 && (
          <>
            <Gauge lo={8.94} hi={12} ticks={[9, 10, 11, 12]} labels={[9, 10, 11, 12].map((v) => ({ v, row: 0 }))} m={mk} op={gOn} y={720} />
            <g opacity={gOn}>
              <line x1={VX(8.94) - 22} y1={720 - 22} x2={VX(8.94) + 22} y2={720 + 22} stroke={RED} strokeWidth={8} strokeLinecap="round" />
              <line x1={VX(8.94) - 22} y1={720 + 22} x2={VX(8.94) + 22} y2={720 - 22} stroke={RED} strokeWidth={8} strokeLinecap="round" />
            </g>
          </>
        )}
      </Stage>
      <TexAt x={900} y={120} start={l(0, 0.45)} end={l(1)} tex={'6+6=12'} size={80} />
      <TexAt x={900} y={120} start={l(1, 0.45)} end={l(2)} tex={'(\\tfrac12\\text{ chord})^2=36-16=20'} size={56} w={980} />
      <TexAt x={900} y={120} start={l(2, 0.35)} end={l(3)} tex={'\\text{chord}^2=2^2\\times20=4\\times20=80'} size={54} w={980} />
      <TexAt x={900} y={110} start={l(3, 0.08)} end={l(4)} tex={'9^2=81>80'} size={72} />
      <TexAt x={900} y={250} start={l(3, 0.3)} end={l(4)} tex={'\\text{shortest}=\\sqrt{80}\\approx8.94'} size={64} w={980} />
      <TexAt x={900} y={120} start={l(4, 0.55)} end={l(5)} tex={'3\\times2=6'} size={80} />
      <TexAt x={900} y={120} start={l(5, 0.3)} tex={'6+1'} size={84} />
      <TexAt x={900} y={120} start={l(5, 0.62)} tex={'\\phantom{6+1}=7'} size={84} />
      <Answer x={1620} y={400} value="7" start={l(5, 1)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, x = 0) => L(scene, i, x);
  const t = pw(f, [0, l(0, 0.97), l(1)], [90, 0, 0]);
  const m = lenAt(MAIN, t);
  const flash = (v: number) => Math.max(0, 1 - Math.abs(m - v) * 1.2) * ease(f, 4, 6);
  return (
    <>
      <Stage>
        <Base pLab={t < 8 ? [775, 446] : undefined} />
        {f >= l(0, 0.6) && <Ch t={-t} col={GRN} w={6} op={0.8} />}
        <Ch t={t} w={8} />
        <Gauge lo={10} hi={26} ticks={TICKS10} labels={GLAB10} m={m} flash={flash} />
        <g opacity={win(f, l(0, 0.35))}>
          <path d={`M ${GX(11) - 6} 640 v -22 h ${GX(25) - GX(11) + 12} v 22`} fill="none" stroke={PUR} strokeWidth={6} />
          <text x={(GX(11) + GX(25)) / 2} y={590} fontSize={64} fontWeight={900} fill={PUR} textAnchor="middle">×2</text>
        </g>
        <text x={GX(10)} y={640} fontSize={56} fontWeight={900} fill={C.green} textAnchor="middle" opacity={win(f, l(1, 0.1))}>×1</text>
        <text x={GX(26)} y={640} fontSize={56} fontWeight={900} fill={C.green} textAnchor="middle" opacity={win(f, l(1, 0.2))}>×1</text>
      </Stage>
      <Chip x={900} y={120} start={l(1, 0.35)} color={C.amber} size={52}>only if they're whole</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

// ============================================================ registry
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-long': SolLong,
  'sol1-short': SolShort,
  'sol1-turn': SolTurn,
  'sol1-count': SolCount,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

/** Thumb: the circle, a big P near the right rim and five thick chords through it. No numbers, no answer. */
export const Thumb: React.FC = () => {
  const K = 22;
  const cx = 320;
  const cy = 320;
  const X = (x: number) => cx + K * x;
  const Y = (y: number) => cy - K * y;
  const defs: [number, string][] = [[50, '#b9aaff'], [-50, '#b9aaff'], [20, '#b9aaff'], [0, '#b9aaff'], [90, PUR]];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Count</span>, <span key="b" style={{ whiteSpace: 'nowrap' }}>Them <span style={{ color: RED }}>All!</span></span>]}>
      <svg width={640} height={640} viewBox="0 0 640 640">
        <circle cx={cx} cy={cy} r={13 * K} fill="#fff" stroke={INK} strokeWidth={12} />
        {defs.map(([t, col]) => {
          const c = chord(MAIN, t);
          return <line key={t} x1={X(c.a[0])} y1={Y(c.a[1])} x2={X(c.b[0])} y2={Y(c.b[1])} stroke={col} strokeWidth={13} strokeLinecap="round" />;
        })}
        <circle cx={X(12)} cy={cy} r={22} fill={PUR} stroke="#fff" strokeWidth={6} />
      </svg>
    </ThumbFrame>
  );
};
