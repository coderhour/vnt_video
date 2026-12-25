import React from 'react';
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Check, Mark } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-center-to-hypotenuse-midpoint';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // triangle
const VIO = C.violet; // circle, r
const ORG = '#f59e0b'; // d
const BLU = C.blue; // segment IM
const RED = C.red;
const OK = C.green;
const MUT = C.muted;
const RX = 1030; // right panel x

// ---------- generic helpers ----------
const fade = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: fade(f, from, to) }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: fade(f, start, end), textAlign: center ? 'center' : 'left' }}>{children}</div>
  );
};

type Stages = [number, string][];
const E: React.FC<{ x: number; y: number; start?: number; end?: number; tex?: string; stages?: Stages; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, stages, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  const s0 = start ?? (stages ? stages[0][0] : 0);
  if (f < s0 || f >= end) return null;
  let cur = tex ?? '';
  if (stages) for (const [st, t] of stages) if (f >= st) cur = t;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, s0, 12)) * 16}px)`, opacity: fade(f, s0, end) }}>
      <Tex tex={cur} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, soft = false, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: fade(f, start, end), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; width?: number }> = ({ x, y, w, h, start, end = INF, color = VIO, fill = '#fff', width = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `${width}px solid ${color}`, borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: fade(f, start, end) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; r: number; start: number; size: number; children: React.ReactNode }> = ({ x, y, r, start, size, children }) => {
  const f = useCurrentFrame();
  const s = f >= start ? pop(f, start) : 0;
  return (
    <>
      <Chime start={start} />
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
          {children}
        </div>
      )}
    </>
  );
};

/** Boxed equation row. */
const RB: React.FC<{ y: number; start: number; end?: number; tex: string; w?: number; size?: number; color?: string }> = ({ y, start, end = INF, tex, w = 560, size = 68, color = VIO }) => (
  <>
    <Box x={RX - 24} y={y - 12} w={w} h={size + 40} start={start} end={end} color={color} fill="#fff" />
    <E x={RX} y={y} tex={tex} start={start} end={end} size={size} />
  </>
);

// ---------- maths-plane figure helpers (y up) ----------
type V = { s: number; ox: number; oy: number };
type P = [number, number];
const X = (v: V, x: number) => v.ox + v.s * x;
const Y = (v: V, y: number) => v.oy - v.s * y;
const lv = (a: V, b: V, p: number): V => ({ s: a.s + (b.s - a.s) * p, ox: a.ox + (b.ox - a.ox) * p, oy: a.oy + (b.oy - a.oy) * p });
const cam = (f: number, base: V, list: [number, V, number][]) => {
  let c = base;
  for (const [st, t, d] of list) c = lv(c, t, ease(f, st, d));
  return c;
};

const MAIN: V = { s: 19, ox: 190, oy: 735 };
const ZOOM: V = { s: 45, ox: -150, oy: 1110 };
const SOLVE: V = { s: 15, ox: 120, oy: 640 };
const SMALL: V = { s: 12, ox: 110, oy: 640 };
const QV: V = { s: 19, ox: 120, oy: 760 };

const PC: P = [0, 0], PA: P = [40, 0], PB: P = [0, 30], PI: P = [10, 10], PM: P = [20, 15], PT: P = [16, 18], PD: P = [10, 0], PE: P = [0, 10];

const Fig: React.FC<{ svg: React.ReactNode; html?: React.ReactNode; w?: number }> = ({ svg, html, w = 1000 }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, clipPath: `inset(95px ${1920 - w}px 215px 0)` }}>
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{svg}</svg>
    {html}
  </div>
);

const Seg: React.FC<{ v: V; a: P; b: P; start?: number; end?: number; color?: string; w?: number; dash?: string; dur?: number; op?: number }> = ({ v, a, b, start = -30, end = INF, color = GRN, w = 6, dash, dur = 14, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  const x1 = X(v, a[0]), y1 = Y(v, a[1]);
  return <line x1={x1} y1={y1} x2={x1 + (X(v, b[0]) - x1) * p} y2={y1 + (Y(v, b[1]) - y1) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={fade(f, start, end) * op} />;
};

const Poly: React.FC<{ v: V; pts: P[]; start?: number; end?: number; fill?: string; stroke?: string; w?: number }> = ({ v, pts, start = -30, end = INF, fill = 'none', stroke = 'none', w = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <polygon points={pts.map((p) => `${X(v, p[0])},${Y(v, p[1])}`).join(' ')} fill={fill} stroke={stroke} strokeWidth={w} strokeLinejoin="round" opacity={fade(f, start, end)} />;
};

const Cir: React.FC<{ v: V; c: P; r: number; start?: number; end?: number; color?: string; fill?: string; w?: number }> = ({ v, c, r, start = -30, end = INF, color = VIO, fill = 'none', w = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={X(v, c[0])} cy={Y(v, c[1])} r={r * v.s} fill={fill} stroke={color} strokeWidth={w} opacity={fade(f, start, end)} />;
};

const Dt: React.FC<{ v: V; p: P; start?: number; end?: number; color?: string; r?: number; beat?: number }> = ({ v, p, start = -30, end = INF, color = VIO, r = 11, beat = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={X(v, p[0])} cy={Y(v, p[1])} r={r * pop(f, start) * (1 + 0.5 * beat)} fill={color} stroke="#fff" strokeWidth={4} opacity={fade(f, start, end)} />;
};

/** Right-angle mark at p between math directions d1 and d2. */
const Ra: React.FC<{ v: V; p: P; d1: P; d2: P; start?: number; end?: number; size?: number; color?: string }> = ({ v, p, d1, d2, start = -30, end = INF, size = 22, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const u = (d: P): P => { const l = Math.hypot(d[0], d[1]); return [d[0] / l, -d[1] / l]; };
  const a = u(d1), b = u(d2), x = X(v, p[0]), y = Y(v, p[1]);
  const pts = `${x + a[0] * size},${y + a[1] * size} ${x + (a[0] + b[0]) * size},${y + (a[1] + b[1]) * size} ${x + b[0] * size},${y + b[1] * size}`;
  return <polyline points={pts} fill="none" stroke={color} strokeWidth={4} opacity={fade(f, start, end)} />;
};

/** HTML tag at a maths point (or a screen point) plus a pixel offset. */
const Tg: React.FC<{ v?: V; p?: P; at?: [number, number]; dx?: number; dy?: number; start: number; end?: number; color?: string; size?: number; rot?: number; bg?: boolean; children: React.ReactNode }> = ({ v = MAIN, p, at: sc, dx = 0, dy = 0, start, end = INF, color = C.ink, size = 52, rot = 0, bg = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x = (sc ? sc[0] : X(v, p![0])) + dx, y = (sc ? sc[1] : Y(v, p![1])) + dy;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${0.85 + 0.15 * ease(f, start, 10)})`, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, lineHeight: 1, color, opacity: fade(f, start, end), background: bg ? 'rgba(246,247,251,0.92)' : undefined, borderRadius: 14, padding: bg ? '4px 10px' : 0 }}>
      {children}
    </div>
  );
};

