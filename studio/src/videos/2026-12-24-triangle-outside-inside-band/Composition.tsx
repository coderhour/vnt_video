import { createContext, useContext } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-triangle-outside-inside-band';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const PUR = '#7b61ff';
const AMB = '#f5a524';
const AMBD = '#d98a00';
const RED = C.red;
const OK = C.green;
const INK = '#333333';
const BLU = '#3c83f6';
const PNK = '#e5439a';
const TEAL = '#0cc281';
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- geometry (maths coords, y up; P maps to px) ----------
type Gm = { ox: number; oy: number; u: number; a: number; b: number };
const MAIN: Gm = { ox: 150, oy: 740, u: 70, a: 5, b: 12 };
const VAR: Gm = { ox: 170, oy: 740, u: 45, a: 9, b: 12 };
const GX = createContext<Gm>(MAIN);
type V = [number, number];
const useP = () => {
  const g = useContext(GX);
  const P = (x: number, y: number): V => [g.ox + g.u * x, g.oy - g.u * y];
  const c = Math.hypot(g.a, g.b);
  return { ...g, P, c, n: [g.a / c, g.b / c] as V, th: (Math.atan2(g.b, g.a) * 180) / Math.PI };
};
const pts = (P: (x: number, y: number) => V, l: V[]) => l.map(([x, y]) => P(...[x, y]).join(',')).join(' ');
const dr = (d: number) => (d * Math.PI) / 180;
const MH: V[] = [[1, 1], [7, 1], [1, 3.5]];
const VH: V[] = [[1, 1], [9, 1], [1, 7]];
const offTri = (g: Gm, d: number): V[] => {
  const c = Math.hypot(g.a, g.b);
  return [[d, d], [(g.a * g.b - c * d - g.b * d) / g.a, d], [d, (g.a * g.b - c * d - g.a * d) / g.b]];
};

const Fig: React.FC<{ g: Gm; children: React.ReactNode }> = ({ g, children }) => <GX.Provider value={g}>{children}</GX.Provider>;
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);

const sec = (P: (x: number, y: number) => V, cx: number, cy: number, r: number, a0: number, a1: number) => {
  const [sx, sy] = P(cx, cy);
  const [x0, y0] = P(cx + r * Math.cos(dr(a0)), cy + r * Math.sin(dr(a0)));
  const [x1, y1] = P(cx + r * Math.cos(dr(a1)), cy + r * Math.sin(dr(a1)));
  const pr = Math.abs(P(cx + r, cy)[0] - sx);
  return `M ${sx} ${sy} L ${x0} ${y0} A ${pr} ${pr} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} 0 ${x1} ${y1} Z`;
};

