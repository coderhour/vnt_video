import React, { createContext, useContext } from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-ant-spider-shortest-thread';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = '#0cc281'; // ant, AC
const PUR = '#7b61ff'; // spider, BG
const AMB = '#f5a524'; // thread
const GB = '#3b82f6'; // gap right
const GT = '#14b8a6'; // gap forward
const GP = '#ec4899'; // gap up
const INK = '#5b6275';
const RED = '#ef4343';

type V3 = [number, number, number];
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;
const bump = (f: number, s: number, d = 30) => (f < s || f > s + d ? 0 : Math.sin((Math.PI * (f - s)) / d));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------- the slanted cube view: S(x,y,z) = (ox + u(x + k y), oy - u(z + m y)) ----------
type View = { u: number; k: number; m: number; ox: number; oy: number; e: number };
const mkView = (o: Partial<View> = {}): View => {
  const e = o.e ?? 6;
  return { u: 440 / e, k: 55 / 140, m: 45 / 140, ox: 150, oy: 780, e, ...o };
};
const ViewCtx = createContext<View>(mkView());
const useV = () => useContext(ViewCtx);
const proj = (v: View, p: V3): [number, number] => [v.ox + v.u * (p[0] + v.k * p[1]), v.oy - v.u * (p[2] + v.m * p[1])];

const Fig: React.FC<{ v: View; children: React.ReactNode }> = ({ v, children }) => (
  <ViewCtx.Provider value={v}>
    <AbsoluteFill>{children}</AbsoluteFill>
  </ViewCtx.Provider>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

const corners = (e: number): Record<string, V3> => ({
  A: [0, 0, 0], B: [e, 0, 0], C: [e, e, 0], D: [0, e, 0], E: [0, 0, e], F: [e, 0, e], G: [e, e, e], H: [0, e, e],
});
const OFF: Record<string, [number, number]> = { A: [-40, 34], B: [36, 40], C: [40, 10], D: [-32, -14], E: [-42, -8], F: [38, -8], G: [38, -10], H: [-34, -18] };

const SOLID = ['AB', 'BF', 'FE', 'EA', 'BC', 'CG', 'GF', 'GH', 'HE'];
const HIDDEN = ['AD', 'DC', 'DH'];

/** Polygon from 3D points. */
const Poly: React.FC<{ pts: V3[]; fill: string; op?: number; stroke?: string; sw?: number; dash?: string }> = ({ pts, fill, op = 1, stroke, sw = 4, dash }) => {
  const v = useV();
  if (op <= 0) return null;
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${proj(v, p).map((n) => n.toFixed(1)).join(' ')}`).join(' ') + 'Z';
  return <path d={d} fill={fill} fillOpacity={op} stroke={stroke ?? 'none'} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" />;
};

/** A line from a to b drawn to `prog` (0..1), optional arrow head. */
const Seg: React.FC<{ a: V3; b: V3; prog?: number; color: string; w?: number; dash?: string; arrow?: boolean; halo?: boolean; op?: number }> = ({
  a, b, prog = 1, color, w = 8, dash, arrow = false, halo = false, op = 1,
}) => {
  const v = useV();
  if (prog <= 0 || op <= 0) return null;
  const [x1, y1] = proj(v, a);
  const [x2f, y2f] = proj(v, b);
  const x2 = lerp(x1, x2f, prog), y2 = lerp(y1, y2f, prog);
  const ang = Math.atan2(y2f - y1, x2f - x1);
  const hl = 30;
  const head = arrow && prog > 0.95 ? `M${x2} ${y2} L${x2 - hl * Math.cos(ang - 0.5)} ${y2 - hl * Math.sin(ang - 0.5)} L${x2 - hl * Math.cos(ang + 0.5)} ${y2 - hl * Math.sin(ang + 0.5)}Z` : '';
  return (
    <g opacity={op}>
      {halo && <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fff" strokeWidth={w + 14} strokeLinecap="round" />}
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
      {head && <path d={head} fill={color} />}
    </g>
  );
};

const Dot: React.FC<{ p: V3; color: string; r?: number; op?: number }> = ({ p, color, r = 11, op = 1 }) => {
  const v = useV();
  const [x, y] = proj(v, p);
  return <circle cx={x} cy={y} r={r} fill={color} stroke="#fff" strokeWidth={4} opacity={op} />;
};

/** SVG text label next to a 3D point. */
const Tag: React.FC<{ p: V3; dx?: number; dy?: number; text: string; color?: string; size?: number; op?: number; anchor?: 'start' | 'middle' | 'end'; italic?: boolean }> = ({
  p, dx = 0, dy = 0, text, color = C.ink, size = 48, op = 1, anchor = 'middle', italic = false,
}) => {
  const v = useV();
  if (op <= 0) return null;
  const [x, y] = proj(v, p);
  return (
    <text x={x + dx} y={y + dy} textAnchor={anchor} fontSize={size} fontWeight={900} fill={color} opacity={op} fontStyle={italic ? 'italic' : 'normal'} stroke="#fff" strokeWidth={10} paintOrder="stroke" style={{ fontFamily: 'inherit' }}>
      {text}
    </text>
  );
};

/** HTML (KaTeX) label next to a 3D point; centred on it. */
const HTag: React.FC<{ p: V3; dx?: number; dy?: number; tex: string; color?: string; size?: number; start?: number; end?: number; backing?: boolean }> = ({
  p, dx = 0, dy = 0, tex, color = C.ink, size = 52, start = -1000, end = INF, backing = false,
}) => {
  const v = useV();
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = proj(v, p);
  return (
    <div style={{ position: 'absolute', left: x + dx, top: y + dy, transform: 'translate(-50%, -50%)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', textShadow: '0 0 8px #fff, 0 0 8px #fff, 0 0 8px #fff', fontWeight: 800, ...(backing && { background: '#fff', borderRadius: 14, padding: '0 6px' }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Ant: React.FC<{ p: V3; s?: number; op?: number }> = ({ p, s = 1.3, op = 1 }) => {
  const v = useV();
  const [x, y] = proj(v, p);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={op}>
      <circle r={27} fill="#fff" opacity={0.75} />
      <path d="M-6 -3 L-14 -13 M0 -3 L0 -15 M6 -3 L14 -13 M-6 3 L-14 13 M0 3 L0 15 M6 3 L14 13" stroke="#087a52" strokeWidth={3.2} strokeLinecap="round" />
      <circle cx={-14} r={7} fill={GRN} stroke="#087a52" strokeWidth={2.5} />
      <circle cx={-1} r={8.5} fill={GRN} stroke="#087a52" strokeWidth={2.5} />
      <circle cx={14} r={10.5} fill={GRN} stroke="#087a52" strokeWidth={2.5} />
      <path d="M-18 -6 L-24 -14 M-18 -3 L-26 -8" stroke="#087a52" strokeWidth={2.5} strokeLinecap="round" />
    </g>
  );
};
const Spider: React.FC<{ p: V3; s?: number; op?: number }> = ({ p, s = 1.3, op = 1 }) => {
  const v = useV();
  const [x, y] = proj(v, p);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={op}>
      <circle r={28} fill="#fff" opacity={0.75} />
      <path d="M-8 -4 Q-18 -20 -26 -14 M-9 -1 Q-22 -6 -29 2 M-9 3 Q-22 8 -28 18 M-7 7 Q-14 20 -20 24 M8 -4 Q18 -20 26 -14 M9 -1 Q22 -6 29 2 M9 3 Q22 8 28 18 M7 7 Q14 20 20 24" stroke="#4b3bb5" strokeWidth={3} fill="none" strokeLinecap="round" />
      <circle cy={4} r={13} fill={PUR} stroke="#4b3bb5" strokeWidth={2.5} />
      <circle cy={-10} r={8} fill={PUR} stroke="#4b3bb5" strokeWidth={2.5} />
    </g>
  );
};

/** Wavy dashed "?" thread between two 3D points. */
const Wavy: React.FC<{ a: V3; b: V3; prog?: number; qOp?: number }> = ({ a, b, prog = 1, qOp = 1 }) => {
  const v = useV();
  if (prog <= 0) return null;
  const [x1, y1] = proj(v, a);
  const [x2, y2] = proj(v, b);
  const L = Math.hypot(x2 - x1, y2 - y1);
  const nx = -(y2 - y1) / L, ny = (x2 - x1) / L;
  const n = 48;
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const t = (i / n) * prog;
    const w = 11 * Math.sin(t * Math.PI * 9) * Math.sin(Math.PI * t);
    return `${i ? 'L' : 'M'}${(lerp(x1, x2, t) + nx * w).toFixed(1)} ${(lerp(y1, y2, t) + ny * w).toFixed(1)}`;
  }).join(' ');
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  return (
    <g>
      <path d={pts} fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" />
      <path d={pts} fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" strokeDasharray="16 12" />
      <text x={mx - 52} y={my - 22} fontSize={78} fontWeight={900} fill={AMB} opacity={qOp * prog} stroke="#fff" strokeWidth={10} paintOrder="stroke" textAnchor="middle">?</text>
    </g>
  );
};

type CubeP = { off?: Record<string, [number, number]>; floor?: number; rw?: number; lw?: number; labels?: number; ac?: number; bg?: number; acW?: number; bgW?: number; pl?: Record<string, number>; hide?: string; edgeOp?: number };
const Cube: React.FC<CubeP> = ({ off = {}, floor = 1, rw = 1, lw = 0, labels = 1, ac = 0, bg = 0, acW = 12, bgW = 12, pl = {}, hide = '', edgeOp = 1 }) => {
  const v = useV();
  const c = corners(v.e);
  const P = (s: string) => s.split('').map((k) => c[k]);
  const edge = (e: string, dash?: string) => {
    const [a, b] = [proj(v, c[e[0]]), proj(v, c[e[1]])];
    return <line key={e} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={INK} strokeWidth={6} strokeLinecap="round" strokeDasharray={dash} opacity={edgeOp} />;
  };
  return (
    <g>
      <Poly pts={P('ABCD')} fill={GRN} op={0.2 * floor} />
      <Poly pts={P('BCGF')} fill={PUR} op={0.18 * rw} />
      <Poly pts={P('ADHE')} fill={PUR} op={0.2 * lw} />
      {HIDDEN.map((e) => edge(e, '12 9'))}
      {SOLID.map((e) => edge(e))}
      <Seg a={c.A} b={c.C} prog={ac} color={GRN} w={acW} />
      <Seg a={c.B} b={c.G} prog={bg} color={PUR} w={bgW} halo />
      {labels > 0 &&
        Object.keys(c).filter((k) => !hide.includes(k)).map((k) => {
          const [x, y] = proj(v, c[k]);
          return <text key={k} x={x + (off[k] ?? OFF[k])[0]} y={y + (off[k] ?? OFF[k])[1]} textAnchor="middle" fontSize={48 * (1 + 0.4 * (pl[k] ?? 0))} fontWeight={900} fill={pl[k] ? PUR : C.ink} opacity={labels} stroke="#fff" strokeWidth={9} paintOrder="stroke">{k}</text>;
        })}
    </g>
  );
};

// ---------- small building blocks (right-hand panel) ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
/** One expression that changes form: the latest stage whose frame has passed. */
const EqSeq: React.FC<{ x: number; y: number; stages: [number, string][]; end?: number; size?: number; color?: string }> = ({ x, y, stages, end = INF, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < stages[0][0] || f >= end) return null;
  const cur = [...stages].reverse().find(([s]) => f >= s)!;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, stages[0][0], 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, stages[0][0], 12)) * 16}px)` }}>
      <Tex tex={cur[1]} size={size} color={color} />
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1.1, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = '#d5d9e4', children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, padding: '14px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)` }}>
      {children}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