/** Dimension bracket geometry: a bracket from a to b pushed `off` px along the screen normal (side = ±1). */
const dimg = (v: V, a: P, b: P, off: number, side: number) => {
  const ax = X(v, a[0]), ay = Y(v, a[1]), bx = X(v, b[0]), by = Y(v, b[1]);
  const l = Math.hypot(bx - ax, by - ay);
  const n: [number, number] = [((by - ay) / l) * side, (-(bx - ax) / l) * side];
  const p1: [number, number] = [ax + n[0] * off, ay + n[1] * off], p2: [number, number] = [bx + n[0] * off, by + n[1] * off];
  const lab = (d: number): [number, number] => [(p1[0] + p2[0]) / 2 + n[0] * d, (p1[1] + p2[1]) / 2 + n[1] * d];
  return { p1, p2, n, lab, len: l };
};
const DimLine: React.FC<{ g: ReturnType<typeof dimg>; start: number; end?: number; color?: string; w?: number }> = ({ g, start, end = INF, color = MUT, w = 5 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const [x1, y1] = g.p1, [x2, y2] = g.p2, t = 12;
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  return (
    <g stroke={color} strokeWidth={w} strokeLinecap="round" opacity={fade(f, start, end)}>
      <line x1={x1} y1={y1} x2={ex} y2={ey} />
      <line x1={x1 - g.n[0] * t} y1={y1 - g.n[1] * t} x2={x1 + g.n[0] * t} y2={y1 + g.n[1] * t} />
      {p > 0.9 && <line x1={x2 - g.n[0] * t} y1={y2 - g.n[1] * t} x2={x2 + g.n[0] * t} y2={y2 + g.n[1] * t} />}
    </g>
  );
};

const TexTg: React.FC<{ tex: string; size?: number; color?: string }> = ({ tex, size = 52, color = C.ink }) => <Tex tex={tex} size={size} color={color} />;

// ---------- the shared figure pieces ----------
const Tri: React.FC<{ v: V; start?: number; fill?: string }> = ({ v, start = -30, fill = 'rgba(12,194,129,0.08)' }) => (
  <>
    <Poly v={v} pts={[PC, PA, PB]} fill={fill} stroke={GRN} start={start} />
    <Ra v={v} p={PC} d1={[1, 0]} d2={[0, 1]} start={start} />
  </>
);
const Circ10: React.FC<{ v: V; start?: number }> = ({ v, start = -30 }) => <Cir v={v} c={PI} r={10} start={start} />;

const IM: React.FC<{ v: V; start?: number; beat?: number; color?: string }> = ({ v, start = -30, beat = 0, color = BLU }) => (
  <>
    <Seg v={v} a={PI} b={PM} start={start} color={color} w={beat > 0 ? 9 : 6} />
    <Dt v={v} p={PI} start={start} color={VIO} beat={beat} />
    <Dt v={v} p={PM} start={start} color={ORG} beat={beat} />
  </>
);

/** Fold-over of the two leg pieces onto the hypotenuse (a mirror about A-I and B-I). */
const Fold: React.FC<{ v: V; start: number; showTags?: boolean }> = ({ v, start }) => {
  const f = useCurrentFrame();
  const pa = ease(f, start + 12, 36), pb = ease(f, start + 70, 36);
  const thA = Math.PI + (Math.atan2(18, -24) + 2 * Math.PI - Math.PI) * 0 + (Math.atan2(18, -24) - Math.PI) * pa;
  const thB = -Math.PI / 2 + (Math.atan2(-12, 16) + Math.PI / 2) * pb;
  const ea: P = [PA[0] + 30 * Math.cos(thA), PA[1] + 30 * Math.sin(thA)];
  const eb: P = [PB[0] + 20 * Math.cos(thB), PB[1] + 20 * Math.sin(thB)];
  return (
    <>
      <Seg v={v} a={PA} b={PI} start={start} color={MUT} w={4} dash="12 10" />
      <Seg v={v} a={PB} b={PI} start={start + 58} color={MUT} w={4} dash="12 10" />
      <Seg v={v} a={PD} b={PA} start={start} color={ORG} w={9} />
      <Seg v={v} a={PE} b={PB} start={start + 58} color={ORG} w={9} />
      {f >= start + 12 && <line x1={X(v, PA[0])} y1={Y(v, PA[1])} x2={X(v, ea[0])} y2={Y(v, ea[1])} stroke={ORG} strokeWidth={9} strokeLinecap="round" opacity={0.85} />}
      {f >= start + 70 && <line x1={X(v, PB[0])} y1={Y(v, PB[1])} x2={X(v, eb[0])} y2={Y(v, eb[1])} stroke={ORG} strokeWidth={9} strokeLinecap="round" opacity={0.85} />}
    </>
  );
};

// ---------- cards ----------
const CH = ['300', '480', '500', '600', '1200'];
const Card: React.FC<{ x?: number; y?: number; w?: number; h?: number }> = ({ x = 60, y = 120, w = 1800, h = 720 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 8) }} />;
};
const ChoicesWrap: React.FC<{ x: number; y: number; w: number; show: (i: number) => number; size?: number }> = ({ x, y, w, show, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 18 }}>
      {CH.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, show(i), 10), background: C.bg, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>
          <span style={{ color: MUT, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}
        </div>
      ))}
    </div>
  );
};

