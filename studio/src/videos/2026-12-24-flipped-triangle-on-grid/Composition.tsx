import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-flipped-triangle-on-grid';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = C.ink;
const MET = '#8d9ab3';

// ---------- geometry ----------
type P = [number, number];
type M = (x: number, y: number) => P;
const mp = (ox: number, oy: number, s: number): M => (x, y) => [ox + s * x, oy - s * y];
const MAIN = mp(160, 790, 76); // brief: 160 + 80x, 780 - 80y; a bit smaller so the top labels clear the chapter pill
const VAR = mp(160, 700, 60); // variant: px = 160 + 60x, py = 700 - 60y
const UP: P[] = [[0, 0], [8, 0], [4, 8]];
const DN: P[] = [[0, 8], [8, 8], [4, 0]];
const SH: P[] = [[4, 0], [6, 4], [4, 8], [2, 4]];
const VUP: P[] = [[0, 0], [12, 0], [6, 6]];
const VDN: P[] = [[0, 6], [12, 6], [6, 0]];
const VSH: P[] = [[6, 0], [9, 3], [6, 6], [3, 3]];
const P_BL: P[] = [[0, 0], [4, 0], [2, 4]];
const P_BR: P[] = [[4, 0], [8, 0], [6, 4]];
const P_MID: P[] = [[2, 4], [4, 0], [6, 4]];
const P_TOP: P[] = [[2, 4], [6, 4], [4, 8]];

// grid squares the shading touches (area of shade inside each unit square)
const cellArea = (i: number, j: number) => {
  let poly: P[] = SH;
  const clip = (inside: (p: P) => boolean, cut: (a: P, b: P) => P) => {
    const out: P[] = [];
    poly.forEach((q, k) => {
      const p = poly[(k + poly.length - 1) % poly.length];
      if (inside(q)) { if (!inside(p)) out.push(cut(p, q)); out.push(q); } else if (inside(p)) out.push(cut(p, q));
    });
    poly = out;
  };
  const vx = (c: number) => (a: P, b: P): P => [c, a[1] + ((b[1] - a[1]) * (c - a[0])) / (b[0] - a[0])];
  const hy = (c: number) => (a: P, b: P): P => [a[0] + ((b[0] - a[0]) * (c - a[1])) / (b[1] - a[1]), c];
  clip((p) => p[0] >= i, vx(i)); if (poly.length) clip((p) => p[0] <= i + 1, vx(i + 1));
  if (poly.length) clip((p) => p[1] >= j, hy(j)); if (poly.length) clip((p) => p[1] <= j + 1, hy(j + 1));
  let a = 0;
  poly.forEach((q, k) => { const p = poly[(k + poly.length - 1) % poly.length]; a += p[0] * q[1] - q[0] * p[1]; });
  return Math.abs(a) / 2;
};
const TOUCH: [number, number][] = [];
const PART: [number, number][] = [];
for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const a = cellArea(i, j); if (a > 1e-9) { TOUCH.push([i, j]); if (a < 1 - 1e-9) PART.push([i, j]); } }

const clampf = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const bump = (f: number, at0: number, d = 28) => Math.sin(Math.PI * clampf((f - at0) / d, 0, 1));
const vis = (f: number, s: number, e: number, d = 10) => ease(f, s, d) * (1 - ease(f, e - 8, 8));
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 12;