/** Fades its children in/out over [from, to). */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 8) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

// ---------- question card + choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; variant?: boolean; act?: number[]; size?: number }> = ({ x, y, w, variant = false, act, size = 42 }) => {
  const f = useCurrentFrame();
  const cur = act ? act.reduce((acc, s, i) => (f >= s ? i : acc), -1) : -1;
  const hl = (i: number): React.CSSProperties => ({ background: cur === i ? C.violetSoft : 'transparent', borderRadius: 12, padding: '2px 10px', margin: '0 -10px', transition: 'none' });
  const d = <i style={{ fontFamily: 'inherit' }}>d</i>;
  const lines: React.ReactNode[] = variant
    ? [<>Edge 9. The shortest distance {d} between lines AC and DE:</>, <Tex key="t" tex={T`d^2 = ?`} size={64} />]
    : [
        <>Cube ABCDEFGH has edge length 6. ABCD is the bottom face.</>,
        <>E, F, G and H are directly above A, B, C and D.</>,
        <>{d} is the shortest distance between line AC and line BG.</>,
        <Tex key="t" tex={T`d^2 = ?`} size={64} />,
      ];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 30, padding: '22px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 700, lineHeight: 1.3 }}>
      {lines.map((l, i) => (
        <div key={i} style={{ ...hl(i), marginTop: i ? 10 : 0 }}>{l}</div>
      ))}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; w: number; lit?: (number | null)[]; size?: number }> = ({ x, y, w, lit, size = 46 }) => {
  const f = useCurrentFrame();
  const cw = (w - 4 * 14) / 5;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14 }}>
      {['8', '9', '12', '18', '36'].map((v, i) => {
        const on = !lit || (lit[i] !== null && f >= lit[i]!);
        return (
          <div key={i} style={{ width: cw, boxSizing: 'border-box', textAlign: 'center', background: on && lit ? C.violetSoft : '#fff', border: `4px solid ${on && lit ? PUR : '#d5d9e4'}`, borderRadius: 18, padding: '10px 0', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- ant / spider move labels ----------
/** Ant (t,t,0): right then back; spider (6,s,s): back then up. */
const AntMoves: React.FC<{ t: number; a?: number; b?: number; ta?: string; tb?: string }> = ({ t, a = 1, b = 1, ta = '3 right', tb = '3 back' }) => (
  <g>
    <Seg a={[0, 0, 0]} b={[t, 0, 0]} prog={a} color={GB} w={10} />
    <Seg a={[t, 0, 0]} b={[t, t, 0]} prog={b} color={GT} w={10} />
    <Tag p={[t / 2, 0, 0]} dy={54} text={ta} color={GB} op={a > 0.5 ? 1 : 0} />
    <Tag p={[t, t / 2, 0]} dx={26} dy={40} text={tb} color={GT} anchor="start" op={b > 0.5 ? 1 : 0} />
  </g>
);
const SpiderMoves: React.FC<{ s: number; a?: number; b?: number; ta?: string; tb?: string }> = ({ s, a = 1, b = 1, ta = '2 back', tb = '2 up' }) => (
  <g>
    <Seg a={[6, 0, 0]} b={[6, s, 0]} prog={a} color={GT} w={10} />
    <Seg a={[6, s, 0]} b={[6, s, s]} prog={b} color={GP} w={10} />
    <Tag p={[6, s / 2, 0]} dx={34} dy={34} text={ta} color={GT} anchor="start" op={a > 0.5 ? 1 : 0} />
    <Tag p={[6, s, s / 2]} dx={30} dy={14} text={tb} color={GP} anchor="start" op={b > 0.5 ? 1 : 0} />
  </g>
);

const antAt = (t: number): V3 => [t, t, 0];
const spAt = (s: number): V3 => [6, s, s];

// =====================================================================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const t = 1.5 * ease(f, 8, at(scene, 1) - 14);
  const s = 4.5 * ease(f, 8, at(scene, 1) - 14);
  return (
    <Fig v={mkView({ ox: 640 })}>
      <Svg>
        <Cube floor={1} rw={1} labels={0.9} ac={1} bg={1} />
        <Wavy a={antAt(1.5)} b={spAt(4.5)} prog={ease(f, L1 + 4, 28)} />
        <Ant p={antAt(t)} />
        <Spider p={spAt(s)} />
      </Svg>
    </Fig>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const pulse = bump(f, s(0, 0.35), 40);
  const pl: Record<string, number> = {};
  ['E', 'F', 'G', 'H'].forEach((k, i) => (pl[k] = bump(f, s(1, 0.1 + 0.15 * i), 36)));
  const L2 = s(2);
  const gl = (st: number) => 12 + 8 * bump(f, st, 50);
  return (
    <>
      <Fig v={mkView()}>
        <Svg>
          <Cube floor={1 + pulse} rw={0.6} labels={1} pl={pl} ac={ease(f, s(2, 0.45), 16)} bg={ease(f, s(2, 0.75), 16)} acW={gl(s(2, 0.45))} bgW={gl(s(2, 0.75))} />
          {['A', 'B', 'C', 'D'].map((k, i) => {
            const c = corners(6)[k];
            return <Seg key={k} a={c} b={[c[0], c[1], 2.2]} prog={ease(f, s(1, 0.1 + 0.15 * i), 14)} color={PUR} w={9} arrow op={f < L2 ? 1 : 0.0} />;
          })}
          <Tag p={[3, 0, 6]} dy={-24} text="6" color={C.ink} size={56 + 14 * bump(f, s(0, 0.2), 40)} />
        </Svg>
      </Fig>
      <QCard x={960} y={100} w={900} act={[s(0), s(1), s(2), s(3)]} />
      <ChoiceRow x={960} y={690} w={900} lit={[s(4, 0.15), s(4, 0.45), s(4, 0.75), s(5, 0.15), s(5, 0.6)]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const sw = s(2, 0.05), swD = 70;
  const k0 = 55 / 140;
  const k = f >= sw && f < sw + swD ? k0 + 0.34 * Math.sin((2 * Math.PI * (f - sw)) / swD) : k0;
  const on = f >= s(1);
  return (
    <>
      <Fig v={mkView({ k })}>
        <Svg>
          <Cube floor={1 + 0.5 * bump(f, s(1, 0.2), 40)} rw={1 + 0.5 * bump(f, s(1, 0.55), 40)} labels={1} ac={1} bg={1} />
          <Wavy a={antAt(1.5)} b={spAt(4.5)} prog={ease(f, s(2, 0.55), 28)} />
          <Ant p={antAt(1.5)} op={on ? 1 : 0} />
          <Spider p={spAt(4.5)} op={on ? 1 : 0} />
        </Svg>
      </Fig>
      <Chip x={960} y={230} start={s(1, 0.15)} color={GRN} size={50}>Ant: the floor, along AC</Chip>
      <Chip x={960} y={350} start={s(1, 0.55)} color={PUR} size={50}>Spider: the right wall, along BG</Chip>
      <Eq x={960} y={560} start={s(2, 0.6)} tex={T`d = \text{shortest thread}`} size={64} color={AMB} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig v={mkView({ u: 48, ox: 95, oy: 640 })}>
      <Svg><Cube floor={1} rw={1} labels={1} ac={1} bg={1} /></Svg>
    </Fig>
    <QCard x={580} y={110} w={820} size={40} />
    <ChoiceRow x={580} y={640} w={820} size={42} />
    <Countdown scene={scene} seconds={5} x={1640} y={470} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Spot: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const at1 = ease(f, s(1, 0.1), 24);
  const sp1 = ease(f, s(2, 0.1), 24);
  const t = lerp(1.5, 3, at1), sv = lerp(4.5, 2, sp1);
  const O: [number, number] = [1080, 400];
  return (
    <>
      <Fig v={mkView()}>
        <Svg>
          <Cube labels={1} ac={1} bg={1} />
          {f >= s(1, 0.35) && <AntMoves t={3} a={ease(f, s(1, 0.4), 16)} b={ease(f, s(1, 0.65), 16)} />}
          {f >= s(2, 0.35) && <SpiderMoves s={2} a={ease(f, s(2, 0.4), 16)} b={ease(f, s(2, 0.7), 16)} />}
          <Ant p={antAt(t)} />
          <Spider p={spAt(sv)} />
          {/* compass */}
          <g opacity={ease(f, s(1, 0), 12)} transform={`translate(${O[0]},${O[1]})`} stroke={C.ink} strokeWidth={6} fill={C.ink} strokeLinecap="round">
            <line x1={0} y1={0} x2={190} y2={0} /><path d="M190 0 L168 -13 L168 13Z" stroke="none" />
            <line x1={0} y1={0} x2={0} y2={-190} /><path d="M0 -190 L-13 -168 L13 -168Z" stroke="none" />
            <line x1={0} y1={0} x2={110} y2={-90} /><path d="M110 -90 L88 -86 L98 -70Z" stroke="none" />
            <g stroke="#fff" strokeWidth={8} paintOrder="stroke" fontSize={48} fontWeight={800} strokeLinejoin="round">
              <text x={200} y={16} stroke="none">right</text>
              <text x={-16} y={-206} textAnchor="start" stroke="none">up</text>
              <text x={126} y={-96} stroke="none">back</text>
            </g>
          </g>
        </Svg>
      </Fig>
      <Chip x={960} y={470} start={s(1, 0.5)} color={GRN} size={50}>Ant: 3 right, 3 back</Chip>
      <Chip x={960} y={590} start={s(2, 0.45)} color={PUR} size={50}>Spider: 2 back, 2 up</Chip>
    </>
  );
};

const Gaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const A: V3 = [3, 3, 0], Bk: V3 = [6, 3, 0], K: V3 = [6, 2, 0], Q: V3 = [6, 2, 2];
  const L2 = s(2), L3 = s(3), L4 = s(4);
  // floor inset, true size
  const TT = (x: number, y: number): [number, number] => [1100 + 55 * x, 800 - 55 * y];
  const [ax, ay] = TT(3, 3), [wx, wy] = TT(6, 3), [sx, sy] = TT(6, 2);
  return (
    <>
      <Fig v={mkView()}>
        <Svg>
          <Cube labels={0.5} ac={1} bg={1} />
          <Seg a={A} b={Bk} prog={ease(f, s(0, 0.55), 18)} color={GB} w={10} />
          <Seg a={Bk} b={K} prog={ease(f, s(1, 0.3), 14)} color={GT} w={10} />
          <Seg a={K} b={Q} prog={ease(f, s(1, 0.75), 16)} color={GP} w={10} />
          <Tag p={[4.5, 3, 0]} dy={-18} text="3" color={GB} op={f >= s(0, 0.6) ? 1 : 0} size={56} />
          <Tag p={[6, 2.5, 0]} dx={40} dy={40} text="1" color={GT} op={f >= s(1, 0.35) ? 1 : 0} size={56} anchor="start" />
          <Tag p={[6, 2, 1]} dx={34} dy={16} text="2" color={GP} op={f >= s(1, 0.8) ? 1 : 0} size={56} anchor="start" />
          <Seg a={A} b={K} prog={ease(f, L2 + 30, 18)} color={AMB} w={8} dash="12 9" op={f < L3 ? 1 : 0} />
          <Seg a={A} b={Q} prog={ease(f, L3 + 40, 22)} color={AMB} w={9} />
          <Ant p={A} /><Spider p={Q} />
        </Svg>
      </Fig>
      <Eq x={960} y={150} start={s(1, 0.55)} end={L2 + 30} tex={T`3 - 2 = 1`} size={56} color={GT} />
      <Eq x={960} y={150} start={L2 + 40} tex={T`3^2 + 1^2 = 10`} size={60} />
      <Eq x={960} y={270} start={L3 + 50} tex={T`10 + 2^2 = 14`} size={60} />
      <Eq x={960} y={390} start={s(4, 0.2)} tex={T`3^2 + 1^2 + 2^2 = 14`} size={60} />
      <Chip x={1560} y={392} start={s(4, 0.65)} color={AMB} size={52}>&lt; 14?</Chip>
      <Win from={L2 + 10} to={L3}>
        <svg width={1920} height={1080} style={{ position: 'absolute' }}>
          <rect x={1100} y={470} width={330} height={330} fill={GRN} fillOpacity={0.2} stroke={INK} strokeWidth={5} />
          <line x1={1430} y1={470} x2={1430} y2={800} stroke={PUR} strokeWidth={9} />
          <line x1={ax} y1={ay} x2={wx} y2={wy} stroke={GB} strokeWidth={9} />
          <line x1={wx} y1={wy} x2={sx} y2={sy} stroke={GT} strokeWidth={9} />
          <line x1={ax} y1={ay} x2={sx} y2={sy} stroke={AMB} strokeWidth={9} strokeDasharray="12 9" />
          <circle cx={ax} cy={ay} r={13} fill={GRN} stroke="#fff" strokeWidth={4} /><circle cx={sx} cy={sy} r={13} fill={PUR} stroke="#fff" strokeWidth={4} />
          <text x={1347} y={612} fontSize={52} fontWeight={900} fill={GB} textAnchor="middle" stroke="#fff" strokeWidth={9} paintOrder="stroke">3</text>
          <text x={1456} y={680} fontSize={52} fontWeight={900} fill={GT} stroke="#fff" strokeWidth={9} paintOrder="stroke">1</text>
          <text x={1100} y={440} fontSize={42} fontWeight={800} fill={C.muted}>the floor, from above</text>
        </svg>
      </Win>
      <Win from={L3 + 6} to={INF}>
        <svg width={1920} height={1080} style={{ position: 'absolute' }}>
          <path d="M1120 760 L1405 760 L1405 580Z" fill={AMB} fillOpacity={0.12} stroke={AMB} strokeWidth={9} strokeLinejoin="round" />
          <line x1={1120} y1={760} x2={1405} y2={760} stroke={AMB} strokeWidth={9} />
          <line x1={1405} y1={760} x2={1405} y2={580} stroke={GP} strokeWidth={10} />
          <path d="M1405 725 L1370 725 L1370 760" fill="none" stroke={INK} strokeWidth={4} />
          <text x={1440} y={685} fontSize={56} fontWeight={900} fill={GP} stroke="#fff" strokeWidth={9} paintOrder="stroke">2</text>
        </svg>
        <div style={{ position: 'absolute', left: 1262, top: 772, transform: 'translateX(-50%)' }}><Tex tex={T`\sqrt{10}`} size={52} color={AMB} /></div>
        <Label x={1120} y={500} start={L3 + 6} size={40} color={C.muted}>standing up</Label>
      </Win>
    </>
  );
};

const GapBars: React.FC<{ x: number; y: number; unit: number; v: [number, number, number]; start: number; total?: boolean; end?: number; labelOp?: number }> = ({ x, y, unit, v, start, total = true, end = INF, labelOp = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const cols = [GB, GT, GP];
  let cx = x;
  const sum = v[0] + v[1] + v[2];
  return (
    <div style={{ opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {total && (
        <>
          <div style={{ position: 'absolute', left: x, top: y - 90, width: sum * unit, height: 56, borderRadius: 14, background: '#d5d9e4', color: C.ink, fontSize: 48, fontWeight: 900, textAlign: 'center', lineHeight: '56px' }}>6</div>
        </>
      )}
      {v.map((n, i) => {
        const l = cx; cx += n * unit;
        return <div key={i} style={{ position: 'absolute', left: l, top: y, width: n * unit - 6, height: 70, borderRadius: 14, background: cols[i], color: '#fff', fontSize: 48, fontWeight: 900, textAlign: 'center', lineHeight: '70px', opacity: labelOp }}>{n % 1 ? n.toFixed(1) : n}</div>;
      })}
    </div>
  );
};

const Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const L1 = s(1), L2 = s(2), L3 = s(3);
  const A: V3 = [3, 3, 0], Bk: V3 = [6, 3, 0], K: V3 = [6, 2, 0], Q: V3 = [6, 2, 2];
  const gapOp = f < L1 - 6 ? 1 : f < L2 ? 0 : 0.55;
  return (
    <>
      <Fig v={mkView()}>
        <Svg>
          <Cube labels={0.5} ac={1} bg={1} />
          {gapOp > 0 && (
            <g opacity={gapOp}>
              <Seg a={A} b={Bk} color={GB} w={10} /><Seg a={Bk} b={K} color={GT} w={10} /><Seg a={K} b={Q} color={GP} w={10} />
            </g>
          )}
          {f >= L1 && f < L2 && (
            <g opacity={ease(f, L1, 10)}>
              <AntMoves t={3} ta="x right" tb="x back" />
              <SpiderMoves s={2} ta="y back" tb="y up" />
            </g>
          )}
          <Ant p={A} /><Spider p={Q} />
        </Svg>
      </Fig>
      <GapBars x={980} y={190} unit={100} v={[3, 1, 2]} start={s(0, 0.25)} end={L2} />
      <Eq x={980} y={320} start={s(0, 0.7)} end={L2} tex={T`3 + 1 + 2 = 6`} size={64} />
      <Eq x={980} y={90} start={L2 + 4} tex={T`\text{right: } 6 - x`} color={GB} size={56} />
      <Eq x={980} y={200} start={s(2, 0.3)} tex={T`\text{forward: } x - y`} color={GT} size={56} />
      <Eq x={980} y={310} start={s(2, 0.6)} tex={T`\text{up: } y`} color={GP} size={56} />
      <Chip x={1440} y={100} start={s(2, 0.8)} color={GRN} size={44}>3 → x</Chip>
      <Label x={1440} y={208} start={s(2, 0.7)} size={44} color={GT}>going back = minus</Label>
      <Chip x={1440} y={314} start={s(2, 0.9)} color={PUR} size={44}>2 → y</Chip>
      <EqSeq x={980} y={480} stages={[
        [L3 + 10, T`(6 - x) + (x - y) + y = 6`],
        [s(3, 0.45), T`(6 - \cancel{x}) + (\cancel{x} - y) + y = 6`],
        [s(3, 0.65), T`(6 - \cancel{x}) + (\cancel{x} - \cancel{y}) + \cancel{y} = 6`],
      ]} size={56} />
    </>
  );
};

const Equal: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const L1 = s(1), L2 = s(2), L3 = s(3), L4 = s(4), L5 = s(5);
  return (
    <>
      <Eq x={160} y={130} start={s(0, 0.15)} end={L2} tex={T`a + b + c = 6`} size={72} />
      <Eq x={160} y={270} start={s(0, 0.6)} end={L2} tex={T`a^2 + b^2 + c^2 = \text{smallest?}`} size={72} />
      <GapBars x={160} y={470} unit={150} v={[2, 2, 2]} start={s(1, 0.15)} end={L2} total={false} />
      <Eq x={1130} y={470} start={s(1, 0.65)} end={L2} tex={T`4 + 4 + 4 = 12`} size={72} />
      {/* L2: gaps as 2 + change */}
      <Eq x={160} y={130} start={L2 + 10} end={L3 + 6} tex={T`2 + p,\; 2 + q,\; 2 + r`} size={72} />
      <Eq x={160} y={270} start={s(2, 0.45)} end={L3 + 6} tex={T`p + q + r = 0`} size={72} color={AMB} />
      <Chip x={160} y={430} start={s(2, 0.8)} end={L3 + 6} color={C.muted} size={48} soft>3, 1, 2 → changes +1, −1, 0</Chip>
      {/* L3–L5 */}
      <Eq x={160} y={130} start={L3 + 24} tex={T`2 + p,\; 2 + q,\; 2 + r`} size={56} color={C.muted} end={INF} />
      <EqSeq x={160} y={260} stages={[
        [L3 + 14, T`\begin{array}{rcrcrcr}(2+p)^2 &=& 4 &+& 4p &+& p^2 \\ (2+q)^2 &=& 4 &+& 4q &+& q^2 \\ (2+r)^2 &=& 4 &+& 4r &+& r^2\end{array}`],
        [s(4, 0.1), T`\begin{array}{rcrcrcr}(2+p)^2 &=& 4 &+& \textcolor{#f5a524}{4p} &+& p^2 \\ (2+q)^2 &=& 4 &+& \textcolor{#f5a524}{4q} &+& q^2 \\ (2+r)^2 &=& 4 &+& \textcolor{#f5a524}{4r} &+& r^2\end{array}`],
      ]} size={56} />
      <EqSeq x={160} y={496} stages={[
        [s(4, 0.1), T`\text{sum} = 12 + 4(p + q + r) + p^2 + q^2 + r^2`],
        [s(4, 0.65), T`\text{sum} = 12 + \cancel{4(p + q + r)} + p^2 + q^2 + r^2`],
      ]} size={56} />
      <Eq x={1260} y={150} start={s(4, 0.35)} tex={T`4(p + q + r) = 0`} size={56} color={AMB} />
      <Eq x={160} y={600} start={L5 + 12} tex={T`\text{sum} = 12 + p^2 + q^2 + r^2`} size={72} />
      <Chip x={1160} y={606} start={s(5, 0.45)} color={C.muted} size={46} soft>each ≥ 0</Chip>
      <Eq x={160} y={730} start={s(5, 0.7)} tex={T`\ge 12`} size={80} color={C.green} />
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const t = lerp(3, 4, ease(f, s(0, 0.25), 36));
  const K: V3 = [6, 2, 0], Q: V3 = [6, 2, 2];
  const lab = f >= s(0, 0.75);
  const A = antAt(t);
  const r = ease(f, s(1, 0.3), 24);
  return (
    <>
      <Fig v={mkView()}>
        <Svg>
          <Cube labels={0.6} ac={1} bg={1} />
          <Seg a={A} b={[6, t, 0]} color={GB} w={10} />
          <Seg a={[6, t, 0]} b={K} color={GT} w={10} />
          <Seg a={K} b={Q} color={GP} w={10} />
          <Tag p={[(t + 6) / 2, t, 0]} dy={56} text="2" color={GB} size={56} op={lab ? 1 : 0} />
          <Tag p={[6, (t + 2) / 2, 0]} dx={40} dy={44} text="2" color={GT} size={56} anchor="start" op={lab ? 1 : 0} />
          <Tag p={[6, 2, 1]} dx={34} dy={16} text="2" color={GP} size={56} anchor="start" op={lab ? 1 : 0} />
          <Seg a={A} b={Q} prog={r} color={AMB} w={10} />
          <Ant p={A} /><Spider p={Q} />
        </Svg>
      </Fig>
      <Eq x={960} y={170} start={s(1, 0.3)} tex={T`d^2 = 2^2 + 2^2 + 2^2 = 12`} size={64} />
      <Chip x={960} y={360} start={s(1, 0.55)} color={C.green} size={72}>C &nbsp;12 ✓</Chip>
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- solution 2 ----------
const V2 = () => mkView({ u: 66, oy: 750 });
const pl2 = (b: number, g: number): V3 => [6 * b, 6 * b + 6 * g, 6 * g];

const Sheet: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const L3 = s(3), L4 = s(4);
  const A: V3 = [0, 0, 0], H: V3 = [0, 6, 6];
  const small = [pl2(-0.08, -0.08), pl2(1.12, -0.08), pl2(-0.08, 1.12)];
  const big = [pl2(-0.1, -0.1), pl2(0.45, -0.36), pl2(0.95, -0.38), pl2(1.12, -0.08), pl2(0, 1.12), pl2(-0.1, 0.5)];
  const sheetOp = ease(f, s(1, 0.2), 20);
  const ext = ease(f, L4 + 4, 24);
  const starts: V3[] = [[6, 2, 2], [6, 3, 3], [6, 4, 4]];
  const foot = (p: V3): V3 => [p[0] - 2, p[1] + 2, p[2] - 2];
  const inL3 = f >= L3 && f < L4;
  // straight-at-the-sheet view, true size
  const X = (n: number) => 180 + 0.9 * (n - 180);
  const Y = (n: number) => 190 + 0.9 * (n - 146);
  return (
    <>
      {!inL3 && (
        <Fig v={V2()}>
          <Svg>
            <Cube labels={1} off={{ H: [-66, 0], A: [-66, 10] }} floor={0.7} rw={0.5} lw={ease(f, s(0, 0.1), 16)} ac={1} bg={1} />
            <Seg a={A} b={H} prog={ease(f, s(0, 0.35), 20)} color={AMB} w={8} dash="12 9" />
            {f < L4 && <Poly pts={small} fill={AMB} op={0.25 * sheetOp} stroke={AMB} sw={4} dash="10 8" />}
            {f >= L4 && <Poly pts={[...big]} fill={AMB} op={0.25 * ease(f, L4, 10)} stroke={AMB} sw={4} dash="10 8" />}
            {f >= s(2, 0.1) && f < L4 && starts.map((p, i) => <Seg key={i} a={p} b={foot(p)} prog={ease(f, s(2, 0.2 + 0.2 * i), 18)} color={INK} w={7} dash="10 8" arrow />)}
            {f >= L4 && (
              <g>
                <Seg a={[6, 0, 0]} b={[4, 2, -2]} prog={ease(f, L4 + 14, 24)} color={AMB} w={9} arrow />
                <Dot p={[4, 2, -2]} color={AMB} op={ease(f, L4 + 38, 6)} />
              </g>
            )}
            {f >= s(0, 0.6) && <ParaMarks />}
          </Svg>
          <HTag p={[5.1, 1, -1]} dx={28} dy={40} tex={T`d`} color={AMB} size={64} start={L4 + 30} />
        </Fig>
      )}
      {inL3 && (
        <>
          <svg width={1920} height={1080} style={{ position: 'absolute' }}>
            <path d={`M180 ${Y(660)} L${X(774)} ${Y(660)} L${X(477)} ${Y(146)}Z`} fill={AMB} fillOpacity={0.25} stroke={AMB} strokeWidth={5} />
            <line x1={180} y1={Y(660)} x2={X(774)} y2={Y(660)} stroke={GRN} strokeWidth={12} />
            <line x1={X(477)} y1={Y(831)} x2={X(774)} y2={Y(317)} stroke="#fff" strokeWidth={26} />
            <line x1={X(477)} y1={Y(831)} x2={X(774)} y2={Y(317)} stroke={PUR} strokeWidth={12} />
            <line x1={180} y1={Y(660)} x2={X(477)} y2={Y(146)} stroke={AMB} strokeWidth={8} strokeDasharray="12 9" />
            <circle cx={X(576)} cy={Y(660)} r={28 + 6 * bump(f, L3 + 40, 40)} fill="none" stroke={RED} strokeWidth={7} opacity={ease(f, L3 + 30, 10)} />
            <circle cx={X(576)} cy={Y(660)} r={7} fill={C.ink} opacity={ease(f, L3 + 80, 8)} />
            {[['A', 150, 700], ['C', 810, 700], ['H', 534, 162], ['B', 424, 841], ['G', 810, 300]].map(([k, x, y]) => (
              <text key={k as string} x={X(x as number)} y={Y(y as number)} textAnchor="middle" fontSize={48} fontWeight={900} fill={C.ink} stroke="#fff" strokeWidth={9} paintOrder="stroke">{k}</text>
            ))}
          </svg>
          <Label x={900} y={300} start={L3 + 30} size={52} color={RED} w={780}>looks like a crossing</Label>
          <Label x={900} y={450} start={L3 + 100} size={46} color={C.muted} w={780}>the thread points straight at us (⊙)</Label>
        </>
      )}
      <Eq x={960} y={120} start={s(0, 0.5)} end={L3} tex={T`AH \parallel BG`} size={72} />
      <Chip x={960} y={290} start={s(1, 0.35)} end={L3} color={AMB} size={48}>sheet through A, C, H</Chip>
      <Label x={960} y={440} start={s(2, 0.45)} end={L3} size={48} w={850}>every spot on BG is the same distance from the sheet</Label>
      <Label x={960} y={140} start={L4 + 30} size={52} w={850}>d = distance from B to the sheet</Label>
    </>
  );
};
/** Parallel arrow marks on AH and BG in the cube view. */
const ParaMarks: React.FC = () => {
  const v = useV();
  const mark = (a: V3, b: V3, i: number) => {
    const [x1, y1] = proj(v, a), [x2, y2] = proj(v, b);
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    return (
      <g key={i} transform={`translate(${mx},${my}) rotate(${(ang * 180) / Math.PI})`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round">
        <path d="M-14 -16 L2 0 L-14 16" /><path d="M6 -16 L22 0 L6 16" />
      </g>
    );
  };
  return <g>{mark([0, 0, 0], [0, 6, 6], 0)}{mark([6, 0, 0], [6, 6, 6], 1)}</g>;
};

const Volume: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const L1 = s(1), L2 = s(2), L3 = s(3), L4 = s(4), L5 = s(5), L6 = s(6), L7 = s(7);
  const cube = corners(6);
  const edges: [string, number][] = [['AB', 0.15], ['BC', 0.3], ['AC', 0.45], ['AH', 0.6], ['CH', 0.75], ['BH', 0.9]];
  const mid = (a: V3, b: V3): V3 => lerp3(a, b, 0.5);
  return (
    <>
      <Win from={-5} to={L7 - 4}>
        <Fig v={V2()}>
          <Svg>
            <Cube labels={1} floor={0.4} rw={0.3} ac={0} bg={0} edgeOp={0.5} />
            <Poly pts={[cube.A, cube.B, cube.C]} fill={GRN} op={0.3 * ease(f, L1 + 10, 14)} />
            <Poly pts={[cube.A, cube.C, cube.H]} fill={AMB} op={0.3 * ease(f, L3 + 6, 14)} />
            {edges.map(([e, t]) => <Seg key={e} a={cube[e[0]]} b={cube[e[1]]} prog={ease(f, s(0, t), 14)} color={e.includes('H') ? AMB : INK} w={9} />)}
            <Seg a={cube.D} b={cube.H} prog={ease(f, L1 + 70, 18)} color={GP} w={10} />
            <Tag p={[0, 6, 3]} dx={-14} dy={16} text="6" color={GP} size={52} anchor="end" op={f >= L1 + 90 ? 1 : 0} />
            {f >= L5 && (
              <g>
                <Seg a={[6, 0, 0]} b={[4, 2, -2]} prog={ease(f, L5 + 40, 20)} color={AMB} w={9} dash="10 8" />
              </g>
            )}
          </Svg>
          <HTag p={mid(cube.A, cube.C)} backing tex={T`6\sqrt2`} size={52} color={AMB} start={L3 + 30} end={L5} />
          <HTag p={lerp3(cube.C, cube.H, 0.585)} backing tex={T`6\sqrt2`} size={52} color={AMB} start={L3 + 50} end={L5} />
          <HTag p={lerp3(cube.A, cube.H, 0.46)} backing tex={T`6\sqrt2`} size={52} color={AMB} start={L3 + 70} end={L5} />
          <HTag p={[5.1, 1, -1]} dx={28} dy={38} tex={T`d`} size={60} color={AMB} start={L5 + 60} />
        </Fig>
      </Win>
      <Eq x={960} y={100} start={L1 + 30} end={L2 + 26} tex={T`\dfrac12 \cdot 6 \cdot 6 = 18`} size={56} />
      <Eq x={960} y={100} start={L2 + 30} tex={T`V = \dfrac13 \cdot 18 \cdot 6 = 36`} size={56} end={L7 - 4} />
      <Eq x={960} y={250} start={L3 + 40} end={L4} tex={T`\sqrt{6^2 + 6^2} = 6\sqrt2`} size={56} />
      <Eq x={960} y={250} start={L4 + 20} end={L5} tex={T`\text{side}^2 = 72`} size={56} />
      <Eq x={960} y={370} start={L4 + 90} end={L5} tex={T`\dfrac{\sqrt3}{4} \cdot 72 = 18\sqrt3`} size={56} />
      <Eq x={960} y={280} start={L5 + 20} end={L6} tex={T`\dfrac13 \cdot 18\sqrt3 \cdot d = 36`} size={56} />
      <Eq x={960} y={470} start={L5 + 100} end={L6} tex={T`6\sqrt3 \cdot d = 36`} size={56} />
      <Eq x={960} y={280} start={L6 + 16} end={L7 - 4} tex={T`d = \dfrac{6}{\sqrt3}`} size={60} />
      <Eq x={960} y={470} start={L6 + 70} end={L7 - 4} tex={T`d^2 = \dfrac{36}{3} = 12`} size={60} />
      <Chip x={1560} y={500} start={L6 + 130} end={L7 - 4} color={C.green} size={56}>✓</Chip>
      <Chime start={lineEnd(scene, 6)} />
      <Card x={960} y={130} w={900} start={L7 + 4} color={GB}>
        <div style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.25 }}>Gaps add to one fixed number → <span style={{ color: GRN }}>make them equal</span></div>
      </Card>
      <Card x={960} y={420} w={900} start={L7 + 60} color={PUR}>
        <div style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.25 }}>Two lines that never meet and aren't parallel → <span style={{ color: PUR }}>a sheet</span></div>
      </Card>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; start: number; end?: number; label: string; children: React.ReactNode }> = ({ y, start, end = INF, label, children }) => (
  <Card x={960} y={y} w={900} h={150} start={start} end={end} color={RED}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 24, height: '100%' }}>
      <div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '6px 24px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>{label}</div>
      <div style={{ whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const L1 = s(1), L2 = s(2), L3 = s(3);
  const A3: V3 = [3, 3, 0];
  return (
    <>
      <Fig v={mkView()}>
        <Svg>
          <Cube labels={0.7} ac={1} bg={1} />
          <Seg a={[0, 0, 0]} b={[6, 0, 0]} prog={ease(f, s(0, 0.35), 20)} color={RED} w={12} op={f < L1 ? 1 : 0} />
          {f >= L1 && f < L2 && (
            <g>
              <Seg a={A3} b={[6, 3, 0]} prog={ease(f, L1 + 30, 16)} color={GB} w={10} />
              <Seg a={[6, 3, 0]} b={[6, 0, 0]} prog={ease(f, L1 + 70, 16)} color={GT} w={10} />
              <Seg a={A3} b={[6, 0, 0]} prog={ease(f, L1 + 110, 18)} color={RED} w={9} dash="12 9" />
              <Tag p={[4.5, 3, 0]} dy={-18} text="3" color={GB} size={56} op={f >= L1 + 40 ? 1 : 0} />
              <Tag p={[6, 1.5, 0]} dx={34} dy={34} text="3" color={GT} size={56} anchor="start" op={f >= L1 + 80 ? 1 : 0} />
              <Ant p={A3} /><Spider p={[6, 0, 0]} />
            </g>
          )}
          {f >= L3 && (
            <g>
              <Seg a={[4, 4, 0]} b={[6, 4, 0]} prog={ease(f, s(3, 0.4), 14)} color={GB} w={10} />
              <Seg a={[6, 4, 0]} b={[6, 2, 0]} prog={ease(f, s(3, 0.55), 14)} color={GT} w={10} />
              <Seg a={[4, 4, 0]} b={[6, 2, 0]} prog={ease(f, s(3, 0.68), 16)} color={RED} w={9} dash="12 9" />
              <Tag p={[5, 4, 0]} dx={36} dy={-18} text="2" color={GB} size={56} op={f >= s(3, 0.45) ? 1 : 0} />
              <Tag p={[6, 3, 0]} dx={34} dy={34} text="2" color={GT} size={56} anchor="start" op={f >= s(3, 0.6) ? 1 : 0} />
              <Ant p={[4, 4, 0]} /><Spider p={[6, 2, 2]} op={0.6} />
            </g>
          )}
        </Svg>
      </Fig>
      <Chip x={960} y={92} start={s(0, 0.2)} color={C.green} size={44}>C &nbsp;12</Chip>
      <TrapCard y={190} start={s(0, 0.3)} label="E · 36"><Tex tex={T`6^2 + 0^2 + 0^2 = 36`} size={52} /></TrapCard>
      <TrapCard y={355} start={L1 + 10} label="D · 18"><Tex tex={T`3^2 + 3^2 + 0^2 = 18`} size={52} /></TrapCard>
      <TrapCard y={520} start={L2 + 10} label="B · 9">
        <Tex tex={T`3^2 = 9`} size={52} /><span style={{ fontSize: 44, fontWeight: 800, color: C.muted, marginLeft: 24 }}>smallest is 12</span>
      </TrapCard>
      <TrapCard y={685} start={L3 + 10} label="A · 8">
        <Tex tex={T`2^2 + 2^2 = 8`} size={52} /><span style={{ fontSize: 46, fontWeight: 900, color: GP, marginLeft: 22 }}>+ 2²</span>
        <span style={{ fontSize: 40, fontWeight: 800, color: C.muted, marginLeft: 10 }}>missing</span>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const V9 = (o: Partial<View> = {}) => mkView({ e: 9, ...o });
const VarFig: React.FC<{ children?: React.ReactNode; labels?: number; nine?: boolean }> = ({ children, labels = 1, nine = true }) => (
  <Svg>
    <Cube labels={labels} floor={0.7} rw={0} lw={1} ac={1} bg={0} off={{ D: [38, 34] }} />
    <Seg a={[0, 9, 0]} b={[0, 0, 9]} color={PUR} w={12} halo />
    <Tag p={[4.5, 0, 0]} dy={58} text="9" size={56} op={nine ? 1 : 0} />
    {children}
  </Svg>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Fig v={V9()}><VarFig /></Fig>
    <QCard x={960} y={150} w={900} variant act={[at(scene, 0), at(scene, 1, 0.6)]} size={46} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig v={mkView({ e: 9, u: 32, ox: 95, oy: 640 })}><VarFig /></Fig>
    <QCard x={580} y={150} w={820} variant size={42} />
    <Countdown scene={scene} seconds={5} x={1640} y={470} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const L1 = s(1), L2 = s(2), L3 = s(3), L4 = s(4);
  const m = ease(f, L3 + 10, 30);
  const x = lerp(2.5, 3, m), y = lerp(4, 3, m);
  const A: V3 = [x, x, 0], Sp: V3 = [0, 9 - y, y];
  const W: V3 = [0, x, 0], K: V3 = [0, 9 - y, 0];
  const view = V9({ ox: 270 });
  /** Label left of the cube, with a thin leader to the middle of its teal segment. */
  const lead = (text: string, to: number, start: number) => {
    const [x2, y2] = proj(view, [0, to, 0]);
    return (
      <g opacity={ease(f, start, 8)}>
        <line x1={252} y1={672} x2={x2 - 7} y2={y2 - 7} stroke={GT} strokeWidth={4} strokeLinecap="round" />
        <Tag p={[0, 0, 0]} dx={-26} dy={-92} text={text} color={GT} anchor="end" />
      </g>
    );
  };
  return (
    <>
      <Fig v={view}>
        <VarFig labels={0.6} nine={f >= L1}>
          {f < L1 && (
            <g>
              <Seg a={[0, 0, 0]} b={[x, 0, 0]} color={GB} w={9} />
              <Seg a={[x, 0, 0]} b={[x, x, 0]} color={GT} w={9} />
              <Tag p={[x / 2, 0, 0]} dy={58} text="x right" color={GB} />
              <Tag p={[x, 0, 0]} dx={50} dy={58} text="x back" color={GT} anchor="start" />
              <Seg a={K} b={Sp} prog={ease(f, s(0, 0.7), 16)} color={GP} w={9} />
              <Tag p={[0, 9 - y, y / 2]} dx={-24} dy={16} text="y" color={GP} size={52} anchor="end" italic op={f >= s(0, 0.75) ? 1 : 0} />
            </g>
          )}
          {f >= L1 && f < L2 && (
            <g>
              <Seg a={[0, 0, 0]} b={K} prog={ease(f, L1 + 20, 24)} color={GT} w={10} />
              {lead('9 − y', (9 - y) / 2, L1 + 40)}
              <Seg a={K} b={Sp} prog={ease(f, L1 + 50, 18)} color={GP} w={10} />
            </g>
          )}
          {f >= L2 && (
            <g>
              <Seg a={A} b={W} prog={ease(f, s(2, 0.1), 18)} color={GB} w={10} />
              <Seg a={W} b={K} prog={ease(f, s(2, 0.4), 18)} color={GT} w={10} />
              <Seg a={K} b={Sp} prog={ease(f, s(2, 0.75), 16)} color={GP} w={10} />
              {f < L3 ? (
                <>
                  <Tag p={[x / 2, x, 0]} dy={-18} text="x" color={GB} size={52} italic />
                  {lead('9 − y − x', (x + 9 - y) / 2, s(2, 0.5))}
                  <Tag p={[0, 9 - y, y / 2]} dx={-26} dy={10} text="y" color={GP} size={52} anchor="end" italic op={f >= s(2, 0.8) ? 1 : 0} />
                </>
              ) : (
                <>
                  <Tag p={[x / 2, x, 0]} dy={-18} text="3" color={GB} size={56} op={m > 0.9 ? 1 : 0} />
                  <Tag p={[0, 4.5, 0]} dx={-24} dy={4} text="3" color={GT} size={56} anchor="end" op={m > 0.9 ? 1 : 0} />
                  <Tag p={[0, 9 - y, y / 2]} dx={-26} dy={10} text="3" color={GP} size={56} anchor="end" op={m > 0.9 ? 1 : 0} />
                </>
              )}
              {f >= L3 && <Seg a={A} b={Sp} prog={ease(f, L4 + 4, 22)} color={AMB} w={9} />}
            </g>
          )}
          <Ant p={A} /><Spider p={Sp} />
        </VarFig>
      </Fig>
      <Chip x={960} y={110} start={s(0, 0.4)} end={L1} color={GRN} size={48}>ant: x right, x back</Chip>
      <Chip x={960} y={220} start={s(0, 0.7)} end={L1} color={PUR} size={48}>spider: y up</Chip>
      <Eq x={960} y={110} start={L1 + 70} end={L2} tex={T`\text{back from A: } 9 - y`} size={56} color={GT} />
      <Eq x={960} y={110} start={s(2, 0.15)} end={L3} tex={T`x`} size={64} color={GB} />
      <Eq x={1060} y={110} start={s(2, 0.45)} end={L3} tex={T`9 - y - x`} size={64} color={GT} />
      <Eq x={1420} y={110} start={s(2, 0.8)} end={L3} tex={T`y`} size={64} color={GP} />
      <Eq x={960} y={260} start={L3 + 6} tex={T`x + (9 - y - x) + y = 9`} size={60} />
      <Chip x={960} y={400} start={s(3, 0.6)} color={C.muted} size={60} soft>3, 3, 3</Chip>
      <Eq x={960} y={540} start={L4 + 8} tex={T`9 + 9 + 9 = 27`} size={72} />
      <Chip x={1580} y={546} start={L4 + 70} color={C.green} size={60}>27 ✓</Chip>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const L1 = s(1);
  const A: V3 = [4, 4, 0], Q: V3 = [6, 2, 2];
  const m = ease(f, L1 + 50, 44);
  const bars: [number, number, number] = [lerp(3, 2, m), lerp(1, 2, m), 2];
  return (
    <>
      <Win from={-5} to={s(2, 0.05)}>
        <Fig v={mkView()}>
          <Svg>
            <Cube labels={0.8} ac={1} bg={1} />
            <Seg a={A} b={[6, 4, 0]} prog={ease(f, s(0, 0.3), 14)} color={GB} w={10} />
            <Seg a={[6, 4, 0]} b={[6, 2, 0]} prog={ease(f, s(0, 0.5), 14)} color={GT} w={10} />
            <Seg a={[6, 2, 0]} b={Q} prog={ease(f, s(0, 0.7), 14)} color={GP} w={10} />
            <Seg a={A} b={Q} prog={ease(f, s(0, 0.85), 16)} color={AMB} w={9} />
            <Ant p={A} /><Spider p={Q} />
          </Svg>
        </Fig>
        <Label x={960} y={150} start={s(0, 0.4)} size={52} w={850}>across · forward · up</Label>
        <GapBars x={980} y={410} unit={100} v={bars} start={L1 + 6} />
        <Label x={980} y={530} start={L1 + 20} size={48} color={C.muted} w={850}>the total stays 6; equal gaps give the shortest thread</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-spot': Spot,
  'sol1-gaps': Gaps,
  'sol1-sum': Sum,
  'sol1-equal': Equal,
  'sol1-answer': Answer1,
  'sol2-sheet': Sheet,
  'sol2-volume': Volume,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the cube room, green AC and purple BG, an ant, a spider and the "?" thread. No gaps, no sheet, no answer.
export const Thumb: React.FC = () => {
  const v = mkView({ u: 64, ox: 50, oy: 570 });
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Shortest', <span key="t" style={{ color: RED }}>Thread?</span>]}>
      <ViewCtx.Provider value={v}>
        <svg width={640} height={620} viewBox="0 0 640 620" style={{ overflow: 'visible' }}>
          <Cube labels={0} ac={1} bg={1} acW={16} bgW={16} />
          <Wavy a={antAt(1.5)} b={spAt(4.5)} />
          <Ant p={antAt(1.5)} s={1.7} />
          <Spider p={spAt(4.5)} s={1.7} />
          <Tag p={[3, 0, 0]} dy={64} text="6" size={64} />
        </svg>
      </ViewCtx.Provider>
    </ThumbFrame>
  );
};

export type { Scene };