// ---------- intro ----------
const VS: V = { s: 17, ox: 80, oy: 780 };
const VCH: V = { s: 17, ox: 1040, oy: 780 };
const SK_A: P = [48, 0], SK_B: P = [0, 14];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const bump = (t0: number) => interpolate(f, [S(1, t0), S(1, t0 + 0.08), S(1, t0 + 0.25)], [0, 1, 0], clamp);
  return (
    <>
      <Fig w={1920} svg={
        <>
          <Poly v={VS} pts={[PC, SK_A, SK_B]} fill="rgba(12,194,129,0.08)" stroke={GRN} />
          <Ra v={VS} p={PC} d1={[1, 0]} d2={[0, 1]} />
          <Cir v={VS} c={[6, 6]} r={6} />
          <Poly v={VCH} pts={[PC, PA, PB]} fill="rgba(12,194,129,0.08)" stroke={GRN} />
          <Ra v={VCH} p={PC} d1={[1, 0]} d2={[0, 1]} />
          <Cir v={VCH} c={PI} r={10} />
          <Dt v={VS} p={[6, 6]} start={S(1, 0.1)} color={VIO} r={13} beat={bump(0.1)} />
          <Dt v={VS} p={[24, 7]} start={S(1, 0.2)} color={ORG} r={13} beat={bump(0.2)} />
          <Dt v={VCH} p={PI} start={S(1, 0.1)} color={VIO} r={13} beat={bump(0.1)} />
          <Dt v={VCH} p={PM} start={S(1, 0.2)} color={ORG} r={13} beat={bump(0.2)} />
        </>
      } html={
        <>
          <Tg v={VS} p={[24, 7]} dx={22} dy={-50} start={-20}>50</Tg>
          <Tg v={VCH} p={PM} dx={55} dy={-45} start={-20}>50</Tg>
          <Tg at={[488, 440]} start={-20} color={GRN} size={60}>skinny</Tg>
          <Tg at={[1380, 190]} start={-20} color={GRN} size={60}>chunky</Tg>
          <Tg at={[968, 470]} start={S(1, 0.4)} color={VIO} size={130}>?</Tg>
        </>
      } />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const pulse = interpolate(f, [0, 12, 30], [1, 1.4, 1], clamp);
  const beat = interpolate(f, [S(1, 0.1), S(1, 0.18), S(1, 0.4)], [0, 1, 0], clamp);
  return (
    <>
      <Fig svg={
        <>
          <Tri v={QV} />
          <Circ10 v={QV} />
          <IM v={QV} beat={beat} />
        </>
      } html={
        <>
          <div style={{ position: 'absolute', left: X(QV, 20) + 55, top: Y(QV, 15) - 48, transform: `translate(-50%,-50%) scale(${pulse})`, fontSize: 56, fontWeight: 900 }}>50</div>
          <Tg v={QV} p={[16, 9.2]} start={-20} color={BLU} size={52}><TexTg tex={T`5\sqrt5`} size={56} color={BLU} /></Tg>
        </>
      } />
      <Card x={980} y={120} w={900} h={640} />
      <div style={{ position: 'absolute', left: 1020, top: 150, width: 820, fontSize: 46, fontWeight: 800, lineHeight: 1.3 }}>
        <div>A right triangle has <Mark on={S(0, 0.7)}>hypotenuse 50</Mark>.</div>
        <div style={{ marginTop: 14 }}>The center of its inscribed circle is <Mark on={S(1, 0.75)}><Tex tex={T`5\sqrt5`} size={50} /></Mark> from the midpoint of the hypotenuse.</div>
        <div style={{ marginTop: 14 }}>What is the <Mark on={S(2, 0.3)}>area</Mark> of the triangle?</div>
      </div>
      <ChoicesWrap x={1020} y={540} w={830} show={() => -20} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const g = dimg(MAIN, PA, PM, 30, -1), h = dimg(MAIN, PM, PB, 30, -1);
  const glow = interpolate(f, [S(1, 0.0), S(1, 0.2), S(1, 0.5)], [0, 1, 0.55], clamp);
  return (
    <>
      <Fig svg={
        <>
          <Tri v={MAIN} />
          <Circ10 v={MAIN} />
          <Seg v={MAIN} a={PA} b={PB} start={S(1, 0.0)} color={ORG} w={14} op={0.45 * glow} />
          <IM v={MAIN} />
          {[PD, PE, PT].map((p, i) => <Dt key={i} v={MAIN} p={p} start={S(0, 0.15 + 0.2 * i)} color={RED} r={11} />)}
          <DimLine g={g} start={S(1, 0.45)} color={ORG} />
          <DimLine g={h} start={S(1, 0.6)} color={ORG} />
        </>
      } html={
        <>
          <Tg at={g.lab(46)} start={S(1, 0.6)} color={ORG}>25</Tg>
          <Tg at={h.lab(46)} start={S(1, 0.75)} color={ORG}>25</Tg>
        </>
      } />
      <Chip x={RX + 40} y={190} start={S(2, 0.1)} color={VIO} soft size={60}>legs  ?  ?</Chip>
      <Chip x={RX + 40} y={330} start={S(2, 0.45)} color={VIO} soft size={60}>radius  ?</Chip>
      <Chip x={RX + 40} y={480} start={S(2, 0.8)} color={GRN} size={64}>goal: area</Chip>
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Card w={1180} />
    <Label x={650} y={160} start={-30} size={52} center>Right triangle, hypotenuse 50</Label>
    <Label x={650} y={240} start={-30} size={48} center w={1080}>center of the inscribed circle to the</Label>
    <Label x={650} y={300} start={-30} size={48} center w={1080}>hypotenuse's midpoint:</Label>
    <E x={650} y={370} tex={T`5\sqrt5`} start={-30} size={84} center />
    <Label x={650} y={500} start={-30} size={64} color={GRN} center>Area = ?</Label>
    <div style={{ position: 'absolute', left: 650, top: 620, transform: 'translateX(-50%)', display: 'flex', gap: 14 }}>
      {CH.map((c, i) => (
        <div key={i} style={{ background: C.bg, borderRadius: 18, padding: '6px 22px', fontSize: 46, fontWeight: 900 }}><span style={{ color: MUT, fontSize: 30, marginRight: 8 }}>{'ABCDE'[i]}</span>{c}</div>
      ))}
    </div>
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Sol1Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const v = cam(f, MAIN, [[S(2, 0.05), ZOOM, 26]]);
  const zoomed = ease(f, S(2, 0.05), 26);
  const beat = interpolate(f, [S(3, 0.0), S(3, 0.08), S(3, 0.2)], [0, 1, 0], clamp);
  return (
    <>
      <Fig svg={
        <>
          <Poly v={v} pts={[PI, PT, PM]} fill="rgba(123,97,255,0.12)" start={S(2, 0.1)} />
          <Tri v={v} fill={`rgba(12,194,129,${0.08 * (1 - zoomed)})`} />
          <Circ10 v={v} />
          <IM v={v} beat={beat} />
          <Seg v={v} a={PI} b={PT} start={S(1, 0.35)} color={VIO} w={7} />
          <Dt v={v} p={PT} start={S(1, 0.15)} color={RED} r={11} />
          <Ra v={v} p={PT} d1={[-6, -8]} d2={[4, -3]} start={S(1, 0.55)} size={18 + 10 * zoomed} />
          <Seg v={v} a={PT} b={PM} start={S(2, 0.3)} color={ORG} w={8} />
        </>
      } html={
        <>
          <Tg v={v} p={PI} dx={-34} dy={-30} start={S(0, 0.3)} color={VIO}>I</Tg>
          <Tg v={v} p={PM} dx={32} dy={-36} start={S(0, 0.7)} color={ORG}>M</Tg>
          <Tg v={v} p={PT} dx={-6} dy={-36} start={S(1, 0.2)} color={RED}>T</Tg>
          <Tg v={v} p={[13, 14]} dx={0} dy={0} start={S(2, 0.45)} color={VIO} bg><Tex tex="r" size={56} color={VIO} /></Tg>
          <Tg v={v} p={[18, 16.5]} dx={30} dy={-6} start={S(2, 0.65)} color={ORG} bg><Tex tex="d" size={56} color={ORG} /></Tg>
          <Tg v={v} p={[15, 12.5]} dx={36} dy={52} start={S(3, 0.1)} color={BLU} size={52}><TexTg tex={T`5\sqrt5`} size={56} color={BLU} /></Tg>
        </>
      } />
      <E x={RX} y={170} tex={T`(5\sqrt5)^2=25\cdot5=125`} start={S(3, 0.1)} size={60} />
      <RB y={310} start={S(3, 0.55)} tex={T`r^2+d^2=125`} />
    </>
  );
};

const Sol1Legs: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const v: V = { s: 17, ox: 190, oy: 735 };
  const g = dimg(v, PA, PT, 78, -1), h = dimg(v, PT, PB, 78, -1);
  const bot = dimg(v, PC, PA, 64, -1), left = dimg(v, PC, PB, 64, 1);
  const h1 = dimg(v, PA, PM, 78, -1), h2 = dimg(v, PM, PB, 78, -1); // the two halves, before T splits them
  const sw = S(0, 0.42);
  return (
    <>
      <Fig svg={
        <>
          <Tri v={v} />
          <Circ10 v={v} />
          <IM v={v} />
          <Dt v={v} p={PT} color={RED} />
          <Seg v={v} a={PT} b={PM} color={ORG} w={12} />
          <DimLine g={h1} start={-20} end={sw} color={GRN} />
          <DimLine g={h2} start={-20} end={sw} color={GRN} />
          <DimLine g={g} start={sw} color={ORG} />
          <DimLine g={h} start={S(0, 0.65)} color={ORG} />
          <Fold v={v} start={S(1, 0.05)} />
          <Poly v={v} pts={[PC, PD, PI, PE]} fill="rgba(123,97,255,0.14)" start={S(2, 0.05)} />
          <Ra v={v} p={PD} d1={[-1, 0]} d2={[0, 1]} start={S(2, 0.2)} />
          <Ra v={v} p={PE} d1={[0, -1]} d2={[1, 0]} start={S(2, 0.3)} />
          <DimLine g={bot} start={S(3, 0.1)} color={ORG} />
          <DimLine g={left} start={S(3, 0.35)} color={ORG} />
        </>
      } html={
        <>
          <Tg v={v} p={PT} dx={-6} dy={-36} start={-20} color={RED}>T</Tg>
          <Tg v={v} p={PM} dx={24} dy={-28} start={-20} color={ORG}>M</Tg>
          <Tg v={v} p={[18, 16.5]} dx={-20} dy={28} start={-20} color={ORG}><TexTg tex="d" size={50} color={ORG} /></Tg>
          <Tg at={h1.lab(46)} start={-20} end={sw} color={GRN}>25</Tg>
          <Tg at={h2.lab(46)} start={-20} end={sw} color={GRN}>25</Tg>
          <Tg at={g.lab(72)} start={sw} color={ORG} size={48}><TexTg tex={T`25+d`} size={50} color={ORG} /></Tg>
          <Tg at={h.lab(72)} start={S(0, 0.68)} color={ORG} size={48}><TexTg tex={T`25-d`} size={50} color={ORG} /></Tg>
          <Tg v={v} p={[25, 0]} dy={-36} start={S(1, 0.5)} color={ORG} bg><TexTg tex={T`25+d`} size={50} color={ORG} /></Tg>
          <Tg v={v} p={[0, 20]} dx={92} start={S(1, 0.85)} color={ORG} bg><TexTg tex={T`25-d`} size={50} color={ORG} /></Tg>
          <Tg v={v} p={[5, 0]} dy={30} start={S(2, 0.35)} color={VIO}><TexTg tex="r" size={52} color={VIO} /></Tg>
          <Tg v={v} p={[0, 5]} dx={-28} start={S(2, 0.45)} color={VIO}><TexTg tex="r" size={52} color={VIO} /></Tg>
          <Tg at={bot.lab(0)} start={S(3, 0.2)} color={ORG} bg><TexTg tex={T`r+25+d`} size={50} color={ORG} /></Tg>
          <Tg at={left.lab(36)} start={S(3, 0.45)} color={ORG} rot={-90}><TexTg tex={T`r+25-d`} size={50} color={ORG} /></Tg>
        </>
      } />
      <RB y={130} start={-20} tex={T`r^2+d^2=125`} />
      <E x={RX} y={330} tex={T`\text{long leg}=r+25+d`} start={S(3, 0.2)} size={54} />
      <E x={RX} y={430} tex={T`\text{short leg}=r+25-d`} start={S(3, 0.5)} size={54} />
    </>
  );
};

const Sol1Solve: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const v = SOLVE;
  const bot = dimg(v, PC, PA, 22, -1), left = dimg(v, PC, PB, 22, 1);
  const RS = 58;
  return (
    <>
      <Fig svg={
        <>
          <Tri v={v} />
          <Circ10 v={v} />
          <IM v={v} />
          <DimLine g={bot} start={-20} color={ORG} />
          <DimLine g={left} start={-20} color={ORG} />
        </>
      } html={
        <>
          <Tg at={bot.lab(34)} start={-20} end={S(0, 0.55)} color={ORG}><TexTg tex={T`r+25+d`} size={44} color={ORG} /></Tg>
          <Tg at={bot.lab(34)} start={S(0, 0.55)} color={ORG} bg><TexTg tex={T`k+d`} size={50} color={ORG} /></Tg>
          <Tg at={left.lab(36)} start={-20} end={S(0, 0.55)} color={ORG} rot={-90}><TexTg tex={T`r+25-d`} size={44} color={ORG} /></Tg>
          <Tg at={left.lab(36)} start={S(0, 0.55)} color={ORG} rot={-90} bg><TexTg tex={T`k-d`} size={50} color={ORG} /></Tg>
        </>
      } />
      <RB y={120} start={-20} tex={T`r^2+d^2=125`} w={520} size={58} />
      <E x={RX} y={215} tex={T`k=r+25`} start={S(0, 0.2)} size={RS} />
      <E x={RX} y={300} end={S(3, 0)} stages={[[S(1, 0.1), T`(k+d)^2=k^2+2kd+d^2`], [S(1, 0.6), T`(k+d)^2=k^2+\textcolor{#ef4343}{\cancel{2kd}}+d^2`]]} size={RS - 6} />
      <E x={RX} y={385} end={S(3, 0)} stages={[[S(1, 0.2), T`(k-d)^2=k^2-2kd+d^2`], [S(1, 0.6), T`(k-d)^2=k^2-\textcolor{#ef4343}{\cancel{2kd}}+d^2`]]} size={RS - 6} />
      <E x={RX} y={480} end={S(5, 0)} stages={[[S(2, 0.15), T`2k^2+2d^2=50^2=2500`], [S(3, 0.2), T`k^2+d^2=1250`]]} size={RS} />
      <E x={RX} y={575} end={S(7, 0)} stages={[[S(4, 0.15), T`(k^2+d^2)-(r^2+d^2)`], [S(4, 0.55), T`k^2-\cancel{d^2}-r^2+\cancel{d^2}=1125`], [S(4, 0.8), T`k^2-r^2=1125`]]} size={RS - 6} />
      <E x={RX} y={660} start={S(4, 0.3)} end={S(4, 0.55)} tex={T`=1250-125`} size={RS - 6} />
      <E x={RX} y={670} end={S(7, 0)} tex={T`k^2=(r+25)^2=r^2+50r+625`} start={S(5, 0.2)} size={48} />
      <E x={RX} y={765} stages={[[S(6, 0.1), T`r^2+50r+625-r^2=1125`], [S(6, 0.45), T`\cancel{r^2}+50r+625-\cancel{r^2}=1125`], [S(6, 0.7), T`50r+625=1125`]]} end={S(7, 0)} size={RS - 6} />
      <E x={RX} y={320} tex={T`50r=1125-625=500`} start={S(7, 0.1)} size={RS} />
      <RB y={430} start={S(7, 0.45)} tex={T`r=10`} w={300} color={GRN} />
      <Check x={RX} y={590} start={S(7, 0.75)}><Tex tex={T`50\cdot10+625=1125`} size={48} /></Check>
    </>
  );
};