// ---------- svg primitives ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);
const Poly: React.FC<{ m: M; pts: P[]; fill?: string; fo?: number; stroke?: string; sw?: number; dash?: string; start?: number; end?: number; op?: number }> = ({
  m, pts, fill, fo = 0.35, stroke, sw = 4, dash, start = 0, end = INF, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <polygon points={pts.map((p) => m(p[0], p[1]).join(',')).join(' ')} fill={fill ?? 'none'} fillOpacity={fo} stroke={stroke ?? 'none'} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" opacity={vis(f, start, end) * op} />;
};
const Ln: React.FC<{ m: M; a: P; b: P; color?: string; sw?: number; dash?: string; start: number; end?: number; dur?: number; arrow?: boolean }> = ({
  m, a, b, color = INK, sw = 6, dash, start, end = INF, dur = 14, arrow = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  const [x1, y1] = m(a[0], a[1]);
  const [x2, y2] = m(b[0], b[1]);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  return (
    <g opacity={1 - ease(f, end - 8, 8)}>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={sw} strokeDasharray={dash} strokeLinecap="round" />
      {arrow && p > 0.98 && <polygon points={`${x2},${y2} ${x2 - 22 * Math.cos(ang - 0.45)},${y2 - 22 * Math.sin(ang - 0.45)} ${x2 - 22 * Math.cos(ang + 0.45)},${y2 - 22 * Math.sin(ang + 0.45)}`} fill={color} />}
    </g>
  );
};
const Dot: React.FC<{ m: M; p: P; color?: string; r?: number; start: number; end?: number }> = ({ m, p, color = INK, r = 13, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = m(p[0], p[1]);
  return <circle cx={x} cy={y} r={r * Math.min(1.15, pop(f, start))} fill={color} stroke="#fff" strokeWidth={4} opacity={vis(f, start, end, 6)} />;
};
const Ring: React.FC<{ m: M; p: P; color?: string; r?: number; start: number; end?: number }> = ({ m, p, color = AMB, r = 30, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = m(p[0], p[1]);
  return <circle cx={x} cy={y} r={r * (1 + 0.25 * Math.sin((f - start) / 5) * ease(f, start, 6)) * Math.min(1.1, pop(f, start))} fill="none" stroke={color} strokeWidth={8} opacity={vis(f, start, end, 6)} />;
};
const Tx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = INK, anchor = 'start', children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <text x={x} y={y} fontSize={size} fontWeight={800} fill={color} textAnchor={anchor} opacity={vis(f, start, end)} stroke={C.bg} strokeWidth={10} strokeLinejoin="round" paintOrder="stroke">{children}</text>;
};
const Tw: React.FC<{ m: M; p: P; dx?: number; dy?: number; start: number; end?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({ m, p, dx = 0, dy = 0, ...rest }) => {
  const [x, y] = m(p[0], p[1]);
  return <Tx x={x + dx} y={y + dy} {...rest} />;
};
/** Bracket along a to b, drawn `off` pixels away, with end ticks. */
const Br: React.FC<{ m: M; a: P; b: P; off: P; color?: string; start: number; end?: number }> = ({ m, a, b, off, color = INK, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x1, y1] = m(a[0], a[1]);
  const [x2, y2] = m(b[0], b[1]);
  const L = Math.hypot(off[0], off[1]);
  const d: P = [off[0] / L, off[1] / L];
  const A: P = [x1 + off[0], y1 + off[1]];
  const B: P = [x2 + off[0], y2 + off[1]];
  const p = ease(f, start, 14);
  return (
    <g opacity={vis(f, start, end, 6)} stroke={color} strokeWidth={5} strokeLinecap="round" fill="none">
      <line x1={A[0]} y1={A[1]} x2={A[0] + (B[0] - A[0]) * p} y2={A[1] + (B[1] - A[1]) * p} />
      <line x1={A[0]} y1={A[1]} x2={A[0] - d[0] * 16} y2={A[1] - d[1] * 16} />
      <line x1={B[0]} y1={B[1]} x2={B[0] - d[0] * 16} y2={B[1] - d[1] * 16} opacity={p} />
    </g>
  );
};

// ---------- the figure ----------
const Fig: React.FC<{
  m: M; gx: number; gy: number; up?: P[]; dn?: P[]; shade?: P[];
  upAt?: number; dnAt?: number; shadeAt?: number; dnFade?: number; pulses?: number[]; okAt?: number; th?: number;
}> = ({ m, gx, gy, up = UP, dn = DN, shade = SH, upAt = 0, dnAt = 0, shadeAt = 0, dnFade = INF, pulses = [], okAt = INF, th = 1 }) => {
  const f = useCurrentFrame();
  const [x0, y0] = m(0, 0);
  const [x1, y1] = m(gx, gy);
  const pu = Math.max(0, ...pulses.map((p) => bump(f, p)));
  const ok = f >= okAt;
  const dnOp = (f >= dnAt ? ease(f, dnAt, 12) : 0) * (1 - ease(f, dnFade, 14));
  const shOp = f >= shadeAt ? ease(f, shadeAt, 12) : 0;
  const upOp = f >= upAt ? ease(f, upAt, 12) : 0;
  const lines: React.ReactNode[] = [];
  for (let i = 0; i <= gx; i++) lines.push(<line key={`v${i}`} x1={m(i, 0)[0]} y1={y0} x2={m(i, 0)[0]} y2={m(0, gy)[1]} />);
  for (let j = 0; j <= gy; j++) lines.push(<line key={`h${j}`} x1={x0} y1={m(0, j)[1]} x2={x1} y2={m(0, j)[1]} />);
  const pts = (a: P[]) => a.map((p) => m(p[0], p[1]).join(',')).join(' ');
  return (
    <g>
      <rect x={x0} y={y1} width={x1 - x0} height={y0 - y1} fill="#fff" />
      <g stroke="#dfe3ec" strokeWidth={2 * th}>{lines}</g>
      <polygon points={pts(shade)} fill={ok ? OK : GRN} fillOpacity={((ok ? 0.55 : 0.35) + (ok ? 0.25 : 0.3) * pu) * shOp} />
      <polygon points={pts(up)} fill="none" stroke={INK} strokeWidth={4 * th} strokeLinejoin="round" opacity={upOp} />
      <polygon points={pts(dn)} fill="none" stroke={VIO} strokeWidth={4 * th} strokeLinejoin="round" opacity={dnOp} />
    </g>
  );
};

// ---------- corner labels ----------
type Lab = { t: string; p: P; dx: number; dy: number; a: 'start' | 'end' | 'middle' };
const LAB: Record<string, Lab> = {
  bl: { t: '(0, 0)', p: [0, 0], dx: 0, dy: 42, a: 'start' },
  bm: { t: '(4, 0)', p: [4, 0], dx: 0, dy: 42, a: 'middle' },
  br: { t: '(8, 0)', p: [8, 0], dx: 0, dy: 42, a: 'end' },
  tl: { t: '(0, 8)', p: [0, 8], dx: 0, dy: -18, a: 'start' },
  tm: { t: '(4, 8)', p: [4, 8], dx: 0, dy: -18, a: 'middle' },
  tr: { t: '(8, 8)', p: [8, 8], dx: 0, dy: -18, a: 'end' },
  x1: { t: '(2, 4)', p: [2, 4], dx: -22, dy: 16, a: 'end' },
  x2: { t: '(6, 4)', p: [6, 4], dx: 22, dy: 16, a: 'start' },
};
const VLAB: Record<string, Lab> = {
  bl: { t: '(0, 0)', p: [0, 0], dx: 0, dy: 52, a: 'start' },
  bm: { t: '(6, 0)', p: [6, 0], dx: 0, dy: 52, a: 'middle' },
  br: { t: '(12, 0)', p: [12, 0], dx: 0, dy: 52, a: 'end' },
  tl: { t: '(0, 6)', p: [0, 6], dx: 0, dy: -18, a: 'start' },
  tm: { t: '(6, 6)', p: [6, 6], dx: 0, dy: -18, a: 'middle' },
  tr: { t: '(12, 6)', p: [12, 6], dx: 0, dy: -18, a: 'end' },
  c1: { t: '(3, 3)', p: [3, 3], dx: -22, dy: 16, a: 'end' },
  c2: { t: '(9, 3)', p: [9, 3], dx: 22, dy: 16, a: 'start' },
};
const Labels: React.FC<{ m: M; labs: Record<string, Lab>; at: Record<string, number>; end?: number }> = ({ m, labs, at: ats, end = INF }) => (
  <>{Object.entries(ats).map(([k, s]) => { const L = labs[k]; return <Tw key={k} m={m} p={L.p} dx={L.dx} dy={L.dy} anchor={L.a} start={s} end={end}>{L.t}</Tw>; })}</>
);
const ALL6 = { bl: 0, bm: 0, br: 0, tl: 0, tm: 0, tr: 0 };
const ALL6V = { bl: 0, bm: 0, br: 0, tl: 0, tm: 0, tr: 0 };

// ---------- html building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 60, color = INK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
type Part = [string | React.ReactNode, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, color = INK, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 56, color = INK, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 800, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};
const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};
const Card: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
);
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 130, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

// ---------- question card and choices ----------
const NB: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ whiteSpace: 'nowrap' }}>{children}</span>;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const cardBox = (f: number, x: number, y: number, w: number, start = 0): React.CSSProperties => ({ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, start, 8) });
const QCard: React.FC<{ x: number; y: number; w: number; m?: number[] }> = ({ x, y, w, m = [] }) => {
  const f = useCurrentFrame();
  const [a = INF, b = INF, c = INF] = m;
  return (
    <div style={cardBox(f, x, y, w)}>
      Two triangles are drawn on a grid of unit squares. {mk(a, <>One has corners <NB>(0, 0)</NB>, <NB>(8, 0)</NB>, <NB>(4, 8)</NB></>)} and {mk(b, <>the other has corners <NB>(0, 8)</NB>, <NB>(8, 8)</NB>, <NB>(4, 0)</NB></>)}. What is the area of the {mk(c, 'shaded region inside both triangles')}?
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; start?: number }> = ({ x, y, w, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={cardBox(f, x, y, w, start)}>
      One triangle has corners <NB>(0, 0)</NB>, <NB>(12, 0)</NB>, <NB>(6, 6)</NB>. The other has corners <NB>(0, 6)</NB>, <NB>(12, 6)</NB>, <NB>(6, 0)</NB>. What is the area of the region inside both?
    </div>
  );
};
const CH = ['8', '12', '16', '24', '32'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; okAt?: number; start?: number }> = ({ x, y, pulses = [], okAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : bump(f, pulses[i], 26);
        const green = i === 2 && f >= okAt;
        const gp = green ? Math.min(1.12, pop(f, okAt)) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro: the up triangle flips over ----------
const Intro: SceneComponent = () => {
  const f = useCurrentFrame();
  const p = ease(f, 34, 46);
  const flip: P[] = UP.map(([x, y]) => [x, y + (8 - 2 * y) * p]);
  const done = 88;
  return (
    <>
      <Svg>
        <Fig m={MAIN} gx={8} gy={8} dn={flip} dnAt={26} shadeAt={done} pulses={[done + 6]} />
        <Tx x={MAIN(4, 4)[0]} y={MAIN(4, 4)[1] + 34} size={100} anchor="middle" color={INK} start={done + 10}>?</Tx>
      </Svg>
      <Chip x={960} y={300} start={30} color={VIO} soft size={56}>Flip a copy over</Chip>
      <Chip x={960} y={460} start={done + 6} color={GRN} size={56}>Inside both = ?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const pulses = [0, 1, 2, 3, 4].map((k) => L(5, 0.12 + 0.17 * k));
  return (
    <>
      <Svg>
        <Fig m={MAIN} gx={8} gy={8} upAt={L(2)} dnAt={L(3)} shadeAt={L(4, 0.15)} pulses={[L(4, 0.6)]} />
        <Labels m={MAIN} labs={LAB} at={{ bl: L(2, 0.35), br: L(2, 0.55), tm: L(2, 0.8) }} />
        <Labels m={MAIN} labs={LAB} at={{ tl: L(3, 0.35), tr: L(3, 0.55), bm: L(3, 0.8) }} />
      </Svg>
      <QCard x={900} y={130} w={980} m={[L(2), L(3), L(4)]} />
      <ChoiceRow x={900} y={650} pulses={pulses} start={L(5)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const cells: [number, number][] = [];
  for (let i = 0; i < 4; i++) { cells.push([i, 2 * i], [i, 2 * i + 1]); }
  const cx = (i: number, j: number): P[] => [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
  return (
    <>
      <Svg>
        <Fig m={MAIN} gx={8} gy={8} pulses={[L(0, 0.75)]} />
        <Labels m={MAIN} labs={LAB} at={ALL6} />
        {cells.map(([i, j], k) => <Poly key={k} m={MAIN} pts={cx(i, j)} stroke={AMB} sw={7} start={L(1, 0.35) + k * 5} />)}
      </Svg>
      <Chip x={960} y={250} start={L(0, 0.1)} color={INK} soft size={52}>pointing up</Chip>
      <Chip x={960} y={370} start={L(0, 0.35)} color={VIO} soft size={52}>pointing down</Chip>
      <Chip x={960} y={490} start={L(0, 0.7)} color={GRN} size={52}>the part they share</Chip>
      <Chip x={960} y={650} start={L(1, 0.3)} color={AMB} soft size={52}>slanted sides cut squares</Chip>
    </>
  );
};

const PauseLayout: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant = false }) => (
  <>
    <Svg>
      {variant ? <Fig m={mp(90, 790, 36)} gx={12} gy={6} up={VUP} dn={VDN} shade={VSH} th={0.7} /> : <Fig m={mp(90, 790, 44)} gx={8} gy={8} th={0.8} />}
    </Svg>
    {variant ? <VCard x={60} y={125} w={1800} /> : <QCard x={60} y={125} w={1800} />}
    {variant ? <Chip x={600} y={420} start={4} color={GRN} size={56}>Your turn!</Chip> : <ChoiceRow x={600} y={420} />}
    <Countdown scene={scene} seconds={5} x={1620} y={600} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <PauseLayout scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseLayout scene={scene} variant />;

// ---------- solution 1: crossings ----------
const CrossS: SceneComponent = ({ scene }) => {
  const m = MAIN;
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w1 = ease(f, L(3, 0.35), 40); // up side walks 2 across
  const w2 = ease(f, L(4, 0.1), 40); // down side walks 2 across
  return (
    <>
      <Svg>
        <Fig m={m} gx={8} gy={8} shadeAt={INF} />
        <Labels m={m} labs={LAB} at={ALL6} />
        {/* L0: left side of the up triangle */}
        <Ln m={m} a={[0, 0]} b={[4, 8]} color={AMB} sw={12} start={L(0, 0.55)} end={L(2)} />
        {/* L1: 4 across, 8 up, then the stairs */}
        <Ln m={m} a={[0, 0]} b={[4, 0]} color={INK} sw={6} dash="4 10" start={L(1, 0.15)} end={L(2)} arrow />
        <Ln m={m} a={[4, 0]} b={[4, 8]} color={INK} sw={6} dash="4 10" start={L(1, 0.3)} end={L(2)} arrow />
        <Tw m={m} p={[2, 0]} dy={-14} anchor="middle" start={L(1, 0.2)} end={L(2)}>4</Tw>
        <Tw m={m} p={[4, 6]} dx={24} dy={16} start={L(1, 0.35)} end={L(2)}>8</Tw>
        <Ln m={m} a={[0, 0]} b={[1, 0]} color={RED} sw={9} start={L(1, 0.6)} end={L(2)} dur={8} />
        <Ln m={m} a={[1, 0]} b={[1, 2]} color={RED} sw={9} start={L(1, 0.7)} end={L(2)} dur={8} />
        <Tw m={m} p={[0.5, 0]} dy={-14} anchor="middle" size={48} color={RED} start={L(1, 0.65)} end={L(2)}>1</Tw>
        <Tw m={m} p={[1, 1]} dx={22} dy={16} color={RED} start={L(1, 0.78)} end={L(2)}>2</Tw>
        {/* L2: left side of the down triangle */}
        <Ln m={m} a={[0, 8]} b={[4, 0]} color={VIO} sw={12} start={L(2, 0.5)} end={L(3)} />
        <Ln m={m} a={[0, 8]} b={[1, 8]} color={RED} sw={9} start={L(2, 0.7)} end={L(3)} dur={8} />
        <Ln m={m} a={[1, 8]} b={[1, 6]} color={RED} sw={9} start={L(2, 0.78)} end={L(3)} dur={8} />
        <Tw m={m} p={[0.5, 8]} dy={50} anchor="middle" color={RED} start={L(2, 0.72)} end={L(3)}>1</Tw>
        <Tw m={m} p={[1, 7]} dx={22} dy={16} color={RED} start={L(2, 0.82)} end={L(3)}>2</Tw>
        {/* L3: the up side walks to height 4 */}
        <Ln m={m} a={[0, 0]} b={[2, 4]} color={AMB} sw={12} start={L(3)} />
        <Ln m={m} a={[0, 0]} b={[2, 0]} color={INK} sw={6} start={L(3)} dur={10} arrow />
        <Tw m={m} p={[1, 0]} dy={-44} dx={78} anchor="middle" start={L(3, 0.1)}>2 across</Tw>
        <Dot m={m} p={[2 * w1, 4 * w1]} color={AMB} r={16} start={L(3, 0.35)} />
        <Tw m={m} p={[2, 4]} dx={60} dy={70} color={AMB} start={L(3, 0.7)}>height 4</Tw>
        {/* L4: the down side walks to height 4 */}
        <Ln m={m} a={[0, 8]} b={[2, 4]} color={VIO} sw={12} start={L(4)} />
        <Dot m={m} p={[2 * w2, 8 - 4 * w2]} color={VIO} r={16} start={L(4, 0.1)} />
        <Dot m={m} p={[2, 4]} color={RED} r={16} start={L(4, 0.6)} />
        <Tw m={m} p={[2, 4]} dx={-22} dy={16} anchor="end" start={L(4, 0.72)} color={RED}>(2, 4)</Tw>
        {/* L5: the mirror image */}
        <Ln m={m} a={[4, 0]} b={[4, 8]} color={MET} sw={6} dash="14 10" start={L(5, 0.1)} end={L(5, 0.6)} />
        <Ln m={m} a={[8, 0]} b={[6, 4]} color={AMB} sw={12} start={L(5, 0.4)} />
        <Ln m={m} a={[8, 8]} b={[6, 4]} color={VIO} sw={12} start={L(5, 0.4)} />
        <Dot m={m} p={[6, 4]} color={RED} r={16} start={L(5, 0.65)} />
        <Tw m={m} p={[6, 4]} dx={22} dy={16} start={L(5, 0.72)} color={RED}>(6, 4)</Tw>
      </Svg>
      <Label x={960} y={150} start={L(1, 0.15)} end={L(2)} size={56}>4 across, 8 up</Label>
      <Label x={960} y={235} start={L(1, 0.62)} end={L(2)} size={56} color={RED}>1 across, 2 up</Label>
      <Label x={960} y={150} start={L(2, 0.5)} end={L(3)} size={56} color={VIO}>1 across, 2 down</Label>
      <Label x={960} y={150} start={L(3, 0.1)} size={56}>up 2 per 1 across</Label>
      <EqSplit x={960} y={235} parts={[[T`2 \times 2 = 4`, L(3, 0.45)]]} />
      <EqSplit x={960} y={390} parts={[[T`8 - 2 \times 2`, L(4, 0.2)], [T`= 4`, L(4, 0.5)]]} />
      <Label x={960} y={520} start={L(4, 0.6)} size={56} color={RED}>they meet at height 4</Label>
      <Label x={960} y={640} start={L(5, 0.15)} size={56} color={GRN}>mirror image across x = 4</Label>
    </>
  );
};

// ---------- solution 1: two triangles ----------
const AreaS: SceneComponent = ({ scene }) => {
  const m = MAIN;
  const L = (i: number, t = 0) => at(scene, i, t);
  const done = lineEnd(scene, 4);
  return (
    <>
      <Svg>
        <Fig m={m} gx={8} gy={8} up={[]} dn={[]} shadeAt={0} okAt={done} pulses={[done]} />
        <Poly m={m} pts={UP} stroke={INK} sw={4} />
        <Poly m={m} pts={DN} stroke={VIO} sw={4} />
        <Labels m={m} labs={LAB} at={{ bm: L(0, 0.15), x2: L(0, 0.45), tm: L(0, 0.6), x1: L(0, 0.8) }} />
        <Dot m={m} p={[2, 4]} color={RED} r={13} start={L(0, 0.8)} />
        <Dot m={m} p={[6, 4]} color={RED} r={13} start={L(0, 0.45)} />
        <Ln m={m} a={[2, 4]} b={[6, 4]} color={INK} sw={8} start={L(1, 0.3)} dur={16} />
        <Tw m={m} p={[4, 4]} dy={-18} anchor="middle" start={L(1, 0.85)} end={L(2, 0.5)}>4</Tw>
        <Poly m={m} pts={P_TOP} fill={AMB} fo={0.3} start={L(2, 0.35)} end={L(3)} />
        <Poly m={m} pts={P_MID} fill={VIO} fo={0.3} start={L(2, 0.5)} end={L(3)} />
        <Ln m={m} a={[4, 4]} b={[4, 8]} color={INK} sw={5} dash="10 8" start={L(2, 0.6)} end={L(3)} />
        <Ln m={m} a={[4, 4]} b={[4, 0]} color={INK} sw={5} dash="10 8" start={L(2, 0.7)} end={L(3)} />
        <Tw m={m} p={[4, 6]} dx={22} dy={16} start={L(2, 0.65)} end={L(3)}>4</Tw>
        <Tw m={m} p={[4, 2]} dx={22} dy={16} start={L(2, 0.75)} end={L(3)}>4</Tw>
      </Svg>
      <Chip x={960} y={150} start={L(1, 0.3)} color={INK} soft size={52}>base 4</Chip>
      <Chip x={960} y={150} start={L(2, 0.3)} color={GRN} soft size={52}>2 triangles, base 4, height 4</Chip>
      <EqSplit x={960} y={290} parts={[[T`\dfrac{4 \times 4}{2} =`, L(3, 0.3)], [T`8`, L(3, 0.5)]]} />
      <Eq x={960} y={470} start={L(3, 0.7)} end={done} tex={T`2 \times 8 = ?`} size={72} />
      <EqSplit x={960} y={470} parts={[[T`2 \times 8 =`, done], [T`16`, done + 2]]} size={72} lastColor={OK} />
      <ChoiceRow x={960} y={700} okAt={done} start={L(3, 0.7)} />
      <Chime start={done} />
    </>
  );
};

// ---------- solution 2: four equal triangles ----------
const Sol2: SceneComponent = ({ scene }) => {
  const m = MAIN;
  const L = (i: number, t = 0) => at(scene, i, t);
  const done = lineEnd(scene, 4);
  return (
    <>
      <Svg>
        <Fig m={m} gx={8} gy={8} dnFade={L(0, 0.2)} shadeAt={L(3, 0.2)} />
        <Labels m={m} labs={LAB} at={{ bl: 0, br: 0, tm: 0 }} />
        <Dot m={m} p={[2, 4]} color={AMB} r={14} start={L(1, 0.2)} />
        <Dot m={m} p={[6, 4]} color={AMB} r={14} start={L(1, 0.3)} />
        <Tw m={m} p={[1, 2]} dx={-22} dy={10} anchor="end" color={AMB} start={L(1, 0.25)}>half</Tw>
        <Tw m={m} p={[7, 2]} dx={22} dy={10} color={AMB} start={L(1, 0.3)}>half</Tw>
        <Ln m={m} a={[2, 4]} b={[6, 4]} color={INK} sw={7} start={L(1, 0.5)} dur={12} />
        <Ln m={m} a={[2, 4]} b={[4, 0]} color={INK} sw={7} start={L(1, 0.65)} dur={12} />
        <Ln m={m} a={[6, 4]} b={[4, 0]} color={INK} sw={7} start={L(1, 0.8)} dur={12} />
        <Dot m={m} p={[4, 0]} color={INK} r={13} start={L(1, 0.6)} />
        <Poly m={m} pts={P_BL} fill={RED} fo={0.25} start={L(2, 0.15)} end={L(3)} />
        <Poly m={m} pts={P_BR} fill={VIO} fo={0.25} start={L(2, 0.3)} end={L(3)} />
        <Poly m={m} pts={P_MID} fill={AMB} fo={0.3} start={L(2, 0.45)} end={L(3)} />
        <Poly m={m} pts={P_TOP} fill={GRN} fo={0.3} start={L(2, 0.6)} end={L(3)} />
      </Svg>
      <Chip x={960} y={150} start={L(1, 0.5)} color={INK} soft size={52}>join the middles</Chip>
      <Chip x={960} y={150} start={L(2, 0.1)} end={L(3)} color={GRN} soft size={52}>4 small triangles</Chip>
      <Label x={960} y={260} start={L(2, 0.5)} end={L(3)} size={56}>base 4, height 4: equal areas</Label>
      <EqSplit x={960} y={260} parts={[[T`\text{top} + \text{middle} = 2 \text{ of } 4`, L(3, 0.4)]]} />
      <Label x={960} y={340} start={L(3, 0.8)} end={L(4)} size={56} color={GRN}>half of the triangle</Label>
      <EqSplit x={960} y={370} parts={[[T`\dfrac{8 \times 8}{2} =`, L(4, 0.15)], [T`32`, L(4, 0.35)]]} />
      <EqSplit x={960} y={550} parts={[[T`\dfrac{32}{2} =`, done - 20], [T`16`, done - 16]]} lastColor={OK} />
      <Chip x={960} y={730} start={L(5, 0.3)} color={VIO} soft size={52}>crossings at the middles</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const m = MAIN;
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const sweep = L(4, 0.3);
  const cnt = clampf(Math.floor((f - sweep) / 3) + 1, 0, TOUCH.length);
  const cx = (i: number, j: number): P[] => [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
  const hdr = (txt: string, s: number, e: number) => <Chip x={1000} y={170} start={s} end={e} color={RED} soft size={56}>{txt}</Chip>;
  return (
    <>
      <Svg>
        <Fig m={m} gx={8} gy={8} />
        {/* E: the whole up triangle, its two bottom corner pieces blink */}
        <Poly m={m} pts={UP} fill={RED} fo={0.2} start={L(0, 0.3)} end={L(1)} />
        <Poly m={m} pts={P_BL} fill={RED} fo={0.6} start={L(0, 0.65)} end={L(1)} />
        <Poly m={m} pts={P_BR} fill={RED} fo={0.6} start={L(0, 0.72)} end={L(1)} />
        {/* A: the top half only */}
        <Poly m={m} pts={P_TOP} fill={RED} fo={0.5} start={L(1, 0.4)} end={L(2)} />
        {/* B: width 4 and height 8 */}
        <Ln m={m} a={[2, 4]} b={[6, 4]} color={INK} sw={7} start={L(2, 0.45)} end={L(4)} />
        <Tw m={m} p={[3, 4]} dy={-18} anchor="middle" start={L(2, 0.55)} end={L(4)}>4</Tw>
        <Ln m={m} a={[4, 0]} b={[4, 8]} color={INK} sw={7} start={L(2, 0.7)} end={L(4)} />
        <Tw m={m} p={[4, 6]} dx={22} dy={16} start={L(2, 0.78)} end={L(4)}>8</Tw>
        {/* D: every touched square, then the partly shaded ones blink */}
        {TOUCH.map(([i, j], k) => <Poly key={k} m={m} pts={cx(i, j)} stroke={RED} sw={5} start={sweep + k * 3} end={L(5, 0.3)} />)}
        {TOUCH.map(([i, j], k) => <Poly key={`t${k}`} m={m} pts={cx(i, j)} stroke={RED} sw={5} start={L(5, 0.3)} />)}
        {PART.map(([i, j], k) => <Poly key={`p${k}`} m={m} pts={cx(i, j)} fill={AMB} fo={0.55} stroke={AMB} sw={6} start={L(5, 0.45) + (k % 4) * 3} />)}
      </Svg>
      <Card x={960} y={140} w={900} h={680} />
      {hdr('E · 32', L(0, 0.05), L(1))}
      {hdr('A · 8', L(1, 0.05), L(2))}
      {hdr('B · 12', L(2, 0.05), L(4))}
      {hdr('D · 24', L(4, 0.05), INF)}
      <Strike x={1000} y={207} w={225} start={L(0, 0.55)} end={L(1)} />
      <Strike x={1000} y={207} w={225} start={L(1, 0.7)} end={L(2)} />
      <Strike x={1000} y={207} w={225} start={L(3, 0.4)} end={L(4)} />
      <Strike x={1000} y={207} w={225} start={L(5, 0.4)} />
      <EqSplit x={1000} y={320} end={L(1)} parts={[[T`\dfrac{8 \times 8}{2} = 32`, L(0, 0.3)]]} size={64} />
      <Label x={1000} y={500} start={L(0, 0.65)} end={L(1)} color={RED} size={52}>bottom corners not shaded</Label>
      <EqSplit x={1000} y={320} end={L(2)} parts={[[T`\dfrac{4 \times 4}{2} = 8`, L(1, 0.5)]]} size={64} />
      <Label x={1000} y={500} start={L(1, 0.5)} end={L(2)} color={RED} size={52}>top half only</Label>
      <EqSplit x={1000} y={320} end={L(4)} parts={[[T`4 + 8 = 12`, L(2, 0.6)]]} size={64} />
      <Label x={1000} y={500} start={L(3, 0.2)} end={L(4)} color={RED} size={56}>length, not area</Label>
      <Label x={1000} y={320} start={sweep} size={60}>squares touched: {cnt}</Label>
      <Label x={1000} y={500} start={L(5, 0.45)} color={AMB} size={52}>many only partly shaded</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Svg>
        <Fig m={VAR} gx={12} gy={6} up={VUP} dn={VDN} shade={VSH} upAt={L(0, 0.3)} dnAt={L(1, 0.3)} shadeAt={L(2, 0.5)} pulses={[L(2, 0.55)]} />
        <Labels m={VAR} labs={VLAB} at={{ bl: L(0, 0.4), br: L(0, 0.55), tm: L(0, 0.8) }} />
        <Labels m={VAR} labs={VLAB} at={{ tl: L(1, 0.4), tr: L(1, 0.55), bm: L(1, 0.8) }} />
        <Tx x={VAR(6, 3)[0]} y={VAR(6, 3)[1] + 34} size={90} anchor="middle" start={L(2, 0.6)}>?</Tx>
      </Svg>
      <Chip x={960} y={130} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VCard x={960} y={250} w={900} start={L(2)} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const m = VAR;
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const done = lineEnd(scene, 4);
  const w = ease(f, L(1, 0.15), 40);
  return (
    <>
      <Svg>
        <Fig m={m} gx={12} gy={6} up={VUP} dn={VDN} shade={VSH} okAt={done} pulses={[done]} />
        <Labels m={m} labs={VLAB} at={ALL6V} />
        <Ln m={m} a={[0, 0]} b={[1, 0]} color={RED} sw={9} start={L(0, 0.3)} dur={8} />
        <Ln m={m} a={[1, 0]} b={[1, 1]} color={RED} sw={9} start={L(0, 0.4)} dur={8} />
        <Ln m={m} a={[0, 6]} b={[1, 6]} color={RED} sw={9} start={L(0, 0.75)} dur={8} />
        <Ln m={m} a={[1, 6]} b={[1, 5]} color={RED} sw={9} start={L(0, 0.85)} dur={8} />
        <Dot m={m} p={[3 * w, 3 * w]} color={AMB} r={14} start={L(1, 0.15)} />
        <Dot m={m} p={[3 * w, 6 - 3 * w]} color={VIO} r={14} start={L(1, 0.15)} />
        <Dot m={m} p={[3, 3]} color={RED} r={14} start={L(1, 0.5)} />
        <Tw m={m} p={[3, 3]} dx={-22} dy={16} anchor="end" start={L(1, 0.55)} color={RED} end={L(3)}>(3, 3)</Tw>
        <Dot m={m} p={[9, 3]} color={RED} r={14} start={L(1, 0.8)} />
        <Tw m={m} p={[9, 3]} dx={22} dy={16} start={L(1, 0.85)} color={RED} end={L(3)}>(9, 3)</Tw>
        <Ln m={m} a={[3, 3]} b={[9, 3]} color={INK} sw={8} start={L(2, 0.2)} dur={14} />
        <Tw m={m} p={[4.7, 3]} dy={-14} anchor="middle" start={L(2, 0.5)} end={L(3)}>6</Tw>
        <Ln m={m} a={[6, 3]} b={[6, 6]} color={INK} sw={5} dash="10 8" start={L(2, 0.6)} end={L(3)} />
        <Ln m={m} a={[6, 3]} b={[6, 0]} color={INK} sw={5} dash="10 8" start={L(2, 0.7)} end={L(3)} />
        <Tw m={m} p={[6, 4.5]} dx={22} dy={16} start={L(2, 0.75)} end={L(3)}>3</Tw>
        <Tw m={m} p={[6, 1.5]} dx={22} dy={16} start={L(2, 0.85)} end={L(3)}>3</Tw>
      </Svg>
      <Label x={960} y={150} start={L(0, 0.2)} end={L(1)} size={52} color={RED}>1 across, 1 up (from 0)</Label>
      <Label x={960} y={235} start={L(0, 0.7)} end={L(1)} size={52} color={RED}>1 across, 1 down (from 6)</Label>
      <Label x={960} y={150} start={L(1, 0.15)} end={L(2)} size={56}>3 steps: both at height 3</Label>
      <EqSplit x={960} y={150} end={L(3)} parts={[[T`9 - 3 = 6`, L(2, 0.3)]]} size={64} />
      <EqSplit x={960} y={270} parts={[[T`\dfrac{6 \times 3}{2} = 9`, L(3, 0.35)]]} size={64} />
      <Eq x={960} y={470} start={L(3, 0.6)} end={done} tex={T`9 + 9 = ?`} size={80} />
      <EqSplit x={960} y={470} parts={[[T`9 + 9 =`, done], [T`18`, done + 2]]} size={80} lastColor={OK} />
      <Confetti x={1560} y={600} start={done} seed={7} />
      <Chime start={done} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const m = mp(130, 780, 70);
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Svg>
        <Fig m={m} gx={8} gy={8} />
        <Dot m={m} p={[2, 4]} color={RED} r={13} start={L(0, 0.35)} />
        <Dot m={m} p={[6, 4]} color={RED} r={13} start={L(0, 0.4)} />
        <Ring m={m} p={[2, 4]} start={L(0, 0.35)} end={L(1)} />
        <Ring m={m} p={[6, 4]} start={L(0, 0.4)} end={L(1)} />
        <Poly m={m} pts={P_TOP} fill={AMB} fo={0.3} start={L(1, 0.4)} end={L(2)} />
        <Poly m={m} pts={P_MID} fill={VIO} fo={0.3} start={L(1, 0.5)} end={L(2)} />
      </Svg>
      <Label x={960} y={190} start={L(0, 0.15)} end={L(1)} size={60} color={GRN}>1. find the crossings</Label>
      <Label x={960} y={190} start={L(1, 0.2)} end={L(2)} size={60} color={GRN}>2. cut into triangles</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Flip it, find the crossings. Happy drawing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-cross': CrossS,
  'sol1-area': AreaS,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the figure, no numbers, no crossings, no answer.
export const Thumb: React.FC = () => {
  const m = mp(18, 642, 78);
  const pts = (a: P[]) => a.map((p) => m(p[0], p[1]).join(',')).join(' ');
  const lines: React.ReactNode[] = [];
  for (let i = 0; i <= 8; i++) lines.push(<line key={`v${i}`} x1={m(i, 0)[0]} y1={m(0, 0)[1]} x2={m(i, 0)[0]} y2={m(0, 8)[1]} />);
  for (let j = 0; j <= 8; j++) lines.push(<line key={`h${j}`} x1={m(0, 0)[0]} y1={m(0, j)[1]} x2={m(8, 0)[0]} y2={m(0, j)[1]} />);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Flip and', <span key="u" style={{ color: RED }}>Overlap</span>]}>
      <svg width={660} height={660}>
        <rect x={m(0, 8)[0]} y={m(0, 8)[1]} width={78 * 8} height={78 * 8} fill="#fff" />
        <g stroke="#d5dae6" strokeWidth={2}>{lines}</g>
        <polygon points={pts(SH)} fill={GRN} fillOpacity={0.6} />
        <polygon points={pts(UP)} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <polygon points={pts(DN)} fill="none" stroke={VIO} strokeWidth={8} strokeLinejoin="round" />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