const TriF: React.FC<{ fill?: string; sw?: number }> = ({ fill = '#fff', sw = 5 }) => {
  const { P, a, b } = useP();
  return <polygon points={pts(P, [[0, 0], [b, 0], [0, a]])} fill={fill} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />;
};
const RightMark: React.FC = () => {
  const { ox, oy, u } = useP();
  const k = (22 * u) / 70;
  return <path d={`M ${ox + k} ${oy} L ${ox + k} ${oy - k} L ${ox} ${oy - k}`} fill="none" stroke={INK} strokeWidth={3} />;
};
/** Strip rectangles slid out by p[i] units (bottom, left, hypotenuse). */
const OutRects: React.FC<{ p?: [number, number, number]; fo?: number; op?: number }> = ({ p = [1, 1, 1], fo = 0.3, op = 1 }) => {
  const { P, a, b, c, n } = useP();
  const cols = { fill: PUR, fillOpacity: fo, stroke: PUR, strokeWidth: 2, strokeOpacity: 0.6 * op };
  const pl = (l: V[]) => pts(P, l);
  return (
    <g opacity={op}>
      {p[0] > 0 && <polygon points={pl([[0, 0], [b, 0], [b, -p[0]], [0, -p[0]]])} {...cols} />}
      {p[1] > 0 && <polygon points={pl([[0, 0], [0, a], [-p[1], a], [-p[1], 0]])} {...cols} />}
      {p[2] > 0 && <polygon points={pl([[b, 0], [0, a], [p[2] * n[0], a + p[2] * n[1]], [b + p[2] * n[0], p[2] * n[1]]])} {...cols} />}
    </g>
  );
};
/** Corner slice i (0 at (0,0), 1 at (b,0), 2 at (0,a)), t = how much of its angle is painted. */
const sliceAng = (i: number, th: number): [number, number] => (i === 0 ? [180, 270] : i === 1 ? [-90, th] : [th, 180]);
const SLC = ['#7b61ff', '#9b87ff', '#5b43e0'];
const Slice: React.FC<{ i: number; t?: number; fo?: number; op?: number; color?: string; transform?: string; stroke?: string }> = ({ i, t = 1, fo = 0.3, op = 1, color, transform, stroke = PUR }) => {
  const { P, b, a, th } = useP();
  if (t <= 0.001) return null;
  const [a0, a1] = sliceAng(i, th);
  const c: V = i === 0 ? [0, 0] : i === 1 ? [b, 0] : [0, a];
  return <path d={sec(P, c[0], c[1], 1, a0, a0 + (a1 - a0) * t)} fill={color ?? PUR} fillOpacity={fo} stroke={stroke} strokeWidth={2} strokeOpacity={0.6 * op} opacity={op} transform={transform} />;
};
const AllSlices: React.FC<{ fo?: number; op?: number }> = ({ fo = 0.3, op = 1 }) => (
  <>{[0, 1, 2].map((i) => <Slice key={i} i={i} fo={fo} op={op} />)}</>
);
const OutStrip: React.FC<{ fo?: number; op?: number }> = ({ fo = 0.3, op = 1 }) => (
  <>
    <OutRects fo={fo} op={op} />
    <AllSlices fo={fo} op={op} />
  </>
);
/** Amber = triangle minus a hole (the triangle moved in by d). */
const InStrip: React.FC<{ hole: V[]; fo?: number; op?: number }> = ({ hole, fo = 0.35, op = 1 }) => {
  const { P, a, b } = useP();
  const d = `M ${pts(P, [[0, 0], [b, 0], [0, a]]).split(' ').join(' L ')} Z M ${pts(P, hole).split(' ').join(' L ')} Z`;
  return <path d={d} fill={AMB} fillOpacity={fo} fillRule="evenodd" opacity={op} />;
};
const HoleOutline: React.FC<{ hole: V[]; op?: number; fill?: string }> = ({ hole, op = 1, fill = '#fff' }) => {
  const { P } = useP();
  return <polygon points={pts(P, hole)} fill={fill} fillOpacity={fill === 'none' ? 0 : 1} stroke={INK} strokeWidth={4} strokeDasharray="12 9" strokeLinejoin="round" opacity={op} />;
};
const St: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; px?: boolean; children: React.ReactNode }> = ({
  x, y, start = 0, end = INF, size = 52, color = INK, px = false, children,
}) => {
  const f = useCurrentFrame();
  const { P } = useP();
  if (f < start || f >= end) return null;
  const [X, Y] = px ? [x, y] : P(x, y);
  return (
    <text x={X} y={Y} fontSize={size} fontWeight={900} fill={color} textAnchor="middle" dominantBaseline="central" opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))} stroke="#fff" strokeWidth={6} paintOrder="stroke" strokeLinejoin="round">
      {children}
    </text>
  );
};
const Seg: React.FC<{ p0: V; p1: V; start?: number; end?: number; color?: string; w?: number; dash?: string; grow?: number }> = ({ p0, p1, start = 0, end = INF, color = INK, w = 5, dash, grow = 10 }) => {
  const f = useCurrentFrame();
  const { P } = useP();
  if (f < start || f >= end) return null;
  const k = ease(f, start, grow);
  const [x0, y0] = P(...p0);
  const [x1, y1] = P(...p1);
  return <line x1={x0} y1={y0} x2={x0 + (x1 - x0) * k} y2={y0 + (y1 - y0) * k} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={1 - ease(f, end - 7, 7)} />;
};
const Dot: React.FC<{ at: V; r?: number; color?: string; start?: number; end?: number }> = ({ at: p, r = 11, color = INK, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  const { P } = useP();
  if (f < start || f >= end) return null;
  const [x, y] = P(...p);
  return <circle cx={x} cy={y} r={r * pop(f, start)} fill={color} stroke="#fff" strokeWidth={3} />;
};
const Poly: React.FC<{ v: V[]; fill: string; fo?: number; start?: number; end?: number; stroke?: string; sw?: number }> = ({ v, fill, fo = 0.3, start = 0, end = INF, stroke, sw = 3 }) => {
  const f = useCurrentFrame();
  const { P } = useP();
  if (f < start || f >= end) return null;
  return <polygon points={pts(P, v)} fill={fill} fillOpacity={fo * ease(f, start, 12) * (1 - ease(f, end - 7, 7))} stroke={stroke} strokeWidth={stroke ? sw : 0} />;
};
const Chev: React.FC<{ at: V; ang: number; n: number; start: number; end?: number; color?: string }> = ({ at: p, ang, n, start, end = INF, color = INK }) => {
  const f = useCurrentFrame();
  const { P } = useP();
  if (f < start || f >= end) return null;
  const [x, y] = P(...p);
  const L = 17;
  const arm = (phi: number, tx: number, ty: number) => `M ${tx} ${ty} L ${tx - L * Math.cos(dr(ang + phi))} ${ty + L * Math.sin(dr(ang + phi))}`;
  return (
    <g stroke={color} strokeWidth={5} strokeLinecap="round" fill="none" opacity={ease(f, start, 8)}>
      {Array.from({ length: n }, (_, k) => {
        const o = (k - (n - 1) / 2) * 15;
        const tx = x + o * Math.cos(dr(ang)), ty = y - o * Math.sin(dr(ang));
        return <path key={k} d={arm(35, tx, ty) + arm(-35, tx, ty)} />;
      })}
    </g>
  );
};

/** Side labels: plain (12 under, 5 left, 13 off the hypotenuse) or inside the strip rectangles. */
const SideLabels: React.FC<{ a?: string; b?: string; c?: string; start?: number; inStrip?: boolean; colors?: [string, string, string]; starts?: [number, number, number]; lbl?: [string, string, string]; intro?: boolean }> = ({
  start = 0, inStrip = false, colors = [INK, INK, INK], starts, lbl = ['5', '12', '13'], intro = false,
}) => {
  const { a, b, c, n } = useP();
  const s = starts ?? [start, start, start];
  const mx = b / 2, my = a / 2;
  const pc: V = inStrip ? [mx + 0.5 * n[0], my + 0.5 * n[1]] : intro ? [8.1 * (b / 12), 3.2 * (a / 5)] : [mx + 0.9 * n[0] * (b > 12 ? 1 : 1), my + 0.9 * n[1]];
  void c;
  return (
    <>
      <St x={inStrip ? -0.5 : -0.55} y={a / 2} start={s[0]} color={colors[0]}>{lbl[0]}</St>
      <St x={mx} y={inStrip ? -0.5 : -0.55} start={s[1]} color={colors[1]}>{lbl[1]}</St>
      <St x={pc[0]} y={pc[1]} start={s[2]} color={colors[2]}>{lbl[2]}</St>
    </>
  );
};

// ---------- HTML pieces ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Lab: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = INK, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 900, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};
const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color: string; fill?: string }> = ({ x, y, w, h, start, end = INF, color, fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const end = (s: Scene, i: number) => at(s, i, 0.9);

const CH = ['30 + π', '45 + π', '105/2 + π', '60 + π', '75 + π'];
const Hi: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QBox: React.FC<{ x: number; y: number; w: number; m?: number[]; lights?: number[]; sz?: number; choicesFrom?: number }> = ({ x, y, w, m = [], lights, sz = 40, choicesFrom }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w }}>
      <div style={{ background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
        A right triangle has sides <Hi on={g(0)}>5, 12 and 13</Hi>. A point is <i>close</i> if it is <Hi on={g(1)}>at most 1 unit</Hi> from some point on the triangle's three sides. What is the <Hi on={g(2)}>area</Hi> of the set of all close points?
      </div>
      {(lights || choicesFrom !== undefined) && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 18 }}>
          {CH.map((c, i) => {
            const l = lights ? ease(f, lights[i], 8) : 1;
            return (
              <div key={i} style={{ whiteSpace: 'nowrap', opacity: lights ? l : ease(f, choicesFrom ?? 0, 8), background: lights && l > 0.5 && f < lights[i] + 24 ? 'rgba(123,97,255,0.16)' : C.card, border: `4px solid ${lights && f < lights[i] + 24 && l > 0.5 ? PUR : 'transparent'}`, borderRadius: 18, padding: '6px 14px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
                <span style={{ color: PUR }}>{'ABCDE'[i]}</span>&nbsp;&nbsp;{c}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { P, n } = useP();
  const s0: V = [9, 1.25], e0: V = [3, 3.75];
  const [px0, py0] = P(...s0), [px1, py1] = P(...e0);
  const out: V[] = [s0, e0, [e0[0] + n[0], e0[1] + n[1]], [s0[0] + n[0], s0[1] + n[1]]];
  const inn: V[] = [s0, e0, [e0[0] - n[0], e0[1] - n[1]], [s0[0] - n[0], s0[1] - n[1]]];
  const gr = (id: string, col: string) => (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={px0} y1={py0} x2={px1} y2={py1}>
      <stop offset="0" stopColor={col} stopOpacity={0} />
      <stop offset="0.28" stopColor={col} stopOpacity={0.6} />
      <stop offset="0.72" stopColor={col} stopOpacity={0.6} />
      <stop offset="1" stopColor={col} stopOpacity={0} />
    </linearGradient>
  );
  const L1 = at(scene, 1);
  const o = ease(f, at(scene, 0, 0.3), 10), i = ease(f, at(scene, 0, 0.72), 10);
  const mid: V = [4.5, 3.125];
  return (
    <>
      <Svg>
        <defs>{gr('go', PUR)}{gr('gi', AMB)}</defs>
        <polygon points={pts(P, out)} fill="url(#go)" />
        <polygon points={pts(P, inn)} fill="url(#gi)" />
        <TriF fill="none" />
        <RightMark />
        <Seg p0={mid} p1={[mid[0] + n[0], mid[1] + n[1]]} start={L1 + 8} color={INK} w={5} />
        <Seg p0={mid} p1={[mid[0] - n[0], mid[1] - n[1]]} start={L1 + 8} color={INK} w={5} />
        <St x={mid[0] + 1.35 * n[0] - 0.2} y={mid[1] + 1.35 * n[1]} start={L1 + 14} color={PUR}>1</St>
        <St x={mid[0] - 1.35 * n[0] + 0.15} y={mid[1] - 1.35 * n[1]} start={L1 + 22} color={AMBD}>1</St>
        <SideLabels intro />
      </Svg>
      <div style={{ position: 'absolute', left: 1180, top: 190, width: 620, height: 150, boxSizing: 'border-box', borderRadius: 30, border: `6px solid ${PUR}`, background: `rgba(123,97,255,${0.06 + 0.16 * o})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, color: PUR, transform: `scale(${1 + 0.05 * o})`, opacity: ease(f, 0, 10) }}>Outside</div>
      <Lab x={1490} y={380} start={4} size={100} color={INK} center>?</Lab>
      <div style={{ position: 'absolute', left: 1180, top: 530, width: 620, height: 150, boxSizing: 'border-box', borderRadius: 30, border: `6px solid ${AMB}`, background: `rgba(245,165,36,${0.06 + 0.2 * i})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, color: AMBD, transform: `scale(${1 + 0.05 * i})`, opacity: ease(f, 6, 10) }}>Inside</div>
    </>
  );
};

// ---------- question / asked / try1 ----------
const QX = 1110;
const Question: SceneComponent = ({ scene }) => {
  const m = [at(scene, 0, 0.5), at(scene, 1, 0.55), at(scene, 2, 0.5)];
  const lights = [at(scene, 3, 0.22), at(scene, 3, 0.45), at(scene, 3, 0.72), at(scene, 4, 0.3), at(scene, 4, 0.7)];
  const sl: [number, number, number] = [at(scene, 0, 0.45), at(scene, 0, 0.6), at(scene, 0, 0.75)];
  const f = useCurrentFrame();
  const col = (s: number) => (f >= s ? TEAL : INK);
  return (
    <>
      <Svg>
        <TriF />
        <RightMark />
        <SideLabels starts={[0, 0, 0]} colors={[col(sl[0]), col(sl[1]), col(sl[2])]} />
      </Svg>
      <QBox x={QX} y={110} w={780} m={m} lights={lights} />
    </>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Svg>
        <TriF />
        <RightMark />
        <SideLabels />
        <Seg p0={[8, -0.5]} p1={[8, 0]} start={at(scene, 0, 0.45)} color={PUR} w={6} />
        <Dot at={[8, -0.5]} color={PUR} start={at(scene, 0, 0.3)} r={14} />
        <St x={8.8} y={-0.6} start={at(scene, 0, 0.55)} size={48} color={PUR}>0.5</St>
        <Seg p0={[5, 0.5]} p1={[5, 0]} start={L1 + 20} color={AMBD} w={6} />
        <Dot at={[5, 0.5]} color={AMB} start={L1 + 6} r={14} />
        <St x={5.85} y={0.62} start={L1 + 40} size={48} color={AMBD}>0.5</St>
      </Svg>
      <Chip x={1180} y={230} start={at(scene, 0, 0.6)} color={PUR} soft size={60}>Outside: close ✓</Chip>
      <Chip x={1180} y={400} start={L1 + 50} color={AMBD} soft size={60}>Inside: close ✓</Chip>
    </>
  );
};
const TRY: Gm = { ox: 120, oy: 790, u: 56, a: 5, b: 12 };
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Fig g={TRY}>
      <Svg>
        <TriF />
        <RightMark />
        <SideLabels />
      </Svg>
    </Fig>
    <QBox x={60} y={125} w={1300} sz={38} choicesFrom={0} />
    <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
  </>
);

// ---------- sol1-outside ----------
const Sol1Outside: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sl = (k: number) => ease(f, at(scene, 0, 0.2 + 0.25 * k), 26);
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const pu = Math.sin((Math.PI * ((f - L2 - 10) % 40)) / 40);
  const gaps: V[] = [[-0.5, -0.5], [12.45, -0.35], [-0.5, 5.5]];
  const s3 = [0.3, 0.55, 0.8].map((t) => ease(f, at(scene, 3, t), 26));
  return (
    <>
      <Svg>
        <TriF />
        <OutRects p={[sl(0), sl(1), sl(2)]} />
        {gaps.map((g, i) => f >= L2 && f < L3 + 4 ? <St key={i} x={g[0]} y={g[1]} start={L2 + 6 + i * 6} end={L3 + 4} size={56} color={RED}>?</St> : null)}
        {s3.map((t, i) => <Slice key={i} i={i === 0 ? 1 : i === 1 ? 2 : 0} t={t} />)}
        {f >= L3 && <ArmAt t={[s3[0], s3[1], s3[2]]} />}
        <SideLabels inStrip starts={[at(scene, 1, 0.5), at(scene, 1, 0.62), at(scene, 1, 0.8)]} />
        <RightMark />
      </Svg>
      <Chip x={1180} y={200} start={at(scene, 0, 0.5)} color={PUR} soft size={60}>1 unit wide</Chip>
      <Eq x={1180} y={330} start={at(scene, 1, 0.55)} tex={T`5+12+13=30`} size={68} color={PUR} />
      <Lab x={1180} y={470} start={L3 + 30} size={52} color={PUR}>circle slices, radius 1</Lab>
    </>
  );
};
// radius-1 arm while a slice fills
const ArmAt: React.FC<{ t: [number, number, number] }> = ({ t }) => {
  const { P, a, b, th } = useP();
  const corners: [V, number][] = [[[b, 0], 1], [[0, a], 2], [[0, 0], 0]];
  return (
    <>
      {corners.map(([c, i], k) => {
        const tt = t[k];
        if (tt <= 0.01 || tt >= 0.99) return null;
        const [a0, a1] = sliceAng(i, th);
        const ang = a0 + (a1 - a0) * tt;
        const [x0, y0] = P(...c);
        const [x1, y1] = P(c[0] + Math.cos(dr(ang)), c[1] + Math.sin(dr(ang)));
        return <line key={k} x1={x0} y1={y0} x2={x1} y2={y1} stroke={INK} strokeWidth={5} strokeLinecap="round" />;
      })}
    </>
  );
};

// ---------- sol1-corners ----------
type Seg3 = { k: 'S' | 'T'; p0: V; p1: V; ang: number; ang1?: number; f0: number; f1: number };
const Sol1Corners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { P, th, a, b } = useP();
  const t = (i: number, x: number) => at(scene, i, x);
  const segs: Seg3[] = [
    { k: 'S', p0: [0, 0], p1: [b, 0], ang: -90, f0: t(0, 0.4), f1: t(0, 0.98) },
    { k: 'T', p0: [b, 0], p1: [b, 0], ang: -90, ang1: th, f0: t(1, 0.0), f1: t(1, 0.26) },
    { k: 'S', p0: [b, 0], p1: [0, a], ang: th, f0: t(1, 0.26), f1: t(1, 0.58) },
    { k: 'T', p0: [0, a], p1: [0, a], ang: th, ang1: 180, f0: t(1, 0.58), f1: t(1, 0.72) },
    { k: 'S', p0: [0, a], p1: [0, 0], ang: 180, f0: t(1, 0.72), f1: t(1, 0.86) },
    { k: 'T', p0: [0, 0], p1: [0, 0], ang: 180, ang1: 270, f0: t(1, 0.86), f1: t(2, 0.2) },
  ];
  const pr = (s: Seg3) => Math.max(0, Math.min(1, (f - s.f0) / (s.f1 - s.f0)));
  const cur = segs.find((s) => f >= s.f0 && f < s.f1) ?? (f >= segs[5].f1 ? segs[5] : null);
  const q = cur ? pr(cur) : 0;
  const pos: V = cur ? [cur.p0[0] + (cur.p1[0] - cur.p0[0]) * q, cur.p0[1] + (cur.p1[1] - cur.p0[1]) * q] : [0, 0];
  const ang = cur ? (cur.k === 'T' ? cur.ang + ((cur.ang1 as number) - cur.ang) * q : cur.ang) : -90;
  const tp = (i: number) => pr(segs[[1, 3, 5][i]]);
  const fly = ease(f, t(2, 0.3), 44);
  const TX = 1480, TY = 410, K = 110 / 70;
  const [wx, wy] = P(...pos);
  const [ax, ay] = P(pos[0] + Math.cos(dr(ang)), pos[1] + Math.sin(dr(ang)));
  const cs: V[] = [[0, 0], [b, 0], [0, a]];
  const order = [1, 2, 0]; // slice index per turn
  void order;
  const sliceT = (i: number) => (i === 1 ? tp(0) : i === 2 ? tp(1) : tp(2));
  return (
    <>
      <Svg>
        <TriF />
        <OutRects />
        <RightMark />
        {[0, 1, 2].map((i) => {
          const c = P(...cs[i]);
          const tr = fly > 0 ? `translate(${c[0] + (TX - c[0]) * fly} ${c[1] + (TY - c[1]) * fly}) scale(${1 + (K - 1) * fly}) translate(${-c[0]} ${-c[1]})` : undefined;
          return <Slice key={i} i={i} t={sliceT(i)} fo={fly > 0 ? 0.55 : 0.3} color={fly > 0 ? SLC[i] : PUR} transform={tr} stroke={fly > 0 ? '#fff' : PUR} />;
        })}
        {cur && f < t(2, 0.3) + 6 && (
          <g opacity={1 - fly}>
            <line x1={wx} y1={wy} x2={ax} y2={ay} stroke={INK} strokeWidth={6} strokeLinecap="round" />
            <circle cx={ax} cy={ay} r={7} fill={INK} />
            <circle cx={wx} cy={wy} r={15} fill={TEAL} stroke="#fff" strokeWidth={4} />
          </g>
        )}
        <SideLabels inStrip colors={[INK, INK, INK]} />
      </Svg>
      <Eq x={TX} y={565} start={t(3, 0.1)} tex={T`\pi\times1^2=\pi`} size={60} center />
      <Eq x={1180} y={670} start={t(3, 0.6)} tex={T`30+\pi`} size={84} color={PUR} />
      <Chip x={1480} y={690} start={t(3, 0.7)} color={PUR} soft size={44}>outside strip</Chip>
    </>
  );
};

// ---------- sol1-middle ----------
const M0: V = [2, 2];
const FEET: V[] = [[2, 0], [0, 2], [2 + 10 / 13, 2 + 24 / 13]];
const Sol1Middle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = useP();
  const t = (i: number, x: number) => at(scene, i, x);
  const L1 = t(1, 0), L2 = t(2, 0), L3 = t(3, 0), L4 = t(4, 0);
  const rl: [V, V][] = [[FEET[0], [2.5, 1.0]], [FEET[1], [1.0, 2.5]], [FEET[2], [2.56, 3.3]]];
  return (
    <>
      <Svg>
        <TriF fill="#e9ecf2" />
        <OutStrip op={0.14} />
        <Poly v={[M0, [0, 0], [12, 0]]} fill={BLU} fo={0.3} start={L2 + 30} />
        <Poly v={[M0, [0, 0], [0, 5]]} fill={PNK} fo={0.3} start={L2 + 50} />
        <Poly v={[M0, [12, 0], [0, 5]]} fill={TEAL} fo={0.3} start={L2 + 70} />
        {[[0, 0], [12, 0], [0, 5]].map((c, i) => <Seg key={i} p0={M0} p1={c as V} start={L2 + 12 + i * 18} color={INK} w={4} />)}
        {FEET.map((fe, i) => <Seg key={i} p0={M0} p1={fe} start={L1 + 10 + i * 14} color={[BLU, PNK, TEAL][i]} w={6} dash="10 7" />)}
        <RightMark />
        <Dot at={M0} color={INK} start={L1 + 4} r={13} />
        {rl.map(([, p], i) => <St key={i} x={p[0]} y={p[1]} start={L1 + 26 + i * 12} end={L4} color={[BLU, PNK, TEAL][i]} size={50}>r</St>)}
        {rl.map(([, p], i) => <St key={i} x={p[0]} y={p[1]} start={L4} color={RED} size={50}>2</St>)}
        <SideLabels />
        {f >= L4 && <circle cx={g.P(2, 2)[0]} cy={g.P(2, 2)[1]} r={30 + 10 * Math.sin((f - L4) / 5)} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="8 6" />}
      </Svg>
      <Eq x={1150} y={90} start={t(0, 0.55)} tex={T`\dfrac12\times12\times5=30`} size={60} />
      <Eq x={1150} y={265} start={t(3, 0.1)} tex={T`\dfrac12\cdot r\cdot(5+12+13)=30`} size={48} />
      <Eq x={1150} y={395} start={t(3, 0.5)} tex={T`15r=30`} size={64} />
      <Eq x={1150} y={485} start={t(3, 0.82)} tex={T`r=2`} size={72} />
      <Chip x={1150} y={610} start={t(4, 0.12)} color={RED} size={56}>2 &gt; 1: too far</Chip>
      <Chip x={1150} y={725} start={t(4, 0.55)} color={INK} soft size={56}>there's a hole!</Chip>
    </>
  );
};

/** Dimension line for a full vertical distance, set beside the segment it measures. */
const VDim: React.FC<{ x: number; y1: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y1, start, end = INF, children }) => {
  const { u } = useP();
  const k = 10 / u;
  return (
    <>
      <Seg p0={[x, y1]} p1={[x, 0]} start={start} end={end} w={5} />
      <Seg p0={[x - k, y1]} p1={[x + k, y1]} start={start} end={end} w={5} />
      <Seg p0={[x - k, 0]} p1={[x + k, 0]} start={start + 8} end={end} w={5} />
      <St x={x + 28 / u} y={y1 / 2} start={start + 8} end={end} size={50}>{children}</St>
    </>
  );
};

// ---------- sol1-hole ----------
const Sol1Hole: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const g = useP();
  const d = ease(f, t(0, 0.15), 60);
  const hole = offTri(g, d);
  const L1 = t(1, 0), L2 = t(2, 0), L3 = t(3, 0), L4 = t(4, 0);
  return (
    <>
      <Svg>
        <TriF fill="#e9ecf2" />
        <OutStrip op={0.14} />
        <InStrip hole={hole} op={1} />
        <HoleOutline hole={hole} op={ease(f, t(0, 0.15), 10)} />
        <TriF fill="none" />
        <RightMark />
        {/* parallel marks: bottom 1, left 2, hypotenuse 3 */}
        <Chev at={[6, 0]} ang={0} n={1} start={L1 + 10} end={L2} color={BLU} />
        <Chev at={[4, 1]} ang={0} n={1} start={L1 + 10} end={L2} color={BLU} />
        <Chev at={[0, 2.5]} ang={90} n={2} start={L1 + 30} end={L2} color={PNK} />
        <Chev at={[1, 2.25]} ang={90} n={2} start={L1 + 30} end={L2} color={PNK} />
        <Chev at={[6, 2.5]} ang={157.38} n={3} start={L1 + 50} end={L2} color={TEAL} />
        <Chev at={[4, 2.25]} ang={157.38} n={3} start={L1 + 50} end={L2} color={TEAL} />
        {/* M and the 2 / 1 segments */}
        {FEET.map((fe, i) => (
          <Seg key={i} p0={M0} p1={fe} start={L2 + 8 + i * 12} end={L4} color={INK} w={4} dash="4 8" />
        ))}
        {([[2, 1], [1, 2], [2 + 5 / 13, 2 + 12 / 13]] as V[]).map((nf, i) => (
          <Seg key={i} p0={M0} p1={nf} start={L2 + 30 + i * 12} end={L4} color={AMBD} w={9} />
        ))}
        <Dot at={M0} start={L2} end={L4} r={13} />
        <VDim x={3.05} y1={2} start={L2 + 22} end={L3 + 4}>2</VDim>
        {[[1.62, 1.5], [1.5, 2.42], [2.72, 2.4]].map((p, i) => <St key={i} x={p[0]} y={p[1]} start={L2 + 40 + i * 12} end={L3 + 4} color={AMBD} size={50}>1</St>)}
        <St x={4} y={0.45} start={t(3, 0.6)} end={L4} color={BLU} size={50}>×½</St>
        <St x={2.15} y={3.55} start={t(3, 0.8)} color={PNK} size={50} end={L4}>×½</St>
        <St x={3} y={1.65} start={t(4, 0.82)} color={AMBD} size={64}>7.5</St>
      </Svg>
      <Eq x={1150} y={160} start={t(3, 0.2)} tex={T`1\text{ is half of }2`} end={L4} size={56} />
      <Eq x={1150} y={270} start={t(3, 0.7)} tex={T`\text{each length}\times\dfrac12`} end={L4} size={56} />
      <Eq x={1150} y={130} start={t(4, 0.05)} tex={T`\dfrac12\times\dfrac12=\dfrac14`} size={64} />
      <Eq x={1150} y={330} start={t(4, 0.62)} tex={T`30\div4=7.5`} size={72} color={AMBD} />
    </>
  );
};

// ---------- sol1-total ----------
const Sol1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const g = useP();
  const L1 = t(1, 0), L2 = t(2, 0), L3 = t(3, 0);
  const glow = 0.35 + 0.35 * Math.sin(Math.min(1, f / 40) * Math.PI);
  const bw1 = 331 * ease(f, L1 + 6, 24), bw2 = 225 * ease(f, L1 + 22, 24);
  return (
    <>
      <Svg>
        <TriF fill="#fff" />
        <OutStrip fo={0.3 + (f >= L2 ? 0.1 : 0)} />
        <InStrip hole={MH} fo={f < L1 ? glow : 0.4} />
        <HoleOutline hole={MH} fill="none" />
        <TriF fill="none" />
        <RightMark />
        {f >= L1 && (
          <g opacity={ease(f, L1, 8)}>
            <rect x={1130} y={190} width={bw1} height={78} rx={14} fill={PUR} />
            <rect x={1130} y={290} width={bw2} height={78} rx={14} fill={AMB} />
            <text x={1130 + 18} y={230} fontSize={44} fontWeight={900} fill="#fff" dominantBaseline="central">30 + π ≈ 33.1</text>
            <text x={1130 + 18} y={330} fontSize={44} fontWeight={900} fill="#fff" dominantBaseline="central">22.5</text>
            <g opacity={ease(f, L1 + 40, 10)} transform={`translate(${1130 + 331 + 40} 228)`}>
              <polygon points="-34,22 -34,-14 -18,2 0,-24 18,2 34,-14 34,22" fill="#ffc83d" stroke="#d98a00" strokeWidth={4} strokeLinejoin="round" />
            </g>
          </g>
        )}
      </Svg>
      <Eq x={1150} y={120} start={t(0, 0.4)} end={L1} tex={T`30-7.5=22.5`} size={72} color={AMBD} />
      <Eq x={1130} y={385} start={L2 + 20} tex={T`30+\pi+22.5=52.5+\pi`} size={50} />
      <Eq x={1130} y={525} start={L3 + 10} tex={T`52.5=\dfrac{105}{2}`} size={60} />
      <Chip x={1130} y={705} start={t(3, 0.62)} color={OK} size={64}>C&nbsp;&nbsp;105/2 + π</Chip>
      <Chime start={end(scene, 3)} />
    </>
  );
};