const Sol1Area: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const v = MAIN;
  const bot = dimg(v, PC, PA, 24, -1), left = dimg(v, PC, PB, 24, 1);
  return (
    <>
      <Fig svg={
        <>
          <Tri v={v} />
          <Circ10 v={v} />
          <IM v={v} />
          <DimLine g={bot} start={S(1, 0.6)} color={GRN} />
          <DimLine g={left} start={S(1, 0.75)} color={GRN} />
        </>
      } html={
        <>
          <Tg at={bot.lab(34)} start={S(1, 0.65)} color={GRN}>40</Tg>
          <Tg at={left.lab(36)} start={S(1, 0.8)} color={GRN} rot={-90}>30</Tg>
        </>
      } />
      <E x={RX} y={130} stages={[[S(0, 0.1), T`d^2=125-10^2=25`]]} size={60} />
      <E x={RX} y={225} tex={T`d=5`} start={S(0, 0.6)} size={64} />
      <E x={RX} y={335} tex={T`k=10+25=35`} start={S(1, 0.1)} size={60} />
      <E x={RX} y={430} tex={T`35+5=40,\quad 35-5=30`} start={S(1, 0.35)} size={60} />
      <E x={RX} y={560} stages={[[S(2, 0.05), T`\dfrac12\cdot30\cdot40`], [S(2, 0.45), T`\dfrac12\cdot30\cdot40=600`]]} size={72} />
      <Badge x={1775} y={735} r={105} start={S(2, 0.0) + scene.lines[2].frames - 8} size={54}>D 600</Badge>
    </>
  );
};

// ---------- solution 2 ----------
const AX = '#9aa3b5';
const Sol2Grid: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const v = MAIN;
  const corner: P = [20, 10];
  const bot = dimg(v, PC, PA, 64, -1), left = dimg(v, PC, PB, 64, 1);
  return (
    <>
      <Fig svg={
        <>
          <Seg v={v} a={[-2, 0]} b={[42, 0]} start={S(0, 0.45)} color={AX} w={4} />
          <Seg v={v} a={[0, -2]} b={[0, 32]} start={S(0, 0.55)} color={AX} w={4} />
          <Tri v={v} />
          <Circ10 v={v} />
          <IM v={v} />
          <Seg v={v} a={PC} b={PD} start={S(1, 0.15)} color={VIO} w={9} />
          <Seg v={v} a={PC} b={PE} start={S(1, 0.45)} color={VIO} w={9} />
          <Seg v={v} a={PD} b={PI} start={S(1, 0.35)} color={VIO} w={4} dash="8 8" />
          <Seg v={v} a={PE} b={PI} start={S(1, 0.65)} color={VIO} w={4} dash="8 8" />
          <DimLine g={bot} start={S(2, 0.05)} />
          <DimLine g={left} start={S(2, 0.18)} />
          <Seg v={v} a={PM} b={[20, 0]} start={S(2, 0.55)} color={MUT} w={4} dash="10 8" />
          <Seg v={v} a={PM} b={[0, 15]} start={S(2, 0.65)} color={MUT} w={4} dash="10 8" />
          <Seg v={v} a={PI} b={corner} start={S(3, 0.1)} color={ORG} w={8} />
          <Seg v={v} a={corner} b={PM} start={S(3, 0.35)} color={ORG} w={8} />
          <Ra v={v} p={corner} d1={[-1, 0]} d2={[0, 1]} start={S(3, 0.6)} />
        </>
      } html={
        <>
          <Tg v={v} p={PC} dx={-72} dy={36} start={S(0, 0.5)} size={48}>(0, 0)</Tg>
          <Tg v={v} p={PI} dy={46} start={S(1, 0.8)} end={S(3, 0)} bg><TexTg tex={T`I=(r,r)`} size={52} /></Tg>
          <Tg v={v} p={[5, 0]} dy={30} start={S(1, 0.3)} color={VIO}><TexTg tex="r" size={52} color={VIO} /></Tg>
          <Tg v={v} p={[0, 5]} dx={-28} start={S(1, 0.6)} color={VIO}><TexTg tex="r" size={52} color={VIO} /></Tg>
          <Tg v={v} p={PM} dx={36} dy={-42} start={S(2, 0.35)} color={ORG}>M</Tg>
          <Tg at={bot.lab(0)} start={S(2, 0.15)} bg><TexTg tex="p" size={54} /></Tg>
          <Tg at={left.lab(32)} start={S(2, 0.3)}><TexTg tex="q" size={54} /></Tg>
          <Tg v={v} p={[15, 10]} dy={54} start={S(3, 0.25)} color={ORG} bg><TexTg tex={T`\dfrac p2-r`} size={50} color={ORG} /></Tg>
          <Tg v={v} p={[20, 12.5]} dx={96} dy={14} start={S(3, 0.5)} color={ORG} bg><TexTg tex={T`\dfrac q2-r`} size={50} color={ORG} /></Tg>
        </>
      } />
      <E x={RX} y={106} tex={T`M=\left(\dfrac p2,\dfrac q2\right)`} start={S(2, 0.4)} end={S(4, 0)} size={56} />
      <E x={RX} y={246} tex={T`\text{dist}^2=\left(\dfrac p2-r\right)^2+\left(\dfrac q2-r\right)^2`} start={S(3, 0.4)} size={48} />
      <E x={RX} y={384} tex={T`\left(\dfrac p2-r\right)^2=\dfrac{p^2}4-rp+r^2`} start={S(4, 0.15)} size={48} />
      <E x={RX} y={534} tex={T`\left(\dfrac q2-r\right)^2=\dfrac{q^2}4-rq+r^2`} start={S(4, 0.5)} size={48} />
      <E x={RX} y={688} stages={[[S(5, 0.15), T`\text{dist}^2=\dfrac{p^2+q^2}4-r(p+q)+2r^2`], [S(5, 0.6), T`\text{dist}^2=\textcolor{#7b61ff}{\dfrac{p^2+q^2}4}-\textcolor{#f59e0b}{r(p+q)}+\textcolor{#0cc281}{2r^2}`]]} size={48} />
    </>
  );
};