// ---------- sol2 ----------
const PP: V = [4, 2];
const PF: V = [4 + 80 / 169, 2 + 192 / 169];
const Sol2Rule: SceneComponent = ({ scene }) => {
  const t = (i: number, x: number) => at(scene, i, x);
  const L1 = t(1, 0), L2 = t(2, 0), L3 = t(3, 0);
  return (
    <>
      <Svg>
        <TriF />
        <HoleOutline hole={MH} fill="none" op={0.45} />
        <RightMark />
        <Poly v={[PP, [0, 0], [0, 5]]} fill={BLU} fo={0.28} start={L2 + 40} />
        <Poly v={[PP, [0, 0], [12, 0]]} fill={PNK} fo={0.28} start={L2 + 60} />
        <Poly v={[PP, [12, 0], [0, 5]]} fill={TEAL} fo={0.28} start={L2 + 80} />
        {[[0, 0], [12, 0], [0, 5]].map((c, i) => <Seg key={i} p0={PP} p1={c as V} start={L2 + 10 + i * 16} color={INK} w={3} />)}
        <Seg p0={PP} p1={[0, 2]} start={L1 + 14} color={BLU} w={6} />
        <Seg p0={PP} p1={[4, 0]} start={L1 + 34} color={PNK} w={6} />
        <Seg p0={PP} p1={PF} start={L1 + 54} color={TEAL} w={6} />
        <Dot at={PP} start={L1 + 4} r={13} />
        <St x={2} y={2.42} start={L1 + 24} color={BLU}>x</St>
        <St x={4.4} y={0.95} start={L1 + 44} color={PNK}>y</St>
        <St x={4.95} y={2.55} start={L1 + 64} color={TEAL}>d</St>
        <SideLabels />
      </Svg>
      <Eq x={1130} y={160} start={t(2, 0.55)} end={L3} tex={T`\dfrac{5x}{2}+\dfrac{12y}{2}+\dfrac{13d}{2}=30`} size={52} />
      <Eq x={1140} y={335} start={t(3, 0.55)} tex={T`5\textcolor{#3c83f6}{x}+12\textcolor{#e5439a}{y}+13\textcolor{#0cc281}{d}=60`} size={58} />
      <div style={{ position: 'absolute', left: 1115, top: 310, width: 720, height: 120, boxSizing: 'border-box', border: `5px solid ${OK}`, borderRadius: 22, opacity: ease(useCurrentFrame(), t(3, 0.75), 10) }} />
    </>
  );
};
const RULE = T`5\textcolor{#3c83f6}{x}+12\textcolor{#e5439a}{y}+13\textcolor{#0cc281}{d}=60`;
const Sol2Corners: SceneComponent = ({ scene }) => {
  const t = (i: number, x: number) => at(scene, i, x);
  const L1 = t(1, 0), L2 = t(2, 0);
  const f = useCurrentFrame();
  const { P } = useP();
  const on = f >= L2 ? 2 : 1; // the hole corner being talked about
  const [rx, ry] = P(...MH[on]);
  return (
    <>
      <Svg>
        <TriF />
        <HoleOutline hole={MH} fill="none" />
        <RightMark />
        <Seg p0={[0, 1]} p1={[7, 1]} start={t(1, 0.8)} color={BLU} w={8} />
        <Seg p0={[1, 0]} p1={[1, 3.5]} start={t(3, 0.55)} color={PNK} w={8} />
        {MH.map((c, i) => (
          <g key={i} opacity={i === on ? 1 : 1 - 0.7 * ease(f, L1, 10)}>
            <Dot at={c} color={[TEAL, BLU, PNK][i]} r={15} start={t(0, 0.35) + i * 10} />
          </g>
        ))}
        {f >= L1 && <circle cx={rx} cy={ry} r={28 + 4 * Math.sin((f - L1) / 5)} fill="none" stroke={[TEAL, BLU, PNK][on]} strokeWidth={6} opacity={ease(f, on === 2 ? L2 : L1, 8)} />}
        <Seg p0={[4, 0]} p1={[4, 1]} start={t(0, 0.6)} color={INK} w={5} />
        <Seg p0={[0, 1.9]} p1={[1, 1.9]} start={t(0, 0.7)} color={INK} w={5} />
        <Seg p0={[4, 2.25]} p1={[4 + 5 / 13, 2.25 + 12 / 13]} start={t(0, 0.8)} color={INK} w={5} />
        <St x={4.4} y={0.5} start={t(0, 0.65)} size={48}>1</St>
        <St x={0.5} y={2.35} start={t(0, 0.75)} size={48}>1</St>
        <St x={3.73} y={2.9} start={t(0, 0.85)} size={48}>1</St>
        <St x={4} y={1.55} start={t(1, 0.84)} color={BLU} size={52}>7</St>
        <St x={1.8} y={2.05} start={t(3, 0.6)} color={PNK} size={52}>3.5</St>
        <SideLabels />
      </Svg>
      <Eq x={1130} y={110} start={0} tex={RULE} size={56} />
      <Eq x={1130} y={230} start={t(1, 0.08)} end={L2} tex={T`5x+12(1)+13(1)=60`} size={56} />
      <Eq x={1130} y={330} start={t(1, 0.55)} end={L2} tex={T`5x=35`} size={64} />
      <Eq x={1130} y={430} start={t(1, 0.82)} end={L2} tex={T`x=7`} size={72} color={BLU} />
      <Eq x={1130} y={230} start={t(2, 0.05)} tex={T`5(1)+12y+13(1)=60`} size={56} />
      <Eq x={1130} y={330} start={t(2, 0.7)} tex={T`12y=42`} size={64} />
      <Eq x={1130} y={430} start={t(3, 0.4)} tex={T`y=3.5`} size={72} color={PNK} />
    </>
  );
};
const Sol2Area: SceneComponent = ({ scene }) => {
  const t = (i: number, x: number) => at(scene, i, x);
  return (
    <>
      <Svg>
        <TriF />
        <HoleOutline hole={MH} fill="none" />
        <RightMark />
        <Dot at={[1, 1]} color={TEAL} r={15} start={t(0, 0.1)} />
        <Seg p0={[1, 1]} p1={[7, 1]} start={t(0, 0.3)} color={BLU} w={8} />
        <Seg p0={[1, 1]} p1={[1, 3.5]} start={t(0, 0.6)} color={PNK} w={8} />
        <St x={4} y={1.55} start={t(0, 0.45)} color={BLU} size={52}>6</St>
        <St x={1.75} y={2.25} start={t(0, 0.75)} color={PNK} size={52}>2.5</St>
        <SideLabels />
      </Svg>
      <Eq x={1130} y={110} start={t(0, 0.35)} tex={T`7-1=6`} size={64} />
      <Eq x={1130} y={200} start={t(0, 0.7)} tex={T`3.5-1=2.5`} size={64} />
      <Eq x={1130} y={295} start={t(1, 0.45)} tex={T`\dfrac12\times6\times2.5=7.5`} size={64} />
      <Chip x={1130} y={475} start={t(1, 0.75)} color={OK} size={52}>✓ same hole</Chip>
      <Chip x={1130} y={590} start={t(2, 0.2)} color={BLU} soft size={52}>corners = check</Chip>
      <Chip x={1130} y={705} start={t(2, 0.6)} color={AMBD} soft size={52}>shrinking = speed</Chip>
    </>
  );
};