const Sol2Collapse: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const v = MAIN;
  const hook = (f >= S(4, 0) - 1 && f < S(5, 0));
  const pairBeat = interpolate(f, [S(4, 0.25), S(4, 0.35)], [0, 1], clamp);
  void pairBeat;
  const bd = dimg(v, PA, PB, 30, -1);
  return (
    <>
      <Win from={0} to={S(4, 0)}>
        <Fig svg={
          <>
            <Tri v={v} />
            <Circ10 v={v} />
            <IM v={v} />
            <Fold v={v} start={S(1, 0.2)} />
            <DimLine g={bd} start={S(1, 0.75)} color={GRN} />
          </>
        } html={<Tg at={bd.lab(46)} start={S(1, 0.8)} color={GRN}>50</Tg>} />
        <E x={RX} y={120} tex={T`p^2+q^2=50^2=2500`} start={S(0, 0.15)} size={56} />
        <E x={RX} y={205} tex={T`2500\div4=625`} start={S(0, 0.55)} size={56} />
        <E x={RX} y={300} stages={[[-30, T`\text{dist}^2=\dfrac{p^2+q^2}4-r(p+q)+2r^2`], [S(0, 0.7), T`\text{dist}^2=625-r(p+q)+2r^2`], [S(2, 0.0), T`\text{dist}^2=625-r(50+2r)+2r^2`], [S(2, 0.3), T`\text{dist}^2=625-50r-2r^2+2r^2`], [S(2, 0.6), T`\text{dist}^2=625-50r\;\cancel{-2r^2+2r^2}`], [S(3, 0.1), T`\text{dist}^2=625-50r`]]} size={48} />
        <E x={RX} y={420} tex={T`p+q=50+2r`} start={S(1, 0.85)} size={60} color={VIO} />
        <RB y={530} start={S(3, 0.35)} tex={T`\text{dist}^2=625-50r`} w={680} size={60} />
      </Win>
      {hook && (
        <>
          <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, background: C.bg }} />
          <Fig w={1920} svg={
            <>
              <Poly v={VS} pts={[PC, SK_A, SK_B]} fill="rgba(12,194,129,0.08)" stroke={GRN} />
              <Cir v={VS} c={[6, 6]} r={6} />
              <Poly v={VCH} pts={[PC, PA, PB]} fill="rgba(12,194,129,0.08)" stroke={GRN} />
              <Cir v={VCH} c={PI} r={10} />
              <Seg v={VS} a={[6, 6]} b={[24, 7]} start={S(4, 0.15)} color={BLU} w={7} />
              <Seg v={VCH} a={PI} b={PM} start={S(4, 0.3)} color={BLU} w={7} />
              <Dt v={VS} p={[6, 6]} color={VIO} r={13} />
              <Dt v={VS} p={[24, 7]} color={ORG} r={13} />
              <Dt v={VCH} p={PI} color={VIO} r={13} />
              <Dt v={VCH} p={PM} color={ORG} r={13} />
            </>
          } html={
            <>
              <Tg at={[488, 440]} start={-20} color={GRN} size={60}>skinny</Tg>
              <Tg at={[1380, 190]} start={-20} color={GRN} size={60}>chunky</Tg>
              <Tg at={[1380, 815]} start={S(4, 0.5)} color={OK} size={50}>closer!</Tg>
              <Tg at={[488, 815]} start={S(4, 0.5)} color={MUT} size={48}>farther</Tg>
            </>
          } />
        </>
      )}
      <Win from={S(5, 0)} to={INF}>
        <Fig svg={
          <>
            <Tri v={v} />
            <Circ10 v={v} />
            <IM v={v} />
          </>
        } html={<Tg v={v} p={[12, 4.5]} start={S(5, 0.7)} color={VIO}><TexTg tex={T`r=10`} size={54} color={VIO} /></Tg>} />
        <E x={RX} y={200} tex={T`625-50r=125`} start={S(5, 0.25)} size={64} />
        <E x={RX} y={310} tex={T`50r=500`} start={S(5, 0.5)} size={64} />
        <RB y={420} start={S(5, 0.7)} tex={T`r=10`} w={300} color={GRN} />
      </Win>
    </>
  );
};