// ---------- traps ----------
const MiniFig: React.FC<{ x: number; y: number; mode: 'A' | 'B' | 'D' | 'E'; start: number }> = ({ x, y, mode, start }) => {
  const f = useCurrentFrame();
  const g: Gm = { ox: x, oy: y, u: 20, a: 5, b: 12 };
  const full = mode === 'D' || mode === 'E';
  return (
    <Fig g={g}>
      <Svg>
        <g opacity={ease(f, start, 10)}>
          {full && <TriF fill={PUR} sw={3} />}
          <TriF fill={full ? 'none' : '#fff'} sw={3} />
          <OutStrip fo={0.45} />
          {mode === 'B' && <InStrip hole={MH} />}
          {mode === 'B' && <HoleOutline hole={MH} fill="none" />}
          {mode === 'A' && f >= start + 14 && (
            <g stroke={RED} strokeWidth={8} strokeLinecap="round" opacity={ease(f, start + 14, 8)}>
              <line x1={x + 60} y1={y - 80} x2={x + 150} y2={y - 8} />
              <line x1={x + 150} y1={y - 80} x2={x + 60} y2={y - 8} />
            </g>
          )}
          {mode === 'D' && f >= start + 18 && <circle cx={x + 40} cy={y - 40} r={14 + 5 * Math.sin((f - start) / 4)} fill={RED} fillOpacity={0.5} stroke={RED} strokeWidth={4} />}
        </g>
      </Svg>
    </Fig>
  );
};
const TrapCard: React.FC<{ cx: number; cy: number; k: 'A' | 'B' | 'D' | 'E'; start: number; sum: string; children?: (x: number, y: number) => React.ReactNode }> = ({ cx, cy, k, start, sum, children }) => (
  <>
    <Box x={cx} y={cy} w={840} h={320} start={start} color={RED} />
    <Chip x={cx + 24} y={cy + 20} start={start + 4} color={RED} size={48}>{k}</Chip>
    <Eq x={cx + 134} y={cy + 20} start={start + 10} tex={sum} size={50} />
    <MiniFig x={cx + 50} y={cy + 270} mode={k} start={start + 6} />
    {children?.(cx + 380, cy)}
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const t = (i: number, x = 0) => at(scene, i, x);
  return (
    <>
      <TrapCard cx={60} cy={125} k="A" start={t(0)} sum={T`30+\pi`}>
        {(x, y) => (
          <>
            <Lab x={x} y={y + 120} start={t(0, 0.3)} size={48} color={RED}>outside strip only</Lab>
            <Lab x={x} y={y + 190} start={t(0, 0.55)} size={48} color={RED}>triangle: gone</Lab>
          </>
        )}
      </TrapCard>
      <TrapCard cx={990} cy={125} k="B" start={t(1)} sum={T`60-15+\pi=45+\pi`}>
        {(x, y) => (
          <>
            <Eq x={x} y={y + 87} start={t(1, 0.3)} tex={T`\textcolor{#ef4343}{\cancel{15}}\ \ 7.5`} size={52} />
            <Eq x={x} y={y + 182} start={t(1, 0.6)} tex={T`\dfrac12\times\dfrac12=\dfrac14`} size={48} />
          </>
        )}
      </TrapCard>
      <TrapCard cx={60} cy={475} k="D" start={t(2)} sum={T`30+30+\pi=60+\pi`}>
        {(x, y) => (
          <>
            <Lab x={x} y={y + 120} start={t(2, 0.35)} size={48} color={RED}>middle: too far!</Lab>
            <Lab x={x} y={y + 190} start={t(2, 0.55)} size={48} color={RED}>hole filled in</Lab>
          </>
        )}
      </TrapCard>
      <TrapCard cx={990} cy={475} k="E" start={t(3)} sum={T`75+\pi>60+\pi`}>
        {(x, y) => (
          <>
            <Lab x={x} y={y + 120} start={t(3, 0.3)} size={48} color={RED}>bigger than the</Lab>
            <Lab x={x} y={y + 185} start={t(3, 0.3)} size={48} color={RED}>filled-in shape</Lab>
          </>
        )}
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ x: number; y: number; w: number; m?: number[] }> = ({ x, y, w, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 44, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A right triangle has sides 9, 12 and 15. What is the area of all points <Hi on={g(0)}>at most 1 unit</Hi> from its sides?
    </div>
  );
};
const VLabels: React.FC = () => (
  <>
    <St x={-0.6} y={4.5} size={48}>9</St>
    <St x={6} y={-0.6} size={48}>12</St>
    <St x={7.1} y={5.4} size={48}>15</St>
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <Fig g={VAR}>
    <Svg>
      <TriF />
      <RightMark />
      <VLabels />
    </Svg>
    <VQ x={800} y={150} w={1040} m={[at(scene, 1, 0.3)]} />
    <Chip x={800} y={440} start={at(scene, 1, 0.75)} color={PUR} size={56}>area = ?</Chip>
  </Fig>
);
const Try2: SceneComponent = ({ scene }) => (
  <Fig g={VAR}>
    <Svg>
      <TriF />
      <RightMark />
      <VLabels />
    </Svg>
    <VQ x={770} y={150} w={600} />
    <Countdown scene={scene} seconds={5} x={1660} y={600} tick={TICK} />
  </Fig>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const L1 = t(1, 0), L2 = t(2, 0), L3 = t(3, 0), L4 = t(4, 0);
  const VM: V = [3, 3];
  return (
    <Fig g={VAR}>
      <Svg>
        <TriF />
        <OutStrip op={f < L1 ? ease(f, 6, 14) : 0.14} />
        <RightMark />
        {f >= L2 && <InStrip hole={VH} op={ease(f, L2 + 40, 12)} />}
        {f >= L2 && <HoleOutline hole={VH} fill="none" />}
        <Dot at={VM} start={L1 + 90} r={12} />
        <Seg p0={VM} p1={[3, 0]} start={L2 + 10} color={INK} w={4} dash="4 8" />
        <Seg p0={VM} p1={[3, 1]} start={L2 + 30} color={AMBD} w={8} />
        <VDim x={3.95} y1={3} start={L2 + 24}>3</VDim>
        <St x={2.4} y={2} start={L2 + 44} color={AMBD} size={48}>2</St>
        <VLabels />
      </Svg>
      <Eq x={800} y={100} start={t(0, 0.2)} end={L1 + 7} tex={T`9+12+15=36`} size={56} />
      <Eq x={800} y={170 - 70 * ease(f, L1 + 4, 14)} start={t(0, 0.72)} tex={T`36+\pi`} size={64} color={PUR} />
      <Eq x={800} y={190} start={L1 + 4} tex={T`\dfrac12\times12\times9=54`} size={52} />
      <Eq x={800} y={340} start={t(1, 0.4)} tex={T`\dfrac12\cdot r\cdot36=54`} size={52} />
      <Eq x={800} y={490} start={t(1, 0.62)} tex={T`18r=54`} size={56} />
      <Eq x={800} y={580} start={t(1, 0.82)} tex={T`r=3`} size={64} />
      <Eq x={1330} y={105} start={t(2, 0.3)} tex={T`\text{lengths}\times\dfrac23`} size={52} color={AMBD} />
      <Eq x={1330} y={258} start={L3 + 10} tex={T`\dfrac23\times\dfrac23=\dfrac49`} size={52} />
      <Eq x={1330} y={404} start={t(3, 0.55)} tex={T`\dfrac49\times54=24`} size={52} />
      <Eq x={1330} y={545} start={t(4, 0.25)} tex={T`54-24=30`} size={56} />
      <Eq x={1290} y={635} start={t(4, 0.62)} tex={T`36+\pi+30=66+\pi`} size={52} color={OK} />
      <Chime start={end(scene, 4)} />
    </Fig>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const L1 = t(1, 0);
  const pul = 0.3 + 0.3 * Math.sin(Math.min(1, (f - 4) / 40) * Math.PI);
  return (
    <>
      <Svg>
        <TriF />
        <OutStrip fo={f < L1 ? 0.3 + pul : 0.3} />
        <InStrip hole={MH} op={ease(f, L1, 14)} />
        <HoleOutline hole={MH} fill="none" op={ease(f, L1 + 30, 14)} />
        <TriF fill="none" />
        <RightMark />
      </Svg>
      <Box x={1130} y={140} w={730} h={220} start={4} end={L1} color={PUR} />
      <Lab x={1160} y={165} start={10} end={L1} size={44} color={PUR}>outside:</Lab>
      <Lab x={1160} y={225} start={14} end={L1} size={44}>perimeter × width</Lab>
      <Lab x={1160} y={285} start={t(0, 0.6)} end={L1} size={44}>+ circle (radius = width)</Lab>
      <Box x={1130} y={140} w={730} h={220} start={L1 + 6} color={AMB} />
      <Lab x={1160} y={165} start={L1 + 12} size={44} color={AMBD}>inside:</Lab>
      <Lab x={1160} y={225} start={L1 + 16} size={44}>whole triangle</Lab>
      <Lab x={1160} y={285} start={L1 + 30} size={44} color={RED}>− the smaller copy</Lab>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-outside': Sol1Outside,
  'sol1-corners': Sol1Corners,
  'sol1-middle': Sol1Middle,
  'sol1-hole': Sol1Hole,
  'sol1-total': Sol1Total,
  'sol2-rule': Sol2Rule,
  'sol2-corners': Sol2Corners,
  'sol2-area': Sol2Area,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-ans': VarAnswer,
  recap: Recap,
};

const withFig = (S: SceneComponent): SceneComponent => (p) => (
  <Fig g={MAIN}>
    <S {...p} />
  </Fig>
);
const WRAPPED: Record<string, SceneComponent> = Object.fromEntries(
  Object.entries(SCENES).map(([k, v]) => [k, ['variant', 'try2', 'variant-ans', 'try1'].includes(k) ? v : withFig(v)]),
);

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={WRAPPED} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the triangle with both full strips and the white hole. No numbers, no answer.
export const Thumb: React.FC = () => {
  const g: Gm = { ox: 40, oy: 400, u: 46, a: 5, b: 12 };
  const SW = 6;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ color: PUR }}>Outside</span>, <span key="b" style={{ color: AMBD }}>or Inside?</span>]}>
      <Fig g={g}>
        <svg width={640} height={460} viewBox="0 0 640 460" style={{ overflow: 'visible' }}>
          <TriF fill="#fff" sw={SW} />
          <OutStrip fo={0.7} />
          <InStrip hole={MH} fo={0.8} />
          <HoleOutline hole={MH} />
          <TriF fill="none" sw={SW + 2} />
        </svg>
      </Fig>
    </ThumbFrame>
  );
};

export type { Scene };