const Sol2Area: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const v = MAIN;
  return (
    <>
      <Win from={0} to={S(3, 0)}>
        <Fig svg={
          <>
            <Poly v={v} pts={[PI, PA, PB]} fill="rgba(123,97,255,0.13)" start={S(1, 0.4)} />
            <Poly v={v} pts={[PI, PB, PC]} fill="rgba(12,194,129,0.16)" start={S(1, 0.45)} />
            <Poly v={v} pts={[PI, PC, PA]} fill="rgba(245,159,10,0.18)" start={S(1, 0.5)} />
            <Tri v={v} />
            <Circ10 v={v} />
            <Seg v={v} a={PI} b={PA} start={S(1, 0.05)} color={MUT} w={4} />
            <Seg v={v} a={PI} b={PB} start={S(1, 0.15)} color={MUT} w={4} />
            <Seg v={v} a={PI} b={PC} start={S(1, 0.25)} color={MUT} w={4} />
            <Seg v={v} a={PI} b={PT} start={S(1, 0.6)} color={VIO} w={7} />
            <Seg v={v} a={PI} b={PD} start={S(1, 0.7)} color={VIO} w={7} />
            <Seg v={v} a={PI} b={PE} start={S(1, 0.8)} color={VIO} w={7} />
            <Ra v={v} p={PT} d1={[-6, -8]} d2={[4, -3]} start={S(1, 0.65)} />
            <Ra v={v} p={PD} d1={[-1, 0]} d2={[0, 1]} start={S(1, 0.75)} />
            <Ra v={v} p={PE} d1={[0, -1]} d2={[1, 0]} start={S(1, 0.85)} />
            <Dt v={v} p={PI} color={VIO} />
          </>
        } html={
          <>
            <Tg v={v} p={[13, 14]} start={S(1, 0.7)} color={VIO} bg><TexTg tex="10" size={46} color={VIO} /></Tg>
            <Tg v={v} p={[10, 5]} dx={34} start={S(1, 0.8)} color={VIO} bg><TexTg tex="10" size={46} color={VIO} /></Tg>
            <Tg v={v} p={[5, 10]} dy={-34} start={S(1, 0.9)} color={VIO} bg><TexTg tex="10" size={46} color={VIO} /></Tg>
          </>
        } />
        <E x={RX} y={130} tex={T`p+q=50+20=70`} start={S(0, 0.15)} size={58} />
        <E x={RX} y={230} tex={T`\text{perimeter}=70+50=120`} start={S(0, 0.55)} size={54} />
        <E x={RX} y={380} tex={T`\text{area}=\dfrac12\cdot10\cdot120`} start={S(2, 0.15)} size={58} />
        <E x={RX + 120} y={520} tex={T`=10\cdot60=600`} start={S(2, 0.5)} size={58} />
        <Check x={RX} y={650} start={S(2, 0.7)}>Same as Solution 1</Check>
      </Win>
      <Win from={S(3, 0)} to={INF}>
        <Chip x={960} y={250} start={S(3, 0.1)} color={VIO} size={64} center>Only the area? → Solution 2</Chip>
        <Chip x={960} y={420} start={S(3, 0.45)} color={GRN} size={64} center>Legs too? → Solution 1</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const v = SMALL;
  const bot = dimg(v, PC, PA, 22, -1), left = dimg(v, PC, PB, 22, 1), hyp = dimg(v, PA, PB, 26, -1);
  const head = (ltr: string, val: string, st: number) => <Chip x={RX - 270} y={130} start={st} color={RED} size={58}>Choice {ltr} · {val}</Chip>;
  return (
    <>
      <Fig svg={
        <>
          <Tri v={v} />
          <Circ10 v={v} />
          <DimLine g={bot} start={-20} color={MUT} />
          <DimLine g={left} start={-20} color={MUT} />
          <DimLine g={hyp} start={-20} color={MUT} />
        </>
      } html={
        <>
          <Tg at={bot.lab(32)} start={-20} color={MUT} size={44}>40</Tg>
          <Tg at={left.lab(34)} start={-20} color={MUT} size={44} rot={-90}>30</Tg>
          <Tg at={hyp.lab(36)} start={-20} color={MUT} size={44}>50</Tg>
          <Tg v={v} p={[10, 6]} start={-20} color={VIO} size={48}>r = 10</Tg>
        </>
      } w={760} />
      <Win from={0} to={S(1, 0)}>
        {head('E', '1200', -20)}
        <E x={RX - 270} y={260} tex={T`30\cdot40=1200`} start={S(0, 0.3)} size={76} color={RED} />
        <Chip x={RX - 270} y={440} start={S(0, 0.65)} color={RED} soft size={50}>the <Tex tex={T`\dfrac12`} size={52} color={RED} /> is missing!</Chip>
        <E x={RX - 270} y={620} tex={T`\dfrac12\cdot30\cdot40=600`} start={S(0, 0.8)} size={64} color={OK} />
      </Win>
      <Win from={S(1, 0)} to={S(2, 0)}>
        {head('C', '500', S(1, 0.0))}
        <E x={RX - 270} y={260} tex={T`10\cdot50=500`} start={S(1, 0.15)} size={76} color={RED} />
        <E x={RX - 270} y={400} tex={T`10\cdot60=600`} start={S(1, 0.5)} size={76} color={OK} />
        <E x={RX - 270} y={540} tex={T`\text{half of }120=60`} start={S(1, 0.7)} size={64} />
      </Win>
      <Win from={S(2, 0)} to={S(3, 0)}>
        {head('A', '300', S(2, 0.0))}
        <E x={RX - 270} y={260} tex={T`\dfrac12\cdot10\cdot60=300`} start={S(2, 0.2)} size={76} color={RED} />
        <Chip x={RX - 270} y={450} start={S(2, 0.55)} color={RED} soft size={52}>halved twice</Chip>
        <E x={RX - 270} y={580} tex={T`10\cdot60\text{ is already the area}`} start={S(2, 0.7)} size={56} color={OK} />
      </Win>
      <Win from={S(3, 0)} to={INF}>
        {head('B', '480', S(3, 0.0))}
        <E x={RX - 270} y={260} tex={T`\dfrac12\cdot24\cdot40=480`} start={S(3, 0.1)} size={76} color={RED} />
        <E x={RX - 270} y={460} tex={T`24^2+40^2=2176`} start={S(3, 0.45)} size={64} />
        <E x={RX - 270} y={560} tex={T`2176<2500=50^2`} start={S(3, 0.65)} size={64} color={RED} />
        <Chip x={RX - 270} y={690} start={S(3, 0.8)} color={RED} soft size={52}>hypotenuse is under 50</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VV: V = { s: 34, ox: 130, oy: 620 };
const VP: P = [4, 4], VM: P = [12, 5];
const VTri: React.FC<{ v: V; start?: number }> = ({ v, start = -30 }) => (
  <>
    <Poly v={v} pts={[PC, [24, 0], [0, 10]]} fill="rgba(12,194,129,0.08)" stroke={GRN} start={start} />
    <Ra v={v} p={PC} d1={[1, 0]} d2={[0, 1]} start={start} />
    <Cir v={v} c={VP} r={4} start={start} />
    <Seg v={v} a={VP} b={VM} start={start} color={BLU} w={6} />
    <Dt v={v} p={VP} start={start} color={VIO} />
    <Dt v={v} p={VM} start={start} color={ORG} />
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const v = VV;
  return (
    <>
      <Card />
      <Fig svg={<VTri v={v} start={S(0, 0.05)} />} html={
        <>
          <Tg v={v} p={[18, 2.5]} dx={34} dy={-48} start={S(0, 0.6)}>26</Tg>
          <Tg v={v} p={[8, 4.5]} dy={44} start={S(1, 0.6)} color={BLU} bg><TexTg tex={T`\sqrt{65}`} size={50} color={BLU} /></Tg>
        </>
      } w={960} />
      <Label x={RX + 20} y={190} start={S(0, 0.1)} size={48} w={800}>Right triangle, hypotenuse 26.</Label>
      <Label x={RX + 20} y={330} start={S(1, 0.1)} size={52} w={820}>Circle's center to the hypotenuse's midpoint:</Label>
      <E x={RX + 20} y={470} tex={T`\sqrt{65}`} start={S(1, 0.4)} size={76} />
      <Label x={RX + 20} y={600} start={S(1, 0.6)} size={64} color={GRN} w={820}>Area = ?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const v: V = { s: 26, ox: 130, oy: 760 };
  return (
    <>
      <Card w={1180} />
      <Label x={650} y={150} start={-30} size={52} center>Right triangle, hypotenuse 26</Label>
      <Label x={650} y={225} start={-30} size={46} center w={1080}>circle's center to the hypotenuse's midpoint:</Label>
      <E x={650} y={285} tex={T`\sqrt{65}`} start={-30} size={70} center />
      <Fig svg={<VTri v={v} />} w={1240} html={
        <>
          <Tg v={v} p={[18, 2.5]} dx={34} dy={-44} start={-30} size={44}>26</Tg>
        </>
      } />
      <Label x={1000} y={600} start={-30} size={64} color={GRN} center>Area = ?</Label>
      <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const v: V = { s: 30, ox: 130, oy: 560 };
  return (
    <>
      <Fig svg={
        <>
          <VTri v={v} />
          <Seg v={v} a={[0, 0]} b={[24, 0]} start={S(4, 0.3)} color={GRN} w={9} />
          <Seg v={v} a={[0, 0]} b={[0, 10]} start={S(4, 0.5)} color={GRN} w={9} />
        </>
      } html={
        <>
          <Tg v={v} p={[18, 2.5]} dx={34} dy={-44} start={-30} size={46}>26</Tg>
          <Tg v={v} p={[8, 4.5]} dx={64} dy={42} start={-30} color={BLU} bg size={46}><TexTg tex={T`\sqrt{65}`} size={46} color={BLU} /></Tg>
          <Tg v={v} p={[14, 1.3]} start={S(2, 0.55)} color={VIO}><TexTg tex="r=4" size={50} color={VIO} /></Tg>
          <Tg v={v} p={[12, 0]} dy={34} start={S(4, 0.4)} color={GRN}>24</Tg>
          <Tg v={v} p={[0, 5]} dx={-44} start={S(4, 0.6)} color={GRN}>10</Tg>
        </>
      } w={960} />
      <Win from={0} to={S(2, 0)}>
        <RB y={110} start={S(0, 0.15)} tex={T`\text{dist}^2=625-50r`} w={680} size={60} />
        <Label x={RX} y={214} start={S(0, 0.5)} size={48} color={MUT} w={850}>625 = (half of 50)²,<br />and 50 is the hypotenuse</Label>
      </Win>
      <E x={RX} y={345} tex={T`13^2-26r=169-26r=65`} start={S(1, 0.2)} end={S(4, 0)} size={54} />
      <E x={RX} y={430} tex={T`26r=169-65=104`} start={S(2, 0.1)} end={S(4, 0)} size={54} />
      <RB y={517} end={S(4, 0)} start={S(2, 0.55)} tex={T`r=4`} w={260} color={GRN} size={60} />
      <E x={RX} y={618} tex={T`\text{legs}:26+2\cdot4=34`} start={S(3, 0.1)} size={50} end={S(4, 0)} />
      <E x={RX} y={692} tex={T`\text{perimeter}:34+26=60`} start={S(3, 0.4)} size={50} end={S(4, 0)} />
      <E x={RX} y={766} tex={T`\text{half}=30`} start={S(3, 0.7)} end={S(4, 0)} size={50} />
      <E x={RX} y={170} tex={T`\text{half}=30`} start={S(4, 0.02)} size={60} />
      <E x={RX} y={280} stages={[[S(4, 0.02), T`4\cdot30`], [S(4, 0.25), T`4\cdot30=120`]]} size={72} />
      <Check x={RX} y={420} start={S(4, 0.7)}><Tex tex={T`\dfrac12\cdot10\cdot24=120`} size={48} /></Check>
      <Badge x={1640} y={640} r={115} start={S(4, 0.0) + scene.lines[4].frames - 8} size={64}>120</Badge>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const v = MAIN;
  return (
    <>
      <Win from={0} to={S(1, 0)}>
        <Fig svg={
          <>
            <Seg v={v} a={[-2, 0]} b={[42, 0]} color={AX} w={4} />
            <Seg v={v} a={[0, -2]} b={[0, 32]} color={AX} w={4} />
            <Tri v={v} />
            <Circ10 v={v} />
            <IM v={v} />
          </>
        } html={<Tg v={v} p={PI} dy={46} start={S(0, 0.3)} bg><TexTg tex={T`I=(r,r)`} size={52} /></Tg>} />
        <E x={RX + 40} y={300} tex={T`I=(r,r)`} start={S(0, 0.4)} size={84} />
      </Win>
      <Win from={S(1, 0)} to={INF}>
        <Chip x={960} y={150} start={S(1, 0.1)} color={VIO} soft size={52} center><Tex tex={T`\text{dist}^2=625-50r`} size={54} color={VIO} /></Chip>
        <E x={960} y={290} tex={T`\downarrow`} start={S(1, 0.3)} size={70} center />
        <Chip x={960} y={400} start={S(1, 0.4)} color={GRN} soft size={52} center><Tex tex={T`r=10`} size={56} color={GRN} /></Chip>
        <E x={960} y={540} tex={T`\downarrow`} start={S(1, 0.6)} size={70} center />
        <Chip x={960} y={650} start={S(1, 0.7)} color={GRN} size={52} center><Tex tex={T`\text{area}=r\times\text{half the perimeter}=10\cdot60=600`} size={50} color="#fff" /></Chip>
      </Win>
      <SignOff start={S(2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-setup': Sol1Setup,
  'sol1-legs': Sol1Legs,
  'sol1-solve': Sol1Solve,
  'sol1-area': Sol1Area,
  'sol2-grid': Sol2Grid,
  'sol2-collapse': Sol2Collapse,
  'sol2-area': Sol2Area,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the triangle, circle, centre-to-midpoint segment and "?" on each leg. No letters, answer or choices.
export const Thumb: React.FC = () => {
  const v: V = { s: 15, ox: 40, oy: 520 };
  const px = (p: P): [number, number] => [X(v, p[0]), Y(v, p[1])];
  const [ix, iy] = px(PI), [mx, my] = px(PM);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Only One', <span key="a" style={{ color: RED }}>Side!</span>]}>
      <svg width={690} height={600} viewBox="0 0 690 600" style={{ overflow: 'visible' }}>
        <g transform="translate(0,-20)">
          <polygon points={[PC, PA, PB].map((p) => px(p).join(',')).join(' ')} fill="rgba(12,194,129,0.12)" stroke={GRN} strokeWidth={10} strokeLinejoin="round" />
          <circle cx={ix} cy={iy} r={150} fill="none" stroke={VIO} strokeWidth={10} />
          <line x1={ix} y1={iy} x2={mx} y2={my} stroke={BLU} strokeWidth={14} strokeLinecap="round" />
          <circle cx={ix} cy={iy} r={14} fill={VIO} stroke="#fff" strokeWidth={4} />
          <circle cx={mx} cy={my} r={14} fill={ORG} stroke="#fff" strokeWidth={4} />
          <text x={mx + 70} y={my - 66} fontSize={58} fontWeight={900} fill={C.ink} fontFamily="Nunito, sans-serif">50</text>
          <text x={(ix + mx) / 2 - 10} y={(iy + my) / 2 + 80} fontSize={56} fontWeight={900} fill={BLU} fontFamily="Nunito, sans-serif" textAnchor="middle">5√5</text>
          <text x={320} y={px(PC)[1] + 76} fontSize={72} fontWeight={900} fill={RED} fontFamily="Nunito, sans-serif" textAnchor="middle">?</text>
          <text x={-8} y={px([0, 15])[1] + 24} fontSize={72} fontWeight={900} fill={RED} fontFamily="Nunito, sans-serif" textAnchor="middle">?</text>
        </g>
      </svg>
    </ThumbFrame>
  );
};
void Chime;
